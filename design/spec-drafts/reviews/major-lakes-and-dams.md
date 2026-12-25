**The checker passed: "Spec ready: 6 milestones". The spec is 9,943 words, with all 23 checks and 6 milestones kept.** I traced it in code and read map and lidar data. No check was run in the game and no place was seen.

**Serious**
- Flow was constant within each month, but creeks interpolates between mid-months. Silver, Columbia, Laurel release, storm and sound numbers are recomputed (`creeks-and-streams.md`).
- "Pure" levels could not work with live rain. The spec now has a small saved record and a 120-hour rebuild (`weather-system/index.ts`).
- `now()` ignores pins and previews, and captures freeze the clock (`game-clock`, `capture-harness`).
- New recordings would silence the five core sounds, and `creek` can't be the fallback. Falls now use code-made sound (`sound-asset-pipeline/index.ts`).
- The new sheets would run inside solid stone, so notches must be cut. The storm sheet needs its own mesh (`park-weir.ts`, `park-spillway.test.mjs`).
- A `setup` throw stops every feature and the map (`feature-modules/index.ts`).
- A bed-page provider that waits would block the whole area from opening (`world-streaming/index.ts`).
- Check 9 faced the wrong way: yaw is 0.328, not 1.255 (lidar).

**Medium**
- A looping sound with a caption would keep it on screen, so there is now a separate one-shot cue (`subtitles-and-captions`).
- At 4 m full-gain range, the falls were quieter than the creek at M. It is now 8 m (`audio-system`, `sound.ts`).
- The harness refuses S, D and E, which now run only in the course (`schema.mjs`). The performance tool has only two fixed cases (`cases.mjs`).
- Columbia's bed had a 0.2 m lip at its edge, now ramped (draft formula).
- Reload assumed a saved player position, which doesn't exist (`shorelines-and-docks.md`).
- The bed volume checks ignored the shoreline strip (`shorelines-and-docks.md`).

**Low**
- The lowest deck is −4.705, not −4.663 (`park-lake-plan.ts`).
- Two crest logs already exist (`park-weir.ts`).
- W's ground is 4.05 (`ground.bin`). The forebay berm is outside play (`geo.ts`).
- Also corrected: the `submerged` caller (`audio-mix-and-priorities/thing.ts`), D's yaw, E's views and the storm colours.

**Not re-verified:** Columbia and reservoir areas and volumes, and web references. The three wishlist dependencies aren't built, so their names need rechecking.

**NEEDS A RUNNING GAME**
- How the falls, cut notches, mirror and mud look.
- Whether the code-made sound passes for water, and its balance with the creek.
- Step, rebuild and drawing cost, and memory. None are timed.
- Swimming at changing levels, and collision at the grate, bars and rails.
- Whether trees or other objects block the wide cameras or the berm view.

Only `design/specs/major-lakes-and-dams.md` was edited.
