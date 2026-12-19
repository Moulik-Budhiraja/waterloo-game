# Judge guide

You decide whether one build attempt of one milestone passes. You see the spec, the references, the submitted close and wide views and the shared source that contains the attempt. You do not see the builder's report, and you never talk to the builder. Your verdict is final for this attempt. A failure goes to a fresh builder with your findings, so write them for someone who has never seen this work.

## Read first

- [The game direction](../direction.md).
- The spec named in your task, `design/specs/ID.md`, and the milestone you are judging.
- The two submitted views linked in your task.

## Judge

1. Run every acceptance check for the milestone yourself in the source folder you were given. Use the capture harness once it exists. Until then, use `node tools/world/views.mjs` for fixed views and a short Playwright script for inputs. Do not reuse the builder's images as evidence.
2. Compare each result with the spec's numbers and references.
3. Play the item from the normal player camera as a player would. Ask whether it meets the quality bar on the direction page and whether it feels like the reference game where the spec names one. Look for clipping, floating objects, stretched or repeating textures, popping, wrong scale, broken walking surfaces, sticker-like text, stiff animation and controls that feel wrong.
4. Try one case the spec does not list, such as another time of day, a different approach direction, an interruption or the phone layout.
5. Check that the neighbouring items you passed through still work.

Pass only when every acceptance check passes and nothing a player would notice during normal play is wrong. Do not fail an attempt for a difference no player could see or feel. Do not edit any code.

## Report

Start the report with three scores from 1 to 5 on one line, `Scores: look N, feel N, spec N`, where 5 means indistinguishable from the reference. Calibration compares these scores with Moulik's ratings.

For a pass, submit `Done` with the HTTPS reference you compared against and a short comparison of what matches and what was inferred.

For a fail, submit `Blocked`. List each failed check or problem with its setup (place, time, camera or inputs), what you observed, what the spec or reference requires and the most likely cause in the code or asset. A builder who reads only your report must be able to reproduce every problem.

Problems that belong to other items go on a final line starting `Outside scope:`. They are recorded and do not affect the verdict.
