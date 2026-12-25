**Checker:** passed (`Spec ready: 5 milestones`). **Word count:** 9,984. All 21 checks, 5 milestones, every edge case and every hook remain. I edited only the spec and did not run the game.

**Serious**
- RCH 101 students are `seated`, so the lecture used normal ringer mode: `src/raked.ts`, `src/coutts-halls.ts`
- Perception events fill hearers' memories, permanently with actor `player`: `src/things/perception/accounts.ts`, `src/things/resident-model/index.ts`
- The shared panel would click during talk and on laptops: `src/connections.ts`, `src/things/phone-network-and-numbers/live.ts`
- A pinned clock stops outside calls and trains: `src/things/game-clock/live.ts`, `src/ion.ts`
- A left phone cannot ring or get messages: `src/things/phone-network-and-numbers/carrier.ts`, `src/things/messaging-backend/thing.ts`
- A setup error stops every feature: `src/things/feature-modules/index.ts`
- Vibrate mode was silent until milestone 2: the draft itself

**Medium**
- Tables and screens block hearing: `src/things/perception/scene.ts`
- Inventory paths hold IDs, not kinds: `src/things/inventory-and-ownership/graph.ts`
- Looping sounds survive travel: `src/things/audio-system/index.ts`
- Captions need `textKey` and a shared `eventId`: `src/things/subtitles-and-captions/index.ts`
- Refused saves are silently ignored later: `src/things/feature-modules/storage.ts`
- Residents have no power state: `src/things/phone-network-and-numbers/carrier.ts`
- Rebuilding the panel drops keyboard focus: `src/connections.ts`
- Generator rows share one owner and version: `tools/things/sound-asset-pipeline/migration.mjs`
- The capture recorder cannot run these checks, so their setup is rewritten: `tools/things/capture-harness/run.mjs`

**Low**
- Blink and Latch had the same note steps: script over the scores
- Sound starts off: `src/sound.ts`
- Effects drop to 0.6 with the panel open: `src/things/audio-mix-and-priorities/index.ts`
- Left-phone position is the drawn desk phone: `src/device-services.ts`
- Crowd rows refresh about every 0.23 s: `src/crowd.ts`

**NEEDS A RUNNING GAME**
- Time per `perception.emit`, per frame and per render slice
- Loudness, annoyance and whether a tone resembles a known product
- Whether a muffled bag sounds like a bag
- Boarding a train and the sound staying with a rider
- Panel focus and caption display in the browser
- Audio resuming at the right point after pause, mute and travel
