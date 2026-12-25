Nine milestones: the two-wheel model and its bench; pedalling, gears and body; steering, lean and camera; brakes, skids and going over the bars; surfaces; bunny hop, curbs and drops; impacts and crashes; residents on the same model; and free riding across the map.

Main references: studies of commuter cycling power, tyre friction and winter braking, the published bicycle dynamics benchmark, a bunny hop study, bicycle maker data for a road, hybrid and cargo bike, the Grand Theft Auto V bicycle data and PC controls, and this project's bicycle, physics and map code.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- Every start place is grounded, dry, clear and of the ground kind named. The three curb stones on the crossing line stand where the spec says and are 0.14 m high. The hill rises 7%.
- The camera views for the parking lot, bike lane and hill, after the corrections below.
- Today's rental: the prompt and its $1 plus 35 cents a minute, helmet, mounting, riding at 1.66 m/s, the dead stop when the window loses focus, and the bicycle going back to the bay after fast travel.
- 30 m stretches of road, asphalt, concrete, Laurel Trail, boardwalk, paving, gravel, dirt and grass inside the playable area.
- The empty bike lane view takes 36.7 ms per update on this Mac, before any crowd is added.

Checked in Node and in the code: the riding results, curb and hop timing, coverage counts from the map, and the named files, services and callers.

Corrected:
- The trail start was outside the playable area. It moved to another straight part of the Laurel Trail, and the check's speeds and distances were worked out again.
- Trees hid part of the lane view, and the hill view showed only the first 3 m of a 14.4 m ride. Both cameras moved.
- The map-wide check now picks lines inside the playable area and follows their points, because the boardwalk curves over water.
- Front brake timing, and the link to the finished ground and touch layout items.

Still unconfirmed:
- Nothing in this spec is built. The riding results come from a prototype.
- No footage was timed, and those timings are marked as chosen.
- The cost limit with 40 riders has not been measured.
