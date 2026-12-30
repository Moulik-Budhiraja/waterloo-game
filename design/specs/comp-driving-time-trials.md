# Driving time trials

## Summary

Driving time trials are point-to-point drives against the clock on Waterloo's own streets, with ordinary traffic, signals, pedestrians and police still at work. The player stops a car on a painted start mark, drives off when ready, and the clock runs from the start line to the finish line. Any route between the two is allowed. The first twelve courses use the streets that exist in the game today, from the 948 m run down Father David Bauer Drive to the 4,557 m drive from Keats Way to Columbia and Albert. Each course has bronze, silver and gold times for quick, everyday and slow cars, and named residents hold places in the same tables. A printed sheet on a wall at Columbia and Phillip shows the best times, and twenty more courses follow as the road network reaches the rest of Waterloo and Kitchener.

## References

All pages were read on 24 December 2026. No gameplay footage was timed for this spec. The pages below describe the mechanic, and a page does not establish a timing, so every feel value that they do not state is marked chosen.

- GTA Wiki, Time Trials, edited in 2026: https://gta.wiki/w/Time_Trials. This is the main model. A trial is a short drive from one place to another against a par time. It starts at a purple mark in the road that has a stopwatch icon on the map. Holding a button returns the player to the start. Armed and special vehicles are barred. The page lists 32 courses with par times from 0:38.5 to 4:09.5 and a mean of 1:46.85. It also describes a weekly rotation and a cash prize, which this item does not copy.
- High Ground Gaming, GTA Online Time Trials, 30 August 2022, updated 29 May 2024: https://www.highgroundgaming.com/gta-online-time-trials/. The clock starts at once, the destination appears as a yellow icon, no route is drawn, and the button that leaves the vehicle is the one held to go back to the start.
- Leo3418, GTA Online guide to time trials, 25 March 2021, updated 6 September 2026: https://leo3418.github.io/collections/gta-online-guides/time-trials. Any ordinary land vehicle and any route are allowed. Rain and darkness make a trial harder, and frightened drivers get in the way.
- GTA Wiki, Junk Energy Time Trials, 2026: https://gta.wiki/w/Junk_Energy_Time_Trials. A player who comes off the bicycle has 20 s to get back on before the trial fails. This item uses the same 20 s for a player who gets out of the car.
- Samurai Gamers, list of time trials and par times: https://samurai-gamers.com/?p=63047. Wide corners lose time, so a par should reward a clean line and not only top speed.
- GTA V activities list, Gamepressure, the reference named by the wishlist: https://www.gamepressure.com/gtav/activities/zf54bd. It lists off-road and sea races and no road time trials, so it supplies no rule here.
- Ontario, Speeding and aggressive driving, updated 30 December 2025: https://www.ontario.ca/page/speeding-and-aggressive-driving. Going 40 km/h or more over a limit below 80 km/h is stunt driving, with an immediate 14-day vehicle impoundment. Gold times are set so that they never need that speed.
- `tools/things/junction-control-and-signal-timing/inventory.json` holds 378 signal controllers with names and positions from the Region of Waterloo and OpenStreetMap. It places the later courses.
- `design/specs/personal-records.md`, `design/specs/vehicle-handling-physics.md`, `design/specs/hud-core-readouts.md`, `design/specs/interaction-arbitration.md`, `design/specs/map-icon-set.md` and `design/specs/rules-of-the-road.md` define the neighbours that this item uses.

## Player experience

You drive along Columbia Street and see a violet stopwatch sprayed on the lane with a line across it. The map has the same small stopwatch at that spot. You stop with the bumper just short of the line. Two rows appear at the top right of the screen: "Columbia 2,138 m" and "Gold 1:44.2". A yellow mark appears on the map at the other end. Nothing else happens. There is no countdown, no press and no barrier. The traffic behind you waits, and the light ahead goes on changing.

You pull away. When your bumper crosses the line the first row turns into a running clock beside the distance left: "2,130 m 0:00.9". The second row shows the best medal you can still earn and the time you must beat. When the gold time passes, the row changes to silver. That is the only commentary. You choose the road. You can sit at a red light and watch the seconds go, turn off to a side street, or run the light and accept what the traffic and the police do about it.

The finish is a violet line with a row of checks across the road. The clock stops as your bumper crosses it, and you are still doing 70 km/h in a live street. Your time stays on screen for 3.2 s while you slow down, then the screen is clear again. The records line says which place you took and whose time you beat.

If the run goes wrong, you hold the key that leaves the car for one second. The picture fades, and you are back in the start box in the same car, with the same dents. You can also just drive away from the course, get out, or go somewhere else. The run ends quietly and costs nothing.

A good version feels like a dare between people who know these streets. The medal depends on when you leave, which lane you pick and whether you read the signals. A bad version puts a floating ring on the road, draws arrows to follow, empties the street, gives a gold for 120 km/h past a school, stops the car at the finish, or leaves a clock running after you have walked away.

You hear the car, the road and the traffic. This item adds no sound, because the reference pages name none and the engine and streets already say what the car is doing. This choice is not a claim about how the reference sounds.

## Behaviour and numbers

### A course

A course has an ID, a name, a short name of at most 12 characters for the screen, a start pose, a finish pose, a reference path, and a length measured along that path. Positions are metres east and metres south, as everywhere in the game. Yaw 0 faces north and grows counter-clockwise. The start point is the centre of the start line, in the middle of a marked traffic lane, and the yaw is the direction of travel.

The first twelve courses follow the traffic lanes in the present game. Their joined length is 26,832 m.

| No. | Name | ID | Length, m | Start east, south | Start yaw | Finish east, south | Finish yaw |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Columbia | `columbia` | 2,138 | -1242.5, -79.4 | -1.12 | 678.6, -1017.5 | -1.1 |
| 2 | University | `university` | 2,388 | 1085.1, -547.1 | 2.021 | 186.4, 1275 | -2.987 |
| 3 | Westmount | `westmount` | 2,264 | 417.1, 1190.2 | 0.578 | -1277.1, -43.9 | 0.868 |
| 4 | Keats | `keats` | 2,590 | -497.1, 1199.8 | -0.776 | 376, -826.3 | 0.492 |
| 5 | Hagey | `hagey` | 2,532 | -635.5, -1073.3 | -2.164 | 795.9, -75.5 | -0.896 |
| 6 | Albert | `albert` | 1,492 | 1236.9, 104.1 | 0.556 | 446.4, -1154 | 0.496 |
| 7 | Phillip | `phillip` | 2,678 | -23.1, -1232.6 | 3.088 | -433.6, 295.6 | 0.632 |
| 8 | Half Ring | `ring` | 988 | 208.9, 77.7 | -0.749 | -273, -476.3 | 2.03 |
| 9 | Bauer | `bauer` | 948 | 260.3, 803.7 | -0.893 | 1112, 594.9 | -1.915 |
| 10 | Erb | `erb` | 2,885 | 956.1, 860.8 | 2.112 | -1277.1, -43.9 | 0.868 |
| 11 | Corners | `endtoend` | 4,557 | -462.1, 1164.1 | -0.771 | 678.6, -1017.5 | -1.1 |
| 12 | Four Rights | `four` | 1,372 | 962.9, -214.8 | 2.254 | 803.2, -283.2 | -2.744 |

The reference paths are:

| ID | Streets, in order |
| --- | --- |
| `columbia` | Columbia Street West |
| `university` | University Avenue West |
| `westmount` | Westmount Road North |
| `keats` | Keats Way, University Avenue West, Lester Street |
| `hagey` | Hagey Boulevard, Ring Road, Seagram Drive |
| `albert` | Albert Street |
| `phillip` | Phillip Street, University Avenue West, Westmount Road North |
| `ring` | Ring Road |
| `bauer` | Father David Bauer Drive |
| `erb` | Erb Street West, Westmount Road North |
| `endtoend` | Keats Way, University Avenue West, Westmount Road North, Columbia Street West |
| `four` | Seagram Drive, Lester Street, Hickory Street West, Sunview Street |

Erb ends on Westmount's finish line, and Corners ends on Columbia's. Each of those lines is painted once.

Build a reference path from the traffic lanes of those streets. At each change of street, find the closest points of the two lanes, stop 9 m before that point on the first lane and join 9 m after it on the second. Round the corners with three passes of corner cutting at one quarter and three quarters of each segment, then sample every 2 m. The reference path sets the medal times and the distance left. It is never drawn and never enforced.

A start line must be at least 20 m past the nearest crossing traffic lane, so that a car waiting in the box does not block a junction. This is chosen as four car lengths of about 4.8 m. Every start in the table meets it. A finish line must be at least 12 m from the nearest crossing traffic lane, chosen so that the line is not inside a junction.

### Cars and classes

Any car the player can drive may enter. Transit buses, trains, bicycles, and police, fire and ambulance vehicles may not. This follows the special-vehicle bar in the reference. In a barred vehicle the start box does nothing, and the mark stays on the road.

The class comes from the time the car needs to reach 100 km/h from rest, `t100`:

- Quick: `t100` is at most 5.0 s.
- Everyday: `t100` is over 5.0 s and at most 11.0 s.
- Slow: `t100` is over 11.0 s, or the car cannot reach 100 km/h.

The limits are chosen. They fall in the gaps between the rows of `vehicle-handling-physics`: exotic 3.20 s, electric 4.33 s and coupe 4.73 s are quick, pickup 6.65 s to sedan 10.30 s are everyday, and old sedan 11.59 s to small hatchback 15.77 s are slow.

Until those rows exist, use `handling(car)` in `src/road-contact.ts`. With top speed `v` and acceleration `a`, `t100 = v / a × atanh(27.78 / v)`. For a car with `v = 50.40` and `a = 5.534`, this is `9.107 × atanh(0.5512) = 5.65 s`, so the car is everyday. For an electric car with `v = 47.8` and `a = 8.82` it is `5.42 × 0.664 = 3.60 s`, so the car is quick. The formula has no answer when `v` is 27.78 m/s or less. Test that first and return slow. Some worn cars today have a top speed near 27 m/s, so this case is real. Run against the 344 parked cars loaded in the game at the start of a session, these rules give 144 quick, 163 everyday and 37 slow.

The class is fixed when the start box arms. Damage during a run does not change it.

### Medals

Gold and bronze come from a reference drive along the path, computed at 2 m steps:

1. The speed limit is 50 km/h on every street except Ring Road, which is 30 km/h. Both are chosen until `rules-of-the-road` publishes the limit for each segment.
2. The gold drive may exceed the limit by 35 km/h where the limit is 50 or more, and by 20 km/h where it is lower. The bronze drive stays at the limit. In a 50 zone gold therefore needs at most 85 km/h, below the 90 km/h at which stunt driving begins.
3. In a bend the speed is at most `sqrt(4.0 / curvature)`, which is 4.0 m/s² of sideways acceleration. Braking is 5.0 m/s². Both are chosen as firm driving within the grip of a sound tire on dry asphalt.
4. Acceleration is `A × (1 − (v / top)²)`, with `A = top × atanh(27.78 / top) / t100`. The class values are the slowest car that belongs to each class: quick 5.0 s and 60 m/s, everyday 10.3 s and 57 m/s, slow 15.8 s and 45.8 m/s.
5. The drive starts at rest, meets no other car and stops for no signal.
6. The limit is the result multiplied by 1.10 and rounded up to a tenth of a second. The 10% is chosen as the allowance for traffic.
7. Silver is the midpoint of gold and bronze, in whole milliseconds, rounded down. This is the rule in `personal-records`.

A time equal to a limit earns the medal. Gold / bronze, in seconds:

| Course | Quick | Everyday | Slow |
| --- | --- | --- | --- |
| Columbia | 101.9 / 170.7 | 104.2 / 172.0 | 106.3 / 173.2 |
| University | 114.6 / 190.5 | 117.4 / 191.8 | 120.0 / 193.0 |
| Westmount | 108.2 / 180.6 | 110.7 / 182.0 | 113.1 / 183.2 |
| Keats | 132.8 / 209.9 | 138.3 / 212.0 | 143.6 / 213.9 |
| Hagey | 169.6 / 263.2 | 174.8 / 265.2 | 179.8 / 267.1 |
| Albert | 72.2 / 119.5 | 74.7 / 120.8 | 76.9 / 122.0 |
| Phillip | 135.8 / 216.7 | 140.3 / 218.7 | 144.5 / 220.6 |
| Half Ring | 79.6 / 131.2 | 80.9 / 132.0 | 82.1 / 132.7 |
| Bauer | 46.8 / 76.4 | 49.3 / 77.7 | 51.5 / 78.9 |
| Erb | 141.1 / 231.6 | 144.7 / 233.3 | 148.2 / 234.8 |
| Corners | 228.0 / 367.6 | 234.4 / 370.0 | 240.4 / 372.3 |
| Four Rights | 79.8 / 115.2 | 85.9 / 117.8 | 91.4 / 120.2 |

For Columbia in an everyday car, gold is 104.2 s, or an average of `2,138 / 104.2 = 20.5 m/s = 73.9 km/h`. Bronze is 172.0 s, or 44.7 km/h. Silver is `(104,200 + 172,000) / 2 = 138,100 ms`, or 2:18.1. Bronze is 1.32 to 1.68 times gold over the whole table.

A driver who obeys everything earns bronze only with good timing at the lights. One long red can lose a medal. That is intended, because the choice between waiting, going round and taking a risk is the game.

Write the limits to `src/things/comp-driving-time-trials/courses.json` with `tools/things/comp-driving-time-trials/times.mjs`, and never edit them by hand. Each course also has an integer `rules` version. Raise it when a path, a limit, a class rule or the car physics changes its times. `personal-records` then opens a new table and keeps the old one as history.

### Start

The start box lies behind the line. The car is in it when all of these are true:

- The middle of the front bumper is 0 to 3.0 m behind the line.
- That point is at most 1.2 m to either side of the lane centre.
- The car's yaw is within 20° of the start yaw.
- All of the car's wheels are supported, and it is upright within 30°.

The front bumper is the car's centre plus its half length along its heading. The present half lengths are 2.368, 2.412, 2.145 and 2.313 m for the four bodies in `src/road-contact.ts`.

The box arms when the car has been in it at 0.55 m/s or less for 0.5 s without a break. The speed is the one at which the present game offers "Park and exit". The half second is chosen so that a slow roll through the box does not arm it. The reference asks for a press here. This item has none, because E already leaves a stopped car and the player starts the clock by driving away. That removes a step and adds none.

While armed, the first row shows the short name and the length, and the second row shows gold and its time for this class. The finish appears on the map. The box stays armed as long as the car is in it.

The clock starts when the front bumper crosses the line forwards. The line is 4.0 m wide, 2.0 m to each side of the lane centre. If the car leaves the box any other way, by reversing or turning out, the box disarms, the rows clear and nothing is recorded. Driving over the line without having armed does nothing.

### Clock

The clock adds the length of each physics step in which the car's body was simulated. It never reads the wall clock. Pausing the game, hiding the tab or opening a menu that pauses the world therefore stops it. A step in which the car is held because the ground under it is not loaded does not count. A frame rate change never changes a result.

A crossing is found inside a step. Let `d0` be the bumper's distance before the line at the start of the step and `d1` its distance past the line at the end. The crossing is at the fraction `d0 / (d0 + d1)` of the step. At 20 m/s with 1/60 s steps, a bumper 0.100 m short ends 0.2333 m past. The fraction is `0.100 / 0.3333 = 0.30`, or 5 ms into the step. Subtract the start fraction and the finish fraction in the same way, then round to the nearest millisecond.

### Finish

The finish line is 24 m wide, 12 m to each side of the lane centre, so that any lane counts. The run ends when the front bumper crosses it while the car is moving forwards along its own heading and within 90° of the finish yaw. Crossing from the far side does nothing. The car's speed, damage and lane do not matter.

At the crossing, in this order and in one step:

1. The clock stops and the value is final.
2. The run is marked finished and cannot be restarted or cancelled.
3. The result goes to `personal-records`.
4. The rows change to the short name with the final time to a thousandth, and the medal earned, "No medal" or "Unofficial".
5. The finish mark leaves the map.

The rows stay for 3.2 s, the shortest reading time counted in `hud-core-readouts`, then clear. The player has full control of the car throughout.

### Rows on the screen

Use two rows in the `balance` slot of `hud-core-readouts`. While the clock runs:

| Row | Name | Value |
| --- | --- | --- |
| `clock` | Distance left | Time to a tenth, such as `1:17.2` |
| `medal` | Best medal still possible | Its limit to a tenth, such as `2:18.1` |

Publish the clock row ten times a second and the medal row only when it changes. Show times as minutes, a colon, and seconds with two digits, cut down and never rounded up. In French the decimal mark is a comma. When the bronze limit has passed, remove the medal row and keep the clock.

The distance left is the length of the reference path from the nearest path point to the finish, plus the distance from the car to that point. Search for the nearest point between 50 m behind and 200 m ahead of the last one, or over the whole path when the car is more than 60 m from it. Round down to 10 m. The window matters on Four Rights, where the finish is only 174 m from the start in a straight line.

In a trial of these rows in the running game, each row was 176 px wide and 22 px high. "Silver" with "2:18.1", "Argent" with "2:18,1", "12 640 m" with "10:42.3" and "Non officiel" with "2:18,143" all fitted. "Hagey to Seagram" with "2:18.143" did not, and the name collapsed to an arrow. On an 844 × 390 touch screen the rows were 168 px wide, and "Columbia" with "2 138 m" and "Argent" with "2:18,1" fitted. Keep every name in these rows at 90 px or less in the row's own font. All twelve short names must pass that test.

### Return to the start

During a run, the control that leaves the car also returns it to the start. In the reference, the same control does both.

| Time from the press | What happens |
| --- | --- |
| 0 | Above 0.55 m/s the car brakes, as it does today. At or below it nothing happens yet |
| Released before 1.0 s | Above 0.55 m/s braking continues as today. At or below it the player gets out, on release |
| 1.0 s | The return is final. The run ends with no result, and the picture fades to black in 0.2 s |
| After the fade | The start area loads if it is not loaded. The car and player are placed when it is ready |
| Placed | The picture returns in 0.2 s, and the box arms by its ordinary rule |

The 1.0 s hold and both fades are chosen. Outside a run the control keeps its present behaviour, including getting out on the press. While the control is held, the prompt reads "Hold to restart" and shows the framework's hold progress.

The car goes to a pose with its bumper 1.0 m behind the line, at rest, with its wheels straight. It keeps its damage, wear, dirt, passengers and contents. The world is held only while the start area loads. After that the world clock, signals, traffic and weather go on under the black picture. None of them is reset.

The space must be free. Test the car's footprint with a 0.5 m margin against every body. If a vehicle or person is in it, let the world run and wait for up to 5 s. After that, try 6 m and then 12 m farther back in the same lane. If those are blocked, or loading takes more than 10 s, load the area around the car again, put the picture back with the car at rest where it was, and show "Restart unavailable". The car's brakes stay on from the press until the picture returns. The run is over in that case too.

The return is refused while police are pursuing or stopping the player, so that it is never an escape. The prompt then reads "Not while police are stopping you", and holding does nothing more than the ordinary control does.

### Leaving the car

If the player gets out or is thrown out during a run, the clock keeps running and the medal row shows "Back in the car" with a count from 20 to 0 s. Getting into the same car ends the count. At 0 the run is cancelled. Entering another vehicle cancels it at once.

### Conduct

The street stays as it is. Drivers, signals, pedestrians, weather and police behave as they would without a trial, and nobody is cleared from the course. Traffic and pedestrian contact is solved by the physics that already owns it, with its usual effect on both bodies: the cars push and damage each other, and a struck person is knocked down and hurt. This item adds no force, no protection and no slowing.

Hitting a wall, a curb, a sign or another vehicle does not affect the result. Hitting a person makes the run unofficial from that moment. The medal row changes to "Unofficial", the clock goes on, and the result is sent with `clean: false`. This is chosen because a gold medal for a run that hurt somebody would reward the wrong drive. A contact counts when the player's car touches a person at a closing speed over 1.0 m/s, so that a pedestrian who brushes a waiting car does not spoil a run.

Speeding, running a light and driving on the wrong side do not affect the result either. `traffic-enforcement` and the police decide what they cost.

### Residents and rivals

Each class has ten resident drivers who hold the first places. They are adults aged 19 to 70, because an Ontario driver can hold a full licence well before 19. Take their IDs from the holder rule in `personal-records`, adding the roles `trials-quick`, `trials-everyday` and `trials-slow` after the existing roles.

On course number `c`, counted from 0, the holder in place `r`, counted from 0, is driver `(r + 3c) mod 10` of the class. The steps of three visit all ten, so each driver leads some courses and trails on others. Their first times are gold multiplied by `0.97 + 0.07r`, cut down to a millisecond. Place 1 is 0.97 of gold and place 10 is 1.60 of gold. On Columbia in an everyday car that is 101.074 s to 166.720 s. The best resident is thus just inside gold, and the tenth place can be beaten without a medal faster than bronze.

Residents improve through the unseen tries of `personal-records`. Their try takes place on paper. When a player is within 150 m of the start line, the try moves to the next day by that spec's rule, so nobody can stand at the line and see a try that is missing.

### What it does not pay

There is no cash prize and no weekly rotation. A public body or shop that paid people to race in live traffic would not exist in this city, and a rotation would hide eleven courses at a time. The reward is the medal, the place and the name above yours. A bet on a run belongs to `wagering`.

## States and edge cases

A run has five states.

| State | Enters from | Leaves by |
| --- | --- | --- |
| Idle | Anything below | The box arms |
| Armed | Idle | Crossing the line starts the run. Leaving the box returns to idle |
| Running | Armed | Finish, return, or cancel |
| Finished | Running | 3.2 s, or arming another box, returns to idle |
| Returning | Running | Placed or refused, returns to idle |

There is at most one armed box and one run. A result has its own ID made at the start, `trial/<course>/<session>/<count>`, and only the run with that ID may send it.

These cancel a run at once, with no result: fast travel, sleeping, being arrested or taken into custody, going to hospital, the car being destroyed, impounded, stolen by somebody else or removed, entering another vehicle, the 20 s count reaching 0, and the feature stopping. The rows and the finish mark clear in the same frame. There is no message, except "Trial over" for 3.2 s when the player did not choose the end.

A run is also cancelled when the clock reaches three times the bronze limit. On Columbia in a slow car that is `3 × 173.2 = 519.6 s`. This is chosen so that a forgotten run does not stay on the screen.

- **Stuck or upside down car.** The run goes on. The player can hold to return, or get out.
- **Dead or flat car.** The run goes on until one of the rules above ends it. Pushing the car over the line counts if the player is in it.
- **Two lines close together.** A car that finishes inside another course's start box can arm that box after it stops. The finished rows leave at once.
- **Car parked on the start.** An empty car or stopped traffic in the box is an ordinary obstacle. The player can wait, or push it.
- **Queue behind the player.** Drivers wait behind a car stopped in the box, and the first one can come close enough to fill the lower part of the following camera's view. The marks ahead stay visible. In the running game two cars were waiting behind a car on the Columbia start after 20 s, and they were still there after 55 s. `traffic-driver-ai` owns horns and passing.
- **Rain, snow and night.** The limits do not change. Snow covers the marks as it covers other road paint. The box still works, and the map and the rows still show it.
- **Road closed by an event.** The course stays open unless the start or finish line is closed. If either is, its icon leaves the map and the box does not arm. A run in progress goes on, and any route round is allowed.
- **Bridge and tunnel levels.** A line counts only when the bumper is within 2.0 m of the line's own height.
- **Rewound or repeated crossing.** After the first finish, nothing in the run can send another result.
- **Reload.** A run is not saved. After a reload the state is idle, the car is where the game saved it, and earlier results are in `personal-records`.
- **Late loading.** Each return has a number. If the area finishes loading after the return was refused, cancelled or replaced, discard it and leave the car where it is.
- **Feature stopped and restarted.** Stopping removes the rows, the icons, the decals, the sheet and the listeners, ends any run, and fades the picture back if it was black. Starting again builds the same state with no duplicate row or icon.
- **Records unavailable.** The run works, the final time shows, and the result is dropped after one console error. The sheet shows course names and gold times only.

## Interfaces

Put code in `src/things/comp-driving-time-trials/`, tools in `tools/things/comp-driving-time-trials/`, and nothing in `public/assets/`. The item has no model or texture file.

### Provides

```ts
courses(): readonly Course[]          // id, name, short, start, finish, length, rules
state(): Readonly<{phase, course?, car?, class?, ms?, left?, clean?}>
classOf(car): 'quick' | 'everyday' | 'slow' | undefined   // undefined when barred
subscribe(listener): () => void       // 'armed' 'started' 'unofficial' 'finished' 'cancelled'
cancel(reason): boolean
```

Every event has the run ID, the course, the class and the game instant. `finished` also has the time in milliseconds, `clean` and the finish position. `wagering` reads `armed` and `finished`. `traffic-enforcement`, `crowd` and gossip read `started` and `finished`. No other wishlist item depends on this one.

### Uses

| Item | Use | Until it exists |
| --- | --- | --- |
| `personal-records` | `define` for each course and class, `submit`, `table`, `target`, `watch` and `board` | It is a dependency. Tests for milestone 1 use a stand-in that stores results |
| `vehicle-handling-physics` | `rowFor(car)` for `t100`, `read(handle).speed`, the bumper from the body's shape | `handling(car)` and `Cars.speed(car)` |
| `vehicle-catalogue` | The kind of vehicle, for the bar on buses and emergency vehicles | Every present drivable car is allowed. A vehicle with no `handling` row is barred |
| `hud-core-readouts` | Two `balance` rows | Exists |
| `interaction-arbitration` | A sustained action with begin, elapsed time, release and cancel | Exists |
| `player-activity-state` | The action owner for the return, and the travel and custody events that cancel | Exists |
| `localized-text-system` | All text, and the duration profile that `personal-records` adds | Add the same profile here if that item has not yet done so |
| `map-icon-set` | One new key, `trial`, a stopwatch, and a way to add records, described below | Exists |
| `rules-of-the-road` | Speed limits | 50 and 30 km/h as above |
| `traffic-enforcement` | The state of a police stop, which refuses a return | `response.active` in `src/main.ts`, from `src/response.ts`. Refuse while its state is `follow` or `custody` |
| `waypoints-and-gps-route` | Nothing. The finish mark must not start a route | Do not use `hud.mark`, because it sets the player's own pin and draws a route |

Each definition uses `better: 'lower'`, 1 ms precision, `ties: 'first'`, `public: true` and the board ID `trials`. The IDs are `trials.<course>.<class>`. Twelve courses make 36 definitions, or `36 × 1,080 = 38,880` bytes at that spec's stated size. Thirty-two courses make 96 definitions and 103,680 bytes.

### Icons on the maps

`map-icon-set` shows its own campus records on the small map and the large map. Today `attach` hands a whole surface to one owner and hides those records, so this item must not use it. Three changes are needed there:

- Add the `trial` drawing to `catalogue.ts`. `validate` and its test require exactly 80 icons, so raise both to 81.
- Add `contribute(owner)` to `MapIcons`. It returns `{publish(rows), remove()}`. In `refresh`, `maps.ts` places these rows after the campus records.
- The large map stops at 8 marks and the small map at 4. Give contributed rows their own limit of 32 on the large map and 2 on the small one, and keep the present limits for the other records. The rule that drops a mark that overlaps another stays. A row may also set `edge: true`. On the small map such a row outside the circle is moved to the nearest point inside its rim, where any other row is left out as today.

Publish one `trial` row for each open course, and one `waypoint` row with `edge: true` for the finish while a box is armed or a run is on. The starts of two courses can overlap at a small scale. Zooming in separates them.

### Moving a car

`Cars` in `src/things/physics-and-ragdoll/cars.ts` keeps the physics body of a car it already knows. When a car object that had been driven was given new coordinates from outside, the body did not follow, and the car would not move for 17 s or more. Placing a car therefore needs a new method there:

```ts
reposition(car, {x, y, z, yaw}): boolean
```

It moves the body, sets its velocity and spin to zero, resets the suspension and tire state to rest on the ground at that pose, writes the car's pose and matrix, moves its parking walls, wakes the body and returns false without a change if the ground is not loaded. The seat, the damage and the handle stay the same. Load the start area through the same `session.move` and `terrain.loadStart` calls that `go` in `src/main.ts` uses, with a number to discard late results. Do not call `go` itself, because it takes the player out of the car. Hold world updates from the end of the fade until the start area is loaded. In test runs, loads begun while the world was still running often ended with the error "Area cancelled", and the same load worked with the world held. Treat that error as a failed try and try again within the 10 s limit. The world clock resumes where it stopped.

### Code to change

| Present code | Change |
| --- | --- |
| `src/things/physics-and-ragdoll/cars.ts` | Add `reposition`. Its present callers do not change |
| `src/main.ts`, `vehicle` offers near line 516 | While a run is on, offer the exit as the sustained action above. At all other times keep the present offer and its press behaviour |
| `src/streets-paint.ts` | Add the two marks beside `stencil`. Existing kinds stay as they are |
| `src/things/localized-text-system` | New messages in English and French |
| `src/things/map-icon-set` `catalogue.ts`, `index.ts`, `maps.ts`, `placement.ts` | The icon, `contribute` and the two limits above. `attach` does not change |

Extend `tests/map-icon-set.test.mjs` with 81 icons, contributed rows, both limits and the rim. Extend `tests/hud-core-readouts.test.mjs` with the two rows and `tests/interaction-arbitration.test.mjs` with the sustained exit. Run `tests/driver-return.test.mjs`, `tests/tatham-drive.test.mjs`, `tests/streets.test.mjs`, `tests/streets-uptown.test.mjs`, and the browser scripts `driver-contact-play.mjs`, `driver-interrupt-play.mjs`, `driver-opening-play.mjs`, `driver-return-play.mjs` and `play.mjs` without changes, because they enter and leave cars with a press. New unit tests go in `tests/comp-driving-time-trials.test.mjs`.

### Test controls

`walk.trials` exists only in QA mode. It has `read()`, `place(course, metresBehind, body, class)`, which puts a fresh car in the lane, `follow(course, kmh)`, which drives the reference path with a fixed steering rule and ends at the finish, `advance(course, metresLeft)`, `setClock(ms)`, `strike()`, which reports a contact with a person at 5 m/s, `block(course, slot)`, `failLoad()`, `police(on)`, `traffic(on)`, `sheet(seed)` and `reset()`. Traffic and residents use the seed 12345.

## Coverage

Twelve courses use fourteen of the streets in the present playable area: Columbia, University, Westmount, Erb, Albert, Phillip, Lester, Keats, Hagey, Ring Road, Seagram, Hickory, Sunview and Father David Bauer. Every point of every path is within 1,282 m of the area's centre, inside its 1,300 m radius. A sweep of the twelve paths at car width met no wall and no water, and the steepest grade was 9.4%. In test drives in the present game without traffic, a car steered along the path at no more than 85 km/h completed Keats in 125.1 s and Albert in 66.9 s, and at no more than 50 km/h it completed Half Ring in 72.7 s. All three beat the gold time for their class, and the car stayed within 1.7 m of its path. A worn car on Hagey passed all three changes of street and was 130.1 s into the drive, within 200 m of the finish, when the test reached its time limit. Bauer was driven for 900 of its 948 m, Phillip for 943 m and Four Rights for 814 m, also without an obstacle. The other courses had the sweep only, so check 10 drives them all.

Twenty later courses bring the total to 32, the number in the reference. Their ends are signal controllers in the inventory, listed here with the position in the file. The last column is the straight distance in metres.

| No. | Short name | From | East, south | To | East, south | Metres |
| --- | --- | --- | --- | --- | --- | --- |
| 13 | Weber North | Weber St N @ Northfield Dr W, `CTR5886` | -568, -2870 | Weber St N @ Bridgeport Rd E, `CTR7889` | 2380, -36 | 4090 |
| 14 | King North | King St N @ Northfield Dr W/Northfield Dr E, `CTR44290` | 663, -3521 | King St N @ Columbia St W/Columbia St E, `CTR7090` | 1263, -1330 | 2272 |
| 15 | Northfield | Westmount Rd N @ Northfield Dr W, `CTR9491` | -1966, -2193 | Bridge St W @ Northfield Dr E, `CTR77502` | 1654, -4641 | 4370 |
| 16 | Fischer | Fischer-Hallman Rd N @ Columbia St W, `CTR73490` | -1993, 253 | Erb St W @ Fischer-Hallman Rd, `CTR7492` | -916, 1922 | 1986 |
| 17 | Fischer S | Fischer-Hallman Rd S @ University Ave W, `CTR14288` | -286, 2894 | Fischer-Hallman Rd @ Ottawa St S, `CTR46687` | 2484, 5949 | 4124 |
| 18 | Victoria | Victoria St N @ Weber St W, `CTR25088` | 3930, 1689 | Victoria St N @ Lackner Blvd, `CTR19887` | 8157, -224 | 4639 |
| 19 | Univ. East | Weber St N @ University Ave E, `CTR15895` | 1823, -882 | Bridge St W @ University Ave E, `CTR17103` | 3880, -2133 | 2408 |
| 20 | Bridge | Bridge St W @ Northfield Dr E, `CTR77502` | 1654, -4641 | Bridge St W @ University Ave E, `CTR17103` | 3880, -2133 | 3354 |
| 21 | Highland | Fischer-Hallman Rd @ Highland Rd W, `CTR15091` | 1364, 4261 | Highland Rd W @ Queen St S, `CTR19487` | 3556, 3235 | 2420 |
| 22 | Ottawa | Fischer-Hallman Rd @ Ottawa St S, `CTR46687` | 2484, 5949 | King St E @ Ottawa St N/Ottawa St S, `CTR11897` | 5680, 3105 | 4278 |
| 23 | Weber South | Victoria St N @ Weber St W, `CTR25088` | 3930, 1689 | Weber St E @ Ottawa St N, `CTR32290` | 6052, 2854 | 2420 |
| 24 | King East | King St E @ Ottawa St N/Ottawa St S, `CTR11897` | 5680, 3105 | King St E @ Fairway Rd N/Fairway Rd S, `CTR31087` | 8869, 4587 | 3517 |
| 25 | Fairway | Courtland Ave E/Fairway Rd S @Manitou Dr, `CTR12289` | 7128, 5628 | Fairway Rd N @ Lackner Blvd/Fairway Cres, `CTR65089` | 10264, 2973 | 4109 |
| 26 | Lackner | Fairway Rd N @ Lackner Blvd/Fairway Cres, `CTR65089` | 10264, 2973 | Victoria St N @ Lackner Blvd, `CTR19887` | 8157, -224 | 3829 |
| 27 | City Limits | University Ave W @ Erb St W, `CTR7490` | 217, 1343 | Westmount Rd W @ Victoria St S, `CTR9097` | 1689, 3413 | 2541 |
| 28 | Erbsville | Erbsville Rd @ Columbia St W, `CTR64289` | -3162, 897 | Erb St W @ Erbsville Crt, `CTR14291` | -1915, 2434 | 1979 |
| 29 | Courtland | Queen St S @ Courtland Ave W/Courtland Ave E, `CTR19491` | 3989, 2644 | Courtland Ave E/Fairway Rd S @Manitou Dr, `CTR12289` | 7128, 5628 | 4332 |
| 30 | Homer Watson | Homer Watson Blvd @ Bleams Rd, `CTR26688` | 6579, 6660 | Queen St S @ Courtland Ave W/Courtland Ave E, `CTR19491` | 3989, 2644 | 4779 |
| 31 | King | King St N @ Northfield Dr W/Northfield Dr E, `CTR44290` | 663, -3521 | King St E @ Fairway Rd N/Fairway Rd S, `CTR31087` | 8869, 4587 | 11536 |
| 32 | Both Cities | Westmount Rd N @ Northfield Dr W, `CTR9491` | -1966, -2193 | Fairway Rd N @ Lackner Blvd/Fairway Cres, `CTR65089` | 10264, 2973 | 13276 |

For each later course, wait until the road network and its traffic lanes join both ends. Put the start in the nearest lane at least 20 m past the first junction in the direction of the second, and the finish in the nearest lane at least 12 m before the second. Take the reference path as the shortest path over driving lanes that obeys turn bans and one-way streets. Then run `times.mjs`. It fails with the course's name if a path is broken, a start is too close to a junction or a gold limit needs more than the allowed speed. A course whose roads are not in the game has no mark, icon, table or row on the sheet.

## Art direction

### Road marks

The marks look sprayed through a stencil by hand. Use violet, `#c79bf2`, chosen because it recalls the reference's mark and because the city already uses white, yellow, blue and green on its roads. Use the street paint material, with the same wear, wetness, dirt and snow as other paint, and no light of its own.

- **Start.** A line 3.0 m long and 0.15 m thick crosses the lane. Beyond it, from 3.0 to 4.6 m past the line, is a stopwatch 1.2 m wide and stretched to 1.6 m along the road, so that it reads from the driver's low angle. It is a ring 0.10 m thick with 24 sides, a crown, two buttons and one hand. It lies ahead of the line, where the bonnet does not hide it from the following camera.
- **Finish.** A line 0.15 m thick crosses the player's side of the road from curb to centre line. Behind it are two rows of 0.30 m checks.
- **Budget.** At most 240 triangles for each mark, or `32 × 2 × 240 = 15,360` over the whole city. The marks join the existing street batches and add no draw call and no texture. They lie 0.024 m above the road, as the present stencils do.

The marks disappear with distance in the same way as the bicycle stencil, which is the approved object to render beside them.

### Time sheet

One printed sheet hangs on the side wall of the convenience store at Columbia and Phillip, centred at 180.585 east and −800.318 south, 1.55 m above the ground, facing along (0.453, 0.891). The wall is 5.05 m wide, 3.78 m high and plain there. It has one sign, whose lower edge is about 2.5 m above the ground by a measurement on screen. The sheet reaches 2.15 m, and must stay at least 0.2 m below the sign. Do not cover, copy or name the store's brand.

The sheet is 1.80 m wide and 1.20 m high, behind a 6 mm clear cover with a 25 mm aluminium frame and six screws. It has the title "Times across town" and two columns of 16 rows. A row has the course name, the best everyday time, and that driver's first name and initial. If the player has a time on the course, a second smaller figure shows it. Rows are 0.060 m high, so 16 rows take 0.96 m and leave 0.24 m for the title and margins. The other classes and full tables are on the phone, in the Records app of `personal-records`.

Draw the text on one 1,024 × 684 canvas texture. That is 569 px for each metre, so a row is 34 px high and its letters about 20 px. In RGBA with mipmaps it takes `1,024 × 684 × 4 × 1.33 = 3.7 MB`. A canvas cannot be stored in a compressed format, and there is only one sheet. The board has at most 200 triangles and two draw calls.

Somebody puts up a new sheet. Redraw it only when the board is out of view or more than 60 m away. A record set while the player stands at the board shows on the next visit. The board has a collider 0.03 m deep. Cars and people meet the wall behind it as they do now.

## Milestones

```json
[
  {"title": "A timed drive along Columbia", "goal": "The start box, the clock, the finish, the two rows and every way to cancel work on the Columbia course with a stand-in for records."},
  {"title": "Twelve courses with medals by class", "goal": "All twelve courses, the class rule, the generated medal limits and the live medal row work, and the limits come from the tool."},
  {"title": "Marks on the road and the map", "goal": "Both painted marks are on all twelve courses, and the start and finish icons show on the maps without drawing a route."},
  {"title": "Back to the start", "goal": "Holding the exit control returns the same car and player to the start box, with every refusal and late load handled."},
  {"title": "Records, rivals and the time sheet", "goal": "Results, resident holders and medals go through personal records, and the printed sheet at Columbia and Phillip shows them."},
  {"title": "Live streets and conduct", "goal": "Runs through traffic, signals, police, rain and snow follow the conduct rules, and hitting a person makes a run unofficial."},
  {"title": "The rest of the two cities", "goal": "Courses 13 to 32 open as their roads arrive, in English and French, on every control type and within the performance budget."}
]
```

## Acceptance checks

Unless a check says otherwise, start from empty storage in QA mode at 1,280 × 720 with a pixel ratio of 1. The game clock is 16 June 2026 at 12:00 in Waterloo, the weather is clear, `walk.trials.traffic(false)` is set, and the car is body 0 in the everyday class. "Follow camera" is the ordinary driving camera behind the car. A fixed camera is given as east, height above the road and south, then the point it looks at. Wait for `walk.things.ready` and for the ground at the car before the first input.

1. **Milestone 1, player view.** Place the car on `columbia`, 1.0 m behind the line at (−1242.5, −79.4), yaw −1.120, with the follow camera. Give no input for 1.0 s. After 0.5 s the phase is `armed`. The rows read "Columbia" with "2,138 m" and "Gold" with "1:44.2". The car has not moved.
2. **Milestone 1, whole run.** From check 1, call `follow('columbia', 50)`. The phase is `running` when the bumper has moved 1.0 m. At the finish the rows hold for 3.2 s and clear. The stand-in has one result. Its time agrees within 1 ms with the sum of the recorded steps between the two crossings.
3. **Milestone 1, wide view.** From a fixed camera at (−1256.5, 9, −63.4) looking at (−1242.5, 0, −83.4), repeat check 1 and drive off. The whole box, the car and the lane behind it are in view. The recorded bumper position at `started` is between 0 and one step's travel past the line.
4. **Milestone 1, step fraction.** In a unit test, move a bumper at 20 m/s in steps of 1/60 s from 0.100 m before the line. The crossing is 5 ms into the step, because `0.100 / 0.3333 × 16.67 = 5.0`. Repeat the whole run at 30, 60 and 120 frames a second with the same steps. The three times are equal.
5. **Milestone 1, edge cases at the box.** From the Columbia start, do each of these from a fresh reset: roll through at 5 m/s without stopping, stop with the bumper 3.5 m behind the line, stop 1.5 m to the side, stop at 25° to the lane, arm and reverse out. None starts a run and no result is sent. The last one shows the rows and then clears them.
6. **Milestone 1, cancel.** Start a run and get out at 10 s. The medal row reads "Back in the car" and counts from 20. Get in again at 15 s, and the count goes. Get out again and wait. The run ends 20 s later with no result. Repeat with fast travel to (57.8, 58.1) at 10 s. The run ends in the same frame, and no row remains on arrival.
7. **Milestone 1, pause.** Pause at a clock of 5.0 s, wait 10 s of real time and resume. The clock continues from 5.0 s.
8. **Milestone 2, player view.** Place an everyday car on `albert` at (1236.9, 104.1), yaw 0.556, with the follow camera, and start. Load the medal table of this spec as a fixture. Set the clock to 74.6 s, and the medal row reads Gold with 1:14.7. At 74.8 s it reads Silver with 1:37.7, because `(74,700 + 120,800) / 2 = 97,750 ms`, cut down to a tenth. At 97.8 s it reads Bronze with 2:00.8. At 120.9 s it is gone and the clock goes on.
9. **Milestone 2, limits and table.** Run `times.mjs` twice. Both outputs are the same bytes, and each of the 72 numbers is within 1% of the medal table. The tolerance allows for small differences in the rounded corners. The file is the final word. With the same fixture as check 8, a finish at exactly 74.700 s on `albert` earns gold, and 74.701 s earns silver.
10. **Milestone 2, every course.** For each of the twelve courses, call `follow` at 85 km/h, with bends and Ring Road at the speeds of the gold drive. Every run finishes, no wall stops the car, and the car stays within 2 m of its path. Record the times. Each everyday time earns gold.
11. **Milestone 2, wide view.** From a fixed camera at (948.9, 9, −198.8) looking at (962.9, 0, −218.8), place the car on `four` and start. The distance left begins at 1,370 m. It falls by no more than 40 m in any second at 50 km/h, and it never jumps to the 174 m that separates the two lines.
12. **Milestone 2, edge case for classes.** In a unit test, `classOf` gives quick at 5.000 s, everyday at 5.001 s and 11.000 s, and slow at 11.001 s. A car with a top speed of 27.0 m/s is slow and no value is NaN. A vehicle with no handling row is undefined, and it does not arm the box.
13. **Milestone 3, player view.** Drive up to `columbia` with the follow camera and stop in the box. The line is in front of the bumper, and the whole stopwatch is visible beyond the bonnet. At 8 m behind the line both can be recognized in a 1,280 × 720 capture. Repeat at 22:00 with headlights. The marks show only where light falls on them.
14. **Milestone 3, wide view.** From a fixed camera at (662.1, 5, −1014.7) looking at (678.6, 0, −1017.5), look at the Columbia finish. The camera stands over the road, because a tree fills the view from the boulevard. The line and the checks reach from the curb to the centre line and cover no city marking. Compare the frame's draw calls with the feature off. They are equal.
15. **Milestone 3, maps and edge case.** Open the map at its closest scale and pan over the city. Every one of the twelve starts has a stopwatch, and the campus icons that showed before still show. Arm `columbia`. The finish mark appears on the small map's edge and on the large map, no route is drawn, and the player's own pin does not move. Set 0.10 m of snow. The marks are covered like the lane lines, and the box still arms.
16. **Milestone 4, player view.** Start `columbia`, drive 300 m at 50 km/h with one dented door, and hold the exit control. The car brakes from the press. At 1.0 s the run ends. The car then stands with its bumper 1.0 m behind the line at 0 m/s, with the same dent and the same game time running on. The box arms. Press forward, and the car moves within 0.2 s.
17. **Milestone 4, wide view.** From the fixed camera of check 3, repeat the return with `traffic(true)`. No car or person overlaps the placed car in any frame, and no traffic is removed.
18. **Milestone 4, edge cases.** Release at 0.9 s while stopped: the player gets out and the clock runs. Block the box and both spare places: after 5 s the picture returns with the car where it was and "Restart unavailable". Use `failLoad()`: the same happens at 10 s, and a load that completes at 12 s moves nothing. With `police(true)` the return is refused. Outside a run, a press at rest still gets out at once.
19. **Milestone 5, player view.** Stand at (179.87, −798.18), yaw 0.47, which is 1.6 m left of the sheet, so that the player does not hide it from the following camera. All twelve course names and times can be read. With seed 12345 the Columbia everyday time is 1:41.074, because `104,200 × 0.97 = 101,074 ms`.
20. **Milestone 5, wide view.** From a fixed camera at (188, 3.2, −786) looking at (180.6, 1.7, −800.3), the sheet hangs straight on the plain part of the wall, below the sign and clear of it by 0.2 m or more.
21. **Milestone 5, records and edge case.** Finish `columbia` in 120.000 s in an everyday car. The multiples of gold are 1.11 and 1.18 at places 3 and 4, or 115.662 and 122.956 s, so the player takes place 4 and silver. Send the same run ID again. Nothing changes. Stand at the sheet during the change. It does not redraw until the player has gone 60 m away or looked elsewhere.
22. **Milestone 6, player view.** With `traffic(true)` and the follow camera, wait 30 s in the box at Columbia. Cars queue behind and do not drive through the player's car. Drive the course by hand at the limit, obeying the signals. Traffic, signals and pedestrians act as they do with the feature off.
23. **Milestone 6, wide view.** From the fixed camera of check 14, finish at 70 km/h beside a car in the next lane. The clock stops at the line, the player's car keeps its speed, and the other car does not react to the line.
24. **Milestone 6, edge case.** Start `albert`, call `strike()` at 20 s and finish at 70 s. The row reads "Unofficial" from 20 s, the result has `clean: false`, and there is no medal or place. Repeat with a contact with a parked car instead. The result stays clean.
25. **Milestone 7, player view.** Repeat checks 1, 2 and 16 in French, on an 844 × 390 touch screen and with a gamepad. The rows show "1:44,2" and "Argent", no name collapses to an arrow, and each control has the same hold and release.
26. **Milestone 7, wide view and coverage.** For each course whose roads exist, view the start and finish from a camera 5 m up and 17 m back over the road. Run `times.mjs --check`. It lists the open courses, the courses that wait for a road, and no error. When every road exists, 32 are open.
27. **Milestone 7, performance.** On Ralph, hold the pose of check 1 with `traffic(true)`, first with the feature stopped and then with a run in progress, for 600 frames each. The median CPU frame time rises by 0.10 ms or less. The clock row is published ten times a second and never more. In a trial in the present game, one publication took 0.1 ms at the median and 0.3 ms at most over 24 samples. Memory after 100 returns is within 1 MB of the first.
28. **Milestone 7, edge case.** Stop and start the feature during a run, in the black part of a return, and while the sheet is in view. Each time there is no row, icon, mark, listener or black picture left behind, and one of each after the restart.

## Out of scope

- Racing against other cars, betting and street-race crews belong to `crime-street-racing` and `wagering`.
- Organized races on closed roads belong to `comp-road-race`. Kart lap times belong to `sport-kart-racing`. Jumps belong to `comp-stunt-jumps`.
- Tickets, police pursuit and impoundment belong to `traffic-enforcement` and the police items.
- Car physics and the handling rows belong to `vehicle-handling-physics`. Vehicle kinds belong to `vehicle-catalogue`.
- Storage, places, medal comparison and the phone list belong to `personal-records`.
- Bicycle, bus, train, off-road and water time trials are not included.
- A ghost car, a replay and online tables are not included.
