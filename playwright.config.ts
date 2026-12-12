import { defineConfig, devices } from '@playwright/test'

// Runs the official RealWorld e2e suite (fetched into e2e/specs by
// scripts/fetch-e2e-specs.sh) against the production build.
//
// TEST_MODE=ssr: the browser never talks to the API and never holds the
// token, so the suite skips its localStorage and request-interception tests.
// The runner itself still calls the API for fast setup, at API_BASE.
process.env.TEST_MODE ??= 'ssr'
process.env.API_BASE ??= 'http://localhost:3000/api'

const PORT = 4173
const baseURL = `http://localhost:${PORT}`

// The values below follow the suite's own playwright.base.ts.
export default defineConfig({
  testDir: './e2e/specs',
  globalSetup: './e2e/global-setup.ts',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: 1,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'html',
  timeout: 15_000,
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    actionTimeout: 5_000,
    navigationTimeout: 10_000,
  },
  expect: { timeout: 5_000 },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // Serves the output of `npm run build`.
    command: `npm run preview -- --port ${PORT} --strictPort`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    env: { API_URL: process.env.API_BASE },
  },
})
