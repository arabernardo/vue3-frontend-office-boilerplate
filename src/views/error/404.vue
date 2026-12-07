<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import ErrorLayout from '@/views/error/ErrorLayout.vue'

defineOptions({ name: 'NotFound404' })

const { t } = useI18n()
</script>

<template>
	<ErrorLayout
		code="404"
		:title="t('Error.notFoundTitle')"
		:description="t('Error.notFoundDescription')" />
</template>
