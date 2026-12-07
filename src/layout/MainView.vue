<template>
	<div class="MainView">
		<!-- Menu Toggle Button -->
		<div
			class="menu-toggle-container"
			@click="handleToggleClick">
			<img
				src="@/assets/images/collapse.svg"
				:class="{ 'rotate-180': isCollapsed }"
				style="cursor: pointer" />
		</div>

		<div class="MainView-content">
			<div
				class="MainView-form"
				ref="MainViewForm">
				<slot name="form"></slot>
			</div>

			<div
				class="MainView-button"
				ref="MainViewButton">
				<slot name="buttons"></slot>
			</div>

			<div
				class="MainView-table"
				ref="MainViewTable">
				<slot name="table"></slot>
			</div>

			<div
				class="MainView-pagination"
				ref="MainViewPagination">
				<slot name="pagination"></slot>
			</div>

			<div
				class="MainView-summary-cards"
				ref="MainViewSummaryCards">
				<slot name="summaryCards"></slot>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, nextTick, onMounted, onUnmounted } from 'vue'
import { useSidebarToggle } from '@/composables/useSidebarToggle'

// Use the sidebar toggle composable
const { toggleSidebar, isCollapsed } = useSidebarToggle()

// Direct click handler
const handleToggleClick = () => {
	void toggleSidebar()
}
const mainHead = ref<HTMLElement | null>(null)
const MainViewForm = ref<HTMLElement | null>(null)
const MainViewButton = ref<HTMLElement | null>(null)
const MainViewTable = ref<HTMLElement | null>(null)
const MainViewPagination = ref<HTMLElement | null>(null)
const MainViewSummaryCards = ref<HTMLElement | null>(null)
let timeId: number | null | undefined = null

const onSize = () => {
	if (timeId) clearTimeout(timeId)
	timeId = setTimeout(() => {
		// Check if all required elements exist before accessing their properties
		if (
			MainViewForm.value &&
			MainViewPagination.value &&
			MainViewButton.value &&
			mainHead.value &&
			MainViewTable.value &&
			MainViewSummaryCards.value
		) {
			const heightNum =
				MainViewForm.value.offsetHeight +
				MainViewPagination.value.offsetHeight +
				MainViewButton.value.offsetHeight +
				mainHead.value.offsetHeight +
				(MainViewSummaryCards.value.offsetHeight || 80) +
				75 // need to add `Tags` height
			MainViewTable.value.style.height = `calc(100% - ${heightNum}px)`
		}

		const MainViewList = Array.from(document.querySelectorAll('.MainView'))
		const mainEenu = document.querySelector('.main-menu') as HTMLElement
		MainViewList.forEach((element) => {
			if (element && mainEenu)
				(element as HTMLElement).style.width = `calc(100vw - ${mainEenu.offsetWidth + 40}px)`
		})
	}, 100)
}

onMounted(() => {
	void nextTick(() => {
		mainHead.value = document.querySelector<HTMLElement>('.main-head')

		onSize()
		window.addEventListener('resize', onSize)
	})
})

onUnmounted(() => {
	window.removeEventListener('resize', onSize)
})
</script>

<style scoped lang="scss">
@use '@/assets/styles/reset.scss' as *;

.rotate-180 {
	transform: rotate(180deg);
}
.widthDom {
	position: absolute;
	width: 100%;
}

.MainView {
	width: calc(100vw - 271px);
	height: 100%;
	transition: width 0.1s ease;
	background-color: #ffffff;
	border-radius: 30px 30px 0 0;
	padding: 20px;
	position: relative;
	z-index: 1000;

	.menu-toggle-container {
		position: absolute;
		top: 10px;
		left: 10px;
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
		right: 10px;
	}

	.MainView-content {
		margin-top: 25px; /* Space for toggle button */
		height: calc(100% - 50px);
		overflow-y: auto;
		scrollbar-width: none; /* Firefox */
		-ms-overflow-style: none; /* Internet Explorer 10+ */
		padding-right: 10px;
		padding-top: 5px;
	}

	.MainView-content::-webkit-scrollbar {
		display: none; /* WebKit browsers (Chrome, Safari, Edge) */
	}

	&-button {
		margin-bottom: 5px;
	}

	&-summary-cards {
		margin-top: 10px;
	}
}
</style>
