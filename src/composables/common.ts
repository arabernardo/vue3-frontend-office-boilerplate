import { ElMessage, type UploadFile } from 'element-plus'
import { useUserStore } from '@/stores'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

export interface Page {
	pageNo: number
	pageSize: number
	sortBy?: string
}

export interface ColumnVO {
	prop: string
	label: string
	minWidth: number
	sortable: boolean
}

export const appMode = computed(() => {
	let env = 'PROD' // default
	const hostname = window.location.hostname

	if (hostname.includes('uatnalfront66.com')) {
		env = 'UAT'
	} else if (hostname.includes('localhost') || hostname.includes('dgfat')) {
		env = 'DEV'
	}

	return env
})

export const ACCEPTED_TYPES = {
	image: ['image/jpeg', 'image/png', 'image/gif'],
	excel: [
		'application/vnd.ms-excel',
		'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
	],
	csv: ['text/csv'],
}

export const imageTypes = '.jpg,.jpeg,.png,.gif'
export const fileTypes = '.xlsx,.csv'

export function loopEnum(enumObj: Record<string, string | number>): string[] {
	// Loop through enum values
	const value: string[] = []
	for (const key in enumObj) {
		if (typeof enumObj[key] === 'string') {
			value.push(enumObj[key])
		}
	}
	return value
}

// check format if have whitespaces
export const checkFormat = (value: string) => {
	const regex = /\s/
	return regex.test(value)
}

// check if all numeric
export const checkNumberFormat = (value: string) => {
	return typeof Number(value) !== 'number' || isNaN(Number(value))
}

// check format if have special characters
export const checkSpecial = (value: string) => {
	const regex = /[^a-zA-Z0-9\s]/g
	return regex.test(value)
}

export const checkLettersOnly = (value: string) => {
	return /[^a-zA-Z]/.test(value)
}

// check for chinese chars
export const containsChineseCharacters = (input: string): boolean => {
	// Unicode range for common Chinese characters
	const chineseRegex = /[\u4e00-\u9fff]/
	return chineseRegex.test(input)
}

// Function to validate file type based on upload type
export const beforeUpload = (file: UploadFile, type: 'image' | 'excel' | 'csv') => {
	// const acceptedTypes = ACCEPTED_TYPES[type]
	const acceptedTypes: string[] = []
	const fileType = type === 'image' ? 'JPG/JPEG' : type === 'excel' ? 'XLS/XLSX' : 'CSV'
	const uploadType = file.raw?.type ?? ''

	if (!acceptedTypes.includes(uploadType)) {
		ElMessage.error(`Only ${fileType} is accepted.`)
		return false
	}
	return true
}

export const svg = `
  <path class="path" d="
    M 30 15
    L 28 17
    M 25.61 25.61
    A 15 15, 0, 0, 1, 15 30
    A 15 15, 0, 1, 1, 27.99 7.5
    L 15 15
  " style="stroke-width: 4px; fill: rgba(0, 0, 0, 0)"/>`

// amount formatter
export const amountFormatter = (value: string | number) => {
	if (Number(value) >= 0) {
		return (
			'₱' +
			Number(value)
				.toFixed(2)
				.toString()
				.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
		)
	}

	return ''
}

// number formatter
export const numberFormatter = (value: string | number) => {
	if (Number(value) >= 0) {
		return Number(value)
			.toString()
			.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
	}

	return '-'
}

export const moneyFormatter = (value: string | number) => {
	if (Number(value) >= 0) {
		return Number(value)
			.toFixed(2)
			.toString()
			.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
	}

	return ''
}

export const validateEmail = (email: string): boolean => {
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
	return emailRegex.test(email)
}

export const validatePhone = (phone: string): boolean => {
	const phoneRegex = /^[0-9+\-\s]+$/
	return phoneRegex.test(phone)
}

export const validateTextOnly = (text: string): boolean => {
	return /^[a-zA-ZñÑ\s\-.]+$/.test(text) // add support for spanish characters, hyphens and periods
}

export function mergeWithoutOverwriting(
	target: Record<string, unknown>,
	source: Record<string, unknown>
) {
	const result = { ...target }

	for (const key in source) {
		const value = source[key]
		const isValueValid = value !== undefined && value !== null && value !== ''

		if (!(key in result) || isValueValid) {
			result[key] = isValueValid ? value : result[key]
		}
	}

	return result
}

export const maskString = (str: string) => {
	return '*'.repeat(str.length)
}

export const checkDataPermission = (permission: boolean, value: string) => {
	if (permission) {
		return value !== '' || value !== null ? value : ''
	} else {
		return value == '' || value == null ? '' : '**********'
	}
}

export const maskingData = (permission: boolean, str: string) => {
	if (!str) return ``
	if (str.length <= 5) {
		return str
	}

	const firstTwo = str.slice(0, 2)
	const lastThree = str.slice(-3)
	const numMasked = str.length - 5
	const mask = '*'.repeat(numMasked)

	return `${firstTwo}${mask}${lastThree}`
}

interface DataPermissionEntry {
	hasPermission: boolean
}

interface DataPermissionMap {
	Account?: DataPermissionEntry[]
}

export const hasAccountPermission = computed((): boolean => {
	const userStore = useUserStore()
	const permission = userStore.getDataPermission as DataPermissionMap

	return permission.Account?.[0]?.hasPermission ?? false
})

export const removeEmpty = (obj: Record<string, unknown>) => {
	return Object.fromEntries(
		Object.entries(obj).filter(([, value]) => value !== '' && value !== null)
	)
}

export const paginationTranslation = () => {
	const { t } = useI18n()
	return {
		itemsPerPage: t('pagination.itemsPerPage'),
		prev: t('pagination.prev'),
		next: t('pagination.next'),
		jumpTo: t('pagination.jumpTo'),
		page: t('pagination.page'),
	}
}

export const gameKinds = {
	1: 'SPORTS',
	3: 'POKER',
	5: 'SLOT',
	6: 'OSM',
	8: 'FISHING',
	17: 'CASINO',
	22: 'VIRTUAL SPORTS',
	27: 'BINGO',
	30: 'SPECIALTY GAMES',
}

export const listFormatter = (list: string) => {
	// sample ", C66_1," - remove the preceding and trailing commas, filter empty values, and return formatted list
	return list
		.split(',')
		.map((item) => item.trim())
		.filter(Boolean)
		.join(', ')
}

interface SelectOption {
	value: string | number
	label: string
}

export const optionFormatter = (list: SelectOption[], value: string | number): string => {
	if (!list || list.length === 0) return ''
	const item = list.find((option) => Number(option.value) === Number(value))
	return item ? item.label : ''
}

export const isDevelopment = computed(
	() =>
		import.meta.env.DEV ||
		import.meta.env.MODE === 'development' ||
		window.location.href.includes('localhost')
)

export const lineBreakFormatter = (text: string | undefined) => {
	if (!text) return ''
	return text.includes('<br/>') ? text : text.replace(/\r?\n/g, '<br>')
}

export const hasButtonPermission = (permissionName: string): boolean => {
	const userStore = useUserStore()
	const permissions = userStore.permissions
	return permissions.includes(permissionName) || false
}

export const downloadFile = (link: string) => {
	console.log('downloading...')
	const anchor = document.createElement('a')
	anchor.href = link
	anchor.download = 'download.xlsx'
	anchor.target = '_blank'
	document.body.appendChild(anchor)
	anchor.click()
	document.body.removeChild(anchor)
}
