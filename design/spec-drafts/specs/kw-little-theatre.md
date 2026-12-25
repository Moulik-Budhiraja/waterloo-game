# Kitchener-Waterloo Little Theatre

## Summary

The Kitchener-Waterloo Little Theatre stands at 9 Princess Street East as a one-storey building with a modest front, a lit entrance and show posters. Inside are a lobby with a box office and concession counter, two accessible washrooms, a green room, a tech booth and a 60-seat auditorium that steps down to a floor-level stage 9.144 m wide and 4.572 m deep. On show weekends the doors open 30 minutes before the performance. On other days the building is dark and locked. Everything is built from breakable parts, and every size that no source shows is labelled inferred. The site lies outside today's walkable boundary, so the building is proved on a fixture inside the map and in a check-only scene of the real site.

## References

All pages were opened on 24 December 2026. No gameplay footage was timed, because this item's basis is place.

- [OpenStreetMap way 150152663](https://www.openstreetmap.org/way/150152663), version 9, 22 June 2023. It gives the four-corner footprint, one storey, wheelchair access, the theatre use and the postal code N2J 2H4. It tags no entrance.
- [KWLT rentals](https://kwlt.org/rentals), undated and current when opened. It gives 60 seats (55 facing front, 5 on the accessible platform), 70 with seats along the stage sides, and a building maximum of 100 people. The stage is 30 ft wide and about 15 ft deep, or 13 ft with a front row of chairs on the floor. It lists a lobby, two fully accessible washrooms, tech booth, concession area, and a green room that opens to the lobby and the side of the stage, with stairs down to the stage. It also lists five ceiling speakers, a Mackie ProFX16v3 sound board, an ETC Element 2 lighting board, a projector, an upstage screen and the lighting groups used below.
- [KWLT history](https://kwlt.org/history), undated. A former carriage shed opened as the theatre in 1954, and the rear was extended after a 1964 campaign. A fire in 2002 destroyed most of the front half, which reopened in July 2009, so the rear hall is older.
- [KWLT contact](https://kwlt.org/contact), undated. Doors typically open 30 minutes before showtime.
- [KWLT 2026–2027 season](https://kwlt.org/kwlts-2026-2027-season/), current season. It gives the production titles and dates below, the Friday and Saturday evenings with Sunday matinees, and the reduced-capacity performance on 5 February 2027.
- [Waterloo, KWLT Studio series](https://kwlt.org/class/kwlt-presents-waterloo/), October 2026. It gives start times of 20:00 on Friday and Saturday and 14:00 on Sunday, and a general price of $25.
- [LocalWiki on the theatre](https://localwiki.org/kitchener/Kitchener-Waterloo_Little_Theatre), undated. It says the company was founded in 1935 and that reserved tickets are held until 15 minutes before the show.
- [Waterloo Public Library photograph 2261933](https://images.ourontario.ca/waterloo/details.asp?ID=2261933), 2010, by Janet Seally, of the front entrance. The page refused access, so it has not been viewed. A builder should try it first.
- Local files: `public/assets/campus.json` dated 13 December 2026, `public/assets/ground.bin`, `src/geo.ts`, and the register catalogue in `public/assets/things/landmark-register/`, verified 19 December 2026.

No source viewed shows the façade colour, windows, doors, heights or a floor plan. Record those values as inferred in the plan file.

## Player experience

The player walks east from King Street and sees a low building set back from the footpath. By day the lobby is dark and the door locked. Posters in two cases give the next show and its dates.

On a show evening the lobby glows from across the street. Residents stand there in small groups from 19:30. A volunteer waits at the one counter, ready to sell tickets and snacks once those items exist. An usher stands beside the auditorium door. Five minutes before the start the auditorium lights dip twice, and people drift in.

The player enters the auditorium at the back, level with the wheelchair spaces, and looks down over four rows to a black floor. The stage is simply the floor, so nothing prevents the player from walking onto it. The green room and its passage lead there from the side.

When a show begins, the auditorium lights fade over four seconds and only the stage, the aisle markers and the exit signs stay lit. The operator is visible through the booth window beside a small lamp.

A good version feels like a volunteer-run hall: a stage at foot level, visible lighting pipes, mixed wear, a booth squeezed into the lobby. A bad version has a proscenium, a raised stage, a balcony, identical spectators, floating labels, a marquee, daily cinema hours, or an entrance at the register's guessed corner.

## Behaviour and numbers

### Frames and position

Game coordinates are metres east (x) and south (z). The conversion is x = (longitude + 80.542) × 80,920 and z = (43.47 − latitude) × 111,110.

| Corner | OSM node | x | z | Ground elevation |
|---|---|---|---|---|
| Front west | 1630744984 | 1604.83 | 358.45 | −4.54 m |
| Front east | 1630744885 | 1616.44 | 356.15 | −4.87 m |
| Rear east | 7041212590 | 1620.03 | 374.34 | −5.72 m |
| Rear west | 1630744912 | 1608.46 | 376.66 | −5.36 m |

The front is 11.838 m, the east side 18.540 m, the rear 11.802 m and the west side 18.570 m. The area is 219.32 m². Every corner is within 0.18° of a right angle.

Local coordinates (u, v, y) make the rest readable. The origin is the front west corner. The u axis runs along the front towards the east, v runs into the building away from Princess Street, and y is height above the lobby floor. The bearing of u is θ = −0.1955 radians. So x = 1604.83 + u cos θ − v sin θ, and z = 358.45 + u sin θ + v cos θ, with cos θ = 0.98095 and sin θ = −0.19426.

Plan with a rectangle 11.82 m by 18.55 m. Let the outside faces follow the surveyed corners, and absorb the difference of up to 0.020 m in the outer wall thickness.

The lobby floor, y = 0, is at elevation −4.50 m, which is chosen. `ground.bin` gives −4.575 m at the door, −4.548 m at 0.5 m, −4.521 m at 1.0 m and −4.469 m at 2.5 m in front, then a high point of −4.422 m at 7.5 m. `plan.floor` already blends the ground to a visitable block's base over 2.5 m at each entrance, so draw the apron on that blend instead of adding another. Its steepest half metre is about 3.4 percent, which keeps the entrance wheelchair accessible, as OSM records. The walk falls towards the door, so put a drain grate across the apron. The stage floor, y = −0.90, is at −5.40 m.

A yaw of 3.3371 faces into the building, 0.1955 faces the street, −1.3753 faces local east and 1.7663 faces local west. Positive pitch looks down.

### Rooms

All positions below are inferred, except where a source is named. They keep the sourced room list, stage size, seat count and connections, put the hall at the rear as the history says, and use the clearances of the [landmark interior standard](landmark-interior-standard.md). Outer walls are 0.30 m thick and inner walls 0.12 m, except the 0.15 m wall between the lobby side and the hall. Thicknesses are chosen.

| Room ID | u range | v range | y | Zone |
|---|---|---|---|---|
| `lobby` front part | 2.72–8.30 | 0.30–2.68 | 0 | public |
| `lobby` rear part | 2.72–8.18 | 2.68–4.90 | 0 | public |
| `lobby` west alcove | 0.30–2.72 | 0.30–2.188 | 0 | public |
| `lobby` west corridor | 2.72–3.98 | 4.90–6.528 | 0 | public |
| `lobby` east corridor | 6.42–8.18 | 4.90–6.528 | 0 | public |
| `box-office` | 8.30–11.52 | 0.30–2.68 | 0 | staff |
| `washroom-a` | 0.30–2.60 | 2.308–4.358 | 0 | public |
| `washroom-b` | 0.30–2.60 | 4.478–6.528 | 0 | public |
| `booth` | 4.10–6.30 | 5.02–6.528 | 0 | staff |
| `green-room` | 8.30–11.52 | 2.80–6.528 | 0 | staff |
| `passage` | 10.42–11.52 | 6.678–18.25 | 0 to −0.90 | staff |
| `house` | 0.30–10.30 | 6.678–13.678 | 0 to −0.90 | ticket |
| `stage` | 0.30–10.30 | 13.678–18.25 | −0.90 | staff |

The boundary between `house` and `stage` is a line across an open floor with no wall. The playing area is 9.144 m wide, from u 0.728 to 9.872, and 4.572 m deep, from v 13.678 to 18.25. The remaining 0.428 m on each side is wing space. With a front row of chairs on the floor, the chairs occupy v 13.678 to 14.288, which is 0.610 m, and the remaining depth is 4.572 − 0.610 = 3.962 m, the 13 ft that KWLT gives.

The two washrooms are 2.30 m by 2.05 m inside. Each holds the standard's 2.25 m by 1.80 m accessible compartment and exceeds its 1.70 m universal minimum.

### Doors and openings

| ID | Position | Clear width | Notes |
|---|---|---|---|
| `entry` | front wall, u 4.60–6.40 | 1.80 m in two 0.90 m leaves | stock `lobby`, laminated glass, opens outward, head 2.284 m |
| `house-door` | hall wall, u 6.85–7.75 | 0.90 m | solid, opens into the corridor |
| `green-lobby` | u 8.18–8.30, v 3.55–4.45 | 0.90 m | staff hardware |
| `green-passage` | hall wall, u 10.52–11.42 | 0.90 m | opens into the green room |
| `stage-side` | u 10.30–10.42, v 15.20–16.10 | 0.90 m | opens into the passage |
| `rear-exit` | rear wall, u 10.47–11.47 | 1.00 m | stock `service`, `exitOnly`, head 2.144 m, opens outward, exit bar inside, no outside handle |
| `wash-a`, `wash-b` | u 2.60–2.72, centred at v 3.33 and 5.50 | 0.90 m | open into the lobby side |
| `booth-door` | u 6.30–6.42, v 5.30–6.15 | 0.85 m | opens into the corridor |
| `counter-hatch` | u 8.30, v 0.30–1.20 | 0.90 m | flap and half gate |

The two outside doors are `Cut` records passed to `bind` of the [exterior door family](exterior-door-family.md), which accepts only the sizes above and trims of at least 0.045 m. The `lobby` stock has an automatic operator, so `schedule(key, locked)` locks and unlocks the entry. The inside doors use `swingDoors` in `src/room-door.ts` and [door handling](door-handling.md). Door handling's `access` holds one policy for the whole game, and a second caller replaces the first, so this item never calls it. This item sets no door timing of its own.

The front has two windows, u 1.20–3.60 and u 8.80–11.00, with the sill at 0.90 m and the head at 2.30 m. The booth has one window in the hall wall, u 4.35–6.05, sill 1.30 m and head 2.10 m. The hall has no outside windows. All are inferred.

The rear exit door sits at y −0.90, elevation −5.40 m. The ground there is −5.70 m. Build a landing 1.50 m by 1.50 m at −5.40 m with two risers of 0.15 m to the ground on its east side. That is an exit and not an accessible entrance.

### Auditorium

The platform at the back, v 6.678 to 8.978, is level with the lobby. It has a cross-aisle 1.10 m deep and then five accessible spaces, each 0.90 m wide and 1.20 m deep, from u 2.40 to 6.90. A kerb 0.10 m high stops wheels at the front edge. There is no full guard, because the drop is only 0.18 m.

Four rows of 0.90 m tiers step down by 0.18 m each, and a fifth step reaches the floor: 5 × 0.18 = 0.90 m. The 0.18 m riser is the largest the interior standard allows. Its tread limit governs flights, and each tier is a landing between single steps.

| Row | v range | y | Seats | First and last seat centre u |
|---|---|---|---|---|
| D (back) | 8.978–9.878 | −0.18 | 14 | 1.990 and 8.880 |
| C | 9.878–10.778 | −0.36 | 14 | 1.725 and 8.615 |
| B | 10.778–11.678 | −0.54 | 13 | 1.990 and 8.350 |
| A (front) | 11.678–12.578 | −0.72 | 14 | 1.725 and 8.615 |

The seats total 14 + 14 + 13 + 14 = 55, and 55 + 5 = 60. Seat pitch is 0.53 m, chosen. Alternate rows shift by half a seat, 0.265 m, so people look between heads. The aisles are 1.16 m on the west (u 0.30–1.46) and 1.155 m on the east (u 9.145–10.30). Between Row A and the stage line is a cross-aisle 1.10 m deep.

Seats have tip-up pads: 0.50 m deep when down and 0.28 m when up. The gap in front of an empty row is therefore 0.90 − 0.28 = 0.62 m, above navigation's 0.601 m minimum. An occupied row has 0.40 m and is not a route. Seated residents do not stand to let someone pass until the sitting item supplies that pose.

Expansion seating is ten stacking chairs, five on each side of the stage at u 0.60 and u 10.00, facing inward, spaced 0.55 m from v 13.95 to 16.15. The two east chairs at v 15.60 and 16.15 are left out when a production uses the side entrance; the chair at v 15.05 then leaves 0.80 m of the opening clear. A production may therefore offer 60 + 10 = 70 or 60 + 8 = 68 seats. The cloth legs are drawn back whenever side chairs are out, because both use the same strip. The default is 60 seats, with the ten chairs in two stacks against the east wall of the green room at v 5.60 to 6.30.

### Passage

The passage starts level from v 6.678 to 8.00. It then goes down five risers of 0.18 m over four treads of 0.30 m, v 8.00 to 9.20, and continues level at −0.90 to the rear exit. It has one handrail on the west side with its top at 0.90 m above the treads.

### Counter and queue

The box office and concession share one counter on the line u 8.30, from v 1.20 to 2.68, 1.48 m long. A low section 0.92 m wide has its top at 0.865 m, and the other 0.56 m is at 1.05 m. The staff point is (9.20, 1.70), the customer point is (7.70, 1.70), 0.60 m in front of the counter, and the queue starts 0.90 m behind that at (6.80, 1.70). Further places run south at v 2.45, 3.20, 3.95 and 4.70, spaced 0.75 m, so one person is served and five queue without crossing the entry. The seventh person waits in the west alcove.

The counter carries a card reader, a cash box, a ticket stub tray and a snack rack. A printed price card states the calendar's price. Other items own the stock.

### Sessions

Add these dated rows to the events calendar under series `kwlt-season` and site `kw-little-theatre`. Every row covers Friday, Saturday and Sunday of each listed weekend.

| Production | First and last weekend | Sessions | Kind |
|---|---|---|---|
| New Works Festival | 14–16 and 21–23 August 2026 | 6 | studio |
| Waterloo | 16–18 October 2026 | 3 | studio |
| RENT | 20–22 and 27–29 November, 4–6 December 2026 | 9 | main |
| Macbeth | 29–31 January, 5–7 and 12–14 February 2027 | 9 | main |
| Echoes & Experiments | 30 April–2 May 2027 | 3 | studio |
| Iris (Says Goodbye) | 4–6, 11–13 and 18–20 June 2027 | 9 | main |

That is 13 weekends and 13 × 3 = 39 sessions: 26 evenings and 13 matinees. Friday and Saturday start at 20:00 and Sunday at 14:00. Those times are published for Waterloo and inferred for the others, including Saturday 13 February, which one events page calls a matinee. March Madness has no published date and is left out.

Main-stage shows last 150 minutes including a 15-minute interval that starts 70 minutes in. Studio shows last 90 minutes without an interval. Both lengths are chosen.

For a year without published dates, take the first Friday of each run and project it to the same ordinal Friday with the calendar's existing `relative` rule, then add 1 and 2 days and whole weeks. Projecting each date separately would split weekends. Projected rows have status `estimated` and use the names "Summer new works", "Autumn studio show", "Autumn main stage show", "Winter main stage show", "Spring studio show" and "Early summer main stage show". Each calendar year then has 21 sessions to June and 18 after, or 39.

The price is $25, or 2,500 cents, and $20 for members and for youth up to 14. The calendar rows use category `meeting`, whose setup lead and cleanup are both 30 minutes. The `setting up` phase therefore begins at 19:30 for a 20:00 show, exactly when KWLT opens its doors. The calendar has no interval phase, so give main-stage rows two `cues` at the interval's start and end. That category's defaults are a peak of 80 and 2 workers, so set `peak` and `capacity` to 60. On 5 February 2027 both are 30, chosen as half because KWLT says "reduced" without a number. Set `cancellation:'operator'`. The default status is `confirmed` only for 2026, so set `confirmed` on the published 2027 rows and `estimated` on projected ones, including January to June 2026.

### Hours, access and staff

The register currently gives this theatre a cinema's daily hours, such as 11:00 to 22:30 on Friday, so `posted` is true then. `status(...).open` is nevertheless always false today, because it needs a zone of kind `public` and this record has only a ticketed zone and a staff zone. Replace the hours with an empty regular week and one dated exception per session, from 30 minutes before the start to 30 minutes after the end. Exceptions are a finite list: generate them for 2026 to 2028 and have the check fail when fewer than 180 days remain. The register does not follow the calendar, so moves and cancellations need the step under States.

Public hours, in minutes of the day, are 1170–1380 (19:30–23:00) for a main evening, 810–1020 for a main matinee, 1170–1320 for a studio evening and 810–960 for a studio matinee. Opening is inclusive and closing is exclusive.

Staff on a show day arrive 90 minutes before the start and leave 45 minutes after the end: one box office volunteer, two ushers, one stage manager and one board operator. These five and the 90 and 45 minutes are chosen for a 60-seat hall. The cast is at most 25, so that 70 + 5 + 25 = 100, the building maximum. The cast is owned by `theatre-performances`.

**Bodies.** The calendar creates no people. Its crew and guests are ledger entries such as `kw-little-theatre/crew/0`, and its `offers()` turns residents away from ticketed sessions with the reason `admission`. The player can talk only to somebody in `crowd.selected`, so this item adds its people with `room.patron(...)`, which gives each a numeric ID from the block ID, level and list position. Use fixed slots in a fixed order: the five staff, then 12 lobby visitors, then 20 seated in the hall. Add an optional `present` test to a patron, read in `Crowd.find` beside `pickup`, so an absent person keeps their slot. Patrons stand still and appear only while nobody is looking. At most 43 bodies are drawn (26 on a phone), so 60 seated people belong to `spectators-and-audiences`.

Rehearsals occupy the hall from 19:00 to 22:00, Monday to Thursday, in the 35 days before the first Friday of a main-stage run, which is chosen. The front door stays locked to the public and the stage manager lets the roster in.

Zone rules are:

- `lobby`, both washrooms: anyone during public hours.
- `house`: ticket holders during public hours. The usher's line is `house-door`. The door is not locked during public hours, so a player can walk past the usher.
- `box-office`, `booth`, `green-room`, `passage`, `stage`: staff and cast. The doors are closed but not locked while staff are on duty, chosen so the player can wander backstage. The register's `access` answers no to a player there, but nothing reacts to that today. So `state()` reports the player's zone, and a staff member with a clear view within 4 m, perception's range for movement in the dark, asks them to leave.
- Outside public and staff hours every outside door is locked from outside. Every door always opens from inside.

### House lights

One state controls the hall. The three numbers are the levels of the auditorium lights, stage lights and work lights, from 0 to 1.

| Look | House | Stage | Work | Entered | Fade |
|---|---|---|---|---|---|
| `dark` | 0 | 0 | 0 | nobody on duty | 2.0 s |
| `work` | 0 | 0 | 1 | staff on duty, rehearsal without a rig | 0.5 s |
| `preset` | 0.80 | 0.15 | 0 | public doors open | 3.0 s |
| `show` | 0 | 1 | 0 | session start | 4.0 s |
| `interval` | 1 | 0.15 | 0 | interval start | 3.0 s |
| `clear` | 1 | 0.15 | 0 | session end | 3.0 s |

Fades are linear in level, and their lengths are chosen. An interrupted fade hands its current levels to the next one, so nothing jumps. Levels are clamped outside the fade's duration.

The warning occurs 5 minutes before the start and 5 minutes before the interval ends. The house level goes to half of its present value in 0.5 s, returns in 0.5 s, holds 1.0 s and repeats once, 3.0 s in all. Two dips in three seconds stay below three flashes a second.

Exit signs and the aisle step markers never go out while the building has power. Step markers are 0.05 of full house brightness. Without power, two battery lamps light the hall and passage at 0.10 for 30 minutes, chosen as a normal emergency period.

The rig has 24 luminaires on three pipes at v 11.5, 13.9 and 16.6, 3.00 m above the lobby floor: 4 warm front, 4 cool front, 3 warm top, 3 cool top, 4 white face, 2 side, 2 specials (the stairs and downstage centre) and 2 floods. The groups are from KWLT and the counts of the first five are chosen.

### Lighting desk

The desk is at (5.20, 6.20) in the booth and the operator stands at (5.20, 5.55). A person at the desk presses E to advance to the next look in the order `work`, `preset`, `show`, `interval`, `clear`, `work`.

1. At the press, the reach begins. It fails at once with no animation if the desk is over 1.2 m away, behind a wall, broken, unpowered or in use.
2. At 0.35 s the finger meets the key. The look becomes final, the fade starts, and `lookChanged` is sent.
3. At 0.70 s the hand is back and another press is accepted. Presses before that are ignored and not stored. Both times are chosen; a door reach makes contact at 0.30 s and ends at 0.48 s.
4. Moving more than 1.2 m from the desk, being hit or opening a menu before 0.35 s cancels the action and changes nothing. Afterwards nothing can cancel it.
5. Holding E does nothing more than pressing it. Releasing it early does not cancel.

During a session the operator, if present, restores the scheduled look 6 seconds later, which is chosen. When nobody is on duty the player's look stays until the next scheduled change or until everyone has left for 60 seconds.

### Text

The front carries "Kitchener-Waterloo Little Theatre" in separate raised letters 0.30 m high and 20 mm deep, centred at u 5.50 and y 3.05, no wider than 7.20 m. The number "9" is 0.15 m high beside the entrance at u 6.52, y 1.95. Two poster cases, 0.70 m by 1.00 m and centred at u 7.35 and u 8.25, y 1.60, clear of the door operator's push plates 1.35 m from the entry's centre, hold a printed sheet with the production name, dates, start times, price and kwlt.org in our own typography. They use no show logo or artwork. If no session lies within 90 days, the sheet lists the season's next production by name and month.

Inside doors use the interior standard's 200 × 150 × 6 mm plates centred at 1.50 m: "Washroom" twice, "Box Office", "Green Room", "Tech Booth" and "Theatre". Passage doors have no words except "Exit" signs at the entry, house door, stage side and rear exit.

## States and edge cases

**Building state** is derived from the clock, the register and the calendar. The states are `closed`, `staffed`, `doors`, `performance`, `interval` and `clearing`. A normal main-stage evening goes: closed; staffed at 18:30; doors at 19:30; performance at 20:00; interval at 21:10; performance at 21:25; clearing at 22:30; staffed at 23:00; closed at 23:15. A studio show omits the interval. After a reload or a time jump, compute the state for the present minute and set its final light levels immediately, without replaying missed changes, warnings or events.

- **Cancelled session.** The calendar's `register` takes the row's current revision, a reason and an `https:` source. This item then sends the register a `close` change through `change('kw-little-theatre', serial, expected, ...)` ending at the session's old closing time. The state stays `closed` or returns to `staffed`. If people are inside, the look becomes `clear`, the public doors stay open for 30 minutes and nobody is moved.
- **Moved session.** The new times replace the old ones in the calendar, and this item drives the entry lock from them. The register's exceptions keep the old date until the catalogue is rebuilt, and the report says so. A warning already given is not repeated unless the new start is more than 5 minutes ahead.
- **Late arrivals.** The usher keeps ticket holders in the lobby from the start until the interval, or for 10 minutes in a studio show, which is chosen. The player can still open the door.
- **Unclaimed reservations** are released 15 minutes before the start.
- **Full house.** The 61st ticket holder waits outside the hall with the reason `full`. If the total in the building reaches 100, the entry usher holds people outside until someone leaves.
- **Player inside at closing.** Staff ask the player to leave. The lights go to `work` and the entry locks from outside. The player can leave by any exit. There is no teleport or removal.
- **Player on the stage during a show.** This item reports the crossing. Until `theatre-performances` exists, the stage manager asks the player to leave.
- **Break-in.** Every part has 100 condition points. A dose costs laminated glass 2.5 times its size and tempered glass 5 times, rounded down, so one dose of 40 breaks an entry pane and 20 breaks a front window. Broken glass opens a route for bodies, sight and sound. The register still treats the space as closed, so entering is a trespass.
- **Damaged seat.** A seat whose pad or frame is broken cannot be used and lowers the session's capacity by one from the next ticket sale. Tickets already sold are honoured with another free seat, or refunded by the tickets item.
- **Damaged desk or no power.** Levels go to 0, emergency lamps come on, and a running session pauses. If power returns within 15 minutes the previous look returns over 3.0 s. After 15 minutes the calendar is asked to cancel the session.
- **Fire.** The look becomes `clear`, the entry unlocks, and this item's people leave by the nearest open exit when navigation can guide them. Today's only evacuation is written for one other building. Damage persists until repaired.
- **Contact.** A person walking into a seat or counter stops and slides along it. A 5 kg stacking chair is pushed or knocked over without staggering the walker. A 0.18 m drop from a tier causes no damage or loss of control.
- **Weather and season.** Rain, snow and frost reach outside surfaces through the surface weather layer. The interior stays dry unless a window or roof part is gone. Apron snow is cleared before doors open. Heating keeps the hall at 20 °C during sessions and 15 °C otherwise, both chosen.
- **Load failure.** A failed exterior level keeps the last good level. A failed interior keeps the building's exterior, shows closed doors that do not open, reports the reason, and retries after 10 s or when the player returns. A `setup` that throws or rejects stops every feature and the map, so `setup` only registers and returns, and every later load catches its own error. A result for an earlier revision is discarded and everything it holds is released.
- **Restart.** Stopping the feature releases every registration in reverse order. Starting it again must give the same part IDs and no duplicate colliders or sounds.
- **Saved state** is damage, door and ownership records held by their owners, and this item's last manual look with its time. The rest is derived again. A saved part ID that no longer exists goes to the report and is never attached to another part.

## Interfaces

### Provided

Put the feature in `src/things/kw-little-theatre/`, with `ctx.get('kw-little-theatre')` returning:

- `plan()`: the compiled plan, local frame and revision.
- `state(instant?)`: building state, session ID or null, look, levels, capacity and people inside.
- `seats()`: 60 records with ID (`A01` to `D14` and `W1` to `W5`), row, position, heading, eye point, usable flag and occupant. Expansion chairs are `X01` to `X10`.
- `claimSeat(id, actor)` and `releaseSeat(id, actor)`: a claim returns false when the seat is broken or occupied.
- `stage()`: the playing polygon, floor height, entrances (`stage-side`, `west-aisle`, `east-aisle`), centre line, pipe positions, five speaker positions, screen rectangle and side-chair flags.
- `rig()`: 24 luminaire IDs, groups, positions and aims.
- `setLook(name, owner, instant)`: accepted from the desk, the session clock or a performance that holds the session. An unknown look throws.
- `backstage()`: green room and passage waiting points for up to 12 people, costume rail and prop table anchors.
- `subscribe(listener)`: sends `stateChanged`, `lookChanged`, `warning`, `seatChanged`, `stageEntered`, `ready` and `failed`, once each and in time order. A listener that throws is logged and skipped.

### For dependents

- `theatre-performances` uses `stage`, `rig`, `backstage`, `setLook` and `stageEntered`. While it holds a session, its cue decides the look between the start and the end, and this item's clock decides at all other times. The desk press overrides both until the operator restores the cue.
- `spectators-and-audiences` uses `seats`, `state` and `lookChanged`. Until it exists, seated residents use the ordinary sitting behaviour.
- `tickets-and-venue-entry` calls for a venue profile. Register owner `kw-little-theatre`, public gate `house-door`, exit `rear-exit` and `stage-side`, allotment 60 and occupancy 60 for the hall, paper tickets that are torn, no bag rule and re-entry shown by the stub. Prices are 2,500 and 2,000 cents. `ctx.get` cannot test for a missing service, so that item adds this profile when it is built. Until then the counter sells nothing and nobody is refused at the house door.
- `uptown-king-street-frontages` covers the first block of Princess Street. It must exclude way 150152663 and may read this item's outer faces through `plan()`.

### Dependencies

- **Landmark register.** Edit the record at its source; `attach` cannot do it because it throws for unknown roles and zones. The row is in `city.json`, and `policy()` and `hours()` in `city.mjs` give every theatre the same hours, zones and empty `exceptions`. Add an override for this one ID in `expand()`, then run `node tools/things/landmark-register/import.mjs`, which renames the revision file and its placement cells. Do not add the theatre to `ledger.json`, whose test expects exactly four rows. Zones have no parents, each portal is used once in a place, and a staff zone admits one role, so write these with polygons and without `wholeFloor`:

  | Zone | Kind | Portal | Role or credential |
  |---|---|---|---|
  | `public` (lobby and washrooms) | public | `entry` | none |
  | `house` | conditional | `house-door` | `ticket` |
  | `staff` (green room and passage) | staff | `staff`, the door `green-lobby` | `stage-manager` |
  | `box-office` | staff | `counter-hatch` | `box-office` |
  | `booth` | staff | `booth-door` | `technician` |
  | `stage` | staff | `stage-side` | `performer` |

  Add the four new roles beside `usher`. `access` admits staff only with a work assignment, a scheduled shift and a resident whose current decision is `work`. Move the inferred entrance from node 1630744984 to (1610.25, 357.53), local (5.50, 0.15), and keep the ID, address and source. Only `kitchener-heritage-districts` reads the register in the game today.
- **Landmark interior standard.** Write `tools/things/kw-little-theatre/interior/plan.json` and use its `check` and `build` commands and `prepare`, `portals`, `fixtures` and `signs`. The standard has no code yet. Until it does, this item compiles the same plan file with its own script into the existing `Room` format, and removes that script's use when the standard is ready.
- **Room, block and layout.** A `Room` exists only for a `Layout` made from a map block with `visit: true`, and neither test place has one. Milestone 1 adds a synthetic block and layout, one shell from `physics.shells`, which has no removal today, and a branch in `buildInterior` in `src/interiors.ts`, whose last case builds a university corridor. Without an active room there is no indoor ceiling, camera, light, patron or indoor sound. The block's base is −4.525 m (5.475 m on the fixture), because a room's floor is 0.025 m above it. Tiers and stairs use `room.decks` and `room.stairs`. Perception treats a point below the room's floor as outdoors and puts a slab at that floor, so the hall needs a lowest level added to `perception/rooms.ts` and `scene.ts`. Indoors, perception's light is the red value of `gfx.lights.maps` for the room, and 0 without a map.
- **Asset pipeline.** Build models with `asset.mjs build`, load them with `loadLevel`, and use the pipeline's node names, sockets and shapes.
- **Material library.** Use `bind(mesh, descriptor, materials)` with its ten families. No private texture loader.
- **Level of detail.** Register exterior and interior parts through `registerPart`, each with a level 0, and the two windows, entry and booth window through `registerOpening`.
- **Navigation.** Routes have no role check. `registerGate` returns `access: 'kw-little-theatre:staff'` for each staff door, and a route passes only when its profile's `grants` include that text.
- **Interaction arbitration.** The desk press is a provider added with `register`, using the `interact` slot.
- **Feature host.** List every service above in `requires`, because `ctx.get` throws for an unlisted one. Add the module where the other features are listed.
- **Events calendar.** This is not a listed dependency, but it owns dates. Add the rows in `src/things/events-calendar/programmes.ts` and the parcel `'kw-little-theatre': ['way-150152663', 1612.43, 366.40]` in `places.ts`. If those edits are refused, keep the same rows in `src/things/kw-little-theatre/season.ts` and read them directly. Never let both sources be active.

### Existing code and callers

`campus.json` has no block for this building. The nearest block, 150152679, is 64 m away, so nothing is replaced. If a later map adds a block for way 150152663, this item's exterior replaces its general drawing and collider under that block ID, and exactly one shell may exist. Do not use or change `theatre()` in `src/theatre.ts`, which builds a two-level lecture hall. The register edit affects `city.test.mjs` (byte for byte), `register.test.mjs`, `operations.test.mjs`, `cases.mjs`, `coverage.mjs` and `check.mjs` in `tools/things/landmark-register/`. The rows affect `calendar.test.mjs`, `coverage.test.mjs`, `operations.test.mjs`, `check.mjs` and `scenarios.mjs` in `tools/things/events-calendar/`, and `src/things/events-calendar/capture.ts`. This item also changes `src/main.ts` for the `walk.kwLittleTheatre` getter, `src/interiors.ts` and `src/crowd.ts`. Update an expected value only when it names this theatre or a total that includes its rows.

## Coverage

There is one building, with the register key `landmark-register/sites/way-150152663`. It has one exterior, one interior, 55 fixed seats, 5 accessible spaces and 10 expansion chairs. No variant appears elsewhere.

The site's centre, (1612.43, 366.40), is 1,667.8 m from the map centre at (−21.24, 30.51). `edgeRadius` gives 1,457.9 m in that direction, so the site is 209.9 m beyond the boundary. `walk.go` and world streaming do not serve a player there.

This item therefore uses two test places:

- **The fixture** stands on a flat sports pitch at elevation 3.92 m near (960, −10). It is the live building moved by exactly −650 m east, −376 m south and +10 m up, with the same bearing. Its lobby floor is at 5.50 m and its stage floor at 4.60 m. It includes a copy of the ground patch from u −12 to 24 and v −16 to 26. The lowest copied ground is about −5.73 + 10 = 4.27 m, which is 0.35 m above the pitch. The map file shows no block, street, tree, prop or parking bay within 35 m. The pitch is Knight-Newbrough Field, and `plan.floor` there returns its own height. Add the raised patch as a `Grade` in the complete list that `src/layout.ts` passes to `terrain.grade`, with a skirt that meets the pitch at the box edge. The fixture exists only with `?qa` and never in play.
- **The live-site scene** builds the ground, map blocks, streets and this building from the checked-in files without moving the player. The item's own page and cameras show it, because the capture harness rejects places outside the boundary.

Outside the footprint, add a concrete walk 1.80 m wide from the entry to the mapped footpath, v 0 to −10.30, as a new part in the `ground-surfaces` source, which has no run-time call for this. It is inferred. The mapped parking area on the west side stays as it is.

## Art direction

**Silhouette.** The building is a low, plain box with a flat roof. The roof deck is 3.80 m above the lobby floor and the parapet is 4.30 m, both chosen. At the rear the wall is 4.30 + (5.73 − 4.50) = 5.53 m high because the ground falls. The front parapet is level. One rooftop unit, 1.80 × 1.20 × 1.10 m, stands at u 8.5, v 9.0 and is hidden from the footpath.

**Outside materials.** The front is red-brown brick in running bond, using the `brick` family with 65 percent used wear and little staining. The older sides and rear are painted masonry in warm grey, sRGB `#a7a298`, with 15 percent worn areas. Frames and doors are dark bronze metal, `#3a3530`. All three are inferred. If the 2010 photograph becomes available, it decides the front, and those plan records become observed.

**Inside materials.** The lobby has a dark grey vinyl floor, off-white walls `#e6e1d6` and a plain ceiling at 2.70 m. The hall has matt black walls and ceiling at 3.30 m above the lobby floor, black painted plywood on the stage with scuffs and tape marks, charcoal carpet on the tiers and dark red fabric seats `#5e2028` with 10 percent of pads replaced in charcoal. Choose the replaced pads from the seat ID, so a reload keeps them. Black cloth legs 0.60 m wide hang at each side at v 14.4 and 16.4. The screen is 3.00 m by 1.69 m, centred at u 5.30 on the rear wall, with its lower edge 1.40 m above the stage. All inside finishes are chosen except the existence of the screen.

**Light.** Interiors use three baked contribution maps, for house, stage and work light. Today a room has one light map from `gfx.lights.acquire`, so the shader change that adds each map multiplied by its current level is new work in milestone 5. Perception must read the same sum, because today it reads the single map. People and movable objects sample the same three contributions, so an actor dims with the room. No shadow-casting lamp is added at run time.

**Models.** Build `exterior`, `shell`, `seat`, `chair`, `luminaire`, `counter`, `booth`, `soft-goods`, `green-room` and `signs` from Blender scripts in `tools/things/kw-little-theatre/`. Walls divide into bays of at most 2.4384 m, with separate faces, studs, panes, frames, doors, roof bays and signs, and part IDs that come from the plan IDs.

**Budgets.** The interior is drawn once at most. The 15 chairs are the ten stacking chairs, two in the booth, one in the box office and two in the green room.

| Model | Full triangles | Draws |
|---|---|---|
| Seats, 55 × 600 | 33,000 | 2 |
| Chairs, 15 × 500 | 7,500 | 2 |
| Luminaires, 24 × 600 | 14,400 | 2 |
| Shell, tiers and ceiling | 20,000 | 24 |
| Lobby and counter | 14,000 | 14 |
| Booth | 10,000 | 12 |
| Two washrooms | 12,000 | 12 |
| Green room | 9,000 | 8 |
| Cloth and screen | 6,000 | 6 |
| Signs and plates | 2,000 | 6 |
| Ten inside door leaves × 1,200 | 12,000 | 10 |
| **Interior total** | **139,900** | **98** |

The ten leaves are eight single inside or rear doors and the two halves of the counter hatch. The interior total is below the standard's 150,000 triangles and 120 draws. The exterior, including the two entry leaves, is limited to 24,000, 8,000 and 2,000 triangles and 14, 8 and 4 draws at full, middle and distant detail. The worst case is 163,900 triangles and 112 draws.

Textures use KTX2, delivered as BC7 or ASTC 4×4 at 16 bytes per block. The exterior has one 2048 px colour map and two 1024 px maps, 5.592 + 2 × 1.398 = 8.389 MB. The interior set is the same, 8.389 MB. Signs and posters use one 1024 px map, 1.398 MB. Three 512 px light maps use 3 × 0.350 = 1.049 MB. The total is 19.23 MB. The sign sheet holds two posters at 336 × 480 px, six plates at 256 × 192 px and the exit sign at 256 × 128 px, using 650,240 of 1,048,576 pixels. The front letters are geometry.

**Detail with distance.** `Interiors.scan` loads rooms within 42 m (32 m on a phone), or 74 m (60 m) for buildings on its fixed `glazed` list, so add this block to that list. Having the interior ready by 60 m on desktop is chosen and not timed. Beyond that, windows show a rendered view of the same rooms with the same light levels. A reduced level is allowed only at distances where it passes check 22; never relax that limit.

**Reference asset.** Match the edge rounding, material response and wear of the approved court bench fixture, "Backed", at the same scale and light.

## Milestones

```json
[
  {"title":"Compile the site and floor plan and build the test places","goal":"Store the surveyed footprint, local frame and labelled room plan, check them, and mount a grey, walkable massing with correct floors and walls on the fixture and in the live-site scene."},
  {"title":"Build the exterior","goal":"Replace the grey shell with the finished front, sides, rear, roof, entry, windows, sign, poster cases, front walk and rear landing, matching the plan at every corner."},
  {"title":"Build the lobby, box office, washrooms, green room and booth","goal":"Furnish every front room with working doors, plates, counter, queue points and accessible washrooms, so a player and a resident can walk through each permitted route."},
  {"title":"Build the auditorium, stage and backstage passage","goal":"Deliver 55 fixed seats, 5 accessible spaces, stepped tiers, the floor-level stage, legs, screen, rig, expansion chairs and the passage stair, with seat and stage records other items can use."},
  {"title":"Run the house lights and lighting desk","goal":"Light the hall with six looks, timed fades, a two-dip warning and emergency lamps, and let a person at the desk change the look with one press."},
  {"title":"Open for weekend performances","goal":"Replace the cinema hours with the 39-session season, open the doors 30 minutes before each show, staff the building and move through every building state on time."},
  {"title":"Make it breakable, streamed and within budget","goal":"Register every bay, pane, seat and door for damage and detail, recover from failed or late loads, and meet the triangle, draw, texture and frame limits."},
  {"title":"Finish the building at 9 Princess Street East","goal":"Mount the finished building at its surveyed place with the real ground, footpath and parking area, and make it ready to walk when the map boundary moves."}
]
```

## Acceptance checks

These checks were worked out from code and data. None has been run. The fixture, the live-site scene and `walk.kwLittleTheatre` do not exist yet. Milestone 1 supplies them with `node tools/things/kw-little-theatre/check.mjs K OUT`, where K is the check number.

**Common setup.** Use Ralph with Chrome and Metal, empty storage, 1,280 × 720 pixels at scale 1, seed 12345 and sky `Clear`. "Day" means `when` 2027-01-27T12:00:00-05:00, a Wednesday. "Show night" means 2027-01-29T19:45:00-05:00, a Friday. `walk.kwLittleTheatre` has `install`, `pose`, `state`, `inspect`, `route`, `setLook`, `session`, `people`, `fault`, `damage`, `cost` and `dispose`. Each milestone adds only the operations its checks use. `people` fixes each test person's place and turns off fleeing, talking and wandering. Wait for the `ready` event with the expected revision, then step 60 ticks. Coordinates are fixture coordinates unless a check says live. A player pose is `walk.go(east, south, yaw, pitch)` with the normal chase camera. A camera is given as (east, elevation, south), a target and a vertical field of view, and does not follow the player. The harness's fixed cameras take angles and always use 56°, so `check.mjs` draws these views with its own camera. A harness `when` must end in `:00` seconds, and the harness replaces the page's clock, so timing checks run outside it.

- **Near:** player (958.48, −27.45), yaw 3.3371, pitch 0. This is local (5.5, −9).
- **Wide:** camera (944.26, 7.20, −29.73), target (961.49, 6.50, −14.79), 60°.
- **Rear:** camera (977.34, 6.50, 3.48), target (964.03, 6.00, −7.14), 60°.
- **Lobby:** player (960.61, −16.66), yaw 3.3371, pitch 0. This is local (5.5, 2).
- **House:** player (961.92, −11.61), yaw 3.3371, pitch 0.15. This is local (5.8, 7.2).
- **Hall wide:** camera (956.99, 7.60, −10.74), target (963.63, 5.20, −4.00), 72°.
- **Stage:** player (963.14, −2.88), yaw 0.1955, pitch −0.05. This is local (5.3, 16).

1. **Milestone 1, plan arithmetic.** Run the plan check. The corners must be within 0.02 m of the table, the area 219.32 ± 0.05 m² and the front bearing −0.1955 ± 0.0005 rad. Rooms and walls must cover at least 99.5 percent of the footprint with no overlap over 0.01 m². The playing area must be 9.144 × 4.572 m within 0.001 m. Every room, window and door must have the status `inferred` or `derived`, and none may be `observed`.
2. **Milestone 1, player and wide views.** By day, capture Near and Wide. The massing must face the player, with a visible door opening between u 4.60 and 6.40. In Wide the ground must meet the front without a gap over 0.02 m. The fixture lobby floor must be 5.50 m and the stage floor 4.60 m, within 0.005 m.
3. **Milestone 1, edge case.** Move one plan door so that it overlaps a wall end by 0.05 m, and separately remove one room's floor. The check must name each record and exit with an error, and the last good public file must keep its digest. Ask `insideWorld(1612.43, 366.40)`. It is expected to be false with the present boundary. The report must say that the live walk is pending, and the game must not move the player.
4. **Milestone 2, player view.** By day at Near, the player sees brick, two windows, a double glazed door, the 33-character name, the number 9 and two poster cases. Letters must be 0.30 m ± 0.005 m high and must cast shade on the wall. No surface may flicker while an independent camera moves 2 m east in 2 s.
5. **Milestone 2, wide and rear views.** By day, capture Wide and Rear. The parapet must be 4.30 m above the lobby floor within 0.02 m. The rear landing must be at 4.60 m and have two risers of 0.15 m. The wall base must reach below the ground at all four corners, by at least 0.20 m.
6. **Milestone 2, accessible entry edge case.** Drive a test body 0.40 m in radius from local (5.5, −10) to (5.5, 1.0) with the door held open by the check. It must arrive without a step. Measured every 0.5 m, the apron's slope must be at most 5 percent; the expected steepest part is 0.017 / 0.5 = 3.4 percent. With the door closed, the same body must stop at the glass and the door must not move.
7. **Milestone 3, player walk.** On show night start at Lobby with the doors held in public hours by `session`. Walk to local (7.30, 4.40), (7.30, 5.80), back to (7.30, 4.40), then (3.30, 4.40) and (3.30, 5.50), which goes round the booth. Open `wash-b` with E and walk to (1.45, 5.50). The body must arrive in `washroom-b` without touching a fixture. The accessible compartment must be 2.25 × 1.80 m, within 0.01 m, and contain a clear circle 1.50 m wide.
8. **Milestone 3, wide view and counter.** Use the camera (958.03, 7.40, −17.37), target (963.26, 6.40, −14.12), 72°. The lobby, counter, east corridor and house door must all be visible. The low counter section must be 0.92 m wide with its top no higher than 0.865 m. The first queue place must be 0.90 ± 0.01 m from the customer point. With seven people sent to the counter in turn, the first must stand at the customer point, the next five at the listed queue places in order, and the seventh in the west alcove. No one may stand in the entry's 1.80 m opening.
9. **Milestone 3, denied route edge case.** Ask navigation for a route from the lobby to the green room with no `grants`. It must end `denied` or without a route. With the grant `kw-little-theatre:staff` it must succeed through `green-lobby`. A player pressing E at that door must open it, because it is not locked. `state()` must then report the player in the staff area. The register's own `staff` zone arrives in milestone 6.
10. **Milestone 4, player view of the hall.** At House with look `work` forced as a fixed light level, the player must see four stepped rows and a floor-level stage. `seats()` must return 14 + 14 + 13 + 14 + 5 = 60 usable records with unique IDs. Walk down the east aisle to local (9.70, 13.10). The body must descend five steps of 0.18 m and never leave the ground for more than 0.10 s.
11. **Milestone 4, wide view and expansion.** Capture Hall wide with the default layout, then with ten stage-side chairs. The counts must be 60 and 70. With the side entrance in use the count must be 68 and the `stage-side` route must stay open. The three pipes must carry 24 luminaires.
12. **Milestone 4, sight line edge case.** Fill every seat with fixed test people whose eyes are 1.20 m above their tier and whose heads end at 1.32 m. From seat C07, eye at local (4.905, 10.328, 0.84), look at (4.905, 16, 0.40). At Row A the line is at 0.84 − 0.44 × 1.80 / 5.672 = 0.700 m. The head there ends at −0.72 + 1.32 = 0.60 m, so the line must clear it by 0.10 ± 0.02 m. At Row B it passes at 0.770 m, below the heads at 0.78 m, but halfway between two seats, so it must miss both heads.
13. **Milestone 4, backstage route.** Start the player at (967.03, −12.42), local (10.97, 7.40), yaw 3.3371, pitch 0.1. Walk to (969.01, −2.42). The body must descend 0.90 m over five risers. Return to (968.63, −4.33), open `stage-side` and walk west to the Stage pose. Arrival must send one `stageEntered` event. With seats occupied, no route may pass through an occupied row.
14. **Milestone 5, player at the desk.** Put the player at (961.01, −13.12), yaw 3.3371, pitch 0.15, with look `preset`. Press E at 0 s. The look must still be `preset` at 0.34 s, and `show` with one `lookChanged` event by 0.37 s. A second press at 0.50 s must do nothing. The house level must be 0.40 ± 0.02 at 0.35 + 2.0 s and 0 at 0.35 + 4.0 s.
15. **Milestone 5, wide view.** Capture Hall wide at the end of each of the six looks. The level triples must equal the table within 0.01. Exit signs and step markers must be visible in every look. A test person at the Stage pose must be darker in `preset` than in `show`.
16. **Milestone 5, edge case.** Start the change to `show`, and at 1.0 s after the look becomes final force `interval`. The house level must be 0.80 × (1 − 1/4) = 0.60 at that moment, and rise from there without a jump over 0.02. Press E and move 1.3 m away before 0.35 s; nothing may change. Cut the power; levels must be 0 and two emergency lamps on within 0.1 s. Trigger the warning; there must be exactly two dips within 3.0 ± 0.05 s.
17. **Milestone 6, season data.** Run a Node test on the rows. The published season must have 39 sessions: 26 that start at 20:00 and 13 at 14:00. Calendar year 2027 must have 21 confirmed and 18 estimated sessions. The projected autumn main-stage run must begin on Friday 19 November 2027, and every run must contain whole Friday to Sunday weekends. Capacity must be 60 except 30 on 5 February 2027.
18. **Milestone 6, player view of opening.** Start Near with `when` 2027-01-29T19:29:00-05:00 and the entry locked, then step 3,600 ticks at 60 a second. At 19:30:00 the state must become `doors`, the entry must unlock through `schedule`, and the look must begin moving to `preset`. Walk in and stop at Lobby. One box office volunteer, two ushers, one stage manager and one board operator must be present as patrons with numeric IDs in `crowd.selected`, and pressing E beside the volunteer must start a conversation.
19. **Milestone 6, wide view of a full evening.** From Wide, run one case for each boundary on 29 January 2027, with `when` set to that minute. The states must be `staffed` at 18:30, `doors` at 19:30, `performance` at 20:00, `interval` at 21:10, `performance` at 21:25, `clearing` at 22:30, `staffed` at 23:00 and `closed` at 23:15. One minute before each, the previous state must hold. The windows must be lit at 19:45 and dark at 23:30.
20. **Milestone 6, closed and changed sessions.** On 27 January 2027 at 20:00 the public door must be locked and the register's `posted` false, although the old cinema hours made it true. At 19:45 on 29 January `status(...).open` must be true, which the old record could never give. Reload at 21:15 on 29 January: the state must be `interval` at once with no earlier events. Cancel that session with three test people inside: the look becomes `clear`, the door stays open for 30 minutes and nobody is moved. The register and calendar test suites must pass.
21. **Milestone 7, player view and breakage.** At Near by day, apply 19 points to one front window pane, then 1 more. It must have 5 of 100 condition points left after 19 and break after 1 more. Apply 39 to an entry pane, which leaves 100 − floor(39 × 2.5) = 3. One more leaves 1, because each dose rounds down, and a third dose of 1 must break it. On a fresh pane one dose of 40 must break it. Only those panes may change. Break the frame of seat C07; `claimSeat('C07', actor)` must return false and usable seats must be 59. After a reload all three must still be broken.
22. **Milestone 7, wide detail comparison.** With frozen time, capture Wide, and Near's direction from cameras 30, 60, 74, 100 and 200 m in front of the entry at elevation 7.20 m, by day and on show night. Hide the other map blocks and trees so nothing covers the building. Capture each once with ordinary selection and once with full detail forced, with a warm cache. Every pixel must differ by at most 1/255 in each channel, with identical silhouette coverage. A level that fails must be moved farther away and the check repeated.
23. **Milestone 7, failure edge case.** Fail the interior load once: the exterior stays, the doors stay closed, one `failed` event names the cause, and the building is ready after the 10 s retry. Start a load, dispose of it, start another and deliver the first result late. The late result must be discarded. After dispose, the counts of colliders, parts, doors, textures and listeners must equal those before install.
24. **Milestone 7, performance.** Outside the harness, use Hall wide with 60 seated test people hidden, so that this item alone is measured. Read `walk.info()` directly after one draw with this building and once without it. The added interior must be at most 139,900 triangles and 98 draws, and interior plus exterior at most 163,900 and 112. `info()` counts textures but not their size, so add up the byte sizes of the loaded files; they must total at most 19.3 MB. Warm for 5 renders, then time 20 calls of `walk.render()` each followed by a one-pixel `readPixels`, in three alternating pairs with and without the building. The added time must be at most 2.0 ms at rank 10 and 4.0 ms at rank 19 of 20. These limits are chosen, and nothing has been timed. Record the previous build at the same view first. No streaming step may take over 4 ms in a frame; `Interiors.scan` stops at 3.6 ms on desktop today.
25. **Milestone 8, player's street view.** In the live-site scene by day, use a camera at eye height at live (1608.48, −2.85, 348.55), target (1610.25, −3.00, 357.53), 60°. The front, walk, footpath and parking edge must join without gaps, steps over 0.02 m or floating edges. If the boundary has moved, also place the player there with yaw 3.3371 and walk through the entry to the stage. If it has not, report the live walk as pending and use check 13's fixture route.
26. **Milestone 8, live wide view.** On show night use the live camera (1594.26, −2.80, 346.27), target (1611.49, −3.50, 361.21), 60°. Exactly one building must stand on way 150152663, lit from inside, with the four corners within 0.02 m of the table. The capture must match the fixture's Wide view in the building's own pixels within 2/255 when both use the same frozen sun and sky and neighbours are hidden.
27. **Milestone 8, evidence and coverage edge case.** The audit must list one building, 55 seats, 5 spaces and 10 chairs, the count of inferred records, and whether photograph 2261933 was viewed. Add a test map block for way 150152663: the result must still be one shell and one set of colliders. Remove it: the building must return unchanged.

## Out of scope

- `theatre-performances`: plays, actors, scripts, auditions, rehearsal scenes, curtain calls and backstage encounters.
- `spectators-and-audiences`: applause, laughter and other reactions.
- `tickets-and-venue-entry`: selling, checking and refunding tickets. Money belongs to the economy.
- `city-map-data` and `map-edge-and-beyond`: extending the map to Uptown.
- `uptown-king-street-frontages`: neighbouring fronts on Princess Street.
- `stage-and-event-rigs`: portable stages and touring rigs, but not this fixed rig.
- `commercial-washrooms`: detailed plumbing and water. Plain fixtures stand in until then.
- `kitchener-small-theatres`: the Registry Theatre and Conrad Centre.
- Private rentals and concerts, such as NUMUS on 19 February 2027, are not scheduled here.
