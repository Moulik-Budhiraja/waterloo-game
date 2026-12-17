# Campus path lights

Checked 17 December 2026. Three fixtures are confirmed on the main campus. Source images are linked, not copied here.

| Fixture | Evidence | Where it is used |
| --- | --- | --- |
| Single shade | [Campus Plan, 7 January 2026](https://uwaterloo.ca/campus-plan/sites/default/files/uploads/documents/2026-01-07-uw-campus-plan_-final.pdf), figure 81 (page 90) beside the University of Waterloo letters. Figure 51 (page 62) shows the same outline along the rebuilt walk. | Four along the walk by the letters. Default for every other mapped lamp. |
| Twin shade | Same plan, pages 90 and 91, behind the letters | Four around the Arts Quad |
| Saucer | [Physics lawn, 19 April 2012](https://commons.wikimedia.org/wiki/File:University_of_Waterloo_Physics_Building_Greens.jpg) and figure 75 (page 83) of the plan, undated, looking toward the library. White discs in the spring 2026 orthophoto show they still stand. | One by the library, four around Physics |

## Positions

Surveyed positions come from the [City of Waterloo spring 2026 orthophoto](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Current/MapServer), layer 9, 10 cm per pixel. The crisp dark discs north of each lamp are shadows. The pale pier and the disc beside it mark the lamp.

- Two mapped lamps moved: (39.68, 37.56) to (37.1, 36.7), and (34.16, 33.57) to (29.45, 26.7).
- Four mapped lamps removed. The photo shows planting or lawn at (9.93, 51.54), (0.51, 58.23), (-11.56, 63.66) and (-22.26, 70.57).
- The game had three twins. The photo shows four.
- One mapped tree removed at (8.88, -17.09). The photo shows bare lawn there, and the tree hid the head of the saucer at (5.2, -19.4).
- The saucers at (-2.95, -100.25) and (10.9, -42.1) have hidden footings. Their bases are good to about 0.5 m.

## Measurements

Scale for the single shade comes from the pole. Its width is constant at 17.5 px from the base to the collar, read as a 4.5 inch (114 mm) tube. That gives a 3.7 m pole, or 12 ft, and a pier of 0.60 m, or 24 in, so three trade sizes agree.

- Single: 4.56 m overall, shade 0.83 m across, pier 0.26 m above grade, square cover 0.29 m. Four struts. Lens at 4.38 m.
- Twin: the pole scales to about 4.8 m, taken as 16 ft. Heads are the same size and 1.0 m apart, from their shadows in the orthophoto. Overall 5.65 m.
- Saucer: modelled at 5.94 m with a 0.87 m disc. The two photographs give 5.8 to 6.1 m and the shadows 5.5 to 6.7 m.

The brief asks for a tapered pole. The photographs show a straight one, so the model is straight.

## Inferred

- Lens size, the LED panel outline, colour temperature and light output. No photometric file or night photograph was found. The pools scale with lens height and are illustrative.
- Hidden faces, screws and how the cover is fixed. Dust and splash staining are drawn from the pier in figure 81.
- All lamps away from the Arts Quad and Physics. Many mapped lamps are off campus or on side streets and may be other models.

## Known differences

- The lamp by Physics at (-37.9, -59.8) is about 2 m from its real base near (-36.2, -58.35). Its small dark head matches none of these models, so it was left alone.
- The twin at (20.05, 65.7) is where the orthophoto shows it, but 0.67 m inside the edge of a route in the game. The route line needs correcting there. It stands in open paving and can be passed on both sides.
- Page 91 of the plan also shows a square post with two flat blades on the terrace behind the letters. It is not modelled.
- 37 of the 1,436 lamps still have a pier over the edge of a mapped route. They are away from this survey.

## Cost

All lamps draw as at most six instanced meshes in place of geometry merged into each ground cell.

| Model | Near triangles, within 38 m | Far triangles, to 236 m |
| --- | --- | --- |
| Single | 2,098 | 267 |
| Twin | 3,504 | 454 |
| Saucer | 1,364 | 140 |

Finishes are separate materials in the GLB. Removing a lamp from the site list stops it drawing. Its collision and baked ground light still need clearing if a lamp becomes breakable. Lamps beyond the 3 km ground light map light their lens but cast no pool, as before.
