The checker passes ("Spec ready: 4 milestones") at 8,229 words. I traced everything in code and ran none of the acceptance checks. The only file edited is `design\specs\help-and-controls-reference.md`. The files below are in the project folder.

**Serious**
- **Check 5:** renting takes no money. Returning the bike charges $1.35, leaving $43.65 (`src/cycles.ts`).
- **Check 6:** the map is refused in custody, so Help now opens during `follow` (`src/main.ts`, `tests/custody-play.mjs`).
- **Check 7:** deleting only the city save changes nothing, because the economy restores it (`src/things/economy/thing.ts`).
- **Check 1:** a pinned clock could not prove the map stops time. It now compares `walk.p.elapsed` (`src/main.ts`).
- **Check 13:** `restart()` does nothing unless `stop()` comes first (`src/main.ts`, `src/things/feature-modules/index.ts`).
- **Saving and closing:** early checkpoints are ignored, and child pages are not released when the map closes (`src/things/feature-modules/index.ts`, `src/things/ui-framework/map.ts`).
- **Police and job notes:** these described the wrong rules (`src/response.ts`, `src/shifts.ts`).

**Medium**
- **Elevator keys:** two rows were missing, so there are now 50 keyboard controls and 2,308 px of list (`src/lift.ts`, `src/things/ui-framework/thing.ts`).
- **Driving hint:** a fifth existing hint was missed. The "put down at any time" hint was false (`src/connections.ts`).
- **Hint visibility:** the strip and seat hints are hidden in more cases than stated (`src/main.css`).
- **Cycling group:** `cycles` is not available to features, so it uses the activity role (`src/things/player-activity-state/`).
- **Test setup:** it now replaces the whole `Date` class. The harness cannot do timing checks (`design/specs/settings-menu.md`, `src/things/capture-harness/thing.ts`).
- **Coverage script:** it would have missed the framework keys and two test helpers (`src/things/movement-test-courses/sites.ts`, `src/things/voice-pipeline/qa.ts`).

**Low**
- Swimming works only in Silver Lake (`src/physics.ts`).
- Phone labels and Wallet history were wrong (`src/phone.ts`).
- Text row IDs need three parts (`tools/things/localized-text-system/inventory.mjs`).
- `requires` lacked `player-activity-state`.
- Unbuilt services and unmeasured limits are now labelled.

**NEEDS A RUNNING GAME**
- Where the "?" button lands at the three screen sizes.
- Row wrapping and heights, including French at 200% text.
- Whether camera W shows the officer and player in check 6, and the bicycle and rider in check 9.
- The exact walk time in check 8.
- All timing, draw and leak limits in check 15.
- How a held or sliding touch behaves on the new button.
