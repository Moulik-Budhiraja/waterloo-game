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

Other Porter fixtures still pass through full-height partitions on every floor. They were there before and are not part of this task.

The [October 2008 desk photo](https://bulletin.uwaterloo.ca/2008/oct/27mo.html) shows wide recessed panels, not surface strips. The lights in front of the lifts are inferred.

## Not confirmed

No dated photo of the current Porter unit was found. The model, colours, screen text, pad outline, label size, scanner housing size and printer position are inferred. The red bulkhead and round shelves in the desk photos are not modelled.

## Useful elsewhere

- `lightGrid` only tests points along the centre line. Its housing adds 21 mm at each end and 51 mm each side, so widen any `skip` area by that much.
- Exterior roof slabs can hide a top floor's ceiling. Cast a ray up from that floor through the building skin.
- Measure reach from a ray that hits the room mesh. The unit stands on a corner between two flat counter sections, which sticks out 11 mm past the flat next to it. A single desk radius hid a 653.4 mm reach.
- Take a button's centre from its own corners. A fixed height above a tilted panel's lowest point lands off centre. Its slab shares a mesh with the prompt text, so the test splits loose pieces first.
- A flat decal on a curved part floats at its centre. `decal()` in `tools/self-check.py` puts a row of vertices at every ring of the arm, so the label follows it.
- The `display` prop's foot is 18 mm above its origin. Place it 18 mm below the surface or it hovers.
- `tools/build.mjs` can hang on the host when run from a task folder, with esbuild blocked opening a parent folder under Library.
