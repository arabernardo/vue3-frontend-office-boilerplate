import type { ApiResponse } from '~/api'
import { API_SUCCESS_CODE } from '@/plugins/request'

/**
 * Mock switch: on in `vite` dev by default; force with VITE_USE_MOCK=true|false.
 * 中文：开发模式默认启用 mock；可用 VITE_USE_MOCK=true|false 强制开关。
 */
export const isMockEnabled: boolean =
	import.meta.env.VITE_USE_MOCK === 'true' ||
	(import.meta.env.DEV && import.meta.env.VITE_USE_MOCK !== 'false')

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

/** Resolve like a successful API call after a short delay. 中文：模拟成功响应并带延迟。 */
export const mockSuccess = async <T>(data: T, delayMs = 400): Promise<ApiResponse<T>> => {
	await wait(delayMs)
	return { errorCode: API_SUCCESS_CODE, msg: 'success', data }
}

/** Reject like a failed API call after a short delay. 中文：模拟失败响应并带延迟。 */
export const mockFailure = async (message: string, delayMs = 400): Promise<never> => {
	await wait(delayMs)
	throw new Error(message)
}
