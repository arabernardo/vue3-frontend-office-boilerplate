import { reactive, ref, computed, watch, toRaw } from 'vue'

interface ChangeLogEntry {
	modifyFieldType: string
	oldValue: string
	newValue: string
}

const toTrackedString = (value: unknown): string => {
	if (typeof value === 'string') return value
	if (value == null) return ''
	if (typeof value === 'number' || typeof value === 'boolean') return String(value)
	return ''
}

// // Helper function to capitalize the first letter of every word
// const capitalizeWords = (str: string): string => {
// 	return str.replace(/\b\w/g, (char) => char.toUpperCase())
// }

export function useFormTracking<T extends Record<string, unknown>>(
	initialData: T,
	fieldPermissions: Record<keyof T, boolean>,
	hasDataPermission: boolean
) {
	const isEditing = ref(false)

	// Main form data (actual stored values)
	const formData = reactive<T>({ ...initialData })

	// Temporary data for restricted fields during editing
	const tempData = reactive<Partial<T>>({})
	const changeLog = ref<ChangeLogEntry[]>([])
	const oldValues = ref<Record<string, unknown>>({})

	// Computed display values (handle masking when not editing)
	const displayValues = computed(() => {
		// Object.keys(formData).reduce((acc, key) => {
		// 	const field = key as keyof T
		// 	;(acc as Record<any, any>)[field] =
		// 		isEditing.value || hasDataPermission || fieldPermissions[field]
		// 			? (formData as Record<any, any>)[field]
		// 			: isEditing.value
		// 				? ((tempData as Record<any, any>)[field] ?? '')
		// 				: '**********'
		// 	return acc
		// }, {} as T)

		return Object.keys(formData).reduce((acc, key) => {
			const field = key as keyof T

			Object.defineProperty(acc, field, {
				get: (): T[keyof T] | '**********' => {
					if (
						(isEditing.value && hasDataPermission) ||
						fieldPermissions[field] ||
						hasDataPermission
					) {
						return (formData as unknown as Record<keyof T, T[keyof T]>)[field]
					}
					return '**********'
				},
				set: (newValue) => {
					if (isEditing.value) {
						;(formData as unknown as Record<keyof T, T[keyof T]>)[field] = newValue as T[keyof T]
					}
				},
				enumerable: true,
			})

			return acc
		}, {} as T)
	})

	// Watch for prop updates (sync when API updates data)
	watch(
		() => initialData,
		(newData) => {
			if (!isEditing.value) {
				Object.assign(formData, newData)
			}
		},
		{ deep: true, immediate: true }
	)

	// Start editing - store original values
	const startEditing = () => {
		isEditing.value = true
		Object.assign(oldValues.value, toRaw(formData))
		Object.assign(tempData, {} as Partial<T>)
	}

	// Track changes - only record if values actually change
	const trackChanges = (field: keyof T, newValue: string) => {
		if (!(field in oldValues.value)) {
			oldValues.value[field as string] = toRaw(
				(formData as Record<string, unknown>)[field as string]
			)
		}

		const oldValue = oldValues.value[field as string]

		if (toTrackedString(oldValue) !== newValue) {
			//&& field !== 'postStatus' && field !== 'bannedToPost'
			const existingChangeIndex = changeLog.value.findIndex((log) => log.modifyFieldType === field)

			if (existingChangeIndex !== -1) {
				changeLog.value[existingChangeIndex].newValue = newValue
			} else {
				changeLog.value.push({
					modifyFieldType: field as string,
					oldValue: toTrackedString(oldValue),
					newValue: newValue.toString(),
				})
			}
		} else {
			changeLog.value = changeLog.value.filter((log) => log.modifyFieldType !== field)
		}
	}

	// Watch for changes in formData (track real changes)
	watch(
		formData,
		(newVals) => {
			if (isEditing.value) {
				Object.entries(newVals).forEach(([key, value]) => {
					trackChanges(key, value as string)
				})
			}
		},
		{ deep: true }
	)

	// Watch for changes in tempData (track changes for restricted fields)
	watch(
		tempData,
		(newVals) => {
			if (isEditing.value) {
				Object.entries(newVals).forEach(([key, value]) => {
					trackChanges(key, value as string)
				})
			}
		},
		{ deep: true }
	)

	// Save edits (apply only changed values)
	const saveEdit = () => {
		// Object.assign(formData, toRaw(tempData), toRaw(formData)) // Merge changes
		Object.assign(tempData, {} as Partial<T>)
	}

	// Cancel edits (revert all changes, reset masking if needed)
	const cancelEdit = () => {
		isEditing.value = false
		Object.keys(oldValues.value).forEach((key) => {
			const field = key as keyof T
			if (field !== 'postStatus' && key !== 'bannedToPost') {
				;(formData as Record<string, unknown>)[field as string] = oldValues.value[field as string]
			}
		})
		Object.assign(tempData, {} as Partial<T>)
		changeLog.value = []
	}

	return {
		formData,
		tempData,
		displayValues,
		isEditing,
		startEditing,
		saveEdit,
		cancelEdit,
		changeLog,
	}
}
