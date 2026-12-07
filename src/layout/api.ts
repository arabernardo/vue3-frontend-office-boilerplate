import service from '@/plugins/request'
import type { ApiResponseBody } from '~/api'

export const gliLogout = (data: object): Promise<ApiResponseBody> => {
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

export const getMenu = (data: object) => {
	return service({
		url: `/menu/queryInfoBySystemId`,
		params: data,
		method: 'get',
		baseURL: import.meta.env.VITE_OMS_BASE_API_MODULE_PATH,
	})
}
