import { test, expect } from '@playwright/test'
import { encode } from '@auth/core/jwt'
import { resetMock, signIn, setMockMembership, setMockClockOffset } from './helpers'
import { APP_BASE, SESSION_COOKIE, authSecret } from './env'

const HOUR_MS = 60 * 60 * 1000

test.beforeEach(async ({ request }) => {
  await resetMock(request)
})

// TC-09
test('TC-09 an expired session requires login again', async ({
  page,
  context
}) => {
  // Forge a valid-but-already-expired session cookie (exp in the past). The
  // server can decrypt it (same secret/salt) but rejects it as expired, so the
  // user is treated as logged out.
  const expired = await encode({
    salt: SESSION_COOKIE,
    secret: authSecret(),
    maxAge: -60,
    token: {
      login: 'alice',
      membership: 'active',
      accessToken: 'ghmock_expired',
      lastChecked: 0
    }
  })

  await context.addCookies([
    { name: SESSION_COOKIE, value: expired, url: APP_BASE }
  ])

  await page.goto('/docs/finix/api')
  await expect(page).toHaveURL(/\/login\?callbackUrl=%2Fdocs%2Ffinix%2Fapi$/)
})

// TC-12 (new)
test('TC-12 a removed user loses access at the next hourly re-check', async ({
  page,
  request
}) => {
  await signIn(
    page,
    request,
    { login: 'dave', membership: 'active' },
    { start: '/docs/moraspirit-web/intro' }
  )
  await expect(page).toHaveURL(/\/docs\/moraspirit-web\/intro$/)

  // Remove dave from the org, then fast-forward past the 1-hour re-check window.
  await setMockMembership(request, 'dave', 'none')
  await setMockClockOffset(request, HOUR_MS + 5000)

  // The next protected navigation triggers the jwt re-check -> membership
  // 'removed' -> proxy sends them to /not-member?reason=removed.
  await page.goto('/docs/finix/api')
  await expect(page).toHaveURL(/\/not-member\?reason=removed/)
  await expect(
    page.getByRole('heading', { name: /access has ended/i })
  ).toBeVisible()
  // Removed users still carry a session, so their handle comes from it.
  await expect(page.getByText('@dave')).toBeVisible()
})
