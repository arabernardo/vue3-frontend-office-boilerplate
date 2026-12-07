import { EeventManager, EventKey } from './event-manager'

interface IframeMessagePayload {
	method?: string
	params?: unknown
}

const isIframeMessagePayload = (value: unknown): value is IframeMessagePayload => {
	return typeof value === 'object' && value !== null
}

const events = new EeventManager()
class Lifecyle {
	private isSetted = false
	mount() {
		if (window.parent) {
			if (this.isSetted) {
				return
			}
			this.isSetted = true
			window.addEventListener('message', (event) => {
				if (!isIframeMessagePayload(event.data)) return

				const data = event.data
				// 只监听生命周期消息的通信
				if (String(data.method ?? '').startsWith('lc_')) {
					// 主应用内部出现异常
					events.notify(data.method as EventKey, data.params ?? {})
				}
			})
		} else {
			throw new Error('系统异常：无法找到window.parent')
		}
	}
}
const lifecycle = new Lifecyle()
export const onIframeEnter = (fn: () => void) => {
	lifecycle.mount()
	events.subscribe('lc_onIframeEnter', fn)
}
export const onIframeLeave = (fn: () => void) => {
	lifecycle.mount()
	events.subscribe('lc_onIframeLeave', fn)
}
