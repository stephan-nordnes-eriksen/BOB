6 findings (1 security):

1. `package.json:5`: The README now tells browser users to load `https://cdn.jsdelivr.net/npm/bob-xml/dist/BOB.standalone.min.js`, but the version is still 0.1.1. The published 0.1.1 has no `dist/` folder, so that link returns 404. Running `npm publish` for this rewrite would also fail, because 0.1.1 already exists on the registry. Fix: raise the version, for example to 0.2.0, since `main`, the file layout and the build all changed.

   Failure scenario: A user copies the README script tag. jsdelivr resolves the latest version, 0.1.1, which has no dist/BOB.standalone.min.js, and returns 404, so `BOB` is undefined on the page. The maintainer runs `npm publish` and npm refuses it because 0.1.1 already exists.

2. `package.json:12`: `engines: {node: ">=22"}` now applies to every consumer of a small XML builder that does not need Node at all. Only the dev toolchain needs Node 22. Fix: drop `engines`, or move the Node requirement to a dev-only note (`.nvmrc` already covers it).

   Failure scenario: A consumer on Node 18 or 20 with `engine-strict=true`, or on yarn classic, runs `npm install bob-xml` and the install fails with EBADENGINE. 0.1.1 installed fine there.

3. `package.json:17`: The browser bundle is built with no `--target`, so esbuild uses its default target, esnext. Modern syntax such as `static _data = null` class fields is copied into `BOB.standalone.min.js` unchanged. The README offers this file as a drop-in standalone build for browsers. Fix: add a target to both esbuild commands, for example `--target=es2017`, or at least to the iife one.

   Failure scenario: A page in an older browser without static class field support (Safari below 14.1, older embedded WebViews) loads dist/BOB.standalone.min.js and gets a SyntaxError, so `BOB` is never defined. The old CoffeeScript output ran there.

4. `src/BOB.ts:758`: `u()` and `up()` are typed as returning `BOB`, but at the root they return null (`this.parent as BOB`). TypeScript users get no warning and the chain crashes at runtime. Fix: type them as `BOB | null`, or return `this` at the root.

   Failure scenario: `new BOB("div").up().id("x")` compiles without error and then throws "TypeError: Cannot read properties of null (reading 'id')".

5. `src/BOB.ts:653`: A selector with a space now gives an empty element with no error. Class field initializers run before the early `return`, so `type` is "" and the element prints as an empty text node. Only a console message shows that anything went wrong. Fix: throw an Error for an invalid selector, or keep the old visible output.

   Failure scenario: `new BOB("div foo").co("x").s()` logs to the console and returns "x" or "", and the markup quietly loses the element.

6. Security · Pre-existing `src/BOB.ts:791`: Attribute values, class, id, style and text content are joined into the markup with no escaping. A `"` or `<` in data passed through `BOB.data` breaks out of the attribute or the element. This port keeps that behavior from the CoffeeScript code. Fix: escape `&<>"` in attribute values (and text), or document clearly that the input must be trusted.

   Failure scenario: `new BOB("ul").do(['x" onmouseover="alert(1)']).i("li", {title: BOB.data}).s()` returns `<li title="x" onmouseover="alert(1)">`, which is XSS once the result is put on the page.

I did not run the build or the tests myself. I did read the dist/ files already built in this checkout, which is at the target SHA: they confirm the `module.exports = BOB` export, the static class fields in the browser bundle and the `{ type Options }` import in the declaration files.