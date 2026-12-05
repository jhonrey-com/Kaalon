import { describe, expect, it } from 'vitest';
import { parseVideoEmbedUrl, sanitizeImageSrc } from '../src/core/mediaTools';

describe('mediaTools URL & embed parsers', () => {
  it('parses YouTube watch, youtu.be, Shorts, Vimeo, and direct video URLs safely', () => {
    const ytWatch = parseVideoEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(ytWatch).toEqual({
      kind: 'iframe',
      provider: 'youtube',
      src: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
      label: 'YouTube Video',
    });

    const ytShort = parseVideoEmbedUrl('https://youtu.be/abc123_XYZ');
    expect(ytShort?.src).toBe('https://www.youtube-nocookie.com/embed/abc123_XYZ');

    const vimeo = parseVideoEmbedUrl('https://vimeo.com/123456789');
    expect(vimeo?.kind).toBe('iframe');
    expect(vimeo?.src).toBe('https://player.vimeo.com/video/123456789');

    const mp4 = parseVideoEmbedUrl('https://cdn.example.org/demo.mp4');
    expect(mp4?.kind).toBe('video');
    expect(mp4?.src).toBe('https://cdn.example.org/demo.mp4');
  });

  it('rejects javascript: and data: schemes for video embeds and unsafe images', () => {
    expect(parseVideoEmbedUrl('javascript:alert(1)')).toBeNull();
    expect(parseVideoEmbedUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeImageSrc('javascript:alert(1)')).toBeNull();
    expect(sanitizeImageSrc('https://cdn.example.org/photo.webp')).toBe('https://cdn.example.org/photo.webp');
  });
});
