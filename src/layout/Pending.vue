<template>
	<el-button
		type="default"
		size="large"
		round>
		<div class="item">
			{{ $t('Layout.NeedAssign') }}:
			<span class="value">{{ needAssign }}</span>
		</div>
		<div class="item">
			{{ $t('Layout.Issued') }}:
			<span class="value">{{ issued }}</span>
		</div>
		<div class="item">
			{{ $t('Layout.Assigned') }}:
			<span class="value">{{ assigned }}</span>
		</div>
	</el-button>
</template>
<script setup lang="ts" name="Pending">
import { computed } from 'vue'
import { useUiStore } from '@/stores'

const uiStore = useUiStore()

const needAssign = computed(() => uiStore.pendingSummary.needAssign || 0)
const issued = computed(() => uiStore.pendingSummary.issued || 0)
const assigned = computed(() => uiStore.pendingSummary.assigned || 0)
</script>
<style scoped lang="scss">
.item {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 10px;
	padding: 0 10px;
	border-right: 1px solid #ccc;
	&:last-child {
		border-right: none;
	}
}
.value {
	font-weight: bold;
	color: #eb5757;
}
</style>
