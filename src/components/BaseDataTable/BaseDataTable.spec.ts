import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ElementPlus, { ElTable } from 'element-plus'
import i18n from '@/lang'
import BaseDataTable from '@/components/BaseDataTable/BaseDataTable.vue'

interface Row {
	id: number
	name: string
}

const mountTable = (props: { data: Row[]; loading?: boolean; page?: number }) =>
	mount(BaseDataTable<Row>, {
		props: { total: 30, page: props.page ?? 3, size: 10, ...props },
		global: { plugins: [ElementPlus, i18n] },
	})

describe('BaseDataTable', () => {
	it('shows a skeleton on the first load', () => {
		const wrapper = mountTable({ data: [], loading: true })
		expect(wrapper.find('.el-skeleton').exists()).toBe(true)
		expect(wrapper.find('.el-table').exists()).toBe(false)
	})

	it('shows the translated empty state when there are no rows', () => {
		const wrapper = mountTable({ data: [] })
		expect(wrapper.find('.el-empty').exists()).toBe(true)
		expect(wrapper.text()).toContain('No data available')
	})

	it('resets to page 1 and asks for a reload when sorting changes', () => {
		const wrapper = mountTable({ data: [{ id: 1, name: 'A' }] })
		wrapper.findComponent(ElTable).vm.$emit('sort-change', {
			prop: 'name',
			order: 'ascending',
		})
		expect(wrapper.emitted('update:sort')?.[0]).toEqual([{ prop: 'name', order: 'ascending' }])
		expect(wrapper.emitted('update:page')?.[0]).toEqual([1])
		expect(wrapper.emitted('change')).toHaveLength(1)
	})
})
