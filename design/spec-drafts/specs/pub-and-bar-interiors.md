# Pubs, sports bars and student bars

## Summary

Every pub and bar in Waterloo and Kitchener gets a room that matches the kind of place it is. A neighbourhood pub has a long bar, booths and a dartboard, a sports bar has screens on every wall and a billiard hall is mostly tables. The room cheers a goal. Residents shoot pool, throw darts, answer trivia and sit on the patio in season. On busy nights someone stands at the door, and a drunk patron may start an argument that turns into a shove and sometimes a fight.

## References

Undated pages were read on 24 December 2026. No video was played, so each timing comes from shipped code, a dependency or a stated choice.

- [OpenStreetMap through Overpass](https://www.openstreetmap.org/), queried 24 December 2026. The two cities hold 23 pubs, 17 bars, 8 nightclubs and 1 beer garden. Take the names, levels and hours.
- [Hours of liquor sale and service](https://www.agco.ca/en/alcohol/hours-liquor-sale-service-and-delivery), Alcohol and Gaming Commission of Ontario. Service runs from 09:00 to 02:00, or to 03:00 on New Year's Eve, and all signs of service are cleared 45 minutes later.
- ["Hotspots" for aggression in licensed drinking venues](https://onlinelibrary.wiley.com/doi/10.1111/j.1465-3362.2011.00377.x), Graham and colleagues, June 2012. Abstract only. Take the places of 1,057 Toronto incidents.
- [Guardians and handlers](https://onlinelibrary.wiley.com/doi/10.1111/j.1360-0443.2005.01075.x), Graham and colleagues, 2005. 1,334 weekend night visits to 118 large Toronto bars and clubs.
- [Preventing Barroom Aggression](https://www.toronto.ca/legdocs/mmis/2009/ls/comm/communicationfile-9866.pdf), Graham and Purcell, Centre for Addiction and Mental Health. Severe aggression by patrons was seen on fewer than 5% of observations.
- [Private Security and Investigative Services Act, 2005](https://www.ontario.ca/laws/statute/05p34), Ontario. Paid door guards need a licence and must identify themselves when asked.
- [Canada's Guidance on Alcohol and Health](https://www.ccsa.ca/sites/default/files/2023-01/CCSA_Canadas_Guidance_on_Alcohol_and_Health_Final_Report_en.pdf), January 2023. A standard drink holds 13.45 g or 17.05 ml of pure alcohol.
- [World Darts Federation rules, hosted copy](https://soren-sogaard.com/images/ssfiles/en/dartregler.pdf). The centre of the bull is 1.73 m above the floor and the throwing line is 2.37 m from the face of the board.
- [Seven foot pool table dimensions](https://www.maximillianogameroom.net/post/7ft-pool-table-dimensions) and [regulation sizes](https://www.wpa-pool.com/pool-table-dimensions-regulation-size-explained/). The playing surface is 78 by 39 inches, which is 1.981 by 0.991 m, and the bed stands 29.25 to 31 inches high.
- [Morty's](https://mortys.com/about-us/) opened in 1981 and moved to 272 King Street North on 27 July 2000.
- [Ethel's Lounge](https://explorewaterloo.ca/listing/ethels-lounge/). Walls crowded with memorabilia, a patio, live music on Wednesday and trivia on Sunday from 19:00 to 21:00.
- [Trivia at Molly Bloom's](https://allevents.in/waterloo/trivia-night-molly-blooms-irish-pub-university-waterloo/10000712661749477), listing for 20 September 2023. Take Wednesday at 20:00.
- [Aurora Pool and Darts](https://search.dartslive.com/ca/shop/748100030) has pool and electronic dartboards. No table count was found, so it is inferred.
- [GTA V darts at the Yellow Jack Inn](https://www.youtube.com/watch?v=bN0bjN827W0). Not watched. Compare the thrower's stance.
- Shipped code: `molly()` in [shops-east.ts](../../src/shops-east.ts), the patio in [shops-arcade.ts](../../src/shops-arcade.ts), `television()` in [west-tv.ts](../../src/west-tv.ts), `resolveStrike` and `hit` in [connections.ts](../../src/connections.ts) and [encounters.ts](../../src/encounters.ts).
- Dependencies: [shop layout generator](shop-layout-generator.md) and [restaurant seating](restaurant-seating.md). `bar-counters-and-taps` has no spec yet, so each use of it has a fallback here.

## Player experience

I walk up King Street on a Friday in October. I hear the room before the door. Six people wait along the wall, and a guard with a licence tag nods me in.

Inside, bottles glow behind a long bar. I press E at the order point as I do today. When the puck goes in, the red light flashes on every screen at once and the room shouts. On Wednesday a host stands on the stage, and tables lean in over answer sheets.

Around midnight a man who has been drinking turns on the person who bumped his arm. Usually a friend pulls him away. Now and then somebody swings, a glass breaks and the guard walks him out. If I bumped him, he turns on me. I can walk away, or hit him and have the guard come for me.

**A good version.** Every venue reads as its own kind of place from the door. The way to the bar is open. Screens agree. A fight has a cause I could have seen and leaves a mess until staff clear it.

**A bad version.** Every pub is the same brown room with a new sign. A cue passes through a person. Sober people fight at noon, or a fight breaks out every night. The guard teleports me outside or takes control of my body.

No action here adds a button. Ordering, sitting and punching work as they do today. A free pool table offers the pool prompts the game already has. Darts and trivia show none until their own items register one.

## Behaviour and numbers

### Which venue is which

Each venue has one profile, which decides the fixtures and the mood, never the walls. Evidence for a venue wins over its profile. These numbers are chosen.

|Profile|Screens: seats per screen, minimum, maximum|Pool tables|Dartboards|Stage|Wall character|
|---|---|---:|---:|---|---|
|House pub|24, 1, 4|0 or 1|1|small|framed photographs, mirrors, wood panels|
|Student bar|16, 2, 6|1 or 2|1|small|posters, painted slogans, neon|
|Sports bar|10, 4, 12|2|2|none|sweaters in frames, pennants, screens|
|Craft taproom|40, 0, 2|0|0|none|tile, chalk list, tank views|
|Billiard and darts hall|20, 2, 8|as many as fit, up to 12|2 to 6|none|cue racks, lamps over tables|
|Arcade bar|40, 1, 2|0 or 1|1|none|dark paint, coloured light, cabinets|
|Live music bar|40, 0, 1|0|0|full|gig posters, black stage wall|
|Lounge|none|0|0|none|low lamps, curtains, dark walls|

Screens are `max(minimum, min(maximum, ceil(seats / seats per screen)))`. Seats are the indoor places published by restaurant-seating and the bar. A house pub with 36 seats has 2 screens, and a sports bar with 41 has 5.
### The bar

Ask the layout generator for the bar as its food counter. Its shape is 0.75 m deep, 1.20 m clear in front and 0.90 m behind. Make the length `L = clamp(1.80 × floor(0.60 × W / 1.80), 3.60, 10.80)` metres, where W is the clear length of the longest usable wall. The 1.80 m step is the generator's station width, and 60% is chosen.
A 3.60 m bar plus a 0.90 m staff opening needs a 4.50 m wall. Otherwise request the generator's 1.80 m station and report `short-bar`.

Stools stand 0.70 m apart, as in restaurant-seating. Leave 0.90 m of bar without a stool at the order point. The count is `floor((L − 0.90) / 0.70)`.
Put one tap tower on each full 3.60 m of bar, up to three. Put lit bottle shelves on the wall behind for the full length less 0.60 m at the register. bar-counters-and-taps owns those models. Until it exists, use `service`, `tapware` and the authored bottle wall in `molly()`, moved unchanged into a shared function that both call.

### Games and their space

Give the layout generator these envelopes as fixed operating envelopes. Nothing else may stand inside one, and the 1.20 m main route may not cross one.

- **Pool table.** The playing surface is 1.981 by 0.991 m and the bed is 0.762 m high. The outer frame is 2.260 by 1.270 m, chosen for a 0.140 m rail. With a 1.473 m cue all round, the envelope is 4.927 by 3.937 m. If that does not fit, use 1.321 m cues, for 4.623 by 3.633 m. Otherwise place no table.
- **Several tables.** Side by side they share one cue strip. A row of n tables is `0.991 n + 1.473 (n + 1)` metres wide, so two need 6.401 m.
- **Dart lane.** It is 1.50 m wide and 3.45 m long. The length is 0.08 m of cabinet, 2.37 m to the throwing line and 1.00 m for the thrower. The bull is 1.73 m above the floor. The width is chosen. The lane may touch a wall but not a door swing.
- **Small stage.** It is 2.40 by 1.80 m and 0.20 m high, chosen. A full stage is 4.80 by 2.70 m and 0.31 m high, close to the one in Molly's. Leave 1.20 m clear in front.
- **Drink rail.** It is 0.25 m deep and 1.07 m high, with one standing place each 0.60 m, both chosen.- **Arcade cabinet slot.** It is 0.80 by 1.50 m including the player's standing space, chosen. game-arcade-cabinets and amusement-venue-interiors own the cabinets. An unfilled slot becomes a drink rail.

Fill the room in this order: exits and routes, bar, kitchen and washrooms from the generator, one minimum seating group, the first game or stage of the profile, more seating, second and later games, drink rails. If the space runs out, remove from the end of that list. Never narrow a route or shrink an envelope. Halls place tables before seating but always keep 12 seats, a chosen minimum.

### Seating

Use restaurant-seating for all of it. Its pub rooms cycle High, booth, Four and High. A sports bar and a student bar request High, High, booth and Four. A craft taproom requests Shared, High, Four and High. A lounge requests booth, Pair, booth and Pair. These three lists are chosen. Pass them as the programme in `RestaurantSeating.plan`. If it accepts no list, use its pub cycle and report `seating-default`.

One physical stool has one owner and one place ID. Use the bar stools of bar-counters-and-taps if it registers them, and otherwise restaurant-seating's Tall stool.

### Capacity

Capacity is `floor(public area / 1.20)` people including staff, chosen as a crowded standing room. Subtract every game envelope and the stage before dividing. A zero result fails the audit. A published capacity for a real venue wins. customer-demand decides how many come.

People inside is a count, not a number of bodies. The shipped crowd selects at most 43 people near the player, or 26 on a touch device, less any it has reserved. `crowd.guidance` only sends a body walking to a point, so this item poses seated, playing and cheering patrons itself. Patrons who can be talked to must be in `crowd.selected` with a numeric ID, as Molly's patrons are now. `Crowd.find` rebuilds that list from `room.patrons` about every 0.23 s, so move a patron by changing that entry, not the selected copy.

### Screens

- Use a 43 inch screen of 0.952 by 0.535 m over a bar, a 55 inch screen of 1.218 by 0.685 m on a wall and one 75 inch screen of 1.660 by 0.934 m in a sports bar with at least six screens. All are 16 by 9.
- The lower edge is at least 1.70 m above the floor and the upper edge at least 0.10 m below the ceiling. Tilt a screen down by 8 degrees if its centre is above 2.20 m. These are chosen.
- All screens on one channel in one venue share one texture, so they cannot disagree. A venue uses at most four channels. A house pub uses one. A sports bar uses up to three.
- Redraw a channel at most 23 times a second, the cap `west-tv.ts` already uses, and only while a screen on it is within 15 m or in view inside the loaded room. A screen seen through the window from farther away redraws twice a second, chosen.
- At most two real lights carry the picture's average colour into the room, updated every 0.25 s. Both limits are chosen.

television-channels decides what a channel shows, sports-broadcasts provides games, and simulated-local-sports-results decides scores. Until they exist, this item draws one original hockey broadcast: white ice, a red centre line, twelve moving skaters, a puck, and a score strip with KIT for Kitchener and a three-letter code for the visitor.

On a Rangers home date use the opponent and start time already in events-calendar, series `kitchener-rangers-fans`. On other nights show an original replay marked REPLAY. The fallback lasts 150 minutes from the listed start: three periods of 40 minutes and two breaks of 15. A 19:00 game ends at 21:30, and the final score stays up until the calendar's 22:00 close. For goal times seed `random` from `src/geo.ts` with a hash of the occurrence ID. Draw 3 to 8 goals with equal chance, then a side and a different minute of play from 0 to 119 for each. A tie stays a tie. A results owner's score replaces the fallback only between games.

### When a goal goes in

The goal is one event with one time T.

1. At T the puck enters the net on every screen on that channel.
2. At T + 0.15 s the goal light flashes and the horn starts on the broadcast.
3. Patrons who support Kitchener and can see a screen react. Seeing means the screen centre is within 15 m and 55° of the way the head faces, with a clear physics ray. Do not ask perception, which reads 0 light in a room without a baked light image. They react after 0.20 to 0.70 s, each with a seeded delay. For a Kitchener goal 60% call out, 25% raise an arm or stand and 15% only look. For a visitor's goal 50% groan, 10% clap and 40% do nothing.
4. The cheer lasts 2.5 s and everyone is back in place by T + 5.0 s.

The shares and times are chosen. A drink in the hand stays level. Someone with a body directly behind the chair stays seated. A pool player or dart thrower in mid-action finishes first, then reacts if T + 2.0 s has not passed. A second goal within 5 s extends the cheer without restarting poses.

### Residents at the pool table

game-pool owns a real game with rules. Until it registers a table, pairs of patrons play. A free table gives the player the prompts `poolTable` already ships, Break the rack and Sink the yellow. A table in use shows none.

The balls use the shipped `Billiards` class in `src/west-pool.ts`, which has sliding, rolling and collisions. Its bed is a fixed 1.168 by 2.337 m and `hit(angle)` has only two speeds, 2.28 and 9.4 m/s. Add optional bed size and speed arguments whose defaults leave the existing rooms unchanged. Use twelve authored shots with a cue ball, one target ball and one pocket each, at 1.2 to 2.0 m/s.

These times were calculated from that class's constants. Stepping the class alone in Node, outside the game, gave the same times within 0.004 s. The cue ball travels 1.0 m to contact and the target 0.6 m to the pocket. At 1.0 m/s the target stops short.

|Stroke|Contact|Ball drops|Cue ball rolls on|
|---:|---:|---:|---:|
|1.0 m/s|1.564 s|never|0.10 m|
|1.2 m/s|1.219 s|2.658 s|0.19 m|
|1.4 m/s|1.003 s|2.042 s|0.29 m|
|2.0 m/s|0.650 s|1.250 s|0.70 m|

One turn uses these chosen times, except for the ball times above.

1. The shooter walks to the shot's stance. If a body blocks the stance or the cue's sweep, wait up to 6 s, then choose the next clear shot. If none is clear, chalk and talk for 10 s and try again.
2. Bend and aim for 1.8 s, with two practice strokes.
3. Strike with the shipped `poolStroke` pose. Its tip meets the ball 0.475 s after the stroke begins, and the ball moves then.4. The sound plays at each contact, and the ball drops when it reaches the pocket.
5. The shooter stands after 0.6 s and steps away. After 8 to 14 s the other person shoots.

A hand or body never moves a ball. When four target balls are gone and nobody is within 1.0 m, a player racks them again over 12 s.
### Residents at the dartboard

game-darts owns the player's game and any dart that hits a person. Until then residents throw. A thrower stands with the front foot behind the line at 2.37 m, raises the arm for 0.7 s and lets go 0.12 s into the forward swing. The dart flies for 0.45 s, a mean of 5.27 m/s, and sticks in the board. Three darts leave 2.2 s apart. Then the thrower pulls them out in 2.5 s and the next person throws. All these times are chosen.

Landing points use a normal spread around the aim point of 45 mm, plus 10 mm for each standard drink above 2, up to 95 mm, all chosen. A dart outside the 225.5 mm radius lands in the surround. Outside the surround's 0.35 m radius it hits the wall and falls.

Nobody releases a dart while any body is in the lane or within 0.40 m of its edges. Test this again on the release frame. A dart that meets a body after release falls without injury until game-darts takes over. Glass and walls stop it.

### Trivia and stage nights

Keep these weekly nights in this item's own table and run them from GameClock: trivia at Molly's on Wednesday from 20:00 to 22:00 and at Ethel's on Sunday from 19:00 to 21:00, and music at Ethel's on Wednesday from 19:30 to 22:30. The two-hour length at Molly's and the music hours are chosen. A venue without evidence gets no weekly night. The shipped `EventsCalendar.register` can only cancel, reinstate or move sessions it already has. Move the nights there once it can add one.

At the start the host takes the stage, the music stops and up to eight occupied tables receive an answer sheet and a pencil. The host speaks a question for 6 to 10 s and waits 45 s. After ten questions there is a 10 minute break. Until game-trivia-night supplies the words, use twenty original questions about the game's Waterloo, without a score. If nobody can host, no sheets appear and the board by the door says TRIVIA CANCELLED.

### Patios

restaurant-seating owns the tables and its season rule. In Uptown the permission runs from 1 April to 31 October with 1.80 m clear access. Kitchener keeps 2.50 m, or 1.80 m if tables are at least 0.70 m inside the edge. This item adds the edge, light and heat only where a real outdoor polygon exists.

- The rail is 1.07 m high, chosen, with a 1.20 m gate, the minimum restaurant-seating states.
- Hang bulbs at 2.40 m, one each 0.60 m, lit from sunset to closing.
- Put one heater to each four tables. It is lit below 12 °C while someone sits within 2.5 m, both chosen.
- People leave the patio when rain reaches 0.5 mm/h, unless an umbrella or roof covers their place. New people do not sit out below 5 °C. Both limits are chosen.
- Stop patio service at 23:00, chosen, unless the venue's own hours say otherwise.

### Hours and the end of the night

business-hours-and-staffing decides when a venue is open. alcohol-cannabis-and-age-rules decides sales. Until it exists, use the Ontario hours. For a venue that closes at 02:00:

|Local time|What happens|
|---|---|
|01:30|Staff call last orders, a chosen half hour before the end of service|
|02:00|No drink is sold. Music falls to a quiet level over 10 s. Main lights rise to full over 20 s|
|02:00 to 02:30|People finish and leave in groups. No resident enters|
|02:45|All glasses are off the tables. Anyone left is asked to go|

A venue that closes at time C before 02:00 calls last orders at C − 30 minutes, stops selling at C and clears by C + 45 minutes. On New Year's Eve a venue with the later hours moves all rows one hour later.

### Door staff on busy nights

A busy night is one of these, all chosen:

- Thursday, Friday or Saturday from 21:00 until 45 minutes after service ends, in a student, sports or live music venue.
- Any night when forecast attendance is at least 70% of capacity.
- Any night with a ticketed show, or a watched home game in a sports bar.

A service night belongs to the date it opened. At 01:30 on Sunday the Saturday row still applies.

Post `min(3, ceil(expected people / 100))` people. With zero expected there is no post. The first stands outside, 0.60 m to the latch side of the door and never in its swing. The second stands inside facing the bar, and the third walks the floor.
private-security-and-bouncers owns the guards, ID checks and refusals. queues-and-waiting owns the line. This item supplies the posts, the line's path, the count of people inside and the barred list. The line runs from 1.20 m beside the door along the wall, away from the nearest neighbour's entrance, and keeps 1.80 m of sidewalk clear. Otherwise it forms inside the entry or not at all.

Until those items exist, a rostered resident holds each post, lets everyone in except barred people and counts actual door crossings. At capacity the guard lets one resident in for each person out, and shows the player an open palm and says the room is full. A player who walks past is not blocked but is asked to leave.

### Drinking

intoxication-states owns how drunk a resident is and shows it in gait and speech. Until it exists this item counts each patron's standard drinks, only for darts and quarrels.

The food catalogue's pint is 568 ml, but it records no strength, so 5% is chosen. That is 28.4 / 17.05 = 1.67 standard drinks. Subtract 1.0 for each hour, a chosen simple rate, and never go below zero. Count a drink when its service receipt is final. A cancelled order or a nonalcoholic draft adds nothing. A pint at arrival and one every 30 minutes gives 1.67, 2.84 and then 4.01 at one hour.

When a room loads, give each patron a seeded arrival time earlier that evening and count the pints since then.
A patron is **heated** at 4.00 or more. The bartender stops serving at 6.00, and that refusal can itself cause a quarrel. Both limits are chosen. Once intoxication-states exists, its willingness to fight replaces the heated test.

### How a quarrel starts

The game clock runs at real speed. Every ten minutes, test each open venue whose room is loaded with the player within 40 m. Skipped or held time makes no tests. Let D be the number of heated patrons present, up to 20. Let `C = clamp(1.5 × people / capacity, 0.5, 1.5)`. The chance of a quarrel is `0.004 × D × C`. It is exactly zero with D = 0, 0.040 with 10 heated patrons in a room two thirds full, and at most 0.120.

In the steps below 40% of quarrels reach a shove and 35% of those reach a fight, or 0.14. At 0.040 a test, ignoring the gap below, a visit gives:

|Real time inside|Tests|Quarrel|Fight|
|---|---:|---:|---:|
|30 minutes|3|1 − 0.96³ = 0.115|1 − 0.9944³ = 0.017|
|2 hours|12|0.387|0.065|
|3 hours|18|0.520|0.096|

Two hours is a little above the study's 5%.
Allow one quarrel at a time in a venue and none for 30 minutes after the last. No unseen fight hurts anyone.

Choose the place from the study's figures for the five places a pub has, which total 43.6%:

|Place|Study|Share|Usual cause|
|---|---:|---:|---|
|Near the bar|15.7%|36.0%|someone pushed in, or service was refused|
|At tables|13.1%|30.0%|a remark about the game, or a taken seat|
|Aisles|6.2%|14.2%|a bump and a spilled drink|
|Entrance|4.5%|10.3%|refused entry|
|Pool area|4.1%|9.4%|a disputed shot|

If the drawn place has no heated patron within 3 m, use the place of the heated patron with the highest count, then the lowest person ID. A room without a pool table gives the pool share to tables. The other person is the nearest adult within 2 m who can be seen, who is not staff and who is not already in a quarrel. With nobody there, no quarrel starts.

### From words to blows

Let Q be the moment the first person turns.

1. **Cause, Q − 1.0 s.** Play the visible cause first: the bump, the refused glass or the missed shot. If anything blocks it, stop without a quarrel.
2. **Words, Q to Q + 4 s.** Both face each other 0.9 m apart and speak. Send perception a `shout` sound, since it rejects a kind it does not know.
3. **First branch, Q + 4 s.** 60% settle. One turns away or a friend leads him off. 40% go on to a shove.
4. **Shove.** Hands land 0.35 s after the push begins, if the other person is within 0.95 m and nothing solid lies between. The other person moves back up to 0.6 m through the ordinary body solver and stops at any obstacle. If the hands do not land, nobody moves and the next step still happens. A shove does no damage by itself.
5. **Second branch, 2.0 s after the shove.** 65% are pulled apart by friends or stop. 35% become a fight.
6. **Fight.** Neither fight-or-flight-response nor resident-combat-behaviour is built. Once they are, call `FightOrFlight.threaten(personId, {kind:'miss', by, at, seen})` for the person shoved, let that service decide whether they fight, back off or run, and give the aggressor to resident-combat-behaviour. At most three residents may be hostile to one target.
7. **End.** A fight stops when one person is down or gone, when door staff take hold, or after 12 s, when the aggressor gives up.

The shares and times are chosen.

Until those two items exist, this item runs the pair itself, because the shipped `Encounters` only fights the player. Both people swing until step 7. Use the player's punch timing: the fist can connect from 0.133 to 0.32 s after the start, the swing ends at 0.48 s and reach is 1.28 m. Leave 1.1 to 1.6 s between swings, chosen. First call `Encounters.register(id)` for both people, because the damage model rejects a body it does not know. Send each landed fist once to `DamageModel.contact(target, actor, 'fist', details)` with the keys that call returned. Each takes 20 points, and a resident has 60, 80 or 100. A swing blocked by glass, a wall or a third body hits that instead. Move both bodies with this item's own room collision, because `Encounters` refuses every position inside a building.

Draw each branch from a separate seeded stream using the venue, the service date, the quarrel number and the step.

### When it is the player

**Bumping someone.** If the player walks into a heated patron who holds a drink at 1.5 m/s or more, the drink spills. An ordinary walk is 1.93 m/s, so walking straight into someone counts. With chance 50% that patron starts at step 2 with the player as the other person.

**Walking away.** If the player gets 3 m away before Q + 4 s, the patron stops and mutters. After a shove he follows for up to 6 m or 8 s, then stops. The player keeps full control in every step.

**Hitting first.** The player's punch works as it does today at any moment. `Connections.hit` remains the only path for that contact, and it already files an Assault incident, so this item files none. Today `Encounters` answers for the person struck. Indoors it can swing back within 1.05 m or fall, but cannot chase or flee. This item only sends door staff.

**Being thrown out.** Door staff who saw or were told of a fight go to its aggressor. Whoever made the first shove or first landed blow is the aggressor. If the player was shoved first and hit back, the staff remove the other person and only warn the player.

### Door staff and a fight

1. Raised voices make staff look. A shove or a fight sends them if a clear physics ray of at most 15 m joins their head to either person's chest. Otherwise a bartender with a clear ray tells them after 3 s. That message belongs to this item, because the shipped gossip carries only the station shove.
2. The nearest one who is free walks at 1.6 m/s, chosen as a fast walk.3. Within 0.9 m the guard says to stop. After 0.8 s the guard takes the aggressor's arm. If the aggressor swings, the guard steps back 0.4 m and tries again after 1.5 s, up to three times. Then staff call police through police-response, or, until it exists, stand between the two and wait.
4. They walk out together at 1.0 m/s by the shortest public route. If the door is blocked they wait beside it. The aggressor is released 3.0 m outside.
5. The guard returns to the post. The aggressor is barred until the venue next opens and walks away.

The guard never takes control of the player's body. The guard says to leave and points at the door. While the route to the door shrinks by at least 1.0 m in each 4 s, the guard only follows. Otherwise the guard pushes: hands land after 0.35 s, the player moves at most 0.6 m toward the door and the next push comes at least 1.5 s later. Outside, the player is barred the same way and is asked to leave again on walking in. After a third time that night, report trespassing to police-response if it exists.

If no door staff are on duty, a bartender asks people to stop from behind the bar and does not grab anyone.

### Things that break

Bottles, glasses, screens, stools, cues, frames and dartboards register through `DamageModel.registerPart` with a stable key and one of its known profiles. An unknown profile becomes masonry with only a console warning. Register bottles and screens as `glass`, which one 20 point fist breaks. `plastic` would only be marked. A bottle hit or knocked down leaves shards. A broken shelf bracket drops its row. A broken screen loses its picture while the others go on.

Staff sweep a bottle in 20 s once nobody is fighting within 4 m. Replacements arrive when the venue next opens, both chosen. A broken part stays broken in the save, so call `bindOwner` once, then `beginRepair`, `advanceRepair` and `finishRepair` with `replacement` and `clear` true. Offer cues, bottles and stools to improvised-melee-weapons once it exists.

The damage model already registers each room's seats and barriers under keys numbered in creation order. Do not register those again. Add new blocks and seats after the authored ones, or saved damage moves to another object.

A pool table is 300 kg, chosen for a slate bed. A person does not move it. If a car does, the balls fall and play stops there until the venue reopens.

## States and edge cases

### Venue states

|State|Enter|Leave|
|---|---|---|
|Planned|programme and layout accepted|layout generation changes|
|Loading|the interior runtime asks for the room|every required fixture is ready, or one fails|
|Closed|hours say closed|opening time|
|Open|opening time and staff present|last orders|
|Last orders|30 minutes before service ends|service ends|
|Clearing|service ends|45 minutes later, then Closed|
|Suspended|room unloads, or power or staff are lost|the cause ends|

**Failure while loading.** An error thrown in this feature's `setup` stops every feature and the game's start, and one thrown in `update` releases this feature. Catch every fixture error inside this item. Build all fixtures of one venue off scene and publish them in one step with their collision. If a model fails, retry twice, 1 s and 4 s later. Then leave out that fixture with its collision and places and report its ID. If the bar, a route or the door fails, keep the previous room. A result from an older generation is thrown away and its buffers are released.

**Leaving and returning.** When the room unloads, stop games, the host and any quarrel. Release hands, sounds, poses, claims and places in that order. If the player returns within 60 s, people and balls are where they were. Later, rebuild the scene from the clock and the seed.

**Reload during a quarrel.** A quarrel is not saved. After loading, both people stand apart and calm. The next quarrel obeys the 30 minute gap.

**Barred people.** Save venue key, person key and the next opening, and drop the record then or when the tenant changes.

**Interrupted actions.**

|Action|Interrupted by|Result|
|---|---|---|
|Pool stroke before contact|body in the sweep, goal, fire, quarrel within 4 m|no ball moves, the shooter stands|
|Pool stroke after contact|anything|the balls finish rolling|
|Dart before release|body in the lane|the arm comes down and the dart stays in hand|
|Trivia question|fight, power loss, host leaves|the host stops. Go on within 5 minutes or end the night|
|Quarrel words|the other person leaves, either sits in a car, room unloads|end with no shove|
|Shove before contact|a body or wall comes between|no push. The next branch still runs|
|Escort|guard is hit, door blocked, person falls|follow Door staff and a fight. Leave a person who is down to onlookers-and-helpers|

**Death or a gun.** A gunshot, fire or vehicle inside cancels every activity here. Door staff do not approach a gun or blade. They move people out and call police.

**Who decides.** alcohol-cannabis-and-age-rules decides refusal over the limit of 6.00 here. private-security-and-bouncers decides entry. A real floor plan decides size and count. events-calendar decides which Rangers games are cancelled.

**Power loss.** Screens, neon and the jukebox stop, and exit lights stay on. Games end after the current stroke. After 5 minutes staff stop serving and people leave as at closing. When power returns, screens join the broadcast at the present moment.

**Floors and windows.** The 40 m test requires the player on the same level or in the same open volume. A player outside the window counts. Guards use stairs or the lift.

**Children.** No resident under 19 is chosen for a quarrel, holds an alcoholic drink or stays after 21:00, a chosen hour. A child within 4 m stops a quarrel's shove branch, and the two people settle.

## Interfaces

Put runtime code in `src/things/pub-and-bar-interiors/`, Blender sources and the check tool in `tools/things/pub-and-bar-interiors/` and exports in `public/assets/things/pub-and-bar-interiors/`.

### Provided

- `PubInteriors.programme(unit, revision)` returns the profile, its evidence, fixtures with envelopes, seating list, bar length and capacity. The same input gives the same bytes.
- `attach(ticket, signal)` builds the fixtures for a published layout. It resolves with `ready`, `partial` and the failed IDs, or `cancelled`.
- `read(unit)` returns the state, people inside, capacity, busy reason, barred count and generation.
- `fixtures(unit, kind)` returns stable IDs, frames, envelopes and damage state for `pool`, `darts`, `stage`, `screen`, `rail`, `arcade`, `patio` and `door`. An unknown kind throws, here and in `bind`.
- `bind(kind, provider)` lets another item take over a kind of fixture. The provider receives the resting state, and `bind` returns an idempotent removal. A change waits for the current stroke, throw or question. If a provider fails, the fallback starts again.
- `claimFixture(id, owner)` gives one user a table, lane or stage and returns `held`, `busy`, `reserved` or `closed`. Residents finish their turn first, within 20 s.
- `screens(unit)` returns channels and texture slots. `show(unit, channel, source)` sets a source.
- `post(unit, index)`, `line(unit)` and `barred(unit)` serve door staff and queues.
- `bar(unit, person, until, cause)` records a barred person, and `unbar` removes one.
- `quarrel(unit, first, second, cause, receipt)` starts at step 2 for another owner and returns `started`, `busy`, `too-far`, `minor` or `closed`. The same receipt never starts two.
- `on(event, listener)` delivers `ready`, `failed`, `state`, `busy`, `goal`, `round`, `quarrel`, `shove`, `fight`, `settled`, `escort`, `barred`, `cleared` and `released`. Each has the venue, generation, sequence, game time and cause. A failing listener does not stop the rest.
- `audit(city)` and `stats()` report coverage and cost.

The event order for each outcome of a quarrel is fixed:

|Outcome|Events|
|---|---|
|Settled in words|quarrel, settled|
|Shove, pulled apart|quarrel, shove, settled|
|Fight ended by staff|quarrel, shove, fight, escort, barred, cleared|
|Fight ended by itself|quarrel, shove, fight, settled, cleared|
|Shove missed|the same without shove|
|Room unloaded|those already sent, released|

### Hooks for the items that depend on this one

|Consumer|Hook|
|---|---|
|social-bar-night, social-pub-crawl, social-speed-dating, social-sports-bar|`read`, reserved groups through `RestaurantSeating.places`, `goal`, `state` and `line`|
|job-bartender, food-service-workers|the bar's stations through `ShopLayouts.station`, `state` for last orders, drink counts and `barred`|
|job-door-security, crime-fake-ids, private-security-and-bouncers|`post`, `line`, `read` for capacity, `bar`, and the `quarrel` to `cleared` events|
|game-pool, game-darts, tabletop-minigames, comp-arm-wrestling|`fixtures`, `bind`, `claimFixture`. Arm wrestling claims a High table from restaurant-seating|
|game-trivia-night, game-karaoke, comp-open-mic-talent-show, job-street-musician-gigs, venue-and-event-music, hobby-dance|the `stage` fixture with its clear front, `round`, `claimFixture` and the calendar programme|
|event-big-game-watch-parties, sports-broadcasts, television-channels|`screens`, `show` and `goal`|
|event-oktoberfest-season, event-oktoberfest-festhallen, oktoberfest-festhallen, event-kitchener-blues-festival, event-new-years-eve|named decoration points on beams, rail and stage, the profile's fixtures without a room, and `state`|
|bobby-obriens-and-the-hub, aok-craft-beer-arcade, downtown-kitchener-bars-and-restaurants, victoria-park-boathouse, walper-hotel|`programme` with fixed observations that override the profile|
|intoxication-states, nightlife-behaviour, social-life-and-meetups|drink receipts, `quarrel`, `state` and people leaving through the door|

### Used

The first group is not built today; most have only a spec. Do not name one in `requires`, because a missing name stops startup. Join it through `bind` when it arrives. Until then, milestones 1 to 4 work in Molly's and the test room. Milestone 5 cannot finish before the layout generator, seating, the interior runtime and the tenancy register exist.

- **shop-layout-generator:** `prepare`, `publish`, `current`, `station`, `validate` and `on`. Submit the bar, envelopes and stage as programme roles. Preserve authored rooms through its read-only adapter.
- **restaurant-seating:** `plan`, `attach`, `places`, `surface`, `service` and `on`.
- **bar-counters-and-taps:** its frames, bottle count, shelf contact and stool IDs. The fallbacks are the shipped functions named above, bottles registered here and restaurant-seating's stool. When that item arrives, remove the fallback in the same published generation.
- **business-hours-and-staffing:** `status`, `roster` and `duties`. The fallback is the hours in the venue record and one bartender for each 3.60 m of bar.
- **customer-demand:** `places`, `arrive`, `join`, `finish` and `forecast`. The fallback is the shipped patrons.
- **fight-or-flight-response:** `threaten` and `subscribe`. If it is missing or rejects a resident as the source, run the pair here and report `threat-local`.

These are shipped:

- **events-calendar:** `atSite`, `next` and `subscribe`, for reading Rangers dates.
- **perception:** `registerScene` and `track` for the test room, and sounds. Residents see indoors only by the room's baked light image. Molly's has one.
- **damage-model, physics-and-ragdoll, economy, inventory-and-ownership, game-clock, save-state, audio-system, material-library, night-light-rendering, level-of-detail, performance-budget:** the services as they are.

### Code that is touched

|Existing caller|How it keeps working|
|---|---|
|`molly()` in `src/shops-east.ts`|Stays the authored room. Two framed boards become screens. The bar, tap and shelf code is written inline there. Move it into a shared function with identical output|
|`patio` branch for Molly's in `src/shops-arcade.ts`|Unchanged. An adapter publishes its rail, three umbrellas and gate|
|Food directory keys `39606016/1/381271/-336386/drink` and `39606016/1/383729/-331809/meal`|The order points do not move, so both keys stay valid|
|`src/shops-menu.ts` wall images|Images `wall 0` to `wall 2` stay. The two replaced boards are extra copies|
|`tools/shops-junction.mjs`, `tools/shop-marks.mjs`, `src/things/map-icon-set/campus.ts`|Same building, position, icon and labels|
|`television()` in `src/west-tv.ts`|Stays with the two residences. Its drawing cap is copied, not its prompt|
|`poolTable` and `Billiards` in `src/west-pool.ts`|New arguments are optional. The nine student rooms that use them and `tests/west-village.test.mjs` keep today's result|
|`Connections.hit`, `resolveStrike`, `Encounters`|No change to a player's punch. This item listens|
|`tests/shops-seats.test.mjs`|Molly's seats do not change|

Save only barred records, each venue's quarrel number and last quarrel time, and the choice of the current trivia question. Owners save the rest.

## Coverage

The wishlist speaks of 32 bars and 22 pubs, 54 in all. OpenStreetMap has 17 bars and 23 pubs, 40 in all. Do not invent 14 venues to close the gap. The commercial tenancy register will be the authority, but it is only a spec today, so keep these 40 in a table in this item. Once the register exists, add each bar or pub from it and list each difference by name in the audit.

Each profile is inferred from the name and tag, except for Morty's, Ethel's, Molly's and Aurora, which have sources above.

|Profile|Count|Venues|
|---|---:|---|
|House pub|13|Thirsty's, Piper Arms (Waterloo), McCabe's, Molly Bloom's, Well Bar, Ethel's Lounge, Bobby O'Brien's, Piper Arms (4391 King East), Malt & Barley, Whale & Ale, McMullan's, Falls Road, bent elbow|
|Craft taproom|6|Beertown, Abe Erb (15 King South), Barley Works, Hop House, Abe Erb (151 Charles West), Arabella Beer Park|
|Student bar|5|The Chill, Dive Bar, Graduate House, The Pub On King, Revive|
|Sports bar|1|Morty's|
|Billiard and darts hall|4|The Break Room, Aurora, Real Deal, Players|
|Arcade bar|2|Pin Up, AOK|
|Live music bar|3|Maxwell's, Grand Trunk, Grand Surf Lounge|
|Lounge|6|White Rabbit, Medusa, Prohibition Warehouse, TWH Social, Howl at the Moon, La Lola|

The counts total 40. Revive also has a karaoke tag, so it gets a stage. Prohibition Warehouse, Pin Up and TWH Social are tagged as basements, level −1. Barley Works is on level 1 and Morty's building has three levels.

Signs carry original lettering and no copied logo. Where the shipped game uses an original name, use it. Restaurants tagged with a bar, such as Jane Bond, stay restaurants and may ask for the bar alone. The Concordia Club belongs to oktoberfest-festhallen.

Today the only confirmed pub interior in the game is Molly Bloom's, building 39606016. Its code places 28 table places, 8 stools and 12 patio places. Six people sit at tables and two on stools, so 22 + 6 + 12 = 40 places are free. All of that stays. A 43 inch screen replaces the framed board on the back bar at room (right wall − 0.677, 2.747, 0.798), and a 55 inch screen replaces the left wall board at z −0.216, centred 2.231 m high. Both centres are above 2.20 m, so both tilt by 8 degrees. The left screen's lower edge is 2.231 − 0.3425 × cos 8° = 1.892 m. Both places are inferred. The room is full, so it gets no pool table or dartboard and the audit reports `no-space`. A venue whose building has no interior yet is listed as waiting for its layout.

## Art direction

**Shape.** From the door each profile shows one thing that says what it is: bar and bottles, wall of screens, lamps over green cloth, or stage. Light falls in warm pools.

**Materials.** Use the material library's wood, metals, fabric, glass, plastics, brick, concrete and pavers at their normal scales. Use restaurant-seating's dark oak #61402F, green vinyl #314F40 and rubbed brass #AC8954. Pool cloth is fabric in #1F6B4A at roughness 0.92. The dartboard is fabric with metal wire. Student and arcade walls are matte #23222B paint. Screens are glass over black plastic with a 9 mm bezel.

**Detail and wear.** The bar rail is dull at the stools and cloth is paler along the break line. Rings mark the drink rail and small holes surround a dartboard. Pictures hang up to 1.5 degrees off level. Use clean, used and worn levels for 20%, 65% and 15% of fixtures from a stable hash of the ID.

**Text.** All lettering is original. Chalk list letters are at least 35 mm high, to read from 3 m. Use no beer brand, league or team logo.

**Light and sound.** Bar and table lamps are 2,700 K. A pool lamp hangs 0.90 m above the bed. Screen sound comes from the screens, above the music on a game night and otherwise silent.

**Distance.** level-of-detail chooses the detail. Lower levels keep outlines, colours and all lettering, and lose hidden undersides, dartboard wire and stitches first.

**Budget.** These are chosen limits for this item alone. The worst case is a hall with twelve pool tables, 12 screens and six dartboards.

|Visible things|Triangles|
|---|---:|
|4 near pool tables with 16 balls at 12,840|51,360|
|8 farther tables with balls at 3,360|26,880|
|12 screens at 900|10,800|
|6 dartboards at 3,000|18,000|
|1 stage|4,000|
|1 jukebox|6,000|
|40 framed pictures at 120|4,800|
|6 neon or painted signs at 1,500|9,000|
|24 cues at 160|3,840|
|18 darts at 120|2,160|
|12 table lamps at 600|7,200|
|4 door posts and ropes at 700|2,800|
|12 drink rails at 300|3,600|
|12 patio rail panels at 500|6,000|
|**Total**|**156,440**|

The cap is 160,000 triangles in colour and 80,000 in shadow. Only the nearest four tables and objects within 8 m cast detailed shadows. Fourteen kinds with at most three materials each give no more than 42 colour calls. With 14 shadow calls the total is 56. Other owners pay for the bar and furniture.

Textures use BC7 inside KTX2 with full mip levels, except the live screens.

- One 2,048 pixel square atlas takes 5,592,405 bytes. Its 64 cells hold 40 pictures, 12 signs and eight boards.
- One 512 pixel square dartboard face takes 349,525 bytes.
- Four live 512 by 288 channels in RGBA8 without mips take 2,359,296 bytes.

The total is 8,301,226 bytes, or 8.30 MB.

Render a pool table and a dart cabinet beside the `bench` from the [art reference set](art-reference-set.md) under the same light. Until that bench is approved, mark the comparison pending.

## Milestones

```json
[
  {"title":"Give each kind of venue its room and fixtures","goal":"Build the profiles, bar and envelope rules, fixtures and check scenes. Fit two screens into Molly's without changing its places, routes or order points."},
  {"title":"Bring game night, pool, darts and trivia to life","goal":"Show one shared hockey broadcast with a cheering room, resident pool and darts that respect bodies, a hosted trivia night, and hand each fixture over to a registered owner."},
  {"title":"Run busy nights, door posts, patios and closing","goal":"Decide busy nights, post door staff, count people through the door, form the line, open patios in season and close the venue in order."},
  {"title":"Let drinking lead to quarrels and fights","goal":"Count drinks, start quarrels only from heated patrons, carry them through words, shove and fight, have staff escort people out, and keep barred people and damage after a reload."},
  {"title":"Cover every pub and bar in both cities","goal":"Give all bars and pubs in the tenancy register a profile, attach every one that has an interior, publish the consumer hooks and report each gap, within the budget."}
]
```

## Acceptance checks

### Setup shared by all checks

None of these checks has been run. The positions come from code and arithmetic, so the builder first confirms them in the game.

Nothing named `walk.pubs` exists today. Milestone 1 delivers `node tools/things/pub-and-bar-interiors/check.mjs --case N --out DIR` and the local, QA-only control `walk.pubs` with `reset`, `scene`, `place`, `profile`, `force`, `clock`, `capture`, `step` and `trace`. Milestone 3 adds `count` and `weather`. Milestone 4 adds `drinks` and `hold`. `force` sets a named random draw, model failure, forecast, post or power cut. `place` sets a person's position, route and state. `hold` stops shipped fleeing, fighting and wandering for listed people. `clock` gives this item a separate GameClock from `walk.clockQA.create(instant)`, which can step through closing. The game's own clock stands still when a check chooses the time.

Use the shipped capture harness with the `?qa` page in Chrome with Metal on Ralph at 960 by 540, device scale 1. Set the case's `when` to `2026-10-16T21:30:00-04:00`, a Friday, and its `seed` to 12345. Where a check needs a live game use 20:10, in the second period. Use fresh storage and Clear sky. Poll until `walk.things.ready` is true, since it is not a promise, then wait for fonts, `Room.ready` and this item's `ready` event. Register fixtures with `registerCapture`. Advance only with `walk.pubs.step` in steps of 1/60 s.

**Scene M** is Molly's. The order points at room (3.252, −1.328) and (3.232, 3.867) lie at world (381.271, −336.386) and (383.729, −331.809), in metres east and south, from their food keys. That gives a room yaw of 0.4967 and an origin of (379.045, −333.668). Set poses with `room.world(u, v)` and `room.y`, within 0.05 m of these numbers.

- Player pose M1 is room (1.10, 1.92), world (380.927, −332.504). The yaw facing the bar is 0.4967 − 1.5708 = −1.0741 and the pitch is 0.10. The follow camera is at 4.5 m.
- Wide camera M2 is at room (−5.20, 5.60), world (377.142, −326.267), 2.90 m above the floor, with yaw −0.396 and pitch 0.160. Harness cameras look down for a positive pitch and always have a 56 degree vertical field of view. It looks to room (3.0, 1.2, −1.0). The left wall screen is outside this view.
- Camera M3 is at room (−3.09, 1.70, 1.00), looking to that screen at (−6.0, 2.231, −0.216).

**Scene H** is a separate test room with its own physics, outside the city. The shipped crowd, `Connections` and perception do not see it. Milestone 1's `scene('H')` moves the player's body into its physics, registers the room and its people with `perception.registerScene` and `track`, and rebuilds the same room after a reload. Punches are checked in scene M, where the shipped path works. H is 18.0 by 12.0 m and 3.2 m high, with x from −9 to 9 and z from −6 to 6, and uses the student profile.

- The bar is 10.80 m long, centred at (0, −4.305), with 14 stools.
- The door is centred at (−7.5, 6.0).
- Pool tables are centred at (4.369, 3.364) and (6.833, 3.364), with their long side along z.
- The dartboard hangs on the left wall at z −1.45. The lane covers x −9.00 to −5.55 and z −2.20 to −0.70.
- The stage covers x −4.6 to −2.2 and z 4.2 to 6.0.
- Two 43 inch screens hang over the back bar at x −3.6 and 3.6, centred 2.70 m high.
- Two High tables stand at (−3.0, 0.3) and (0.4, 0.3).
- A flat outdoor strip runs 6.0 m out from the front wall, with the waiting line along it.

Player pose H1 is (−7.5, 4.6), facing (0, −4.3) with yaw −0.700 and pitch 0.10. Wide camera H2 is at (−8.4, 2.9, 5.4), looking to (3.0, 0.8, −1.0). The dartboard is out of its view, so camera H3 is at (−3.4, 2.4, 2.0), looking to (−8.0, 1.4, −1.45).

### Checks

1. **Milestone 1, normal view.** In scene M use pose M1. Capture before and after enabling this item. The bar, taps, bottles and stools stay in place. The 43 inch screen replaces the framed board at z 0.798 without touching the light strip or a beam. Both order points still offer their shipped E prompts. There are 28 table places, 8 stools and 12 patio places, with 8 people seated and 40 free.
2. **Milestone 1, wide view.** Capture M2, M3, H2 and H3 with nobody moving. In M3 the left wall screen has its lower edge at 1.892 m, within 0.01 m, and clears the table beneath. In H2 see two pool tables, a stage, two High tables and two screens, and in H3 the dartboard. The screens follow from 14 + 8 = 22 seats, ceil(22 / 16) = 2.
3. **Milestone 1, rules at the edges.** Call `programme` for clear walls of 4.49, 4.50, 5, 10, 18 and 30 m. Expect `short-bar`, then 3.60, 3.60, 5.40, 10.80 and 10.80 m, with 3, 3, 6, 14 and 14 stools. A house pub with 24 and 25 seats has 1 and 2 screens. A space 3.937 by 4.927 m takes a pool table with long cues. One of 3.930 by 4.927 m takes the shorter cue, and one of 3.632 by 4.623 m takes none. In H the capacity is 114: the public floor of 178.74 m² less 31.54 for pool, 5.175 for the lane and 4.32 for the stage is 137.71, and 137.71 / 1.20 = 114.8. Then fail one dartboard model three times. The room opens without the board, its collision or its lane users, and reports its ID.
4. **Milestone 1, reduced detail.** From H2 and from a camera at (−7.5, 1.6, 9.0) outside the open door, capture full detail and the chosen reduced detail with time held. No more than 0.1% of pixels may differ by more than 3 of 255 in any channel, and none by more than 12. Lettering must match by eye.
5. **Milestone 2, normal view.** In H at 20:10 stand at H1. Seat eight people on bar stools and stand four at the bar, all facing it and at least 0.5 m from x = 0, so each has a screen within 55 degrees. All support Kitchener. Force a Kitchener goal at T = 3.0 s, with draws so that 7 call out, 3 raise an arm and 2 look. Both screens show the puck in the net on the same frame. The light flashes at 3.15 s. The first person reacts between 3.20 and 3.70 s, and everyone is back by 8.0 s. No glass tips.
6. **Milestone 2, wide view.** From H2 force the pool shot with 1.4 m/s, 1.0 m to contact and 0.6 m to the pocket. Relative to cue contact, the balls meet at 1.003 s and the ball drops at 2.042 s, each within 0.03 s. From H3 three darts stick, 2.2 s apart, each released with the front foot behind 2.37 m. From H2, with a trivia night forced at 20:00, the host asks a question from the stage and both tables hold an answer sheet.
7. **Milestone 2, bodies in the way.** In H put the player at (4.369, 5.2) behind the first table during the practice strokes. The cue does not enter the body, no ball moves and the shooter picks another shot or waits. Then put the player at (−7.0, −1.45) in the dart lane 0.1 s before release. The dart stays in the hand until the player steps out. Then bind a test pool provider in the middle of a shot. The shot ends and the provider receives the resting balls once. Its removal restores the fallback with the same balls.
8. **Milestone 3, normal view.** In H's outdoor strip place the player 5 m from the door, facing it, on Friday at 21:30 with 114 people expected. There are ceil(114 / 100) = 2 posts. One guard stands 0.60 m to the latch side of the door and one inside. Set the count inside to 113 with `walk.pubs.count` and let two residents and the player arrive in that order. The first enters and the second is held. The player sees an open palm and can still walk past. When one person leaves, the held resident enters.
9. **Milestone 3, wide view of the night.** From H2 with a service end of 02:00, give `walk.pubs.clock` 01:29:50, 01:59:50 and 02:44:50 and step 40 s each time. Last orders come at 01:30. At 02:00 sales stop, the music drops over 10 s and lights are full by 02:00:20. At 02:45 no glass remains on a table. On New Year's Eve with extended hours, starts one hour later give the same events at 02:30, 03:00 and 03:45.
10. **Milestone 3, dates and patio.** For the student profile ask the busy rule at Thursday 20:59 and 21:00, at Sunday 01:30 and at Sunday 21:00, with a forecast of 69% and no event. The answers are no, yes, yes and no. With 70% the last becomes yes. In the patio test on an Uptown address, 31 October is open and 1 November is closed. At 4.9 °C nobody new sits, and at 5.0 °C they may. Rain of 0.5 mm/h moves only people without cover. In scene M confirm that the patio still has 12 places, three umbrellas and an open gate.
11. **Milestone 4, normal view of a fight.** In H stand at (−1.3, 2.6) facing (0.4, 0.3). Place an aggressor with 4.01 drinks at (0.4, −0.8) and a sober person at (1.3, −0.8), both adults with 100 health so that neither falls before the guard arrives. Place a guard 8.0 m along the route from the stopping point with a clear ray to both, and force no swing at the guard. Force a quarrel at tables, then the shove and the fight. Relative to Q, the cause is seen at −1.0 s, the push starts at 4.0 s, hands land at 4.35 s and the fight begins at 6.35 s. The guard notices the shove at 4.35 s, covers 8.0 m in 5.0 s and speaks at 9.35 s, within 0.3 s. The arm is held 0.8 s later. The aggressor is let go 3.0 m outside. The trace reads quarrel, shove, fight, escort, barred, cleared.
12. **Milestone 4, wide view with the player.** In scene M, seen from M2, place a heated patron from `crowd.selected` with a full glass at room (1.10, 1.92) and force one door post. Walk the player in from (1.10, −0.60) at the ordinary 1.93 m/s and force the 50% draw. The drink spills and words begin. In run A leave to 3.1 m by Q + 3 s, and nothing follows. In run B stay and force the shove. The player moves no more than 0.6 m and input works on every frame. In run C hit first with left click. `Connections.hit` runs once and files one Assault incident, the patron swings back in reach or falls, and the guard comes. Stand still: pushes are at least 1.5 s apart, move the player at most 0.6 m each and never lock input. With a contact speed set to 1.49 m/s, or against a sober patron, no quarrel starts.
13. **Milestone 4, chance, sobriety and reload.** Run 100,000 seeded tests with D = 0 and get exactly zero quarrels. With D = 10 and C = 1.0 expect 4,000 quarrels. The standard deviation is 62, so accept four each way, 3,752 to 4,248. Pints at 0, 30 and 60 minutes give 1.67, 2.84 and 4.01 drinks, and only the last is heated. A cancelled pint and a nonalcoholic draft add nothing. In scene M, save in the middle of a shove and reload in the same browser storage. Both people stand calm, injuries stay, the quarrel does not start again and a person barred earlier is still barred. At the next opening that record is gone. A screen and a bottle broken before the save stay broken.
14. **Milestone 5, whole map.** Run `audit` against the tenancy register, which must be built first. Until then run it against this item's own table of 40 and report the register part as not checked. Each bar and pub appears once, as attached, authored, waiting for a layout or rejected with a cause. The 40 starting venues match the profile counts under Coverage. Names found in only one source appear as differences. Each consumer hook answers a small test client. Visit every attached venue in a normal and a wide view.
15. **Milestone 5, performance.** Build a test hall of 24 by 18 m with 12 pool tables, 12 screens, six dartboards, four channels and the full list in the budget table. From a camera that sees them all, read `walk.info()` straight after `walk.render()`, with this item off and then on. That call gives one total for every pass, so read it again with `walk.renderer.shadowMap.enabled` false to separate colour from shadow. This item adds at most 160,000 colour triangles, 80,000 shadow triangles and 56 calls. `walk.info()` counts textures but not their bytes, so the performance budget's meter must show at most 8.30 MB in BC7. Its probe has only the cases `budget-quad` and `budget-shops` today, so this milestone adds one for scene M and one for the hall. Run each three times on the laptop with this item off and on. It adds no more than 1.5 ms at the 95th percentile, chosen and not timed, and scene M stays under the scene limits. Enter and leave the hall 20 times. Geometry, texture, body and listener counts return to the count after the first visit.
16. **Milestone 5, late results and unloading.** Request a room, change its layout revision before the models arrive, then let the old request finish. Only the new generation appears, and the old one releases its buffers. Unload the room during a quarrel, a pool stroke and a trivia question. No sound, claim, held body or listener remains. Return after 30 s to people in the same places. At 20:10, cut and restore the power with `force`. Screens go dark, then show the present minute of the game.

## Out of scope

- Pouring and stock: bar-counters-and-taps. Effects of drinks: food-and-drink-effects, intoxication-states.
- Seating and meals: restaurant-seating.
- The player's games: game-pool, game-darts, game-trivia-night, game-karaoke, game-arcade-cabinets.
- What screens show: television-channels, sports-broadcasts.
- Fighting moves: resident-combat-behaviour, melee-punching.
- ID checks and guard work: private-security-and-bouncers, crime-fake-ids, job-door-security.
- Nightclubs: nightclub-interiors. Washrooms: commercial-washrooms. Exact landmark rooms: their named items.
