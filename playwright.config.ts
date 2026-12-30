import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  workers: 3,
  timeout: 45000,
  use: { baseURL: 'http://localhost:4578', reducedMotion: 'reduce' },
  webServer: {
    command: 'npm run preview -- --port 4578',
    url: 'http://localhost:4578',
    reuseExistingServer: !process.env.CI,
  },
  projects: (['chromium', 'firefox', 'webkit'] as const).map((browserName) => ({
    name: browserName,
    use: {
      browserName,
      launchOptions: {
        executablePath:
          browserName === 'chromium'
            ? process.env.CHROME_BIN
            : browserName === 'webkit'
              ? process.env.WEBKIT_BIN
              : undefined,
      },
    },
  })),
})
