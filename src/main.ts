import 'element-plus/dist/index.css'
import '@/assets/styles/index.scss'

import i18n from '@/lang'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { hasPermission } from '@/directives/index'

import { loadOMS } from '@/utils/digi-iframyee/index.ts'
loadOMS()

import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(createPinia().use(piniaPluginPersistedstate))
app.use(i18n)
app.use(router)

app.directive('has', hasPermission)

// Unhandled errors: log for developers, show users the 500 page instead of a broken screen. 中文：未处理错误：为开发者记录日志，并向用户展示 500 页面而非损坏的页面。
const showServerErrorPage = (): void => {
	if (router.currentRoute.value.name === 'ServerError500') return
	void router.replace({ name: 'ServerError500' })
}

app.config.errorHandler = (err, _instance, info) => {
	console.error('Unhandled error:', info, err)
	showServerErrorPage()
}

// Navigation failures, e.g. a lazy page chunk that fails to load after a deploy. 中文：导航失败，例如发布后懒加载页面分块加载失败。
router.onError((err) => {
	console.error('Navigation error:', err)
	showServerErrorPage()
})

// Error tracking: only when a DSN is configured; loaded lazily so builds without it stay lean.
// Sentry wraps the errorHandler above, so the 500-page redirect still runs.
// 中文：错误监控：仅在配置 DSN 时启用并懒加载；Sentry 会包装上面的 errorHandler，500 跳转仍然有效。
const sentryDsn = import.meta.env.VITE_SENTRY_DSN
if (sentryDsn) {
	void import('@sentry/vue').then((Sentry) => {
		Sentry.init({
			app,
			dsn: sentryDsn,
			environment: import.meta.env.MODE,
			integrations: [Sentry.browserTracingIntegration({ router })],
			tracesSampleRate: 0.1,
		})
	})
}

app.mount('#app')
