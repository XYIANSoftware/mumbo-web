import type { User } from '@supabase/supabase-js'
import { createClient } from '@/utils/supabase/server'

/**
 * True only when `ADMIN_EMAIL` is set and matches the user's email.
 * An unset `ADMIN_EMAIL` never matches, including users with no email.
 */
export function isAdminUser(user: Pick<User, 'email'> | null | undefined) {
	const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
	const email = user?.email?.trim().toLowerCase()
	if (!adminEmail || !email) return false
	return email === adminEmail
}

/**
 * The signed-in admin, or null. Uses `getUser()`, which verifies the session
 * with the Supabase Auth server; `getSession()` only reads the cookie and must
 * not be used for authorization on the server.
 */
export async function getAdminUser(): Promise<User | null> {
	const supabase = await createClient()
	const {
		data: { user },
		error,
	} = await supabase.auth.getUser()

	if (error || !isAdminUser(user)) return null
	return user
}
