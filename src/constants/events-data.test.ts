import { describe, expect, it } from 'vitest'
import { EVENT_DETAILS, findEventDetailBySlug } from './event-details'
import { mapEventRow, SITE_EVENTS } from './events-data'

describe('mapEventRow', () => {
	it('fills defaults for a minimal row', () => {
		const event = mapEventRow({ title: 'Bloom Debut', date: '2024-04-14' })

		expect(event).toMatchObject({
			id: 'local-2024-04-14-Bloom-Debut',
			title: 'Bloom Debut',
			description: '',
			time: '',
			location: '',
			status: 'UPCOMING',
		})
		expect(event.image_url).toBeUndefined()
		expect(event.ticket_url).toBeUndefined()
	})

	it('keeps an explicit id and normalizes status case', () => {
		const event = mapEventRow({
			id: 'evt-9',
			title: 'Old Show',
			date: '2023-01-01',
			status: 'past',
		})

		expect(event.id).toBe('evt-9')
		expect(event.status).toBe('PAST')
	})

	it('falls back to UPCOMING for an unknown status', () => {
		const event = mapEventRow({
			title: 'Mystery',
			date: '2026-01-01',
			status: 'postponed',
		})

		expect(event.status).toBe('UPCOMING')
	})

	it('uses image_path when image_url is missing, for both fields', () => {
		const event = mapEventRow({
			title: 'Pics',
			date: '2026-01-01',
			image_url: null,
			image_path: '/images/a.jpg',
		})

		expect(event.image_url).toBe('/images/a.jpg')
		expect(event.image_path).toBe('/images/a.jpg')
	})
})

describe('SITE_EVENTS', () => {
	it('gives every event a unique id and a known status', () => {
		const ids = SITE_EVENTS.map(event => event.id)

		expect(new Set(ids).size).toBe(ids.length)
		for (const event of SITE_EVENTS) {
			expect(['UPCOMING', 'PAST', 'CANCELLED']).toContain(event.status)
		}
	})
})

describe('findEventDetailBySlug', () => {
	it('finds an event by its slug', () => {
		const first = EVENT_DETAILS[0]

		expect(findEventDetailBySlug(first.eventName)).toBe(first)
	})

	it('returns undefined for an unknown slug', () => {
		expect(findEventDetailBySlug('no-such-event')).toBeUndefined()
	})
})
