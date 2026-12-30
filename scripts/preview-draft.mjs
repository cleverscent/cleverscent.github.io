import fs from 'node:fs'
const slug = process.argv[2]
if (!slug?.match(/^[a-z0-9-]+$/)) throw Error('Usage: npm run draft -- slug')
const source = 'private/blog/' + slug
if (!/^draft: true$/m.test(fs.readFileSync(source + '/index.mdx', 'utf8')))
  throw Error('Preview requires draft: true')
const target = 'src/content/blog/local-' + slug
fs.cpSync(source, target, { recursive: true })
console.log('Open /blog/local-' + slug + '/ in npm run dev. Re-run after editing.')
