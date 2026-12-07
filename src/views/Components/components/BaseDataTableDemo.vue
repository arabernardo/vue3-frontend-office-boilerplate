<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import { BaseDataTable, type TableSort } from '@/components/BaseDataTable'
import {
	DEMO_PROJECT_SORT_FIELDS,
	fetchDemoProjects,
	type DemoProject,
	type DemoProjectSortField,
} from '@/views/Components/api/mockProjects'
import { ComponentsPermission } from '@/views/Components/utils/permissions'

defineOptions({ name: 'BaseDataTableDemo' })

const { t } = useI18n()

const rows = ref<DemoProject[]>([])
const total = ref(0)
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const sort = ref<TableSort | null>(null)
const keyword = ref('')

const isSortField = (prop: string): prop is DemoProjectSortField =>
	(DEMO_PROJECT_SORT_FIELDS as readonly string[]).includes(prop)

const loadProjects = async (): Promise<void> => {
	loading.value = true
	try {
		const sortBy = sort.value?.order && isSortField(sort.value.prop) ? sort.value.prop : undefined
		const result = await fetchDemoProjects({
			page: page.value,
			size: size.value,
			keyword: keyword.value,
			sortBy,
			sortOrder: sort.value?.order === 'descending' ? 'desc' : 'asc',
		})
		rows.value = result.list
		total.value = result.total
	} catch {
		ElMessage.error(t('Components.LoadFailed'))
	} finally {
		loading.value = false
	}
}

const search = (): void => {
	page.value = 1
	void loadProjects()
}

onMounted(loadProjects)
</script>

<template>
	<BaseDataTable
		v-model:page="page"
		v-model:size="size"
		v-model:sort="sort"
		:data="rows"
		:total="total"
		:loading="loading"
		@change="loadProjects">
		<template #toolbar>
			<div class="toolbar">
				<el-input
					v-model.trim="keyword"
					:placeholder="t('Components.SearchPlaceholder')"
					maxlength="40"
					clearable
					@keyup.enter="search" />
				<el-button
					v-has="ComponentsPermission.SEARCH"
					type="primary"
					@click="search">
					{{ t('common.Search') }}
				</el-button>
			</div>
		</template>

		<el-table-column
			prop="name"
			:label="t('Components.ProjectName')"
			sortable="custom" />
		<el-table-column
			prop="owner"
			:label="t('Components.Owner')" />
		<el-table-column
			prop="progress"
			:label="t('Components.Progress')"
			sortable="custom">
			<template #default="{ row }">
				<el-progress :percentage="(row as DemoProject).progress" />
			</template>
		</el-table-column>
	</BaseDataTable>
</template>

<style scoped lang="scss">
.toolbar {
	display: flex;
	gap: 8px;
	max-width: 420px;
	margin-bottom: 12px;
}
</style>
