import { expect, test, type Page } from '@playwright/test'

const PAGES = [
	{ path: '/', title: /Mumbo/ },
	{ path: '/events', heading: 'Events' },
	{ path: '/music' },
	{ path: '/highlights' },
	{ path: '/socials', heading: '@mumbobeatz' },
	{ path: '/about', heading: 'About Mumbo' },
	{ path: '/contact' },
	{ path: '/merch' },
]

/**
 * Third-party embeds (Spotify, SoundCloud, Instagram) are blocked so the suite
 * does not depend on the network. Collects errors raised by the site itself.
 */
async function trackSiteErrors(page: Page) {
	const errors: string[] = []
	const origin = new URL(test.info().project.use.baseURL!).origin

	await page.route(
		url => url.origin !== origin,
		route => route.abort()
	)
	page.on('pageerror', error => errors.push(`pageerror: ${error.message}`))
	page.on('console', message => {
		if (message.type() !== 'error') return
		const source = message.location().url
		// A blocked third-party request logs an error located at its own URL.
		if (source && !source.startsWith(origin)) return
		errors.push(`console: ${message.text()}`)
	})

	return errors
}

for (const { path, heading, title } of PAGES) {
	test(`${path} renders without site errors`, async ({ page }) => {
		const errors = await trackSiteErrors(page)

		const response = await page.goto(path)

		expect(response?.status()).toBe(200)
		await expect(page.getByRole('contentinfo')).toBeVisible()
		if (heading) {
			await expect(
				page.getByRole('heading', { level: 1, name: heading })
			).toBeVisible()
		}
		if (title) {
			await expect(page).toHaveTitle(title)
		}
		// Let hydration and effects finish so late errors are caught too.
		await page.waitForLoadState('networkidle')
		expect(errors).toEqual([])
	})
}

test('header navigation reaches Events', async ({ page, isMobile }) => {
	await page.goto('/')

	if (isMobile) {
		await page.getByRole('button', { name: 'Menu', exact: true }).click()
	}
	await page
		.getByRole('navigation', { name: isMobile ? 'Mobile' : 'Main' })
		.getByRole('link', { name: 'Events', exact: true })
		.click()

	await expect(page).toHaveURL(/\/events$/)
	await expect(
		page.getByRole('heading', { level: 1, name: 'Events' })
	).toBeVisible()
})

test('legacy routes redirect to their new pages', async ({ page }) => {
	await page.goto('/gallery')
	await expect(page).toHaveURL(/\/highlights$/)

	await page.goto('/links')
	await expect(page).toHaveURL(/\/socials$/)
})

test('unknown route shows the 404 page', async ({ page }) => {
	const response = await page.goto('/this-page-does-not-exist')

	expect(response?.status()).toBe(404)
	await expect(
		page.getByRole('heading', { name: '404 - Page Not Found' })
	).toBeVisible()
})

test('admin redirects to the login page when signed out', async ({ page }) => {
	await page.goto('/admin')

	await expect(page).toHaveURL(/\/admin\/login$/)
})

test('public API returns JSON', async ({ request }) => {
	const events = await request.get('/api/events')
	expect(events.status()).toBe(200)
	expect(Array.isArray(await events.json())).toBe(true)

	const links = await request.get('/api/links')
	expect(links.status()).toBe(200)
	expect(await links.json()).toHaveProperty('main')
})
