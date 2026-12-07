<template>
	<RouterView />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useUserStore } from './stores'
import { useI18n } from 'vue-i18n'

const userStore = useUserStore()
const { locale } = useI18n()

// Function to apply language to iframe
const applyLanguageToIframe = (language: string, localeValue: string) => {
	console.log('Applying language to iframe:', language, localeValue)

	// Update the i18n locale
	if (localeValue === 'zh-CN' || localeValue === 'zhCn') {
		locale.value = 'zhCn'
		localStorage.setItem('lang', 'zhCn')
	} else {
		locale.value = 'en'
		localStorage.setItem('lang', 'en')
	}

	// You can add additional iframe-specific logic here if needed
	// For example, if you need to communicate with parent window or other iframes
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
	console.log('Iframe received message:', event.data)

	if (isLanguageUpdateMessage(event.data)) {
		const { language, locale: localeValue, timestamp } = event.data

		console.log('Language update received:', language)
		console.log('Locale update received:', localeValue)
		console.log('language update time:', timestamp)
		// Apply the language to your iframe
		applyLanguageToIframe(language, localeValue)
	}
})

onMounted(() => {
	console.log('app--onMounted')
	// Clean up any corrupted tab data after app is mounted
	userStore.cleanupTagList()

	// Debug logging in development
	if (import.meta.env.DEV) {
		// Periodic cleanup check in development to catch undefined tabs
		setInterval(() => {
			const hasInvalidTabs = userStore.tagList.some(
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
				userStore.cleanupTagList()
			}
		}, 5000) // Check every 5 seconds in development
	}
})

onMounted(() => {
	console.log('app--onMounted')
})
</script>
