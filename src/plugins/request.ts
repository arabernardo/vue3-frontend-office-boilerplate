import { ref } from 'vue'
import axios, { type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import type { LoadingInstance } from 'element-plus/es/components/loading/src/loading'
import { ElLoading, ElMessage } from 'element-plus'
import { getToken } from '@/utils/digi-iframyee/index.ts'
import { useAuthStore } from '@/stores'
import type { ApiResponse, ApiService } from '~/api'
import i18n from '@/lang'

/** Backend success code: `errorCode === API_SUCCESS_CODE`. 中文：后端成功码。 */
export const API_SUCCESS_CODE = 1

const apiUrl = import.meta.env.VITE_API_DOMAIN
axios.defaults.headers.post['Content-Type'] = 'application/json;charset=UTF-8'

const service = axios.create({
	baseURL: apiUrl,
	timeout: 30000,
})

service.interceptors.request.use(
	(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
		const authStore = useAuthStore()

		let lang = localStorage.getItem('lang')
		lang = lang ?? 'en'
		// required headers: Authorization, systemid, appId, lang
		config.headers['Authorization'] = `Bearer ${getToken()}`
		config.headers['systemid'] = authStore.appInfo.systemId
		config.headers['appId'] = authStore.appInfo.appId
		config.headers['lang'] = lang == 'en' ? 'EN' : 'CN'

		// additional headers
		config.headers['Accept-Language'] = lang == 'en' ? 'en-US' : 'zh-CN'
		config.headers['Content-Language'] = lang == 'en' ? 'en-US' : 'zh-CN'
		config.headers['Cache-Control'] = 'no-cache'

		const gliLogin = sessionStorage.getItem('gliLogin')
		if (gliLogin) config.headers['Login-Source'] = 'Non-OMS'

		if (config.loading) openApiloading()

		return config
	},
	(error: unknown) => {
		ElMessage.error('The network request failed, please try again later')
		return Promise.reject(error instanceof Error ? error : new Error(String(error)))
	}
)

service.interceptors.response.use(
	(res: AxiosResponse<ApiResponse>) => {
		if (res.config.loading) closeApiloading()

		const { errorCode, msg } = res.data

		TokenExpiration(errorCode ?? 0, msg ?? '')

		return res.data as unknown as AxiosResponse<ApiResponse>
	},
	(error: unknown) => {
		if (axios.isAxiosError(error) && error.config?.loading) closeApiloading()

		// Reject so callers can catch HTTP/network failures. 中文：拒绝 Promise，调用方可捕获 HTTP/网络错误。
		return Promise.reject(error instanceof Error ? error : new Error(String(error)))
	}
)

const TokenExpiration = (errorCode: number, msg: string) => {
	const gliLogin = sessionStorage.getItem('gliLogin')
	if (gliLogin) {
		switch (errorCode) {
			case 440:
				ElMessage.error(msg)
				localStorage.clear()
				sessionStorage.clear()

				setTimeout(() => {
					location.reload()
				}, 2500)
				break
		}
	}
}

// Count in-flight loading requests; close only when the last one ends. 中文：统计进行中的加载请求，最后一个结束时才关闭。
const apiLoading = ref<LoadingInstance | undefined>()
let pendingLoadingCount = 0
const closeApiloading = (): void => {
	pendingLoadingCount = Math.max(0, pendingLoadingCount - 1)
	if (pendingLoadingCount === 0) {
		apiLoading.value?.close()
		apiLoading.value = undefined
	}
}
const openApiloading = () => {
	pendingLoadingCount++
	apiLoading.value ??= ElLoading.service({
		lock: true,
		text: i18n.global.t('common.Loading'),
		background: 'rgba(0, 0, 0, 0.7)',
	})
}

export default service as ApiService
