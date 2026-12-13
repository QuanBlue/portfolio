import type { APIRoute } from 'astro';
import { getStaticRepoBlogPosts } from '../lib/content-loader';
import { buildRssFeedXml, loadBuildPortfolioData, mergeHybridBlogPosts } from '../lib/blog-hybrid';

export const GET: APIRoute = async ({ site }) => {
  const data = await loadBuildPortfolioData();
  const repoPosts = await getStaticRepoBlogPosts(false);
  const posts = mergeHybridBlogPosts(repoPosts, data.blog, { includeDrafts: false });
  const xml = buildRssFeedXml((site ?? new URL('https://thanhquan.dev')).href, data, posts);
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
};
