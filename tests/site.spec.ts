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
      await expect(page.locator('#prompt-contrast svg.contrast-art')).toBeVisible()
      for (const id of ['prompt-contrast', 'token-replay', 'contrast-experiment']) {
        const margins = await page.locator('#' + id).evaluate((figure) => {
          const style = getComputedStyle(figure)
          return [style.marginTop, style.marginBottom]
        })
        expect(margins).toEqual(['32px', '32px'])
      }
      const training = page.getByText('How we trained the three models', { exact: true })
      await training.click()
      await expect(page.locator('#fig-1')).toBeVisible()
      const gap = await training.evaluate(
        (summary) =>
          summary.nextElementSibling!.getBoundingClientRect().top -
          summary.getBoundingClientRect().bottom,
      )
      expect(gap).toBeLessThanOrEqual(8)
      await training.click()
      const replay = page.locator('.replay')
      await expect(replay.locator('.decision')).toHaveText(/99\.7%/, { useInnerText: true })
      await replay.getByRole('radio', { name: 'After CoSSy' }).check()
      await expect(replay.locator('.ending')).toHaveText('inside.', { useInnerText: true })
      await expect(replay.locator('.decision')).toHaveText(/period/, { useInnerText: true })
      await replay.getByRole('radio', { name: 'Qwen3-4B' }).check()
      await expect(replay.locator('.ending')).toHaveText('inside and3', { useInnerText: true })

      const experiment = page.locator('#contrast-experiment')
      const predictions = experiment.locator('output')
      const slider = experiment.getByRole('slider')
      await expect(slider).toBeEnabled()
      await expect(predictions).toHaveText(['68.9%', '31.1%'])
      await slider.press('Home')
      await expect(predictions).toHaveText(['0.3%', '99.7%'])
      await slider.press('End')
      for (const [option, target] of [
        ['0.2%', '3.3%'],
        ['0.3%', '0.3%'],
        ['0.4%', '0.05%'],
        ['0.1%', '68.9%'],
      ]) {
        await experiment.getByRole('radio', { name: option }).check()
        await expect(predictions.first()).toHaveText(target)
      }
      await expect(page.locator('article table')).toHaveCount(2)
    }
    if (path === '/projects/cossy/') {
      const slider = page.locator('input[type=range]')
      await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
      await slider.press('End')
      await expect(page.locator('output').first()).toHaveText('86.5%')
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
    'Introduction',
    'What changes when we add a system prompt?',
    'How CoSSy works',
    'Does CoSSy improve system-prompt adherence?',
    'Do we need a stronger teacher?',
    'What does CoSSy actually learn?',
    'Discussion',
    'Conclusion',
  ]
  await expect(body.locator('.prompt-example dd')).toHaveText([
    'Answer in exactly one word.',
    'What is the capital of South Korea? Explain your answer in detail.',
  ])
  await expect(body).toContainText('“Seoul”')
  expect((await body.boundingBox())!.x).toBeGreaterThanOrEqual(30)
  await expect(toggle).toHaveText('Contents')
  await toggle.click()
  await expect(toc.locator('a span:last-child')).toHaveText(chapters)
  const first = toc.getByRole('link', { name: 'Introduction' })
  await first.click()
  await expect(page).toHaveURL(/#introduction$/)
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(toggle).toHaveText('Introduction')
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
  const titles = [
    'Abstract',
    'Motivation',
    'Method',
    'Experiments',
    'Analysis',
    'Limitations',
    'Citation',
  ]
  await expect(toc.locator('a span:last-child')).toHaveText(titles)
  await expect(page.locator('.post-body h2')).toHaveText(titles)
  await expect(page.locator('.eq-number')).toHaveText(['(1)', '(2)'])
  await expect(page.locator('#fig-1 img')).toBeVisible()
  await expect(page.locator('#analysis ~ h3')).toHaveCount(3)
  await toc.getByRole('link', { name: 'Experiments' }).click()
  await expect(menu).toHaveText('Experiments')
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  const results = page.getByRole('group', { name: 'Compare benchmarks' })
  const score = results.getByRole('table').first().locator('tbody tr').first()
  await expect(score).toContainText('4.34')
  await expect(score).not.toContainText('%')
  await results.getByRole('radio', { name: 'Multifaceted-Bench' }).press('ArrowRight')
  await expect(score).toContainText('36.00%')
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
  await expect(results.getByRole('table')).toContainText('Lower is better')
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
  await page.getByRole('radio', { name: 'After CoSSy' }).check()
  await expect(page.locator('.ending')).toHaveText('inside.', { useInnerText: true })
  await expect(page.locator('#contrast-experiment output').first()).toHaveText('68.9%')
  await expect(page.locator('#contrast-strength')).toBeDisabled()
  await expect(page.locator('.katex-display')).toHaveCount(6)
  await page.getByText('How the full vocabulary enters the loss').click()
  await expect(page.locator('#eq-5')).toBeVisible()
  await expect(page.locator('article table')).toHaveCount(2)
  await expect(page.locator('#ref-shi-etal-2024-trusting')).toBeVisible()
  await page.goto('/projects/cossy/')
  await expect(page.locator('#chapters a')).toHaveCount(7)
  await expect(page.locator('#eq-2')).toBeVisible()
  await expect(page.getByRole('slider')).toBeDisabled()
  await page.getByRole('radio', { name: 'SysBench' }).check()
  await expect(page.getByRole('table', { name: /SysBench Session/ })).toContainText('31.64%')
  await page.getByText('Compare all nine methods on SysBench', { exact: true }).click()
  await expect(page.locator('.result:visible details')).toContainText('±3.491')
  await expect(page.locator('.post-end a[href="/blog/cossy/"]')).toHaveCount(1)
  await page.close()
})
