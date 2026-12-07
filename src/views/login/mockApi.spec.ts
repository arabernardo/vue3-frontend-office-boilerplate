import { describe, it, expect } from 'vitest'
import { mockGliLogin } from '@/views/login/mockApi'
import { API_SUCCESS_CODE } from '@/plugins/request'

describe('mockGliLogin', () => {
	it('returns a success response with a fresh token', async () => {
		const first = await mockGliLogin({ username: ' admin ', password: 'secret' })
		const second = await mockGliLogin({ username: 'admin', password: 'secret' })

		expect(first.errorCode).toBe(API_SUCCESS_CODE)
		expect(first.data?.username).toBe('admin')
		expect(first.data?.token).toMatch(/^mock-/)
		expect(first.data?.token).not.toBe(second.data?.token)
	})

	it('rejects when credentials are empty', async () => {
		await expect(mockGliLogin({ username: '', password: '' })).rejects.toThrow()
	})
})
