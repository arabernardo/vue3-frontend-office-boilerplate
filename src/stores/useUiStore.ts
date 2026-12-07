import { defineStore } from 'pinia'
import { nextTick } from 'vue'
import { STORE_STORAGE_KEYS } from '@/stores/resetStores'

/** Layout UI state: dark mode, side menu, pending counters. 中文：布局 UI 状态：深色模式、侧边菜单、待办计数。 */
export const useUiStore = defineStore('ui', {
	state: () => ({
		darkSwitch: false,
		menu: {
			list: [{}],
			index: '1',
			isCollapse: false,
		},
		pendingSummary: {
			assigned: 0,
			issued: 0,
			needAssign: 0,
		},
	}),
	getters: {
		getMenuCollapse: (state) => state.menu.isCollapse,
		getMenuIndex: (state) => state.menu.index,
		getDarkSwitch: (state) => state.darkSwitch,
	},
	actions: {
		changeCollapse(value: boolean) {
			this.menu.isCollapse = value

			// Resize main views after the menu animates. 中文：菜单动画结束后调整主视图宽度。
			void nextTick(() => {
				setTimeout(() => {
					const mainViews = Array.from(document.querySelectorAll<HTMLElement>('.MainView'))
					const mainMenu = document.querySelector<HTMLElement>('.main-menu')
					if (!mainMenu) return
					mainViews.forEach((element) => {
						element.style.width = `calc(100vw - ${mainMenu.offsetWidth + 40}px)`
					})
				}, 200)
			})
		},
		changeMenuIndex(value: string) {
			this.menu.index = value
		},
		changeDarkSwitch(value: boolean) {
			this.darkSwitch = value
		},
	},
	persist: {
		key: STORE_STORAGE_KEYS.UI,
		storage: localStorage,
		pick: ['darkSwitch', 'menu'],
	},
})
