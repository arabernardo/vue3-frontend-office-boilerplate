# Vue 3 + TypeScript project rules

## i18n and static text

- All static UI text in feature views must use translations from `src/views/[feature]/lang/`.
- Every new static text key must include both English and Chinese translations.
- Do not hardcode user-facing strings in templates or scripts.

## Stack and API

- Use Composition API with `<script setup lang="ts">` for new components.
- Prefer TypeScript everywhere; avoid `any`; use strict mode.
- Use Pinia for global state; avoid Vuex and global `reactive()` for app-wide state.
- Keep components single-responsibility; split when they grow large (~300+ lines) or have multiple concerns.

## Naming

- Component files: PascalCase or kebab-case (e.g. `UserProfileCard.vue`).
- Component names in template/imports: PascalCase.
- Props/emits in script: camelCase; in template: kebab-case (e.g. `@update-value`).
- Composables: `use` prefix (e.g. `useAuth`, `useFetch`).
- Variables, parameters, and local bindings: names must clearly express intent; no cryptic abbreviations.

## Vue components (*.vue)

- Define props with `defineProps<T>()` or `withDefaults(defineProps<Props>(), { ... })`.
- Define emits with `defineEmits<{ (e: 'eventName', payload: Type): void }>()`.
- Prefer `ref` for primitives/single values; `reactive` only for grouped object state.
- Add explicit type-checks for refs when type is known (e.g. `const item = ref<Type>()`).
- One root element per template (or use Fragment consistently).
- Use `v-for` with a unique, stable `:key` (prefer id over index).
- Keep template logic simple; use computed or methods for complex logic.
- SFC order: `<script setup>`, then `<template>`, then `<style scoped>`.
- Every SFC must declare a stable component name aligned with file name.

## Lifecycle and listener cleanup

- Remove or unsubscribe from every listener and long-lived subscription when a component or composable instance is torn down: use `onBeforeUnmount` or `onUnmounted` to call `removeEventListener`, close sockets, abort fetches, `disconnect()` observers, clear intervals, and unsubscribe from buses or stores.
- The same cleanup rule applies inside composables that register on `window`, `document`, or external emitters; return a `stop` function from the composable only when the caller owns the lifecycle and will invoke it, otherwise register teardown in `onUnmounted` within the composable.

## TypeScript (*.ts)

- No implicit any; type function parameters and return types where not obvious.
- Use interfaces for object shapes (props, API); use type for unions/intersections.
- Add explicit return types for public APIs and composables.
- Prefer `const` and `readonly` where possible.
- In catch: use `catch (e: unknown)` and narrow safely.
- Avoid non-null assertion (`!`); prefer optional chaining and `??`.
- Use barrel exports via `index.ts` for public API; avoid deep re-exports.

## Composables and reactivity

- Composables use `use` prefix; return one object (or tuple when appropriate).
- Accept refs when reacting to external refs (e.g. `MaybeRefOrGetter<T>`).
- Prefer `computed` over manual ref sync; use `watch`/`watchEffect` only for side effects.
- Use `toRef`/`toRefs` when passing reactive props into composables expecting refs.
- Do not mutate props; use emits or `v-model` for two-way binding.

## Pinia

- One store per domain.
- Use typed `defineStore`; getters for derived state, actions for async/mutations.
- Avoid non-serializable values in persisted state.

## Vue Router

- Define routes in typed modules; use `meta` for layout/auth/breadcrumbs.
- Prefer `router.push` with named routes and typed params.
- Use `useRouter`/`useRoute` in setup; type params/query with interfaces.
- Lazy-load route components for code splitting.

## API and async

- Centralize HTTP client and interceptors for auth/errors.
- Prefer async/await; handle loading and error state clearly.
- Type request/response models and keep a clean api/services layer.

## Mock data

- Place mocks in `src/views/[feature]/api/` (e.g. `mockArticleList.ts`), same layer as real API modules — not inline in components, composables, or templates.
- Export async functions that mirror real fetch usage: `Promise`-returning, typed query/response (reuse shared types from `utils/`), same call pattern composables use for production APIs.
- Simulate server behavior the API would own: optional latency, filter/sort/paginate on query params, return `{ list, total }` (or the real response shape) — do not preload full datasets into UI state as if they were already fetched.
- Keep seed data private inside the mock module; expose only fetch helpers and small derived helpers (e.g. distinct filter options from seed).
- Composables and views call mock functions like real API calls (`await`, loading/error handling); swapping to the real API should be an import change, not a UI rewrite.

## Imports

- Always use path aliases (e.g. `@/`) for internal project imports; never use relative paths (`../`, `../../`, etc.).
- Exception: imports within the same directory may use `./` (sibling files only, no traversal).

## Code quality

- Use ESLint + Prettier; run lint (and fix) before commit.
- Prefer small, testable functions; extract logic to composables/utils.
- Use env vars for config; never commit secrets.
- Prefer named exports for utils/composables; default export for SFCs and route views.

## Comments (bilingual)

- New comments on non-obvious logic only — English + 中文 (`// EN. 中文：…` or JSDoc `/** EN. 中文：… */`).
