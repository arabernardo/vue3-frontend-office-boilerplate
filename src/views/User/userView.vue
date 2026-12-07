<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'
import IconEpLock from '~icons/ep/lock'
import IconEpPlus from '~icons/ep/plus'
import MainView from '@/layout/MainView.vue'
import { API_SUCCESS_CODE } from '@/plugins/request'
import { isMockEnabled } from '@/plugins/mock-data'
import { useAuthStore } from '@/stores'
import {
	USER_ROLES,
	USER_STATUSES,
	USER_SORT_FIELDS,
	changeUserStatus,
	EXPORT_MAX_ROWS,
	getUserExportList,
	getUserList,
	getUserStats,
	type User,
	type UserQuery,
	type UserStats,
} from '@/views/User/api'
import { UserPermission } from '@/views/User/utils/permissions'
import { exportToExcel, type ExcelColumn } from '@/utils/exportExcel'
import UserDrawer from '@/views/User/components/UserDrawer.vue'
import { BaseDataTable, type TableSort } from '@/components/BaseDataTable'

defineOptions({ name: 'UserView' })

const { t } = useI18n()

// TODO: remove this mock permission override once real permissions load from the menu/login API. 中文：真实权限接入后删除此 mock 权限覆盖。
if (isMockEnabled) {
	const authStore = useAuthStore()
	authStore.permissions = [...new Set([...authStore.permissions, ...Object.values(UserPermission)])]
}

const DEFAULT_QUERY: UserQuery = { keyword: '', role: '', status: '', page: 1, size: 10 }

const query = reactive<UserQuery>({ ...DEFAULT_QUERY })
const users = ref<User[]>([])
const sort = ref<TableSort | null>(null)
const total = ref(0)
const stats = ref<UserStats>()
const isLoading = ref(false)

const lastUpdatedTime = computed(() => stats.value?.lastUpdated.split(' ')[1] ?? '--')
const lastUpdatedDate = computed(() => stats.value?.lastUpdated.split(' ')[0] ?? '')

const statCards = computed(() => [
	{
		label: t('User.TotalUsers'),
		value: stats.value?.total ?? '--',
		hint: t('User.TotalUsersHint'),
	},
	{
		label: t('User.ActiveUsers'),
		value: stats.value?.active ?? '--',
		hint: t('User.ActiveUsersHint'),
	},
	{ label: t('User.Admins'), value: stats.value?.admins ?? '--', hint: t('User.AdminsHint') },
	{ label: t('User.LastUpdated'), value: lastUpdatedTime.value, hint: lastUpdatedDate.value },
])

const loadStats = async (): Promise<void> => {
	try {
		stats.value = (await getUserStats()).data
	} catch {
		// Stats are secondary; the table shows its own error. 中文：统计为次要信息，表格单独提示错误。
	}
}

const loadUsers = async (): Promise<void> => {
	isLoading.value = true
	try {
		const sortBy = USER_SORT_FIELDS.find((field) => field === sort.value?.prop)
		const res = await getUserList({
			...query,
			sortBy,
			sortOrder: sortBy ? (sort.value?.order === 'ascending' ? 'asc' : 'desc') : undefined,
		})
		users.value = res.data?.list ?? []
		total.value = res.data?.total ?? 0
	} catch {
		users.value = []
		total.value = 0
		ElMessage.error(t('User.LoadFailed'))
	} finally {
		isLoading.value = false
	}
}

const isExporting = ref(false)

// Export every row matching the current filters, not just this page. 中文：导出符合当前筛选条件的全部数据，而不仅是当前页。
const onExport = async (): Promise<void> => {
	isExporting.value = true
	try {
		const { keyword, role, status } = query
		const res = await getUserExportList({ keyword, role, status })
		const rows = res.data?.list ?? []
		if (res.errorCode !== API_SUCCESS_CODE) throw new Error('export failed')
		if (rows.length === 0) {
			ElMessage.warning(t('User.ExportEmpty'))
			return
		}

		const columns: ExcelColumn<User>[] = [
			{ header: t('User.Name'), value: (row) => row.name, width: 20 },
			{ header: t('User.Email'), value: (row) => row.email, width: 28 },
			{ header: t('User.Role'), value: (row) => t(`User.Roles.${row.role}`) },
			{ header: t('User.Department'), value: (row) => row.department },
			{ header: t('User.Status'), value: (row) => t(`User.Statuses.${row.status}`), width: 12 },
			{ header: t('User.Remarks'), value: (row) => row.remarks, width: 30 },
			{ header: t('User.UpdatedBy'), value: (row) => row.updatedBy },
			{ header: t('User.UpdatedAt'), value: (row) => row.updatedAt, width: 20 },
		]
		await exportToExcel(t('User.ExportFileName'), t('User.ExportSheetName'), columns, rows)

		if ((res.data?.total ?? 0) > EXPORT_MAX_ROWS) {
			ElMessage.warning(t('User.ExportTruncated', { max: EXPORT_MAX_ROWS }))
		}
	} catch {
		ElMessage.error(t('User.ExportFailed'))
	} finally {
		isExporting.value = false
	}
}

const refresh = (): Promise<[void, void]> => Promise.all([loadUsers(), loadStats()])

const onSearch = (): void => {
	query.page = 1
	void loadUsers()
}

const onReset = (): void => {
	Object.assign(query, DEFAULT_QUERY)
	void loadUsers()
}

onMounted(() => void refresh())

const drawerVisible = ref(false)
const editingUser = ref<User>()

const openCreate = (): void => {
	editingUser.value = undefined
	drawerVisible.value = true
}

const openEdit = (user: User): void => {
	editingUser.value = user
	drawerVisible.value = true
}

const toggleStatus = async (user: User): Promise<void> => {
	const nextStatus = user.status === 'active' ? 'inactive' : 'active'
	const message = t(nextStatus === 'active' ? 'User.ConfirmActivate' : 'User.ConfirmDeactivate', {
		name: user.name,
	})

	try {
		await ElMessageBox.confirm(message, t('User.ConfirmTitle'), {
			type: 'warning',
			confirmButtonText: t(nextStatus === 'active' ? 'User.Activate' : 'User.Deactivate'),
			cancelButtonText: t('User.Cancel'),
		})
	} catch {
		return // cancelled 中文：用户取消
	}

	try {
		const res = await changeUserStatus(user.id, nextStatus)
		if (res.errorCode !== API_SUCCESS_CODE) throw new Error('status change failed')
		ElMessage.success(t('User.StatusSuccess'))
		await refresh()
	} catch {
		ElMessage.error(t('User.SaveFailed'))
	}
}
</script>

<template>
	<div class="user-view">
		<MainView>
			<template #form>
				<header class="page-header">
					<div>
						<h2 class="page-title">{{ t('User.Title') }}</h2>
						<p class="page-subtitle">{{ t('User.Subtitle') }}</p>
					</div>
					<el-button
						v-has="UserPermission.CREATE"
						type="primary"
						:icon="IconEpPlus"
						@click="openCreate">
						{{ t('User.CreateUser') }}
					</el-button>
				</header>

				<section class="stat-grid">
					<div
						v-for="card in statCards"
						:key="card.label"
						class="card stat-card">
						<div class="stat-label">{{ card.label }}</div>
						<div class="stat-value">{{ card.value }}</div>
						<div class="stat-hint">{{ card.hint }}</div>
					</div>
				</section>

				<section class="card filter-bar">
					<el-input
						v-model="query.keyword"
						:placeholder="t('User.SearchPlaceholder')"
						clearable
						maxlength="100"
						class="filter-keyword"
						@keyup.enter="onSearch" />
					<el-select
						v-model="query.role"
						:placeholder="t('User.AllRoles')"
						clearable
						class="filter-select">
						<el-option
							v-for="role in USER_ROLES"
							:key="role"
							:label="t(`User.Roles.${role}`)"
							:value="role" />
					</el-select>
					<el-select
						v-model="query.status"
						:placeholder="t('User.AllStatuses')"
						clearable
						class="filter-select">
						<el-option
							v-for="status in USER_STATUSES"
							:key="status"
							:label="t(`User.Statuses.${status}`)"
							:value="status" />
					</el-select>
					<el-button
						v-has="UserPermission.SEARCH"
						type="primary"
						class="filter-button"
						@click="onSearch">
						{{ t('User.Search') }}
					</el-button>
					<el-button
						v-has="UserPermission.EXPORT"
						class="filter-button"
						:loading="isExporting"
						@click="onExport">
						{{ t('User.Export') }}
					</el-button>
					<el-button
						v-has="UserPermission.RESET"
						class="filter-button"
						@click="onReset">
						{{ t('User.ResetFilters') }}
					</el-button>
				</section>
			</template>

			<template #table>
				<div class="card table-card">
					<BaseDataTable
						v-model:page="query.page"
						v-model:size="query.size"
						v-model:sort="sort"
						:data="users"
						:total="total"
						:loading="isLoading"
						:empty-text="t('User.NoData')"
						@change="loadUsers">
						<el-table-column
							:label="t('User.Name')"
							prop="name"
							sortable="custom"
							min-width="180">
							<template #default="{ row }: { row: User }">
								<div class="cell-name">{{ row.name }}</div>
								<div class="cell-sub">{{ row.department }}</div>
							</template>
						</el-table-column>

						<el-table-column min-width="240">
							<template #header>
								<span class="locked-header">
									<el-icon><IconEpLock /></el-icon>
									{{ t('User.EmailLocked') }}
								</span>
							</template>
							<template #default="{ row }: { row: User }">{{ row.email }}</template>
						</el-table-column>

						<el-table-column
							:label="t('User.Role')"
							min-width="120">
							<template #default="{ row }: { row: User }">
								{{ t(`User.Roles.${row.role}`) }}
							</template>
						</el-table-column>

						<el-table-column
							:label="t('User.Status')"
							align="center"
							width="120">
							<template #default="{ row }: { row: User }">
								<el-tag
									:type="row.status === 'active' ? 'success' : 'info'"
									round>
									{{ t(`User.Statuses.${row.status}`) }}
								</el-tag>
							</template>
						</el-table-column>

						<el-table-column
							:label="t('User.UpdatedBy')"
							prop="updatedBy"
							min-width="120" />
						<el-table-column
							:label="t('User.UpdatedAt')"
							prop="updatedAt"
							sortable="custom"
							min-width="180" />

						<el-table-column
							:label="t('User.Actions')"
							align="center"
							width="220"
							fixed="right">
							<template #default="{ row }: { row: User }">
								<el-button
									v-has="UserPermission.EDIT"
									type="primary"
									plain
									size="small"
									@click="openEdit(row)">
									{{ t('User.Edit') }}
								</el-button>
								<el-button
									v-has="
										row.status === 'active' ? UserPermission.DEACTIVATE : UserPermission.ACTIVATE
									"
									:type="row.status === 'active' ? 'danger' : 'success'"
									plain
									size="small"
									@click="toggleStatus(row)">
									{{ t(row.status === 'active' ? 'User.Deactivate' : 'User.Activate') }}
								</el-button>
							</template>
						</el-table-column>
					</BaseDataTable>
				</div>
			</template>
		</MainView>

		<UserDrawer
			v-if="drawerVisible"
			:user="editingUser"
			@saved="refresh"
			@close="drawerVisible = false" />
	</div>
</template>

<style scoped lang="scss">
$border: #ebeef5;
$muted: #909399;

.user-view {
	height: 100%;
}

.card {
	background: #ffffff;
	border: 1px solid $border;
	border-radius: 8px;
}

.page-header {
	display: flex;
	align-items: flex-end;
	justify-content: space-between;
	gap: 16px;
	margin-bottom: 20px;
}

.page-title {
	margin: 0 0 6px;
	font-size: 22px;
	font-weight: 700;
	color: #1f2d3d;
}

.page-subtitle {
	margin: 0;
	font-size: 14px;
	color: #606266;
}

.stat-grid {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	gap: 16px;
	margin-bottom: 16px;
}

.stat-card {
	padding: 18px 22px;
}

.stat-label {
	font-size: 14px;
	color: #606266;
}

.stat-value {
	margin: 4px 0;
	font-size: 30px;
	font-weight: 700;
	line-height: 1.2;
	color: #1f2d3d;
}

.stat-hint {
	font-size: 13px;
	color: $muted;
}

.filter-bar {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 12px;
	margin-bottom: 16px;
	padding: 16px 20px;
}

.filter-keyword {
	width: 280px;
}

.filter-select {
	width: 160px;
}

.filter-button {
	min-width: 120px;
	margin-left: 0;
}

.table-card {
	height: 100%;
	padding: 16px 20px;

	:deep(th.el-table__cell) {
		font-weight: 600;
		color: #1f2d3d;
		background: #eef3fd;
	}
}

.locked-header {
	display: inline-flex;
	align-items: center;
	gap: 4px;
}

.cell-name {
	font-weight: 500;
	color: #303133;
}

.cell-sub {
	font-size: 12px;
	color: $muted;
}

@media (max-width: 1200px) {
	.stat-grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}
</style>
