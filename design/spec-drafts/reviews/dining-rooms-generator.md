The checker passes ("Spec ready: 6 milestones"). The draft is now 9,989 words, with all 24 checks and 6 milestones kept. Only `design\specs\dining-rooms-generator.md` was edited, and no check was run in the game.

Paths below are under the project folder.

**Serious**
- Unbuilt features cannot be "resolved optionally". A missing requirement or setup error stops every feature: `src\things\feature-modules\index.ts`.
- Carrying four settings as loose pieces is impossible. Each hand holds one unit, so it is now one setting per trip: `src\things\inventory-and-ownership\graph.ts`.
- The test bay has no player collision, so mounts now add their own: `src\things\interior-shell-kit\qa.ts`.
- `walk.go` lands on the ground, below the slab. Checks now use a planned `stand` call: `src\main.ts`.
- Check 13 contradicted the interruption rule, and check 14's held plate would have returned on reload (the draft's own rules).
- Check 9 expected a refusal in D1, which has room. It now uses a smaller room.

**Medium**
- The clock setter cannot set a date: `src\weather.ts`. Timed keys now use harness cases: `src\things\capture-harness\`.
- Shared dinner assumed wake times within 60 minutes: `design\specs\daily-routine-planner.md`.
- `setDishes` replaces the whole pile: `design\specs\kitchens-generator.md`.
- View C stood inside the D5 counter, so I added view CI.
- Live detail selection covers only the Arts court: `src\things\level-of-detail\`, `court.ts`.
- Audits and real-address checks now state that no generated interiors exist.

**Low**
- Camera height is 7.512 m and the view is 56°: `src\camera.ts`.
- `kitchenette()` is not in `src\home-life.ts`, and two residence dining files were missing.
- Seat priority is 120: `design\specs\furniture-interactions.md`.
- Glazed-front arguments: `design\specs\interior-finish-palettes.md`.
- Condition comes from `get(block)`: `design\specs\student-lodging-houses.md`.

Cabinet, solo-diner, year and ladder figures all reproduced.

**Still open in the spec:** the kitchens draft needs a call to issue single settings, and its stool overhang rule conflicts with a 400 mm seat.

**NEEDS A RUNNING GAME**
- Whether each view is unobstructed, including cabinet glass in view I
- Player collision and `stand` on the raised slab
- Hand, door and piece timing within one frame
- Envelope legibility at 0.60 m
- Reduced-detail pixel matches and switching
- Frame time, draws, memory, planning time and download size
- Save and reload behaviour
