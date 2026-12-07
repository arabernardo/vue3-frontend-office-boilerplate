import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import hasPermission from '@/directives/has'
import { useAuthStore } from '@/stores'

const mountButton = (permission: string) =>
	mount(
		{ template: `<button v-has="'${permission}'">Edit</button>` },
		{ global: { directives: { has: hasPermission } } }
	)

describe('v-has directive', () => {
	beforeEach(() => {
		setActivePinia(createPinia())
	})

	it('hides the element when the user lacks the permission', () => {
		const wrapper = mountButton('Demo_EDIT')
		expect(wrapper.get('button').element.style.display).toBe('none')
	})

	it('shows the element once the permission loads after mount', async () => {
		const wrapper = mountButton('Demo_EDIT')
		useAuthStore().permissions = ['Demo_EDIT']
		await nextTick()
		expect(wrapper.get('button').element.style.display).toBe('')
	})

	it('get() checks permissions outside templates', () => {
		useAuthStore().permissions = ['Demo_SEARCH']
		expect(hasPermission.get('Demo_SEARCH')).toBe(true)
		expect(hasPermission.get('Demo_DELETE')).toBe(false)
	})
})
