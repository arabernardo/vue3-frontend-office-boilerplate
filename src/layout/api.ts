import service from '@/plugins/request'
import { isMockEnabled } from '@/plugins/mock-data'
import type { ApiResponse } from '~/api'

export const gliLogout = async (data: object): Promise<ApiResponse> => {
	if (isMockEnabled) {
		const { mockGliLogout } = await import('@/layout/mockApi')
		return mockGliLogout()
	}

	return service({
		url: `/test/logout`,
		method: 'POST',
		data,
		loading: true,
		headers: {
			'Content-Type': 'application/json',
		},
	})
}

export const getMenu = async (data: object): Promise<ApiResponse> => {
	if (isMockEnabled) {
		const { mockGetMenu } = await import('@/layout/mockApi')
		return mockGetMenu()
	}

	return service({
		url: `/menu/queryInfoBySystemId`,
		params: data,
		method: 'get',
		baseURL: import.meta.env.VITE_OMS_BASE_API_MODULE_PATH,
	})
}
