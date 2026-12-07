import { mockFailure, mockSuccess } from '@/plugins/mock-data'
import type { ApiResponse } from '~/api'
import type { LoginRequest, LoginResult, PasswordResetRequest } from '@/views/login/api'
/** Mock of POST /setting/gli/login. 中文：登录接口 mock。 */
export const mockGliLogin = async (data: LoginRequest): Promise<ApiResponse<LoginResult>> => {
	if (!data.username.trim() || !data.password) {
		return mockFailure('Username and password are required')
	}

	return mockSuccess({
		username: data.username.trim(),
		// Random per login, like a real session token. 中文：每次登录随机生成，模拟真实令牌。
		token: `mock-${crypto.randomUUID()}`,
	})
}

/** Mock of POST /setting/gli/password-reset-request; always succeeds. 中文：申请新密码接口 mock，始终成功。 */
export const mockRequestPasswordReset = async (
	data: PasswordResetRequest
): Promise<ApiResponse<null>> => {
	if (!data.username.trim()) {
		return mockFailure('Username is required')
	}
	return mockSuccess(null)
}
