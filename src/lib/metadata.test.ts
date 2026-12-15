import { describe, expect, it } from 'vitest'
import { createPageMetadata } from './metadata'

const input = {
	title: 'Events',
	description: 'Catch DJ Mumbo live',
	path: '/events',
	imagePath: '/images/og.jpg',
	imageAlt: 'Mumbo on stage',
}

describe('createPageMetadata', () => {
	it('builds an absolute Open Graph URL from the path', () => {
		const meta = createPageMetadata(input)

		expect(meta.openGraph?.url).toBe('https://mumbobeatz.com/events')
		expect(meta.alternates?.canonical).toBe('/events')
	})

	it('does not add a trailing slash for the home page', () => {
		const meta = createPageMetadata({ ...input, path: '/' })

		expect(meta.openGraph?.url).toBe('https://mumbobeatz.com')
	})

	it('uses the same title, description and image for Open Graph and Twitter', () => {
		const meta = createPageMetadata(input)

		expect(meta.title).toBe('Events')
		expect(meta.openGraph).toMatchObject({
			title: 'Events',
			description: 'Catch DJ Mumbo live',
			images: [{ url: '/images/og.jpg', alt: 'Mumbo on stage' }],
		})
		expect(meta.twitter).toMatchObject({
			title: 'Events',
			description: 'Catch DJ Mumbo live',
			images: ['/images/og.jpg'],
		})
	})
})
