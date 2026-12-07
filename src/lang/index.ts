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

import errorPageEN from '@/views/error/lang/en.ts'
import errorPageCN from '@/views/error/lang/zh-cn.ts'

import userPageEN from '@/views/User/lang/en.ts'
import userPageCN from '@/views/User/lang/zh-cn.ts'

import componentsPageEN from '@/views/Components/lang/en.ts'
import componentsPageCN from '@/views/Components/lang/zh-cn.ts'

const messages = {
	en: {
		...elementEnLocale,
		...layoutEN,
		...commonEN,
		...dashboardPageEN,
		...loginPageEN,
		...errorPageEN,
		...userPageEN,
		...componentsPageEN,
	},
	zhCn: {
		...elementZhLocale,
		...layoutCN,
		...commonCN,
		...dashboardPageCN,
		...loginPageCN,
		...errorPageCN,
		...userPageCN,
		...componentsPageCN,
	},
}

export default createI18n({
	legacy: false, // set to `true` if you want to use Vue 2 i18n features
	locale: localStorage.getItem('lang') ?? 'en',
	fallbackLocale: 'en',
	globalInjection: true,
	messages,
})
