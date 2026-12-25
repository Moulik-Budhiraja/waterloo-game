The checker passed ("Spec ready: 6 milestones"). `design/specs/vehicle-condition-and-wear.md` is 9,986 words by `wc -w`, with 27 checks. I traced it in code and Node only; nothing was run in the game.

**Serious**
- Roadside help never appeared: keyed or taken cars skip the dialog. Added a second dialog (`src/connections.ts`).
- The $40 help was unaffordable after the $12 key. It is now $30 (`src/city-state.ts`).
- Leaving did not cancel cranking until 1.3 s later (`src/cabins.ts`).
- The physics solver bypassed the throttle block (`src/driving.ts`).
- Contacts overwrote the breakdown timer `stunned`. Added `hold` (`src/things/physics-and-ragdoll/cars.ts`).
- Harness cases cannot reload or call QA functions. Checks now use their own script (`src/things/capture-harness/browser.mjs`).
- One setup error stops every feature (`src/things/feature-modules/index.ts`), and one bad row lost the whole save (`src/things/save-state/service.ts`).
- Live traffic crosses the test road (`campus.json`). Added `traffic(false)`.
- Milestone 2 checks used milestone 3 events (the draft's own milestones).

**Medium**
- The damage spec has no hook for wear factors. Added `contribute` (`vehicle-damage-and-deformation.md`).
- Flats and heat had two owners (`tyres-wheels-and-mechanical-damage.md`).
- The catalogue's `value()` already includes its floor (`vehicle-catalogue.md`).
- Taken traffic cars are already running (`src/cabins.ts`).
- The HUD needs two handles and registered messages (`src/things/hud-core-readouts/index.ts`).
- Wet grip is new; today it is a constant 1.35 (`cars.ts`).
- Time skips are refused in a car (`src/things/game-clock/live.ts`).
- Cold-night margin 0.330 → 0.339 (`src/things/temperature-and-comfort/curve.ts`).
- Unknown work or event kinds now throw; caller and test lists completed.

**Low** (recomputed from `src/fleet-market.ts` and map data)
- Mean engine factor 0.923 → 0.916.
- Cold-morning pressure lamps 1,863 → 1,904.
- Value range now 0.58–1.118; check 7 distances now 155.6 and 88.6 m.
- Storage and time limits labelled estimated or chosen.
- For length, I cut the model-year table to two groups and removed some supporting figures.

**NEEDS A RUNNING GAME**
- Whether the poses, cameras and dialogs look right.
- Acceleration, stopping and lead distances with tyre slip and slope (checks 5–7, 21).
- Traffic behind a held car (checks 23–24).
- Crank sound and feel, and HUD row timing.
- Frame and entry times on Ralph (check 26).
- Encoded save-row size.
