# Hyungjune Bu

Astro + MDX source for [Hyungjune Bu’s homepage](https://cleverscent.github.io/). The site builds independently of the research workspace with Node 24 and npm.

## Run locally
```sh
npm ci
git config --local core.hooksPath .githooks
npm run dev
```
Local development uses the loopback interface. Add an optional local sample portrait at `private/sample.jpg`. Production uses only `public/profile.jpg` if present. Without it the profile becomes a single column.

## Verify
```sh
npm run check:content
npm run check
npm run build
npm run preview
```
The static output in `dist/` needs an HTTP server. Pagefind indexes the production blog at build time. Use preview to test search. The first browser test run needs `npx playwright install --with-deps chromium firefox webkit`. Run `npm test` after build. Playwright starts a preview server on port 4578. Use `CAPTURE=1 npm test` for screenshots. WebKit tests do not certify Safari on real devices.

## Publish
The GitHub repository is public. Keep unpublished material in `private/`. Edit a published article in `src/content/blog/<slug>/index.mdx`. Review the staged changes before committing. For example, to update the CoSSy article on `main` run

```sh
git add src/content/blog/cossy/index.mdx
git diff --cached
git commit -m "Revise the CoSSy article"
git push
```

Every push to `main` starts [Verify and deploy](https://github.com/cleverscent/cleverscent.github.io/actions/workflows/pages.yml). GitHub Actions checks the committed files, runs Astro checks, builds the site and runs Playwright in three browsers. Only a successful run can publish `dist/` to GitHub Pages. A failed check leaves the deployed site unchanged. Pull requests and monthly checks do not publish. To redeploy the current version manually, run the workflow on `main`. Keep the Pages source set to GitHub Actions.

## Search visibility
By default, every HTML page requests `noindex` and the build omits the sitemap. The CV and RSS feed are excluded from crawling in `robots.txt`. These settings do not restrict access to the site or the public repository. The blog’s own search stays available. Once indexing is approved, set the Actions repository variable `ALLOW_INDEXING` to `true` and rerun the workflow on `main`. Analytics are off.

See CONTRIBUTING.md for editing and draft handling. Implementation code is MIT licensed. Article text, portraits, figures and academic materials retain their respective rights. Fonts include their own licenses.
