import service from '@/plugins/request'
// import { getToken } from '@/utils/digi-iframyee/index.ts'

const baseUrl = '/pms'

export const getStatusSummary = (data: object) => {
	return service({
		url: `${baseUrl}/taskAssignment/statusSummary`,
		method: 'GET',
		params: data,
		headers: {
			'Content-Type': 'application/json',
		},
	})
}
