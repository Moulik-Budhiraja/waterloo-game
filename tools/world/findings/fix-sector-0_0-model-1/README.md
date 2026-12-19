# Dana Porter self-check and circulation desk

Built December 17, 2026. Run `blender -b --factory-startup --python-exit-code 1 -P tools/self-check.py` to rebuild `public/assets/self-check.glb`. `node --test tests/self-check.test.mjs` checks size, placement, contacts and the counter.

## Sources

- [3M SelfCheck owner's manual, 2010](https://archive.org/download/manualzilla-id-5760682/5760682.pdf). Page 13 gives the arm, monitor and laser label. Page 21 gives 404 x 246 x 668 mm for the stand and 159 x 216 x 149 mm for the printer. Page 23 item 3 puts the barcode scanner behind the monitor, aimed at the pad.
- [Library FAQ, updated October 2, 2026](https://libanswers.uwaterloo.ca/UsetheLibraryandServices/faq/40281). Self-check at the elevator end of the desk.
- [Porter desk, October 27, 2008](https://bulletin.uwaterloo.ca/2008/oct/27mo.html) and an archived library photo (archived July 31, 2023, capture date unknown). One continuous dark counter.
- [RFID project log](https://web.archive.org/web/20121217162326/http://www.lib.uwaterloo.ca/staff/isig/progress.html). 3M units installed at Porter on September 14, 2006.

## Placement

The unit sits on the joint between the tenth and eleventh curved sections, 125 mm forward of the slab centre. Porter's straight counter and its curve both top out at 1.154 m. The curve is twelve flat sections, so its corners lie 10.5 mm outside the nominal 4.88 m radius. The straight run lines up with that corner.

Assumed seated reach to the Start, Done and Finish buttons is 644.7 mm, under the game's 650 mm target. It runs from a shoulder 1.04 m up and 206 mm out from the counter edge to the centre of the button face. This is a game assumption, not an accessibility certification. The buttons are about 1.55 m above the floor, which is high for a seated user. The manual fixes the stand height and the counter height is an estimate.

The level 2 lifts carry only the shared wall sign. A second hanging "Elevators" board used to cover it from the lobby.

## Lights at the lift shaft

The ceiling grid put 17 fixtures into the stone shaft across the eight public floors, 16 through the front and one through the back on level 6. All 16 front ones now sit at x -4.69, 103 mm clear of the stone. The level 6 one behind the shaft is gone, because the gap there is too narrow for it. The other fixtures did not move. `tests/porter.test.mjs` reads the housings, glowing strips and shaft from the room mesh.

The roof slab over level 10 hung below that floor's ceiling and hid the panels. It is now 20 mm thick with the same top surface.

All 985 Porter strips (975 since the lounge was rebuilt) used to hang 54.5 mm below the ceiling, because the shared strip sets its housing for a lower mount. `src/porter-lights.ts` now puts every housing on the panels. The shared strip and its defaults are unchanged, so other buildings still have the gap.

103 of those 985 lights also ran through a partition or door header (137 light and wall pairs, since one light can cross several walls). Each slid to the nearest clear spot on the same side, 1.15 m at most, and none was removed. The level 1 strip at (-5.655, 6.5885) now sits at (-5.655, 7.1885), past the end of its wall. The level 3 doorway at (14.34, -6.81) is too small for a full strip and has a short turned one. `tests/porter.test.mjs` casts rays from both ends and the centre of every housing to the ceiling triangles.

The light maps for all eight floors were baked again. Every fixture still has light on the floor beneath it.

The [June 2025 photo in the library's annual report](https://experience.uwaterloo.ca/libraries-annual-report-2025) shows long recessed bands over the lounge next to the lifts. It does not show the ceiling at the lift doors.

The [October 2008 desk photo](https://bulletin.uwaterloo.ca/2008/oct/27mo.html) shows wide recessed panels, not surface strips. The lights in front of the lifts are inferred.

## Signs at the lifts

The shared floor indicator stood 9 mm off the wall and Porter's middle board 19 mm. Both now run 10 mm into the stone, and their front faces have not moved. The indicator change is in `src/room.ts`, so every building with the shared lift gets it. `tests/porter.test.mjs` measures the gap from triangles at nine points on each sign, on all eight floors, and at a single lift (E2) and two offset lifts (M3).

## Level 2 lounge

`src/porter-lounge.ts` holds the floor, ceiling, mural and seating.

- Camera of the [lobby photo](https://uwaterloo.ca/lib/about/policies-and-guidelines/bookable-spaces-libraries): room position (0, 7.1), eye 1.37 m, focal length 996 px at 1600 px wide. The far wall and the lift corner land within a few pixels of the photo.
- Read from the photo: mural 7.7 by 1.85 m on the north wall, centred, with a screen of about 1.8 m. Three light bands running north to south. Downlights at 4.85 m either side, 2 m apart. Three front tables with ten chairs.
- The side ceiling is 3.28 m in the game and about 3.0 to 3.2 m in the photo. It has to clear the lift sign and the strips in front of the doors.
- Inferred: the three rear tables and their ten chairs, the southern pair of downlights, the planks south of z 4.9, and where the lowered ceiling ends. The photo shows it past z 4.5, which is where the game stops it. The October 2008 desk photo supports planks along the desk.
- Left out: the water fountains, wall signs, the dark kiosk by the west column, bookshelf, and the dark floor strip along the walls.
- The mural panel is plain flowing lines. Do not copy the artist's figures.
- Ten ceiling strips over the lounge gave way to the bands and downlights, so Porter has 975.

## Camera under the lounge ceiling

The indoor camera used the ceiling over the player for every point of its arm. Walking south out of the lounge with the view raised, the player was already under the 4.143 m ceiling while the lens was still under the lounge, so it rose 247 mm into the centre light recess and 266 mm into the west one.

A room can now set `soffits`. The camera then reads `headroom` over each arm sample and over the shifted lens. Only Porter level 2 sets it. Other buildings keep the ceiling over the player. Leaving the room, changing floor or entering a passage clears it. `tests/porter.test.mjs` walks both directions at 30 and 60 frames a second and compares the lens and the line to the player's head with the ceiling on every frame.

The three light recesses were open above their lit panels for 65.5 mm at the mural wall and 10 mm at the south face. Each now has an end cap at the wall, and the south backing reaches the face. The same test file casts 336 upward rays at the drawn triangles.

## Not confirmed

No dated photo of the current Porter unit was found. The model, colours, screen text, pad outline, label size, scanner housing size and printer position are inferred. The red bulkhead and round shelves in the desk photos are not modelled.

## Useful elsewhere

- A lowered ceiling can push strip lights into a sign below. The level 2 strips first cut 206 mm into the lift sign.
- Keep the ends of a lit box inside the face that closes a recess, or a bright line shows through.
- Check `stripLight` against the ceiling. Its default height leaves 54.5 mm of air above the housing. Use `h - .0845` for flush contact.
- Run `node tools/lightmaps.mjs LIB` after moving a light, or the floor keeps the old bright patch.
- `lightGrid` only tests points along the centre line. Its housing adds 21 mm at each end and 51 mm each side, so widen any `skip` area by that much.
- Exterior roof slabs can hide a top floor's ceiling. Cast a ray up from that floor through the building skin.
- Measure reach from a ray that hits the room mesh. The unit stands on a corner between two flat counter sections, which sticks out 11 mm past the flat next to it. A single desk radius hid a 653.4 mm reach.
- Take a button's centre from its own corners. A fixed height above a tilted panel's lowest point lands off centre. Its slab shares a mesh with the prompt text, so the test splits loose pieces first.
- A flat decal on a curved part floats at its centre. `decal()` in `tools/self-check.py` puts a row of vertices at every ring of the arm, so the label follows it.
- The `display` prop's foot is 18 mm above its origin. Place it 18 mm below the surface or it hovers.
- A ceiling that changes height within one floor needs `r.soffits=true`, or a raised camera behind a player who has just left the low part rises into it.
- A single-sided closing face needs its backing box to reach it. A 10 mm gap behind the lounge's south face let an upward ray through.
- `tools/build.mjs` can hang on the host when run from a task folder, with esbuild blocked opening a parent folder under Library.
