## Done
- Decision: a hybrid of (a) and (b). `s()` now escapes `& < > "` in all attribute values (options, class, id, style) via `escapeAttr` in src/BOB.ts. Text content stays raw, so the README "<3" example and markup in content still work. The README has a new "Escaping" section that says to escape untrusted text content yourself.
- Why it is not really breaking: an unescaped `"` in an attribute already gave broken markup, and browsers read `&amp;` in an attribute as `&`. Only callers who passed values that were already escaped (e.g. `&amp;`) get double escaping.
- Tests: 2 new tests in test/BOB.test.js (the XSS case from the task, all attribute kinds, and raw text content). `npm test`: 42/42 pass.

## Open
- Text content is still not escaped (on purpose). If you want safe-by-default text, add an opt-in method, e.g. `.text()`.
