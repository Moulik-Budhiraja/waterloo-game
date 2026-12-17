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

## Not confirmed

No dated photo of the current Porter unit was found. The model, colours, screen text, pad outline, label size, scanner housing size and printer position are inferred. The red bulkhead and round shelves in the desk photos are not modelled.

## Useful elsewhere

- Measure reach from a ray that hits the room mesh. The unit stands on a corner between two flat counter sections, which sticks out 11 mm past the flat next to it. A single desk radius hid a 653.4 mm reach.
- Take a button's centre from its own corners. A fixed height above a tilted panel's lowest point lands off centre. Its slab shares a mesh with the prompt text, so the test splits loose pieces first.
- A flat decal on a curved part floats at its centre. `decal()` in `tools/self-check.py` puts a row of vertices at every ring of the arm, so the label follows it.
- The `display` prop's foot is 18 mm above its origin. Place it 18 mm below the surface or it hovers.
- `tools/build.mjs` can hang on the host when run from a task folder, with esbuild blocked opening a parent folder under Library.
