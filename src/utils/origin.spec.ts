import { describe, expect, it } from 'vitest'
import { isAllowedOrigin } from '@/utils/origin'

describe('isAllowedOrigin', () => {
	it('allows prod, FAT and UAT subdomains over HTTPS', () => {
		expect(isAllowedOrigin('https://oms.xinba66.com', false)).toBe(true)
		expect(isAllowedOrigin('https://a.b.dgfat.com', false)).toBe(true)
		expect(isAllowedOrigin('https://portal.uatnalfront66.com:8443', false)).toBe(true)
	})

	it('rejects lookalikes, plain HTTP and junk', () => {
		expect(isAllowedOrigin('https://evilxinba66.com', false)).toBe(false)
		expect(isAllowedOrigin('https://xinba66.com.evil.com', false)).toBe(false)
		expect(isAllowedOrigin('http://oms.xinba66.com', false)).toBe(false)
		expect(isAllowedOrigin('null', false)).toBe(false)
	})

	it('allows localhost only in dev', () => {
		expect(isAllowedOrigin('http://localhost:5173', true)).toBe(true)
		expect(isAllowedOrigin('http://localhost:5173', false)).toBe(false)
	})
})
