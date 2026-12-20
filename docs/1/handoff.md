# Handoff: task 1, modernise BOB

## What was done (commits cd691a1 + ea4e9ca on tm/1)
- CoffeeScript `app/scripts/BOB.coffee` + `BOBChildArray.coffee` ported line by line to `src/BOB.ts` + `src/BOBChildArray.ts`. `src/index.ts` does `export = BOB`, so `require("bob-xml")` returns the class itself (same as 0.1.1) and `import BOB from "bob-xml"` works through Node's CJS interop.
- Build (`npm run build`): `tsc` type-checks and emits only `.d.ts` into `dist/`. esbuild (`--target=es2015 --keep-names`) bundles `dist/index.js` (CJS, package `main`) and `dist/BOB.standalone.min.js` (IIFE, global `BOB`, for `<script>`).
- Dev deps: `typescript@^7.1.2` and `esbuild@^0.28.2` only. Brunch, coffee-script, uglify-js, Bower, `public/`, `config.js` and `.npmignore` are removed, and so are the 93 `node_modules` files that were still tracked in git. New lockfile v3.
- Version is now 0.2.0. There is no `engines` field (the library needs no particular Node version at runtime); `.nvmrc` = 24 is for development.
- Tests: `test/BOB.test.js`, 40 tests on node:test. Expected strings were captured from the 0.1.1 build, quirks included (also for invalid selectors). There are also tests for the browser global build and nested `do`.
- README: install (CDN/npm/require/import), development section, Bower removed, 3 example outputs corrected.

## Review (medium) results
- Fixed: version bump, `engines` dropped, es2015 target, invalid-selector output restored to 0.1.1 (`declare` fields assigned after the check).
- Not fixed: `up()`/`u()` typed `BOB` though the root returns null. This is deliberate: the fluent README chains then compile in strict TS. `BOB | null` would force `!` on every chain.
- Not fixed (pre-existing): no HTML escaping. Task 3 was added for it.

## Decisions
- The one behaviour change is nested `do`. `BOBChildArray.d()` used to throw ReferenceError (undeclared `i`); it now loops over `bobs`.
- No ESM build and no `exports` map (the dual-package hazard with static `BOB._data`).

## Open problems / notes
- Only tested on Node 22.22.3. Not tested in old browsers or with webpack 4; I only checked the output for class-field syntax.
- The README CDN link resolves only after 0.2.0 is published.
- `tsc` does not clean `dist/`.
- Follow-ups: task 2 (CI, optional), task 3 (escaping/security).
