<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'

defineOptions({ name: 'ErrorLayout' })

defineProps<{
	code: string
	title: string
	description: string
}>()

const router = useRouter()
const { t } = useI18n()

const goHome = (): void => {
	void router.push({ name: 'Dashboard' })
}
</script>

<template>
	<main class="error-layout">
		<div
			class="error-layout__scene"
			aria-hidden="true">
			<div class="bg-image-1"></div>
			<div class="bg-image-2"></div>
			<div class="spaceship-image"></div>
			<div class="earth-image"></div>
		</div>

		<section
			class="error-layout__card"
			aria-labelledby="error-title">
			<img
				src="@/assets/images/login/Digiplus.png"
				alt="digiplus"
				class="error-layout__logo" />

			<p class="error-layout__code">{{ code }}</p>
			<h1
				id="error-title"
				class="error-layout__title">
				{{ title }}
			</h1>
			<p class="error-layout__description">{{ description }}</p>

			<div class="error-layout__actions">
				<slot name="actions" />
				<button
					type="button"
					class="error-layout__button"
					@click="goHome">
					{{ t('Error.backHome') }}
				</button>
			</div>
		</section>
	</main>
</template>

<style scoped lang="scss">
$brand-dark: #1e47a6;
$brand-light: #6ba3f5;

.error-layout {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 100vw;
	height: 100vh;
	padding: 24px;
	overflow: hidden;
	background: #000000;
	font-family: 'Inter', sans-serif;

	&__scene > div {
		position: absolute;
		background-size: cover;
		background-position: center;
		background-repeat: no-repeat;
	}

	.bg-image-1,
	.bg-image-2 {
		inset: 0;
	}

	.bg-image-1 {
		background-image: url('@/assets/images/login/bg-space-1.png');
	}

	.bg-image-2 {
		background-image: url('@/assets/images/login/bg-space-2.png');
	}

	.spaceship-image {
		width: 18%;
		height: 30%;
		left: 8%;
		top: 12%;
		background-image: url('@/assets/images/login/spaceship.png');
		background-size: contain;
		opacity: 0.85;
		transform: rotate(-18deg);
	}

	.earth-image {
		width: 70%;
		height: 50%;
		left: 15%;
		bottom: -28%;
		background-image: url('@/assets/images/login/earth.png');
		background-size: contain;
	}

	&__card {
		position: relative;
		z-index: 10;
		display: flex;
		flex-direction: column;
		align-items: center;
		width: min(520px, 100%);
		padding: 40px 48px 48px;
		text-align: center;
		background: rgba(255, 255, 255, 0.94);
		border-radius: 24px;
		box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
		backdrop-filter: blur(8px);
	}

	&__logo {
		height: 32px;
		margin-bottom: 24px;
	}

	&__code {
		margin: 0;
		font-size: clamp(72px, 10vw, 120px);
		font-weight: 800;
		line-height: 1;
		background: linear-gradient(90deg, $brand-light, $brand-dark);
		background-clip: text;
		-webkit-background-clip: text;
		color: transparent;
	}

	&__title {
		margin: 16px 0 8px;
		font-size: clamp(22px, 2.4vw, 30px);
		font-weight: 700;
		color: $brand-dark;
	}

	&__description {
		margin: 0 0 32px;
		font-size: 15px;
		line-height: 1.6;
		color: #555555;
	}

	&__actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 12px;
	}

	&__button,
	:slotted(.error-layout__button--ghost) {
		min-width: 160px;
		padding: 12px 28px;
		font-size: 16px;
		font-weight: 600;
		border-radius: 999px;
		cursor: pointer;
		transition:
			transform 0.15s ease,
			box-shadow 0.15s ease;

		&:hover {
			transform: translateY(-1px);
		}

		&:focus-visible {
			outline: 3px solid rgba($brand-light, 0.6);
			outline-offset: 2px;
		}
	}

	&__button {
		color: #ffffff;
		border: none;
		background: linear-gradient(90deg, $brand-light, $brand-dark);
		box-shadow: 0 6px 16px rgba($brand-dark, 0.35);
	}

	:slotted(.error-layout__button--ghost) {
		color: $brand-dark;
		background: transparent;
		border: 2px solid $brand-dark;
	}
}
</style>
