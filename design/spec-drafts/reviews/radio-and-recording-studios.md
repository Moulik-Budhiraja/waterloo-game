The checker passed: "Spec ready: 7 milestones". The spec is now 9,980 words, with all 21 checks kept. Everything was traced in code; nothing was run.

**Serious**
- Pressing E at the desk would have stood the player up: `src/things/interaction-arbitration/index.ts`, `src/life.ts`
- Fader drags also turned the camera, so a new hook is specified: `src/input.ts`
- Clicking with a held record or guitar threw a punch: `src/main.ts`
- Show timing used an audio clock that stops when muted or unfocused; the game clock also stops in tests: `src/sound.ts`, `src/things/game-clock/live.ts`
- Note timing needed the real press time, which is not passed on: `src/input.ts`
- The test hall had no floor and counted as outdoors: `src/physics.ts`, `src/interiors.ts`
- Camera, date and ready-wait fields were wrong: `tools/things/capture-harness/schema.mjs`
- Residents could not gossip about shows or talk as written: `src/connections.ts`, `src/crowd.ts`, `src/things/resident-model/index.ts`

**Medium**
- Walls stayed soundproof behind open doors: `src/things/audio-system`
- Booking sales would have been refused; refund fields corrected: `src/things/economy/ledger.ts`
- Inventory `move` and `take` are change kinds, not methods: `src/things/inventory-and-ownership`
- No foam damage profile: `src/things/damage-model/parts.ts`
- No weather warnings exist: `src/things/weather-system`
- Startup dependencies and failure rules: `src/things/feature-modules/index.ts`
- Captions need a playing sound: `src/things/subtitles-and-captions/session.ts`
- By arithmetic: drums blocked the booth view, and three cameras sat in or behind walls.
- By reading the draft: library limits could not be tested, and house songs arrived two milestones late.

**Low**
- Light field names: `src/things/night-light-rendering/photometry.ts`
- The café piano also uses the shared piano sound: `src/health-cafe.ts`
- Ear height is fixed at 1.60 m: `src/sound.ts`
- Laurier Library is already on the map: `public/assets/campus.json`
- By reading the draft: named the 90–135 ms notes "wide", refused unknown kinds, labelled costs unmeasured, and replaced guns in check 8.

**NEEDS A RUNNING GAME**
- Room echo levels, chosen by ear
- ON AIR legibility and the red glow on the door frame
- Framing of the normal and wide views
- Hall lighting, exposure and rain exclusion
- Hand contact within 5 mm
- Real browser audio delay
- Detail-distance pixel comparison
- Triangles, draws, texture memory and frame time

Edited file: `design\specs\radio-and-recording-studios.md`
