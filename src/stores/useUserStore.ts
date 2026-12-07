import { defineStore } from 'pinia'
import { nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { getOMSinfo, getToken } from '@/utils/digi-iframyee'
import { getMenu } from '@/layout/api'

const router = useRouter()

export interface Tags {
	path: string
	name: string
	fullName: string
	index: string
	active?: boolean
	id?: string
	timestamp: number
	specificTab?: string
	data?: unknown
}

export interface Page {
	name: string
	path: string
	index: string
}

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

interface MenuApiResponse {
	data?: MenuQueryData
}

interface LoginPayload {
	username: string
}

function isTagsArray(value: unknown): value is Tags[] {
	return (
		Array.isArray(value) &&
		value.every(
			(tag): tag is Tags =>
				typeof tag === 'object' &&
				tag !== null &&
				typeof (tag as Tags).name === 'string' &&
				typeof (tag as Tags).path === 'string'
		)
	)
}

function createEmptyUserProfile(): UserProfile {
	return {}
}

function loadTagListFromStorage(): Tags[] {
	try {
		const stored = localStorage.getItem('TAG_LIST')
		if (!stored) return []

		const parsed: unknown = JSON.parse(stored)
		if (isTagsArray(parsed)) {
			return parsed
		}
		localStorage.removeItem('TAG_LIST')
		return []
	} catch (error) {
		console.error('Error parsing TAG_LIST from localStorage:', error)
		localStorage.removeItem('TAG_LIST')
		return []
	}
}

// interface Options {
// 	label: string
// 	value: string | number | boolean
// 	code?: string
// }

export const useUserStore = defineStore('useUserStore', {
	state: () => ({
		darkSwitch: false,
		omsAccessOnly: false, // change to TRUE if app will be accessed only through OMS
		userInfo: {
			userName: '',
			token: '',
			role: [] as string[],
		} satisfies UserInfo,
		menu: {
			list: [{}],
			index: '1',
			isCollapse: false,
		},
		appInfo: {
			systemId: '',
			appId: '',
		},
		user: createEmptyUserProfile(),
		tagList: loadTagListFromStorage(),
		homeTag: {
			name: 'Dashboard',
			fullName: 'Home Page',
			path: '/',
			index: '1',
			active: true,
			timestamp: Date.now(),
		},
		activeTab: '',
		lastVisitedPage: {},
		maxTags: 10,
		menuPermissions: [] as string[],
		permissions: [] as string[],
		dataPermission: [] as unknown[],
		pendingSummary: {
			assigned: 0,
			issued: 0,
			needAssign: 0,
		},
	}),
	getters: {
		getUserInfo: (state) => state.userInfo,
		getMenuCollapse: (state) => state.menu.isCollapse,
		getMenuIndex: (state) => state.menu.index,
		getDarkSwitch: (state) => state.darkSwitch,
		getTagList: (state) => state.tagList,
		getLastVisitedPage: (state) => state.lastVisitedPage,
		getActiveTab: (state) => state.activeTab,
		getLastLoginIp: (state) => state.user.lastLoginIp,
		getLastLoginTime: (state) => state.user.lastLoginDate,
		getLoginFrequency: (state) => state.user.loginTimes,
		getUserRole: (state) => state.userInfo.role,
		getDataPermission: (state) => state.dataPermission,
	},
	actions: {
		login(payload: LoginPayload) {
			try {
				this.userInfo = {
					userName: payload.username,
					token: '1234567',
					role: [],
				}

				sessionStorage.setItem('gliLogin', 'true')
				sessionStorage.setItem('OMS_TOKEN', this.userInfo.token)
				sessionStorage.setItem(
					'OMS_AUTHRIZATION',
					JSON.stringify({
						username: this.userInfo.userName,
					})
				)

				this.updateUserInfo(this.userInfo)
			} catch (e) {
				console.log(e)
			}
		},
		extractUserRole(data: SysRoleEx[] | undefined, appId: string): string[] {
			if (!data) return []

			const selected = data.filter((item) => item.appId == appId)
			return selected.map((item) => item.roleName)
		},
		async fetchMenu() {
			console.log('fetchMenu', 'here')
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

				const response = (await getMenu(payload)) as MenuApiResponse
				const data = response.data

				if (!data?.menuInfos) {
					this.resetStore()
					void router.push({ path: '/403' })
					// await this.fetchMenu()
					return
				}

				localStorage.removeItem('TAG_LIST')

				this.menuPermissions = this.extractPermissions(data.menuInfos ?? [])
				this.permissions = data.permissions ?? []
				this.user = data.userInfo ?? {}

				const role = this.userInfo.role
				console.log(role, '---role')

				const params = {
					userName: this.userInfo.userName,
					token: this.userInfo.token,
					role: this.extractUserRole(data.sysRoleExes, omsInfo.appId || ''),
				}

				this.updateUserInfo(params)

				// let permissionPayload = {
				// 	accountId: omsInfo.userId,
				// 	systemId: omsInfo.appId,
				// 	businessId: omsInfo.systemId
				// }

				// /** configure data permissions */
				// const permissionRes: any = await getDataPermission(permissionPayload)

				// if (permissionRes.code === 200) {
				// 	this.dataPermission = permissionRes.data
				// }

				// console.log(this.menuPermissions, this.permissions, this.dataPermission)
			}
		},
		changeCollapse(value: boolean) {
			this.menu.isCollapse = value

			void nextTick(() => {
				setTimeout(() => {
					const MainViewList = Array.from(document.querySelectorAll('.MainView'))
					const mainEenu = document.querySelector('.main-menu') as HTMLElement
					MainViewList.forEach((element) => {
						if (element && mainEenu)
							(element as HTMLElement).style.width = `calc(100vw - ${mainEenu.offsetWidth + 40}px)`
					})
				}, 200)
			})
		},
		changeMenuIndex(value: string) {
			this.menu.index = value
		},
		checkAccessType() {
			if (this.omsAccessOnly) {
				void router.push({ name: 'Unauthorized403', replace: true })
			} else {
				void router.push({ name: 'Login' })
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
		changeDarkSwitch(value: boolean) {
			this.darkSwitch = value
		},
		setTagList(tag: Tags) {
			// Critical check before adding new tab
			this.criticalTabCheck()

			let exist = false
			if (this.tagList.length) {
				// Remove any duplicate tabs first
				this.tagList = this.tagList.filter((existingTag, index, arr) => {
					// Keep only the first occurrence of each unique tab
					const firstIndex = arr.findIndex(
						(t) => t.name === existingTag.name || t.path === existingTag.path
					)
					return index === firstIndex
				})

				this.tagList.forEach((existingTag, index) => {
					if (existingTag.name === tag.name || existingTag.path === tag.path) {
						exist = true
						this.tagList[index].active = true
						this.tagList[index] = { ...this.tagList[index], ...tag, active: true }
					} else {
						this.tagList[index].active = false
					}
				})
			}
			if (!exist) {
				tag.active = true
				this.tagList.push(tag)
			}
			localStorage.setItem('TAG_LIST', JSON.stringify(this.tagList))
		},
		setTagListBulk(tagList: Tags[]) {
			// Critical check before updating tag list
			this.criticalTabCheck()

			// Validate the new tag list
			const validTags = tagList.filter(
				(tag) => tag && typeof tag === 'object' && tag.name && tag.path && tag.fullName && tag.index
			)

			if (validTags.length !== tagList.length) {
				console.warn('Some invalid tags were filtered out during bulk update')
			}

			// Update the entire tag list
			this.tagList = validTags
			localStorage.setItem('TAG_LIST', JSON.stringify(this.tagList))
		},
		deleteTagList(tag: Tags) {
			// Critical check before deleting tab
			this.criticalTabCheck()

			if (this.tagList.length === 1 && this.tagList[0].name === 'Dashboard') {
				return
			}
			const targetIndex = this.tagList.findIndex((t) => t.name === tag.name)
			if (targetIndex > -1) {
				this.tagList.splice(targetIndex, 1)
			}
			if (this.tagList.length === 0) {
				// console.log(router)
				const path = '/'
				this.tagList.push(this.homeTag)
				this.activeTab = 'Dashboard'
				// console.log('tag',path)
				void router.push({ path: path })
			} else {
				let targetTag = null
				if (tag.active) {
					if (targetIndex - 1 < 0) {
						targetTag = this.tagList[targetIndex]
					} else {
						targetTag = this.tagList[targetIndex - 1]
					}
				}
				if (targetTag != null) {
					targetTag.active = true
					// router.push({ path: targetTag.path })
				}
			}
			localStorage.setItem('TAG_LIST', JSON.stringify(this.tagList))
		},
		clearTagList() {
			this.tagList = []
			localStorage.setItem('TAG_LIST', JSON.stringify(this.tagList))
			this.tagList.push(this.homeTag)
			this.activeTab = 'Dashboard'
		},
		closeTagsOther() {
			if (this.tagList.length === 1 && this.tagList[0].name === 'Dashboard') {
				return
			}
			const targetTag = this.tagList.find((t) => t.active)
			if (targetTag) {
				this.tagList = [targetTag]
			}
		},
		setFirstTag() {
			if (!this.tagList.length) {
				this.tagList.push(this.homeTag)
				this.activeTab = 'Dashboard'
				this.menu.index = '1'
			}
		},
		setActiveTab(name: string) {
			this.tagList = this.tagList.map((tag) => ({
				...tag,
				active: tag.name === name,
			}))
			this.activeTab = name
		},
		setLastVisitedPage(page: Page) {
			this.lastVisitedPage = page
			this.activeTab = page.name
		},
		cleanupTagList() {
			// Remove duplicates and corrupted entries
			const seen = new Set()
			const originalLength = this.tagList.length

			this.tagList = this.tagList.filter((tag) => {
				// Remove undefined, null, or corrupted entries
				if (!tag || typeof tag !== 'object') {
					console.warn('Removing invalid tab entry:', tag)
					return false
				}

				// Remove entries with missing required properties
				if (!tag.name || !tag.path || !tag.fullName || !tag.index) {
					console.warn('Removing tab with missing properties:', tag)
					return false
				}

				// Remove entries with undefined values
				if (
					tag.name === undefined ||
					tag.path === undefined ||
					tag.fullName === undefined ||
					tag.index === undefined
				) {
					console.warn('Removing tab with undefined properties:', tag)
					return false
				}

				const key = `${tag.name}-${tag.path}`
				if (seen.has(key)) {
					console.warn('Removing duplicate tab:', tag)
					return false // Remove duplicates
				}
				seen.add(key)
				return true
			})

			// Log cleanup results
			if (originalLength !== this.tagList.length) {
				console.log(`🔧 Cleaned up ${originalLength - this.tagList.length} invalid/duplicate tabs`)
			}

			// Ensure at least one tab exists
			if (this.tagList.length === 0) {
				console.log('No valid tabs found, adding Dashboard tab')
				this.tagList.push(this.homeTag)
				this.activeTab = 'Dashboard'
			}

			// Ensure only one tab is active
			const activeTabs = this.tagList.filter((tag) => tag.active)
			if (activeTabs.length > 1) {
				console.warn('Multiple active tabs found, setting first tab as active')
				this.tagList.forEach((tag) => (tag.active = false))
				this.tagList[0].active = true
				this.activeTab = this.tagList[0].name
			} else if (activeTabs.length === 0 && this.tagList.length > 0) {
				console.warn('No active tab found, setting first tab as active')
				this.tagList[0].active = true
				this.activeTab = this.tagList[0].name
			}

			localStorage.setItem('TAG_LIST', JSON.stringify(this.tagList))
		},
		resetStore() {
			console.log('%c Clearing!!!', 'background: #222; color: #bada55')
			this.$reset()
			localStorage.removeItem('useListStore')
			localStorage.removeItem('TAG_LIST')
			window.location.reload()
		},
		criticalTabCheck() {
			// Critical check during tab operations
			const criticalIssues = this.tagList.some(
				(tag) => !tag || typeof tag !== 'object' || tag.name === undefined || tag.path === undefined
			)

			if (criticalIssues) {
				console.error(
					'🚨 CRITICAL: Invalid tabs detected during operation, immediate cleanup required'
				)
				this.cleanupTagList()

				// If issues persist, force reset
				const stillCritical = this.tagList.some(
					(tag) =>
						!tag || typeof tag !== 'object' || tag.name === undefined || tag.path === undefined
				)

				if (stillCritical) {
					console.error('🚨 CRITICAL: Store reset required due to persistent invalid tabs')
					this.resetStore()
				}
			}
		},
	},
	persist: {
		key: 'useListStore',
		storage: localStorage,
	},
})
