# Vue 3 DigiPlus — button permissions

## Required coverage

Always gate action buttons with the `v-has` directive. Apply to every matching control when present:

- **Search** — search / query submit
- **Export** — export / download
- **Activate / Deactivate** — status toggle (use separate codes per action)
- **Edit** — edit / update
- **Delete** — delete / remove

Also gate related actions when present: **Reset**, **Create**, **View**, **Log**, and other row or toolbar actions.

Do not hardcode permission strings in templates or components.

## Permission file

Store codes in a dedicated const object in a separate file under the feature module, e.g. `src/views/[Feature]/utils/permissions.ts` (or `types.ts` when the feature already uses that pattern).

- Object name: `[RouteName]Permission` (PascalCase route name + `Permission`)
- Keys: UPPER_SNAKE action names (`SEARCH`, `EXPORT`, `EDIT`, …)
- Values: `'[RouteName]_[ACTION_NAME]'` — route `name` from `src/router/routes.ts`, underscore, action in UPPER_SNAKE
- Export with `as const`

```typescript
/** Resource Bit List — `RouteName_ACTION` permission codes. 中文：资源位列表路由权限码。 */
export const ResourceBitListPermission = {
	SEARCH: 'ResourceBitList_SEARCH',
	EXPORT: 'ResourceBitList_EXPORT',
	EDIT: 'ResourceBitList_EDIT',
	ACTIVATE: 'ResourceBitList_ACTIVATE',
	DEACTIVATE: 'ResourceBitList_DEACTIVATE',
	DELETE: 'ResourceBitList_DELETE',
} as const
```

## Template usage

Import the const in the component script and bind `v-has` to the enum key — never the raw string.

```vue
<el-button v-has="ResourceBitListPermission.SEARCH" type="primary" @click="emit('search')">
	{{ t('common.Search') }}
</el-button>

<el-button
	v-has="
		row.state === 0 ? ResourceBitListPermission.ACTIVATE : ResourceBitListPermission.DEACTIVATE
	"
	@click="emit('changeStatus', row)">
	...
</el-button>
```

For non-template checks (e.g. column filters), use `hasPermission.get()` from `@/directives/has` with the same const values.

## New list / CRUD screens checklist

1. Confirm route `name` in `routes.ts` — that string is `[RouteName]`.
2. Add or extend the feature `permissions.ts` (or `types.ts`) const with all actions the UI exposes.
3. Add `v-has` on every gated button, link, and menu item.
4. Import via `@/` alias.
