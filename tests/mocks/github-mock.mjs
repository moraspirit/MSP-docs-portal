// Mock GitHub server for E2E tests. Implements just enough of the OAuth dance
// and REST API that Auth.js + our membership check need, so tests NEVER touch
// real GitHub. The app is pointed here via GITHUB_ENTERPRISE_BASE_URL, which
// makes the provider use:
//   authorize -> GET  /login/oauth/authorize
//   token     -> POST /login/oauth/access_token
//   userinfo  -> GET  /api/v3/user  (+ /api/v3/user/emails)
// and our membership check -> GET /api/v3/user/memberships/orgs/:org
//
// Control endpoints (used by the tests, never by the app):
//   POST /__set        { login, name?, membership }  pick who signs in next
//   POST /__membership { login, membership }          change a user's membership
//   POST /__clock      { offsetMs }                   set the fake-clock offset
//   GET  /__clock                                     read fake "now" (ms)
//   POST /__reset                                     clear all state
import { createServer } from 'node:http'

const PORT = Number(process.env.GITHUB_MOCK_PORT ?? 8788)

/** @type {{ currentLogin: string|null, profiles: Map<string,{name:string}>, memberships: Map<string,string>, clockOffsetMs: number }} */
const state = {
  currentLogin: null,
  profiles: new Map(),
  memberships: new Map(),
  clockOffsetMs: 0
}

const enc = (login) => Buffer.from(login, 'utf8').toString('base64url')
const dec = (code) => Buffer.from(code, 'base64url').toString('utf8')
const TOKEN_PREFIX = 'ghmock_'

/** Stable fake numeric id from a login. */
function idFor(login) {
  let h = 0
  for (const ch of login) h = (h * 31 + ch.charCodeAt(0)) % 2_000_000_000
  return h || 1
}

function loginFromToken(authHeader) {
  const m = /^Bearer\s+(.+)$/i.exec(authHeader ?? '')
  if (!m) return null
  const raw = m[1]
  if (!raw.startsWith(TOKEN_PREFIX)) return null
  try {
    return dec(raw.slice(TOKEN_PREFIX.length))
  } catch {
    return null
  }
}

function send(res, status, body, headers = {}) {
  const payload =
    typeof body === 'string' ? body : JSON.stringify(body ?? {})
  res.writeHead(status, {
    'content-type':
      typeof body === 'string' ? 'text/plain' : 'application/json',
    'cache-control': 'no-store',
    ...headers
  })
  res.end(payload)
}

async function readBody(req) {
  const chunks = []
  for await (const c of req) chunks.push(c)
  const raw = Buffer.concat(chunks).toString('utf8')
  if (!raw) return {}
  const ct = req.headers['content-type'] ?? ''
  if (ct.includes('application/json')) {
    try {
      return JSON.parse(raw)
    } catch {
      return {}
    }
  }
  return Object.fromEntries(new URLSearchParams(raw))
}

// A 1x1 transparent PNG, so avatar <img> loads cleanly.
const PNG_1x1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64'
)

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`)
  const { pathname } = url
  const method = req.method ?? 'GET'

  // ---- control endpoints ----
  if (pathname === '/__clock' && method === 'GET') {
    return send(res, 200, { now: Date.now() + state.clockOffsetMs })
  }
  if (pathname === '/__clock' && method === 'POST') {
    const body = await readBody(req)
    state.clockOffsetMs = Number(body.offsetMs ?? 0)
    return send(res, 200, { ok: true, offsetMs: state.clockOffsetMs })
  }
  if (pathname === '/__set' && method === 'POST') {
    const { login, name, membership } = await readBody(req)
    if (!login) return send(res, 400, { error: 'login required' })
    state.currentLogin = login
    state.profiles.set(login, { name: name ?? login })
    state.memberships.set(login, membership ?? 'active')
    return send(res, 200, { ok: true })
  }
  if (pathname === '/__membership' && method === 'POST') {
    const { login, membership } = await readBody(req)
    if (!login) return send(res, 400, { error: 'login required' })
    state.memberships.set(login, membership ?? 'none')
    return send(res, 200, { ok: true })
  }
  if (pathname === '/__reset' && method === 'POST') {
    state.currentLogin = null
    state.profiles.clear()
    state.memberships.clear()
    state.clockOffsetMs = 0
    return send(res, 200, { ok: true })
  }

  // ---- OAuth: authorize ----
  if (pathname === '/login/oauth/authorize' && method === 'GET') {
    const redirectUri = url.searchParams.get('redirect_uri')
    const oauthState = url.searchParams.get('state') ?? ''
    if (!redirectUri) return send(res, 400, 'missing redirect_uri')
    if (!state.currentLogin) return send(res, 400, 'no mock user set (call /__set)')
    const cb = new URL(redirectUri)
    cb.searchParams.set('code', enc(state.currentLogin))
    cb.searchParams.set('state', oauthState)
    return send(res, 302, '', { location: cb.toString() })
  }

  // ---- OAuth: token exchange ----
  if (pathname === '/login/oauth/access_token' && method === 'POST') {
    const body = await readBody(req)
    const code = body.code ?? url.searchParams.get('code')
    if (!code) return send(res, 400, { error: 'invalid_request' })
    return send(res, 200, {
      access_token: TOKEN_PREFIX + code,
      token_type: 'bearer',
      scope: 'read:user,read:org'
    })
  }

  // ---- REST: authenticated user ----
  if (pathname === '/api/v3/user' && method === 'GET') {
    const login = loginFromToken(req.headers.authorization)
    if (!login) return send(res, 401, { message: 'Bad credentials' })
    const profile = state.profiles.get(login) ?? { name: login }
    return send(res, 200, {
      id: idFor(login),
      login,
      name: profile.name,
      avatar_url: `http://localhost:${PORT}/avatar/${login}.png`,
      email: `${login}@example.test`
    })
  }

  if (pathname === '/api/v3/user/emails' && method === 'GET') {
    const login = loginFromToken(req.headers.authorization)
    if (!login) return send(res, 401, { message: 'Bad credentials' })
    return send(res, 200, [
      { email: `${login}@example.test`, primary: true, verified: true }
    ])
  }

  // ---- REST: org membership ----
  const memMatch = /^\/api\/v3\/user\/memberships\/orgs\/([^/]+)$/.exec(pathname)
  if (memMatch && method === 'GET') {
    const login = loginFromToken(req.headers.authorization)
    if (!login) return send(res, 401, { message: 'Bad credentials' })
    const membership = state.memberships.get(login) ?? 'none'
    if (membership === 'none') {
      return send(res, 404, { message: 'Not Found' })
    }
    return send(res, 200, {
      state: membership,
      role: 'member',
      organization: { login: memMatch[1] }
    })
  }

  if (pathname.startsWith('/avatar/')) {
    res.writeHead(200, { 'content-type': 'image/png', 'cache-control': 'no-store' })
    return res.end(PNG_1x1)
  }

  send(res, 404, { message: 'mock: not found', path: pathname })
})

server.listen(PORT, () => {
  // Printed so Playwright's webServer readiness probe and logs can see it.
  console.log(`github-mock listening on http://localhost:${PORT}`)
})
