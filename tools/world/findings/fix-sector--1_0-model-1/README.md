# Wall fountains with bottle fillers

Use the `fountain` prop through `desks(r).fountain(x, z, yaw)`. The point is the middle of the finished wall face and the yaw faces the user. `tools/fountain.py` builds the model in Blender.

## Source

Elkay's [LZS8WSLK sheet](https://images.salsify.com/image/upload/s--TtDr6fPO--/9e0f16917f0dcdd9995e8bb20ae9432d7c80e668.pdf), revision 2026-05-09. Elkay's own site refused the October 2026 copy. Revisions change the look:

- June 2025 shows taupe moulding, a blue drop and one green filter light.
- May 2026 shows gray moulding, three blue filter lights, a lit bottle counter, an alcove lamp, a dotted bottle, two boxed guides and a second bank of louvres on the cabinet. The model follows this one.

Page 3 is the same drawing in both. Levels in mm are 318 foot, 686 knee space, 796 rim, 835 spout, 979 sensor and 1310 top. The listed 1002 overall height is 10 more than 1310 less 318. The model keeps the drawn levels.

## Placement

Note E asks for 152 mm of open air from the louvres to any wall. `tests/fountain.test.mjs` measures both sides of all eight fountains. Matthews Hall 1 had 84 mm and now has 174. The next tightest is Matthews Hall 2 with 275.

## Not confirmed

No dated photo shows which model Waterloo installed at any of these spots. The bottle count is the sample reading in the sheet and does not change. The tiny captions under the counter and filter lights are left out because the print is not legible in the source. Basin contours and print positions are read by eye.

## Finishes

Surface 178 is moulding lit by a small lamp, with the strength in the first texture coordinate. Surface 179 is granite powder coat with flecks of two to five millimetres. Both can be reused.
