import { ref } from 'vue'
import axios, { type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import type { LoadingInstance } from 'element-plus/es/components/loading/src/loading'
import encryptor from '@/utils/encrypt'
import { ElLoading, ElMessage } from 'element-plus'
import { getToken } from '@/utils/digi-iframyee/index.ts'
import { useUserStore } from '@/stores/index'
import type { ApiResponseBody, ApiService } from '~/api'

const apiUrl = import.meta.env.VITE_API_DOMAIN
axios.defaults.headers.post['Content-Type'] = 'application/json;charset=UTF-8'
axios.defaults.headers.post['Access-Control-Allow-Origin'] = '*'

const service = axios.create({
	baseURL: apiUrl,
	timeout: 30000,
})

service.interceptors.request.use(
	(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
		// const { method, data, headers } = config

		const encryptProps = ['']
		encryptProps.forEach((prop) => {
			const body: unknown = config.data
			if (body && typeof body === 'object' && prop in body) {
				const record = body as Record<string, unknown>
				const fieldValue = record[prop]
				if (typeof fieldValue === 'string') {
					record[prop] = encryptor.encrypt(fieldValue)
				}
			}
		})

		const userStore = useUserStore()

		let lang = localStorage.getItem('lang')
		lang = lang ?? 'en'
		// required headers: Authorization, systemid, appId, lang
		config.headers['Authorization'] = `Bearer ${getToken()}`
		config.headers['systemid'] = userStore.appInfo.systemId
		config.headers['appId'] = userStore.appInfo.appId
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
		closeApiloading()

		ElMessage.error('The network request failed, please try again later')
		return Promise.reject(error instanceof Error ? error : new Error(String(error)))
	}
)

service.interceptors.response.use(
	(res: AxiosResponse<ApiResponseBody>) => {
		closeApiloading()

		const { errorCode, msg } = res.data

		TokenExpiration(errorCode ?? 0, msg ?? '')

		return res.data as unknown as AxiosResponse<ApiResponseBody>
	},
	(error: { response?: { data?: ApiResponseBody } }) => {
		closeApiloading()

		return error.response?.data ?? {}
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

const apiLoading = ref<LoadingInstance | undefined>()
const closeApiloading = (): void => {
	apiLoading.value?.close()
}
const openApiloading = () => {
	apiLoading.value = ElLoading.service({
		lock: true,
		text: 'Loading',
		background: 'rgba(0, 0, 0, 0.7)',
	})
}

export default service as ApiService
