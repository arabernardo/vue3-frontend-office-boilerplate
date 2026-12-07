<template>
	<el-dialog
		v-model="dialogVisible"
		:title="computedTitle"
		:width="width"
		:close-on-click-modal="false"
		:destroy-on-close="destroyOnClose"
		@close="handleClose">
		<!-- Optional header slot for custom header content -->
		<template
			v-if="$slots.header"
			#header>
			<slot name="header" />
		</template>

		<el-form
			ref="formRef"
			:model="formData"
			:rules="rules"
			:label-width="labelWidth"
			:label-position="labelPosition"
			:disabled="loading">
			<!-- Main form content slot -->
			<slot
				name="form"
				:form-data="formData"
				:form-ref="formRef"
				:is-create="isCreate"
				:is-modify="isModify"
				:add-array-item="addArrayItem"
				:remove-array-item="removeArrayItem" />
		</el-form>

		<!-- Optional extra content after form (e.g., tables) -->
		<slot
			name="extra"
			:form-data="formData"
			:is-create="isCreate"
			:is-modify="isModify"
			:add-array-item="addArrayItem"
			:remove-array-item="removeArrayItem" />

		<template #footer>
			<slot
				name="footer"
				:handle-close="handleClose"
				:handle-submit="handleSubmit"
				:loading="loading"
				:is-create="isCreate"
				:is-form-empty="isFormEmpty">
				<el-button
					type="info"
					plain
					:disabled="loading"
					@click="handleClose">
					{{ cancelText || $t('common.Cancel') }}
				</el-button>
				<el-button
					type="primary"
					:loading="loading"
					:disabled="isFormEmpty"
					@click="handleSubmit">
					{{ submitText || (isCreate ? $t('common.Save') : $t('common.Submit')) }}
				</el-button>
			</slot>
		</template>
	</el-dialog>
</template>

<script setup lang="ts" name="BaseFormDialog">
import { ref, watch, computed, nextTick } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { useI18n } from 'vue-i18n'

// Accept any string as dialog type for extensibility
export type DialogType = string

// Known types with built-in i18n support
const KNOWN_TYPES = ['create', 'modify', 'add-child', 'audit', 'add', 'adjust'] as const
type KnownDialogType = (typeof KNOWN_TYPES)[number]

// Types that should start with fresh/empty form data
const FRESH_FORM_TYPES: readonly string[] = ['create', 'add-child']

/**
 * Capitalize first letter and convert kebab-case to PascalCase
 * e.g., 'add-child' -> 'AddChild', 'review' -> 'Review'
 */
const toPascalCase = (str: string): string => {
	return str
		.split('-')
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
		.join('')
}

const props = withDefaults(
	defineProps<{
		/** Controls dialog visibility (v-model:visible) */
		visible: boolean
		/** Dialog mode: any string. Known types: 'create', 'modify', 'add-child', 'audit', 'add', 'adjust'. Custom types will use namespace+type for title. */
		type?: DialogType
		/** Initial form data, especially useful for modify mode */
		data?: Record<string, unknown>
		/** Form validation rules */
		rules?: FormRules
		/** Custom dialog title (overrides auto-generated title) */
		title?: string
		/** i18n namespace for auto-generating titles (e.g., 'ChannelPayType') */
		namespace?: string
		/** Dialog width */
		width?: string | number
		/** Form label width */
		labelWidth?: string
		/** Form label position */
		labelPosition?: 'left' | 'right' | 'top'
		/** Custom cancel button text */
		cancelText?: string
		/** Custom submit button text */
		submitText?: string
		/** Loading state for submit button */
		loading?: boolean
		/** Whether to destroy dialog content on close */
		destroyOnClose?: boolean
		/** Default form data structure (used for resetting) */
		defaultFormData?: Record<string, unknown>
	}>(),
	{
		type: 'create',
		data: () => ({}),
		rules: () => ({}),
		width: '650px',
		labelWidth: '150px',
		labelPosition: 'right',
		loading: false,
		destroyOnClose: false,
		defaultFormData: () => ({}),
	}
)

const emit = defineEmits<{
	(e: 'update:visible', value: boolean): void
	(e: 'close'): void
	(e: 'submit', data: Record<string, unknown>): void
	(e: 'open'): void
}>()

const { t } = useI18n()

// Internal dialog visibility
const dialogVisible = ref<boolean>(props.visible)

// Form reference for validation
const formRef = ref<FormInstance>()

/**
 * Deep clone an object/array to avoid reference issues
 */
const deepClone = <T,>(obj: T): T => {
	if (obj === null || typeof obj !== 'object') return obj
	if (Array.isArray(obj)) return (obj as unknown[]).map((item: unknown) => deepClone(item)) as T
	const cloned = {} as T
	for (const key in obj) {
		if (Object.prototype.hasOwnProperty.call(obj, key)) {
			cloned[key] = deepClone(obj[key])
		}
	}
	return cloned
}

// Form data reactive state
const formData = ref<Record<string, unknown>>(deepClone(props.defaultFormData))

// Computed helpers for commonly used types (exposed for parent component access)
const isCreate = computed(() => props.type === 'create')
const isModify = computed(() => props.type === 'modify')
const isAudit = computed(() => props.type === 'audit')

// For unknown types, default to populating data (most edit operations need existing data)
const shouldPopulateData = computed(() => !FRESH_FORM_TYPES.includes(props.type))

/**
 * Check if a value is empty (handles primitives, arrays, and objects)
 */
const isValueEmpty = (value: unknown): boolean => {
	if (value === null || value === undefined) return true
	if (typeof value === 'string') return value.trim() === ''
	if (typeof value === 'number') return false
	if (typeof value === 'boolean') return false
	if (Array.isArray(value)) {
		if (value.length === 0) return true
		// Check if all items in array are empty (e.g., table rows)
		return value.every((item) => isValueEmpty(item))
	}
	if (typeof value === 'object') {
		// Check if all properties in object are empty (e.g., nested form data or table row)
		return Object.values(value as Record<string, unknown>).every((v) => isValueEmpty(v))
	}
	return false
}

// Check if all form fields are empty (supports nested objects and tables)
const isFormEmpty = computed(() => {
	const values = Object.values(formData.value)
	if (values.length === 0) return true
	return values.every((value) => isValueEmpty(value))
})

// Computed title
const computedTitle = computed(() => {
	if (props.title) return props.title

	const type = props.type
	const isKnownType = KNOWN_TYPES.includes(type as KnownDialogType)

	// For known types, use existing i18n translations
	if (isKnownType) {
		const typeKey = toPascalCase(type)
		return props.namespace ? t(`Layout.common.${typeKey}`) : t(`common.${typeKey}`)
	}

	// For unknown/new types, use namespace + type as translation key
	// Falls back to PascalCase of type if translation not found
	if (props.namespace) {
		const translationKey = `${props.namespace}.${toPascalCase(type)}`
		const translated = t(translationKey)
		// If translation returns the key itself, fallback to PascalCase
		return translated !== translationKey ? translated : toPascalCase(type)
	}

	// No namespace provided, just use PascalCase of type
	return toPascalCase(type)
})

/**
 * Reset form to default state
 */
const resetForm = () => {
	formRef.value?.resetFields()
	formData.value = deepClone(props.defaultFormData)
}

/**
 * Handle dialog close
 */
const handleClose = () => {
	resetForm()
	dialogVisible.value = false
	emit('update:visible', false)
	emit('close')
}

/**
 * Handle form submission with validation
 */
const handleSubmit = async () => {
	if (!formRef.value) {
		emit('submit', deepClone(formData.value))
		return
	}

	try {
		const valid = await formRef.value.validate()
		if (valid) {
			emit('submit', deepClone(formData.value))
		}
	} catch (error) {
		// Validation failed - errors are already displayed by Element Plus
		console.warn('Form validation failed:', error)
	}
}

/**
 * Validate form programmatically
 */
const validate = () => {
	return formRef.value?.validate()
}

/**
 * Clear form validation
 */
const clearValidation = () => {
	formRef.value?.clearValidate()
}

/**
 * Set form data programmatically
 */
const setFormData = (data: Record<string, unknown>) => {
	formData.value = { ...formData.value, ...data }
}

/**
 * Get current form data
 */
const getFormData = () => {
	return deepClone(formData.value)
}

/**
 * Add an item to an array field in the form data
 * @param fieldName - The name of the array field
 * @param item - The item to add (will be deep cloned)
 */
const addArrayItem = (fieldName: string, item: Record<string, unknown> = {}) => {
	let fieldValue = formData.value[fieldName] as Record<string, unknown>[] | undefined
	if (!Array.isArray(fieldValue)) {
		fieldValue = []
		formData.value[fieldName] = fieldValue
	}
	fieldValue.push({ ...item })
}

/**
 * Remove an item from an array field in the form data
 * @param fieldName - The name of the array field
 * @param index - The index of the item to remove
 */
const removeArrayItem = (fieldName: string, index: number) => {
	if (
		Array.isArray(formData.value[fieldName]) &&
		index >= 0 &&
		index < formData.value[fieldName].length
	) {
		formData.value[fieldName].splice(index, 1)
	}
}

// Watch for external visibility changes
watch(
	() => props.visible,
	async (newVal) => {
		dialogVisible.value = newVal

		if (newVal) {
			await nextTick()

			// Populate form data based on mode
			if (shouldPopulateData.value && props.data && Object.keys(props.data).length > 0) {
				formData.value = { ...deepClone(props.defaultFormData), ...deepClone(props.data) }
			} else {
				formData.value = deepClone(props.defaultFormData)
			}

			emit('open')
		}
	}
)

// Watch for external data changes when in modify/audit mode
watch(
	() => props.data,
	(newData) => {
		if (dialogVisible.value && shouldPopulateData.value && newData) {
			formData.value = { ...deepClone(props.defaultFormData), ...deepClone(newData) }
		}
	},
	{ deep: true }
)

// Expose methods and state for parent component access
defineExpose({
	formRef,
	formData,
	isCreate,
	isModify,
	isAudit,
	isFormEmpty,
	resetForm,
	validate,
	clearValidation,
	setFormData,
	getFormData,
	addArrayItem,
	removeArrayItem,
})
</script>

<style scoped lang="scss">
:deep(.el-form-item__label) {
	font-weight: 500;
}

:deep(.el-dialog__body) {
	padding-top: 20px;
	padding-bottom: 10px;
	max-height: 65vh;
	overflow-y: auto;
}
</style>
