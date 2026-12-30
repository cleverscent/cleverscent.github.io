import fs from 'node:fs'
const [kind, id] = process.argv.slice(2)
if (!['article', 'note', 'paper'].includes(kind) || !id?.match(/^[a-z0-9]+(-[a-z0-9]+)*$/))
  throw Error('Use a kebab-case slug')
const dir = kind === 'paper' ? 'private/publications' : 'private/blog/' + id
fs.mkdirSync(dir, { recursive: true })
const file = dir + '/' + (kind === 'paper' ? id + '.md' : 'index.mdx')
const fields =
  kind === 'paper'
    ? 'short: TBD\nauthors: [Hyungjune Bu]\nvenue: TBD\nyear: ' +
      new Date().getFullYear() +
      '\nlinks: {}'
    : 'description: TBD\ntype: ' + kind + '\ndraft: true\ntags: []'
fs.writeFileSync(file, '---\ntitle: ' + id + '\n' + fields + '\n---\n', { flag: 'wx' })
console.log(file)
