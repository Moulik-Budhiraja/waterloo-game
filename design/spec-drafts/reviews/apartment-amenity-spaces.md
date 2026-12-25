`node tools/world/spec.mjs design/specs/apartment-amenity-spaces.md` passes with 7 milestones and all 26 checks kept. The spec is 9,996 words. I saw nothing in a running game. Only that file was edited.

**Serious**
- A setup failure stops every feature and the map. The draft assumed isolation. (`src/things/feature-modules/index.ts`, `src/main.ts`)
- Both dependencies are unbuilt, and requiring a missing ID breaks startup. (same file)
- Seated or standing guests can't be talked to; they now use the unbuilt `crowd.guests` hook. (`src/crowd.ts`)
- Economy answers at once and has no hold. The deposit is now one refundable 60,000-cent transfer. (`economy/thing.ts`, `ledger.ts`)
- Pool balls can't leave the table, so check 11 was rewritten. (`src/west-pool.ts`)
- X and XF sat behind tree crowns. I moved both and recomputed check 16. (`campus.json`, `src/canopy.ts`)
- Check 9 booked a time already past.

**Medium**
- ICON's roof margin is 2.86 m, not 2.9, so checks 3 and 16 changed. (`campus.json`)
- ICON's roof can't be stood on, and no tower interior opens. (`src/physics.ts`, `src/interiors.ts`)
- `amenityQA` doesn't exist, harness cases send only input, and `waterloo.set` takes whole minutes. (`capture-harness/browser.mjs`, `src/weather.ts`)
- Harness cameras are fixed at 56°. (same harness file)
- Three mapped blocks and the Kitchener row lie outside the walkable area. (`src/geo.ts`)
- Pool plays with E, one shot at a time, without turns. (`src/west-pool.ts`)
- Indoor light reads 0 without a baked image. (`perception/scene.ts`)
- The study room leaves 1.34 m, so its 1.50 turning circle now passes under the table. (study kit spec)

**Low**
- Foosball already exists. (`src/west-foosball.ts`)
- The treadmill belt is 0.262 m high. (`src/fitness.ts`)
- One pool room is a city recreation complex. (`city-wmrc-pavilion`)
- 2,369 of 2,392 classification rows hold assumed storeys. (`building-classification`)

To fit the limit I trimmed prose, turned the coverage table into a paragraph and removed spaces inside tables. I also capped parties at 40 guests, a chosen number.

**NEEDS A RUNNING GAME**
- Whether cars block X or XF, and how much post and glass shows.
- Real frame time, and the size of the baked light images.
- Whether the player's physics can walk the inspection scene.
- Whether snow and wetness appear on the new terrace surfaces.
- How the rooms, night lighting and reference-bench comparisons look.
