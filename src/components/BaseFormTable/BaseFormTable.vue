<template>
	<el-table
		:data="safeModelValue"
		:size="size"
		:border="border"
		:style="tableStyle"
		:header-cell-style="headerCellStyle"
		v-bind="$attrs">
		<!-- Data columns -->
		<el-table-column
			v-for="column in columns"
			:key="column.prop"
			:prop="column.prop"
			:min-width="column.minWidth ?? 150"
			:width="column.width"
			:align="column.align ?? 'center'">
			<template #header>
				<span
					v-if="isColumnRequired(column)"
					class="required-asterisk">
					*
				</span>
				<span>{{ column.label }}</span>
			</template>
			<template #default="{ row, $index }">
				<!-- Custom slot - NO el-form-item wrapper, user controls their own -->
				<slot
					v-if="$slots[`column-${column.prop}`]"
					:name="`column-${column.prop}`"
					:row="row"
					:index="$index"
					:column="column"
					:prop="getFormItemProp($index, column.prop)"
					:field-name="column.prop"
					:rules="column.rules"
					:disabled="isFieldDisabled(column, row, $index)"
					:size="size" />

				<!-- Default form-item wrapper for built-in inputs -->
				<el-form-item
					v-else
					:prop="getFormItemProp($index, column.prop)"
					:rules="column.rules"
					label-width="0px"
					class="table-form-item">
					<!-- Select input -->
					<el-select
						v-if="column.type === 'select'"
						v-model="row[column.prop]"
						:placeholder="column.placeholder ?? $t('Layout.common.DefaultSelectPrefix')"
						:clearable="column.clearable ?? true"
						:filterable="column.filterable ?? true"
						:disabled="isFieldDisabled(column, row, $index)"
						:size="size"
						style="width: 100%">
						<el-option
							v-for="(option, optIndex) in column.options"
							:key="optIndex"
							:label="option.label"
							:value="option.value" />
					</el-select>

					<!-- Number input -->
					<el-input-number
						v-else-if="column.type === 'number'"
						v-model="row[column.prop]"
						:placeholder="column.placeholder ?? $t('Layout.common.DefaultInputPrefix')"
						:disabled="isFieldDisabled(column, row, $index)"
						:min="column.min"
						:max="column.max"
						:precision="column.precision"
						:size="size"
						:controls="column.controls ?? true"
						style="width: 100%" />

					<!-- Date picker -->
					<el-date-picker
						v-else-if="column.type === 'date'"
						v-model="row[column.prop]"
						:type="column.dateType ?? 'date'"
						:placeholder="column.placeholder ?? $t('Layout.common.DefaultSelectPrefix')"
						:disabled="isFieldDisabled(column, row, $index)"
						:format="column.format ?? 'YYYY-MM-DD'"
						:value-format="column.valueFormat ?? 'YYYY-MM-DD'"
						:size="size"
						style="width: 100%" />

					<!-- Default text input -->
					<el-input
						v-else
						v-model="row[column.prop]"
						:placeholder="column.placeholder ?? $t('Layout.common.DefaultInputPrefix')"
						:clearable="column.clearable ?? true"
						:disabled="isFieldDisabled(column, row, $index)"
						:type="column.inputType ?? 'text'"
						:size="size">
						<template
							v-if="column.prepend"
							#prepend>
							<slot
								:name="`prepend-${column.prop}`"
								:row="row"
								:index="$index"
								:column="column">
								<!-- Button prepend -->
								<el-button
									v-if="isAddonButton(column.prepend)"
									:size="size"
									:type="(column.prepend as InputAddonButton).buttonType ?? 'default'"
									:icon="(column.prepend as InputAddonButton).icon"
									:disabled="isAddonDisabled(column.prepend as InputAddonButton, row, $index)"
									@click="handleAddonClick(column.prepend as InputAddonButton, row, $index)">
									<template v-if="(column.prepend as InputAddonButton).text">
										{{ (column.prepend as InputAddonButton).text }}
									</template>
								</el-button>
								<!-- String prepend -->
								<span v-else>{{ column.prepend }}</span>
							</slot>
						</template>
						<template
							v-if="column.append"
							#append>
							<slot
								:name="`append-${column.prop}`"
								:row="row"
								:index="$index"
								:column="column">
								<!-- Button append -->
								<el-button
									v-if="isAddonButton(column.append)"
									:size="size"
									:type="(column.append as InputAddonButton).buttonType ?? 'default'"
									:icon="(column.append as InputAddonButton).icon"
									:disabled="isAddonDisabled(column.append as InputAddonButton, row, $index)"
									@click="handleAddonClick(column.append as InputAddonButton, row, $index)">
									<template v-if="(column.append as InputAddonButton).text">
										{{ (column.append as InputAddonButton).text }}
									</template>
								</el-button>
								<!-- String append -->
								<span v-else>{{ column.append }}</span>
							</slot>
						</template>
					</el-input>
				</el-form-item>
			</template>
		</el-table-column>

		<!-- Action column -->
		<el-table-column
			v-if="showActions"
			:min-width="actionColumnWidth"
			:width="actionColumnFixedWidth"
			:align="actionColumnAlign">
			<template #header>
				<slot
					name="action-header"
					:handle-add="handleAdd"
					:is-add-disabled="isAddDisabled">
					<el-button
						v-if="showAddButton"
						type="success"
						:size="size"
						:icon="Plus"
						:disabled="isAddDisabled"
						@click="handleAdd">
						{{ addButtonText ?? $t('Layout.common.Add') }}
					</el-button>
				</slot>
			</template>
			<template #default="{ row, $index }">
				<slot
					name="actions"
					:row="row"
					:index="$index"
					:remove="() => handleRemove($index)">
					<el-button
						v-if="showDeleteButton"
						type="danger"
						:icon="Delete"
						:size="size"
						plain
						:disabled="isDeleteDisabled(row, $index)"
						@click="handleRemove($index)">
						{{ deleteButtonText ?? $t('Layout.common.Delete') }}
					</el-button>
				</slot>
			</template>
		</el-table-column>
	</el-table>
</template>

<script setup lang="ts" name="BaseFormTable">
import { computed, watch, type Component } from 'vue'
import type { FormItemRule } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'
// import { useI18n } from 'vue-i18n'

/** Configuration for input addon (prepend/append) button */
export interface InputAddonButton {
	/** Addon type */
	type: 'button'
	/** Button text */
	text?: string
	/** Button icon component */
	icon?: Component
	/** Button type style */
	buttonType?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'default'
	/** Click handler - receives row data and row index */
	onClick?: (row: Record<string, unknown>, index: number) => void
	/** Disabled state - boolean or function */
	disabled?: boolean | ((row: Record<string, unknown>, index: number) => boolean)
}

/** Input addon can be a string or button configuration */
export type InputAddon = string | InputAddonButton

export interface FormTableColumn {
	/** Field name in row data */
	prop: string
	/** Column header label */
	label: string
	/** Input type: 'input' | 'select' | 'number' | 'date' | 'custom' */
	type?: 'input' | 'select' | 'number' | 'date' | 'custom'
	/** Column minimum width */
	minWidth?: number | string
	/** Column fixed width */
	width?: number | string
	/** Column alignment */
	align?: 'left' | 'center' | 'right'
	/** Input placeholder text */
	placeholder?: string
	/** Enable clear button (for input/select) */
	clearable?: boolean
	/** Enable filtering (for select) */
	filterable?: boolean
	/** Options for select type */
	options?: Array<{ label: string; value: string | number | boolean }>
	/** Validation rules for this field */
	rules?: FormItemRule[]
	/** Disable field - boolean or function */
	disabled?: boolean | ((row: Record<string, unknown>, index: number) => boolean)
	/** Input type for text input (text, textarea, password) */
	inputType?: 'text' | 'textarea' | 'password'
	/** Min value for number input */
	min?: number
	/** Max value for number input */
	max?: number
	/** Precision for number input */
	precision?: number
	/** Show controls for number input */
	controls?: boolean
	/** Date picker type */
	dateType?: 'date' | 'datetime' | 'daterange' | 'datetimerange' | 'month' | 'year'
	/** Date format for display */
	format?: string
	/** Date value format for binding */
	valueFormat?: string
	/** Append content for input - string text or button config */
	append?: InputAddon
	/** Prepend content for input - string text or button config */
	prepend?: InputAddon
}

const props = withDefaults(
	defineProps<{
		/** Array data for the table (v-model) */
		modelValue: Array<Record<string, unknown>>
		/** Column definitions */
		columns: FormTableColumn[]
		/** Form field name for validation prop path (e.g., 'bankAdditionalConfigList') */
		fieldName: string
		/** Table size */
		size?: 'small' | 'default' | 'large'
		/** Show table border */
		border?: boolean
		/** Custom table styles */
		tableStyle?: Record<string, string | number>
		/** Header cell styles */
		headerCellStyle?: Record<string, string | number>
		/** Show action column */
		showActions?: boolean
		/** Show add button in action header */
		showAddButton?: boolean
		/** Show delete button in action cell */
		showDeleteButton?: boolean
		/** Custom add button text */
		addButtonText?: string
		/** Custom delete button text */
		deleteButtonText?: string
		/** Default row data when adding new row */
		defaultRow?: Record<string, unknown>
		/** Action column min width */
		actionColumnWidth?: number | string
		/** Action column fixed width */
		actionColumnFixedWidth?: number | string
		/** Action column alignment */
		actionColumnAlign?: 'left' | 'center' | 'right'
		/** Minimum number of rows (prevents deletion below this count) */
		minRows?: number
		/** Maximum number of rows (prevents addition above this count) */
		maxRows?: number
		/** Disable delete for specific rows */
		disableDelete?: (row: Record<string, unknown>, index: number) => boolean
	}>(),
	{
		size: 'small',
		border: true,
		tableStyle: () => ({ width: '100%', marginTop: '20px' }),
		headerCellStyle: () => ({ backgroundColor: '#e6e6ff', color: '#303133' }),
		showActions: true,
		showAddButton: true,
		showDeleteButton: true,
		defaultRow: () => ({}),
		actionColumnWidth: 100,
		actionColumnAlign: 'center',
		minRows: 0,
	}
)

const emit = defineEmits<{
	(e: 'update:modelValue', value: Array<Record<string, unknown>>): void
	(e: 'add', row: Record<string, unknown>): void
	(e: 'remove', index: number, row: Record<string, unknown>): void
}>()

// const { t } = useI18n()

/**
 * Safe accessor for modelValue - ensures it's always an array
 */
const safeModelValue = computed(() => {
	if (!props.modelValue || !Array.isArray(props.modelValue)) {
		return []
	}
	return props.modelValue
})

/**
 * Ensure modelValue is initialized as an array if it's not
 */
watch(
	() => props.modelValue,
	(newVal) => {
		if (newVal !== undefined && !Array.isArray(newVal)) {
			console.warn(
				`[BaseFormTable] modelValue for field "${props.fieldName}" should be an array, got:`,
				typeof newVal
			)
			emit('update:modelValue', [])
		}
	},
	{ immediate: true }
)

/**
 * Generate form item prop path for validation
 */
const getFormItemProp = (index: number, prop: string): string => {
	return `${props.fieldName}.${index}.${prop}`
}

/**
 * Check if a field is disabled
 */
const isFieldDisabled = (
	column: FormTableColumn,
	row: Record<string, unknown>,
	index: number
): boolean => {
	if (typeof column.disabled === 'function') {
		return column.disabled(row, index)
	}
	return column.disabled ?? false
}

/**
 * Check if a column has required validation rules
 */
const isColumnRequired = (column: FormTableColumn): boolean => {
	if (!column.rules || !Array.isArray(column.rules)) return false
	return column.rules.some((rule) => rule.required === true)
}

/**
 * Check if addon is a button configuration
 */
const isAddonButton = (addon: InputAddon | undefined): addon is InputAddonButton => {
	return typeof addon === 'object' && addon !== null && addon.type === 'button'
}

/**
 * Check if addon button is disabled
 */
const isAddonDisabled = (
	addon: InputAddonButton,
	row: Record<string, unknown>,
	index: number
): boolean => {
	if (typeof addon.disabled === 'function') {
		return addon.disabled(row, index)
	}
	return addon.disabled ?? false
}

/**
 * Handle addon button click
 */
const handleAddonClick = (
	addon: InputAddonButton,
	row: Record<string, unknown>,
	index: number
): void => {
	if (addon.onClick) {
		addon.onClick(row, index)
	}
}

/**
 * Check if delete button should be disabled
 */
const isDeleteDisabled = (row: Record<string, unknown>, index: number): boolean => {
	// Check minimum rows constraint
	if (props.minRows && safeModelValue.value.length <= props.minRows) {
		return true
	}
	// Check custom disable function
	if (props.disableDelete) {
		return props.disableDelete(row, index)
	}
	return false
}

/**
 * Check if add button should be disabled
 */
const isAddDisabled = computed(() => {
	if (props.maxRows && safeModelValue.value.length >= props.maxRows) {
		return true
	}
	return false
})

/**
 * Generate default row data from column definitions
 */
const generateDefaultRow = (): Record<string, unknown> => {
	const row: Record<string, unknown> = {}
	props.columns.forEach((col) => {
		row[col.prop] = ''
	})
	return { ...row, ...props.defaultRow }
}

/**
 * Handle adding a new row
 */
const handleAdd = () => {
	if (isAddDisabled.value) return

	const newRow = generateDefaultRow()
	const newData = [...safeModelValue.value, newRow]
	emit('update:modelValue', newData)
	emit('add', newRow)
}

/**
 * Handle removing a row
 */
const handleRemove = (index: number) => {
	const currentData = safeModelValue.value
	if (index < 0 || index >= currentData.length) return
	if (isDeleteDisabled(currentData[index], index)) return

	const removedRow = currentData[index]
	const newData = currentData.filter((_, i) => i !== index)
	emit('update:modelValue', newData)
	emit('remove', index, removedRow)
}

// Expose methods and state for parent component access
defineExpose({
	handleAdd,
	handleRemove,
	generateDefaultRow,
	isAddDisabled,
	safeModelValue,
})
</script>

<style scoped lang="scss">
.table-form-item {
	margin-bottom: 18px;
	position: relative;

	:deep(.el-form-item__content) {
		flex-wrap: wrap;
		position: relative;
	}

	:deep(.el-form-item__error) {
		position: absolute;
		top: 100%;
		left: 0;
		padding-top: 2px;
		font-size: 12px;
		line-height: 1;
		white-space: nowrap;
		color: var(--el-color-danger);
		z-index: 10;
	}
}

// Ensure table cells don't clip error messages
:deep(.el-table__cell) {
	overflow: visible !important;
}

:deep(.el-table__body-wrapper) {
	overflow: visible;
}

:deep(.cell) {
	overflow: visible !important;
}

.required-asterisk {
	color: #f56c6c;
	margin-right: 2px;
	font-weight: bold;
}
</style>
