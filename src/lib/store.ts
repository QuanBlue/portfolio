/**
 * Browser-side content store (IndexedDB) + live Supabase merge + hardened image processing.
 */
import {
  defaultPortfolioData,
  mergePortfolioData,
  normalizePortfolioData,
  portfolioData,
  type PortfolioData,
} from '../data/portfolio';
import { buildDraft, diffPortfolioKeys, type PortfolioKey } from './admin-draft';
import { hasGifMagicBytes, validateImageFile } from './sanitize';
import { fetchAdminPrivateRemote, fetchRemote, isSupabaseConfigured } from './supabase';

const DB_NAME = 'portfolio-cms';
const STORE = 'kv';
const KEY = 'content';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadStored(): Promise<Partial<PortfolioData> | null> {
  try {
    return ((await tx('readonly', (s) => s.get(KEY))) as Partial<PortfolioData>) ?? null;
  } catch {
    return null;
  }
}

export async function saveStored(data: PortfolioData): Promise<void> {
  await tx('readwrite', (s) => s.put(data, KEY));
}

export async function clearStored(): Promise<void> {
  await tx('readwrite', (s) => s.delete(KEY));
}

export type PortfolioDataSource = 'supabase' | 'local-draft' | 'build-default' | 'fallback';

/**
 * Loads live visitor data: build-time data overlaid with published Supabase record (when configured),
 * otherwise local IndexedDB draft edits (Local Mode).
 */
export async function loadLiveData(): Promise<PortfolioData> {
  let data: PortfolioData;
  let source: PortfolioDataSource = 'build-default';
  try {
    let override: Partial<PortfolioData> | null = null;
    if (isSupabaseConfigured) {
      override = await fetchRemote();
      source = override ? 'supabase' : 'fallback';
    } else {
      override = await loadStored();
      source = override ? 'local-draft' : 'build-default';
    }
    data = mergePortfolioData(portfolioData, override);
    (window as any).__PORTFOLIO_OVERRIDE__ = override;
  } catch {
    data = portfolioData;
    source = 'fallback';
    (window as any).__PORTFOLIO_OVERRIDE__ = null;
  }
  (window as any).__PORTFOLIO_SOURCE__ = source;
  (window as any).__PORTFOLIO__ = data;
  return data;
}

const DRAFT_KEY = 'admin-draft';
const PUBLISHED_KEY = 'last-published';

/** Autosaved Admin edits. Kept apart from KEY so a draft never leaks into the public pages in Local Mode. */
export async function saveAdminDraft(draft: Partial<PortfolioData> | null): Promise<void> {
  if (draft) await tx('readwrite', (s) => s.put(draft, DRAFT_KEY));
  else await tx('readwrite', (s) => s.delete(DRAFT_KEY));
}

/** Records what was just published, used as the baseline if Supabase cannot be read later. */
export async function savePublishedCopy(data: PortfolioData): Promise<void> {
  await tx('readwrite', (s) => s.put(data, PUBLISHED_KEY));
  await clearStored();
}

async function readKey(key: string): Promise<Partial<PortfolioData> | null> {
  try {
    return ((await tx('readonly', (s) => s.get(key))) as Partial<PortfolioData>) ?? null;
  } catch {
    return null;
  }
}

export interface AdminLoadResult {
  /** Published data with any local draft applied. */
  data: PortfolioData;
  /** Published data without the draft. */
  live: PortfolioData;
  draftKeys: PortfolioKey[];
  /** True when Supabase is configured but returned nothing. */
  liveUnavailable: boolean;
}

/** Loads Admin editing state: live published data + private owner drafts, overlaid with the local draft. */
export async function loadAdminData(): Promise<AdminLoadResult> {
  let live: PortfolioData = portfolioData;
  let liveUnavailable = false;
  if (!isSupabaseConfigured) {
    live = mergePortfolioData(portfolioData, await loadStored());
  } else {
    const [remote, privateRemote] = await Promise.all([
      fetchRemote().catch(() => null),
      fetchAdminPrivateRemote().catch(() => null),
    ]);
    liveUnavailable = !remote;
    live = mergePortfolioData(portfolioData, remote ?? (await readKey(PUBLISHED_KEY)));
    if (privateRemote) {
      const existingSlugs = new Set(live.blog.map((p) => p.slug));
      const privateDrafts = privateRemote.blog
        .filter((p) => p && p.slug && !existingSlugs.has(p.slug))
        .map((p) => ({ ...p, draft: true }));
      live = normalizePortfolioData({
        ...live,
        blog: [...live.blog, ...privateDrafts],
        recentActivity: privateRemote.recentActivity,
      });
    }
  }

  let draft = await readKey(DRAFT_KEY);
  if (!draft && isSupabaseConfigured) {
    // Older versions kept unpublished edits under KEY; carry them over once.
    const legacy = await loadStored();
    if (legacy) {
      const merged = mergePortfolioData(live, legacy);
      draft = buildDraft(merged, diffPortfolioKeys(live, merged));
      if (!liveUnavailable) {
        try {
          await saveAdminDraft(draft);
          await clearStored();
        } catch {}
      }
    }
  }
  const data = mergePortfolioData(live, draft);
  return { data, live, draftKeys: diffPortfolioKeys(live, data), liveUnavailable };
}

export { defaultPortfolioData, portfolioData };

function resolveImageEncodeFormat(file: File): { mime: string; ext: 'png' | 'webp' | 'jpg' } {
  const name = file.name.toLowerCase();
  if (file.type === 'image/png' || name.endsWith('.png')) {
    return { mime: 'image/png', ext: 'png' };
  }
  if (file.type === 'image/webp' || name.endsWith('.webp')) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  return { mime: 'image/jpeg', ext: 'jpg' };
}

/** Re-encodes raster image via ImageBitmap + Canvas to strip metadata and reject invalid payloads. */
export async function fileToDataUrl(file: File, maxDim = 1600, quality = 0.85): Promise<string> {
  validateImageFile(file);
  const { mime } = resolveImageEncodeFormat(file);
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * scale));
  const h = Math.max(1, Math.round(bmp.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  if (mime === 'image/png' || mime === 'image/webp') {
    ctx.clearRect(0, 0, w, h);
  }
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  return canvas.toDataURL(mime, quality);
}

/** Resizes and encodes an image file into a clean Blob (PNG/WebP/JPEG). */
export async function fileToBlob(
  file: File,
  maxDim = 1600,
  quality = 0.85,
): Promise<{ blob: Blob; ext: 'png' | 'webp' | 'jpg'; contentType: string }> {
  validateImageFile(file);
  const { mime, ext } = resolveImageEncodeFormat(file);
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * scale));
  const h = Math.max(1, Math.round(bmp.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  if (mime === 'image/png' || mime === 'image/webp') {
    ctx.clearRect(0, 0, w, h);
  }
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Image encoding failed'))), mime, quality),
  );
  return { blob, ext, contentType: mime };
}

/** Reads an animated GIF after validating GIF87a/GIF89a header bytes. */
export async function fileToRawDataUrl(file: File): Promise<string> {
  validateImageFile(file);
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (!hasGifMagicBytes(bytes)) {
    throw new Error('Invalid GIF file signature.');
  }
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}
