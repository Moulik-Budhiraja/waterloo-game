# Life seen through windows

## Summary

This item shows the people who are really at home through the real windows of their homes. A resident walks into a kitchen, the light comes on, they cook, they carry a plate to another room, and the first room goes dark after they have gone. Curtains close in the evening because somebody closes them, and bedrooms go dark when the last person in them lies down. Cats sit on sills, and a few student rooms still flicker at 02:00. Nothing seen in a window is invented for the view: walk through the front door and the same person is in the same room doing the same thing. Homes with no known residents keep today's painted windows, and the item reports them as unfinished.

## References

I read the web sources between 20 and 24 December 2026. This computer cannot play video, so I counted no footage. Every value that describes feel is therefore marked chosen and is listed for confirmation at the end of the acceptance checks.

- [Statistics Canada, A Canadian bedtime story](https://www.statcan.gc.ca/o1/en/plus/9093-canadian-bedtime-story), 12 March 2026, uses the 2022 Time Use Survey. About 1 in 10 people are asleep by 21:00, nearly one third by 22:00, 3 in 5 by 23:00 and over 4 in 5 by midnight. Under 10% are awake between 01:00 and 05:00. About a quarter are up by 06:00 and half by 07:00 on weekdays. Use these shares to judge a whole neighbourhood, never to switch on a window.
- [100 years of university student sleep culture](https://pmc.ncbi.nlm.nih.gov/articles/PMC12515590/), read through Europe PMC, reports 638 first-year students at the National University of Singapore over 20 weeks. Their average bedtime on campus was 02:04, and weeknights were only 12 to 17 minutes earlier than weekends. This supports lit student rooms at 02:00.
- [Blind use in an Ottawa condominium](https://publications.ibpsa.org/proceedings/esim/2014/papers/esim2014_3A_3.pdf), eSim 2014, photographed 102 units over six summer days. Mean occlusion was 62.9% on the northwest side, 74.1% on the southeast and 85.3% on the southwest. Twenty-five households never moved a shade while watched. Of 318 closings, 86 fell between 17:00 and 19:00. On the southeast side, ground-floor shades were 33 percentage points more closed than those one floor up. The study did not watch at night.
- [Ventilation in 40 Scottish dwellings](https://www.mdpi.com/1660-4601/12/7/8480), measured January to March 2014, found bedroom blinds or curtains mostly closed during sleep in 88% of cases.
- [The cat at the window](https://www.companionanimalpsychology.com/2012/05/cat-at-window.html), May 2012, summarises Shyan-Norwalt's survey of 577 cats. The median was 2 hours a day at a window, and almost 16% spent more than five hours. Birds, small wildlife and leaves were watched most.
- [Sitcom form and function](https://anthology.ach.org/volumes/vol0003/sitcom-form-function-pacing-production-in-of-u-s/10.63744@yHo626es4FhQ.pdf), table 3, gives median shot lengths from 2.0 s in Brooklyn 99 to 2.9 s in Modern Family for recent series. The Good Place, Arrested Development and How I Met Your Mother are all 2.3 s. Television light jumps at cuts, so this sets the rhythm of a flickering room.
- [FakeTV specifications](https://faketv.com/support/specifications/), undated, describe a device sold to imitate a television from the street. The models average 30 to 75 lux and peak at 60 to 150 lux at 2 feet.
- [W3C, Three flashes or below threshold](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) allows at most three general flashes in one second. A flash is a pair of opposing changes of at least 10% of maximum luminance.
- [The Sims lights page](https://sims.fandom.com/wiki/Lights), read only as a search extract because the page refused the request, says automatic indoor lights stay on unless everyone in the room or lot sleeps. Copy the clear link between a person and a lamp, and improve on it by turning empty rooms dark.
- [Following a Red Dead Redemption 2 character for a day](https://www.dexerto.com/red-dead-redemption/what-happens-when-you-follow-a-red-dead-redemption-2-npc-for-an-entire-day-215958/) records one man leaving his room at 08:00, working from 10:00 to 21:15 and going to bed at 00:05. That is the standard for a person who holds up when followed.
- [GTA V houses at night](https://www.youtube.com/watch?v=wDwy1frM1yM) was found but not viewed. A person who can play video should use it for the night drive comparison.
- The owners and existing code were read in this repository: [off-screen residents](off-screen-resident-simulation.md), [level of detail](level-of-detail.md), [layouts](interior-layout-generator.md), [furnishing](room-furnishing-generator.md), [interior runtime](enterable-interior-runtime.md), [windows](residential-window-family.md), [night lights](night-light-rendering.md), [planner](daily-routine-planner.md), [furniture use](furniture-interactions.md), [student houses](student-rental-dressing.md) and [the direction](../direction.md). household-home-routines, window-light-at-night, cats, home-electronics and soft-furnishings have no spec yet, so their [wishlist entries](../wishlist/buildings-generic.json) set the boundary.

## Player experience

I drive down Lester Street at 20:00 in December. In one front room a man crosses from left to right and the kitchen beside it lights up. In the next house two people are watching television, and the walls change from blue to amber with the picture. Upstairs, somebody walks to the window and pulls the curtains together. The folds still glow, and a soft shape moves behind them.

I stop and wait. The man comes back with a plate. When he goes upstairs the front room stays lit for a while, then goes dark. If I go in through the front door, that man is there, in the same clothes.

At 23:30 most of the street is dark. At 02:00 a bedroom in a student house still has a blue flicker. A second room has a desk lamp and a head bent over a book. A cat watches me from a dark sill and turns its head as I pass.

From a plane the same houses are lit, and rooms go on and off a few at a time. Nothing blinks in step. No house lights up because I came closer.

## Behaviour and numbers

All times are simulation time unless stated otherwise. Values marked chosen come from this spec. A few of them set how the scene feels, so they appear in the confirmation list.

### Who may appear

1. Read the residents in a room from off-screen-resident-simulation with `occupants(place, instant)`. It returns confirmed IDs only, with no position. Call `presence(id, instant)` for each ID to get the status, position, activity and revision. Draw a person only when the status is confirmed. Draw nobody for blocked, pending, absent or unavailable.
2. Use the person's existing identity, body, clothes, held objects, position, posture and phase. Window-life never moves, spawns or reschedules anyone.
3. Use the room that `windowRoom(opening)` returns. A window never shows a room other than the one behind it.
4. A home is adopted when it has a published layout, a ready room behind each opening and a resident source that answers for it. Adopt all openings of a building in one frame. Before that, the whole building keeps the painted windows in `src/city-windows.ts`, where a seed of 0.653 or more lights an ordinary house pane, or about 35% of panes. Tall bays 92 and 93 use 0.578.
5. An adopted home with nobody inside is dark, apart from a lamp whose owner reports it on. Never fill it from a seed.
6. One person has one body. `src/neighbours.ts` already draws Ivo (p0001), Maya (p0002), Nora (p0003) and Bea (p0004) outdoors whenever the player is within 58 m. Ivo starts at (440.7, −738.36) and Maya stands at (439.56, −741.34), both in front of 318 Lester Street, and they stay there at 20:00 and at 02:00. Before a home is adopted, its members must be handed over. While `presence` puts a member indoors, `src/neighbours.ts` hides that actor, and perception's population stops adding that pose. The book errand in `src/household.ts` has priority: while Ivo carries or recovers the books, he is outdoors and window-life does not draw him. `working()` there ignores the weekday, so `presence` decides who is at home, not `working()`.

### What each activity looks like

The home routine owner supplies the activity and its steps. When it supplies only an activity and a phase, use the visible beats below. Draw each interval from the resident ID, the activity start and the beat number, so every viewer sees the same beat at the same time. All intervals are chosen to make small movements visible during a pass of a few seconds without making residents look restless.

| Activity | Station | What shows | Interval between beats |
|---|---|---|---|
| Cooking | Hob and counter | Stirs, reaches up, steps between hob and counter | 4–12 s |
| Washing dishes | Sink | Arms move, item goes to the rack | 6–15 s |
| Eating | Table | Hand to mouth, turns to another diner | 5–14 s |
| Watching television | Seat facing the screen | Settles, leans, lifts a cup | 40–120 s |
| Desk work or study | Desk | Types, writes, turns a page, stretches | 8–45 s |
| Playing a video game | Seat or desk | Leans in, hands stay on the controls | 10–40 s |
| Reading | Chair or bed | Turns a page | 45–90 s |
| Bedtime story | Child's bed | Adult sits beside the child, turns a page | 20–40 s |
| Tidying or laundry | Several stops | Carries, folds, bends | 3–8 s |

Interval endpoints are included. A beat finishes before the activity ends or is skipped. If its remaining time is shorter than the beat, hold the current posture. A beat never moves a person off their station, and an activity without a row keeps the pose from its owner.

### Order of events when someone changes room

1. The person crosses the doorway at the confirmed crossing time T.
2. The new room's light comes on when the hand reaches the switch. Furniture-interactions places a stationary reach at 300 + 150 = 450 ms, so use T + 450 ms. If the switch is farther away, use the actual contact time.
3. The person walks to the station and begins.
4. The old room goes dark by the rule below.

Window-light-at-night decides whether a lamp is on and sends its light. Until it ships, a fallback inside this item applies these chosen rules:

- A room needs light when at least one awake person is inside and the twilight value is 0.5 or more. The value is `gfx.air.twilight`, set in `src/atmosphere.ts` from the sun's altitude. It is 0.5 at −2.5°, halfway along the smooth step from −10° to 5°. On 19 December 2026 that is about 16:59 in the evening and 07:40 in the morning, worked out from a standard solar formula. It is 1 at 20:00, 22:30 and 02:00. At 0.499 the lamp stays off, and at 0.500 it comes on at the next switch contact. A person already in the room walks to the switch between 0 and 20 minutes later, drawn per person and date, so a street does not light in one instant.
- After the last awake person leaves, a bathroom, bedroom, hall or stair light goes off after 2 s. A kitchen, living room or dining room light goes off after 120 s, because people often return with something in their hands. If a person returns at or before the deadline, the light stays on. One millisecond later it is off, and the person must use the switch.
- One light per home may stay on in a hall while somebody is expected home. It goes off when the last member is in bed.
- Somebody watching television or playing a game keeps the main light off in 40% of evenings, chosen to give the screen a room to light. The draw uses the resident ID and local date.

When window-light-at-night is present, turn off the entire fallback, not just parts of it.

### Coverings

An opening's covering has a closed fraction from 0 to 1. Window-life owns its position, its movement and the reason it moves. The interior runtime stores it, and soft-furnishings owns the cloth. The student-house dressing owns fixed flags, foil and posters, which stay in place and never move by this rule.

**Speed.** A pair of curtains across a clear width W, or a blind of height H, takes `d = clamp(W ÷ 0.8 m/s, 0.8 s, 2.5 s)`. The speed is chosen. A 1.20 m window takes 1.20 ÷ 0.8 = 1.5 s. The limits meet the formula at 0.8 × 0.8 = 0.64 m and 2.5 × 0.8 = 2.00 m. A 0.40 m bathroom window therefore takes 0.8 s and a 2.40 m picture window takes 2.5 s. Move the fraction by `3u² − 2u³`, where u is elapsed time divided by d. At u = 0.25 it is 0.1875 − 0.03125 = 0.15625, at 0.5 it is 0.5, and at 1 it is 1. The person's hands stay on the leading edges while they move. Each half of a 1.20 m pair travels 0.60 m, so its peak speed is 1.5 × 0.60 ÷ 1.5 = 0.60 m/s, which an arm can follow with one step.

**Habits.** Draw each household once from its ID:

- Below 0.25 the household never moves the coverings in its common rooms. This follows 25 ÷ 102 = 24.5% in Ottawa. A fixed covering is closed when a second draw is below 0.74, the mean of the three measured sides: (62.9 + 74.1 + 85.3) ÷ 3 = 74.1%.
- Otherwise a ground-floor common room is closed on an evening when its daily draw is below 0.60, and an upper common room when it is below 0.27. The gap of 33 percentage points is the Ottawa ground-floor difference. The levels themselves are chosen lower than the daytime summer figures, because a night drive needs rooms that can be seen into.
- A bedroom covering closes before sleep when its habit draw is below 0.88, the Scottish share.

**When they close.** A common-room covering closes when a person is in the room and a delay of 0 to 45 minutes has passed since twilight reached 0.5. The range is chosen so closings spread through the early evening. If nobody is there, it waits for the next person who enters. A bedroom covering closes after the light comes on and before the person undresses or lies down. Nothing closes without a person at the window.

**When they open.** The first person up opens a common room when daylight returns, with twilight below 0.5. A bedroom opens 5 to 20 minutes after its last sleeper has got up, which is chosen. With no daylight it waits. The Ottawa study recorded 48.6% of openings between 07:00 and 09:00, which is a useful comparison and not a target.

**What the player changes stays.** If the player moves a covering, it keeps that position until a resident next has a reason to move it from inside the room.

### Shapes on a closed curtain

A lamp behind a person throws a soft shape on the cloth. Let L be the distance from the lamp to the cloth and P the distance from the person to the cloth.

- The scale is `L ÷ (L − P)`. With L = 2.5 m and P = 0.5 m it is 1.25, so a 1.74 m person makes a 2.175 m shape, cut by the window edges.
- The edge blur is `0.30 m × P ÷ (L − P)`, using a chosen 0.30 m lampshade. In the same case it is 0.075 m.
- The strength is 1 up to P ÷ L = 0.5, falls in a straight line to 0 at 0.8 and stays at 0 beyond. At 0.5 the scale is 2 and the blur 0.30 m. At 0.8 they are 5 and 1.20 m, already too soft to read. The formula therefore never reaches its division by zero at P = L.
- A person farther from the cloth than the lamp makes no shape.

The cloth passes the light share given by its owner. Until soft-furnishings ships use 0.10 for an ordinary curtain, chosen between the 0.02 for foil and 0.25 for a flag in the student-house spec. Foil shows no shape. A flag shows one through its own share.

### Going to bed

The order for each bedroom is: enter, light on, close the covering, get ready, lie down, light off. Furniture-interactions gives the time for lying down. A reader uses the bedside lamp for 5 to 40 minutes, chosen, after the main light goes off. Everyone else turns the light off 3 s after settling, also chosen. In a shared room the main light goes off when the last person has settled. If one person reads, only that person's lamp stays on. When a second person comes in late to a sleeping partner, they use a bedside lamp or the hall light and leave the main light off.

A child's bedroom goes dark after the story ends and the adult leaves. A night light is left to home-lighting-fixtures.

### Privacy

Showering, using a toilet, undressing and sex are never shown through a window. Before such an activity starts, its owner asks `exposed(room)`. If any covering or obscure pane leaves a clear view, a resident first closes it. If it cannot close, the person uses a position outside every sight line through the opening, taken from the room's walkable points. If no such point exists, the owner chooses another room. No shape is drawn on a curtain or an obscure pane in these activities. The light still behaves normally.

### Screens

A screen has one signal: brightness g from 0 to 1 and a colour. The picture, the light on the walls and the light through the window all use this same signal at the same instant. When home-electronics or television-channels supplies the mean brightness and colour of the real picture, use that. Until then, use this generator:

1. Divide the time since the content began into blocks of 60 s. Seed each block from the screen ID, content start and block number. Any viewer can then find the signal at any instant without replaying the past.
2. For television and video, fill a block with shots. Draw each length as `2.3 s × exp(0.7 z)` with z from a standard normal draw, then clamp it to 0.5–12 s. The median is from the sitcom study and the spread of 0.7 is chosen. The lower limit is at z = ln(0.5 ÷ 2.3) ÷ 0.7 = −2.18 and affects about 1.5% of draws. The upper is at z = 2.36 and affects about 0.9%. End the last shot at the block edge. If that leaves less than 0.5 s, add the rest to the previous shot, so no shot exceeds 12.5 s.
3. Give each shot g between 0.15 and 1.00, evenly drawn, and a colour temperature between 4,000 and 9,000 K. Within a shot, g drifts by at most 10% of its value. A cut changes both in one simulation tick.
4. For a game, move g smoothly between 0.20 and 0.90 with a new target every 1 to 4 s, and cut to a new scene every 60 to 240 s. For documents, hold g at 0.80 and change it by at most 0.10 every 20 to 90 s. These ranges are chosen so study, games and television look different from the street.

At the night-light default of 40 cd, television ranges from 6 to 40 cd and averages (0.15 + 1.00) ÷ 2 × 40 = 23 cd. FakeTV's averages of 30 and 75 lux at 0.6096 m equal 30 × 0.3716 = 11.1 cd and 75 × 0.3716 = 27.9 cd, so 23 cd is believable. With shots of at least 0.5 s, any one-second interval that excludes its end holds at most two cuts. That is one opposing pair, below the limit of three flashes. Two screens in one room never share a seed.

### Student rooms at 02:00

The planner today ends sleep between 06:30 and 07:30 after 480 minutes, so everybody goes to bed between 22:30 and 23:30. That rule leaves no student awake at 02:00. Window-life must not fake one. Instead, milestone 3 gives household-home-routines and the planner a sleep preference for residents aged 18 to 24 who are students in a rental or a residence:

- Bedtime is a normal draw with mean 01:30 and spread 75 minutes, clamped to 22:30–04:30. It is stable per resident, with a nightly shift of −20 to +20 minutes. The mean is chosen 34 minutes earlier than the Singapore average because the Canadian survey has under 10% of all people awake at that hour.
- Before the nightly shift, the share still up at 02:00 is P(z > 30 ÷ 75) = P(z > 0.40) = 34.5%. In a house of four, at least one is up on 1 − 0.655⁴ = 81.5% of nights.
- Of those awake at home and not socialising, 70% use a screen and 30% read or write under a lamp, chosen. That gives 0.345 × 0.70 = 24% of student bedrooms with a screen at 02:00.

The planner still enforces the 360-minute minimum before a class or shift, and may move a bedtime earlier. If the planner has not accepted the preference, student rooms go dark with the rest. The report then names the missing hook.

### Cats

Draw only a cat that belongs to a home and that the cats owner reports as indoors and awake or resting. Window-life offers sill places and a daily amount of window time. The cats owner decides whether the cat goes.

- Draw the daily time as `2 h × exp(0.91 z)`, clamped to 0.25–10 h. The median is 2 h. The spread puts 84.3% at or below five hours, because ln(5 ÷ 2) ÷ 1.007 = 0.910.
- Split it into visits of 10 to 40 minutes between 06:00 and 23:00, chosen, with twice the usual chance in the hour around sunrise and sunset.
- A sill is suitable when it is at least 0.20 m deep and 0.40 m wide, or when supported furniture stands within 0.30 m below it. These are chosen to hold a sitting cat. The spot must be reachable by the cats owner's route.
- With the covering closed, the cat may sit between cloth and glass only where the gap is at least 0.20 m. Otherwise it chooses another window.
- Perception's population holds residents and no cats. Test the cat's view by passing a pose object, not an ID, to `probe`, with motion detail through the same opening. At 8 m motion needs 4 + 36q ≥ 8, so q must be at least 0.112.
- The head follows the nearest moving person, bird or animal within 8 m, turning at most 60° per second, with a rest of 2 to 6 s before the next target. These are chosen to look attentive and calm.
- One cat uses a sill at a time. A resident closing the curtain waits for the cat to move, up to 10 s, then leaves that window open.

Until cats ships, no cat appears in the normal game. The test controls supply a labelled test cat for the checks.

### Being watched

A resident who has seen the player standing within 6 m of their window for 4 s without a break looks at them for 2 s, then closes the covering if it can move. Measure the 6 m horizontally from the player's root to the centre of the opening. Exactly 6.0 m counts and 6.1 m does not. The timer starts again if sight breaks for 1 s or longer.

Seeing means that `probe` in `src/things/perception/senses.ts` sees the player at appearance detail. The resident must be awake, with the player inside ±55° sideways and ±45° vertically, and no more than `20q` metres from the eye. Here q is light × weather × transmission. Weather is 0.75 in rain or snow and 0.5 in fog, and clear glass passes 0.8. At 6 m the player needs q of at least 0.30, so in clear weather the light on them must be at least 0.30 ÷ 0.8 = 0.375. An unlit player is not seen at this detail. Do not use motion detail, because it works within 4 m even with no light.

Today this can never happen, because `liveScene` in `src/things/perception/scene.ts` treats every building wall as solid and never supplies a pane. Milestone 2 must add each adopted opening to that scene as a hole in the wall holding one `clear` layer, or a solid layer when the covering is closed. It must not change any other wall. Allow one such closing per window each evening. These values are chosen to make staring feel noticed without punishing a walk past. The covering then follows the ordinary opening rules.

### Which rule decides

Use this order when rules conflict: physical damage and power, then confirmed presence, then privacy, then the player's own changes, then a resident's current action, then household habit. A stuck covering stays where it is even when privacy wants it closed. The person then moves out of sight.

## States and edge cases

- **Covering:** open, closing, closed, opening and stuck. An action interrupted by a doorbell, alarm or injury leaves the cloth at its present fraction. A new action starts there and takes d times the remaining distance, with a minimum of 0.3 s. Two requests in the same tick go to the lower actor ID and the other person continues their activity.
- **Room not ready:** Keep the last complete view of the building. Never show a figure in a room without walls or furniture. After the runtime's 45 s failure limit, keep the painted building and record the failure. A visible building changes from painted to real only when it is outside every active view, or when the images match within the level-of-detail limit.
- **Late result:** Each room request carries the building, layout, presence and covering revisions. Ignore a result if any of them is old, and release its resources. An old result cannot reopen a curtain or bring back a person who left.
- **Resident leaves mid-beat:** The confirmed state wins. A person who is gone at an instant is not drawn at that instant, even if a gesture was unfinished. The simulation supplies the walk to the door.
- **Power cut:** All mains lights and screens go off in the same tick. People stay and move as their owners say. When power returns, lamps with their switch on relight, but televisions stay off until someone uses them.
- **Broken window or covering:** The runtime reports the damage. A missing pane still shows the room. A torn or detached covering counts as open. An occupied room with a covering that no longer works follows the privacy rule.
- **Death, injury or crime inside:** Show the person's real state. Do not replace it with an ordinary scene. If a home is empty after a death, it stays dark.
- **Party:** People come from the home-life owner. More than 12 people in a room are all drawn. Existing patrons and guests count as residents of the view only if the off-screen simulation confirms them.
- **Player inside:** The same state applies. The player at a window is visible from outside through the independent camera, with the same light and covering.
- **Skipped time or sleep:** After a skip, compute the state at the new instant directly. Do not play the missed curtains or lights. Actions in progress at that instant start at their correct phase.
- **Clock change:** Local evening rules use Toronto time and durations use UTC. On the 25-hour day a daily draw is used once for the local date. On the 23-hour day an event at a missing time happens at the next valid minute.
- **Pause and freeze:** Nothing advances. Screens, cats and curtains hold still.
- **Save and reload:** The interior runtime is not built, so milestone 2 needs its `apply` and saved record first. Save only the covering positions and any action in progress, through the interior runtime's sparse record. Everything else is recalculated from the simulation. A damaged record falls back to the household habit for that room and is reported.
- **Stop and restart:** Stopping releases figures, listeners, light records and room requests, then restores painted windows out of view. Starting again gives the same view for the same instant. Stopping twice is safe.
- **Multiple viewers:** A mirror, a phone camera and the main view at one instant use the same snapshot.

## Interfaces

Put the code in `src/things/window-life/` and the tools in `tools/things/window-life/`. No published asset is needed. Follow feature-modules for the default Thing, setup, update, save and teardown.

### Provided

The service is `WindowLife`:

- `view(opening, instant)` returns one frozen record: opening, room, revisions, people, pets, covering, screens, lamp states and a status of ready, painted, waiting or failed. It includes no hidden schedule and no list of people out of sight.
- `covering(opening)` returns kind, fraction, target, start time and stuck state. `requestCovering(opening, target, actor, serial)` returns accepted, busy, stuck, unreachable or stale. A repeated serial returns its first answer and has no second effect.
- `exposed(room, instant)` returns the openings that allow a clear view and the hidden positions that remain.
- `screenSignal(screen, instant)` returns brightness and colour.
- `provideScreen(provider)`, `providePets(provider)` and `provideRoutine(provider)` replace the matching fallback and return a release function. Reject a second provider for the same source. Throw an error that names the value when a provider, activity step, screen content or covering kind is unknown. An activity with no row in the table above is valid and keeps its owner's pose.
- `subscribe(filter, listener)` reports covering started, covering stopped, view changed, adopted and released. Each event is sent once per revision. Queue events during the update and send them after it, catching an error from each listener separately, so one bad listener cannot stop a covering or the others. Time listeners under this item's cost.
- `stats()` returns counts by status, active figures, requests, failures, calls, triangles, memory and time.

A figure in a window is not in `crowd.selected`, so the player cannot talk to it: `talk` in `src/connections.ts` finds people only in that list, by numeric city ID. Talking to someone at home belongs to household-home-routines.

### Used

| Owner | What window-life uses | If it is missing |
|---|---|---|
| off-screen-resident-simulation | `presence`, `occupants`, `crossings`, `subscribe` | No home is adopted. Test controls supply confirmed records. |
| household-home-routines | Activity, step, station, household habits | The activity from the planner with the beats above |
| interior-layout-generator | `windowRoom`, sight origins, activity anchors, sill places | The building stays painted |
| enterable-interior-runtime | `prepare`, `openings`, `anchors`, `apply`, `on('changed')` | The building stays painted |
| room-furnishing-generator | `room`, `object`, `opportunities` | The building stays painted |
| level-of-detail | `registerPart`, `changePart`, `registerOpening`, `visibleRooms` | It is built and listed in `requires` |
| window-light-at-night | Lamp states and light leaving the glass | The lamp fallback above, sent through `NightLights.register` |
| residential-window-family | `windowState`, `onWindow`, `paneSurfaces` | A flat pane at the layout opening with opacity 0.18 |
| furniture-interactions | Switch, seat, bed and appliance contact times | T + 450 ms and the station pose |
| soft-furnishings, student-rental-dressing | Cloth, blinds, fixed coverings and light shares | Two plain curtain panels with a share of 0.10 |
| cats | Identity, body, route and rest | No cat |
| perception | Whether a resident sees the player or a cat sees movement | It is built and listed in `requires` |

Only level-of-detail, perception, night-light-rendering, feature-modules, save-state, game-clock and capture-harness are built today. Every other owner in this table is a specification or a wishlist entry with no code.

**Registration.** In `src/things/feature-modules/index.ts`, a `requires` ID that is not registered throws, `ctx.get(id)` throws unless the ID is in `requires`, and any setup failure stops every feature and the map. So `requires` may list only built features. Add an owner to `requires` in the change that ships it, or let it register itself through a `provide` call. Window-life's setup catches its own errors, reports them in `stats().failures` and leaves the painted windows. An error thrown from `update` releases only this feature and those that depend on it.

**Light keys.** Replacing a light key is not enough to adopt a building, for three reasons:

- `src/things/night-light-rendering/surfaces.ts` makes the keys `exterior/<building>/window/<x,y,z in mm>/<floor>/<bay>` at run time, and only for panes whose seed is lit. A dark pane has no key.
- `nightWindow` in `field.ts` gives a pane the nearest window light within 3.5 m, so a painted pane beside a real lamp can still glow.
- Farther than 128 m from the player's position, snapped to 64 m, `nightWindow` returns the plain seeded glow and ignores registered lights.

Adoption therefore does three things in one frame. It sets a mask for that building in the painted window shader, for both the near walls and the skyline batch. It takes over every inferred window key of that building, with a dimmer of 0 where the real room is dark. It registers the real room lights under window-life's own keys. A room light must reach the lawn without relying on the painted pane's seed.

`NightLights.register(owner)` returns a handle with `replace(revision, records)`, `patch(revision, upserts, removedIds)` and `dispose()`. Revisions must rise strictly, and a second explicit light with the same key throws. An inferred light that was taken over returns only when the handle is disposed. Use one handle per building, so releasing one home does not disturb another.

**Cost of a flickering screen.** Every patch sorts and stages all fixed lights again and rebuilds their index. The cheaper path for moving lights is not on the public service, and nobody has measured the cost of a patch. Milestone 3 must first time 1,000 patches in the drive view. If the 95th percentile is above 0.25 ms, a quarter of this item's 1 ms and chosen, add a public call to night-light-rendering that changes only the colour and dimmer of a registered light. Do not lower the flicker rate to save time.

### Callers and code to preserve

No wishlist item lists window-life as a dependency. Bedrooms-generator, level-of-detail, off-screen-resident-simulation, residential-window-family, room-furnishing-generator, interior-layout-generator, enterable-interior-runtime, student-rental-dressing, podium-condo-towers and mid-rise-office-buildings name it in their specs. Keep the promises they describe. `dwellings(id)` from podium-condo-towers will give window IDs for each dwelling.

- Keep the shader and bay numbers in `src/city-windows.ts`. `src/city-homes.ts`, `src/city-skin.ts` and `src/graphics.ts` use them, and so does the light field in `src/things/night-light-rendering/field.ts`, which replaces the plain `nightWindow` of `src/graphics.ts`. Add the building mask there and do not change the look of any other wall.
- Keep `homeFacade`, `homeEntries` and `clearSpans` in `src/city-homes.ts`.
- Keep the household story in `src/household.ts` and its save, `waterloo.households.v1`. Change `src/neighbours.ts` only to hide an actor whose `presence` is indoors.
- Keep `src/yard-life.ts`. From April to October its resident washes a car at (449.003, −730.939), beside 318 Lester Street. That person is not drawn indoors at the same time.
- Keep `src/home-life.ts`. It covers dishwashing and party guests in Ryan and Siegfried Halls only and is not a general source of home activities.
- Keep the crowd limits in `src/crowd.ts` of 43 desktop and 26 mobile for street actors, less any reserved places. Residents seen in windows are drawn outside those limits. `src/things/level-of-detail/residents.ts` is an example of extra residents drawn that way, but it works only within 76 m of (18, 67) and (165, −352), so Lester Street needs its own code.
- `visibleRooms(view)` in level-of-detail returns floor numbers, not room IDs, and calls each opening's `prepare`. Use the `rooms` list of the registered opening to find the room. Registering the same part or opening twice throws.

## Coverage

The item applies to every residential opening in Waterloo and Kitchener: houses, terraces, apartments, residences and rooms above shops. Offices, schools and shops keep their own owners. When their occupants are confirmed, the same `view` call works for them with no curtain habits.

I counted the current map with a short script over `public/assets/campus.json`. It has 2,391 blocks and 1,781 residential candidates using the layout spec's rule. Their recorded levels add up to 3,812. Counting a building when any corner of its footprint is within 40 m of the 212 m test drive on Lester Street gives 19 candidates: 8 with the city style home and 11 apartment buildings.

The population file has 1,000 households, of which two have a home on this map. h0001 is Ivo and Maya at 318 Lester Street, footprint 219956329. h0002 is Nora and Bea at 308 Lester Street, footprint 565144326. The other 998 have no location. Thus at most two homes can be adopted from present data, and the other 1,781 − 2 = 1,779 candidates stay painted until occupancy and layouts arrive. The two cities had 99,812 + 47,040 = 146,852 occupied homes in the 2021 census, which is the final scale.

Milestone 4 writes a sorted coverage report. Each candidate gets exactly one result: adopted, no residents source, no layout, room failed, vacant or not residential. The counts must add up to the candidate total. Painted homes are listed as missing coverage and are never counted as finished. Adoption runs from source data on every map update, so a new home needs no manual entry.

As a check on the whole town, compare the share of adult residents awake at 21:00, 22:00, 23:00, 00:00 and 02:00 with the survey: about 90%, 67%, 40%, under 20% and under 10%. Report differences above 10 percentage points to the planner. Never correct them in the windows.

## Art direction

The item adds no models of its own. People, rooms, lamps, cloth and cats come from their owners. The only fallback is a pair of plain curtains, built in code with 12 folds per panel and at most 256 triangles per opening. Use the material library's fabric in undyed cream, hung 80 mm behind the glass inside the reserved 0.45 m space.

The room must read as a space with depth. A figure moves against the back wall as the viewer moves, and window bars cross in front of them. Warm lamps, cool screens and dark rooms should differ clearly beside each other. A closed curtain is brighter near the lamp and darker in its folds. Do not outline people, brighten them to be noticed or let a window glow through its frame.

### Detail and cost

Request a room by 74 m and have it ready by 60 m, following level-of-detail. Beyond that, prepare any room that can be seen, including from the air. For scale, a 1.74 m person drawn with a focal length of 600 pixels is 1.74 × 600 ÷ 60 = 17.4 pixels tall at 60 m and 3.5 pixels at 300 m. Movement is therefore still visible well beyond the near range.

Register each figure, curtain and pet as a part. A reduced version uses the same pose at the same instant and must stay within 1 of 255 per colour channel of the full version. Keep full detail when that proof fails. Far rooms may be drawn into one image per opening, using the same room state, if they pass the same comparison. Never replace a far room with a seeded pane.

Start within the project's allowance for one item: 1 ms, 32 draw calls, 100,000 triangles and 32 MiB on a laptop, and 2 ms, 16 calls, 50,000 triangles and 16 MiB on a phone. These are limits, not measurements. Nobody has timed the Lester Street view with rooms and figures, so the builder of milestone 1 records its cost with the service off before adding anything. Batch figures by material. If a view needs more, keep every visible person and report the overrun. Never remove people to meet a limit. The whole game stays below 20 ms at the 95th percentile on the laptop and 35 ms on the phone. Update state only when a boundary is due, and evaluate continuous motion only for openings in view.

## Milestones

Milestone 1 cannot start today. It needs the wishlist dependencies that supply people and rooms: off-screen-resident-simulation, interior-layout-generator, enterable-interior-runtime and room-furnishing-generator, all working at 318 Lester Street. If household-home-routines or window-light-at-night is not ready, use the fallbacks above. Each milestone leaves unadopted buildings painted, so no home is dark or empty between two milestones. Until milestone 2, an adopted home keeps its coverings open. Until milestone 3, screens show a steady g of 0.575, the generator's mean.

```json
[
  {
    "title": "See the real residents of a home through its windows",
    "goal": "At 318 Lester Street, show confirmed residents moving between rooms with matching lights. Replace that building's painted windows in one frame, and find the same person in the same place after entering."
  },
  {
    "title": "Close the curtains and go to bed",
    "goal": "Residents open and close coverings by hand, cast soft shapes on lit cloth, keep private activities out of view and darken bedrooms in the right order. Positions survive interruption, reload and late results."
  },
  {
    "title": "Late student screens and cats on sills",
    "goal": "Give screens one signal for picture and light, let students stay up through the planner, and place real cats on suitable sills. At 02:00 a student house shows a flickering room, a study lamp and dark rooms."
  },
  {
    "title": "An inhabited neighbourhood by car and by air",
    "goal": "Adopt every eligible home in Waterloo and Kitchener from source data, keep reduced and full detail equal, meet the cost limits and report every home that still lacks residents or rooms."
  }
]
```

## Acceptance checks

### Common setup

Milestone 1 supplies `node tools/things/window-life/check.mjs --through 1 --out DIR`. Later milestones raise the number. Use a new output folder outside the source. A missing image, event or assertion fails the run. I have not run any check here, because this computer cannot run the game. Expected values below are worked out from the rules, code and data.

Run on Ralph with Chrome and Metal at 960 × 540, scale 1. Repeat the player views at 390 × 844 with touch. Open the game on localhost with `?qa`, because `walk` exists only there. Use the capture harness, `src/things/capture-harness/browser.mjs`. It replaces the date, the timers and Math.random before the game loads and reads the minute from the characters of `when`. Replacing Date.now alone does not set the game's clock.

- Clear storage and set the case fields `seed` 12345 and `sky` Clear.
- For 20:00 set `when` to `2026-12-19T20:00:00-05:00`, which is minute 20 × 60 = 1,200 on Saturday 19 December. For 02:00 use `2026-12-19T02:00:00-05:00`, minute 120. For 22:30 and 23:30 change the time in the same way. Always keep the −05:00 offset. A UTC time ending in Z would give the wrong minute.
- Register this item's fixtures with `registerCapture('window-life', adapter)`, and name in `wait` the event that says the rooms are ready.
- Advance only with the harness, at 60 ticks per second. Its game timers do not run otherwise.
- Harness cameras always use a 56° lens. For W and A, set the camera's position, target and field directly after `walk.update` and before `walk.render()`.

A tick lasts 16.667 ms, so times such as 1.375 s and 129.999 s fall between ticks. Check such a number by calling `view` or `covering` with that exact instant. Take its picture at the first tick at or after it.

Cameras, in metres east, up and south:

- **P**, player: `walk.go(435.05, −735.6, −1.12, 0.10)` with the normal chase camera, outside 318 Lester Street. The interior runtime spec verified this pose. It is 8.0 m from the front point (442.25, −739.09).
- **W**, wide: eye (434, 15, −740), target (442.25, 13, −739.09), vertical field 76°.
- **D**, drive: eye 1.2 m above the road, from (376.42, −819.43) to (476.91, −632.80) along the Lester Street line in `campus.json`, looking 60° left and 60° right of travel in separate runs. The length is √(100.49² + 186.63²) = 211.96 m. At the road's recorded 8.4 m/s it takes 25.23 s.
- **A**, air: eye (442, 160, −590), target (442, 11, −739), vertical field 55°.

Milestone 1 delivers `walk.windowLifeQA`, a new getter beside the others in `src/main.ts`, with `reset`, `home`, `resident`, `light`, `power`, `advance`, `hold`, `release`, `fail`, `read`, `observer`, `fullDetail`, `drain` and `stats`. Milestone 2 adds `covering`, `habit`, `watch` and `reload`. Milestone 3 adds `screen`, `student` and `cat`. Milestone 4 adds `census` and `drive`. `resident` plays a written list of confirmed presence records through the real interface. All forced draws are named. A page reload discards forced records and fixtures, so `reload` stores their names in session storage and applies them again before the first update. `resident` also makes `src/neighbours.ts` hide the outdoor copy of that person.

Fixture N is the four-student Northdale household from the furnishing spec, placed in the 318 plan under a separate test name. Fixture windows are 1.20 m wide.

### Checks

1. Milestone 1, player view P at 20:00. Force Ivo to enter the front room at 0 s and leave for the kitchen at 10 s. Require the front light on at 0.450 s, which is tick 27, and the kitchen light on at 10.450 s. The front light goes off at 10 + 120 = 130 s. Capture 0, 1, 11, 129.9 and 130.1 s. The person, clothes and direction of travel must match the resident record. The picture must show the room behind him.
2. Milestone 1, wide view W, same script. At each capture read the person's position in `view` and in `presence`, and the IDs in `occupants`. Require 0 m difference and the same identity in all three. Require zero lit painted panes on footprint 219956329 and unchanged painted panes on its neighbours. Capture the frame before and after adoption, and require no frame with both versions or neither.
3. Milestone 1, edge case at P. Let Ivo return at 129.999 s, 130.000 s and 130.001 s in separate resets. The front light stays on in the first two. In the third it goes off at 130.000 s and returns at 130.001 + 0.450 = 130.451 s. Repeat with a bedroom, where the deadline is 10 + 2 = 12 s.
4. Milestone 1 at P. Return blocked, pending, absent and unavailable for Ivo in turn. Require zero figures each time. Hold a room result at 1 s, cancel it at 2 s, start again at 3 s and release the old result at 4 s. Require zero effects from it. Cut the power at 5 s and restore it at 8 s. Require all lamps off in the same tick, the person still present, and only switched-on lamps back at 8 s.
5. Milestone 1 at P and then indoors. Hold Ivo at the kitchen station with a cooking activity. Capture through the glass, freeze, enter by the ordinary door route and capture again. Require the same identity, station, pose phase and held object at the frozen instant. Require one visible body for p0001 in the whole scene, with the outdoor actor at (440.7, −738.36) hidden. Then put him outdoors with the books. Require him outside and no figure of him in any window.
6. Milestone 2, player view P at 20:00. Force Maya to the front window and start closing at 1 s. Require fractions 0.15625 at 1.375 s, 0.5 at 1.75 s and 1 at 2.5 s, within 0.001. Both hands must stay within 20 mm of the leading edges, a chosen contact limit. Repeat with widths of 0.40, 0.64, 2.00 and 2.40 m. Expect 0.8, 0.8, 2.5 and 2.5 s.
7. Milestone 2, wide view W at 22:30. Put Ivo and Maya in the front bedroom. Require this order: light on, covering closed, Maya lies down, Ivo lies down, light off 3 s after Ivo settles. Then force Ivo to read for 5 minutes. Require the main light off, his lamp on for 300 s, and then a dark room. Record the event order and one capture after each event.
8. Milestone 2 at P with the covering closed. Place the lamp 2.5 m from the cloth and Maya at 0.5, 1.25, 1.625, 2.0 and 2.6 m. Expect strengths 1, 1, (0.8 − 0.65) ÷ 0.3 = 0.5, 0 and 0. At 0.5 m expect scale 1.25 and blur 0.075 m. Inspect the image for a soft human shape cut by the window edge, with no hard black figure.
9. Milestone 2, privacy edge case at P and W. Start undressing with a movable covering, a stuck covering and a stuck covering with no hidden position. Require the covering closed first, then the person outside every sight line, then another room chosen. Require zero visible body pixels and zero shapes for the private activity in every frame of all three runs.
10. Milestone 2 at P. Interrupt a closing at 0.75 s, reload, then finish. Require fraction 0.5 before and after the reload and a final time of 0.5 × 1.5 = 0.75 s. Repeat a covering serial and require no second movement. Turn the resident to face the player through an open covering. Use `watch` to set the light on the player to 1, so q = 1 × 1 × 0.8 = 0.8 and appearance is seen to 16 m. Test 6.0 and 6.1 m for 239 ticks (3.98 s) and 240 ticks (4.00 s). Only 6.0 m at 240 ticks starts the look and, 120 ticks later, the closing. Set the light to 0 at 6.0 m for 240 ticks and require no look. Hide the player for 59 ticks (0.98 s) and 60 ticks (1.00 s) during the count. Only the second restarts it.
11. Milestone 3, player view P at 02:00 with fixture N. Force one student at a video, one at a book and two asleep. Require one flickering room, one steady lamp and two dark rooms. Capture 30 s at 60 frames per second. The picture, wall light and outside light must change on the same tick. Any one-second interval holds at most two cuts.
12. Milestone 3, wide view W at 02:00. Run the video, game and document signals in three visible rooms for 60 s. Compare the recorded g values with the generator. Require video values between 0.15 and 1.00 with at most 10% drift inside a shot, game values between 0.20 and 0.90 and document steps of at most 0.10. Across 10,000 raw shot draws require a median of 2.2–2.4 s and every clamped length within 0.5–12 s. Query one instant directly and after 100 random earlier queries. Require identical results.
13. Milestone 3. Draw 10,000 student bedtimes before the nightly shift. Require 34.5% ± 1.5 points after 02:00 and all within 22:30–04:30. Then disconnect the planner hook. Require zero students added by window-life at 02:00 and one named missing-hook report.
14. Milestone 3, cat edge case at P and W at 20:00. Offer sills 0.199 and 0.200 m deep. Reject the first and accept the second. Put the test cat on the accepted sill, set the light on the player to 1 and move the player across at 7.9 m, then 8.1 m. Its head follows only in the first case, at no more than 60° per second. Ask a resident to close that curtain with the cat staying. Require the window still open after the 10 s wait. Across 10,000 daily draws require a median of 2.0 ± 0.1 h and 84.3% ± 1.5 points at five hours or less. Without a cats owner, require zero cats in the normal game.
15. Milestone 4, drive D at 20:00, 23:30 and 02:00, both sides. Use real adopted homes and list painted ones separately. Capture every frame for 25.23 s. Require zero figures or lamps appearing because of distance, and zero lamp changes without an event. Save the count of visible people and room changes. A reviewer must identify at least three different activities at 20:00 when three or more homes with visible awake residents are adopted. Fewer homes make this part incomplete, never passed.
16. Milestone 4, detail comparison at P, W, A and five evenly spaced points on D. Render frozen pairs with full and reduced detail at identical matrices. Require every pixel within 1 of 255 per channel and identical figure, curtain and lamp states. Slide each view 0.5 m in 30 steps and require the difference to change by at most 1 between frames.
17. Milestone 4, coverage. Run `census` over both cities. On present data require 1,781 results, at most 2 adopted and at least 1,779 with a named missing source, with a sum of 1,781. Run a synthetic load of 146,852 homes through the same join. Require no duplicate, missing or cross-home result. Run the awake-share comparison and save it as information.
18. Milestone 4, performance at P, W, A and D. Compare the service on and off with the same frozen rooms and lights. Read `walk.info().calls` and `triangles` directly after `walk.render()`. Require at most 32 added calls and 100,000 added triangles on the laptop, and 16 and 50,000 on the phone, or a reported overrun with every visible person kept. The phone here is the 390 × 844 touch setup on Ralph, not a real phone, and the report must say so. Time live frames without the capture harness, because it replaces `performance.now`. Take timestamps from `requestAnimationFrame`. Time at least 1,000 frames on D, repeating the drive until there are enough: at 35 ms one pass gives only 25.23 ÷ 0.035 = 720 frames. Require the 95th percentile at or below 20 ms on the laptop and 35 ms on the phone. Do not use the frozen `walk.info().ms` as a frame time. Run 100 start and stop cycles, then drain. Require zero remaining listeners, figures, room requests or light records.

At every milestone run `npm run check`, which only checks types, and `npm test`, which runs `tests/*.test.mjs`, including `household`, `home-life` and `night-light-rendering`. Then run with `node --test` the files that `npm test` misses: `src/things/level-of-detail/policy.test.mjs`, `src/things/level-of-detail/street.test.mjs` and `tools/things/perception/perception.test.mjs`.

### Values to confirm by eye

A person or agent with the running game must judge the chosen feel values: beat intervals, curtain speed, the 0.60 and 0.27 closing shares, the 120 s and 2 s light delays, curtain light share, silhouette blur, screen brightness and shot spread, student bedtimes, cat head speed and the 6 m, 4 s watching rule. Compare them with real night-drive or game footage and record the footage and its timings. Change the value in this spec if it looks wrong. A change must keep the arithmetic in the matching check up to date.

## Out of scope

- Choosing when residents wake, eat, work or sleep belongs to the planner and household-home-routines. This item only passes on the student sleep preference.
- Lamp decisions, light through glass and office cleaning lights belong to window-light-at-night and night-light-rendering. The lamp fallback here ends when that item ships.
- Curtain and blind models belong to soft-furnishings. Flags, foil and posters belong to student-rental-dressing.
- Screen models and programmes belong to home-electronics and television-channels.
- Cat bodies, health and wider behaviour belong to cats and animal-behaviour-framework.
- Room plans, furniture, windows, doors and saved room changes stay with their existing owners.
- Peeping, burglary, police reports and other consequences beyond closing the curtain belong to crime and reputation items.
- Voices, television sound and music through walls belong to the audio items.
