export interface ParsedVideoEmbed {
  kind: 'iframe' | 'video';
  provider: 'youtube' | 'vimeo' | 'direct';
  src: string;
  label: string;
}

const SAFE_ID_RE = /^[A-Za-z0-9_-]{6,32}$/;
const VIMEO_ID_RE = /^[0-9]{4,16}$/;

export function parseVideoEmbedUrl(rawUrl: string): ParsedVideoEmbed | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');

  if (host === 'youtu.be') {
    const id = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
    if (!SAFE_ID_RE.test(id)) return null;
    return {
      kind: 'iframe',
      provider: 'youtube',
      src: `https://www.youtube-nocookie.com/embed/${id}`,
      label: 'YouTube Video',
    };
  }

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
    let id = parsed.searchParams.get('v') ?? '';
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (!id && parts.length >= 2 && (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live')) {
      id = parts[1];
    }
    if (!SAFE_ID_RE.test(id)) return null;
    return {
      kind: 'iframe',
      provider: 'youtube',
      src: `https://www.youtube-nocookie.com/embed/${id}`,
      label: 'YouTube Video',
    };
  }

  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const parts = parsed.pathname.split('/').filter(Boolean);
    const id = parts[parts.length - 1] ?? '';
    if (!VIMEO_ID_RE.test(id)) return null;
    return {
      kind: 'iframe',
      provider: 'vimeo',
      src: `https://player.vimeo.com/video/${id}`,
      label: 'Vimeo Video',
    };
  }

  return {
    kind: 'video',
    provider: 'direct',
    src: parsed.toString(),
    label: 'Direct Video Stream',
  };
}

export function sanitizeImageSrc(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('assets/') || trimmed.startsWith('./assets/')) {
    return trimmed;
  }
  if (/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,/i.test(trimmed)) {
    return trimmed;
  }
  try {
    const u = new URL(trimmed);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
  } catch {
    return null;
  }
  return null;
}

export function readFileAsDataUrl(file: File, maxBytes = 4 * 1024 * 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > maxBytes) {
      reject(new Error(`File "${file.name}" exceeds ${Math.round(maxBytes / (1024 * 1024))} MB limit`));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Failed to read media file'));
    };
    reader.onerror = () => reject(new Error('File read aborted'));
    reader.readAsDataURL(file);
  });
}

export function sanitizeSvgCode(rawSvg: string): string | null {
  const trimmed = rawSvg.trim();
  if (!trimmed) return null;
  const openIdx = trimmed.search(/<svg[\s>]/i);
  const closeIdx = trimmed.toLowerCase().lastIndexOf('</svg>');
  if (openIdx === -1 || closeIdx === -1 || closeIdx < openIdx) return null;

  let svg = trimmed.slice(openIdx, closeIdx + 6);
  svg = svg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(?:href|xlink:href)\s*=\s*(?:"\s*(?:javascript:|data:text\/html)[^"]*"|'\s*(?:javascript:|data:text\/html)[^']*')/gi, '');

  if (!/xmlns\s*=/i.test(svg)) {
    svg = svg.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  return svg;
}

export function resolveIconifySlugUrl(slug: string, color?: string): string | null {
  const clean = slug.trim();
  if (!/^[a-z0-9-]+:[a-z0-9-]+$/i.test(clean)) return null;
  const [prefix, name] = clean.split(':');
  const colorParam =
    color && /^#[0-9a-fA-F]{3,8}$/.test(color.trim())
      ? `?color=${encodeURIComponent(color.trim())}`
      : '';
  return `https://api.iconify.design/${prefix.toLowerCase()}/${name.toLowerCase()}.svg${colorParam}`;
}

export type ParsedMediaSnippet =
  | { kind: 'svg'; html: string }
  | { kind: 'img'; src: string; alt: string }
  | { kind: 'iconify'; src: string; slug: string }
  | { kind: 'url'; src: string };

export function parseMediaCodeSnippet(raw: string): ParsedMediaSnippet | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const cleanSvg = sanitizeSvgCode(trimmed);
  if (cleanSvg) {
    return { kind: 'svg', html: cleanSvg };
  }

  if (/^<img\b/i.test(trimmed)) {
    const srcMatch = trimmed.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const altMatch = trimmed.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const rawSrc = (srcMatch?.[1] ?? srcMatch?.[2] ?? '').trim();
    const safeSrc = sanitizeImageSrc(rawSrc);
    if (!safeSrc) return null;
    return {
      kind: 'img',
      src: safeSrc,
      alt: (altMatch?.[1] ?? altMatch?.[2] ?? 'Inserted image').trim(),
    };
  }

  const iconUrl = resolveIconifySlugUrl(trimmed);
  if (iconUrl) {
    return { kind: 'iconify', src: iconUrl, slug: trimmed };
  }

  const safeUrl = sanitizeImageSrc(trimmed);
  if (safeUrl) {
    return { kind: 'url', src: safeUrl };
  }

  return null;
}
