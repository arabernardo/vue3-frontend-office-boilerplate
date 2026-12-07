import { ElMessageBox, MessageBoxData, ElInput, ElMessage } from 'element-plus'
import { h, markRaw, VNode, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { QuestionFilled } from '@element-plus/icons-vue'

export type MessageItem = [
	keyof HTMLElementTagNameMap,
	string | MessageItem[],
	Record<string, unknown>?,
]
export type MessageType = string | MessageItem[]

export function useMessageBox() {
	const { t } = useI18n()

	// Helper function to convert message array into VNode
	const renderMessage = (message: MessageType): VNode => {
		if (typeof message === 'string') {
			return h('p', message)
		}

		if (Array.isArray(message)) {
			return h(
				'div',
				message.map((item) => {
					if (!Array.isArray(item) || item.length < 2) {
						return h('p', 'Invalid message format')
					}

					const [tag, content, attrs = {}] = item

					// Handle nested content recursively
					const renderContent = (content: string | MessageItem[]): string | VNode => {
						if (typeof content === 'string') {
							return content
						}

						if (Array.isArray(content)) {
							// Create a wrapper div for multiple children
							const children = content.map((child) => {
								if (Array.isArray(child) && child.length >= 2) {
									const [childTag, childContent, childAttrs = {}] = child
									return h(
										childTag,
										childAttrs,
										typeof childContent === 'string' ? childContent : renderContent(childContent)
									)
								}
								// Handle case where child might be a string or other type
								if (typeof child === 'string') {
									return h('span', child)
								}
								return h('span', 'Invalid nested content')
							})

							return h('div', children)
						}

						return h('span', 'Invalid content')
					}

					return h(tag, attrs, renderContent(content))
				})
			)
		}

		return h('p', 'Invalid message format')
	}

	const confirm = (message: MessageType, title: string | undefined): Promise<MessageBoxData> => {
		return ElMessageBox.confirm(renderMessage(message), title, {
			confirmButtonText: t('Layout.common.Confirm'),
			cancelButtonText: t('Layout.common.Cancel'),
			type: 'warning',
			showCancelButton: true,
			distinguishCancelAndClose: true,
			draggable: true,
			lockScroll: true,
			buttonSize: 'large',
		})
	}

	const alert = (
		message: MessageType,
		title: string = t('Layout.common.Notice')
	): Promise<MessageBoxData> => {
		return ElMessageBox.alert(renderMessage(message), title, {
			confirmButtonText: t('Layout.common.Ok'),
			type: 'warning',
			draggable: true,
			lockScroll: true,
			buttonSize: 'large',
		})
	}

	const prompt = (
		message: MessageType,
		title: string,
		placeholder: string,
		errorMsg: string
	): Promise<{ value: string }> => {
		return ElMessageBox.prompt(renderMessage(message), title, {
			cancelButtonText: t('Layout.common.Cancel'),
			confirmButtonText: t('Layout.common.Ok'),
			type: 'warning',
			icon: markRaw(QuestionFilled),
			showCancelButton: true,
			distinguishCancelAndClose: true,
			draggable: true,
			lockScroll: true,
			inputPattern: /\S+/,
			inputPlaceholder: placeholder,
			inputErrorMessage: errorMsg,
			buttonSize: 'large',
		})
	}

	const confirmWithRemark = (
		message: MessageType,
		title: string,
		remarkRequiredMsg: string = t('Layout.common.RemarkRequired'),
		maxLength: number = 100,
		width: string = '100%'
	): Promise<{ value: string }> => {
		const remarkValue = ref('')

		const messageWithInput = () =>
			h('div', [
				renderMessage(message),
				h('div', { style: 'margin-top: 15px;' }, [
					h(ElInput, {
						modelValue: remarkValue.value,
						'onUpdate:modelValue': (val: string) => {
							remarkValue.value = val
						},
						type: 'textarea',
						rows: 4,
						maxlength: maxLength,
						showWordLimit: true,
						placeholder: t('Layout.common.Remark'),
						style: `width: ${width}`,
					}),
				]),
			])

		return new Promise((resolve, reject) => {
			ElMessageBox({
				message: messageWithInput,
				title: title,
				cancelButtonText: t('Layout.common.Cancel'),
				confirmButtonText: t('Layout.common.Confirm'),
				type: 'warning',
				icon: markRaw(QuestionFilled),
				showCancelButton: true,
				distinguishCancelAndClose: true,
				draggable: true,
				lockScroll: true,
				buttonSize: 'large',
				beforeClose: (action: string, _instance: unknown, done: () => void) => {
					if (action === 'confirm') {
						const value = remarkValue.value.trim()
						if (!value) {
							ElMessage.error(remarkRequiredMsg)
							return
						}
						if (value.length > maxLength) {
							ElMessage.error(t('Layout.common.RemarkMaxLength', { max: maxLength }))
							return
						}
						done()
						resolve({ value })
					} else {
						done()
						reject(new Error('Action cancelled by user'))
					}
				},
			}).catch(() => {
				reject(new Error('Action cancelled'))
			})
		})
	}

	return {
		confirm,
		alert,
		prompt,
		confirmWithRemark,
	}
}
