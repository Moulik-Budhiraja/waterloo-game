# St. Sophia Ukrainian Orthodox Church

## Summary

This item builds the small brick church at 154 King Street North, on the corner of Noecker Street, with its gold onion dome over a square entrance tower. The player climbs a concrete stair from the corner, passes a round-arched door and enters a blue-carpeted room in front of a carved gold icon screen. The church follows the parish's own calendar, so it is open for Saturday prayers and Sunday Liturgy and locked at most other times. The item corrects the register's inferred Sunday hours and the plain map rectangle. It supplies seats, standing places, service times and room events to later worship items, and it adds no congregation itself. Nothing is drawn at the site today, because it lies outside the playable circle.

## References

I opened the pages and still images below on 24 December 2026 unless an entry says otherwise. I viewed no video.

### Exterior

- [Parish cupola photograph](https://www.sophiachurch.com/wp-content/uploads/2017/05/St_Sophia_Cupola_2016.jpg), named 2016 and uploaded on 16 May 2017. It is the newest close view of the dome: one eight-sided gold metal onion with visible seams, a segmented ball, a dark three-bar cross with trefoil ends, a blue-grey drum eave and round-arched drum panels.
- [Church from King Street](https://www.uocc.ca/wp-content/uploads/2018/10/Saint_Sophia_Ukr_Orthodox_Church_154_King_St_N_Waterloo_ON.jpeg), undated, in a 2018 folder of the national church site. It shows the north and west faces of the tower, four arched windows, the green-grey roof, the pale base and the stacked-stone wall.
- [Corner view](https://www.uocc.ca/wp-content/uploads/2018/10/KitchenerON3.jpg), undated and older. It shows the whole stair, the south gable, two spruces and the chimney.
- [Tower from below](https://www.uocc.ca/wp-content/uploads/2018/10/church-picture-75010-1.jpg), undated. It shows the brick, dark arch, round icon over the door, side window, frieze, railings and blue notice board.
- [Esri World Imagery](https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer), Region of Waterloo aerial dated 28 April 2022 at 0.1 m for its two closest levels. I exported 56 by 56 m around the church. It is the newest detailed plan view and shows the tower, simple ridge roof, dome centre, stair, spruces and a narrow covered strip on the east side.

The King Street and corner photographs show an older dome with a neck and a second small bulb. Use only the single onion from 2016. That the dome changed is my inference from the pictures.

### Interior

- [Parish interior](https://www.sophiachurch.com/wp-content/uploads/2014/10/St.Sophia_Interior.jpg), file date 26 April 2017. It shows the icon screen with open royal doors, the altar, banners, side windows, lectern and chandeliers.
- [Second interior](https://www.uocc.ca/wp-content/uploads/2018/10/church-picture-75010-2.jpg), undated. It shows closed royal doors, the full steps, the blue carpet and a wide open floor between short front pews.

### Use and history

- [Parish home page and calendar](https://www.sophiachurch.com/), read for 29 November 2026 to 2 January 2027. It gives every service time used below. It also says the church can be opened between 10:00 and 18:00 for prayer or a talk with the priest when someone calls ahead.
- [Parish history](https://www.sophiachurch.com/about-us/): the parish formed in 1952, bought this existing building in March 1969 and held its first service here on 31 August 1969 after renovation.
- [Local forum thread](https://waterlooregionconnected.com/showthread.php?tid=30&pid=2308), posts from August to November 2014. It records that the church stayed out of the apartment project next door, and that its lot is 0.22 acre.
- [Mennonite archive record](https://archives.mhsc.ca/new-apostolic-church-at-king-and-noeker-st-in), not opened. Its search summary calls it a New Apostolic church in 1965.

### Map

- OpenStreetMap, [ODbL](https://www.openstreetmap.org/copyright), read on 24 December 2026: [church](https://www.openstreetmap.org/way/159681856) version 5 of 7 March 2022, [customer car park](https://www.openstreetmap.org/way/424570573), [house at 156](https://www.openstreetmap.org/way/760090377), and the King Street and Noecker Street sidewalks (ways 788662617 and 864845545).
- `tools/things/landmark-register/city.json` holds the current register row.

### Limits of the evidence

I found no measured drawing, construction date, published capacity, basement plan, rear view at eye level, or picture of the back of the nave or the inside of the tower. Heights come from photographs and may be wrong by 0.8 m. Every value below is sourced, derived or marked "chosen".

## Player experience

The player walks north from Uptown among tall student apartment buildings. A small gold onion appears at the Noecker Street corner, almost out of scale with the towers behind it. Closer up, the church is brown brick with a low pale base. A rough stone wall holds a strip of garden beside the sidewalk. A blue board beside the stair names the church in Ukrainian and English.

The stair starts at the corner and climbs in two flights to a landing on the side of the tower. The door is under a dark round arch, facing King Street. At 10:15 on a Sunday it opens. The player passes through a small dim entry and turns left into the church. Carpet softens the footsteps. The room is low at its sides and rises gently to the middle, where a large gilt chandelier hangs in front of a wall of icons. Two gold doors stand open and show a red-covered altar beyond.

The player can sit, stand, walk to the small table in front of the screen or leave. The steps and the space behind the screen are for the clergy. Nobody is forced out for walking there, but the space is staff-only and other items may react. On a Tuesday the same door is locked, and the windows show a dark room behind the glass.

A good version is a gold faceted onion on a modest brick hall, with crowded, handmade detail inside. A bad version is a white cathedral with five domes, a high vault, a flat picture of an icon screen, or gold on every surface. It is also wrong to centre the door in the tower, face it to Noecker Street or lay pews across the open floor.

## Behaviour and numbers

### Site frame

Use one frame for every part. Its origin is the centre of the mapped outline, true position (1476.88, −169.48) in game x and z. The value `e` is metres toward the east side of the church, and `s` is metres toward Noecker Street along the ridge.

- `x = 1476.88 + 0.9639 e + 0.2664 s`
- `z = −169.48 − 0.2664 e + 0.9639 s`
- Facing the door from outside is yaw −1.3012 radians. Facing the icon screen is yaw 0.2696 radians.

The map outline runs from e = −5.12 to 5.12 and s = −7.29 to 7.29, which is 10.25 by 14.58 m. The 2022 aerial places the roof about 1.3 m farther north. The mapped sidewalk corner shows the same shift of about 1.2 m, so the difference belongs to the two maps and not to the church. Keep the OpenStreetMap position. Take the tower and stair from the aerial and add 1.3 m to their s values.

| Part | Range of e | Range of s | Basis |
| --- | --- | --- | --- |
| Nave roof edge | −5.12 to 5.12 | −7.29 to 7.29 | map |
| Nave brick walls | −4.82 to 4.82 | −7.29 to 7.29 | map less a chosen 0.30 m eave, because the aerial roof measures 9.6 m |
| Tower brick | −6.85 to −4.15 | 3.20 to 7.75 | aerial roof less 0.35 m eaves |
| Dome centre | −5.49 | 5.45 | aerial, midway along the tower |
| Landing and stair | −9.20 to −6.85 | 5.00 to 12.40 | aerial, shortened 0.6 m to clear the sidewalk |
| East covered strip | 4.82 to 6.10 | −3.10 to 1.50 | aerial |
| King Street stone wall | line from (−7.11, −9.90) to (−10.50, 11.99) | | 1.1 m east of the sidewalk centre |
| Noecker Street stone wall | line from (−6.50, 12.42) to (5.50, 13.57) | | 1.1 m north of the sidewalk centre |

The tower overlaps the nave by 0.67 m, because 4.82 − 4.15 = 0.67. Cut the nave wall and roof there and build one joined shell. The tower stands 7.75 − 7.29 = 0.46 m in front of the south gable.

The roof is one straight ridge running along s with a brick gable at each end. There is no cross gable. In the King Street picture, the brick slope at the far left is the north end wall.

### Heights

The church floor is the zero for this table. The sidewalk at the corner is 2.145 m below it.

| Item | Height above floor | Basis |
| --- | --- | --- |
| Garden grade at the walls | −0.75 m | pale base in the King Street view |
| Top of pale base | 0.00 m | base line meets the landing |
| Nave eave | 3.8 m | interior wall is 3.8 m when the screen wall is scaled to 9.05 m |
| Nave ridge | 7.7 m | corner view |
| Tower brick top | 6.2 m | mean of two photograph estimates, 5.7 and 6.7 |
| Tower eave, after a 0.40 m frieze | 6.6 m | derived |
| Tower gable peak | 7.5 m | corner view |
| Drum eave | 8.5 m | King Street view, 6.6 + 1.9 |
| Onion tip | 11.1 m | 2016 view, 2.6 m tall |
| Top of the cross | 12.7 m | 2016 view, ball and cross 1.6 m |

The nave roof slope is arctan((7.7 − 3.8) ÷ 5.12) = 37.3°. The top of the cross is 12.7 + 2.145 = 14.845 m above the corner sidewalk.

Before milestone 2 locks the shape, solve a camera for each of the three exterior photographs using the brick corners, eaves, windows and door. Accept a height when its projected point falls within 0.5 m in the plane of its wall. Otherwise change the table and record both values. A licensed measurement replaces the estimate. Do not scale the plan to repair a height.

### Tower, drum and dome

- The tower has a low gable roof whose ridge runs along s. Its north and south faces have shallow triangular gables, each with a blue-grey panel. The west face has a straight eave. A 0.40 m cream-yellow frieze runs under all three.
- The west face has the main door centred at s = 6.15, which is 65% of the way along the 4.55 m face. Two narrow round-headed windows are centred at s = 4.35 and 6.25. Each is 0.40 m wide and 1.70 m tall, with its sill at 3.9 m.
- The south face has one narrow window of the same size above a large round-headed window, 1.40 m wide and 2.10 m tall, with its sill at 0.9 m.
- The north face has one narrow window of the same size. It has no lower window.
- The drum is eight-sided, 2.5 m across its flat faces. A pair of tall round-arched blue-grey panels fills each alternate face, and a framed square-headed panel fills the others. The square-headed panels are cream. All panels are closed boards, not windows.
- The onion is eight-sided. Its widths across flat faces are 2.3 m at the drum eave, 2.8 m at 0.8 m above it, 2.3 m at 1.35 m, 1.0 m at 1.95 m and 0.10 m at 2.6 m. The 2.8 m value comes from the aerial and the profile from the 2016 picture. Keep the eight upright seams sharp and the surface between them curved.
- The ball is 0.30 m wide and made of eight ribs. The dark cross is 1.30 m tall and 0.75 m wide. It has a small upper trefoil, one wide bar and one slanted lower bar with trefoil ends. The slanted bar falls to the south when seen from King Street, chosen from the older pictures.

A second cross, pale and 0.9 m tall, stands on the south end of the nave ridge. Its height is chosen from its size beside the tower window.

### Nave walls and openings

- The west wall has four round-headed windows centred at s = −5.6, −3.1, −0.6 and 1.9. Each is 1.25 m wide and 2.0 m tall with its sill at 0.9 m. White frames have one upright and one cross bar. The upper two panes are green glass and the lower two are clear with a pale curtain. The 2.5 m spacing is derived from 10.49 m of wall north of the tower.
- The south gable has three round-headed windows, centred at e = −2.9, 0 and 2.9. Each is 0.95 m wide and 2.3 m tall with its sill at 0.8 m. The pictures show two of them, and the third is chosen for symmetry because a spruce hides it. Their glass is green above and yellow below. A small cross-shaped white opening is centred at e = 0 and 5.3 m high.
- The north gable has one round-headed window at e = −2.9, 1.0 m wide and 1.8 m tall, seen at the edge of the King Street picture. The brick chimney is 0.6 m square, stands at e = 0, s = −7.0 and rises to 8.6 m.
- The east wall repeats the four west windows. This is inferred, because both side walls have windows in the interior picture and no outside view exists. Label it inferred in `evidence.json`.
- The pale base has four basement windows on the west side, each 0.8 by 0.35 m, under the nave windows. They are frosted and show no room.
- The covered strip on the east side has a flat grey roof 2.4 m above the garden and one closed steel door at its south end. The aerial shows only the roof. Its use as a side or basement entrance is inferred.

### Stair, wall and garden

The stair has thirteen risers of 0.165 m, which gives 13 × 0.165 = 2.145 m. All treads are 0.30 m deep. The count is derived from the person beside the stair in the corner view.

| Section | Range of s | Length |
| --- | --- | --- |
| Landing at the door | 5.00 to 7.40 | 2.40 m |
| Upper flight, eight risers and seven treads | 7.40 to 9.50 | 7 × 0.30 = 2.10 m |
| Middle landing | 9.50 to 11.20 | 1.70 m |
| Lower flight, five risers and four treads | 11.20 to 12.40 | 4 × 0.30 = 1.20 m |

The middle landing is at 5 × 0.165 = 0.825 m above the sidewalk. The stair and landing are concrete, with solid pale side walls. Dark square metal railings, 0.90 m above the tread edges, run down both sides and along the west and north edges of the landing. The height is chosen from the interior standard's handrail range.

The stone wall is 0.80 m high and 0.30 m thick, made of thin stacked pieces 0.05 to 0.12 m tall with a pale mortar cap. The garden behind it rises from 0.80 to 1.395 m above the sidewalk at the brick wall, because 2.145 − 0.75 = 1.395. A gap 1.0 m wide at the north end holds five 0.16 m stone steps, 5 × 0.16 = 0.80 m, to a path beside the north wall. These sizes are chosen from the King Street picture.

Reserve two spruce positions at (e, s) = (−2.3, 9.6) and (2.6, 11.4), with crowns 5 m wide, from the aerial. Planting items own the trees. Low shrubs and yellow garden flowers grow beside the west wall.

No picture or page shows a step-free entrance. Do not invent a ramp. `rooms()` reports step-free access as `unknown`. The register expresses the same fact as `accessible: null` in `approaches`.

### Notice board

A double-sided blue board stands in the garden behind the stone wall at (e, s) = (−8.2, 3.4), parallel to the King Street sidewalk. It is 1.8 m wide and 1.2 m tall, and its lower edge is 0.9 m above the garden ground there. It spans s = 2.5 to 4.3, which clears the landing at s = 5.00. Sizes are chosen from the tower picture. The upper half has yellow raised lettering in two lines, "Українська Православна Церква Святої Софії" and "Ukrainian Orthodox Church of St. Sophia", as the parish writes its name. The lower half has four white letter tracks. Until `church-and-school-letter-boards` exists, the tracks read "SUNDAY LITURGY 10 AM". Omit the old phone number and web address seen in the picture.

### Interior plan

All interior positions use the same frame. The nave walls are 0.30 m thick, chosen for solid brick, so the room is 9.64 − 0.60 = 9.04 m wide. It runs from s = −6.99 to 6.99.

The icon screen is on the north wall side of the room. The tower door is at the south end, and the north gable window lights the space behind the screen. No picture gives a compass direction, so record this as inferred.

- **Entry.** The tower room runs from s = 3.50 to 7.45. The visible part is 1.73 m wide, from the inner face of the outer wall at e = −6.55 to the nave wall at e = −4.82. A plain opening 1.20 m wide and 2.20 m high, centred at s = 6.15, leads straight into the nave. The entry has dark wood panels to 1.1 m, cream walls, a mat and one candle counter 0.9 m long against its north wall. These finishes are chosen, because no picture exists. A closed ceiling at 3.2 m hides the tower void.
- **Ceiling.** The nave ceiling is 3.8 m high at the sides and rises at 18.4° to 3.8 + 4.52 × 0.333 = 5.3 m at the middle. It is smooth and grey-white. This matches the slope in the parish picture.
- **Screen wall.** Its front face is at s = −4.20. It is cream-yellow and meets the ceiling. The space behind it is 6.99 − 4.35 = 2.64 m deep, after a 0.15 m wall.
- **Steps.** Three carpeted steps of 0.15 m rise to 0.45 m. The top is 4.9 m wide and the foot is 5.9 m wide, with angled corners. The foot is at s = −2.30.
- **Pews.** Five rows stand on each side of a central aisle, with a 0.914 m pitch from s = 0.60 to 5.17. Each pew is 2.54 m long and starts 0.914 m from the side wall. The central aisle is 9.04 − 2 × (2.54 + 0.914) = 2.13 m wide. At 0.508 m a person, each pew has five seats.
- **Front pews.** One 1.016 m pew stands on each side from s = −1.10 to −0.19, 0.35 m from its wall. The open floor between them is 9.04 − 2 × 1.366 = 6.31 m, close to the 6.2 m read from the second interior picture.
- **Seats.** The total is 5 × 2 × 5 + 2 × 2 = 54. The row count is chosen because the back of the room is not pictured.
- **Standing places.** Ten are at e = −0.75 and 0.75 with s = 0.9, 1.8, 2.7, 3.6 and 4.5. Two are at e = 2.6 and 3.5 with s = 6.1. None stands on the west side there, because the entry opening runs from s = 5.55 to 6.75 and must stay clear. The ten aisle places leave 1.50 − 0.60 = 0.90 m clear down the centre. The total of twelve is chosen, and total capacity is 54 + 12 = 66. This is not a published limit.

### Icon screen and furnishings

| Element | Size and position |
| --- | --- |
| Large arch | 4.4 m clear width, 4.5 m to its crown, carved border 0.19 m wide |
| Screen panels | top at 3.16 m, with a carved grapevine border 0.35 m deep |
| Royal doors | two leaves, 1.35 m wide together and 2.0 m tall, openwork gold, three oval icons on each leaf |
| Royal door arch | 1.35 m clear width and 2.8 m above the top step |
| Four saints | two on each outer side, 0.62 by 1.35 m, painted full figures in pierced gold frames |
| Two angels | 0.78 by 2.3 m, beside the inner pair, facing the centre |
| Inner pair | Mother of God on the left and Christ on the right, 0.5 by 1.45 m |
| Small icons on the screen wall | eighteen, each 0.28 by 0.34 m |
| Wall vents | two dark grilles, 0.38 by 0.20 m, 4.0 m high at e = −3.1 and 3.1 |
| Large chandelier | gilt, three tiers, 1.7 m wide, lowest point 2.9 m above the floor at e = 0, s = −1.2 |
| Side chandeliers | crystal, 0.8 m wide, lowest point 3.4 m high at e = −2.6 and 2.6, s = −1.2 |
| Central table | 1.2 by 0.7 m and 0.85 m tall at e = 0, s = −1.2, with a white embroidered cloth and carved gold base |
| Candle stands | two, brass, 0.75 m wide trays 0.95 m high at e = −2.6 and 2.6, s = −1.7 |
| Banners | two white cloths with gold and blue thread, 0.75 by 1.6 m, on poles at e = −4.0 and 4.0, s = −2.4 |
| Lectern | dark wood with a red cloth, 0.45 by 0.40 m, at e = 1.7, s = −1.7 |

The sizes are read from the parish picture at 102.5 pixels to a metre, because its screen wall is about 928 pixels wide and the room is 9.05 m wide. Round to the values above. The chandelier positions along s are chosen, since a single view does not give depth. The picture puts the lectern nearer e = 3.1, but there it would stand in the front pew (e = 3.15 to 4.17) or the candle stand (to e = 2.98). At e = 1.7 it leaves 0.88 m to the table and 0.30 m to the stand. This move is chosen.

The angel panels are the side doors to the altar space. This is inferred from their size and position. Behind the royal doors stand an altar 1.3 m wide with a red cloth, a gold cross and a wide painting of the Last Supper. Build only the parts visible through the doors and the large arch. The altar space is a staff zone.

The royal doors are open from the start to the end of each Liturgy and closed at every other time. Each leaf turns 90° toward the altar in 2.0 seconds. The parish pictures show both states, while the timing is chosen as a simple rule that changes at known instants.

### Room access

| Room | State |
| --- | --- |
| Landing | public at all times |
| Entry and nave | public during open periods |
| Steps and altar space | staff |
| Tower above the entry | closed, no visible door |
| Basement | closed, no interior built |
| East covered strip | closed exterior door |

The calendar lists a common supper, a sewing club and a food sale but names no room. Milestone 4 must search the parish site, the national church site, Wikimedia Commons and one licensed street source for a dated picture of the basement, and record each search. If one is found, build the hall under the landmark interior standard with a stair from the entry. Otherwise keep it closed and list it as `outside-only`. Its events are still recorded.

### Hours

Times are local. The front door unlocks 30 minutes before the first public service and locks 45 minutes after the last one, as in `places-of-worship`. The Liturgy lasts 90 minutes, and a concert or prayer without an end time lasts 60 minutes. Those three lengths are chosen, because the calendar gives only starting times for them.

| Day | Services | Open |
| --- | --- | --- |
| Sunday | Hours 9:30, Liturgy 10:00 to 11:30 | 9:00 to 12:15 |
| Saturday | Memorial prayers 10:00 to 11:00, Vespers 17:00 to 18:00 | 9:30 to 11:45 and 16:30 to 18:45 |
| Monday to Friday | none weekly | closed |

| Dated row | Services or event | Open |
| --- | --- | --- |
| 30 November and 7 December 2026 | Akathist 11:00 to 12:00 | 10:30 to 12:45 |
| 2 and 9 December 2026 | Sewing club 17:00 to 19:00, room unknown | closed to the public |
| 6 December 2026 | Sunday services, then a concert 11:45 to 12:45 | 9:00 to 13:30 |
| 17, 18, 21, 22 and 23 December 2026 | Christmas food sale 10:00 to 18:00 | 10:00 to 18:00 |
| 19 December 2026 | Food sale, memorial prayers and Vespers | 9:30 to 18:45 |
| 24 December 2026 | Great Compline and common supper 17:00 to 19:00 | 16:30 to 19:45 |
| 25 December 2026 | Liturgy 10:00 to 11:30, concert 12:00 to 13:00 | 9:30 to 13:45 |
| 26 December 2026 | Liturgy 10:00 to 11:30 | 9:30 to 12:15 |
| 1 January 2027 | Liturgy 11:00 to 12:30 | 10:30 to 13:15 |

A dated row replaces the whole normal day. The food sale has no room or place on the calendar. Because the calendar prints an address whenever an event is elsewhere, treat the sale as being here. Open the nave but place no invented sale tables.

Do not place these calendar entries at the church: Monday soccer at 388 Ottawa Street South, the soup kitchen at 659 King Street East, the prayers in Simcoe and Woodstock, the 26 December concert at a Catholic church, and the Thursday talk, which is online.

The parish follows a fixed feast calendar in which Christmas is 25 December. Do not add a 7 January Christmas. Dates outside 29 November 2026 to 2 January 2027 use the weekly table and return `inferred`. Easter needs its own sourced row and must not be copied from the Catholic date.

A visit arranged by phone may open the church between 10:00 and 18:00. `requestVisit` accepts a start at least 60 minutes ahead and a length of 15 to 60 minutes inside that range. Both limits are chosen to allow the priest to arrive. It refuses overlap with a listed service or another accepted visit. The phone conversation belongs to other items.

### Light and sound

- The large chandelier uses 24 small lamps at 2,700 K with a total of 4,800 lumens. Each side chandelier uses 1,200 lumens. The values are chosen for a 126 m² room, since 9.04 × 13.98 = 126.4.
- Lamps turn on when the door unlocks and off when it locks. A red oil lamp hangs before each of the inner two icons and stays lit during open periods only.
- Candles in both trays are lit from the start of a service until 15 minutes after its end. Show 12 candles in each tray, chosen as a small parish number. Use the shared fire and light services for flame, and do not let this item start a fire by itself.
- No outside lamp is visible in the pictures, so add none. The street lights and coloured windows show the building at night.
- No bell is documented. Do not ring one.
- During Liturgy, play original unaccompanied choral music made for the game, with no organ or guitar. This is chosen from Eastern Orthodox practice. Do not use a parish recording or generate fake Ukrainian speech.
- The empty room has a reverberation time of 0.9 seconds, chosen for a low ceiling, wood pews and full carpet.

### Budgets

| Group | Triangles at levels 0, 1, 2 | Draws at levels 0, 1, 2 |
| --- | --- | --- |
| Exterior with dome | 64,000 / 16,000 / 4,000 | 20 / 10 / 5 |
| Interior | 120,000 / 30,000 / 8,000 | 56 / 22 / 8 |
| Stair, walls, rails and board | 24,000 / 6,000 / 1,500 | 8 / 4 / 2 |

These ceilings are chosen, and nothing has been measured because no model exists. They are below the site limits in `places-of-worship`, 96,000 and 160,000, because this church is small. The full view with every part at level 0 is 64,000 + 120,000 + 24,000 = 208,000 triangles and 20 + 56 + 8 = 84 draws. There is one instance, so this is also the worst case.

Use compressed colour, normal and roughness maps in BC7 or ASTC 4×4. The exterior, interior and icons each use one 2,048 pixel set. The grounds use one 1,024 pixel set. Texture memory is 3 × 16.777296 + 4.194384 = 54.526272 MB. This holds only when the models of a group share one set through the compressed loader. Today's `loadLevel` decodes maps without compression and makes new textures for each model and level, so even one shared copy would take four times as much, 218.105088 MB.

The icon atlas is 2,048 pixels square. Eight tall figures use one row of 256 by 768 pixel cells, because 8 × 256 = 2,048. The remaining 1,280 rows hold five rows of eight 256 pixel cells, or 40 cells. Six are oval door icons, one is the arch crown, one is the central table and 32 are small icons, banners and altar paintings. This totals 40. The tallest angel gets 768 ÷ 2.3 = 334 pixels per metre.

## States and edge cases

- **Closed.** The outside handle refuses with a short rattle. Inside handles always work. If a leaf is open at locking time, the door family waits and locks it when it closes. The nave stays visible through the glass as a dark room.
- **Locked while occupied.** Lamps fall to half for 60 seconds and then turn off. Nobody is moved or trapped. The time is chosen as a clear warning.
- **Overlapping services.** Join their open periods. On 19 December the door must not lock between 11:45 and 16:30.
- **Time skip.** Work out every state from the `game-clock` instant, never from a private timer. The 60 second lamp fade and the 2.0 second door turn are functions of the time since their event. After a skip, recalculate the door, lamps, candles and royal doors at once. Do not replay skipped sound. A pinned clock does not advance, so a pinned scene holds one state.
- **Royal doors blocked.** If a body is in the path, stop the leaf at contact and try again each second. The leaf does not push the body.
- **Occupied seat.** A second reservation is refused. A player who stands releases the seat after moving 1.0 m away.
- **Panic or fire.** No installed service announces a panic or a fire. This item provides `setDanger(owner, on)`, and a later fire or crowd item calls it. While any owner holds it, refuse new reservations, release all seats and unlock the front door from both sides. When the last owner clears it, the door returns to the calendar at once, and music and reservations resume at the next service. Danger is not saved.
- **Damage.** `damage-model` saves each broken part by its stable plan key, so this item saves none. The model throws if a saved part returns with different terms. Never change the key, kind, profile, source or starting value of a released part. Use a new key instead. A broken pane leaves a hole and does not change other panes. The dome, drum, frieze, brick, base, icon frames and furniture are separate materials and parts. A missing dome never hides the tower below it.
- **Snow and rain.** `surface-weather-layer` holds values for ground surfaces and draws nothing on a new model. This item reads snow depth and wetness and draws its own layer. Snow gathers on the stair, wall cap, nave roof and tower roof. The onion sheds snow above its widest line and holds a thin line at the drum eave. The entry and nave stay dry. Winter does not close the stair.
- **Site change.** A phase change in `landmark-register` stops services and locks the door. Keep the last dated exterior until a replacement has a source.
- **Failed interior load.** Keep the door closed and the exterior complete. Retry after 10 seconds without duplicating rooms.
- **Late or repeated load.** A result carries a site revision. Discard it when the site has been unloaded or replaced.
- **Failed front door.** The door family's `bind` can fail, and it gives up after 18 seconds. Catch the rejection, keep a solid closed panel in the opening, report the error and try once more after 10 seconds.
- **Failed setup.** One feature cannot fail alone at startup. An error thrown by `setup`, or a missing ID in `requires`, stops every feature and the map. Therefore `setup` only checks its small built-in data and registers. Files load afterwards, and each load catches its own errors and leaves the site closed. An error thrown by `update` drops this feature and those that require it.
- **Reload.** Recalculate services, lamps and royal doors from time. Save only phone visits. The feature exports `scope` `world`, `version` 1 and an `accepts` test, and its instance has `save()`, which returns `{visits: [{id, owner, start, end}]}` with times in UTC milliseconds. Call `ctx.checkpoint()` after accepting a visit. `accepts` checks the shape and never throws. Remove expired visits when loading. Save no seat claims.
- **Outside the playable world.** The church centre is √(1498.12² + 199.99²) = 1,511.4 m from the map centre, while `edgeRadius` in `src/geo.ts` gives 1,311.2 m in that direction. Do not place it in the live world until streamed terrain covers the site. Use the review scene.

## Interfaces

Runtime code goes in `src/things/st-sophia-ukrainian-orthodox/`. Evidence, commands and Blender recipes go in `tools/things/st-sophia-ukrainian-orthodox/`. Exports go in `public/assets/things/st-sophia-ukrainian-orthodox/`. The feature exports `setup(ctx)` from `thing.ts` and releases everything through `ctx.onCleanup`. List only installed items in `requires`, because a missing ID stops the game from starting. `ctx.get(id)` throws for any ID that is not in that list, so there is no optional form.

Keep `site.json`, `services.json`, `evidence.json` and `interior/plan.json` in the tools folder. Each value stores its source, date, status and error. Provide `node tools/things/st-sophia-ukrainian-orthodox/church.mjs check|build|services --date DATE`. `check` tests the plan, seats, times, licences and budgets. `build` calls the asset commands. `services` prints one date's services and open periods.

### Existing systems

- **`landmark-register`.** Keep the ID `st-sophia-ukrainian-orthodox` and host way/159681856. The row has no entrance, so its first point is (1479.88, −177.86). Replace it with the front door at (e, s) = (−6.85, 6.15), true position (1471.92, −161.73). The correction is √(7.96² + 16.13²) = 17.99 m. The new door has no OpenStreetMap node, so it must carry `inferred: true`. Without that mark the catalogue is rejected while loading, and the game does not start.
- **Register hours.** `policy()` in `tools/things/landmark-register/city.mjs` gives every place of worship `Su 09:00-11:00`, and `expand()` makes whole-floor zones. The register's hours already have a weekly part and an `exceptions` part keyed by date, and its runtime already reads both. Only the builder, `hours()` in `city.mjs`, always writes empty exceptions. Fill those two existing fields. In minutes, Sunday is [540, 735], and Saturday is [570, 705] and [990, 1125]. `places-of-worship` milestone 1 changes the same function, so whichever item is built first delivers the override and the other uses it. Rebuild the rows, crosswalk and deployed files together, because `city.test.mjs` requires a fresh build to match the deployed files byte for byte. Update that test, `register.test.mjs` and `operations.test.mjs` where they state old values. Runtime `change` handles only a phase, a closure or its clearing, and it cannot edit hours. Phone visits stay in this item. The register's `status`, `publicView` and `approaches` do not show them, so anything that must respect a visit calls `isOpen`.
- **`asset-pipeline`.** Build with `asset.mjs build`, inspect with `check`, and load through `readAsset`, `loadLevel`, `partsFor`, `shapesFor`, `socketsFor` and `costFor`. Divide the shell into a nave, tower and dome model so each stays inside the pipeline's `section` budget of 32,000, 8,000 and 2,000 triangles and 16, 8 and 4 draws. Divide the interior into at least four `section` models, because 120,000 ÷ 32,000 = 3.75. The church and interior group limits are totals across models. `loadLevel` reads no compressed textures. The memory figure needs the compressed loader that `places-of-worship` milestone 2 owns, modelled on `src/things/material-library/resources.ts`. Use it if delivered. Otherwise milestone 2 delivers that loader here, with ASTC files where BC7 is missing and half-size plain maps where both are missing.
- **`material-library`.** Use brick, wood, glass, metals, fabric and concrete with `bind`. Register gilded metal under metals, blue carpet under fabric, stacked stone under concrete and asphalt shingles under asphalt with `registerFinish`. Start each finish ID with `st-sophia-`, because a repeated ID throws. A finish changes values and cannot add a pattern, so stones, shingles, carpet mottling and coloured panes come from geometry or this item's own maps. Take a lease with `open()` before `bind`, and release each handle.
- **`level-of-detail`.** Use `registerPart` for each part and `registerOpening` for doors and windows. A part stays at level 0 until its lower level has a passing `proof`. A host string can hold only one opening, so give every door and window its own host key. The service calls `prepare` at 74 m and requires the room at 60 m. Today that runs only from `present` in `street.ts`, which starts after the Arts furniture has loaded. Therefore this item's `update` also requests the interior at 74 m, and the loader joins repeated requests.
- **`landmark-interior-standard`.** Its spec exists but no service is installed. Use its installed form when present. Until then, milestone 4 reads the same plan through a small local loader, which is deleted when the standard takes over.
- **`places-of-worship`.** Use its pew, candle stand and icon screen parts if built. If not, build only the parts needed here with its 0.914 m pitch and 0.508 m seat, so its kit can replace them.
- **Doors.** `exterior-door-family` has no arched pair. Supply a dark wood pair 1.60 m wide and 2.10 m tall, with one narrow glass strip in each leaf, plus a separate fixed half-round head 0.80 m high with a round icon. `bind` cannot fit this pair today: `select()` in `fit.ts` throws for a size outside its stocks, and the nearest wooden pair, `french`, swings inward and has no lock schedule. Until milestone 5, the opening holds the finished leaves as a fixed closed model. Milestone 4 checks open them with the fixture's `frontDoor` field. Milestone 5 adds a manual outward pair stock to the family. That changes the `Stock` type, `select()` and the `publicDoor` rule in `fit.ts`, `stockFiles()` and `commercial()` in `commercial.ts`, and the stock list in `validVariant()` in `mechanism.ts`, plus the stock's files and the family's own tests. Then bind the door with a rising revision and call `schedule(key, locked)` at each opening and closing. The family refuses the outside with a rattle while locked and always admits the inside. `authorize(actor, side)` controls only bolts and garage keys, so do not use it for the calendar. The leaves swing outward to the landing, chosen for a clear exit.
- **Sign.** Use `sign-face-generator` for raised letters. Its `Content` list in `owners.ts` is closed and has no landmark entry. Add an entry with this item's ID under that system's rule. The existing `church-and-school-letter-boards` entry, with its `rows`, stays with its own item.
- **Lamps.** `night-light-rendering` takes this item through `register(owner)`. The handle has `replace`, `patch` and `dispose`. The church is not a campus room, so without these records its interior has no light value for the game's perception code.
- **Sound.** `audio-system` takes the music through `register` and the room through `profile`, whose `decay` is the 0.9 seconds.
- **Damage.** Give `damage-model` each part through `registerPart`, with key, owner, kind, profile and source. Use the `glass` kind and profile for panes.
- **Other systems.** Use `game-clock` for local time, `navigation` for routes and `interaction-arbitration` for choices.

There is no church model, service or saved value to delete. `campus.json` has no building within 60 m of the site. The changed old behaviour is limited to this row's hours, entrance and public zone. The shared files touched are the register builder, its generated files and tests, the sign owner list and the door family files named above. Every existing door must keep its present stock and size.

The house at 156 and the car park have their own owners. The map leaves about 0.2 m between church and house, while the aerial shows a clear gap. The house owner should correct that. Do not move the church. Report an overlap by source ID.

### Hooks for dependents

None of these functions exists today. Milestone 1 delivers `serviceAt`, `nextServices` and `isOpen` for the calendar. Milestone 4 delivers `rooms`, `places` and `focus`. Milestone 5 delivers `requestVisit`, `setDanger` and `subscribe`. Milestone 6 delivers `reserve`, `claimRoom` and `decorate`. An unknown room, place, focus or subscription kind throws a `RangeError` that names it.

- `serviceAt(instant)` and `nextServices(instant, count)` return ID, name, start, end, room and evidence state. The count is 1 to 50.
- `isOpen(instant)` combines the calendar, phase and accepted phone visits.
- `requestVisit(owner, start, end)` returns an accepted visit or a reason for refusal.
- `rooms(use)` returns public, staff and closed rooms with step-free status.
- `places()` returns 54 seats and 12 standing places with stable IDs, poses and routes. `reserve(place, owner)` returns a release function.
- `focus(name)` gives poses for `table`, `candles-left`, `candles-right`, `lectern`, `royal-doors` and `landing`.
- `claimRoom(owner, start, end)` serves weddings, funerals and special events. It refuses overlap with a service's full open period.
- `decorate(owner, start, end)` offers four floor sockets beside the steps. It keeps every aisle clear and returns a release function.
- `subscribe(listener)` reports service, door, light and phase changes with a revision. A failed listener is reported and does not stop the others. Listeners run in the item's next `update`, not inside the clock's own notice, and a listener must only record the change and return.
- `setDanger(owner, on)` starts and ends the panic state. An owner that repeats a call changes nothing.

`worship-and-congregations` is the direct dependent. It owns attendance, clergy, standing, candle lighting and people outside afterwards. This item adds no temporary crowd. `social-religious-services`, `social-weddings`, `social-funerals` and `event-easter` can use the same hooks.

## Coverage

There is one church and one variant.

| Wishlist words | Delivered by |
| --- | --- |
| Domed | Milestone 2, the eight-sided gold onion, drum, ball and cross |
| Ukrainian Orthodox church | Milestone 4, the icon screen and furnishings, and milestone 5, the parish calendar |
| 154 King Street North | Milestone 1, corrected record, door and site frame |
| Between Uptown and Laurier | Milestone 3, the King and Noecker corner approach |

Milestone 6 finishes the coverage. Its report lists the tower void, basement and east strip as closed, and names every inferred value.

## Art direction

Two things must read in silhouette: one bright gold onion on a modest brown brick building, and the lopsided corner with the tower left, the broad gable right and the stair in front.

| Surface | sRGB start | Note |
| --- | --- | --- |
| Brick | #70483A | brown-red, with darker and lighter single bricks |
| Dark arch brick and sills | #373039 | nearly black purple |
| Pale base and stair | #AAA69D | worn concrete |
| Nave roof | #59645F | green-grey asphalt shingles |
| Frieze and drum | #D8C783 | cream-yellow paint |
| Blue-grey panels and drum eave | #8198A6 | matte paint |
| Onion | #B87918 | satin gold metal, warmer on worn seams |
| Tower cross | #363D45 | dark metal |
| Stone wall | #A29A90 | many thin grey and tan stones |
| Screen wall | #D9B75B | warm cream-yellow |
| Carved frames | #A98343 | painted gold, not mirror metal |
| Carpet | #344F7D | mottled blue |
| Ceiling | #C9C9C5 | plain grey-white |
| Pews and tables | #80532E | varnished medium wood |
| Board | #218BB5 | blue with yellow raised letters |

I chose these colours by eye from photographs in different light. Adjust them on the material library's reference board.

Brick courses are 67 mm. Mortar is darker than the brick on the tower. Put wear on the lowest stair edges, door handles, carpet aisle and wall cap. The dome has fine vertical seams and soft uneven reflections. It has no jewels or scale pattern.

Model carved borders, grapevines, royal doors and frames with real depth. Paint original icons that keep the subjects, poses, placement and colour balance seen in the pictures, and paste no photograph or copied icon. A reader of Ukrainian should check the board text, and a person familiar with Orthodox icon screens the order. If nobody is available, use the printed parish name exactly and report the check as pending.

The onion outline, cross bars, tower gables and window bars must survive at the lowest detail level. Compare the brick and glass with the matching entries in the approved `art-reference-set`. If they are absent, use the pipeline's `campus-bench` calibration and report the visual comparison as pending.

## Milestones

```json
[
  {
    "title": "Record the church, its calendar and a review scene",
    "goal": "Correct the entrance, site frame and dated service hours, then show plain massing of the nave, tower, dome and stair in a safe review scene."
  },
  {
    "title": "Build the brick church and gold dome",
    "goal": "Finish every exterior face, window, roof, drum, onion and cross with separate parts, collision, three detail levels and photograph fits."
  },
  {
    "title": "Build the corner stair, stone wall and notice board",
    "goal": "Finish the two-flight approach, landing, railings, sloping garden, stacked-stone wall and bilingual board so the player can walk to the door."
  },
  {
    "title": "Build the entry, nave and icon screen",
    "goal": "Finish the visible interior with 54 seats, 12 standing places, carved screen, royal doors and furnishings, and record the basement search."
  },
  {
    "title": "Run the church on the parish calendar",
    "goal": "Connect the front door, royal doors, lamps, candles, music, phone visits, damage and safe exits to the game time."
  },
  {
    "title": "Open the hooks and finish the site",
    "goal": "Pass reservation, detail, performance, reload and full coverage checks with every closed room and inferred value reported."
  }
]
```

## Acceptance checks

I worked these checks out from code, map data and still photographs. I have not run any of them. The church, its commands and its review scene do not exist yet.

**Review scene.** The capture harness rejects poses outside the playable world. Milestone 1 registers a `st-sophia-ukrainian-orthodox` capture adapter with a `site` readiness gate. It moves the frame origin to open grass at (−780, −400), an offset of (−2256.88, −230.52), without rotation. `mask()` in `src/things/exterior-door-family/qa.ts` is private, needs a nearby campus building and lowers terrain only within about 9 m. Write a separate mask here with the same save-and-restore pattern. It replaces `physics.height` and `physics.walls`, applies this spec's levels, and moves the player onto the stage. It hides grass, props, field markings and the 10 mapped trees inside 80 m. No campus building is that close; the nearest is 150 m away. Restore everything on release.

S is the stage height of the corner sidewalk. Real terrain bodies stay in place under the stage, and `floorAt()` uses the higher surface. Set S to the highest real ground within 40 m of the origin plus 0.05 m, and record it.

A capture take accepts only keyboard, mouse, wheel, look and touch inputs. It cannot call a function or reload the page, so the adapter reads these fields before the take: `royalDoors`, `frontDoor`, `snowDepthM`, `wetness`, `leakTest`, `detail` (`full` or `selected`) and `schedule`, a list of ticks with `load`, `unload`, `hold` or `release`. Reject an unknown field or action with an error. A field works from the milestone whose check first uses it.

**Page script.** Checks that need a running clock, a function call, a reload or a true frame time use `tools/things/st-sophia-ukrainian-orthodox/qa.mjs`. It opens the game with `?qa`, as `tools/things/player-controller/check.mjs` does, and shows the same scene. Milestone 1 delivers it with `walk.stSophia`, published in `src/main.ts` beside `walk.clockQA`. That object carries the scene controls and each hook once its milestone delivers it. To set a running clock, the script calls `walk.clockQA.live()` and then the returned service's `skip` to the start instant. `walk.clockQA.pin` sets a fixed instant instead, and a pinned clock does not advance. Because `skip` only goes forward, answer the page's `/conditions` request with a `clock` ten minutes before the first start, and require the skip to return `complete`. The script waits on the clock service's own time, not on frame counts.

If streamed terrain later covers the site, repeat outside views at the true position.

**Fields.** Unless a check changes them, use Chrome at 960 by 540, pixel ratio 1, seed 17, sky `Clear`, zero wind and `when` `2026-10-04T10:15:00-04:00`, a Sunday. Wait for `game`, `fonts`, `terrain`, `pose` and the site gate. `when` accepts whole minutes only. A take that names seconds pins the instant with the `game-clock` fixture. Fixed cameras always have a 56° vertical field and take yaw and pitch, not a target. Positive pitch looks down. The harness replaces `performance.now`, so frame times use the page script.

| Pose | (e, s) | x | Height | z | Direction |
| --- | --- | --- | --- | --- | --- |
| P1, King Street sidewalk | (−11.5, 9.5) | −788.55 | feet at S | −387.78 | yaw −0.6061, pitch −0.30 |
| P2, wide corner | (−34, 20) | −807.44 | S + 12 | −371.66 | yaw −0.7564, pitch 0.1542 |
| P3, wide rear | (30, −26) | −758.01 | S + 14 | −433.05 | yaw 2.5545, pitch 0.2229 |
| P4, nave | (0, 5.9) | −778.43 | feet at S + 2.145 | −394.31 | yaw 0.2696, pitch 0 |
| P5, side windows | (−9, −5) | −790.01 | feet at S | −402.42 | yaw −1.3012, pitch −0.25 |
| P6, west front | (−22, −1) | −801.47 | S + 4 | −395.10 | yaw −1.3012, pitch 0 |
| P7, south front | (0, 27) | −772.81 | S + 5 | −373.97 | yaw 0.2696, pitch 0 |
| P8, notice board | (−10.18, 3.09) | −788.99 | S + 2.55 | −394.31 | yaw −1.4548, pitch 0 |
| Start | (−8, 13.6) | −784.09 | feet at S | −384.76 | yaw 0.2696, pitch 0 |

P1, P4, P5 and Start use the normal player camera. The others are fixed cameras. P2 aims at (−780.96, S + 6, −399.73) and P3 at (−780, S + 5, −400). P8 faces the board squarely from 2.0 m. From P1 the board is 6.9 m away and 62° off square, where one letter is under 2 pixels wide, so P1 cannot test its text.

1. **Milestone 1, record.** Query the item in the register. Expect one building, one host and one door. The true door point must be within 0.02 m of (1471.92, −161.73), and 17.99 m from the old first point, within 0.02 m. The door must be marked inferred. `approaches` must give `accessible: null`.
2. **Milestone 1, hours.** Pass each instant to the register's `status(id, service, t)` and to `isOpen`, without moving the clock. Both must agree. On Sunday 4 October, expect closed at 08:59, open at 09:00 and 12:14, and closed at 12:15. On Saturday 3 October, expect closed at 11:45, closed at 16:29, open at 16:30 and closed at 18:45. On Monday 5 October, expect closed at 11:00. On Saturday 19 December, expect open at 14:00. On 24 December, expect open at 16:30 and closed at 19:45. On 26 December, expect closed at 17:00. On 1 January, expect closed at 10:29, open at 10:30 and closed at 13:15.
3. **Milestone 1, massing.** Capture P1, P2 and P3 with plain shapes. Require one straight ridge, one tower at the King and Noecker corner, one dome and no cross gable. In the page script, load and release the scene twice. Ground, walls and hidden objects must match their first state after each release.
4. **Milestone 2, exterior.** Capture P1, P2, P3, P5, P6 and P7. Require four west nave windows and two narrow windows above an off-centre arched door in P6, three south windows in P7, and one single-bulb eight-sided dome in P2, P3, P6 and P7. The second small bulb must be absent. Compare each view with its source pictures. Every control point must fit within 0.5 m in its wall plane, or the report must show the revised dimensions.
5. **Milestone 2, joints and contact.** Place a camera 0.30 m from the tower and nave joint at (e, s) = (−5.2, 2.9), 1.6 m above grade, x −784.24, z −395.82, yaw −2.872, pitch 0. In the page script, trace a 0.30 m radius capsule around all outside walls. Require no gap, doubled wall, flicker or path through brick. Repeat P2, P3 and P6 at 23:00 on 14 June 2026, after dark, with `leakTest` on. That field fills the nave, tower and drum with pure white light and covers the window panes with black. Compare with the same frames with the field off. No pixel may differ by more than 1 of 255.
6. **Milestone 3, approach.** At Start, hold forward for 234 ticks at 60 ticks a second, then release for 1 second. The route is 13.6 − 6.15 = 7.45 m. At 1.93 m/s with the controller's start and stop response, that is 7.45 ÷ 1.93 + 1/12 − 1/18 = 3.89 seconds, or 233 ticks, rounded up to an even number. The player must stand within 0.25 m of s = 6.15 with feet at S + 2.145, within 0.02 m, without jumping. This shows that all thirteen risers were climbed. If the stairs slow the player, record the distance and correct the tick count once. Then use a `look` input to face yaw −1.3012, which must point at the door. Capture Start, P1, P2 and P8. No railing may cross the route. Both names on the board must be readable in P8, with no phone number.
7. **Milestone 3, stair edge cases.** Repeat check 6 with `snowDepthM` 0.10 and then with `wetness` 1. These fields replace the weather layer's values for this item only. Snow must follow each tread with no floating sheet. Walk into each railing, the stone wall and the north end of the landing for 2 seconds. The player must stop and must not pass or fall through. Measure 13 risers of 0.165 m and 11 treads of 0.30 m.
8. **Milestone 4, room.** Capture P4 with `royalDoors` forced closed, then open. Add a wide fixed view from (0, 6.6), x −778.24, z −393.64, 1.6 m above the floor, with yaw 0.2696 and pitch 0. At 960 by 540 its 56° vertical field is 87° wide, which covers 20 m at the screen wall 10.8 m away. Add a rear view from (0, −1.9), x −780.51, z −401.83, at the same height, with yaw −2.8720 and pitch 0. Require eight tall figures, six oval door icons, eighteen small screen-wall icons, two vents, three chandeliers, three steps and the open central floor. The rear view must show no loft, organ or unsourced hall door.
9. **Milestone 4, movement and loading.** Count 54 unique seats and 12 standing places. Seat centres must be at least 0.50 m apart. No standing place may lie within 0.30 m of a pew, wall, lectern or the entry opening. In the page script, with `frontDoor` forced open, move a 0.30 m radius body from the landing through the entry, around the central table and back. Require no trap. Confirm that the east door has a solid body and no handle action, and that the basement windows and tower void offer no opening. In a capture take, use `schedule` to hold the room at tick 60, unload the site at tick 360 and release at tick 660. The hold stops inside this item's loader after the file has arrived, because the harness waits for every open fetch and a stalled file would hang the take. No late room may appear by tick 900. The report must list every basement search.
10. **Milestone 5, Sunday door.** Use the page script with a running clock on 4 October. Stand on the landing at (−8.0, 6.15), with x −786.07, z −391.94 and yaw −1.3012. The open leaf reaches e = −7.65 and the body reaches −7.70, so the leaf clears it. Skip to 08:59:50. A pull at 08:59:55 is refused with a rattle. The same pull at 09:00:05 opens the door. In a second run, stand inside at (−5.9, 6.15), with x −784.05, z −392.50 and yaw 1.8404, and skip to 12:14:50. At 12:15:05 the lamps are at half and the inside handle opens the door. At 12:16:05 the lamps are off. In a third run from the outside place, with the door left shut, a pull at 12:15:05 is refused. Also capture P1, P2 and P4 with the instant pinned at 09:00:05 as the player and wide views.
11. **Milestone 5, services and light.** Pin the instant with the `game-clock` fixture in a separate take for each time below. At P4 on 4 October, the royal doors are closed at 09:59:55, fully open at 10:00:02 and closed again by 11:30:02. Candles are lit at 09:30 and out at 11:45. Capture P2 and P4 at 17:30 on 24 December, and P2 at 20:30. Coloured windows are lit at 17:30 and dark at 20:30. In the page script, run the clock from 09:59:55 to 10:00:05 and require one smooth 2.0 second turn of each leaf. The item's list of registered sounds must hold no bell or organ.
12. **Milestone 5, visits and damage.** Use the page script and start at noon on Tuesday 6 October. Then request a visit from 14:00 to 14:30 and require acceptance. The church is closed at 13:59, open at 14:00 and locked at 14:30. Requests for 12:30 to 13:00, 17:45 to 18:15 and 14:10 to 14:40 are refused. In a second run from noon, request the visit again. Break the upper left pane of the west window at s = −0.6 through a test producer bound to `damage-model`. Wait until `save-state` reports both records durable, then reload the page in the same browser profile, with the `/conditions` clock at 12:05. Require the same single hole and no change to other panes. The accepted visit must also remain once. Reload again with the clock at 14:31, and require no visit.
13. **Milestone 6, ownership.** Use the page script. Reserve seat 1 with owner A and then owner B. B is refused until A releases it. Claim the room from 12:00 to 13:00 on Sunday 4 October and require refusal, because the open period ends at 12:15. Claim 13:00 to 14:00 and require acceptance. In a separate run at 12:20, when the church is locked, reserve three places and call `setDanger('check', true)`. All places must clear, a new reservation must be refused, and the front door must open from both sides. After `setDanger('check', false)`, the outside must be locked again once the door shuts.
14. **Milestones 2, 3, 4, 5 and 6, detail comparison.** Milestone 2 uses P1, P2, P3 and P5. Milestone 3 repeats P1 and P2. Milestone 4 repeats P2, P4 and P5. Milestones 5 and 6 repeat P1 to P5. In every milestone, also view the dome with fixed cameras at S + 1.6 from (−74, 5.45), x −849.88, z −375.03, pitch −0.1363, and from (−160, 5.45), x −932.77, z −352.12, pitch −0.0608. Both use yaw −1.3012 and aim at (−5.49, 5.45), S + 11. The map data has no building, prop or street within 15 m of these sight lines outside the cleared circle, and one tree 14.7 m to the side. Set `detail` to `full` and then to `selected`, with fixed light and exposure. Coverage must be identical, and each colour channel may differ by at most 1 of 255 at every pixel. A level that fails is not selected at that distance.
15. **Milestones 2, 3, 4, 5 and 6, performance.** Read each delivered group from the pipeline's cost report and a frozen render. Require the budget table. In Milestone 6, require at most 208,000 triangles, 84 draws and 54.526272 MB with every group at level 0. Report shadows, reflections and shared environment separately. In the page script, room preparation may take at most 4 ms in one frame. This limit is chosen and not timed. Record 60 seconds at P2 and P4 on Ralph, with the site unloaded and then loaded, and report the difference in median frame time. No baseline exists today, so the unloaded run is the baseline. The loaded view must pass the shared `performance-budget` limit for that device.
16. **Milestone 6, final coverage.** Record one walk from Start to the central table, around the nave, out the door and along the west wall to P5. Capture P1 to P5. The church stays solid and has one record. The report lists the tower void, basement and east strip as closed unless new evidence opened the basement. It also lists every inferred value. Two clean builds must give identical manifests.

A milestone is complete only when every check that names it passes.

## Out of scope

- Congregation, priest, choir bodies, conversations and conduct during worship belong to `worship-and-congregations` and `social-religious-services`.
- Wedding, funeral and Easter stories belong to `social-weddings`, `social-funerals` and `event-easter`.
- Weekly message changes on the board belong to `church-and-school-letter-boards`.
- The house at 156, the apartment towers at 158 and the car park surface belong to their building and street items.
- The spruces, garden plants, street wires and street lights belong to planting and street furniture items.
- Extending the playable world and its terrain to the site belongs to the world streaming and terrain items.
