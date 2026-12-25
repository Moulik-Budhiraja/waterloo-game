The checker passed ("Spec ready: 8 milestones"). The draft is 9,611 words. I traced everything in code and data; no check was run and no place was seen. I only searched `pick-up-and-hold.md`, `sports-equipment-physics.md` and `sports-rules.md` for sled mentions.

I edited only `design\specs\sleds-and-toboggans.md`. Proof paths are under the project folder; `T/` means `src\things\`.

**Serious**
- Long sleds cannot be held today; added a `carry` field and `sled` grip: `T/inventory-and-ownership/graph.ts`, `T/held-props-and-grips/profiles.ts`
- Hits on people were wrong, including the push on standing people; check 12 rewritten: `T/physics-and-ragdoll/falls.ts`, `T/player-controller/moving.ts`
- Damage was reported twice: `T/damage-model/impacts.ts`
- Rope force cannot be read, so slipping now uses rope-end distance; checks 19 and 21 rewritten: `T/physics-and-ragdoll/links.ts`
- Only 2 of 1,000 households have a `home`; sleds now belong to 1,471 buildings: `public\assets\population.json`, `public\assets\campus.json`
- Nothing stopped sleds at water; added a `wet` test: `src\physics.ts`
- A failed `setup` stops every feature and the map; checks 3 and 28 rewritten: `T/feature-modules/index.ts`

**Medium**
- Take and Tow shared a key: `T/interaction-arbitration/`
- T does nothing for sleds today: `src\connections.ts`
- Run speeds and distances recomputed; checks 8 to 11 and 13 updated: `public\assets\ground.bin`
- Capture cases cannot measure time and allow one fixture each: `T/capture-harness/browser.mjs`
- Texture memory recomputed to 28.0 MB: `T/material-library/resources.ts`
- Mass centre, spin loss and suspended-body force assumptions were wrong: `T/physics-and-ragdoll/`
- Check 24's test home vanished on reload; added `keep: true`: draft's own fixture
- `perception` only records and causes no reaction: `T/perception/`

**Low**
- `asset-pipeline` and `performance-budget` offer no service: `T/feature-modules/index.ts`
- Slope F is 1.0 to 1.5 %, and check 18's standing point moved: `public\assets\ground.bin`, `public\assets\campus.json`
- Added missing file and test lists, and errors for unknown kinds.

**NEEDS A RUNNING GAME**
- Physics step time with 0, 8, 16 and 32 sliding bodies, with one roped, and the sweep cost of long sleds
- Whether the player's capsule always takes the hit first and its impact event reaches the sled
- Real run speeds, paths and bounces
- Whether the rope stays steady at 250 N and slips as intended
- Views, clearances and appearance at T, F and H
- Carry poses and reduced-detail matching
