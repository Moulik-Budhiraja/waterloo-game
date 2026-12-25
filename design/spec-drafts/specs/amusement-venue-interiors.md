# Arcades, bowling, mini golf and other amusements

## Summary

Every arcade, bowling alley, axe-throwing hall, escape room, laser tag arena and mini golf course in Waterloo and Kitchener gets a room that works like the real one. A ball rolls sixty feet, the pins fall, the machine lifts them and the same ball comes back. Axes stick in boards that show earlier cuts. Windmills turn, a party eats in the back room and staff keep it all running. This item builds the rooms, machines and staff work. The bowling, axe, golf, arcade and escape room items add the player's own games to the same equipment.

## References

All pages were read on 24 December 2026. Pages read only through a search summary are marked. No video was played and nothing was timed from footage.

### Venues

- [OpenStreetMap through Overpass](https://www.openstreetmap.org/), data stamped 24 December 2026, 11:19 UTC. Take names, coordinates and levels.
- [Splitsville Waterloo](https://www.splitsvillebowl.ca/waterloo), 341 Marsland Drive. It has 24 ten-pin lanes, eight of them VIP lanes, an arcade with air hockey, hoops and giant cranes, pool tables, a bar and hosted parties. A search summary adds an area of 43,000 square feet and no shoe rental.
- [Bingemans axe throwing](https://bingemans.com/axe-throwing/). Four lanes, up to six people in each, 90 minutes, age 14 and over. Spectators stay behind a yellow line and nobody goes down the lane while someone throws.
- [TRAPPED Waterloo](https://trapped.com/locations/waterloo), 100 Lodge Street. Over 5,500 square feet, five experiences, a party room and claw machines.
- [Putting Edge Kitchener](https://www.puttingedge.com/locations/kitchener/), 4585 King Street East. An 18-hole indoor course under black light, with an arcade and party rooms.
- [Market Sports mini golf](https://www.marketsports.ca/mini-golf), 800 King Street North. Two outdoor courses of 18 holes with rocks, water and changes of height. A round takes about 45 minutes.
- [NextGen VR](https://nextgenvr.ca/laser-tag/), 4341 King Street East, offers itself as an alternative to laser tag. Listings mark [Laser Quest Kitchener](https://www.mapquest.com/ca/ontario/laser-quest-359409421) as closed. I found no laser tag arena confirmed open in either city.

### Equipment

- [Bowling lane specifications](https://www.bowlingball.com/BowlVersity/bowling-lane-specifications), partly by search summary. The foul line is 60 feet from the head pin and about 62 feet 10 inches from the pit. The lane is 41.5 inches wide, the approach is 15 feet, pins stand 15 inches high and 12 inches apart, and a gutter is 9.25 inches wide and 1.875 inches deep.
- [Fusion Bowling lane dimensions](https://www.fusionbowling.com/resource/bowling-alley-lane-dimensions). A pair of lanes needs 11 feet 6 inches. A search summary of planning guides gives a machine depth of 8 feet.
- [Canadian 5 Pin Bowlers' Association rules](https://www.c5pba.ca/files/91.pdf) and [Five-pin bowling](https://en.wikipedia.org/wiki/Five-pin_bowling). Pins are 12.375 inches high in a V, 17 or 18 inches apart. The ball is about 5 inches across and has no finger holes. Values across the lane are 2, 3, 5, 3 and 2, with three balls in a frame.
- [QubicaAMF EDGE String brochure](https://www.bowltech.eu/data/uploads/modbrochures/Bowling___we_roll_out_the_numbers_NL_BE-20220615113207-181.pdf), by search summary. A string pinspotter cycles in about 10 seconds.
- [World Axe Throwing League venue rules](https://worldaxethrowingleague.com/venue-target-specifications/). A lane has two targets, is at least 12 feet wide and 15 feet long under a 12 foot ceiling, and keeps 5 feet clear behind the throwers. Boards are 38 by 235 mm and 1.22 m long.
- [WATL specifications hosted by Splinters](https://splinters-hatchetaxethrowing.com/docs/leagues-gameplay-rules-a-specifications/). The bullseye is 1.5 inches across and 60 inches up. Killshots are 1.5 inches across at 48 and 72 inches up.
- [US Access Board on miniature golf](https://www.access-board.gov/aba/guides/chapter-10-miniature-golf/). Half the holes must be accessible, with a start area of 48 by 60 inches, a 36 inch route and no more than a 1 inch curb at an opening. A 1:4 slope may rise 4 inches. This is United States guidance.
- [Mini golf course sizes](https://miniaturegolfconstruction.com/miniature-golf-course-design/), by search summary. An average 18-hole course covers 6,500 square feet indoors and 22,000 outdoors.
- [Laser tag facility layout](https://lasertag.com/laser-tag-facility-layout/). Allow 10 m² of arena for each player, or 12.5 m² with briefing and kit-up, under at least 2.7 m. A party room holds about 12 children and 20 people in all.

### Games and shipped code

- [Grand Theft Auto V darts, GTA Wiki](https://gta.fandom.com/wiki/Darts). Not watched. Someone who can play it should compare its idle activity rooms.
- Shipped code: `clawRoom`, `casework`, `mechanisms` and `control` in [city-arcade.ts](../../src/city-arcade.ts), the UniClaw tenant in [city-university-plan.ts](../../src/city-university-plan.ts) and the claw test in `tests/city-retail.test.mjs`.
- Shipped games that stay as they are: foosball in `src/west-foosball.ts`, pool in `src/west-pool.ts`, lawn bowling and disc lanes in `src/west-lawn-*.ts`, and `src/rally.ts` and `src/park-games.ts`.
- Dependencies: [shop layout generator](shop-layout-generator.md), [interior layout generator](interior-layout-generator.md) and [furniture asset contract](furniture-asset-contract.md).

## Player experience

I push open the door on Marsland Drive and hear pins before I see them. A girl at lane three lets go of a pink ball. It clips the head pin and leaves two standing. The guard drops, the pins rise on their cords, two come back down, and her score changes overhead. A few seconds later the ball rumbles under the floor and rolls up out of the return.

I walk down the arcade side. Cranes chirp, and an attendant kneels in front of a dark cabinet with its door open. In the party room twelve kids are fighting over a cake. At the axe hall a coach stands beside the thrower with her hand out, and nobody throws while I am past the yellow line. At the golf course up King Street the windmill turns slowly while someone waits for the gap.

**A good version.** I know which kind of place it is from the door. Each machine responds to what actually happened, and the ball that comes back is the ball that was thrown. Staff are doing something, and there is a clear way to every lane.

**A bad version.** Pins vanish and reappear. Every score screen shows the same picture. Axes hang in the air in front of the board. A golf course opens in February, or a venue that closed last year is still full of people.

No button is added here. UniClaw keeps its present E action. At other equipment there is no E prompt until the item that owns the game registers one. If I carry a ball or an axe already, left click uses it as held-item-use decides, and the lane or target reacts to it.

## Behaviour and numbers

Lengths are in metres. Every number not named in References is chosen, with the reason beside it. In each frame x runs across, z runs from the back to the entrance and y is up.

### Choosing the programme

Each venue has one or more activities: `arcade`, `tenpin`, `fivepin`, `axe`, `escape`, `laser`, `golf-in` and `golf-out`. A sourced count always wins. When a count is unknown, use the rule below and record `inferred`. Ask shop-layout-generator to reserve these envelopes before anything else, because lanes cannot bend.

|Activity|Envelope|Count when unknown|
|---|---|---|
|Ten-pin or five-pin pair|3.505 wide, 30.964 long|floor((W − 900) / 3505) pairs with W in whole millimetres, at least 1 and at most 16|
|Axe lane|3.66 wide, 6.40 long|floor((W − 900) / 3660), W in whole millimetres, at least 1 and at most 4, as at Bingemans|
|Escape room set|at least 4.20 by 3.60|floor(net area / 40), at least 1 and at most 6|
|Laser arena|2.40 m square cells|floor(arena area / 10) players, at most 24|
|Indoor golf|5.00 by 7.00 for each hole|18 if they fit, otherwise 9|
|Outdoor golf|9.00 by 12.60 for each hole|18 if they fit, otherwise 9|
|Arcade slot|table below|fill rule below|

W is the clear width, rounded to whole millimetres before dividing. In metres, floating point can lose a pair at an exact fit. The 0.90 m is a staff path down one side. If the minimum does not fit, the answer is `no-space` with the missing length, and the unit keeps its ordinary plan. Nothing is ever scaled to fit. A width of 4.404 m gives floor(3504 / 3505) = 0 pairs and `no-space`. A width of 4.405 m gives one pair. The golf cells follow from the source: 6,500 square feet over 18 holes is 33.5 m² and 22,000 is 113.5 m², against 35.0 and 113.4 here.

All rooms keep the layout generator's 1.50 m arrival square and 1.20 m main route. No moving part may enter either.

### Bowling lanes

One pair is built from these widths: two lanes of 1.054, four gutters of 0.235, a centre strip of 0.343 and two outer strips of 0.057. The sum is 2.108 + 0.940 + 0.343 + 0.114 = 3.505. Lane centres are 0.343 / 2 + 0.235 + 0.527 = 0.9335 either side of the pair's centre.

Along z, with the foul line at 0 and the pins at negative z:

|Part|From|To|
|---|---:|---:|
|Walkway, chosen for two people passing|9.972|8.172|
|Seats and score table, chosen for six people|8.172|4.572|
|Approach|4.572|0|
|Lane to the pit|0|−19.152|
|Pinspotter|−19.152|−21.592|
|Service aisle, chosen for one mechanic|−21.592|−22.792|

The seats, approach, lane, machine and aisle add to 3.600 + 4.572 + 19.152 + 2.440 + 1.200 = 30.964. The walkway is shared with the rest of the room.

- **Ten pins.** The head pin stands at z −18.288. Rows are 0.264 apart and pins in a row are 0.3048 apart, so the last row is at −19.080 and its outer pins are 0.457 from the centre.
- **Five pins.** With the 18 inch spacing, the head pin is at the same spot, the threes are at x ±0.229 and 0.396 behind, and the twos at x ±0.457 and 0.792 behind. Confirm the spacing if a photograph of Victoria Bowling Lanes shows 17 inches.
- **Pins and balls.** Ten-pin balls are 0.217 across and weigh 2.7 to 7.26 kg. The low end is chosen for children. Five-pin balls are 0.124 across and weigh 1.6 kg. Shape and contact belong to sports-equipment-physics.
- **Bumpers.** A rail in each gutter rises 0.12 in 1.2 s, chosen to beat a ball's height without hiding the lane. It moves only when no ball is on the lane.
- **Masking.** A panel at z −17.50 covers the machines from y 0.75 to 1.75. The player is 1.74 tall and cannot fit through the 0.75 gap to the pit. The guard waits behind the panel with its lower edge at y 0.80, so it is hidden until it drops.

**One ball, from detection to ready.** Let D be the moment the centre of a ball crosses z −18.00, chosen to be just before the head pin. All times are chosen to add up to the sourced 10 seconds.

|Time after D|What happens|
|---:|---|
|0.0 to 2.0 s|Ball and pins move freely. A ball that stops among the pins stays there until the cords have lifted the pins, then a sweep pushes it into the pit at 5.5 s and its return times below run 5.5 s late|
|1.5 to 2.0 s|The guard drops across the lane at z −17.60|
|3.0 s|Each pin is read. It is down if it leans more than 15 degrees or its base has moved more than 0.15|
|3.2 s|The screen shows the new score|
|3.0 to 5.5 s|Cords lift every pin to y 0.90|
|5.5 to 8.0 s|The pins that must stand come down on their spots|
|8.0 to 9.0 s|Pins settle and cords go slack|
|9.0 to 10.0 s|The guard rises. The lane is ready|

The cords are 2 mm thick. Whether the real machines use cords is not confirmed for any venue here. The choice gives each pin one identity for its whole life. A strike, the last ball of a frame or a request for a fresh rack brings all pins down. Otherwise only the standing pins return, on their own spots. A pin that slid 0.15 or less returns to its spot, which is a chosen simplification.

If a new ball crosses the foul line while the guard is down, it stops against the guard, the machine finishes and the lane calls staff. The ball does not count. If no ball crosses D, nothing cycles. A gutter ball also crosses D and scores zero.

**Ball return.** The ball spends 1.5 s in the pit, then runs 21.65 at 3.0 m/s under the floor, which is 7.2 s, and takes 1.0 s to climb. It appears at D + 9.7 s and rests by D + 11.2 s. The rack beside the approach is 2.00 long, 0.56 wide and 0.53 high, from z 0.90 to 2.90. It holds eight balls. When a ninth arrives it waits in the hood until a place is free. The ball keeps its ID, colour, owner and mass throughout. The hidden part has no body, only the ID and an arrival time. Pairs share a return, and balls arriving within 0.8 s of each other are spaced to 0.8 s, longest wait first.

**A resident's ball** when no game owner is attached: it leaves at 7.2 m/s and slows by 0.35 m/s². Its centre would reach the head pin's spot after (7.2 − √(51.84 − 0.70 × 18.288)) / 0.35 = 2.72 s, moving at 6.25 m/s. It crosses D at 2.67 s. The surfaces touch about 0.03 s before 2.72 s, because the ball and pin have width. A ball slower than √(0.70 × 18.00) = 3.55 m/s never reaches D. After it has rested for 3 s, staff walk to it along the gutter edge, or it stays there and the lane shows a staff call. Aim is a normal draw with a spread of 0.6 degrees for a good bowler and 1.6 for a poor one. At 18.288 that is 0.19 and 0.51 sideways, so the poor bowler often finds the gutter, 0.527 from the centre.

**Screens.** One 43 inch screen hangs over each lane, 0.952 by 0.535, centred 2.75 up at z −2.0. It shows up to six names, the frames, the total and the standing pins. sports-rules supplies the score and the screen only draws it. An idle lane shows its number. Letters on the player's row are at least 45 mm high, chosen to be read from the seats 7 m away. In a 540 pixel high picture with the game's 56 degree camera that is only about 3 pixels, so the player must walk closer or use a larger window. How large the letters must be is for the builder to settle in the game.

### Axe lanes

From the board face at z 0, the fault line is at z 3.66 and is 0.076 wide. The throwing box ends at 4.57 and the clear space behind it ends at 6.10. With 0.30 for backing boards the lane is 6.40 long. The yellow line is at 6.10. Side fences are wood to 1.20 and steel mesh to 2.44, and netting closes the top, chosen because the rules ask for walls or fences without giving a height.

Two targets stand 1.83 apart, 0.915 either side of the lane's centre. Each is five upright boards, 5 × 0.235 = 1.175 wide and 1.22 high, centred on y 1.524. The bullseye is 0.038 across. Published ring sizes disagreed, so the rings are chosen: outer radii of 0.107, 0.194, 0.282, 0.370 and 0.457. Killshots are at 0.279 either side and 0.305 above and below the centre, which matches the sourced heights of 48 and 72 inches. Their distance from the centre is √(0.279² + 0.305²) = 0.413, so a radius of 0.019 stays inside the outer ring between 0.370 and 0.457.

**A resident's throw** without a game owner: the coach checks the lane, the arms rise for 0.6 s, and the axe leaves at y 1.90 and z 3.16 at 8.0 m/s forward. It flies for 3.16 / 8.0 = 0.395 s and turns once. An upward speed of 0.985 m/s brings it to 1.90 + 0.985 × 0.395 − 4.905 × 0.156 = 1.524. It sticks if the edge is within 25 degrees of square and faster than 5 m/s. Otherwise it bounces back at 20% of its speed, inside the fence. The thrower retrieves the axe only after the coach lowers her arm, at least 2.0 s after the last axe rests. Both throwers go together.

Each hit cuts the boards where the edge met them. A board shows its latest 40 cuts, and older ones blend into a general wear mask. After 120 hits, chosen as one busy evening, staff replace that board at closing. A wet or replaced board has lighter wood.

### Escape rooms

A venue has a lobby, a control desk, and one set for each game. Each set has one or two connected rooms of at least 4.20 by 3.60, which is 15.1 m² or 2.5 m² each for six players. It provides 12 prop sockets, four lock frames, a hint speaker, a 32 inch clock, one camera and a photo place in the lobby.

Themes are original, such as a print shop, a night train or a flooded lab. Never copy the venue's own story or art. game-escape-rooms owns puzzles, locks and answers. Until then, residents search, talk and look at the clock without solving anything visible.

The entry door is closed but never locked from inside. A green button at y 1.05 and the door handle both open it at once, in any state. A power cut releases every electric lock. The clock runs 60 minutes, or 75 where the venue says so. Staff reset takes 15 minutes: props return to their sockets in socket order. The next group enters only after every socket is filled or marked missing.

### Laser tag

The arena is a grid of 2.40 m cells with walls 0.10 thick and 2.13 high, chosen to stop sight lines below a 2.7 m ceiling. Build it from the seed:

1. Start with every inner edge open. Two bases sit in opposite corner cells.
2. Visit inner edges in seeded order. Add a wall together with its partner turned 180 degrees about the centre, so both teams have the same arena.
3. Keep the pair only if all cells stay connected and every cell still has two open sides. That leaves no dead ends.
4. Stop at the largest even number not above 30% of the inner edges. If the order runs out, keep the walls already placed.

A 6 by 7 cell arena is 14.4 by 16.8, or 242 m², for 24 players. It has 5 × 7 + 6 × 6 = 71 inner edges. 30% is 21.3, so it gets 20 walls. The edge that is its own partner never gets a wall. The openings are 2.30 wide, which passes the 1.20 route.

Beside it stand a briefing room and a vest room, together 2.5 m² for each player. Vests hang on numbered racks and glow in the team colour. A tag needs a clear straight line of at most 30 m. A tagged vest goes dark for 5 s and cannot tag. A round lasts 15 minutes, between the 12 and 20 found in Ontario price lists. Residents run at no more than their ordinary jog and never touch the player. A player without a vest is ignored, and a marshal asks them to step out. Ultraviolet light is dim, and routes keep at least 2 lux from marker strips.

### Mini golf

Cells are visited row by row, turning at each end, so every hole's exit is beside the next start. Within a cell the hole's outline is at most 3.80 by 5.50 indoors, which leaves a 1.20 route around it. Lanes are 0.90 wide. The cup is 0.108 across. Borders are 0.09 high and 0.10 thick, chosen to stop a slow ball and still be stepped over. The start area is 1.22 by 1.52 and level. A ramp rises at most 0.10 at no more than 1:4. Openings for the route have a curb of at most 0.025. At least nine of 18 holes have one.

|Hole|Count in 18|Par|Moving or wet part|
|---|---:|---:|---|
|Straight with humps|4|2|none|
|Dogleg|4|3|none|
|Ramp|3|3|none|
|Windmill|2|3|four sails|
|Water|2|3|0.60 stream, 0.15 deep|
|Tunnel|2|3|none|
|Loop|1|3|none|

Par is 4 × 2 + 14 × 3 = 50. A nine-hole course takes 2, 2, 1, 1, 1, 1 and 1 in the same order, for 2 × 2 + 7 × 3 = 25. The seed orders the kinds and never puts the same kind twice in a row.

**Windmill.** Sails turn at 6 rpm, so one passes the 0.30 tunnel mouth every 2.5 s. At a radius of 0.80 a sail moves 2π × 0.80 / 10 = 0.503 m/s. A sail 0.18 wide blocks the mouth for (0.30 + 0.18) / 0.503 = 0.95 s and leaves it open for 1.55 s. A sail that touches a ball pushes it at sail speed. A sail that touches a person stops within 0.05 s and starts again 2 s after they leave.

**Water.** The pump runs while the course is open. A ball in the stream stays there and is returned to the edge by the game owner. Without one, staff collect it at closing.

**Season.** Use posted dates where they exist. Otherwise an outdoor course opens from 1 May to 15 October inclusive, chosen from the present closure of the Bingemans course and Waterloo's frost season. It also closes while environment-state's `storm` is true, when its `rateMmH` has stayed above 2.5 for 10 minutes of game time, or while its `snowDepthM` is above 0. The game has no lightning distance and keeps no rain history, so this item saves the instant when the rate rose above 2.5 and clears it when the rate falls. In winter the pump is off, sails are tied, cups are covered and the gate is closed.

### Arcade floor

|Cabinet|Width|Depth|Height|Clear front|
|---|---:|---:|---:|---:|
|Upright, sourced sizes rounded|0.76|0.84|1.85|0.66|
|Crane|0.79|0.91|2.06|0.75|
|UniClaw crane, as shipped|0.902|1.058 with its control panel|2.486, solid to 2.172|as shipped|
|Ticket alley|0.74|3.05|2.04|1.20|
|Hoops, chosen|1.00|2.40|2.60|1.20|
|Two-seat driving, chosen|1.60|1.75|2.10|0.50|

UniClaw needs its own size. Its kept moving parts reach y 2.367, which would stick out of a 2.06 case, and its cabinets stand 0.941 to 0.971 apart. Elsewhere use the smaller crane.

An upright with its clear front is 1.50 deep, so it fits the 0.80 by 1.50 slot that pub-and-bar-interiors reserves. Fill the walls first, then back-to-back rows 1.20 or more apart. In each run of ten slots use five uprights, two cranes, one ticket alley, one hoops and one driving cabinet. Skip any that does not fit and try the next kind. Air hockey, pool, foosball and shuffleboard come from tabletop-and-bar-games-equipment.

A cabinet is `off`, `starting`, `attract`, `playing`, `fault` or `broken`. Starting takes 4 s. Cabinets start 0.15 s apart along each row when the staff member turns on the row. The attract picture is a loop of four original scenes, 5 s each. Its start is offset by the cabinet's stable hash, so neighbours differ. A fault darkens the picture and shows a paper note. Without a repair owner it clears at the next opening.

### Parties, staff and customers

A party room is 6.00 by 5.00 for 20 people, or 1.5 m² each. It has two tables of 2.40 by 0.76 and a gift shelf. Without a source, give one room for each eight lanes, or one for a golf or laser venue. A party is 90 minutes: 60 at the activity and 30 at the table, then 15 for cleaning. A booking whose guests do not arrive within 20 minutes is released.

|Post|Count while open|Work|
|---|---|---|
|Front desk|1|Greets, assigns a lane, room or start time|
|Lane attendant|1 for each 12 lanes started|Stuck balls, bumpers, wiping seats|
|Axe coach|1 for each 2 lanes in use|Briefing, clearing the lane, board changes|
|Game host|1 for each 3 escape rooms in use|Briefing, watching cameras, reset|
|Marshal|1 for each 12 laser players|Vests, briefing, walking the arena|
|Course attendant|1 for each course|Putters, balls, clearing water|
|Arcade attendant|1 for each 40 cabinets started|Notes, restarts, prize shelf|
|Party host|1 for each party|Setting, serving, cleaning|

Zero lanes in use needs zero coaches. business-hours-and-staffing decides who works. An unfilled post stays empty: its equipment slows down as described, and nobody appears from nowhere. UniClaw is self-service unless its roster names someone. Its room has no people today.

**How people get here.** A numbered person in a room comes from `room.patrons` in `src/room.ts`. `src/crowd.ts` puts them in `crowd.selected`, linked to a resident, and the player can talk only to people in that list. They stand still unless `crowd.guidance`, driven by navigation, moves that ID. So every bowler, coach, guest and attendant here is a patron with a stable index, moved by guidance. The shipped code has no indoor bowling, throwing or staff routine, and no motion for them, so Milestones 2 to 5 must build each one with character-animation. A body made any other way cannot be talked to and must not be used for a person.

The list holds at most 43 bodies on a desktop and 26 on a phone, shared with everybody nearby. Choose people in this order: anyone in a turn, staff on duty, then others by distance. The rest of a booking stays in the record and is not drawn. Their lanes finish as records and their machines rest. No turn begins unless its bowler has a body.

Shoes are rented unless a source says otherwise. Splitsville has no shoe counter. Elsewhere the counter holds sizes 1 to 15 in pairs, and the rented pair is a real object.

## States and edge cases

|State|What it means|
|---|---|
|closed|Lights down, machines at rest, doors decided by building-access|
|opening|Staff start each row or pair, at most one every 3 s|
|open|All working equipment can be claimed|
|last call|No new claim if the activity cannot end before closing|
|closing|Balls racked, axes hung, boards changed, cabinets off|
|dormant|Season or business closed. No customers or staff|

|Event|Result|
|---|---|
|Power fails|Pins stay where the cords hold them, the guard drops by gravity in 0.5 s, screens and cabinets go dark, sails coast for 3 s and electric locks open. On return each machine finishes with a full lift and lowers the pins last read|
|Body on a lane|If any of the body lies under the guard, the guard stops 0.05 above it and tries again after 1 s. No resident bowls. The player keeps normal footing on the lane, so movement is never taken away|
|Body in an axe lane, or within 1.0 of the flight path|The coach raises her arm. Nobody throws until 2.0 s after the body leaves. If the axe is already flying, it hits what it meets through the damage owner|
|Player takes the only ball|The bowler chooses another. If none is left she waits, then speaks to staff|
|Item left on a machine|The machine stops and tries twice, then calls staff|
|Player walks on a golf hole|Residents wait up to 20 s, then play the next free hole|
|Cabinet hit|Glass, screen, panel and case break separately through the damage owner. A broken screen is dark and its play ends|
|Pin or ball removed|The spot stays empty. The machine reports `missing-pin` and staff bring a spare at the next opening|
|Game owner attaches during a turn|The turn finishes under the old owner. The new owner receives resting objects once|
|Game owner fails|Resident behaviour resumes from the resting objects|
|Room unloads during a cycle|Save the last read pins and the result already shown. On return the machine is `ready`. A ball below the floor is on the rack|
|Fast-forwarded time|Finish whole turns in the record. Never replay sounds or skipped cycles|
|Two people claim one lane|The earlier command wins. For the same instant, the lower person ID wins|
|Venue closes for good|State becomes dormant at the tenancy date. The fixtures stay until the tenancy owner clears them|

All fixtures of a room are built off scene and shown together with their collision. A model that fails is retried after 1 s and 4 s. Then that fixture is left out with its collision and places, and its ID is reported. UniClaw is the exception: its shipped cabinets show until the new ones are ready, and stay if they fail.

A feature whose `setup` throws stops every feature and the map from starting. `setup` therefore loads no models and catches its own data errors. With bad data it still returns the service, which answers `failed` with a reason, and UniClaw stays as shipped. A throw in `update` releases this feature and those that require it, so each venue's work is caught separately and only that venue is closed. A lane without pins, a target without a fence or an arena without an exit is never opened. A result from an older layout generation is thrown away.

Someone may restart a lane at any time by claiming a fresh rack. That starts at the 3.0 s row of the cycle and is ready 7 s later.

## Interfaces

Runtime code goes in `src/things/amusement-venue-interiors/`, Blender sources and the check tool in `tools/things/amusement-venue-interiors/`, and exports in `public/assets/things/amusement-venue-interiors/`.

### Provided

- `AmusementVenues.programme(unit, revision)` returns activities, counts, evidence, envelopes and reasons. The same input gives the same bytes.
- `attach(ticket, signal)` builds the fixtures on a published layout and resolves `ready`, `partial` with failed IDs, or `cancelled`.
- `fixtures(unit, kind)` lists `lane`, `return`, `target`, `cabinet`, `hole`, `set`, `arena`, `screen`, `desk`, `shoes` and `party`, with stable IDs, frames, envelopes and damage state.
- `bind(kind, provider)` lets a game item take over a kind of fixture and returns a removal that is safe to call twice. An unknown kind, or a kind that already has a provider, throws an error naming it.
- `claim(id, person, until)` returns `held`, `busy`, `reserved`, `closed` or `unsafe`. `release(token, reason)` ends it.
- `lane(id)` returns standing pins, phase, guard, bumpers, rack and last result. `rack(id, full)` and `bumpers(id, up)` are requests.
- `target(id)` returns the board frame, ring radii, cuts and whether the lane is clear. `report(id, contact)` adds a cut.
- `hole(id)` returns start, cup, borders, par, wet areas and the present sail angle.
- `set(id)` returns sockets, lock frames, clock, speaker and exit state. `arena(id)` returns cells, walls, bases and vests.
- `show(screen, rows)` draws text supplied by the owner of the score.
- `party(unit, booking)` and `read(unit, instant?)` return the party stage and the venue state. With an instant, `read` answers from posted dates and hours only, without weather.
- `on(event, listener)` delivers `ready`, `state`, `ball`, `pins`, `returned`, `stuck`, `cut`, `clear`, `fault`, `party`, `released` and `failed`. Each has the fixture, generation, serial and game time. Events for one ball always come in the order ball, pins, returned. An unknown event name throws. Events are queued and delivered after the machines have moved, at most 32 in a frame, which is chosen. A failing listener does not stop the rest, and a slow one delays later events but never the machine's own state.
- `audit(city)` and `stats()` report coverage and cost.

### Hooks for the items that depend on this one

|Consumer|Hook|
|---|---|
|sport-bowling|`claim`, `bind('lane')`, `lane`, `rack`, `bumpers`, the shoe counter and `pins` events, for ten and five pins|
|sport-axe-throwing|`bind('target')`, `target`, `report`, coach briefing state and `clear`|
|sport-mini-golf|`bind('hole')`, `hole`, course order, season state and a score card place at each start|
|game-arcade-cabinets|`bind('cabinet')` with screen texture slot, control sockets, stool place and state. It also owns prizes and tickets|
|game-escape-rooms|`bind('set')`, sockets, locks, clock, speaker and photo place|
|kitchener-bowling-and-indoor-fun, bingemans, games-on-tap-and-escape-rooms|`programme` with fixed observations that override the rules above|
|pub-and-bar-interiors, galaxy-cinemas-conestoga, university-commons-king-north, aok-craft-beer-arcade|Cabinets for their reserved slots, through `fixtures` of their own room|
|outings-with-friends, shop-service-flow, tickets-and-venue-entry|`claim`, `read`, front desk and party places|
|personal-records|`show` for a cabinet's own score table|

### Used

**Not built yet.** These are specs without runtime code today: shop-layout-generator, interior-layout-generator, furniture-asset-contract, sports-equipment-physics, sports-rules, commercial-unit-tenancy, business-hours-and-staffing, customer-demand, held-item-use and building-access-and-locks. They cannot be named in `requires` until they are registered, because a missing dependency stops the game from starting. `ctx.get` also throws for any ID not in `requires`. Until each one lands, this item uses the substitute below, written as one small adapter that is replaced later. The test halls use fixed layouts from this item's own data.

- **shop-layout-generator:** `prepare`, `publish`, `release`, `current`, `station`, `routeBatch` and `validate`. Activities are submitted as supplied operating envelopes. The UniClaw room will use its read-only adapter for authored rooms. Until then `clawRoom` gives this item its 52 poses directly.
- **interior-layout-generator:** `validate` for the walls of escape rooms, party rooms and the arena.
- **furniture-asset-contract:** `define`, `bind`, `points`, `reserve` and `release`. Every moving part declares its full swept volume. Until then this item keeps its own place claims.
- **sports-equipment-physics:** balls, pins, axes and golf balls. Until it is installed, residents use the formulas above with swept collision tests, and pins use bodies from physics-and-ragdoll through `registerBody`, `launch`, `sweep`, `drive` and `release`. Objects nobody is watching are at rest.
- **sports-rules:** the card family for scores. Until it is attached, a screen shows the lane number and standing pins, and no invented score.
- **commercial-unit-tenancy, business-hours-and-staffing, customer-demand:** `branch`, `hours`, `status`, `roster`, `duties`, `arrive` and `finish`. Without them a real venue uses the hours in its own data row, and a test hall uses a fixed roster of patrons. No code holds hours for UniClaw, so it stays always open as shipped. Never create people to fill a room.
- **Shipped services**, all to be listed in `requires` with feature-modules: physics-and-ragdoll, navigation, resident-model, character-animation, weather-system, environment-state, game-clock, save-state, damage-model, audio-system, night-light-rendering, level-of-detail, asset-pipeline, localized-text-system and material-library. asset-pipeline gives no service through `ctx.get`, so import its `loadLevel`.
- **game-clock:** register one participant with `participate`, so that `skip` finishes parties, resets, rain and season in the record. Game time runs at the speed of real time, so nothing here waits for a timer.
- **damage-model:** `registerPart` separately for the glass, screen, panel and case of each cabinet, with a known profile. An unknown profile only warns and is treated as masonry. Rooms already register the furniture and glazing made by `Room`, so never register the same UniClaw part twice.

### Code that is touched

|Existing code|Change|
|---|---|
|`casework` in `src/city-arcade.ts`|Split in two. The collision block of 0.902 × 1.058 × 2.172, the camera's sight boxes, the glass faces with their sound panes, the three plush toys in each case and the 13 `UniClaw` labels stay in the room builder. The visible case is merged into the room's own mesh today, so give it a mesh of its own first. It is hidden once instances of the new crane are attached at the same 52 poses, and stays if they fail|
|`Interiors.rendered` in `src/interiors.ts`|No change. This item adds a callback here to attach the models when a room is first drawn. The node tests build the room without models, so nothing they need may depend on one|
|`src/main.ts`|Add a getter for the QA control `walk.amusements`, beside the other QA getters|
|`tools/things/performance-budget/cases.mjs`|Milestone 6 adds the new performance case|
|`mechanisms` and `control` in `src/city-arcade.ts`|Kept. All eight instanced meshes keep their names and order, because the claw test finds `Crane rail` and `Gold plush`. game-arcade-cabinets may replace them later through `bind`|
|`clawRoom`, `mechanismsSign`|Kept. The room frame, signs, lights and aisles do not move|
|`src/city-university-rooms.ts`, `src/city-university-front.ts`, `src/city-university-roof.ts`, `city-arcade.action.*` messages|No change|
|`tests/city-retail.test.mjs`|Must pass unchanged, including the count of 52 claws|

`src/arcade.ts` and `src/shops-arcade.ts` draw covered walks, not games. Leave them alone.

Save version 1 under `waterloo.thing.1.amusement-venue-interiors`: last read pins, cuts and hit counts, missing pieces, faults, reset stage of each escape room and the open party ID. Damage, scores, stock and positions stay with their owners. The rain start and any season closure are saved too. The feature declares `version: 1` and an `accepts` guard. When a record fails the guard, `src/things/feature-modules/storage.ts` keeps it, reports it once and refuses every later write for that session. Venues then start clean, and new changes last only until the page is reloaded. Say so in the report.

Fixtures are rebuilt from the layout and this record on every load. Test halls are never saved and are gone after a reload.

## Coverage

campus.json, dated 13 December 2026, covers about 1.3 km around the campus. I converted each coordinate with the map's own scale, 80,920 m for a degree of longitude and 111,110 m for a degree of latitude from (−80.542, 43.47). Distances are from the centre of the map.

|Venue|City|Activity and count|Distance|Starting state|
|---|---|---|---:|---|
|UniClaw, 140 University Avenue West|Waterloo|52 cranes as shipped|0.7 km|open, building 1286020912|
|Splitsville, 341 Marsland Drive|Waterloo|24 ten-pin, arcade, parties|unmeasured|open|
|Bad Axe Throwing, 321 Weber Street North|Waterloo|axe, lane count inferred|2.0 km|open|
|TRAPPED, 100 Lodge Street|Waterloo|5 escape, 1 party room, cranes|unmeasured|open|
|Market Sports, 800 King Street North|Waterloo|2 outdoor courses of 18|4.8 km|open in season|
|The Ultimate Escape, 105 Lexington Road|Waterloo|5 escape|2.8 km|unconfirmed|
|VR Escapism|Waterloo|arcade|1.6 km|unconfirmed, its own site lists no Waterloo branch|
|Kingpin, 425 Bingemans Centre Drive|Kitchener|28 ten-pin, arcade, 3 escape, 4 axe, 2 outdoor courses of 18|outside|open, golf in season|
|Frederick Lanes, 385 Frederick Street|Kitchener|32 lanes, arcade|outside|closed since May 2026 until a reopening date is confirmed|
|Victoria Bowling Lanes, 280 Victoria Street South|Kitchener|20 five-pin|3.9 km|open|
|KW Escape, 259 Gage Avenue|Kitchener|12 games|3.3 km|open|
|Adventure Rooms, 283 Duke Street West|Kitchener|5 escape|4.0 km|open|
|Putting Edge, 4585 King Street East|Kitchener|18 indoor holes, arcade, parties|outside|open|
|Putt Social, 21 Charles Street West|Kitchener|9 indoor holes|outside|open|

That is seven rows in each city, 14 in all. Matching OpenStreetMap way 154084221 to Market Sports is my inference from its position. KW Escape's 12 games may be fewer rooms, so confirm the rooms before fixing 12 sets.

Only UniClaw is inside today's map, so it is the only real venue that can be attached now. The rest wait for their tiles and layouts. Until then the audit lists them as `waiting`, and test halls prove their equipment. The tenancy register does not exist yet either, so today `audit` can read only the 14 rows above. Milestone 6 needs the register before it can claim whole-city coverage. Building a test hall never counts as covering a venue.

**Laser tag.** The starting count is zero in both cities. Laser Quest is closed, NextGen VR is headset play, and the Kingpin arena is in Cambridge. Funvilla at 335 Gage Avenue was listed with laser tag in one summary, but its own page did not show it. Finish the arena in the test hall and attach it when the tenancy register confirms a venue.

**Left out with a reason.** Towne Bowl is disused, BATL on Agnes Street is closed, and the Strasburg Road axe listing, the Funvilla mini golf and OpenStreetMap way 1221129468 are unconfirmed. Way 1378107264 is a private roof course. Golf simulators, trampolines, karts, karaoke and billiard halls belong to other items.

Once built, the tenancy register is the authority. In both cities `audit` joins every unit whose trade is an amusement to exactly one result: `attached`, `authored`, `waiting`, `dormant`, `no-space`, `unconfirmed` or `rejected`, with evidence and count. A name found in only one list is reported as a difference.

## Art direction

**Shape.** One thing tells me the place from the door: bright pin decks, a wood wall of targets, glowing cabinets, black light on green lanes, or a heavy numbered door. Light the target and the walking route.

**Materials.** Lanes are maple with visible 27 mm boards and roughness 0.18. Approaches are satin at 0.35. Gutters are dark grey plastic. Pins are off-white with two painted bands and scuffed bellies. Axe boards are raw pine, fences dark steel mesh. Golf carpet is short green pile at roughness 0.95, with brick or painted timber borders. Cabinets are laminated board with vinyl art, steel coin doors and separate glass.

**Colour.** Bowling has a deep blue ceiling #1C2740, warm wood and one accent for each venue. Black light rooms use #161326 walls with four fluorescent paints. They glow only where ultraviolet lamps reach. The crane rows keep UniClaw's pink.

**Wear.** Approaches are dull before the foul line, and carpet is flat around each cup. Use clean, used and worn levels for 20%, 65% and 15% of fixtures, from the hash of the ID.

**Text and pictures.** All art and game names are original. Use the venue's name in plain lettering, without its logo.

**Sound.** Each sound comes from its source: ball, pins, cord motors, axe, sail or cabinet. In a room with 12 or more cabinets, play the nearest eight and one shared murmur. Original music only.

**Distance.** Lower detail keeps outlines, lights, lettering and the standing pins. Remove cords, screws and hidden undersides first. Pins at the far end are always real geometry, because players aim at them from 18 m.

**Assets.** Build with a Blender script that gives the same files each time. Export through asset-pipeline: `manifest.json` and exactly three GLB levels for each variant, with embedded PNG textures. The game has no KTX2, BC7 or ASTC loader, so textures count at full RGBA8 size. A prop may have at most 8,000, 2,000 and 500 triangles in its three levels, 8, 4 and 2 draw calls, and textures up to 1024. Lanes and fences are sections, at most 32,000, 8,000 and 2,000 triangles. Photograph each new asset under the same light beside the `bench` from art-reference-set. The new crane also stands beside the shipped one.

**Budget.** performance-budget gives a new item 1 ms, 32 calls, 100,000 triangles and 32 MiB on the laptop, and 2 ms, 16 calls, 50,000 triangles and 16 MiB on the phone. People are budgeted elsewhere. The tables below are planned from arithmetic. Nothing has been built or measured. The worst case is a 32-lane hall with 12 cabinets, as at Frederick Lanes.

|Part|Laptop triangles|Phone triangles|
|---|---:|---:|
|32 lanes with gutters and strips|32 × 220 = 7,040|32 × 120 = 3,840|
|16 ball returns|2 × 2,400 + 14 × 500 = 11,800|16 × 300 = 4,800|
|320 pins|20 × 420 + 300 × 72 = 30,000|320 × 40 = 12,800|
|16 machine fronts and guards|16 × 160 = 2,560|16 × 80 = 1,280|
|96 balls|96 × 96 = 9,216|96 × 48 = 4,608|
|32 screen cases|32 × 60 = 1,920|32 × 20 = 640|
|Screen letters, 180 on each|32 × 180 × 2 = 11,520|11,520|
|12 cabinets|12 × 700 = 8,400|12 × 300 = 3,600|
|Desk and shoe shelves|6,000|3,000|
|Bumpers and ramps|1,500|500|
|Shadows, nearest two pairs only|8,000|3,000|
|**Total**|**97,956**|**49,588**|

Score letters are instanced quads from one 512 by 512 distance-field atlas, so 32 screens cost one call and no large textures. The laptop uses at most 20 colour and 4 shadow calls, 24 in all. The phone uses at most 13 and 2, 15 in all.

The totals rely on reduced models for far pins, returns and cabinets. level-of-detail allows a reduced level only where it looks the same, so a level that fails its check stays at full detail and the builder must lower that model's full count to keep the total. The UniClaw crane therefore has at most 1,600 triangles at full detail, chosen so that all 52 fit with no reduction: 52 × 1,600 = 83,200. Phones use a 900 triangle variant: 52 × 900 = 46,800. Both fit even before the shipped cases' share is taken off. The shipped room mesh has 36,442 triangles with those cases in it, and the moving parts have 17,056, which do not change.

|Memory|Laptop|Phone|
|---|---:|---:|
|Three equipment maps, RGBA8 with mipmaps, 1024 or 512|16.00 MiB|4.00 MiB|
|Cabinet and sign art, RGBA8, 1024 or 512|5.33 MiB|1.33 MiB|
|Letter atlas, 8 bit|0.33 MiB|0.33 MiB|
|Geometry and instances|6.00 MiB|4.00 MiB|
|**Total**|**27.66 MiB**|**9.66 MiB**|

All equipment shares one set of maps, loaded once and passed to every model. If each GLB brought its own copy, six sets would break the laptop limit. The geometry rows are allowances, so measure them in Milestone 1. Every other hall must fit the same caps. Only the nearest hall is at full detail.

## Milestones

```json
[
  {"title":"Build the arcade floor and refit UniClaw","goal":"Make the programme rules, the five cabinet kinds with their states and breakable parts, the check tool and the first test hall, which mounts a room in the running game. Put the new crane at UniClaw's 52 poses without changing how a claw plays."},
  {"title":"Run ten-pin and five-pin lanes","goal":"Build lanes, pins, cord machines, ball returns, bumpers, screens and the shoe counter. Residents bowl whole turns, and the machine responds to any ball."},
  {"title":"Open the axe lanes and escape rooms","goal":"Build fenced lanes, targets that keep cuts, coaches who clear the lane, and escape room sets with sockets, a clock, a host's desk and a door that always opens from inside."},
  {"title":"Lay out indoor and outdoor mini golf","goal":"Build the seven kinds of hole, course routing, windmills, water, black light, season and weather rules, and residents who play in order."},
  {"title":"Finish laser tag, parties and the working day","goal":"Generate fair arenas with vests and bases, stage hosted parties, and give every post its work from opening to closing, including power cuts and reloads."},
  {"title":"Cover both cities within budget","goal":"Give every amusement unit in Waterloo and Kitchener one audited result, attach every venue whose layout exists, prove the consumer hooks and pass the laptop and phone budgets."}
]
```

## Acceptance checks

### Setup shared by all checks

None of these checks has been run. Positions and results come from code, data and arithmetic. The builder first confirms the poses in the game and records any correction.

Milestone 1 delivers `node tools/things/amusement-venue-interiors/check.mjs --case N --out DIR` and the QA-only control `walk.amusements`, with `reset`, `scene`, `place`, `force`, `hold`, `step`, `capture` and `trace`. None of these exists today. `force` sets a named draw, contact, model failure or power state, and throws on an unknown name. `hold` stops people from wandering. Later milestones add their own scene and forces: B in Milestone 2, A in 3, G in 4 and L in 5.

Use the `?qa` page in Chrome with Metal on Ralph, 960 by 540, device scale 1, with fresh storage. Set the date and randomness as the capture harness does: `when` is `2026-10-16T19:00:00-04:00`, a Friday, `sky` is Clear and `seed` is 12345. Its `prime` script must run before the page loads and its `/conditions` reply gives the time with a null report. Replacing `Date.now` alone is not enough. The item seed is 7.

Wait until `walk.things.ready` is true (it is a boolean, not a promise), the loading layer is hidden, fonts are loaded and, in Scene U, `Room.ready` has resolved. Then call `walk.freeze()`, `await walk.streaming.drain()`, `walk.update(0, true)` and `walk.render()`. `walk.amusements.step(n)` calls the game's own `update(1/60)` n times.

On the QA page the clock is pinned until `const clock = walk.clockQA.live()` is called. After that, pass long waits with `clock.skip({owner, id, reason, durationMs})`, using a new `id` each time. If a receipt says `interrupted`, skip the rest. Set rain with `walk.environmentQA.replacePins('amusements', {precipitation: 'rain', rateMmH: 2.6})` and end it with `clearPins('amusements')`.

Harness cameras always have a 56 degree field of view. The wide cameras here have 72 degrees, so `walk.amusements.capture` sets the camera itself after the update and before the render, then puts it back.

**Scene U** is UniClaw. From its ring in campus.json the room is 13.234 by 16.551, its yaw is 0.4500 and its origin is world (585.522, −320.201), in metres east and south. Building the room in node with the shipped code gives the same frame, floor y 9.586 and a 3.224 ceiling. It has no people. Both points below are on clear floor in that room.

- U1: player at room (−4.60, 1.414), world (581.995, −316.926), yaw 0.45 + 1.571 = 2.021, pitch 0.10. It faces crane 8 on the left wall, whose action point is at room (−5.354, 1.414).
- U2: camera at room (−3.20, 6.80), 2.70 up, looking to room (1.0, 1.0, −6.0). By sight lines in the data, 32 of the 52 front windows are visible from here.

The other scenes are test halls. The game has nothing that can hold a room outside the city, and `walk.go` works only inside the map. Milestone 1 builds the mount in the way the existing `walk.bodyLab` works: remember the player's pose, go to an open campus place, hide the city and its people, swap in a separate `PhysicsService`, and add the hall's floor, collision, camera blockers, light and patrons there. `reset` puts everything back, also after an error. Nothing in a hall is saved. Coordinates are in hall metres.

- **Scene B:** eight ten-pin lanes, x −8.0 to 8.0, z −22.792 to 13.0, 3.6 high. Pair centres are at x −5.258, −1.753, 1.753 and 5.258. Lane 3 is at −1.753 − 0.934 = −2.686. B1 is the player at (−2.686, 8.70), yaw 0, pitch 0.08, on the walkway behind the seats. B2 is a camera at (6.9, 3.1, 8.9), looking to (−2.0, 0.6, −12.0). Lanes 7 and 8 switch to five pins for named checks.
- **Scene A:** two axe lanes centred at x −1.83 and 1.83, with a lobby to z 11.0, 3.7 high. A1 is the player at (−1.83, 7.2), yaw 0. A2 is a camera at (3.4, 2.9, 10.2), looking to (−1.0, 1.4, 0). Two connected escape rooms of 4.20 by 3.60 open from the lobby.
- **Scene G:** indoor golf, 30 by 21, 18 cells, 3.6 high, and the same course outdoors at 54 by 37.8. G1 is the player 1.0 behind the start of the first windmill hole, facing it. G2 is a camera at the entrance corner, 3.2 up, looking to the opposite corner at y 0.
- **Scene L:** a 6 by 7 cell arena with briefing, vest and party rooms. L1 is the player in the first base cell, facing the middle. L2 is a camera 9.0 above the centre, looking down with the ceiling hidden.

### Checks

1. **Milestone 1, normal view.** At U1 (the shipped shop is always open) press E, step 78 frames, which is 1.300 s, and press E again. The rail is at 0.276 × sin(2.197 × 1.300) = 0.078 and crane 8's target is 0.074, so the claw wins. The toy lands in the hatch, and the prompt returns to its start on the 175th frame after the second press, the first past 2.915 s. The shipped code already does this in node. The new cabinet's glass, hatch and lamps line up with the claw. No finger passes through the case.
2. **Milestone 1, wide view.** From U2 capture before and after. Read the instance matrices, since only 32 fronts show: all 52 cranes have the same positions, 26 along the sides, 18 in the middle and 8 at the back. Fail the crane model and the shipped cabinets stay. The aisles, signs and door are unchanged. `tests/city-retail.test.mjs` passes without edits. In a hall with 20 slots see ten uprights, four cranes, two alleys, two hoops and two driving cabinets, with neighbours showing different pictures.
3. **Milestone 1, edges.** Ask for bowling with clear widths of 4.404, 4.405, 7.909 and 7.910. Expect `no-space`, 1, 1 and 2 pairs, because 900 + 2 × 3505 = 7910 mm. `bind` with an unknown kind throws. Break a cabinet's glass, then its screen. Each breaks alone and the picture goes dark only with the screen. Fail the hoops model three times. The hall opens without it and its collision, and names its ID.
4. **Milestone 2, normal view.** Stand at B1 with a resident bowling on lane 3 at 7.2 m/s and hit draws that leave pins 7 and 10. First contact with the head pin is 2.69 s after release, within 0.03 s. The bowler is a patron in `crowd.selected`, so the player can talk to her between turns. Read the screen from a camera 1.5 m in front of it and compare it with `lane(id)`. Without sports-rules it shows standing pins, not a score. Relative to D the guard is down at 2.0 s, the screen changes at 3.2 s, two pins land by 8.0 s and the lane is ready at 10.0 s. The same ball ID appears in the return at 9.7 s and rests by 11.2 s. Each time is within 0.05 s.
5. **Milestone 2, wide view.** From B2 run all eight lanes with releases 1.0 s apart. Each screen shows its own lane. No ball passes through the return, a person or another ball. On lanes 7 and 8 see five pins in a V, 0.914 wide across the twos. Bumpers rise 0.12 in 1.2 s and wait while a ball is rolling.
6. **Milestone 2, edges.** Roll balls at 3.50 and 3.60 m/s. The first stops after 3.50² / 0.70 = 17.50, short of 18.00, and calls staff. The second crosses D, because 3.60² / 0.70 = 18.51. Send a ball at the lowered guard. It stops and does not count. Place a limp test body across the lane at z −17.60 and force a cycle. The guard stops 0.05 above it. Stand the player at z −12.0. Nobody bowls, and movement input works on every frame. Remove one pin and cycle. Its spot stays empty and `missing-pin` appears once. Send nine balls to one rack. The ninth waits in the hood.
7. **Milestone 3, normal view.** At A1 a coach clears lane 1 and a resident throws. The axe turns once, lands 0.395 s after release within 0.02 s, and its centre of contact is at y 1.524 within 0.02 when the aim error is forced to zero. The edge is in the wood, not in front of it. The cut remains after the axe is pulled. Nobody crosses the fault line until 2.0 s after the last axe rests.
8. **Milestone 3, wide view and bodies.** From A2 see four targets, fences and the yellow line. Move the player to (−1.83, 5.0) 0.1 s before release. The coach raises her arm and the axe stays in the hand. Leave, and throwing resumes no sooner than 2.0 s later. Record 41 hits on one board. The latest 40 are separate cuts. At 120 hits the board is replaced at closing, at 119 it is not.
9. **Milestone 3, escape rooms.** Start a 60 minute game and close the door. The green button opens it on the next frame, before, during and after the game and with the power cut. End the game with three props moved and one taken away. After 15 minutes three are back, one is `missing` and the next group can enter. Capture the room from its doorway and from an upper corner.
10. **Milestone 4, normal view.** At G1 hold the sail angle at the start of a gap. The mouth is open for 1.55 s and blocked for 0.95 s, each within 0.03 s, and the two add to 2.5 s. A ball sent into the gap passes. One sent into a sail is pushed aside without entering it. Stand in the sail's path. It stops within 0.05 s and starts 2 s after the player leaves.
11. **Milestone 4, wide view.** From G2 follow residents from hole 1 to 18. Each exit leads to the next start and the 1.20 route stays open. Kinds count 4, 4, 3, 2, 2, 2 and 1, no kind repeats in a row and par is 50. At least nine holes have an accessible opening. Outdoors the cells cover 54 × 37.8 = 2,041 m² and indoors 30 × 21 = 630 m².
12. **Milestone 4, season and weather.** With no posted dates ask for 30 April, 1 May, 15 October and 16 October. Expect closed, open, open and closed. Ask with `read(unit, instant)`. Start a new page on 15 July and another in January by changing `when`. In July set rain to 2.6 mm/h and pass the time with `clock.skip`. The course is open at 9 min 59 s and closed at 10 min. At 2.5 mm/h it stays open. In January the pump is off, sails are tied and cups covered. Indoor golf is open throughout.
13. **Milestone 5, normal and wide views.** At L1 and L2 the arena has 20 walls and looks the same after a turn of 180 degrees, apart from team colour. Every cell has two open sides. Run 1,000 seeds: each arena is connected and none exceeds 20 walls. The arena's diagonal is only 22.1 m, so tag a vest at 29.9 and 30.1 m along the clear outdoor course hall of Scene G. Only the first counts. It is dark for 5.0 s. A wall between the two stops the tag. A player without a vest is never tagged or pushed.
14. **Milestone 5, the day.** Give the hall a fixed roster, a closing time of 23:00 and a party at 20:00, and move between times with `clock.skip`. The party moves to its table at 21:00, ends at 21:30 and the room is clean at 21:45. A second party whose guests never arrive is released 20 minutes after its start. With 24 lanes started there are two attendant posts, with 25 there are three. Leave one post unfilled and nobody appears. At 23:00 no new claim is accepted and staff shut down each row.
15. **Milestone 5, power and reload.** In Scene B cut the power at D + 6.0 s. The guard is already down and stays down, the lane goes dark, and on return the last read pins stand. Cut it again at D + 1.0 s. The guard falls within 0.5 s. Unload the hall at D + 4.0 s and mount it again without reloading the page. The result that was shown remains, the lane is ready and the ball is on the rack. No sound, claim, held body or listener is left. Reload the page with a damaged save. UniClaw opens clean, there is one report, and nothing is written over the damaged record.
16. **Milestone 6, whole map.** Run `audit` for both cities. The 14 starting rows appear once each, seven for each city, with their states. With today's map UniClaw is `authored` and no other venue is `attached`. Laser tag is zero in both cities. Towne Bowl, BATL and Laser Quest never open. Visit every attached venue in a normal and a wide view. Each hook in the consumer table answers a small test client.
17. **Milestone 6, reduced detail.** From B2, U2, A2 and G2, and through each open entrance from 9 m, compare full and chosen reduced detail with time held. As level-of-detail requires, every pixel has the same coverage and differs by at most 1 of 255 in any channel. A model that fails keeps its full level. Lettering and standing pins match by eye. Compare each new asset with the art reference bench under the same light.
18. **Milestone 6, performance.** Build a 32-lane hall with 12 cabinets, every lane cycling, and view it from the back corner. Call `registerCost` for this item and add a hall case to the probe, whose cases today are only `budget-quad` and `budget-shops`. Use its MacBook Air at 1280 by 720 and Pixel 7 at 844 by 390. Read `walk.info()` straight after `walk.render()` for calls and triangles, with this item on and off. Its `ms` is a smoothed average, so take time and memory from the probe. The item adds at most 100,000 triangles, 32 calls, 32 MiB and 1 ms at the 95th percentile on the laptop, and 50,000, 16, 16 MiB and 2 ms on the phone. Repeat three times, and also in Scene U and Scene G. Enter and leave 20 times. Geometry, texture, body and listener counts return to those after the first visit.

## Out of scope

- sport-bowling, sport-axe-throwing, sport-mini-golf, game-arcade-cabinets and game-escape-rooms own the player's games, controls, puzzles, prices, tickets and prizes.
- sports-rules owns scoring, and sports-equipment-physics owns how balls, pins and axes move.
- tabletop-and-bar-games-equipment owns air hockey, foosball, shuffleboard and pool tables. pub-and-bar-interiors owns arcade bars and billiard halls.
- restaurant-seating, checkout-counters-and-tills, commercial-washrooms and the food items own the tables, tills, washrooms, kitchens and bars inside these venues.
- golf-carts-and-go-karts owns karts. Trampoline parks, golf simulators, headset arenas, karaoke and roller skating need their own items.
- Named landmark items own exact outsides and any surveyed room that replaces a generated one.
- Venues in Cambridge, Brampton and Mississauga are outside the two cities.
