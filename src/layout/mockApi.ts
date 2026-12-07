import { mockSuccess } from '@/plugins/mock-data'
import type { ApiResponse } from '~/api'

interface MockMenuData {
	menuInfos: { permission: string; children?: { permission: string }[] }[]
	permissions: string[]
	userInfo: { lastLoginIp: string; lastLoginDate: string; loginTimes: number }
	sysRoleExes: { appId: string; roleName: string }[]
}

const seedMenu: MockMenuData = {
	menuInfos: [{ permission: 'Dashboard' }],
	permissions: [],
	userInfo: {
		lastLoginIp: '127.0.0.1',
		lastLoginDate: '2026-01-01 09:00:00',
		loginTimes: 1,
	},
	sysRoleExes: [{ appId: 'mock-app', roleName: 'admin' }],
}

/** Mock of POST /test/logout. 中文：退出登录接口 mock。 */
export const mockGliLogout = (): Promise<ApiResponse<null>> => mockSuccess(null)

/** Mock of GET /menu/queryInfoBySystemId. 中文：菜单权限接口 mock。 */
export const mockGetMenu = (): Promise<ApiResponse<MockMenuData>> =>
	mockSuccess(structuredClone(seedMenu))
