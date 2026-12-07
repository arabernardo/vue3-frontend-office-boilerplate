import { describe, expect, it } from 'vitest'
import { toSafeCell } from '@/utils/exportExcel'

describe('toSafeCell', () => {
	it('prefixes values Excel would treat as formulas', () => {
		expect(toSafeCell('=HYPERLINK("http://x")')).toBe(`'=HYPERLINK("http://x")`)
		expect(toSafeCell('+1')).toBe(`'+1`)
		expect(toSafeCell('-2')).toBe(`'-2`)
		expect(toSafeCell('@SUM(A1)')).toBe(`'@SUM(A1)`)
	})

	it('leaves normal text and numbers unchanged', () => {
		expect(toSafeCell('Alice')).toBe('Alice')
		expect(toSafeCell('a=b')).toBe('a=b')
		expect(toSafeCell(-2)).toBe(-2)
	})
})
