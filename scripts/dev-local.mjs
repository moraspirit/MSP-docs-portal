import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const nextBin = join(root, 'node_modules', 'next', 'dist', 'bin', 'next')

const env = {
  ...process.env,
  LOCAL_PREVIEW: '1',
  AUTH_SECRET: randomBytes(32).toString('hex'),
  AUTH_GITHUB_ID: 'local-preview',
  AUTH_GITHUB_SECRET: 'local-preview'
}

delete env.AUTH_URL
delete env.GITHUB_ENTERPRISE_BASE_URL
delete env.E2E_TEST_MODE

const child = spawn(
  process.execPath,
  [nextBin, 'dev', ...process.argv.slice(2)],
  { cwd: root, env, stdio: 'inherit' }
)

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal))
}

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal)
  } else {
    process.exit(code ?? 1)
  }
})
