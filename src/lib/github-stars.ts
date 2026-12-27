/** Live GitHub star counts for project cards. Badges stay hidden when the count is zero or unavailable. */
const CACHE_PREFIX = 'tq-gh-stars:';
const CACHE_TTL_MS = 60 * 60 * 1000;

/** Returns "owner/repo" for a repository URL, or null for profiles, organizations and other hosts. */
export function parseGitHubRepo(rawUrl?: string): string | null {
  try {
    const url = new URL(String(rawUrl || '').trim());
    if (!/^(www\.)?github\.com$/i.test(url.hostname)) return null;
    const [owner, rawRepo] = url.pathname.split('/').filter(Boolean);
    const repo = (rawRepo || '').replace(/\.git$/i, '');
    if (!/^[a-z\d](?:[a-z\d-]*[a-z\d])?$/i.test(owner || '') || !/^[\w.-]+$/.test(repo)) return null;
    if (/^(orgs|users|sponsors|topics|marketplace|settings|apps|collections)$/i.test(owner)) return null;
    return `${owner}/${repo}`;
  } catch {
    return null;
  }
}

export function formatStarCount(n: number): string {
  if (n < 1000) return String(n);
  const k = Math.floor(n / 100) / 10;
  return `${k >= 100 ? Math.floor(k) : k}k`;
}

const inflight = new Map<string, Promise<number | null>>();

function readCache(repo: string): { n: number; at: number } | null {
  try {
    const hit = JSON.parse(localStorage.getItem(CACHE_PREFIX + repo) || 'null');
    return Number.isFinite(hit?.n) && Number.isFinite(hit?.at) ? hit : null;
  } catch {
    return null;
  }
}

function fetchStars(repo: string): Promise<number | null> {
  const pending = inflight.get(repo);
  if (pending) return pending;
  const job = (async () => {
    const cached = readCache(repo);
    if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.n;
    try {
      const res = await fetch(`https://api.github.com/repos/${repo}`, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) throw new Error(`GitHub API ${res.status}`);
      const n = Number((await res.json())?.stargazers_count);
      if (!Number.isFinite(n)) throw new Error('Missing star count');
      try {
        localStorage.setItem(CACHE_PREFIX + repo, JSON.stringify({ n, at: Date.now() }));
      } catch {}
      return n;
    } catch {
      return cached?.n ?? null; // last known real count when rate limited or offline
    }
  })();
  inflight.set(repo, job);
  return job;
}

/** Fills every `[data-gh-stars]` badge under root. */
export function hydrateGitHubStars(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>('[data-gh-stars]').forEach(async (el) => {
    const n = await fetchStars(el.dataset.ghStars || '');
    if (!n) return; // unavailable, or no stars yet
    const out = el.querySelector('[data-gh-stars-count]');
    if (out) out.textContent = formatStarCount(n);
    const label = `${n} GitHub ${n === 1 ? 'star' : 'stars'}`;
    el.title = label;
    if (el.getAttribute('role') === 'img') el.setAttribute('aria-label', label);
    el.hidden = false;
  });
}
