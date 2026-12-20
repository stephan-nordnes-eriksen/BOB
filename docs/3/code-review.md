(none)

On the second pass I checked every place that writes an attribute in `src/BOB.ts`. All of them now go through `escapeAttr`. I did not check tests or how `BOB.toVariable` converts values.