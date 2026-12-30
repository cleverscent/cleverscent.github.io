// A small illustrative vocabulary. The order of the tokens stays fixed across all three plots.
const withPrompt = [7, 12, 35, 6, 25, 10, 5]
const withoutPrompt = [8, 16, 40, 5, 12, 13, 6]
const beta = 2
const weights = withPrompt.map((p, i) => p * (p / withoutPrompt[i]) ** beta)
const total = weights.reduce((a, b) => a + b)
const target = weights.map((w) => (100 * w) / total)

function distribution(values: number[], x: number, y: number, widthScale: number) {
  const bars = values.map((p, i) => {
    const height = +(p * 2.1).toFixed(2)
    const style =
      i === 4
        ? 'fill="currentColor"'
        : i === 2
          ? 'class="leader" fill="#303533"'
          : 'class="other" fill="#948f81"'
    return `<path ${style} d="M${i * 23} 0v-${height}h17v${height}z"/>`
  })
  return `<g transform="translate(${x} ${y}) scale(${widthScale} 1)">${bars.join('')}
    <path class="axis" d="M-5 1h165" fill="none" stroke="#373831" stroke-width="2"/></g>`
}

// Keep the two distributions distinct until they meet at the contrast operation.
function stream(sign: number) {
  return Array.from({ length: 12 }, (_, i) => {
    const a = sign * (52 + 6.2 * i)
    const b = sign * (2 + 1.65 * i)
    return `<path d="M211 ${180 + a} C286 ${180 + a} 270 ${180 + b} 355 ${180 + b}"/>`
  }).join('')
}

export const contrastArt = `<svg xmlns="http://www.w3.org/2000/svg" class="contrast-art" color="#942944" viewBox="0 0 600 360" width="600" height="360">
  <rect width="600" height="360" fill="#f0eadc"/>
  <path class="axis" fill="none" stroke="#373831" stroke-width="4" d="M25 92h24M37 80v24M25 260h24"/>
  ${distribution(withPrompt, 66, 136, 0.82)}
  ${distribution(withoutPrompt, 66, 304, 0.82)}
  <g fill="none" stroke-width="2.2">
    <g stroke="currentColor">${stream(-1)}</g>
    <g class="axis" stroke="#565a52">${stream(1)}</g>
  </g>
  <path fill="currentColor" d="M348 147l37 33-37 33z"/>
  ${distribution(target, 403, 249, 1.04)}
</svg>`
