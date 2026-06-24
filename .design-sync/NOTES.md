# haru-app Design Sync Notes

## Setup facts

- **Shape**: `package` (no Storybook). Entry: `src/components/index.ts` (barrel file created for this sync — not in the original app).
- **Synth-entry mode**: haru-app is an app (`private: true`), not a library. No `module`/`main`/`exports` in package.json. The converter synthesizes the bundle from `src/components/index.ts` directly via esbuild. Pass `--entry src/components/index.ts` on every run so `PKG_DIR` resolves to the repo root (without it the converter looks in `node_modules/haru-app/` which doesn't exist).
- **No .d.ts**: `tsconfig.app.json` has `"noEmit": true`. The `.d.ts` extraction step finds 0 files; `componentSrcMap` in config lists all 7 components explicitly to compensate.
- **CSS**: Compiled by `npm run build` (Tailwind v4 via `@tailwindcss/vite`) → `dist/assets/index-<hash>.css`. Copied to `dist/tailwind-compiled.css` (fixed name) by `buildCmd`. On re-sync, run `buildCmd` first to refresh the CSS.
- **MemoryRouter**: `BottomNav` uses `NavLink`/`useLocation` from react-router-dom. `MemoryRouter` must come from the SAME bundled instance — exported from `src/components/index.ts` via `export { MemoryRouter } from 'react-router-dom'` and excluded from the component list via `componentSrcMap: {"MemoryRouter": null}`. Previews import it from `'haru-app'`.
- **Playwright**: chromium build 1223 at `~/Library/Caches/ms-playwright/`. Match to repo's `@playwright/test` version when re-syncing.

## Re-sync command

```sh
node .ds-sync/package-build.mjs --config .design-sync/config.json \
  --node-modules ./node_modules --entry src/components/index.ts --out ./ds-bundle
node .ds-sync/package-validate.mjs ./ds-bundle
```

Re-copy staged scripts first (stale `.ds-sync/` runs old converter):

```sh
SKILL_DIR="<skill-base-dir>"
cp -r "$SKILL_DIR/package-build.mjs" "$SKILL_DIR/package-validate.mjs" \
  "$SKILL_DIR/package-capture.mjs" "$SKILL_DIR/resync.mjs" "$SKILL_DIR/lib" \
  "$SKILL_DIR/storybook" .ds-sync/
```

## Re-sync risks

- **CSS hash changes**: `buildCmd` copies the CSS to `dist/tailwind-compiled.css` each time. If `npm run build` is skipped, `cssEntry` points at stale CSS.
- **MemoryRouter coupling**: `src/components/index.ts` exports `MemoryRouter` from react-router-dom. If react-router-dom is removed or upgraded to a breaking version, BottomNav previews will fail with a context error.
- **componentSrcMap is exhaustive**: All 7 components are explicitly pinned. Adding a new component to `src/components/` requires adding it to `componentSrcMap` in config manually.
- **No .d.ts contracts**: Props interfaces in the uploaded `.d.ts` files are synthesized from source by ts-morph (not from compiled types). Complex generics may render as `unknown`. If a type shows as `unknown` in claude.ai/design, add a manual body to `cfg.dtsPropsFor.<Name>`.
- **Tailwind class scan**: CSS is the full app bundle (all pages, all components). Unused utility classes won't appear — if you add components that use new Tailwind classes, re-run `buildCmd` before syncing.

## Known render warns

- None (all 7 components graded clean after authoring previews)
