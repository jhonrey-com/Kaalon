const MAGIC = new TextEncoder().encode('KAALON01');
const ITERATIONS = 150000;

/** Computes lowercase hex SHA-256 digest of text bytes using WebCrypto. */
export async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function deriveAesKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const baseKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: ITERATIONS, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/** Encrypts UTF-8 archive bytes into a self-contained KAALON01 AES-256-GCM envelope. */
export async function sealKaalonBytes(plain: Uint8Array, passphrase: string): Promise<Uint8Array> {
  if (!passphrase || passphrase.length < 4) {
    throw new Error('Passphrase must be at least 4 characters');
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt);
  const cipher = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, plain as BufferSource)
  );
  const out = new Uint8Array(MAGIC.length + salt.length + iv.length + cipher.length);
  out.set(MAGIC, 0);
  out.set(salt, MAGIC.length);
  out.set(iv, MAGIC.length + salt.length);
  out.set(cipher, MAGIC.length + salt.length + iv.length);
  return out;
}

/** Decrypts a KAALON01 AES-256-GCM archive envelope or throws on bad key/tamper. */
export async function openKaalonBytes(sealed: Uint8Array, passphrase: string): Promise<Uint8Array> {
  const minLen = MAGIC.length + 16 + 12 + 16;
  if (sealed.length < minLen) throw new Error('Archive is truncated or invalid');
  for (let i = 0; i < MAGIC.length; i++) {
    if (sealed[i] !== MAGIC[i]) throw new Error('Invalid archive header');
  }
  const salt = sealed.slice(MAGIC.length, MAGIC.length + 16);
  const iv = sealed.slice(MAGIC.length + 16, MAGIC.length + 28);
  const cipher = sealed.slice(MAGIC.length + 28);
  const key = await deriveAesKey(passphrase, salt);
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    cipher as BufferSource
  );
  return new Uint8Array(plain);
}
