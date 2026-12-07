# Mothership Layout

Simplified office template built with Vue 3 and modern web technologies.

## Tech Stack

This repository uses:

- Vue 3
- TypeScript
- Vite
- Pinia 3 (with pinia-plugin-persistedstate 4)
- Element Plus
- Vue Router
- Vue I18n
- Axios
- Vitest (unit tests)
- Sentry (optional error tracking)

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: v22.12.0 or later (see `.nvmrc` file). Vite 8 requires Node 20.19+ or 22.12+.
- **npm** or **yarn** or **pnpm** package manager

If you're using `nvm` (Node Version Manager), you can automatically switch to the correct Node version:

```bash
nvm use
```

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd mothership-layout
```

2. Install dependencies:

```bash
npm install
```

or

```bash
yarn install
```

or

```bash
pnpm install
```

## Environment Setup

Create a `.env.local` file in the root directory of the project. This file will contain your local environment variables and should not be committed to version control.

### Required Environment Variables

Create `.env.local` with the following variables:

```env
# Application Configuration
VITE_APP_TITLE=Mothership Layout

# API Configuration
VITE_BASE_API=http://localhost:8080
VITE_BASE_API_MODULE_PATH=/api

# Optional: OMS API Configuration
VITE_OMS_BASE_API=http://localhost:8081
VITE_OMS_BASE_API_MODULE_PATH=/admin

# Optional: Port Configuration (defaults to 8095)
VITE_STORAGE_KEY=mothership_storage
VITE_PORT=8095

# Optional: RSA public key for encrypting sensitive fields (PEM, one line)
VITE_RSA_PUBLIC_KEY=

# Optional: Sentry DSN; error tracking stays off when empty
VITE_SENTRY_DSN=
```

### Environment Variable Descriptions

- `VITE_APP_TITLE`: Application title displayed in the browser and UI
- `VITE_BASE_API`: Base URL for the main API server
- `VITE_BASE_API_MODULE_PATH`: API path prefix for proxy configuration (e.g., `/api`)
- `VITE_OMS_BASE_API`: Base URL for OMS (Order Management System) API (optional)
- `VITE_OMS_BASE_API_MODULE_PATH`: API path prefix for OMS proxy configuration (optional)
- `VITE_STORAGE_KEY`: Key prefix used for localStorage/sessionStorage (optional)
- `VITE_PORT`: Development server port (defaults to 8095 if not specified)
- `VITE_RSA_PUBLIC_KEY`: RSA public key used by `encryptValue()` in `src/utils/encrypt.ts`. Encryption throws if it is missing, so set it wherever encryption is used (optional)
- `VITE_SENTRY_DSN`: Sentry project DSN. When set, Sentry loads and reports unhandled errors; when empty, it is never loaded (optional)

**Note**: Update the API URLs to match your backend server configuration.

## Running the Application

### Development Mode

Start the development server:

```bash
npm run dev
```

The application will be available at:

- Local: `http://localhost:8095`
- Network: `http://0.0.0.0:8095` (accessible from other devices on your network)

The dev server includes:

- Hot Module Replacement (HMR)
- API proxy configuration for backend requests
- Automatic TypeScript type checking

### Production Build

Build the application for production:

```bash
npm run build
```

The production build will be generated in the `dist` directory.

### Preview Production Build

Preview the production build locally:

```bash
npm run preview
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint to check code quality
- `npm run lint:fix` - Run ESLint and automatically fix issues
- `npm run format` - Format all files with Prettier
- `npm run format:check` - Check formatting without changing files
- `npm run test` - Run unit tests in watch mode (Vitest)
- `npm run test:run` - Run unit tests once

A pre-commit hook (simple-git-hooks + lint-staged) runs ESLint and Prettier on staged files. It is installed automatically by `npm install`.

In development, open `/Components` to see live examples of the shared components (BaseFormDialog, BaseAccordion, BaseDataTable).

## Project Structure

```
mothership-layout/
├── src/
│   ├── assets/          # Static assets (images, styles, fonts)
│   ├── components/       # Reusable Vue components
│   ├── composables/     # Vue composition functions
│   ├── directives/      # Custom Vue directives
│   ├── lang/            # Internationalization files
│   ├── layout/          # Layout components (header, menu, etc.)
│   ├── plugins/         # Vue plugins and configurations
│   ├── router/          # Vue Router configuration
│   ├── stores/          # Pinia stores
│   ├── utils/           # Utility functions
│   ├── views/           # Page components
│   ├── App.vue          # Root component
│   └── main.ts          # Application entry point
├── public/              # Public static files
├── types/               # TypeScript type definitions
├── vite.config.ts       # Vite configuration
├── tsconfig.json        # TypeScript configuration
└── package.json         # Project dependencies and scripts
```

## Additional Notes

- The application uses **Element Plus** for UI components
- **Pinia** is used for state management with persisted state plugin
- **Vue I18n** is configured for internationalization (English and Chinese)
- API requests are automatically proxied based on the environment variables
- The project uses **SCSS** for styling
- Auto-imports are configured for Vue composables and Element Plus components
- Vite 8 (Rolldown). Upgrade steps from Vite 6: [docs/upgrade-vite-8.md](docs/upgrade-vite-8.md)

## Using Icons

This project uses [unplugin-icons](https://github.com/antfu/unplugin-icons) to provide icon support from various icon collections. Icons are automatically installed and can be used as Vue components.

### Available Icon Collections

Currently, the following icon collections are enabled:

- **Element Plus Icons** (`ep`) - Element Plus icon set
- **Tabler Icons** (`tabler`) - Tabler icon set

### Using Icons in Components

#### Method 1: Auto-import (Recommended)

Icons with the `Icon` prefix are automatically imported when used in templates:

```vue
<template>
	<div>
		<!-- Element Plus icons -->
		<IconEpHomeFilled />
		<IconEpMoon />
		<IconEpSunny />

		<!-- Tabler icons -->
		<IconTablerUser />
		<IconTablerSettings />
	</div>
</template>
```

#### Method 2: Explicit Import

You can also explicitly import icons:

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

#### Method 3: Dynamic Usage

Icons can be used dynamically in route meta or as variables:

```typescript
import IconEpHomeFilled from '~icons/ep/home-filled'

const route = {
	meta: {
		icon: IconEpHomeFilled,
	},
}
```

### Icon Naming Convention

Icons follow this naming pattern:

- **Format**: `Icon{Collection}{IconName}`
- **Collection prefix**: `Ep` for Element Plus, `Tabler` for Tabler Icons
- **Icon name**: Converted from kebab-case to PascalCase

**Examples:**

- `~icons/ep/home-filled` → `<IconEpHomeFilled />`
- `~icons/tabler/user` → `<IconTablerUser />`
- `~icons/tabler/settings-2` → `<IconTablerSettings2 />`

### Adding More Icon Collections

To add additional icon collections (e.g., Material Design icons):

1. **Install the icon collection package**:

```bash
npm install @iconify-json/mdi
```

2. **Update `vite.config.ts`** to include the new collection:

```typescript
Components({
	resolvers: [
		ElementPlusResolver(),
		IconsResolver({
			prefix: 'Icon',
			enabledCollections: ['ep', 'tabler', 'mdi'], // Add 'mdi' for Material Design
		}),
	],
	dts: './types/components.d.ts',
})
```

3. **Use the icons** in your components:

```vue
<template>
	<IconMdiAccount />
	<IconMdiHome />
</template>
```

### Finding Icons

You can browse available icons at:

- **Element Plus Icons**: [Element Plus Icons](https://element-plus.org/en-US/component/icon.html)
- **Tabler Icons**: [Tabler Icons](https://tabler.io/icons)
- **Material Design Icons**: [Material Design Icons](https://pictogrammers.com/library/mdi/)
- **All Iconify Collections**: [Iconify](https://icon-sets.iconify.design/)

**Note**: When searching for icons, use the kebab-case name. For example, to use the "home-filled" icon from Element Plus, import it as `~icons/ep/home-filled` or use `<IconEpHomeFilled />`.

### Icon Usage Examples

```vue
<template>
	<div class="icon-examples">
		<!-- In buttons -->
		<el-button>
			<IconEpEdit />
			Edit
		</el-button>

		<!-- In menus -->
		<el-menu-item>
			<el-icon><IconEpHomeFilled /></el-icon>
			<span>Home</span>
		</el-menu-item>

		<!-- With size styling -->
		<IconTablerUser style="font-size: 24px; color: #409eff;" />

		<!-- Conditional rendering -->
		<IconEpMoon v-if="isDark" />
		<IconEpSunny v-else />
	</div>
</template>
```

## Using Composables

This project provides several reusable composables (Vue 3 Composition API functions) that encapsulate common functionality. Composables are located in the `src/composables/` directory.

### Available Composables

#### 1. `useApiHelper` - API Request Helper

Simplifies API calls with pre-configured methods.

```vue
<script setup lang="ts">
import { apiHelper } from '@/composables/useApiHelper'

const api = apiHelper('/api/users')

// GET request
const fetchUsers = async () => {
	const response = await api.get()
	console.log(response)
}

// GET one item
const fetchUser = async (id: number) => {
	const response = await api.getOne(id)
	console.log(response)
}

// POST request
const createUser = async (userData: any) => {
	const response = await api.post('/create', userData)
	console.log(response)
}

// Upload file
const uploadFile = async (file: File) => {
	const formData = new FormData()
	formData.append('file', file)
	const response = await api.upload('/upload', formData)
	console.log(response)
}

// Download file
const downloadFile = async (fileId: string) => {
	const response = await api.download('/download', { fileId })
	// Handle blob response
}
</script>
```

#### 2. `useTabs` - Tab Management

Manages browser-like tabs for navigation.

```vue
<script setup lang="ts">
import { useTabs } from '@/composables/useTabs'

const { addTab, removeTab, tabs, activeTab } = useTabs()

// Add a new tab
const openNewPage = async () => {
	const success = await addTab(
		'UserDetail', // name
		'User Detail Page', // fullName
		'/users/123', // path
		'2', // index
		'123', // id (optional)
		{ userId: 123 }, // data (optional)
		'details' // specificTab (optional)
	)

	if (success) {
		console.log('Tab opened successfully')
	}
}

// Remove a tab
const closeTab = (path: string) => {
	removeTab(path)
}

// Access current tabs
console.log(tabs.value) // Array of all tabs
console.log(activeTab.value) // Current active tab
</script>
```

#### 3. `useSidebarToggle` - Sidebar Control

Manages sidebar collapse/expand state.

```vue
<template>
	<div>
		<button @click="toggleSidebar">
			{{ isCollapsed ? 'Expand' : 'Collapse' }}
		</button>
		<div :style="{ width: sidebarWidth }">
			<!-- Sidebar content -->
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

#### 4. `useMessageBox` - Enhanced Message Boxes

Provides styled confirmation, alert, and prompt dialogs.

```vue
<script setup lang="ts">
import { useMessageBox } from '@/composables/useMessageBox'

const { confirm, alert, prompt, confirmWithRemark } = useMessageBox()

// Confirmation dialog
const handleDelete = async () => {
	try {
		await confirm('Are you sure you want to delete this item?', 'Confirm Delete')
		// User confirmed
		console.log('Item deleted')
	} catch {
		// User cancelled
		console.log('Delete cancelled')
	}
}

// Alert dialog
const showAlert = async () => {
	await alert('Operation completed successfully!', 'Success')
}

// Prompt dialog
const getInput = async () => {
	try {
		const { value } = await prompt(
			'Please enter your name:',
			'Enter Name',
			'Your name here',
			'Name is required'
		)
		console.log('User entered:', value)
	} catch {
		console.log('Prompt cancelled')
	}
}

// Confirmation with remark (required textarea)
const confirmWithNote = async () => {
	try {
		const { value } = await confirmWithRemark(
			'Please confirm this action:',
			'Confirm Action',
			'Remark is required',
			200, // maxLength
			'100%' // width
		)
		console.log('Remark:', value)
	} catch {
		console.log('Cancelled')
	}
}
</script>
```

#### 5. `useFormTracking` - Form Change Tracking

Tracks form changes and provides edit state management.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useFormTracking } from '@/composables/useFormTracking'

const initialData = {
	name: 'John Doe',
	email: 'john@example.com',
	phone: '1234567890',
}

const fieldPermissions = {
	name: true,
	email: true,
	phone: false, // This field will be masked when not editing
}

const { formData, displayValues, isEditing, startEditing, saveEdit, cancelEdit, changeLog } =
	useFormTracking(initialData, fieldPermissions, true)

// Start editing mode
const edit = () => {
	startEditing()
}

// Save changes
const save = () => {
	saveEdit()
	// Send changeLog to API
	console.log('Changes:', changeLog.value)
}

// Cancel and revert changes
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
		<!-- Phone will show masked when not editing -->
		<input
			v-model="displayValues.phone"
			:disabled="!isEditing" />

		<button
			v-if="!isEditing"
			@click="edit">
			Edit
		</button>
		<template v-else>
			<button @click="save">Save</button>
			<button @click="cancel">Cancel</button>
		</template>
	</div>
</template>
```

#### 6. `useGlobalUtils` - Global Utility Functions

Provides common utility functions.

```vue
<script setup lang="ts">
import useGlobalUtils from '@/composables/useGlobalUtils'

const { getTranslation, clearObjects, paginationTranslation, lastVisitedPage, setRules } =
	useGlobalUtils()

// Clear all string values in an object
const formData = { name: 'John', age: 25, email: 'john@example.com' }
clearObjects(formData) // { name: '', age: null, email: '' }

// Get pagination translations
const pagination = paginationTranslation()
// Returns: { itemsPerPage, prev, next, jumpTo, page }

// Get translation
const translated = getTranslation('Layout.common.Confirm')

// Set form validation rules
const rules = setRules([
	{ key: 'name', type: 'string', message: 'Name is required', trigger: 'blur' },
	{ key: 'email', type: 'email', message: 'Email is required', trigger: 'blur' },
])
</script>
```

### Common Utilities (`common.ts`)

The `common.ts` file exports many utility functions that can be imported directly:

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

// Format currency
const price = amountFormatter(1234.56) // "₱1,234.56"

// Format number
const count = numberFormatter(1234) // "1,234"

// Validate inputs
const isValidEmail = validateEmail('user@example.com') // true
const isValidPhone = validatePhone('+1234567890') // true

// Mask sensitive data
const masked = maskingData(false, '1234567890') // "12****890"

// Remove empty values from object
const cleaned = removeEmpty({ name: 'John', email: '', age: null })
// { name: 'John' }

// Format option list
const options = [{ value: 1, label: 'Option 1' }]
const label = optionFormatter(options, 1) // "Option 1"

// Check environment
if (isDevelopment.value) {
	console.log('Development mode')
}

// Get app mode
console.log(appMode.value) // 'DEV', 'UAT', or 'PROD'
</script>
```

### Date Utilities (`date.ts`)

Comprehensive date manipulation and formatting functions:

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

// Set time on a date
const dateWithTime = useSetTime(new Date(), '23:59:59')
// Returns: "2024-01-15 23:59:59"

// Format date and time
const formatted = formatDateTime(new Date())
// Returns: "2024-01-15 12:30:45"

// Format date only
const dateOnly = formatDateOnly(new Date())
// Returns: "2024-01-15"

// Get date ranges
const last7Days = getLast7DaysRange()
// { startDate: "2024-01-08 00:00:00", endDate: "2024-01-15 23:59:59" }

const lastMonth = getLastMonthRange()
const today = getCurrentDateRange()

// Date picker disabled functions
const disabledEndDate = (time: Date) => {
	return useDisableDefaultEndDate(time, startDate.value)
}

const disabledHours = () => {
	return useDisabledHours(startDate.value)
}
</script>
```

### Helper Functions (`use-helpers.ts`)

Additional helper utilities:

```vue
<script setup lang="ts">
import { mapEnumToOptions, cleanPayload } from '@/composables/use-helpers'

// Convert enum to select options
enum Status {
	Active = 1,
	Inactive = 2,
	Pending = 3,
}

const statusOptions = mapEnumToOptions(Status)
// [{ value: 1, label: 'Active' }, { value: 2, label: 'Inactive' }, ...]

// Clean payload (remove empty/null/undefined values)
const payload = {
	name: 'John',
	email: '',
	age: null,
	city: undefined,
}
const cleaned = cleanPayload(payload)
// { name: 'John' }
</script>
```

### Element Plus Utilities (`use-element.ts`)

Element Plus specific utilities and validators:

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

// Use form validation rules
const rules = {
	name: formRules.isNotNull('Name is required'),
	age: formRules.upZeroInt('Age must be a positive integer'),
	amount: formRules.money('Amount format is invalid'),
	phone: formRules.phone('Phone number is invalid'),
	email: formRules.email('Email is invalid'),
}

// Show messages
elMessage('Operation successful', 'success')
elMessage('Error occurred', 'error')

// Show loading
elLoading('Loading data...')
// Later...
closeElLoading()

// Show notification
elNotify('This is a notification', 'info', 'Info', 3000)

// Show confirmation
const handleConfirm = async () => {
	try {
		await elConfirm('Confirm Action', 'Are you sure?')
		console.log('Confirmed')
	} catch {
		console.log('Cancelled')
	}
}
</script>
```

### Best Practices

1. **Import only what you need**: Import specific functions rather than entire modules when possible
2. **Use TypeScript types**: All composables are typed - leverage TypeScript for better IDE support
3. **Handle async operations**: Many composables return Promises - always handle them with try/catch
4. **Reactive state**: Composables that return reactive state should be used within `setup()` or `<script setup>`
5. **Cleanup**: Some composables manage side effects - ensure proper cleanup when components unmount

## Coding Standards

This project follows specific coding standards to ensure consistency, maintainability, and code quality. All developers should adhere to these standards.

### Code Formatting

The project uses **Prettier** for automatic code formatting and **ESLint** for code quality checks.

#### Prettier Configuration

- **Print Width**: 100 characters
- **Tab Width**: 2 spaces (using tabs)
- **Semicolons**: Not used
- **Quotes**: Single quotes
- **Trailing Commas**: None
- **Bracket Spacing**: Enabled
- **Arrow Parens**: Always include parentheses
- **Single Attribute Per Line**: Enabled for HTML/Vue templates
- **Line Endings**: CRLF (Windows)

#### Running Formatting

```bash
# Check for formatting issues
npm run lint

# Automatically fix formatting issues
npm run lint:fix
```

### TypeScript Standards

#### Type Safety

- **Strict Mode**: Enabled (`strict: true` in `tsconfig.json`)
- **No Unused Locals**: Enabled
- **No Fallthrough Cases**: Enabled in switch statements
- **Type Definitions**: All functions and variables should have proper types

#### Type Usage Guidelines

```typescript
// ✅ Good: Explicit types
interface User {
	name: string
	email: string
	age: number
}

const getUser = async (id: number): Promise<User> => {
	// Implementation
}

// ❌ Bad: Using 'any' (allowed but discouraged)
const getUser = async (id: any): Promise<any> => {
	// Implementation
}

// ✅ Good: Use proper types or unknown
const handleData = (data: unknown) => {
	if (typeof data === 'string') {
		// Type narrowing
	}
}
```

### Vue Component Standards

#### Component Structure

Components should follow this order:

1.  `<template>` - Template markup
2.  `<script setup lang="ts">` - Script logic
3.  `<style scoped lang="scss">` - Component styles

#### Component Naming

- **File Names**: PascalCase (e.g., `BaseFormTable.vue`, `MainLayout.vue`)
- **Component Names**: PascalCase (e.g., `BaseFormTable`, `MainLayout`)
- **Multi-word names**: Not required (ESLint rule disabled)

```vue
<!-- ✅ Good -->
<script setup lang="ts" name="UserProfile">
// Component code
</script>

<!-- ❌ Bad -->
<script setup lang="ts" name="user">
// Component code
</script>
```

#### Props and Emits

```vue
<script setup lang="ts">
// ✅ Good: Use defineProps with TypeScript interface
interface Props {
	title: string
	count?: number
	isVisible: boolean
}

const props = withDefaults(defineProps<Props>(), {
	count: 0,
	isVisible: false,
})

// ✅ Good: Use defineEmits with TypeScript
const emit = defineEmits<{
	(e: 'update:visible', value: boolean): void
	(e: 'submit', data: FormData): void
}>()
</script>
```

#### Reactive State

```vue
<script setup lang="ts">
import { ref, reactive, computed } from 'vue'

// ✅ Good: Use ref for primitives
const count = ref(0)
const isLoading = ref(false)

// ✅ Good: Use reactive for objects
const formData = reactive({
	name: '',
	email: '',
})

// ✅ Good: Use computed for derived state
const fullName = computed(() => `${formData.firstName} ${formData.lastName}`)
</script>
```

### Naming Conventions

#### Variables and Functions

- **camelCase** for variables and functions
- **Descriptive names** that indicate purpose
- **Boolean variables** should start with `is`, `has`, `can`, `should`

```typescript
// ✅ Good
const userName = 'John'
const isVisible = true
const hasPermission = false
const canEdit = true
const getUserData = () => {}
const handleSubmit = () => {}

// ❌ Bad
const un = 'John'
const v = true
const getData = () => {}
const submit = () => {}
```

#### Constants

- **UPPER_SNAKE_CASE** for constants
- **camelCase** for exported constants that are objects/functions

```typescript
// ✅ Good
const MAX_RETRY_COUNT = 3
const API_BASE_URL = 'https://api.example.com'

const DEFAULT_CONFIG = {
	timeout: 5000,
	retries: 3,
}
```

#### Composables

- **Start with `use`** prefix (e.g., `useTabs`, `useApiHelper`)
- **camelCase** naming
- **Return an object** with named exports

```typescript
// ✅ Good
export function useTabs() {
	const tabs = ref([])
	return {
		tabs,
		addTab,
		removeTab,
	}
}
```

#### Types and Interfaces

- **PascalCase** for types and interfaces
- **Descriptive names** that indicate purpose
- **Interface prefix** optional but recommended for clarity

```typescript
// ✅ Good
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

### File Organization

#### Directory Structure

```
src/
├── assets/          # Static assets (images, fonts, styles)
├── components/      # Reusable Vue components
├── composables/    # Vue composition functions
├── directives/      # Custom Vue directives
├── lang/            # Internationalization files
├── layout/           # Layout components
├── plugins/          # Vue plugins and configurations
├── router/           # Vue Router configuration
├── stores/           # Pinia stores
├── utils/            # Utility functions
└── views/            # Page components
```

#### Import Order

1.  Vue and framework imports
2.  Third-party library imports
3.  Internal imports (using `@/` alias)
4.  Type imports

```typescript
// ✅ Good: Organized imports
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores'
import { apiHelper } from '@/composables/useApiHelper'
import type { User } from '@/types/user'
```

### Code Style Guidelines

#### Indentation and Spacing

- **Tabs** for indentation (configured in Prettier)
- **2 spaces** equivalent per tab
- **No trailing whitespace**
- **Single blank line** between logical sections

#### Comments

- **Use JSDoc** for function documentation
- **Explain why**, not what
- **Keep comments up to date** with code changes

```typescript
// ✅ Good: JSDoc comments
/**
 * Fetches user data from the API
 * @param userId - The unique identifier of the user
 * @returns Promise resolving to user data
 */
const fetchUser = async (userId: number): Promise<User> => {
	// Implementation
}

// ✅ Good: Explain complex logic
// Calculate discount based on user tier and purchase amount
// Premium users get 20% off, regular users get 10% off
const discount = user.tier === 'premium' ? amount * 0.2 : amount * 0.1

// ❌ Bad: Obvious comments
// Increment counter
counter++
```

#### Error Handling

```typescript
// ✅ Good: Proper error handling
const fetchData = async () => {
	try {
		const response = await api.get('/data')
		return response.data
	} catch (error) {
		console.error('Failed to fetch data:', error)
		ElMessage.error('Failed to load data. Please try again.')
		throw error
	}
}

// ❌ Bad: Silent failures
const fetchData = async () => {
	const response = await api.get('/data')
	return response.data
}
```

#### Async/Await

- **Prefer async/await** over Promise chains
- **Always handle errors** with try/catch
- **Use Promise.all** for parallel operations

```typescript
// ✅ Good: Async/await with error handling
const loadData = async () => {
	try {
		const [users, posts] = await Promise.all([fetchUsers(), fetchPosts()])
		return { users, posts }
	} catch (error) {
		console.error('Failed to load data:', error)
	}
}

// ❌ Bad: Promise chains
const loadData = () => {
	fetchUsers()
		.then((users) => {
			fetchPosts().then((posts) => {
				// Nested callbacks
			})
		})
		.catch((error) => {
			console.error(error)
		})
}
```

### Vue Template Standards

#### Attribute Formatting

- **One attribute per line** for better readability (Prettier configured)
- **Use kebab-case** for HTML attributes and event names
- **Use camelCase** for prop names in script

```vue
<!-- ✅ Good: One attribute per line -->
<el-button type="primary" size="large" :disabled="isLoading" @click="handleSubmit">
	Submit
</el-button>

<!-- ❌ Bad: All attributes on one line -->
<el-button
	type="primary"
	size="large"
	:disabled="isLoading"
	@click="handleSubmit">Submit</el-button>
```

#### Directive Usage

```vue
<!-- ✅ Good: Clear and readable -->
<div v-if="isVisible" v-show="shouldShow" :class="{ active: isActive }" @click="handleClick">
	Content
</div>

<!-- ✅ Good: Use v-for with key -->
<div v-for="item in items" :key="item.id">
	{{ item.name }}
</div>
```

### SCSS/CSS Standards

#### Scoped Styles

- **Always use scoped styles** in components
- **Use SCSS** for better organization
- **Follow BEM naming** when appropriate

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

### Git Commit Standards

#### Commit Message Format

Follow conventional commit format:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**

```
feat(login): add remember me functionality

fix(table): resolve pagination issue on mobile devices

docs(readme): update installation instructions

refactor(api): simplify error handling logic
```

### ESLint Rules

The project uses ESLint with the following key rules:

- **Vue 3 Essential**: Vue 3 recommended rules
- **TypeScript Recommended**: TypeScript best practices
- **Prettier Integration**: Prettier formatting rules
- **Custom Rules**:
  - `@typescript-eslint/no-explicit-any`: Off (allowed but discouraged)
  - `vue/multi-word-component-names`: Off
  - `no-undef`: Off (handled by TypeScript)

### Best Practices Summary

1.  **Always run linter** before committing: `npm run lint:fix`
2.  **Type everything**: Avoid `any` when possible
3.  **Use composables** for reusable logic
4.  **Keep components small**: Single responsibility principle
5.  **Write descriptive names**: Code should be self-documenting
6.  **Handle errors properly**: Never silently fail
7.  **Use TypeScript**: Leverage type safety
8.  **Follow import order**: Organize imports consistently
9.  **Use scoped styles**: Avoid global style conflicts
10. **Document complex logic**: Add comments for non-obvious code

### Pre-commit Checklist

Before committing code, ensure:

- [ ] Code passes ESLint: `npm run lint`
- [ ] Code is formatted: `npm run lint:fix`
- [ ] TypeScript compiles: `npm run build`
- [ ] No console.log statements in production code
- [ ] Error handling is implemented
- [ ] Types are properly defined
- [ ] Component names follow conventions
- [ ] Imports are organized
- [ ] Code is tested (if applicable)

## Troubleshooting

### Port Already in Use

If port 8095 is already in use, you can either:

1. Change the `VITE_PORT` in your `.env.local` file
2. Modify the port in `vite.config.ts`

### API Connection Issues

Ensure that:

- Your backend API server is running
- The API URLs in `.env.local` match your backend configuration
- CORS is properly configured on your backend server

### TypeScript Errors

Run the type checker:

```bash
npm run build
```

This will show any TypeScript errors that need to be resolved.
