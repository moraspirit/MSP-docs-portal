import { test, expect } from '@playwright/test'
import { resetMock, signIn } from './helpers'

test.beforeEach(async ({ request }) => {
  await resetMock(request)
})

// TC-08
test('TC-08 a broken link shows the 404 page', async ({ page, request }) => {
  // Sign in first, otherwise the proxy would redirect to /login before Next
  // could render a 404.
  await signIn(
    page,
    request,
    { login: 'alice', membership: 'active' },
    { start: '/docs/finix/intro' }
  )
  await expect(page).toHaveURL(/\/docs\/finix\/intro$/)

  const resp = await page.goto('/docs/this-page-does-not-exist')
  expect(resp?.status()).toBe(404)
  await expect(
    page.getByRole('heading', { name: /page not found/i })
  ).toBeVisible()
  // The redesigned 404 suggests the closest real pages.
  await expect(page.getByText(/maybe you meant/i)).toBeVisible()
})
