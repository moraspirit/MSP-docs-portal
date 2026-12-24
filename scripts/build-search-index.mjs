import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const serverDir = join(root, '.next', 'server')
const appDir = join(serverDir, 'app')
const routeCacheDir = join(serverDir, 'route-cache', 'APP_PAGE')
const stagingDir = join(root, '.next', 'pagefind-source')
const outputDir = join(root, 'public', '_pagefind')

function walk(dir, test) {
  if (!existsSync(dir)) return []
  const out = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      out.push(...walk(full, test))
    } else if (test(entry)) {
      out.push(full)
    }
  }
  return out
}

function isPageHtml(name) {
  return name.endsWith('.html') && !name.startsWith('_')
}

function routeFrom(file, base) {
  return relative(base, file).split(sep).join('/')
}

const sources = new Map()

for (const file of walk(appDir, isPageHtml)) {
  sources.set(routeFrom(file, appDir), file)
}

if (existsSync(routeCacheDir)) {
  for (const owner of readdirSync(routeCacheDir)) {
    const dollarDir = join(routeCacheDir, owner, '$')
    if (!existsSync(dollarDir)) continue
    for (const file of walk(dollarDir, isPageHtml)) {
      sources.set(routeFrom(file, dollarDir), file)
    }
  }
}

if (sources.size === 0) {
  console.error('build-search-index: no prerendered HTML found in .next/server')
  process.exit(1)
}

rmSync(stagingDir, { recursive: true, force: true })
rmSync(outputDir, { recursive: true, force: true })
mkdirSync(stagingDir, { recursive: true })

for (const [route, file] of sources) {
  const target = join(stagingDir, route)
  mkdirSync(join(target, '..'), { recursive: true })
  cpSync(file, target)
}

const result = spawnSync(
  join(root, 'node_modules', '.bin', 'pagefind'),
  ['--site', stagingDir, '--output-path', outputDir],
  { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' }
)

rmSync(stagingDir, { recursive: true, force: true })

if (result.error) {
  console.error(result.error)
  process.exit(1)
}
process.exit(result.status ?? 1)
