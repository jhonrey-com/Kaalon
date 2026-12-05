import JSZip from 'jszip';
import { compileBackendBundle, type BackendExportTarget } from './backendExporter';
import {
  compilePageHtml,
  compileProjectScript,
  compileProjectToFiles,
  compileStylesheet,
  importFilesToProject,
  sanitizeRelativePath,
} from './htmlCodec';
import {
  decodeKaalonArchive,
  encodeKaalonArchive,
  isEncryptedKaalonFile,
  type KaalonArchiveMeta,
} from './kaalonCrypto';
import type { KaalonProject, RuntimeEdition } from './types';

declare global {
  interface Window {
    __TAURI_INTERNALS__?: unknown;
  }
}

interface TauriProjectFileEntry {
  path: string;
  content: string;
  is_binary: boolean;
}

export function detectEdition(): RuntimeEdition {
  if (typeof window !== 'undefined' && window.__TAURI_INTERNALS__) {
    return 'desktop';
  }
  if (typeof document !== 'undefined' && document.documentElement.dataset.edition === 'desktop') {
    return 'desktop';
  }
  return 'web';
}

function triggerDownload(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function openFolderDesktop(): Promise<{ project: KaalonProject; dirPath: string } | null> {
  const { invoke } = await import('@tauri-apps/api/core');

  const selected = await invoke<string | string[] | null>('plugin:dialog|open', {
    options: { directory: true, multiple: false, title: 'Open Website Folder' },
  });
  if (!selected || Array.isArray(selected)) return null;

  const entries = await invoke<TauriProjectFileEntry[]>('read_project_dir', {
    dirPath: selected,
  });

  const files: Record<string, string> = {};
  for (const entry of entries) {
    if (!entry.is_binary) {
      files[entry.path] = entry.content;
    }
  }

  const folderName = selected.split(/[/\\]/).filter(Boolean).pop() || 'Site';
  return {
    project: importFilesToProject(files, folderName),
    dirPath: selected,
  };
}

export async function saveFolderDesktop(
  project: KaalonProject,
  existingDirPath: string | null
): Promise<{ dirPath: string; writtenCount: number } | null> {
  const { invoke } = await import('@tauri-apps/api/core');

  let targetDir = existingDirPath;
  if (!targetDir) {
    const selected = await invoke<string | string[] | null>('plugin:dialog|open', {
      options: { directory: true, multiple: false, title: 'Select Export Folder' },
    });
    if (!selected || Array.isArray(selected)) return null;
    targetDir = selected;
  }

  const compiled = compileProjectToFiles(project);
  const entries: TauriProjectFileEntry[] = Object.entries(compiled).map(([path, content]) => ({
    path,
    content,
    is_binary: false,
  }));

  const writtenCount = await invoke<number>('write_project_dir', {
    dirPath: targetDir,
    files: entries,
  });

  return { dirPath: targetDir, writtenCount };
}

export async function importHtmlFile(file: File): Promise<KaalonProject> {
  const text = await file.text();
  const cleanName = sanitizeRelativePath(file.name) ?? 'index.html';
  return importFilesToProject({ [cleanName]: text }, cleanName.replace(/\.html?$/i, ''));
}

export async function importDirectoryFiles(fileList: FileList): Promise<KaalonProject> {
  const files: Record<string, string> = {};
  const textExtensions = /\.(html?|css|js|ts|jsx|tsx|mjs|cjs|json|svg|txt|md|py|php|go|rs|toml|yaml|yml|kaalon)$/i;

  let rootFolderName = 'Imported Site';

  for (const file of Array.from(fileList)) {
    const rawRel = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
    const parts = rawRel.split('/').filter(Boolean);
    if (parts.length > 1) {
      rootFolderName = parts[0];
      parts.shift();
    }
    const rel = sanitizeRelativePath(parts.join('/'));
    if (!rel) continue;
    if (rel.startsWith('node_modules/') || rel.startsWith('.git/') || rel.startsWith('dist/')) {
      continue;
    }
    if (file.size > 2 * 1024 * 1024) continue;
    if (textExtensions.test(rel) || file.name === '.kaalon') {
      files[rel] = await file.text();
    }
  }

  return importFilesToProject(files, rootFolderName);
}

export async function importZipFile(file: File): Promise<KaalonProject> {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const files: Record<string, string> = {};
  const textExtensions = /\.(html?|css|js|ts|jsx|tsx|mjs|cjs|json|svg|txt|md|py|php|go|rs|toml|yaml|yml|kaalon)$/i;

  const entries = Object.values(zip.files).filter((entry) => !entry.dir);
  for (const entry of entries) {
    const rel = sanitizeRelativePath(entry.name);
    if (!rel) continue;
    if (rel.startsWith('node_modules/') || rel.startsWith('.git/')) continue;
    if (textExtensions.test(rel) || rel.endsWith('.kaalon')) {
      files[rel] = await entry.async('string');
    }
  }

  const baseName = file.name.replace(/\.zip$/i, '') || 'Imported Site';
  return importFilesToProject(files, baseName);
}

export async function exportProjectZip(project: KaalonProject): Promise<void> {
  const zip = new JSZip();
  const files = compileProjectToFiles(project);

  for (const [path, content] of Object.entries(files)) {
    zip.file(path, content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const slug =
    project.manifest.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'kaalon-site';
  triggerDownload(`${slug}.zip`, blob);
}

export async function exportBackendZip(
  project: KaalonProject,
  target: BackendExportTarget
): Promise<void> {
  const zip = new JSZip();
  const files = compileBackendBundle(project, target);
  for (const [path, content] of Object.entries(files)) {
    zip.file(path, content);
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  const slug =
    project.manifest.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'kaalon-site';
  triggerDownload(`${slug}-${target}.zip`, blob);
}

export async function saveBackendFolderDesktop(
  project: KaalonProject,
  target: BackendExportTarget
): Promise<{ dirPath: string; writtenCount: number } | null> {
  const { invoke } = await import('@tauri-apps/api/core');
  const selected = await invoke<string | string[] | null>('plugin:dialog|open', {
    options: { directory: true, multiple: false, title: `Export ${target} Backend Folder` },
  });
  if (!selected || Array.isArray(selected)) return null;
  const compiled = compileBackendBundle(project, target);
  const entries: TauriProjectFileEntry[] = Object.entries(compiled).map(([path, content]) => ({
    path,
    content,
    is_binary: false,
  }));
  const writtenCount = await invoke<number>('write_project_dir', {
    dirPath: selected,
    files: entries,
  });
  return { dirPath: selected, writtenCount };
}

export function exportSingleHtml(project: KaalonProject, pageId?: string): void {
  const page = project.pages.find((p) => p.id === pageId) ?? project.pages[0];
  const css = compileStylesheet(project);
  const js = compileProjectScript(project);
  const html = compilePageHtml(page, css, js, Boolean(project.manifest.includeCodeGuides));
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  triggerDownload(page.filename || 'index.html', blob);
}

export async function exportKaalonEncryptedFile(
  project: KaalonProject,
  key?: string,
  isTransferKey = false,
  options?: { kdfStrength?: 'standard' | 'enterprise' | 'ultra'; archiveMeta?: KaalonArchiveMeta }
): Promise<void> {
  const encrypted = await encodeKaalonArchive(project, {
    key,
    isTransferKey,
    kdfStrength: options?.kdfStrength,
    archiveMeta: options?.archiveMeta,
  });
  const slug =
    project.manifest.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'kaalon-site';
  const copy = new Uint8Array(encrypted.byteLength);
  copy.set(encrypted);
  const blob = new Blob([copy.buffer], { type: 'application/octet-stream' });
  triggerDownload(`${slug}.kaalon`, blob);
}

export async function readKaalonFileBytes(file: File): Promise<Uint8Array> {
  return new Uint8Array(await file.arrayBuffer());
}

export async function importKaalonEncryptedBytes(
  bytes: Uint8Array,
  key?: string
): Promise<KaalonProject> {
  if (isEncryptedKaalonFile(bytes)) {
    return decodeKaalonArchive(bytes, key);
  }
  const text = new TextDecoder().decode(bytes);
  return importFilesToProject({ '.kaalon': text });
}

export function openBlobPreviewTab(project: KaalonProject, pageId?: string): void {
  const page = project.pages.find((p) => p.id === pageId) ?? project.pages[0];
  const css = compileStylesheet(project);
  const js = compileProjectScript(project);
  const html = compilePageHtml(
    page,
    css,
    js,
    Boolean(project.manifest.includeCodeGuides),
    Boolean(project.files['favicon.svg']),
    project.manifest.dependencies,
    project
  );
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener,noreferrer');
  setTimeout(() => URL.revokeObjectURL(url), 600_000);
}
