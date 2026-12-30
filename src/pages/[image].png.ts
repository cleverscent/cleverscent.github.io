import { papers, posts, person } from '../data'
import sharp from 'sharp'
import type { APIRoute } from 'astro'
export async function getStaticPaths() {
  const cossy = (await papers()).find((p) => p.id === 'cossy')!
  const pages = [
    ['home', person.name, person.affiliation],
    ['research', cossy.data.title, cossy.data.venue + ' ' + cossy.data.year],
    ...(await posts()).map((p) => ['post-' + p.id, p.data.title, p.data.type]),
  ]
  return pages.map(([image, title, label]) => ({ params: { image }, props: { title, label } }))
}
export const GET: APIRoute = async ({ props, params }) => {
  if (params.image === 'post-cossy') {
    // Widen the paper margins for social cards so the wing and tail stay in frame.
    const image = await sharp('src/content/blog/cossy/cover.png')
      .resize(1050, 630)
      .extend({ left: 75, right: 75, extendWith: 'mirror' })
      .png({ palette: true })
      .toBuffer()
    return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/png' } })
  }
  const esc = (text: string) =>
    text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  const lines: string[] = ['']
  for (const word of props.title.split(' ')) {
    if (lines.at(-1)!.length + word.length > 28) lines.push('')
    lines[lines.length - 1] += ' ' + word
  }
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#84243d"/><g fill="#fafaf8" font-family="serif"><text x="70" y="110" font-size="76" font-style="italic">hb.</text>' +
    lines
      .slice(0, 4)
      .map(
        (line, i) =>
          '<text x="70" y="' + (230 + 76 * i) + '" font-size="62">' + esc(line.trim()) + '</text>',
      )
      .join('') +
    '<text x="70" y="560" font-size="30">' +
    esc(person.name + '   /   ' + props.label) +
    '</text></g></svg>'
  return new Response(new Uint8Array(await sharp(Buffer.from(svg)).png().toBuffer()), {
    headers: { 'Content-Type': 'image/png' },
  })
}
