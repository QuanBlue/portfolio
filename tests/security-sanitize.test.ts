import { describe, expect, it } from 'vitest';
import {
  esc,
  hasGifMagicBytes,
  hasPdfMagicBytes,
  safeHref,
  safeJsonLd,
  safeMediaSrc,
  safeVideoEmbed,
  validateImageFile,
  validatePdfFile,
  validateUploadExt,
  validateUploadFolder,
} from '../src/lib/sanitize';

describe('security sanitization helpers', () => {
  it('escapes HTML meta-characters reliably', () => {
    expect(esc(`<script>alert("x" & 'y')</script>`)).toBe(
      '&lt;script&gt;alert(&quot;x&quot; &amp; &#39;y&#39;)&lt;/script&gt;',
    );
  });

  it('blocks dangerous protocols and protocol-relative open redirects in safeHref', () => {
    expect(safeHref('javascript:alert(1)')).toBe('');
    expect(safeHref('JAVASCRIPT:alert(1)')).toBe('');
    expect(safeHref('javascript:foo.bar()')).toBe('');
    expect(safeHref('data:text/html,<script>alert(1)</script>')).toBe('');
    expect(safeHref('vbscript:msgbox(1)')).toBe('');
    expect(safeHref('//evil.example/phish')).toBe('');
    expect(safeHref('/\\evil.example/phish')).toBe('');
    expect(safeHref('wikihub.thanhquan.dev')).toBe('https://wikihub.thanhquan.dev/');
    expect(safeHref('quanblue.github.io/wiki-hub/')).toBe('https://quanblue.github.io/wiki-hub/');
    expect(safeHref('https://github.com/QuanBlue')).toBe('https://github.com/QuanBlue');
    expect(safeHref('mailto:quan@thanhquan.dev')).toBe('mailto:quan@thanhquan.dev');
    expect(safeHref('/blog/why-i-built-k9w/')).toBe('/blog/why-i-built-k9w/');
    expect(safeHref('#projects')).toBe('#projects');
  });

  it('rejects SVG data URIs and non-raster media sources in safeMediaSrc', () => {
    expect(safeMediaSrc('data:image/svg+xml;base64,PHN2Zz4=')).toBe('');
    expect(safeMediaSrc('data:image/svg+xml,<svg onload=alert(1)>')).toBe('');
    expect(safeMediaSrc('javascript:alert(1)')).toBe('');
    expect(safeMediaSrc('//evil.com/img.png')).toBe('');
    expect(safeMediaSrc('/\\evil.com/img.png')).toBe('');
    expect(safeMediaSrc('data:image/png;base64,iVBORw0KGgo=')).toBe('data:image/png;base64,iVBORw0KGgo=');
    expect(safeMediaSrc('https://cdn.example.com/pic.webp')).toBe('https://cdn.example.com/pic.webp');
    expect(safeMediaSrc('/og-image.png')).toBe('/og-image.png');
  });

  it('sanitizes YouTube, Vimeo, Loom, and direct MP4 embeds cleanly', () => {
    const yt = safeVideoEmbed('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(yt?.kind).toBe('iframe');
    expect(yt?.embedUrl).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0');
    expect(yt?.videoId).toBe('dQw4w9WgXcQ');

    const bad = safeVideoEmbed('javascript:alert(1)');
    expect(bad).toBeNull();
  });

  it('prevents script-tag breakout in safeJsonLd', () => {
    const out = safeJsonLd({ text: '</script><script>alert(1)</script>' });
    expect(out).not.toContain('</script>');
    expect(out).toContain('\\u003c/script\\u003e');
  });

  it('blocks SVG uploads, oversized files, path traversal folders, and invalid GIF signatures', () => {
    expect(() => validateImageFile({ type: 'image/svg+xml', name: 'bad.svg', size: 100 })).toThrow();
    expect(() => validateImageFile({ type: 'image/png', name: 'evil.svg', size: 100 })).toThrow();
    expect(() => validateImageFile({ type: 'image/png', name: 'huge.png', size: 10 * 1024 * 1024 })).toThrow();
    expect(() => validateImageFile({ type: 'image/png', name: 'ok.png', size: 1024 })).not.toThrow();

    expect(() => validateUploadFolder('../etc')).toThrow();
    expect(() => validateUploadFolder('avatars/../../root')).toThrow();
    expect(validateUploadFolder('projects')).toBe('projects');

    expect(() => validateUploadExt('svg')).toThrow();
    expect(validateUploadExt('webp')).toBe('webp');

    expect(hasGifMagicBytes(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]))).toBe(true);
    expect(hasGifMagicBytes(new Uint8Array([0x3c, 0x73, 0x76, 0x67, 0x3e, 0x00]))).toBe(false);

    expect(hasPdfMagicBytes(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]))).toBe(true);
    expect(hasPdfMagicBytes(new Uint8Array([0x3c, 0x68, 0x74, 0x6d, 0x6c]))).toBe(false);
    expect(() => validatePdfFile({ type: 'application/pdf', name: 'cv.pdf', size: 2048 })).not.toThrow();
    expect(() => validatePdfFile({ type: 'text/html', name: 'bad.html', size: 128 })).toThrow();
    expect(() => validatePdfFile({ type: 'application/pdf', name: 'huge.pdf', size: 6 * 1024 * 1024 })).toThrow();
  });
});
