<template>
	<div class="error-page">
		<h1>403 Unauthorized Access</h1>
		<p>
			Log in through
			<span style="color: blue">OMS</span>
		</p>
	</div>
</template>
<script setup lang="ts" name="Unauthorized 403">
console.log('---403')
</script>
<style scoped lang="scss">
$error-bg: #f2dede;
$error-color: #a94442;
$border-radius: 8px;
$text-color: #333;

.error-page {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	height: 100vh;
	background-color: $error-bg;
	text-align: center;
	padding: 20px;
	border-radius: $border-radius;

	h1 {
		font-size: 4rem;
		color: $error-color;
		margin-bottom: 20px;
		font-weight: bold;
	}

	p {
		font-size: 1.5rem;
		color: $text-color;
		margin-top: 0;
	}
}
</style>
