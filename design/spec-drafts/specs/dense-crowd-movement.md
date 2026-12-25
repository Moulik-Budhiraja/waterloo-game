# Dense crowd movement and avoidance

## Summary

People in the game steer around each other with real bodies that never overlap. At the class change, 300 people pass both ways through a 3.56 m wide hallway in Mathematics and Computer in about three minutes, sort themselves into lanes and flow around anyone who stops. At events they stand shoulder to shoulder at up to 4.0 people per square metre, step aside for a person who pushes through and close the gap behind. The player is a solid body in the same crowd and is never pinned or carried. Navigation still chooses every route, other items still decide who is present, and this item decides where each managed body is on every step. The same rules run on every walkable surface that navigation covers, with fewer calculations for people far away.

## References

No footage was timed for this spec, because the computer it was written on cannot play video. The numbers come from published measurements of real pedestrians and from an offline prototype, a small Node program with flat rectangular corridors. It was not the game, and its results are always labelled "prototype". Milestone 2 includes the footage count that is still owed.

- [Universal power law governing pedestrian interactions](https://arxiv.org/abs/1412.1082), Karamouzas, Skinner and Guy, 2 December 2014. People react to the time left until a collision, not to distance. The energy is E(τ) = (k / τ²) × e^(−τ / τ0) with k = 1.5 and τ0 = 3 s. Take the formula and both constants.
- [Experimental study on the evading behavior of individual pedestrians when confronting with an obstacle in a corridor](https://arxiv.org/abs/1905.06173), Jia, Feliciani, Yanagisawa and Nishinari, 15 May 2019. In a 3 m corridor people walked at a mean of 1.426 m/s (standard deviation 0.143) and passed with their centre about 0.4 m from the obstacle's edge, whatever its size. Speed and gait barely changed. Take the small clearance and the unbroken pace.
- [Mechanical response of dense pedestrian crowds to the crossing of intruders](https://www.nature.com/articles/s41598-018-36711-7), Nicolas and others, Scientific Reports 9, 2019. At about 2.5 to 6 people per square metre, a standing crowd steps aside before the intruder arrives and leaves a gap in front and behind. The displacement fades over about 1 m. Take the early sideways step and the closing gap.
- [The fundamental diagram of pedestrian movement revisited](https://arxiv.org/abs/physics/0506170), Seyfried and others, 5 October 2005, and [Bosina and Weidmann's relation](https://www.strc.ch/2018/Bosina_Weidmann.pdf), 2018. Walking speed at density ρ is 1.34 × (1 − e^(−1.913 × (1/ρ − 1/5.4))) m/s. Take this as the target for one-way flow.
- [Ordering in bidirectional pedestrian flows and its influence on the fundamental diagram](https://arxiv.org/abs/1107.5246), Zhang and others, February 2012. Two-way flow was much the same in corridors 3.0 m and 3.6 m wide whether lanes were stable or changing. Take these widths as comparable with the hallway used here.
- [Mutual anticipation can contribute to self-organization in human crowds](https://www.science.org/doi/10.1126/sciadv.abe7758), Murakami and others, 2021, with a [preprint of 10 August 2020](https://www.biorxiv.org/content/10.1101/2020.08.09.215178v1.full). Two groups of 27 people met in a corridor 10 m by 3 m and formed lanes. Take this as the test of lane forming.
- [Fruin's levels of service](https://www.gkstill.com/Support/crowd-flow/fruin/Fruin1.html) and [the standing levels](https://www.gkstill.com/Support/crowd-flow/fruin/Fruin3.html), G. Keith Still, undated, read in December 2026. Contact between standing people cannot be avoided at 0.19 to 0.28 m² per person. Take 0.25 m², which is 4.0 people per square metre, for "shoulder to shoulder".
- [Course scheduling](https://uwaterloo.ca/health/faculty-staff/undergraduate-and-graduate-course-scheduling) and [class schedules](https://uwaterloo.ca/the-centre/academics/academics-undergraduate-students/registering-courses/understanding-schedule-classes), University of Waterloo, undated, read in December 2026. Classes start at 30 minutes past the hour and end at 20 or 50 minutes past. Take the 10-minute change.
- The game's own code and specs: [navigation](navigation.md), [crowd-rendering](crowd-rendering.md), [player-controller](player-controller.md), [group-walking-and-formations](group-walking-and-formations.md), [event-crowd-behaviour](event-crowd-behaviour.md), [ambient-population-density](ambient-population-density.md) and [src/crowd.ts](../../src/crowd.ts).

## Player experience

I step out of a classroom in Mathematics and Computer as the class ends. The hallway fills from both ends. For the first ten or twenty seconds the two directions are mixed, and people angle a shoulder to get past each other. Soon most people walking my way are in two or three files, beside the files coming toward me. I fall in behind someone and move at their pace. When I step out to overtake, the person coming the other way has already started to move over.

I stop in the middle to look at my phone. The stream splits a few metres ahead of me, passes at arm's length on both sides and closes again behind my back. When I start walking, the people nearest me adjust and nothing jumps.

At a packed event I walk into the crowd. The people just in front of me step aside, one after another, and close again behind me. I move more slowly where they stand closer together, but I keep moving. When I run at someone, I hit a solid person, and that person reacts.

**A good version** looks calm. People change course early and by small amounts, keep their pace, turn their shoulders when it is tight, and look where they are going. Files are uneven and people sometimes change file.

**A bad version** has any of these faults: bodies passing through each other, feet sliding sideways, people shaking left and right in front of each other, a circle of empty floor around the player, everyone in a perfect grid, two people blocked face to face, a crowd that pushes the player along, or people who vanish to clear a jam.

## Behaviour and numbers

All values without a named source are chosen. Values marked P were chosen and then checked in the prototype.

### What exists and what changes

- **Keep** navigation's route search, handles, gates and transfers, and the guidance map that `src/crowd.ts` reads.
- **Replace** the straight-line movement in the controller `step` of `src/things/navigation/thing.ts` for people this item manages. Today a guided person walks exactly on the section line at a fixed pace and avoids nobody. Few people are guided today: the only production caller of `nav.guide` is `src/things/messaging-backend/travel.ts`, outdoors.
- **Replace**, for managed people only, the 0.69 m player correction in `Crowd.separateContacts`. The older stroll avoidance in `src/crowd.ts`, which starts at 2.71 m and pushes routed strolls 0.52 m apart, already skips guided people.
- **Keep** both older rules for people this item does not manage. The ambient strollers on the game's streets today are not guided, so they stay unmanaged until ambient-population-density supplies them. Managed people steer around them as moving obstacles, but the promise of no overlap covers only managed people, registered shapes and the player.
- Delete nothing in this item.

### Bodies

- Each adult has a footprint seen from above: a rounded bar 0.50 m wide across the shoulders and 0.32 m deep. It is a segment 0.18 m long across the body with a radius of 0.16 m around it. It turns with the body's heading. (P)
- The player's footprint against people is a circle of radius 0.25 m. A circle lets the player turn on the spot in a packed crowd without overlapping anyone. Against walls the player keeps the 0.29 m capsule radius in `src/things/player-controller/cast.ts`. (P for the circle)
- Scale the footprint by the person's own body scale when the owner supplies one, limited to 0.6 to 1.3. Otherwise use 1.
- Two footprints always keep at least 0.01 m between their surfaces. This is the contact limit. (P)
- Managed people keep 0.30 m from their centre to walls, the same radius navigation uses.
- Two adults side by side can stand with centres 0.51 m apart, and one behind the other 0.33 m apart.
- People interact only when they are on the same support, or when their feet differ by less than 1.6 m in height and neither floor nor wall lies between them. A person on the floor above is never a neighbour.

### Time steps

- Advance the crowd in fixed steps of 1/30 s. (P)
- Each person chooses a new velocity every third step, which is 10 times a second. Spread the choices by the remainder of the person's index divided by 3, so one third of the crowd chooses on each step. (P)
- Each person reconsiders which file to walk in every 0.5 s. (P)
- Publish positions interpolated between the last two steps. `src/main.ts` moves the player, then draws the crowd, then runs features, so the drawn body is up to 1/30 s plus one frame behind the calculated one. Contact with the player uses the last published position, which is the one on screen.
- Run at most 3 steps in a frame and drop the rest of the time. `src/main.ts` limits a frame to 0.084 s, which needs at most 3, so time is dropped only in its duty mode, where a frame can be 0.4 s. The crowd then slows and never jumps.

### Pace

- Use the pace that the person's owner supplies. Without one, draw it from a normal distribution with mean 1.33 m/s and standard deviation 0.18 m/s, limited to 0.90 to 1.65 m/s. The mean is the pace navigation uses today.
- Speed up at no more than 1.8 m/s² and slow down at no more than 3.0 m/s². Reaching 1.33 m/s from rest takes 0.74 s, and stopping from it takes 0.44 s and 0.29 m. (P)
- Turn the body at no more than 3.5 rad/s, and only when the turned footprint stays clear of everybody. A half turn takes 0.90 s. (P)
- Take the walking animation's speed and phase from the distance the body actually moved. When it moves less than 0.05 m/s it stands.

### Choosing a file

The free interval is the strip a person may use across their direction of travel. It is the walkable width at that point, less 0.30 m at each wall, less any strip that another item has closed. Compute it from navigation's section and a sweep to each side, up to 2.7 m. Indoor floor sections have no real width (`rooms.ts` gives them `Number.MAX_VALUE`), so indoors only the sweep limits it. Use the narrowest interval found over the next 2.0 m, sampled every 0.5 m, so that an open classroom door beside a hallway is not taken for walkway.

Every 0.5 s the person scores sideways positions 0.135 m apart across the free interval, up to 2.7 m to each side. The lowest total wins. (P)

1. Add 0.15 for each metre between the position and where the person is now.
2. For each person ahead who is standing or heading the other way, within 8 m and within 0.65 m sideways of the position, add (1 − d/8), where d is the distance ahead in metres. Halve it when the sideways distance is 0.54 m or more.
3. For people ahead heading the same way but slower, compute the same proximity × 0.6 × (own pace − their speed) ÷ own pace, and add only the largest of these. Using the largest and not the sum stops a whole file from changing sides together.
4. Add a preference for the right-hand side, of 0.25 × the position's fraction from the right edge (0) to the left edge (1). Apply it only when somebody heading the other way is within 8 m. Raise 0.25 to 1.5 while the person is stuck and for 3 s afterwards.

Change file only when the new total is lower by more than 0.15 when someone standing or opposing is within 8 m, or by more than 0.35 otherwise. Heading here means the direction of the route, not of the latest step, so a person who steps back for a moment still counts as heading forward.

### Choosing a velocity

The person aims at a point 2.0 m ahead in their chosen file. They compare up to 28 options: nine headings at 0°, ±10°, ±25°, ±45° and ±75° from the aim, each at full, 0.66 and 0.33 of their pace, and standing still. When nobody standing or opposing is within 4 m, only 0° and ±10° are compared, which leaves 10 options. (P)

Gather the nearest 24 people within 8 m, ignore those behind, and use at most 12. For each option add:

- |v − v_goal|² ÷ pace², the cost of leaving the wanted velocity;
- 0.3 × |v − v_now|² ÷ pace², the cost of a sudden change;
- E(τ) for each standing or opposing person, where τ is the time in seconds until two circles meet at the present velocities. The circles' combined radius is 0.52 m, or 0.62 m for a standing person more than 1 m away. Raise τ below 0.2 s to 0.2 s, and ignore τ of 8 s or more.

This gives E(0.2) = 35.08, E(0.5) = 5.08, E(1) = 1.075, E(2) = 0.193, E(3) = 0.061 and E(8) = 0.002. A full stop costs 1 for leaving the goal, so a person prefers to steer until a collision is about 1 s away and nothing else is open.

Reject an option that enters a wall within 0.5 s.

**Following.** For each heading, limit the speed behind anyone standing or heading the same way who is within 0.46 m sideways of that heading. With f the distance ahead and s the sideways distance in metres, the limit is max(0, (f − √(0.32² − max(0, s − 0.18)²) − 0.05) ÷ 0.8 s). At f = 0.37 m directly behind, the limit is 0. At f = 1.434 m it is 1.33 m/s. Beyond that the person's own pace governs. The square root is always of a positive number, because s − 0.18 is at most 0.28 m. (P)

### Moving without overlap

Move people one at a time on each step. Use ascending index order on even steps and descending order on odd steps, so nobody always has first claim. For each person:

1. Test the full step against everyone's present footprint. If it keeps 0.01 m to everyone and stays out of walls, take it.
2. Otherwise remove 1.02 times the part of the step that points into the person blocking it, along the true contact direction between the two footprints, and test again.
3. If that also fails, stay in place for this step.

Everyone begins clear and each move leaves everyone clear, so no overlap can arise. Insert a person only at a place where their footprint is clear. If there is none within 0.75 m, keep them with their previous owner and try again on the next step.

### Expected results

One-way flow, prototype against the published relation, in metres per second:

| People per m² | Prototype | Published relation |
|---|---|---|
| 1.0 | 1.125 | 1.058 |
| 1.5 | 0.944 | 0.807 |
| 2.0 | 0.596 | 0.606 |
| 3.0 | 0.241 | 0.331 |

Two-way streams in the prototype:

| Case | Finished | Median time | Slowest | Smallest surface gap |
|---|---|---|---|---|
| 3.56 m × 33 m, 150 people each way at 1.25 per second each way, seeds 421 to 424 | 300 of 300 in each run | 29.1 to 30.2 s | 37.6 to 43.9 s | 0.010 m |
| The same with one person standing in the middle | 300 of 300 in each run | 29.4 to 31.1 s | 39.1 to 42.8 s | 0.010 m |
| 2.23 m × 14 m, 40 people each way at 0.6 per second each way, seeds 421 to 423 | 80 of 80 in each run | 11.6 to 12.3 s | 15.4 to 17.0 s | 0.010 m |

The peak in the wide hallway was 90 people. Walkers passed the standing person with 0.46 to 0.52 m between centres at the closest, and the standing person never moved.

**Lane share.** Divide the width into six equal strips over the central 16 m. In each strip count the people heading the more common way, add these counts and divide by everyone counted. Measure once a second when at least 10 people are present. Full separation gives 1, and an even mix gives about 0.6 to 0.7. In the eight wide runs the average was 0.71 to 0.89 from 10 to 20 s, 0.79 to 0.98 from 20 to 40 s and 0.93 to 1.00 from 40 to 70 s.

### Tight places and jams

A person is stuck while their progress along the route is below 0.15 m/s. Time spent waiting for a gate, a lift or a queue does not count.

| Stuck for | What the person does |
|---|---|
| 0.7 s, with someone standing or opposing within 0.9 m ahead | Turns the shoulders 1.2 rad (69°), which narrows the body's width across the corridor, and works toward their file at 0.45 m/s sideways and 0.3 m/s forward (P) |
| 1.5 s, on the left half, with someone opposing within 1.5 m | Steps back and to the right at 0.4 m/s each, for 1 s in every 2 s. People within 0.75 m behind also step back at 0.4 m/s (P) |
| 8 s | Asks for another route that avoids the blocked section, through the `reroute` hook under Interfaces. This happens at most once in 30 s |
| 20 s | Walks to the nearest clear place within 6 m beside the stream, waits 5 s, tries again and publishes `jam` |

At 0.7 s and 1.5 s the prototype cleared every blockage in the runs above. The last two rows are chosen and were not tried. Nobody is ever moved without walking, removed, or allowed through another person to clear a jam. A person stuck for 20 s with no clear place stays and repeats the first two rows. If the 8 s request finds no other route, the person keeps the old one.

### Doors, stairs and lifts

- Return to the middle of a doorway within the last 1.5 m before it. A single door's free interval holds one person.
- Navigation gates only building entrances and passage links, and lets one person occupy a gated door at a time. In `src/things/navigation/rooms.ts` an entrance has one gated section 0.85 m long outside and one 1.0 m long inside. The occupied stretch is therefore 1.85 m. At 1.0 m/s that is 1.85 s for each person, or at most 32 people a minute.
- Only the person whose turn it is walks to the door. Everyone else waits at least 1.3 m back from the door's centre along the route and at least 0.7 m to the right of the centre line, so that they stand clear of the gated stretch and people coming out can leave.
- Classroom doors have no gate and no section of their own. Where the free interval is under 0.51 m, which is an opening under 0.60 + 0.51 = 1.11 m wide, this item runs the same turns itself.
- When people wait on both sides, a side's turn ends after 4 people or 4 s, whichever is first. When only one side waits, it keeps the turn.
- On stairs use the section's speed limit. Without one, use 0.65 of the person's pace. Add 0.25 m to the following distance, use no heading beyond ±25°, and do not step back.
- Enter a lift exchange only within 0.10 m of the landing point that navigation names. From then on the lift owner moves the person.

### Standing crowds

- `pack` places people from the focus outward. The default density for a packed crowd is 4.0 people per square metre and the highest accepted is 4.7, the limit that event-crowd-behaviour uses.
- At 3.4 people per square metre or more, neighbours in a row are 0.54 m apart and the row spacing in metres is 1 ÷ (0.54 × density). This is 0.463 m at 4.0 and 0.394 m at 4.7. Both are more than the 0.33 m that two bodies need. (P)
- Below 3.4, neighbours are 1 ÷ √(0.852 × density) metres apart, with rows 1 ÷ (that spacing × density) apart. At 2.5 this gives 0.685 m and 0.584 m. (P)
- Shift alternate rows by half a place. Move each person at random by up to 0.01 m sideways and up to a quarter of the spare row depth, which is the row spacing less 0.36 m, forward or back. Turn each up to 0.14 rad from facing the focus. (P)
- Between shifts of weight a standing person's footprint stays still. A person who has not been asked to move and has no moving neighbour within 2.0 m does no velocity choice at all.

**Making way.** When the player or a resident pushes through a standing crowd, everyone up to 1.6 m ahead and within 0.54 m sideways of the path steps to the nearer side. They speed up toward 1.2 m/s sideways and stop when they are 0.54 m from the path. A person who is blocked passes the request to the blocker, who moves the same way at 0.7 of that speed for 0.4 s. After 0.6 s without a request, each person walks back to their place at up to 0.4 m/s. (P)

Speed of someone who walks at 1.4 m/s through a standing crowd, from the prototype with the player's circle:

| People per m² | Average speed over 8 m |
|---|---|
| 2.5 | 1.26 m/s |
| 3.2 | 1.01 m/s |
| 4.0 | 0.62 m/s |
| 4.7 | 0.47 m/s |

Event-crowd-behaviour asks for at least 0.8 m/s in cells at or below 4.0, and 1.6 m/s when running. Its spec gives the contact result to this item. Its own event profiles peak at 3.2, where the walking figure is met. At 4.0 it is not met, and a wish of 2.6 m/s gave only 1.47 m/s at 2.5 and 0.98 m/s at 3.2. These are the values to build. The player walks at 1.93 m/s today, which the prototype did not try, and at 1.4 m/s once locomotion-gaits is built.

### The player and other bodies

- Residents treat the player as a person with the player's true velocity. A player who stands still gives a stream the same shape to part around as a standing resident.
- When the player touches a managed person, both stay solid. After each accepted player step the `contacts` hook under Interfaces compares the player's circle with the person's footprint and removes only the part of the motion that points into them. The player controller then checks the corrected place against walls and vehicles, as it does today. The resident receives a request to make way on their next step. The player is never moved by a resident.
- When the player holds a direction against people who cannot move, the request to make way reaches one person further every 0.5 s, up to 8 people. The player can always go back the way they came, since residents never step into the 0.6 m behind a player who has touched someone in the last 2 s.
- When the player's own speed toward the person at contact is above 3.0 m/s, publish `bump` once for that pair and not again until they have been apart for 0.5 s. The event also carries the closing speed. Closing speed cannot be the test, because walking at 1.93 m/s into somebody coming at 1.33 m/s already closes at 3.26 m/s. Today's 5.8 m/s run counts. Today's walk and the 3.0 m/s jog that locomotion-gaits will add do not. This item applies no stagger or fall.
- Fallen people, animals, wheelchairs, strollers and carts register as shapes. Everybody steers around them, and none may be stepped on or through.
- A moving vehicle is not a neighbour. The traffic and street-crossing items keep people out of its way, and the vehicle's owner resolves an impact.

### Detail by distance

The tier follows the distance from the player or the camera, whichever is nearer. Change tier only after 1 s beyond a limit, to stop repeated changes.

| Tier | Distance | People at most | Rules |
|---|---|---|---|
| Near | up to 40 m | 400 | Everything above |
| Middle | 40 to 120 m | 1,200 | A choice 5 times a second from 16 options (0°, ±10°, ±45°), 8 neighbours, a new file each 1 s |
| Far | beyond 120 m | All others that an owner supplies | A place in a file, following distance and gates only |

At 960 × 540 pixels with a 56° vertical field of view, one metre is 540 ÷ (2 × 40 × tan 28°) = 12.7 pixels at 40 m and 4.2 pixels at 120 m.

All tiers use the same footprints and the same rule for moving without overlap. When a tier is full, the farthest people use the next one. In the prototype, the middle tier used about 4,500 option checks a second for the wide hallway against about 15,000 for the near tier. It finished all six runs, but one reached 138 people and took up to 73.9 s, which the 93-person limit under Coverage prevents. The tier counts are chosen, and no time per person has been measured in the game.

Nothing that is drawn changes with the tier. Bodies, animation and lighting belong to crowd-rendering.

## States and edge cases

A managed person is in one of these states.

| State | Enters when | Leaves when |
|---|---|---|
| `walking` | An owner gives a route or goal | They arrive, stop or are released |
| `waiting` | A gate, lift or turn at a door holds them | It is granted or cancelled |
| `standing` | They reach their place, or their owner stops them | They get a goal or are asked to move |
| `yielding` | Someone needs them to step aside | 0.6 s pass without a request and they are back within 0.02 m of their place |
| `held` | A fight, ragdoll, seat, vehicle or arrest takes the body | The owner returns it at a clear place |
| `released` | The owner lets go or the area unloads | Never |

**One timeline from decision to recovery**, using a walker at 1.33 m/s and a person standing in their file:

1. At 0 s the walker's file check sees the person within 8 m.
2. Within 0.5 s the walker picks another file, and can change it every 0.5 s until they pass.
3. The closest approach comes about 8 ÷ 1.33 = 6.0 s after the first sight.
4. If the way closes first, the following limit slows them, and the stuck rules begin after 0.7 s.
5. Once past, the walker stays in the new file.

A cancel at any point stops the walker within 0.44 s. Other items can observe the new velocity on the step in which it is chosen.

**Particular cases**

- **An owner takes a body.** An encounter, flee, seat, fall or arrest sets `held` in the same step. The footprint stays as an obstacle at the body's true place until the owner reports otherwise. A flee supplies its own speed and goal through `steer` once panic-and-crowd-flight exists. Until then navigation cancels the route, as it does today.
- **A route ends or is cancelled.** Today navigation deletes the guidance record at once, and a person with no other body disappears. Keep a managed person's record and stand them at their true place until the owner takes the body or calls the release function from `join`.
- **A conversation starts.** `crowd.hold` does not stop a guided person today. A managed person who is held in conversation stops within 0.44 s and stands until it ends.
- **A body returns at a blocked place.** Refuse the return and give the owner the nearest clear place within 1.5 m. The owner walks or stands the person there.
- **A person has drifted from their route.** Advance navigation only by the forward progress along the section. When the person is more than 3.0 m from the line, or has no clear walk back to it for 2.0 s, call `reroute` from their present position.
- **The route changes or its network unloads.** The person stops, stays solid and waits for the new route. After 10 s return them to the owner with `lost`.
- **Late results.** Every person, pack and route has a generation number. Ignore anything that carries an older one.
- **This item stops while the game runs.** An exception in `update` releases only this item and the items that require it. Its cleanup removes the hooks and leaves every person at their present place. Today the controller would then put a person straight onto the section line, a jump of up to 3 m. Milestone 1 therefore adds a rejoin step to the controller: a person whom the mover left more than 0.05 m from the line first walks to it at their pace. It applies to nobody else. Starting again takes people back only at clear places.
- **This item fails at startup.** An exception in `setup` stops every feature and the map does not load. `setup` therefore loads nothing and only registers services and hooks. If a hook is missing, it logs one error and stays inactive.
- **A door closes on a queue.** People who wait stay. People in the doorway finish. Those who pushed ahead step back to the 1.3 m waiting distance.
- **A wall is destroyed or built.** Recompute free intervals within 10 m when the collision revision changes. A person now inside new geometry walks to the nearest clear place within 1.5 m, or is returned to the owner.
- **Too many people for a space.** Refuse insertion when the space would hold more than 4.7 people per square metre. The owner keeps them outside.
- **Fast travel and teleport.** The player's circle appears only when the arrival place is clear. Otherwise the travel owner uses the nearest clear place within 3 m.
- **Pause and frozen time.** The crowd takes no steps.

**Persistence.** This item saves nothing. After a reload the owners supply people again and this item places them at clear positions.

**Weather, season and time.** These do not change the rules. Ice, snow and rain can supply a lower pace or a stronger limit on acceleration.

## Interfaces

Put code and unit tests in `src/things/dense-crowd-movement/`, with a world descriptor in `thing.ts`, and test tools in `tools/things/dense-crowd-movement/`. This item has no assets.

### What this item provides

- `steer(owner, revision, rows)` is the call that event-crowd-behaviour names. A row has a person ID, goal point, facing, desired speed, group, personal space and priority `yield`, `corridor` or `normal`. It returns the final support, heading and velocity of each person and rejects a step that would overlap a body. An unknown priority, shape or event name throws an error that names it. A personal space of 0 to 1.5 m is added to the combined radius when choosing a velocity, never to the contact limit. When `steer` registers, event-crowd-behaviour deletes its fallback solver.
- `join(owner, personId, handle)` manages a person who follows a navigation handle. It returns a function that releases them.
- `pack({id, owner, area, focus, density, members})` places a standing crowd and returns the slots and a list of people who did not fit. `unpack(id, exits)` sends the members to exits, nearest first, with starts spread evenly over the time that exits need at 1.2 people per second for each metre of exit width.
- `obstacle(id, shape, pose, velocity)` adds a footprint for anything that is not an adult. Shapes are a circle or a rounded bar.
- `read(personId)` returns position, support, heading, velocity, state, tier and generation. `density(point, radius)` returns people per square metre.
- `clear(footprint, pose, support)` says whether a body fits there and `nearestClear(pose, limit)` finds a place.
- `on(name, listener)` gives `bump`, `yield`, `jam`, `arrived`, `lost` and `released`. Each carries the pair or person, the place, the closing speed when there is one, and the step number. Events of one step are sent in person ID order after everybody has moved. A listener that fails does not stop the others. Listeners only queue their work, and `stats()` reports their time separately.
- `stats()` returns the people per tier, options checked, longest stuck time, smallest gap and time used.

### What it uses

- **Navigation.** The `Navigation` service has `next`, `advance`, `obstructed`, `clear`, `height` and `available`, and events through `on`. Milestone 1 adds one optional hook to its controller in `src/things/navigation/thing.ts`: `setMover(fn)`. The controller calls `fn` with the person ID, the handle, the result of `nav.next`, the guidance record, dt, time and tick, after its own single call to `next` and before its own movement. `next` changes gate state, so the mover never calls it. When `fn` returns true, the controller skips its movement for that person. Cancelling on encounters and flee, and the lift exchange, stay in the controller and run first. When a managed handle ends or is cancelled, the controller drops the handle but leaves the guidance record to this item. With no mover, only the rejoin step under States is new.
- **Another route.** `nav.obstructed(h)` plans again from the handle's place on the line and excludes nothing, so it returns the same route. Milestone 2 adds an optional `reroute(h, from, avoid)` to `src/things/navigation/index.ts`. It plans from the person's true place, leaves out the section IDs in `avoid`, and keeps the old route when nothing else is found. Every plan starts its own Web Worker today, so allow at most 4 of this item's plans at once (chosen) and queue the rest.
- **Advancing a handle.** `advance` accepts only points on the section line. Project the body onto the line, and send the projection when it is further along than the handle. Send nothing when it is not, because a zero advance is refused. When less than 0.25 m remains, send the exact end point so that the next section begins. Before a door gate, the person whose turn it is must first be within 0.10 m of the line.- **Guidance.** Write one record in `ctx.people.guidance` for each managed person, with the true offset position. The other readers are `src/things/door-handling/residents.ts`, `src/things/level-of-detail/residents.ts` and `src/things/messaging-backend/travel.ts`. They read position and heading, and level-of-detail also reads `phase` and `moving`, so write all of these. Door-handling reads `moving` to find people using a door, and it also writes `x` and `z` when it backs a person away from a door by up to 0.30 m. Before each step, compare the record with the place last published. When another item changed it, take the new place if it is clear, and otherwise write the old place back.
- **Contacts.** `Crowd.separateContacts` is defined in `src/crowd.ts`, called only from `src/main.ts` and tested in `tests/city-life.test.mjs`. Milestone 3 adds an optional `contacts` function to `Crowd`. `separateContacts` calls it first with the player and the previous x and z, and then skips managed people in its own loop. `src/things/player-controller/controller.ts` already runs this after each accepted step and checks the result against walls and vehicles, so it needs no change. Crowd-contact may replace this function later. The 0.66 m limit in `src/encounters.ts` still decides for active fighters.
- **Crowd-rendering.** Publish the final support, heading and velocity of each row through its source and read `presentation` for continuity. It is not built yet. Until it is, only the residents that `src/crowd.ts` selects, plus the overflow detail residents, have a visible body. It selects at most 43 on a desktop and 26 on a touch device, less the bodies other items reserve. Everyone else is still simulated. The checks use a test overlay that draws every footprint.
- **Ambient-population-density and uw-course-timetable.** They decide who is present and when they leave class. The timetable data in `src/things/uw-course-timetable/release.ts` is marked not ready, so the game sends no class signals today. Milestone 5 builds a small interim feeder at Mathematics and Computer that calls the service's `subscribe` and uses each `dismiss` signal's rooms and count. It stays idle until a release is ready. Check 14 drives it with the test service from `walk.timetableQA.create`. Signals name rooms, not doors, so the feeder finds each room's opening from its layout.
- **Group-walking-and-formations.** That item keeps the shape of a group and is the only writer of its members' goals. It receives free intervals from this item in place of its own 0.75 m passing rule. Members of a group ignore each other's E(τ) but keep the contact limit. A group of more than two in a stream that opposes it closes to a file when told that the free interval is under 1.7 m (chosen here).

### Who decides when two rules meet

The contact limit is always final. A body's present owner (fight, ragdoll, seat, vehicle, custody) comes next, then gates and signals from navigation, then this item's choice of velocity, then the pose from animation. Where a queue places people, queues-and-waiting decides the places and this item only walks people to them.

### Hooks for dependents

| Item | Hook |
|---|---|
| event-orientation-week, job-orientation-leader | `steer` with a leader's place as a moving goal, and `pack` for a green |
| event-crowd-behaviour, event-canada-day, event-pride, event-christkindl-market | `steer`, `pack`, `unpack` and `density` |
| performance-for-tips | `pack` with a ring area and an open inner radius |
| comp-road-race, event-charity-runs | `steer` with speeds up to 6.5 m/s. Above 2.0 m/s the following time becomes 0.5 s and the look-ahead 12 m |
| quest-lost-child | `obstacle` at a child's size, and `read` |
| job-event-staff, heist-festival-cash | Closed strips from `obstacle`, and `bump` and `yield` |
| event-big-game-watch-parties | `unpack` toward the doors |
| panic-and-crowd-flight | `steer` with its own speed and exits. It may set following time down to 0.4 s and turn off making way. The contact limit stays |
| protest-and-demonstration-crowds | `steer` in rows along a route, and `obstacle` for a line that holds |
| crowd-contact, shove-and-tackle, stumble-and-balance, reactions-to-player | `bump` and `yield` |
| crowd-walla | `density` |

## Coverage

The rules apply to every managed resident on every walkable support that navigation supplies, in Waterloo and Kitchener, indoors and outdoors. There is no placement data. New areas are covered when navigation publishes them.

The number of people comes from their owners. For ordinary passages ambient-population-density allows one person for each 1.25 m². For the test hallway that is 33 × 3.56 = 117.48 m², and 117.48 ÷ 1.25 = 93.98, so 93 people. Until that item exists, only guided residents, the test feeder and the interim feeder supply managed people.

Four places prove the main cases. The dimensions were computed offline from the game's collision data and not measured in the running game.

- **Wide hallway.** Mathematics and Computer, building 43250630, level 3, floor at 7.873 m. It is about 3.56 m wide and clear for 33 m. A point s metres along it is at (−165.020 + 0.44766 s, −222.891 + 0.89419 s) metres east and south, for s from −15 to 18. It opens to one side at about s = −7 to −3, 5 and 17 to 18.
- **Narrow hallway.** The same building, level 2, floor at 3.973 m, about 2.23 m wide. The 14 m used here run from (−179.206, −241.511) to (−172.939, −228.992). It also has three side openings.
- **Classroom lobby.** The same building and level, at the west opening of lecture room MC 2065. The lobby is about 3.2 m by 5 m, and two passages about 1.3 m wide lead north from it.
- **Open square.** The Arts Quad, paved, with its centre at (0.1, 86.6) and the ground at 5.36 m there. The ground within 8 m lies between 4.75 and 5.41 m. The nearest obstacle in the collision data is 15.3 m from the centre. A circle of 8 m has 201.06 m², which holds 804 people at 4.0 per square metre.

The variants are the three tiers, the four kinds of space (open, passage, door, stairs) and each person's pace, scale and heading. No fixed share applies.

## Art direction

This item draws nothing in the game. It adds 0 triangles, 0 draw calls and 0 MB of texture memory.

The test overlay is visible only on localhost with `?qa`. It draws each footprint on the floor as a line, white for one direction, blue for the other, yellow for standing people and red for a gap under 0.01 m. It uses one draw call and at most 1,604 × 24 = 38,496 line vertices, for the near and middle tiers and 4 spare. The reference for spacing is the approved adult pedestrian model beside a 0.50 m × 0.32 m footprint. The shoulders must not extend past it by more than 0.03 m on either side.

**Budgets.** Register `registerCost('dense-crowd-movement', …)` with [performance-budget](performance-budget.md) and time the work with `scope`. The budget is 1.0 ms at the 95th percentile of frames on a laptop and 2.0 ms on a phone, with 8 MB of memory. Nothing has been timed in the game. The builder measures the cost for each person at milestone 1 and lowers the tier counts if they cannot fit. `scope` records only while a measuring session is connected, so the item also times its own update with `performance.now`. When that average over 60 frames is over budget, move the near limit from 40 m to 25 m. Return it after 5 s under 70 percent of budget. The contact limit and the player's neighbours within 8 m are never reduced.

## Milestones

```json
[
  {
    "title": "Guided residents walk with solid bodies",
    "goal": "Add the navigation mover hook with its rejoin step, the footprints, the fixed step, pace, following and the rule for moving without overlap, plus the test controls and overlay, and show one-way flow in the wide hallway at the expected speeds."
  },
  {
    "title": "Two-way streams form lanes and part around a stopped person",
    "goal": "Add file and velocity choice, the rules for tight places and jams and the reroute hook, so that 300 people pass both ways through the wide hallway with and without someone standing in the middle, and compare the motion with counted footage."
  },
  {
    "title": "Doors, stairs and the player in the stream",
    "goal": "Add turns at doors, stair and lift behaviour, the contacts hook for the player, bump events, held bodies and safe release, so the player can stand, walk and run in a moving crowd."
  },
  {
    "title": "Packed standing crowds that make way",
    "goal": "Add pack, unpack, obstacles, density and making way, so that 804 people stand at 4.0 per square metre in the Arts Quad and the player can walk through them."
  },
  {
    "title": "Every walkable place within budget",
    "goal": "Add the distance tiers, the steer service for other items, the interim class-change feeder and the budget control, and pass the coverage and performance checks across both cities."
  }
]
```

## Acceptance checks

None of these checks has been run. Positions come from collision data read offline, and limits from the rules above and the prototype with a margin.

**Common setup.** Deliver `node tools/things/dense-crowd-movement/check.mjs --through N --out DIR`. Checks 1 to 16 are cases for the existing capture harness in `tools/things/capture-harness/`, run in Chrome with Metal. Each case has `device` "desktop", `viewport` [960, 540], `when` "2026-10-06T13:00:00-04:00" (a Tuesday), `sky` "Clear" and `seed` 421 unless the check names another seed. `level` is "3" at Hall, "2" at Narrow and Lobby, and absent outdoors. `wait` lists `game`, `fonts`, `terrain`, `pose` and `dense-crowd-movement/ready`. The harness sets the clock and `Math.random`, enters the level and advances 1/60 s per tick. It also replaces `performance.now`, so check 17 runs outside it.

Milestone 1 registers the item with `registerCapture('dense-crowd-movement', …)`. Its `prepare` takes the feeder case and a list of timed test actions, its `ready` resolves when the people are placed and the strip is measured, and its `observe` returns the trace. The same controls are available on localhost under `walk.crowdQA`, which does not exist today: `reset(seed)`, `feed(case)`, `place(id, pose, pace)`, `hold(id)`, `goal(id, point)`, `cancel(id)`, `barrier(line, on)`, `mover(on)`, `player(solid)`, `tier(name)`, `advance(seconds)`, `trace()`, `overlay(on)` and `stats()`. Milestone 3 adds `fallen(id)` and `encounter(id)`. `reset` removes all other residents and vehicles from the test area and stops ambient choices, fleeing and fighting. `advance` runs fixed steps with no drawing between them, so results do not depend on frame rate. The trace has every person's position, heading, velocity and state at each step, and the smallest gap over all pairs, computed separately from the mover.

A feeder case gives each person an arrival time, a sideways place and a pace from the seed. A person whose place is not clear by 0.75 m tries 12 others and then waits. Fed people follow a test line with fixed side edges, not a navigation handle, because each handle would start a Web Worker. The edges close the side openings of Hall and Narrow. Only checks 3, 9, 10 and 16 use real handles. Until crowd-rendering is built the game draws at most 43 of these people, so judge captures on the drawn bodies and the overlay together.

Poses are given as player east, south, yaw and pitch. Fixed cameras are east, elevation, south, yaw and pitch, with the harness's fixed 56° field of view. Yaw 0 faces north, positive pitch looks down, and angles are in radians. The fixed camera does not follow the player.

- **Hall:** player (−169.049, −230.939, 3.6058, 0.14), feet at 7.873 m, on the centre line looking along the hallway. Fixed camera (−171.287, 10.073, −235.410, 3.6058, 0.20), 2.2 m above the floor.
- **Narrow:** player (−177.863, −238.828, 3.6058, 0.14), feet at 3.973 m. The fixed camera is at the same east and south, elevation 6.10 m, yaw 3.6058 and pitch 0.20.
- **Lobby:** player (−132.54, −197.78, −1.647, 0.14), feet at 3.973 m, facing the opening of MC 2065.
- **Quad:** player (0.1, 96.6, 0, 0.14), on the ground, 10 m south of the centre. Fixed camera (0.1, 19.4, 110, 0, 0.54). The pitch is atan((19.4 − 5.36) ÷ (110 − 86.6)) = 0.54.
- **Steps:** the pose of that name in [navigation](navigation.md), at the Dana Porter Library entrance.

1. Milestone 1, player view at Hall. Hide the player's body from the crowd. Place A at s = −5 (−167.258, −227.362) and B at s = −3.5 (−166.587, −226.021), both walking toward s = 12, A at 1.60 m/s and B at 1.00 m/s, with the file held in the centre. Advance 10 s. Expect A to settle at 1.00 ± 0.05 m/s behind B. The following rule gives a distance of 1.00 × 0.8 + 0.32 + 0.05 = 1.17 m between centres, so accept 1.12 to 1.27 m from 6 s on. The bodies face their direction of travel, and the feet do not slide.

2. Milestone 1, wide view from the Hall fixed camera with the overlay on. Run one-way flow in a repeating test strip 12 m long and 3.56 m wide, with 43, 85 and 128 people. These are 1.0, 2.0 and 3.0 people per square metre × 42.72 m², rounded. Average the forward speed from 20 to 60 s. Expect 0.95 to 1.25, 0.50 to 0.72 and 0.18 to 0.40 m/s. The smallest gap is at least 0.0099 m in every step.

3. Milestone 1, edge case at Hall. Give 20 people real handles along the hallway with `nav.guide` as each handle becomes ready, at most 4 plans at a time. Offset them up to 1.0 m to the side, turn the mover off, wait 1 s and turn it on again. While it is off they walk back to the line by the rejoin step and may overlap, as unmanaged people do today. Then deliver an old route result from before the change. Expect no person to move more than 0.10 m in any step, no overlap once each person has been taken back at a clear place, no change from the old result, and no leftover guidance records after release. One person whose handle is cancelled stays standing and visible until released. Then run the existing navigation tests with no mover. Every one that passed before must pass.

4. Milestone 2, wide view from the Hall fixed camera. Hide the player from the crowd. Feed 150 people each way at 1.25 a second each way, between s = −15 and s = 18. Repeat with seeds 421 to 424. The last person is due at 149 ÷ 1.25 = 119.2 s. Expect all 300 to arrive by 119.2 + 60 = 179.2 s in every run, a median time of at most 35 s, a smallest gap of at least 0.0099 m, a lane share averaging at least 0.90 from 40 to 70 s, and less than 3 percent of walking time below 0.2 m/s. The prototype gave at most 30.2 s, at least 0.93 and at most 0.7 percent.

5. Milestone 2, player view at Hall. Repeat check 4 with a resident held at s = 1.5 (−164.349, −221.550), facing the player. Expect all 300 to arrive by 179.2 s, a median of at most 36 s, no movement of the held person, no centre closer to them than 0.42 m, and people passing on both sides. Captures at 30, 60 and 90 s show the stream splitting ahead of the person and closing behind.

6. Milestone 2, edge case at Narrow. Hide the player from the crowd. Feed 40 people each way at 0.6 a second each way over the 14 m, with seeds 421 to 423. The last is due at 39 ÷ 0.6 = 65 s. Expect all 80 to arrive by 65 + 30 = 95 s, a smallest gap of at least 0.0099 m and nobody stuck for more than 8 s. Then place two people face to face, 0.5 m apart, in a test strip 1.4 m wide. The free interval is 1.4 − 0.6 = 0.8 m, and two bodies need 0.51 m. Expect them to pass within 10 s, neither changing sideways direction more than 4 times.

7. Milestone 2, footage. Someone who can play video counts at least three clips of real corridors and one of the GTA V or Red Dead Redemption 2 crowds named on the direction page. For each clip record the link, timestamp, frame rate, and the frames at the first sideways step, the closest point and the return to a straight path. Compare the seconds with the first ten people to pass in check 5. If the game's median time from first step to closest point is outside the range of the real clips, change only the 0.15 cost for each metre and the 8 m look-ahead, then repeat checks 4 to 6. If no usable clip exists, report that and keep the values.

8. Milestone 3, player view at Hall. Repeat check 4 with seed 421 and the player as a solid body on the centre line at Hall. At 40 s hold forward for 10 s, release for 10 s, then hold run and forward for 2 s. Record from the fixed camera. At 59 s place a standing person at the nearest clear place to a point 4 m ahead of the player. From 0.3 s after release, once the 0.20 s stop is over, the player's position changes by less than 0.001 m until the next input. While walking, the player covers at least 6 m of the 19.0 m possible, which is 0.29 m in the 0.30 s start and 9.7 × 1.93 = 18.7 m after it. Walking gives no `bump`. While running, there is at least one contact with the player's own speed toward the person above 3.0 m/s, and each such contact gives exactly one `bump` for that pair. No gap with the player's circle is under 0.0099 m at any step.

9. Milestone 3, wide view at Steps from its fixed camera. Send 8 people in and 8 out through door index 1 of the library, all with real handles requested from 0 s and a pace of 1.0 m/s, with each door grant given on request by the test. Expect turns of at most 4 people while both sides wait, at most one person in the 1.85 m gated stretch at any step, waiting people at least 1.3 m from the door's centre, and 16 arrivals. The shortest possible time at the door is 16 × 1.85 = 29.6 s. Accept up to 90 s from the moment the last handle is ready. On the eight outside treads nobody passes through another person or stands off the step.

10. Milestone 3, edge case at Hall. With 57 people on the test line and 3 with real handles, set one to `held` as a fallen body with `fallen` at 5 s, start a test encounter on a person with a handle at 6 s, cancel a second handle at 7 s and close the hallway at s = 8 at 10 s for 15 s with `barrier`. The fallen shape is a test rounded bar, because `obstacle` comes in milestone 4. Navigation does not know about the test barrier, so if the third person with a handle reaches the 8 s rule, `reroute` is called at most once. Expect the fallen body to be walked around, the encounter to own its person with no guidance written, the cancelled person to stop within 0.44 + 0.10 = 0.54 s and stay visible, and those blocked to stand behind the barrier with no overlap. After it opens, everyone who still has a goal arrives within 90 s.

11. Milestone 4, wide view from the Quad fixed camera. Call `pack` for a circle of 8 m at (0.1, 86.6) with density 4.0 and 900 members. Expect 804 placed and 96 returned, since 4.0 × 201.06 = 804.2. The smallest gap is at least 0.0099 m, everybody is within 0.14 rad of facing the focus, and a random sample of 20 circles of 1 m² well inside the edge holds 3 to 5 people each.

12. Milestone 4, player view at Quad. With that crowd in place, hold forward from (0.1, 96.6), facing north, until the player passes z = 78.6. Expect the 16 m from z = 94.6 to 78.6 to take at most 45 s, the player never to stop for more than 1.5 s, people to step aside before contact and close behind, and a smallest gap of at least 0.0099 m. Within 30 s after the player leaves, at least 99 percent, or 796 people, are within 0.10 m of their places. Repeat at 2.5 with 502 people and at 3.2 with 643. The limits are 18 s and 26 s. The prototype, at a slower wish of 1.4 m/s, took 28.2 s, 12.7 s and 16.9 s.

13. Milestone 4, edge case at Quad. Put the player at the focus of the 4.0 crowd before calling `pack`, with a request of 804. Expect nobody inside the player's circle and the player able to turn fully around. Hold backward for 3 s. The player must move at least 0.5 m. Then call `unpack` toward two exits, each 3 m wide, 14 m east and west. The exits pass 1.2 × 6 = 7.2 people a second, so the starts are spread over 804 ÷ 7.2 = 111.7 s. Expect everyone out by 111.7 + 60 = 171.7 s.

14. Milestone 5, player view at Lobby, with `when` "2026-10-06T11:19:00-04:00". Call `walk.timetableQA.create` with `fixture()` from `tools/things/uw-course-timetable/fixtures.mjs`, pinned at minute 679, and give the feeder that service. Its section B has 51 people in MC 2065 until 11:20, minute 680. During `prepare` the feeder stands 51 people at clear places in the room. After 5 s call `advanceMs(60000)`, which delivers one `dismiss` signal for that room at 11:20. Expect nobody to leave before the signal, all 51 to come out through the room's opening and leave by the two north passages, no person created after `prepare`, no more than 4.7 people per square metre in the lobby, no gap under 0.0099 m and a feeder count of 51. Allow 150 s: one person at a time over about 1.2 m at 1.0 m/s takes 51 × 1.2 = 61.2 s at the opening. With the live service and no ready release, the feeder must supply nobody and report `idle`.

15. Milestone 5, wide view from the Quad fixed camera, comparing tiers. Freeze a walking crowd of 200 people in the Quad and capture it. Force the middle tier, then the far tier, capture each at the same frozen instant and compare with the near tier. Expect a difference of 0 in every 8-bit channel of every pixel. Then run check 4 with the middle tier forced and at most 93 people in the hallway. Expect all 300 to arrive by 119.2 + 90 = 209.2 s, a smallest gap of at least 0.0099 m and a median within 15 percent of the near tier's. Show both runs side by side at 40 m or more. Any shaking, sliding or sudden turn fails the check.

16. Milestone 5, edge case across the map. In every loaded area of both cities that has navigation, pick up to 20 walkable sections with a seeded draw, at least 5 of them doors or stairs where the area has them. Send 6 people each way through each with real handles, at most 4 plans at a time. Expect every person to arrive or to report `lost` with a reason, no gap under 0.0099 m, and no person outside walkable ground. List the areas without navigation as not covered yet.

17. Milestone 5, performance on Ralph at Hall and at Quad. Run outside the capture harness, in the normal game page with `?qa`, through `walk.crowdQA`, with a performance-budget measuring session connected so that `scope` records. Use check 4 at 60 s and check 12 while the player is in the middle of the crowd. Measure three runs of 61 frame callbacks and take the 57th of the 60 intervals in order. Also read this item's own time from `scope`. Expect at most 1.0 ms at the 95th percentile for this item, no added draw calls or triangles with the overlay off, and at most 8 MB. The whole frame must be within 20 ms, or no more than 1.0 ms slower than the same view with the mover off if the view already exceeded 20 ms. Then place 400 people in the near tier and 1,200 in the middle tier with test positions and require the same 1.0 ms after the budget control has settled for 5 s. No phone is available, so record the phone budget as not measured.

## Out of scope

- Who is present, how many and when: ambient-population-density, uw-course-timetable, daily-routine-planner and offscreen-city-simulation.
- Routes, permissions, gates and lift exchanges: navigation, door-handling and building-elevators.
- Drawing, animation and distant bodies: crowd-rendering, character-animation and level-of-detail.
- Shapes and conduct of groups: group-walking-and-formations.
- Ordered lines: queues-and-waiting. Decisions at the curb: street-crossing-behaviour. Seated and standing audiences and their gestures: spectators-and-audiences.
- What a person says or does after a bump, and any stagger, shove or fall: crowd-contact, reactions-to-player, stumble-and-balance, shove-and-tackle and player-hit-reactions.
- Fear, scattering and stampedes: panic-and-crowd-flight and fight-or-flight-response.
- Event programmes, footprints, density profiles and police lines: event-crowd-behaviour, protest-and-demonstration-crowds and event-barricades.
- Crowd sound: crowd-walla.
- Wheelchairs, strollers and children as bodies with their own rules: mobility-aids and children-and-toddlers.
- Freeing a player who is stuck in geometry: stuck-recovery.
