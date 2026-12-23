import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: 'http://127.0.0.1:3198',
    launchOptions: process.env.PLAYWRIGHT_CHROME_EXECUTABLE
      ? { executablePath: process.env.PLAYWRIGHT_CHROME_EXECUTABLE }
      : {},
  },
  webServer: {
    command: 'node node_modules/next/dist/bin/next start -p 3198',
    url: 'http://127.0.0.1:3198/zh',
    reuseExistingServer: false,
    timeout: 60000,
  },
})
