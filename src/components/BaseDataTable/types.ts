/** Server-side sort state; `order: null` means unsorted. 中文：服务端排序状态；order 为 null 表示不排序。 */
export interface TableSort {
	prop: string
	order: 'ascending' | 'descending' | null
}
