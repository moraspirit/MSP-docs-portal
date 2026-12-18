/**
 * Auth configuration constants shared between the server auth logic (auth.ts)
 * and the UI that surfaces them (the dashboard "Your access" card). Keeping
 * them here means the page never hard-codes values that could drift from the
 * real policy.
 */

/** The only org whose active members may read the docs. */
export const ALLOWED_ORG = process.env.ALLOWED_ORG ?? 'moraspirit'

/** Re-verify org membership at most once per this interval, per session. */
export const MEMBERSHIP_TTL_MS = 60 * 60 * 1000

/** How long a signed-in session lasts before it expires. */
export const SESSION_MAX_AGE_S = 7 * 24 * 60 * 60

/** Human-readable form of the membership re-check cadence, e.g. "Every hour". */
export function membershipCheckLabel(): string {
  const hours = MEMBERSHIP_TTL_MS / (60 * 60 * 1000)
  if (hours === 1) return 'Every hour'
  if (Number.isInteger(hours)) return `Every ${hours} hours`
  const minutes = Math.round(MEMBERSHIP_TTL_MS / (60 * 1000))
  return `Every ${minutes} min`
}

/** Human-readable session length, e.g. "7 days". */
export function sessionLengthLabel(): string {
  const days = SESSION_MAX_AGE_S / (24 * 60 * 60)
  if (Number.isInteger(days)) return days === 1 ? '1 day' : `${days} days`
  const hours = Math.round(SESSION_MAX_AGE_S / (60 * 60))
  return `${hours} hours`
}
