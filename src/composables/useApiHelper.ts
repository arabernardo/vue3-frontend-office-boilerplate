import service from '@/plugins/request'

export const apiHelper = (model: string) => {
	const post = async (path: string, data: Record<string, unknown> = {}) => {
		return await service({
			url: model + path,
			method: 'POST',
			data,
			loading: true,
			headers: {
				'Content-Type': 'application/json',
			},
		})
	}

	const getOne = async (id: number | string, path?: string) => {
		return await service({
			url: `${model}${path ?? ''}/${id}`,
			method: 'GET',
			loading: true,
			headers: {
				'Content-Type': 'application/json',
			},
		})
	}

	const get = async (path: string = '') => {
		return await service({
			url: model + path,
			method: 'GET',
			loading: true,
			headers: {
				'Content-Type': 'application/json',
			},
		})
	}

	const upload = async (path: string, data: Record<string, unknown> | FormData) => {
		return await service({
			url: model + path,
			method: 'POST',
			data,
			loading: true,
			headers: {
				'Content-Type': 'multipart/form-data',
			},
		})
	}

	const download = async (path: string, data: Record<string, unknown> = {}) => {
		return await service({
			url: model + path,
			method: 'POST',
			data,
			responseType: 'blob',
			loading: true,
			headers: {
				'Content-Type': 'application/json',
			},
		})
	}

	return {
		post,
		getOne,
		get,
		upload,
		download,
	}
}
