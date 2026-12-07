import { defineConfig, globalIgnores } from 'eslint/config'
import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended'
import tseslint from 'typescript-eslint'
import vueParser from 'vue-eslint-parser'

export default defineConfig(
	globalIgnores([
		'**/dist/**',
		'**/node_modules/**',
		'types/auto-imports.d.ts',
		'types/components.d.ts',
		'**/*.config.ts',
	]),
	js.configs.recommended,
	...pluginVue.configs['flat/essential'],
	...tseslint.configs.recommended,
	...tseslint.config({
		files: ['src/**/*.ts'],
		extends: [tseslint.configs.recommendedTypeChecked],
		languageOptions: {
			parserOptions: {
				projectService: true,
				tsconfigRootDir: import.meta.dirname,
			},
		},
	}),
	...tseslint.config({
		files: ['src/**/*.vue'],
		extends: [tseslint.configs.recommendedTypeChecked],
		languageOptions: {
			parser: vueParser,
			parserOptions: {
				parser: tseslint.parser,
				projectService: true,
				tsconfigRootDir: import.meta.dirname,
				extraFileExtensions: ['.vue'],
			},
		},
	}),
	eslintPluginPrettierRecommended,
	{
		files: ['src/**/*.{ts,vue}'],
		rules: {
			'no-console': ['error', { allow: ['warn', 'error'] }],
			'comma-dangle': 'off',
			'@typescript-eslint/comma-dangle': 'off',
			'prettier/prettier': ['error', { endOfLine: 'auto' }],
			'no-undef': 'off',
			'@typescript-eslint/no-explicit-any': 'error',
			'@typescript-eslint/no-empty-object-type': 'error',
			'@typescript-eslint/no-unused-vars': 'error',
			'vue/multi-word-component-names': 'off',
			'@typescript-eslint/no-unsafe-assignment': 'error',
			'@typescript-eslint/no-unsafe-member-access': 'error',
			'@typescript-eslint/no-unsafe-call': 'error',
			'@typescript-eslint/no-unsafe-argument': 'error',
			'@typescript-eslint/no-unsafe-return': 'error',
			'@typescript-eslint/require-await': 'error',
		},
	}
)
