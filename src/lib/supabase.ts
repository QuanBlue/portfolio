/**
 * Supabase integration. Optional: when PUBLIC_SUPABASE_* env vars are absent
 * the site falls back to build-time defaults + IndexedDB browser drafts (Local Mode).
 */
import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient, Session } from '@supabase/supabase-js';
import {
  defaultPortfolioData,
  type ActivityLogItem,
  type BlogPostItem,
  type PortfolioData,
} from '../data/portfolio';
import {
  MAX_IMAGE_BYTES,
  MAX_PDF_BYTES,
  hasPdfMagicBytes,
  validateUploadExt,
  validateUploadFolder,
} from './sanitize';

const URL = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;

const TABLE = 'portfolio_content';
const ROW_ID = 'main';
export const ADMIN_DRAFTS_ROW_ID = 'admin_drafts';
const BUCKET = 'portfolio';

export interface AdminPrivatePayload {
  blog: BlogPostItem[];
  recentActivity: ActivityLogItem[];
}

export const isSupabaseConfigured = Boolean(URL && KEY);

let client: SupabaseClient | null = null;
export function getClient(): SupabaseClient {
  if (!isSupabaseConfigured) {
    throw new Error('Authentication service is unavailable. Please configure Supabase.');
  }
  return (client ??= createClient(URL!, KEY!, { auth: { persistSession: true } }));
}

/** Fetches published portfolio JSON from Supabase, or null when unavailable/empty. */
export async function fetchRemote(timeoutMs = 6000): Promise<Partial<PortfolioData> | null> {
  if (!isSupabaseConfigured) return null;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    let query = getClient().from(TABLE).select('data').eq('id', ROW_ID);
    if (controller) {
      query = query.abortSignal(controller.signal);
    }
    const { data, error } = await query.maybeSingle();
    if (error) return null;
    return (data?.data as Partial<PortfolioData>) ?? null;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export const OWNER_EMAIL = defaultPortfolioData.identity.email.toLowerCase();
export const OWNER_GITHUB = defaultPortfolioData.identity.github.handle.replace(/^@/, '').toLowerCase();

export type SessionRole = 'root' | 'owner' | 'guest' | null;

function extractVerifiedGitHubUsername(session: Session | null): string {
  if (!session?.user) return '';
  // Trust ONLY server-verified GoTrue OAuth identity records, never user-mutable user_metadata
  const ghIdentity = session.user.identities?.find((id) => id.provider === 'github');
  if (!ghIdentity) return '';
  const idData = ghIdentity.identity_data ?? {};
  return String(idData.user_name ?? idData.preferred_username ?? '').toLowerCase();
}

function isEmailVerified(session: Session): boolean {
  const user = session.user as { email_confirmed_at?: string | null; confirmed_at?: string | null };
  // Fail closed: require a non-empty confirmation timestamp
  const ts = user.email_confirmed_at ?? user.confirmed_at;
  return typeof ts === 'string' && ts.trim().length > 0;
}

export function getSessionRole(session: Session | null): SessionRole {
  if (!session?.user) return null;
  const ghUser = extractVerifiedGitHubUsername(session);
  if (ghUser && ghUser === OWNER_GITHUB) return 'root';
  const email = session.user.email?.toLowerCase() ?? '';
  if (email === OWNER_EMAIL && isEmailVerified(session)) return 'owner';
  return 'guest';
}

export function isOwnerSession(session: Session | null): boolean {
  const role = getSessionRole(session);
  return role === 'root' || role === 'owner';
}

export function assertAuthorizedAdminSession(session: Session | null): asserts session is Session {
  if (!isOwnerSession(session)) {
    throw new Error('Unauthorized: Authenticated Owner session is required.');
  }
}

export function getSessionLabel(session: Session | null): string {
  if (!session?.user) return '';
  const role = getSessionRole(session);
  const ghUser = extractVerifiedGitHubUsername(session);
  if (role === 'root') return `@${ghUser} · ROOT`;
  if (role === 'owner') return `${session.user.email ?? 'owner'} · OWNER`;
  return ghUser ? `@${ghUser}` : (session.user.email ?? 'guest');
}

export function sanitizePublicPayload(content: PortfolioData): PortfolioData {
  return {
    ...content,
    blog: (content.blog || []).filter((p) => !p.draft),
    recentActivity: [],
  };
}

export function extractAdminPrivatePayload(content: PortfolioData): AdminPrivatePayload {
  return {
    blog: (content.blog || []).filter((p) => Boolean(p.draft)),
    recentActivity: content.recentActivity || [],
  };
}

export async function fetchAdminPrivateRemote(timeoutMs = 6000): Promise<AdminPrivatePayload | null> {
  if (!isSupabaseConfigured) return null;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    let query = getClient().from(TABLE).select('data').eq('id', ADMIN_DRAFTS_ROW_ID);
    if (controller) {
      query = query.abortSignal(controller.signal);
    }
    const { data, error } = await query.maybeSingle();
    if (error || !data?.data) return null;
    const raw = data.data as Partial<AdminPrivatePayload>;
    return {
      blog: Array.isArray(raw.blog) ? raw.blog : [],
      recentActivity: Array.isArray(raw.recentActivity) ? raw.recentActivity : [],
    };
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function publishRemote(content: PortfolioData): Promise<void> {
  const session = await getSession();
  assertAuthorizedAdminSession(session);
  await assertAuthorizedAdminAal2();
  const publicPayload = sanitizePublicPayload(content);
  const privatePayload = extractAdminPrivatePayload(content);
  const updatedAt = new Date().toISOString();
  const [{ error: mainError }, { error: draftError }] = await Promise.all([
    getClient().from(TABLE).upsert({ id: ROW_ID, data: publicPayload, updated_at: updatedAt }),
    getClient().from(TABLE).upsert({ id: ADMIN_DRAFTS_ROW_ID, data: privatePayload, updated_at: updatedAt }),
  ]);
  if (mainError) throw new Error(mainError.message);
  if (draftError) throw new Error(draftError.message);
}

/** Uploads a validated raster image blob to Supabase Storage and returns its public URL. */
export async function uploadImage(
  blob: Blob,
  folder: string,
  opts: { ext?: string; contentType?: string } = {},
): Promise<string> {
  const session = await getSession();
  assertAuthorizedAdminSession(session);
  await assertAuthorizedAdminAal2();

  const safeFolder = validateUploadFolder(folder);
  const safeExt = validateUploadExt(opts.ext ?? 'jpg');
  if (!blob || blob.size === 0 || blob.size > MAX_IMAGE_BYTES) {
    throw new Error('Image upload rejected: size must be between 1 byte and 5 MB.');
  }

  const contentType = opts.contentType ?? (safeExt === 'png' ? 'image/png' : safeExt === 'webp' ? 'image/webp' : safeExt === 'gif' ? 'image/gif' : 'image/jpeg');
  const path = `${safeFolder}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;
  const { error } = await getClient().storage.from(BUCKET).upload(path, blob, {
    contentType,
    cacheControl: '31536000',
  });
  if (error) throw new Error(error.message);
  return getClient().storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Uploads a validated PDF document (e.g. Resume/CV) to Supabase Storage and returns its public URL. */
export async function uploadDocument(blob: Blob, folder = 'documents'): Promise<string> {
  const session = await getSession();
  assertAuthorizedAdminSession(session);
  await assertAuthorizedAdminAal2();

  const safeFolder = validateUploadFolder(folder);
  if (!blob || blob.size === 0 || blob.size > MAX_PDF_BYTES) {
    throw new Error('PDF upload rejected: size must be between 1 byte and 5 MB.');
  }

  const head = new Uint8Array(await blob.slice(0, 5).arrayBuffer());
  if (!hasPdfMagicBytes(head)) {
    throw new Error('Invalid PDF file: missing %PDF- header signature.');
  }

  const path = `${safeFolder}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.pdf`;
  const { error } = await getClient().storage.from(BUCKET).upload(path, blob, {
    contentType: 'application/pdf',
    cacheControl: '31536000',
  });
  if (error) throw new Error(error.message);
  return getClient().storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function getSession(): Promise<Session | null> {
  if (!isSupabaseConfigured) return null;
  const { data } = await getClient().auth.getSession();
  return data.session;
}

export interface MfaChallengeInfo {
  requiresMfa: boolean;
  factorId?: string;
}

export async function getMfaStatus(): Promise<MfaChallengeInfo> {
  if (!isSupabaseConfigured) return { requiresMfa: false };
  const clientInst = getClient();
  const [aalRes, factorsRes] = await Promise.all([
    clientInst.auth.mfa.getAuthenticatorAssuranceLevel(),
    clientInst.auth.mfa.listFactors(),
  ]);
  if (aalRes.error) {
    throw new Error(`MFA verification check failed: ${aalRes.error.message}`);
  }
  if (factorsRes.error) {
    throw new Error(`MFA factor lookup failed: ${factorsRes.error.message}`);
  }
  const aal = aalRes.data;
  const factors = factorsRes.data;
  const verifiedTotp = factors?.totp?.find((f) => f.status === 'verified');
  if (aal?.nextLevel === 'aal2' && aal?.currentLevel !== 'aal2') {
    return { requiresMfa: true, factorId: verifiedTotp?.id };
  }
  return { requiresMfa: false };
}

export async function assertAuthorizedAdminAal2(): Promise<void> {
  const mfa = await getMfaStatus();
  if (mfa.requiresMfa) {
    throw new Error('Two-factor authentication (AAL2) is required before publishing or uploading.');
  }
}

export async function verifyTotpCode(factorId: string, code: string): Promise<void> {
  const clean = String(code || '').replace(/\D/g, '');
  if (clean.length !== 6) {
    throw new Error('Enter a valid 6-digit verification code.');
  }
  const { error } = await getClient().auth.mfa.challengeAndVerify({
    factorId,
    code: clean,
  });
  if (error) throw new Error(error.message);
}

export async function signIn(email: string, password: string): Promise<MfaChallengeInfo> {
  const { error } = await getClient().auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  return getMfaStatus();
}

export async function signInWithGitHub(): Promise<void> {
  const redirectTo = `${window.location.origin}/admin`;
  const { error } = await getClient().auth.signInWithOAuth({
    provider: 'github',
    options: { redirectTo },
  });
  if (error) throw new Error(error.message);
}

export async function signInWithGoogle(): Promise<void> {
  const redirectTo = `${window.location.origin}/admin`;
  const { error } = await getClient().auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo },
  });
  if (error) throw new Error(error.message);
}

export async function sendMagicLink(email: string): Promise<void> {
  const emailRedirectTo = `${window.location.origin}/admin`;
  const { error } = await getClient().auth.signInWithOtp({
    email,
    options: { emailRedirectTo, shouldCreateUser: false },
  });
  if (error) throw new Error(error.message);
}

export async function verifyEmailOtp(email: string, token: string): Promise<void> {
  const clean = String(token || '').replace(/\D/g, '');
  if (clean.length !== 6) throw new Error('Enter the 6-digit code sent to your email.');
  const { error } = await getClient().auth.verifyOtp({
    email,
    token: clean,
    type: 'email',
  });
  if (error) throw new Error(error.message);
}

export async function sendPasswordReset(email: string): Promise<void> {
  const redirectTo = `${window.location.origin}/admin`;
  const { error } = await getClient().auth.resetPasswordForEmail(email, { redirectTo });
  if (error) throw new Error(error.message);
}

export function onAuthChange(cb: (event: string) => void): void {
  if (!isSupabaseConfigured) return;
  getClient().auth.onAuthStateChange((event) => cb(event));
}

export async function signOut(): Promise<void> {
  if (isSupabaseConfigured) {
    await getClient().auth.signOut();
  }
}
