import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const works = defineCollection({
  loader: glob({
    base: './src/content/works',
    pattern: '**/*.{md,mdx}',
  }),
  schema: z.object({
    title: z.string(),
    category: z.string(),
    year: z.number(),
    description: z.string(),
    thumbnail: z.string(),
    featured: z.boolean().default(true),
    createdAt: z.coerce.date(),
  }),
});

const blogs = defineCollection({
  loader: glob({
    base: './src/content/blogs',
    pattern: '**/*.{md,mdx}',
  }),
  schema: z.object({
    title: z.string(),
    category: z.string(),
    pubDate: z.coerce.date(),
    description: z.string(),
    thumbnail: z.string().optional(),
  }),
});

export const collections = {
  works,
  blogs,
};