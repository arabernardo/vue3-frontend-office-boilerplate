/* eslint-disable prefer-const */
export const OMS_TOKEN_PARAM_KEY = 'OMS_TOKEN'
const getSearchParamToken = () => {
	const url = new URL(window.location.href)
	const token = url.searchParams.get(OMS_TOKEN_PARAM_KEY) || ''
	return token
}
const getSearchParams = () => {
	const url = new URL(window.location.href)
	let rolesStr = url.searchParams.get('roles')
	let roles: string[] = []
	if (rolesStr) {
		roles = rolesStr.split(',')
	}
	const userId = url.searchParams.get('userId')
	const systemId = url.searchParams.get('systemId')
	const systemIdentity = url.searchParams.get('systemIdentity')
	const username = url.searchParams.get('username')
	const productId = url.searchParams.get('productId')
	const appId = url.searchParams.get('appId')
	if (
		!!userId &&
		!!systemId &&
		!!systemIdentity &&
		!!rolesStr &&
		!!username &&
		!!productId &&
		!!appId
	) {
		return {
			roles,
			userId,
			systemId,
			systemIdentity,
			username,
			productId,
			appId,
		}
	} else {
		return false
	}
}
export const OMS_AUTHRIZATION = 'OMS_AUTHRIZATION'
type OMSSearchParams = ReturnType<typeof getSearchParams>
export const getOMSinfo = (): OMSSearchParams => {
	const params = getSearchParams()
	// 如果当前路由中还有项目OMS信息就继续从路由中获取，如果没有则从缓存中获取
	if (params) {
		window.sessionStorage.setItem(OMS_AUTHRIZATION, JSON.stringify(params))
		return params
	} else {
		const info = window.sessionStorage.getItem(OMS_AUTHRIZATION)
		return JSON.parse(info || '{}') as OMSSearchParams
	}
}

/**
 * 首次引入SDK需要全局调用改函数，将Oms的信息存入sessionStorage
 */
export function loadOMS() {
	const params = getSearchParams()
	if (params) {
		window.sessionStorage.setItem(OMS_AUTHRIZATION, JSON.stringify(params))
	}
	const token = getSearchParamToken()
	if (token) {
		window.sessionStorage.setItem(OMS_TOKEN_PARAM_KEY, token)
	}
}

export function getToken() {
	return window.sessionStorage.getItem(OMS_TOKEN_PARAM_KEY)
}
