<template>
	<el-switch
		size="large"
		v-model="_useUserStore.darkSwitch"
		@change="toggleDark(_useUserStore.getDarkSwitch)"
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
import { useUserStore } from '@/stores/index'
const _useUserStore = useUserStore()

const isDark = useDark({
	selector: 'html',
	attribute: 'class',
	valueDark: 'dark',
	valueLight: 'light',
})

const toggleDark = useToggle(isDark)
toggleDark(_useUserStore.getDarkSwitch)
</script>
