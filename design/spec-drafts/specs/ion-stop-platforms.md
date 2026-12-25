# ION stop platforms and their fittings

## Summary

Every ION stop in Waterloo and Kitchener stands in its real place, built from one shared kit. The kit has a raised deck, glass canopy, tall tiled wall with the stop's name, glass waiting room, benches, ticket machine, card readers, live train boards, yellow edges with dark door tiles, ramps and railings. There are 22 platforms at 19 stops: ten islands between two tracks and twelve platforms with one track. The two platforms the game draws today, at University of Waterloo and Laurier – Waterloo Park, are rebuilt from the kit and keep their seats, boards and card taps. Parts can break and be replaced, and one broken cabinet darkens a whole stop.

## References

| Source and date | What it shows | Take from it |
|---|---|---|
| [City of Waterloo aerial](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44), spring 2026, 0.10 m pixels | Ten platforms from Conestoga to Allen | Wall, canopy, strips, door tiles and fittings |
| [City of Kitchener aerial](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer), 2026, CC BY-NC-ND | Twelve platforms from Grand River Hospital to Fairway | The same. Private reference only, never shipped |
| [OpenStreetMap](https://www.openstreetmap.org/way/744253497), data of 31 May 2026, ODbL | 22 platform outlines, lengths and numbers | Axes, ends and directions |
| [Region of Waterloo, Stage 2 ION report, section 4](https://www.regionofwaterloo.ca/media/zaypxkjg/stage-2-ion-final-epr_section-4_access.pdf), pages 36–37 | Platforms 65 m long, 3.5 m wide for one direction and 4.5 to 6.0 m for two | Checks the widths below |
| [Commons, ION stations in Kitchener](https://commons.wikimedia.org/wiki/Category:Ion_rapid_transit_stations_in_Kitchener) and [in Waterloo](https://commons.wikimedia.org/wiki/Category:Ion_rapid_transit_stations_in_Waterloo), 30 March 2019, CC BY-SA 2.0 | Every kind of fitting and all 19 walls, some partly hidden | Shapes, tiles and signs. Colours are by eye |
| Wikipedia station pages, read 24 December 2026, such as [Allen](https://en.wikipedia.org/wiki/Allen_station_(Waterloo)) and [Fairway](https://en.wikipedia.org/wiki/Fairway_station) | Wall materials, ways in, platform numbers | Materials, emergency exits, numbering |
| [GRT, riding ION](https://www.grt.ca/ion), read 24 December 2026 | Doors stop at the black sections. Every stop has an emergency call box | Door tiles, blue boxes |
| [CTV, 5 May 2015](https://www.ctvnews.ca/kitchener/article/public-gets-first-look-at-designs-of-19-rapid-transit-stations/) | Four-metre walls of glass, stone or ceramic, with tiles replaced one at a time | How walls get repaired |
| [Ontario lidar terrain model](https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/Ontario_DTM_LidarDerived/ImageServer), sampled every 5 m along each platform and track | Heights and slopes of all 22 platforms | Deck heights outside today's map |

In the repository, read `src/rail-line.ts`, `src/stations.ts`, `src/park-ion.ts`, `src/park-crossings.ts`, `src/rail-bed.ts` and `tests/stations.test.mjs`. Photo numbers below are part of the Commons file names. Keep no photo or aerial in the game or its public files.

I measured the platforms from the four dark door tiles of each track in the 2026 aerials. The train's door spacing fits all 22, and the two old platforms come out within 0.3 m of the game's values.

## Player experience

**Seeing a stop.** From two blocks away a tall coloured wall stands above a low, transparent roof. White letters spell the stop's name.

**Arriving.** The player crosses the street, walks up a short ramp past a silver card reader and steps under the glass beside the wall. The view opens along one line of columns, benches, a glass room, a blue emergency box, the ticket machine and a map.

**Waiting.** An amber board over the edge says how many minutes are left. When the train comes, its doors open exactly at the dark tiles and its floor is level with the deck.

**Downtown Kitchener.** At Kitchener City Hall, Victoria Park, Queen and Central the platform is part of the sidewalk, and passers-by walk along behind the columns. At Frederick a full-length glass screen on a low concrete wall keeps riders apart from the traffic behind them.

**At night.** Light comes from under the beam and from three posts beyond the canopy. The wall's two lamps and the blue box glow.

**After trouble.** A cracked tile stays cracked until somebody replaces it. If somebody wrecks the steel cabinet, the boards, ticket machine and canopy lights of that stop go dark.

**Good and bad.** In a good version a local rider names each stop from one picture. In a bad version every stop is one model with a new name.

## Behaviour and numbers

### One frame for every platform

Each platform has its own frame. The origin is the middle of the coloured wall, on the column line, at deck height. `d` is metres from the wall along the canopy, and `e` is metres to the right when facing along `d`. **The train always stops with its middle at d = +8.5.** At the two platforms drawn today keep their exact values, 8.568 and 8.434.

Positions are metres east and south, heights use the game's 330 m base, and yaw 0 faces north. "Slope" is the rise along `d`. "Track" is the side with rails when facing along `d`. "Outline" comes from OpenStreetMap and includes approach walks.

```text
id, east, south, yaw along d, deck height, slope %, track, outline in d
conestoga-w, 1001.23, −3147.41, −2.8067, 16.40, −1.01, left, −17.3 to 62.1
conestoga-e, 1012.82, −3151.75, −2.7976, 16.40, −0.99, right, −17.2 to 62.2
northfield, −107.88, −3046.30, −2.7215, 8.58, −0.24, both, −16.5 to 65.6
research, −254.13, −1267.77, 0.0552, 12.86, +0.87, both, −19.2 to 67.8
university, 53.23, −380.13, −2.5262, 6.14, −0.15, both, −14.6 to 64.0
laurier, 595.17, 111.72, −2.2407, 0.43, −0.99, both, −14.5 to 66.9
public-square, 1562.22, 646.79, 1.7482, −6.96, −0.29, right, −8.7 to 56.4
willis, 1494.91, 851.21, −2.6083, −4.72, +1.72, right (buses left), −20.7 to 68.0
allen, 1893.61, 1113.85, −2.2472, −2.05, +1.60, both, −40.4 to 94.1
hospital, 2445.39, 1422.42, 1.1470, 10.03, −2.16, both, −14.2 to 71.1
central-s, 3486.17, 1889.91, 1.1604, −0.66, −1.56, right, −8.0 to 56.6
central-n, 3495.84, 1867.89, 1.1540, −0.67, −1.56, left, −7.9 to 57.0
city-hall, 4121.80, 1995.19, −2.0753, 7.18, +1.39, right, −8.9 to 55.6
victoria-park, 3929.64, 2211.73, 1.1614, −2.67, +0.40, right, −7.3 to 57.0
frederick, 4412.54, 2283.41, −0.4442, 5.62, +1.67, left, −19.8 to 60.5
queen, 4231.70, 2365.33, −1.9942, 4.58, +1.49, left, −8.5 to 56.0
market, 4705.96, 2620.16, −2.1624, 0.63, −0.39, both, −17.7 to 74.8
borden, 5414.53, 3073.02, 1.2681, −9.74, −1.55, both, −11.0 to 68.8
mill, 5172.68, 4027.27, −2.4235, −5.28, −1.97, both, −22.3 to 67.0
block-line, 6401.93, 5259.94, 0.7102, −6.38, +1.95, both, −22.6 to 65.9
fairway-1, 8085.48, 5307.77, −1.3447, −3.66, +1.50, left, −24.8 to 64.0
fairway-2, 8082.72, 5295.97, −1.3431, −3.68, +1.51, right, −24.6 to 64.0
```

The measured error is about 0.3 m along `d` and 0.2 m across. Heights outside today's map are the lidar height of the track bed plus 0.50 m. That holds beside the stopped trains at both old platforms: beds 5.63 and −0.16 m, decks 6.13 and 0.35 m. Accept 0.15 m until the track owner supplies exact rails.

The two old decks have no slab in the collision data. `Plan.floor` in `src/layout.ts` asks `stationAt`, which reads the shared `platforms` array, so a new width moves the floor and both drawings together.

**Rails win.** When a track item supplies a rail pose, move the platform sideways and up to fit it, and keep `d` and the yaw. Report a move above 0.5 m sideways or 0.15 m up as `misfit` in the audit.

### Deck, edge and ramps

| Part | Value | Source |
|---|---|---|
| Deck above rail top | 0.305 m, along the whole level part | Today's. The train floor is at 0.31 m |
| Edge to track centre | 1.400 m | Chosen. The train's sill is at 1.325 m, so the gap is 0.075 m, inside the 0.10 m that `ion-light-rail-vehicles` allows for wheels |
| Island width | 4.676 m between edges | Two half-widths of 2.338 m. The aerials average 4.70 m on nine islands |
| Allen and Willis Way widths | 4.24 m and 3.84 m | Strips 3.55 and 3.15 m apart, plus 0.69 m |
| Width with one track | 3.50 m, but Frederick 3.65 m and Fairway 2 6.0 m | Region report, aerials |
| Column line to track edge | 2.338 m on islands, 2.65 m on platforms with one track | Today's game. Mean of five in the aerials, each within 0.35 m |
| Level part | d −6.65 to +54.1, but +56.9 at Laurier – Waterloo Park | Today's |
| Ramps | 6.395 m long at each end, rising 0.378 m from 0.073 m below rail top | Today's |
| Ends without ramps | At Public Square, Central, City Hall, Victoria Park and Queen the deck is level over its whole outline | Chosen. These outlines are only about 64 m long |
| Island tips | Narrow to a half-width of 1.820 m over the last 5.443 m, then a round end of that radius | Today's. The wider deck must narrow by 0.518 m, not 0.477 m, or a 0.041 m step appears |

A ramp rises 0.378 / 6.395 = 5.9%. With the steepest track slope, 2.16% at Grand River Hospital, that is 8.1%, below the 1 in 12 limit of 8.3%.

Today's half-width of 2.297 m leaves 3.738 − 2.297 = 1.441 m to the track centre and a gap of 0.116 m beside the new train. Widen both decks by 0.041 m a side, in `width` of `src/rail-line.ts`. The present test, with today's train half-width of 1.316 m, then reads 0.084 m and still passes its range of 0.066 to 0.17 m.

The deck is broom-finished concrete with joints every 1.917 m. The yellow strip runs from 0.028 to 0.661 m from the edge, over the full length between the ramp feet. A dark tile replaces the strip at each doorway. The tiles are centred at 8.5 ± 12.511 and 8.5 ± 5.161, so at d −4.011, 3.339, 13.661 and 21.011. Each is as long as the door opening plus 0.198 m a side: 1.079 + 0.396 = 1.475 m for the outer two and 1.516 + 0.396 = 1.912 m for the inner two.

No column, sign, bin, bench or snow bank may stand between a tile and 1.5 m into the deck, chosen so that a wheelchair can turn. The glass room, d 5.85 to 11.95, fits between the second tile's end at 4.295 and the third's start at 12.705.

### Where the fittings stand

The order is the same at every stop but Laurier. Unless noted or corrected below, these values are in the game today. The aerials agree within 0.5 m for everything outside the roof, except at the stops listed below.

| d (m) | Fitting | Size (m) and place |
|---:|---|---|
| −7.07 and 51.85 | Card readers | 1.49 high, at the top of each ramp, facing people who come in |
| 0 | Coloured wall | 5.03 long, 4.72 high, 0.47 thick at the base |
| −0.39 | Bench against the wall | 2.245 long, e 0.498, on the long-wing side |
| −4.678, 2.879, 6.038, 11.648, 15.43, 19.098, 22.183 | Seven round columns | 0.27 across, 2.84 high. The third stands 0.591 off the line, on the short-wing side |
| 4.51 and 44.10 | Waste bins | 0.69 × 0.53 × 1.10 |
| 5.35 and 13.20 | Train boards | 1.217 × 0.281 × 0.167, centre 2.628 above the deck, across the platform |
| 8.90 | Glass room, d 5.85 to 11.95 | 6.10 long in five panes, 1.61 wide, 2.65 high. One side screen 0.40 wide, at the wall end on the short-wing side, as today, but none on platforms with one track, where it would pass the deck's edge |
| 8.095 | Bench in the glass room | 2.71 long, e 0.502, on the short-wing side |
| 15.43 | Blue emergency box | 0.24 × 0.68 × 0.16, centre 1.255 high, both faces of the fifth column |
| 16.10 | Ticket machine | 0.87 × 0.51 × 2.17 |
| 17.25 and 31.87 | Map and poster boards | 1.34 wide, 2.31 high |
| 18.42 | Plain locked grey case, new to the game | 0.87 × 0.51 × 2.17, chosen to match the machine |
| 24.61 | Steel cabinet, locked, five doors | 3.18 × 1.06 × 2.26 |
| 29.96, 38.14, 47.14 | Light posts | 3.57 high |
| 39.73 | Open bench | 2.31 long |
| 50.9 | Plastic grit bin with a sloped lid | 1.2 × 1.0 × 1.0. New to the game |
| −6.3 and 56.2 | Direction signs and "Stay off tracks" | On the wire poles, 2.5 above the deck. At City Hall use 55.2 and at Queen 55.6, chosen, because their decks end at 55.6 and 56.0 |

**Three things to correct at today's stops,** from photos 33631992418 and 46593193475. Photos of Central and Block Line agree.

1. The ticket machine is past the emergency box, not before it at d 14.226 as today. The machine, map board and grey case fill the space between the fifth and sixth columns. At Laurier the order is reversed, with the case at 16.10 and the machine at 18.42.
2. The glass room holds the third and fourth columns, at 6.038 and 11.648, inside its ends. Today's runs from 5.635 to 10.555 in four panes.
3. The fifth column at University of Waterloo is near d 15.1, not 16.075. Use 15.43, as at Laurier.

The new positions may be wrong by 0.4 m. The three bodies between the columns need 0.87 + 1.34 + 0.87 = 3.08 m, and 19.098 − 15.43 − 0.27 = 3.40 m is free. The machine faces e > 0 on islands, but e < 0 at Laurier, and the track on platforms with one track.

Boards hang over the edge at e −1.217 for d 5.35 and e +1.217 for d 13.20 on islands. A platform with one track has one board, at d 5.35 over its track side.

**Canopy.** The beam runs from d −4.824 to 23.155. Its underside is about 2.7 m up. A wing is a row of glass panes from 0.33 to 1.769 m out from the beam, tilted up 0.133 m for each metre, so water runs to a gutter in the beam. The long wing covers d −4.777 to 19.564 with 20 panes. The short wing covers 2.532 to 22.327 with 16.

- **Islands and Willis Way** have a long wing on one side and a short wing on the other. The long wing is on the left at Northfield, University of Waterloo, Willis Way, Kitchener Market and Mill, and on the right at Research and Technology, Laurier – Waterloo Park, Grand River Hospital, Borden and Block Line. Allen was in shadow, so mark its left side `inferred`.
- **The other eleven** have one wing on the track side only, from d −4.777 to 22.327, with 22 panes.

The roof glass carries a white printed pattern. It is a maze of short bars near the beam and thins outward to small rectangles, then nothing (photos 32566213907 and 33631777198).

### The nineteen walls

Each wall is five by five tiles, 0.988 m wide and 0.918 m high, in a grey aluminium frame on a concrete base, with a round fixing near each corner. Rows run from the top. Letters run in the direction of `d`, so the wall's street end comes first. X is the window, always in columns 3 and 4 of the lowest two rows. Both faces have the same colour at the same place.

| Stop | Material | Rows, top to bottom | Photo or basis |
|---|---|---|---|
| Conestoga | Ceramic | RRRRR/DOOOL/DDDDL/DYXXL/DYXXL | 32566461217, 32566462617 |
| Northfield | Stone, wavy brown | All N | 40542788083 |
| Research and Technology | Ceramic | All red | 40542697203 |
| University of Waterloo | Glass | WGNWK/NWGNK/GNWGK/WGXXK/WNXXK | 33631992418. Several tiles differ from the game |
| Laurier – Waterloo Park | Stone, upright grain | All brown | 40542694403 |
| Waterloo Public Square | Glass | LLLLL/LLLWL/DDDWD/DWXXD/DDXXD | 32566208847, 32566210567 |
| Willis Way | Glass | KWKGK/KGKWK/KWKGK/KGXXK/KWXXK | 46784910944 |
| Allen | Glass | WTRRR/TRWTR/TWRWR/RWXXT/TRXXW | 33631815648 shows most of the top row, the three tiles over the window and the white tile beside it. The rest is chosen |
| Grand River Hospital | Ceramic | All hospital blue | 33631819228 |
| Central Station | Glass | EEEEE/BBBBB/VVVVV/BVXXE/VVXXE | 32566229557 |
| Kitchener City Hall | Glass | Bands: M, G, W, M, G, W, heights 0.85, 0.85, 0.40, 0.85, 0.85, 0.79 | 32566176917 |
| Victoria Park | Stone, mottled | All grey-brown | 46593031035 |
| Frederick | Glass | All F | 32566178687 |
| Queen | Ceramic | LLLOO/LLGGO/DDLLO/DDXXO/DDXXO | 33631821058. The third row is partly hidden |
| Kitchener Market | Ceramic | RRRRR/RYOYR/YOYOY/OYXXO/YOXXO | 32566110177 |
| Borden | Ceramic | SSFFP/PSSSF/PPSSS/FPXXS/FFXXS | 47508305411 |
| Mill | Ceramic | WCWCW/GGGGG/WCWCW/WCXXW/WCXXW | 46592922795 |
| Block Line | Ceramic (chosen) | WWWWW/AAAAA/WWWWW/WUXXW/WWXXW | 47508224901. The first and last columns are hidden |
| Fairway | Glass | WWWWW/WWBSS/KKKKK/SBXXW/WWXXW | 32566027317 |

Colours, in sRGB, read by eye from the photos:

- **Conestoga:** R #C6403B, L #6FA9CF, O #E8831F, D #3B4CB3, Y #F0D222.
- **Northfield, Laurier, Victoria Park:** N #94765A, #755C4B, #7D6B5C.
- **University of Waterloo:** W #E1E6D6, G #93A398, N #194553, K #122537, from the game.
- **Research, Hospital, Frederick:** #B5322C, #1E3DB4, F #7FB09C.
- **Public Square:** D #1760AA, L #5E9BC8, W #E6E9E4.
- **Willis Way:** K #14171B, W #ECECE4, G #8B9A86.
- **Allen:** R #A5242D, T #C8A97C, W #E8E6DE.
- **Central:** E #17403F, B #1B53AE, V #171D31.
- **City Hall:** M #BCE2D7, G #7D9C8E, W #ECF0EC.
- **Queen:** O #E67D22, L #7DB0CE, G #A9A9A8, D #2B3AA6.
- **Market:** R #C13A3A, Y #E6C71D, O #EE7919.
- **Borden:** P #A8BF3E, F #4E7921, S #5EA2CE.
- **Mill:** W #E4E6E3, C #B9703F, G #A5A8AA.
- **Block Line:** W #E8E8E5, A #8C86B0, U #45407F.
- **Fairway:** W #E8E9E3, S #6C8187, B #2B71B4, K #15171C.

**Names.** White letters 0.309 m high stand out 0.12 m from the wall on black sides. Split long names as the photos do: University of / Waterloo, Laurier / Waterloo Park, Waterloo / Public Square, Grand River / Hospital, Kitchener / City Hall, Kitchener / Market. Central Station has "Innovation District" below its name in letters 0.15 m high, which is chosen. Keep the name Grand River Hospital, since I found no notice of a new one. Store the name once as data.

**Signs.** The beam carries the stop's name twice on each side, "Fares" and "Information" with small symbols, and at the wall end "To Fairway, Kitchener" or "To Conestoga, Waterloo" with an arrow toward that side's train direction. Today's way-out signs under the roof stay. Other stops name their nearest cross street. Conestoga's signs say Platform 1 on the east side and 2 on the west. Fairway's say 1 on the south side and 2 on the north, with Platform 3 for buses on its back.

### Stops that differ

| Stop | Difference |
|---|---|
| Waterloo Public Square | The back is level with the square, with no rail or curb. One track, on the right |
| Willis Way | Buses stop on the left. Their yellow strip runs d −7.9 to 56.6 and has no dark tiles. The bus lane is about 0.15 m below the deck, chosen as a normal curb |
| Central Station, both sides; Kitchener City Hall | The sidewalk passes behind the columns at deck height. A saw-cut joint, not a step, lies 3.5 m from the edge |
| Kitchener City Hall | Bin at d 43.0, bench at 48.2, grit bin at 52.3. The standard light post and second reader would stand inside the last two, so put them at 45.6 and 53.4, chosen |
| Victoria Park, Queen | A planter bed starts at the back edge. At Victoria Park a path 1.9 m wide crosses it at d 36 |
| Frederick | A clear screen stands on a concrete wall 0.75 m high along the whole back, d −5.8 to 56.5, with posts every 1.4 m. The screen top is 2.65 m above the deck. The coloured wall's road side is plain green glass. Heights are chosen from photos 32566179087 and 33631780158 |
| Fairway 1 | The same screen without the concrete wall, d −8.0 to 31.4 and 36.2 to 57.0, with the gap at the crosswalk. Railing continues to −25.2 and 70 |
| Fairway 2 | 6.0 m wide. The bus side has a plain curb with a yellow line. Fittings stay on the column line |
| Conestoga east | A wall-top railing along the whole back, except where the stairs, ramp and building meet it |
| Block Line | Three short hoop rails at each end, beside the crossings |
| Frederick, Grand River Hospital, Kitchener Market, Borden, Mill | The far end, past d 56, is an emergency exit. A red sign reads "Emergency exit only. Please use the signalized crosswalk at the opposite end." It blocks nobody |

Railings are 1.07 m high with posts every 1.5 m, chosen. `railings-and-handrails` owns their final model. Each stop has one steel cabinet. Of the paired platforms, `conestoga-w`, `central-n` and `fairway-2` have it. Grit bins are blue, except yellow at `central-n` and brown at `fairway-2`.

### What the fittings do

- **Train boards.** They show the platform number and the next two trains in that direction, in amber. `departures` in `src/park-crossings.ts` paints them now on both faces, from `Transit.tick`, within 121 m. Keep its minutes, "Due", "Boarding", "Departing" and end-of-service text. A stop unknown to `Transit` shows only the platform number and the time.
- **Card readers.** The tap action, its place, its green light and its sound stay in `src/park-ion.ts` and `src/life.ts`. It is offered only to a player holding a WatCard. This item supplies the model and position.
- **Ticket machine.** The screen is lit with a still "Touch to start" picture. Buying comes with `transit-fare-machines-and-validators`.
- **Emergency box.** Its blue light burns at all hours. Pressing it belongs to `emergency-help-phones`.
- **Benches.** Three seats each, through `Activity.seat`, as now.
- **Lights.** Two lamps under the beam, at d 4.46 and 17.26, have a range of 9.9 m and a strength of 0.858. Each post has 12.3 m and 0.797. At all 22 platforms that is 22 × 5 = 110 lights. The two wall lamps are glowing faces, not light sources. All go on by `night-light-rendering`'s gate.
- **Roof.** The panes stop rain and snow. `Shelter` in `src/shelter.ts` already draws everything under `site.group`. Put the new roof there, or add its group to `atmosphere.roof.groups`, and refresh the roof map after a swap. It otherwise waits for the camera to move 13 m.

### Waiting places

Each doorway has four standing places, two on each side of its tile, 0.35 and 0.95 m past the tile's end and 1.0 m from the edge. These distances are chosen to leave the doorway free and to keep everyone behind the yellow strip. That gives 16 places for each track side. A place that overlaps a solid fitting moves back by up to 0.4 m or is dropped. This item only lists places. Nothing sends residents there today.

`src/crowd.ts` keeps one resident standing at d −2.099, e 1.421 on both old platforms, 0.24 m from the place at d −2.32. Move that resident onto the place and count it as taken. `src/paths.ts` sends walkers along both sides at e −1.652 and 1.626, so waiting people stand in their way. Milestone 2 must try that in the game.

### Breaking and repair

Register these parts with `damage-model`. All start at 100 condition points.

| Part | Profile | One 20-point punch takes | At 0 |
|---|---|---:|---|
| Glass wall tile, room pane, roof pane, screen pane | `laminated` | 20 × 5 / 2 = 50 | It breaks. Room panes and screens fall as small cubes. Wall tiles and roof panes go white with cracks and stay in place |
| Ceramic or stone tile | `masonry` | 20 / 4 = 5 | The tile falls off and shows grey backing board |
| Bin, reader, board, map board, light post, machine | `metal` | 20 / 2 = 10 | It leans or goes dark and stops working |
| Steel cabinet | `metal` | 10 | The stop loses power |
| Grit bin | `plastic` | 20 | The lid comes off |
| Wall frame, columns, beam, deck | `steel` or `masonry` | 5 | They bend or crack. The roof never falls |

The glass room is `laminated` because `tempered` would lose 100 points to a single punch. Breaking glass with a bare hand costs the player 5 health, as it does everywhere. Columns stop cars.

No punch can damage today's plain `Bounds.box` walls. In milestone 3 give each part its own fixed body in `physics.bodies` and map a hit to its part through `model.locate`, as `DoorMaterials` in `src/things/exterior-door-family/damage.ts` does, and pass every other hit to the earlier `locate`. Do not set `placement` on a barrier: the damage world would register it again as wooden furniture. A broken pane loses its body, so that the opening is passable. Wall tiles and roof panes keep theirs.

`registerPart` throws if a saved part returns with another profile, kind or owner. So never change those after milestone 3, and catch and log a refused part.

**No power.** When the cabinet reaches 0, both platforms of the stop lose their boards, beam lamps, ticket machines and reader lights within one frame, through this item's own flags. Post lights and the blue box keep working. That is chosen, because no source says what the cabinet feeds. A dark reader offers no tap. `Life.offer` has no such test today, so add a `dark` flag to the reader's point. Power returns when the cabinet is repaired to 100.

Tiles, panes and fittings are replaced one at a time through `beginRepair`, `advanceRepair` and `finishRepair`, with `replacement` and `clear` set for a part at 0. `clear` refuses while somebody stands in the opening. These calls cannot run inside a damage listener, so queue them. Job and city service items decide who repairs parts and when.

## States and edge cases

- **Loading.** A stop belongs to the page that holds its origin. At the two old stops, today's platform stays until every part of the new one is ready. Then drawing, collision and lights change in one step.
- **Late or failed load.** After 45 s, chosen to match world streaming's own limit, keep the old platform, send `stopFailed` once and offer `retry`. At a stop that has no old version, show the deck, walls and columns as plain boxes at the right size and keep them solid. `setup` never waits for a file or throws because of one. The provider's `stage` never rejects either, because that would fail the whole area and the player's trip. Ignore a result that arrives with an old revision.
- **Player on a deck during the change.** Old and new use the same floor. Only the glass room, fifth column, machine, map board and grey case take new ground. Wait until nobody stands within 0.30 m of those, then swap. After 10 s swap anyway and move them to the nearest free place. Both limits are chosen.
- **Player sitting or tapping.** Seats and readers keep their places. If the player is using one, delay the swap until they stop.
- **Train at the platform.** The swap also waits up to 10 s for a train to leave.
- **Falling off.** The edge is open. A person who steps off lands on the track bed about 0.5 m below. That is more than the controller's 0.2 m step, so they walk back to a ramp.
- **Rain and snow.** Snow lies on the roof glass and on the open part of the deck, not under the roof. Clearing belongs to `snow-clearing-fleet`.
- **Closed line and city power cut.** Outside service hours the lights stay on. A city power cut, through `setPower`, turns off everything the cabinet feeds.
- **Long names and French.** Real signs keep their lettering. A name that does not fit shrinks to 80%, then uses two lines.
- **Crowds.** With all 16 places taken on one side, people stand under the roof, then on the open deck.
- **Save and load.** This item saves nothing itself. Broken parts are saved by `damage-model` under their fitting IDs. After a reload the stop reads them, and so its power, before it becomes visible.
- **Page removal and shutdown.** Cancel a running load and leave no collision. On shutdown, return the old drawing, collision and lights of the two old stops, remove everything new, and start clean.

## Interfaces

Put code in `src/things/ion-stop-platforms/`, Blender sources, the register and audit in `tools/things/ion-stop-platforms/`, and exports in `public/assets/things/ion-stop-platforms/`. In milestone 1 require `world-streaming`, `placement-data`, `material-library`, `level-of-detail`, `sign-face-generator`, `night-light-rendering`, `surface-weather-layer` and `localized-text-system`. Add `damage-model` in milestone 3. All have code today. Requiring an ID without code would stop the game from starting, and so would an error in `setup`. `world-streaming` and `night-light-rendering` can also give no service, and `ctx.get` then throws. Catch that and keep today's platforms.

Keep the register as a plain module, `register.ts`, with no loading. `stationSeating` and `stationBenches` run while `CampusProps` and `Crowd` are built, before any feature starts.

### Provides

`ctx.get('ion-stop-platforms')` offers these calls. Reads return copies, or null for an unknown ID.

- `stops()` lists the 19 stops with name, city and platform IDs. `platform(id)` gives the frame, slope, track sides, edge, numbers, public and emergency ends, evidence and revision.
- `world(id, d, e)` and `local(x, z)` convert between the city and a platform frame. `deck(id, d)` gives the height.
- `doors(id, side)` gives the four tile centres, lengths and facing. `places(id, side)` gives the waiting places.
- `fittings(filter)` lists parts by stop, kind and state. IDs read `borden/reader-1`.
- `socket(fitting, name)` gives a place and direction. Readers have `tap`, `lamp` and `stand`, machines `screen`, `tap`, `slot` and `stand`, emergency boxes `press`, `speaker` and `stand`, boards `face-1` and `face-2`, benches `seat-1` to `seat-3`, bins `drop`, grit bins `lid`, cabinets `door-1` to `door-5` and `lock`, and map boards `poster-1` and `poster-2`. Each canopy has `speaker-1` and `speaker-2`, beside its lamps, chosen.
- `setDisplay(fitting, owner, rows)` hands a board or machine screen to one owner. `null` gives it back. A second owner or an unknown kind of fitting is refused with a reason.
- `setPower(stop, owner, on)` records a power cut. Power is on only when every owner says so.
- `adopt(fitting, owner)` lets another item draw and handle one fitting. This item then removes its own model, collision, seat and light, and restores them when the owner lets go.
- `ready(id)`, `retry(id)`, `coverage()` and `stats()`.
- `observe(filter, fn)` sends `stopReady`, `stopFailed`, `partChanged`, `powerChanged` and `placeChanged`, after the change is complete. A listener that throws is logged and does not stop the others.

### Uses

- **`ion-track-and-overhead-wires`** has no spec yet. This item needs three hooks from it: `railPose(track, s)` with centre, top height, direction and grade; the positions of wire poles that stand on a deck; and the wire height, so that canopies stay clear. Until it ships, use `Track.sample` and `wireSupports` in `src/rail-line.ts` inside today's map and the table above elsewhere. `src/rail-bed.ts` draws the poles at the two old stops, at d −6.3 and 56.2. Do not draw them again.
- **`ion-light-rail-vehicles`** has a spec and no code. Until it ships, take doors from `cars` in `src/light-rail.ts`. Then read its four doorway centres, sill and floor. Give its `platform(unit, { stop, side, height, edge })` call the deck height and an edge distance of 1.400 m. The train owner decides when doors open.
- **`ion-dedicated-corridor`**, also without code, will own the bed, fence and closed ground up to the platform outline. The deck is `public`.
- **World streaming.** Register one provider, `ion-stop-platforms`, in layer `props`. **Placement data.** Register the families `stops` and `fittings`. They hold the audit's evidence and load later, so the frames come from `register.ts`.
- **Material library.** There is no stone or ceramic family. Use `concrete`, `metals`, `glass` and `plastics`, and register `ion-tile-ceramic` and `ion-tactile` under `plastics`, `ion-tile-glass` and `ion-roof-print` under `glass`, and `ion-tile-stone` under `concrete` with `registerFinish`. Release them on shutdown and bind once for each mesh.
- **Sign faces.** Submit the fixed signs as catalogue entries. Until an entry exists, use `letters` and `gfx.poster.sign`, as today.
- **Night lights, weather and text.** Use `register('ion-stop-platforms').replace` for lights. Today `station()` adds five fittings to `gfx.air`, which cannot be removed and which the light owner copies under keys that start with `air/`. Give the new lamps those same keys. An explicit record then replaces the copy, where a new key would add a second lamp. Take snow and wetness from `surface-weather-layer`, and use existing rows such as `display.transit.header`.
- **Damage model.** Use `bindOwner`, `registerPart`, `subscribe`, `applyBatch` and the repair calls, each with the part's current revision. `breakable-street-props` takes over loose pieces once it has code. Until then loose pieces vanish after 20 s, chosen.

### Items that depend on this one

- **The 19 `ion-station-…` items** own everything around the platform and must not redraw the kit.
- **`ion-stop-furniture`** overlaps this item, which owns all geometry, places, collision and states. That item decides, through `adopt`, sockets and `places`, how residents use the furniture and what the boards and maps say. It adds no second bench or canopy.
- **`transit-fare-machines-and-validators`** takes machines and readers with `adopt` or `setDisplay`.
- **`public-address-announcements`** uses the speaker sockets, and **`job-ion-operator`** the stop mark at d 8.5, doorways and platform sides.

`security-cameras` mounts pods on the light posts and canopies. The kit keeps today's seven pods on each platform until that item has code. `billboards-and-transit-ads` fills `poster` sockets, and `transit-passenger-information` feeds boards.

### Who decides

- The rail decides height and edge, and the train's doorway centres the door tiles. Where an observed tile differs by more than 0.20 m, the audit reports it.
- An observed place beats today's layout, and today's layout beats a chosen value.
- An adopting owner decides a fitting's use, and this item its place.
- The damage owner decides condition, and this item what that switches off.

### Replacing today's code

- `src/site.ts` calls `station(phy, gfx, s, undefined, glass)` for collision, lights and glass, and `this.add` for the drawing. The panes go into one glass mesh shared with the bus terminal and other places, so give each station its own. Then wrap all of it so that it can be undone: `addOwned` for the drawing and a private `Bounds` list, as `railPage` in `src/things/world-streaming/rail.ts` does.
- Keep `src/stations.ts` as the fallback until the last milestone, then delete its drawing functions. Keep the exports `stationBenches` and `stationSeating` and fill them from `register.ts` in milestone 1.
- Keep `platforms`, `stationAt` and `Track` in `src/rail-line.ts` with the same fields. Change only the half-width.
- Every export of `src/park-ion.ts`, and `departures` and `nextArrivals` in `src/park-crossings.ts`, stay. The new reader lamp uses the same `validator.light` field.
- These files import from `rail-line`, `stations` or `park-ion` and must keep working: `ring-station`, `park-crossings`, `buildings`, `bus-interior`, `site`, `shift`, `districts`, `grass`, `physics`, `rail-bed`, `layout`, `terminal`, `crowd`, `buses`, `ion`, `streets`, `picnic-view`, `paths`, `light-rail`, `park`, `terminal-models`, `terminal-plan`, `transit`, `graphics` and `things/junction-control-and-signal-timing/trains.ts`. In `tools` they are `rail-grade`, `streets-detail`, `streets-trees`, `stations-photos`, `terminal-photos`, `stations-verify`, `terminal-map`, `map`, `city-map` and `things/ground-surfaces/corrections`.
- `tools/stations-verify.mjs` and `tools/stations-photos.mjs` call `station` directly to find roof heights and board cases, and `tests/stations.test.mjs` imports both. `tools/world/findings/contributor-shade-1/control.mjs` calls it too. Before the last milestone deletes `station`, point all three at the kit.
- `src/crowd.ts` places three seated riders on each platform with `stationBenches`, and one standing rider. Keep all four.
- Keep these twelve test files passing. In `tests`: `stations`, `transit`, `park-transit`, `ion-crossing`, `ion-shift`, `waste-stations`, `terminal`, `travel`, `streets-uptown`, `streets-trees` and `fleet-route`. In `tools/things/junction-control-and-signal-timing`: `rail.test.mjs`. `transit` needs a clear lane 0.578 m wide at e −1.689 and 1.555 along each whole platform.
- Add `stopQA` to the `walk` object in `src/main.ts`, for local `?qa` pages only, and a capture fixture with `registerCapture('ion-stop-platforms', …)`.

## Coverage

- 19 stops and 22 platforms, from OpenStreetMap: 10 islands and 12 with one track. That is 10 × 2 + 12 = 32 track sides.
- 32 × 4 = 128 door tiles, 32 train boards and 32 × 16 = 512 waiting places before any are dropped.
- 22 each of coloured walls, glass rooms, emergency boxes, machines, grey cases and grit bins.
- 11 × 2 + 11 = 33 canopy wings with 11 × 36 + 11 × 22 = 638 roof panes.
- 66 benches with 198 seats, and 66 light posts.
- 44 each of readers, map boards, waste bins and direction signs.
- 19 cabinets, one for each stop.

The aerials cannot see under a roof or into deep shadow. A fitting there is `observed` only where a photo shows it. Otherwise it takes the standard `d` and is `inferred`. Every record has a source, a date and one of `observed`, `drawn` and `inferred`.

Only `university` and `laurier` lie inside today's playable area, a circle of 1,300 m that reaches 220 m further to the south-east (`insideWorld` in `src/geo.ts`). World streaming refuses any other place. The other 20 platforms appear when the map grows to them. Until then a player cannot visit them, and they are built and checked in the test scene below. Only wear varies, seeded by the fitting ID.

## Art direction

**Silhouette.** A thin dark line of roof, seven slim columns and one tall coloured slab at the end.

**Roof and beam.** Columns are round and mid grey, #7D8387, with tapered brackets that curve upward. Two round tubes under the glass are held by small dark clamps. The beam is dark grey, #2B3036, with white lettering. Roof glass is blue-green, #7FA3A6, and 60% clear, chosen by eye. The white print stays sharp from below.

**Walls.** Glass tiles have a deep gloss, a visible green edge and reflections of the street. Ceramic tiles are satin with thin joints. Stone has a real grain: upright at Laurier, wavy at Northfield and mottled at Victoria Park.

**Deck.** Pale concrete, #B3B2AB, darker at the drip line of the roof and round the bins. The strip is #E6A91D with domes 5 mm high at 60 mm spacing, chosen. Door tiles are #353B3D with the same domes.

**Metal.** Bins, cabinet and reader posts are brushed stainless steel. The machine is grey with a yellow card slot. The blue of the emergency box is #1357AC.

**Wear.** Rust at the base of some walls, salt lines, gum, scratched reader posts and faded yellow at the door tiles.

**Text.** All names, numbers and directions are legible from 6 m. Posters are original.

**Destruction.** Each tile, pane, bin, reader, board and door is its own part with a back face and an edge.

**Reference to render beside it.** The `bench` in the art reference set, and today's University of Waterloo platform as the shape control.

### Kit models and budgets

In the asset pipeline's classes the canopy is a `section`, limited to 32,000 triangles and 16 draws. All others are a `prop`, limited to 8,000 and 8, because every fitting is over 0.5 m in one direction.

Full-detail triangles for one platform, with copies:

- 24,000 for the canopy with two wings, 8,000 for the wall with its name and 3,000 for the deck, strip and tiles, made from the register.
- 4,000 each for the glass room and ticket machine, 3,000 for the cabinet, 1,000 for the emergency box, 800 for the grit bin and 400 for the grey case.
- 3 × 2,000 for benches and 3 × 1,500 for light posts.
- 2 × 1,000 for map boards, 2 × 1,000 for waste bins, 2 × 1,500 for readers, 2 × 400 for train boards and 2 × 600 for direction signs.

**One platform is 67,700 triangles.** The second level has a quarter of this, 16,925, and the third a sixteenth, 4,231. Long screens at Frederick and Fairway add at most 6,000. The nearest platforms of different stops, Queen and Frederick, have walls 199 m and ends 149 m apart. The worst ground view is two platforms at full detail and two at the second level: 2 × 67,700 + 2 × 16,925 = 169,250 triangles. All 22 from the air cost 93,082.

One platform uses at most 20 colour draws at full detail, 10 at the second level and 5 at the third. The ground view then costs 60. Copies of one model at one level share an instanced draw.

All stops share one 2,048-pixel set of three maps and one 1,024-pixel set for prints and signs. The asset pipeline loads PNG, so the graphics card holds four bytes a pixel. With mipmaps that is 3 × 22.37 + 3 × 5.59 = 83.89 MB. As BC7, which only the material library's arrays use today, they would take 20.97 MB. A new wall costs no texture, because a tile's colour is data. A train board is a 512 × 116 canvas of 237,568 bytes. Keep at most eight alive, 1.90 MB, and redraw one only when its text changes. The total is 85.79 MB.

These limits are chosen, apart from the pipeline's own, and not measured or timed. Milestone 1 must first record what today's platform costs.

**Reduced detail.** Use a lower level only where no colour channel differs by more than 1 of 255 at any pixel. Never fade between levels. `level-of-detail` picks a lower level only when a proof given with it accepts the view, so without proofs everything stays at full detail.

## Milestones

```json
[
  {"title":"Rebuild University of Waterloo from the new kit","goal":"Make the register, kit models and test controls, and replace the drawn island at University of Waterloo in one step, with its seats, boards, readers, lights and collision still working, a 1.400 m edge and today's platform kept if a file is late or missing."},
  {"title":"Rebuild Laurier – Waterloo Park and make both work at night and in winter","goal":"Add the stone wall, mirrored wings, grit bins, direction signs, waiting places, night lighting, rain shelter and snow, so that both stops in today's map are finished."},
  {"title":"Let stops break, lose power and be repaired","goal":"Make every tile, pane and fitting damageable and repairable, and let a wrecked cabinet darken its stop, with the state kept across a reload."},
  {"title":"Build the platforms with one track in Uptown Waterloo","goal":"Add a test scene, for test pages only, for stops outside today's map. Use it to build Waterloo Public Square with its open back and Willis Way with trains on one side and buses on the other."},
  {"title":"Build the curbside platforms of downtown Kitchener","goal":"Build Central Station's two sides, Kitchener City Hall, Victoria Park, Queen and Frederick in the test scene, with a clear way past for people who are not riding."},
  {"title":"Build the other eight islands","goal":"Build Northfield, Research and Technology, Allen, Grand River Hospital, Kitchener Market, Borden, Mill and Block Line in the test scene with their own walls, slopes, widths and emergency ends."},
  {"title":"Build both ends of the line and finish the coverage","goal":"Build the four platforms at Conestoga and Fairway, hand all 22 platforms to world streaming, which shows the two inside today's map, and pass the audit, failure, detail and performance checks."}
]
```

## Acceptance checks

### Common setup

Nothing named `stopQA` exists today. The numbers come from code, aerials and lidar. No check has been run, and nobody has looked through these cameras.

Use 960 × 540, seed 713, sky Clear and 1 pm on 6 October 2026, unless a check says otherwise. There are two kinds of run.

- **Harness cases** make pictures at the two real stops: `node tools/things/capture-harness/run.mjs record FILE --case ID --out DIR`, with one JSON file for each case. Set `when` to `2026-10-06T13:00:00-04:00`, `seed` to 713 and `sky` to `Clear`. Changing `Date.now` alone does not set the time. `wait` holds `game`, `fonts`, `terrain`, `pose` and `ion-stop-platforms/ready`. A case is data and cannot call page functions, so list `stopQA` calls under `fixtures` for this item's fixture to make. The harness stops on a failed request or a reload.
- **Page runs** cover test scenes, failed files, reloads and timing. `tools/things/ion-stop-platforms/page.mjs`, new in milestone 1, opens an ordinary `?qa` page with `playwright-core`. It answers `/conditions` with the clock value for `when`, as `run.mjs` does, and sets the sky with `walk.waterloo.set`. It waits for `walk.things.ready` and `walk.materialQA.settled()`, calls `walk.freeze()`, and checks that `await walk.go(x, z, yaw, pitch)` is true. For each second it calls `walk.update(1 / 60)` 60 times, then `walk.render()`.

`walk.stopQA` grows with the milestones:

- **Milestone 1:** `enable(on)` switches between the old and new platform. `probe(id, d, e)` gives the deck height, edge distance, part and light at a point. `hold(id)`, `release(id)`, `fail(id)` and `advance(seconds)` control loading and this item's own 45 s clock. `level(n)` forces a detail level. `train(id, side)` puts one of `Transit`'s trains at the platform, stopped with open doors, and hides the others. `boards(id, rows)` fixes the board text.
- **Milestone 2:** `crowd(id, n)` hides the residents there and puts n at the first n waiting places, with fixed bodies. Use a desktop, where the game shows at most 43 residents. A phone shows 26.
- **Milestone 3:** `strike(fitting, points)` sends one request through `applyBatch`, and `repair(fitting)` books, works and finishes a repair.
- **Milestone 4:** `open(id)`, `go(x, z, yaw, pitch)` and `close()`.

**The test scene.** Nothing today can show a place outside the map. `open` hides the city and builds the stop in the same scene, 120 m above the map, shifted by whole 256 m pages into the playable area. The floor is 160 × 80 m, at track height with the table's slope, with rails, stand-in poles and train. A strip 8 m wide behind the platform, at deck height, is coloured as its square, sidewalk, planter or road. Ground and deck are fixed bodies in `physics.bodies`, because `floorAt` in the player controller can stand people on those, while `Plan.floor` knows only the real map. `go` takes the real positions below, applies the shift and calls the player's `teleport`, since `walk.go` looks for the city's ground. Sizes and height are chosen. Milestone 4 must first show that the player can walk there with a normal camera.

Poses ending in WIDE or ROAD give a fixed camera with a 56° vertical field. The others give the player's feet, with the chase camera. A positive pitch looks down: 0.06 for feet, 0.3652 for UW-WIDE and LWP-WIDE and 0.4089 for the other cameras. In Node, the University and Laurier feet are free, outdoors and on the deck in today's collision data.

```text
pose, east, height, south, yaw
UW-RAMP, 46.57, 5.973, −387.30, −2.5262
UW-SHELTER, 63.88, 6.108, −362.55, 0.6154
UW-WIDE, 34.71, 20.12, −347.43, −0.9554
LWP-RAMP, 586.75, 0.345, 106.72, −2.2407
LWP-SHELTER, 610.33, 0.227, 125.59, 0.9009
LWP-WIDE, 628.82, 14.27, 95.00, 2.4717
SQUARE-WALK, 1569.92, −6.94, 644.39, 1.7482
SQUARE-WIDE, 1541.17, 6.99, 620.08, −2.9642
WILLIS-WALK, 1489.98, −4.94, 844.83, −2.6083
WILLIS-WIDE, 1477.21, 9.56, 880.24, −1.0375
HALL-WALK, 4114.32, 7.06, 1992.19, −2.0753
HALL-BACK, 4152.83, 7.68, 2013.46, 1.0663
HALL-WIDE, 4121.31, 21.40, 2029.18, −0.5045
FREDERICK-WIDE, 4392.32, 19.89, 2256.07, −2.0149
FREDERICK-ROAD, 4446.50, 19.89, 2281.85, 1.1266
MARKET-WALK, 4698.76, 0.58, 2616.52, −2.1624
HOSPITAL-WALK, 2453.09, 10.12, 1424.80, 1.1470
MILL-WIDE, 5160.61, 8.41, 4059.06, −0.8527
CONESTOGA-WALK, 1009.18, 16.40, −3158.94, −2.7976
CONESTOGA-WIDE, 989.97, 30.24, −3126.56, −1.2268
FAIRWAY-WALK, 8075.15, −3.88, 5298.75, −1.3431
FAIRWAY-WIDE, 8105.08, 10.56, 5321.58, 0.2277
```

Set the feet on the finished deck if its height differs. If a roof or tree hides the subject, move a wide camera up to 5 m along its line of sight and note it.

### Checks

1. **Milestone 1, player view.** Use UW-RAMP. The player stands on the ramp 9.7 m before the wall. The card reader is 9.7 − 7.07 = 2.63 m ahead. Beyond it are the wire pole, the narrow end of the coloured wall, a line of columns and the roof, whose left wing starts before the wall and right wing after it. From UW-SHELTER, toward the wall, come the grey case, map board, ticket machine, blue box and glass room, in that order. Nothing is doubled.

2. **Milestone 1, wide view.** Use UW-WIDE with the old and then the new platform. `probe` puts the benches, boards, posts, cabinet and six columns within 0.05 m of today's values in `src/stations.ts`. The fifth column, second beam lamp, ticket machine, map board and glass room are at their corrected places. The new roof is clear glass with a white pattern, dense at the beam, with 20 panes on the long wing and 16 on the short one. The wall has 21 tiles and a window. The third and fourth tiles of its top row are dark teal and white.

3. **Milestone 1, doors and gap.** Call `train('university', side)` for both sides. The four door centres stand at d −3.943, 3.407, 13.729 and 21.079, which is 0.068 more than above, because the train's middle is at 8.568. Each lies within 0.20 m of its dark tile's centre. `probe` gives the deck 6.126 m high beside the train's middle: 5.688 + 0.00149 × 16.164 + 0.414. The edge is 1.400 ± 0.010 m from the track centre along the train. No column or fitting stands within 1.5 m of the edge at a tile.

4. **Milestone 1, edge case.** In a page run call `enable(false)`, `hold('university')` and `enable(true)`. After `advance(44.9)` the old platform still stands and there is no event. After `advance(0.2)` expect one `stopFailed`. Sit in the glass room, then call `release` and `retry`. The old platform stays until the player stands up. Then everything changes in one frame, with one `stopReady`. There are nine seats, two readers, five lights in the light owner's list and no doubled part. The bus terminal's glass is unchanged. Take out the WatCard and tap at the reader at d −7.07. The green light and sound are as before.

5. **Milestone 2, player view.** Use LWP-RAMP and LWP-SHELTER. The wall is brown stone with an upright grain. The long wing is on the right, the opposite of University of Waterloo. `probe` gives a deck that falls 0.0099 × 10 = 0.10 m over 10 m. The blue grit bin stands at d 50.9. The ticket machine is beside the sixth column and faces the short wing.

6. **Milestone 2, wide view at night and in snow.** Use LWP-WIDE with `when` at 21:00, and again at 13:00 with `sky` Snow, whose preset depth in `environment-state` is at most 0.05 m. At night the roof glows from below, three posts light the open deck, the boards are amber and the wall lamps glow. `probe` gives light above 0 on the deck under each lamp. Today each post lamp is stopped by its own collision box, as `security-cameras` found in the code. Until the light owner mends that, list the three posts and do not fail this check. With snow, the roof and open deck are white and the deck under the roof is bare.

7. **Milestone 2, edge case.** Set `sky` Rain. Stand at d 8, e 1.2 at both stops. No drop is drawn between the glass and the player, and drops fall at d 40. Call `crowd(id, 32)`. All 32 people stand behind the yellow strip, none inside a fitting and none in front of a dark tile. Call `train` and move a body 0.3 m in radius from each door along the edge to the nearest ramp. It touches nobody: 1.0 − 0.25 = 0.75 m is free outside a waiting person 0.25 m in radius.

8. **Milestone 3, player view.** Stand 0.8 m from the glass room at University of Waterloo, facing its long side, and punch twice. After the first punch the pane has 100 − 50 = 50 points and shows cracks. After the second it falls as small cubes, the player loses 5 health and the opening is passable. The other panes are whole.

9. **Milestone 3, wide view.** Use UW-WIDE at 21:00. Call `strike` on the cabinet with 200 points. It loses 200 / 2 = 100 and breaks. In the next frame both boards, the beam lamps, the machine screen and the reader lights are off, and no tap is offered. The posts and blue box stay lit, and Laurier – Waterloo Park does not change. There is one `powerChanged`. `repair` brings everything back.

10. **Milestone 3, edge case.** In a page run strike one stone tile at Laurier with 20 points: it has 100 − 5 = 95 and looks marked. Strike it with 200 twice: it loses 50 each time and falls off, and the 20 tiles beside it stay. Call `walk.things.flush()` and reload. The tile is missing in the first visible frame. Repair it and send the same finish request twice. The second gives the first receipt, and the tile returns once.

11. **Milestone 4, player view.** Call `open('public-square')` and use SQUARE-WALK. The track is on the right, and the canopy reaches only over that side. The wall has dark blue, light blue and white glass. Turn left and walk 6 m onto the square: there is no step, rail or invisible wall. `probe` gives a deck 3.50 m wide, with the columns 2.65 m from the edge. The glass room's back stands 2.65 + 0.807 = 3.457 m from the edge, so it stays on the deck.

12. **Milestone 4, wide view.** Call `open('willis')` and use WILLIS-WIDE. Two offset wings cover both edges, 3.84 ± 0.05 m apart. The track side has four dark tiles and the bus side none. The deck rises 1.72 × 60.75 / 100 = 1.04 m between d −6.65 and 54.1, and every column stays upright.

13. **Milestone 4, edge case.** Open and close both stops ten times in turn. The city returns and the player stands where they left. Parts, lights, seats and memory in `stats` return to their first values. Close during a load, and nothing appears afterwards. `open` with an unknown ID returns false.

14. **Milestone 5, player view.** Call `open('city-hall')` and use HALL-WALK and HALL-BACK. The wall shows green and white bands. Walk along the sidewalk behind the columns, at the same height, from d 60 to −12, 4.3 m from the edge, without touching a fitting. The post at 45.6 and reader at 53.4 stand clear of the bench and grit bin.

15. **Milestone 5, wide view.** After `open('frederick')` use FREDERICK-WIDE, from the track side, and FREDERICK-ROAD, from behind. The screen follows the whole platform, 56.5 + 5.8 = 62.3 m, on its low wall. From the road the coloured wall is plain green glass. The far end has the red exit sign. Use HALL-WIDE, then the same view from the track side at `central-s`, `central-n`, `victoria-park` and `queen`. Each has one wing, its own colours, its cabinet or none as listed, and nothing overlapping the sidewalk joint or planter.

16. **Milestone 5, edge case.** At `city-hall`, call `train` and `crowd(id, 16)` together. The game has no wheelchair, so move a body 0.80 m wide from the sidewalk to the second doorway, where the edge gap is 0.075 m. In front of the glass room there is 2.65 − 0.807 − 0.661 = 1.182 m between the glass and the strip. Then ask for 40 people. The extra 24 stand under the roof or on the open deck, not on the yellow strip or the sidewalk's middle 1.5 m.

17. **Milestone 6, player view.** Use MARKET-WALK and HOSPITAL-WALK after opening each stop. The Market wall is red across the top and orange and yellow below. The hospital wall is plain blue, the deck falls 2.16 m in 100 m, and the ramp at the far end is at most 8.1% steep.

18. **Milestone 6, wide view.** Use MILL-WIDE, then the same view, 14 m up and at d 16, e 30, for the other seven islands. Each wall matches its row in the table. Each island has eight dark tiles and two offset wings, with the long one on the listed side. Allen is 4.24 ± 0.05 m wide and the others 4.676 ± 0.05 m.

19. **Milestone 6, edge case.** At `borden`, walk off the far end, past the red sign, down to the ground. Nothing blocks the way. Step off the edge at d 40 onto the track and return by the ramp. At `allen`, strike the cabinet as in check 9 and expect the same result. Then feed a rail pose 0.10 m higher and 0.20 m to one side. The deck, tiles, columns and seats move together. A pose 0.60 m to the side is reported as `misfit`.

20. **Milestone 7, player view.** Use CONESTOGA-WALK and FAIRWAY-WALK. For these stops `open` builds both platforms. The Conestoga pair face each other across the tracks, 12.4 m between their column lines. Their signs say 1 on the east and 2 on the west, and the east one has a railing behind it. Fairway's say 2 on the track side and 3 on the bus side.

21. **Milestone 7, wide view.** Use CONESTOGA-WIDE and FAIRWAY-WIDE. Each pair stands in line, with one cabinet for each stop. Fairway 1 has its screen, with a gap 36.2 − 31.4 = 4.8 m wide at the crosswalk.

22. **Milestone 7, coverage and failure.** Run `tools/things/ion-stop-platforms/audit.mjs`, new in milestone 1 and complete here. It finds 19 stops, 22 platforms, 128 door tiles, 638 roof panes, 198 seats, 32 boards, 44 readers, 66 light posts and 19 cabinets, each with a source, date and evidence label. No two solid parts of a platform overlap. `coverage()` lists 2 platforms inside the map and 20 outside. Then start a page run that aborts this item's files. The game opens and `walk.go` still reaches both stops. They show plain, solid boxes, since the old drawing is gone by then, and send one `stopFailed` each. Restore the files and call `retry`. Everything appears once.

23. **Milestones 1, 2, 3, 4, 5, 6 and 7, reduced detail.** At each pose delivered so far, capture `level(0)`, then the level that `level-of-detail` picks. No colour channel of the 960 × 540 = 518,400 pixels differs by more than 1 of 255. Then move the camera from UW-RAMP's eye to UW-WIDE in 2 s and compare 21 evenly spaced frames in the same way.

24. **Milestones 1, 2, 3, 4, 5, 6 and 7, performance.** The harness replaces `performance.now`, so use a page run. At UW-RAMP, UW-WIDE and LWP-WIDE compare `enable(true)` with `enable(false)`. In milestone 7, whose old drawing is gone, compare with the values saved in milestone 1. Draw 5 frames, then time 20 calls of `walk.render()`, each followed by a one-pixel read. Sorted, the 10th is the median and the 19th the 95th percentile. Take the middle of three runs. The new platform adds at most 0.8 ms to the median and 1.5 ms to the 95th percentile, or 1.5 and 2.5 ms over an empty test scene. All four limits are chosen. Triangles, draws and texture memory stay within the budgets.

25. **Milestones 1, 2, 3, 4, 5, 6 and 7, old behaviour.** The twelve test files named under Interfaces pass. A changed number in a test is accepted only for the wider deck and the three corrections, with the reason beside it.

## Out of scope

- Rails, wires, poles and switches belong to the track and corridor items. Trains and doors belong to `ion-light-rail-vehicles`, and service to `ion-line-operations`.
- Tickets and inspection belong to `transit-fare-machines-and-validators` and `transit-fares-and-inspection`, predictions and announcements to `transit-passenger-information` and `public-address-announcements`.
- Emergency calls belong to `emergency-help-phones`, cameras to `security-cameras`, adverts to `billboards-and-transit-ads` and the artworks to `ion-public-art`.
- Crossings, stairs, approach walks, planters, bus bays, bike racks and buildings belong to the 19 `ion-station-…` items and the items they name.
- ION bus stops beyond Fairway lie outside both cities.
