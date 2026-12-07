import { DirectiveBinding, watch, type WatchStopHandle } from 'vue'
import { useAuthStore } from '@/stores'

type PermissionValue = string | string[] | undefined

type HasElement = HTMLElement & {
	__vHasValue?: PermissionValue
	__vHasHidden?: boolean
	__vHasOriginalDisplay?: string
	__vHasStop?: WatchStopHandle
}

const check = (permissions: PermissionValue): boolean => {
	if (!permissions || permissions.length === 0) {
		return true
	}

	const userPermissions: string[] = useAuthStore().permissions
	const requiredPermissions = Array.isArray(permissions) ? permissions : [permissions]
	return requiredPermissions.some((permission) => userPermissions.includes(permission))
}

const apply = (el: HasElement): void => {
	const allowed = check(el.__vHasValue)
	if (!allowed && !el.__vHasHidden) {
		el.__vHasOriginalDisplay = el.style.display
		el.style.display = 'none'
		el.__vHasHidden = true
	} else if (allowed && el.__vHasHidden) {
		el.style.display = el.__vHasOriginalDisplay ?? ''
		el.__vHasHidden = false
	}
}

const hasPermission = {
	mounted(el: HasElement, binding: DirectiveBinding<PermissionValue>) {
		el.__vHasValue = binding.value
		apply(el)
		// Re-check when permissions load or change after mount. 中文：权限在挂载后加载或变化时重新校验。
		el.__vHasStop = watch(
			() => useAuthStore().permissions,
			() => apply(el)
		)
	},
	updated(el: HasElement, binding: DirectiveBinding<PermissionValue>) {
		el.__vHasValue = binding.value
		apply(el)
	},
	unmounted(el: HasElement) {
		el.__vHasStop?.()
	},
	get(permissions: string[] | string): boolean {
		return check(permissions)
	},
}

export default hasPermission
