<template>
	<div
		class="lange-view"
		@click="changeLange">
		<img
			src="@/assets/images/lang/zh-cn.svg"
			alt="DIGI PLUS"
			v-show="locale == 'zhCn' ? true : false" />
		<img
			src="@/assets/images/lang/en.svg"
			alt="DIGI PLUS"
			v-show="locale !== 'zhCn' ? true : false" />
	</div>
</template>

<script lang="ts" setup>
import { useI18n } from 'vue-i18n'
const { locale } = useI18n()

function changeLange() {
	if (locale.value === 'zhCn') {
		locale.value = 'en'
		localStorage.setItem('lang', 'en')
	} else {
		locale.value = 'zhCn'
		localStorage.setItem('lang', 'zhCn')
	}
}
</script>

<style scoped lang="scss">
.lange-view {
	width: 25px;
	height: 25px;
	border-radius: 50%;
	overflow: hidden;
	display: flex;
	justify-content: center;
	align-items: center;
	cursor: pointer;

	img {
		height: 100%;
	}
}
</style>
