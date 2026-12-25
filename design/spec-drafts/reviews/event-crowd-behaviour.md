The checker passes ("Spec ready: 6 milestones") and `design\specs\event-crowd-behaviour.md` is 9,987 words. All 23 checks and 6 milestones remain. Everything was traced in code; nothing was run.

**Serious**
- Real events get almost no crowd: 998 of 1,000 households have no home, and ticketed sessions lack tickets (`population.json`, `events-calendar/attendance.ts`, `thing.ts`).
- `present` facts never clear, and everyone arrives at `open` and leaves at `close` (`events-calendar/operations.ts`).
- Ezra Avenue has no traffic lane (`campus.json`).
- Cars would drive through event bodies (`src/traffic.ts`).
- Chant voices cannot play, because the pack has 0 takes (`voice-pipeline/index.json`, `consumers.ts`).
- The game has no police units (`offscreen-city-simulation/index.ts`).
- Ezra's advance closure never fires (St. Patrick's session has no links).
- `separateContacts` would push a standing player (`src/crowd.ts`), breaking check 5.
- One `setup` throw stops every feature and the map (feature host).
- Check 4's far point was too near (`camera.ts`). Check 18 could not survive a reload. Check 19 was set after the ceremony closed.

**Medium**
- Profiles now match by series first (calendar data).
- `intoxication-states.md` exists; its `strength` is now used.
- Warnings need a 160 m range to be understood at 80 m (`perception`).
- Navigation patches replace each other (`navigation/index.ts`).
- Clap, film and cheer clips do not exist (`gestures.ts`).
- Performance limits are labelled chosen, with a baseline required first (`performance-budget`).
- Peaks and hours corrected for Canada Day and the parade (calendar data).

**Low**
- Line advance is 1,115 s, not 1,120 s (arithmetic).
- Overhead view covers 94.2 m, not 95.7 m (`ground.bin`).
- Move-in slots are 47 or 46 people (arithmetic).

I shortened background prose and worked arithmetic to fit the limit. The Ezra ground-area counts (3,020, 2,476, 11,302 and 4,169 m²) were not rechecked.

**NEEDS A RUNNING GAME**
- How many residents gain homes at runtime.
- Whether the tree 7.8 m from camera W blocks its view.
- Whether the player keeps 0.8 m/s in a dense crowd and stays still at F.
- Update time, memory and frame cost at 20,000 people.
- The cost of each perception `emit`.
- How the crowd, chants, climbs and police line look and sound.
