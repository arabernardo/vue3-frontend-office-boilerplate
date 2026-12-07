<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import ErrorLayout from '@/views/error/ErrorLayout.vue'

defineOptions({ name: 'Unauthorized403' })

const { t } = useI18n()
</script>

<template>
	<ErrorLayout
		code="403"
		:title="t('Error.forbiddenTitle')"
		:description="t('Error.forbiddenDescription')" />
</template>
