/// <reference types="vite/client" />

declare module '*.vue' {
	import type { DefineComponent } from 'vue'
	const component: DefineComponent<object, object, unknown>
	export default component
}

interface ImportMetaEnv {
	readonly VITE_APP_TITLE: string
	readonly VITE_STORAGE_KEY: string
	readonly VITE_BASE_API: string
	readonly VITE_BASE_API_HOST: string
	readonly VITE_PORT?: string
	readonly VITE_OMS_BASE_API?: string
	readonly VITE_OMS_BASE_API_HOST?: string
	readonly VITE_API_DOMAIN?: string
	readonly VITE_OMS_BASE_API_MODULE_PATH?: string
	readonly VITE_ENABLE_AUTHENTICATION?: string
	readonly VITE_USE_MOCK?: string
	readonly VITE_RSA_PUBLIC_KEY?: string
	readonly VITE_SENTRY_DSN?: string
	// more env variables...
}

interface ImportMeta {
	readonly env: ImportMetaEnv
}
