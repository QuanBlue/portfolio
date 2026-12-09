import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    title_vi: z.string().optional(),
    description: z.string(),
    description_vi: z.string().optional(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    category: z.string().default('DevOps'),
    category_vi: z.string().optional(),
    coverImage: z.string().optional(),
    projectRepo: z.string().optional(),
    body_vi: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
