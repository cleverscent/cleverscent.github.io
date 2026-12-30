import citations, { numberBlocks } from './scripts/references.mjs'
import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import { allowIndexing, siteUrl } from './site.config.mjs'
import remarkMath from 'remark-math'
import katex from 'rehype-katex'
export default defineConfig({
  site: siteUrl,
  // astro check prebundles production React. Keep it out of the live dev server's cache.
  vite: {
    cacheDir:
      process.env.NODE_ENV === 'development' ? 'node_modules/.vite-dev' : 'node_modules/.vite',
  },
  integrations: [
    mdx({
      gfm: true,
      remarkPlugins: [remarkMath, citations],
      rehypePlugins: [[katex, { strict: false, throwOnError: true }], numberBlocks],
    }),
    react(),
    ...(allowIndexing ? [sitemap()] : []),
  ],
  markdown: { shikiConfig: { theme: 'github-dark' } },
  devToolbar: { enabled: false },
})
