# Ground material behaviour, milestone 2

Replay with `node tools/things/ground-material-behaviour/check.mjs OUTPUT [4] [5] [6] [weather] [cost]`. Checks 1, 2, 3 and `extra` belong to milestone 1 and still pass.

- A field pin (`{wetness: 1}`) sets the value at every contact at once. Weather builds up only while the game clock moves. A pinned time, which `walk.waterloo.set({minute})` sets, holds it at 0. Call `walk.clockQA.unpin()`, pin only `precipitation`, `rateMmH` and `celsius`, then `walk.clockQA.live().step(seconds)`.
- Ice and snow left by that path stay until it thaws, also after the pins go. Run such a check last.
- `sample` of the weather layer returns null where the painted index has no face (water, mapped bridges, raised floors) unless the caller gives a normal and a surface name. `thing.ts` gives them, with a level of their own for bridges and raised floors, so these never share deposits with the bank below.
- One `at` costs about 0.05 to 0.07 ms in headless Chrome on this machine, nearly all in the weather sample. Four wheels every frame would use the item's whole 0.25 ms budget, so sample wheels every 12 physics steps as the handling spec says.
- The table agrees with the "Surface grip" table of `vehicle-handling-physics` for asphalt, concrete, paving, gravel and grass, dry and wet, and for dry snow and dry ice. It differs where this spec adds detail: slush 0.38 (theirs stays 0.30), wet ice 0.08 (theirs 0.12), and wood, steel, sand, stone dust and litter, which are "any other" there. Its `paving` is `pavers` here. Its rolling resistance is the total, `drag` here is what comes on top of 0.012.
