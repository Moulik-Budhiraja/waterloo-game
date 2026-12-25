I checked and corrected `design\specs\commercial-building-services.md`. The checker passes at 9,995 words, with all 26 checks and 6 milestones kept. I traced everything in code and ran nothing in the game.

**Serious**
- The transformer stood in marked parking. It moved to (337.070, −324.575), and its camera and cover check were recomputed (`tests/world.mjs`).
- Door drops ignored the sloping ground: 35 risers, not 32 (`tests/world.mjs`).
- Permission comes from `property-access-and-keys`, not `building-access-and-locks` (their specs).
- Shop interiors have no rear opening, so back doors stay locked until one exists (`src/shoproom.ts`, `src/shops-back.ts`).
- No police pursuit exists (`src/response.ts`).
- The player cannot crouch or sprint at 7 m/s (`player-controller`).
- One failed `setup` stops every feature (`feature-modules`).
- `damage-model` uses condition points, not kilojoules, so this feature now owns its damage limits.

**Medium**
- Prica's yard is under 34 m deep, so it takes straight trucks only. T&T's bollards would have stood in a lane (`campus.json`).
- "Floor area" was footprint area (`building-classification`).
- Pilot roofs never had generic boxes, so suppression is now proved on Valley Blades (`src/aerial.ts`).
- dBA cannot be measured in the game, so the check uses distance gain (`audio-system`).
- Witnesses cannot report running or trespass (`perception`).
- Long time spans now use clock skips, and the field of view is 56°, not 50° (`capture-harness`).
- The performance check now uses the real `budget-shops` case (`performance-budget`).

**Low**
- The route is 81.30 m and takes 14.02 s, and the mantle limit is 1.84 m (`player-controller`).
- 53 commercial blocks meet the roof-box condition, not 50 (`src/aerial.ts`).
- Existing exhaust, meter and call button added to the keep list (`src/foodrow.ts`, `src/eye-clinic-skin.ts`, `src/optometry-entry.ts`).

**NEEDS A RUNNING GAME**
- Whether each camera view is clear of props and reads well, including the new transformer and Valley Blades views.
- Whether rooftop units stay hidden from the path (check 3).
- Whether `perception` agrees with the transformer cover result.
- Escape time with real input, and comfort on the steps and ramp.
- Equipment loudness at 1 m and the sound mix.
- Solver energy for off-centre car hits.
- Frame time, draw calls and memory; phone limits also need a phone.
- Detail-level image differences and the GTA V comparison.
