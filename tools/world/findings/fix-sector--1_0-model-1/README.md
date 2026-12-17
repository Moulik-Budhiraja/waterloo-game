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

The slots are true openings over a dark cup. `tests/fountain.test.mjs` probes them from above on the merged game mesh. When looking down at the shelf, ignore hits above 900 mm, since the cap covers it.

`delaunay_2d_cdt` in Blender cuts openings and creases into a height field without booleans. Feed it every crease as a constrained line, including where the floor meets the walls, or the creases come out jagged.

## Placement

Note E asks for 152 mm of open air from the louvres to any wall. `tests/fountain.test.mjs` measures both sides of all eight fountains. Matthews Hall 1 had 84 mm and now has 174. The next tightest is Matthews Hall 2 with 275.

## Not confirmed

No dated photo shows which model Waterloo installed at any of these spots. The bottle count is the sample reading in the sheet and does not change. The tiny captions under the counter and filter lights are left out because the print is not legible in the source. Print positions are read by eye. The photo of the replacement basin is undated and does not confirm what is on campus.

## Finishes

Surface 178 is moulding lit by a small lamp, with the strength in the first texture coordinate. Surface 179 is granite powder coat with flecks of two to five millimetres. Both can be reused.
