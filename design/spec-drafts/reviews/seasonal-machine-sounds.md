The checker passed: `Spec ready: 5 milestones`. The spec is 9,832 words. All 20 checks, 5 milestones and the hooks remain, and nothing was run in a browser.

**Serious**
- Adding recordings would silence the whole game: the revision changes and the five pending core sounds are refused. New `pending` files are also refused. Milestone 4 now uses staged files (`src/things/sound-asset-pipeline/index.ts`, `tools/things/sound-asset-pipeline/catalogue.mjs`).
- The capture harness cannot time sound. Checks now use their own runner and `clockQA.pin` (`src/things/capture-harness/browser.mjs`, `src/things/game-clock/live.ts`).
- The `record` field is fixed at registration, and unapproved rights throw (`src/things/audio-system/index.ts`, `src/things/audio-mix-and-priorities/policy.ts`).
- The mixer does not stop code-built sounds when a licence is withdrawn (`audio-system/index.ts`).
- `YardLife.working` needed the player's elapsed time, a sampler that records nothing, and a way to reach `yardLife` (`src/yard-life.ts`, `src/main.ts`, `src/things/environment-state/service.ts`).
- The second shovel stroke would have been silent (`src/things/sound-asset-pipeline/variations.ts`).
- A setup error stops every Thing (`src/things/feature-modules/index.ts`).
- `design/specs/ambience-residential-streets.md` sounds the same four mowers. Ownership is now stated, but that spec still has to skip them.
- A wall blocked the Wide 2 view (`src/things/audio-system/geometry.ts`).

**Medium**
- Captions need three edits, and `npm test` does not run that check (`tools/things/subtitles-and-captions/inventory.mjs`).
- Decoding reserves about double memory (`src/things/sound-asset-pipeline/`).
- Added a `starting` event, a `joined` flag and `machineQA.halt`.
- Rewrote checks 1–5 and 16–19. The crowded-street swap test was unfair, and only 1,067 of 1,570 homes are inside the playable edge.
- Loudness is measured per take set (`src/things/sound-asset-pipeline/`).
- Performance limits are now marked as chosen and never timed.

**Low**
- Homes reach 1,548 m from the origin, not 1,487 m (`public/assets/campus.json`).
- Camera heights are absolute.
- "Pavement" was asphalt.
- "Five states" is four.
- Corrected the exposure test row (`src/things/exposure-and-tonemapping/qa.ts`).

**NEEDS A RUNNING GAME**
- Mower model and clip load times.
- Whether trees or hedges hide the mower from A, or the bench posts from P and Wide 2.
- Whether window glass changes the wall strengths.
- Real update, ranking and tracing cost.
- Whether stills match with the service halted.
- How every machine sounds.
