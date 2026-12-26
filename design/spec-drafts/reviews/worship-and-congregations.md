I corrected the draft in place, and the checker passes ("Spec ready: 7 milestones"). It is now 9,990 words with all 22 checks and 7 milestones kept. Nothing was run in the game.

**Serious**
- Resident numbers clashed with shop staff, and Talk would show invented names (`city-state.ts`, `resident-model/sources.ts`).
- Most residents aren't loaded, only 2 of 1,000 households have a home position, and real services would average under two people (`population.json`, `resident-model`). Checks now load their own people.
- Places stay closed outside Sunday 9:00–11:00 without a second, routed binding (`landmark-register/operations.ts`).
- Perception reports no disturbances, and there is no player shout. The item now detects them itself (`perception/index.ts`).
- A setup error stops every feature and the map (`feature-modules/index.ts`).
- The chapel player position was inside a wall's collision margin, so I moved it (`west-grebel-chapel.ts`, room collision).
- Reload, replay and withheld-file checks can't run as harness cases (`capture-harness/browser.mjs`).
- St. Michael's has no interior today (`campus.json`), so inside pictures now have a fallback.

**Medium**
- The detail check allowed a colour difference of 1, but the draft's own mesh error gives about 43. The limit is now 48.
- The cost check used a script that runs only its own scenes (`performance-budget/run.mjs`).
- The prayer room holds 297, not 287 (`student-rooms.ts`).
- Struck people can't move indoors (`encounters.ts`), and a stopped service wasn't saved.
- Navigation deletes guidance on arrival and in fights (`navigation/thing.ts`).
- Two `requires` gaps are fixed: built services weren't listed, and features can't restart singly.

**Low**
- The live register lists 164 worship places, because it includes three cemeteries.
- St. John's Lutheran has different hours from the rest.
- Walkers use five bodies, not seven, so memory and draw limits fell (`crowd.ts`).
- The rules for counting exits and joining circles were unclear. Now they reproduce the expected counts.
- Nothing said who attends weekday services, so I added a chosen rule.
- The SLC camera was cramped, so I moved the player.

**NEEDS A RUNNING GAME**
- Whether the pictures from each position look right.
- Whether a mesh of 1,500 triangles can stay within 2 mm, and whether the 48 limit looks invisible.
- Frame time, memory and draw calls with 900 people.
- Whether custom poses applied after the crowd update look right.
- Sitting between two residents, given the 0.69 m push.
- Whether hiding the two chapel sitters works on screen.
