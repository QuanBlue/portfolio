/**
 * Unified Social & Developer Network URL detection, handle extraction, icon mapping, and verification.
 * Replaces manual handle/URL split fields with single-URL auto-recognition across major platforms.
 */

export type SocialVerifyStatus = 'verified' | 'valid' | 'invalid' | 'checking';

export interface SocialLink {
  id: string;
  url: string;
  platform: string;
  label: string;
  handle: string;
  icon: string;
  verified?: SocialVerifyStatus;
  verifyNote?: string;
}

export interface ParsedSocialResult extends Omit<SocialLink, 'id'> {}

interface PlatformMatcher {
  platform: string;
  label: string;
  icon: string;
  hosts: string[];
  extract: (url: URL, segments: string[], host: string) => { handle: string; note?: string } | null;
}

const safeDecodeUriComponent = (raw: string): string => {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
};

const atHandle = (raw: string): string => {
  const clean = safeDecodeUriComponent(raw).replace(/^@+/, '').trim();
  return clean ? `@${clean}` : '';
};

const GITHUB_RESERVED = new Set([
  'settings',
  'explore',
  'topics',
  'trending',
  'marketplace',
  'sponsors',
  'features',
  'pricing',
  'login',
  'signup',
  'about',
  'security',
  'notifications',
  'issues',
  'pulls',
]);

const GITLAB_RESERVED = new Set(['explore', 'users', 'help', 'dashboard', '-']);

const PLATFORM_MATCHERS: PlatformMatcher[] = [
  {
    platform: 'github',
    label: 'GitHub',
    icon: 'fa-brands fa-github',
    hosts: ['github.com', 'gist.github.com'],
    extract: (_u, segs) => {
      if (!segs.length) return null;
      if (segs[0].toLowerCase() === 'orgs' && segs[1]) return { handle: atHandle(segs[1]) };
      if (GITHUB_RESERVED.has(segs[0].toLowerCase())) return null;
      return { handle: atHandle(segs[0]) };
    },
  },
  {
    platform: 'linkedin',
    label: 'LinkedIn',
    icon: 'fa-brands fa-linkedin',
    hosts: ['linkedin.com'],
    extract: (_u, segs) => {
      const kind = segs[0]?.toLowerCase();
      if ((kind === 'in' || kind === 'company' || kind === 'school' || kind === 'pub') && segs[1]) {
        return { handle: `${kind}/${safeDecodeUriComponent(segs[1])}` };
      }
      return null;
    },
  },
  {
    platform: 'youtube',
    label: 'YouTube',
    icon: 'fa-brands fa-youtube',
    hosts: ['youtube.com', 'm.youtube.com'],
    extract: (_u, segs) => {
      if (!segs.length) return null;
      if (segs[0].startsWith('@')) return { handle: atHandle(segs[0]) };
      const kind = segs[0].toLowerCase();
      if ((kind === 'c' || kind === 'user') && segs[1]) return { handle: atHandle(segs[1]) };
      if (kind === 'channel' && segs[1]) return { handle: `channel/${segs[1]}` };
      return null;
    },
  },
  {
    platform: 'gitlab',
    label: 'GitLab',
    icon: 'fa-brands fa-gitlab',
    hosts: ['gitlab.com'],
    extract: (_u, segs) => {
      if (!segs.length || GITLAB_RESERVED.has(segs[0].toLowerCase())) return null;
      return { handle: atHandle(segs[0]) };
    },
  },
  {
    platform: 'bitbucket',
    label: 'Bitbucket',
    icon: 'fa-brands fa-bitbucket',
    hosts: ['bitbucket.org'],
    extract: (_u, segs) => (segs[0] ? { handle: atHandle(segs[0]) } : null),
  },
  {
    platform: 'dockerhub',
    label: 'Docker Hub',
    icon: 'fa-brands fa-docker',
    hosts: ['hub.docker.com'],
    extract: (_u, segs) => {
      if (!segs.length) return null;
      if ((segs[0] === 'u' || segs[0] === 'r') && segs[1]) return { handle: atHandle(segs[1]) };
      return { handle: atHandle(segs[0]) };
    },
  },
  {
    platform: 'artifacthub',
    label: 'Artifact Hub',
    icon: 'fa-solid fa-cubes',
    hosts: ['artifacthub.io'],
    extract: (_u, segs) => ({ handle: segs.length ? segs[segs.length - 1] : 'artifacthub.io' }),
  },
  {
    platform: 'npm',
    label: 'npm',
    icon: 'fa-brands fa-npm',
    hosts: ['npmjs.com'],
    extract: (_u, segs) => {
      if (!segs.length) return null;
      if (segs[0].startsWith('~')) return { handle: segs[0] };
      if (segs[0] === 'org' && segs[1]) return { handle: atHandle(segs[1]) };
      if (segs[0] === 'package' && segs[1]) return { handle: segs.slice(1).join('/') };
      return { handle: atHandle(segs[0]) };
    },
  },
  {
    platform: 'pypi',
    label: 'PyPI',
    icon: 'fa-brands fa-python',
    hosts: ['pypi.org'],
    extract: (_u, segs) => {
      if (segs[0] === 'user' && segs[1]) return { handle: atHandle(segs[1]) };
      if (segs[0] === 'project' && segs[1]) return { handle: segs[1] };
      return null;
    },
  },
  {
    platform: 'stackoverflow',
    label: 'Stack Overflow',
    icon: 'fa-brands fa-stack-overflow',
    hosts: ['stackoverflow.com'],
    extract: (_u, segs) => {
      if (segs[0] === 'users' && segs[1]) return { handle: segs[2] || `user/${segs[1]}` };
      return null;
    },
  },
  {
    platform: 'leetcode',
    label: 'LeetCode',
    icon: 'fa-solid fa-code',
    hosts: ['leetcode.com'],
    extract: (_u, segs) => {
      if (segs[0] === 'u' && segs[1]) return { handle: atHandle(segs[1]) };
      if (segs[0] && !['problems', 'contest', 'discuss', 'explore'].includes(segs[0])) {
        return { handle: atHandle(segs[0]) };
      }
      return null;
    },
  },
  {
    platform: 'hackerrank',
    label: 'HackerRank',
    icon: 'fa-brands fa-hackerrank',
    hosts: ['hackerrank.com'],
    extract: (_u, segs) => {
      if (segs[0] === 'profile' && segs[1]) return { handle: atHandle(segs[1]) };
      return segs[0] ? { handle: atHandle(segs[0]) } : null;
    },
  },
  {
    platform: 'kaggle',
    label: 'Kaggle',
    icon: 'fa-brands fa-kaggle',
    hosts: ['kaggle.com'],
    extract: (_u, segs) => (segs[0] ? { handle: atHandle(segs[0]) } : null),
  },
  {
    platform: 'huggingface',
    label: 'Hugging Face',
    icon: 'fa-solid fa-robot',
    hosts: ['huggingface.co'],
    extract: (_u, segs) => (segs[0] ? { handle: atHandle(segs[0]) } : null),
  },
  {
    platform: 'credly',
    label: 'Credly',
    icon: 'fa-solid fa-award',
    hosts: ['credly.com'],
    extract: (_u, segs) => (segs[0] === 'users' && segs[1] ? { handle: atHandle(segs[1]) } : null),
  },
  {
    platform: 'upwork',
    label: 'Upwork',
    icon: 'fa-solid fa-briefcase',
    hosts: ['upwork.com'],
    extract: (_u, segs) => (segs.length >= 2 ? { handle: segs[segs.length - 1] } : null),
  },
  {
    platform: 'orcid',
    label: 'ORCID',
    icon: 'fa-brands fa-orcid',
    hosts: ['orcid.org'],
    extract: (_u, segs) => (segs[0] ? { handle: segs[0] } : null),
  },
  {
    platform: 'researchgate',
    label: 'ResearchGate',
    icon: 'fa-brands fa-researchgate',
    hosts: ['researchgate.net'],
    extract: (_u, segs) => (segs[0] === 'profile' && segs[1] ? { handle: atHandle(segs[1]) } : null),
  },
  {
    platform: 'googlescholar',
    label: 'Google Scholar',
    icon: 'fa-solid fa-graduation-cap',
    hosts: ['scholar.google.com', 'scholar.google.com.vn'],
    extract: (u) => {
      const uid = u.searchParams.get('user');
      return uid ? { handle: uid } : { handle: 'scholar' };
    },
  },
  {
    platform: 'medium',
    label: 'Medium',
    icon: 'fa-brands fa-medium',
    hosts: ['medium.com'],
    extract: (_u, segs, host) => {
      if (host.endsWith('.medium.com') && host !== 'medium.com') {
        return { handle: atHandle(host.replace(/\.medium\.com$/, '')) };
      }
      return segs[0] ? { handle: atHandle(segs[0]) } : null;
    },
  },
  {
    platform: 'devto',
    label: 'Dev.to',
    icon: 'fa-brands fa-dev',
    hosts: ['dev.to'],
    extract: (_u, segs) => (segs[0] ? { handle: atHandle(segs[0]) } : null),
  },
  {
    platform: 'hashnode',
    label: 'Hashnode',
    icon: 'fa-solid fa-hashtag',
    hosts: ['hashnode.com', 'hashnode.dev'],
    extract: (_u, segs, host) => {
      if (host.endsWith('.hashnode.dev')) return { handle: atHandle(host.replace(/\.hashnode\.dev$/, '')) };
      return segs[0] ? { handle: atHandle(segs[0]) } : null;
    },
  },
  {
    platform: 'substack',
    label: 'Substack',
    icon: 'fa-solid fa-newspaper',
    hosts: ['substack.com'],
    extract: (_u, segs, host) => {
      if (host.endsWith('.substack.com') && host !== 'substack.com') {
        return { handle: atHandle(host.replace(/\.substack\.com$/, '')) };
      }
      return segs[0] ? { handle: atHandle(segs[0]) } : null;
    },
  },
  {
    platform: 'viblo',
    label: 'Viblo',
    icon: 'fa-solid fa-pen-nib',
    hosts: ['viblo.asia'],
    extract: (_u, segs) => (segs[0] === 'u' && segs[1] ? { handle: atHandle(segs[1]) } : null),
  },
  {
    platform: 'bento',
    label: 'Bento',
    icon: 'fa-solid fa-table-cells-large',
    hosts: ['bento.me'],
    extract: (_u, segs) => (segs[0] ? { handle: atHandle(segs[0]) } : null),
  },
  {
    platform: 'x',
    label: 'X (Twitter)',
    icon: 'fa-brands fa-twitter',
    hosts: ['x.com', 'twitter.com', 'mobile.twitter.com'],
    extract: (_u, segs) => {
      if (!segs.length || ['home', 'explore', 'search', 'i', 'intent'].includes(segs[0].toLowerCase())) {
        return null;
      }
      return { handle: atHandle(segs[0]) };
    },
  },
  {
    platform: 'facebook',
    label: 'Facebook',
    icon: 'fa-brands fa-facebook',
    hosts: ['facebook.com', 'fb.com', 'm.facebook.com'],
    extract: (u, segs) => {
      if (segs[0] === 'profile.php') {
        const pid = u.searchParams.get('id');
        return pid ? { handle: `id/${pid}` } : null;
      }
      if (!segs.length) return null;
      if (segs[0] === 'people' && segs[1]) return { handle: atHandle(segs[1]) };
      return { handle: atHandle(segs[0]) };
    },
  },
  {
    platform: 'instagram',
    label: 'Instagram',
    icon: 'fa-brands fa-instagram',
    hosts: ['instagram.com'],
    extract: (_u, segs) => (segs[0] ? { handle: atHandle(segs[0]) } : null),
  },
  {
    platform: 'threads',
    label: 'Threads',
    icon: 'fa-solid fa-at',
    hosts: ['threads.net', 'threads.com'],
    extract: (_u, segs) => (segs[0] ? { handle: atHandle(segs[0]) } : null),
  },
  {
    platform: 'tiktok',
    label: 'TikTok',
    icon: 'fa-brands fa-tiktok',
    hosts: ['tiktok.com'],
    extract: (_u, segs) => (segs[0] ? { handle: atHandle(segs[0]) } : null),
  },
  {
    platform: 'telegram',
    label: 'Telegram',
    icon: 'fa-brands fa-telegram',
    hosts: ['t.me', 'telegram.me'],
    extract: (_u, segs) => (segs[0] ? { handle: atHandle(segs[0]) } : null),
  },
  {
    platform: 'discord',
    label: 'Discord',
    icon: 'fa-brands fa-discord',
    hosts: ['discord.gg', 'discord.com'],
    extract: (_u, segs, host) => {
      if (host === 'discord.gg' && segs[0]) return { handle: `discord.gg/${segs[0]}` };
      if ((segs[0] === 'users' || segs[0] === 'invite') && segs[1]) return { handle: `${segs[0]}/${segs[1]}` };
      return null;
    },
  },
  {
    platform: 'reddit',
    label: 'Reddit',
    icon: 'fa-brands fa-reddit',
    hosts: ['reddit.com', 'old.reddit.com'],
    extract: (_u, segs) => {
      if ((segs[0] === 'user' || segs[0] === 'u') && segs[1]) return { handle: `u/${segs[1]}` };
      if (segs[0] === 'r' && segs[1]) return { handle: `r/${segs[1]}` };
      return null;
    },
  },
  {
    platform: 'twitch',
    label: 'Twitch',
    icon: 'fa-brands fa-twitch',
    hosts: ['twitch.tv'],
    extract: (_u, segs) => (segs[0] ? { handle: atHandle(segs[0]) } : null),
  },
  {
    platform: 'zalo',
    label: 'Zalo',
    icon: 'fa-solid fa-comment-dots',
    hosts: ['zalo.me'],
    extract: (_u, segs) => (segs[0] ? { handle: `zalo/${segs[0]}` } : null),
  },
  {
    platform: 'bluesky',
    label: 'Bluesky',
    icon: 'fa-solid fa-cloud',
    hosts: ['bsky.app'],
    extract: (_u, segs) => (segs[0] === 'profile' && segs[1] ? { handle: atHandle(segs[1]) } : null),
  },
  {
    platform: 'behance',
    label: 'Behance',
    icon: 'fa-brands fa-behance',
    hosts: ['behance.net'],
    extract: (_u, segs) => (segs[0] ? { handle: atHandle(segs[0]) } : null),
  },
  {
    platform: 'dribbble',
    label: 'Dribbble',
    icon: 'fa-brands fa-dribbble',
    hosts: ['dribbble.com'],
    extract: (_u, segs) => (segs[0] ? { handle: atHandle(segs[0]) } : null),
  },
  {
    platform: 'figma',
    label: 'Figma',
    icon: 'fa-brands fa-figma',
    hosts: ['figma.com'],
    extract: (_u, segs) => (segs[0] ? { handle: atHandle(segs[0]) } : null),
  },
  {
    platform: 'codepen',
    label: 'CodePen',
    icon: 'fa-brands fa-codepen',
    hosts: ['codepen.io'],
    extract: (_u, segs) => (segs[0] ? { handle: atHandle(segs[0]) } : null),
  },
];

function matchPlatform(host: string): PlatformMatcher | undefined {
  return PLATFORM_MATCHERS.find((m) =>
    m.hosts.some((h) => host === h || host.endsWith(`.${h}`)),
  );
}

/**
 * Parses a social/professional URL, auto-detects the platform, FontAwesome icon, and extracted handle,
 * and validates URL + profile path completeness.
 */
export function parseSocialUrl(rawInput: string): ParsedSocialResult {
  const trimmed = String(rawInput ?? '').trim();
  if (!trimmed) {
    return {
      url: '',
      platform: 'website',
      label: 'Website',
      handle: '',
      icon: 'fa-solid fa-globe',
      verified: 'invalid',
      verifyNote: 'Enter a profile URL',
    };
  }

  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return {
      url: '',
      platform: 'website',
      label: 'Invalid URL',
      handle: '',
      icon: 'fa-solid fa-triangle-exclamation',
      verified: 'invalid',
      verifyNote: 'Unsafe URL protocol',
    };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      url: trimmed,
      platform: 'website',
      label: 'Invalid URL',
      handle: '',
      icon: 'fa-solid fa-link-slash',
      verified: 'invalid',
      verifyNote: 'Invalid URL syntax',
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      url: trimmed,
      platform: 'website',
      label: 'Invalid URL',
      handle: '',
      icon: 'fa-solid fa-link-slash',
      verified: 'invalid',
      verifyNote: 'Only HTTP(S) URLs are allowed',
    };
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  if (!host.includes('.') || host.startsWith('.') || host.endsWith('.')) {
    return {
      url: candidate,
      platform: 'website',
      label: 'Invalid URL',
      handle: '',
      icon: 'fa-solid fa-link-slash',
      verified: 'invalid',
      verifyNote: 'Invalid domain name',
    };
  }

  const segments = parsed.pathname.split('/').filter(Boolean);
  const matcher = matchPlatform(host);
  if (matcher) {
    const res = matcher.extract(parsed, segments, host);
    if (!res || !res.handle) {
      return {
        url: candidate,
        platform: matcher.platform,
        label: matcher.label,
        handle: '',
        icon: matcher.icon,
        verified: 'invalid',
        verifyNote: `Incomplete ${matcher.label} profile URL`,
      };
    }
    return {
      url: candidate,
      platform: matcher.platform,
      label: matcher.label,
      handle: res.handle,
      icon: matcher.icon,
      verified: 'valid',
      verifyNote: `Detected ${matcher.label} (${res.handle})`,
    };
  }

  return {
    url: candidate,
    platform: 'website',
    label: 'Website',
    handle: host,
    icon: 'fa-solid fa-globe',
    verified: 'valid',
    verifyNote: `Valid website (${host})`,
  };
}

/**
 * Verifies a social/work profile link in the browser:
 * uses public CORS APIs where available (GitHub, GitLab, Dev.to) and HEAD reachability otherwise.
 */
export async function verifySocialLinkLive(
  rawUrl: string,
  signal?: AbortSignal,
): Promise<{ verified: SocialVerifyStatus; verifyNote: string; parsed: ParsedSocialResult }> {
  const parsed = parseSocialUrl(rawUrl);
  if (parsed.verified === 'invalid' || !parsed.url) {
    return {
      verified: 'invalid',
      verifyNote: parsed.verifyNote || 'Invalid URL',
      parsed,
    };
  }

  const cleanUser = parsed.handle.replace(/^@/, '');
  try {
    if (parsed.platform === 'github' && cleanUser) {
      const resp = await fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}`, { signal });
      if (resp.ok) {
        const json = await resp.json().catch(() => ({}));
        const login = json?.login ? `@${json.login}` : parsed.handle;
        return {
          verified: 'verified',
          verifyNote: `Verified GitHub account (${login})`,
          parsed: { ...parsed, handle: login },
        };
      }
      if (resp.status === 404) {
        return { verified: 'invalid', verifyNote: 'GitHub user or organization not found (404)', parsed };
      }
      return { verified: 'valid', verifyNote: `GitHub URL valid (API status ${resp.status})`, parsed };
    }

    if (parsed.platform === 'gitlab' && cleanUser) {
      const resp = await fetch(`https://gitlab.com/api/v4/users?username=${encodeURIComponent(cleanUser)}`, { signal });
      if (resp.ok) {
        const list = await resp.json().catch(() => null);
        if (Array.isArray(list) && list.length > 0) {
          return { verified: 'verified', verifyNote: `Verified GitLab user (@${list[0].username || cleanUser})`, parsed };
        }
        return { verified: 'invalid', verifyNote: 'GitLab user not found', parsed };
      }
      return { verified: 'valid', verifyNote: `GitLab URL valid (${parsed.handle})`, parsed };
    }

    if (parsed.platform === 'devto' && cleanUser) {
      const resp = await fetch(`https://dev.to/api/users/by_username?url=${encodeURIComponent(cleanUser)}`, { signal });
      if (resp.ok) {
        return { verified: 'verified', verifyNote: `Verified Dev.to profile (${parsed.handle})`, parsed };
      }
      if (resp.status === 404) {
        return { verified: 'invalid', verifyNote: 'Dev.to profile not found (404)', parsed };
      }
      return { verified: 'valid', verifyNote: `Dev.to URL valid (${parsed.handle})`, parsed };
    }

    // Walled-garden networks block CORS response reading; no-cors probe verifies DNS & TLS reachability
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    if (signal) signal.addEventListener('abort', () => controller.abort(), { once: true });
    try {
      await fetch(parsed.url, { method: 'HEAD', mode: 'no-cors', signal: controller.signal });
      return { verified: 'valid', verifyNote: `Reachable ${parsed.label} profile (${parsed.handle})`, parsed };
    } finally {
      clearTimeout(timer);
    }
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') {
      return { verified: 'valid', verifyNote: `Valid ${parsed.label} URL (${parsed.handle})`, parsed };
    }
    return { verified: 'invalid', verifyNote: 'Host unreachable or blocked', parsed };
  }
}

/**
 * Resolves unified social links from `identity.socials`, automatically falling back to legacy
 * `identity.github`, `identity.linkedin`, and `identity.youtube` objects when `socials` is absent.
 */
export function resolveIdentitySocials(
  identity?: {
    socials?: SocialLink[];
    github?: { handle?: string; url?: string };
    linkedin?: { handle?: string; url?: string };
    youtube?: { handle?: string; url?: string };
  } | null,
  opts: { includeEmpty?: boolean } = {},
): SocialLink[] {
  if (!identity) return [];

  if (Array.isArray(identity.socials)) {
    return identity.socials
      .map((s, idx): SocialLink => {
        const rawUrl = String(s?.url ?? '').trim();
        if (!rawUrl) {
          return {
            id: s?.id || `soc-${idx}`,
            url: '',
            platform: s?.platform || 'website',
            label: s?.label || 'Social Link',
            handle: '',
            icon: s?.icon || 'fa-solid fa-link',
            verified: 'invalid',
            verifyNote: 'Enter a profile URL',
          };
        }
        const parsed = parseSocialUrl(rawUrl);
        return {
          id: s?.id || `soc-${idx}`,
          ...parsed,
          handle: parsed.handle || s?.handle || '',
          verified: s?.verified === 'verified' && parsed.verified !== 'invalid' ? 'verified' : parsed.verified,
          verifyNote: s?.verifyNote || parsed.verifyNote,
        };
      })
      .filter((s) => opts.includeEmpty || Boolean(s.url));
  }

  const legacy: SocialLink[] = [];
  const pushLegacy = (id: string, url?: string, handle?: string) => {
    const cleanUrl = String(url ?? '').trim();
    if (!cleanUrl) return;
    const parsed = parseSocialUrl(cleanUrl);
    legacy.push({
      id,
      ...parsed,
      handle: handle || parsed.handle,
    });
  };
  pushLegacy('github', identity.github?.url, identity.github?.handle);
  pushLegacy('linkedin', identity.linkedin?.url, identity.linkedin?.handle);
  pushLegacy('youtube', identity.youtube?.url, identity.youtube?.handle);
  return legacy;
}

/**
 * Synchronizes legacy `identity.github`, `identity.linkedin`, and `identity.youtube`
 * fields from `identity.socials` so every theme, telemetry resolver, and test stays in sync.
 */
export function syncLegacySocialFields(identity: {
  socials?: SocialLink[];
  github?: { handle: string; url: string };
  linkedin?: { handle: string; url: string };
  youtube?: { handle: string; url: string };
}): void {
  if (!Array.isArray(identity.socials)) return;

  const normalized = resolveIdentitySocials(identity, { includeEmpty: false });
  const gh = normalized.find((s) => s.platform === 'github');
  const li = normalized.find((s) => s.platform === 'linkedin');
  const yt = normalized.find((s) => s.platform === 'youtube');

  identity.github = gh ? { handle: gh.handle || '@github', url: gh.url } : { handle: '', url: '' };
  identity.linkedin = li ? { handle: li.handle || 'linkedin', url: li.url } : { handle: '', url: '' };
  if (yt) {
    identity.youtube = { handle: yt.handle || 'youtube', url: yt.url };
  } else {
    delete identity.youtube;
  }
}

const SOCIAL_ORDER = ['github', 'linkedin', 'youtube', 'facebook', 'instagram', 'tiktok'];

type SocialIdentity = Parameters<typeof syncLegacySocialFields>[0];

/**
 * Sets or removes the link for one platform. Returns false when the URL is not a complete
 * profile URL of that platform, in which case no link is kept for it.
 */
export function setSocialLink(identity: SocialIdentity, platform: string, rawUrl: string): boolean {
  const clean = rawUrl.trim();
  const parsed = clean ? parseSocialUrl(clean) : null;
  const ok = Boolean(parsed && parsed.platform === platform && parsed.verified !== 'invalid');
  const list = resolveIdentitySocials(identity);
  const idx = list.findIndex((s) => s.platform === platform || s.id === platform);
  const entry = ok ? [{ id: platform, ...parsed! }] : [];
  if (idx >= 0) list.splice(idx, 1);
  const rank = (p: string) => (SOCIAL_ORDER.includes(p) ? SOCIAL_ORDER.indexOf(p) : SOCIAL_ORDER.length);
  identity.socials = [...list, ...entry].sort((a, b) => rank(a.platform) - rank(b.platform));
  return ok || !clean;
}

/** Replaces every link whose platform is not in `reserved`. Returns the rejected lines. */
export function setOtherSocialLinks(identity: SocialIdentity, reserved: string[], urls: string[]): string[] {
  const kept = resolveIdentitySocials(identity).filter((s) => reserved.includes(s.platform));
  const rejected: string[] = [];
  urls
    .map((u) => u.trim())
    .filter(Boolean)
    .forEach((u, idx) => {
      const parsed = parseSocialUrl(u);
      if (parsed.verified === 'invalid' || reserved.includes(parsed.platform)) rejected.push(u);
      else kept.push({ id: `other-${idx}`, ...parsed });
    });
  identity.socials = kept;
  return rejected;
}
