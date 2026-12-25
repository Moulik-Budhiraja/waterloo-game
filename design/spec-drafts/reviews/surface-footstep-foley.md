**The checker passes** ("Spec ready: 8 milestones"). The spec is **9,983 words**, with all 29 checks and 8 milestones kept. Everything was traced in code; nothing was run.

**Serious**
- New recordings would break every build and stop sound enabling. Milestone 1 now fixes this and adds test buffers (`tools/build.mjs`, `src/things/sound-asset-pipeline/index.ts`).
- The hook sat in `Stage.foot`, which never runs with sound off. It moves to `Sound.tick` and `Sound.landing` (`src/sound.ts`).
- Resident phase and height do not exist yet at the camera skip. The hook now calculates them (`src/crowd.ts`).
- The ground fallback read PAVERS as metal and missed GRAVEL. It now follows the drawn part (`public/assets/campus.json`, `design/specs/ground-material-behaviour.md`).
- `ctx.footsteps` and the outfit service do not exist. Access rules, `useShoes` and safe setup replace them (`src/things/feature-modules/index.ts`).

**Medium**
- Harness setup now uses `when`, `seed`, camera angles and a 56° view (`tools/things/capture-harness/schema.mjs`).
- One-file take sets need their own slots, and files cannot end in digital silence (`tools/things/sound-asset-pipeline/catalogue.mjs`, `codecs.mjs`).
- A down also plays a landing (`src/things/jump-and-landing/flight.ts`, line 307).
- 138 of the 7,344 rows are not walkable, leaving 7,206 (`campus.json`).
- Spare memory could not hold one departing file. The total is now 14,668,800 bytes (the draft's own arithmetic).
- Checks 4, 6, 9, 11, 14–16, 23 and 26–29 were rewritten or made reproducible.

**Low**
- Added missing tests and lease-taking scripts (`tests/`, `tools/things/`).
- Corrected the captions inventory path (`tools/things/subtitles-and-captions/inventory.mjs`).
- Corrected the mixer role order (`src/things/audio-mix-and-priorities/`).
- Weather now comes from the existing foot receipt (`src/things/environment-state/local.ts`).

**NEEDS A RUNNING GAME**
- Whether trees or signs block the WIDE cameras, and whether each pose still looks right.
- How far the player can walk at LIBRARY.
- Drawn part and support height at each pose, including STEEL. These rest on `ground-material-behaviour.md`, because the painting script could not run here.
- Whether a hard stop from a run gives exactly one scuff.
- Whether the LAWN jump is graded soft.
- Current cost of `Sound.tick` and `Crowd.tick`, and shared sound memory in use at QUAD and LOT.
- Whether group voices match separate voices, and whether they keep their mixer slots.
- All listening results, which also need reviewed recordings and a person.

Spec: `design\specs\surface-footstep-foley.md`
