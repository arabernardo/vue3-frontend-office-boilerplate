# Testing Guide

This project uses three small tools:

- **Vitest** runs the tests. It reuses `vite.config.ts`, so `@/` paths, icons and auto-imports work in tests too.
- **@vue/test-utils** renders Vue components inside a test.
- **happy-dom** is a lightweight fake browser, so tests run in the terminal without opening Chrome.

## Run the tests

| Command                          | What it does                                                               |
| -------------------------------- | -------------------------------------------------------------------------- |
| `npm test`                       | Watch mode: re-runs tests every time you save a file. Use it while coding. |
| `npm run test:run`               | Runs every test once and stops. Use it before you push, and in CI.         |
| `npx vitest run src/views/login` | Runs only the tests in one folder.                                         |
| `npx vitest run -t "v-has"`      | Runs only the tests whose name contains "v-has".                           |

A passing run ends like this:

```
 Test Files  3 passed (3)
      Tests  7 passed (7)
```

## Where tests go

- Put the test **next to the file it tests** and name it `*.spec.ts`. Only files under `src/` are picked up.
- For example, `src/directives/has.ts` is tested by `src/directives/has.spec.ts`.

The existing tests are good starting points to copy:

| File                                  | Example of                                                   |
| ------------------------------------- | ------------------------------------------------------------ |
| `src/views/login/mockApi.spec.ts`     | Testing a plain function or API (no component)               |
| `src/directives/has.spec.ts`          | Testing with the Pinia store and a directive                 |
| `src/views/error/ErrorLayout.spec.ts` | Testing a component, i18n, a button click and a faked router |

## Write your first test

A test file has three parts:

- `describe` groups related tests.
- `it` is one test.
- `expect` checks a result.

```ts
import { describe, it, expect } from 'vitest'

describe('add', () => {
	it('adds two numbers', () => {
		expect(1 + 2).toBe(3)
	})
})
```

### 1. Test an API or mock function

API functions return promises, so make the test `async` and `await` them. With mocks on (the default in tests), these call the `mockApi.ts` file, not a real server.

```ts
import { describe, it, expect } from 'vitest'
import { getRowData } from '@/views/User/api'
import { API_SUCCESS_CODE } from '@/plugins/request'

describe('User getRowData', () => {
	it('returns permissions grouped by name', async () => {
		const res = await getRowData('sys-1')
		expect(res.errorCode).toBe(API_SUCCESS_CODE)
		expect(res.data?.Region).toHaveLength(2)
	})
})
```

To check an error case, use `rejects`:

```ts
await expect(mockGetEditRowData('does-not-exist')).rejects.toThrow()
```

### 2. Test a component

`mount` renders the component. Pass `props`, and add i18n with `global.plugins`. After that you can find elements and click them.

```ts
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import i18n from '@/lang'
import MyCard from '@/components/MyCard.vue'

describe('MyCard', () => {
	it('shows the title', () => {
		const wrapper = mount(MyCard, {
			props: { title: 'Hello' },
			global: { plugins: [i18n] },
		})
		expect(wrapper.get('h2').text()).toBe('Hello')
	})

	it('emits "select" when clicked', async () => {
		const wrapper = mount(MyCard, { props: { title: 'Hello' }, global: { plugins: [i18n] } })
		await wrapper.get('button').trigger('click')
		expect(wrapper.emitted('select')).toHaveLength(1)
	})
})
```

Useful helpers:

| Helper                              | Use                                              |
| ----------------------------------- | ------------------------------------------------ |
| `wrapper.get('selector')`           | Find an element. The test fails if it's missing. |
| `wrapper.find('selector').exists()` | Check whether an element is there.               |
| `wrapper.text()`                    | All visible text.                                |
| `await el.trigger('click')`         | Click, type and so on. Always `await` it.        |
| `await el.setValue('abc')`          | Type into an input.                              |
| `wrapper.emitted('eventName')`      | Events the component sent.                       |
| `await nextTick()`                  | Wait for Vue to update the page after a change.  |

### 3. Test code that uses the store (Pinia)

Create a fresh store before each test, so tests don't affect each other:

```ts
import { beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useUserStore } from '@/stores'

beforeEach(() => {
	setActivePinia(createPinia())
})

it('shows the button with permission', async () => {
	useUserStore().permissions = ['User_EDIT']
	// ...mount and check
})
```

To render a component that uses `v-has`, register the directive:

```ts
import hasPermission from '@/directives/has'

mount(MyPage, { global: { plugins: [i18n], directives: { has: hasPermission } } })
```

### 4. Fake things you don't want to run (mocks)

Use `vi.fn()` to make a fake function, and `vi.mock()` to replace a whole module. Example: fake the router, then check where the page tried to go.

```ts
import { vi } from 'vitest'

const push = vi.fn(() => Promise.resolve())
vi.mock('vue-router', () => ({ useRouter: () => ({ push }) }))

// ...click the button, then:
expect(push).toHaveBeenCalledWith({ name: 'Dashboard' })
```

### 5. Element Plus components

Element Plus tags (`el-button`, `el-table` and so on) are auto-imported, so they render in tests too. Some of them render into `<body>` instead of inside your component:

- dialogs
- message boxes
- toasts (`ElMessage`)

For those, check `document.body`:

```ts
expect(document.body.textContent).toContain('Deleted successfully')
```

## Tips

- **Test behavior, not code details.** Check what the user sees or what gets sent, such as text, emitted events or API results. Don't check internal variables.
- **Name tests as sentences**, for example `it('hides the Delete button without permission')`. A failing test then explains itself.
- **One idea per test.** Several small tests beat one big one.
- **Keep tests independent.** Don't rely on another test running first. Reset the store in `beforeEach`.
- **Mock data persists inside one test file.** For example, the User mock keeps deleted rows until the file finishes, so don't assume the seed data is unchanged after a delete.

## Common problems

| Problem                                          | Fix                                                                       |
| ------------------------------------------------ | ------------------------------------------------------------------------- |
| `getActivePinia was called with no active Pinia` | Add `setActivePinia(createPinia())` in `beforeEach`.                      |
| `Failed to resolve directive: has`               | Register it: `global: { directives: { has: hasPermission } }`.            |
| Text shows a key like `User.Search`              | Add `global: { plugins: [i18n] }` to `mount`.                             |
| `useRouter()` is undefined or the router crashes | Fake it with `vi.mock('vue-router', ...)` (see section 4).                |
| The page didn't change after a click             | `await` the `trigger(...)`, or `await nextTick()`.                        |
| The test is slow (around 400 ms per mock call)   | Mock helpers add a small delay. That's fine, or use `vi.useFakeTimers()`. |

## Not covered yet

- **E2E tests**, which click through the real app in a real browser. Playwright is the usual tool if this is needed later.
- **CI:** add `npm run test:run` to the pipeline (review item #13).
