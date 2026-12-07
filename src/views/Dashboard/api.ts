import service from '@/plugins/request'
import { isMockEnabled } from '@/plugins/mock-data'
import type { ApiResponse } from '~/api'

const baseUrl = '/pms'

export interface StatusSummary {
	assigned: number
	issued: number
	needAssign: number
}

export type StatusSummaryResponse = ApiResponse<StatusSummary>

export const getStatusSummary = async (data: object): Promise<StatusSummaryResponse> => {
	if (isMockEnabled) {
		const { mockGetStatusSummary } = await import('@/views/Dashboard/mockApi')
		return mockGetStatusSummary()
	}

	return service<StatusSummaryResponse>({
		url: `${baseUrl}/taskAssignment/statusSummary`,
		method: 'GET',
		params: data,
		headers: {
			'Content-Type': 'application/json',
		},
	})
}
