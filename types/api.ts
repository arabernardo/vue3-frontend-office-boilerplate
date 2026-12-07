import type { AxiosRequestConfig } from 'axios'

/**
 * The one response shape every API (real or mock) returns. Success is `errorCode === API_SUCCESS_CODE`
 * (see `@/plugins/request`). 中文：所有接口（真实或 mock）统一的响应结构。
 */
export interface ApiResponse<T = unknown> {
	errorCode?: number
	msg?: string
	data?: T
	[key: string]: unknown
}

export type ApiService = <T = ApiResponse>(config: AxiosRequestConfig) => Promise<T>
