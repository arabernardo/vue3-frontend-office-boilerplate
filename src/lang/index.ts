import { createI18n } from 'vue-i18n'

import elementEnLocale from 'element-plus/es/locale/lang/en'
import elementZhLocale from 'element-plus/es/locale/lang/zh-cn'

import layoutEN from '@/layout/lang/en.ts'
import layoutCN from '@/layout/lang/zh-cn.ts'

import commonEN from '@/components/BaseFormDialog/lang/en'
import commonCN from '@/components/BaseFormDialog/lang/zh-cn'

import dashboardPageEN from '@/views/Dashboard/lang/en.ts'
import dashboardPageCN from '@/views/Dashboard/lang/zh-cn.ts'

import loginPageEN from '@/views/login/lang/en.ts'
import loginPageCN from '@/views/login/lang/zh-cn.ts'

const messages = {
	en: {
		...elementEnLocale,
		...layoutEN,
		...commonEN,
		...dashboardPageEN,
		...loginPageEN,
	},
	zhCn: {
		...elementZhLocale,
		...layoutCN,
		...commonCN,
		...dashboardPageCN,
		...loginPageCN,
	},
}

export default createI18n({
	legacy: false, // set to `true` if you want to use Vue 2 i18n features
	locale: localStorage.getItem('lang') ?? 'en',
	fallbackLocal: 'en',
	globalInjection: true,
	messages,
})
