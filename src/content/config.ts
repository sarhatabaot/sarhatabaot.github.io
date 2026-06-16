import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const works = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/works' }),
  schema: z.object({
    title: z.string(),
    category: z.array(z.enum(['software', 'leadership', 'hardware', 'retail'])).min(1),
    tags: z.array(z.string()).default([]),
    dateStart: z.string(),
    dateEnd: z.string().default('present'),
    summary: z.string(),
    featured: z.boolean().default(false),
    links: z.object({
      github: z.string().url().optional(),
      website: z.string().url().optional(),
      demo: z.string().url().optional(),
    }).optional(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    excerpt: z.string(),
  }),
});

export const collections = {
  blog,
  works,
};
