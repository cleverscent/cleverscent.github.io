import { getCollection } from 'astro:content'
import { parse } from 'yaml'
import profile from './data/profile.yaml?raw'
import updates from './data/news.yaml?raw'
export const person: Record<string, string> = parse(profile)
export const news: Record<string, string>[] = parse(updates)
export const papers = async () =>
  (await getCollection('publications')).sort((a, b) => b.data.year - a.data.year)
export const posts = async () =>
  (
    await getCollection(
      'blog',
      (p) => import.meta.env.DEV || (!p.data.draft && !p.id.startsWith('local-')),
    )
  ).sort((a, b) => Number(b.data.date || 0) - Number(a.data.date || 0))
export const slug = (tag: string) => tag.toLowerCase().replace(/[^a-z0-9]+/g, '-')
export const readTime = (s = '') => Math.max(1, Math.ceil(s.split(/\s+/).length / 220))
