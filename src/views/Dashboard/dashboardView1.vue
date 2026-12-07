<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconEpUser from '~icons/ep/user'
import IconEpLocation from '~icons/ep/location'
import IconEpRefreshRight from '~icons/ep/refresh-right'
import IconEpClock from '~icons/ep/clock'
import { useDashboardInfo } from '@/views/Dashboard/useDashboardInfo'

defineOptions({ name: 'DashboardView1' })

const { t } = useI18n()
const {
	username: shortenedUsername,
	role,
	loginIp,
	loginFrequency,
	lastLoginDate,
	lastLoginTime,
	isCollapsed,
	toggleSidebar: handleToggleClick,
} = useDashboardInfo()

const cards = computed(() => [
	{
		icon: IconEpUser,
		label: t('Dashboard.Role'),
		value: role.value,
		hint: t('Dashboard.RoleHint'),
	},
	{
		icon: IconEpLocation,
		label: t('Dashboard.LoginIp'),
		value: loginIp.value,
		hint: t('Dashboard.LoginIpHint'),
	},
	{
		icon: IconEpRefreshRight,
		label: t('Dashboard.LoginFrequency'),
		value: loginFrequency.value,
		hint: t('Dashboard.LoginFrequencyHint'),
	},
	{
		icon: IconEpClock,
		label: t('Dashboard.LastLoginTime'),
		value: lastLoginTime.value,
		hint: lastLoginDate.value,
	},
])
</script>

<template>
	<div class="dashboard-v1">
		<button
			type="button"
			class="sidebar-toggle"
			:aria-expanded="!isCollapsed"
			:aria-label="t('Dashboard.ToggleSidebar')"
			@click="handleToggleClick">
			<img
				src="@/assets/images/collapse.svg"
				alt=""
				:class="{ 'rotate-180': isCollapsed }" />
		</button>

		<section class="banner">
			<div class="banner-text">
				<p class="banner-app">
					<img
						src="@/assets/images/avatar.svg"
						alt="" />
					{{ t('Dashboard.AppTitle') }}
				</p>
				<h1 class="banner-title">
					{{ t('Dashboard.WelcomeBack', { name: shortenedUsername || '—' }) }}
				</h1>
				<p class="banner-subtitle">{{ t('Dashboard.Subtitle') }}</p>
				<span class="banner-role">{{ role }}</span>
			</div>
			<img
				class="banner-art"
				src="@/assets/images/satelite.svg"
				alt="" />
		</section>

		<section class="card-grid">
			<article
				v-for="card in cards"
				:key="card.label"
				class="info-card">
				<div class="info-icon">
					<el-icon size="20"><component :is="card.icon" /></el-icon>
				</div>
				<div class="info-label">{{ card.label }}</div>
				<div class="info-value">{{ card.value }}</div>
				<div class="info-hint">{{ card.hint }}</div>
			</article>
		</section>
	</div>
</template>

<style scoped lang="scss">
@use '@/assets/styles/reset.scss' as *;

$border: #ebeef5;

.dashboard-v1 {
	position: relative;
	z-index: 1000;
	height: 100%;
	padding: 56px 24px 24px;
	overflow-y: auto;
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
	transition: background 0.2s ease;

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

.banner {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: space-between;
	min-height: 200px;
	margin-bottom: 20px;
	padding: 32px 40px;
	overflow: hidden;
	color: #ffffff;
	background: linear-gradient(110deg, #1e47a6 0%, #3f6fd8 55%, #6ba3f5 100%);
	border-radius: 16px;
	box-shadow: 0 12px 32px rgba(30, 71, 166, 0.25);
}

.banner-text {
	position: relative;
	z-index: 1;
}

.banner-app {
	display: flex;
	align-items: center;
	gap: 8px;
	margin: 0 0 12px;
	font-size: 14px;
	font-weight: 600;
	opacity: 0.9;

	img {
		width: 22px;
		height: 22px;
		filter: brightness(0) invert(1);
	}
}

.banner-title {
	margin: 0 0 6px;
	font-size: clamp(24px, 2.6vw, 34px);
	font-weight: 800;
}

.banner-subtitle {
	margin: 0 0 16px;
	font-size: 15px;
	opacity: 0.85;
}

.banner-role {
	display: inline-block;
	padding: 4px 14px;
	font-size: 13px;
	font-weight: 600;
	text-transform: capitalize;
	background: rgba(255, 255, 255, 0.18);
	border: 1px solid rgba(255, 255, 255, 0.35);
	border-radius: 999px;
}

.banner-art {
	position: absolute;
	right: 24px;
	bottom: -30px;
	width: min(34%, 320px);
	opacity: 0.35;
	pointer-events: none;
}

.card-grid {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	gap: 16px;
}

.info-card {
	padding: 20px 22px;
	background: #ffffff;
	border: 1px solid $border;
	border-radius: 12px;
	transition:
		box-shadow 0.2s ease,
		transform 0.2s ease;

	&:hover {
		box-shadow: 0 8px 20px rgba(31, 45, 61, 0.08);
		transform: translateY(-2px);
	}
}

.info-icon {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 40px;
	height: 40px;
	margin-bottom: 14px;
	color: #1e47a6;
	background: #eef3fd;
	border-radius: 10px;
}

.info-label {
	font-size: 14px;
	color: #606266;
}

.info-value {
	margin: 4px 0;
	font-size: 26px;
	font-weight: 700;
	line-height: 1.25;
	color: #1f2d3d;
	text-transform: capitalize;
	word-break: break-all;
}

.info-hint {
	font-size: 13px;
	color: #909399;
}

@media (max-width: 1200px) {
	.card-grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}

@media (max-width: 640px) {
	.banner {
		padding: 24px;
	}

	.banner-art {
		display: none;
	}

	.card-grid {
		grid-template-columns: 1fr;
	}
}
</style>
