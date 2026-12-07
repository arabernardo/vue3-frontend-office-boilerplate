<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage, type FormRules } from 'element-plus'
import { BaseAccordion, BaseFormDialog } from '@/components/BaseFormDialog'
import type { AccordionItem, FormDataValue } from '@/components/BaseAccordion.vue'
import useGlobalUtils from '@/composables/useGlobalUtils'
import { isMockEnabled } from '@/plugins/mock-data'
import { useAuthStore } from '@/stores'
import { ComponentsPermission } from '@/views/Components/utils/permissions'
import BaseDataTableDemo from '@/views/Components/components/BaseDataTableDemo.vue'

defineOptions({ name: 'ComponentsView' })

const { t } = useI18n()
const { setRules } = useGlobalUtils()

// TODO: remove this mock permission override once real permissions load from the menu/login API. 中文：真实权限接入后删除此 mock 权限覆盖。
if (isMockEnabled) {
	const authStore = useAuthStore()
	authStore.permissions = [
		...new Set([...authStore.permissions, ...Object.values(ComponentsPermission)]),
	]
}

/* ---------- BaseFormDialog ---------- */

type DialogMode = 'create' | 'modify'

type ProjectForm = {
	name: string
	owner: string
	priority: string
	notes: string
}

// Dialog slot data is untyped; view it as ProjectForm. 中文：弹窗插槽数据无类型，按 ProjectForm 使用。
const asProject = (data: Record<string, unknown>): ProjectForm => data as unknown as ProjectForm

const DEFAULT_PROJECT: ProjectForm = { name: '', owner: '', priority: 'medium', notes: '' }
const SAMPLE_PROJECT: ProjectForm = {
	name: 'Mothership',
	owner: 'admin',
	priority: 'high',
	notes: 'Loaded from the data prop',
}

const dialogVisible = ref(false)
const dialogMode = ref<DialogMode>('create')
const dialogLoading = ref(false)
const lastSubmitted = ref<Record<string, unknown> | null>(null)

// Rules built with the shared setRules helper. 中文：使用共享 setRules 工具生成校验规则。
const rules = computed<FormRules>(
	() =>
		setRules([
			{
				key: 'name',
				type: 'string',
				message: t('Components.ProjectNameRequired'),
				trigger: 'blur',
			},
			{ key: 'owner', type: 'string', message: t('Components.OwnerRequired'), trigger: 'blur' },
		]) as FormRules
)

const priorityOptions = computed(() => [
	{ label: t('Components.PriorityHigh'), value: 'high' },
	{ label: t('Components.PriorityMedium'), value: 'medium' },
	{ label: t('Components.PriorityLow'), value: 'low' },
])

const openDialog = (mode: DialogMode): void => {
	dialogMode.value = mode
	dialogVisible.value = true
}

// Simulated save; a real page would await its api.ts call here. 中文：模拟保存，真实页面在此调用 api.ts。
const handleSubmit = async (data: Record<string, unknown>): Promise<void> => {
	dialogLoading.value = true
	try {
		await new Promise((resolve) => setTimeout(resolve, 600))
		lastSubmitted.value = data
		ElMessage.success(t('Components.Submitted'))
		dialogVisible.value = false
	} finally {
		dialogLoading.value = false
	}
}

/* ---------- BaseAccordion ---------- */

const activePanels = ref<(string | number)[]>(['overview'])
const accordionForm = ref<Record<string, FormDataValue>>({})
const checkedPanels = ref<(string | number)[]>([])
const lastAction = ref('')

const accordionItems = computed<AccordionItem[]>(() => [
	{
		name: 'overview',
		title: 'Overview',
		content: t('Components.table.OverviewContent'),
		showCheckbox: true,
	},
	{
		name: 'settings',
		title: 'Settings',
		showCheckbox: true,
		formFields: [
			{ type: 'input', prop: 'name', label: 'Name', clearable: true },
			{
				type: 'select',
				prop: 'type',
				label: 'Type',
				clearable: true,
				options: priorityOptions.value,
			},
			{ type: 'switch', prop: 'enabled', label: 'Enabled' },
		],
	},
	{
		name: 'actions',
		title: 'Actions',
		content: t('Components.table.ActionsContent'),
		button: { text: 'Run', target: 'run-demo', color: 'primary', size: 'small' },
	},
])

const handleButtonClick = (target: string): void => {
	lastAction.value = t('Components.ButtonClicked', { target })
}
</script>

<template>
	<div class="components-page">
		<header class="page-header">
			<h1>{{ t('Components.Title') }}</h1>
			<p>{{ t('Components.Subtitle') }}</p>
		</header>

		<section class="demo-card">
			<h2>{{ t('Components.DialogSection') }}</h2>
			<p class="hint">{{ t('Components.DialogHint') }}</p>
			<div class="actions">
				<el-button
					v-has="ComponentsPermission.CREATE"
					type="primary"
					@click="openDialog('create')">
					{{ t('Components.OpenCreate') }}
				</el-button>
				<el-button
					v-has="ComponentsPermission.EDIT"
					@click="openDialog('modify')">
					{{ t('Components.OpenModify') }}
				</el-button>
			</div>
			<div class="result">
				<span class="result-label">{{ t('Components.LastSubmitted') }}:</span>
				<code>{{ lastSubmitted ? JSON.stringify(lastSubmitted) : t('Components.None') }}</code>
			</div>

			<BaseFormDialog
				v-model:visible="dialogVisible"
				:type="dialogMode"
				:data="dialogMode === 'modify' ? SAMPLE_PROJECT : {}"
				:default-form-data="DEFAULT_PROJECT"
				:rules="rules"
				:loading="dialogLoading"
				width="560px"
				label-width="120px"
				@submit="handleSubmit">
				<template #form="{ formData }">
					<el-form-item
						:label="t('Components.ProjectName')"
						prop="name">
						<el-input v-model="asProject(formData).name" />
					</el-form-item>
					<el-form-item
						:label="t('Components.Owner')"
						prop="owner">
						<el-input v-model="asProject(formData).owner" />
					</el-form-item>
					<el-form-item
						:label="t('Components.Priority')"
						prop="priority">
						<el-select v-model="asProject(formData).priority">
							<el-option
								v-for="option in priorityOptions"
								:key="option.value"
								:label="option.label"
								:value="option.value" />
						</el-select>
					</el-form-item>
					<el-form-item
						:label="t('Components.Notes')"
						prop="notes">
						<el-input
							v-model="asProject(formData).notes"
							type="textarea"
							:rows="3" />
					</el-form-item>
				</template>
			</BaseFormDialog>
		</section>

		<section class="demo-card">
			<h2>{{ t('Components.AccordionSection') }}</h2>
			<p class="hint">{{ t('Components.AccordionHint') }}</p>

			<BaseAccordion
				v-model="activePanels"
				v-model:form-data="accordionForm"
				v-model:checked-items="checkedPanels"
				namespace="Components"
				:items="accordionItems"
				label-width="100px"
				@button-click="handleButtonClick">
				<template #static-title>{{ t('Components.StaticTitle') }}</template>
				<template #static>{{ t('Components.StaticBody') }}</template>
			</BaseAccordion>

			<div class="result">
				<span class="result-label">{{ t('Components.CheckedPanels') }}:</span>
				<code>{{ checkedPanels.length ? checkedPanels.join(', ') : t('Components.None') }}</code>
			</div>
			<div class="result">
				<span class="result-label">{{ t('Components.LastAction') }}:</span>
				<code>{{ lastAction || t('Components.None') }}</code>
			</div>
			<div class="result">
				<span class="result-label">formData:</span>
				<code>{{ JSON.stringify(accordionForm) }}</code>
			</div>
		</section>

		<section class="demo-card">
			<h2>{{ t('Components.TableSection') }}</h2>
			<p class="hint">{{ t('Components.TableHint') }}</p>
			<BaseDataTableDemo />
		</section>
	</div>
</template>

<style scoped lang="scss">
$border: #ebeef5;

.components-page {
	height: 100%;
	padding: 24px;
	overflow-y: auto;
	background: var(--el-bg-color);
}

.page-header {
	margin-bottom: 20px;

	h1 {
		margin: 0 0 4px;
		font-size: 22px;
		font-weight: 700;
		color: #1f2d3d;
	}

	p {
		margin: 0;
		color: #909399;
	}
}

.demo-card {
	margin-bottom: 20px;
	padding: 24px;
	background: #ffffff;
	border: 1px solid $border;
	border-radius: 12px;

	h2 {
		margin: 0 0 4px;
		font-size: 17px;
		font-weight: 700;
		color: #1f2d3d;
	}
}

.hint {
	margin: 0 0 16px;
	font-size: 13px;
	color: #909399;
}

.actions {
	margin-bottom: 16px;
}

.result {
	margin-top: 10px;
	font-size: 13px;
	word-break: break-all;

	.result-label {
		margin-right: 6px;
		color: #606266;
	}

	code {
		padding: 2px 6px;
		color: #1f2d3d;
		background: #f5f7fa;
		border-radius: 4px;
	}
}
</style>
