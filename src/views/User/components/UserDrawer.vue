<script lang="ts" setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { API_SUCCESS_CODE } from '@/plugins/request'
import {
	USER_ROLES,
	USER_STATUSES,
	createUser,
	updateUser,
	type User,
	type UserForm,
} from '@/views/User/api'

defineOptions({ name: 'UserDrawer' })

/** Pass `user` to edit; omit to create. 中文：传入 user 为编辑，不传为新建。 */
const props = defineProps<{ user?: User }>()

const emit = defineEmits<{
	(e: 'close'): void
	(e: 'saved'): void
}>()

const { t } = useI18n()

const visible = ref(true)
const isEdit = computed(() => Boolean(props.user))
const formRef = ref<FormInstance>()
const isSubmitting = ref(false)

const form = reactive<UserForm>({
	name: props.user?.name ?? '',
	email: props.user?.email ?? '',
	role: props.user?.role ?? '',
	department: props.user?.department ?? '',
	status: props.user?.status ?? 'active',
	remarks: props.user?.remarks ?? '',
})

const rules = computed<FormRules<UserForm>>(() => ({
	name: [{ required: true, message: t('User.Required'), trigger: 'blur' }],
	email: [
		{ required: true, message: t('User.Required'), trigger: 'blur' },
		{ type: 'email', message: t('User.InvalidEmail'), trigger: 'blur' },
	],
	role: [{ required: true, message: t('User.Required'), trigger: 'change' }],
	status: [{ required: true, message: t('User.Required'), trigger: 'change' }],
}))

const close = (): void => {
	visible.value = false
}

const onSubmit = async (): Promise<void> => {
	const valid = await formRef.value?.validate().catch(() => false)
	if (!valid || isSubmitting.value) return

	isSubmitting.value = true
	try {
		const payload: UserForm = { ...form, name: form.name.trim(), email: form.email.trim() }
		const res = props.user ? await updateUser(props.user.id, payload) : await createUser(payload)
		if (res.errorCode !== API_SUCCESS_CODE) throw new Error('save failed')

		ElMessage.success(t(isEdit.value ? 'User.EditSuccess' : 'User.CreateSuccess'))
		emit('saved')
		close()
	} catch {
		ElMessage.error(t('User.SaveFailed'))
	} finally {
		isSubmitting.value = false
	}
}
</script>

<template>
	<el-drawer
		v-model="visible"
		:title="t(isEdit ? 'User.DrawerEditTitle' : 'User.DrawerCreateTitle')"
		size="560px"
		:close-on-click-modal="false"
		destroy-on-close
		@closed="emit('close')">
		<div class="user-drawer">
			<div class="notice">{{ t('User.DrawerNotice') }}</div>

			<el-form
				ref="formRef"
				:model="form"
				:rules="rules"
				label-position="top"
				require-asterisk-position="right">
				<div class="grid">
					<el-form-item
						:label="t('User.Name')"
						prop="name">
						<el-input
							v-model="form.name"
							:placeholder="t('User.PleaseEnter')"
							maxlength="50" />
					</el-form-item>

					<el-form-item
						:label="t('User.Role')"
						prop="role">
						<el-select
							v-model="form.role"
							:placeholder="t('User.PleaseSelect')">
							<el-option
								v-for="role in USER_ROLES"
								:key="role"
								:label="t(`User.Roles.${role}`)"
								:value="role" />
						</el-select>
					</el-form-item>
				</div>

				<el-form-item
					:label="t('User.Email')"
					prop="email">
					<el-input
						v-model="form.email"
						:disabled="isEdit"
						:placeholder="t('User.PleaseEnter')"
						maxlength="100" />
					<div
						v-if="isEdit"
						class="hint">
						{{ t('User.EmailLockedHint') }}
					</div>
				</el-form-item>

				<div class="grid">
					<el-form-item
						:label="t('User.Department')"
						prop="department">
						<el-input
							v-model="form.department"
							:placeholder="t('User.PleaseEnter')"
							maxlength="50" />
					</el-form-item>

					<el-form-item
						:label="t('User.Status')"
						prop="status">
						<el-select v-model="form.status">
							<el-option
								v-for="status in USER_STATUSES"
								:key="status"
								:label="t(`User.Statuses.${status}`)"
								:value="status" />
						</el-select>
					</el-form-item>
				</div>

				<el-form-item
					:label="t('User.Remarks')"
					prop="remarks">
					<el-input
						v-model="form.remarks"
						type="textarea"
						:rows="4"
						maxlength="500"
						show-word-limit
						:placeholder="t('User.PleaseEnter')" />
				</el-form-item>
			</el-form>
		</div>

		<template #footer>
			<el-button @click="close">{{ t('User.Cancel') }}</el-button>
			<el-button
				type="primary"
				:loading="isSubmitting"
				@click="onSubmit">
				{{ t('User.Save') }}
			</el-button>
		</template>
	</el-drawer>
</template>

<style scoped lang="scss">
.user-drawer {
	padding: 0 4px;
}

.notice {
	margin-bottom: 24px;
	padding: 14px 16px;
	font-size: 14px;
	line-height: 1.6;
	color: #303133;
	background: #ecf3fe;
	border-left: 3px solid #409eff;
	border-radius: 4px;
}

.grid {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 0 20px;
}

.hint {
	margin-top: 4px;
	font-size: 12px;
	color: #909399;
}

:deep(.el-select) {
	width: 100%;
}

:deep(.el-form-item__label) {
	font-weight: 500;
	color: #303133;
}
</style>
