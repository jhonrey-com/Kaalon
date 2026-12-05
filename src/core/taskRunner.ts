import { createNodeId } from './blocks';
import type { NoCodeTaskDef } from './catalog/noCodeTasksCatalog';
import { compileProjectToFiles } from './htmlCodec';
import { isAdminModeActive, loadSettings } from './settings';
import type { KaalonProject } from './types';

export interface BackgroundTask {
  id: string;
  title: string;
  command: string;
  status: 'running' | 'done' | 'error';
  startedAt: string;
  finishedAt?: string;
  output: string;
}

type TaskListener = (tasks: BackgroundTask[]) => void;

export class BackgroundTaskRunner {
  private tasks: BackgroundTask[] = [];
  private listeners = new Set<TaskListener>();

  getTasks(): BackgroundTask[] {
    return this.tasks;
  }

  subscribe(listener: TaskListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    for (const fn of this.listeners) fn(this.tasks);
  }

  private updateTask(id: string, patch: Partial<BackgroundTask>): void {
    this.tasks = this.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t));
    this.emit();
  }

  clearCompleted(): void {
    this.tasks = this.tasks.filter((t) => t.status === 'running');
    this.emit();
  }

  runShellTask(title: string, command: string, cwd?: string | null): BackgroundTask {
    const task: BackgroundTask = {
      id: createNodeId('task'),
      title,
      command,
      status: 'running',
      startedAt: new Date().toISOString(),
      output: `Queued: ${command}\n`,
    };
    this.tasks = [task, ...this.tasks].slice(0, 30);
    this.emit();

    const isTauri = typeof window !== 'undefined' && Boolean((window as Window & { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__);
    if (isTauri) {
      void import('@tauri-apps/api/core')
        .then(({ invoke }) =>
          invoke<{ stdout: string; stderr: string; exit_code: number; cwd: string }>(
            'run_terminal_command',
            { command, cwd: cwd ?? null }
          )
        )
        .then((res) => {
          const out = [res.stdout, res.stderr].filter(Boolean).join('\n') || `(completed with exit code ${res.exit_code})`;
          this.updateTask(task.id, {
            status: res.exit_code === 0 ? 'done' : 'error',
            finishedAt: new Date().toISOString(),
            output: `CWD: ${res.cwd}\n${out}`,
          });
        })
        .catch((err) => {
          this.updateTask(task.id, {
            status: 'error',
            finishedAt: new Date().toISOString(),
            output: `Execution error: ${String(err)}`,
          });
        });
    } else {
      window.setTimeout(() => {
        this.updateTask(task.id, {
          status: 'done',
          finishedAt: new Date().toISOString(),
          output: `Web Studio prepared command script:\n${command}\n\nOpen Kaalon Desktop or run this command inside your exported folder terminal to execute against your OS shell.`,
        });
      }, 260);
    }

    return task;
  }

  runNoCodePreset(
    preset: 'build' | 'install-deps' | 'vps-deploy' | 'github-push',
    project: KaalonProject,
    opts?: { domain?: string; vpsHost?: string; githubRepo?: string; cwd?: string | null }
  ): BackgroundTask {
    const files = compileProjectToFiles(project);
    const fileCount = Object.keys(files).length;

    switch (preset) {
      case 'build': {
        const task: BackgroundTask = {
          id: createNodeId('task'),
          title: `Compile ${project.manifest.name}`,
          command: 'kaalon compile --out dist',
          status: 'running',
          startedAt: new Date().toISOString(),
          output: 'Compiling HTML, CSS, JavaScript, Visual Logic, and assets...\n',
        };
        this.tasks = [task, ...this.tasks].slice(0, 30);
        this.emit();
        window.setTimeout(() => {
          this.updateTask(task.id, {
            status: 'done',
            finishedAt: new Date().toISOString(),
            output: `Compiled ${fileCount} output file(s) across ${project.pages.length} page(s):\n${Object.keys(files).join(', ')}`,
          });
        }, 200);
        return task;
      }
      case 'install-deps':
        return this.runShellTask('Install npm Dependencies', 'npm install', opts?.cwd);
      case 'vps-deploy': {
        const host = opts?.vpsHost?.trim() || 'root@your-vps-ip';
        const domain = opts?.domain?.trim() || 'yourdomain.com';
        const cmd = `sudo bash deploy/install-vps.sh --domain ${domain} --auto-node`;
        return this.runShellTask(`Deploy ${project.manifest.name} to VPS (${host})`, cmd, opts?.cwd);
      }
      case 'github-push': {
        const repo = opts?.githubRepo?.trim() || 'git@github.com:your-user/your-site.git';
        const cmd = `git init && git add . && git commit -m "Deploy ${project.manifest.name}" && git branch -M main && git remote add origin ${repo} && git push -u origin main`;
        return this.runShellTask(`Push ${project.manifest.name} to GitHub`, cmd, opts?.cwd);
      }
    }
  }

  runCatalogTask(
    def: NoCodeTaskDef,
    opts?: { cwd?: string | null; siteId?: string }
  ): BackgroundTask {
    if (def.requiresAdmin && !isAdminModeActive(loadSettings(), opts?.siteId).active) {
      const blocked: BackgroundTask = {
        id: createNodeId('task'),
        title: `${def.label} (Admin Required)`,
        command: def.command,
        status: 'error',
        startedAt: new Date().toISOString(),
        finishedAt: new Date().toISOString(),
        output:
          'Blocked: this task requires Admin Mode. Enable 15m, 1h, or Forever Admin Mode in Terminal or Settings -> Admin Mode.',
      };
      this.tasks = [blocked, ...this.tasks].slice(0, 30);
      this.emit();
      return blocked;
    }
    return this.runShellTask(def.label, def.command, opts?.cwd);
  }
}
