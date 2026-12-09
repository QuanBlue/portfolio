/**
 * Browser-side content store (IndexedDB). Holds the owner's edits so they can be
 * previewed instantly; export them as `content.json` to publish.
 */
import { defaultPortfolioData, mergePortfolioData, portfolioData } from '../data/portfolio';
import type { PortfolioData } from '../data/portfolio';
import { fetchRemote, isSupabaseConfigured } from './supabase';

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
 * Data shown to visitors: build-time data overlaid with Supabase published record (when configured),
 * otherwise with this browser's local IndexedDB edits (Local Mode).
 */
export async function loadLiveData(): Promise<PortfolioData> {
  let data: PortfolioData;
  let source: PortfolioDataSource = 'build-default';
  try {
    let override: Partial<PortfolioData> | null = null;
    if (isSupabaseConfigured) {
      override = await fetchRemote();
      if (override) {
        source = 'supabase';
      } else {
        source = 'fallback';
        if (import.meta.env.DEV) {
          console.warn('[Portfolio Store] Supabase remote content unavailable or empty; using build-time fallback without reading local drafts.');
        }
      }
    } else {
      override = await loadStored();
      source = override ? 'local-draft' : 'build-default';
    }
    data = mergePortfolioData(portfolioData, override);
    (window as any).__PORTFOLIO_OVERRIDE__ = override;
  } catch (err) {
    data = portfolioData;
    source = 'fallback';
    (window as any).__PORTFOLIO_OVERRIDE__ = null;
    if (import.meta.env.DEV) {
      console.warn('[Portfolio Store] Failed to load live portfolio data; using build-time fallback:', err);
    }
  } finally {
    document.documentElement.classList.remove('cms-loading');
  }
  (window as any).__PORTFOLIO_SOURCE__ = source;
  (window as any).__PORTFOLIO__ = data;
  return data;
}

/** Data the admin starts from: unpublished local draft if any, else the live data. */
export async function loadAdminData(): Promise<{ data: PortfolioData; fromDraft: boolean }> {
  const live = await (async () => {
    try {
      const remote = isSupabaseConfigured ? await fetchRemote() : null;
      return mergePortfolioData(portfolioData, remote);
    } catch {
      return portfolioData;
    }
  })();
  const draft = await loadStored();
  if (draft) {
    const mergedDraft = mergePortfolioData(live, draft);
    const isDifferent = JSON.stringify(mergedDraft) !== JSON.stringify(live);
    return { data: mergedDraft, fromDraft: isDifferent };
  }
  return { data: live, fromDraft: false };
}
export { defaultPortfolioData, portfolioData };

/** Resize + compress an image file to a JPEG/WebP data URL. */
function resolveImageEncodeFormat(file: File): { mime: string; ext: 'png' | 'webp' | 'jpg' } {
  const name = file.name.toLowerCase();
  if (file.type === 'image/png' || file.type === 'image/svg+xml' || name.endsWith('.png') || name.endsWith('.svg')) {
    return { mime: 'image/png', ext: 'png' };
  }
  if (file.type === 'image/webp' || name.endsWith('.webp')) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  return { mime: 'image/jpeg', ext: 'jpg' };
}

export async function fileToDataUrl(file: File, maxDim = 1600, quality = 0.85): Promise<string> {
  const { mime } = resolveImageEncodeFormat(file);
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * scale));
  const h = Math.max(1, Math.round(bmp.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  if (mime === 'image/png' || mime === 'image/webp') {
    ctx.clearRect(0, 0, w, h);
  }
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  return canvas.toDataURL(mime, quality);
}

/**
 * Resizes and encodes an image file into a Blob (preserving PNG/WebP alpha transparency
 * for transparent logos & UI graphics while JPEG-compressing photos).
 */
export async function fileToBlob(
  file: File,
  maxDim = 1600,
  quality = 0.85,
): Promise<{ blob: Blob; ext: 'png' | 'webp' | 'jpg'; contentType: string }> {
  const { mime, ext } = resolveImageEncodeFormat(file);
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * scale));
  const h = Math.max(1, Math.round(bmp.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  if (mime === 'image/png' || mime === 'image/webp') {
    ctx.clearRect(0, 0, w, h);
  }
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode failed'))), mime, quality),
  );
  return { blob, ext, contentType: mime };
}

/** Read a file as-is (keeps GIF animation). */
export function fileToRawDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}