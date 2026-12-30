import { test, expect } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
for (const path of ['/', '/blog/', '/blog/cossy/', '/projects/cossy/']) {
  test(path, async ({ page, browserName }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('.katex-error')).toHaveCount(0)
    if (path === '/projects/cossy/') {
      await expect(page.locator('.project .by')).toHaveText(
        'Hyungjune Bu* · Dongseok Lee* · Jaehyung Kim * equal contribution',
      )
    }
    if (path === '/') {
      await expect(page.locator('#pub-cossy .authors')).toHaveText(
        'Hyungjune Bu*, Dongseok Lee*, Jaehyung Kim',
      )
      await expect(page.locator('#pub-cope .authors')).toHaveText(
        'Hyungjune Bu*, Chanjoo Jung*, Minjae Kang, Jaehyung Kim',
      )
      await expect(page.locator('#pub-cossy .paper-venue')).toHaveText('ICLR 2027')
      await expect(page.locator('#pub-cope .paper-venue')).toHaveText('EMNLP 2025')
      const note = page.locator('#publications').getByText('* equal contribution', { exact: true })
      await expect(note).toHaveCount(1)
      await expect(page.locator('#publications > :last-child')).toHaveText('* equal contribution')
    }
    if (path === '/' || path === '/blog/cossy/' || path === '/projects/cossy/') {
      await page.setViewportSize({ width: 320, height: 890 })
      const enlargedWidth = await page.evaluate(() => {
        const root = document.documentElement
        root.style.fontSize = '200%'
        const width = root.scrollWidth
        root.style.removeProperty('font-size')
        return width
      })
      expect(enlargedWidth).toBe(320)
    }
    for (const width of [320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 890 })
      await page.waitForTimeout(70)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      if (process.env.CAPTURE && browserName === 'chromium' && [390, 1440].includes(width))
        await page.screenshot({
          path:
            'previews/' +
            (path === '/' ? 'home' : path.slice(1, -1).replace('/', '-')) +
            '-' +
            width +
            '.png',
          fullPage: path != '/blog/cossy/',
        })
    }
    if (path === '/blog/') {
      const cover = page.locator('a[href="/blog/cossy/"] img')
      await expect(cover).toBeVisible()
      await cover.evaluate((image: HTMLImageElement) => image.decode())
      await page.locator('input').fill('distillation')
      await expect(page.locator('#results a')).toHaveCount(1)
    }
    if (path === '/blog/cossy/') {
      const demo = page.locator('.demo')
      const training = page.locator('.post-body > p').filter({ hasText: 'Train the student.' })
      const box = (await demo.boundingBox())!
      expect((await training.boundingBox())!.y - box.y - box.height).toBeGreaterThanOrEqual(24)
      await expect(page.locator('#fig-1 img')).toBeVisible()
      await expect(page.locator('.eq-number')).toHaveText(['(1)', '(2)'])
      await expect(
        page.getByRole('heading', { name: 'Does CoSSy learn a fixed contrast strength?' }),
      ).toBeVisible()
      const slider = demo.getByRole('slider', { name: /Contrast strength/ })
      const probabilities = demo.locator('output')
      await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
      await expect(slider).toBeEnabled()
      await expect(demo.locator('.bar span')).toHaveText(['End response', 'Generate “is”'])
      await expect(probabilities).toHaveText(['55.9%', '44.1%'])
      await slider.press('Home')
      await expect(probabilities).toHaveText(['20.0%', '80.0%'])
      await slider.press('End')
      await expect(probabilities).toHaveText(['86.5%', '13.5%'])
    }
    for (let i = 0; i < 2; i++) {
      if (browserName === 'chromium') {
        const issues = (
          await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
        ).violations
        expect
          .soft(issues.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]))
          .toEqual([])
      }
      await page.locator('#theme').click()
    }
    expect(errors).toEqual([])
  })
}
test('article contents follow the reader on mobile and desktop', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/blog/cossy/')
  await page.evaluate(() => document.fonts.ready)
  const toc = page.getByRole('navigation', { name: 'Article contents' })
  const toggle = toc.getByRole('button')
  const body = page.locator('.post-body')
  const chapters = [
    'Motivation',
    'Method',
    'Experiments',
    'Analysis',
    'ConFiQA',
    'Skill Generalization',
    'Large Models',
    'Limitations',
  ]
  await expect(body).toContainText('“Paris”')
  await expect(body).not.toContainText('“Seoul”')
  await expect(body.locator('h2#confiqa, h2#skill-generalization, h2#large-models')).toHaveText(
    chapters.slice(4, 7),
  )
  await expect(body.getByRole('link', { name: 'Appendix C.8' })).toHaveAttribute(
    'href',
    'https://openreview.net/pdf?id=rLTvq1qYn6#page=33',
  )
  await expect(page.locator('.post-resources a[href="/projects/cossy/"]')).toBeVisible()
  expect((await body.boundingBox())!.x).toBeGreaterThanOrEqual(30)
  await expect(toggle).toHaveText('Contents')
  await toggle.click()
  await expect(toc.locator('a span:last-child')).toHaveText(chapters)
  const first = toc.getByRole('link', { name: 'Motivation' })
  await first.click()
  await expect(page).toHaveURL(/#motivation$/)
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(toggle).toHaveText('Motivation')
  await toggle.click()
  await expect(first).toHaveAttribute('aria-current', 'location')
  await page.keyboard.press('Escape')
  await expect(toggle).toBeFocused()
  await expect(first).toBeHidden()
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  await toggle.click()
  await toc.getByRole('link', { name: chapters[3] }).click()
  await expect(toggle).toHaveText(chapters[3])
  const target = page.getByRole('heading', { name: chapters[3], level: 2 })
  const menu = (await toggle.boundingBox())!
  expect((await target.boundingBox())!.y).toBeGreaterThanOrEqual(menu.y + menu.height)
  await page.evaluate(() => document.documentElement.style.removeProperty('font-size'))
  for (const width of [1280, 1440]) {
    await page.setViewportSize({ width, height: 1120 })
    await expect(toggle).toBeHidden()
    const left = (await toc.boundingBox())!
    const column = (await body.boundingBox())!
    const right = (await page.locator('.post-info').boundingBox())!
    expect(column.x - left.x - left.width).toBeGreaterThan(100)
    expect(right.x - column.x - column.width).toBeGreaterThan(100)
  }
  for (const name of chapters) {
    const link = toc.getByRole('link', { name, exact: true })
    await link.click()
    await expect(link).toHaveAttribute('aria-current', 'location')
    await expect(page.getByRole('heading', { name, level: 2, exact: true })).toBeInViewport()
  }
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  await expect(toggle).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1440)
})

test('paper navigation, results and citation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/projects/cossy/')
  await page.evaluate(() => document.fonts.ready)
  const toc = page.getByRole('navigation', { name: 'Project contents' })
  const menu = toc.getByRole('button')
  await menu.click()
  const titles = ['Abstract', 'Method', 'Experiments', 'Citation']
  await expect(toc.locator('a span:last-child')).toHaveText(titles)
  await expect(page.locator('.post-body h2')).toHaveText(titles)
  await expect(page.locator('#overview + p')).toContainText('8.3% relative')
  await expect(page.locator('#fig-1 img')).toBeVisible()
  await expect(page.locator('.demo, #fig-3, .katex-display')).toHaveCount(0)
  await toc.getByRole('link', { name: 'Experiments' }).click()
  await expect(menu).toHaveText('Experiments')
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await page.setViewportSize({ width: 1440, height: 1100 })
  await expect(menu).toBeHidden()
  for (const name of titles) {
    const link = toc.getByRole('link', { name, exact: true })
    await link.click()
    await expect(link).toHaveAttribute('aria-current', 'location')
    await expect(page.getByRole('heading', { name, level: 2 })).toBeInViewport()
  }
  await page.locator('summary', { hasText: 'BibTeX' }).click()
  const bib = await page.request.get('/cossy.bib')
  await expect(page.locator('pre')).toHaveText((await bib.text()).trim())
  await expect(page.locator('.post-info a[href="/blog/cossy/"]')).toBeVisible()
  await expect(page.locator('[data-pagefind-body]')).toHaveCount(0)
})

for (const path of ['/blog/cossy/', '/projects/cossy/']) {
  test('compare paper results on ' + path, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(path + '#experiments')
    await page.evaluate(() => document.fonts.ready)
    const results = page.getByRole('group', { name: 'Compare benchmarks' })
    const comparison = results.getByRole('table').first()
    const score = comparison.locator('tbody tr').first()
    await expect(comparison.getByRole('columnheader')).toHaveText([
      'Model',
      'Base',
      'CAD',
      'CoSSy',
      'Δ vs. Base',
    ])
    await expect(score.locator('td')).toHaveText(['3.97', '4.20', '4.34', '+0.37'])
    await expect(score).toContainText('4.34')
    await expect(score).not.toContainText('%')
    await results.getByRole('radio', { name: 'Multifaceted-Bench' }).press('ArrowRight')
    await expect(score).toContainText('36.00%')
    await expect(comparison.locator('caption')).toContainText('Strict accuracy (%)', {
      useInnerText: true,
    })
    await expect(comparison.locator('tbody strong')).toHaveText(['36.00%', '31.67%', '36.44%'])
    await page.setViewportSize({ width: 320, height: 844 })
    for (const [benchmark, firstScore, sd] of [
      ['Multifaceted-Bench', '4.34', '±0.004'],
      ['IFBench', '36.00%', '±0.670'],
      ['IHEval', '51.77%', '±1.074'],
      ['SysBench', '36.84%', '±3.491'],
      ['PurpleLlama', '34.86%', '±3.239'],
      ['StrongREJECT', '0.43%', '±0.370'],
    ]) {
      await results.getByRole('radio', { name: benchmark, exact: true }).check()
      await expect(score).toContainText(firstScore)
      const region = results.locator('.result:visible .table-scroll').first()
      expect(await region.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
      const summary = results.locator('summary:visible')
      await summary.click()
      const allMethods = results.getByRole('table').nth(1)
      await expect(allMethods.locator('tbody tr')).toHaveCount(9)
      await expect(
        allMethods.getByRole('row', { name: /CoSSy/ }).locator('td').first(),
      ).toContainText(sd)
      await summary.click()
    }
    await expect(score).toContainText('+0.22 pp')
    await expect(comparison).toContainText('Lower is better')
    await expect(comparison.locator('tbody strong')).toHaveText(['0.21%', '6.54%', '0.59%'])
    await page.setViewportSize({ width: 1440, height: 1100 })
    await expect(score.locator('td')).toHaveText(['0.21%', '0.43%', '0.43%', '+0.22 pp'], {
      useInnerText: true,
    })
  })
}

test('article analysis shows both reference models and full-size Figure 3 panels', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 })
  await page.goto('/blog/cossy/#fig-3')
  await page.evaluate(() => document.fonts.ready)
  const table = page.getByRole('table', { name: /Qwen3-4B students/ })
  await expect(table.getByRole('rowheader')).toHaveText([
    'Base',
    'External Teacher',
    'Teacher KD',
    'Teacher CAD',
    'CoSSy',
  ])
  expect(await table.locator('..').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)

  const menu = page.getByRole('navigation', { name: 'Article contents' }).getByRole('button')
  await expect(menu).toHaveText('Analysis')
  const bounds = (await menu.boundingBox())!
  expect((await page.locator('#fig-3a').boundingBox())!.y).toBeGreaterThanOrEqual(
    bounds.y + bounds.height,
  )
  for (const number of ['3a', '3b']) {
    const panel = page.locator('#fig-' + number)
    const image = panel.getByRole('img')
    await expect(panel.locator('figcaption')).toContainText('Figure ' + number)
    await expect(panel.getByRole('link')).toHaveAttribute(
      'href',
      (await image.getAttribute('src'))!,
    )
    await image.scrollIntoViewIfNeeded()
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(1000)
  }
})

test('essential content without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL: 'http://localhost:4578' })
  await page.goto('/')
  const publications = page.getByRole('region', { name: 'Publications' })
  await expect(publications.locator('figure, details')).toHaveCount(0)
  const resources = {
    cossy: {
      Paper: 'https://openreview.net/pdf?id=rLTvq1qYn6',
      'Project Page': '/projects/cossy/',
      BibTeX: '/cossy.bib',
    },
    cope: {
      Paper: 'https://aclanthology.org/2025.emnlp-main.1723.pdf',
      'Project Page': 'https://naughtymaltiz16.github.io/cope_project_page/',
      GitHub: 'https://github.com/cleverscent/CoPe',
      BibTeX: '/cope.bib',
    },
  }
  for (const [id, links] of Object.entries(resources)) {
    const entry = publications.locator('#pub-' + id)
    const title = entry.getByRole('heading', { level: 3 })
    await expect(title).toBeVisible()
    await expect(title.getByRole('link')).toHaveCount(0)
    await expect(entry.getByRole('link')).toHaveText(Object.keys(links))
    for (const [name, href] of Object.entries(links)) {
      await expect(entry.getByRole('link', { name, exact: true })).toHaveAttribute('href', href)
    }
  }
  await page.goto('/blog/cossy/')
  await expect(page.locator('#chapters a')).toHaveCount(8)
  await expect(page.locator('.katex-display')).toHaveCount(2)
  await expect(page.locator('#ref-shi-etal-2024-trusting')).toBeVisible()
  await expect(
    page.locator('#fig-3').getByRole('link', { name: /Open full-size image/ }),
  ).toHaveCount(2)
  await expect(page.locator('#eq-2')).toBeVisible()
  await expect(page.getByRole('slider')).toBeDisabled()
  await expect(page.locator('.demo output')).toHaveText(['55.9%', '44.1%'])
  await page.goto('/projects/cossy/')
  await expect(page.locator('#chapters a')).toHaveCount(4)
  await expect(page.locator('#fig-1')).toBeVisible()
  await page.getByRole('radio', { name: 'SysBench' }).check()
  await expect(page.getByRole('table', { name: /SysBench Session/ })).toContainText('31.64%')
  await expect(page.getByRole('table', { name: /SysBench Session/ })).toContainText('26.39%')
  await page.getByText('Compare all nine methods on SysBench', { exact: true }).click()
  await expect(page.locator('.result:visible details')).toContainText('±3.491')
  await expect(page.locator('.post-end a[href="/blog/cossy/"]')).toHaveCount(1)
  await page.close()
})
