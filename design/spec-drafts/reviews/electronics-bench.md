`design\specs\electronics-bench.md` is corrected. The checker passed ("Spec ready: 6 milestones") at 9,992 words by `wc -w`. Part of that drop came from closing spaces around `×`, `+` and table pipes, so counters that split on symbols will read higher. All 18 checks remain. None can run today, and the spec now says so.

**Serious** (paths under `src/things/`)
- Benches lacked the real input and output stock units crafting needs: `crafting-system/index.ts`
- Repair, kept cells and giving gadgets need crafting changes, now listed: `crafting-system/index.ts`, `inventory-and-ownership/rights.ts`
- Cells cannot use `attach`; they use `move`: `inventory-and-ownership/index.ts`
- Gadgets had no way to be held, dropped or picked up: `held-props-and-grips/loose.ts`
- Several E offers were assumed at once; only one shows: `interaction-arbitration/index.ts`
- The sound lamp had no sound feed, and no clap exists: `perception/index.ts`, `perception/actions.ts`
- A setup error stops every feature and the map: `feature-modules/index.ts`
- Check setup, clock and fixtures after reload were wrong: `tools/things/crafting-system/check.mjs`, `probe.mjs`

**Medium**
- Cancel, miss and no-power results: `crafting-system/index.ts`
- Lamp falloff and beam angles; moving lamps need a new hook: `night-light-rendering/photometry.ts`, `index.ts`
- Dusk-light limits, now 5 and 15 lux: `environment-state/service.ts`
- Breakage needs part registration: `damage-model/parts.ts`
- Nobody reacts to sirens, and gossip carries only the shove story: `perception/accounts.ts`

**Low**
- Switch click radius is now 0.25 m: `audio-system/`
- Purchase tax, 1,870 cents in total: `economy/prices.ts`
- Check 8 spacing did not fit the 1.2 m bench (arithmetic)
- Budgets are now labelled chosen, not measured

**NEEDS A RUNNING GAME**
- Iron tip and smoke meeting each joint
- The flashlight adding at least 8 of 255 brightness at place P
- Meter digits readable in the normal view
- Cost of moving lamps and of sensing 10 times a second
- Triangle, draw-call, texture and frame-time limits
- Cart, robot and bug motion under real physics
- Wide-view framing, including the flat support 200 m above P
