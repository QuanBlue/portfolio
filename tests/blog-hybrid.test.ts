import { describe, expect, it } from 'vitest';
import { defaultPortfolioData, type BlogPostItem } from '../src/data/portfolio';
import {
  buildRssFeedXml,
  formatReadingTimeLabel,
  mergeHybridBlogPosts,
  resolveTopicMeta,
} from '../src/lib/blog-hybrid';

describe('Hybrid blog merging & RSS generation', () => {
  const repo: BlogPostItem[] = [
    {
      id: 'k9w',
      slug: 'why-i-built-k9w',
      title: 'Repo Title',
      description: 'Repo desc',
      pubDate: '2026-12-09',
      category: 'Kubernetes',
      tags: ['k8s'],
      draft: false,
      pinned: false,
      content: 'Hello world from repo.',
      source: 'repo',
    },
  ];

  const cms: BlogPostItem[] = [
    {
      id: 'k9w-cms',
      slug: 'why-i-built-k9w',
      title: 'Edited in Admin',
      description: 'Updated desc',
      pubDate: '2026-12-09',
      category: 'CI/CD',
      tags: ['k8s'],
      draft: false,
      pinned: false,
      content: 'Updated body',
      source: 'cms',
    },
    {
      id: 'draft-post',
      slug: 'secret-draft',
      title: 'Secret Draft',
      description: 'Draft',
      pubDate: '2026-12-12',
      category: 'Automation',
      tags: [],
      draft: true,
      content: 'Hidden',
      source: 'cms',
    },
    {
      id: 'pinned-post',
      slug: 'pinned-note',
      title: 'Pinned Post',
      description: 'Pinned',
      pubDate: '2026-11-01',
      category: 'Observability',
      tags: [],
      draft: false,
      pinned: true,
      content: 'Always on top',
      source: 'cms',
    },
  ];

  it('merges repo & CMS posts, overrides same slug, filters drafts, and sorts pinned first', () => {
    const merged = mergeHybridBlogPosts(repo, cms, { includeDrafts: false });
    expect(merged).toHaveLength(2);
    expect(merged[0].slug).toBe('pinned-note');
    expect(merged[1].slug).toBe('why-i-built-k9w');
    expect(merged[1].title).toBe('Edited in Admin');

    const withDrafts = mergeHybridBlogPosts(repo, cms, { includeDrafts: true });
    expect(withDrafts).toHaveLength(3);
  });

  it('maps topic colors deterministically and estimates reading time', () => {
    expect(resolveTopicMeta('Kubernetes').color).toBe('#24527A');
    expect(resolveTopicMeta('CI/CD').color).toBe('#A6402B');
    expect(resolveTopicMeta('Automation').color).toBe('#C99700');
    expect(resolveTopicMeta('Projects').color).toBe('#2F6B5E');
    expect(resolveTopicMeta('Observability').color).toBe('#6E4B7E');
    expect(() => resolveTopicMeta('constructor')).not.toThrow();
    expect(() => resolveTopicMeta('__proto__')).not.toThrow();
    expect(formatReadingTimeLabel('word '.repeat(450))).toBe('3 min read');
  });

  it('builds valid XML-escaped RSS 2.0 feed excluding drafts', () => {
    const xml = buildRssFeedXml('https://thanhquan.dev', defaultPortfolioData, mergeHybridBlogPosts(repo, cms));
    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain('<title>Pinned Post</title>');
    expect(xml).not.toContain('Secret Draft');
    expect(xml).toContain('https://thanhquan.dev/rss.xml');
  });
});
