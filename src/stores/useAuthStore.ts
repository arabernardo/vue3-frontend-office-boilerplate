import { defineStore } from 'pinia'
import { getOMSinfo, getToken } from '@/utils/digi-iframyee'
import { getMenu } from '@/layout/api'
import type { ApiResponse } from '~/api'
import type { LoginResult } from '@/views/login/api'
import { resetAllStores, STORE_STORAGE_KEYS } from '@/stores/resetStores'

export interface UserInfo {
	userName: string
	token: string
	role: string[]
}

interface UserProfile {
	lastLoginIp?: string
	lastLoginDate?: string
	loginTimes?: number
}

interface SysRoleEx {
	appId: string
	roleName: string
}

interface MenuPermissionItem {
	permission?: string
	children?: MenuPermissionItem[]
}

interface MenuQueryData {
	menuInfos?: MenuPermissionItem[]
	permissions?: string[]
	userInfo?: UserProfile
	sysRoleExes?: SysRoleEx[]
}

const createEmptyUserProfile = (): UserProfile => ({})

/** Session, user profile and permissions. 中文：会话、用户资料与权限。 */
export const useAuthStore = defineStore('auth', {
	state: () => ({
		omsAccessOnly: false, // change to TRUE if app will be accessed only through OMS
		userInfo: {
			userName: '',
			token: '',
			role: [] as string[],
		} satisfies UserInfo,
		appInfo: {
			systemId: '',
			appId: '',
		},
		user: createEmptyUserProfile(),
		menuPermissions: [] as string[],
		permissions: [] as string[],
		dataPermission: [] as unknown[],
	}),
	getters: {
		getUserInfo: (state) => state.userInfo,
		getLastLoginIp: (state) => state.user.lastLoginIp,
		getLastLoginTime: (state) => state.user.lastLoginDate,
		getLoginFrequency: (state) => state.user.loginTimes,
		getUserRole: (state) => state.userInfo.role,
		getDataPermission: (state) => state.dataPermission,
	},
	actions: {
		/** Start a session from a successful gliLogin result. 中文：根据 gliLogin 成功结果建立会话。 */
		login(result: LoginResult): void {
			sessionStorage.setItem('gliLogin', 'true')
			sessionStorage.setItem('OMS_TOKEN', result.token)
			sessionStorage.setItem('OMS_AUTHRIZATION', JSON.stringify({ username: result.username }))

			this.updateUserInfo({ userName: result.username, token: result.token })
			this.permissions = result.permissions ?? []
		},
		extractUserRole(data: SysRoleEx[] | undefined, appId: string): string[] {
			if (!data) return []

			const selected = data.filter((item) => item.appId == appId)
			return selected.map((item) => item.roleName)
		},
		async fetchMenu() {
			const omsInfo:
				| false
				| {
						roles: string[]
						userId: string
						systemId: string
						systemIdentity: string
						username: string
						productId: string
						appId: string
				  } = getOMSinfo()

			if (omsInfo) {
				const payload = {
					auth: `Bearer ${getToken()}`,
					systemId: omsInfo.systemId,
				}

				this.appInfo = {
					systemId: omsInfo.systemId,
					appId: omsInfo.appId,
				}

				const response = (await getMenu(payload)) as ApiResponse<MenuQueryData>
				const data = response.data

				if (!data?.menuInfos) {
					resetAllStores()
					return
				}

				localStorage.removeItem(STORE_STORAGE_KEYS.TAGS)

				this.menuPermissions = this.extractPermissions(data.menuInfos ?? [])
				this.permissions = data.permissions ?? []
				this.user = data.userInfo ?? {}

				this.updateUserInfo({
					userName: this.userInfo.userName,
					token: this.userInfo.token,
					role: this.extractUserRole(data.sysRoleExes, omsInfo.appId || ''),
				})
			}
		},
		extractPermissions(data: MenuPermissionItem[]): string[] {
			const permissions: string[] = []

			const processMenu = (menuItems: MenuPermissionItem[]): void => {
				menuItems.forEach((item) => {
					if (item.permission) {
						permissions.push(item.permission)
					}
					if (item.children && item.children.length > 0) {
						processMenu(item.children)
					}
				})
			}

			processMenu(data)

			return permissions
		},
		updateUserInfo(data: Partial<UserInfo> & Pick<UserInfo, 'userName' | 'token'>) {
			this.userInfo = {
				...this.userInfo,
				...data,
				role: data.role ?? this.userInfo.role,
			}
		},
	},
	persist: {
		key: STORE_STORAGE_KEYS.AUTH,
		storage: localStorage,
		// Never persist userInfo/token; router restores it from sessionStorage. 中文：不持久化 userInfo/token，由路由从 sessionStorage 恢复。
		// TODO: drop 'permissions' once fetchMenu runs on load (route guard in routes.ts). 中文：路由守卫启用 fetchMenu 后移除 'permissions'。
		pick: ['permissions'],
	},
})
