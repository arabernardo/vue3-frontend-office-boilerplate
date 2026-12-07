import { defineStore } from 'pinia'
import { useUiStore } from '@/stores/useUiStore'
import { resetAllStores, STORE_STORAGE_KEYS } from '@/stores/resetStores'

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

function loadTagListFromStorage(): Tags[] {
	try {
		const stored = localStorage.getItem(STORE_STORAGE_KEYS.TAGS)
		if (!stored) return []

		const parsed: unknown = JSON.parse(stored)
		if (isTagsArray(parsed)) {
			return parsed
		}
		localStorage.removeItem(STORE_STORAGE_KEYS.TAGS)
		return []
	} catch (error) {
		console.error('Error parsing TAG_LIST from localStorage:', error)
		localStorage.removeItem(STORE_STORAGE_KEYS.TAGS)
		return []
	}
}

/** Open tabs in the tab bar (persisted to localStorage by hand). 中文：标签栏中打开的标签（手动持久化到 localStorage）。 */
export const useTabsStore = defineStore('tabs', {
	state: () => ({
		tagList: loadTagListFromStorage(),
		homeTag: {
			name: 'Dashboard',
			fullName: 'Home Page',
			path: '/Dashboard',
			index: '1',
			active: true,
			timestamp: Date.now(),
		},
		activeTab: '',
		lastVisitedPage: {},
		maxTags: 10,
	}),
	getters: {
		getTagList: (state) => state.tagList,
		getLastVisitedPage: (state) => state.lastVisitedPage,
		getActiveTab: (state) => state.activeTab,
	},
	actions: {
		saveTags() {
			localStorage.setItem(STORE_STORAGE_KEYS.TAGS, JSON.stringify(this.tagList))
		},
		setTagList(tag: Tags) {
			// Critical check before adding new tab
			this.criticalTabCheck()

			let exist = false
			if (this.tagList.length) {
				// Keep only the first occurrence of each unique tab
				this.tagList = this.tagList.filter((existingTag, index, arr) => {
					const firstIndex = arr.findIndex(
						(t) => t.name === existingTag.name || t.path === existingTag.path
					)
					return index === firstIndex
				})

				this.tagList.forEach((existingTag, index) => {
					if (existingTag.name === tag.name || existingTag.path === tag.path) {
						exist = true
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
			this.saveTags()
		},
		setTagListBulk(tagList: Tags[]) {
			// Critical check before updating tag list
			this.criticalTabCheck()

			const validTags = tagList.filter(
				(tag) => tag && typeof tag === 'object' && tag.name && tag.path && tag.fullName && tag.index
			)

			if (validTags.length !== tagList.length) {
				console.warn('Some invalid tags were filtered out during bulk update')
			}

			this.tagList = validTags
			this.saveTags()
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
				this.tagList.push(this.homeTag)
				this.activeTab = 'Dashboard'
			} else if (tag.active && targetIndex > -1) {
				const targetTag = this.tagList[Math.max(targetIndex - 1, 0)]
				if (targetTag) targetTag.active = true
			}
			this.saveTags()
		},
		clearTagList() {
			this.tagList = [this.homeTag]
			this.activeTab = 'Dashboard'
			this.saveTags()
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
				useUiStore().changeMenuIndex('1')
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
			const seen = new Set<string>()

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

				const key = `${tag.name}-${tag.path}`
				if (seen.has(key)) {
					console.warn('Removing duplicate tab:', tag)
					return false
				}
				seen.add(key)
				return true
			})

			// Ensure at least one tab exists
			if (this.tagList.length === 0) {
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

			this.saveTags()
		},
		resetStore() {
			resetAllStores()
		},
		criticalTabCheck() {
			const isBroken = (): boolean =>
				this.tagList.some(
					(tag) =>
						!tag || typeof tag !== 'object' || tag.name === undefined || tag.path === undefined
				)

			if (!isBroken()) return

			console.error(
				'🚨 CRITICAL: Invalid tabs detected during operation, immediate cleanup required'
			)
			this.cleanupTagList()

			// If issues persist, force reset
			if (isBroken()) {
				console.error('🚨 CRITICAL: Store reset required due to persistent invalid tabs')
				this.resetStore()
			}
		},
	},
})
