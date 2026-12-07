// Global types
type Head = {
	code: string
	message: string
	fieldErrs?: string | null
}

type Body<T> = {
	data?: T
	pageNo?: number
	pageSize?: number
	totalRows?: number
	totalPages?: number
}

export type BaseResponse<T> = {
	head: Head
	body: Body<T>
}

export type ResponseType<T> = {
	message?: string
	code?: number
	data?: T
	total?: number
	success?: boolean
}
