import {
	RouteMeta,
	RouteRecordRaw,
	type NavigationGuardNext,
	type RouteLocationNormalized,
} from 'vue-router'
import type { FunctionalComponent } from 'vue'
import Main from '@/layout/MainLayout.vue'
import IconEpHomeFilled from '~icons/ep/home-filled'
import IconEpUserFilled from '~icons/ep/user-filled'
import IconEpGrid from '~icons/ep/grid'

export interface CustomRouteMeta extends RouteMeta {
	title?: string
	requiresAuth?: boolean
	isHeader?: boolean
	icon?: FunctionalComponent
	showTag?: boolean
	tagKey?: string
	hideBreadcrumb?: boolean
	index?: string
	// You can add more meta properties here based on your needs
}

export interface AppRouteRecordRaw extends Omit<RouteRecordRaw, 'meta' | 'children' | 'name'> {
	meta: CustomRouteMeta
	name: string
	children?: AppRouteRecordRaw[]
	hidden?: boolean
}

export const Routes = [
	{
		path: '/:pathMatch(.*)*',
		name: 'NotFound404',
		component: () => import('@/views/error/404.vue'),
		meta: {
			title: 'Page Not Found',
			requiresAuth: false,
		},
	},
	{
		path: '/403',
		name: 'Unauthorized403',
		component: () => import('@/views/error/403.vue'),
		meta: {
			title: 'Unauthorized Access',
			requiresAuth: false,
		},
	},
	{
		path: '/500',
		name: 'ServerError500',
		component: () => import('@/views/error/500.vue'),
		meta: {
			title: 'Server Error',
			requiresAuth: false,
		},
	},
	{
		path: '/login',
		name: 'Login',
		component: () => import('@/views/login/Login.vue'),
		meta: {
			title: 'Login',
			requiresAuth: false,
		},
	},
	{
		path: '/',
		name: 'Main',
		component: Main,
		// `/` alone has no page; send it to the Dashboard (old saved tabs use `/`). 中文：`/` 本身无页面，重定向到首页（旧标签路径为 `/`）。
		redirect: '/Dashboard',
		meta: {
			title: 'Main',
			requiresAuth: true,
		},
		beforeEnter: (
			_to: RouteLocationNormalized,
			_from: RouteLocationNormalized,
			next: NavigationGuardNext
		) => {
			// TODO: re-enable this menu-permission guard before release (disabled for localhost testing). 中文：上线前恢复菜单权限守卫（本地测试时已禁用）。
			// HACK: menu permissions
			// const authStore = useAuthStore()
			// await authStore.fetchMenu()
			// await useTabsStore().setFirstTag()

			// if (to.name === 'Dashboard') {
			// 	next()
			// 	return
			// }

			// if (authStore.menuPermissions.includes(to.name as string)) {
			// 	next()
			// } else {
			// 	next({ name: 'Dashboard', replace: true })
			// }

			next()
			return false
		},
		children: [
			{
				path: '/Dashboard',
				name: 'Dashboard',
				component: () => import('@/views/Dashboard/dashboardView.vue'),
				meta: {
					title: 'Home Page',
					requiresAuth: false,
					isHeader: true,
					index: '1',
					icon: IconEpHomeFilled,
				},
			},
			{
				path: '/User',
				name: 'User',
				component: () => import('@/views/User/userView.vue'),
				meta: {
					title: 'User Management',
					requiresAuth: true,
					isHeader: true,
					index: '2',
					icon: IconEpUserFilled,
				},
			},
			{
				path: '/Components',
				name: 'Components',
				component: () => import('@/views/Components/componentsView.vue'),
				meta: {
					title: 'Component Showcase',
					requiresAuth: true,
					isHeader: true,
					index: '3',
					icon: IconEpGrid,
				},
			},
		],
	},
]
