// Fails the build when an internal Markdown link points at a page or asset
// that does not exist. Nextra 4 does not fail the build on broken internal
// links, so we check them ourselves before `next build` runs.
//
// Scope: absolute internal links that start with "/" inside content/**.
// External links (http...), in-page anchors (#...), and mailto: are skipped.
// Links to /img/** (and other files with an extension) are resolved against
// the public/ directory; everything else is resolved against the set of
// routes produced by the content/ tree.

import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs'
import { join, relative, extname, posix } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const contentDir = join(root, 'content')
const publicDir = join(root, 'public')

/** Recursively collect files under `dir` matching `test`. */
function walk(dir, test) {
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

/** Map a content file path to its route, e.g. docs/finix/api.mdx -> /docs/finix/api */
function fileToRoute(file) {
  let rel = relative(contentDir, file).split('\\').join('/')
  rel = rel.replace(/\.(md|mdx)$/, '')
  rel = rel.replace(/\/index$/, '').replace(/^index$/, '')
  return '/' + rel
}

if (!existsSync(contentDir)) {
  console.error('check-links: content/ directory not found')
  process.exit(1)
}

const contentFiles = walk(contentDir, (n) => /\.mdx?$/.test(n))
const routes = new Set(contentFiles.map(fileToRoute))
routes.add('/')

const linkPattern = /\]\(\s*(\/[^)\s]*?)\s*(?:"[^"]*")?\)/g
const broken = []

/** Remove fenced and inline code so link-like text in examples isn't checked. */
function stripCode(text) {
  return text
    .replace(/(`{3,})[\s\S]*?\1/g, '')
    .replace(/`[^`\n]*`/g, '')
}

for (const file of contentFiles) {
  const text = stripCode(readFileSync(file, 'utf8'))
  let match
  while ((match = linkPattern.exec(text)) !== null) {
    const raw = match[1]
    const path = raw.split('#')[0].split('?')[0]
    if (!path || path === '/') continue

    if (extname(path)) {
      // Asset link (e.g. an image): resolve against public/.
      const asset = join(publicDir, path)
      if (!existsSync(asset)) {
        broken.push({ file, link: raw, reason: 'missing asset in public/' })
      }
      continue
    }

    const normalized = path.endsWith('/') ? path.slice(0, -1) : path
    if (!routes.has(normalized || '/')) {
      broken.push({ file, link: raw, reason: 'no matching page' })
    }
  }
}

if (broken.length > 0) {
  console.error(`\ncheck-links: found ${broken.length} broken internal link(s):\n`)
  for (const b of broken) {
    const where = posix.normalize(relative(root, b.file).split('\\').join('/'))
    console.error(`  ${where}  ->  ${b.link}   (${b.reason})`)
  }
  console.error('')
  process.exit(1)
}

console.log(`check-links: ${routes.size} routes, no broken internal links.`)
