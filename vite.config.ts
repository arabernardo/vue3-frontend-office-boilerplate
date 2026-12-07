/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'

import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import Icons from 'unplugin-icons/vite'
import IconsResolver from 'unplugin-icons/resolver'

export default defineConfig(({ mode }) => {
	// eslint-disable-next-line no-undef
	const env = loadEnv(mode, process.cwd())
	const isProduction = mode === 'production'

	return {
		build: {
			chunkSizeWarningLimit: 1024,
			target: 'es2022',
			rolldownOptions: {
				output: {
					chunkFileNames: 'js/[name]-[hash].js',
					entryFileNames: 'js/[name]-[hash].js',
					assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
					codeSplitting: {
						groups: [
							{
								name: 'stores',
								test: /[/\\]src[/\\]stores[/\\][^/\\]+\.ts$/,
							},
						],
					},
					...(isProduction && {
						minify: {
							compress: {
								dropDebugger: true,
								treeshake: {
									manualPureFunctions: ['console.log', 'console.debug'],
								},
							},
						},
					}),
				},
			},
		},
		plugins: [
			vue(),
			Icons({
				compiler: 'vue3',
				autoInstall: true,
			}),
			AutoImport({
				resolvers: [ElementPlusResolver()],
				dts: './types/auto-imports.d.ts',
			}),
			Components({
				resolvers: [
					ElementPlusResolver(),
					IconsResolver({
						prefix: 'Icon',
						enabledCollections: ['ep', 'tabler'],
					}),
				],
				dts: './types/components.d.ts',
			}),
		],
		resolve: {
			alias: {
				'@': fileURLToPath(new URL('./src', import.meta.url)),
			},
		},
		test: {
			environment: 'happy-dom',
			// Element Plus imports CSS; let Vite handle it in tests. 中文：Element Plus 会导入 CSS，测试中交给 Vite 处理。
			server: { deps: { inline: ['element-plus'] } },
			include: ['src/**/*.spec.ts'],
		},
		css: {
			preprocessorOptions: {
				scss: {},
			},
		},
		server: {
			host: '0.0.0.0',
			port: 8095,
			/**
			 * ? What is this for?
			 *
			 * VITE_OMS_BASE_API_MODULE_PATH is used to proxy the OMS API requests
			 * VITE_BASE_API_MODULE_PATH is used to proxy the API requests
			 *
			 * * VITE_OMS_BASE_API is provided by devOps team. please check the nginx configuration file to
			 * * match the VITE_OMS_BASE_API_MODULE_PATH
			 *
			 * ? How to use:
			 *
			 * 1. Create a new proxy configuration in the .env file
			 * 2. Add the proxy configuration to the vite.config.ts file if there is multiple proxy configurations
			 *
			 * if you want to directly access the API, you can set the API URL WITHOUT THE MODULE PATH
			 *
			 * Example:
			 * VITE_BASE_API=http://localhost:8080
			 * VITE_BASE_API_MODULE_PATH=/api
			 *
			 * If you want to directly access the API, you can set the API URL WITHOUT THE MODULE PATH
			 * VITE_BASE_API=http://localhost:8080
			 *
			 */
			proxy: {
				[env.VITE_BASE_API_MODULE_PATH]: {
					target: env.VITE_BASE_API,
					changeOrigin: true,
					rewrite: (path) => path.replace(RegExp(`^${env.VITE_BASE_API_MODULE_PATH}`), ''),
				},
				[env.VITE_OMS_BASE_API_MODULE_PATH]: {
					target: env.VITE_OMS_BASE_API,
					changeOrigin: true,
					rewrite: (path) => path.replace(RegExp(`^${env.VITE_OMS_BASE_API_MODULE_PATH}`), ''),
				},
			},
		},
	}
})
