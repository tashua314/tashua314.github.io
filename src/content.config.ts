import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.md', generateId: ({ entry }) => entry }),
  schema: z.object({
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    publishedAt: z.union([z.iso.date(), z.iso.datetime({ offset: true })])
      .transform((value) => new Date(value.length === 10 ? `${value}T00:00:00+09:00` : value)),
    tags: z.array(z.string().trim().regex(/^[\p{L}\p{N}][\p{L}\p{N} +.#/-]*$/u)).default([]),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
    legacyPath: z.string().regex(/^\/daily\/\d{4}\/\d{2}\/\d{2}\/[^/%?#]+\.html$/u).optional(),
    technical: z.boolean().default(true),
    draft: z.boolean().default(false),
    comments: z.boolean().default(false),
  }).refine(({ slug, legacyPath }) => Boolean(slug) !== Boolean(legacyPath), {
    path: ['slug'],
    message: 'slug または legacyPath を指定してください。',
  }),
});

export const collections = { posts };
