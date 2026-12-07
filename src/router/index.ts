import { createRouter, createWebHistory } from 'vue-router'
import { Routes } from './routes'
import { useAuthStore } from '@/stores'
import { ElMessage } from 'element-plus'
import i18n from '@/lang'

interface OmsAuthorization {
	username?: string
}

const parseOmsAuthorization = (): OmsAuthorization => {
	const raw = sessionStorage.getItem('OMS_AUTHRIZATION')
	if (!raw) return {}

	try {
		const parsed: unknown = JSON.parse(raw)
		if (parsed && typeof parsed === 'object' && 'username' in parsed) {
			const username = (parsed as { username?: unknown }).username
			return { username: typeof username === 'string' ? username : undefined }
		}
	} catch {
		return {}
	}

	return {}
}

/** False only when auth is disabled for local testing. 中文：仅本地测试关闭认证时为 false。 */
export const isAuthEnabled = import.meta.env.VITE_ENABLE_AUTHENTICATION !== 'false'

/** True when sessionStorage still holds a token and username. 中文：sessionStorage 中仍有令牌和用户名时为 true。 */
export const hasValidSession = (): boolean =>
	Boolean(sessionStorage.getItem('OMS_TOKEN') && parseOmsAuthorization().username)

export const showSessionExpired = (): void => {
	ElMessage({ type: 'error', message: i18n.global.t('Layout.SessionExpired'), grouping: true })
}

const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes: Routes,
})

router.beforeEach((to, from) => {
	const title = typeof to.meta.title === 'string' ? to.meta.title : ''
	document.title = `${title} - DIGIPLUS`

	/**
	 * !!! IMPORTANT !!!
	 * If authentication is disabled then allow access to all routes
	 * This is useful for development purposes
	 *
	 * ? How to use: create a """.env.local""" file and set VITE_ENABLE_AUTHENTICATION=false
	 *
	 * .env.local file is ignored by git, so you can safely commit it to the repository
	 *
	 * ! WARNING: DO NOT COMMIT THE .env.local FILE TO THE REPOSITORY
	 * ! WARNING: DO NOT COMMIT THE .env FILE WITH VITE_ENABLE_AUTHENTICATION=false
	 */
	const authStore = useAuthStore()

	// Restore display info on reload, even with auth off. 中文：刷新后恢复用户信息（即使关闭鉴权）。
	const OMS_TOKEN = sessionStorage.getItem('OMS_TOKEN') ?? ''
	const OMS_AUTHRIZATION = parseOmsAuthorization()

	authStore.updateUserInfo({ userName: OMS_AUTHRIZATION.username ?? '', token: OMS_TOKEN })

	if (!isAuthEnabled) {
		return true
	}

	const isAuthenticated = hasValidSession()

	// Check omsAccessOnly before allowing access to Login
	if (authStore.omsAccessOnly && to.name === 'Login') {
		return { name: 'Unauthorized403' }
	}

	if (
		to.meta.requiresAuth &&
		!isAuthenticated &&
		to.name !== 'Login' &&
		to.name !== 'Unauthorized403'
	) {
		// Session was lost while inside the app (not a first visit). 中文：在应用内会话丢失（非首次访问）。
		if (from.meta.requiresAuth) showSessionExpired()

		// Redirect based on omsAccessOnly flag
		if (authStore.omsAccessOnly) {
			return { name: 'Unauthorized403' }
		}
		return { name: 'Login' }
	}

	if (isAuthenticated && (to.name === 'Login' || to.name === 'Main')) return { name: 'Dashboard' }
})

export default router
