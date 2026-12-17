import { defineConfig, devices } from '@playwright/test'
import { randomBytes } from 'node:crypto'
import { APP_BASE, MOCK_PORT } from './tests/e2e/env'

// Generate a throwaway AUTH_SECRET for this run and put it on process.env BEFORE
// workers/servers spawn, so (a) test workers inherit it (TC-09 forges a cookie
// with it) and (b) the app server receives it via webServer env below. Nothing
// secret is committed to the repo.
if (!process.env.E2E_AUTH_SECRET) {
  process.env.E2E_AUTH_SECRET = randomBytes(32).toString('hex')
}

// Env for the app server. These point auth.ts at the local mock and relax the
// Secure-cookie rule for http://localhost — all strictly test-only.
const appEnv: Record<string, string> = {
  E2E_TEST_MODE: '1',
  GITHUB_ENTERPRISE_BASE_URL: `http://localhost:${MOCK_PORT}`,
  AUTH_SECRET: process.env.E2E_AUTH_SECRET,
  AUTH_GITHUB_ID: 'e2e-client-id',
  AUTH_GITHUB_SECRET: 'e2e-client-secret',
  AUTH_URL: APP_BASE,
  ALLOWED_ORG: 'moraspirit'
}

export default defineConfig({
  testDir: './tests/e2e',
  // The mock GitHub server is shared, stateful (current user + fake clock), so
  // the suite runs serially.
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list']],
  use: {
    baseURL: APP_BASE,
    trace: 'on-first-retry'
  },
  // channel: 'chromium' runs the full Chromium build in headless mode, so the
  // suite doesn't depend on the separate chrome-headless-shell download.
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], channel: 'chromium' } }
  ],
  webServer: [
    {
      command: 'node tests/mocks/github-mock.mjs',
      url: `http://localhost:${MOCK_PORT}/__clock`,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000
    },
    {
      // Tests run against the PRODUCTION build (build also generates the
      // Pagefind index via postbuild, which the search tests need).
      command: 'npm run build && npm run start',
      url: `${APP_BASE}/login`,
      reuseExistingServer: !process.env.CI,
      timeout: 300_000,
      env: appEnv
    }
  ]
})
