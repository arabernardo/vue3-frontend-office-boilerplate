import { Ref, isRef } from 'vue'

interface DateFieldConfig {
	keywordFields: string[]
	dateFields: {
		start: string
		end: string
	}
	defaultDates?: {
		start: string | Date
		end: string | Date
	}
}

// Dynamic date field toggle
export function useDateFieldToggle<T extends Record<string, unknown>>(
	formData: Ref<T> | T,
	config: DateFieldConfig
) {
	const updateDateFieldState = () => {
		const data: Record<string, unknown> = isRef(formData) ? formData.value : formData

		const hasKeyword = config.keywordFields.some((field) => {
			const value = data[field]
			if (typeof value === 'string') return value.trim() !== ''
			if (typeof value === 'number' || typeof value === 'boolean') return true
			return false
		})

		if (hasKeyword) {
			data[config.dateFields.start] = ''
			data[config.dateFields.end] = ''
		} else {
			const startIsEmpty = !data[config.dateFields.start]
			const endIsEmpty = !data[config.dateFields.end]

			if (config.defaultDates && (startIsEmpty || endIsEmpty)) {
				data[config.dateFields.start] = config.defaultDates.start
				data[config.dateFields.end] = config.defaultDates.end
			}
		}
	}

	return {
		updateDateFieldState,
	}
}
