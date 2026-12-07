<template>
	<div class="dashboard-root">
		<!-- Local-only design switcher. 中文：仅本地开发显示的首页设计切换器。 -->
		<el-radio-group
			v-if="isDev"
			v-model="design"
			class="design-switcher"
			size="small"
			:aria-label="$t('Dashboard.DesignSwitcher')">
			<el-radio-button value="original">{{ $t('Dashboard.DesignOriginal') }}</el-radio-button>
			<el-radio-button value="1">A</el-radio-button>
			<el-radio-button value="2">B</el-radio-button>
			<el-radio-button value="3">C</el-radio-button>
		</el-radio-group>
		<component
			:is="designViews[design]"
			v-if="design !== 'original'" />
		<div
			v-else
			class="dashboard">
			<!-- Sidebar Toggle Button at upper-left corner -->
			<div
				class="sidebar-toggle-corner"
				@click="handleToggleClick">
				<img
					src="@/assets/images/collapse.svg"
					style="cursor: pointer"
					:class="{ 'rotate-180': isCollapsed }" />
			</div>

			<div class="card">
				<h1>
					<img
						src="@/assets/images/avatar.svg"
						alt="avatar"
						style="margin-right: 10px" />
					{{ $t('Dashboard.AppTitle') }}
				</h1>
				<!-- TODO: Replace demo role, IP, and timestamp fallbacks with real values or localized empty states. 中文：将演示角色、IP 和时间回退值替换为真实数据或本地化空状态。 -->
				<el-row
					style="margin-bottom: 30px; width: 100%"
					:gutter="20">
					<el-col :span="12">
						<span class="label">{{ $t('Dashboard.Welcome') }}:</span>
					</el-col>
					<el-col :span="12">
						<span class="content">{{ shortenedUsername }}</span>
					</el-col>
				</el-row>
				<el-row
					style="margin-bottom: 30px; width: 100%"
					:gutter="20">
					<el-col :span="12">
						<span class="label">{{ $t('Dashboard.Role') }}:</span>
					</el-col>
					<el-col :span="12">
						<span class="content">{{ authStore.getUserRole?.join(', ') || 'admin' }}</span>
					</el-col>
				</el-row>
				<el-row
					style="margin-bottom: 30px; width: 100%"
					:gutter="20">
					<el-col :span="12">
						<span class="label">{{ $t('Dashboard.LoginIp') }}:</span>
					</el-col>
					<el-col :span="12">
						<span class="content">{{ authStore.getLastLoginIp || '127.0.0.1' }}</span>
					</el-col>
				</el-row>
				<el-row
					style="margin-bottom: 30px; width: 100%"
					:gutter="20">
					<el-col :span="12">
						<span class="label">{{ $t('Dashboard.LoginFrequency') }}:</span>
					</el-col>
					<el-col :span="12">
						<span class="content">{{ authStore.getLoginFrequency || 0 }}</span>
					</el-col>
				</el-row>
				<el-row
					style="margin-bottom: 30px; width: 100%"
					:gutter="20">
					<el-col :span="12">
						<span class="label">{{ $t('Dashboard.LastLoginTime') }}:</span>
					</el-col>
					<el-col :span="12">
						<span class="content">
							{{ authStore.getLastLoginTime || '2024-01-01 12:00:00' }}
						</span>
					</el-col>
				</el-row>
				<div class="satelite-container">
					<img
						src="@/assets/images/satelite.svg"
						alt="satelite" />
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup name="Dashboard">
import { useAuthStore } from '@/stores'
import { computed, defineAsyncComponent, ref, watch, type Component } from 'vue'
import { useSidebarToggle } from '@/composables/useSidebarToggle'

const authStore = useAuthStore()

// Use the sidebar toggle composable
const { toggleSidebar, isCollapsed } = useSidebarToggle()

// Direct click handler
const handleToggleClick = () => {
	void toggleSidebar()
}

// Dev-only design preview, persisted locally. 中文：仅开发环境的设计预览，保存在本地。
type DesignKey = 'original' | '1' | '2' | '3'
const DESIGN_STORAGE_KEY = 'dashboard-design'
const isDev = import.meta.env.DEV
const designViews: Record<Exclude<DesignKey, 'original'>, Component> = {
	'1': defineAsyncComponent(() => import('@/views/Dashboard/dashboardView1.vue')),
	'2': defineAsyncComponent(() => import('@/views/Dashboard/dashboardView2.vue')),
	'3': defineAsyncComponent(() => import('@/views/Dashboard/dashboardView3.vue')),
}
const storedDesign = isDev ? localStorage.getItem(DESIGN_STORAGE_KEY) : null
const design = ref<DesignKey>(
	storedDesign === '1' || storedDesign === '2' || storedDesign === '3' ? storedDesign : 'original'
)
watch(design, (value) => localStorage.setItem(DESIGN_STORAGE_KEY, value))

const shortenedUsername = computed(() => {
	return authStore.userInfo.userName.split('@')[0]
})
</script>

<style scoped lang="scss">
@use '@/assets/styles/reset.scss' as *;

.dashboard-root {
	position: relative;
	width: 100%;
	height: 100%;
}

.design-switcher {
	position: absolute;
	top: 16px;
	right: 20px;
	z-index: 2000;
	// Purple accent from element-dark.scss. 中文：使用 element-dark.scss 中的紫色主题色。
	--el-radio-button-checked-bg-color: #665fd1;
	--el-radio-button-checked-border-color: #665fd1;
	--el-color-primary: #665fd1;
}

.rotate-180 {
	transform: rotate(180deg);
}

.dashboard {
	z-index: 1000;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: flex-start;
	// min-height: calc(100vh - 100px);
	padding: 20px;
	background: var(--el-bg-color);
	position: relative;
	height: 100%;

	.sidebar-toggle-corner {
		position: absolute;
		top: 20px;
		left: 20px;
		padding: 6px;
		background: rgba(255, 255, 255, 0.9);
		border-radius: 4px;
		transition: all 0.3s ease;
		pointer-events: auto;

		&:hover {
			background: rgba(255, 255, 255, 1);
			transform: translateY(-1px);
		}
	}

	.pending-container {
		position: absolute;
		top: 18px;
		right: 18px;
		z-index: 10;
	}

	.card {
		max-width: 400px;
		width: 100%;
		display: flex;
		flex-direction: column;
		justify-content: flex-start;
		align-items: center;
		margin-top: 12%;

		h1 {
			text-align: center;
			margin-bottom: 30px;
			font-size: 24px;
			font-weight: 900;
			color: $primary;
			display: flex;
			align-items: center;
			justify-content: center;
		}

		.label {
			font-size: 16px;
			font-weight: 700;
			color: #444444;
		}
		.content {
			font-size: 16px;
			font-weight: 500;
			color: #666666;
		}
	}

	.user-manual {
		margin-top: 20px;
		display: flex;
		justify-content: center;

		.link:hover {
			color: var(--el-text-primary-color);
		}

		.el-link.el-link--default:after {
			border-color: var(--el-text-primary-color) !important;
		}
	}
}

.satelite-container {
	display: flex;
	justify-content: flex-end;
	position: absolute;
	bottom: -13%;
	right: 0;

	// Responsive image sizing
	@media (max-width: 1920px) {
		img {
			max-width: 100%;
			height: auto;
		}
	}
	@media (min-width: 1550px) and (max-width: 1919px) {
		img {
			max-width: 80% !important;
			height: auto;
		}
	}
	@media (min-width: 1080px) and (max-width: 1549px) {
		img {
			max-width: 70% !important;
			height: auto;
		}
	}
	@media (max-width: 1079px) {
		img {
			max-width: 60% !important;
			height: auto;
		}
	}
}
/* Media queries for responsiveness */
@media (max-width: 768px) {
	.dashboard {
		padding-top: 30px;

		.card {
			width: 90%;
		}
	}
}

@media (max-width: 480px) {
	.dashboard {
		padding-top: 20px;

		.card {
			width: 95%;
		}
	}
}
</style>
