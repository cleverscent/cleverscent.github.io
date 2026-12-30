import fs from 'node:fs'
import { parse } from 'yaml'
import { NodeCompiler } from '@myriaddreamin/typst-ts-node-compiler'
import { siteUrl } from '../site.config.mjs'
const read = (p) => fs.readFileSync(p, 'utf8')
const profile = parse(read('src/data/profile.yaml'))
const papers = fs
  .readdirSync('src/content/publications')
  .filter((f) => f.endsWith('.md'))
  .map((f) => parse(read('src/content/publications/' + f).split('---')[1]))
  .sort((a, b) => b.year - a.year)
// The PDF also needs to work when it is opened from a local download.
const data = JSON.stringify({
  profile,
  papers: papers.map((p) => ({
    ...p,
    links: { ...p.links, Project: new URL(p.links.Project, siteUrl).href },
  })),
})
const compiler = NodeCompiler.create()
const doc = compiler.compile({
  mainFileContent: '#let cv=json(bytes(' + JSON.stringify(data) + '))\n' + read('scripts/cv.typ'),
})
if (doc.hasError()) {
  doc.printDiagnostics()
  throw Error('CV failed')
}
fs.writeFileSync('public/cv.pdf', compiler.pdf(doc.result))
for (const p of papers)
  if (p.links.BibTeX?.startsWith('/') && !p.links['ACL Anthology']) {
    fs.writeFileSync(
      'public' + p.links.BibTeX,
      '@inproceedings{bu' +
        p.year +
        p.short.toLowerCase() +
        ',\n  title = {{' +
        p.title +
        '}},\n  author = {' +
        p.authors.join(' and ') +
        '},\n  booktitle = {' +
        p.venue +
        '},\n  year = {' +
        p.year +
        '},\n  url = {' +
        p.links.Paper +
        '}\n}\n',
    )
  }
