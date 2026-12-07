import service from '@/plugins/request'

export const gliLogin = (data: object) => {
	return service({
		url: `/game-office-api/setting/gli/login`,
		method: 'POST',
		data,
		loading: true,
		headers: {
			'Content-Type': 'application/json',
		},
	})
}
