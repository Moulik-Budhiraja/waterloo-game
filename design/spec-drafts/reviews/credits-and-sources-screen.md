**The checker passed** ("Spec ready: 3 milestones") at 8,929 words. All 18 checks remain. I traced everything in code and ran nothing in the game.

Spec: `design\specs\credits-and-sources-screen.md`

**SERIOUS**
- **Setup failure:** the draft said captions and the map survive a failed setup, but any setup error stops every feature. Setup now catches its own errors (`src/things/feature-modules/index.ts`, `src/main.ts`).
- **Mount before play:** no feature service exists during loading or after a load failure. `mount(container, back?, signal?)` is now a plain export (`title-screen.md`, `localized-text-system/screen.ts`).
- **Check 14:** it used `walk` before `body.ready`, when `walk` does not exist. It now uses a small bare page (`src/main.ts`).
- **Test time:** the common start now uses the harness `prime` and `settle`. Timing checks have a separate real-time start (`capture-harness/browser.mjs`).

**MEDIUM**
- **Scrolling keys in settings-menu:** its `page` type had no way to receive them, so I added a hook (`settings-menu.md`).
- **`keys` position:** it now runs after the input-element rule (`settings-menu.md`, `ui-framework/map.ts`).
- **Credits row order:** a late audio section would land below Credits, and removing it would close the open page (`src/map-settings.ts`).
- **`REFERENCES.md` title:** the generator would have rejected its `#` title.
- **University layers:** five addresses give four names (asset `sources` records).
- **Check 2:** "qubodup" appears twice, not once (`credits.json`).
- **Check 16:** map travel needs running time, so it uses `walk.go`. The airport report is now fully specified (`src/hud.ts`, `src/weather.ts`).

**LOW**
- Sound entries omitted the `adapter` field (`credits.json`).
- Three ministry links had identical labels (`sign-face-generator` records).
- The page-element estimate used 36 entries; it is 25, giving about 320 elements.
- `fr-CA-pending.json` was in the wrong folder and needs no change (`localized-text-system/inventory.mjs`).
- The page needs no map-close subscription (`subtitles-and-captions/menu.ts`).
- The build will list this item as unregistered, without failing (`performance-budget/certify.mjs`).

**NEEDS A RUNNING GAME**
- Whether the pictures before and after closing the page match exactly (check 4).
- The 16 language and size layouts, touch scrolling and focus after returning from a link.
- Opening times (50 and 100 ms), element and listener counts, and the 15-second build step on Ralph.
- That starts S, R and L, the plaza pose and the bare page work as traced.
