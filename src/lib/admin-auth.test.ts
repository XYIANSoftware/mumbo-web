// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { checkAdminAuth } from './api-auth'
import { getAdminUser, isAdminUser } from './admin-auth'

const auth = vi.hoisted(() => ({
	getUser: vi.fn(),
	getSession: vi.fn(),
}))

vi.mock('@/utils/supabase/server', () => ({
	createClient: async () => ({ auth }),
}))

const ADMIN = 'admin@example.com'

function signedInAs(email: string | undefined) {
	auth.getUser.mockResolvedValue({
		data: { user: { id: 'user-1', email } },
		error: null,
	})
}

beforeEach(() => {
	auth.getUser.mockReset()
	auth.getSession.mockReset()
	vi.stubEnv('ADMIN_EMAIL', ADMIN)
})

describe('isAdminUser', () => {
	it('accepts the configured admin email, ignoring case and whitespace', () => {
		vi.stubEnv('ADMIN_EMAIL', ' Admin@Example.com ')

		expect(isAdminUser({ email: 'admin@example.com' })).toBe(true)
	})

	it('rejects a different email', () => {
		expect(isAdminUser({ email: 'someone@example.com' })).toBe(false)
	})

	it('rejects a missing user', () => {
		expect(isAdminUser(null)).toBe(false)
	})

	it('rejects a user with no email when ADMIN_EMAIL is unset', () => {
		vi.stubEnv('ADMIN_EMAIL', undefined)

		expect(isAdminUser({ email: undefined })).toBe(false)
	})

	it('rejects everyone when ADMIN_EMAIL is blank', () => {
		vi.stubEnv('ADMIN_EMAIL', '  ')

		expect(isAdminUser({ email: '' })).toBe(false)
		expect(isAdminUser({ email: ADMIN })).toBe(false)
	})
})

describe('getAdminUser', () => {
	it('returns the user verified by getUser when they are the admin', async () => {
		signedInAs(ADMIN)

		expect(await getAdminUser()).toMatchObject({ id: 'user-1', email: ADMIN })
	})

	it('returns null for a signed-in non-admin', async () => {
		signedInAs('someone@example.com')

		expect(await getAdminUser()).toBeNull()
	})

	it('returns null when the session does not verify', async () => {
		auth.getUser.mockResolvedValue({
			data: { user: null },
			error: new Error('invalid JWT'),
		})

		expect(await getAdminUser()).toBeNull()
	})

	it('never authorizes from the unverified cookie session', async () => {
		signedInAs(ADMIN)

		await getAdminUser()

		expect(auth.getUser).toHaveBeenCalledOnce()
		expect(auth.getSession).not.toHaveBeenCalled()
	})
})

describe('checkAdminAuth', () => {
	it('is true for the admin and false otherwise', async () => {
		signedInAs(ADMIN)
		expect(await checkAdminAuth()).toBe(true)

		signedInAs('someone@example.com')
		expect(await checkAdminAuth()).toBe(false)
	})
})
