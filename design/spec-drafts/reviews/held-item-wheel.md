**Checker:** passed, `Spec ready: 4 milestones`. **Word count:** 8,616. All 14 checks and 4 milestones are kept. Everything was traced in code; nothing was run.

**Serious**
- The game clock slows with the world; the draft had it running ahead (`src/things/game-clock/live.ts`).
- A setup failure stops every feature and the map, so the wheel now catches its own errors (`src/things/feature-modules/index.ts`).
- Hiding the radar by visibility would hide captions and readouts (`src/things/ui-framework/index.ts`).
- Timers cannot use the feature update, which runs on slowed time (`src/main.ts`).
- The capture harness rejects Q and never runs the slowdown; checks now use a new `wheelQA` getter (`src/things/capture-harness`, `src/main.ts`).
- The HUD name must be a catalogue reference with the current hand ID (`src/things/hud-core-readouts/index.ts`).
- Inventory's `view` has no name, count or charge (`src/things/inventory-and-ownership/index.ts`).
- No Kitchener ground is walkable, so that pass is reported open (`src/geo.ts`, `held-props-and-grips/municipality.ts`).

**Medium**
- The key filter slot is taken, and the pointing hook must precede the `free` test (`src/input.ts`).
- Framework prompts take E first; reservations, node size and `present`/`dismiss` lifetime are corrected (`src/things/ui-framework`).
- Knockdown and arrest reset speed at once. The wheel must register as an activity owner and test duty (`src/things/player-activity-state/index.ts`).
- Case 2 assumed a status strip that is normally absent (`src/things/hud-core-readouts`).
- Touch sizes came from an unbuilt layout; today's portrait radius is 125 (`src/main.css`).
- Case 9 had no lift at its location; it now uses the library (`tests/play.mjs`).
- `adoptBrowse`, `holdLook` and taking pad A/B are labelled as additions their owners must make (`held-item-use.md`, `gamepad-controls.md`).
- No umbrella, wrench, leash or firearm unit was found in the inventory code.

**Low**
- Removed the stale 477-call baseline; open and closed must now match.
- Added scroll unit conversion, the missing `return-view.mjs` caller and reuse of HUD symbols (`strip.ts`).
- Labelled the 60-node and 1 ms limits as chosen and unmeasured.

All spec paths are under the project folder; the edited file is `design\specs\held-item-wheel.md`.

**NEEDS A RUNNING GAME**
- Whether half speed feels "slight" and flicks land where intended.
- Real highlight time against the 1 ms limit.
- Actual touch control rectangles, strip clearance and French text fit at scale 2.
- Whether the walk in case 8 stays unobstructed at Q.
- Whether browsers report Escape as lost pointer lock, as assumed.
- Whether a train stops in time for the passenger pass.
- Whether the library lift and HLTH setups give a clear view.
