import { describe, expect, it } from 'vitest';
import type { Session } from '@supabase/supabase-js';
import { defaultPortfolioData } from '../src/data/portfolio';
import {
  assertAuthorizedAdminSession,
  extractAdminPrivatePayload,
  getSessionRole,
  isOwnerSession,
  OWNER_EMAIL,
  OWNER_GITHUB,
  sanitizePublicPayload,
} from '../src/lib/supabase';

function makeSession(overrides: Record<string, unknown>): Session {
  return {
    access_token: 'tok',
    refresh_token: 'ref',
    expires_in: 3600,
    token_type: 'bearer',
    user: {
      id: 'u1',
      aud: 'authenticated',
      created_at: '2026-01-01T00:00:00Z',
      app_metadata: {},
      user_metadata: {},
      ...overrides,
    },
  } as unknown as Session;
}

describe('Admin authentication & owner trust boundary', () => {
  it('authorizes verified GitHub OAuth identity matching owner handle', () => {
    const s = makeSession({
      email: 'random@users.noreply.github.com',
      identities: [{ provider: 'github', identity_data: { user_name: OWNER_GITHUB } }],
      app_metadata: { provider: 'github', providers: ['github'] },
    });
    expect(getSessionRole(s)).toBe('root');
    expect(isOwnerSession(s)).toBe(true);
    expect(() => assertAuthorizedAdminSession(s)).not.toThrow();
  });

  it('rejects mutable user_metadata spoofing even when app_metadata claims GitHub', () => {
    const spoofedEmail = makeSession({
      email: 'attacker@evil.com',
      email_confirmed_at: '2026-01-01T00:00:00Z',
      user_metadata: { user_name: OWNER_GITHUB, preferred_username: OWNER_GITHUB },
      identities: [{ provider: 'email', identity_data: {} }],
      app_metadata: { provider: 'email', providers: ['email'] },
    });
    expect(getSessionRole(spoofedEmail)).toBe('guest');
    expect(isOwnerSession(spoofedEmail)).toBe(false);
    expect(() => assertAuthorizedAdminSession(spoofedEmail)).toThrow();

    const spoofedNoIdentity = makeSession({
      email: 'attacker@evil.com',
      email_confirmed_at: '2026-01-01T00:00:00Z',
      user_metadata: { user_name: OWNER_GITHUB, preferred_username: OWNER_GITHUB },
      identities: [],
      app_metadata: { provider: 'github', providers: ['github'] },
    });
    expect(getSessionRole(spoofedNoIdentity)).toBe('guest');
    expect(isOwnerSession(spoofedNoIdentity)).toBe(false);
  });

  it('rejects null, empty, or omitted email confirmation matching owner address', () => {
    for (const patch of [
      { email_confirmed_at: null, confirmed_at: null },
      { email_confirmed_at: '', confirmed_at: '' },
      {},
    ]) {
      const unconfirmed = makeSession({
        email: OWNER_EMAIL,
        app_metadata: { provider: 'email' },
        ...patch,
      });
      expect(isOwnerSession(unconfirmed)).toBe(false);
    }
  });

  it('authorizes confirmed owner email session', () => {
    const owner = makeSession({
      email: OWNER_EMAIL,
      email_confirmed_at: '2026-01-01T00:00:00Z',
      app_metadata: { provider: 'google' },
    });
    expect(getSessionRole(owner)).toBe('owner');
    expect(isOwnerSession(owner)).toBe(true);
  });

  it('splits public published payload cleanly from private drafts and admin activity', () => {
    const mixed = {
      ...defaultPortfolioData,
      blog: [
        {
          id: 'pub-1',
          slug: 'published-article',
          title: 'Published',
          description: 'Desc',
          pubDate: '2026-12-10',
          category: 'Kubernetes',
          tags: [],
          draft: false,
          content: 'Public body',
          source: 'cms' as const,
        },
        {
          id: 'draft-1',
          slug: 'secret-draft',
          title: 'Secret Draft',
          description: 'Draft',
          pubDate: '2026-12-11',
          category: 'Automation',
          tags: [],
          draft: true,
          content: 'Confidential draft notes',
          source: 'cms' as const,
        },
      ],
      recentActivity: [{ id: 'act-1', text: 'Saved secret draft', when: 'Today', color: 'gold' as const }],
    };

    const pub = sanitizePublicPayload(mixed);
    expect(pub.blog).toHaveLength(1);
    expect(pub.blog[0].slug).toBe('published-article');
    expect(pub.recentActivity).toEqual([]);

    const priv = extractAdminPrivatePayload(mixed);
    expect(priv.blog).toHaveLength(1);
    expect(priv.blog[0].slug).toBe('secret-draft');
    expect(priv.recentActivity).toHaveLength(1);
  });
});
