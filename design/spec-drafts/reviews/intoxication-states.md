The checker passed on `design\specs\intoxication-states.md`. It is 9,996 words, with all 24 checks and 6 milestones kept. I edited no other file, and everything below was traced in code, not run.

**Serious**
- Resident identity: a crowd number is only an alias. Kiran draws 0.1797 for never drinking, not 0.0961 (`src/things/resident-model/sources.ts`).
- Test time: a pin moves the displayed clock, not the `game-clock` service (`src/things/game-clock/live.ts`). Cases now use the harness's `when` and `seed` (`tools/things/capture-harness/run.mjs`).
- Real drinks: only the player drinks today, and a dose's `grams` is the drink's mass, not alcohol (`src/things/food-and-drink-items/state.ts`, `thing.ts`).
- Lectures: the timetable release is not ready, and the room registry has no revision (`src/things/uw-course-timetable/release.ts`, `public/assets/things/campus-room-registry/release.json`). A fixed list of MC 2065 and MC 2066 replaces them.
- Startup: one failing feature stops them all (`src/things/feature-modules`).
- Nora has no crowd hook and cannot be greeted at a hand-set time (`src/neighbours.ts`).
- Performance: the harness replaces `performance.now`, so check 23 uses an ordinary page.

**Medium**
- Same-token or occupied-joint layers are refused, so moods must share one trunk layer (`src/things/character-animation/layers.ts`).
- Touch lurches now start at 0.72 m, because contact stops at 0.69 m (`src/crowd.ts`).
- Fight points apply only to blows (`src/encounters.ts`).
- "What are you up to?" needs trust of 0 or more (`src/connections.ts`).
- People beyond the crowd limit need their own hook (`src/things/level-of-detail/residents.ts`).
- One invalid saved dose no longer blocks the whole record (`src/things/feature-modules`).

**Low**
- The 15:00 hangover value is 0.223.
- Night shifts run past 1,440 minutes.
- Molly Bloom's is a `retail` block and the Huether a `hotel` (`public/assets/campus.json`).
- The affected test list and test-control names are corrected.
- The 0.20 ms budget is labelled chosen and not timed.

**NEEDS A RUNNING GAME**
- Night and 09:00 views at the test places.
- Whether MC 2065 or MC 2066 has a seated person with a free hand.
- Whether any walker route passes close enough to a wall and a traffic lane for check 9.
- How many walker routes pass within 120 m of the bars and residences.
- Clear camera views at 25 and 44 m.
- How the sway, lurch and hangover motion looks.
- CPU cost, and the size and write time of a full dose store.
