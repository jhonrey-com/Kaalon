import { getEditionCapabilities } from '../core/edition';
import { exportKaalonEncryptedFile, importKaalonEncryptedBytes } from '../core/io';
import { generateTransferKey, KaalonCryptoError } from '../core/kaalonCrypto';
import { loadSettings, type KdfStrength } from '../core/settings';
import type { KaalonStore } from '../core/state';
import { createIcon } from './icons';

export interface KeyModalController {
  element: HTMLElement;
  openExport: () => void;
  openUnlock: (bytes: Uint8Array, filename: string) => void;
  close: () => void;
}

export function createKeyModal(
  store: KaalonStore,
  onNotify: (message: string) => void
): KeyModalController {
  const backdrop = document.createElement('div');
  backdrop.className = 'palette-backdrop';
  backdrop.hidden = true;

  const modal = document.createElement('div');
  modal.className = 'studio-modal';

  const header = document.createElement('div');
  header.className = 'studio-modal-header';
  const titleWrap = document.createElement('div');
  titleWrap.className = 'modal-title-wrap';
  titleWrap.appendChild(createIcon('key', 16));
  const titleEl = document.createElement('span');
  titleWrap.appendChild(titleEl);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'tb-btn';
  closeBtn.textContent = 'Close';
  header.append(titleWrap, closeBtn);

  const body = document.createElement('div');
  body.className = 'studio-modal-body';
  modal.append(header, body);
  backdrop.appendChild(modal);

  function close(): void {
    backdrop.hidden = true;
    body.replaceChildren();
  }

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  function openExport(): void {
    const cfg = loadSettings();
    titleEl.textContent = 'Export Custom Encrypted .kaalon Archive';
    body.replaceChildren();

    const desc = document.createElement('p');
    desc.className = 'modal-desc';
    desc.textContent =
      'Seal your site pages, styles, scripts, custom properties, and encryption key inside a portable .kaalon file.';

    const prefixLabel = document.createElement('label');
    prefixLabel.className = 'modal-label';
    prefixLabel.textContent = 'Custom Key Prefix & KDF Strength';

    const optRow = document.createElement('div');
    optRow.className = 'prop-grid';
    const prefixInput = document.createElement('input');
    prefixInput.type = 'text';
    prefixInput.className = 'prop-input';
    prefixInput.value = cfg.keyPrefix;
    prefixInput.placeholder = 'KLN';

    const caps = getEditionCapabilities();
    const kdfSel = document.createElement('select');
    kdfSel.className = 'prop-select';
    for (const o of [
      { v: 'standard', l: '150k PBKDF2 (Standard)' },
      { v: 'enterprise', l: '250k PBKDF2 (Enterprise)' },
      {
        v: 'ultra',
        l: caps.ultraKdfEncryption ? '310k PBKDF2 (High-Assurance)' : '310k PBKDF2 (Desktop Only)',
      },
    ]) {
      const opt = document.createElement('option');
      opt.value = o.v;
      opt.textContent = o.l;
      if (o.v === 'ultra' && !caps.ultraKdfEncryption) opt.disabled = true;
      if (o.v === cfg.kdfStrength) opt.selected = true;
      kdfSel.appendChild(opt);
    }
    optRow.append(prefixInput, kdfSel);

    const keyLabel = document.createElement('label');
    keyLabel.className = 'modal-label';
    keyLabel.textContent = 'Custom Key or Passphrase (.kaalon extension preserved)';

    const keyRow = document.createElement('div');
    keyRow.className = 'inline-add-row';
    const keyInput = document.createElement('input');
    keyInput.type = 'text';
    keyInput.className = 'prop-input';
    keyInput.value = cfg.defaultPassphrase || '';
    keyInput.placeholder = 'Enter your own key or click Generate Key';

    let generatedMode = false;

    const genBtn = document.createElement('button');
    genBtn.type = 'button';
    genBtn.className = 'tb-btn';
    genBtn.textContent = 'Generate Key';
    genBtn.addEventListener('click', () => {
      keyInput.value = generateTransferKey(prefixInput.value);
      generatedMode = true;
    });

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'tb-btn';
    copyBtn.textContent = 'Copy';
    copyBtn.addEventListener('click', async () => {
      if (!keyInput.value.trim()) return;
      try {
        await navigator.clipboard.writeText(keyInput.value.trim());
        onNotify('Transfer key copied');
      } catch {
        onNotify('Copy failed — select and copy manually');
      }
    });

    keyRow.append(keyInput, genBtn, copyBtn);

    const metaRow = document.createElement('div');
    metaRow.className = 'prop-grid';
    const authorIn = document.createElement('input');
    authorIn.type = 'text';
    authorIn.className = 'prop-input';
    authorIn.value = cfg.archiveAuthor;
    authorIn.placeholder = 'Author (optional)';
    const orgIn = document.createElement('input');
    orgIn.type = 'text';
    orgIn.className = 'prop-input';
    orgIn.value = cfg.archiveOrganization;
    orgIn.placeholder = 'Organization (optional)';
    metaRow.append(authorIn, orgIn);

    const projProt = store.getState().project.protection;
    const protSummary = document.createElement('div');
    protSummary.className = 'ent-summary-strip';
    const licText = projProt
      ? (projProt.licenseType === 'Custom' && projProt.customLicenseName ? projProt.customLicenseName : projProt.licenseType)
      : 'All Rights Reserved (Default)';
    const aiText = projProt?.blockAiTraining || projProt?.blockAiCrawlers ? 'AI Blocked' : 'AI Open';
    const noticeCount = projProt?.thirdPartyNotices?.length ?? 0;
    protSummary.textContent = `License: ${licText} | Commercial: ${projProt?.allowCommercialUse ? 'Yes' : 'Restricted'} | ${aiText}${projProt?.domainLock ? ` | Domain: ${projProt.domainLock}` : ''} | 3rd-Party Notices: ${noticeCount}`;

    const errEl = document.createElement('div');
    errEl.className = 'modal-error';
    errEl.hidden = true;

    const actions = document.createElement('div');
    actions.className = 'modal-actions';
    const exportBtn = document.createElement('button');
    exportBtn.type = 'button';
    exportBtn.className = 'tb-btn tb-btn-primary';
    exportBtn.textContent = 'Download .kaalon';
    exportBtn.addEventListener('click', async () => {
      exportBtn.disabled = true;
      try {
        const keyVal = keyInput.value.trim() || undefined;
        await exportKaalonEncryptedFile(store.getState().project, keyVal, generatedMode, {
          kdfStrength: kdfSel.value as KdfStrength,
          archiveMeta: {
            author: authorIn.value.trim() || projProt?.copyrightHolder || undefined,
            organization: orgIn.value.trim() || undefined,
            license: cfg.archiveLicense,
            versionTag: cfg.archiveVersionTag,
            keyPrefix: prefixInput.value.trim() || 'KLN',
            protection: projProt,
            customProperties: cfg.customProperties,
          },
        });
        close();
        onNotify(keyVal ? 'Exported custom-key .kaalon archive' : 'Exported encrypted .kaalon archive');
      } catch (err) {
        errEl.textContent = String(err);
        errEl.hidden = false;
      } finally {
        exportBtn.disabled = false;
      }
    });

    actions.appendChild(exportBtn);
    body.append(desc, protSummary, prefixLabel, optRow, keyLabel, keyRow, metaRow, errEl, actions);
    backdrop.hidden = false;
    keyInput.focus();
  }

  function openUnlock(bytes: Uint8Array, filename: string): void {
    titleEl.textContent = `Unlock ${filename}`;
    body.replaceChildren();

    const desc = document.createElement('p');
    desc.className = 'modal-desc';
    desc.textContent =
      'This .kaalon design archive is protected. Enter its transfer key or passphrase to import the site.';

    const keyLabel = document.createElement('label');
    keyLabel.className = 'modal-label';
    keyLabel.textContent = 'Transfer Key / Passphrase';

    const keyInput = document.createElement('input');
    keyInput.type = 'password';
    keyInput.className = 'prop-input';
    keyInput.placeholder = 'KLN-XXXX-XXXX-XXXX-XXXX or passphrase';

    const errEl = document.createElement('div');
    errEl.className = 'modal-error';
    errEl.hidden = true;

    const actions = document.createElement('div');
    actions.className = 'modal-actions';
    const unlockBtn = document.createElement('button');
    unlockBtn.type = 'button';
    unlockBtn.className = 'tb-btn tb-btn-primary';
    unlockBtn.textContent = 'Unlock & Import';

    const tryUnlock = async () => {
      unlockBtn.disabled = true;
      errEl.hidden = true;
      try {
        const project = await importKaalonEncryptedBytes(bytes, keyInput.value.trim());
        store.loadProject(project);
        close();
        onNotify(`Imported ${filename}`);
      } catch (err) {
        errEl.textContent =
          err instanceof KaalonCryptoError ? err.message : 'Unable to unlock archive.';
        errEl.hidden = false;
      } finally {
        unlockBtn.disabled = false;
      }
    };

    unlockBtn.addEventListener('click', () => {
      void tryUnlock();
    });
    keyInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') void tryUnlock();
    });

    actions.appendChild(unlockBtn);
    body.append(desc, keyLabel, keyInput, errEl, actions);
    backdrop.hidden = false;
    keyInput.focus();
  }

  return { element: backdrop, openExport, openUnlock, close };
}
