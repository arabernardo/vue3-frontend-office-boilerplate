import { ref, computed, h, markRaw } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { QuestionFilled } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores'
import { Tags } from '@/stores/useUserStore'

/** Strip trailing slashes and query string for tab path comparison. 中文：去掉尾部斜杠与查询串以便比较标签路径。 */
export function normalizeTabBasePath(path: string): string {
	return path?.split('?')[0]?.replace(/\/+$/, '') || ''
}

/** Normalize route query for `router.replace({ query })`. 中文：规范为 router 的 query 对象。 */
export function toRouteQuery(
	query: Record<string, string | undefined | null>
): Record<string, string> {
	const routeQuery: Record<string, string> = {}
	for (const [key, value] of Object.entries(query)) {
		if (value != null && String(value).trim() !== '') {
			routeQuery[key] = String(value).trim()
		}
	}
	return routeQuery
}

/** Build a route path with optional query params (base path never includes an existing `?`). 中文：拼接路径与 query（base 不含已有 `?`）。 */
export function buildPathWithQuery(
	basePath: string,
	query: Record<string, string | undefined | null>
): string {
	const base = normalizeTabBasePath(basePath)
	const params = new URLSearchParams()
	for (const [key, value] of Object.entries(query)) {
		if (value != null && String(value).trim() !== '') {
			params.set(key, String(value).trim())
		}
	}
	const queryString = params.toString()
	return queryString ? `${base}?${queryString}` : base
}

export interface TabNavigateWithQueryOptions {
	name: string
	fullName: string
	basePath: string
	index: string
	query?: Record<string, string | undefined | null>
	id?: string
	data?: unknown
	specificTab?: string
}

export function useTabs() {
	const router = useRouter()
	const { t } = useI18n()
	const userStore = useUserStore()

	// Remove redundant tabs ref and use store directly
	const maxTabs: number = 10
	const resetSignals = ref<Record<string, boolean>>({})

	const activeTab = computed(() => {
		return userStore.tagList.find((tab) => tab.active) || `Dashboard`
	})

	const cachedTabs = ref<string[]>([])

	// name, fullname, path, index, id, data, specificTab
	// Returns Promise<boolean> - true if tab was added/activated, false if cancelled
	const addTab = (
		name: string,
		fullName: string,
		path: string,
		index: string,
		id?: string,
		data?: unknown,
		specificTab?: string
	): Promise<boolean> => {
		// Validate required parameters to prevent undefined tabs
		if (!name || !fullName || !path || !index) {
			console.error('Invalid tab parameters:', { name, fullName, path, index })
			return Promise.resolve(false)
		}

		// Note: id is optional and can be undefined for unregistered users
		// This is expected behavior and should not cause errors

		const normalizedPath = normalizeTabBasePath(path)

		// Check for existing tab using store directly - check by path, name, OR index
		const existingTab = userStore.tagList.find(
			(tab) =>
				normalizeTabBasePath(tab.path) === normalizedPath ||
				tab.name === name ||
				tab.index === index
		)

		if (existingTab) {
			console.log('Tab already exists, navigating to:', existingTab.name)
			userStore.setActiveTab(existingTab.name)
			userStore.changeMenuIndex(existingTab.index)
			const tabBasePath = normalizeTabBasePath(existingTab.path)
			if (existingTab.path !== tabBasePath) {
				userStore.setTagList({ ...existingTab, path: tabBasePath, active: true })
			}
			return router
				.replace(tabBasePath)
				.then(() => true)
				.catch(() => false)
		}

		// Check if max tabs reached - require confirmation before any changes
		if (userStore.tagList.length >= maxTabs) {
			return new Promise((resolve) => {
				ElMessageBox({
					title: t('Layout.Notice'),
					message: h('div', null, [
						h('h3', null, t('Layout.Maximum of 10 tabs open')),
						h(
							'p',
							{ style: 'color: rgb(156 156 156); font-size:14px;' },
							t('Layout.Suggest closing the old one and opening the new')
						),
					]),
					showCancelButton: true,
					distinguishCancelAndClose: true,
					cancelButtonText: t('Layout.common.Cancel'),
					confirmButtonText: t('Layout.common.Ok'),
					type: 'warning',
					draggable: true,
					lockScroll: true,
					icon: markRaw(QuestionFilled),
				})
					.then(() => {
						console.log('more than 10~')
						// Remove the latest tab based on timestamp and add new one
						const newTagList = [...userStore.tagList]

						// Find the latest tab (highest timestamp), but don't remove Dashboard if it's the only tab
						const latestTabIndex = newTagList.reduce((latestIndex, currentTab, currentIndex) => {
							return currentTab.timestamp > newTagList[latestIndex].timestamp
								? currentIndex
								: latestIndex
						}, 0)

						// PREVIOUS LOGIC (commented out) - Remove the oldest tab based on timestamp
						// let oldestTabIndex = newTagList.reduce((oldestIndex, currentTab, currentIndex) => {
						// 	return currentTab.timestamp < newTagList[oldestIndex].timestamp ? currentIndex : oldestIndex
						// }, 0)

						// Don't remove Dashboard if it's the only tab
						if (newTagList.length === 1 && newTagList[0].name === 'Dashboard') {
							console.warn("Cannot remove Dashboard tab when it's the only tab")
							resolve(false)
							return
						}

						// Log which tab is being removed
						const tabToRemove = newTagList[latestTabIndex]
						console.log(
							`Removing latest tab: ${tabToRemove.name} (timestamp: ${tabToRemove.timestamp})`
						)

						// PREVIOUS LOGIC (commented out) - Remove the oldest tab
						// const tabToRemove = newTagList[oldestTabIndex]
						// console.log(`Removing oldest tab: ${tabToRemove.name} (timestamp: ${tabToRemove.timestamp})`)

						// Remove the latest tab
						newTagList.splice(latestTabIndex, 1)

						// PREVIOUS LOGIC (commented out) - Remove the oldest tab
						// newTagList.splice(oldestTabIndex, 1)

						// Only add to cachedTabs after user confirms
						if (!cachedTabs.value.includes(name)) {
							cachedTabs.value.push(name)
						}

						const newTab: Tags = {
							name,
							fullName,
							path,
							index,
							timestamp: Date.now(),
							active: true,
							id,
							specificTab,
							data,
						}
						newTagList.push(newTab)

						console.log(`Adding new tab: ${newTab.name}, total tabs: ${newTagList.length}`)

						// Update the entire tag list in the store using bulk update
						userStore.setTagListBulk(newTagList)

						// Set the new tab as active
						userStore.setActiveTab(name)
						void router
							.push(path)
							.then(() => resolve(true))
							.catch(() => resolve(false))
					})
					.catch(() => {
						// User cancelled - don't add tab, don't navigate, stay on current tab
						const lastTab = userStore.tagList[userStore.tagList.length - 1]
						userStore.changeMenuIndex(lastTab.index)
						resolve(false)
					})
			})
		}

		// Under limit - add tab normally
		if (!cachedTabs.value.includes(name)) {
			cachedTabs.value.push(name)
		}

		const newTab: Tags = {
			name,
			fullName,
			path,
			index,
			timestamp: Date.now(),
			active: true,
			id,
			specificTab,
			data,
		}
		userStore.setTagList(newTab)
		userStore.setActiveTab(name)
		userStore.changeMenuIndex(index)
		return router
			.push(path)
			.then(() => true)
			.catch(() => false)
	}

	/** Update stored tab path (e.g. after clearing deep-link query). 中文：更新标签页存储路径（如清除深链参数后）。 */
	function updateTabPathByName(tabName: string, path: string): void {
		const tab = userStore.tagList.find((item) => item.name === tabName)
		if (!tab) return
		userStore.setTagList({
			...tab,
			path,
			timestamp: Date.now(),
			active: tab.active ?? true,
		})
	}

	/** Reuse or create tab, then navigate with query on `basePath`. 中文：复用或新建标签页，并带 query 导航到 basePath。 */
	function navigateOrAddTabWithQuery(options: TabNavigateWithQueryOptions): Promise<boolean> {
		const { name, fullName, basePath, index, query, id, data, specificTab } = options
		const tabBasePath = normalizeTabBasePath(basePath)
		const routeQuery = toRouteQuery(query ?? {})

		const existingTab = userStore.tagList.find(
			(tab) =>
				normalizeTabBasePath(tab.path) === tabBasePath || tab.name === name || tab.index === index
		)

		const navigateWithQuery = (): Promise<boolean> =>
			router
				.replace({ path: tabBasePath, query: routeQuery })
				.then(() => true)
				.catch(() => false)

		if (existingTab) {
			userStore.setActiveTab(existingTab.name)
			userStore.changeMenuIndex(existingTab.index)
			userStore.setTagList({
				...existingTab,
				name,
				fullName,
				path: tabBasePath,
				index,
				id,
				data,
				specificTab,
				timestamp: Date.now(),
				active: true,
			})
			return navigateWithQuery()
		}

		return addTab(name, fullName, tabBasePath, index, id, data, specificTab).then((added) => {
			if (!added) return false
			return navigateWithQuery()
		})
	}

	const removeTab = (path: string): void => {
		const updatedTagList = userStore.tagList.filter((tab) => tab.path !== path)

		// Update store directly using bulk update
		userStore.setTagListBulk(updatedTagList)

		if (updatedTagList.length > 0) {
			const lastTab = updatedTagList[updatedTagList.length - 1]
			cachedTabs.value = cachedTabs.value.filter((cachedName) => cachedName !== lastTab.name)
			userStore.setActiveTab(lastTab.name)
			resetSignals.value[path] = true // Signal reset for this tab
			console.log('~removed')
			console.log(resetSignals.value, 'signal', resetSignals.value[path])
			void router.push(normalizeTabBasePath(lastTab.path))
		} else if (updatedTagList.length === 1) {
			ElMessage.error(t('Layout.At least one tab is required'))
		}
	}

	const saveTabs = (): void => {
		// This function is now redundant since we're managing state directly in store
		// Keep for backward compatibility but make it a no-op
	}

	const acknowledgeReset = (tab: string) => {
		resetSignals.value[tab] = false // Clear the reset flag after component resets
	}

	// Get the specific tab for the current active tab
	const getActiveTabSpecificTab = computed(() => {
		const activeTabData = userStore.tagList.find((tab) => tab.active)
		return activeTabData?.specificTab || null
	})

	// Test function to verify tab limit functionality (development only)
	const testTabLimit = () => {
		if (import.meta.env.DEV) {
			console.log('🧪 Testing tab limit functionality...')
			console.log('Current tabs:', userStore.tagList.length)
			console.log('Max tabs:', maxTabs)

			// Add test tabs to reach the limit
			for (let i = 0; i < maxTabs + 2; i++) {
				void addTab(`TestTab${i}`, `Test Tab ${i}`, `/test-${i}`, `${i}`, `test-${i}`)
			}
		}
	}

	return {
		tabs: computed(() => userStore.tagList), // Return computed to maintain reactivity
		resetSignals,
		cachedTabs,
		addTab,
		navigateOrAddTabWithQuery,
		updateTabPathByName,
		removeTab,
		saveTabs,
		activeTab,
		acknowledgeReset,
		getActiveTabSpecificTab,
		testTabLimit,
	}
}
