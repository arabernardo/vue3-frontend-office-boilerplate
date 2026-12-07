import {
	RouteMeta,
	RouteRecordRaw,
	type NavigationGuardNext,
	type RouteLocationNormalized,
} from 'vue-router'
import type { FunctionalComponent } from 'vue'
import Main from '@/layout/MainLayout.vue'
import IconEpHomeFilled from '~icons/ep/home-filled'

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
		redirect: '/Dashboard',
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
		meta: {
			title: 'Main',
			requiresAuth: true,
		},
		beforeEnter: (
			_to: RouteLocationNormalized,
			_from: RouteLocationNormalized,
			next: NavigationGuardNext
		) => {
			// HACK: menu permissions
			// const userStore = useUserStore()
			// await userStore.fetchMenu()
			// await userStore.setFirstTag()

			// if (to.name === 'Dashboard') {
			// 	next()
			// 	return
			// }

			// if (userStore.menuPermissions.includes(to.name as string)) {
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
					requiresAuth: true,
					isHeader: true,
					index: '1',
					icon: IconEpHomeFilled,
				},
			},
		],
	},
]
