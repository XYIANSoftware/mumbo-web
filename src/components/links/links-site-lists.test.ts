import { describe, expect, it } from 'vitest'
import type { Link } from '@/types/content'
import {
	LINKS_MAIN_PINNED,
	mergeGroupedLinks,
	mergeMainLinkList,
} from './links-site-lists'

function makeLink(id: string, sortOrder: number): Link {
	return {
		id,
		title: id,
		url: `https://example.com/${id}`,
		type: 'social',
		category: 'main',
		sort_order: sortOrder,
		created_at: '',
		updated_at: '',
	}
}

describe('mergeMainLinkList', () => {
	it('returns only the pinned links when the API has none', () => {
		expect(mergeMainLinkList(undefined).map(link => link.id)).toEqual(
			LINKS_MAIN_PINNED.map(link => link.id)
		)
	})

	it('keeps pinned links first and sorts the rest by sort_order', () => {
		const merged = mergeMainLinkList([makeLink('b', 2), makeLink('a', 1)])

		expect(merged.map(link => link.id)).toEqual([
			...LINKS_MAIN_PINNED.map(link => link.id),
			'a',
			'b',
		])
	})
})

describe('mergeGroupedLinks', () => {
	it('fills a category from the fallback only when the API has no links for it', () => {
		const api = { main: [], spotify: [makeLink('api-spotify', 1)], youtube: [] }
		const fallback = {
			spotify: [makeLink('fallback-spotify', 1)],
			youtube: [makeLink('fallback-youtube', 1)],
		}

		const merged = mergeGroupedLinks(api, fallback)

		expect(merged.spotify.map(link => link.id)).toEqual(['api-spotify'])
		expect(merged.youtube.map(link => link.id)).toEqual(['fallback-youtube'])
	})

	it('never replaces the main category from the fallback', () => {
		const merged = mergeGroupedLinks(
			{ main: [] },
			{ main: [makeLink('fallback-main', 1)] }
		)

		expect(merged.main).toEqual([])
	})
})
