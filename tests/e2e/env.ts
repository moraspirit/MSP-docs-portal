// Shared constants for the E2E suite. Ports are fixed so the mock, the app
// server, and the specs all agree without discovery.

export const APP_PORT = 3000
export const MOCK_PORT = 8788
export const APP_BASE = `http://localhost:${APP_PORT}`
export const MOCK_BASE = `http://localhost:${MOCK_PORT}`

// Session cookie name used by Auth.js when the cookie is NOT Secure (the E2E
// server runs the prod build over http://localhost, so Secure is disabled).
export const SESSION_COOKIE = 'authjs.session-token'

/**
 * The per-run AUTH_SECRET. It is generated in playwright.config.ts and placed
 * on process.env, which the test workers inherit and the app server receives
 * via its webServer env. Nothing is committed.
 */
export function authSecret(): string {
  const secret = process.env.E2E_AUTH_SECRET
  if (!secret) {
    throw new Error(
      'E2E_AUTH_SECRET is not set — it should be generated in playwright.config.ts'
    )
  }
  return secret
}
