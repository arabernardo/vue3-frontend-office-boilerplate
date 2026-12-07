import { DirectiveBinding } from 'vue'
import { useUserStore } from '@/stores'

const hasPermission = {
	mounted(el: HTMLElement & { __vueOriginalDisplay: string }, binding: DirectiveBinding) {
		if (!binding.value) {
			return true
		}
		const commonStore = useUserStore()
		const userPermissions: string[] = commonStore.permissions
		const requiredPermissions: string[] = Array.isArray(binding.value)
			? (binding.value as string[])
			: [binding.value as string]
		const hasPermission = requiredPermissions.some((permission) =>
			userPermissions.includes(permission)
		)

		if (!hasPermission) {
			el.__vueOriginalDisplay = el.style.display // save the original display for future use
			// el.parentNode?.removeChild(el) // Remove the element from the DOM if no permissions match
			el.style.display = 'none'
		}
	},
	get(permissions: string[] | string) {
		if (!permissions) {
			return true
		}

		const commonStore = useUserStore()
		const userPermissions: string[] = commonStore.permissions
		const requiredPermissions = Array.isArray(permissions) ? permissions : [permissions]
		const hasPermission = requiredPermissions.some((permission: string) =>
			userPermissions.includes(permission)
		)

		return hasPermission
	},
}

export default hasPermission
