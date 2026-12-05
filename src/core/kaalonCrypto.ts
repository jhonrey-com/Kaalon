import type { KaalonProject, KaalonProtectionConfig } from './types';

export type KaalonCryptoErrorCode =
  | 'INVALID_FORMAT'
  | 'KEY_REQUIRED'
  | 'WRONG_KEY_OR_DAMAGED'
  | 'TAMPERED';

export class KaalonCryptoError extends Error {
  readonly code: KaalonCryptoErrorCode;

  constructor(code: KaalonCryptoErrorCode, message: string) {
    super(message);
    this.name = 'KaalonCryptoError';
    this.code = code;
  }
}

export const KLNX_MAGIC = [0x4b, 0x4c, 0x4e, 0x58] as const; // "KLNX"
export const KLNX_VERSION = 1;
export const KLNX_HEADER_SIZE = 66; // 4 magic + 1 version + 1 flags + 16 salt + 12 iv + 32 sha256
const PBKDF2_ITERATIONS = 150_000;

export interface KaalonArchiveMeta {
  author?: string;
  organization?: string;
  license?: string;
  versionTag?: string;
  keyPrefix?: string;
  copyright?: string;
  commercialRights?: string;
  aiPolicy?: string;
  thirdPartyCount?: number;
  integritySha256?: string;
  protection?: KaalonProtectionConfig;
  customProperties?: Record<string, string>;
}

const FLAG_KEY_PROTECTED = 0x01;
const FLAG_TRANSFER_KEY = 0x02;
const FLAG_KDF_ENTERPRISE = 0x04;
const FLAG_KDF_ULTRA = 0x08;

// Internal format seed so default .kaalon packages remain opaque outside Kaalon
const KLNX_FORMAT_SEED = new Uint8Array([
  0x4b, 0x61, 0x61, 0x6c, 0x6f, 0x6e, 0x2d, 0x4b,
  0x4c, 0x4e, 0x58, 0x2d, 0x32, 0x30, 0x32, 0x36,
  0x2d, 0x53, 0x65, 0x61, 0x6c, 0x2d, 0x56, 0x31,
  0x2d, 0x4f, 0x70, 0x65, 0x6e, 0x57, 0x65, 0x62,
]);

function getCrypto(): Crypto {
  const c = globalThis.crypto;
  if (!c || !c.subtle) {
    throw new KaalonCryptoError(
      'TAMPERED',
      'Web Crypto engine is unavailable in this environment.'
    );
  }
  return c;
}

function toArrayBuffer(u8: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(u8.byteLength);
  copy.set(u8);
  return copy.buffer;
}

async function sha256(bytes: Uint8Array): Promise<Uint8Array> {
  const digest = await getCrypto().subtle.digest('SHA-256', toArrayBuffer(bytes));
  return new Uint8Array(digest);
}

function equalBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function concatBytes(...parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((acc, p) => acc + p.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

async function deriveAesKey(
  salt: Uint8Array,
  keyString?: string,
  iterationsOverride?: number
): Promise<CryptoKey> {
  const subtle = getCrypto().subtle;
  const cleanKey = keyString?.trim();
  const secretBytes = cleanKey
    ? new TextEncoder().encode(`KLNX_KEY_V1:${cleanKey}`)
    : concatBytes(KLNX_FORMAT_SEED, salt);

  const baseKey = await subtle.importKey('raw', toArrayBuffer(secretBytes), 'PBKDF2', false, [
    'deriveKey',
  ]);

  const iterations = cleanKey ? (iterationsOverride ?? PBKDF2_ITERATIONS) : 10_000;
  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export function generateTransferKey(prefix = 'KLN'): string {
  const cleanPrefix = prefix.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  const safePrefix = cleanPrefix.length >= 2 ? cleanPrefix : 'KLN';
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(16);
  getCrypto().getRandomValues(bytes);
  const chars = Array.from(bytes, (b) => alphabet[b % alphabet.length]);
  return `${safePrefix}-${chars.slice(0, 4).join('')}-${chars.slice(4, 8).join('')}-${chars
    .slice(8, 12)
    .join('')}-${chars.slice(12, 16).join('')}`;
}

export function isEncryptedKaalonFile(bytes: Uint8Array): boolean {
  if (bytes.length < KLNX_HEADER_SIZE) return false;
  return (
    bytes[0] === KLNX_MAGIC[0] &&
    bytes[1] === KLNX_MAGIC[1] &&
    bytes[2] === KLNX_MAGIC[2] &&
    bytes[3] === KLNX_MAGIC[3]
  );
}

export async function encodeKaalonArchive(
  project: KaalonProject,
  options: {
    key?: string;
    isTransferKey?: boolean;
    kdfStrength?: 'standard' | 'enterprise' | 'ultra';
    archiveMeta?: KaalonArchiveMeta;
  } = {}
): Promise<Uint8Array> {
  const cryptoApi = getCrypto();
  const salt = cryptoApi.getRandomValues(new Uint8Array(16));
  const iv = cryptoApi.getRandomValues(new Uint8Array(12));

  const mergedMeta: KaalonArchiveMeta = { ...(options.archiveMeta ?? {}) };
  const activeProtection = mergedMeta.protection ?? project.protection;
  if (activeProtection) {
    const protCopy: KaalonProtectionConfig = {
      ...structuredClone(activeProtection),
      watermarkId: activeProtection.watermarkId?.trim() || generateTransferKey('WM').slice(0, 14),
    };
    mergedMeta.protection = protCopy;
    if (!mergedMeta.license) {
      mergedMeta.license =
        protCopy.licenseType === 'Custom' && protCopy.customLicenseName?.trim()
          ? protCopy.customLicenseName.trim()
          : protCopy.licenseType;
    }
    if (!mergedMeta.copyright && protCopy.copyrightHolder.trim()) {
      mergedMeta.copyright = `Copyright (c) ${protCopy.copyrightYear || new Date().getFullYear()} ${protCopy.copyrightHolder.trim()}`;
    }
    if (!mergedMeta.commercialRights) {
      mergedMeta.commercialRights = `commercial:${protCopy.allowCommercialUse ? 'yes' : 'no'};redistribute:${protCopy.allowRedistribution ? 'yes' : 'no'};resale:${protCopy.allowResale ? 'yes' : 'no'}`;
    }
    if (!mergedMeta.aiPolicy) {
      mergedMeta.aiPolicy = protCopy.blockAiTraining || protCopy.blockAiCrawlers ? 'noai,noimageai,tdm-reserved' : 'unrestricted';
    }
    mergedMeta.thirdPartyCount = protCopy.thirdPartyNotices?.length ?? 0;
  }

  const projectBytes = new TextEncoder().encode(JSON.stringify(project));
  const projectDigest = await sha256(projectBytes);
  mergedMeta.integritySha256 = Array.from(projectDigest, (b) => b.toString(16).padStart(2, '0')).join('');

  const payloadJson = JSON.stringify({
    format: 'kaalon-archive-v1',
    exportedAt: new Date().toISOString(),
    meta: mergedMeta,
    project,
  });
  const plainBytes = new TextEncoder().encode(payloadJson);
  const digest = await sha256(plainBytes);

  const cleanKey = options.key?.trim();
  const kdfStrength = options.kdfStrength ?? 'standard';
  const iterations = kdfStrength === 'ultra' ? 310_000 : kdfStrength === 'enterprise' ? 250_000 : PBKDF2_ITERATIONS;

  let flags = 0;
  if (cleanKey) {
    flags |= FLAG_KEY_PROTECTED;
    if (options.isTransferKey) {
      flags |= FLAG_TRANSFER_KEY;
    }
    if (kdfStrength === 'enterprise') flags |= FLAG_KDF_ENTERPRISE;
    if (kdfStrength === 'ultra') flags |= FLAG_KDF_ULTRA;
  }

  const aesKey = await deriveAesKey(salt, cleanKey, iterations);
  const encryptedBuf = await cryptoApi.subtle.encrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    aesKey,
    toArrayBuffer(plainBytes)
  );
  const cipherBytes = new Uint8Array(encryptedBuf);

  const header = new Uint8Array(KLNX_HEADER_SIZE);
  header.set(KLNX_MAGIC, 0);
  header[4] = KLNX_VERSION;
  header[5] = flags;
  header.set(salt, 6);
  header.set(iv, 22);
  header.set(digest, 34);

  return concatBytes(header, cipherBytes);
}

export async function decodeKaalonArchiveWithMeta(
  bytes: Uint8Array,
  key?: string
): Promise<{ project: KaalonProject; meta: KaalonArchiveMeta }> {
  if (!isEncryptedKaalonFile(bytes)) {
    throw new KaalonCryptoError('INVALID_FORMAT', 'Not a valid encrypted .kaalon archive.');
  }

  const version = bytes[4];
  if (version !== KLNX_VERSION) {
    throw new KaalonCryptoError('INVALID_FORMAT', `Unsupported .kaalon archive version (${version}).`);
  }

  const flags = bytes[5];
  const salt = bytes.slice(6, 22);
  const iv = bytes.slice(22, 34);
  const expectedDigest = bytes.slice(34, 66);
  const cipherBytes = bytes.slice(KLNX_HEADER_SIZE);

  const cleanKey = key?.trim();
  if ((flags & FLAG_KEY_PROTECTED) !== 0 && !cleanKey) {
    throw new KaalonCryptoError(
      'KEY_REQUIRED',
      'This .kaalon archive is protected with a transfer key or passphrase.'
    );
  }

  const iterations =
    (flags & FLAG_KDF_ULTRA) !== 0
      ? 310_000
      : (flags & FLAG_KDF_ENTERPRISE) !== 0
        ? 250_000
        : PBKDF2_ITERATIONS;

  const aesKey = await deriveAesKey(
    salt,
    (flags & FLAG_KEY_PROTECTED) !== 0 ? cleanKey : undefined,
    iterations
  );

  let plainBytes: Uint8Array;
  try {
    const decrypted = await getCrypto().subtle.decrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(iv) },
      aesKey,
      toArrayBuffer(cipherBytes)
    );
    plainBytes = new Uint8Array(decrypted);
  } catch {
    throw new KaalonCryptoError(
      'WRONG_KEY_OR_DAMAGED',
      'Incorrect key or damaged .kaalon archive.'
    );
  }

  const actualDigest = await sha256(plainBytes);
  if (!equalBytes(actualDigest, expectedDigest)) {
    throw new KaalonCryptoError(
      'TAMPERED',
      'Archive integrity check failed. File may have been modified.'
    );
  }

  const parsed = JSON.parse(new TextDecoder().decode(plainBytes)) as {
    format?: string;
    meta?: KaalonArchiveMeta;
    project?: KaalonProject;
  };
  if (!parsed?.project?.manifest || !Array.isArray(parsed.project.pages)) {
    throw new KaalonCryptoError('INVALID_FORMAT', 'Archive payload is missing project structure.');
  }
  return { project: parsed.project, meta: parsed.meta ?? {} };
}

export async function decodeKaalonArchive(
  bytes: Uint8Array,
  key?: string
): Promise<KaalonProject> {
  const res = await decodeKaalonArchiveWithMeta(bytes, key);
  return res.project;
}
