The checker passed ("Spec ready: 5 milestones"). The spec is 9,995 words by `wc -w`, and only this file was edited: `design\specs\tree-yellowwood-katsura-and-specialty.md`. Everything was traced in code, map data and Node; nothing was run in the game.

**Serious**
- **Textures:** the material-library decoder accepts only ten square layers in BC7 mode 6. The spec now requires its own loader and a single-layer rectangular decoder (`src/things/material-library/codec.ts`, `resources.ts`).
- **Check 15:** the flight could never finish on the harness's fake timers. The probe now saves the native timers and the check restores them (`src/aerial.ts`, `src/things/capture-harness/browser.mjs`).
- **Old Post pose:** a trunk stood 3.1 m behind the player, in the camera's path. The pose has moved (`public/assets/campus.json`, `src/camera.ts`).

**Medium**
- `walk.things.restart()` does nothing while features run, so checks now stop first (`src/things/feature-modules/index.ts`).
- Another crown partly covered the Gum Wide target, so the camera moved (`public/assets/campus.json`).
- The probe must accept requests aborted by a deliberate stop (`tools/things/capture-harness/run.mjs`).
- The 15 second load limit never elapses under the harness, so it is now tested in Node (`browser.mjs`).
- Phenology swallows listener errors, so this item catches its own (`src/things/seasonal-phenology/index.ts`).

**Low**
- Wiring needs two lines, not one (`src/main.ts`).
- Phenology already recognises the misspelled city names (`src/things/seasonal-phenology/municipal.ts`).
- Mapped trees keep their existing drawn variant (`src/trees.ts`).
- The 1 November fractions are 0.3883 and 0.7854 (`src/things/seasonal-phenology/calendar.ts`, `curves.ts`).
- Capture values must be plain JSON, with `observe` null until prepared (`src/things/capture-harness/thing.ts`).
- The 10 percent performance limit is now labelled chosen and not timed.
- The two 3 cm black gums are now named: rows 3081 and 2929.

To meet the word limit I trimmed repeated and descriptive text, including outline sizes, per-kind location lists and the yellowwood/maackia comparison. No check, edge case, milestone or hook was dropped.

Tree-framework, city-tree-inventory, fall-colour and spring-bloom-sequence are still unbuilt, and the spec says so.

**NEEDS A RUNNING GAME**
- How each view looks, especially the new Old Post and Gum Wide poses, and Katsura Wide, whose camera is 0.65 m from a house.
- Whether silhouettes, bark, leaves and colours read correctly.
- Frame time, draw counts, mesh memory, and real load time against the 15 second limit.
- Whether the distant versions match full detail, including during the flight.
- Restart and late-load behaviour, once the unbuilt dependencies exist.
