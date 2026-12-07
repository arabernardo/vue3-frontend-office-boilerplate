import service from '@/plugins/request'
import { isMockEnabled } from '@/plugins/mock-data'
import type { ApiResponse } from '~/api'

export const USER_ROLES = ['Admin', 'Operator', 'Viewer'] as const
export type UserRole = (typeof USER_ROLES)[number]

export const USER_STATUSES = ['active', 'inactive'] as const
export type UserStatus = (typeof USER_STATUSES)[number]

/** One user row. 中文：用户数据。 */
export interface User {
	id: string
	name: string
	email: string
	role: UserRole
	department: string
	status: UserStatus
	remarks: string
	updatedBy: string
	updatedAt: string
}

/** Fields the drawer can send. Email is fixed after create. 中文：抽屉可提交的字段，邮箱创建后不可修改。 */
export interface UserForm {
	name: string
	email: string
	role: UserRole | ''
	department: string
	status: UserStatus
	remarks: string
}

/** Columns the list API may sort by (whitelist). 中文：列表接口允许排序的列（白名单）。 */
export const USER_SORT_FIELDS = ['name', 'updatedAt'] as const
export type UserSortField = (typeof USER_SORT_FIELDS)[number]

export interface UserQuery {
	keyword?: string
	role?: UserRole | ''
	status?: UserStatus | ''
	sortBy?: UserSortField
	sortOrder?: 'asc' | 'desc'
	page: number
	size: number
}

export interface UserListResult {
	list: User[]
	total: number
}

export interface UserStats {
	total: number
	active: number
	admins: number
	lastUpdated: string
}

const loadMock = () => import('@/views/User/mockApi')

export const getUserList = async (query: UserQuery): Promise<ApiResponse<UserListResult>> => {
	if (isMockEnabled) return (await loadMock()).mockGetUserList(query)

	return service({ url: `/admin-api/admin/users`, method: 'GET', params: query })
}

/** Upper bound for one export request. 中文：单次导出的最大行数。 */
// ponytail: client-side export via one big page; move to a server-side export endpoint if lists grow past this.
export const EXPORT_MAX_ROWS = 5000

/** All rows matching the filters (ignores paging), for export. 中文：按筛选条件获取全部数据（忽略分页），用于导出。 */
export const getUserExportList = (
	query: Omit<UserQuery, 'page' | 'size'>
): Promise<ApiResponse<UserListResult>> => getUserList({ ...query, page: 1, size: EXPORT_MAX_ROWS })

export const getUserStats = async (): Promise<ApiResponse<UserStats>> => {
	if (isMockEnabled) return (await loadMock()).mockGetUserStats()

	return service({ url: `/admin-api/admin/users/stats`, method: 'GET' })
}

export const createUser = async (data: UserForm): Promise<ApiResponse<User>> => {
	if (isMockEnabled) return (await loadMock()).mockCreateUser(data)

	return service({ url: `/admin-api/admin/users`, method: 'POST', loading: true, data })
}

export const updateUser = async (id: string, data: UserForm): Promise<ApiResponse<User>> => {
	if (isMockEnabled) return (await loadMock()).mockUpdateUser(id, data)

	return service({
		url: `/admin-api/admin/users/${encodeURIComponent(id)}`,
		method: 'PUT',
		loading: true,
		data,
	})
}

export const changeUserStatus = async (
	id: string,
	status: UserStatus
): Promise<ApiResponse<User>> => {
	if (isMockEnabled) return (await loadMock()).mockChangeUserStatus(id, status)

	return service({
		url: `/admin-api/admin/users/${encodeURIComponent(id)}/status`,
		method: 'PUT',
		loading: true,
		data: { status },
	})
}
