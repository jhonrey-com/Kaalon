import { describe, expect, it } from 'vitest';
import { createBlockNode } from '../src/core/blocks';
import {
  decodeKaalonArchive,
  decodeKaalonArchiveWithMeta,
  encodeKaalonArchive,
  generateTransferKey,
  isEncryptedKaalonFile,
  KaalonCryptoError,
} from '../src/core/kaalonCrypto';
import { createEmptyProject } from '../src/core/state';

describe('kaalonCrypto', () => {
  it('generates formatted KLN transfer keys', () => {
    const key = generateTransferKey();
    expect(key).toMatch(/^KLN-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  });

  it('round-trips default encrypted .kaalon archive without explicit key', async () => {
    const project = createEmptyProject('Sealed Site');
    const h1 = createBlockNode('heading')!;
    h1.text = 'Encrypted Portable Project';
    project.pages[0].root.children.push(h1);

    const bytes = await encodeKaalonArchive(project);
    expect(isEncryptedKaalonFile(bytes)).toBe(true);

    const decoded = await decodeKaalonArchive(bytes);
    expect(decoded.manifest.name).toBe('Sealed Site');
    expect(decoded.pages[0].root.children[0].text).toBe('Encrypted Portable Project');
  });

  it('requires key when protected and rejects wrong keys or tampered bytes', async () => {
    const project = createEmptyProject('Keyed Site');
    const key = generateTransferKey();
    const bytes = await encodeKaalonArchive(project, { key, isTransferKey: true });

    await expect(decodeKaalonArchive(bytes)).rejects.toMatchObject({
      name: 'KaalonCryptoError',
      code: 'KEY_REQUIRED',
    } satisfies Partial<KaalonCryptoError>);

    await expect(decodeKaalonArchive(bytes, 'KLN-WRONG-KEY0-0000-0000')).rejects.toMatchObject({
      code: 'WRONG_KEY_OR_DAMAGED',
    });

    const decoded = await decodeKaalonArchive(bytes, key);
    expect(decoded.manifest.name).toBe('Keyed Site');

    // Flip a ciphertext byte to verify tamper detection
    const tampered = new Uint8Array(bytes);
    tampered[tampered.length - 5] ^= 0xff;
    await expect(decodeKaalonArchive(tampered, key)).rejects.toThrow();
  });

  it('supports custom key prefixes, enterprise KDF iterations, and embedded archive metadata', async () => {
    const project = createEmptyProject('Enterprise Portal');
    const customKey = generateTransferKey('acme!!');
    expect(customKey).toMatch(/^ACME-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);

    const bytes = await encodeKaalonArchive(project, {
      key: customKey,
      isTransferKey: true,
      kdfStrength: 'enterprise',
      archiveMeta: {
        author: 'Studio Ops',
        organization: 'Acme Corp',
        license: 'Commercial',
        versionTag: '2.4.0',
        keyPrefix: 'ACME',
        customProperties: { region: 'eu-west-1', tier: 'commercial' },
      },
    });

    expect((bytes[5] & 0x04) !== 0).toBe(true);
    const { project: decoded, meta } = await decodeKaalonArchiveWithMeta(bytes, customKey);
    expect(decoded.manifest.name).toBe('Enterprise Portal');
    expect(meta?.author).toBe('Studio Ops');
    expect(meta?.organization).toBe('Acme Corp');
    expect(meta?.license).toBe('Commercial');
    expect(meta?.versionTag).toBe('2.4.0');
    expect(meta?.keyPrefix).toBe('ACME');
    expect(meta?.customProperties).toEqual({ region: 'eu-west-1', tier: 'commercial' });
  });
});
