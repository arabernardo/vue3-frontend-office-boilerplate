<template>
	<el-config-provider :locale="elementLocale">
		<RouterView />
	</el-config-provider>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useTabsStore } from '@/stores'
import { useI18n } from 'vue-i18n'
import { isAllowedOrigin } from '@/utils/origin'
import elementEn from 'element-plus/es/locale/lang/en'
import elementZhCn from 'element-plus/es/locale/lang/zh-cn'

const tabsStore = useTabsStore()
const { locale } = useI18n()

// Element Plus built-in text (pagination, empty states, pickers) follows the app language. 中文：Element Plus 内置文案跟随应用语言。
const elementLocale = computed(() => (locale.value === 'zhCn' ? elementZhCn : elementEn))

// Function to apply language to iframe
const applyLanguageToIframe = (language: string, localeValue: string) => {
	// Update the i18n locale
	if (localeValue === 'zh-CN' || localeValue === 'zhCn') {
		locale.value = 'zhCn'
		localStorage.setItem('lang', 'zhCn')
	} else {
		locale.value = 'en'
		localStorage.setItem('lang', 'en')
	}
}

interface LanguageUpdateMessage {
	type: 'LANGUAGE_UPDATE'
	language: string
	locale: string
	timestamp?: unknown
}

const isLanguageUpdateMessage = (data: unknown): data is LanguageUpdateMessage =>
	typeof data === 'object' &&
	data !== null &&
	'type' in data &&
	(data as LanguageUpdateMessage).type === 'LANGUAGE_UPDATE' &&
	typeof (data as LanguageUpdateMessage).language === 'string' &&
	typeof (data as LanguageUpdateMessage).locale === 'string'

// Message listener for iframe communication
window.addEventListener('message', (event: MessageEvent<unknown>) => {
	if (!isAllowedOrigin(event.origin)) return

	if (isLanguageUpdateMessage(event.data)) {
		const { language, locale: localeValue } = event.data

		// Apply the language to your iframe
		applyLanguageToIframe(language, localeValue)
	}
})

onMounted(() => {
	// Clean up any corrupted tab data after app is mounted
	tabsStore.cleanupTagList()

	// Debug logging in development
	if (import.meta.env.DEV) {
		// Periodic cleanup check in development to catch undefined tabs
		setInterval(() => {
			const hasInvalidTabs = tabsStore.tagList.some(
				(tag) =>
					!tag ||
					typeof tag !== 'object' ||
					!tag.name ||
					!tag.path ||
					!tag.fullName ||
					!tag.index ||
					tag.name === undefined ||
					tag.path === undefined ||
					tag.fullName === undefined ||
					tag.index === undefined
			)

			if (hasInvalidTabs) {
				console.warn('🚨 Invalid tabs detected, running cleanup...')
				tabsStore.cleanupTagList()
			}
		}, 5000) // Check every 5 seconds in development
	}
})
</script>
