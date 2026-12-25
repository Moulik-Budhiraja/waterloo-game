The checker passed ("Spec ready: 5 milestones") at 9,986 words. All 24 acceptance checks and all 5 milestones remain. I edited only `design/specs/crowd-walla.md`. Everything was traced in code or computed by script, not run in the game.

**Serious**
- The 68 recordings must ship as 608 files of 4 s each (`src/things/sound-asset-pipeline/scopes.ts`).
- Adding any row to the pending manifest silences the whole game, so candidates stay outside `public` (`sound-asset-pipeline/index.ts`).
- `forBody` finds only drawn bodies. Languages now come from `resolve` and `get` (`resident-model/index.ts`).
- No real voice line can start, because the voice index is empty. Check 6 is rewritten (`voice-pipeline/index.json`).
- The voice budget belongs to `audio-mix-and-priorities`, now in `requires`.
- A throw in `setup` stops the map, so the spec now has a rule to catch it (`feature-modules/index.ts`).
- A silenced loop cannot restart its old programme (`programme.ts`).
- The campus record has no reverberation time (`ambience-campus-interiors.md`).

**Medium**
- Live people include pavement walkers when indoors and shop customers when outdoors (`src/crowd.ts`).
- The memory total missed campus room changes. It is now 30,440,000 bytes, provided losing talk beds release their leases.
- The distant festival gain cap was wrong.
- `gathering` now rejects bad input, `drive` cannot throw in its owner's update, and listeners are isolated.
- Added a `boundary` hook, because no city boundary loads at runtime.
- A caption tool throws on new sources (`inventory.mjs`).
- `audioQA.reset()` wipes fixtures (`src/main.ts`).
- Check 18 now uses a line from B with no water, walls or buildings on it.
- Group members are numeric IDs.

**Low**
- Lecture talk fades over 20 s.
- No world seed exists, so fixed seeds are used.
- Washes need their own panner.
- The campus weight threshold, room area source and swap order are now stated.
- Serbian and Romanian come only from draws.

**NEEDS A RUNNING GAME**
- Which people are live at Mudie's (D), and wall losses there.
- Record and frame time on Ralph.
- Peak memory while chunks decode.
- Game code growth from 608 manifest rows, measured by a build.
- Loudness balance, fades and whether murmur is unintelligible, judged by ear.

The director, campus interiors and population items have no code yet. Group checks also depend on the director's QA page. Shipping needs reviewed rights for the five core files.
