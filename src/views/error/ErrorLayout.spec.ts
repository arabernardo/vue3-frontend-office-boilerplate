import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import i18n from '@/lang'
import ErrorLayout from '@/views/error/ErrorLayout.vue'

const push = vi.fn(() => Promise.resolve())
vi.mock('vue-router', () => ({ useRouter: () => ({ push }) }))

describe('ErrorLayout', () => {
	const mountLayout = () =>
		mount(ErrorLayout, {
			props: { code: '404', title: 'Page Not Found', description: 'Missing page' },
			global: { plugins: [i18n] },
		})

	it('renders the code, title and description', () => {
		const wrapper = mountLayout()
		expect(wrapper.text()).toContain('404')
		expect(wrapper.get('h1').text()).toBe('Page Not Found')
		expect(wrapper.text()).toContain('Missing page')
	})

	it('goes to the Dashboard when "Back to Home Page" is clicked', async () => {
		const wrapper = mountLayout()
		await wrapper.get('button').trigger('click')
		expect(push).toHaveBeenCalledWith({ name: 'Dashboard' })
	})
})
