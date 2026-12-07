<template>
	<div class="dashboard">
		<!-- Sidebar Toggle Button at upper-left corner -->
		<div
			class="sidebar-toggle-corner"
			@click="handleToggleClick">
			<img
				src="@/assets/imges/collapse.svg"
				style="cursor: pointer"
				:class="{ 'rotate-180': isCollapsed }" />
		</div>

		<div class="card">
			<h1>
				<img
					src="@/assets/imges/avatar.svg"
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
					<span class="content">{{ _useUserStore.getUserRole?.join(', ') || 'admin' }}</span>
				</el-col>
			</el-row>
			<el-row
				style="margin-bottom: 30px; width: 100%"
				:gutter="20">
				<el-col :span="12">
					<span class="label">{{ $t('Dashboard.LoginIp') }}:</span>
				</el-col>
				<el-col :span="12">
					<span class="content">{{ _useUserStore.getLastLoginIp || '127.0.0.1' }}</span>
				</el-col>
			</el-row>
			<el-row
				style="margin-bottom: 30px; width: 100%"
				:gutter="20">
				<el-col :span="12">
					<span class="label">{{ $t('Dashboard.LoginFrequency') }}:</span>
				</el-col>
				<el-col :span="12">
					<span class="content">{{ _useUserStore.getLoginFrequency || 0 }}</span>
				</el-col>
			</el-row>
			<el-row
				style="margin-bottom: 30px; width: 100%"
				:gutter="20">
				<el-col :span="12">
					<span class="label">{{ $t('Dashboard.LastLoginTime') }}:</span>
				</el-col>
				<el-col :span="12">
					<span class="content">{{ _useUserStore.getLastLoginTime || '2024-01-01 12:00:00' }}</span>
				</el-col>
			</el-row>
			<div class="satelite-container">
				<img
					src="@/assets/imges/satelite.svg"
					alt="satelite" />
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup name="Dashboard">
import { useUserStore } from '@/stores/index'
import { computed } from 'vue'
import { useSidebarToggle } from '@/composables/useSidebarToggle'

const _useUserStore = useUserStore()

// Use the sidebar toggle composable
const { toggleSidebar, isCollapsed } = useSidebarToggle()

// Direct click handler
const handleToggleClick = () => {
	void toggleSidebar()
}

const shortenedUsername = computed(() => {
	return _useUserStore.userInfo.userName.split('@')[0]
})
</script>

<style scoped lang="scss">
@use '@/assets/styles/reset.scss' as *;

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
