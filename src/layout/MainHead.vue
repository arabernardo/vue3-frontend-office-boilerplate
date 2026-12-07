<template>
	<div class="main-head">
		<IconEpFold
			style="cursor: pointer"
			@click="useUiStore().changeCollapse(useUiStore().getMenuCollapse ? false : true)" />

		<div class="main-head-settings">
			<LanguageTransferBtn style="margin-right: 20px" />

			<StyleTransferBtn style="margin-right: 20px" />

			<div
				class="avatar"
				v-if="gliLogin">
				<img
					src="@/assets/images/userAvatar/default-avatar.gif"
					alt="" />

				<el-dropdown trigger="click">
					<span>
						{{ useAuthStore().getUserInfo.userName }}
						<IconEpCaretBottom />
					</span>

					<template #dropdown>
						<el-dropdown-menu>
							<el-dropdown-item @click="Logout">
								{{ $t('Layout.Signout') }}
							</el-dropdown-item>
						</el-dropdown-menu>
					</template>
				</el-dropdown>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { useAuthStore, useUiStore } from '@/stores'
import { gliLogout } from './api'
import { ElMessage } from 'element-plus'
import { API_SUCCESS_CODE } from '@/plugins/request'
import { ref } from 'vue'
import LanguageTransferBtn from './LanguageTransferBtn.vue'
import StyleTransferBtn from './StyleTransferBtn.vue'
import { useI18n } from 'vue-i18n'

const gliLogin = ref('')
gliLogin.value = sessionStorage.getItem('gliLogin') ?? ''

const { t } = useI18n()

const Logout = () => {
	void gliLogout({})
		.then((res) => {
			const { errorCode } = res
			if (errorCode === API_SUCCESS_CODE) {
				const lang = localStorage.getItem('lang')
				localStorage.clear()
				sessionStorage.clear()
				localStorage.setItem('lang', lang as string)
				location.reload()
			} else {
				ElMessage.error(t('Login failed~'))
			}
		})
		.catch(() => {
			ElMessage.error(t('Login failed~'))
		})
}
</script>

<style scoped lang="scss">
.main-head {
	height: 50px;
	display: flex;
	justify-content: space-between;
	align-items: center;
	border-bottom: 1px solid var(--el-menu-border-color);

	&-settings {
		display: flex;
		align-items: center;

		.avatar {
			display: flex;
			align-items: center;
			margin-right: 30px;

			span {
				display: flex;
				align-items: flex-start;
				margin-left: 5px;
				cursor: pointer;

				svg {
					margin-top: -2px;
				}
			}

			img {
				width: 30px;
				height: 30px;
				border-radius: 50%;
			}
		}
	}
}
</style>
