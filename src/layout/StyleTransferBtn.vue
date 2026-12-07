<template>
	<el-switch
		size="large"
		v-model="uiStore.darkSwitch"
		@change="toggleDark(uiStore.getDarkSwitch)"
		style="--el-switch-on-color: #7249ac; --el-switch-off-color: #c0c4cc">
		<template #active-action>
			<IconEpMoon />
		</template>
		<template #inactive-action>
			<IconEpSunny />
		</template>
	</el-switch>
</template>

<script lang="ts" setup>
import { useDark, useToggle } from '@vueuse/core'
import { useUiStore } from '@/stores'
const uiStore = useUiStore()

const isDark = useDark({
	selector: 'html',
	attribute: 'class',
	valueDark: 'dark',
	valueLight: 'light',
})

const toggleDark = useToggle(isDark)
toggleDark(uiStore.getDarkSwitch)
</script>
