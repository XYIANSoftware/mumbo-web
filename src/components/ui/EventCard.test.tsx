import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Event } from '@/types/content'
import { EventCard } from './EventCard'

const event: Event = {
	id: 'evt-1',
	title: 'Warehouse Night',
	date: '2026-03-14T12:00:00',
	time: '22:00',
	location: 'The Venue',
	description: 'A night of bass.',
	ticket_url: 'https://example.com/tickets',
	status: 'UPCOMING',
}

describe('EventCard', () => {
	it('shows time, location, description and tickets for an upcoming event', async () => {
		const open = vi.spyOn(window, 'open').mockImplementation(() => null)
		render(<EventCard event={event} />)

		expect(
			screen.getByRole('heading', { name: 'Warehouse Night' })
		).toBeInTheDocument()
		expect(screen.getByText('Saturday, Mar 14, 2026')).toBeInTheDocument()
		expect(screen.getByText('22:00')).toBeInTheDocument()
		expect(screen.getByText('The Venue')).toBeInTheDocument()
		expect(screen.getByText('A night of bass.')).toBeInTheDocument()

		await userEvent.click(screen.getByRole('button', { name: 'Get Tickets' }))

		expect(open).toHaveBeenCalledExactlyOnceWith(
			'https://example.com/tickets',
			'_blank'
		)
	})

	it('hides the tickets button when an upcoming event has no ticket URL', () => {
		render(<EventCard event={{ ...event, ticket_url: undefined }} />)

		expect(
			screen.queryByRole('button', { name: 'Get Tickets' })
		).not.toBeInTheDocument()
	})

	it('links a past event to Highlights and omits the upcoming-only details', () => {
		render(<EventCard event={{ ...event, status: 'PAST' }} variant='past' />)

		expect(screen.getByText('Mar 14, 2026')).toBeInTheDocument()
		expect(screen.getByRole('link')).toHaveAttribute('href', '/highlights')
		expect(screen.queryByText('The Venue')).not.toBeInTheDocument()
		expect(screen.queryByText('A night of bass.')).not.toBeInTheDocument()
		expect(
			screen.queryByRole('button', { name: 'Get Tickets' })
		).not.toBeInTheDocument()
	})
})
