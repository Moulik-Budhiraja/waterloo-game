The spec checker passes ("Spec ready: 5 milestones") and `wc -w` gives 9,975 words. I only traced this in code; no check was run.

**Serious**
- Only the connected service has `inspect()`: `save-state/store.ts`, `service.ts`.
- The pose record would have broken every `flush()`; it may now be null: `feature-modules/index.ts`.
- `flush`, `render`, `placeName`, `pets` and `homes` are not in the feature context: `main.ts`.
- `waterloo.value` can show a time not yet saved: `game-clock/live.ts`.
- `committed` does not mean a journey arrived: `main.ts`, `player-activity-state/index.ts`.
- Refusals now name real sources; `status.shift` would have blocked saving for long periods: `main.ts`, `encounters.ts`.
- A save that breaks startup was unrecoverable; "Before loading" is now put back: `main.ts`.
- Typing "m" in a name closes the menu, and pages never receive keys: `ui-framework/map.ts`.
- Back could overwrite a loaded save; loading now reloads in place: `neighbours.ts`.
- Most buildings have no `ref`, so the pose uses `b.id`: `campus.json`.
- Check 5's unchanged-storage test could not pass: `feature-modules/index.ts`.

**Medium**
- `pets.save()` hides failures, and homes must save before the city: `pet-walk.ts`, `inventory-and-ownership/live.ts`.
- Place names could be status messages: `main.ts`.
- Start order, `go()` failures and the `landing()` limit were wrong: `world-streaming/ground.ts`, `main.ts`.
- The lock wait was missing from the loading steps, and faults must survive reloads (gaps in the draft).
- Check 1 read `#place` after it changes: `hud.ts`.
- Check 8 misused `pause-menu`'s limits; it now compares paired periods: `pause-menu.md`.
- Seeding scripts rerun on reload: `capture-harness/browser.mjs`.
- `pause-menu` is not built: `src/things`.

**Low**
- Dates and money use existing formats: `localized-text-system/formats.ts`.
- Features register automatically: `feature-modules/catalog.mjs`.
- Translation file paths were corrected: `tools/things/localized-text-system/`.
- Picture sizes use drawing-buffer pixels: `main.ts`.
- "Before loading" was missing from the list order (draft).

**NEEDS A RUNNING GAME**
- Whether the paused menu render matches the last frame (exposure, pending time).
- Capture, picture and write times, and the size of a save.
- Whether the 2 s lock wait and 5 s database wait are long enough.
- Whether restored poses are clear and look right at all ten destinations, Dana Porter level 10, `QNC` level 0 and after leaving a car.
- Whether a `QNC` lift point is a clear standing place.
- Whether the saving note avoids subtitles and touch controls.
- Text fit in French and at 200%.
- Whether recovery after two failed starts works.
