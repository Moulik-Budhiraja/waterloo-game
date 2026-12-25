The checker passed ("Spec ready: 12 milestones"). The spec is **9,993 words**, and all 38 checks and 12 milestones are kept. I re-ran the drafter's Node scripts and their counts and tables matched. Nothing was run in the game, and only `design/specs/battery-electric-cars.md` changed.

**Serious**
- The player's own car has no road sound today, only the four loudest traffic cars do. Milestone 9 now adds it (`src/sound.ts`).
- The hand reached the handle too late to press it at 0.40 s. Handle, ice, prompt and retreat times are reworked (`src/driver-contact.ts`, `src/cabins.ts`).
- Check 21 needed a stopped traffic car before `road` existed, so `road` moves to milestone 7 (draft's QA list).
- Brake lamps when lifting off now go out at 1.07 m/s; 0.89 was wrong, and check 22 changed (arithmetic from the draft's handling figures).
- The ice rule would rarely trigger. It now uses real freezing-rain and snow totals (`weather-system/index.ts`, `temperature-and-comfort/air.ts`).
- Replacing a parked car's walls made its page treat it as moved and never free it. Added `resize` (`world-streaming/local.ts`).
- Check 27 used `force` options that did not exist and had no way to set −12 °C. Both are fixed (`environment-state/thing.ts`, `service.ts`).
- Check 35 could never fill the 64-car batch. It now puts all 70 cars at level 2 (Node count: 35 electric, 19 beyond 90 m).

**Medium**
- Parked cars redraw every 0.133 s, not only on a spatial refresh (`src/main.ts`).
- `was` now also keeps the old paint (the draft changes `car.coat`).
- Saved and kept cars now include `taken` as well as `keys` (`src/connections.ts`).
- The parked pass and postal file are used in Node when the pack is built, not in the browser (`queries.mjs`).
- The hidden electric roll also affects cars pulled from traffic (`src/road-contact.ts`).
- The DOOR car faces a 7% downhill slope for 15 m, now noted for `hills-and-slopes` (Node heights).
- Check 36's old-save car could be taken by the subcompact draw, so I chose `-682.11/-824.07/1` (`subcompact-crossovers.md`).

**Low**
- LOT shows seven cars in the lot, with others farther off. "59 m free" is now "at least 59 m".
- The save now states its version, and the sound tone is given before Doppler.
- To stay under the limit I shortened source notes, the winter-tyre example and some prose.

**NEEDS A RUNNING GAME**
- Whether the hand reaches the handle by 0.50 s from the farthest allowed start, and how the knocks look.
- How the tone and tyres sound outside and in the player's car.
- Whether the solver's speeds and stopping distance stay within 8%.
- How every view looks, including light bars and level changes.
- Frame time, draw calls, memory and final switch distances on both reference devices.

---
Added by the worker, from the first (drafting) subagent's reply:
- Conflict: the handling, effects, licence-plate and hills specs still count today's 1,226 hidden electric cars. They need this spec's numbers: 183 of 6,663 parked cars. Not changed there.
