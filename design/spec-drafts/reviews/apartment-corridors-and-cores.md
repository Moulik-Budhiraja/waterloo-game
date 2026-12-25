The spec checker passed ("Spec ready: 8 milestones"). The spec is 9,990 words, down from a peak of 11,482, and all 26 checks and 8 milestones remain. Everything was traced in code and data; nothing was run in the game.

**Serious**
- The ring test gave 10 rings, not 18: `public/assets/campus.json`.
- Unit doors never close themselves, and the knock tied with the door's own offer: `src/things/exterior-door-family`, `interaction-arbitration/index.ts`.
- Residents cannot walk upper corridors, and test actors cannot be spoken to: `navigation/index.ts`, `src/crowd.ts`.
- There is no garbage bag item or container service, and a second chute commit would be refused: `inventory-and-ownership`.
- Card payment cannot succeed, because the bank balance is 0: `economy/ledger.ts`.
- Residents have no cooking, television or laundry causes: `household.ts`, `home-life.ts`.
- The test stage must be a harness fixture that supplies walls and heights: `capture-harness`, `src/physics.ts`.
- One setup error stops every feature and the map: `feature-modules/index.ts`.

**Medium**
- Audio surfaces do not add together: `audio-system/graph.ts`, `geometry.ts`.
- Perception has no decibels: `perception/senses.ts`.
- Lamps need a range, and light levels were recomputed: `night-light-rendering/photometry.ts`.
- Finishes were mapped to real options: `interior-shell-kit/finishes.ts`.
- There is no paper damage profile: `damage-model/parts.ts`.
- Building years come only from loaded map pages: `building-classification`.
- `neighboursMet` alone changes no relationship: `relationships/index.ts`.
- Captions need a playing sound and two languages: `subtitles-and-captions`, `localized-text-system/messages.ts`.
- The harness replaces `performance.now`, so timing uses a separate script: `capture-harness`.

**Low**
- Pilot origins were 0.04 to 0.05 m off: `campus.json`.
- Performance limits are now labelled as chosen estimates.
- Existing laundry features were missing: `src/fold.ts`, `src/west-laundry.ts`.
- To meet the word limit, I cut five secondary source links and shortened explanations.

Still open: my script gave 10,462 homes against the draft's 10,507, and different room groups. The draft's rules are ambiguous there, so Milestone 1 must fix them.

**NEEDS A RUNNING GAME**
- The follow camera in a 1.50 m corridor
- Daylight on the raised stage, and how the lamps look
- Whether door numbers read from 3 m
- Actual door timings
- Triangles, draws, texture memory and frame time
- How muffled doors sound
- Whether detail changes are visible

Files:
- `design\specs\apartment-corridors-and-cores.md`
- Original draft: `drafts/apartment-corridors-and-cores.draft.md`
