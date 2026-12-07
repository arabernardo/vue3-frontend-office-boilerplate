import { useI18n } from 'vue-i18n'
import { ElNotification } from 'element-plus'
import type { RouteLocationNormalized } from 'vue-router'
import type { CustomRouteMeta } from '@/router/routes'

interface FormRuleInput {
	key: string
	type: string
	message: string
	trigger?: string | null
}

export default function useGlobalUtils() {
	const { t } = useI18n()
	const getTranslation = (str: string) => t(str)
	const clearObjects = (obj: Record<string, unknown>) => {
		for (const key in obj) {
			const value = obj[key]
			if (typeof value === 'string') obj[key] = ''
			else if (typeof value === 'object' && value !== null)
				clearObjects(value as Record<string, unknown>)
			else obj[key] = null
		}
	}
	const paginationTranslation = () => {
		return {
			itemsPerPage: t('pagination.itemsPerPage'),
			prev: t('pagination.prev'),
			next: t('pagination.next'),
			jumpTo: t('pagination.jumpTo'),
			page: t('pagination.page'),
		}
	}
	const lastVisitedPage = (route: RouteLocationNormalized) => {
		const meta = route.meta as CustomRouteMeta
		return {
			name: route.name != null ? String(route.name) : '',
			path: route.path,
			index: meta.index != null ? String(meta.index) : '',
		}
	}

	const errorNotification = (title: string, message: string) => {
		ElNotification.error({
			title: title,
			message: message,
			showClose: true,
			position: 'bottom-right',
		})
	}

	const setRules = (rules: FormRuleInput[]) => {
		const _rules: Record<string, unknown[]> = {}
		if (!rules || rules.length === 0) errorNotification('Error', 'Please set your form rules!')
		rules.forEach((rule) => {
			Object.assign(_rules, {
				[rule.key]: [
					{
						type: rule.type,
						required: true,
						message: rule.message,
						trigger: rule.trigger ?? null,
					},
				],
			})
		})
		return _rules
	}

	return {
		setRules,
		paginationTranslation,
		getTranslation,
		lastVisitedPage,
		clearObjects,
	}
}
