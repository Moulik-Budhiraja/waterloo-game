The checker passed ("Spec ready: 5 milestones"). The spec is 9,989 words, with all 24 checks and 5 milestones kept. I corrected `design\specs\handheld-light.md` from code and data; no check was run in the game.

**Serious**
- Dazzle and sighting used ambient light that includes the lamp and stops at 20 lux. Distances redone, and an own-lamp-free reading added (`environment-state/service.ts`, `night-light-rendering/thing.ts`).
- Check 17 could never pass: faces are not recognised in the dark (`perception/senses.ts`).
- `beams`, `trace` and per-lamp light are not public (`night-light-rendering/index.ts`).
- Closed glass doors block light; check 20 now uses a window (`occlusion.ts`).
- Using perception's `begin` or `emit` would write resident memories (`perception/index.ts`).
- Fog left a sighting gap from 22 to 40 m (`senses.ts`).
- The person list for far sighting is private, and distant people have no body to turn (`perception/index.ts`, `crowd.ts`).
- No hardware or variety store counter exists; check 19 uses test sellers.

**Medium**
- `activity('torch')` fails silently, so ask `can` first. No battery setter exists (`carrier.ts`).
- A bad row freezes moving lights rather than stopping them (`live.ts`).
- Existing controls cannot darken a baked room (`fixture.ts`, `lighting.ts`).
- A pinned clock stops battery drain (`game-clock/live.ts`).
- The capture harness has no field-of-view setting and replaces `performance.now` (`capture-harness/schema.mjs`, `thing.ts`).
- Built pick-up excludes flashlights (`held-props-and-grips/loose.ts`).
- One feature cannot be stopped alone; check 8 now compares builds (`main.ts`).

**Low**
- `aim-mode` has a spec, not just a wishlist entry (`design/specs/aim-mode.md`).
- The indoor camera distance is at most 3.35 m (`camera.ts`).
- `comparable` and `basis` are text; tax totals added (`economy/prices.ts`).
- Test file names corrected (`package.json`, `tests/`).

TRAIL and LAUREL heights, paths and lamp distances matched `ground.bin` and `campus.json`.

**NEEDS A RUNNING GAME**
- Whether ROOM's lights are converted or baked, and whether it has a usable window and a clear wall.
- Cost of listing people within 200 m, and of environment updates while a lamp moves.
- All frame times and picture comparisons.
- How the pools, halo, hold and shielding poses look.
- Whether the chosen lag, sway, glance and flinch feel right.
- Whether live residents or vehicles interrupt the LAUREL sight lines.
