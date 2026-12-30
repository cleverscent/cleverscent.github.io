import fs from 'node:fs'
import path from 'node:path'
import { allowIndexing } from '../site.config.mjs'
const files = fs.readdirSync('dist', { recursive: true })
if (files.includes('sitemap-index.xml') !== allowIndexing)
  throw Error('Sitemap does not match the indexing setting')
for (const file of files.filter((f) => f.endsWith('.html'))) {
  const text = fs.readFileSync(path.join('dist', file), 'utf8')
  const noIndex = text.includes('<meta name="robots" content="noindex, nofollow, noimageindex"')
  if (noIndex === allowIndexing)
    throw Error('Unexpected indexing directive in ' + file)
  if (/Sample portrait|katex-error|private\/blog|local-cope|Draft ·/.test(text))
    throw Error('Unexpected draft or broken math: ' + file)
  for (const [, href] of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = new URL(href, 'https://local/' + file)
    if (url.origin !== 'https://local') continue
    const target =
      decodeURIComponent(url.pathname.slice(1)) + (url.pathname.endsWith('/') ? 'index.html' : '')
    if (!files.includes(target)) throw Error(file + ' → ' + href)
    if (
      url.hash &&
      target.endsWith('.html') &&
      !fs
        .readFileSync('dist/' + target, 'utf8')
        .includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"')
    )
      throw Error('Broken anchor ' + href)
  }
}
console.log('Local links and release content checked.')
