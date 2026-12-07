import { computed, type ComputedRef, type Ref } from 'vue'
import { useAuthStore } from '@/stores'
import { useSidebarToggle } from '@/composables/useSidebarToggle'

export interface DashboardInfo {
	username: ComputedRef<string>
	role: ComputedRef<string>
	loginIp: ComputedRef<string>
	loginFrequency: ComputedRef<string>
	lastLoginDate: ComputedRef<string>
	lastLoginTime: ComputedRef<string>
	isCollapsed: Ref<boolean>
	toggleSidebar: () => void
}

/** Shared data for the Dashboard design variants (same data, different UI). 中文：各首页设计共用的数据（数据相同，界面不同）。 */
export function useDashboardInfo(): DashboardInfo {
	const store = useAuthStore()
	const { toggleSidebar, isCollapsed } = useSidebarToggle()

	// TODO: Replace demo role, IP, and timestamp fallbacks with real values or localized empty states. 中文：将演示角色、IP 和时间回退值替换为真实数据或本地化空状态。
	const lastLogin = computed(() => store.getLastLoginTime || '2024-01-01 12:00:00')

	return {
		username: computed(() => store.userInfo.userName.split('@')[0]),
		role: computed(() => store.getUserRole?.join(', ') || 'admin'),
		loginIp: computed(() => store.getLastLoginIp || '127.0.0.1'),
		loginFrequency: computed(() => String(store.getLoginFrequency || 0)),
		lastLoginDate: computed(() => lastLogin.value.split(' ')[0] ?? ''),
		lastLoginTime: computed(() => lastLogin.value.split(' ')[1] ?? lastLogin.value),
		isCollapsed,
		toggleSidebar: () => void toggleSidebar(),
	}
}
