# THEMUSEUM

## Summary

This item builds THEMUSEUM, the hands-on art and technology museum at 10 King Street West in downtown Kitchener. The building was Goudie's department store until 1988, opened as a children's museum in 2003 and took its present name in 2010. Behind a tall glass front are a high atrium, a toddler area, a shop, science floors, a projection room and a top floor whose exhibition changes. The museum keeps its posted hours, takes school classes and fills up for the TriCon fan convention in May. The outside is measured from lidar and photographs. No floor plan was found, so room positions are marked inferred. The player cannot reach the site today, so the building is proved in a test scene and appears in the city when King Street does.

## References

All pages were opened on 24 December 2026. "Undated" means that the page or file gives no date.

**Outside**

- [Photograph of the front, 19 June 2013](https://commons.wikimedia.org/wiki/File:TheMuseum-10KingStW-Kitchener.JPG): the main reference, for everything on the front and the facade heights below.
- [Photograph of 4 December 2021](https://www.flickr.com/photos/snuffy/51736169095/): letters glowing blue-white at dusk, an exhibition banner and a school bus at the curb.
- [Canadian government lidar, project "ON-Lake_Erie_2018-1m"](https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/ON-Lake_Erie_2018-1m-dsm.tif), catalogue date 8 May 2018, and its [ground file](https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/ON-Lake_Erie_2018-1m-dtm.tif): pavement, main roof, rooftop masses and neighbour roofs.
- [OpenStreetMap way 138594028](https://www.openstreetmap.org/way/138594028), version 5, 10 August 2024: footprint. The [museum node](https://www.openstreetmap.org/node/761250534) gives an older opening week.
- City of Kitchener building outline 2015184, already in `tools/things/kitchener-heritage-districts/Building_Outlines3-1.gz`: three storeys and 4,545.52 m² of gross floor area.

**Inside and use**

- [Visit page](https://themuseum.ca/visit/): opening week, daily shows, timed tickets, one-hour typical visit, adult rule for children under 13, step-free access.
- [About page](https://themuseum.ca/about/): "five levels".
- [Wedding brochure, October 2026](https://themuseum.ca/wp-content/uploads/2026/10/THEMUSEUM_wedding_brochure_oct_2026_digital.pdf) and [rental page](https://themuseum.ca/rent-the-space/): the four-storey Grand Atrium, its photograph and the limit of 400 guests.
- [Education guide, Fall 2026](https://themuseum.ca/wp-content/uploads/2026/09/THEMUSEUM-Education-Brochure-Fall-2026-Digital.pdf): 90 students a day, programme lengths, lunch and coat storage, rockets in the atrium, themed weeks.
- [Makerspace page](https://themuseum.ca/the-underground-studio-makerspace/): lower-level location.
- [KALEIDOSCOPE](https://themuseum.ca/exhibitions/kaleidoscope) and [Leonardo da Vinci](https://themuseum.ca/exhibitions/leonardo-da-vinci/): kinds of exhibit, and 24 September 2026 to 21 February 2027 for the second.
- [Christie press release](https://www.christiedigital.com/press-releases/THEMUSEUM-dives-into-new-permanent-immersive-experience/): EYEPOOL, 800 square feet, 14 projectors, four walls and the floor.
- [Toronto Fun Places](https://www.torontofunplaces.com/component/k2/item/147-the-childrens-museum-in-kitchener), undated: the yellow "Swiss cheese" wall, the round screen, and which exhibits stood on which floor.
- [TriCon 2026](https://themuseum.ca/tricon/): two-day programme, hours, second-floor lounge.
- [Wikipedia](https://en.wikipedia.org/wiki/TheMuseum): 1988, 2003 and 2010.

**Sources that disagree**

- **Floors.** The map and the City say 3. The operator says five levels and a four-storey atrium. Build a basement and four floors, which fit the measured 14.6 m from pavement to roof.
- **Wednesday closing.** The map says 17:00 and the operator 21:00. Use 21:00.

**Never copy.** Do not reproduce the drawn "M" logo, real exhibition art, the Sol LeWitt work named in some listings, real guests' names, or characters from films and games. Use the plain name and original pictures. Do not use the former domain `wrcm.ca`, which now carries casino links.

## Player experience

I come along King Street to a wall of blue-green glass four storeys tall above a pale canopy with silver letters. A yellow bus waits at the curb. I walk through a deep red entry and push open a glass door.

The room beyond the desk is enormous. One wall is yellow and full of round holes, some big enough to sit in. A class counts down from five, and a paper rocket jumps past the third floor and floats down on a little parachute.

I turn a crank and a wooden wing flaps. I close a gate in the water table and the stream changes course. I take off my shoes and walk on a floor of light that ripples from my feet.

It would feel wrong if exhibits were only pictures, if a class appeared from nowhere, or if I could walk in on a Monday.

## Behaviour and numbers

### Site and local frame

Game axes are metres east and south. Game height is the surveyed elevation minus 330 m, the rule in `tools/map.mjs`. The local frame starts at the west end of the front, corner B. `u` runs along King Street to the east and `v` runs into the building:

`east = 4236.14 + 0.88834 u + 0.45919 v`, `south = 2208.53 + 0.45919 u − 0.88834 v`.

The front faces the compass bearing 207°, south-south-west.

- B, front, shared with 36 King Street West: (4236.14, 2208.53), u 0, v 0.
- A, front, shared with 2 King Street West: (4262.16, 2221.98), u 29.29, v 0.
- D, rear: (4281.23, 2185.86), u 29.65, v 40.84.
- C, rear: (4253.17, 2173.50), u −0.96, v 38.94.

The footprint is 1,194.9 m². The City outline is 1,139.9 m² and differs by up to 1.5 m at the corners. Keep the map footprint, because the register's neighbours share its corners.

The pavement rises along the front. Lidar, read 0.5 m in front of the wall, gives 1.30 m at u = 0, 1.41 at 4.7, 1.46 at 10, 1.57 at 14.6, 1.71 at 20, 1.88 at 24 and 2.09 at 28.2.

The museum roof is at 16.2 m. The neighbours' roofs are at 13.0 m on the west and 10.9 m on the east, so 3.2 m of the west wall and 5.3 m of the east wall show above them. 8 Queen Street North hides the rear wall with a roof at 17.3 m. It is not part of the museum.

### Heights and how they were found

A camera was fitted to 27 points in the 2013 photograph, with the 29.29 m front as the scale. The average miss is 4 pixels in 1,920. The fit puts the roof edge about 14.7 m above the pavement, and lidar gives 14.6 m. Facade heights are good to about ±0.3 m. "Measured" means lidar and "derived" means the photograph.

Game heights in metres:

- Inferred floors: basement −2.00, second 5.06 (hidden by the canopy), third 8.58 and fourth 12.10 (each just above a glass joint).
- Derived: ground floor 1.50, canopy 4.43 to 5.70, silver rail 6.90, glass joints 8.20 and 11.90, bottom of the pale top band 15.30.
- Measured: main roof 16.20, flagpole tops 22.50 (between 21.8 and 22.8).
- Measured, purpose inferred: atrium roof light 19.50, east roof plant 19.10, rear lift and stair head 20.60.

If a floor plan appears, change the plan file and rebuild.

### The front

- **Glass wall.** It runs from u = 0.45 to 21.36, in 17 bays of 1.23 m (17 × 1.23 = 20.91 m). Silver mullions, 0.06 m wide and 0.12 m deep (chosen), run the full height. Each bay has five lights, split at 6.90, 8.20, 11.90 and 15.30 m, which makes 85 panes. The top light is pale and frosted. The rest is blue-green and reflects the hotel opposite.
- **Floor edges.** A slab 0.30 m thick with a dark cover stands 0.40 m behind the glass at each floor (chosen).
- **Ribbed panels.** Pale grey panels `#b9b9bb` run from u = 21.36 to 29.05, with silver joints at the heights of the glass joints and at u = 26.55 and 27.85.
- **Banner.** A black banner hangs on two arms at u = 21.45 to 26.50, from 6.85 to 16.80 m. It carries a plain red rectangle, not the real logo, and the white word THEMUSEUM.
- **Edges.** A tan brick pier `#c9ae7b` ends the west side, and a red-brown brick return `#7a4a3c`, 0.24 m wide, the east side. The same bricks cover the side walls above the neighbours.
- **Canopy.** A light grey metal box runs the whole front and stands 1.50 m out (derived, ±0.4 m). Its panels are 1.35 m wide.
- **Letters.** THEMUSEUM in brushed metal, 0.80 m high and 7.70 m long, stands on four brackets on the canopy from u = 3.3 to 11.0. They light blue-white (`#cfe6ff`) from sunset until 23:00 (chosen).
- **Entry.** A recess from u = 1.40 to 8.00 goes 3.00 m into the building. Its walls are terracotta panels `#a4553f` with a welcome sign and six downlights. The pavement slopes from 1.43 m at the front to 1.50 m at the doors, or 1 in 43. The doors are a glazed pair centred at u = 4.70, v = 3.00, with 1.80 m clear. They use the installed `lobby` type, which a hand or push plate opens. Only the 2.0 m `sensor` type opens when somebody walks up.
- **Storefront.** Aluminium glazing over a low tan brick base runs from u = 8.00 to 19.25. Next is the store's glazed door with a small red "10", 0.95 m clear, centred at u = 20.04. A strip window from u = 21.0 to 24.05 sits at 3.65 to 4.30 m, above tan brick.
- **Service door.** A plain grey steel door, 1.00 m clear, is centred at u = 28.24, where the pavement is at 2.07 m.
- **Roof.** Pale gravel with a low metal edge. Three poles stand at u = 8.0, 12.5 and 16.0, v = 4.0, each with a Canadian flag 1.8 × 0.9 m (chosen). `wind-field` moves the flags.

Do not build the 2013 cafe patio, gone by 2015. That the store fills the former cafe is inferred.

### Rooms

The rectangles are clear floor in local metres, with partitions 0.12 m thick. The operator publishes the names in bold. Every position is inferred, but sources put the atrium, toddler area, store and desk on the ground floor, the lounge on the second and the makerspace in the basement.

| Floor | Room | u | v | Access |
| --- | --- | --- | --- | --- |
| 1 | Vestibule | 3.20–6.20 | 3.12–5.90 | Public |
| 1 | **Guest Services** lobby | 0.50–5.90 | 6.02–15.90 | Public |
| 1 | **THESTORE** | 8.12–20.90 | 0.30–5.90 | Store hours |
| 1 | **Grand Atrium** | 6.02–17.90 | 6.02–15.90 | Ticket |
| 1 | **TotSpot** | 18.02–26.90 | 6.02–15.90 | Ticket |
| 1 | Exit ramp | 27.02–28.70 | 6.02–15.90 | Exit |
| 1 | Receiving | 21.02–28.70 | 0.30–5.90 | Staff, exit |
| 1 | Rear gallery, **KALEIDOSCOPE** | 0.50–28.70 | 25.02–37.90 | Ticket |
| 2 | **THELOUNGE** | 0.50–28.70 | 0.30–5.90 | Ticket |
| 2 | Shoe lobby | 18.02–28.70 | 6.02–8.82 | Ticket |
| 2 | **EYEPOOL** | 18.02–28.70 | 8.94–15.90 | Ticket |
| 2 | Rear gallery, **Construction Alley** | 0.50–28.70 | 25.02–37.90 | Ticket |
| 3 | Front gallery with **Watering Hole** | 0.50–28.70 | 0.30–5.90 | Ticket |
| 3 | **StarLab** | 18.02–28.70 | 6.02–15.90 | Ticket |
| 3 | Rear gallery, space and science | 0.50–28.70 | 25.02–37.90 | Ticket |
| 4 | Changing exhibition | as floor 3 | as floor 3 | Ticket |
| B | **Underground Studio** makerspace | 6.02–28.70 | 6.02–15.90 | Programme |
| B | School lunch room | 0.50–20.90 | 25.02–37.90 | School |
| B | Plant | 21.02–28.70 | 25.02–37.90 | Closed |

EYEPOOL's 10.68 × 6.96 = 74.3 m² matches the published 800 square feet.

**Rooms repeated on each floor.** The cross hall is u 0.50–28.70, v 16.02–18.90 (81.2 m²). Behind it, from v = 19.02 to 24.90, stand the west stair (u 0.50–3.70), the lift (u 3.82–6.12, back to v = 21.32), washrooms (u 6.24–10.90), a universal washroom (u 11.02–13.72), a coat room (u 13.84–17.90), a wide passage to the rear gallery (u 18.02–20.90), a staff room (u 21.02–23.90), a second passage 1.36 m wide (u 24.02–25.38) and the east stair (u 25.50–28.70). The coat room is public on the ground floor and in the basement, and a locked store above. In the basement the second passage leads to the plant and is closed. On floors 2 to 4 an open walk, u 0.50–5.90 and v 6.02–15.90, joins the front room to the cross hall beside the atrium.

**The rest.** The spaces behind the lift, on both sides of the vestibule, and in the basement in front of v = 6.02 and west of u = 6.02 are `unknown` in the plan and stay closed. A broken door there shows a blocked store.

**Atrium.** The opening rises through floors 2, 3 and 4 to a roof light whose underside is at 18.90 m, so the clear height is 18.90 − 1.50 = 17.40 m. Glass rails 1.07 m high (the usual Ontario height) with a steel top guard three sides of each upper floor. The fourth side is the yellow wall. Its face stands at u = 17.30, 0.60 m in front of the room partition, so the holes can be real niches 0.55 m deep. On the ground floor the atrium is open to the cross hall between u = 7.5 and 16.5, and to the lobby across the ticket line at u = 5.96. The ticket line is the only way in, because a glass screen at v = 15.96 closes the lobby from the cross hall. A door in that screen releases as an exit.

**Doors.** The vestibule's inner pair is at u = 4.70, v = 5.96. The store opens to the street and has a one-way gate from the atrium at u = 14.0, v = 5.96, for leaving only. TotSpot opens to the cross hall at u = 22.5, with a gate 1.00 m high. The exit ramp joins the cross hall at u = 27.86 and receiving at v = 5.96. The shoe lobby opens to the lounge at u = 23.0, v = 5.96, and to EYEPOOL at u = 21.0, v = 8.88. EYEPOOL has an exit to the cross hall at u = 27.0. StarLab opens to the cross hall at u = 22.0 and to the front gallery at u = 25.0. Both stairs open only to the cross hall, because their rear wall is at the half-way landing, not at a floor. The two passages are the rear gallery's two ways out. The basement studio opens to the cross hall at u = 12.0 and 24.0. The lunch room opens to the wide passage and, at u = 15.9, to the basement coat room, which also opens to the cross hall. Every door is at least 0.90 m clear.

**Stairs.** Each climb has 20 equal risers in two flights of 10: 175, 178, 176 and 176 mm from the basement up, all below the limit of 180 mm. Nine treads of 280 mm make a flight 2.52 m long. With a rear landing of 1.20 m, 5.88 − 2.52 − 1.20 = 2.16 m of floor is left at the cross hall doors. Flights are 1.50 m wide with a gap of 0.20 m, which fills the 3.20 m hall.

**Lift.** One car, 1.60 × 1.70 m with a door 0.95 m clear (chosen), stops at all five floors. The door faces the cross hall. The whole ride is 12.10 − (−2.00) = 14.10 m. At a chosen 0.75 m/s and 0.75 m/s², it takes 14.10 ÷ 0.75 + 1.0 = 19.8 s.

**Exits.** The main doors and the service door lead to King Street. The service door and receiving's floor are at 2.07 m, 0.57 m above the ground floor. The exit ramp climbs this at 1 in 12, so it is 0.57 × 12 = 6.84 m long, and (9.88 − 6.84) ÷ 2 = 1.52 m remains for a landing at each end. The store door is at 1.71 m, 0.21 m above the store floor, and a ramp 0.21 × 12 = 2.52 m long leads west from a landing behind it.

**Structure.** Dark steel columns, 0.30 m across, stand at u = 6.0, 12.0, 18.0 and 24.0 (chosen), but never in a door, passage or stair. Their lowest 1.20 m has a white padded cover, as in the operator's photograph. Ceilings are open, with round ducts. Floors are strip wood in the atrium, lounge and store, and grey sheet elsewhere (chosen).

### Exhibits

Every exhibit has moving parts. Numbers are chosen unless a source is named. Cranks and gates stop within 0.5 s when the user leaves.

| Exhibit | Floor | What happens | Places |
| --- | --- | --- | --- |
| Yellow wall | 1–4 | 60 round holes from 0.15 to 0.90 m across. Twelve on the ground floor are 0.90 m wide and seat one child each. | 12 |
| Round screen | 1 | A disc 6.0 m across, centred at u = 12.0, v = 6.4 and height 8.00 m, with six original films of 60 s. | View |
| Rocket pad | 1 | See the launch below. | 1 |
| Walking piano | 1 | 1.8 m long (published), 13 keys that sound and light under a body. | 4 |
| Water tubes and soft blocks, TotSpot | 1 | Four lit tubes. A button changes the bubbles' colour. | 12 |
| Walk-in kaleidoscope | 1 | A three-sided mirror tunnel 4.0 m long with a turning end picture. | 6 |
| Vortex bridge | 1 | A level bridge 5.0 m long in a painted drum that turns 4 times a minute. | 4 |
| Mirror tower, pattern table | 1 | A dial changes the pattern. The last pattern stays. | 5 |
| Water table | 2 | 4.0 m long (published). Closing one of six gates sends the flow along the next open channel. | 8 |
| Pin walls | 2 | Two sheets of blunt pins that keep the shape of a hand or body until reset. | 4 |
| Construction Alley | 2 | 120 light blocks, a hand crane and a conveyor. | 12 |
| EYEPOOL | 2 | 14 projectors (published) on four walls and the floor. | 25 |
| Ball pit, Watering Hole | 3 | 4.0 × 3.0 m, with balls 0.35 m deep that bodies push aside. | 10 |
| StarLab | 3 | An inflated dome 6.0 m across, its door 1.90 m high. A 25-minute night sky show. | 25 |
| Bed of nails | 3 | 2,000 blunt pins lift the visitor 20 mm. | 1 |
| Launch simulator, infrared booth | 3 | A capsule that tilts up to 15°. A booth that shows body heat in colour. | 2 and 3 |
| Science Stage | 3 | A counter with two demonstrations and three benches. | 30 |
| Changing exhibition | 4 | See the rotation below. | By show |
| Eight work tables, Underground Studio | B | Hand tools, a cutter, a vinyl press and six computers. | 25 |

**Rocket launch.** The apex is 14.0 m above the floor, 18.90 − 15.50 = 3.40 m below the roof light. The launch speed is √(2 × 9.81 × 14.0) = 16.57 m/s and the climb lasts 16.57 ÷ 9.81 = 1.69 s. A parachute then opens at once and the rocket falls at 2.0 m/s for 7.0 s, so the flight takes 8.69 s. The pad is centred at u = 14.0, v = 12.5, in a ring 1.50 m in radius. A launch needs a countdown of 5 s and an empty ring. A body that enters the ring stops the countdown. A falling rocket does no damage.

**EYEPOOL show.** The loop lasts 20 minutes. A walking body starts one ripple every 0.5 s. A ripple grows at 1.0 m/s and fades in 2.0 s. At most 50 exist, and the oldest is removed first. Avoid flashes: nowhere in the building does brightness change three or more times a second.

**Shoes.** EYEPOOL, StarLab and the ball pit are shoe-free, as published. Shoes go on a numbered shelf place and come back on the way out. There are 25 places outside EYEPOOL and 35 outside StarLab and the ball pit together.

### The changing exhibition

The fourth floor always shows one exhibition, or is closed for a change. Each exhibition is one data file and one set of models with the same floor area, doors and power points.

- `machines-of-genius`, until 21 February 2027: ten large wooden machines after Leonardo's own drawings: a flapping wing, aerial screw, giant crossbow, covered cart, self-supporting bridge, odometer, screw pump, gear train, diving suit and mirror room. Four have a crank.
- `deep-lake`, 13 March to 5 September 2027: twelve original displays about the life and wrecks of a Great Lake.
- `paper-city`, 25 September 2027 to 20 February 2028: a walk-through model city of folded card with 16 original pop-up buildings.

The first is a real exhibition. Model it from the public-domain drawings, not from the touring copies. The other two are invented and later repeat: `deep-lake` from the second Saturday of March to the first Sunday of September, and `paper-city` from the last Saturday of September to the third Sunday of February.

Between shows the fourth floor is closed. The lift does not stop there, the stair doors are locked from the stair side, and a notice at the desk names the next opening day.

### Opening hours and tickets

Each interval includes its first minute and excludes its last.

- Monday, Tuesday: closed.
- Wednesday: 10:00–21:00, minutes [600, 1260).
- Thursday, Friday: 10:00–14:00, [600, 840).
- Saturday, Sunday: 10:00–16:00, [600, 960). THESTORE opens only on these days, 11:00–16:00, [660, 960). On other days the desk sells its goods.

**Special days.** The museum is closed on 24 and 25 December. From 26 December to 3 January it opens every day, 10:00–16:00, but closes at 13:00 on 31 December after a children's countdown to noon in the atrium. These come from the 2026 pages and repeat each year (chosen). A special day replaces the posted day completely.

**Tickets.** An adult ticket is $15.00, a child's $11.00 and a family's $40.00, with tax included. These come from an undated listing, so they sit in one data file. A ticket names a day and a start time on the half hour, and lasts until closing. Each half hour has 150 places (chosen: with one-hour visits, two groups and 99 from schools make 399, just under 400). TriCon tickets last all day and have no start time. The last entry is 30 minutes before closing (chosen). The desk refuses a child under 13 without an adult.

**Capacity.** The vestibule, lobby and store need no ticket. The building holds 400 people, the rental page's figure, and rooms have the limits in the exhibit table. The next visitor gets `full`. People leaving are always let out.

**Closing.** Staff announce closing 15 minutes before and at closing, when exhibits stop. The ticketed rooms become private 15 minutes later (chosen).

**Daily shows.** A puppet show runs in TotSpot at 11:00 and the Science Stage at 12:00, each for 20 minutes (chosen). StarLab runs at 14:00 and 14:30. On weekends the makerspace is open 10:30–16:00. A show runs only if the museum is open for its whole length, so StarLab has no public show on Thursday and Friday. On Wednesday from 18:00 to 21:00 the lounge serves drinks to adults and the lights drop to 60%.

### Visitors

The typical number of people inside at the peak is chosen, within the capacity and the published school limit:

- Ordinary Wednesday, Thursday or Friday: 25 public, plus up to 99 from schools, at 11:00.
- Wednesday evening: 60 at 19:30.
- Ordinary weekend: 160 at 13:00.
- 26 December to 3 January and March break: 240 at 13:00.
- TriCon: 320 at 14:00.

The number rises in a straight line from 0 at opening to the peak and falls in a straight line to 0 at closing. On a Wednesday it falls to 15 at 17:30, rises to the evening peak and falls to 0 at 21:00. With visits of 60 minutes, a weekend peak needs 160 ÷ 60 = 2.7 arrivals a minute.

About 70% of public visitors come as families of two to five, 20% as pairs of adults and 10% alone (chosen). A family stays within 8 m, and an adult watches a child at an exhibit. Each visitor takes the nearest free exhibit not yet used, stays 2 to 6 minutes, and rests after four.

### School groups

A school day has one to three classes. Each is 30 students, one teacher and two helpers, so three classes are 99 people. The limit of 90 students is published and the rest is chosen.

- Class 1: makerspace 10:00, lunch room 11:00, rockets in the atrium 11:30, fourth floor 12:30–13:00.
- Class 2: third floor 10:00, first floor 11:00, makerspace 11:30, lunch room 12:30–13:00.
- Class 3: fourth floor 10:00, second floor 11:00, lunch room 11:30, first floor 12:00, third floor 12:30–13:00.

Buses arrive at 09:45, 09:50 and 09:55, and coats go to the basement coat room. The classes are counted in the cross hall at 13:15, 13:20 and 13:25, then board.

The makerspace holds 25, so the halves of a class take 30 minutes each there while the other half uses tables in the basement cross hall. While the fourth floor is closed, classes 1 and 3 use the second floor instead.

School days are Wednesday to Friday during the Ontario school year. In the published themed weeks, 9–12 February, 29 March–2 April, 3–7 May and 10–14 May 2027, classes also come on the Mondays and Tuesdays. The museum is then `event only`: the doors open to the class and stay locked to others. This is inferred, because the visit page says closed.

Before the class leaves, the teacher counts. If a student is missing, the bus waits, and one helper searches the class's rooms in order. `school-field-trips` owns a child who is really lost.

### TriCon

TriCon takes the whole museum for the first full weekend of May. In 2026 it was 2 and 3 May. By the same rule (chosen), 2027 is Saturday 1 and Sunday 2 May. It runs 10:00–17:00.

The main stage follows the 2026 programme:

- Both days: dance 10:30–10:45, guest panel 13:00–14:00, costume parade 15:45–16:15.
- Saturday: children's sword class 10:45–11:15, panel 11:30–12:00, panel on props 14:15–14:45, game show 15:00–15:30.
- Sunday: panels 14:15–14:45 and 15:00–15:30.

On Sunday a make-up class for 25 people runs in the makerspace at 11:00–12:00. All day there are games in the second-floor lounge, as published, and a scavenger hunt. Other places are inferred: the main stage with 150 chairs in the ground floor rear gallery, 24 vendor tables in the cross halls and the second-floor rear gallery, and a costume repair table and photo booth in the atrium. KALEIDOSCOPE is packed away for the weekend.

Vendor tables are 1.83 × 0.76 m and leave routes at least 1.80 m wide for large costumes. The parade has up to 20 people, one every 90 s, which fills 30 minutes. About half of the visitors wear an original costume (chosen): knights, robots, wizards, sailors, space pilots or animals. Prop weapons are foam and do no damage.

Rooms change on Friday after 14:15 and go back on Sunday after 17:15.

### Light, damage and theft

Light is 3,000 K in the lounge and store and 4,000 K at the exhibits (chosen). A room is lit when it is open or in use. After closing, one light in ten stays on.

Every pane, mullion, panel, rail, door, exhibit part, chair and block is its own part. In `damage-model`, ordinary glass loses 5 condition points per damage point, so a pane of 100 breaks at 20. Wood loses 1 per point and `masonry` 1 per 4. One call accepts at most 200 points. An unknown profile becomes `masonry` with only a console warning, so check names first. Register panes and doors with `removable: true`, or they still block after they break.

An exhibit with a broken moving part stops, shows an "Out of order" card and accepts no user. Repair finishes at the first opening at least 24 game hours later (chosen). This item sends the repair job to `damage-model` as `booked`, `working` and `finished`, with `authorizedBy` equal to the part's owner. A part at 0 also needs `replacement` and `clear`. New damage cancels the job, so book it again. Exhibition pieces belong to the museum in `inventory-and-ownership`. A piece small enough to carry can be stolen, and its stand then shows an empty label until the show ends. `visiting-museums-and-galleries` owns thefts and rewards.

## States and edge cases

- **No street, land image or height data at the site yet.** The building is not placed in the live world. The test scene still loads it.
- **Interior fails to load.** The outer doors stay locked, blinds cover the glass, and the outside stays. Retry after 10 s or when the player returns.
- **One exhibition file fails.** The fourth floor stays closed with a "Closed today" notice. The other floors open.
- **This item throws while starting.** The feature host stops every feature and the map. `setup` must catch its own file and data errors and report `failed`.
- **This item throws in `update`.** The host releases it and its dependents, and everything else runs on. Catch each room's errors so that one exhibit cannot remove the building.
- **Player leaves while rooms load.** Cancel the request. Release a late file and never show it.
- **Player inside at closing.** Exits work and exhibits stop. After 15 minutes the ticketed rooms are private.
- **Player passes the ticket line without a ticket.** One call to come back. After 20 s (chosen) the player is a trespasser.
- **Clock jump across a show, a school day or TriCon.** Use only the final time and play no missed events. Set the rooms before they are drawn.
- **Clock jump into a change with the player on the fourth floor.** Keep the old show drawn until the player leaves the floor. Then change it.
- **Two people start one exhibit.** The first keeps it. The second gets `in use`.
- **EYEPOOL or StarLab full.** The door says `full`. The queue leaves 1.10 m clear.
- **Fire alarm.** Shows and exhibits stop, all exit doors release, the lift opens at the ground floor, and nobody is refused on the way out.
- **Lift out of service.** The step-free route to other floors is unavailable, with a notice at the desk and each landing. Stairs still work.
- **School bus late or missing.** The class programme moves by up to 30 minutes. After that the visit is cancelled.
- **Save and reload.** Restore tickets, shoes, pin shapes, water gates, patterns, moved blocks, broken exhibits and stolen pieces. `damage-model` restores broken parts. Derive hours, shows, lights and people from the time.

An unknown ID is refused by name, and a saved exhibit that no longer exists is dropped and logged. A moved object whose old place is blocked goes to the nearest clear floor in the same room.

## Interfaces

Runtime code goes in `src/things/themuseum/`, Blender sources, tools and `interior/plan.json` in `tools/things/themuseum/`, and built files in `public/assets/things/themuseum/`. Only the museum's landmark register record exists today.

### Service

`ctx.get('themuseum')` will provide these methods. The number is the milestone that delivers each.

- `rooms()` and `room(id)`: floor, polygon, doors, limit, number of people and status (1).
- `hours(day)`: the intervals for the museum and store after special days (1).
- `admission(actor, time)`: `open`, `ticket needed`, `event only`, `full` or `closed`, with the reason and the next change (3).
- `tickets.quote(party, start)`, `tickets.buy(actor, party, start)` and `tickets.check(actor)` (3).
- `exhibits(roomId)`, `use(actor, exhibitId)`, `act(actor, exhibitId, value)` and `leave(actor, exhibitId)` (3).
- `launch(actor)`: starts a rocket countdown or returns a reason (3).
- `exhibition(day)`: the current show, or `changing` with the next opening day (5).
- `programme(day)`: public shows, school timetable and TriCon sessions, each with a room and places (5).
- `places(roomId, kind)` and `claim(actor, placeId)`: seats, benches, desk, shoe shelf, stage and vendor tables. `claim` returns one release function or a reason (3).
- `population(time)`: the target number of visitors by floor and type, for the people systems (5).
- `subscribe(listener)`: `ready`, `failed`, `admissionChanged`, `exhibitChanged`, `rocketLaunched`, `rocketLanded`, `showStarted`, `showEnded`, `exhibitionChanged` and `classCounted` (1). Each event has a revision and game time and is sent once. A listener that throws is logged and does not stop the others.

**People.** The resident model has no staff, visitors or pupils for this building. `admission` reads an explicit ticket, role or class pass and treats everybody else as a stranger. Forced test bodies are not residents, never enter `crowd.selected` and cannot be spoken to. Until the people systems fill the building, a ticket machine replaces the staff, and staff actions appear as notices.

**Feature declaration.** `requires` lists only installed items, because one missing ID stops every feature, and `ctx.get` works only for listed IDs. Milestone 3 adds `version`, `accepts`, `save()` and a `ctx.checkpoint()` after each saved change. Displayed state follows `ctx.clock.current()`, which includes the time pinned by the capture harness.

### What this item needs from others

| Owner | Use | If it is missing |
| --- | --- | --- |
| `landmark-register`, `asset-pipeline`, `material-library`, `level-of-detail`, `game-clock`, `save-state` (installed) | Identity and hours, models, surfaces through `bind`, `registerPart` and `registerOpening`, time and saving | Required |
| `exterior-door-family`, `door-handling` (installed) | `lobby` pair at the entry, 0.95 m `shop` door, 1.00 m `service` door, with `schedule`, `grant` and `request`. By default doors know only the player and `crowd.selected`, so a test body calls `request` or is supplied through the `occupants` option of `bind`. People inside are always let out | Required from milestone 2 |
| `night-light-rendering`, `time-of-day-lighting` (installed) | Letters, indoor lamps, the sun | Required from milestone 2 |
| `capture-harness`, `performance-budget` (installed) | `registerCapture`, `registerCost` | Required for the checks |
| `inventory-and-ownership`, `economy` (installed) | Tickets, goods and exhibition pieces through `register`, whose revision must rise by exactly 1. Sales use `registerPrices`, `quote`, `settle` and `refund`; `transfer` is for private payments. Only the account's owner can pay, so the buyer is `player` | Required from milestone 3 |
| `tickets-and-venue-entry` (spec only here) | Later owner of tickets and gate entry through `registerVenue` | This item's `tickets` and `admission` do the work. Move their records when it exists; never sell from both. |
| `interaction-arbitration`, `damage-model`, `navigation` (installed) | Prompts, breakable parts, routes | Required for the milestone that uses them |
| `landmark-interior-standard` (spec only here) | Plan file, checks, compiled rooms and `prepare` | Milestones 3 to 6 need it. Until then the outside can ship with locked doors, and its plan rules run in this item's `check.mjs`. |
| `building-elevators` (spec only here) | Lift | Milestone 4 builds one five-stop lift here with the same methods, removed when the owner's service exists. |
| `building-access-and-locks` (spec only here) | Trespass and keys | Use `admission` and the installed door locks |
| `crowd-rendering`, `school-buses` (not built) | Many visitors, the bus | Show at most 60 full bodies on the player's floor. Classes start at the curb without a bus. |
| `events-calendar` (installed) | Dated events | It has no row for this museum, and `register` cannot add one. Its owner must add TriCon. Until then use the TriCon section. |

The register's `access` never returns `event only`, `ticket needed` or `full`. Use it for posted hours and permanent zones only.

### Changes to the register

The current record `themuseum` was made without inspection. Milestone 1 adds a reviewed override in `tools/things/landmark-register/city.mjs`, because `attach` cannot add zones or roles. Apply it before the build stores the building's storeys. Then rebuild, publish with `import.mjs` and run `city.test.mjs`, which compares the rebuilt file byte for byte.

The museum and its store `site-node-761250588` now share one part object, so a change to one changes both. Give the store its own copy, with the store door as its only `main` entrance, or its approach leads to the museum entry.

- Storeys: from 3 (levels 0 to 2, basement empty) to 4 (levels 0 to 3, one basement).
- Category: from an inferred `office` to `library`, the nearest public type. The service ID follows the category, so callers of `availability` must ask for `library`.
- Wednesday: from 10:00–17:00 to 10:00–21:00, [600, 1260).
- `hours.exceptions`: from empty to one dated entry per special and TriCon day, for each year covered.
- Main entrance: from (4262.16, 2221.98), only a corner of the footprint, to the entry doors at (4241.69, 2208.02).
- Other entrances: add the store (4253.94, 2217.73) and service door (4261.23, 2221.50).
- Roles: from `receptionist` to `guest services`, `gallery host`, `educator`, `makerspace instructor` and `caretaker`.
- Zones: from whole floors to the room table's rooms and access, each with unique portal names.
- Store record: from weekdays and whole-floor zones to Saturday and Sunday [660, 960) only, with one zone for THESTORE.

All three entrances have `node: null` and `inferred: true`, because no map node marks them. In the museum record only the entry has `kind: 'main'`. Register level 0 is floor 1 in the plan, and the basement stores the pair `B1` and −1.

### Who uses this

None of these is built.

- `visiting-museums-and-galleries` reads rooms, exhibits, labels, hours and the exhibition.
- `school-field-trips` supplies classes with names and faces through `programme`, `claim` and `classCounted`.
- `downtown-kitchener-king-street-frontages` must leave number 10 to this item and build its neighbours up to the shared walls.

### Getting it into the world

The site is about 4,797 m from the world centre in `src/geo.ts`, and the edge in that direction is at 1,498 m. `insideWorld(4240.32, 2210.69)` returns false. The installed height file `ground.bin` reaches only 1,824 m, and there is no land image `16_8.png`.

The building is published when four conditions are true: `insideWorld` accepts the three entrances, the installed height data covers the footprint, the land image has colour there, and a walkable street surface reaches the entry. A check at each content build prints which are missing.

Until then, milestone 1 delivers a test scene, opened only by the capture adapter `themuseum`. The current code shapes it:

- **Ground.** No streaming page or city ground exists here. Commit `tools/things/themuseum/site/ground.json`, cut from the lidar ground file: east 4205 to 4300 and south 2165 to 2265 at 1 m, which is 96 × 101 = 9,696 heights in centimetres. Record its source, licence and date. The scene draws a concrete pavement, asphalt and three plain boxes for the neighbours at their measured heights.
- **Walking.** `Physics.move` pulls every body back inside the world edge. Test bodies walk in the adapter, against its own `Bounds` from `src/physics.ts`, with radius 0.30 m and height 1.74 m.
- **Routes.** `navigation` needs a loaded page and a live campus room. The item keeps its own route graph from the plan and gives the same edges to `registerNetwork` and `registerGate` after publication.
- **Sun shadows.** The shadow map covers 42 m on each side of the player (28 m on phones), who is far away. The game resets the sun to the player before features update. So in each `update` the adapter moves `sun.position` and `sun.target.position` by the same offset, to put the target at the building centre (4258.29, 2197.47). Restore both on `dispose`.
- **Indoor light.** Indoor brightness follows the player's own room, so test rooms receive outdoor light.

## Coverage

- One building with 85 panes, three street doors, three flagpoles, four floors, a basement and every space in bold in the room table.
- The want line: the address by the register, the former store by brick edges and a history panel in the lobby, changing exhibits by the fourth floor, and TriCon, families, school groups and holidays by their own sections.

## Art direction

Match the 2013 photograph at the camera of check 7. The glass reflects sky and buildings by day and shows floors and rails by night. Build the mullions, joints, canopy gaps, letter brackets and brick returns as real shapes.

Aim for 20% clean, 65% used and 15% worn, and set `wear` on each part where the share matters. Put scuffs up to 0.50 m on the walls, worn paint on cranks, and dull lines in the wood floor.

Keep the walls white, grey and dark steel, so that the yellow wall (`#c6b13a`, chosen) and the projections stand out. The yellow wall is rough plaster with rounded edges at each hole.

The approved prop reference is `campus-bench`, in calibration mode until `art-reference-set` exists. Text is limited to the name, "10", room plates, hours, prices, exhibit labels, the notices above and the history panel.

### Budgets

All values are chosen, within `asset-pipeline` and `landmark-interior-standard`. Nothing has been timed or counted. Before milestone 2, measure the frame time, draws and texture memory of the test scene without the building, and report any limit that then cannot be met. Each detail level needs a `proof`: `level-of-detail` uses a lower level only while its `proof` returns true.

Limits at full, middle and low detail:

- Outside: 120,000, 30,000 and 7,500 triangles in 48, 24 and 12 draws.
- Atrium with its wall, rails, screen and lift front: 60,000, 15,000 and 4,000 in 40, 20 and 10.
- One floor with its exhibits: 150,000, 40,000 and 10,000 in 100, 50 and 25.

The worst view is from the atrium, with one floor near and three at middle detail: 60,000 + 150,000 + 3 × 40,000 = 330,000 triangles and 40 + 100 + 3 × 50 = 290 draws, below the interior limits of 448,000 and 384. With the outside, the total is 450,000 triangles and 338 draws.

Use shared materials for the building. This item adds three 1,024-pixel maps for signs and labels (4.194 MB), one 2,048-pixel colour map for exhibits and the current show (5.592 MB) and two 1,024-pixel moving pictures for EYEPOOL and the round screen (2.796 MB), 12.582 MB in all. Only the current show is loaded. Item code takes at most 0.6 ms per frame at the 95th percentile and preparation at most 4 ms.

## Milestones

```json
[
  {
    "title": "Correct the record, fix the plan and open the test scene",
    "goal": "Correct the register entry, write footprint, heights, rooms, hours and evidence into one plan file, and load a plain massing model in a test scene with measured ground and simple neighbours."
  },
  {
    "title": "Finish the glass front, canopy, roof and entry",
    "goal": "Build the complete exterior, from the 85 panes and lit letters to the side walls, roof and flags, at all detail levels, with the doors locked."
  },
  {
    "title": "Open the ground floor, atrium, tickets and first exhibits",
    "goal": "Finish the lobby, store, atrium, TotSpot, kaleidoscope gallery and service exit, with posted hours, tickets, working exhibits, rocket launches, saving and safe failure states. The atrium shows finished upper rails and closed upper floors, and the stairs and lift stay locked."
  },
  {
    "title": "Open the upper floors, basement, stairs and lift",
    "goal": "Finish floors two and three, the fourth floor with its first exhibition of ten machines, the makerspace and lunch room, both stairs and the five-stop lift, with every listed exhibit working."
  },
  {
    "title": "Run visitors, school days, changing shows and TriCon",
    "goal": "Deliver visitor numbers, families, classes, daily shows, Wednesday evenings, special days, two further exhibitions with closed change periods, and TriCon."
  },
  {
    "title": "Break it, meet the budget and publish it into the city",
    "goal": "Connect every part to damage, repair, theft and routes, prove matching detail levels and performance, and place the building in the live world once the four publication conditions are true."
  }
]
```

## Acceptance checks

No check below has been run. Expected values come from code, map data, lidar and the photograph fit. Camera positions were calculated. If something blocks a camera, move it by up to 0.30 m and record the change.

**Shared setup.** Use the capture harness on Ralph with Chrome at 1,280 × 720, scale 1, empty storage, seed 25 and sky `Clear`. Unless a check says otherwise, `when` is Saturday 16 January 2027, 13:00, UTC−05:00, with no snow on the ground. The sun is then 25° high at bearing 187° and lights the front. The harness requires a player inside the world, so leave the player at (46.24, 44.16) with yaw 0.644 and pitch 0.19. Site views use fixed cameras, written [east, height, south], [yaw, pitch] in metres and radians. Positive pitch looks down. Eye height is 1.60 m. Every `wait` list holds `game`, `fonts`, `terrain`, `pose` and one gate: `themuseum/ready`, `themuseum/failed` in failure cases, or `themuseum/held` when a file is held back, because waiting for `ready` would then never reach tick 0. One tick is 1/60 s. Feature updates start at tick 1, so take site images at tick 2 or later, after the sun has been moved.

The harness and `registerCapture` exist, but no museum adapter does. Milestone 1 delivers it, and each later milestone adds the inputs that its checks need. `prepare` accepts a held or failed file, test bodies with a path and speed, tickets or class passes, a forced number of people, a forced detail level and `steps`. `observe` returns the state named in each check as finite JSON.

- **Timed actions.** A case can send only keys, pointer, touch, look and wheel input. So every other action at a tick (launch, release, time jump, damage, step into the ring) is an entry `[tick, action]` in the fixture's `steps`. The feature's own `update` runs it at the first update at or after that tick.
- **File faults.** The harness stops a case on any failed request, so the adapter holds or rejects a file after a successful fetch.
- **Time changes.** For a jump the adapter makes its own clock with `createClock` and a step calls `skip`. `src/things/events-calendar/capture.ts` shows the calls, but it makes them before tick 0.
- **Restart.** The adapter takes `save()`, disposes the item and makes a new one from that data. A separate run outside the harness must also reload the real page.
- **Bodies.** Test bodies are adapter bodies. They are not the player and not residents.

1. **Milestone 1, record.** Read the built register. The museum has 4 storeys, levels 0 to 3 and one basement. Wednesday is closed at minute 599, open at 600 and 1259 and closed at 1260. Thursday closes at 840. Monday is empty, and so is 25 December 2026. The main entrance is (4241.69, 2208.02), within 0.02 m, and none is at (4262.16, 2221.98). The store's `main` entrance is (4253.94, 2217.73). It is closed on Friday at 720 and open on Saturday at 660.
2. **Milestone 1, plan.** Run `node tools/things/landmark-interior-standard/interior.mjs check themuseum`, or `node tools/things/themuseum/check.mjs` while that tool does not exist. The outside walls are 29.29, 38.95, 30.66 and 40.85 m long, within 0.02 m. No two rooms on a floor overlap, no door opens at a stair landing between floors, and every rear gallery has two ways out. Every interior position is marked inferred. Risers are 175, 178, 176 and 176 mm, and 20 of each make 3.50, 3.56, 3.52 and 3.52 m.
3. **Milestone 1, player view.** Camera [4254.525, 3.560, 2238.296], [0.234, −0.201], across King Street, where the ground is at 1.96 m. The massing shows the front with the canopy across it. The west roof corner lies about one third of the half-width left of the centre, and the top of the frame cuts off the east one.
4. **Milestone 1, wide view.** Camera [4214.459, 34.000, 2224.340], [−1.042, 0.417]. The whole roof is in the frame between the three neighbour boxes. The main roof is at 16.20 m, and the boxes are at 13.0, 10.9 and 17.3 m, within 0.05 m, with no gap at the shared walls.
5. **Milestone 1, edge case.** In normal play, outside the harness, request travel to (4240.32, 2210.69). It is refused, because the point is about 4,787 m from the centre and the edge there is at 1,498 m. Through `go()` in `src/main.ts`, a pinned request returns false and an unpinned one rejects with `RangeError` "Unavailable destination". The publication check prints four missing conditions, and no part of this item is loaded.
6. **Milestone 2, wide front.** Camera [4239.008, 9.000, 2234.778], [−0.477, −0.027]. Both roof corners and all flags are in the frame. There are 17 bays of 5 lights, which is 85 panes. Mullions are 1.23 m apart, within 0.01 m. Joints are at 6.90, 8.20, 11.90 and 15.30 m, within 0.02 m, and the panel joints on the right line up with them.
7. **Milestone 2, player view against the photograph.** Set Saturday 19 June 2027, 13:30, UTC−04:00, and use the camera of check 3. As in the 2013 photograph, the view shows the dark entry and the glass wall on the left, then the black banner, ribbed panels and a red-brown brick edge, with the canopy and its letters below.
8. **Milestone 2, entry.** Camera [4242.024, 3.000, 2220.014], [0.028, 0.000]. The terracotta recess, downlights and glazed pair are visible. A test body walks from (4239.63, 2212.02) at 1.4 m/s toward the doors at (4241.69, 2208.02). It rises from about 1.36 m to 1.50 m without a jump and stops at the locked doors.
9. **Milestone 2, night edge case.** Set Wednesday 13 January 2027 and use the camera of check 6. In separate cases at 22:59 and 23:00, the canopy letters are lit and then dark. A third case holds the glass file and waits for `themuseum/held`. At tick 2 `observe` reports not ready, and the plain massing stands with no hole in the wall. A step at tick 60 releases the file, and the whole front replaces the massing in one later tick.
10. **Milestone 3, lobby and tickets.** Camera [4243.432, 3.100, 2205.095], [−0.118, 0.083]. The desk, prices and ticket line are visible. A test body without a ticket gets `ticket needed` and may still enter the store. With empty storage the player holds 4,500 cents. A step buys a family ticket for 13:00 as actor `player` through `settle`, which leaves 4,500 − 4,000 = 500. The same producer and serial again returns `duplicate` and leaves 500. A second family ticket fails as `insufficient`. A quote for one child alone, aged 9, is refused.
11. **Milestone 3, atrium player view.** Camera [4249.200, 3.100, 2198.508], [−2.579, −0.226]. The yellow wall, the round screen with its top edge slightly cut, and the glass rails of floors 2 and 3 are in view. The fourth-floor rail is above the frame. `observe` reports 60 holes, a clear height of 17.40 m and a screen centre at 8.00 m.
12. **Milestone 3, kaleidoscope gallery, wide view.** Camera [4254.288, 3.500, 2176.035], [−2.459, 0.034]. The mirror tunnel, vortex bridge, mirror tower and pattern table stand apart, with routes of at least 1.10 m between them. The bridge stays level while the drum makes 4 turns in 3,600 ticks.
13. **Milestone 3, rocket.** A step starts a launch at tick 10. The countdown ends at tick 10 + 300 = 310. At tick 370 the rocket is at 1.50 + 16.57 − 4.905 = 13.17 m. The apex is 15.50 m near tick 411, and it lands near tick 831. Allow 0.10 m and 3 ticks. In a second run, a step moves a body into the ring at tick 250. The countdown stops, and no `rocketLaunched` event arrives.
14. **Milestone 3, closing and the service exit.** Set 15:59. A step at tick 60 skips the adapter clock to 16:00. One body is in the rear gallery at (4262.35, 2188.31) and one stands outside the entry. At tick 61 the body outside gets `closed`. The body inside walks through a passage, the cross hall, the exit ramp and receiving, climbs 0.57 m, requests the service door and leaves. It ends at (4260.54, 2222.83) at 1.96 m, within 0.05 m.
15. **Milestone 3, failed interior.** Make the adapter reject the ground floor file after its fetch, and wait for `themuseum/failed`. The entry and store doors stay locked, blinds cover the glass, one `failed` event is recorded and one retry starts 600 ticks (10 s) after the first update. When the retry succeeds, the doors unlock once.
16. **Milestone 4, second floor.** Construction Alley from [4265.129, 6.660, 2194.697], [0.459, 0.061] shows the 4.0 m water table and pin walls. The lounge from [4261.993, 6.660, 2218.404], [1.126, 0.021] shows the street through mullions that line up with the outside. A step closes one water gate. The flow enters the next open channel, and it stays so after a restart.
17. **Milestone 4, EYEPOOL and its limit.** Camera [4259.732, 6.660, 2203.614], [−2.653, 0.031]. The pictures meet at the corners without a dark line. With 25 forced bodies inside, the next gets `full`, and gets in when one leaves. In a second case one body walks for 10 s and makes 10 ÷ 0.5 = 20 ripples, within 1. There are never more than 50. A body gets its own shoes back at the shelf.
18. **Milestone 4, third floor and basement.** The science gallery from [4265.129, 10.180, 2194.697], [0.459, 0.041] shows the bed of nails, capsule, booth and stage. StarLab from [4259.732, 10.180, 2203.614], [−2.824, 0.051] shows the 6.0 m dome. The makerspace from [4249.160, −0.400, 2198.150], [−2.518, 0.054] shows eight work tables.
19. **Milestone 4, fourth floor and atrium from above, wide views.** The exhibition from [4254.288, 14.100, 2176.035], [−2.459, 0.044] shows at least four of the ten machines, none a flat picture. The atrium from [4248.094, 13.700, 2197.599], [−2.765, 0.661] shows the ground floor, 13.70 − 1.50 = 12.20 m below the eye, and the second-floor rail. The opposite fourth-floor rail is above the frame, so `observe` reports every rail's height, 1.07 m.
20. **Milestone 4, stairs, lift and edge case.** One body climbs the west stair from the ground floor to the fourth, 3.56 + 3.52 + 3.52 = 10.60 m, and ends at 12.10 m within 0.01 m. Another rides the lift from the basement to the fourth floor. With the doors shut, the car moves 14.10 m in 19.8 s, or 1,188 ticks, within 6 ticks. Then a step sets the lift out of service. In the item's own route graph, the step-free route from the lobby to the lounge becomes unavailable, and the stair route remains.
21. **Milestone 5, school morning, player view.** Set Thursday 14 January 2027, 11:45, and use the camera of check 11. The programme lists three classes with 99 people. Class 1 is in the atrium, class 2 in the makerspace and class 3 at lunch. In a second case at 13:14, the fixture leaves out one student of class 1 and a step skips to 13:15. The count is 32 of 33 people, the bus does not leave and one helper starts to search.
22. **Milestone 5, closed day with a class.** On Tuesday 9 February 2027 at 10:30, a body with a class pass gets `open` and any other visitor gets `event only`. On Tuesday 19 January at 10:30 both get `closed`.
23. **Milestone 5, daily shows and special days.** On Thursday 14 January `programme` has no public StarLab show. On Wednesday 13 January it has shows at 14:00 and 14:30, and the lounge is open at 19:30. 25 December 2026 is closed all day. Monday 28 December is open at 10:00. 31 December is open at minute 779 and closed at 780.
24. **Milestone 5, visitor numbers.** On an ordinary Saturday `population` gives 160 × 1.5 ÷ 3 = 80 at 11:30, 160 at 13:00 and 80 at 14:30. Force 399 people. One more may enter, and the next gets `full`. A step raises the fire alarm. All exit doors release, the lift goes to the ground floor, and nobody is refused on the way out.
25. **Milestone 5, changing exhibition.** Use the first camera of check 19 and one case per date. On Sunday 21 February 2027 at 15:59 the machines are on show. On Wednesday 24 February at 11:00 the fourth floor is closed, the lift skips it and the other floors are open. On Saturday 13 March at 10:00 `deep-lake` is open. In a last case, a body stands on the fourth floor on 21 February and a step skips to 22 February. The machines stay drawn until a later step moves the body off the floor, and then go in one tick.
26. **Milestone 5, TriCon, wide view.** Set Saturday 1 May 2027, 13:00, UTC−04:00, and use the camera of check 12. The main stage and 150 chairs are in place, the kaleidoscope is gone and the guest panel is running. `population` gives 320 × 3 ÷ 4 = 240. `observe` lists 24 vendor tables with routes at least 1.80 m wide. The museum is open at 16:59 and closed at 17:00. On Wednesday 5 May at 11:00 the kaleidoscope is back.
27. **Milestone 6, damage, repair and saving.** Use the camera of check 8. A step sends 19 damage points to one entry door pane. Its condition is 100 − 19 × 5 = 5 and it holds. One more point breaks it, while the frame stays. View, collision and the item's own route graph change in the same revision. A step breaks the crank of one machine. It refuses users with `out of order` until a step skips to the first opening at least 24 game hours later and the repair job reports `finished`. Take one small exhibition piece and restart. Its stand is empty, its owner is still the museum and the pane is still broken. Repeat with a real page reload outside the harness.
28. **Milestone 6, matching detail, distant and wide views.** Freeze weather, people, clock, projections and random draws. Use the camera [4295.418, 4.450, 2257.183], [0.759, −0.056] and those of checks 6 and 11. Capture each with normal detail and with `service.full = true` on `level-of-detail`, then restore it. The largest difference is 1 of 255 in any colour channel, and the covered pixels are identical.
29. **Milestone 6, performance.** Run this outside the harness, which replaces the timer. Milestone 6 delivers a localhost `?qa` control that opens the test scene and places the cameras of checks 6, 11, 19 and 26. First record a baseline without the item. The item adds at most 450,000 triangles, 338 draws and 12.582 MB of private textures. The control times this item's own `update`, because `scope` in `performance-budget` measures nothing without an active session. Over 600 frames it takes at most 0.6 ms at the 95th percentile. After ten open and close cycles, counts of geometry, textures, colliders and listeners equal those after the first.
30. **Milestone 6, live world.** While the edge is unchanged, confirm check 5. In a test build in which all four conditions are true, the building appears once, in the same place as in the test scene. When the live edge reaches the site, use ordinary controls on a Saturday at 13:00. Start at (4239.63, 2212.02), yaw −0.476, pitch 0, and hold `KeyW` until the player stops at the closed pair. Press `KeyE` on the door prompt, wait until the door is open, and hold `KeyW` for 120 ticks. The player enters the vestibule with no fall or jump.

## Out of scope

- King Street and everything on it: `downtown-kitchener-king-street` and `downtown-kitchener-flex-streetscape`.
- The neighbouring buildings and the Walper Hotel: the frontage items. The city garage and its link to the museum are not built, because no source shows where the link enters.
- Teachers, pupils, lost children and the bus: `school-field-trips` and `school-buses`.
- Learning, exhibition openings and art thefts: `visiting-museums-and-galleries`.
- Sounds, music and conversations: the sound and resident items.
- Moving the world edge: the terrain and streaming items. Collapse: `building-destruction-layers`.
