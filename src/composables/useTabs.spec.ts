import { describe, it, expect } from 'vitest'
import { normalizeTabBasePath } from '@/composables/useTabs'

describe('normalizeTabBasePath', () => {
	it('keeps the root path so the Home tab is not hidden', () => {
		expect(normalizeTabBasePath('/')).toBe('/')
		expect(normalizeTabBasePath('//')).toBe('/')
		expect(normalizeTabBasePath('/?tab=1')).toBe('/')
	})

	it('strips trailing slashes and query strings', () => {
		expect(normalizeTabBasePath('/User/')).toBe('/User')
		expect(normalizeTabBasePath('/User?id=5')).toBe('/User')
		expect(normalizeTabBasePath('/Dashboard')).toBe('/Dashboard')
	})

	it('returns an empty string for an empty path', () => {
		expect(normalizeTabBasePath('')).toBe('')
	})
})
