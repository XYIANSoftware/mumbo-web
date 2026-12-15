// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { getFilename, readTableJson } from './data-service'

describe('data-service', () => {
	it('reads the bundled JSON file for every known table', async () => {
		const tables = [
			'community_posts',
			'events',
			'social_links',
			'soundcloud_links',
			'spotify_links',
			'youtube_links',
		]

		for (const table of tables) {
			const errors = vi.spyOn(console, 'error')

			expect(Array.isArray(await readTableJson(table))).toBe(true)
			// readData logs and returns [] on a missing or malformed file.
			expect(errors).not.toHaveBeenCalled()
		}
	})

	it('returns an empty list for an unknown table', async () => {
		expect(await readTableJson('not_a_table')).toEqual([])
	})

	it('maps content types to their JSON files', () => {
		expect(getFilename('spotify')).toBe('spotify-links.json')
		expect(getFilename('community')).toBe('community-posts.json')
	})

	it('throws on an unknown content type', () => {
		expect(() => getFilename('vinyl')).toThrow('Unknown content type: vinyl')
	})
})
