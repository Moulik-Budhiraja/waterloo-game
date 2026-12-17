# Dana Porter self-check and circulation desk

Built December 17, 2026. Run `blender -b --factory-startup --python-exit-code 1 -P tools/self-check.py` to rebuild `public/assets/self-check.glb`. `node --test tests/self-check.test.mjs` checks size, placement, contacts and the counter.

## Sources

- [3M SelfCheck owner's manual, 2010](https://archive.org/download/manualzilla-id-5760682/5760682.pdf). Page 13 gives the arm, monitor and laser label. Page 21 gives 404 x 246 x 668 mm for the stand and 159 x 216 x 149 mm for the printer. Page 23 item 3 puts the barcode scanner behind the monitor, aimed at the pad.
- [Library FAQ, updated October 2, 2026](https://libanswers.uwaterloo.ca/UsetheLibraryandServices/faq/40281). Self-check at the elevator end of the desk.
- [Porter desk, October 27, 2008](https://bulletin.uwaterloo.ca/2008/oct/27mo.html) and an archived library photo (archived July 31, 2023, capture date unknown). One continuous dark counter.
- [RFID project log](https://web.archive.org/web/20121217162326/http://www.lib.uwaterloo.ca/staff/isig/progress.html). 3M units installed at Porter on September 14, 2006.

## Placement

The unit sits on the joint between the tenth and eleventh curved sections, 125 mm forward of the slab centre. Porter's straight counter and its curve both top out at 1.154 m. The curve is twelve flat sections, so its corners lie 10.5 mm outside the nominal 4.88 m radius. The straight run lines up with that corner.

Seated reach to the Start button is about 650 mm. That assumes a shoulder 1.04 m up and 206 mm out from the counter edge. The button itself is about 1.56 m above the floor, which is high for a seated user. The manual fixes the stand height and the counter height is an estimate.

## Not confirmed

No dated photo of the current Porter unit was found. The model, colours, screen text, pad outline, label size, scanner housing size and printer position are inferred. The red bulkhead and round shelves in the desk photos are not modelled.

## Useful elsewhere

- A flat decal on a curved part floats at its centre. `decal()` in `tools/self-check.py` puts a row of vertices at every ring of the arm, so the label follows it.
- The `display` prop's foot is 18 mm above its origin. Place it 18 mm below the surface or it hovers.
- `tools/build.mjs` can hang on the host when run from a task folder, with esbuild blocked opening a parent folder under Library.
