import { RouteLocationRaw } from 'vue-router'
// import { EeventManager, EventKey, EventMap } from './event-manager'
import { EventMap } from './event-manager'
import { getOMSinfo, loadOMS, getToken } from './query'

export type IframyeEventsMap = EventMap
export const languages = {
	'zh-cn': '简体中文',
	en: 'English',
}

export const sizes = {
	small: 'app.size.small',
	default: 'app.size.default',
	large: 'app.size.large',
}
export interface DefaulSysInfo {
	locale: keyof typeof languages
	theme?: 'light' | 'dark'
	size?: keyof typeof sizes
	isLocked: boolean
}
export interface MessageRouterEvent {
	method: 'push' | 'replace'
	to: RouteLocationRaw
}
export interface MessageUserinfo {
	permissions: Record<string, boolean>
	roles: string[]
	userInfo: Record<string, unknown>
}

export interface AuthInfo {
	token: string // Token
	productLine: string // 产品线标识
	system: string // 系统标识
}
/**
 * get_ 开头，表示获取信息
 * do_ 开头，表示调用主系统事件
 * lc_ 开头，表示生命周期事件
 */
interface IframeMessagePayload {
	method?: string
	error?: boolean
	result?: unknown
	params?: unknown
}

const isIframeMessagePayload = (value: unknown): value is IframeMessagePayload => {
	return typeof value === 'object' && value !== null
}

export interface MessageEventsMap {
	// get_Token(): string
	get_Auth_Info(): AuthInfo
	get_User_Info(): MessageUserinfo
	get_SYS_Info(): DefaulSysInfo
	do_Router(data: MessageRouterEvent): void
	do_Logout(): void
	do_Set_SecretKey(key: string): void
	do_Set_Language(lang: DefaulSysInfo['locale']): void
	do_Set_Theme(mode: DefaulSysInfo['theme']): void
	do_Set_Size(size: DefaulSysInfo['size']): void
}
export class Iframyee {
	secretKey?: string
	getOMSinfo!: typeof getOMSinfo
	loadOMS!: typeof loadOMS
	getToken!: typeof getToken
	setSecretKey(key: string) {
		this.secretKey = key
	}
	getAuthInfo() {
		return this.emit('get_Auth_Info')
	}
	// getToken() {
	//   return this.emit('get_Token')
	// }
	getUserInfo() {
		return this.emit('get_User_Info')
	}
	getSystemInfo() {
		return this.emit('get_SYS_Info')
	}
	switchLanguage(lang: DefaulSysInfo['locale']) {
		return this.emit('do_Set_Language', lang)
	}
	switchSize(size: DefaulSysInfo['size']) {
		return this.emit('do_Set_Size', size)
	}
	switchTheme(theme: DefaulSysInfo['theme']) {
		return this.emit('do_Set_Theme', theme)
	}
	doLogout() {
		return this.emit('do_Logout')
	}
	$router = {
		push: (params: RouteLocationRaw) => {
			return this.emit('do_Router', {
				method: 'push',
				to: params,
			})
		},
		replace: (params: RouteLocationRaw) => {
			return this.emit('do_Router', {
				method: 'replace',
				to: params,
			})
		},
	}
	private emit<T extends keyof MessageEventsMap>(method: T, params = {}) {
		return new Promise((resolve, reject) => {
			if (window.self == window.top) {
				reject(new Error('请在Iframe中使用。'))
				return
			}
			const fn = (event: MessageEvent) => {
				if (!isIframeMessagePayload(event.data)) return

				const data = event.data
				// 过滤来自生命周期事件的监听
				if (!String(data.method ?? '').startsWith('lc_')) {
					// 主应用内部出现异常
					if (data.error) {
						const reason = data.result
						reject(reason instanceof Error ? reason : new Error(String(reason)))
						return
					}
					window.removeEventListener('message', fn)
					resolve(data.result)
					return
				}
			}
			window.addEventListener('message', fn)
			window.parent.postMessage(
				{
					method: method,
					params,
				},
				'*'
			)
		})
	}
}
Iframyee.prototype.getOMSinfo = getOMSinfo
Iframyee.prototype.loadOMS = loadOMS
Iframyee.prototype.getToken = getToken
export const iframyee = new Iframyee()
