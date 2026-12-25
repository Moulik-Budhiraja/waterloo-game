The checker passed: "Spec ready: 6 milestones". The spec is 9,986 words, with all 23 checks and 6 milestones kept. Only `design/specs/community-and-cooperative-housing.md` was edited. Nothing was run in the game.

**Serious**
- **Viewpoints:** every viewpoint except the University Plaza control was outside the walkable world. I moved the Maple Hill one inside; milestone 1 now builds an inspection scene for the rest (`src/geo.ts`, `public/assets/campus.json`).
- **Startup:** a missing or failing feature stops everything, so features that are only specs now go through stand-ins (`src/things/feature-modules/index.ts`).
- **Attendance:** the clock invites nobody; attendance waits for the unbuilt routine planner (`src/things/game-clock/index.ts`).
- **Rent:** schedules hold fixed amounts, and incomes can't be read (`src/things/economy/accounts.ts`, `thing.ts`).
- **Signs:** only 23 listed owners may make signs, and this item isn't one (`src/things/sign-face-generator/owners.ts`).
- **Privacy:** any caller can read resident facts, so contract terms stay in this item (`src/things/resident-model/index.ts`).

**Medium**
- `readFamily` is offline only (`tools/things/placement-data/cli.mjs`).
- Building classification accepts no evidence at runtime (its `index.ts`).
- Schedule IDs can't contain "/" (`src/things/game-clock/schedule.ts`).
- Housing already has four tenure states and no waiting list (`design/specs/housing-registry.md`).
- Population and lot layout lack the inputs the draft assumed (their specs).
- Test dates were in the wrong format (`tools/things/capture-harness/schema.mjs`).
- Messages need a shared-file edit (`src/things/localized-text-system/messages.ts`).
- The 25 added sites and Mooregate have no published boundary (Region map layer).
- The draft missed nine student co-op blocks already on the map (`campus.json`).
- Gossip carries only the station shove (`src/things/reputation-and-gossip/index.ts`).

**Low**
- Income estimates were wrongly called mid-band (`design/specs/neighbourhood-demographic-profiles.md`).
- The laundry owner was misnamed (`design/wishlist/buildings-generic.json`).
- The Halloween date was unclear.
- Drawing and memory limits are now marked as chosen, not measured.

**NEEDS A RUNNING GAME**
- How much of the tower shows through trees at the new Maple Hill viewpoint (180, 1300), and whether the ground there is clear.
- A clear spot for the student co-op sign near (395, −499).
- The time to post 5,266 bills in one day.
- Real triangle, draw, memory and frame costs, including generated sign faces.
- Whether reduced models match full ones within 1/255.
- Walking over the 0.15 m timber edge.
- Rain and snow on rubber and chips, and signs at night.
