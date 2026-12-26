import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: 3,
  timeout: 35000,
  use: {
    baseURL: 'http://127.0.0.1:5188',
    channel: process.env.BLU_BROWSER || 'chrome',
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: 'fa-IR',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --port 5188 --strictPort',
    url: 'http://127.0.0.1:5188',
    reuseExistingServer: false,
  },
})
