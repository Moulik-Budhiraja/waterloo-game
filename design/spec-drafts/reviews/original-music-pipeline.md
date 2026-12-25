The draft is corrected in place and the spec checker passes: "Spec ready: 5 milestones". It is 9,997 words, with all 16 checks and 5 milestones kept. I shortened some wording to stay under the limit. Everything was traced in code; nothing was run or seen in the game.

File: `design\specs\original-music-pipeline.md`

**Serious**
- Release builds are refused today, so checks now use view builds (`tools/build.mjs`, `catalogue.mjs`).
- Pausing, lost focus or no speaker click silences all music, so pause-menu music needs another item's change (`src/main.ts`, `src/sound.ts`).
- A failed setup stops every feature, so the index now loads after startup (`feature-modules/index.ts`).
- Audio cannot be prepared until sound is on, so the test setup was rewritten (`sound-asset-pipeline/index.ts`, `tools/things/audio-system/check.mjs`).
- Music files are refused on the radio bus (`audio-mix-and-priorities/policy.ts`).
- Peak memory was missing; one cue with its sting needs 13,900,800 bytes (`store.ts`).
- 64 leases could not fit in the audio pool, so check 7 uses page holds (`leases.ts`).
- The mixer reuses instruments after stopping them, and `programme()` cannot play cues (`audio-system/index.ts`, `programme.ts`).

**Medium**
- The index holds 733 records, not 787 (the draft's own plan).
- Thirty tracks may not fill both radio pools (`radio-broadcast-system.md`).
- The server route must not fall through to static files, and a plain `../` tests nothing (`tools/server.mjs`).
- The captions inventory refuses the new player and its files (`inventory.mjs`).
- Score rights still required session, performer and https fields (`rights.mjs`).
- Fixtures now survive reload, and the index is built before esbuild (`tools/build.mjs`).
- The capture harness cannot judge sound or speed (`capture-harness/browser.mjs`).

**Low**
- Playable pianos already exist (`src/west-music.ts`, `src/health-cafe.ts`).
- `public` is 236.5 MB, manifest rows are 696 to 737 bytes, and the plan has about 42,521 chunks.
- Two existing tests were missing from the list (`tests/`).
- The audio device may not run at 48 kHz (`src/sound.ts`).

**NEEDS A RUNNING GAME**
- Whether two loads at a time keep up with two crossing cues
- Real peak decode memory, including MP3 padding
- Loop seams on a device not running at 48 kHz
- Whether 0.98 and −50 dBFS suit real encodes
- Offline render suspension in Chrome
- `query`, `get` and `position` timing, and page heap size
- Paired pictures at O and P
- The feel of fades and exits, and the two-person listening
