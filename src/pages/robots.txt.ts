import type { APIRoute } from 'astro'
import { allowIndexing } from '../../site.config.mjs'

// Crawlers need access to the HTML to read each page's noindex directive.
export const GET: APIRoute = ({ site }) =>
  new Response(
    allowIndexing
      ? 'User-agent: *\nAllow: /\nSitemap: ' + new URL('/sitemap-index.xml', site) + '\n'
      : 'User-agent: *\nDisallow: /cv.pdf\nDisallow: /rss.xml\n',
  )
