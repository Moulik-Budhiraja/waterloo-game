**Checker:** passes ("Spec ready: 5 milestones"). **Words:** 9,997. All 22 checks, every edge case, every milestone and every hook is kept or replaced. Only the spec was edited. Rooms, distances and muffling were computed in Node, not seen in the game.

**Serious**
- It claimed a failed start leaves residences unchanged. A `setup` error stops the whole game: `feature-modules/index.ts`, `main.ts`.
- `requires` listed three unbuilt items, which stops the host: `feature-modules/index.ts`.
- Clock-timed machines never finish while the time is fixed. Runs now count played time: `game-clock/live.ts`.
- `advance()` could not work as described: `game-clock/live.ts`, `capture-harness/browser.mjs`.
- Camera yaws for A, B, C, E and F faced away: `camera.ts`, `physics.ts`.
- Tap and television points sat inside shapes that muffle them to a quarter: `audio-system/geometry.ts`, `west-grebel-lobby.ts`, `west-tv.ts`.
- Dryers keep turning when the player changes floor, so check 4 was wrong: `interiors.ts`.

**Medium**
- B is outside the dryer prompt's reach: `west-laundry.ts`.
- C's wide camera was above the ceiling: room build.
- Through-wall points could sit inside thick walls. They are now 0.20 m out: `room.ts`.
- Missed content: seven front-loading washers, unnamed fridge and microwave shapes, the silent RSH party, and the sink's hours and 15 m limit: `west-jerome-residence.ts`, `west-grebel-lobby.ts`, `home-life.ts`.
- `update` is skipped on snaps, and each source change recomputes every voice: `main.ts`, `audio-system/index.ts`.
- Captions need text keys and a new inventory branch: `subtitles-and-captions/inventory.mjs`.
- Pipeline scopes and single-use loops: `sound-asset-pipeline`.
- The radio receiver has no filter, so music cannot use `through`: `radio-broadcast-system.md`.

**Low**
- 346 is all public floors, not residence floors: `levels.ts`.
- Room tone, tank refill time, ice slots and some rounding: `ambience-campus-interiors.md`, `furniture-interactions.md`.
- The temperature curve ignores pins: `temperature-and-comfort/curve.ts`.
- To fit the limit, I cut one unused reference and shortened prose and tables.

**NEEDS A RUNNING GAME**
- Whether audio starts and runs under the capture harness.
- What each normal and wide view shows, including whether the source lands on the drawn machine.
- Whether both Renison microwave prompts are offered at C.
- When a residence room unloads after the player walks out.
- Evaluation time, `batchLevels` cost and peak decoded memory.
- How the recordings and gains sound.
