import { initSync, parse } from '@retorquere/bibtex-parser'
import fs from 'node:fs'
import path from 'node:path'
initSync({
  module: fs.readFileSync('node_modules/@retorquere/bibtex-parser/dist/bibtex_parser_bg.wasm'),
})
export default function citations() {
  return (tree, file) => {
    const refs = new Map()
    let entries
    function walk(node) {
      if (!node.children) return
      node.children = node.children.flatMap((child) => {
        if (child.type !== 'text' || !child.value.includes('[@')) {
          walk(child)
          return [child]
        }
        return child.value.split(/\[@([\w:.-]+)\]/g).map((value, i) => {
          if (i % 2 === 0) return { type: 'text', value }
          entries ??= parse(
            fs.readFileSync(path.join(path.dirname(file.path), 'references.bib'), 'utf8'),
          ).entries
          const f = entries.find((e) => e.key === value)?.fields
          if (!f) throw Error('Missing citation ' + value)
          const name = f.author
            .map((a) => [a.firstName, a.lastName].filter(Boolean).join(' '))
            .join(', ')
          const title = name + ' (' + f.year + '). ' + f.title
          refs.set(value, { title, url: f.url || 'https://doi.org/' + f.doi })
          return {
            type: 'link',
            url: '#ref-' + value,
            title,
            children: [
              {
                type: 'text',
                value:
                  f.author[0].lastName + (f.author.length > 1 ? ' et al.' : '') + ', ' + f.year,
              },
            ],
          }
        })
      })
    }
    walk(tree)
    if (refs.size)
      tree.children.push({
        type: 'heading',
        depth: 2,
        children: [{ type: 'text', value: 'References' }],
      })
    for (const [id, { title, url }] of refs)
      tree.children.push({
        type: 'paragraph',
        data: { hProperties: { id: 'ref-' + id } },
        children: [{ type: 'link', url, children: [{ type: 'text', value: title }] }],
      })
  }
}

// Run after KaTeX so its replacement nodes retain stable anchor targets.
export function numberBlocks() {
  return (tree) => {
    let eq = 0,
      table = 0
    function walk(node) {
      if (node.type === 'element') {
        if (node.properties?.className?.includes('katex-display')) {
          node.properties.id = 'eq-' + ++eq
          node.children.push({
            type: 'element',
            tagName: 'a',
            properties: { href: '#eq-' + eq, className: ['eq-number'] },
            children: [{ type: 'text', value: '(' + eq + ')' }],
          })
          return
        }
        if (node.tagName === 'table') {
          node.properties.id = 'table-' + ++table
          node.children.unshift({
            type: 'element',
            tagName: 'caption',
            properties: {},
            children: [{ type: 'text', value: 'Table ' + table }],
          })
        }
      }
      node.children?.forEach(walk)
    }
    walk(tree)
  }
}
