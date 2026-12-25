**Checker:** passed, "Spec ready: 7 milestones". **Words:** 9,963. All 23 checks and 7 milestones remain. No game, browser or capture was run.

**Serious**
- A placed player drops to the street on any tower roof, so `stand` could not work. Added a deck lookup (`src/main.ts:889`, `src/physics.ts`).
- Invisible walls rise 1.7 m above roofs, so the parapet fall was impossible (`physics.ts` `shells`).
- A roof body touching those walls is refused without throwing (`physics-and-ragdoll/service.ts`).
- The harness cannot record flights, change values mid-run or use the gate `roofs-ready` (`capture-harness/schema.mjs`, `main.ts`).
- The flight never drew the old chimney (`src/city-roofs.ts`, `src/aerial.ts`).
- 203 Albert's podium tables broke the draft's own rule and check 13 (`apartment-amenity-spaces.md`).

**Medium**
- Davit bases are 2,460, not 2,332. The Laurier array is 131 m from any mapped building. ID 48359806 is Environment 2, not Engineering 3. The "King" towers are on Albert Street (`campus.json`).
- Nothing cuts power today, so I added `setPower`.
- Navigation has no deck-edge input (`navigation/index.ts`).
- People can sit but not lie down (`src/life.ts`).
- Refused doors show no text (`exterior-door-family/mechanism.ts`).
- Roof snow needs a named surface (`surface-weather-layer/service.ts`).
- The perception check now has a visible control point (`perception/senses.ts`).
- Live roofs come from streamed records (`world-streaming/ground.ts`).
- This item saves nothing itself.

**Low**
- The player camera is 55°, not 56°, so pixel figures were recomputed (`src/camera.ts`).
- Flight heights and fade range (`aerial.ts`, `ground-surfaces/flight.ts`).
- Wind stops at 25 m/s (`environment-state/index.ts`).
- Ruled skylights are 134, not 139.
- Sound levels are now gains (`audio-system/index.ts`).
- Detail switches use pixels, not metres (`level-of-detail`).

**NEEDS A RUNNING GAME**
- Whether H1, S1, A1, T1, T2 and P1 frame their subjects, given camera arm and shoulder offset.
- Whether fixed views in checks 6 and 12 are clear.
- Whether the lowered walls and deck lookup hold for camera, jumps and page changes.
- Panel shimmer, fade match and the 1% detail limit.
- Frame time, draws and memory. Nothing was timed.
- Whether 48359806 has the panels. This needs the aerial picture, not the game.
