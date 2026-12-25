Six milestones: the outdoor seating kit you can sit on; stacking, carrying and umbrellas; barbecues and cooking; patio heaters and propane; sun fading and winter closing; and furnishing both cities.

Main references: makers' pages for chairs, tables, umbrellas, kettles and gas barbecues, the TSSA on propane safety, Ontario backyard fire rules, a published fading survey, and this project's seating, weather, physics and home data code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision 3bf1df27:
- The raised test stage, 60 m above the arts court. Wrapping the `patioHeight` hook makes a floor there, and the player stands at 65.69 m and walks at 1.93 m/s.
- The player view, the wide view and the three downward views from 17, 72 and 193 m.
- The pose in front of the green United College chairs for check 4.
- The clock and weather pins, including the October, May and January dates.
- Stopping and restarting the features (`walk.things.stop`, then `restart`) works while the game runs.

Checked in Node and in the code: the home, owner, barbecue, kettle and yard counts, and the hooks the spec names.

Corrected:
- Check 8 pushed a chair at 1.28 m/s, but the player walks at 1.93 m/s. The chair now moves at 1.158 m/s and slides 0.171 m.
- The checks now say which setups were tried in the game.

Still unconfirmed:
- No furniture here is built, so sitting, pushing, tipping, cooking, propane, fading and the draw counts have not been tried. The stage pieces were drawn as outlines only.
- Restarting while an area is still loading was not tried.
- The home counts wait for lot data, as the spec says.
