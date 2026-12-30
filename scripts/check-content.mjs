import { execFileSync } from 'node:child_process'
import { parse } from 'yaml'

// Read the Git index so an unstaged edit cannot hide a draft in a partial commit.
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' })
const files = new Set(git('ls-files', '--cached', '-z').split('\0').filter(Boolean))
const errors = []
const blog = 'src/content/blog/'

for (const path of files) {
  if (/(^|\/)(private|previews|\.env[^/]*)(\/|$)/.test(path)) {
    errors.push(path)
    continue
  }
  if (!path.startsWith(blog)) continue
  const [slug, child] = path.slice(blog.length).split('/')
  if (slug.startsWith('local-') || (child && !files.has(blog + slug + '/index.mdx'))) {
    errors.push(path)
    continue
  }
  if (!path.endsWith('.mdx')) continue
  const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(git('show', ':' + path))
  if (!header || parse(header[1])?.draft !== false) errors.push(path)
}

if (errors.length) {
  console.error('Keep drafts and private files out of Git. Published posts require draft: false.')
  console.error(errors.join('\n'))
  process.exitCode = 1
}
