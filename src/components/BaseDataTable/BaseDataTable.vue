<script setup lang="ts" generic="Row">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { TableSort } from '@/components/BaseDataTable/types'

defineOptions({ name: 'BaseDataTable' })

const props = withDefaults(
	defineProps<{
		/** Rows for the current page. 中文：当前页数据。 */
		data: Row[]
		/** Total rows across all pages. 中文：所有页的总行数。 */
		total: number
		loading?: boolean
		rowKey?: string
		emptyText?: string
		pageSizes?: number[]
		/** Skeleton rows shown on the first load. 中文：首次加载时显示的骨架行数。 */
		skeletonRows?: number
		/** Hide pagination for short, unpaged lists. 中文：短列表可隐藏分页。 */
		showPagination?: boolean
	}>(),
	{
		loading: false,
		rowKey: 'id',
		emptyText: '',
		pageSizes: () => [10, 20, 50],
		skeletonRows: 5,
		showPagination: true,
	}
)

const page = defineModel<number>('page', { required: true })
const size = defineModel<number>('size', { required: true })
const sort = defineModel<TableSort | null>('sort', { default: null })

const emit = defineEmits<{
	/** Page, page size or sort changed: the parent should reload. 中文：页码、每页条数或排序变化，父组件应重新加载。 */
	(e: 'change'): void
}>()

const { t } = useI18n()

// Skeleton only before the first rows arrive; later loads keep rows under an overlay. 中文：仅首次加载显示骨架，后续加载保留数据并显示遮罩。
const showSkeleton = computed(() => props.loading && props.data.length === 0)
const defaultSort = computed(() =>
	sort.value?.order ? { prop: sort.value.prop, order: sort.value.order } : undefined
)

const onSortChange = ({ prop, order }: { prop: string | null; order: TableSort['order'] }) => {
	sort.value = prop && order ? { prop, order } : null
	page.value = 1
	emit('change')
}

const onSizeChange = () => {
	page.value = 1
	emit('change')
}
</script>

<template>
	<div class="base-data-table">
		<div
			v-if="$slots.toolbar"
			class="toolbar">
			<slot name="toolbar" />
		</div>

		<div class="table-wrap">
			<el-skeleton
				v-if="showSkeleton"
				:rows="skeletonRows"
				animated
				class="skeleton" />
			<el-table
				v-else
				v-loading="loading"
				:data="data"
				:row-key="rowKey"
				:default-sort="defaultSort"
				height="100%"
				@sort-change="onSortChange">
				<slot />
				<template #empty>
					<slot name="empty">
						<el-empty
							:description="emptyText || t('common.NoData')"
							:image-size="80" />
					</slot>
				</template>
			</el-table>
		</div>

		<el-pagination
			v-if="showPagination"
			v-model:current-page="page"
			v-model:page-size="size"
			:page-sizes="pageSizes"
			:total="total"
			layout="total, sizes, prev, pager, next"
			background
			class="pagination"
			@size-change="onSizeChange"
			@current-change="emit('change')" />
	</div>
</template>

<style scoped lang="scss">
.base-data-table {
	display: flex;
	flex-direction: column;
	gap: 12px;
	height: 100%;
	min-height: 0;
}

.table-wrap {
	flex: 1;
	min-height: 0;
}

.skeleton {
	padding: 16px;
}

.pagination {
	justify-content: flex-end;
}
</style>
