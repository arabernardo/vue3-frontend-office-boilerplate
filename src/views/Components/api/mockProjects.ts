export interface DemoProject {
	id: number
	name: string
	owner: string
	progress: number
}

export interface DemoProjectQuery {
	page: number
	size: number
	keyword?: string
	sortBy?: DemoProjectSortField
	sortOrder?: 'asc' | 'desc'
}

/** Columns the mock server allows sorting by. 中文：mock 服务端允许排序的列。 */
export const DEMO_PROJECT_SORT_FIELDS = ['name', 'progress'] as const
export type DemoProjectSortField = (typeof DEMO_PROJECT_SORT_FIELDS)[number]

const OWNERS = ['admin', 'alice', 'bob', 'carol']
const SEED: DemoProject[] = Array.from({ length: 42 }, (_, index) => ({
	id: index + 1,
	name: `Project ${String(index + 1).padStart(2, '0')}`,
	owner: OWNERS[index % OWNERS.length] ?? 'admin',
	progress: (index * 37) % 101,
}))

/** Fake paged endpoint for the BaseDataTable demo: filter, sort, then page. 中文：BaseDataTable 演示用的分页 mock：过滤、排序、分页。 */
export const fetchDemoProjects = async (
	query: DemoProjectQuery
): Promise<{ list: DemoProject[]; total: number }> => {
	await new Promise((resolve) => setTimeout(resolve, 400))

	const keyword = query.keyword?.trim().toLowerCase() ?? ''
	const filtered = keyword
		? SEED.filter((row) => row.name.toLowerCase().includes(keyword) || row.owner.includes(keyword))
		: [...SEED]

	const { sortBy, sortOrder } = query
	if (sortBy && DEMO_PROJECT_SORT_FIELDS.includes(sortBy)) {
		const direction = sortOrder === 'desc' ? -1 : 1
		filtered.sort(
			(a, b) => (a[sortBy] > b[sortBy] ? 1 : a[sortBy] < b[sortBy] ? -1 : 0) * direction
		)
	}

	const start = (query.page - 1) * query.size
	return { list: filtered.slice(start, start + query.size), total: filtered.length }
}
