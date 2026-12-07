import { createRouter, createWebHistory } from 'vue-router'
import { Routes } from './routes'
import { useUserStore } from '@/stores/index'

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

const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes: Routes,
})

router.beforeEach((to) => {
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
	if (import.meta.env.VITE_ENABLE_AUTHENTICATION === 'false') {
		return true
	}

	const _useUserStore = useUserStore()

	const OMS_TOKEN = sessionStorage.getItem('OMS_TOKEN') ?? ''
	const OMS_AUTHRIZATION = parseOmsAuthorization()

	_useUserStore.updateUserInfo({ userName: OMS_AUTHRIZATION.username ?? '', token: OMS_TOKEN })

	const isAuthenticated = Boolean(OMS_TOKEN && OMS_AUTHRIZATION.username)

	// Check omsAccessOnly before allowing access to Login
	if (_useUserStore.omsAccessOnly && to.name === 'Login') {
		return { name: 'Unauthorized403' }
	}

	if (
		to.meta.requiresAuth &&
		!isAuthenticated &&
		to.name !== 'Login' &&
		to.name !== 'Unauthorized403'
	) {
		// Redirect based on omsAccessOnly flag
		if (_useUserStore.omsAccessOnly) {
			return { name: 'Unauthorized403' }
		}
		return { name: 'Login' }
	}

	if (isAuthenticated && (to.name === 'Login' || to.name === 'Main')) return { name: 'Dashboard' }
})

router.afterEach(() => {})

export default router
