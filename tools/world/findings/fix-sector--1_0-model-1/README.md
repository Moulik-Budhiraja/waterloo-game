# Wall fountains with bottle fillers

Use the `fountain` prop through `desks(r).fountain(x, z, yaw)`. The point is the middle of the finished wall face and the yaw faces the user. `tools/fountain.py` builds the model in Blender.

## Source

Elkay's [LZS8WSLK sheet](https://images.salsify.com/image/upload/s--TtDr6fPO--/9e0f16917f0dcdd9995e8bb20ae9432d7c80e668.pdf), revision 2026-05-09. Elkay's own site refused the October 2026 copy. Revisions change the look:

- June 2025 shows taupe moulding, a blue drop and one green filter light.
- May 2026 shows gray moulding, three blue filter lights, a lit bottle counter, an alcove lamp, a dotted bottle, two boxed guides and a second bank of louvres on the cabinet. The model follows this one.

Page 3 is the same drawing in both. Levels in mm are 318 foot, 686 knee space, 796 rim, 835 spout, 979 sensor and 1310 top. The listed 1002 overall height is 10 more than 1310 less 318. The model keeps the drawn levels.

## Basin

Elkay's replacement basin [0000001337](https://www.berls.com/elkay-part-0000001337-basin-fits-ezh2o-equipped-ez-lz-water-fountains/) shows the pressed shape without the filler in the way. The seller lists it for EZ and LZ fountains with the bottle filler. A camera fitted to its outline and holes gave positions good to about 15 mm. No dimension is printed on it.

- Traced: six curved slots left of centre, the front platform with its raised crest, the round shoulder at the bubbler and five ribs on the bottle shelf.
- Judged by eye: slot width 4.6 mm, platform rise 15 mm, bubbler boss 9 mm, rib height 4.6 mm and the fall of the floor to the slots.
- The shelf strainer is a separate part. It moved 26 mm toward the wall, which is where the photo has the hole and directly below the nozzle.

### Rear ledges

The ledges on both sides of the bottle rest run straight across at one depth. An earlier version swept forward 33 mm at the ends, which was wrong.

- The roll starts 150 mm from the wall and reaches the floor at 192. In the fitted view of the part photo the photo's edge sits at 447 to 452 px, the model's at 451 to 453. The earlier version ran from 443 to 484.
- Each ledge drops 0.4 px in that view, against about 42 before. Refitting the camera with one anchor left out each time moves this to 1.6 at most. The whole edge can shift 7 px, and the fit misses its worst anchor by 17 px, so the depth is good to about 12 mm. The straightness does not depend on the fit.
- The slope (about 59 degrees), the two radii and the corner rounding are read by eye from highlights.
- The rest is now a low pad with a soft skirt that ends where the roll begins, as in the photo. Its front moved back 25 mm. The ribs did not move.

Behind the drain the sheet is a plain grid with a smooth maximum between step and side wall. Do not add crease lines there, as they make the corners jagged. Let the side wall keep falling past the valley, or the smooth maximum lifts the whole floor.

The photo also shows the back of each ledge as an arc. Ours is straight there, mostly behind the filler.

### Drain slots

The slots are true openings over a dark cup. `tests/fountain.test.mjs` probes them from above on the merged game mesh. When looking down at the shelf, ignore hits above 900 mm, since the cap covers it.

`delaunay_2d_cdt` in Blender cuts openings and creases into a height field without booleans. Feed it every crease as a constrained line, including where the floor meets the walls, or the creases come out jagged.

## Placement

Note E asks for 152 mm of open air from the louvres to any wall. `tests/fountain.test.mjs` measures both sides of all eight fountains. Matthews Hall 1 had 84 mm and now has 174. The next tightest is Matthews Hall 2 with 275.

## Not confirmed

No dated photo shows which model Waterloo installed at any of these spots. The bottle count is the sample reading in the sheet and does not change. The tiny captions under the counter and filter lights are left out because the print is not legible in the source. Print positions are read by eye. The photo of the replacement basin is undated and does not confirm what is on campus.

## Finishes

Surface 178 is moulding lit by a small lamp, with the strength in the first texture coordinate. Surface 179 is granite powder coat with flecks of two to five millimetres. Both can be reused.

Surface 180 is brushed satin stainless, used for the pressed basin only. The filler surround, bubbler, strainer and cabinet screws stay on the shared polished steel, 14.

- The shared steel mirrors the sky at .17 plus .41 at grazing angles, indoors too, and the daylight dome tints anything facing up. Together they turned the bowl lavender. The satin keeps a faint gray of the sky (.04 plus .1) and, in rooms, loses 85 percent of the dome's colour.
- Brushing runs along the fixture's width. The basin stores its plan in metres as surface coordinates, so the grain keeps one direction over every fold. The shader gets the model's width axis in the world as `vAcross`, which any other directional finish can use.
- Three scratch sizes, 0.4, 1.1 and 3.2 mm apart, each fade before they reach one pixel. A lamp streak across the grain moves with the viewer.
- On the upright front wall the plan coordinate barely changes, so that 45 mm band is plain satin without visible scratches.

Measured at 1280 by 800 from (0.32, 1.23, 0.67) toward (0, 0.77, 0.22), 45 degrees, with the clock held at 2026-12-17 12:09 Toronto, in the 50 by 40 patch at (550, 434). Blue over red fell from 31.2 to 6.0 at Matthews Hall, 26.5 to 6.0 at Physics and 30.7 to 6.1 at Health Services. The game follows the real clock, so hold the time or the readings change. At night the old cast reads about 17.

The grain direction, scratch spacing and remaining cool tone are judged by eye from the [undated part photo](https://www.berls.com/elkay-part-0000001337-basin-fits-ezh2o-equipped-ez-lz-water-fountains/), which shows a neutral satin sheet under studio light.

The bundler stalls when it reads packages from the Documents folder on this machine. Build from a copy of `node_modules` next to the sources instead.
