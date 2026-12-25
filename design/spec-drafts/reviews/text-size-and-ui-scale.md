The checker passes ("Spec ready: 4 milestones"). The spec is 9,983 words, so there is almost no room under the 10,000 limit. All corrections come from reading code or offline arithmetic; no acceptance check was run.

**Serious**
- A setup error stops every feature and the map, so the promised fallback could never appear: `src/things/feature-modules/index.ts`.
- Fitting used live measurements, but the HUD is hidden while Settings is open: `src/things/ui-framework/thing.ts`, `src/main.css`.
- Radar opacity would have applied three times (0.49 instead of 0.2), and the radar has no route line: `src/hud.ts`.
- Laptop sizes contradicted the shell's spec: `design/specs/laptop-desktop-shell.md`.
- The place name check used a name not in the game. 47 of 799 names have a word too wide beside the buttons at 320 px: `public/assets/campus.json`.
- Several checks could not be set up. Fixtures exist only in private builds, and the elevator panel needs an elevator: `tools/things/*/fixture.mjs`, `tools/things/ui-framework/check.mjs`.

**Medium**
- Settings is not built, so the rows need a slot in the CC card: `src/map-settings.ts`.
- The planned settings option has no place for a custom sample: `design/specs/settings-menu.md`.
- A larger Jump button would cover the primary button: `src/main.css`.
- The bad-record check used the wrong stored form: `src/things/feature-modules/index.ts`.
- Blip sizes and code boxes ignore text size, and the maps draw no service names: `src/things/map-icon-set/views.ts`, `layer.ts`.
- `data-text-scaled` is absent at 100% text: `src/things/localized-text-system/thing.ts`.

**Low**
- Jump box coordinates: `src/main.css`.
- Phone grid already drops columns: `src/handset.css`.
- Cycle buttons already stack: `src/cycles.ts`.
- Test and tool paths corrected: `tests/`, `tools/things/`.
- `colour-and-contrast-options` has no spec file yet: `design/specs/`.

**NEEDS A RUNNING GAME**
- Whether all readout rows survive at 150% and 75% HUD scale.
- Real text wrapping in both languages, including kerning and place names composed at run time.
- Whether outlined words and the radar look right at low opacity.
- Whether the CC card's native slider stays still under the pointer during a drag.
- Script size and drag performance limits, which are chosen and not measured.
- The pixel comparison with the earlier build at default values.

Only `design\specs\text-size-and-ui-scale.md` was edited in the project. Nothing was committed. My scratch scripts (`ts-*`) are still in `queue\runs`.
