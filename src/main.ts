import 'element-plus/dist/index.css'
import '@/assets/styles/index.scss'

import i18n from '@/lang'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { hasPermission } from '@/directives/index'

import { loadOMS } from '@/utils/digi-iframyee/index.ts'
loadOMS()

import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(createPinia().use(piniaPluginPersistedstate))
app.use(i18n)
app.use(router)

app.directive('has', hasPermission)

app.config.errorHandler = (err, vm, info) => {
	console.error('Global Error:', err)
	console.error('Component:', vm)
	console.error('Info:', info)
}

app.mount('#app')
