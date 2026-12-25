Eight milestones: walking to the door and getting in, buying or stealing access at the handle, camera blends, sliding across and part-open doors, rear seats, fast exits, larger bodies, and every parked vehicle on the map.

Main references: GTA pages and clips for entry and exit, a study of how long people take to get in and out of a car, a truck step survey, and this project's vehicle framework, door handling and character animation specs.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game at revision d59661e5:
- The three starting places A, C and T are clear and grounded, and their player and wide views show the student and the car. Place T stands on ground at 7.553 m.
- A and C show "Get in car" today. T shows nothing, as the spec says.
- One whole update at A takes 50.6 ms, 55.1 ms at the slow end, and one render 30.3 and 35.6 ms, with 1,128 draws and 4.64 million triangles, on a Mac other than Ralph.
- Adding a car's ID to the owned keys alone is refused with "Car access costs $12".

Checked in Node and in the code: door and gap sums, arrival times, parked car and key counts, gaps between parked cars, and the named files and callers.

Corrected:
- The distant view of the last check was inside a restaurant. It now has a place 40 m away and 6 m up with a clear line to the car.
- The test option for access must buy it through the game's own access call.
- The sedan's heading and the numbers that depend on it.
- The gaps between parked cars near the start are 0.66 to 1.16 m.
- Cars the player builds have no door and keep today's instant seat. Several newer files that read the driven car were added to the list.

Still unconfirmed:
- Nothing in this spec is built. Hand reach, head and foot clearance and the hidden door edges have not been seen.
- Today's own entry was not timed in the game, because access was refused in that run. Its camera values come from the code.
- The aim of 95% usable doors and all time limits are chosen. Speed on Ralph has not been measured.
