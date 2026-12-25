The checker passed ("Spec ready: 5 milestones") and the spec is 9,987 words. I edited only `design\specs\dense-crowd-movement.md`. Everything was traced in code or computed offline; nothing was run in the game.

**Serious**
- The navigation hook lacked the `next` result and tick. Turning it off would have jumped people up to 3 m, so I added a rejoin step (`src/things/navigation/thing.ts`).
- Navigation deletes the guidance record on arrival or cancel, so the person vanishes (same file).
- `nav.obstructed` replans the same route. I added a `reroute` hook (`src/things/navigation/index.ts`).
- The timetable release is not ready, so check 14 could not pass. It now uses the test timetable at MC 2065 (`src/things/uw-course-timetable/release.ts`, `qa.ts`).
- No proposed-contact service exists. Player contact now goes through `separateContacts` (`src/crowd.ts`, `src/main.ts`).
- Ordinary walking could trigger `bump`. The rule now uses the player's own speed.
- The gated door stretch is 1.85 m, not 1.2 m. I corrected the waiting places and check 9 (`src/things/navigation/rooms.ts`).
- A `setup` failure stops every feature and the map, so it is now separate from a runtime failure (feature host).

**Medium**
- Checks 1 to 16 now use capture-harness fields and its fixed 56° view. Check 17 runs outside it because the harness replaces `performance.now` (`tools/things/capture-harness/schema.mjs`, `src/things/capture-harness/browser.mjs`).
- Indoor sections have no real width, and side openings looked like walkway (`rooms.ts`).
- Door-handling also writes guidance positions (`src/things/door-handling/residents.ts`).
- Each plan starts a Web Worker, so plans are capped at 4 (chosen) (`index.ts`).
- Ambient strollers stay unmanaged, and conversation holds are now honoured (`src/crowd.ts`).
- `scope` records only in a measuring session, so budget control times itself (performance-budget).
- Checks 3, 8 and 10 were rewritten to fit current speeds and milestone order.

**Low**
- Corrected the `separateContacts` callers, player wall radius (0.29 m, `src/things/player-controller/cast.ts`), frame limits, visible-body cap, and Quad ground heights and clearance.

**NEEDS A RUNNING GAME**
- All frame-time and memory figures, and whether the tier counts fit 1.0 ms.
- Whether every pose and camera view is unobstructed, especially the new Lobby pose.
- Whether 51 people find clear places among MC 2065's furniture, and leave within 150 s.
- Crowd results outside the flat prototype, including the player at 1.93 m/s.
- Whether real handles connect along the hallway and through library door 1.
- How the motion looks, including foot sliding. The footage count also needs someone who can play video.
