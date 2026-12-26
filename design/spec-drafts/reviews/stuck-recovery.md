The spec checker passes on `design/specs/stuck-recovery.md`. It has 9,896 words, and all 19 checks and 4 milestones are kept. I re-traced the Field F and bike cage numbers in Node with real ground sheets. Nothing was run in the game.

**Serious**
- A rescue's commit frame skipped the drawing and camera, so the jump would show (`controller.ts`, `main.ts`).
- The hooks missed the isolated branch that Field F uses (`main.ts`).
- Test boxes in checks 3, 4, 6 and 14 would be refused for cutting into sloping ground. All boxes are now 0.10 m higher (`physics-and-ragdoll/service.ts`).
- The last-resort `go()` closes the phone and changes police state and items. It is replaced by a load-only `recall` (`main.ts`).
- The common setup could not work. It now follows `player-controller/check.mjs`.
- The climbable box in check 9 had no ledge (`physics.ts`).
- The NaN test in check 4 never reached the controller (`main.ts`).
- `phys.exits` holds passage portals, not doors (`links.ts`).

**Medium**
- Check 8 needed old pens removed first. Its rescue positions are now computed (`service.ts`).
- Check 15 assumed a lock that traps the player inside, which doesn't exist (`repairs.ts`).
- `pac-pad` is refused before dispatch, so check 10 uses `dock-rail` (course `README.md`).
- Canvas pictures can't show the black layer (`qa.ts`).
- Pausing and the black-layer timer needed separate runs (`main.ts`, `browser.mjs`).
- `readCourseFailure` lives only in one process's memory (`compare.mjs`).
- Damaged saves stay protected and block later writes (`save-state/store.ts`).
- Leaving open ground takes 54 updates, not 72 (Node trace).
- The slowest pocket takes 12.0 s, not 11.7 s (recomputed).
- Query cost near the cage was understated (Node trace).

**Low**
- Added the missing `teleport` callers (`physics.ts`, `falls.ts`, `cars.ts`).
- The bike cage is confirmed as truly closed (`bike-cage.ts`).
- The camera is `ctx.city.cam` (`main.ts`).
- Shallow overlaps do send a `repair` event (`controller.ts`).

**NEEDS A RUNNING GAME**
- Query time in furnished rooms, beside the cage and in traffic
- `rooms.load` time at full black, and check 19's three time limits
- Whether the step and blink look right, including shoes and camera
- Whether check 13's camera view is clear once models load
- MC results in checks 10 and 15, including chair and lift
- `recall` loading the Arts Quad during check 8
- Course results before and after this item
- False alarms in the two-hour play
