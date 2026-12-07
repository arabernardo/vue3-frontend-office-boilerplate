# Mothership Layout

基于 Vue 3 和现代 Web 技术构建的简化办公模板。

## 技术栈

本项目使用以下技术：

- Vue 3
- TypeScript
- Vite
- Pinia 3（配合 pinia-plugin-persistedstate 4）
- Element Plus
- Vue Router
- Vue I18n
- Axios
- Vitest（单元测试）
- Sentry（可选的错误监控）

## 前置要求

在开始之前，请确保已安装以下软件：

- **Node.js**: v22.2.0 (参见 `.nvmrc` 文件)
- **npm** 或 **yarn** 或 **pnpm** 包管理器

如果您使用 `nvm` (Node Version Manager)，可以自动切换到正确的 Node 版本：

```bash
nvm use
```

## 安装

1. 克隆仓库：

```bash
git clone <repository-url>
cd mothership-layout
```

2. 安装依赖：

```bash
npm install
```

或

```bash
yarn install
```

或

```bash
pnpm install
```

## 环境配置

在项目根目录创建 `.env.local` 文件。此文件包含本地环境变量，不应提交到版本控制。

### 必需的环境变量

创建 `.env.local` 文件，包含以下变量：

```env
# 应用配置
VITE_APP_TITLE=Mothership Layout

# API 配置
VITE_BASE_API=http://localhost:8080
VITE_BASE_API_MODULE_PATH=/api

# 可选：OMS API 配置
VITE_OMS_BASE_API=http://localhost:8081
VITE_OMS_BASE_API_MODULE_PATH=/admin

# 可选：端口配置（默认为 8095）
VITE_STORAGE_KEY=mothership_storage
VITE_PORT=8095

# 可选：用于加密敏感字段的 RSA 公钥（PEM，单行）
VITE_RSA_PUBLIC_KEY=

# 可选：Sentry DSN；留空则不启用错误监控
VITE_SENTRY_DSN=
```

### 环境变量说明

- `VITE_APP_TITLE`: 在浏览器和 UI 中显示的应用程序标题
- `VITE_BASE_API`: 主 API 服务器的基础 URL
- `VITE_BASE_API_MODULE_PATH`: 代理配置的 API 路径前缀（例如：`/api`）
- `VITE_OMS_BASE_API`: OMS（订单管理系统）API 的基础 URL（可选）
- `VITE_OMS_BASE_API_MODULE_PATH`: OMS 代理配置的 API 路径前缀（可选）
- `VITE_STORAGE_KEY`: 用于 localStorage/sessionStorage 的键前缀（可选）
- `VITE_PORT`: 开发服务器端口（如果未指定，默认为 8095）
- `VITE_RSA_PUBLIC_KEY`: `src/utils/encrypt.ts` 中 `encryptValue()` 使用的 RSA 公钥。缺失时加密会抛出错误，凡使用加密的环境都需配置（可选）
- `VITE_SENTRY_DSN`: Sentry 项目 DSN。配置后会加载 Sentry 并上报未处理错误；留空则完全不加载（可选）

**注意**：请更新 API URL 以匹配您的后端服务器配置。

## 运行应用

### 开发模式

启动开发服务器：

```bash
npm run dev
```

应用程序将在以下地址可用：

- 本地：`http://localhost:8095`
- 网络：`http://0.0.0.0:8095`（可从网络上的其他设备访问）

开发服务器包括：

- 热模块替换 (HMR)
- 后端请求的 API 代理配置
- 自动 TypeScript 类型检查

### 生产构建

构建生产版本：

```bash
npm run build
```

生产构建将生成在 `dist` 目录中。

### 预览生产构建

本地预览生产构建：

```bash
npm run preview
```

## 可用脚本

- `npm run dev` - 启动开发服务器
- `npm run build` - 构建生产版本
- `npm run preview` - 预览生产构建
- `npm run lint` - 运行 ESLint 检查代码质量
- `npm run lint:fix` - 运行 ESLint 并自动修复问题
- `npm run format` - 使用 Prettier 格式化所有文件
- `npm run format:check` - 检查格式但不修改文件
- `npm run test` - 以监听模式运行单元测试（Vitest）
- `npm run test:run` - 单次运行单元测试

提交前钩子（simple-git-hooks + lint-staged）会对暂存文件运行 ESLint 和 Prettier，执行 `npm install` 时自动安装。

开发环境下访问 `/Components` 可查看共享组件（BaseFormDialog、BaseAccordion、BaseDataTable）的实时示例。

## 项目结构

```
mothership-layout/
├── src/
│   ├── assets/          # 静态资源（图片、样式、字体）
│   ├── components/       # 可复用的 Vue 组件
│   ├── composables/     # Vue 组合式函数
│   ├── directives/      # 自定义 Vue 指令
│   ├── lang/            # 国际化文件
│   ├── layout/          # 布局组件（头部、菜单等）
│   ├── plugins/         # Vue 插件和配置
│   ├── router/          # Vue Router 配置
│   ├── stores/          # Pinia 状态管理
│   ├── utils/           # 工具函数
│   ├── views/           # 页面组件
│   ├── App.vue          # 根组件
│   └── main.ts          # 应用入口点
├── public/              # 公共静态文件
├── types/               # TypeScript 类型定义
├── vite.config.ts       # Vite 配置
├── tsconfig.json        # TypeScript 配置
└── package.json         # 项目依赖和脚本
```

## 补充说明

- 应用使用 **Element Plus** 作为 UI 组件库
- **Pinia** 用于状态管理，并配置了持久化状态插件
- **Vue I18n** 配置了国际化（支持英文和中文）
- 根据环境变量自动代理 API 请求
- 项目使用 **SCSS** 进行样式编写
- 配置了 Vue 组合式函数和 Element Plus 组件的自动导入

## 使用图标

本项目使用 [unplugin-icons](https://github.com/antfu/unplugin-icons) 提供来自各种图标集的图标支持。图标会自动安装并可作为 Vue 组件使用。

### 可用的图标集

当前启用了以下图标集：

- **Element Plus Icons** (`ep`) - Element Plus 图标集
- **Tabler Icons** (`tabler`) - Tabler 图标集

### 在组件中使用图标

#### 方法 1：自动导入（推荐）

带有 `Icon` 前缀的图标在模板中使用时会自动导入：

```vue
<template>
	<div>
		<!-- Element Plus 图标 -->
		<IconEpHomeFilled />
		<IconEpMoon />
		<IconEpSunny />

		<!-- Tabler 图标 -->
		<IconTablerUser />
		<IconTablerSettings />
	</div>
</template>
```

#### 方法 2：显式导入

您也可以显式导入图标：

```vue
<template>
	<div>
		<HomeIcon />
	</div>
</template>

<script setup lang="ts">
import HomeIcon from '~icons/ep/home-filled'
</script>
```

#### 方法 3：动态使用

图标可以在路由元数据中或作为变量动态使用：

```typescript
import IconEpHomeFilled from '~icons/ep/home-filled'

const route = {
	meta: {
		icon: IconEpHomeFilled,
	},
}
```

### 图标命名约定

图标遵循以下命名模式：

- **格式**：`Icon{Collection}{IconName}`
- **集合前缀**：`Ep` 代表 Element Plus，`Tabler` 代表 Tabler Icons
- **图标名称**：从 kebab-case 转换为 PascalCase

**示例：**

- `~icons/ep/home-filled` → `<IconEpHomeFilled />`
- `~icons/tabler/user` → `<IconTablerUser />`
- `~icons/tabler/settings-2` → `<IconTablerSettings2 />`

### 添加更多图标集

要添加其他图标集（例如 Material Design 图标）：

1. **安装图标集包**：

```bash
npm install @iconify-json/mdi
```

2. **更新 `vite.config.ts`** 以包含新集合：

```typescript
Components({
	resolvers: [
		ElementPlusResolver(),
		IconsResolver({
			prefix: 'Icon',
			enabledCollections: ['ep', 'tabler', 'mdi'], // 添加 'mdi' 用于 Material Design
		}),
	],
	dts: './types/components.d.ts',
})
```

3. **在组件中使用图标**：

```vue
<template>
	<IconMdiAccount />
	<IconMdiHome />
</template>
```

### 查找图标

您可以在以下位置浏览可用图标：

- **Element Plus Icons**: [Element Plus Icons](https://element-plus.org/en-US/component/icon.html)
- **Tabler Icons**: [Tabler Icons](https://tabler.io/icons)
- **Material Design Icons**: [Material Design Icons](https://pictogrammers.com/library/mdi/)
- **所有 Iconify 集合**: [Iconify](https://icon-sets.iconify.design/)

**注意**：搜索图标时，请使用 kebab-case 名称。例如，要使用 Element Plus 的 "home-filled" 图标，请将其导入为 `~icons/ep/home-filled` 或使用 `<IconEpHomeFilled />`。

### 图标使用示例

```vue
<template>
	<div class="icon-examples">
		<!-- 在按钮中 -->
		<el-button>
			<IconEpEdit />
			编辑
		</el-button>

		<!-- 在菜单中 -->
		<el-menu-item>
			<el-icon><IconEpHomeFilled /></el-icon>
			<span>首页</span>
		</el-menu-item>

		<!-- 带样式大小 -->
		<IconTablerUser style="font-size: 24px; color: #409eff;" />

		<!-- 条件渲染 -->
		<IconEpMoon v-if="isDark" />
		<IconEpSunny v-else />
	</div>
</template>
```

## 使用组合式函数

本项目提供了多个可复用的组合式函数（Vue 3 Composition API 函数），用于封装常用功能。组合式函数位于 `src/composables/` 目录。

### 可用的组合式函数

#### 1. `useApiHelper` - API 请求助手

使用预配置的方法简化 API 调用。

```vue
<script setup lang="ts">
import { apiHelper } from '@/composables/useApiHelper'

const api = apiHelper('/api/users')

// GET 请求
const fetchUsers = async () => {
	const response = await api.get()
	console.log(response)
}

// 获取单个项目
const fetchUser = async (id: number) => {
	const response = await api.getOne(id)
	console.log(response)
}

// POST 请求
const createUser = async (userData: any) => {
	const response = await api.post('/create', userData)
	console.log(response)
}

// 上传文件
const uploadFile = async (file: File) => {
	const formData = new FormData()
	formData.append('file', file)
	const response = await api.upload('/upload', formData)
	console.log(response)
}

// 下载文件
const downloadFile = async (fileId: string) => {
	const response = await api.download('/download', { fileId })
	// 处理 blob 响应
}
</script>
```

#### 2. `useTabs` - 标签页管理

管理类似浏览器的标签页导航。

```vue
<script setup lang="ts">
import { useTabs } from '@/composables/useTabs'

const { addTab, removeTab, tabs, activeTab } = useTabs()

// 添加新标签页
const openNewPage = async () => {
	const success = await addTab(
		'UserDetail', // name
		'用户详情页', // fullName
		'/users/123', // path
		'2', // index
		'123', // id (可选)
		{ userId: 123 }, // data (可选)
		'details' // specificTab (可选)
	)

	if (success) {
		console.log('标签页打开成功')
	}
}

// 移除标签页
const closeTab = (path: string) => {
	removeTab(path)
}

// 访问当前标签页
console.log(tabs.value) // 所有标签页数组
console.log(activeTab.value) // 当前活动标签页
</script>
```

#### 3. `useSidebarToggle` - 侧边栏控制

管理侧边栏的折叠/展开状态。

```vue
<template>
	<div>
		<button @click="toggleSidebar">
			{{ isCollapsed ? '展开' : '折叠' }}
		</button>
		<div :style="{ width: sidebarWidth }">
			<!-- 侧边栏内容 -->
		</div>
	</div>
</template>

<script setup lang="ts">
import { useSidebarToggle } from '@/composables/useSidebarToggle'

const {
	isCollapsed,
	isAnimating,
	toggleSidebar,
	collapseSidebar,
	expandSidebar,
	sidebarWidth,
	toggleIcon,
} = useSidebarToggle()
</script>
```

#### 4. `useMessageBox` - 增强的消息框

提供样式化的确认、警告和提示对话框。

```vue
<script setup lang="ts">
import { useMessageBox } from '@/composables/useMessageBox'

const { confirm, alert, prompt, confirmWithRemark } = useMessageBox()

// 确认对话框
const handleDelete = async () => {
	try {
		await confirm('您确定要删除此项吗？', '确认删除')
		// 用户确认
		console.log('项目已删除')
	} catch {
		// 用户取消
		console.log('删除已取消')
	}
}

// 警告对话框
const showAlert = async () => {
	await alert('操作成功完成！', '成功')
}

// 提示对话框
const getInput = async () => {
	try {
		const { value } = await prompt('请输入您的姓名：', '输入姓名', '您的姓名', '姓名是必填项')
		console.log('用户输入：', value)
	} catch {
		console.log('提示已取消')
	}
}

// 带备注的确认（必填文本域）
const confirmWithNote = async () => {
	try {
		const { value } = await confirmWithRemark(
			'请确认此操作：',
			'确认操作',
			'备注是必填项',
			200, // maxLength
			'100%' // width
		)
		console.log('备注：', value)
	} catch {
		console.log('已取消')
	}
}
</script>
```

#### 5. `useFormTracking` - 表单变更跟踪

跟踪表单变更并提供编辑状态管理。

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useFormTracking } from '@/composables/useFormTracking'

const initialData = {
	name: '张三',
	email: 'zhangsan@example.com',
	phone: '1234567890',
}

const fieldPermissions = {
	name: true,
	email: true,
	phone: false, // 此字段在非编辑状态下将被遮罩
}

const { formData, displayValues, isEditing, startEditing, saveEdit, cancelEdit, changeLog } =
	useFormTracking(initialData, fieldPermissions, true)

// 开始编辑模式
const edit = () => {
	startEditing()
}

// 保存更改
const save = () => {
	saveEdit()
	// 将 changeLog 发送到 API
	console.log('变更：', changeLog.value)
}

// 取消并恢复更改
const cancel = () => {
	cancelEdit()
}
</script>

<template>
	<div>
		<input
			v-model="displayValues.name"
			:disabled="!isEditing" />
		<input
			v-model="displayValues.email"
			:disabled="!isEditing" />
		<!-- 电话在非编辑状态下将显示遮罩 -->
		<input
			v-model="displayValues.phone"
			:disabled="!isEditing" />

		<button
			v-if="!isEditing"
			@click="edit">
			编辑
		</button>
		<template v-else>
			<button @click="save">保存</button>
			<button @click="cancel">取消</button>
		</template>
	</div>
</template>
```

#### 6. `useGlobalUtils` - 全局工具函数

提供常用的工具函数。

```vue
<script setup lang="ts">
import useGlobalUtils from '@/composables/useGlobalUtils'

const { getTranslation, clearObjects, paginationTranslation, lastVisitedPage, setRules } =
	useGlobalUtils()

// 清除对象中的所有字符串值
const formData = { name: '张三', age: 25, email: 'zhangsan@example.com' }
clearObjects(formData) // { name: '', age: null, email: '' }

// 获取分页翻译
const pagination = paginationTranslation()
// 返回：{ itemsPerPage, prev, next, jumpTo, page }

// 获取翻译
const translated = getTranslation('Layout.common.Confirm')

// 设置表单验证规则
const rules = setRules([
	{ key: 'name', type: 'string', message: '姓名是必填项', trigger: 'blur' },
	{ key: 'email', type: 'email', message: '邮箱是必填项', trigger: 'blur' },
])
</script>
```

### 通用工具函数 (`common.ts`)

`common.ts` 文件导出许多可以直接导入的工具函数：

```vue
<script setup lang="ts">
import {
	amountFormatter,
	numberFormatter,
	validateEmail,
	validatePhone,
	validateTextOnly,
	maskString,
	maskingData,
	removeEmpty,
	optionFormatter,
	isDevelopment,
	appMode,
	paginationTranslation,
} from '@/composables/common'

// 格式化货币
const price = amountFormatter(1234.56) // "₱1,234.56"

// 格式化数字
const count = numberFormatter(1234) // "1,234"

// 验证输入
const isValidEmail = validateEmail('user@example.com') // true
const isValidPhone = validatePhone('+1234567890') // true

// 遮罩敏感数据
const masked = maskingData(false, '1234567890') // "12****890"

// 从对象中移除空值
const cleaned = removeEmpty({ name: '张三', email: '', age: null })
// { name: '张三' }

// 格式化选项列表
const options = [{ value: 1, label: '选项 1' }]
const label = optionFormatter(options, 1) // "选项 1"

// 检查环境
if (isDevelopment.value) {
	console.log('开发模式')
}

// 获取应用模式
console.log(appMode.value) // 'DEV', 'UAT', 或 'PROD'
</script>
```

### 日期工具函数 (`date.ts`)

全面的日期操作和格式化函数：

```vue
<script setup lang="ts">
import {
	useSetTime,
	formatDateTime,
	formatDateOnly,
	formatToLocalDateTime,
	getLast7DaysRange,
	getLastMonthRange,
	getCurrentDateRange,
	useDisableDefaultEndDate,
	useDisabledHours,
	useDisabledMinutes,
} from '@/composables/date'

// 在日期上设置时间
const dateWithTime = useSetTime(new Date(), '23:59:59')
// 返回："2024-01-15 23:59:59"

// 格式化日期和时间
const formatted = formatDateTime(new Date())
// 返回："2024-01-15 12:30:45"

// 仅格式化日期
const dateOnly = formatDateOnly(new Date())
// 返回："2024-01-15"

// 获取日期范围
const last7Days = getLast7DaysRange()
// { startDate: "2024-01-08 00:00:00", endDate: "2024-01-15 23:59:59" }

const lastMonth = getLastMonthRange()
const today = getCurrentDateRange()

// 日期选择器禁用函数
const disabledEndDate = (time: Date) => {
	return useDisableDefaultEndDate(time, startDate.value)
}

const disabledHours = () => {
	return useDisabledHours(startDate.value)
}
</script>
```

### 辅助函数 (`use-helpers.ts`)

其他辅助工具：

```vue
<script setup lang="ts">
import { mapEnumToOptions, cleanPayload } from '@/composables/use-helpers'

// 将枚举转换为选择选项
enum Status {
	Active = 1,
	Inactive = 2,
	Pending = 3,
}

const statusOptions = mapEnumToOptions(Status)
// [{ value: 1, label: 'Active' }, { value: 2, label: 'Inactive' }, ...]

// 清理负载（移除空/null/undefined 值）
const payload = {
	name: '张三',
	email: '',
	age: null,
	city: undefined,
}
const cleaned = cleanPayload(payload)
// { name: '张三' }
</script>
```

### Element Plus 工具函数 (`use-element.ts`)

Element Plus 特定的工具函数和验证器：

```vue
<script setup lang="ts">
import {
	useElement,
	elMessage,
	elLoading,
	closeElLoading,
	elNotify,
	elConfirm,
} from '@/composables/use-element'

const { formRules } = useElement()

// 使用表单验证规则
const rules = {
	name: formRules.isNotNull('姓名是必填项'),
	age: formRules.upZeroInt('年龄必须是正整数'),
	amount: formRules.money('金额格式无效'),
	phone: formRules.phone('电话号码无效'),
	email: formRules.email('邮箱格式无效'),
}

// 显示消息
elMessage('操作成功', 'success')
elMessage('发生错误', 'error')

// 显示加载
elLoading('正在加载数据...')
// 稍后...
closeElLoading()

// 显示通知
elNotify('这是一条通知', 'info', '信息', 3000)

// 显示确认
const handleConfirm = async () => {
	try {
		await elConfirm('确认操作', '您确定吗？')
		console.log('已确认')
	} catch {
		console.log('已取消')
	}
}
</script>
```

### 最佳实践

1. **仅导入所需内容**：尽可能导入特定函数而不是整个模块
2. **使用 TypeScript 类型**：所有组合式函数都已类型化 - 利用 TypeScript 获得更好的 IDE 支持
3. **处理异步操作**：许多组合式函数返回 Promise - 始终使用 try/catch 处理它们
4. **响应式状态**：返回响应式状态的组合式函数应在 `setup()` 或 `<script setup>` 中使用
5. **清理**：某些组合式函数管理副作用 - 确保在组件卸载时正确清理

## 编码规范

本项目遵循特定的编码规范，以确保一致性、可维护性和代码质量。所有开发人员都应遵守这些规范。

### 代码格式化

项目使用 **Prettier** 进行自动代码格式化，使用 **ESLint** 进行代码质量检查。

#### Prettier 配置

- **打印宽度**：100 个字符
- **制表符宽度**：2 个空格（使用制表符）
- **分号**：不使用
- **引号**：单引号
- **尾随逗号**：无
- **括号间距**：启用
- **箭头函数括号**：始终包含括号
- **每行单个属性**：为 HTML/Vue 模板启用
- **行尾**：CRLF (Windows)

#### 运行格式化

```bash
# 检查格式化问题
npm run lint

# 自动修复格式化问题
npm run lint:fix
```

### TypeScript 规范

#### 类型安全

- **严格模式**：已启用（`tsconfig.json` 中的 `strict: true`）
- **无未使用的局部变量**：已启用
- **无 fallthrough 情况**：在 switch 语句中已启用
- **类型定义**：所有函数和变量都应有适当的类型

#### 类型使用指南

```typescript
// ✅ 良好：显式类型
interface User {
	name: string
	email: string
	age: number
}

const getUser = async (id: number): Promise<User> => {
	// 实现
}

// ❌ 不好：使用 'any'（允许但不鼓励）
const getUser = async (id: any): Promise<any> => {
	// 实现
}

// ✅ 良好：使用适当的类型或 unknown
const handleData = (data: unknown) => {
	if (typeof data === 'string') {
		// 类型收窄
	}
}
```

### Vue 组件规范

#### 组件结构

组件应按以下顺序组织：

1.  `<template>` - 模板标记
2.  `<script setup lang="ts">` - 脚本逻辑
3.  `<style scoped lang="scss">` - 组件样式

#### 组件命名

- **文件名**：PascalCase（例如：`BaseFormTable.vue`、`MainLayout.vue`）
- **组件名**：PascalCase（例如：`BaseFormTable`、`MainLayout`）
- **多词名称**：不需要（ESLint 规则已禁用）

```vue
<!-- ✅ 良好 -->
<script setup lang="ts" name="UserProfile">
// 组件代码
</script>

<!-- ❌ 不好 -->
<script setup lang="ts" name="user">
// 组件代码
</script>
```

#### Props 和 Emits

```vue
<script setup lang="ts">
// ✅ 良好：使用 TypeScript 接口的 defineProps
interface Props {
	title: string
	count?: number
	isVisible: boolean
}

const props = withDefaults(defineProps<Props>(), {
	count: 0,
	isVisible: false,
})

// ✅ 良好：使用 TypeScript 的 defineEmits
const emit = defineEmits<{
	(e: 'update:visible', value: boolean): void
	(e: 'submit', data: FormData): void
}>()
</script>
```

#### 响应式状态

```vue
<script setup lang="ts">
import { ref, reactive, computed } from 'vue'

// ✅ 良好：对原始值使用 ref
const count = ref(0)
const isLoading = ref(false)

// ✅ 良好：对对象使用 reactive
const formData = reactive({
	name: '',
	email: '',
})

// ✅ 良好：对派生状态使用 computed
const fullName = computed(() => `${formData.firstName} ${formData.lastName}`)
</script>
```

### 命名约定

#### 变量和函数

- **camelCase** 用于变量和函数
- **描述性名称**，表明用途
- **布尔变量**应以 `is`、`has`、`can`、`should` 开头

```typescript
// ✅ 良好
const userName = '张三'
const isVisible = true
const hasPermission = false
const canEdit = true
const getUserData = () => {}
const handleSubmit = () => {}

// ❌ 不好
const un = '张三'
const v = true
const getData = () => {}
const submit = () => {}
```

#### 常量

- **UPPER_SNAKE_CASE** 用于常量
- **camelCase** 用于导出的对象/函数常量

```typescript
// ✅ 良好
const MAX_RETRY_COUNT = 3
const API_BASE_URL = 'https://api.example.com'

const DEFAULT_CONFIG = {
	timeout: 5000,
	retries: 3,
}
```

#### 组合式函数

- **以 `use` 开头**（例如：`useTabs`、`useApiHelper`）
- **camelCase** 命名
- **返回对象**，包含命名导出

```typescript
// ✅ 良好
export function useTabs() {
	const tabs = ref([])
	return {
		tabs,
		addTab,
		removeTab,
	}
}
```

#### 类型和接口

- **PascalCase** 用于类型和接口
- **描述性名称**，表明用途
- **接口前缀**可选，但建议使用以提高清晰度

```typescript
// ✅ 良好
interface UserProfile {
	name: string
	email: string
}

type ApiResponse<T> = {
	data: T
	status: number
}

interface FormValidationRule {
	required: boolean
	message: string
}
```

### 文件组织

#### 目录结构

```
src/
├── assets/          # 静态资源（图片、字体、样式）
├── components/      # 可复用的 Vue 组件
├── composables/    # Vue 组合式函数
├── directives/      # 自定义 Vue 指令
├── lang/            # 国际化文件
├── layout/           # 布局组件
├── plugins/          # Vue 插件和配置
├── router/           # Vue Router 配置
├── stores/           # Pinia 状态管理
├── utils/            # 工具函数
└── views/            # 页面组件
```

#### 导入顺序

1.  Vue 和框架导入
2.  第三方库导入
3.  内部导入（使用 `@/` 别名）
4.  类型导入

```typescript
// ✅ 良好：组织导入
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores'
import { apiHelper } from '@/composables/useApiHelper'
import type { User } from '@/types/user'
```

### 代码风格指南

#### 缩进和间距

- **制表符**用于缩进（在 Prettier 中配置）
- **每个制表符相当于 2 个空格**
- **无尾随空白**
- **逻辑部分之间单行空白**

#### 注释

- **使用 JSDoc** 进行函数文档化
- **解释原因**，而不是内容
- **保持注释与代码同步**

```typescript
// ✅ 良好：JSDoc 注释
/**
 * 从 API 获取用户数据
 * @param userId - 用户的唯一标识符
 * @returns 解析为用户数据的 Promise
 */
const fetchUser = async (userId: number): Promise<User> => {
	// 实现
}

// ✅ 良好：解释复杂逻辑
// 根据用户等级和购买金额计算折扣
// 高级用户享受 20% 折扣，普通用户享受 10% 折扣
const discount = user.tier === 'premium' ? amount * 0.2 : amount * 0.1

// ❌ 不好：明显的注释
// 递增计数器
counter++
```

#### 错误处理

```typescript
// ✅ 良好：适当的错误处理
const fetchData = async () => {
	try {
		const response = await api.get('/data')
		return response.data
	} catch (error) {
		console.error('获取数据失败：', error)
		ElMessage.error('加载数据失败。请重试。')
		throw error
	}
}

// ❌ 不好：静默失败
const fetchData = async () => {
	const response = await api.get('/data')
	return response.data
}
```

#### Async/Await

- **优先使用 async/await** 而不是 Promise 链
- **始终使用 try/catch 处理错误**
- **使用 Promise.all** 进行并行操作

```typescript
// ✅ 良好：带错误处理的 async/await
const loadData = async () => {
	try {
		const [users, posts] = await Promise.all([fetchUsers(), fetchPosts()])
		return { users, posts }
	} catch (error) {
		console.error('加载数据失败：', error)
	}
}

// ❌ 不好：Promise 链
const loadData = () => {
	fetchUsers()
		.then((users) => {
			fetchPosts().then((posts) => {
				// 嵌套回调
			})
		})
		.catch((error) => {
			console.error(error)
		})
}
```

### Vue 模板规范

#### 属性格式化

- **每行一个属性**以提高可读性（Prettier 已配置）
- **使用 kebab-case** 用于 HTML 属性和事件名称
- **使用 camelCase** 用于脚本中的 prop 名称

```vue
<!-- ✅ 良好：每行一个属性 -->
<el-button type="primary" size="large" :disabled="isLoading" @click="handleSubmit">
	提交
</el-button>

<!-- ❌ 不好：所有属性在一行 -->
<el-button type="primary" size="large" :disabled="isLoading" @click="handleSubmit">提交</el-button>
```

#### 指令使用

```vue
<!-- ✅ 良好：清晰可读 -->
<div v-if="isVisible" v-show="shouldShow" :class="{ active: isActive }" @click="handleClick">
	内容
</div>

<!-- ✅ 良好：使用 v-for 时带 key -->
<div v-for="item in items" :key="item.id">
	{{ item.name }}
</div>
```

### SCSS/CSS 规范

#### 作用域样式

- **始终在组件中使用作用域样式**
- **使用 SCSS** 以便更好地组织
- **在适当时遵循 BEM 命名**

```vue
<style scoped lang="scss">
.user-profile {
	&__header {
		padding: 20px;
	}

	&__content {
		margin-top: 10px;
	}

	&--active {
		background-color: #f0f0f0;
	}
}
</style>
```

### Git 提交规范

#### 提交消息格式

遵循约定式提交格式：

```
<type>(<scope>): <subject>

<body>

<footer>
```

**类型：**

- `feat`: 新功能
- `fix`: 错误修复
- `docs`: 文档更改
- `style`: 代码样式更改（格式化等）
- `refactor`: 代码重构
- `test`: 添加或更新测试
- `chore`: 维护任务

**示例：**

```
feat(login): 添加记住我功能

fix(table): 修复移动设备上的分页问题

docs(readme): 更新安装说明

refactor(api): 简化错误处理逻辑
```

### ESLint 规则

项目使用 ESLint，具有以下关键规则：

- **Vue 3 Essential**：Vue 3 推荐规则
- **TypeScript Recommended**：TypeScript 最佳实践
- **Prettier Integration**：Prettier 格式化规则
- **自定义规则**：
  - `@typescript-eslint/no-explicit-any`：关闭（允许但不鼓励）
  - `vue/multi-word-component-names`：关闭
  - `no-undef`：关闭（由 TypeScript 处理）

### 最佳实践总结

1.  **始终在提交前运行 linter**：`npm run lint:fix`
2.  **类型化所有内容**：尽可能避免 `any`
3.  **使用组合式函数**：用于可复用逻辑
4.  **保持组件小巧**：单一职责原则
5.  **编写描述性名称**：代码应该自文档化
6.  **正确处理错误**：永远不要静默失败
7.  **使用 TypeScript**：利用类型安全
8.  **遵循导入顺序**：一致地组织导入
9.  **使用作用域样式**：避免全局样式冲突
10. **记录复杂逻辑**：为非显而易见的代码添加注释

### 提交前检查清单

在提交代码之前，确保：

- [ ] 代码通过 ESLint：`npm run lint`
- [ ] 代码已格式化：`npm run lint:fix`
- [ ] TypeScript 编译通过：`npm run build`
- [ ] 生产代码中没有 console.log 语句
- [ ] 已实现错误处理
- [ ] 类型已正确定义
- [ ] 组件名称遵循约定
- [ ] 导入已组织
- [ ] 代码已测试（如适用）

## 故障排除

### 端口已被占用

如果端口 8095 已被占用，您可以：

1. 在 `.env.local` 文件中更改 `VITE_PORT`
2. 在 `vite.config.ts` 中修改端口

### API 连接问题

确保：

- 您的后端 API 服务器正在运行
- `.env.local` 中的 API URL 与您的后端配置匹配
- 后端服务器上正确配置了 CORS

### TypeScript 错误

运行类型检查器：

```bash
npm run build
```

这将显示需要解决的任何 TypeScript 错误。
