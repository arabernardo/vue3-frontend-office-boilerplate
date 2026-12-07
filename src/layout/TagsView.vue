<template>
	<div class="tag-container">
		<div
			v-if="isDevelopment"
			class="language-transfer-btn">
			<LanguageTransferBtn />
		</div>

		<el-tabs
			class="tab-wrapper"
			v-model="activeTab"
			type="card"
			@tab-click="clickTabEvent"
			@tab-remove="closeTabEvent">
			<el-tab-pane
				v-for="tag in validTags"
				:key="tag.name"
				:label="tag.fullName"
				:name="tag.name"
				:closable="validTags.length > 1">
				<template #label>
					<div :class="validTags.length > 1 ? 'custom-tab-label' : ''">
						<el-tooltip
							class="box-item"
							effect="dark"
							:content="$t(`Layout.${tag.fullName}`)"
							placement="top-start">
							<!-- <el-icon v-if="tag.name === 'Dashboard'"><HomeFilled /></el-icon> -->
							<span>
								{{ $t(`Layout.${tag.fullName}`) }}
							</span>
						</el-tooltip>
						<!-- Custom close icon -->
						<el-icon
							v-if="validTags.length > 1"
							class="custom-close-icon"
							@click.stop="closeTabEvent(tag.name)">
							<img src="@/assets/images/Close.svg" />
						</el-icon>
					</div>
				</template>
			</el-tab-pane>
			<el-tab-pane :closable="false">
				<template #label>
					<el-tooltip
						effect="dark"
						:content="$t('Layout.Close all tags')"
						placement="top-start">
						<el-icon
							size="20"
							class="custom-close-icon"
							@click="closeAllTagEvent">
							<img src="@/assets/images/Close.svg" />
						</el-icon>
					</el-tooltip>
				</template>
			</el-tab-pane>

			<!-- add router-view -->
			<RouterView #="{ Component }">
				<KeepAlive :included="cachedTabs">
					<component
						:is="Component"
						:key="route.fullPath"
						:ref="
							(instance: Element | ComponentPublicInstance | null) =>
								setTabRef(route.fullPath, instance)
						" />
				</KeepAlive>
			</RouterView>
		</el-tabs>
	</div>
</template>
<script setup lang="ts" name="TagsView">
import { computed, onMounted, ref, watch, type ComponentPublicInstance } from 'vue'
import { useTabsStore, useUiStore } from '@/stores'
import type { Tags } from '@/stores/useTabsStore'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useTabs, normalizeTabBasePath } from '@/composables/useTabs'
import { ElLoading, type TabPaneName, type TabsPaneContext } from 'element-plus'
import LanguageTransferBtn from './LanguageTransferBtn.vue'
import { isDevelopment } from '@/composables/common'

const { t } = useI18n()
const { removeTab, cachedTabs } = useTabs()
const tabsStore = useTabsStore()
const uiStore = useUiStore()
const router = useRouter()
const route = useRoute()
// Remove redundant local tags ref and use store directly
const activeTab = ref<string>()

type TabComponentInstance = ComponentPublicInstance & {
	resetFormData?: () => void
}

const tabRefs = ref<Record<string, TabComponentInstance>>({})

function setTabRef(path: string, instance: Element | ComponentPublicInstance | null): void {
	if (!instance) {
		delete tabRefs.value[path]
		return
	}

	if (instance instanceof Element) return
	tabRefs.value[path] = instance
}

// Filter out undefined or invalid tabs
const validTags = computed(() => {
	return tabsStore.tagList.filter(
		(tag) => tag && typeof tag === 'object' && tag.name && tag.path && tag.fullName && tag.index
	)
})

/** Resolve persisted active tab by store name or `active` flag. 中文：按 store 名称或 active 标记解析当前标签页。 */
function resolveStoredTab(): Tags | undefined {
	const byName = tabsStore.tagList.find((tab) => tab.name === tabsStore.getActiveTab)
	if (byName) return byName
	return tabsStore.tagList.find((tab) => tab.active)
}

/** Build router target from stored tab path (preserves query). 中文：根据标签存储路径生成路由目标（保留 query）。 */
function getTabNavigationTarget(tab: Tags): string {
	if (tab.path.includes('?')) return tab.path
	const normalized = normalizeTabBasePath(tab.path)
	if (tab.name === 'Dashboard') {
		return normalized || '/Dashboard'
	}
	return normalized || tab.path
}

/** Compare tab path with current route (base path; Dashboard aliases). 中文：比较标签路径与当前路由（基础路径；Dashboard 别名）。 */
function isSameTabRoute(tab: Tags): boolean {
	const normalizedTab = normalizeTabBasePath(tab.path)
	const normalizedRoute = normalizeTabBasePath(route.fullPath)
	if (normalizedTab === normalizedRoute) return true
	if (tab.name === 'Dashboard' || route.name === 'Dashboard') {
		const dashboardPaths = new Set(['', '/', '/Dashboard'])
		return dashboardPaths.has(normalizedTab) && dashboardPaths.has(normalizedRoute)
	}
	return false
}

/** Sync tab highlight and side menu from current route. 中文：根据当前路由同步标签高亮与侧栏菜单。 */
function syncTabHighlightFromRoute(): void {
	const routeName = typeof route.name === 'string' ? route.name : undefined
	if (!routeName) return

	const matchedTab = tabsStore.tagList.find(
		(tab) =>
			tab.name === routeName ||
			normalizeTabBasePath(tab.path) === normalizeTabBasePath(route.fullPath)
	)
	if (!matchedTab) return

	tabsStore.setActiveTab(matchedTab.name)
	activeTab.value = matchedTab.name
	uiStore.changeMenuIndex(matchedTab.index)
}

/** Navigate to tab path without adding a history entry. 中文：跳转到标签路径且不新增历史记录。 */
function replaceRouteForTab(tab: Tags): void {
	if (isSameTabRoute(tab)) return
	void router.replace(getTabNavigationTarget(tab)).catch((error: unknown) => {
		console.error('Failed to navigate to selected tab.', error)
	})
}

/** Apply stored tab to UI, menu, and router (including when activeTab unchanged). 中文：将已存标签同步到 UI、菜单与路由（activeTab 未变时也执行）。 */
function activateStoredTab(tab: Tags): void {
	tabsStore.setActiveTab(tab.name)
	activeTab.value = tab.name
	uiStore.changeMenuIndex(tab.index)
	replaceRouteForTab(tab)
}

onMounted(() => {
	const tab = resolveStoredTab()
	const fallbackTabName = tabsStore.getActiveTab || 'Dashboard'

	if (tab) {
		activateStoredTab(tab)
		return
	}

	syncTabHighlightFromRoute()
	if (!activeTab.value) {
		const fallbackTab = tabsStore.tagList.find((item) => item.name === fallbackTabName)
		if (fallbackTab) {
			activateStoredTab(fallbackTab)
		} else {
			tabsStore.setActiveTab(fallbackTabName)
		}
	}
})

const clickTabEvent = (item: TabsPaneContext): void => {
	const name = item.props.name
	if (typeof name !== 'string') return

	const selectedTab = tabsStore.tagList.find((tab) => tab.name === name)
	if (!selectedTab) return
	tabsStore.setActiveTab(name)
	uiStore.changeMenuIndex(selectedTab.index)
}

const closeTabEvent = (item: TabPaneName): void => {
	const selectedTab = tabsStore.tagList.find((tab) => tab.name === String(item))
	if (!selectedTab) return

	const loading = ElLoading.service({
		lock: true,
		text: t('common.Loading'),
		background: 'rgba(0, 0, 0, 0.55)',
	})

	try {
		tabRefs.value[route.fullPath]?.resetFormData?.()
		removeTab(selectedTab.path)
	} finally {
		loading.close()
	}
}

const closeAllTagEvent = (): void => {
	const loading = ElLoading.service({
		lock: true,
		text: t('common.Loading'),
		background: 'rgba(0, 0, 0, 0.55)',
	})

	try {
		tabsStore.clearTagList()
		uiStore.changeMenuIndex('1')
		tabsStore.setLastVisitedPage({
			name: 'Dashboard',
			path: '/Dashboard',
			index: '1',
		})
		tabsStore.activeTab = 'Dashboard'
		void router.push('/Dashboard').catch((error: unknown) => {
			console.error('Failed to navigate to Dashboard after closing tabs.', error)
		})
		tabsStore.resetStore()
	} finally {
		loading.close()
	}
}

watch(
	() => route.fullPath,
	() => {
		syncTabHighlightFromRoute()
	}
)

watch(
	() => tabsStore.activeTab,
	(newVal) => {
		if (!newVal) return
		activeTab.value = newVal

		const tab = tabsStore.tagList.find((item) => item.name === newVal)
		if (tab) {
			replaceRouteForTab(tab)
		}
	}
)
</script>
<style scoped lang="scss">
@use '@/assets/styles/reset.scss' as *;

.tag-container {
	display: flex;
	flex-direction: column;
	padding: 15px 16px 0;
	width: 100%;
}

.scrollable-tabs {
	width: 100%; /* Prevent it from expanding beyond the page width */
	overflow: hidden; /* Hide any overflow outside the container */
	display: flex;
	white-space: nowrap;
	scrollbar-width: none;
	-webkit-overflow-scrolling: touch;
}

.scrollable-tabs .el-tabs__header .el-tab {
	flex-shrink: 0; /* Prevent tab shrinking */
}

.scrollable-tabs .el-tabs__header::-webkit-scrollbar {
	display: none; /* Optional: Custom scrollbar height */
}

/* Custom tab styling to match the design - more specific selectors */
.tag-container :deep(.el-tabs__header) {
	border: none;
	margin-bottom: 0;
	border-bottom: none;
	padding: 0 10px;
}

.tag-container :deep(.el-tabs__nav-wrap) {
	padding: 0;
	overflow: hidden;
}

.tag-container :deep(.el-tabs__nav) {
	border: none;
	display: flex;
	gap: 8px;
	flex-wrap: nowrap;
	width: 100%;
}

.tag-container :deep(.el-tabs__item) {
	border: none;
	border-radius: 14px 14px 0 0;
	padding: 12px 12px 20px 12px;
	margin: 0;
	background-color: $primary-light-2;
	color: #6b7280;
	font-size: 14px;
	font-weight: 500;
	transition: all 0.3s ease;
	display: flex;
	align-items: flex-start;
	gap: 6px;
	min-height: 36px;
	font-family: 'Inter' !important;
	font-weight: 300;
	height: 60px;
	z-index: 1;
	flex: 1;
	min-width: 50px;
	max-width: 120px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	box-sizing: border-box;
}

.tag-container :deep(.el-tabs__item:hover) {
	background-color: #d1d9f0;
	color: #4b5563;
}

.tag-container :deep(.el-tabs__item.is-active) {
	background: linear-gradient(270deg, #3c56b6 0%, #5372c6 100%);
	color: $primary-light-3 !important;
	font-weight: 600;
	border-radius: 14px 14px 0 0;
	position: relative;
	margin: 0 0 0 0;
	font-family: 'Inter' !important;
	.custom-close-icon img {
		filter: brightness(0) saturate(100%) invert(100%) sepia(0%) saturate(0%) hue-rotate(0deg)
			brightness(100%) contrast(100%);
		transition: filter 0.1s ease-in-out;
		&:hover {
			filter: brightness(0) saturate(100%) invert(27%) sepia(51%) saturate(2878%) hue-rotate(346deg)
				brightness(104%) contrast(97%);
		}
	}
}

.tag-container :deep(.el-tabs--card > .el-tabs__header .el-tabs__nav) {
	border: none !important;
}
.tag-container :deep(.el-tabs--card > .el-tabs__header .el-tabs__item .is-icon-close) {
	display: none !important;
	margin-top: 3px !important;
}
.tag-container :deep(.el-tabs--card > .el-tabs__header .el-tabs__item.is-closable:hover) {
	padding-left: 16px !important;
	padding-right: 16px !important;
}
.tag-container :deep(.el-tabs--card > .el-tabs__header .el-tabs__item.is-active.is-closable) {
	padding-left: 16px !important;
	padding-right: 16px !important;
}
.tag-container :deep(.el-tabs__item .el-icon-close) {
	font-size: 18px;
	margin-left: 4px;
	margin-top: 10px !important;
	opacity: 0.7;
	transition: opacity 0.3s ease;
	width: 16px;
	height: 16px;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
}

.tag-container :deep(.el-tabs__item .el-icon-close:hover) {
	opacity: 1;
}

/* Custom close icon styling */
.custom-tab-label {
	display: flex;
	align-items: center;
	gap: 8px;
	width: 100%;
}

.custom-close-icon {
	cursor: pointer;
}

.custom-close-icon img {
	filter: brightness(0) saturate(100%) invert(50%) sepia(0%) saturate(0%) hue-rotate(0deg)
		brightness(50%) contrast(100%);
	transition: filter 0.1s ease-in-out;
}

.custom-close-icon:hover img {
	filter: brightness(0) saturate(100%) invert(27%) sepia(51%) saturate(2878%) hue-rotate(346deg)
		brightness(104%) contrast(97%);
}

/* Hide the default close button */
.tag-container :deep(.el-tabs__item .el-icon-close) {
	display: none !important;
	margin: 0px !important;
}

.tag-container :deep(.el-tabs__item span) {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	flex: 1;
	min-width: 0;
	display: block;
}

.tag-container :deep(.el-tabs__item.is-active .el-icon-close) {
	color: #ffffff;
	opacity: 0.9;
}

/* Fixed width for the close all tabs button - only in TagsView */
.tag-container :deep(.el-tabs__item:last-child) {
	width: 50px;
	flex: none !important;
	min-width: 50px !important;
	max-width: 50px;
}

/* Style RouterView > KeepAlive > Component */
/* TODO: Consolidate duplicate tab style rules below. 中文：合并下方重复的标签样式规则。 */
.tag-container {
	width: 100%;
}

.tag-container :deep(.el-tabs__content) {
	background-color: #ffffff;
	display: flex;
	flex-direction: column;
	margin-top: -10px;
	border-radius: 30px 30px 0 0;
	z-index: 1000;
}

.tag-container :deep(.el-tabs__content > div) {
	overflow: visible;
}

.tag-container :deep(.el-tab-pane) {
	overflow: visible;
}
.tab-wrapper {
	flex-grow: 1;
}

/* Custom tab styling to match the design - more specific selectors */
.tag-container :deep(.el-tabs__header) {
	border: none;
	margin-bottom: 0;
	border-bottom: none;
	padding: 0 10px;
}

.tag-container :deep(.el-tabs__nav-wrap) {
	padding: 0;
	overflow: hidden;
}

.tag-container :deep(.el-tabs__nav) {
	border: none;
	display: flex;
	gap: 8px;
	flex-wrap: nowrap;
	width: 100%;
}

.tag-container :deep(.el-tabs__item) {
	border: none;
	border-radius: 14px 14px 0 0;
	padding: 8px 16px;
	margin: 0;
	background-color: $primary-light-2 !important;
	color: #444 !important;
	font-size: 16px !important;
	font-weight: 400 !important;
	-webkit-font-smoothing: antialiased;
	-moz-osx-font-smoothing: grayscale;
	text-rendering: optimizeLegibility;
	transition: all 0.3s ease;
	display: flex;
	align-items: flex-start;
	gap: 6px;
	min-height: 36px;
	font-family: 'Inter';
	height: 52px;
	z-index: 1;
	flex: 1;
	min-width: 50px;
	max-width: 120px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	box-sizing: border-box;
}

.tag-container :deep(.el-tabs__item:hover) {
	background-color: #d1d9f0;
	color: #4b5563;
}

.tag-container :deep(.el-tabs__item.is-active) {
	background: linear-gradient(270deg, #3c56b6 0%, #5372c6 100%);
	color: #ffffff !important;
	font-weight: 400 !important;
	-webkit-font-smoothing: antialiased;
	-moz-osx-font-smoothing: grayscale;
	text-rendering: optimizeLegibility;
	border-radius: 14px 14px 0 0;
	position: relative;
	margin: 0 0 0 0;
	font-family: 'Inter' !important;
	.custom-close-icon img {
		filter: brightness(0) saturate(100%) invert(100%) sepia(0%) saturate(0%) hue-rotate(0deg)
			brightness(100%) contrast(100%);
		transition: filter 0.1s ease-in-out;
		// &:hover{
		// 	filter: brightness(0) saturate(100%) invert(27%) sepia(51%) saturate(2878%) hue-rotate(346deg) brightness(104%) contrast(97%);
		// }
	}
}

.tag-container :deep(.el-tabs--card > .el-tabs__header .el-tabs__nav) {
	border: none !important;
}
.tag-container :deep(.el-tabs--card > .el-tabs__header .el-tabs__item .is-icon-close) {
	display: none !important;
	margin-top: 3px !important;
}
// .tag-container :deep(.el-tabs--card > .el-tabs__header .el-tabs__item.is-closable:hover) {
// 	padding-left: 12px !important;
// 	padding-right: 12px !important;
// }
.tag-container :deep(.el-tabs__item.is-top.is-closable) {
	padding-left: 12px !important;
	padding-right: 12px !important;
}
// .tag-container :deep(.el-tabs--card > .el-tabs__header .el-tabs__item.is-active.is-closable) {
// 	padding-left: 12px !important;
// 	padding-right: 12px !important;
// }
.tag-container :deep(.el-tabs__item .el-icon-close) {
	font-size: 18px;
	margin-left: 4px;
	margin-top: 10px !important;
	opacity: 0.7;
	transition: opacity 0.3s ease;
	width: 16px;
	height: 16px;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
}

.tag-container :deep(.el-tabs__item .el-icon-close:hover) {
	opacity: 1;
}

/* Custom close icon styling */
.custom-tab-label {
	display: flex;
	align-items: center;
	gap: 8px;
	width: 100%;
}

.custom-close-icon {
	cursor: pointer;
}

.custom-close-icon img {
	filter: brightness(0) saturate(100%) invert(50%) sepia(0%) saturate(0%) hue-rotate(0deg)
		brightness(50%) contrast(100%);
	transition: filter 0.1s ease-in-out;
}

// .custom-close-icon:hover img {
// 	filter: brightness(0) saturate(100%) invert(27%) sepia(51%) saturate(2878%) hue-rotate(346deg) brightness(104%) contrast(97%);
// }

/* Hide the default close button */
.tag-container :deep(.el-tabs__item .el-icon-close) {
	display: none !important;
	margin: 0px !important;
}

.tag-container :deep(.el-tabs__item span) {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	flex: 1;
	min-width: 0;
	display: block;
}

.tag-container :deep(.el-tabs__item.is-active .el-icon-close) {
	color: #ffffff;
	opacity: 0.9;
}

/* Fixed width for the close all tabs button - only in TagsView */
.tag-container :deep(.el-tabs__item:last-child) {
	width: 50px !important;
	flex: none !important;
	min-width: 50px !important;
	max-width: 50px !important;
	padding: 12px !important;
}

/* Style RouterView > KeepAlive > Component */
.tag-container {
	width: 100%;
}

.tag-container :deep(.el-tabs__content) {
	background-color: #ffffff;
	display: flex;
	flex-direction: column;
	margin-top: -1px;
	border-radius: 30px 30px 0 0;
	z-index: 1000;
}

.tag-container :deep(.el-tabs__content > div) {
	overflow: visible;
}

.tag-container :deep(.el-tab-pane) {
	overflow: visible;
}
.tab-wrapper {
	flex-grow: 1;
}
.language-transfer-btn {
	position: fixed;
	top: 15px;
	right: 16px;
	z-index: 1001;
}
</style>
