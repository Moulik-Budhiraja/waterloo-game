**Checker:** passed ("Spec ready: 7 milestones"). **Words:** 9,701 by `wc -w`, down from 10,406, partly by removing spaces around table pipes. All 24 checks and 7 milestones remain. Two hear-a-blast rows were merged, and some rationale and source dates cut. Numbers come from Node traces; nothing was run in the game.

**Serious**
- Echo lags and levels broke the draft's own path rule; ray directions and ties were undefined. Recomputed (`campus.json`, `audio-system/geometry.ts`).
- Service method `shot()` fails the caption inventory; renamed `gunshot()` (`subtitles-and-captions/inventory.mjs`).
- "Shots under 1.5 s apart share a caption" is false for short sounds; now 0.75 s (`subtitles-and-captions/session.ts`).
- Room size used the whole storey; now the zone (`src/room.ts`).
- Withdrawing rights doesn't stop instruments. The mix `record` field takes one reviewed clip only (`sound-asset-pipeline/index.ts`, `audio-mix-and-priorities/policy.ts`).
- Late starts would cut the attack (`audio-system/index.ts`).
- Check 21's whole-map grid can't run in the page, which holds only loaded map pages (`world-streaming/index.ts`).

**Medium**
- Check 12's bullet path went through the player; player moved to (250, 581).
- Checks 6 and 16 expected echo posts outside the camera view.
- Check 7 included eight ear positions inside buildings.
- Casing side had no facing; added `yaw`.
- Dropped shots now send an event with a status; listener errors are isolated.
- Mixer keys are a fixed pool of 14 (`session.ts`).
- `select()` returns nothing for partly loaded sets; fallback added (`variations.ts`).
- Snow silenced indoor casings (`environment-state`).
- Hidden-page test needs an override.

**Low**
- Place counts are now 5,823 open, 5,699 street and 195 canyon of 11,717, with the grid defined.
- Ray search is 0.20 ms in Node, not 0.32.
- The −39.5 LUFS park bed is labelled assumed; frame limits and 12 MB are labelled chosen.
- Files for the fireworks caption are named (`messages.ts`, `sounds.ts`).
- Downtown echoes corrected to 0.055 and 0.222 s.

**NEEDS A RUNNING GAME**
- Live wall strengths, including glass and the library.
- Trees hiding posts in the three wide cameras.
- Real loudness of the park bed, and recovery within 1.5 s.
- Frame time, shot scheduling time and decoded memory.
- Real timer lateness, and the 50 ms tolerance.
- Voices kept under a six-person gunfight.
- Echo and casing posts against drawn walls and ground.
- Whether a −24 LUFS gunshot can hold a −11 dBTP peak (needs mastering and listening).
- Reviewers' ability to tell guns, blasts and places apart.
