The corrected spec passes the checker ("Spec ready: 6 milestones") at 9,987 words (`wc -w`). Everything was traced in code; nothing was run in the game. The only file edited is `design\specs\resident-death-and-aftermath.md`.

Paths below are relative to `src`; `things/` is `src/things/`.

**Serious**
- Nora's or Ivo's death crashes the Lester book errand: `things/resident-model/live.ts`, `neighbours.ts`
- Bodies vanish at death, so Milestone 1 now saves and draws them: `things/resident-model/sources.ts`, `crowd.ts`
- Unbuilt services cannot be optional, and a setup error stops everything: `things/feature-modules/index.ts`
- Perception has no death event, and building glass blocks sight: `things/perception/scene.ts`
- Residents have no economy accounts: `things/economy/thing.ts`
- Natural deaths must register the body and producer first: `things/damage-model/model.ts`
- `walk.update(0, true)` runs no feature update, so the test controls now step frames: `main.ts`

**Medium**
- Only Nora and `crowd.selected` can be greeted: `connections.ts`, `neighbours.ts`
- Old friends can read as strangers, so labels come first: `things/relationships/index.ts`
- Ivo's text waits until he finishes work: `things/messaging-backend/index.ts`
- Bereavement texts need a new topic kind: `things/messaging-backend/{topics,voice,state}.ts`
- Gossip cannot carry obituaries: `things/reputation-and-gossip/news.ts`
- The calendar only amends existing sessions: `things/events-calendar/index.ts`
- Vehicle contacts never name the driver: `things/damage-model/impacts.ts`
- Dog keepers need saved fields, and walker swaps must be reapplied: `care.ts`, `dog-walk.ts`

**Low**
- Protected saves drop writes silently: `things/feature-modules/storage.ts`
- Household, tie and shift facts in the checks were corrected: `public/assets/population.json` (under `source`)
- Test setup, control lists, file names and dependent dates were corrected.

**NEEDS A RUNNING GAME**
- How a body and a waiting dog look, and what they cost to draw
- Whether the golden dog's path passes the park pose, and whether that camera is clear. Map code would not run here because `three` is not installed.
- Whether the shop, Lester and (430, −737) poses are clear of walls and give open views
- Whether real glass and light give the traced sightings
- Whether Ivo's text arrives after 17:00 as traced
- Time to write the full save, and whether it fits browser storage
- Whether the chosen frame, update and 30-day skip limits are reachable
