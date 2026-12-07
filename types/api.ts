import type { AxiosRequestConfig } from 'axios'

export interface ApiResponseBody {
	errorCode?: number
	msg?: string
	data?: unknown
	[key: string]: unknown
}

export type ApiService = <T = ApiResponseBody>(config: AxiosRequestConfig) => Promise<T>
