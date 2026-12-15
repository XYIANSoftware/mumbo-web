import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MusicReleaseCard } from './MusicReleaseCard'
import type { MusicEntry } from './music-types'

const entry: MusicEntry = {
	title: 'Test Release',
	image: '/images/test-cover.jpg',
	primaryUrl: 'https://example.com/primary',
	spotifyUrl: 'https://example.com/spotify',
	soundcloudUrl: 'https://example.com/soundcloud',
}

function stubWindowOpen() {
	return vi.spyOn(window, 'open').mockImplementation(() => null)
}

describe('MusicReleaseCard', () => {
	it('shows the title and a button only for platforms the release has', () => {
		render(<MusicReleaseCard entry={entry} />)

		expect(screen.getByText('Test Release')).toBeInTheDocument()
		expect(screen.getByRole('button', { name: 'Spotify' })).toBeInTheDocument()
		expect(
			screen.getByRole('button', { name: 'SoundCloud' })
		).toBeInTheDocument()
		expect(
			screen.queryByRole('button', { name: 'Apple Music' })
		).not.toBeInTheDocument()
		expect(
			screen.queryByRole('button', { name: 'YouTube' })
		).not.toBeInTheDocument()
	})

	it('opens the primary URL when the card is clicked', async () => {
		const open = stubWindowOpen()
		render(<MusicReleaseCard entry={entry} />)

		await userEvent.click(screen.getByText('Test Release'))

		expect(open).toHaveBeenCalledExactlyOnceWith(
			'https://example.com/primary',
			'_blank'
		)
	})

	it('opens the primary URL from the keyboard', async () => {
		const open = stubWindowOpen()
		render(<MusicReleaseCard entry={entry} />)

		screen.getByRole('link', { name: /Open Test Release/ }).focus()
		await userEvent.keyboard('{Enter}')

		expect(open).toHaveBeenCalledExactlyOnceWith(
			'https://example.com/primary',
			'_blank'
		)
	})

	it('opens only the platform URL when a platform button is clicked', async () => {
		const open = stubWindowOpen()
		render(<MusicReleaseCard entry={entry} />)

		await userEvent.click(screen.getByRole('button', { name: 'Spotify' }))

		expect(open).toHaveBeenCalledExactlyOnceWith(
			'https://example.com/spotify',
			'_blank'
		)
	})

	it('renders no platform group when the release has no platform links', () => {
		render(
			<MusicReleaseCard
				entry={{ title: 'Solo', image: '/x.jpg', primaryUrl: 'https://example.com' }}
			/>
		)

		expect(
			screen.queryByRole('group', { name: 'Open on other platforms' })
		).not.toBeInTheDocument()
	})
})
