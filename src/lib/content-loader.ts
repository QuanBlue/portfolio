import { getCollection } from 'astro:content';
import { generateIsoContainerCode, type BlogPostItem } from '../data/portfolio';

export async function getStaticRepoBlogPosts(includeDrafts = false): Promise<BlogPostItem[]> {
  const entries = await getCollection('blog', ({ data }) => (includeDrafts ? true : !data.draft)).catch(() => []);
  return entries.map((entry) => {
    const slug = entry.id.replace(/\.(md|mdx)$/i, '');
    return {
      id: slug,
      slug,
      title: entry.data.title,
      description: entry.data.description,
      pubDate: entry.data.pubDate.toISOString().slice(0, 10),
      updatedDate: entry.data.updatedDate ? entry.data.updatedDate.toISOString().slice(0, 10) : undefined,
      category: entry.data.category || 'Kubernetes',
      tags: entry.data.tags ?? [],
      draft: Boolean(entry.data.draft),
      pinned: Boolean(entry.data.pinned),
      coverImage: entry.data.coverImage,
      containerCode: generateIsoContainerCode('TQBU', slug),
      projectRepo: entry.data.projectRepo,
      content: entry.body || '',
      source: 'repo',
    };
  });
}
