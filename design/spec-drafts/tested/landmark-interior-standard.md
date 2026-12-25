Eight milestones: a plan file in which every room, wall, door and fixture cites a source or is marked inferred, a tool that fits the plan to the surveyed building, and compiled floors, zones, signs, washrooms, stairs, lift stops, counters and breakable parts. The Waterloo Memorial Recreation Complex, already in the game, is the pilot.

Main references: the City of Waterloo's RIM Park indoor map and Waterloo Park map, the Waterloo and Kitchener accessibility standards, the Ontario Building Code (read through reprints), a University of Guelph fire safety plan, and the game's own recreation complex and gallery interiors. The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5, as the game is today:
- Every indoor camera position opens with a clear view, no standing point is blocked, and the outside pose 45 m from Door A is clear and shows the glazed front.
- Today's routes for checks 4, 7 and 15: 26.45 m, 27.36 m, and 54.82 m by the lift.
- Both floors load together in 53 ms in one call.
- Draw calls and triangles today at the poses of checks 3 and 23: 218 and 1,997,431, and 360 and 2,021,511.
- 740 and 1,054 collision barriers on the two floors.

Checked in Node and in the code at the same revision:
- Coordinates, floor heights, sign heights, derived numbers, file and test lists, and which services exist.

Corrected:
- Nobody stands behind Guest services today, and it has no role or service. The one figure at a counter serves the east café.
- The game draws the left arrow on hanging signs as a missing-character box. A check now covers it.
- Two camera positions that a wall or the follow camera would have spoiled.
- References to services that do not exist yet are marked as new work.

Not confirmed: the item is not built, so none of its acceptance checks has been run. Several sources were read only through reprints or search summaries and are marked so. Values marked "chosen" are design choices, and the 4 ms per frame loading limit has not been timed.
