import { startCase, toLower } from 'lodash'

export const mapEnumToOptions = <T extends number | string>(
	enumObj: {
		[key: string]: T
	},
	options?: {
		encloseValue?: boolean
	}
): Array<{ value: T; label: string }> => {
	return (
		Object.entries(enumObj)
			// Apply filter without destructuring in parameters
			.filter(([key]) => {
				// Exclude numeric keys to avoid processing reverse-mapped numeric enum values
				return isNaN(Number(key))
			})
			.map(([key, value]) => {
				const label = startCase(toLower(key))
				return {
					value,
					label: options?.encloseValue ? `${label} (${value})` : label,
				}
			})
	)
}

export const cleanPayload = (payload: Record<string, unknown>) => {
	const clean: Record<string, unknown> = {}

	for (const key in payload) {
		const value = payload[key]

		if (value !== '' && value !== null && value !== undefined) {
			clean[key] = value
		}
	}

	return clean
}
