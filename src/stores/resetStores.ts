/** localStorage keys owned by the stores. 中文：各 store 持久化使用的 localStorage 键。 */
export const STORE_STORAGE_KEYS = {
	AUTH: 'auth-store',
	UI: 'ui-store',
	TAGS: 'TAG_LIST',
	/** Pre-split key from the old single user store. 中文：拆分前旧用户 store 的键。 */
	LEGACY: 'useListStore',
} as const

/**
 * Drop all persisted store state and reload, so every store starts clean. 中文：清除所有 store 的持久化数据并刷新页面，使各 store 重新初始化。
 */
export const resetAllStores = (): void => {
	Object.values(STORE_STORAGE_KEYS).forEach((key) => localStorage.removeItem(key))
	window.location.reload()
}
