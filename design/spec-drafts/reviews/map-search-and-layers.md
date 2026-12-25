The draft is corrected and the checker passed: "Spec ready: 5 milestones", 8,615 words. Everything was traced in code only; nothing was run in the game.

**Serious**
- Keys never reach a panel listener, so the framework must call this feature's handler: `src/things/ui-framework/map.ts`
- The game doesn't load `campus.json`, and its sheets drop 125 building names. Added a names file: `tools/things/world-streaming/pack.mjs`
- Damaged filter saves are never replaced, and a second tab's write is refused: `src/things/save-state/store.ts`
- One setup failure stops the whole game: `src/things/feature-modules/index.ts`
- Checks 3 and 9 could not be set up; rewritten: `src/things/feature-modules/index.ts`, `src/main.ts`
- Check 1 expected a centred pin, but it moves to the landing point: `src/travel.ts`, `src/hud.ts`
- Another draft claims the same search field and slash key; added a sharing rule: `design/specs/room-and-building-finder.md`

**Medium**
- Opening a second panel throws unless the first is released: `src/things/ui-framework/map.ts`
- Icon drawing calls and chart ownership were wrong: `src/things/map-icon-set/`
- The existing icon check conflicts with this feature: `tools/things/map-icon-set/map-check.mjs`
- "colombia" and "centre davis" ranked wrongly: `public/assets/campus.json`
- Check 15's weather button is covered: `src/conditions.ts`
- Phone contacts have no address or permission field: `src/things/phone-network-and-numbers/network.ts`
- Test setup moved from the capture harness to Playwright: `design/specs/full-map-screen.md`

**Low**
- Road names: 106, not 196: `public/assets/campus.json`
- Tile memory: 1.0 MB, not 2.2 MiB: `src/hud.ts`
- Panel position: `src/main.css`
- E7 is a former code, not a former name: `src/things/campus-building-registry/identity.ts`
- Added missing files to the lists, including `tools/build.mjs`
- Unmeasured speed limits are now labelled as chosen

**Not rechecked:** address counts and coordinates, because I couldn't find the draft's address download. This needs the data, not the game.

**NEEDS A RUNNING GAME**
- Search, mark placement and drawing times, and worker memory, on Ralph
- How many marks remain once labels and controls take space
- Whether the panel, on-screen keyboard and large text fit on phones and short landscape screens
- Where the pin lands for Davis Centre and 220 King Street North
- Whether slash works on a real French Canadian keyboard

The only project file changed is `design\specs\map-search-and-layers.md`.
