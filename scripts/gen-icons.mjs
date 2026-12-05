import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const iconsDir = resolve(rootDir, 'src-tauri', 'icons');
mkdirSync(iconsDir, { recursive: true });

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function pointInPoly(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function inRoundedRect(x, y, rx0, ry0, w, h, r) {
  if (x < rx0 || x > rx0 + w || y < ry0 || y > ry0 + h) return false;
  const cx = Math.max(rx0 + r, Math.min(x, rx0 + w - r));
  const cy = Math.max(ry0 + r, Math.min(y, ry0 + h - r));
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

// Transparent borderless 64x64 K monogram matching public/kaalon-logo.svg
const UPPER_WING = [
  [27.8, 30.8],
  [45.8, 8.0],
  [54.2, 8.0],
  [35.4, 33.4],
];
const LOWER_LEG = [
  [27.8, 33.2],
  [35.4, 30.6],
  [54.2, 56.0],
  [45.8, 56.0],
];

function sampleLogo(gx, gy) {
  // Rounded-terminal spine
  if (inRoundedRect(gx, gy, 11.0, 8.0, 11.5, 48.0, 5.75)) {
    return [248, 250, 252, 255];
  }
  // Smooth gradient upper wing
  if (pointInPoly(gx, gy, UPPER_WING)) {
    const t = Math.max(0, Math.min(1, (gx - 28) / 26));
    return [
      Math.round(59 + (96 - 59) * t),
      Math.round(130 + (165 - 130) * t),
      Math.round(246 + (250 - 246) * t),
      255,
    ];
  }
  // Lower foundation leg
  if (pointInPoly(gx, gy, LOWER_LEG)) {
    return [226, 232, 240, 255];
  }
  return [0, 0, 0, 0];
}

function renderKaalonPng(size) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  const sub = 4;
  const offsets = [0.125, 0.375, 0.625, 0.875];

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0;
    for (let x = 0; x < size; x++) {
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let aSum = 0;

      for (let sy = 0; sy < sub; sy++) {
        for (let sx = 0; sx < sub; sx++) {
          const gx = ((x + offsets[sx]) / size) * 64;
          const gy = ((y + offsets[sy]) / size) * 64;
          const [sr, sg, sb, sa] = sampleLogo(gx, gy);
          const alpha = sa / 255;
          rSum += sr * alpha;
          gSum += sg * alpha;
          bSum += sb * alpha;
          aSum += alpha;
        }
      }

      const samples = sub * sub;
      const outA = aSum / samples;
      const idx = rowStart + 1 + x * 4;
      if (outA <= 0.001) {
        raw[idx] = 0;
        raw[idx + 1] = 0;
        raw[idx + 2] = 0;
        raw[idx + 3] = 0;
      } else {
        raw[idx] = Math.round(rSum / aSum);
        raw[idx + 1] = Math.round(gSum / aSum);
        raw[idx + 2] = Math.round(bSum / aSum);
        raw[idx + 3] = Math.round(outA * 255);
      }
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const idat = deflateSync(raw);
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function buildIcoFromPng(pngBuf, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);

  const entry = Buffer.alloc(16);
  entry[0] = size >= 256 ? 0 : size;
  entry[1] = size >= 256 ? 0 : size;
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(pngBuf.length, 8);
  entry.writeUInt32LE(22, 12);

  return Buffer.concat([header, entry, pngBuf]);
}

writeFileSync(resolve(iconsDir, '32x32.png'), renderKaalonPng(32));
writeFileSync(resolve(iconsDir, '128x128.png'), renderKaalonPng(128));
const png256 = renderKaalonPng(256);
writeFileSync(resolve(iconsDir, 'icon.png'), png256);
writeFileSync(resolve(iconsDir, 'icon.ico'), buildIcoFromPng(png256, 256));
console.log('Generated 4x4 supersampled Kaalon icons in src-tauri/icons');
