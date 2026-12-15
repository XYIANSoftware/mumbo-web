import { getAdminUser } from '@/lib/admin-auth'

/** Guard for `/api/admin/*` route handlers. */
export async function checkAdminAuth() {
	return (await getAdminUser()) !== null
}
