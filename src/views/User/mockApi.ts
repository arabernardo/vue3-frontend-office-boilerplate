import { mockFailure, mockSuccess } from '@/plugins/mock-data'
import type { ApiResponse } from '~/api'
import {
	USER_ROLES,
	USER_SORT_FIELDS,
	type User,
	type UserForm,
	type UserListResult,
	type UserQuery,
	type UserStats,
	type UserStatus,
} from '@/views/User/api'

const MOCK_OPERATOR = 'admin'

const now = (): string => new Date().toISOString().slice(0, 19).replace('T', ' ')

const FIRST_NAMES = ['Alex', 'Bea', 'Carlo', 'Dana', 'Ely', 'Faye', 'Gio', 'Hana', 'Ivan', 'Jade']
const LAST_NAMES = ['Liu', 'Santos', 'Reyes', 'Cruz', 'Tan', 'Garcia', 'Lim']
const DEPARTMENTS = ['Risk Control', 'Finance', 'Operations', 'Customer Service']

// In-memory "database"; changes persist until page reload. 中文：内存数据，刷新前增改有效。
let nextId = 1
const users: User[] = Array.from({ length: 26 }, (_, i) => {
	const first = FIRST_NAMES[i % FIRST_NAMES.length]
	const last = LAST_NAMES[i % LAST_NAMES.length]
	const day = String(28 - (i % 27)).padStart(2, '0')
	return {
		id: String(nextId++),
		name: `${first} ${last}`,
		email: `${first}.${last}${i}@example.com`.toLowerCase(),
		role: USER_ROLES[i % USER_ROLES.length],
		department: DEPARTMENTS[i % DEPARTMENTS.length],
		status: i % 5 === 4 ? 'inactive' : 'active',
		remarks: '',
		updatedBy: MOCK_OPERATOR,
		updatedAt: `2026-11-${day} 15:${String(i).padStart(2, '0')}:00`,
	}
})

export const mockGetUserList = (query: UserQuery): Promise<ApiResponse<UserListResult>> => {
	const keyword = query.keyword?.trim().toLowerCase() ?? ''
	const filtered = users
		.filter(
			(u) =>
				!keyword ||
				[u.name, u.email, u.department].some((value) => value.toLowerCase().includes(keyword))
		)
		.filter((u) => !query.role || u.role === query.role)
		.filter((u) => !query.status || u.status === query.status)
		.sort((a, b) => {
			// Only whitelisted fields; default newest first. 中文：仅允许白名单字段；默认按更新时间倒序。
			const field =
				query.sortBy && USER_SORT_FIELDS.includes(query.sortBy) ? query.sortBy : 'updatedAt'
			const direction = query.sortBy ? (query.sortOrder === 'asc' ? 1 : -1) : -1
			return a[field].localeCompare(b[field]) * direction
		})

	const start = (query.page - 1) * query.size
	return mockSuccess({
		list: structuredClone(filtered.slice(start, start + query.size)),
		total: filtered.length,
	})
}

export const mockGetUserStats = (): Promise<ApiResponse<UserStats>> =>
	mockSuccess({
		total: users.length,
		active: users.filter((u) => u.status === 'active').length,
		admins: users.filter((u) => u.role === 'Admin').length,
		lastUpdated:
			users
				.map((u) => u.updatedAt)
				.sort()
				.at(-1) ?? now(),
	})

export const mockCreateUser = (data: UserForm): Promise<ApiResponse<User>> => {
	if (!data.role) return mockFailure('Role is required')
	const email = data.email.trim().toLowerCase()
	if (users.some((u) => u.email === email)) return mockFailure('Email already exists')

	const user: User = {
		...data,
		role: data.role,
		email,
		id: String(nextId++),
		updatedBy: MOCK_OPERATOR,
		updatedAt: now(),
	}
	users.push(user)
	return mockSuccess(structuredClone(user))
}

export const mockUpdateUser = (id: string, data: UserForm): Promise<ApiResponse<User>> => {
	const user = users.find((u) => u.id === id)
	if (!user || !data.role) return mockFailure('User not found')

	// Email is fixed after create, like the real API should enforce. 中文：邮箱创建后不可修改。
	Object.assign(user, {
		name: data.name,
		role: data.role,
		department: data.department,
		status: data.status,
		remarks: data.remarks,
		updatedBy: MOCK_OPERATOR,
		updatedAt: now(),
	})
	return mockSuccess(structuredClone(user))
}

export const mockChangeUserStatus = (
	id: string,
	status: UserStatus
): Promise<ApiResponse<User>> => {
	const user = users.find((u) => u.id === id)
	if (!user) return mockFailure('User not found')

	Object.assign(user, { status, updatedBy: MOCK_OPERATOR, updatedAt: now() })
	return mockSuccess(structuredClone(user))
}
