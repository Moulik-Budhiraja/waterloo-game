The checker passed: `design\specs\action-progress-indicators.md` is ready with 4 milestones and 9,919 words. Everything was traced in code; no check was run.

**Serious**
- Fuel pumping was described as missing. The motorcycle pump exists, takes up to 4 s, and now has a reading and a check (`src/cycles.ts`).
- One module was assumed to fail or stop alone. A setup failure stops the whole game, and an update failure also releases dependents, so crafting must not require this item (`src/things/feature-modules/index.ts`).
- An error while drawing would stop the frame loop, so it is now caught (`src/main.ts`).
- The ring in `#primary` was drawn before its text was rewritten, which erased it (`src/things/localized-text-system/controls.ts`).
- Stored scene taps far from centre would cancel at once. A resolver change and a check now cover this (`src/things/interaction-arbitration/index.ts`).
- The saved-setting check could not pass: the driver clears storage on every reload, and the bad record had the wrong format (`tools/things/interaction-arbitration/check.mjs`, `src/things/save-state/store.ts`).

**Medium**
- The Renison check ignored the game's own camera and hidden player body (`src/main.ts`).
- The stop check used a helper that disappears on stop (`src/things/feature-modules/index.ts`).
- `advanceTo` does not run modules, so the test helper must (`src/things/interaction-arbitration/qa.ts`).
- Kept screw progress restarts at zero in the resolver, so the fixture must commit itself (`src/things/interaction-arbitration/index.ts`).
- Crafting needs its overlay build (`tools/things/crafting-system/probe.mjs`).
- Bar updates would have repainted the layout every frame, and `#primary` was not avoided (`src/things/ui-framework/thing.ts`).
- The settings file has one slot, already used by audio (`src/map-settings.ts`).

**Low**
- The mouse prompt is 47 px high, not 44, so positions and the 134.5 px distance were recomputed (`src/main.css`).
- White-background contrast and bar style overrides were corrected (`src/main.css`).
- Time-left rounding now tolerates summed frame times.
- Gesture lengths reach 2.75 s, not 1.48 s (`src/life.ts`).
- Text-writer and French lists were added (`tools/things/localized-text-system/inventory.mjs`).
- The time budget is now labelled unmeasured.

**NEEDS A RUNNING GAME**
- Prompt, ring and bar boxes at all three screen sizes, both text scales and both languages
- Whether the new switch fits the captions page at 320 × 480
- Renison and crafting wide views, and any furniture blocking them
- The pump setup, and whether the bar clears the cycle panel
- The off-centre tap position, calculated near (324, 184)
- Script time on Ralph
- Forced-colours appearance
- The four feel values, which need counted footage
