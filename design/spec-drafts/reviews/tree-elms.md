The checker passed ("Spec ready: 4 milestones"), and the spec is 8,552 words. Everything below was traced in code and data; nothing was run in the game. I edited only `design\specs\tree-elms.md`.

**Serious**
- The Albert player point was inside 189 Albert Street. It is now across the road (`public/assets/campus.json`).
- At Old Elm and Grove, other trees crowded or blocked the player camera, so I moved both player points and the Grove wide camera (`campus.json`, `src/camera.ts`).
- The seed rule hung 48 bunches on bare January trees and on dead ones (`src/things/seasonal-phenology/curves.ts`).
- Frontier would have inherited flowers on 20 May, because `nonfruiting` stops only seeds (`profiles.ts`, `curves.ts`, same folder).
- The 5 s collision walk ended before contact. It is now 8 s from 12 m, with contact at about 5.8 s (`src/physics.ts`).
- One failed profile was called harmless, but an error escaping `setup` stops everything (`src/things/feature-modules/index.ts`).
- There is no feature list to edit. `thing.ts` is found automatically, so it must not merge before its dependencies exist (`tools/things/feature-modules/catalog.mjs`).
- The setup relied on controls that do not exist. It now gives exact fixtures, dates and readiness gates, and says what each milestone delivers (`src/things/capture-harness/browser.mjs`, `thing.ts`).

**Medium**
- New trunk circles must cover the 1.3× foot (`design/specs/tree-framework.md`).
- `juvenile` does not stop flowers (`curves.ts`).
- Date records need their own names, never city names (`profiles.ts`, `identify.ts`).
- Check 5 stood two trees on one row (`tree-elms.md`).
- Checks lacked controls for dead trees, blocked models and on/off, and the `src/main.ts` getter was missing (`tree-elms.md`, `src/main.ts`).
- The framework milestones needed are now stated (`tree-framework.md`).
- Costs are labelled chosen and unmeasured, and the draw limit across three detail levels is 150 (`tree-framework.md`).
- `winter-trees` is unbuilt, so it is now optional (`src/things`).
- `registerFinish` now has its real signature and cleanup (`src/things/material-library/index.ts`).

**Low**
- Eight bark rows shared seven texture cells without saying which (`tree-elms.md`).
- Northern Empress was described with both one and two forms (`tree-elms.md`).
- The 149 and 104 walkable-area counts have no source rows in the project, so check 11 recounts them.

**NEEDS A RUNNING GAME**
- Framing at all three places, including neighbouring crowns at Old Elm and traffic at Albert.
- Whether each player point is free to stand on, and its exact finished height.
- How the player slides round the Old Elm trunk.
- Baseline frame times and draw counts without elms, then with them.
- Whether the shapes, bark, spring haze and autumn colours read as intended.
- Whether full and reduced detail match within 1 of 255.
