The checker passed ("Spec ready: 5 milestones"). `design\specs\commercial-washrooms.md` is 9,994 words, with all 12 checks and 5 milestones kept. Everything was traced in code only. I shortened some prose to fit.

Paths below are under `src/`; `things/` is `src/things/`.

**Serious**
- Parts were given 10 to 100 CP; every part has 100. Damage table and check 9 redone (`things/damage-model/parts.ts`).
- Unbuilt services: naming one in `requires` stops the whole game. They now connect later, with interim behaviour stated (`things/feature-modules/index.ts`).
- Stalls cannot use `bind`, no 30° rest exists, and the lock policy has one slot (`things/door-handling/world.ts`, `mounts.ts`, `hinge.ts`).
- Stall door needs 910 mm, not 925 (`things/door-handling/`, `volumes()`).
- Check 4's observer stood outside the room, and standing eyes cannot see the feet (geometry; `things/perception/senses.ts`).
- Residents would see through stall leaves (`things/perception/scene.ts`).
- Asking for a key needs a new talk choice and a fixture worker (`connections.ts`, `crowd.ts`). Receipts name no branch (`things/food-and-drink-items/journal.ts`).
- Check 10 required washrooms that Zaika, Shinwa and Momoya lack (`shops-east.ts`, `public/assets/campus.json`).
- Check 12's closed-door case contradicted its clear front.

**Medium**
- Room widths omitted a 25 mm panel; dependent coordinates and flood figures recomputed.
- Sounds need explicit ranges, and dryer masking is new work (`things/perception/`).
- Resident visits now relieve the existing bladder need (`things/resident-model/index.ts`).
- Test clock, `/conditions` and calendar skipping corrected (`tools/things/interior-shell-kit/check.mjs`, `things/game-clock/`).
- No wide leaf or wall tile in the shell kit (`things/interior-shell-kit/`).
- No utensil grip (`things/held-props-and-grips/`).
- Hold and repeat-press rules aligned (`design/specs/furniture-interactions.md`).
- Unknown kinds are refused; events are sent after commits.

**Low**
- Omitted washrooms added (`park-gallery.ts`, `park-servery.ts`, `city-gallery-room.ts`), plus existing icons and room type.
- Reading date corrected; limits labelled chosen, not measured.

**NEEDS A RUNNING GAME**
- Whether the 3.70 m deep rooms, check 12's second room and check 10's shop bay fit the QA site without map objects intruding.
- Dry, clear ground 1.5 m west of the player's mark.
- What C, W, I and T actually show, including the men's urinals from W.
- Whether the 30° rest and stall closing look right in motion.
- Frame time, draws and memory, especially the live mirror.
- Detail-level pixel differences.
- How the dryer and other sounds are heard.
