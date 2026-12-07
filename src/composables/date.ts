// date: date format

// Type aliases for time picker disabled functions (hour: 0-23, minute: 0-59)
type GetDisabledHours = number
type GetDisabledMinutes = number

// time: ex. 00:00:00, 23:59:59, etc.
export const useSetTime = (date: Date | string, time: string = ''): string => {
	// validate if empty
	if (!date) return ''

	const today = new Date(date)

	const validatedTime = useValidateTime(time)

	const year = today.getFullYear()
	const month = String(today.getMonth() + 1).padStart(2, '0')
	const day = String(today.getDate()).padStart(2, '0')

	const hours = String(today.getHours()).padStart(2, '0')
	const minutes = String(today.getMinutes()).padStart(2, '0')
	const seconds = String(today.getSeconds()).padStart(2, '0')

	const defaultTime = `${hours}:${minutes}:${seconds}`

	const newTime = time ? validatedTime : defaultTime

	return `${year}-${month}-${day} ${newTime}`
}

// time: ex. 00:00:00, 23:59:59, etc.
const useValidateTime = (format: string = ''): string => {
	const defaultTime = '00:00:00'

	if (!format) return ''

	const arr = format.split(':')

	if (arr.length !== 3) return defaultTime

	if (Number(arr[0]) > 23) {
		return defaultTime
	}

	if (Number(arr[1]) > 59 || Number(arr[2]) > 59) {
		return defaultTime
	}

	return format
}

// Disable dates before the start date, after 1 day, or after the current date
export const useDisableAfter1EndDate = (time: Date, sDate: Date) => {
	const startDate = new Date(sDate)
	const endDate = new Date(startDate)
	endDate.setDate(endDate.getDate())
	return (
		time.setHours(0, 0, 0, 0) < startDate.setHours(0, 0, 0, 0) ||
		time.setHours(0, 0, 0, 0) > endDate.setHours(0, 0, 0, 0)
	)
}

// Disable dates before the start date, after 7 days, or after the current date
export const useDisableAfter7EndDate = (time: Date, sDate: Date) => {
	const currentDate = new Date()
	const startDate = new Date(sDate)
	const endDate = new Date(startDate)
	endDate.setDate(endDate.getDate() + 6)
	return (
		time.setHours(0, 0, 0, 0) < startDate.setHours(0, 0, 0, 0) ||
		time.setHours(0, 0, 0, 0) > endDate.setHours(0, 0, 0, 0) ||
		time.setHours(0, 0, 0, 0) > currentDate.setHours(0, 0, 0, 0)
	)
}

// Disable dates before the start date, after 30 days, or after the current date
export const useDisableAfter31EndDate = (time: Date, sDate: Date) => {
	const currentDate = new Date()
	const startDate = new Date(sDate)
	const endDate = new Date(startDate)
	endDate.setDate(endDate.getDate() + 30)
	return (
		time.setHours(0, 0, 0, 0) < startDate.setHours(0, 0, 0, 0) ||
		time.setHours(0, 0, 0, 0) > endDate.setHours(0, 0, 0, 0) ||
		time.setHours(0, 0, 0, 0) > currentDate.setHours(0, 0, 0, 0)
	)
}

// Limit search to same day
export const useDisableSameDay = (time: Date, sDate: Date) => {
	const currentDate = new Date()
	const startDate = new Date(sDate)
	const endDate = new Date(startDate)
	endDate.setDate(endDate.getDate())
	return (
		time.setHours(0, 0, 0, 0) < startDate.setHours(0, 0, 0, 0) ||
		time.setHours(0, 0, 0, 0) > endDate.setHours(0, 0, 0, 0) ||
		time.setHours(0, 0, 0, 0) > currentDate.setHours(0, 0, 0, 0)
	)
}

// Limit to 1 year
export const useDisableAfterAYearEndDate = (time: Date, sDate: Date) => {
	const currentDate = new Date()
	const startDate = new Date(sDate)
	const endDate = new Date(startDate)
	endDate.setDate(endDate.getDate() + 365)
	return (
		time.setHours(0, 0, 0, 0) < startDate.setHours(0, 0, 0, 0) ||
		time.setHours(0, 0, 0, 0) > endDate.setHours(0, 0, 0, 0) ||
		time.setHours(0, 0, 0, 0) > currentDate.setHours(0, 0, 0, 0)
	)
}

// disable dates after current date
export const useDisableDefaultStartDate = (time: Date) => {
	return time.getTime() > Date.now()
}

// disable dates before the selected start time and dates after current date
export const useDisableDefaultEndDate = (time: Date, sDate: Date) => {
	const currentDate = new Date()
	const startDate = new Date(sDate)
	return (
		time.setHours(0, 0, 0, 0) < startDate.setHours(0, 0, 0, 0) ||
		time.setHours(0, 0, 0, 0) > currentDate.setHours(0, 0, 0, 0)
	)
}

// disable other dates other than the first date
export const useDisableOtherDates = (time: Date, sDate: Date) => {
	const start = new Date(sDate)
	return (
		time.setHours(0, 0, 0, 0) < start.setHours(0, 0, 0, 0) ||
		time.setHours(0, 0, 0, 0) > start.setHours(0, 0, 0, 0)
	) // only date is validated
}

const makeRange = (start: number, end: number): number[] => {
	const result: number[] = []
	for (let i: number = start; i <= end; i++) {
		result.push(i)
	}
	return result
}

export const useDisabledHours = (start: Date) => {
	return makeRange(0, start.getHours() - 1)
}

export const useDisabledMinutes = (
	hour: GetDisabledHours,
	startTime: Date
): number[] | undefined => {
	const startHour: GetDisabledHours = startTime.getHours()

	if (hour === startHour) {
		return makeRange(0, startTime.getMinutes() - 1)
	}

	if (hour < startHour) {
		return makeRange(0, 59)
	}
}

export const useDisabledSeconds = (
	hour: GetDisabledHours,
	minute: GetDisabledMinutes,
	startTime: Date
): number[] => {
	const startHour: GetDisabledHours = startTime.getHours()
	const startMinute: GetDisabledMinutes = startTime.getMinutes()

	if (hour < startHour) {
		return makeRange(0, 59)
	} else if (hour === startHour && minute === startMinute) {
		return makeRange(0, startTime.getSeconds() - 1)
	} else if (hour === startHour && minute < startMinute) {
		return makeRange(0, 59)
	}

	return []
}

export const useValidateDateBegin = (date: Date) => {
	if (date) {
		const inputDate = new Date(date)
		const currentDate = new Date()

		// If the date is in the future, set it to current date
		if (inputDate > currentDate) {
			return useSetTime(currentDate, '23:59:59')
		}

		return useSetTime(inputDate, '23:59:59')
	}
	return ''
}

export function useValidateDateEnd(date: Date, startDate: Date) {
	if (!date) return ''

	const start = new Date(startDate)

	if (date < start) {
		return start
	}

	return date
}

export const useYesterdayDate = () => {
	const currentDate = new Date()
	const yesterday = new Date(currentDate)
	yesterday.setDate(currentDate.getDate() - 1)
	const sevenDaysLater = new Date()
	sevenDaysLater.setDate(yesterday.getDate() + 6)

	return (
		useSetTime(new Date(yesterday), '00:00:00') +
		`, ` +
		useSetTime(new Date(sevenDaysLater), '23:59:59')
	)
}

export function getDateOnly(dateTime: Date): string {
	return dateTime.toISOString().split('T')[0] // Returns 'YYYY-MM-DD'
}

export const getLast7DaysRange = () => {
	const endDate = new Date()
	endDate.setHours(23, 59, 59, 599)

	const startDate = new Date()
	startDate.setDate(endDate.getDate() - 6)
	startDate.setHours(0, 0, 0, 0)

	return {
		startDate: useSetTime(startDate),
		endDate: useSetTime(endDate),
	}
}

export const getLastMonthRange = () => {
	const endDate = new Date()
	endDate.setHours(23, 59, 59, 599)

	const startDate = new Date()
	startDate.setMonth(endDate.getMonth() - 1)
	startDate.setDate(startDate.getDate() + 1) // Add one day so start is one month ago + 1 day
	startDate.setHours(0, 0, 0, 0)

	return {
		startDate: useSetTime(startDate),
		endDate: useSetTime(endDate),
	}
}

// YYYY-MM-DD HH:mm:ss
export const formatDateTime = (date: string | Date) => {
	if (!date) return ''
	const d = new Date(date)
	return d.toISOString().slice(0, 19).replace('T', ' ')
}

export const formatDateOnly = (date: string | Date) => {
	if (!date) return ''
	const d = new Date(date)
	const year = d.getFullYear()
	const month = String(d.getMonth() + 1).padStart(2, '0')
	const day = String(d.getDate()).padStart(2, '0')
	return `${year}-${month}-${day}`
}

export const formatToLocalDateTime = (date: string | Date) => {
	if (!date) return ''
	const d = new Date(date)

	const year = d.getFullYear()
	const month = String(d.getMonth() + 1).padStart(2, '0')
	const day = String(d.getDate()).padStart(2, '0')
	const hours = String(d.getHours()).padStart(2, '0')
	const minutes = String(d.getMinutes()).padStart(2, '0')
	const seconds = String(d.getSeconds()).padStart(2, '0')

	return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

export const getCurrentDateRange = () => {
	const startDate = new Date()
	startDate.setHours(0, 0, 0, 0)

	const endDate = new Date()
	endDate.setHours(23, 59, 59, 599)

	return {
		startDate: useSetTime(startDate),
		endDate: useSetTime(endDate),
	}
}

export const getLast30DaysRange = () => {
	const endDate = new Date()
	endDate.setHours(23, 59, 59, 0)

	const startDate = new Date()
	startDate.setDate(endDate.getDate() - 30)
	startDate.setHours(0, 0, 0, 0)

	return { startDate, endDate }
}

export const useCalculateEndDateWithCap = (
	startDate: Date | string | null | undefined,
	daysToAdd: number = 6
): string => {
	if (!startDate) return ''

	const start = new Date(startDate)
	const endDate = new Date(start)
	endDate.setDate(endDate.getDate() + daysToAdd)
	endDate.setHours(23, 59, 59, 599)

	// Cap end date at today if it exceeds current date
	const today = new Date()
	today.setHours(23, 59, 59, 599)

	if (endDate > today) {
		return useSetTime(today)
	}

	return useSetTime(endDate)
}

// Helper function to set time to start of day (00:00:00)
export const setStartOfDay = (date: Date): Date => {
	const newDate = new Date(date)
	newDate.setHours(0, 0, 0, 0)
	return newDate
}

// Helper function to set time to end of day (23:59:59)
export const setEndOfDay = (date: Date): Date => {
	const newDate = new Date(date)
	newDate.setHours(23, 59, 59, 999)
	return newDate
}
