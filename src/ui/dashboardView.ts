import { loadSettings } from '../core/settings';
import type { KaalonStore } from '../core/state';
import type { BackgroundTaskRunner } from '../core/taskRunner';
import {
  createBlankSite,
  deleteSitePermanently,
  duplicateSite,
  emptyTrash,
  getActiveSiteId,
  linkSites,
  listSites,
  listTrashedSites,
  mergeSites,
  moveSiteToTrash,
  restoreSiteFromTrash,
  saveSiteProject,
  setActiveSiteId,
  updateSiteHosting,
  type SiteRecord,
} from '../core/workspaceRegistry';
import { showConfirmDialog } from './confirmDialog';
import { createIcon } from './icons';

export interface DashboardController {
  element: HTMLElement;
  refresh: () => void;
}

export function createDashboardView(
  store: KaalonStore,
  taskRunner: BackgroundTaskRunner,
  callbacks: {
    onOpenTemplatesWizard: () => void;
    onOpenSetupView?: (templateId?: string) => void;
    onOpenImportFolderOrKey: () => void;
    onOpenSettings?: () => void;
    onNotify: (msg: string) => void;
  }
): DashboardController {
  const root = document.createElement('section');
  root.className = 'dashboard-view';

  let siteTab: 'active' | 'trash' = 'active';
  let activeHostingSiteId: string | null = null;
  let activeMergeSiteId: string | null = null;
  let activeLinkSiteId: string | null = null;

  function ensureActiveSaved(): void {
    const currentProj = store.getState().project;
    const sites = listSites();
    const activeId = getActiveSiteId();
    if (sites.length === 0) {
      saveSiteProject(currentProj, null);
    } else if (activeId) {
      const existing = sites.find((s) => s.id === activeId);
      if (!existing) {
        saveSiteProject(currentProj, activeId);
      }
    }
  }

  function render(): void {
    ensureActiveSaved();
    const sites = listSites();
    const trashedSites = listTrashedSites();
    const activeId = getActiveSiteId();
    const tasks = taskRunner.getTasks();

    const container = document.createElement('div');
    container.className = 'dashboard-container';

    // Top Header
    const header = document.createElement('div');
    header.className = 'dash-header';
    const titleCol = document.createElement('div');
    const h1 = document.createElement('h1');
    h1.className = 'dash-title';
    h1.textContent = 'Workspace & Websites';
    const sub = document.createElement('p');
    sub.className = 'dash-subtitle';
    sub.textContent =
      'Start from a blank canvas, customize a template by answering setup questions, merge multi-site pages, or run background builds and VPS deployments.';
    titleCol.append(h1, sub);

    const actions = document.createElement('div');
    actions.className = 'dash-actions';

    const blankBtn = document.createElement('button');
    blankBtn.type = 'button';
    blankBtn.className = 'tb-btn tb-btn-primary dash-cta';
    blankBtn.appendChild(createIcon('quick-insert', 15));
    const bSpan = document.createElement('span');
    bSpan.textContent = 'New Blank Website';
    blankBtn.appendChild(bSpan);
    blankBtn.addEventListener('click', () => {
      const rec = createBlankSite(`Site ${sites.length + 1}`);
      store.loadProject(rec.project);
      store.setStudioView('editor');
      callbacks.onNotify(`Created blank website: ${rec.name}`);
      render();
    });

    const wizardBtn = document.createElement('button');
    wizardBtn.type = 'button';
    wizardBtn.className = 'tb-btn dash-cta';
    wizardBtn.appendChild(createIcon('template', 15));
    const wSpan = document.createElement('span');
    wSpan.textContent = 'New Website from Template';
    wizardBtn.appendChild(wSpan);
    wizardBtn.addEventListener('click', () => callbacks.onOpenTemplatesWizard());

    const importBtn = document.createElement('button');
    importBtn.type = 'button';
    importBtn.className = 'tb-btn dash-cta';
    importBtn.appendChild(createIcon('import', 15));
    const iSpan = document.createElement('span');
    iSpan.textContent = 'Import Project';
    importBtn.appendChild(iSpan);
    importBtn.addEventListener('click', () => callbacks.onOpenImportFolderOrKey());

    actions.append(blankBtn, wizardBtn, importBtn);
    header.append(titleCol, actions);

    // Sites Section
    const sitesHeading = document.createElement('div');
    sitesHeading.className = 'dash-section-head';
    const shLeftGroup = document.createElement('div');
    shLeftGroup.className = 'topbar-group';
    const shLeft = document.createElement('h2');
    shLeft.textContent = siteTab === 'active' ? `Websites (${sites.length})` : `Trash (${trashedSites.length})`;

    const tabSeg = document.createElement('div');
    tabSeg.className = 'segmented';
    const activeTabBtn = document.createElement('button');
    activeTabBtn.type = 'button';
    activeTabBtn.className = 'seg-btn' + (siteTab === 'active' ? ' active' : '');
    activeTabBtn.textContent = 'Active Sites';
    activeTabBtn.addEventListener('click', () => {
      siteTab = 'active';
      render();
    });
    const trashTabBtn = document.createElement('button');
    trashTabBtn.type = 'button';
    trashTabBtn.className = 'seg-btn' + (siteTab === 'trash' ? ' active' : '');
    trashTabBtn.textContent = trashedSites.length > 0 ? `Trash (${trashedSites.length})` : 'Trash';
    trashTabBtn.addEventListener('click', () => {
      siteTab = 'trash';
      render();
    });
    tabSeg.append(activeTabBtn, trashTabBtn);
    shLeftGroup.append(shLeft, tabSeg);

    const shRightGroup = document.createElement('div');
    shRightGroup.className = 'topbar-group';
    if (callbacks.onOpenSettings) {
      const delPrefBtn = document.createElement('button');
      delPrefBtn.type = 'button';
      delPrefBtn.className = 'tb-btn tb-flat';
      delPrefBtn.textContent = `Delete Mode: ${loadSettings().siteDeleteMode === 'permanent' ? 'Permanent' : 'Trash'}`;
      delPrefBtn.title = 'Change site delete behavior in Settings';
      delPrefBtn.addEventListener('click', () => callbacks.onOpenSettings?.());
      shRightGroup.appendChild(delPrefBtn);
    }
    if (siteTab === 'trash' && trashedSites.length > 0) {
      const emptyTrashBtn = document.createElement('button');
      emptyTrashBtn.type = 'button';
      emptyTrashBtn.className = 'tb-btn tb-btn-danger';
      emptyTrashBtn.textContent = 'Empty Trash';
      emptyTrashBtn.addEventListener('click', async () => {
        const ok = await showConfirmDialog({
          title: 'Empty Trash permanently?',
          message: `Permanently delete all ${trashedSites.length} trashed website(s)? This cannot be undone.`,
          confirmLabel: 'Delete All Permanently',
          danger: true,
        });
        if (!ok) return;
        const removed = emptyTrash();
        callbacks.onNotify(`Permanently deleted ${removed} site(s) from Trash`);
        render();
      });
      shRightGroup.appendChild(emptyTrashBtn);
    }

    const saveCurrentBtn = document.createElement('button');
    saveCurrentBtn.type = 'button';
    saveCurrentBtn.className = 'tb-btn';
    saveCurrentBtn.textContent = 'Save Current Editor Snapshot';
    saveCurrentBtn.addEventListener('click', () => {
      const saved = saveSiteProject(store.getState().project, getActiveSiteId());
      callbacks.onNotify(`Saved snapshot for "${saved.name}"`);
      render();
    });
    shRightGroup.appendChild(saveCurrentBtn);
    sitesHeading.append(shLeftGroup, shRightGroup);

    const grid = document.createElement('div');
    grid.className = 'dash-sites-grid';

    const listToRender = siteTab === 'active' ? sites : trashedSites;
    if (listToRender.length === 0) {
      const emptyBox = document.createElement('div');
      emptyBox.className = 'dash-empty-tasks';
      emptyBox.textContent =
        siteTab === 'trash'
          ? 'Trash is empty. Sites deleted with Trash mode enabled can be restored or permanently removed here.'
          : 'No active websites. Create a blank website or customize a template above.';
      grid.appendChild(emptyBox);
    } else {
      for (const site of listToRender) {
        grid.appendChild(renderSiteCard(site, sites, activeId === site.id));
      }
    }

    // Background No-Code Automation Panel
    const tasksSection = document.createElement('div');
    tasksSection.className = 'dash-tasks-panel';
    const th = document.createElement('div');
    th.className = 'dash-section-head';
    const thTitle = document.createElement('h2');
    thTitle.textContent = 'No-Code Background Tasks & Deployment Runner';
    const presetGroup = document.createElement('div');
    presetGroup.className = 'topbar-group';

    const activeProj = store.getState().project;
    const activeRecord = sites.find((s) => s.id === activeId) ?? sites[0];

    const buildPresetBtn = document.createElement('button');
    buildPresetBtn.type = 'button';
    buildPresetBtn.className = 'tb-btn';
    buildPresetBtn.appendChild(createIcon('task-run', 13));
    buildPresetBtn.append(' Run Build');
    buildPresetBtn.addEventListener('click', () => {
      taskRunner.runNoCodePreset('build', activeProj, { cwd: store.getState().currentDirPath });
      callbacks.onNotify('Queued build task in background');
    });

    const vpsPresetBtn = document.createElement('button');
    vpsPresetBtn.type = 'button';
    vpsPresetBtn.className = 'tb-btn';
    vpsPresetBtn.appendChild(createIcon('server', 13));
    vpsPresetBtn.append(' Prepare VPS Install');
    vpsPresetBtn.addEventListener('click', () => {
      taskRunner.runNoCodePreset('vps-deploy', activeProj, {
        domain: activeRecord?.domain,
        vpsHost: activeRecord?.vpsHost,
        cwd: store.getState().currentDirPath,
      });
      callbacks.onNotify('Queued VPS install script in background');
    });

    const ghPresetBtn = document.createElement('button');
    ghPresetBtn.type = 'button';
    ghPresetBtn.className = 'tb-btn';
    ghPresetBtn.appendChild(createIcon('cloud-upload', 13));
    ghPresetBtn.append(' Push to GitHub');
    ghPresetBtn.addEventListener('click', () => {
      taskRunner.runNoCodePreset('github-push', activeProj, {
        githubRepo: activeRecord?.githubRepo,
        cwd: store.getState().currentDirPath,
      });
      callbacks.onNotify('Queued GitHub push task in background');
    });

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'tb-btn tb-flat';
    clearBtn.textContent = 'Clear Done';
    clearBtn.addEventListener('click', () => taskRunner.clearCompleted());

    presetGroup.append(buildPresetBtn, vpsPresetBtn, ghPresetBtn, clearBtn);
    th.append(thTitle, presetGroup);

    const tasksList = document.createElement('div');
    tasksList.className = 'dash-tasks-list';
    if (tasks.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'dash-empty-tasks';
      empty.textContent =
        'No background tasks running. Trigger a build, dependency install, GitHub push, or VPS deploy without leaving the studio.';
      tasksList.appendChild(empty);
    } else {
      for (const task of tasks) {
        const row = document.createElement('div');
        row.className = 'dash-task-row';
        const rowTop = document.createElement('div');
        rowTop.className = 'dash-task-top';
        const leftInfo = document.createElement('div');
        leftInfo.className = 'modal-title-wrap';
        const pill = document.createElement('span');
        pill.className = `task-status-pill status-${task.status}`;
        pill.textContent = task.status.toUpperCase();
        const titleEl = document.createElement('strong');
        titleEl.textContent = task.title;
        leftInfo.append(pill, titleEl);

        const timeEl = document.createElement('span');
        timeEl.className = 'layer-tag';
        timeEl.textContent = new Date(task.startedAt).toLocaleTimeString();
        rowTop.append(leftInfo, timeEl);

        const pre = document.createElement('pre');
        pre.className = 'dash-task-log';
        pre.textContent = task.output;
        row.append(rowTop, pre);
        tasksList.appendChild(row);
      }
    }

    tasksSection.append(th, tasksList);
    container.append(header, sitesHeading, grid, tasksSection);
    root.replaceChildren(container);
  }

  function renderSiteCard(site: SiteRecord, allSites: SiteRecord[], isActive: boolean): HTMLElement {
    const card = document.createElement('div');
    card.className = 'dash-site-card' + (isActive ? ' is-current' : '');

    const top = document.createElement('div');
    top.className = 'dash-site-top';

    const titleWrap = document.createElement('div');
    const nameEl = document.createElement('h3');
    nameEl.className = 'dash-site-name';
    nameEl.textContent = site.name;
    const metaEl = document.createElement('div');
    metaEl.className = 'dash-site-meta';
    metaEl.textContent = `${site.pagesCount} ${site.pagesCount === 1 ? 'page' : 'pages'} — Updated ${new Date(site.updatedAt).toLocaleDateString()}`;
    titleWrap.append(nameEl, metaEl);

    if (isActive) {
      const cur = document.createElement('span');
      cur.className = 'template-badge';
      cur.textContent = 'Open';
      top.append(titleWrap, cur);
    } else {
      top.append(titleWrap);
    }

    const tags = document.createElement('div');
    tags.className = 'dash-site-tags';
    if (site.domain) {
      const t = document.createElement('span');
      t.className = 'dash-meta-tag';
      t.textContent = `Domain: ${site.domain}`;
      tags.appendChild(t);
    }
    if (site.vpsHost) {
      const t = document.createElement('span');
      t.className = 'dash-meta-tag';
      t.textContent = `VPS: ${site.vpsHost}`;
      tags.appendChild(t);
    }
    if (site.githubRepo) {
      const t = document.createElement('span');
      t.className = 'dash-meta-tag';
      t.textContent = `GitHub connected`;
      tags.appendChild(t);
    }
    if (site.linkedSites.length > 0) {
      const t = document.createElement('span');
      t.className = 'dash-meta-tag';
      t.textContent = `Linked (${site.linkedSites.length})`;
      tags.appendChild(t);
    }

    const actions = document.createElement('div');
    actions.className = 'dash-card-actions';

    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'tb-btn tb-btn-primary';
    openBtn.textContent = isActive ? 'Resume Editor' : 'Open';
    openBtn.addEventListener('click', () => {
      setActiveSiteId(site.id);
      store.loadProject(structuredClone(site.project));
      store.setStudioView('editor');
      callbacks.onNotify(`Opened "${site.name}"`);
    });

    const dupBtn = document.createElement('button');
    dupBtn.type = 'button';
    dupBtn.className = 'tb-btn';
    dupBtn.textContent = 'Duplicate';
    dupBtn.addEventListener('click', () => {
      const copied = duplicateSite(site.id);
      if (copied) {
        callbacks.onNotify(`Duplicated to "${copied.name}"`);
        render();
      }
    });

    const mergeBtn = document.createElement('button');
    mergeBtn.type = 'button';
    mergeBtn.className = 'tb-btn';
    mergeBtn.textContent = 'Merge...';
    mergeBtn.disabled = allSites.length < 2;
    mergeBtn.addEventListener('click', () => {
      activeMergeSiteId = activeMergeSiteId === site.id ? null : site.id;
      activeLinkSiteId = null;
      activeHostingSiteId = null;
      render();
    });

    const linkBtn = document.createElement('button');
    linkBtn.type = 'button';
    linkBtn.className = 'tb-btn';
    linkBtn.textContent = 'Link...';
    linkBtn.disabled = allSites.length < 2;
    linkBtn.addEventListener('click', () => {
      activeLinkSiteId = activeLinkSiteId === site.id ? null : site.id;
      activeMergeSiteId = null;
      activeHostingSiteId = null;
      render();
    });

    const hostBtn = document.createElement('button');
    hostBtn.type = 'button';
    hostBtn.className = 'tb-btn';
    hostBtn.textContent = 'Domain / VPS / Git';
    hostBtn.addEventListener('click', () => {
      activeHostingSiteId = activeHostingSiteId === site.id ? null : site.id;
      activeMergeSiteId = null;
      activeLinkSiteId = null;
      render();
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'tb-btn tb-flat';
    delBtn.style.color = 'var(--danger)';

    if (site.trashedAt) {
      const restoreBtn = document.createElement('button');
      restoreBtn.type = 'button';
      restoreBtn.className = 'tb-btn tb-btn-primary';
      restoreBtn.textContent = 'Restore';
      restoreBtn.addEventListener('click', () => {
        if (restoreSiteFromTrash(site.id)) {
          callbacks.onNotify(`Restored "${site.name}" from Trash`);
          siteTab = 'active';
          render();
        }
      });

      delBtn.textContent = 'Delete Permanently';
      delBtn.addEventListener('click', async () => {
        const ok = await showConfirmDialog({
          title: 'Delete site permanently?',
          message: `Permanently delete "${site.name}"? This cannot be undone.`,
          confirmLabel: 'Delete Permanently',
          danger: true,
        });
        if (!ok) return;
        if (deleteSitePermanently(site.id)) {
          callbacks.onNotify(`Permanently deleted "${site.name}"`);
          render();
        }
      });
      actions.append(restoreBtn, delBtn);
    } else {
      delBtn.textContent = 'Delete';
      delBtn.disabled = allSites.length <= 1;
      delBtn.addEventListener('click', async () => {
        const deleteMode = loadSettings().siteDeleteMode;
        if (deleteMode === 'trash') {
          if (moveSiteToTrash(site.id)) {
            const remaining = listSites();
            if (remaining[0]) {
              store.loadProject(structuredClone(remaining[0].project));
            }
            callbacks.onNotify(`Moved "${site.name}" to Trash`);
            render();
          }
          return;
        }
        const ok = await showConfirmDialog({
          title: 'Delete site permanently?',
          message: `Permanently delete "${site.name}"? You can switch deletion behavior back to Trash in Enterprise Settings.`,
          confirmLabel: 'Delete Permanently',
          danger: true,
        });
        if (!ok) return;
        if (deleteSitePermanently(site.id)) {
          const remaining = listSites();
          if (remaining[0]) {
            store.loadProject(structuredClone(remaining[0].project));
          }
          callbacks.onNotify(`Deleted "${site.name}" permanently`);
          render();
        }
      });

      actions.append(openBtn, dupBtn, mergeBtn, linkBtn, hostBtn, delBtn);
    }
    card.append(top);
    if (tags.children.length > 0) card.appendChild(tags);
    card.appendChild(actions);

    // Inline Merge Selector
    if (activeMergeSiteId === site.id) {
      const box = document.createElement('div');
      box.className = 'dash-inline-drawer';
      const lbl = document.createElement('div');
      lbl.className = 'section-label';
      lbl.textContent = 'Merge pages, scripts & logic from another site into this one';
      const sel = document.createElement('select');
      sel.className = 'prop-select';
      for (const other of allSites.filter((s) => s.id !== site.id)) {
        const o = document.createElement('option');
        o.value = other.id;
        o.textContent = `${other.name} (${other.pagesCount} pages)`;
        sel.appendChild(o);
      }
      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'tb-btn tb-btn-primary';
      goBtn.textContent = 'Merge Selected Site';
      goBtn.addEventListener('click', () => {
        const merged = mergeSites(site.id, sel.value);
        if (merged) {
          if (getActiveSiteId() === site.id) {
            store.loadProject(structuredClone(merged.project));
          }
          activeMergeSiteId = null;
          callbacks.onNotify(`Merged pages into "${merged.name}"`);
          render();
        }
      });
      box.append(lbl, sel, goBtn);
      card.appendChild(box);
    }

    // Inline Link Selector
    if (activeLinkSiteId === site.id) {
      const box = document.createElement('div');
      box.className = 'dash-inline-drawer';
      const lbl = document.createElement('div');
      lbl.className = 'section-label';
      lbl.textContent = 'Connect navigation header between two websites';
      const sel = document.createElement('select');
      sel.className = 'prop-select';
      for (const other of allSites.filter((s) => s.id !== site.id)) {
        const o = document.createElement('option');
        o.value = other.id;
        o.textContent = other.name;
        sel.appendChild(o);
      }
      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'tb-btn tb-btn-primary';
      goBtn.textContent = 'Link Websites';
      goBtn.addEventListener('click', () => {
        if (linkSites(site.id, sel.value)) {
          const updated = listSites().find((s) => s.id === site.id);
          if (updated && getActiveSiteId() === site.id) {
            store.loadProject(structuredClone(updated.project));
          }
          activeLinkSiteId = null;
          callbacks.onNotify('Connected cross-site navigation links');
          render();
        }
      });
      box.append(lbl, sel, goBtn);
      card.appendChild(box);
    }

    // Inline Hosting / Domain / VPS / GitHub Editor
    if (activeHostingSiteId === site.id) {
      const box = document.createElement('div');
      box.className = 'dash-inline-drawer';

      const domIn = document.createElement('input');
      domIn.className = 'prop-input';
      domIn.placeholder = 'Custom domain (e.g. app.yourdomain.com)';
      domIn.value = site.domain ?? '';

      const vpsIn = document.createElement('input');
      vpsIn.className = 'prop-input';
      vpsIn.placeholder = 'VPS host (e.g. root@203.0.113.10)';
      vpsIn.value = site.vpsHost ?? '';

      const ghIn = document.createElement('input');
      ghIn.className = 'prop-input';
      ghIn.placeholder = 'GitHub repository URL (e.g. git@github.com:org/site.git)';
      ghIn.value = site.githubRepo ?? '';

      const btnRow = document.createElement('div');
      btnRow.className = 'topbar-group';

      const saveHostBtn = document.createElement('button');
      saveHostBtn.type = 'button';
      saveHostBtn.className = 'tb-btn tb-btn-primary';
      saveHostBtn.textContent = 'Save Config';
      saveHostBtn.addEventListener('click', () => {
        updateSiteHosting(site.id, {
          domain: domIn.value,
          vpsHost: vpsIn.value,
          githubRepo: ghIn.value,
        });
        activeHostingSiteId = null;
        callbacks.onNotify('Saved Domain / VPS / GitHub config');
        render();
      });

      const runVpsBtn = document.createElement('button');
      runVpsBtn.type = 'button';
      runVpsBtn.className = 'tb-btn';
      runVpsBtn.textContent = 'Run VPS Deploy Task';
      runVpsBtn.addEventListener('click', () => {
        updateSiteHosting(site.id, { domain: domIn.value, vpsHost: vpsIn.value, githubRepo: ghIn.value });
        taskRunner.runNoCodePreset('vps-deploy', site.project, {
          domain: domIn.value,
          vpsHost: vpsIn.value,
          cwd: store.getState().currentDirPath,
        });
        callbacks.onNotify('Started VPS setup background task');
      });

      btnRow.append(saveHostBtn, runVpsBtn);
      box.append(domIn, vpsIn, ghIn, btnRow);
      card.appendChild(box);
    }

    return card;
  }

  taskRunner.subscribe(() => {
    if (store.getState().studioView === 'dashboard') {
      render();
    }
  });

  render();

  return {
    element: root,
    refresh: render,
  };
}
