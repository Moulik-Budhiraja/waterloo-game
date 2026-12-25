**Checker:** passed ("Spec ready: 8 milestones"). **Words:** 9,989. All 26 checks remain. Everything was traced in code and data; no check was run in the game.

**SERIOUS**
- **Rent:** cash rounds to 5 cents, so the first S25 is $139.40 cash or $139.41 card. Monthly rent can't use mandates and is now issued each due date (`src/things/economy/{prices,ledger,periods}.ts`).
- **Payment and keys:** can't be one step; now a saved intent plus receipt check (`economy/thing.ts`).
- **Ownership:** only an object's provider can give or sell it (`inventory-and-ownership/rights.ts`).
- **Unit contents:** registering eight at a time was slower; now one batch (`inventory-and-ownership/index.ts`).
- **Cars:** players couldn't exit in a 3 m unit (`src/driving.ts`).
- **Lighting:** the old baked light map would be reused (`src/lighting.ts`).
- **Building skin:** would replace the whole exterior (`src/buildings.ts`).
- **People:** staff and buyers couldn't be talked to (`src/crowd.ts`, `src/connections.ts`).
- **Messages:** businesses can't send any (`messaging-backend/index.ts`).
- **Crime:** no trespass or theft reports exist (`src/city-state.ts`, `src/response.ts`).
- **Sound:** `bang` and `rattle` aren't sound kinds, and check 16's listener was out of earshot (`perception/{senses,scene}.ts`).

**MEDIUM**
- Three camera pitches were reversed (`capture-harness/browser.mjs`); check 14 now uses stills (`tools/things/capture-harness/run.mjs`).
- Rack limit is now 15 kg (`inventory-and-ownership/rights.ts`).
- Resident assignments were wrong (`public/assets/population.json`).
- The change list missed files, and curtain height is now fixed (`exterior-door-family/{fit,tracks,operator}.ts`).
- One feature can't be switched off alone (`feature-modules/index.ts`).
- Rooms unload at about 55 m, and the real business name showed (`src/interiors.ts`).
- K1 was unusable between milestones 3 and 4 (the draft's own order).
- Check 18's camera stood inside a rack (the draft's own layout).

**LOW**
- Floor slope corrected (ground data via `tests/world.mjs`).
- Car width and mass corrected (`src/road-contact.ts`).
- Debt totals and long-skip sale date recalculated (`economy/periods.ts`).
- Digit keys already work in panels (`src/connections.ts`).

**NEEDS A RUNNING GAME**
- Frame time, draw calls, triangles and save size
- Time to register a full unit
- Look of the curtain door, canopy and new openings
- Readability of the board, lock and notices
- Walking and E-press timing in the checks
- Whether sound to check 16's two points crosses only one fence
- Car position after reload
- Quality of the new light bake

Only `design/specs/self-storage-facilities.md` was edited. Nothing was committed or pushed.
