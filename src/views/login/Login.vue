<template>
	<div class="login">
		<div class="login-left">
			<!-- Background Images -->
			<div class="bg-image-1"></div>
			<div class="bg-image-2"></div>
			<div class="demo-bg"></div>

			<!-- Frame Elements -->
			<div class="frame-1"></div>
			<div class="frame-2"></div>

			<!-- Welcome Text -->
			<div class="welcome-text">{{ t('Login.AppTitle') }}</div>

			<!-- Spaceship Image -->
			<div class="spaceship-image"></div>

			<!-- Earth Image -->
			<div class="earth-image"></div>
		</div>

		<div class="login-right">
			<div class="digiplus-logo-top">
				<img
					src="@/assets/images/login/Digiplus.png"
					alt="digiplus"
					class="digiplus-logo" />
			</div>
			<div class="form-container">
				<div class="greeting">{{ t('Login.Greeting') }}</div>

				<el-form
					ref="ruleFormRef"
					:model="ruleForm"
					:rules="rules"
					:size="'large'"
					:label-position="'top'"
					class="login-form">
					<!-- TODO: Replace demo credentials and browser-generated token with server authentication before production. 中文：上线前将演示凭据和浏览器生成的令牌替换为服务端认证。 -->
					<el-form-item
						:label="t('Login.Username')"
						prop="username">
						<el-input
							v-model.trim="ruleForm.username"
							type="text"
							autocomplete="off"
							maxlength="40"
							clearable />
					</el-form-item>

					<el-form-item
						:label="t('Login.Password')"
						prop="password">
						<el-input
							v-model.trim="ruleForm.password"
							type="password"
							autocomplete="off"
							maxlength="80"
							clearable />
					</el-form-item>

					<!-- Users cannot set their own password; they ask an admin for a new one. 中文：用户不能自行修改密码，只能向管理员申请新密码。 -->
					<div class="reset-password">
						<el-button
							link
							class="reset-link"
							@click="openResetDialog">
							{{ t('Login.RequestNewPassword') }}
						</el-button>
					</div>

					<el-form-item class="button-container">
						<el-button
							class="login-button"
							native-type="submit"
							:loading="isSubmitting"
							:disabled="!ruleForm.username || !ruleForm.password"
							@click.prevent="submitForm(ruleFormRef)">
							{{ isSubmitting ? t('Login.LoggingIn') : t('Login.Login') }}
						</el-button>
					</el-form-item>
				</el-form>
			</div>
		</div>

		<el-dialog
			v-model="resetDialogVisible"
			:title="t('Login.RequestNewPassword')"
			width="420px"
			append-to-body>
			<p class="reset-hint">{{ t('Login.RequestNewPasswordHint') }}</p>
			<el-form
				ref="resetFormRef"
				:model="resetForm"
				:rules="resetRules"
				label-position="top"
				@submit.prevent="submitResetRequest">
				<el-form-item
					:label="t('Login.Username')"
					prop="username">
					<el-input
						v-model.trim="resetForm.username"
						maxlength="40"
						clearable />
				</el-form-item>
			</el-form>
			<template #footer>
				<el-button @click="resetDialogVisible = false">{{ t('common.Cancel') }}</el-button>
				<el-button
					type="primary"
					:loading="isRequestingReset"
					@click="submitResetRequest">
					{{ t('Login.SendRequest') }}
				</el-button>
			</template>
		</el-dialog>
	</div>
</template>

<script lang="ts" setup>
import { ref, reactive } from 'vue'
import { useAuthStore, useUiStore } from '@/stores'
import { useRouter } from 'vue-router'
import { ElMessage, FormInstance, FormRules } from 'element-plus'
import { gliLogin, requestPasswordReset } from '@/views/login/api'
import { API_SUCCESS_CODE } from '@/plugins/request'
import { useI18n } from 'vue-i18n'
const authStore = useAuthStore()
const uiStore = useUiStore()
const router = useRouter()

// TODO: Declare @vueuse/core as a direct dependency for this import. 中文：将 @vueuse/core 声明为直接依赖。
import { useDark, useToggle } from '@vueuse/core'
const isDark = useDark({
	selector: 'html',
	attribute: 'class',
	valueDark: 'dark',
	valueLight: 'light',
})

const { t } = useI18n()

const toggleDark = useToggle(isDark)
toggleDark(uiStore.getDarkSwitch)

const ruleFormRef = ref<FormInstance>()
const isSubmitting = ref(false)

const ruleForm = reactive({
	username: 'admin',
	password: '1234qwer',
})

type RuleValidatorCallback = (error?: string | Error) => void

const validateUser = (_rule: unknown, value: string, callback: RuleValidatorCallback) => {
	if (value === '') {
		callback(new Error(t('Login.Please input your username')))
	} else {
		callback()
	}
}

const validatePass = (_rule: unknown, value: string, callback: RuleValidatorCallback) => {
	if (value === '') {
		callback(new Error(t('Login.Please input your password')))
	} else {
		callback()
	}
}

const rules = reactive<FormRules<typeof ruleForm>>({
	username: [{ validator: validateUser, trigger: 'blur' }],
	password: [{ validator: validatePass, trigger: 'blur' }],
})

const submitForm = (formEl: FormInstance | undefined) => {
	if (!formEl || isSubmitting.value) return
	void formEl.validate((valid) => {
		if (!valid) return

		isSubmitting.value = true

		ruleForm.username = ruleForm.username.trim()
		ruleForm.password = ruleForm.password.trim()

		void login().finally(() => {
			isSubmitting.value = false
		})
	})
}

const login = async (): Promise<void> => {
	try {
		const res = await gliLogin({ username: ruleForm.username, password: ruleForm.password })
		const result = res.data
		if (res.errorCode !== API_SUCCESS_CODE || !result?.token) {
			ElMessage.error(t('Login.Login failed~'))
			return
		}

		authStore.login(result)

		await router.push({ name: 'Dashboard' })
	} catch {
		ElMessage.error(t('Login.Login failed~'))
	}
}

const resetDialogVisible = ref(false)
const isRequestingReset = ref(false)
const resetFormRef = ref<FormInstance>()
const resetForm = reactive({ username: '' })
const resetRules = reactive<FormRules<typeof resetForm>>({
	username: [{ validator: validateUser, trigger: 'blur' }],
})

const openResetDialog = (): void => {
	resetForm.username = ruleForm.username
	resetDialogVisible.value = true
}

const submitResetRequest = async (): Promise<void> => {
	if (isRequestingReset.value || !(await resetFormRef.value?.validate().catch(() => false))) return
	isRequestingReset.value = true
	try {
		await requestPasswordReset({ username: resetForm.username })
		// Same message whether or not the account exists, so usernames can't be probed.
		// 中文：无论账号是否存在都显示同一提示，防止探测用户名。
		ElMessage.success(t('Login.RequestNewPasswordSent'))
		resetDialogVisible.value = false
	} catch {
		ElMessage.error(t('Login.RequestNewPasswordFailed'))
	} finally {
		isRequestingReset.value = false
	}
}
</script>

<style scoped lang="scss">
.login {
	position: relative;
	width: 100vw;
	height: 100vh;
	background: #000000;
	display: flex;
	align-items: center;
	overflow: hidden;

	&-left {
		width: 66.67%;
		height: 100%;
		position: relative;
		overflow: hidden;

		// Background Images - Dynamic sizing
		.bg-image-1 {
			position: absolute;
			width: 100%;
			height: 100%;
			left: 0;
			top: 0;
			background: url('@/assets/images/login/bg-space-1.png');
			background-size: cover;
			background-position: center;
		}

		.bg-image-2 {
			position: absolute;
			width: 100%;
			height: 100%;
			left: 0;
			top: 0;
			background: url('@/assets/images/login/bg-space-2.png');
			background-size: cover;
			background-position: center;
		}

		.demo-bg {
			position: absolute;
			visibility: hidden;
			width: 100%;
			height: 100%;
			left: 0;
			top: 0;
			background-size: cover;
			background-position: center;
		}

		// Frame Elements - Dynamic sizing
		.frame-1 {
			position: absolute;
			width: 100%;
			height: 35%;
			left: 0;
			top: -5%;
			opacity: 0.56;
			background: url('@/assets/images/login/Frame.png');
			background-size: cover;
			background-position: center;
		}

		.frame-2 {
			position: absolute;
			width: 100%;
			height: 35%;
			left: 0;
			top: 12%;
			opacity: 0.28;
			background: url('@/assets/images/login/Frame-1.png');
			background-size: cover;
			background-position: center;
		}

		// Welcome Text - Centered on top of spaceship
		.welcome-text {
			position: absolute;
			width: 100%;
			left: 0;
			top: 25%;
			transform: translateY(-50%);
			font-family: 'Inter', sans-serif;
			font-style: normal;
			font-weight: 600;
			font-size: clamp(32px, 4vw, 64px);
			line-height: 1.2;
			text-transform: capitalize;
			color: #ffffff;
			text-align: center;
			z-index: 10;
		}

		// Spaceship Image - Dynamic sizing
		.spaceship-image {
			position: absolute;
			width: 30%;
			height: 45%;
			left: 35%;
			top: 40%;
			background: url('@/assets/images/login/spaceship.png');
			background-size: contain;
			background-repeat: no-repeat;
			background-position: center;
			z-index: 5;
		}

		// Earth Image - Dynamic sizing
		.earth-image {
			position: absolute;
			width: 60%;
			height: 60%;
			left: 20%;
			top: 60%;
			background: url('@/assets/images/login/earth.png');
			background-size: contain;
			background-repeat: no-repeat;
			background-position: center;
			z-index: 4;
		}
	}

	&-right {
		width: 33.33%;
		height: 100%;
		background: #ffffff;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: flex-start;
		padding: 40px 40px 40px 50px;
		position: relative;

		.digiplus-logo-top {
			position: absolute;
			top: 50px;
			right: 10px;
			z-index: 10;

			.digiplus-logo {
				width: 168px;
				height: auto;
			}
		}

		.form-container {
			width: 100%;
			max-width: 100%;

			.greeting {
				font-size: 80px;
				font-weight: 800;
				color: #000000;
				margin-bottom: 30px;
				font-family: 'Arial', sans-serif;
			}

			.login-form {
				.el-form-item {
					margin-bottom: 25px;

					:deep(.el-form-item__label) {
						color: #374151;
						font-weight: 500;
						font-size: 20px;
						margin-bottom: 20px;
					}

					:deep(.el-input__wrapper) {
						border: none;
						border-bottom: 1px solid #d1d5db;
						border-radius: 0;
						box-shadow: none;
						padding: 0;
						height: 80px;
						background: transparent;

						&:hover {
							border-bottom-color: #9ca3af;
						}

						&.is-focus {
							border-bottom-color: #3b82f6;
						}
					}

					:deep(.el-input__inner) {
						padding: 20px 0;
						font-size: 24px;
						color: #111827;
					}
				}

				.reset-password {
					display: flex;
					justify-content: flex-end;
					text-align: right;
					margin-bottom: 30px;

					.reset-link {
						color: #6b7280;
						text-decoration: none;
						font-size: 14px;
						transition: color 0.3s ease;

						&:hover {
							color: #3b82f6;
						}
					}
				}

				.button-container {
					margin-top: 0;

					// Pill button matching the old "Join" artwork. 中文：与原 "Join" 图片一致的胶囊按钮。
					.login-button {
						width: 250px;
						height: 64px;
						font-size: 22px;
						font-weight: 600;
						letter-spacing: 0.5px;
						color: #ffffff;
						background: linear-gradient(90deg, #7aaefc 0%, #3f6fd8 55%, #1e47a6 100%);
						border: none;
						border-radius: 99px;
						box-shadow: 0 8px 18px rgba(63, 111, 216, 0.3);
						transition:
							transform 0.2s ease,
							filter 0.2s ease,
							box-shadow 0.2s ease;

						&:hover:not(.is-disabled),
						&:focus-visible {
							color: #ffffff;
							transform: translateY(-2px);
							filter: brightness(1.08);
							box-shadow: 0 12px 24px rgba(63, 111, 216, 0.38);
						}

						&:focus-visible {
							outline: 3px solid rgba(63, 111, 216, 0.45);
							outline-offset: 3px;
						}

						&.is-disabled {
							color: #ffffff;
							background: linear-gradient(90deg, #7aaefc 0%, #3f6fd8 55%, #1e47a6 100%);
							opacity: 0.55;
						}

						&.is-loading {
							opacity: 0.85;
						}
					}
				}
			}
		}
	}
}

.reset-hint {
	margin: 0 0 16px;
	color: var(--el-text-color-secondary);
	font-size: 13px;
}
</style>
