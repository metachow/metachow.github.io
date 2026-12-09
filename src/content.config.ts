import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      description: z.string().optional(),
      tags: z.array(z.string()).default([]),
      // page language; posts whose title has Chinese characters default to zh-CN, others to en
      lang: z.string().optional(),
      cover: image().optional(),
      // Standalone pages like About live here too, but stay off the post list, archives and RSS.
      listed: z.boolean().default(true),
    }),
});

export const collections = { posts };
