export interface EventMap {
	lc_onIframeLeave: (p?: unknown) => void
	lc_onIframeEnter: (p?: unknown) => void
}

// export type EventConfig<Events extends EventMap> = {
//   [E in Events as E["eventName"]]: (data: Omit<E, "eventName">) => void;
// }
export type EventKey = keyof EventMap
export interface Listener<K extends EventKey> {
	type: K
	callback(...params: Parameters<EventMap[K]>): void
}

export class EeventManager {
	listeners: Listener<EventKey>[] = []
	constructor() {}

	subscribe<K extends EventKey>(eventType: K, callback: EventMap[K]) {
		// 生命周期事件，如果多次注册需要清楚上一次注册的函数
		this.clearAll(eventType)
		this.listeners.push({
			type: eventType,
			callback,
		})
	}

	unsubscribe<K extends EventKey>(eventType: K, callback: EventMap[K]) {
		const index = this.listeners.findIndex((el) => el.type == eventType && el.callback == callback)
		if (index >= 0) {
			this.listeners.splice(index, 1)
		}
	}

	clearAll(eventType: EventKey) {
		this.listeners = this.listeners.filter((el) => el.type != eventType)
	}
	notify<K extends EventKey>(eventType: K, data: Parameters<EventMap[K]>[0]) {
		this.listeners
			.filter((el) => el.type == eventType)
			.forEach((lis) => {
				lis.callback(data)
			})
	}
}
export const appEvents = new EeventManager()
