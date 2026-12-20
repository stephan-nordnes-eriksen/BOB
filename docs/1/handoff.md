# Handoff: task 1, modernise BOB

## What was done (commit on tm/1)
- CoffeeScript `app/scripts/BOB.coffee` + `BOBChildArray.coffee` ported line by line to `src/BOB.ts` + `src/BOBChildArray.ts`. `src/index.ts` does `export = BOB`, so `require("bob-xml")` returns the class itself (same as 0.1.1) and `import BOB from "bob-xml"` works through Node's CJS interop.
- Build (`npm run build`): `tsc` type-checks and emits only `.d.ts` into `dist/`; esbuild bundles `dist/index.js` (CJS, package `main`) and `dist/BOB.standalone.min.js` (IIFE, global `BOB`, for `<script>`). `--keep-names` keeps `BOB.name === "BOB"`.
- Dev deps are now only `typescript@^7.1.2` (native tsgo) and `esbuild@^0.28.2`. Brunch, coffee-script, uglify-js and their plugins are gone. The 93 `node_modules` files that were still tracked in git are removed. New lockfile v3.
- Removed: `bower.json` (Bower), `config.js` (Brunch), `public/` (committed build output + scratch `nsiep.js`), `.npmignore` (replaced by `"files": ["dist"]`).
- Node: `engines.node >=22`, `.nvmrc` = 24.
- Tests: `test/BOB.test.js` (node:test, run by `npm test` after a build). 35 cases have expected strings captured from the 0.1.1 CoffeeScript build, quirks included. There is also one test for the browser global build and one for nested `do`.
- README: new install (CDN/npm/require/import) and development sections, Bower removed, 3 example outputs corrected to the real output (attribute order, pretty-print `<article>`, `<img />`).

## Decisions
- Behaviour kept exactly, except:
  - `BOBChildArray.d()` read an undeclared `i` and threw `ReferenceError` as soon as `bobs` was non-empty. `i` is now the index over `bobs`, so nested `do` produces output (pinned in the test).
  - A BOB built from an invalid selector (contains a space) still logs the error. It now prints "" instead of `<undefined></undefined>`.
  - `BOBChildArray.s()` clears child parents with `null` instead of `false`.
- `up()`/`u()` on BOB are typed `BOB` (at the root they return null at runtime) so the fluent chains in the README compile in strict TS.
- No ESM build and no `exports` map. CJS works for Node ESM and bundlers, and it avoids the dual-package hazard with the static `BOB._data`.
- Version left at 0.1.1. The user decides the next version and publishes.

## Open problems / notes
- Only tested on Node 22.22.3 (the only Node installed). `.nvmrc` says 24.
- The CDN link in the README only resolves after a release that contains `dist/`.
- `tsc` does not clean `dist/`; stale files could be published if source files are renamed (`files: ["dist"]`).
- Optional follow-up added: CI workflow (GitHub Actions) over the supported Node versions.
