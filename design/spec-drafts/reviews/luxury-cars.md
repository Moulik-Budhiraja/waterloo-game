The checker passed ("Spec ready: 12 milestones"). The spec is **9,989 words**, with all 39 checks and 12 milestones kept. Counts, coordinates and stall fits were recomputed in Node. Nothing was run in the game, and only `design/specs/luxury-cars.md` changed.

**Serious**
- Body numbers 70–92 and many of the same cars were already claimed by `battery-electric-cars.md` and `old-beaters-1995-2007.md`. Luxury cars now use 100–122 and skip both specs' draws.
- That changes the results: 210 parked cars, not 240. Zone shares, traffic numbers, the worst view and four subjects with their poses were redone (checks 8–11, 13, 14, 22, 26, 31, 32, 34, 36 and 38).
- Checks 3, 37 and 39 could not run in the capture tool, which treats held files and reloads as failures (`capture-harness/run.mjs`). They now use a Playwright script.
- Check 39's 9 s delay exceeded the spec's own 8 s limit. It is now 5 s.
- Replacing a parked car's walls made its page treat it as moved and never free it (`world-streaming/local.ts`). I added `resize`.
- Hidden residents still pushed the player and witnessed thefts (`crowd.ts`, `main.ts`). `still` now empties those lists.
- Detail limits are pixels, not metres, and are chosen after the batches fill (`level-of-detail/policy.ts`).

**Medium**
- Check 36 could not fill the distant batch, because near cars use other levels.
- Cars taken by theft also give lasting access, so they are saved too (`connections.ts`).
- Parked cars redraw every 0.133 s (`main.ts`).
- Wheel contact shading needs axles per car (`ambient-light-and-occlusion/motion.ts`).
- Moving cars cast shadows to 69 m, not 43 m (`motors.ts`).
- Four cars do not fit their stalls, not two (Node).

**Low**
- Fixed cameras are 56°, and `view` hides the player.
- The old paint is stored for restoring, and the save states its version.
- Source notes and some prose were shortened.

**Conflicts with other specs**
- `midsize-sedans` check 9 changes once this item is built. The spec says so.
- If the electric or beater chances change (0.321, 0.388, 0.34, 0.17, 0.40), this spec must be recounted.
- The stall fits leave out the pickup, van and electric passes, so a few cars may change.

**NEEDS A RUNNING GAME**
- Whether solver speeds, stopping distances and front-wheel angles stay within the limits.
- Whether the player gets out beside the wall in check 28.
- How every view looks, including framing, lamps at night and invisible level changes.
- Whether people can tell the bodies apart, without copied real makes.
- Frame time, draw calls and memory on both reference devices.
