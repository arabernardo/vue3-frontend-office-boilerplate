<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import ErrorLayout from '@/views/error/ErrorLayout.vue'

defineOptions({ name: 'ServerError500' })

const { t } = useI18n()

const retry = (): void => {
	location.reload()
}
</script>

<template>
	<ErrorLayout
		code="500"
		:title="t('Error.serverErrorTitle')"
		:description="t('Error.serverErrorDescription')">
		<template #actions>
			<button
				type="button"
				class="error-layout__button--ghost"
				@click="retry">
				{{ t('Error.tryAgain') }}
			</button>
		</template>
	</ErrorLayout>
</template>
