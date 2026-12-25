The draft is corrected and the checker passes ("Spec ready: 7 milestones"). It has 9,981 words, with all 24 checks and 7 milestones kept. Everything was traced in code and map data; nothing was run.

**Serious**
- Optional or late providers cannot exist, and one failing setup stops every feature: `src/things/feature-modules/index.ts`.
- A sound's range cannot change after registration. Idling cars now fade by gain: `src/things/audio-system/index.ts`.
- Sound off/on does not build a new stage. Check 3 is rewritten: `src/sound.ts`.
- RUN-200 is on Columbia Street West, not Westmount Road: `public/assets/campus.json`.
- UTC times are rejected by the harness, and `Date.now` alone does not set the clock: `src/things/capture-harness/browser.mjs`, `src/things/game-clock/live.ts`.
- `live(false)` must not use `audioFixture`, which also stops car physics: `src/main.ts`.
- `vehicleImpact` is emitted only when a resident is hit: `src/connections.ts`.
- Physics sends one impact per contact, so joining and scrapes now use other events: `src/things/physics-and-ragdoll/solver.ts`.

**Medium**
- Horn event fields, and one memory record per hearer per event: `src/things/perception/`.
- Uncategorised effects get no caption: `src/things/subtitles-and-captions/`. New sounds need classifying: `tools/things/subtitles-and-captions/inventory.mjs`.
- Only three car panes, with no mirror or rear glass: `src/things/damage-model/`.
- Real entry needs "Get keys", $12: `src/connections.ts`.
- N needs a text-field guard and a latch: `src/input.ts`.
- Engine type can change with the parking key, and the Lot C sedan is a worn car: `src/road-contact.ts`, `src/stalls.ts`.
- `floorType` never returns gravel outdoors: `src/sound.ts`.
- Coaches publish no speed: `src/buses.ts`, `src/shift.ts`.
- The temporary driver horn must be switched off: `design/specs/traffic-driver-ai.md`.
- Only test code selects 32 voices: `tools/things/audio-mix-and-priorities/qa.ts`.

**Low**
- `tests/sound.test.mjs` does not take the road lease.
- `consumers.ts` is not a source list.
- `walk.vehicleAudio` is now marked as new.
- Performance budgets are labelled chosen and untimed.
- I compacted tables and trimmed prose to stay under the limit.

**NEEDS A RUNNING GAME**
- Update time, frame time and bank-building time on Ralph.
- Clear views at RUN-200, Lot A, Lot C and the wide cameras.
- A clear 15 m run-up for check 19.
- Whether live traffic meets check 21's 90% and 8 dB.
- How the rendered engines, horns and crashes sound, and how the recordings compare.
- The number of memory records one horn press creates in a crowd.
