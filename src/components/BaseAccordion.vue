<template>
	<el-collapse
		v-model="activeNames"
		:accordion="accordion"
		class="base-accordion">
		<!-- Non-collapsible static item slot (top position) -->
		<div
			v-if="$slots.static && staticPosition === 'top'"
			class="static-item">
			<div class="static-item-header">
				<slot name="static-title">
					<!-- Default title can be overridden -->
				</slot>
			</div>
			<div class="static-item-content">
				<slot name="static">
					<!-- Static non-collapsible content goes here -->
				</slot>
			</div>
		</div>

		<el-collapse-item
			v-for="(item, index) in items"
			:key="index"
			:name="item.name">
			<!-- Header -->
			<template #title>
				<slot
					name="title"
					:item="item">
					<!-- Checkbox -->
					<el-checkbox
						v-if="shouldShowCheckbox(item)"
						:model-value="isItemChecked(item.name)"
						class="mr-10"
						@click.stop
						@change="(checked) => handleCheckboxChange(item.name, !!checked)" />
					<!-- Title text -->
					{{
						item.title.includes('C66') || item.title.includes('C69')
							? item.title
							: namespace
								? $t(`${namespace}.table.${item.title}`)
								: item.title
					}}
					<!-- Button -->
					<el-button
						v-if="shouldShowButton(item)"
						class="ml-10"
						:type="item.button!.color"
						:plain="item.button!.plain"
						:target="item.button!.target"
						:size="item.button!.size ?? `small`"
						:icon="item.button!.icon"
						@click.stop="handleButtonClick(item.button!.target)">
						{{ namespace ? $t(`${namespace}.table.${item.button!.text}`) : item.button!.text }}
					</el-button>
				</slot>
			</template>

			<!-- Content -->
			<slot
				name="content"
				:item="item"
				:form-data="formData">
				<!-- Form Fields -->
				<el-form
					v-if="item.formFields?.length"
					:label-width="labelWidth"
					:label-position="labelPosition"
					label-suffix=":"
					class="accordion-form">
					<el-form-item
						v-for="(field, idx) in item.formFields"
						:key="idx"
						:label="field.label"
						:required="field.required">
						<!-- Custom Label -->
						<template #label>
							{{ namespace ? $t(`${namespace}.table.${field.label}`) : field.label }}
						</template>
						<!-- Input -->
						<el-input
							v-if="field.type === 'input'"
							v-model="formData[getFieldKey(item.name, field.prop)]"
							:placeholder="field.placeholder"
							:disabled="field.disabled"
							:type="field.inputType || 'text'"
							:maxlength="field.maxlength"
							:show-word-limit="field.showWordLimit"
							@change="
								handleFieldChange(
									getFieldKey(item.name, field.prop),
									formData[getFieldKey(item.name, field.prop)]
								)
							" />

						<!-- Select -->
						<el-select
							v-else-if="field.type === 'select'"
							v-model="formData[getFieldKey(item.name, field.prop)]"
							:placeholder="field.placeholder"
							:disabled="field.disabled"
							:multiple="field.multiple"
							:clearable="field.clearable"
							class="w-full"
							@change="
								handleFieldChange(
									getFieldKey(item.name, field.prop),
									formData[getFieldKey(item.name, field.prop)]
								)
							">
							<el-option
								v-for="(opt, idx) in field.options"
								:key="`${field.prop}-opt-${idx}`"
								:label="opt.label"
								:value="opt.value"
								:disabled="opt.disabled" />
						</el-select>

						<!-- Checkbox Group -->
						<el-checkbox-group
							v-else-if="field.type === 'checkbox'"
							v-model="formData[getFieldKey(item.name, field.prop)]"
							:disabled="field.disabled"
							@change="
								handleFieldChange(
									getFieldKey(item.name, field.prop),
									formData[getFieldKey(item.name, field.prop)]
								)
							">
							<el-checkbox
								v-for="(opt, idx) in field.options"
								:key="`${field.prop}-chk-${idx}`"
								:label="opt.value"
								:disabled="opt.disabled">
								{{ opt.label === 'ALL' ? $t(`Layout.common.${opt.label}`) : opt.label }}
							</el-checkbox>
						</el-checkbox-group>

						<!-- Radio Group -->
						<el-radio-group
							v-else-if="field.type === 'radio'"
							v-model="formData[getFieldKey(item.name, field.prop)]"
							:disabled="field.disabled"
							@change="
								handleFieldChange(
									getFieldKey(item.name, field.prop),
									formData[getFieldKey(item.name, field.prop)]
								)
							">
							<el-radio
								v-for="(opt, idx) in field.options"
								:key="`${field.prop}-radio-${idx}`"
								:label="opt.value"
								:disabled="opt.disabled">
								{{ opt.label }}
							</el-radio>
						</el-radio-group>

						<!-- Switch -->
						<el-switch
							v-else-if="field.type === 'switch'"
							v-model="formData[getFieldKey(item.name, field.prop)]"
							:disabled="field.disabled"
							:active-text="field.activeText"
							:inactive-text="field.inactiveText"
							@change="
								handleFieldChange(
									getFieldKey(item.name, field.prop),
									formData[getFieldKey(item.name, field.prop)]
								)
							" />

						<!-- Textarea -->
						<el-input
							v-else-if="field.type === 'textarea'"
							v-model="formData[getFieldKey(item.name, field.prop)]"
							type="textarea"
							:placeholder="field.placeholder"
							:disabled="field.disabled"
							:rows="field.rows || 3"
							:maxlength="field.maxlength"
							:show-word-limit="field.showWordLimit"
							@change="
								handleFieldChange(
									getFieldKey(item.name, field.prop),
									formData[getFieldKey(item.name, field.prop)]
								)
							" />

						<!-- Custom Component -->
						<span v-else-if="field.type === 'custom'"></span>
					</el-form-item>
				</el-form>

				<!-- Fallback to HTML content -->
				<div
					v-else-if="item.content"
					v-html="DOMPurify.sanitize(item.content)" />
			</slot>
		</el-collapse-item>

		<!-- Non-collapsible static item slot (bottom position) -->
		<div
			v-if="$slots.static && staticPosition === 'bottom'"
			class="static-item">
			<div class="static-item-header">
				<slot name="static-title">
					<!-- Default title can be overridden -->
				</slot>
			</div>
			<div class="static-item-content">
				<slot name="static">
					<!-- Static non-collapsible content goes here -->
				</slot>
			</div>
		</div>
	</el-collapse>
</template>

<script setup lang="ts" name="BaseAccordion">
import { ref, watch, reactive } from 'vue'
import DOMPurify from 'dompurify'

export type FormDataValue = string | number | boolean | null | (string | number | boolean)[]

export interface FormFieldOption {
	label: string
	value: string | number | boolean
	disabled?: boolean
}

export interface FormField {
	type: 'input' | 'select' | 'checkbox' | 'radio' | 'switch' | 'textarea' | 'custom'
	prop: string
	label: string
	placeholder?: string
	required?: boolean
	disabled?: boolean
	options?: FormFieldOption[] // For select, checkbox, radio
	multiple?: boolean // For select
	clearable?: boolean // For select
	inputType?: 'text' | 'password' | 'number' | 'email' // For input
	maxlength?: number
	showWordLimit?: boolean
	rows?: number // For textarea
	activeText?: string // For switch
	inactiveText?: string // For switch
}

export interface Button {
	color?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
	plain?: boolean
	size?: 'default' | 'small' | 'large'
	text: string
	target: string
	icon?: string
}

export interface AccordionItem {
	name: string | number
	title: string
	content?: string
	namespace?: string
	button?: Button
	formFields?: FormField[]
	showCheckbox?: boolean // Show checkbox beside title
	showButton?: boolean // Show/hide button (defaults to true if button is defined)
}

const props = withDefaults(
	defineProps<{
		items: AccordionItem[]
		namespace: string
		modelValue?: string | number | (string | number)[]
		formData?: Record<string, FormDataValue>
		accordion?: boolean
		labelWidth?: string
		labelPosition?: 'left' | 'right' | 'top'
		staticPosition?: 'top' | 'bottom'
		showCheckboxes?: boolean // Global option to show checkboxes on all items
		showButtons?: boolean // Global option to show/hide all buttons
		checkedItems?: (string | number)[] // Array of checked item names
	}>(),
	{
		accordion: false,
		labelWidth: '200px',
		staticPosition: 'bottom',
		labelPosition: 'right',
		formData: () => ({}),
		showCheckboxes: false,
		showButtons: true,
		checkedItems: () => [],
	}
)

type AccordionModelValue = string | number | (string | number)[]

const emit = defineEmits<{
	(e: 'update:modelValue', value: AccordionModelValue): void
	(e: 'update:formData', value: Record<string, FormDataValue>): void
	(e: 'update:checkedItems', value: (string | number)[]): void
	(e: 'field-change', prop: string, value: unknown): void
	(e: 'button-click', target: string): void
	(e: 'checkbox-change', itemName: string | number, checked: boolean): void
}>()

const activeNames = ref(props.modelValue ?? [])
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const formData = reactive<Record<string, any>>({ ...props.formData })
const checkedItems = ref<(string | number)[]>([...props.checkedItems])

// Check if item should show checkbox
const shouldShowCheckbox = (item: AccordionItem): boolean => {
	if (item.showCheckbox !== undefined) return item.showCheckbox
	return props.showCheckboxes
}

// Check if item should show button
const shouldShowButton = (item: AccordionItem): boolean => {
	if (!item.button) return false
	if (item.showButton !== undefined) return item.showButton
	return props.showButtons
}

// Check if item is checked
const isItemChecked = (itemName: string | number): boolean => {
	return checkedItems.value.includes(itemName)
}

// Handle checkbox change - also check/uncheck all form field checkboxes
const handleCheckboxChange = (itemName: string | number, checked: boolean) => {
	if (checked) {
		if (!checkedItems.value.includes(itemName)) {
			checkedItems.value.push(itemName)
		}
	} else {
		const index = checkedItems.value.indexOf(itemName)
		if (index > -1) {
			checkedItems.value.splice(index, 1)
		}
	}

	// Find the accordion item and check/uncheck all its checkbox form fields
	const item = props.items.find((i) => i.name === itemName)
	if (item?.formFields) {
		item.formFields.forEach((field) => {
			if (field.type === 'checkbox' && field.options) {
				const fieldKey = getFieldKey(itemName, field.prop)
				if (checked) {
					// Check all options (excluding 'SelectAll' if present)
					formData[fieldKey] = field.options
						.filter((opt) => opt.value !== 'SelectAll')
						.map((opt) => opt.value)
				} else {
					// Uncheck all options
					formData[fieldKey] = []
				}
			}
		})
	}

	emit('update:checkedItems', [...checkedItems.value])
	emit('checkbox-change', itemName, checked)
}

// Generate field key with accordion name prefix (except for first accordion which is batch settings)
const getFieldKey = (itemName: string | number, fieldProp: string): string => {
	// First accordion (batch settings) uses simple prop names
	if (itemName === '1') {
		return fieldProp
	}
	return `${itemName}_${fieldProp}`
}

// Initialize form data with default values from fields
const initFormData = () => {
	props.items.forEach((item) => {
		item.formFields?.forEach((field) => {
			const fieldKey = getFieldKey(item.name, field.prop)
			if (formData[fieldKey] === undefined) {
				if (field.type === 'checkbox') {
					formData[fieldKey] = []
				} else if (field.type === 'switch') {
					formData[fieldKey] = false
				} else {
					formData[fieldKey] = ''
				}
			}
		})
	})
}

const handleButtonClick = (target: string) => {
	window.open(target, '_blank')
	emit('button-click', target)
}

initFormData()

watch(activeNames, (val) => {
	emit('update:modelValue', val)
})

watch(
	() => props.formData,
	(val) => {
		Object.assign(formData, val)
	},
	{ deep: true }
)

watch(
	formData,
	(val) => {
		emit('update:formData', { ...val })
	},
	{ deep: true }
)

watch(
	() => props.checkedItems,
	(val) => {
		checkedItems.value = [...val]
	},
	{ deep: true }
)

const handleFieldChange = (prop: string, value: unknown) => {
	emit('field-change', prop, value)
}

// Expose form data and methods
defineExpose({
	formData,
	checkedItems,
	getFieldKey,
	resetFormData: () => {
		Object.keys(formData).forEach((key) => {
			if (Array.isArray(formData[key])) {
				formData[key] = []
			} else if (typeof formData[key] === 'boolean') {
				formData[key] = false
			} else {
				formData[key] = ''
			}
		})
	},
	resetCheckedItems: () => {
		checkedItems.value = []
		emit('update:checkedItems', [])
	},
})
</script>

<style scoped>
.base-accordion :deep(.el-collapse-item__header) {
	font-weight: 600;
}

.base-accordion :deep(.el-collapse-item__content) {
	line-height: 1.6;
}

.accordion-form {
	padding: 16px 20px 0;
}

.accordion-form :deep(.el-form-item) {
	margin-bottom: 3px !important;
	border-bottom: 1px solid #e5e5e5;
	&:last-child {
		border-bottom: none;
	}
}

.w-full {
	width: 100%;
}

/* Static non-collapsible item styling */
.static-item {
	border-bottom: 1px solid var(--el-border-color-light);
}

.static-item-header {
	display: flex;
	align-items: center;
	height: 48px;
	padding: 0 12px;
	font-weight: 600;
	font-size: var(--el-font-size-base);
	color: var(--el-text-color-primary);
	background-color: var(--el-fill-color-blank);
	border-bottom: 1px solid var(--el-border-color-light);
}

.static-item-content {
	padding: 16px 20px;
	line-height: 1.6;
}
</style>
