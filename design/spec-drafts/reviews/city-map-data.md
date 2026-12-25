The trace of `design\specs\city-map-data.md` is finished. The checker passes ("Spec ready: 4 milestones") at 9,987 words. All 17 acceptance checks remain. Everything was traced in code or data; nothing was run in the game.

**Serious**
- `project` returns centimetres, not metres (`placement-data/geometry.mjs`).
- Its OpenStreetMap and ArcGIS readers are private and do not download. The spec now reuses `street-furniture-survey/acquire.mjs`.
- The pinned roads lack service, width, lane and surface tags and the margin; milestone 1 downloads them again.
- `walk.cityMap` does not exist, and the worker would never be built (`src/main.ts`, `tools/build.mjs`).
- A setup error stops every feature (`feature-modules/index.ts`).
- Check 1 needed path IDs that `campus.json` lacks. It now uses 11 vertices I matched.
- Check 5 expected a street within 60 m; the nearest is Ring Road at 126.80 m.
- Road-segment aliases clashed with municipal building IDs (`campus-building-registry`).

**Medium**
- Campus codes: 173 buildings plus outdoor TEN and WFF. The former code HLTH was missing (`campus-building-registry`).
- About 105 existing campus service records were missed (`map-icon-set/campus.ts`).
- The playable outline needs 3,600 points, not 720 (`src/geo.ts`).
- `.bin` files are compressed again, tripling their space in `dist` (`tools/build.mjs`).
- Check setup now uses the capture harness, whose view is fixed at 56 degrees, not 76 (`capture-harness/browser.mjs`). Checks 13, 16 and 17 use plain Playwright.
- Check 8's text search would match real street names; it now tests field names. Kitchener contact fields are now forbidden (downloaded city tables).
- Check 16's restart affects every feature (`src/main.ts`).

**Low**
- Added the missing `busway` class (pinned roads), building sources (`building-classification.md`) and one out-of-ring Kitchener address (downloaded tables).
- `npm test` excludes this item's tests (`package.json`).

**NEEDS A RUNNING GAME**
- Whether overlay lines visibly sit on paving and wall bases in views A, B and C, and which coded buildings are visible.
- Whether two harness recordings of the same commit are identical (check 2).
- Whether reduced and full maps stay within 0.1 percent of pixels (check 14).
- Main-thread, decode, memory and mid-page load figures (check 17).
- Page, manifest and total sizes, and build time with all pages.
- Retry, late-result and restart behaviour in a real browser (checks 13 and 16).
