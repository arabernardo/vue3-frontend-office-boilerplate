<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconEpLocation from '~icons/ep/location'
import IconEpRefreshRight from '~icons/ep/refresh-right'
import IconEpClock from '~icons/ep/clock'
import { useDashboardInfo } from '@/views/Dashboard/useDashboardInfo'

defineOptions({ name: 'DashboardView2' })

const { t } = useI18n()
const {
	username,
	role,
	loginIp,
	loginFrequency,
	lastLoginDate,
	lastLoginTime,
	isCollapsed,
	toggleSidebar,
} = useDashboardInfo()

const initial = computed(() => (username.value.charAt(0) || '?').toUpperCase())

const details = computed(() => [
	{ icon: IconEpLocation, label: t('Dashboard.LoginIp'), value: loginIp.value },
	{ icon: IconEpRefreshRight, label: t('Dashboard.LoginFrequency'), value: loginFrequency.value },
	{
		icon: IconEpClock,
		label: t('Dashboard.LastLoginTime'),
		value: `${lastLoginDate.value} ${lastLoginTime.value}`.trim(),
	},
])
</script>

<template>
	<div class="dashboard-v2">
		<button
			type="button"
			class="sidebar-toggle"
			:aria-expanded="!isCollapsed"
			:aria-label="t('Dashboard.ToggleSidebar')"
			@click="toggleSidebar">
			<img
				src="@/assets/images/collapse.svg"
				alt=""
				:class="{ 'rotate-180': isCollapsed }" />
		</button>

		<div class="layout">
			<section class="profile-card">
				<div
					class="avatar"
					aria-hidden="true">
					{{ initial }}
				</div>
				<h1 class="profile-name">{{ username || '—' }}</h1>
				<span class="profile-role">{{ role }}</span>
				<div class="profile-app">
					<img
						src="@/assets/images/avatar.svg"
						alt="" />
					{{ t('Dashboard.AppTitle') }}
				</div>
			</section>

			<section class="details-card">
				<h2 class="details-title">{{ t('Dashboard.AccountDetails') }}</h2>
				<dl class="details-list">
					<div
						v-for="item in details"
						:key="item.label"
						class="details-row">
						<dt>
							<span class="details-icon">
								<el-icon size="18"><component :is="item.icon" /></el-icon>
							</span>
							{{ item.label }}
						</dt>
						<dd>{{ item.value }}</dd>
					</div>
				</dl>
			</section>
		</div>

		<img
			class="art"
			src="@/assets/images/satelite.svg"
			alt="" />
	</div>
</template>

<style scoped lang="scss">
@use '@/assets/styles/reset.scss' as *;

$border: #ebeef5;

.dashboard-v2 {
	position: relative;
	z-index: 1000;
	height: 100%;
	padding: 56px 24px 24px;
	overflow: hidden auto;
	background: var(--el-bg-color);
}

.sidebar-toggle {
	position: absolute;
	top: 16px;
	left: 20px;
	padding: 6px;
	background: transparent;
	border: none;
	border-radius: 4px;
	cursor: pointer;

	&:hover {
		background: #f2f6fc;
	}

	&:focus-visible {
		outline: 2px solid $primary;
		outline-offset: 2px;
	}

	img {
		display: block;
		transition: transform 0.2s ease;
	}
}

.rotate-180 {
	transform: rotate(180deg);
}

.layout {
	position: relative;
	z-index: 1;
	display: grid;
	grid-template-columns: minmax(240px, 320px) minmax(0, 1fr);
	gap: 20px;
	align-items: stretch;
	max-width: 1100px;
	margin: 6vh auto 0;
}

.profile-card,
.details-card {
	background: #ffffff;
	border: 1px solid $border;
	border-radius: 16px;
	box-shadow: 0 8px 24px rgba(31, 45, 61, 0.06);
}

.profile-card {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 36px 24px 28px;
	text-align: center;
}

.avatar {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 88px;
	height: 88px;
	margin-bottom: 16px;
	font-size: 36px;
	font-weight: 700;
	color: #ffffff;
	background: linear-gradient(135deg, #6ba3f5, #1e47a6);
	border-radius: 50%;
	box-shadow: 0 8px 20px rgba(30, 71, 166, 0.3);
}

.profile-name {
	margin: 0 0 8px;
	font-size: 22px;
	font-weight: 700;
	color: #1f2d3d;
	word-break: break-all;
}

.profile-role {
	padding: 3px 14px;
	font-size: 13px;
	font-weight: 600;
	color: #1e47a6;
	text-transform: capitalize;
	background: #eef3fd;
	border-radius: 999px;
}

.profile-app {
	display: flex;
	align-items: center;
	gap: 8px;
	margin-top: 24px;
	padding-top: 20px;
	font-size: 14px;
	font-weight: 600;
	color: $primary;
	border-top: 1px dashed $border;
	width: 100%;
	justify-content: center;

	img {
		width: 20px;
		height: 20px;
	}
}

.details-card {
	padding: 28px 32px;
}

.details-title {
	margin: 0 0 12px;
	font-size: 18px;
	font-weight: 700;
	color: #1f2d3d;
}

.details-list {
	margin: 0;
}

.details-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16px;
	padding: 16px 0;
	border-bottom: 1px solid $border;

	&:last-child {
		border-bottom: none;
	}

	dt {
		display: flex;
		align-items: center;
		gap: 12px;
		font-size: 15px;
		color: #606266;
	}

	dd {
		margin: 0;
		font-size: 16px;
		font-weight: 600;
		color: #1f2d3d;
		text-align: right;
		word-break: break-all;
	}
}

.details-icon {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 36px;
	height: 36px;
	color: #1e47a6;
	background: #eef3fd;
	border-radius: 10px;
}

.art {
	position: absolute;
	right: 0;
	bottom: 0;
	width: min(40%, 480px);
	opacity: 0.6;
	pointer-events: none;
}

@media (max-width: 960px) {
	.layout {
		grid-template-columns: 1fr;
	}

	.art {
		display: none;
	}
}
</style>
