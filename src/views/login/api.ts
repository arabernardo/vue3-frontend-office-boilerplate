import service from '@/plugins/request'
import { isMockEnabled } from '@/plugins/mock-data'
import type { ApiResponse } from '~/api'

export interface LoginRequest {
	username: string
	password: string
}

export interface LoginResult {
	username: string
	token: string
	/** Button permission codes for `v-has`, if the backend returns them at login. 中文：登录时返回的按钮权限码（如有）。 */
	permissions?: string[]
}

export type LoginResponse = ApiResponse<LoginResult>

export interface PasswordResetRequest {
	username: string
}

/**
 * Ask an admin to issue a new password; users never set their own.
 * TODO: confirm the real endpoint path with the backend.
 * 中文：向管理员申请新密码，用户不能自行设置。TODO：与后端确认真实接口路径。
 */
export const requestPasswordReset = async (
	data: PasswordResetRequest
): Promise<ApiResponse<null>> => {
	if (isMockEnabled) {
		const { mockRequestPasswordReset } = await import('@/views/login/mockApi')
		return mockRequestPasswordReset(data)
	}

	return service<ApiResponse<null>>({
		url: `/game-office-api/setting/gli/password-reset-request`,
		method: 'POST',
		data,
		headers: {
			'Content-Type': 'application/json',
		},
	})
}

export const gliLogin = async (data: LoginRequest): Promise<LoginResponse> => {
	if (isMockEnabled) {
		const { mockGliLogin } = await import('@/views/login/mockApi')
		return mockGliLogin(data)
	}

	return service<LoginResponse>({
		url: `/game-office-api/setting/gli/login`,
		method: 'POST',
		data,
		loading: true,
		headers: {
			'Content-Type': 'application/json',
		},
	})
}
