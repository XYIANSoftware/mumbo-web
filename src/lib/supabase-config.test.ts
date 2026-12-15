import { describe, expect, it, vi } from 'vitest'
import {
	FALLBACK_SUPABASE_ANON_KEY,
	FALLBACK_SUPABASE_URL,
	isSupabaseConfigured,
	resolveSupabaseAnonKey,
	resolveSupabaseUrl,
} from './supabase-config'

describe('supabase-config', () => {
	it('reports not configured and falls back when env is unset', () => {
		vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '')
		vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '')

		expect(isSupabaseConfigured()).toBe(false)
		expect(resolveSupabaseUrl()).toBe(FALLBACK_SUPABASE_URL)
		expect(resolveSupabaseAnonKey()).toBe(FALLBACK_SUPABASE_ANON_KEY)
	})

	it('treats whitespace-only values as unset', () => {
		vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '   ')
		vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'test-anon-key')

		expect(isSupabaseConfigured()).toBe(false)
		expect(resolveSupabaseUrl()).toBe(FALLBACK_SUPABASE_URL)
	})

	it('needs both the URL and the anon key', () => {
		vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co')
		vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '')

		expect(isSupabaseConfigured()).toBe(false)
	})

	it('returns trimmed env values when both are set', () => {
		vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', ' https://example.supabase.co ')
		vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', ' test-anon-key ')

		expect(isSupabaseConfigured()).toBe(true)
		expect(resolveSupabaseUrl()).toBe('https://example.supabase.co')
		expect(resolveSupabaseAnonKey()).toBe('test-anon-key')
	})
})
