<template>
	<div class="main-menu">
		<el-menu
			class="el-menu-vertical"
			:collapse="_useUserStore.getMenuCollapse"
			:default-active="activeMenu">
			<el-scrollbar
				class="menu-scrollbar"
				always>
				<template
					v-for="(route, index) in filteredRoutes"
					:key="index">
					<!-- If item has children, render el-sub-menu -->
					<el-sub-menu
						v-if="route.children && route.children.length > 0"
						:index="route.name">
						<template #title>
							<el-icon
								v-if="route.meta?.icon"
								size="18">
								<component :is="route.meta?.icon" />
							</el-icon>
							<img
								v-else-if="route.meta?.image"
								:src="getMenuIconUrl(route.meta?.image as string)"
								class="menu-item-image"
								alt="" />
							<span class="menu-item-title">{{ $t(`Layout.${route.meta.title}`) }}</span>
						</template>
						<!-- Recursively render the children -->
						<template
							v-for="(child, childIndex) in route.children"
							:key="childIndex">
							<!-- If child has grandchildren (and they're not all hidden), render as submenu -->
							<el-sub-menu
								v-if="child.children && child.children.filter((gc) => !gc.hidden).length > 0"
								:index="child.meta.index || child.name">
								<template #title>
									<span class="menu-item-title">{{ $t(`Layout.${child.meta.title}`) }}</span>
								</template>
								<!-- Render grandchildren as menu items -->
								<el-menu-item
									v-for="(grandchild, grandchildIndex) in child.children.filter((gc) => !gc.hidden)"
									:key="grandchildIndex"
									:index="grandchild.meta.index ?? ''"
									@click="navigateTo(grandchild)">
									<span class="menu-item-title">{{ $t(`Layout.${grandchild.meta.title}`) }}</span>
								</el-menu-item>
							</el-sub-menu>
							<!-- Otherwise, render child as a regular menu item -->
							<el-menu-item
								v-else
								:index="child.meta.index ?? ''"
								@click="navigateTo(child)">
								<span class="menu-item-title">{{ $t(`Layout.${child.meta.title}`) }}</span>
							</el-menu-item>
						</template>
					</el-sub-menu>
					<!-- If no children, render el-menu-item -->
					<el-menu-item
						v-else
						:index="route.meta.index ?? ''"
						@click="navigateTo(route)">
						<el-icon
							v-if="route.meta?.icon"
							size="18">
							<component :is="route.meta?.icon" />
						</el-icon>
						<img
							v-else-if="route.meta?.image"
							:src="getMenuIconUrl(route.meta?.image as string)"
							class="menu-item-image"
							alt="" />
						<span class="menu-item-title">{{ $t(`Layout.${route.meta.title}`) }}</span>
					</el-menu-item>
				</template>
			</el-scrollbar>
		</el-menu>
		<!-- Mothership Image -->
		<div
			class="mothership-container"
			v-if="!_useUserStore.getMenuCollapse">
			<img
				src="@/assets/imges/spaceship-static.svg"
				alt="Mothership"
				class="mothership-image" />
		</div>
	</div>
</template>

<script lang="ts" setup>
import { computed, onBeforeMount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/index'
import { AppRouteRecordRaw } from '@/router/routes'
import { useTabs } from '@/composables/useTabs'

const { addTab } = useTabs()
const _useUserStore = useUserStore()
const router = useRouter()

// Helper to get menu icon image path
const getMenuIconUrl = (imageName: string) => {
	return new URL(`../assets/imges/menu-icons/${imageName}`, import.meta.url).href
}

// Mothership animation state
const mothershipAnimated = ref(false)

const activeMenu = computed(() => {
	return String(_useUserStore.getMenuIndex)
})

const mainRoutes = router.getRoutes().find((item) => item.name === 'Main')
	?.children as AppRouteRecordRaw[]

const filterRoutesByPermission = (routes: AppRouteRecordRaw[]): AppRouteRecordRaw[] => {
	// HACK: filter routes by permission
	// return routes.reduce<AppRouteRecordRaw[]>((filtered, route) => {
	// 	// Always include Dashboard/HomePage
	// 	const isHomePage = route.name === 'Dashboard' || route.name === 'HomePage'
	// 	// Check if the route name is in the permission list or is the home page
	// 	if ((isHomePage || _useUserStore.menuPermissions.includes(route.name)) && !route.hidden) {
	// 		// If the route has children, recursively filter them
	// 		if (route.children && route.children.length > 0) {
	// 			route.children = filterRoutesByPermission(route.children)
	// 		}
	// 		// Add the route to the filtered list
	// 		filtered.push(route)
	// 	}
	// 	return filtered
	// }, [])

	// TODO: remove later, just for testing
	return routes
}

onBeforeMount(() => {
	filterRoutesByPermission(mainRoutes)
})

const filteredRoutes = computed(() => {
	const allRoutes = filterRoutesByPermission(mainRoutes)
	const childPaths = new Set(allRoutes.flatMap((r) => r.children?.map((child) => child.name) ?? []))
	return allRoutes.filter((r) => !childPaths.has(r.name))
})

const navigateTo = (route: AppRouteRecordRaw) => {
	const index = route.meta.index ?? ''
	const title = route.meta.title ?? ''
	const path = route.path ?? ''
	console.log('index', index)
	_useUserStore.changeMenuIndex(index)
	void addTab(route.name, title, path, index)
	_useUserStore.setLastVisitedPage({ name: route.name, path, index })
	_useUserStore.setActiveTab(route.name)

	// Trigger mothership animation
	triggerMothershipAnimation()
	// name, fullname, path, index, id
}

const triggerMothershipAnimation = () => {
	mothershipAnimated.value = false
	// Force re-render by toggling the animation state
	setTimeout(() => {
		mothershipAnimated.value = true
	}, 10)
}

_useUserStore.changeMenuIndex(_useUserStore.getMenuIndex)
</script>

<style scoped lang="scss">
.main-menu {
	height: 100vh;
	background-color: #ffffff;
	border-right: 1px solid #e5e7eb;
	position: relative;
	display: flex;
	flex-direction: column;
	overflow: hidden;
	padding: 20px 0 0 0;

	.menu-scrollbar {
		z-index: 1000;
		overflow-x: visible;
		height: 100vh;
		:deep(.el-scrollbar__bar) {
			&.is-vertical {
				.el-scrollbar__thumb {
					// z-index: 10 !important;
					background-color: #f2f2f2 !important;
					border-radius: 4px !important;
					opacity: 1 !important;
				}
			}
		}
	}

	:deep(.el-menu) {
		border: none;
		background-color: transparent;
	}

	:deep(.el-menu-vertical:not(.el-menu--collapse)) {
		width: 240px;
	}

	:deep(.el-menu-vertical:is(.el-menu--collapse)) {
		width: 80px;
		padding: 0 0 10px 0px;
		.menu-item-title {
			display: none;
		}
		.el-sub-menu__icon-arrow {
			display: none;
		}
	}

	// :deep(.el-menu-item-group__title) {
	// 	display: none;
	// }

	// Menu item image (alternative to icon)
	.menu-item-image {
		width: 18px;
		height: 18px;
		margin-right: 10px;
		object-fit: contain;
		flex-shrink: 0;
	}

	// Main menu items styling
	:deep(.el-menu-item) {
		margin-left: 10px;
		height: 60px;
		line-height: 60px;
		margin-bottom: 4px;
		border-radius: 50px 0 0 50px !important;
		background-color: transparent;
		color: #444444 !important;
		font-family: 'Inter';
		font-size: 16px;
		font-weight: 500;
		letter-spacing: 0.5px;
		padding: 0 20px;
		transition: all 0.3s ease;
		display: flex;
		align-items: center;
		justify-content: flex-start;
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
		text-rendering: optimizeLegibility;

		span {
			flex: 1;
			overflow: hidden;
			white-space: nowrap;
			text-overflow: ellipsis;
			margin-right: 8px;
		}

		.el-icon {
			svg {
				color: #444444 !important;
			}
		}

		&:hover {
			// background-color: #dfe3ff !important;
			color: #234786 !important;
			border-radius: 50px 0 0 50px !important;
			.el-icon {
				svg {
					color: #234786 !important;
				}
			}
		}

		&.is-active {
			// z-index: 30 !important;
			font-weight: 500;
			background-color: #5472c6 !important;
			color: #ffffff !important;
			box-shadow: none;
			margin: 0 0 0 0;
			border-radius: 50px 0 0 50px;
			position: relative;
			margin-left: 10px;
			.el-icon {
				svg {
					color: #ffffff !important;
				}
			}

			&::before {
				content: '';
				position: absolute;
				left: -10px;
				top: 50%;
				transform: translateY(-50%);
				width: 4px;
				height: 24px;
				background-color: #5472c6;
				border-radius: 2px;
				// z-index: 30 !important;
			}
		}

		.el-icon {
			margin-right: 10px;
			color: #6b7280;
			transition: color 0.3s ease;
			font-size: 18px;
		}

		// Caret icon removed
	}

	// Sub-menu styling
	:deep(.el-sub-menu) {
		margin-left: 10px;
		margin-bottom: 4px;

		.el-sub-menu__title {
			height: 60px;
			line-height: 60px;
			border-radius: 50px 0 0 50px !important;
			background-color: transparent;
			color: #444444 !important;
			font-family: 'Inter';
			font-size: 16px;
			font-weight: 500;
			letter-spacing: 0.5px;
			padding: 0 0 0 20px;
			transition: all 0.3s ease;
			display: flex;
			align-items: center;
			justify-content: space-between;
			-webkit-font-smoothing: antialiased;
			-moz-osx-font-smoothing: grayscale;
			text-rendering: optimizeLegibility;

			.el-sub-menu__icon-arrow {
				margin-left: auto;
				flex-shrink: 0;
				margin-right: 0 !important;
				font-size: 15px !important;
				right: 10px !important;
			}

			&:hover {
				// background-color: #dfe3ff !important;
				color: #234786 !important;
				border-radius: 50px 0 0 50px !important;
				.el-icon {
					color: #234786 !important;
				}
				.el-sub-menu__icon-arrow svg {
					stroke: #234786 !important;
				}
			}

			.el-icon {
				margin-right: 10px;
				color: #444444 !important;
				transition: color 0.3s ease;
				font-size: 18px;
			}

			span {
				flex: 1;
				overflow: hidden;
				white-space: nowrap;
				text-overflow: ellipsis;
				margin-right: 8px;
			}

			// Caret icon removed
		}
		.el-sub-menu__icon-arrow svg {
			width: 11px;
			height: 17px;
			stroke: #444444 !important;
			stroke-width: 100px;
		}

		// grandchildren headers
		.el-sub-menu {
			margin-left: 35px;
			margin-bottom: 2px;

			.el-sub-menu__title {
				height: 60px;
				line-height: 60px;
				margin-left: 0;
				padding: 0 0 0 20px;
				border-radius: 50px 0 0 50px !important;
				font-weight: 400;
			}

			.el-menu-item {
				margin-left: 15px;
			}
		}

		// Sub-menu items (children)
		.el-menu-item {
			height: 60px;
			line-height: 60px;
			margin-left: 35px;
			margin-bottom: 2px;
			border-radius: 0;
			background-color: transparent;
			color: #6b7280;
			font-weight: 400 !important;
			padding: 0 20px;
			transition: all 0.3s ease;
			font-family: 'Inter';
			font-size: 16px;
			letter-spacing: 0;
			-webkit-font-smoothing: antialiased;
			-moz-osx-font-smoothing: grayscale;
			text-rendering: optimizeLegibility;
			&:hover {
				// background-color: #dfe3ff !important;
				color: #234786 !important;
				border-radius: 50px 0 0 50px !important;
			}

			&.is-active {
				// z-index: 30 !important;
				font-weight: 500;
				background-color: #5472c6 !important;
				color: #ffffff !important;
				box-shadow: none;
				margin: 0 0 0 0;
				border-radius: 50px 0 0 50px;
				position: relative;
				margin-left: 0px;
				.el-icon {
					svg {
						color: #ffffff !important;
					}
				}

				&::before {
					content: '';
					position: absolute;
					left: -10px;
					top: 50%;
					transform: translateY(-50%);
					width: 4px;
					height: 24px;
					background-color: #5472c6;
					border-radius: 2px;
					// z-index: 30 !important;
				}
			}

			// Remove caret for sub-items
			&::after {
				display: none;
			}
		}
	}

	// // Dark mode styles
	// &.dark-mode {
	// 	background-color: #1f2937;
	// 	border-right-color: #374151;

	// 	:deep(.el-menu-item) {
	// 		color: #d1d5db;

	// 		&:hover {
	// 			background-color: #374151;
	// 			color: #f9fafb;
	// 		}

	// 		&.is-active {
	// 			background-color: #3b82f6 !important;
	// 			color: #ffffff !important;
	// 		}

	// 		.el-icon {
	// 			color: #d1d5db;
	// 		}

	// 		&.is-active .el-icon {
	// 			color: #ffffff !important;
	// 		}
	// 	}

	// 	:deep(.el-sub-menu) {
	// 		.el-sub-menu__title {
	// 			color: #d1d5db;

	// 			&:hover {
	// 				background-color: #374151;
	// 				color: #f9fafb;
	// 			}

	// 			.el-icon {
	// 				color: #d1d5db;
	// 			}
	// 		}

	// 		.el-menu-item {
	// 			color: #d1d5db;

	// 			&:hover {
	// 				background-color: #374151;
	// 				color: #f9fafb;
	// 			}

	// 			&.is-active {
	// 				background-color: #3b82f6 !important;
	// 				color: #ffffff !important;
	// 			}
	// 		}
	// 	}
	// }
}

// // Global dark mode support
// html.dark {
// 	.main-menu {
// 		background-color: #1f2937;
// 		border-right-color: #374151;

// 		:deep(.el-menu-item) {
// 			color: #d1d5db;

// 			&:hover {
// 				background-color: #3f377c !important;
// 				color: #f9fafb !important;
// 				border-radius: 50px 0 0 50px !important;
// 			}

// 			&.is-active {
// 				background-color: #5c6bc0 !important;
// 				color: #ffffff !important;
// 				margin: 0 0 0 0;
// 				border-radius: 50px 0 0 50px;
// 				position: relative;

// 				&::before {
// 					content: '';
// 					position: absolute;
// 					left: -8px;
// 					top: 50%;
// 					transform: translateY(-50%);
// 					width: 4px;
// 					height: 24px;
// 					background-color: #2c3e50;
// 					border-radius: 2px;
// 					z-index: 1;
// 				}
// 			}

// 			.el-icon {
// 				color: #d1d5db;
// 			}

// 			&.is-active .el-icon {
// 				color: #ffffff !important;
// 			}
// 		}

// 		:deep(.el-sub-menu) {
// 			.el-sub-menu__title {
// 				color: #d1d5db;

// 				&:hover {
// 					background-color: #3f377c !important;
// 					color: #f9fafb !important;
// 					border-radius: 50px 0 0 50px !important;
// 				}

// 				.el-icon {
// 					color: #d1d5db;
// 				}

// 				.el-sub-menu__icon-arrow {
// 					margin-left: auto;
// 					flex-shrink: 1;
// 					margin-right: 0 !important;
// 					font-size: 15px !important;
// 					right: 10px !important;
// 				}

// 				span {
// 					flex: 1;
// 					overflow: hidden;
// 					white-space: nowrap;
// 					text-overflow: ellipsis;
// 					margin-right: 8px;
// 				}
// 			}

// 			.el-menu-item {
// 				color: #d1d5db;

// 				&:hover {
// 					background-color: #3f377c;
// 					color: #f9fafb;
// 					border-radius: 50px 0 0 50px;
// 				}

// 				&.is-active {
// 					background-color: #5c6bc0 !important;
// 					color: #ffffff !important;
// 					margin: 0 0 0 0;
// 					border-radius: 50px 0 0 50px;
// 					position: relative;

// 					&::before {
// 						content: '';
// 						position: absolute;
// 						left: -8px;
// 						top: 50%;
// 						transform: translateY(-50%);
// 						width: 4px;
// 						height: 24px;
// 						background-color: #2c3e50;
// 						border-radius: 2px;
// 						z-index: 1;
// 					}
// 				}
// 			}
// 		}
// 	}
// }

// .mothership-container {
// 	position: relative;
// 	padding: 10px 0 0;
// 	.mothership-image {
// 		width: 85%;
// 		opacity: 0.8;
// 		transition: opacity 0.3s ease;
// 	}
// 	.mothership-image:hover {
// 		opacity: 1;
// 	}
// 	.mothership-line {
// 		position: absolute;
// 		right: 0;
// 		top: 70px;
// 		width: 5px;
// 		height: 80px;
// 		background: #5472c6;
// 		border-radius: 10px;
// 		transform: translateY(-50%);
// 		z-index: 1000;
// 	}
// }
.mothership-container {
	width: 100%;
	bottom: 0;
	z-index: 1;
	position: absolute;
	display: flex;
	align-items: center;
	justify-content: center;
	opacity: 0.35;
	// padding: 10px 0 0;
	// overflow: hidden;
	// .mothership-image {
	// 	width:  350px;
	// 	transition: opacity 0.3s ease;
	// 	animation: restartGif 10s infinite; /* Change 3s to any duration you want */
	// 	position: absolute;
	// 	bottom: -50px;
	// 	left: -50px;
	// }
	// .mothership-line {
	// 	position: absolute;
	// 	right: 0;
	// 	top: 130px;
	// 	width: 5px;
	// 	height: 80px;
	// 	background: #5472c6;
	// 	border-radius: 10px;
	// 	transform: translateY(-50%);
	// 	z-index: 1000;
	// }
}

// @keyframes restartGif {
// 	0% {
// 		opacity: 0.8;
// 		transform: scale(1);
// 	}
// 	50% {
// 		transform: scale(1.05); /* Slight zoom for speed effect */
// 	}
// 	99% {
// 		opacity: 0.8;
// 		transform: scale(1);
// 	}
// 	100% {
// 		opacity: 0.79;
// 		transform: scale(1);
// 	}
// }

// // Mothership Image Animation
// .mothership-container {
// 	position: absolute;
// 	bottom: 0;
// 	left: 0;
// 	right: 0;
// 	width: 100%;
// 	height: 140px;
// 	overflow: visible;
// 	padding: 0 20px 20px 20px;
// 	z-index: 1001;
// 	display: flex;
// 	align-items: center;
// 	justify-content: center;
// }

// // .mothership-background {
// // 	position: absolute;
// // 	width: 250px;
// // 	height: 250px;
// // 	background: radial-gradient(
// // 		circle,
// // 		rgba(135, 206, 250, 0.2) 0%,
// // 		rgba(186, 85, 211, 0.15) 50%,
// // 		rgba(186, 85, 211, 0.08) 70%,
// // 		transparent 90%
// // 	);
// // 	border-radius: 50%;
// // 	left: 50%;
// // 	bottom: 50%;
// // 	transform: translateX(-50%) translateY(50%);
// // 	z-index: 1001;
// // 	animation: backgroundGlow 3s ease-out forwards;
// // 	animation-delay: 0.2s;
// // }

// .mothership-image {
// 	position: absolute;
// 	bottom: 50px;
// 	left: 10px;
// 	opacity: 0.8;
// 	transition: opacity 0.3s ease;
// 	z-index: 1002;
// }

// // .mothership-image.animate {
// // 	animation: mothershipMove 3s ease-out forwards;
// // 	animation-delay: 0.2s;
// // }

// .mothership-image:hover {
// 	opacity: 1;
// }

// .mothership-line {
// 	position: absolute;
// 	right: 0;
// 	top: 0;
// 	width: 5px;
// 	height: 80px;
// 	background: #5472c6;
// 	border-radius: 10px;
// 	transform: translateY(-50%);
// 	z-index: 1000;
// }

// @keyframes mothershipMove {
// 	0% {
// 		left: -100px;
// 		bottom: 0;
// 		transform: translateX(0) translateY(0);
// 	}
// 	100% {
// 		left: 10px;
// 		bottom: 10px;
// 		transform: translateX(0) translateY(0);
// 	}
// }

// @keyframes backgroundGlow {
// 	0% {
// 		opacity: 0;
// 		transform: translateX(-50%) translateY(50%) scale(0.5);
// 	}
// 	100% {
// 		opacity: 1;
// 		transform: translateX(-50%) translateY(50%) scale(1);
// 	}
// }

// // Dark mode mothership styling
// html.dark {
// 	.mothership-image {
// 		filter: brightness(0.8);
// 	}

// 	.mothership-background {
// 		background: radial-gradient(
// 			circle,
// 			rgba(135, 206, 250, 0.25) 0%,
// 			rgba(186, 85, 211, 0.2) 50%,
// 			rgba(186, 85, 211, 0.1) 70%,
// 			transparent 90%
// 		);
// 	}

// 	.mothership-line {
// 		background: linear-gradient(
// 			to bottom,
// 			transparent 0%,
// 			#5472c6 20%,
// 			#5472c6 80%,
// 			transparent 100%
// 		);
// 	}
// }

:deep(.el-menu-item-group__title) {
	display: block;
	padding: 10px 0;
	font-size: 1rem;
	color: var(--el-text-color-primary);
	opacity: 0.7;
}

.pending-count-badge {
	padding: 3px;
	min-width: 18px;
	max-width: 22px;
	max-height: 18px;
	opacity: 1;
	border-radius: 30px;
	background: #eb5757;
	font-family: 'Inter';
	font-weight: 400;
	font-size: 10px;
	line-height: 100%;
	letter-spacing: 0px;
	text-align: center;
	vertical-align: middle;
	color: #ffffff;
}
</style>
