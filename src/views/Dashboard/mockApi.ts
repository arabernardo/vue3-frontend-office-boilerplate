import { mockSuccess } from '@/plugins/mock-data'
import type { ApiResponse } from '~/api'
import type { StatusSummary } from '@/views/Dashboard/api'

const seedSummary: StatusSummary = {
	assigned: 12,
	issued: 5,
	needAssign: 3,
}

/** Mock of GET /pms/taskAssignment/statusSummary. 中文：任务状态汇总接口 mock。 */
export const mockGetStatusSummary = (): Promise<ApiResponse<StatusSummary>> =>
	mockSuccess({ ...seedSummary })
