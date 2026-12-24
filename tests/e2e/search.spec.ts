import { test, expect } from '@playwright/test'
import { resetMock, signIn } from './helpers'

test.beforeEach(async ({ request }) => {
  await resetMock(request)
})

const WEB_RESULT = '.nextra-search-results a[href="/docs/moraspirit-web"]'

// TC-06
test('TC-06 search finds a page by title and opens it', async ({
  page,
  request
}) => {
  await signIn(
    page,
    request,
    { login: 'alice', membership: 'active' },
    { start: '/docs/finix' }
  )
  await expect(page).toHaveURL(/\/docs\/finix$/)

  const search = page.locator('input[type="search"]:visible').first()
  await search.click()
  await search.fill('MoraSpirit Web')

  // Pagefind returns a result linking to the MoraSpirit Web doc.
  const result = page.locator(WEB_RESULT).first()
  await expect(result).toBeVisible()
  await result.click()

  await expect(page).toHaveURL(/\/docs\/moraspirit-web$/)
  await expect(
    page.getByRole('heading', { name: 'MoraSpirit Web', level: 1 })
  ).toBeVisible()
})

// TC-07
test('TC-07 at 390px the sidebar collapses and search still works', async ({
  page,
  request
}) => {
  await page.setViewportSize({ width: 390, height: 844 })

  await signIn(
    page,
    request,
    { login: 'alice', membership: 'active' },
    { start: '/docs/moraspirit-web' }
  )
  await expect(page).toHaveURL(/\/docs\/moraspirit-web$/)

  // The docs sidebar is collapsed (hidden) at phone width, behind a hamburger.
  await expect(page.locator('.nextra-sidebar')).toBeHidden()
  const hamburger = page.locator('.nextra-hamburger')
  await expect(hamburger).toBeVisible()

  // Open the mobile menu and confirm search still works there.
  await hamburger.click()
  const search = page.locator('input[type="search"]:visible').first()
  await search.click()
  await search.fill('MoraSpirit Web')
  await expect(page.locator(WEB_RESULT).first()).toBeVisible()
})
