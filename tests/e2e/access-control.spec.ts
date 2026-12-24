import { test, expect } from '@playwright/test'
import { resetMock } from './helpers'

test.beforeEach(async ({ request }) => {
  await resetMock(request)
})

// TC-01
test('TC-01 unauthenticated /docs/* redirects to /login with callbackUrl', async ({
  page
}) => {
  await page.goto('/docs/finix/api')
  await expect(page).toHaveURL(
    /\/login\?callbackUrl=%2Fdocs%2Ffinix%2Fapi$/
  )
  await expect(
    page.getByRole('button', { name: /continue with github/i })
  ).toBeVisible()
})

// TC-11 (new)
test('TC-11 /_pagefind/* and /img/* are not readable without a session', async ({
  request
}) => {
  for (const path of [
    '/_pagefind/pagefind.js',
    '/img/moraspirit-web/architecture.png'
  ]) {
    const res = await request.get(path, { maxRedirects: 0 })
    expect(res.status(), `${path} should redirect, not serve`).toBe(307)
    expect(res.headers()['location']).toContain('/login')
  }
})
