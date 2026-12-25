Eight milestones: shared tool records and twelve hand tools; long tools and ladders; handheld power tools and battery charging; push mowers and the residents who mow today; blower, trimmers and chainsaws; snow blowers, seasons and permitted hours; ride-on mower, wheelbarrow and hose; and household kits across both cities.

Main references: Statistics Canada on household equipment, Waterloo's noise bylaw, both cities' leaf collection pages, the US mower blade safety rule, makers' pages for Toro, Honda, John Deere, Ariens, EGO, STIHL and Garant tools, and this project's yard work, inventory, movement, weather and population code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision 3bf1df27:
- Yard Y. The player stands on level grass at 17.50 m, the yard and the 10 m lane are open, and walking is 1.93 m/s.
- The resident really mows there. The mower is out at 17:40 and not at 17:39, as check 12 expects.
- Bench B's place and its close camera.
- The January date shows no snow under a clear sky, as the spec says, so the test layer is needed.

Checked in Node: every household count, the map block counts, the mowing times, the areas swept, ladder lengths and angles, launch speeds, the detail distances and the totals of 206,000 triangles and 178 draws. The yard work, weather and resident tests pass.

Corrected:
- Leaves hid the middle of the yard, the mower and the shed's place from wide camera Y. It has moved east of the yard, where the player, lane, mower and shed place are all in view.

Still unconfirmed:
- No tool here is built, so hand positions, ladder turning, cutting, hit effects, detail changes and speed have not been tried. The bench, lane and shed were only drawn as outlines.
- The budgets are chosen. The street case is above the first allowance, as the spec says.
