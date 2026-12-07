# Upgrade Vite 6 → 8

This repo was upgraded from **Vite 6** (`vite@^6.0.7`, `@vitejs/plugin-vue@^5`) to **Vite 8.3.0** with `@vitejs/plugin-vue@^6`. Vite 8 uses **Rolldown** (not Rollup + esbuild) for bundling.

Official references:

- [Vite 7 migration (from v6)](https://v7.vite.dev/guide/migration)
- [Vite 8 migration (from v7)](https://vite.dev/guide/migration)
- [Vite 8 announcement](https://vite.dev/blog/announcing-vite8)

## 1. Node.js

Vite 8 requires **Node.js 20.19+** or **22.12+** (same as Vite 7). This project pins **v22.12.0** in `.nvmrc`.

```bash
nvm use
node -v   # must be 20.19+ or 22.12+
```

Also bump `@types/node` to the same range (`^22.12.0` or later) so it matches Vite 8’s peer dependency.

## 2. Install packages

```bash
npm install -D vite@^8.3.0 @vitejs/plugin-vue@^6.0.9 @types/node@^22.12.0
```

Confirm versions:

```bash
npm view vite version
npx vite --version
```

Keep existing unplugin packages (`unplugin-auto-import`, `unplugin-vue-components`, `unplugin-icons`) unless their peer ranges reject Vite 8.

## 3. Update `vite.config.ts`

### Bundler options: `rollupOptions` → `rolldownOptions`

`build.rollupOptions` still works as a deprecated alias. Prefer `build.rolldownOptions`.

`build.commonjsOptions` is a no-op in Vite 8 — delete it.

### Manual chunks: object form is removed

Vite 6 object `manualChunks` is **not supported**. Use Rolldown `output.codeSplitting.groups`.

Before (Vite 6):

```ts
build: {
  rollupOptions: {
    output: {
      chunkFileNames: 'js/[name]-[hash].js',
      entryFileNames: 'js/[name]-[hash].js',
      assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      manualChunks: {
        stores: ['./src/stores/useUserStore.ts'],
      },
    },
  },
}
```

After (Vite 8):

```ts
build: {
  rolldownOptions: {
    output: {
      chunkFileNames: 'js/[name]-[hash].js',
      entryFileNames: 'js/[name]-[hash].js',
      assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      codeSplitting: {
        groups: [
          {
            name: 'stores',
            test: /[/\\]src[/\\]stores[/\\]useUserStore\.ts$/,
          },
        ],
      },
    },
  },
}
```

`test` is a regex against the module id. Function-form `manualChunks` still exists but is deprecated — do not add it.

### `build.target` must be lowercase for CSS minify

Vite 8 minifies CSS with **Lightning CSS**. `target: 'ES2022'` fails:

```text
[lightningcss minify] Unsupported target "ES2022"
```

Use the esbuild-style lowercase target:

```ts
build: {
  target: 'es2022',
}
```

(Or set `build.cssTarget` to a browser target such as `chrome111` if JS and CSS targets need to differ.)

### Production `drop` / `pure` (Rolldown minify)

Vite 6 had this under `build.esbuild` (invalid — Vite never applied it). Vite 8 equivalent is Rolldown minify, **only when `mode === 'production'`** (not fat/uat):

```ts
minify: {
  compress: {
    dropDebugger: true,
    treeshake: {
      manualPureFunctions: ['console.log', 'console.debug'],
    },
  },
}
```

Do not use `dropConsole: true` unless you also want `console.warn` / `console.error` stripped.

### Compatibility layer (optional)

Vite 8 still maps some old keys:

| Old                           | New                            |
| ----------------------------- | ------------------------------ |
| `esbuild` (top-level)         | `oxc`                          |
| `build.rollupOptions`         | `build.rolldownOptions`        |
| `optimizeDeps.esbuildOptions` | `optimizeDeps.rolldownOptions` |

Migrate off the old names when you touch the config.

## 4. Verify

```bash
npm run build
npm run dev
```

Expect:

- `vite v8.x.x building client environment…`
- `VITE v8.x.x` on the dev server (this app uses port **8095**)

## 5. Known follow-ups

Lightning CSS may warn on Vue `:deep()` in **global** SCSS (for example `src/assets/styles/reset.scss`). Vue only rewrites `:deep()` inside SFC `<style scoped>`. The build still succeeds; fix those selectors if the compiled CSS is wrong.

Rolldown may emit a small `rolldown-runtime-*.js` chunk when using `codeSplitting.groups`. That is expected.

## Checklist

- [ ] Node 20.19+ or 22.12+ (`.nvmrc` updated)
- [ ] `vite` ^8 and `@vitejs/plugin-vue` ^6 installed
- [ ] `@types/node` in Vite 8’s peer range
- [ ] `build.rolldownOptions` in place of `build.rollupOptions`
- [ ] `codeSplitting.groups` in place of object `manualChunks`
- [ ] `build.target` lowercase (`es2022`, not `ES2022`)
- [ ] `build.commonjsOptions` removed; production minify uses `dropDebugger` + `manualPureFunctions`
- [ ] `npm run build` and `npm run dev` succeed
