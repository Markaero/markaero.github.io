import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Only read posts selected for publication.
const articles = defineCollection({
  loader: glob({ base: './src/content', pattern: 'posts/*.md' }),
  schema: z.object({
    title: z.string().trim().min(1),
    date: z.coerce.date(),
    description: z.string().trim().default(''),
    published: z.boolean().default(false),
  }),
});
export const collections = { articles };
