<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconEpUser from '~icons/ep/user'
import IconEpLocation from '~icons/ep/location'
import IconEpRefreshRight from '~icons/ep/refresh-right'
import IconEpClock from '~icons/ep/clock'
import { useDashboardInfo } from '@/views/Dashboard/useDashboardInfo'

defineOptions({ name: 'DashboardView3' })

const { t, locale } = useI18n()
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

const greetingKey = computed(() => {
	const hour = new Date().getHours()
	if (hour < 12) return 'Dashboard.GoodMorning'
	if (hour < 18) return 'Dashboard.GoodAfternoon'
	return 'Dashboard.GoodEvening'
})

const today = computed(() =>
	new Intl.DateTimeFormat(locale.value === 'zhCn' ? 'zh-CN' : 'en-US', {
		weekday: 'short',
		year: 'numeric',
		month: 'short',
		day: 'numeric',
	}).format(new Date())
)

const items = computed(() => [
	{ icon: IconEpUser, label: t('Dashboard.Role'), value: role.value },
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
	<div class="dashboard-v3">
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

		<section class="hero">
			<h1 class="hero-title">{{ t(greetingKey, { name: username || '—' }) }} 👋</h1>
			<p class="hero-subtitle">
				<img
					src="@/assets/images/avatar.svg"
					alt="" />
				{{ t('Dashboard.AppTitle') }}
				<span class="dot">·</span>
				{{ today }}
			</p>

			<dl class="strip">
				<div
					v-for="item in items"
					:key="item.label"
					class="strip-item">
					<dt>
						<el-icon size="16"><component :is="item.icon" /></el-icon>
						{{ item.label }}
					</dt>
					<dd>{{ item.value }}</dd>
				</div>
			</dl>
		</section>

		<img
			class="art"
			src="@/assets/images/satelite.svg"
			alt="" />
	</div>
</template>

<style scoped lang="scss">
@use '@/assets/styles/reset.scss' as *;

$border: #ebeef5;

.dashboard-v3 {
	position: relative;
	z-index: 1000;
	height: 100%;
	padding: 24px;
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

.hero {
	position: relative;
	z-index: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	margin-top: 12vh;
	text-align: center;
}

.hero-title {
	margin: 0 0 12px;
	font-size: clamp(28px, 3.4vw, 44px);
	font-weight: 800;
	color: #1f2d3d;
}

.hero-subtitle {
	display: flex;
	align-items: center;
	gap: 8px;
	margin: 0 0 40px;
	font-size: 16px;
	color: #606266;

	img {
		width: 20px;
		height: 20px;
	}

	.dot {
		color: #c0c4cc;
	}
}

.strip {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	width: min(100%, 960px);
	margin: 0;
	background: #ffffff;
	border: 1px solid $border;
	border-radius: 14px;
	box-shadow: 0 8px 24px rgba(31, 45, 61, 0.06);
}

.strip-item {
	padding: 20px 24px;
	text-align: left;
	border-right: 1px solid $border;

	&:last-child {
		border-right: none;
	}

	dt {
		display: flex;
		align-items: center;
		gap: 6px;
		margin-bottom: 6px;
		font-size: 13px;
		color: #909399;
	}

	dd {
		margin: 0;
		font-size: 17px;
		font-weight: 600;
		color: #1f2d3d;
		text-transform: capitalize;
		word-break: break-all;
	}
}

.art {
	position: absolute;
	right: 0;
	bottom: 0;
	width: min(45%, 560px);
	pointer-events: none;
}

@media (max-width: 960px) {
	.strip {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.strip-item:nth-child(2) {
		border-right: none;
	}

	.strip-item:nth-child(-n + 2) {
		border-bottom: 1px solid $border;
	}

	.art {
		display: none;
	}
}
</style>
