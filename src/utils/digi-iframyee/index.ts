import { Iframyee, iframyee } from './iframyee'
import { onIframeEnter, onIframeLeave } from './lifecycle'
export * from './iframyee'
export * from './lifecycle'
export * from './query'

declare global {
	interface Window {
		iframyee: Iframyee

		onIframeEnter: (fn: () => void) => void

		onIframeLeave: (fn: () => void) => void
	}
}
if (window) {
	/**
	 * @type {Iframyee}
	 */
	window.iframyee = iframyee
	/**
	 * @param {function(): void} fn
	 * @returns {void}
	 */
	window.onIframeEnter = onIframeEnter
	/**
	 * @param {function(): void} fn
	 * @returns {void}
	 */
	window.onIframeLeave = onIframeLeave
	const script = document.getElementById('digi-iframyee')
	const key = script?.getAttribute('secret-key') as string
	iframyee.setSecretKey(key)
} else {
	console.error('请在window环境中引入')
}
