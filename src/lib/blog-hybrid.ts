import {
  CONTAINER_PALETTE,
  generateIsoContainerCode,
  mergePortfolioData,
  portfolioData,
  type BlogPostItem,
  type ContainerColor,
  type PortfolioData,
} from '../data/portfolio';
import { escXml, safeHref } from './sanitize';
import { fetchRemote, isSupabaseConfigured } from './supabase';

export interface TopicPalette {
  id: string;
  label: string;
  color: string;
  ink: string;
  dark: string;
}

const TOPIC_COLOR_MAP: Record<string, ContainerColor> = {
  kubernetes: 'navy',
  'kubernetes & sre': 'navy',
  'ci/cd': 'rust',
  automation: 'gold',
  projects: 'teal',
  'platform engineering': 'teal',
  observability: 'purple',
};

export function resolveTopicMeta(category?: string): TopicPalette {
  const label = String(category || 'Kubernetes').trim() || 'Kubernetes';
  const key = label.toLowerCase();
  const colorKey =
    (Object.prototype.hasOwnProperty.call(TOPIC_COLOR_MAP, key) ? TOPIC_COLOR_MAP[key] : undefined) ||
    (() => {
      const keys: ContainerColor[] = ['navy', 'rust', 'teal', 'gold', 'purple'];
      let h = 0;
      for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;
      return keys[Math.abs(h) % keys.length];
    })();
  const pal = CONTAINER_PALETTE[colorKey];
  return {
    id: key.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'general',
    label,
    color: pal.bg,
    ink: pal.ink,
    dark: pal.dark,
  };
}

export function estimateReadingMinutes(content: string): number {
  const clean = String(content || '')
    .replace(/<\/?[^>]+(>|$)/g, '')
    .replace(/[#*`~>-]/g, '')
    .trim();
  const words = clean ? clean.split(/\s+/).length : 0;
  return Math.max(1, Math.ceil(words / 200));
}

export function formatReadingTimeLabel(content: string): string {
  return `${estimateReadingMinutes(content)} min read`;
}

/**
 * Merges static repository Markdown posts with CMS (Supabase / Local Draft) posts.
 * - CMS posts override repo posts with the same `slug`.
 * - Pinned posts come first, then newest `pubDate` descending.
 */
export function mergeHybridBlogPosts(
  repoPosts: BlogPostItem[],
  cmsPosts: BlogPostItem[] | undefined | null,
  options: { includeDrafts?: boolean } = {},
): BlogPostItem[] {
  const map = new Map<string, BlogPostItem>();
  for (const p of repoPosts) {
    if (!p?.slug) continue;
    map.set(p.slug, {
      ...p,
      source: 'repo',
      containerCode: p.containerCode || generateIsoContainerCode('TQBU', p.slug),
    });
  }
  if (Array.isArray(cmsPosts)) {
    for (const p of cmsPosts) {
      if (!p?.slug) continue;
      map.set(p.slug, {
        ...p,
        source: p.source === 'repo' ? 'repo' : 'cms',
        containerCode: p.containerCode || generateIsoContainerCode('TQBU', p.slug),
      });
    }
  }

  const all = [...map.values()].filter((p) => (options.includeDrafts ? true : !p.draft));
  all.sort((a, b) => {
    const pinDiff = (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
    if (pinDiff !== 0) return pinDiff;
    const tb = new Date(b.pubDate || 0).getTime() || 0;
    const ta = new Date(a.pubDate || 0).getTime() || 0;
    return tb - ta;
  });
  return all;
}

/**
 * Optional build-time Supabase snapshot fetch with fast timeout and safe offline fallback.
 */
export async function loadBuildPortfolioData(): Promise<PortfolioData> {
  if (!isSupabaseConfigured) return portfolioData;
  try {
    const remote = await fetchRemote(4000);
    return mergePortfolioData(portfolioData, remote);
  } catch {
    return portfolioData;
  }
}

export function buildRssFeedXml(siteUrl: string, data: PortfolioData, posts: BlogPostItem[]): string {
  const base = siteUrl.replace(/\/$/, '');
  const itemsXml = posts
    .filter((p) => !p.draft)
    .map((p) => {
      const link = `${base}/blog/${encodeURIComponent(p.slug)}/`;
      const pubDate = new Date(p.pubDate || Date.now());
      const rfcDate = Number.isNaN(pubDate.getTime()) ? new Date().toUTCString() : pubDate.toUTCString();
      return `    <item>
      <title>${escXml(p.title)}</title>
      <link>${escXml(link)}</link>
      <guid isPermaLink="true">${escXml(link)}</guid>
      <pubDate>${escXml(rfcDate)}</pubDate>
      <category>${escXml(p.category || 'Engineering')}</category>
      <description>${escXml(p.description || '')}</description>
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escXml(data.identity.name)} — Engineering Blog</title>
    <link>${escXml(base + '/blog/')}</link>
    <description>${escXml(data.identity.heroTagline)}</description>
    <language>en-us</language>
    <atom:link href="${escXml(base + '/rss.xml')}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;
}

export function getBlogPostUrl(post: BlogPostItem, staticSlugs?: Set<string>): string {
  if (staticSlugs && !staticSlugs.has(post.slug)) {
    return `/blog/view?slug=${encodeURIComponent(post.slug)}`;
  }
  return safeHref(`/blog/${encodeURIComponent(post.slug)}/`, '/blog/');
}
