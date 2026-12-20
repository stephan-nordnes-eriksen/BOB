# Plan: modernise BOB

- [x] Capture golden outputs from the old CoffeeScript build (`public/BOB.standalone.js`) for README examples + edge cases.
- [x] Port `app/scripts/*.coffee` to `src/BOB.ts`, `src/BOBChildArray.ts`, entry `src/index.ts` (`export = BOB` so `require("bob-xml")` still returns BOB).
- [x] Remove Brunch, CoffeeScript, uglify, Bower, committed build output (`public/`), tracked `node_modules`.
- [x] package.json: `main`/`types` -> `dist/`, `files`, `engines >=22`, scripts build/test; `.nvmrc` 24; tsconfig.
- [x] Tests: `test/BOB.test.js` (node:test) asserts the new build gives the golden strings; checks the browser global build and nested do.
- [x] README: install (CDN/npm/import), dev section, fix 3 wrong example outputs, drop Bower.
- [x] `npm install -D typescript esbuild` (TS 7.1.2, esbuild 0.28.2), build, test (37/37), commit.
