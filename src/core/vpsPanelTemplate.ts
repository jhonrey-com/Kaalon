import { createNodeId } from './blocks';
import type { CanvasNode, KaalonProject } from './types';

export interface PanelSlotSpec {
  id:
    | 'panel-header'
    | 'panel-nav'
    | 'panel-telemetry'
    | 'panel-sites'
    | 'panel-databases'
    | 'panel-services'
    | 'panel-crons'
    | 'panel-firewall'
    | 'panel-backups';
  label: string;
  description: string;
}

export const REQUIRED_PANEL_SLOTS: PanelSlotSpec[] = [
  { id: 'panel-header', label: 'Panel Header', description: 'Top server title, refresh action, and editor link.' },
  { id: 'panel-nav', label: 'Section Navigation', description: 'Tab buttons switching between server management views.' },
  { id: 'panel-telemetry', label: 'Host Telemetry', description: 'CPU, memory, uptime, and active service cards.' },
  { id: 'panel-sites', label: 'Websites & SSL', description: 'Hosted domains, proxy configuration, and site actions.' },
  { id: 'panel-databases', label: 'Databases (SQL)', description: 'PostgreSQL / MySQL provisioning and connection list.' },
  { id: 'panel-services', label: 'Services & Audit', description: 'Daemon status controls and audit trail.' },
  { id: 'panel-crons', label: 'Cron Scheduler', description: 'Recurring server background task schedule.' },
  { id: 'panel-firewall', label: 'Firewall (UFW)', description: 'Inbound port rules and IP filter list.' },
  { id: 'panel-backups', label: 'Backups & Installer', description: 'Configuration snapshots and sudo installer generator.' },
];

function makeSlotNode(slot: PanelSlotSpec, minHeight = '140px'): CanvasNode {
  return {
    id: createNodeId('slot'),
    tag: 'section',
    label: `${slot.label} [Required Slot]`,
    attrs: {
      'data-kaalon-panel-slot': slot.id,
      'data-kaalon-locked-slot': 'true',
    },
    styles: {
      desktop: {
        width: '100%',
        'min-height': minHeight,
        padding: '18px 20px',
        background: '#0d0e12',
        border: '1px solid #21232b',
        'border-radius': '8px',
        display: 'flex',
        'flex-direction': 'column',
        gap: '10px',
      },
    },
    children: [
      {
        id: createNodeId('st'),
        tag: 'h3',
        label: `${slot.label} Heading`,
        text: slot.label,
        attrs: {},
        styles: { desktop: { margin: '0', 'font-size': '15px', 'font-weight': '600', color: '#f3f4f6' } },
        children: [],
      },
      {
        id: createNodeId('sd'),
        tag: 'p',
        label: `${slot.label} Slot Info`,
        text: `${slot.description} (Live data hydrates into [data-kaalon-panel-slot="${slot.id}"])`,
        attrs: {},
        styles: { desktop: { margin: '0', 'font-size': '13px', color: '#9ca3af' } },
        children: [],
      },
    ],
  };
}

/** Builds a clean editable Kaalon project containing all mandatory VPS panel slots plus an open custom area. */
export function buildDefaultCustomPanelProject(): KaalonProject {
  const now = new Date().toISOString();
  const [headerSlot, navSlot, telemetrySlot, sitesSlot, dbSlot, svcSlot, cronSlot, fwSlot, bakSlot] =
    REQUIRED_PANEL_SLOTS;

  const customToolsSection: CanvasNode = {
    id: createNodeId('csec'),
    tag: 'section',
    label: 'Custom Tools & Widgets',
    attrs: { 'data-kaalon-custom-tools': 'true' },
    styles: {
      desktop: {
        width: '100%',
        padding: '20px',
        background: '#0d0e12',
        border: '1px dashed #323642',
        'border-radius': '8px',
        display: 'flex',
        'flex-direction': 'column',
        gap: '10px',
      },
    },
    children: [
      {
        id: createNodeId('ch'),
        tag: 'h3',
        label: 'Custom Extension Heading',
        text: 'Custom Tools & Operations Notes',
        attrs: {},
        styles: { desktop: { margin: '0', 'font-size': '15px', 'font-weight': '600', color: '#f3f4f6' } },
        children: [],
      },
      {
        id: createNodeId('cp'),
        tag: 'p',
        label: 'Custom Extension Copy',
        text: 'Add monitoring links, WireGuard peer notes, support runbooks, webhook buttons, or any Kaalon elements below.',
        attrs: {},
        styles: { desktop: { margin: '0', 'font-size': '13px', color: '#9ca3af', 'line-height': '1.6' } },
        children: [],
      },
    ],
  };

  const mainGrid: CanvasNode = {
    id: createNodeId('grid'),
    tag: 'div',
    label: 'VPS Panel Workspace Grid',
    attrs: {},
    styles: {
      desktop: {
        width: '100%',
        display: 'grid',
        'grid-template-columns': '240px minmax(0, 1fr)',
        gap: '18px',
        'align-items': 'start',
      },
      tablet: {
        'grid-template-columns': '1fr',
      },
    },
    children: [
      makeSlotNode(navSlot, '360px'),
      {
        id: createNodeId('col'),
        tag: 'div',
        label: 'Primary Panels Stack',
        attrs: {},
        styles: {
          desktop: {
            display: 'flex',
            'flex-direction': 'column',
            gap: '16px',
            'min-width': '0',
          },
        },
        children: [
          makeSlotNode(telemetrySlot, '140px'),
          makeSlotNode(sitesSlot, '160px'),
          makeSlotNode(dbSlot, '160px'),
          makeSlotNode(svcSlot, '160px'),
          makeSlotNode(cronSlot, '140px'),
          makeSlotNode(fwSlot, '140px'),
          makeSlotNode(bakSlot, '160px'),
          customToolsSection,
        ],
      },
    ],
  };

  const root: CanvasNode = {
    id: createNodeId('root'),
    tag: 'body',
    label: 'Custom Panel Root',
    attrs: {},
    styles: {
      desktop: {
        'min-height': '100vh',
        background: '#08080a',
        color: '#f3f4f6',
        'font-family': 'Inter, system-ui, sans-serif',
        padding: '24px',
        display: 'flex',
        'flex-direction': 'column',
        gap: '18px',
        'max-width': '1360px',
        margin: '0 auto',
      },
    },
    children: [makeSlotNode(headerSlot, '72px'), mainGrid],
  };

  return {
    manifest: {
      schemaVersion: 1,
      name: 'Kaalon Custom VPS Panel',
      createdAt: now,
      updatedAt: now,
      includeCodeGuides: false,
      backend: { kind: 'node-ts' },
    },
    pages: [
      {
        id: 'page-vps-panel',
        name: 'VPS Control Panel',
        filename: 'index.html',
        title: 'Kaalon Custom VPS Panel',
        root,
      },
    ],
    customCss: '',
    customJs: '',
    logicStacks: [],
    files: {},
  };
}

function collectSlots(node: CanvasNode | undefined, found: Set<string>): void {
  if (!node || typeof node !== 'object') return;
  const slot = node.attrs?.['data-kaalon-panel-slot'];
  if (typeof slot === 'string' && slot.trim()) {
    found.add(slot.trim());
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) collectSlots(child, found);
  }
}

export interface PanelContractValidation {
  valid: boolean;
  presentSlots: string[];
  missingSlots: string[];
}

/** Verifies that a Kaalon project includes every mandatory server management panel slot. */
export function validateCustomPanelProject(project: KaalonProject | null | undefined): PanelContractValidation {
  const found = new Set<string>();
  if (project && Array.isArray(project.pages)) {
    for (const page of project.pages) {
      collectSlots(page.root, found);
    }
  }
  const requiredIds = REQUIRED_PANEL_SLOTS.map((s) => s.id);
  const presentSlots = requiredIds.filter((id) => found.has(id));
  const missingSlots = requiredIds.filter((id) => !found.has(id));
  return {
    valid: missingSlots.length === 0,
    presentSlots,
    missingSlots,
  };
}

/** Non-destructively appends any missing required panel slots into pages[0].root. */
export function restoreMissingPanelSlots(project: KaalonProject): KaalonProject {
  const cloned = structuredClone(project);
  const check = validateCustomPanelProject(cloned);
  if (check.valid || cloned.pages.length === 0) return cloned;

  const firstPage = cloned.pages[0];
  for (const missingId of check.missingSlots) {
    const spec = REQUIRED_PANEL_SLOTS.find((s) => s.id === missingId);
    if (spec) {
      firstPage.root.children.push(makeSlotNode(spec));
    }
  }
  return cloned;
}
