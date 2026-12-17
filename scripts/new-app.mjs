// Scaffold a new app's docs from templates/app-docs/ and register it in the
// sidebar. Usage:
//
//   npm run new-app -- <slug>
//
// <slug> is the URL segment: lowercase letters, digits and hyphens only
// (e.g. "billing-api"). It becomes content/docs/<slug>/ with intro/setup/
// deploy/faq pages, an app _meta.ts, and an entry in content/docs/_meta.ts.

import {
  readdirSync,
  readFileSync,
  writeFileSync,
  existsSync,
  mkdirSync
} from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const templatesDir = join(root, 'templates', 'app-docs')
const docsDir = join(root, 'content', 'docs')
const docsMetaPath = join(docsDir, '_meta.ts')

// Pages to scaffold, in sidebar order, with their labels.
const PAGES = [
  ['intro', 'Introduction'],
  ['setup', 'Setup'],
  ['deploy', 'Deploy'],
  ['faq', 'FAQ']
]
const PAGE_ORDER = PAGES.map(([slug]) => slug)

function fail(msg) {
  console.error(`new-app: ${msg}`)
  process.exit(1)
}

// --- read + validate the slug -------------------------------------------------
const slug = process.argv[2]
if (!slug) {
  fail('missing <slug>. Usage: npm run new-app -- <slug>')
}
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  fail(
    `invalid slug "${slug}". Use lowercase letters, digits and single hyphens, e.g. "billing-api".`
  )
}

const destDir = join(docsDir, slug)
if (existsSync(destDir)) {
  fail(`content/docs/${slug}/ already exists — pick another slug or delete it first.`)
}

// Titleize for the default sidebar label, e.g. "billing-api" -> "Billing Api".
const title = slug
  .split('-')
  .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
  .join(' ')

// --- copy the templates, replacing the __SLUG__ token -------------------------
mkdirSync(destDir, { recursive: true })

const templateFiles = readdirSync(templatesDir).filter((f) => f.endsWith('.mdx'))
for (const file of templateFiles) {
  const content = readFileSync(join(templatesDir, file), 'utf8').replaceAll(
    '__SLUG__',
    slug
  )
  writeFileSync(join(destDir, file), content)
}

// --- write the app's _meta.ts (page order) ------------------------------------
const metaEntries = PAGES.map(([p, label]) => `  ${p}: '${label}'`).join(',\n')
const appMeta = `import type { MetaRecord } from 'nextra'

const meta: MetaRecord = {
${metaEntries}
}

export default meta
`
writeFileSync(join(destDir, '_meta.ts'), appMeta)

// --- register the app in content/docs/_meta.ts --------------------------------
let registered = false
try {
  const src = readFileSync(docsMetaPath, 'utf8')
  const keyRe = new RegExp(`['"]?${slug}['"]?\\s*:`)
  if (keyRe.test(src)) {
    registered = true // already present; nothing to do
  } else {
    const exportIdx = src.indexOf('export default meta')
    const braceIdx = src.lastIndexOf('}', exportIdx === -1 ? src.length : exportIdx)
    if (braceIdx === -1) throw new Error('could not find the meta object')
    const before = src.slice(0, braceIdx).replace(/\s*$/, '')
    const after = src.slice(braceIdx)
    const needsComma = !before.endsWith(',') && !before.endsWith('{')
    const entry = `${needsComma ? ',' : ''}\n  '${slug}': '${title}'\n`
    writeFileSync(docsMetaPath, before + entry + after)
    registered = true
  }
} catch (err) {
  console.warn(
    `new-app: could not auto-register "${slug}" in content/docs/_meta.ts (${err.message}).`
  )
}

// --- report -------------------------------------------------------------------
console.log(`\nCreated content/docs/${slug}/ with: ${PAGE_ORDER.join(', ')}`)
if (registered) {
  console.log(`Registered "${slug}" ("${title}") in content/docs/_meta.ts`)
} else {
  console.log(`Add this to content/docs/_meta.ts manually:  '${slug}': '${title}'`)
}
console.log('\nNext steps:')
console.log(`  1. Fill in the [PLACEHOLDER] markers in content/docs/${slug}/*.mdx`)
console.log(`  2. Adjust the sidebar label in content/docs/_meta.ts if needed`)
console.log(`  3. npm run build   (verifies links)`)
console.log('')
