The checker passed ("Spec ready: 7 milestones"). `design\specs\small-pets-and-aquariums.md` is 9,996 words, with all 7 milestones and 25 checks kept. Everything was traced in code only; no check was run in the game.

Proof files are under `src/` (`things/X` means `things/X/index.ts`) unless stated.

**Serious**
- Today's punch misses a `tank-10` and at best meets a `tank-55` rim, so checks 18 and 19 could not pass. Milestone 6 now delivers a pane offer: `connections.ts`, `main.ts`.
- Spaced `primary` offers never win alone. Pouring, scooping and netting have their own offers: `things/interaction-arbitration`.
- Later providers cannot be discovered, and one setup error stops every feature. Added `connect(provider)` and failure rules: `things/feature-modules`.
- The 20 kg limit covers the whole load, leaving 14.22 kg; check 20 recomputed: `things/inventory-and-ownership/graph.ts`.
- Owners could not learn who the thief was. Now uses `probe` plus a `fact`: `things/perception`, `things/resident-model`.
- Check 14 used p0001, who gets moved outdoors. Now a test actor: `neighbours.ts`.
- Setups used the wrong time control: `things/capture-harness`, `things/game-clock`.
- House H has no interior, so Milestone 7 waits for four dependencies: `main.ts`.

**Medium**
- Run speed is 5.8 m/s, not 6.0; check 7 recomputed: `physics.ts`.
- Perception ignores dB, and every event writes permanent memories: `things/perception/senses.ts`.
- Hand cuts already exist, and damage is refused during events: `things/damage-model/model.ts`.
- Pane condition, place, owner and theft marks were saved twice: `things/damage-model/model.ts`, `things/inventory-and-ownership/graph.ts`.
- Performance scopes need a session and count CPU only: `things/performance-budget`.
- Reach is measured from the feet: `things/interaction-arbitration/geometry.ts`.
- Only two features may request footing: `things/player-controller/requests.ts`.
- Pet food, bedding, bucket, net and tape did not exist: `things/food-and-drink-items/catalogue.ts`.
- Household accounts do not exist; repair now uses a chosen draw: `things/economy`.

**Low**
- Save key name: `things/feature-modules/storage.ts`.
- T already drops or throws: `connections.ts`.
- Only outdoor air temperature is available: `things/temperature-and-comfort`.
- (434, −740) is a driveway, not a lawn: `public/assets/campus.json`.
- Snake escape gap corrected from 40% to 3% of body length (36 mm): the spec's own arithmetic.

**NEEDS A RUNNING GAME**
- Whether the crosshair and follow camera can aim at panes 0.91 m and 1.00 m high from 0.70 m away
- Whether the player and test room are supported at 60 m elevation
- Whether the harness accepts the B and H poses, and whether the tree at (438, −734) blocks H
- Rendered looks, reduced-detail pixel differences, and tank glow from 40 m
- Real CPU, draw call and texture costs
- Actual free load in a fresh game
- Browser storage headroom for 110 kB
