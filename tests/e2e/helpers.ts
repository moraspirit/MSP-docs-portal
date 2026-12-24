import { expect, type APIRequestContext, type Page } from '@playwright/test'
import { MOCK_BASE } from './env'

export type Membership = 'active' | 'pending' | 'none'

/** Clear all mock state (current user, memberships, clock offset). */
export async function resetMock(request: APIRequestContext): Promise<void> {
  const res = await request.post(`${MOCK_BASE}/__reset`)
  expect(res.ok(), 'mock reset').toBeTruthy()
}

/** Choose who the next OAuth sign-in authenticates as, and their membership. */
export async function setMockUser(
  request: APIRequestContext,
  user: { login: string; name?: string; membership: Membership }
): Promise<void> {
  const res = await request.post(`${MOCK_BASE}/__set`, { data: user })
  expect(res.ok(), 'mock set user').toBeTruthy()
}

/** Change an existing user's org membership (e.g. remove them). */
export async function setMockMembership(
  request: APIRequestContext,
  login: string,
  membership: Membership
): Promise<void> {
  const res = await request.post(`${MOCK_BASE}/__membership`, {
    data: { login, membership }
  })
  expect(res.ok(), 'mock set membership').toBeTruthy()
}

/** Fast-forward the server-visible clock by `offsetMs` (for the hourly re-check). */
export async function setMockClockOffset(
  request: APIRequestContext,
  offsetMs: number
): Promise<void> {
  const res = await request.post(`${MOCK_BASE}/__clock`, { data: { offsetMs } })
  expect(res.ok(), 'mock set clock').toBeTruthy()
}

/**
 * Drive the real sign-in UI end to end: set the mock user, navigate to a
 * protected start path (which bounces to /login with a callbackUrl) or to
 * /login directly, then click "Continue with GitHub" and let the OAuth
 * round-trip (app -> mock -> app) complete.
 */
export async function signIn(
  page: Page,
  request: APIRequestContext,
  user: { login: string; name?: string; membership: Membership },
  opts: { start?: string } = {}
): Promise<void> {
  await setMockUser(request, user)
  await page.goto(opts.start ?? '/login')
  // Click starts the multi-hop OAuth redirect chain (app -> mock -> app). The
  // caller's `toHaveURL` assertion waits for it to settle.
  await page.getByRole('button', { name: /continue with github/i }).click()
}
