import rss from '@astrojs/rss'
import type { APIRoute } from 'astro'
import { posts, person } from '../data'
export const GET: APIRoute = async ({ site }) =>
  rss({
    title: person.name,
    description: person.bio,
    site: site!,
    items: (await posts())
      .filter((p) => !p.data.draft)
      .map(({ id, data }) => ({
        title: data.title,
        description: data.description,
        link: '/blog/' + id + '/',
        pubDate: data.date,
        categories: data.tags,
      })),
  })
