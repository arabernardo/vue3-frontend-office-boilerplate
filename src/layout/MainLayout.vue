<template>
	<main class="main">
		<div
			ref="MainLeftRef"
			class="main-left"
			:style="{ minWidth: _useUserStore.getMenuCollapse ? '70px' : '240px' }">
			<MainMenu />
		</div>

		<el-main
			ref="MainRightRef"
			class="main-right"
			style="width: 100%; padding: 0">
			<TagsView />
		</el-main>
	</main>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useUserStore } from '@/stores/index'
import MainMenu from './MainMenu.vue'
import TagsView from './TagsView.vue'

const _useUserStore = useUserStore()

onMounted(() => {
	console.log('Main-layout--onMounted')
})
</script>

<style scoped lang="scss">
.main {
	max-width: 100%;
	height: 100%;
	display: flex;
	background: linear-gradient(110.86deg, #f4f0fd 11.58%, #e2edfa 54.58%, #e7f1fe 99.28%);

	&-left {
		overflow: hidden;
		height: 100%;
	}

	/* 设置滚动条的整体样式 chrom*/
	&-left::-webkit-scrollbar {
		width: 5px; /* 滚动条宽度 */
		height: 10px; /* 滚动条高度（水平滚动条） */
	}

	/* 滚动条的轨道部分 chrom*/
	&-left::-webkit-scrollbar-track {
		background: #f1f1f1; /* 轨道背景颜色 */
		border-radius: 10px;
	}

	/* 滚动条的滑块部分 chrom*/
	&-left::-webkit-scrollbar-thumb {
		background: #dcdbdb; /* 滑块背景颜色 */
		border-radius: 10px;
		transition: 'background' 0.3s; /* 平滑过渡效果 */
	}

	&-right {
		display: flex;
		flex: 1;
		padding: 0px 20px;
		overflow-y: auto;
		overflow-x: hidden;
	}
}
.main::before {
	content: '';
	position: absolute;
	top: -142px;
	left: -57px;
	width: 358px;
	height: 365px;
	background: linear-gradient(
		156.81deg,
		rgba(75, 159, 255, 0.54) 20.94%,
		rgba(214, 234, 247, 0.0648) 85.01%
	);
	pointer-events: none;
	filter: blur(49.1px);
	z-index: 0;
}

.main::after {
	content: '';
	position: absolute;
	top: -131px;
	right: -50px;
	width: 358px;
	height: 365px;
	background: linear-gradient(
		156.81deg,
		rgba(75, 159, 255, 0.28) 20.94%,
		rgba(214, 234, 247, 0.0336) 85.01%
	);
	pointer-events: none;
	transform: rotate(90deg);
	filter: blur(49.1px);
	z-index: 0;
}
</style>
