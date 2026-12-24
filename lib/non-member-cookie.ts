import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * A short-lived, signed (HMAC) cookie carrying only the GitHub handle of a
 * visitor who was refused access. The /not-member page reads it to greet them;
 * proxy.ts clears it after. It is NOT a session — a non-member never gets one.
 *
 * Signed (not just plain) so the displayed handle can't be forged by editing
 * the cookie. It is not encrypted because a handle isn't a secret.
 */
export const NM_COOKIE = 'ms_nm'

/** Max age in seconds — long enough to survive the redirect, short otherwise. */
export const NM_MAX_AGE = 300

function secret(): string {
  return process.env.AUTH_SECRET ?? 'dev-secret-unused-in-prod'
}

function mac(payload: string): string {
  return createHmac('sha256', secret()).update(payload).digest('base64url')
}

/** Build the cookie value for a handle. */
export function signNonMember(login: string): string {
  const payload = encodeURIComponent(login)
  return `${payload}.${mac(payload)}`
}

/** Verify a cookie value and return the handle, or null if missing/tampered. */
export function readNonMember(value: string | undefined): string | null {
  if (!value) return null
  const dot = value.lastIndexOf('.')
  if (dot < 0) return null
  const payload = value.slice(0, dot)
  const sig = value.slice(dot + 1)
  const expected = mac(payload)
  if (sig.length !== expected.length) return null
  try {
    if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null
  } catch {
    return null
  }
  try {
    const login = decodeURIComponent(payload)
    return login.length > 0 ? login : null
  } catch {
    return null
  }
}
