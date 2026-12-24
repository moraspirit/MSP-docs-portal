import { test, expect } from '@playwright/test'
import { resetMock, signIn } from './helpers'
import { SESSION_COOKIE } from './env'

test.beforeEach(async ({ request }) => {
  await resetMock(request)
})

// TC-02
test('TC-02 active member signs in and lands on the original page', async ({
  page,
  request,
  context
}) => {
  await signIn(
    page,
    request,
    { login: 'alice', membership: 'active' },
    { start: '/docs/moraspirit-web' }
  )

  await expect(page).toHaveURL(/\/docs\/moraspirit-web$/)
  await expect(
    page.getByRole('heading', { name: 'MoraSpirit Web', level: 1 })
  ).toBeVisible()
  // Header reflects the signed-in user (client-side session).
  await expect(page.getByText('@alice')).toBeVisible()

  const cookies = await context.cookies()
  expect(
    cookies.some((c) => c.name === SESSION_COOKIE),
    'a session cookie should be set'
  ).toBeTruthy()
})

// TC-03
test('TC-03 non-member is blocked, sees /not-member, no session cookie', async ({
  page,
  request,
  context
}) => {
  await signIn(
    page,
    request,
    { login: 'mallory', membership: 'none' },
    { start: '/docs/finix' }
  )

  await expect(page).toHaveURL(/\/not-member\?reason=not/)
  await expect(
    page.getByRole('heading', { name: /not in the org/i })
  ).toBeVisible()
  // Handle comes from the short-lived signed cookie set by the signIn callback.
  await expect(page.getByText('@mallory')).toBeVisible()

  const cookies = await context.cookies()
  expect(
    cookies.find((c) => c.name === SESSION_COOKIE),
    'no session cookie should be set for a non-member'
  ).toBeFalsy()
})

// TC-04
test('TC-04 pending-invite user sees the pending message', async ({
  page,
  request
}) => {
  await signIn(
    page,
    request,
    { login: 'pat', membership: 'pending' },
    { start: '/docs' }
  )

  await expect(page).toHaveURL(/\/not-member\?reason=pending/)
  await expect(
    page.getByRole('heading', { name: /invite is still pending/i })
  ).toBeVisible()
  await expect(page.getByText('@pat')).toBeVisible()
})
