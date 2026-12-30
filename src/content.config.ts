import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'
import { glob } from 'astro/loaders'
const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.mdx' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    type: z.enum(['article', 'note']),
    tags: z.array(z.string()),
    draft: z.boolean().default(true),
    date: z.coerce.date().optional(),
    updated: z.coerce.date().optional(),
    relatedPaper: z.string().optional(),
    featured: z.boolean().default(false),
  }),
})
const publications = defineCollection({
  loader: glob({ base: './src/content/publications', pattern: '*.md' }),
  schema: z.object({
    title: z.string(),
    short: z.string(),
    authors: z.array(z.string()),
    venue: z.string(),
    year: z.number(),
    equal: z.number().default(0),
    equalNote: z.string().default('equal contribution'),
    featured: z.boolean().default(false),
    links: z.record(z.string(), z.string()),
  }),
})
const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '*.mdx' }),
})
export const collections = { blog, publications, projects }
