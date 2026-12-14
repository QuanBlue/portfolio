/**
 * Security-first escaping, URL/media sanitization, JSON-LD encoding, and upload validation.
 */

export function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escXml(value: unknown): string {
  return esc(value);
}

/** Strips ASCII control characters & newlines before URL parsing. */
function cleanRawUrl(raw: unknown): string {
  return String(raw ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim();
}

/**
 * Sanitizes navigational hrefs.
 * Allows only:
 * - http:// and https://
 * - mailto:
 * - #fragment
 * - single-slash internal paths (/blog/...) — explicitly rejects protocol-relative //evil.com
 * - explicit ./ relative paths
 */
export function safeHref(url: unknown, fallback = ''): string {
  const u = cleanRawUrl(url);
  if (!u) return fallback;
  if (/^#[^\s]*$/.test(u)) return u;
  if (/^\.\/[^\s]*$/.test(u)) return u;
  if (/^\/(?![/\\])[^\s]*$/.test(u)) return u;
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(u)) return u;

  try {
    const parsed = new URL(u);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return fallback;
  } catch {
    // Allow bare hostnames entered in Admin without scheme (e.g. wikihub.thanhquan.dev)
    if (
      !/^[a-z][a-z0-9+.-]*:/i.test(u) &&
      /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+(?::\d{1,5})?(?:[/?#][^\s]*)?$/i.test(u)
    ) {
      try {
        const parsed = new URL(`https://${u}`);
        if (parsed.protocol === 'https:') {
          return parsed.href;
        }
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

/**
 * Sanitizes image/media URLs.
 * Allows only http(s), single-slash internal paths, ./ relative paths,
 * and strict raster data URLs (png/jpeg/webp/gif/avif). Rejects SVG data URLs.
 */
export function safeMediaSrc(url: unknown): string {
  const u = cleanRawUrl(url);
  if (!u) return '';
  if (/^\/(?![/\\])/.test(u) || /^\.\//.test(u)) return u;
  if (/^data:image\/(?:png|jpeg|jpg|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i.test(u)) {
    return u;
  }
  try {
    const parsed = new URL(u);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

export interface VideoEmbedInfo {
  kind: 'iframe' | 'video' | 'external';
  embedUrl: string;
  rawUrl: string;
  provider: string;
  videoId?: string;
}

/**
 * Validates and converts YouTube, Vimeo, Loom, or MP4/WebM demo URLs into safe embed descriptors.
 */
export function safeVideoEmbed(rawUrl?: unknown): VideoEmbedInfo | null {
  const safe = safeHref(rawUrl);
  if (!safe || safe.startsWith('#') || safe.startsWith('mailto:')) return null;

  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(safe)) {
    return { kind: 'video', embedUrl: safe, rawUrl: safe, provider: 'Video' };
  }

  try {
    const u = new URL(safe);
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    const segs = u.pathname.split('/').filter(Boolean);

    if (host === 'youtu.be' && segs[0] && /^[A-Za-z0-9_-]{6,20}$/.test(segs[0])) {
      return {
        kind: 'iframe',
        embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(segs[0])}?rel=0`,
        rawUrl: safe,
        provider: 'YouTube',
        videoId: segs[0],
      };
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = u.searchParams.get('v');
      const ytId =
        vParam ||
        ((segs[0] === 'embed' || segs[0] === 'shorts' || segs[0] === 'live') && segs[1] ? segs[1] : '');
      if (ytId && /^[A-Za-z0-9_-]{6,20}$/.test(ytId)) {
        return {
          kind: 'iframe',
          embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?rel=0`,
          rawUrl: safe,
          provider: 'YouTube',
          videoId: ytId,
        };
      }
    }

    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const id = segs.find((s) => /^\d{4,15}$/.test(s));
      if (id) {
        return {
          kind: 'iframe',
          embedUrl: `https://player.vimeo.com/video/${id}`,
          rawUrl: safe,
          provider: 'Vimeo',
        };
      }
    }

    if (host === 'loom.com' && (segs[0] === 'share' || segs[0] === 'embed') && segs[1] && /^[A-Za-z0-9]{10,48}$/.test(segs[1])) {
      return {
        kind: 'iframe',
        embedUrl: `https://www.loom.com/embed/${encodeURIComponent(segs[1])}`,
        rawUrl: safe,
        provider: 'Loom',
      };
    }
  } catch {
    return null;
  }

  return { kind: 'external', embedUrl: safe, rawUrl: safe, provider: 'Video' };
}

/**
 * Safely serializes JSON-LD payloads for inline `<script type="application/ld+json">`
 * without allowing `</script>` breakout.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

const ALLOWED_UPLOAD_EXT = new Set(['png', 'webp', 'jpg', 'gif']);
const ALLOWED_RASTER_MIME = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif']);
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function validateUploadFolder(folder: string): string {
  const clean = String(folder || '').trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9_-]{0,31}$/.test(clean)) {
    throw new Error('Invalid upload folder identifier.');
  }
  return clean;
}

export function validateUploadExt(ext: string): 'png' | 'webp' | 'jpg' | 'gif' {
  const clean = String(ext || '').trim().toLowerCase();
  if (!ALLOWED_UPLOAD_EXT.has(clean)) {
    throw new Error('Unsupported image format. Allowed: PNG, WebP, JPG, GIF.');
  }
  return clean as 'png' | 'webp' | 'jpg' | 'gif';
}

export function validateImageFile(file: { type: string; name: string; size: number }): void {
  const name = String(file.name || '').toLowerCase();
  const type = String(file.type || '').toLowerCase();
  if (type === 'image/svg+xml' || name.endsWith('.svg') || name.endsWith('.svgz')) {
    throw new Error('SVG uploads are blocked for security. Please upload PNG, JPG, WebP, or GIF.');
  }
  if (type && !ALLOWED_RASTER_MIME.has(type)) {
    throw new Error('Unsupported image MIME type. Please upload PNG, JPG, WebP, or GIF.');
  }
  if (!file.size || file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image must be smaller than 5 MB.');
  }
}

export function hasGifMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 6) return false;
  const header = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3], bytes[4], bytes[5]);
  return header === 'GIF87a' || header === 'GIF89a';
}

export const MAX_PDF_BYTES = 5 * 1024 * 1024;

/** Checks the %PDF- magic header at byte 0. */
export function hasPdfMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false;
  const header = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3], bytes[4]);
  return header === '%PDF-';
}

/** Validates PDF resume/document metadata before inspecting bytes and uploading. */
export function validatePdfFile(file: { type: string; name: string; size: number }): void {
  const name = String(file.name || '').toLowerCase();
  const type = String(file.type || '').toLowerCase();
  const isPdfType = type === 'application/pdf' || (!type && name.endsWith('.pdf'));
  if (!isPdfType || !name.endsWith('.pdf')) {
    throw new Error('Only PDF files (.pdf) are supported for Crew Manifest / CV upload.');
  }
  if (!file.size || file.size > MAX_PDF_BYTES) {
    throw new Error('PDF must be smaller than 5 MB.');
  }
}
