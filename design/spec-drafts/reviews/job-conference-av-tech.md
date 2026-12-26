The checker passed with 9,975 words. I traced the draft in code and Node models only. No acceptance check has been run. All 18 checks and 5 milestones remain.

I changed only `design/specs/job-conference-av-tech.md`.

**Serious**
- Row rails cut loudspeaker sound to a quarter at row 1 and the stage: `src/things/audio-system/geometry.ts`.
- With sound off there are no audio cues or captions: `src/sound.ts`, `src/things/subtitles-and-captions/session.ts`.
- Gossip cannot carry an overheard line: `src/things/reputation-and-gossip/index.ts`.
- The harness holds the clock, and choosing a time of day stops it: `capture-harness/browser.mjs`, `game-clock/live.ts`.
- Autumn 2026 bookings were already past, so I added 2027 dates: `events-calendar/catalogue.ts`.
- Holding a control needs two offers and a new input hook: `interaction-arbitration/index.ts`, `src/input.ts`.
- Ordinary conversation cannot reach the item's own people: `src/people.ts`.
- The voice service refuses this item and has no recordings: `voice-pipeline/consumers.ts`, `routes.ts`.

**Medium**
- The shelf belongs on level 2, and removing the standing patron shifts crowd IDs: `src/perimeter-theatre.ts`, `src/crowd.ts`.
- Only 20 of the 60 campus halls draw loudspeakers, and some screens roll down: `src/theatre.ts`, `src/lecture-screen.ts`.
- Four halls were missing, so the rotation is now mod 60: room builders.
- There is no security service: `src/response.ts`.
- The lead could not have seen the desk: `perception/scene.ts`.
- Grebel stands needed a 0.45 m circle: collision map.
- Reload checks would have aborted: `capture-harness/browser.mjs`.
- The stream picture broke the 1 ms share: `design/specs/performance-budget.md`.

**Low**
- The name Mina was taken: `src/pet-walk.ts`.
- NaN cannot be saved in JSON: `feature-modules/storage.ts`.
- The handheld microphone's angle was unstated, and PHY 150 had no speaker position: Node models.
- An existing close view was missed: `src/close-view.ts`.

**NEEDS A RUNNING GAME**
- Whether the wide and over-the-shoulder views look right, and the 8 mm print is readable.
- Whether the voice sounds smooth on the walk from desk to stage, with sound on.
- The hall's draw calls, the time for one stream picture, and the cost of each extra person.
- Whether the lead notices a hand on the desk in the theatre's real light.
- Whether dragging a control feels right with mouse and touch.
- How the theatre looks after its light maps are rebaked.
