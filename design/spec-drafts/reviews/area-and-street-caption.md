The checker passed ("Spec ready: 4 milestones"). The spec has 8,806 words. I edited only `design\specs\area-and-street-caption.md`. I traced the checks in code and ran none in the game.

**Serious**
- One failed setup stops every feature and the map, so the item now catches its own errors (`src/things/feature-modules/index.ts`, `src/main.ts`).
- The phone already owns the single `onLiftTransfer` slot; replaced with a new `Interiors.onArrival` (`src/things/phone-network-and-numbers/thing.ts`, `src/interiors.ts`).
- The floor rule hid "Floor 1" in MC (`src/room.ts`, `src/levels.ts`).
- Building and street names vanished between milestones; the old heading now stays until the caption covers them (`src/districts.ts`).
- Fade checks could not pass because the harness forces reduced motion (`tools/things/hud-core-readouts/game.mjs`).
- `walk.go` and the frozen loop never update features; checks now drive a test clock (`src/main.ts`).

**Medium**
- `bindPlaceSource` ran backwards; now a `placeSource` field (`src/connections.ts`).
- Test controls now survive a restart, which affects every feature (`src/main.ts`). Held loads are now numbered.
- The test date also needs the `/conditions` reply and stored atmosphere (`game.mjs`).
- Failed loads must send no request, because console errors fail the harness (`game.mjs`).
- 62 buildings have codes, not 65 (campus-building-registry placement rows).
- The smallest storey gap is 1.5 m, not 3 m (`src/levels.ts`).
- Check 11 would have re-entered MC if stepped (`src/interiors.ts`).
- Check 16 stood on the wrong road; moved (`campus.json`).
- The 320 px touch layout could collide with the action buttons; fallback added (`src/main.css`).
- The caption needs its own CSS and one status region (`src/things/ui-framework/thing.ts`).

**Low**
- Stick position (`src/main.css`).
- Longest building names (registry rows).
- Road count and "Bouldevard" (`src/layout.ts`).
- Path distances in checks 14 and 15 (recomputed).
- Existing "Waterloo" text (`messages.ts`).
- Status strip colour (`hud-core-readouts/style.css`).
- Excluded courts and lawn (`campus.json`).

**NEEDS A RUNNING GAME**
- Whether the longest lines fit in two lines.
- Status strip size at text sizes 1 and 2 on touch, which decides the radar position.
- How the fades, contrast and radar move look.
- Evaluation time against the chosen limits.
- Whether traffic or people block the check 13 walk.

**Unverified for another reason:** the city map services were unreachable from here, so the neighbourhood, city-line and Kitchener figures were not rechecked. The spec says so. Data file sizes can only be measured once the files are built.
