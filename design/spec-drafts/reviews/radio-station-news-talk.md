The draft is corrected in place. `node tools/world/spec.mjs` passes: "Spec ready: 6 milestones". It is now **9,978 words**, with all 24 checks, 6 milestones and the hooks kept. I only traced code and ran node scripts; nothing was run in the game.

**Serious**
- **Station case mapping was wrong.** `contact` is a witness seeing a shove, taking the bag makes no report, and `correction` withdraws nothing. The old check 16 expected an impossible theft and stood on the owner; I rewrote it (`src/response.ts`, `tests/custody-play.mjs`).
- **Report times are seconds of play, not dates** (`src/response.ts`).
- **Cancelled events leave the calendar's `list`,** so that news could never air (`src/things/events-calendar/index.ts`).
- **`forecast()` covers only thunderstorms, and future temperatures are flat normals.** The draft now samples `effectiveAt` and uses `curve` (`src/things/weather-system/index.ts`, `src/things/temperature-and-comfort/index.ts`).
- **Choosing Snow in settings caused a false 44 cm storm** (`src/things/weather-system/index.ts`).
- **News stopped whenever the game clock held.** It now follows broadcast time (`design/specs/radio-broadcast-system.md`).
- **"0 bytes at start-up" was false.** About 10,800 asset rows (8.2 MB) would join the main script, so an add-on manifest is now required (`src/things/sound-asset-pipeline/index.ts`).

**Medium**
- No traffic line is needed in `main.ts` (`src/things/navigation/thing.ts`).
- Bulletin memory is 3,072,000 bytes, not 1,536,000. This is arithmetic.
- The closure check now uses Open Streets on 13 June 2026, reopening at 19:30. Eight links are six streets (events-calendar).
- Only the whole set of features restarts, and a `setup` error stops everything (`src/things/feature-modules/index.ts`).
- Category `meeting` includes concerts (`src/things/events-calendar/catalogue.ts`).
- Offers now keep only known clip keys. A save that `accepts` refuses blocks new saves (`src/things/feature-modules/storage.ts`).
- The `outlook` control and check 14 were incomplete.

**Low**
- Added `navigation` and `temperature-and-comfort` to the required list.
- Stated the MP3 size (`design/specs/sound-asset-pipeline.md`).
- Cut wording to stay under the limit.

**NEEDS A RUNNING GAME**
- Slow-road limits (0.50, 0.75, eight cars) with real traffic and red lights.
- Check 16 played through to custody, then reloaded.
- Compose, sampling and frame times, and actual memory.
- Whether clips load within 10 s.
- Add-on manifest load and lookup time.
- AM band, pauses, joins and voices, by ear.
- Wide views and captions.

**Still open:** radio-broadcast-system has no code and must be built first. `adopt` for the sound pipeline is only proposed, in the country station's draft.
