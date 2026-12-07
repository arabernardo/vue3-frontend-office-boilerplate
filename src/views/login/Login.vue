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
			<div class="welcome-text">Mothership Layout</div>

			<!-- Spaceship Image -->
			<div class="spaceship-image"></div>

			<!-- Earth Image -->
			<div class="earth-image"></div>
		</div>

		<div class="login-right">
			<div class="digiplus-logo-top">
				<img
					src="@/assets/imges/login/Digiplus.png"
					alt="digiplus"
					class="digiplus-logo" />
			</div>
			<div class="form-container">
				<div class="greeting">Hi There !</div>

				<el-form
					ref="ruleFormRef"
					:model="ruleForm"
					:rules="rules"
					:size="'large'"
					:label-position="'top'"
					class="login-form">
					<!-- TODO: Replace demo credentials and browser-generated token with server authentication before production. 中文：上线前将演示凭据和浏览器生成的令牌替换为服务端认证。 -->
					<el-form-item
						:label="$t('Username')"
						prop="username">
						<el-input
							v-model.trim="ruleForm.username"
							type="text"
							autocomplete="off"
							maxlength="40"
							clearable />
					</el-form-item>

					<el-form-item
						:label="$t('Password')"
						prop="password">
						<el-input
							v-model.trim="ruleForm.password"
							type="password"
							autocomplete="off"
							maxlength="80"
							clearable />
					</el-form-item>

					<!-- TODO: Implement a password reset flow instead of this placeholder link. 中文：实现密码重置流程，替换当前占位链接。 -->
					<div class="reset-password">
						<a
							href="#"
							class="reset-link">
							{{ $t('Reset Password') }}
						</a>
					</div>

					<el-form-item class="button-container">
						<button
							type="button"
							class="join-button-image"
							:disabled="!ruleForm.username || !ruleForm.password || isSubmitting"
							:aria-busy="isSubmitting"
							@click="submitForm(ruleFormRef)">
							<img
								src="@/assets/imges/login/join-button.png"
								alt="Join" />
							<span
								v-if="isSubmitting"
								class="loading-indicator"
								aria-hidden="true">
								<span class="loading-spinner"></span>
							</span>
						</button>
					</el-form-item>
				</el-form>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, reactive } from 'vue'
import { useUserStore } from '@/stores/index'
import { useRouter } from 'vue-router'
import { FormInstance, FormRules } from 'element-plus'
import { useI18n } from 'vue-i18n'
const _useUserStore = useUserStore()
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
toggleDark(_useUserStore.getDarkSwitch)

const ruleFormRef = ref<FormInstance>()
const isSubmitting = ref(false)

const ruleForm = reactive({
	username: 'admin',
	password: '1234qwer',
})

type RuleValidatorCallback = (error?: string | Error) => void

const validateUser = (_rule: unknown, value: string, callback: RuleValidatorCallback) => {
	if (value === '') {
		callback(new Error(t('GliLogin.Please input your username')))
	} else {
		callback()
	}
}

const validatePass = (_rule: unknown, value: string, callback: RuleValidatorCallback) => {
	if (value === '') {
		callback(new Error(t('GliLogin.Please input your password')))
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
		sessionStorage.setItem('gliLogin', 'true')

		ruleForm.username = ruleForm.username.trim()
		ruleForm.password = ruleForm.password.trim()

		window.setTimeout(() => {
			const objs = {
				username: ruleForm.username,
				token: '1234567',
			}
			sessionStorage.setItem('gliLogin', 'true')
			sessionStorage.setItem('OMS_TOKEN', objs.token)
			sessionStorage.setItem(
				'OMS_AUTHRIZATION',
				JSON.stringify({
					username: objs.username,
				})
			)

			_useUserStore.updateUserInfo({
				userName: ruleForm.username,
				token: objs.token,
			})

			void router
				.push({ name: 'Dashboard' })
				.catch((error: unknown) => {
					console.error('Login navigation failed.', error)
				})
				.finally(() => {
					isSubmitting.value = false
				})
		}, 2000)
	})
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
			background: url('@/assets/imges/login/ChatGPT Image 2025年7月16日 13_01_26 1.png');
			background-size: cover;
			background-position: center;
		}

		.bg-image-2 {
			position: absolute;
			width: 100%;
			height: 100%;
			left: 0;
			top: 0;
			background: url('@/assets/imges/login/ChatGPT Image 2025年7月16日 11_49_58 1.png');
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
			// background: url('@/assets/imges/login/demo-1-bg');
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
			background: url('@/assets/imges/login/Frame.png');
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
			background: url('@/assets/imges/login/Frame-1.png');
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
			background: url('@/assets/imges/login/5e24b205-81c0-47f3-b6fe-ce10e4de3f98 1.png');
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
			background: url('@/assets/imges/login/花瓣素材_宇宙系列写实蓝光地球_193727095 3.png');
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

					.join-button-image {
						position: relative;
						display: block;
						width: 250px;
						height: 74px;
						padding: 0;
						border: 0;
						background: transparent;
						border-radius: 99px;
						cursor: pointer;
						transition: all 0.3s ease;
						font: inherit;

						img {
							width: 100%;
							height: 100%;
							display: block;
							border-radius: 99px;
						}

						&:hover:not(:disabled) {
							transform: translateY(-2px);
							filter: brightness(1.1);
						}

						&:disabled {
							opacity: 0.5;
							cursor: wait;

							&:hover {
								transform: none;
								filter: none;
							}
						}

						.loading-indicator {
							position: absolute;
							inset: 0;
							display: flex;
							align-items: center;
							justify-content: center;
							gap: 10px;
							border-radius: inherit;
							background: rgba(17, 24, 39, 0.72);
							color: #ffffff;
							font-size: 16px;
							font-weight: 600;
						}

						.loading-spinner {
							width: 18px;
							height: 18px;
							border: 2px solid rgba(255, 255, 255, 0.4);
							border-top-color: #ffffff;
							border-radius: 50%;
							animation: login-spinner-rotation 0.8s linear infinite;
						}
					}
				}
			}
		}
	}
}

@keyframes login-spinner-rotation {
	to {
		transform: rotate(360deg);
	}
}
</style>
