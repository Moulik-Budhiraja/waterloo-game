# Gyms, study rooms, party rooms and rooftop terraces in apartments

## Summary

Student and condo towers in Waterloo and Kitchener sell their shared rooms as hard as their apartments. This spec adds small gyms, bookable study rooms, games rooms with pool tables, party rooms with kitchens, and rooftop terraces with barbecues and lounge chairs. It decides which building has which rooms, their size, hours, users and bookings.

The people inside are the building's own residents and their guests, there at the hours people really exercise, study and socialize. Published lists set the rooms wherever I found one. Other buildings get rooms from the area the zoning by-laws ask for, marked as inferred.

It ships as `src/things/apartment-amenity-spaces/`. No apartment tower can be entered in the game today, so the rooms are built and tested in an inspection scene until the corridors, layouts and interiors they need exist.

## References

I consulted every web source on 24 December 2026, and opened each page unless the entry says otherwise. No photograph, logo or page text ships.

### How much shared space a building has

- [Waterloo Zoning By-law 2018-050](https://www.waterloo.ca/media/ybpnbhdm/zoning-bylaw.pdf), consolidated 23 March 2026. A home needs 3 m² of amenity area for its first bedroom and 2 m² for each other bedroom. With 50 or more bedrooms, at least 30% of that must be shared. At most 20% of the required area may be on a roof more than 22 m up. Gyms, entertainment rooms and roof decks count. Lobbies, laundries and corridors do not.
- [Kitchener Zoning By-law 2019-051, section 6](https://app2.kitchener.ca/appdocs/Zonebylaw2019/PublishedCurrentText/SECTION%206%20-%20Strategic%20Growth%20Area%20(SGA)%20Zones//Section%206.pdf). In its growth areas a building whose homes have under 3 m² of private space each needs 5 m² of shared space per home.
- [Creating connections in multi-unit buildings](https://www.waterloo.ca/media/rcudfmzv/creating-connections-in-multi-unit-buildings.pdf), City of Waterloo, November 2025, suggests potlucks and wiping down gym equipment.
- [Ontario Building Code 2024 occupant load table](https://www.buildingcode.online/obc-2024-3-1-17-1-occupant-load.html), a secondary copy. A space with loose seats and tables counts 0.95 m² a person.
- [Kitchener guide to climbable features beside guards](https://www.kitchener.ca/media/ntddl4bj/guide-to-climbable-features-adjacent-to-guards.pdf), October 2025. It allows nothing climbable between 140 and 900 mm up, no opening that passes a 100 mm ball, and fixed objects no closer than 760 mm. A roof people use needs a guard of at least 1.07 m, a figure I read only in a search excerpt of the 2012 code.

### What real buildings offer

- [ICON, 330 Phillip Street](https://condos.ca/waterloo/icon-330-330-phillip-st/unit-T1-1901-X12326117), August 2025: basketball court, games room, theatre, gym, yoga studio, study lounges, party room, sauna and rooftop patio with a fireplace.
- [Society 145, 145 Columbia Street West](https://www.rew.ca/developments/12675): fitness centre, yoga studio, basketball court, games room with billiards and table tennis, theatre, study lounge, sauna and rooftop patio.
- [Fergus House](https://forumam.com/real-estate/fergus-house): 119 homes, 476 beds, gym and study lounges. [myREZ on Lester](https://forumam.com/real-estate/myrez-on-lester): 91 homes, 455 beds, student lounges, study rooms, games room and gym. [Hespeler House](https://amberstudent.com/places/hespeler-house-waterloo-2504118398924): study lounge, games room with table tennis and foosball, fitness centre.
- [Sage 6, 251 Hemlock Street](https://condos.ca/waterloo/sage-6-condos-251-hemlock-st): 200 homes from 2017 with a gym, party room, games room and roof deck.
- [Station Park, Kitchener](https://www.vrbo.com/en-gb/p5297205vb), a holiday rental listing. The gym opens 24 hours by fob, bowling is booked between 09:00 and 23:00, and the patio and barbecues need no booking but may close in winter.

A listing is evidence that a room exists, never of its size, floor or equipment.

### Rules and hours

- [High Park Condominiums amenity rules](https://www.dashpm.ca/tenant/high-park-condominiums-property-management/amenities-rules-high-park-agreements), Toronto, undated. Gym 05:30 to midnight. Billiards are booked for one hour, with a second hour if nobody is waiting, and the booking is lost after five minutes. The party room runs 11:00 to midnight for up to 35 people, booked at most six months ahead.
- [10 York Street club rules](https://www.delsuites.com/locations/toronto/10-york-street/servicedirectory/rules_and_regulations.pdf), Toronto, revised 27 April 2018. A party costs a $100 fee and a $500 refundable deposit. A guard is needed from 19 people. Each home may bring four guests, and four may play at a pool table.
- [Peel Condominium Corporation 327 rules](https://www.dashpm.ca/tenant/club-one-condos-property-management/rules-and-regulations-2011), Mississauga, 15 August 2011. Gym users are over 16 and wipe the machines.
- [University of Waterloo Library study rooms](https://uwaterloo.ca/lib/services/study-rooms). Up to three hours, up to a week ahead, three active bookings, and lost after 15 minutes.
- [Waterloo Noise By-law 2025-028](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/noise-bylaw/), in force 1 June 2025. Amplified sound is limited from 17:00 to 07:00 in living areas and from 19:00 in the UpTown business area. Shouting and singing are limited from 23:00 to 07:00.

I found no published party room rules for a tower in either city, so these examples stand in and are provisional.

### When people use them

- [American Time Use Survey table A-3, 2025](https://www.bls.gov/tus/tables/a3-2025.htm), the share of people aged 15 and over doing each activity at each clock hour. I found no Canadian table by hour, so it is provisional.
- [Sports and exercise spotlight, 2017](https://www.bls.gov/spotlight/2017/sports-and-exercise/home.htm). Exercise peaks from 17:00 to 19:00, at midday on weekends, later for ages 15 to 24 and in the morning over 55. Weight training averages 0.9 hours and cardio machines 0.7.

### Equipment

- [Life Fitness Integrity+ treadmill](https://www.lifefitness.com/en-us/catalog/cardio/treadmills/integrity-plus-treadmill): 2.09 × 0.92 × 1.42 m, 0.8 to 23 km/h, a 0.203 m step up.
- [Pool table room sizes](https://dimensions.com/element/7-foot-billiards-pool-table). A 58 inch cue needs 1.47 m of clear floor on every side.
- Commercial sling chaises from [Grosfillex](https://www.webstaurantstore.com/grosfillex-99902137-us892137-nautical-pro-bronze-chaise-with-khaki-sling-seat/38399902137PK.html) and [Lancaster](https://www.webstaurantstore.com/documents/specsheets/lancaster_table_seating_427slingchmb.pdf): 1.85 to 1.98 m long, 0.72 to 0.76 m wide, seats about 0.30 m high. Read in a search summary, not on the pages.
- The [Napoleon BIG38RBNSS built-in grill](https://hvacdirect.com/napoleon-built-in-700-series-38-natural-gas-w-rear-infrared-burner-big38rbnss.html): 78,000 BTU an hour and a 0.965 × 0.489 × 0.260 m cut-out, also from a search summary.

### Project sources

Read [direction](../direction.md) and the [room furnishing generator](room-furnishing-generator.md). `apartment-corridors-and-cores` has no spec yet, so I worked from its wishlist entry. Building outlines, heights and trees come from `public/assets/campus.json`, dated 13 December 2026.

No game footage was timed. I traced this spec through the code and map data and never ran the game, so no acceptance check has been run.

## Player experience

At eight on a Tuesday evening in October you tap your fob beside a glass door and step into the gym at the foot of your tower. Three treadmills face the window. Someone is running, another person is wiping down a bench, and the third machine is free. You take it, run, and step off whenever you like.

Down the hall the study rooms are glass boxes with a table and a screen. A small panel beside each door shows today's bookings. If you booked for seven and did not come until twenty past, somebody else is in yours.

The games room has a pool table under a long lamp. You take the cue, turn to aim the break and the balls behave like balls. If two people are already playing you can watch, wait your turn or lean on the wall.

On a Friday the party room fills with the friends of whoever booked it. They cook, carry plates to the long table and drift out to the terrace. Know the host and you can walk in. If you do not, they may ask who you came with.

The terrace is best in summer. Lounge chairs face the sun, someone is grilling, and the lights come on at dusk. You can light a barbecue, tip back in a chair, look over the glass at the city or push a chair across the paving. In January the chairs are stacked under a cover and there is snow on the grill.

From the street, light posts show above the edges of the roofs people use.

There is no task, fitness meter or reward here.

## Behaviour and numbers

Distances are metres. World positions are metres east (x) and south (z). A value called chosen is mine. Provisional means better evidence should replace it.

### Which buildings

Compile the roster offline into dated records. Start from `campus.json` apartment buildings of five or more storeys, chosen because smaller walk-ups rarely advertise shared rooms. A smaller building joins only with a published list.

The shipped map has 148 blocks of the apartments kind, and 91 have five or more storeys. Seven belong to other items: Luther Village, WCRI Fenwick, WCRI at 268 Phillip Street, Bricker Residence, Waterloo College Hall, United College Graduate Apartments and Maple Hill Creek. That leaves 91 − 7 = 84 blocks. Several blocks can be one site, as at HUB on Columbia Street, and share one programme. A block later proved to be a campus residence leaves, with its reason kept. Two tall blocks, 1173519103 on Albert Street and 1200703036, have no building type in the map. They join once the survey confirms they are apartments.

The rest of both cities comes from building classification rows as their storeys are confirmed. Read its placement files offline, because the service returns only loaded areas. Of 2,392 rows, 2,369 hold an assumed one or two storeys, so they must not rule a tower out. The only Kitchener row is clear: `kitchener-2166381`, 10 storeys and 127 homes from 2021, at (4723.37, −845.71).

The player can walk only within about 1,300 of the campus centre. That row and three mapped blocks, 43352675, 239753824 and 769959333, are outside it. They are seen only in the inspection scene until the walkable area grows.

Each record holds the site key, building keys, city, build year, homes and bedrooms, the list of room kinds, the size of each, floor, confidence and sources with dates. Confidence is `published`, `inferred` or `unresolved`. A published list always beats the formula about which kinds exist.

### How much space

For Waterloo, required area is A = Σ (3 + 2 × (b − 1)) over homes with b bedrooms, where a studio counts as one bedroom. With 50 or more bedrooms, shared area is C = 0.30 × A. Under 50 it is 0. For Kitchener C = 5 × homes, applied to every tower there as a provisional simplification, because only its growth areas have that rule. Halve C for buildings from before 2000, a chosen factor, since these rules came later.

Worked values:

|Case|Sum|C|
|---|---|---|
|49 one-bedroom homes, Waterloo|under 50 bedrooms|0|
|50 one-bedroom homes, Waterloo|0.30 × 50 × 3|45 m²|
|Fergus House, 119 homes of 4 bedrooms|0.30 × 119 × 9|321.3 m²|
|myREZ, 91 homes of 5 bedrooms|0.30 × 91 × 11|300.3 m²|
|`kitchener-2166381`, 127 homes|5 × 127|635 m²|

Homes and bedrooms come from Occupancy. Where it has none, estimate bedrooms as floor(gross floor area × 0.85 ÷ 37.4) in groups of four for student buildings and two for others. The 37.4 is the mean of two buildings with published beds: Fergus House gives 971 × 21 × 0.85 ÷ 476 = 36.4 and myREZ gives 1143 × 18 × 0.85 ÷ 455 = 38.4. The 0.85 and the groupings are chosen. Mark the result provisional.

Then take rooms from this ladder in order. Stop at the first step whose running total would pass C.

|Step|Room|Adds m²|Total m²|
|---|---|---|---|
|1|Compact gym, 7.0 × 5.0|35.0|35.0|
|2|One study room, 3.6 × 3.0|10.8|45.8|
|3|Compact party room, 7.0 × 6.0|42.0|87.8|
|4|Compact games room, 6.0 × 4.6|27.6|115.4|
|5|Compact terrace, 10 × 8|80.0|195.4|
|6|Standard gym, 9.0 × 7.0|28.0|223.4|
|7|Three study rooms|21.6|245.0|
|8|Standard games room, 9.5 × 8.0|48.4|293.4|
|9|Standard party room, 10.0 × 7.0|28.0|321.4|
|10|Large gym, 14.0 × 9.0|63.0|384.4|
|11|Standard terrace, 16 × 10|80.0|464.4|
|12|Six study rooms|32.4|496.8|
|13|Large terrace, 24 × 16|224.0|720.8|

The order is chosen from the lists above, where gyms and study rooms are most common. At C = 45 only the compact gym fits. At 321.3 the ladder stops at step 8. At 635 it stops at step 12. Above 720.8 nothing more is added.

A published list removes the kinds it does not name, and the ladder runs again on what is left. Fergus House lists only a gym and study space, so it gets a large gym and six study rooms, 126.0 + 64.8 = 190.8 m². If the list names a kind the area cannot reach, add its compact size anyway, because the listing proves it exists.

ICON has no published home count. Its floor area is 4501.8 × 6 + (756.8 + 714.7) × 19 = 54,969.3 m², which gives an estimate of 1,249 bedrooms, 312 homes and C = 0.30 × 312 × 9 = 842.4 m². It takes every step. Shops and parking in the podium make that estimate high, so it stays provisional.

A terrace also needs a clear roof rectangle of its size, at least 1.5 m from every roof edge. Without one, try the smaller terrace, then drop it and record why. Rooms never shrink to fit. Published yoga and media rooms use the study room or compact party room shell with furniture from other items. Courts, saunas, pools and bowling lanes are recorded as `published, not built` and get no door.

### Where the rooms go

Ask the interior layout for a shared zone, in this order: the storey that opens onto the podium roof, the ground floor behind the lobby, then the top storey. The order is chosen because no source gave floor plans. Keep gyms off a storey directly above homes when another is free. Party rooms sit next to the terrace when both exist, joined by glass doors.

Nine roster blocks have a podium roof: ICON, Society 145, 203 Albert Street, 203 Lester Street, 258A and 258B, 228 and 222 Albert Street and number 246 (760090114). The untyped block 1173519103 would be a tenth. ICON's roof is 19.65 m above its base of 8.19, at elevation 27.84. A 24 × 16 terrace centred at (254.42, −679.48), with its long side along (0.479, 0.878), stays inside the roof outline by 2.86 m and 29 m clear of both towers. That position is inferred. The podium's real deck was not surveyed. The roof is only drawn today: `Physics.height` there returns the ground, 8.21, so this item must supply the deck a body stands on.

Room height is 2.60, from ICON's storey of (76.92 − 19.65) ÷ 19 = 3.01 m less a chosen 0.41 for slab and ceiling. A 1.74 m resident on the existing treadmill's 0.262 m belt with a 0.10 m bounce needs 2.10.

### Gyms

Equipment envelopes come from `src/fitness.ts`: treadmill 0.855 × 2.126, cycle 0.556 × 1.244, weight rack 2.539 × 2.296, hand weights 2.857 × 0.671, cable station 0.811 × 1.235, bench 0.411 × 1.531. Keep 0.50 between cardio machines, 0.90 between groups and 2.00 clear behind each treadmill. These are chosen for a safe step off.

|Size|Treadmills|Cycles|Racks|Benches|Hand weights|Cables|People|
|---|---|---|---|---|---|---|---|
|Compact|2|1|0|1|1|1|6|
|Standard|3|2|1|1|1|1|10|
|Large|6|4|2|2|2|2|20|

In the standard gym the window wall takes 3 × 0.855 + 2 × 0.50 + 0.90 + 2 × 0.556 + 0.50 = 6.077 of its 9.0. The wall opposite takes 2.539 + 0.90 + 2.857 + 0.90 + 0.811 = 8.007, with the rack at the end away from the door so that the way in stays clear. Treadmill, clear floor and rack need 2.126 + 2.00 + 2.296 = 6.422 of the 7.0 depth. The large gym's window wall takes 7.630 + 0.90 + 3.724 = 12.254 of 14.0, and its second set of hand weights stands on a side wall.

People is the number of stations plus a few resting. The room refuses more residents at that number, and they pick something else. It never refuses the player.

Add a wall mirror behind the weights, rubber floor, a wipe dispenser, a bin, a clock and a rules plate. Residents wipe a station for a chosen 6 s after use. A resident set lasts 12 repetitions, then 60 to 120 s of rest. A visit averages 0.9 hours on weights or 0.7 on machines, ±25%.

Student buildings open the gym 24 hours. Others open from 05:30 to midnight. The gym admits people of 16 and over. A dropped weight makes one hard sound that carries to the rooms below at the level `home-interior-sounds` gives.

### Study rooms

`study-space-kit` supplies the table, chairs, screen, whiteboard and demand. A room seats four. Its 2.26 × 1.22 table stands against the screen wall. Chairs pulled out 0.75 on both sides need 2.72 of the 3.0 depth, and the door end keeps 3.6 − 2.26 = 1.34 clear.

A booking lasts up to 3 hours in half hour steps, at most 7 days ahead, with 3 active bookings per person. A room is released 15 minutes after the start if nobody has come, so arriving at 14:59 keeps it and 15:00 loses it. Rooms open 24 hours in student buildings and 07:00 to 23:00 elsewhere, chosen as hours outside most people's sleep. An unbooked room can be used at once by anyone allowed in the building, until the next booking starts. Pass the booking to `setStudyBooking`. Exam season demand is the kit's.

### Games rooms

The pool table keeps the playing bed of the existing `Billiards` class, 1.168 × 2.337, and its body of 1.407 × 2.545. With 1.47 clear on each side of the bed it needs 5.28 × 4.11, so the compact room of 6.0 × 4.6 holds one table. The standard room adds the table tennis table of 2.755 × 1.604, with a chosen 1.50 at each end and 0.90 at each side, which needs 5.755 × 3.404. The two stacked need 4.11 + 3.404 = 7.514 of 8.0. The other end holds the existing foosball table of 1.467 × 0.991, two soft seats and a drinks shelf, with a 0.90 path down the middle.

A table takes four players. A turn lasts one hour, with a second hour if nobody waits, and a booked table is lost after 5 minutes. Rooms open 11:00 to 23:00, or 24 hours in student buildings, where that is chosen to match late use. The compact room holds 4 people and the standard one 12.

Balls and cues use the current `Billiards` class unchanged. It plays one shot at a time: E at the head of the table racks the balls, turning the view moves the aim by up to 0.043 radians, and the break leaves at 9.4 m/s. The shot ends when every ball stops, or after 12 s. It has no turns, fouls or score, so "four players" means four people taking breaks in order until `game-pool` adds a game. The balls run on a flat bed inside fixed rails, so a ball is potted or stays on the table and can never reach the floor. Resident shots draw their results from the seeded stream unless the player can see the table, and then the balls really move.

### Party rooms

One short wall is a kitchen 3.35 deep: a 0.65 run with sink, range, hood and full height fridge, a 0.90 aisle, a 0.90 island and 0.90 behind it. The rest holds a long table, stacking chairs, a sofa group, a wall screen and a cupboard for more chairs.

Posted capacity is floor(guest floor area ÷ 0.95). The standard room gives 6.65 × 7.0 ÷ 0.95 = 49 and the compact one 3.65 × 6.0 ÷ 0.95 = 23. Work in whole square centimetres so 465,500 ÷ 9,500 is exactly 49.

The room opens 11:00 to midnight. Music stops at 23:30 and the room is empty by 00:00. A booking runs 2 to 8 hours, between 24 hours and six months ahead, by an adult resident. It costs $100 plus a $500 deposit. Economy has no hold, so move both in one two-sided transfer of 60,000 cents from the booker to the building's own escrow account, and return the deposit with `refund` against that transfer. A transfer with three sides cannot be refunded. The deposit comes back at noon the next day less damage and a cleaning charge, up to its full amount. The cleaning charge is $100 if any food, broken object or spill is left, a chosen figure. A new player starts with $45 in cash and an empty bank account, so they must earn the money first. From 19 people the building hires one guard, once `private-security-and-bouncers` can supply one. Between bookings any resident may sit there in a group of up to six.

A booking by a resident appears in the building with probability min(0.70, residents ÷ 1000) on each Friday and Saturday evening and a tenth of that on other days. That is 0.476 on a Friday for Fergus House, if it had a party room. The curve is chosen. Start is 19:00 and the end 23:30. Guests number 8 to 40, most often 18, and never more than the posted capacity. They are the host's real friends, relatives and neighbours. If the host has fewer, the party is smaller, and no guest is invented. The 40 is chosen because the game shows at most 43 nearby residents on a computer. A phone shows the nearest 26, and the others are counted but not drawn.

Once `party-system` ships it owns invitations and what happens at the party, and this item supplies only the room, booking and limits.

### Terraces

|Size|Barbecues|Lounge chairs|Tables for four|Other|People|
|---|---|---|---|---|---|
|Compact|1|4|1||10|
|Standard|2|6|2|light posts|20|
|Large|3|12|4|light posts, sofa group with a gas fire table|40|

The floor is 0.60 m concrete pavers. The guard is clear glass in 1.50 panels, 1.07 high on every side that has a drop, with gaps under 0.10. Fixed furniture stands at least 0.76 from it. A large terrace needs 2 × (16 + 11) = 54 panels. Light posts are 3.0 high and stand at the guard, with lamps from sunset until closing.

The barbecue is a steel grill set in a masonry counter, 2.40 × 0.75 × 0.92 with the lid shut and 1.35 with it open. The grill opening is 0.965 × 0.489. It burns natural gas, piped from a shut-off valve on the side, because Station Park's are gas. Heat output is 78,000 BTU an hour, or 22.86 kW. Lighting takes 2 s. It reaches cooking heat in 8 minutes and cools in 25, both chosen.

The lounge chair is 1.95 × 0.72 with a 0.32 seat, a back that rests at 0, 25, 45, 60 or 75 degrees, and a chosen mass of 14 kg. It stacks six high.

Terraces open 09:00 to 23:00, closing when the by-law starts to limit loud voices. A resident may book a barbecue for a chosen two hours. Speakers go quiet at 17:00 in Waterloo's living areas and at 19:00 in UpTown. Kitchener uses the terrace hours alone, because its by-law applies all day and names no hour I could confirm.

From 1 May to 15 October everything is out. From 16 October the lounge chairs are stacked under a cover against the wall, and from 1 November to 30 April the gas is off and the grill covered. These dates are chosen around local frost. The door stays open for fresh air unless wind reaches 17 m/s or ice covers the paving, when it is locked from outside only, so nobody is ever trapped.

### Who is there

For each room, the expected number of residents who would like to be there is

E = R × a(h) ÷ 100 × s × f

R is the residents Occupancy places at home or due home that evening. a is the time use percentage, with straight lines between hours. s is the share of that activity done in the building: 0.25 for the gym, 0.05 for games, 0.08 for a free party room and 0.10 for the terrace, all chosen. f is 1 except as below. Study rooms use the study kit's own demand.

|Hour|0|1|2|3|4|5|6|7|8|9|10|11|
|---|---|---|---|---|---|---|---|---|---|---|---|---|
|Exercise %|0.1|0.1|0|0|0.1|0.5|1.3|1.4|1.8|2.0|2.1|2.5|
|Social %|0.7|0.3|0.1|0.2|0|0|0.2|0.3|0.9|1.2|1.5|2.4|

|Hour|12|13|14|15|16|17|18|19|20|21|22|23|
|---|---|---|---|---|---|---|---|---|---|---|---|---|
|Exercise %|2.0|1.7|2.0|2.4|2.7|2.9|3.0|2.9|2.1|0.6|0.4|0.2|
|Social %|2.8|3.5|3.8|4.3|4.7|4.8|5.8|5.8|5.4|3.9|2.5|1.5|

Residents of 15 to 24 read the table two hours earlier than the clock, so their peak is 20:00. The two hours are chosen because they exercise later. For people over 55, f is 1.5 from 07:00 to 11:00 and 0.7 after 15:00 in the gym. On weekends f is 1.3 from 10:00 to 14:00 and 0.7 from 17:00 to 20:00 in the gym. For the first 28 days of January f is a further 1.3 in the gym, chosen for the usual new year rush. A range includes its start and not its end.

For 476 students at 20:00 the gym expects 476 × 0.030 × 0.25 = 3.57 people. At 08:00 it expects 1.55, at 04:00 none, and the games room at 20:00 expects 1.38. A tower of 1,000 on a January evening expects 9.75, still inside the standard gym's 10.

The whole number is floor(E) plus one if a seeded draw for that building, room and quarter hour is under the remainder. This count is an offer. The routine planner chooses who takes it, only from real residents who are free, allowed and able to arrive. If nobody is, the room is empty.

Terrace demand is also multiplied by weather. The factor is 0 at 8 °C and below, rises in a straight line to 1 at 20 °C, holds to 29 °C, then falls to 0.3 at 36 °C and stays there. At 14 °C it is 0.5. Multiply by 0.1 for rain above 0.1 mm an hour and by 0 when the door is locked. These points are chosen for people sitting still. In rain or a storm, people already outside go in within two minutes.

When students leave in May, R falls and the rooms go quiet.

### Getting in

Residents of the site enter with their fob, and each home may bring four guests, who leave with the resident. The player has the same right with a home or a booking there, or as someone's guest. Otherwise the doors are locked, and slipping in behind a resident is possible and counts as unauthorised. A resident who notices asks who you are here with. If you stay, the manager or guard asks you to leave, and after that `property-access-and-keys` decides whether it becomes trespass.

Noticing uses `perception.probe`, which needs a clear line and light. Indoors it reads the room's baked light image and returns 0 when there is none, so every room must publish one. Until it does, a resident notices within 3.0, chosen as conversation distance, when a physics ray between the two heads is clear.

Every door opens from the inside at all times without a fob.

### What the player can do

|Action|Input|Result|
|---|---|---|
|Use a machine or bench|E beside it|Takes the station from `furniture-interactions`. Moving ends it at once.|
|Change treadmill speed|Its own console buttons|0.8 to 23 km/h in steps of 0.5.|
|Book from a panel or phone|E, then choose a time|Books, or names the clash.|
|Play pool|E at the head of the table|The current break. Turning the view first moves the aim.|
|Light a barbecue|E on the knob|Lights in 2 s if gas is on.|
|Open or shut the lid|E on the handle|Moves in 0.6 s.|
|Cook|Left click with food in hand|Places it on the grill.|
|Sit, lie or tilt|E on a lounge chair|Moving gets up.|
|Move a chair|Walk into it or pick it up|It slides or is carried.|

### Contact, damage and gas

A person walking into a lounge chair moves it according to its 14 kg and slows for that contact. A running body can tip it and stumble. The barbecue counter, pool table and gym machines do not move for a person, who stops and may stumble. Someone lying on a chair that is hit gets the contact through the ragdoll owner.

Glass doors, mirrors and guard panels break into real pieces through the breakage owner. A missing guard panel is a real gap that people can fall through, and residents route 1.5 m away from it. A chair pushed over ICON's edge falls 19.65 m, lands at √(2 × 9.81 × 19.65) = 19.6 m/s and carries ½ × 14 × 19.6² ≈ 2,700 J into whatever it hits. The damage model settles the result.

An unlit burner with its valve open leaks 22.86 ÷ 38,000 = 0.000602 m³ a second, using 38,000 kJ in a cubic metre of gas. Under a shut lid holding a chosen 0.10 m³, 5% gas is reached after 0.005 ÷ 0.000602 = 8.3 s. Lighting it before then is normal. After that it flashes: the lid flies open, and people within 0.9 m take a burn and are pushed back. With the lid up the gas clears and nothing collects. If the pipe is broken, tell `explosions-and-blasts` the position and flow. Until that ships, the leak hisses, any flame there burns for as long as the valve is open, and nothing explodes.

If a runner falls the belt halts in 1.0 s and the body ends on the clear floor, never in a wall.

### What is remembered

Bookings, deposits and no-shows are saved. Chairs, balls and broken panels are saved by their own owners. An open lid shuts and a lit burner goes out when its area unloads, chosen so a grill cannot burn for days unseen. The building replaces a broken guard panel by 09:00 the next day, repairs other damage in three days, and locks the terrace until the panel is in. These times are chosen.

## States and edge cases

- **Two people want one slot.** The first commit wins. The other sees the clash and the next three free times.
- **Slot across midnight or a clock change.** Store the start instant and length. On 1 November 2026 a two hour booking from 00:30 ends at 01:30 standard time.
- **Booking then moving out.** Bookings after the end date are cancelled and refunded in full.
- **Party cancelled.** More than 7 days before, everything returns. Later, the $100 stays and the deposit returns. The 7 days are chosen.
- **Host never comes.** After 60 minutes the room is released and the fee kept.
- **Not enough money.** Economy answers `insufficient` with the shortfall and moves nothing. The booking fails.
- **Economy refuses for another reason.** Its calls answer at once, never late. After `stale`, read the two accounts again and retry once. Otherwise refuse the booking and say why.
- **The game closes between payment and booking.** Economy and this item save separately. Save the booking as pending with its serial first, then pay, then confirm. On load, look up each pending serial with `receipt`. Confirm the booking if the transfer exists and drop it if it does not.
- **Player is on a booked table or treadmill.** Nobody takes over. The person waits, asks once and picks something else.
- **Player stays past closing.** Lights dim after 10 minutes and staff may ask them to leave. The doors still open from inside.
- **Power cut.** Panels, screens and treadmills stop. Doors open from inside, and Property Access decides the fob side. Gas still lights by hand.
- **Rain starts mid-barbecue.** The cook shuts the lid and finishes. Others go in.
- **Fire alarm.** Every room empties by the nearest exit, and the terrace is no refuge unless its exit stair is there.
- **Room or building destroyed.** Cancel bookings with refunds, drop the anchors and stop offering the room.
- **Guard panel gone.** The terrace is locked from the building side at once, in any season.
- **Area unloads while someone is using it.** End their action cleanly and let the off-screen planner carry on. On return place them where it says.
- **Layout changes.** Keep the last good rooms until new ones are ready. Close a room that has no replacement, with refunds.
- **No homes recorded.** The site is `unresolved`. Published rooms may exist and stay empty.
- **Save made before this item.** The rooms appear and the player's possessions do not move. Anything where a wall now stands moves to the nearest clear floor.
- **Wheelchair users.** Every door gives 0.86 clear and every room a 1.50 turning circle, both chosen provisional access sizes. In the study room 0.16 of the circle passes under the open end of the table, so no leg may stand there. The terrace door is level.
- **Module failed.** An error thrown while features start stops the whole game, map included. Catch every roster, model and scene error in `setup`, log it and offer a service with no rooms. An error in `update` turns off only this item and whatever requires it. Cleanup then removes its meshes, doors, guests and anchors and leaves the building as it was. Pending bookings are settled at the next load.

## Interfaces

### Files

Put the module in `src/things/apartment-amenity-spaces/` with `thing.ts` and `index.ts`. The roster compiler, checker, tests and Blender recipes go in `tools/things/apartment-amenity-spaces/`, and compiled records and models in `public/assets/things/apartment-amenity-spaces/`. Its save is version 1 and holds bookings, their deposits and no-shows. Check it in `accepts`.

`roster.mjs build` compiles the records from checked-in evidence with no network. `roster.mjs check` builds twice and fails on any difference.

### What it provides

Export `Amenities`. Returned values are frozen and sorted by key. An unknown key gives undefined or an empty list. An unknown room kind, fixture or event name throws.

- `site(buildingKey)` and `sites(city)` return programmes, sizes, confidence and sources.
- `rooms(buildingKey)` and `room(key)` return kind, storey, shell key, exits, hours, limit and anchors.
- `demand(roomKey,minute)` returns E, the whole number offered and each factor.
- `slots(roomKey,from,to)` returns free and taken times. Only the booker and manager see a name.
- `book(actor,roomKey,interval,guests)`, `cancel(actor,booking)` and `arrive(actor,booking)` return committed or refused with a reason.
- `audit(city)` returns totals, unresolved sites, dropped terraces, rooms not built and missing sources.
- `subscribe(filter,listener)` reports `roomReady`, `roomClosed`, `slotChanged`, `terraceChanged` and `programmeChanged` after commit, and returns an unsubscribe function. A listener that throws is logged and skipped. Listeners only queue work.

Other items may place its pool table, barbecue counter, lounge chair, glass guard, booking panel and rules plate.

### What it uses

An ID in `requires` that is not installed stops every feature from starting, and `ctx.get` reaches only IDs listed there. Neither of this item's own two dependencies is built, so list neither until it is.

- **Spec only:** room furnishing, interior layout, interior runtime, furniture contract and interactions, study spaces, Occupancy, Housing, Routines, Property access, breakage, and falls and getting up. The names used below come from their specs.
- **No spec either:** `apartment-corridors-and-cores`, `gym-equipment`, `kitchens-generator`, `patio-and-outdoor-furniture`, `tabletop-and-bar-games-equipment`, `explosions-and-blasts`, `building-elevators`, `private-security-and-bouncers` and `party-system`.

Reach both groups through an adapter with a recorded fixture. Everything else named below is built. Require each in the milestone that first uses it.

- `apartment-corridors-and-cores` supplies the corridor door, landing, exit stairs and shared zones. This item asks it for a shared zone by storey, size and use, and gives back the door position and swing. If it cannot promise that, ask the [interior layout](interior-layout-generator.md) directly.
- [Room furnishing](room-furnishing-generator.md) places everything. Register the families through `registerFamily`, the room requirements through `registerProgramme`, then use `prepare`, `publish` and `release`. The building manager is the owner of a shared room. Keep its 0.90 walking strips and 0.35 approach space.
- [Interior shells](interior-shell-kit.md) build walls, floors and doors through `openShell`, and the [interior runtime](enterable-interior-runtime.md) loads them.
- [Furniture contract](furniture-asset-contract.md) and [furniture interactions](furniture-interactions.md) take each seat, station and lid. `gym-equipment` should supply the machines and their loops. Until it ships, use the `equipment` shapes and `gymEquipment` colliders from `src/fitness.ts` with plain sit, walk and run poses. They have no action today, so milestone 2 adds the use, belt and stop.
- [Study spaces](study-space-kit.md) take each study room through `attachStudy`, `setStudyBooking` and `setStudyDemand`.
- `kitchens-generator`, `patio-and-outdoor-furniture` and `tabletop-and-bar-games-equipment` supply the kitchen, the tables, umbrellas and covers, and foosball and table tennis. Until they ship, use a plain counter with fallback appliances, omit umbrellas and log it, build the two plain covers here, and use `pingPong` from `src/eng-ping.ts` and `foosball` from `src/west-foosball.ts`. Both already play with E.
- [Occupancy](building-occupancy-registry.md) and [Housing](housing-registry.md) give homes, bedrooms and residents through `units` and `occupants`. Without them use the estimate and leave rooms empty.
- [Routines](daily-routine-planner.md) takes the offered places through `register`. Without it no resident comes, except in a named test fixture.
- [Property access](property-access-and-keys.md) takes hours, fobs, guests and bookings through `bind` and answers `decide`. Without it, doors stay locked to people who do not live there.
- [Economy](economy.md) takes money through `open`, `transfer`, `refund` and `receipt`. Only the actor `world` may open an account, and only an account's owner may take money out, so the building is the actor for a refund. Give each producer consecutive serials from 1 and each side its account's current revision. A resident with no account cannot pay. Few have one today, so milestone 4 tests with a fixture account. [Game clock](game-clock.md) supplies time.
- **People you can talk to.** `crowd.selected` holds the nearest 43 on a computer and 26 on a phone, and nothing today adds a seated or standing person to it. Milestone 4 supplies guests, and milestone 6 everyone else, through `crowd.guests`, the hook planned in [personal records](personal-records.md) and [seniors' residences](seniors-residences.md). It is not built, and whichever item comes first adds it. Number people from 9×10¹² up, a range neither spec uses, and link each number with `residents.alias(number, id)`.
- [Weather](environment-state.md), [wind](wind-field.md) and [surface weather](surface-weather-layer.md) drive the terrace. Read `celsius`, `rateMmH`, `snowDepthM`, `ice` and `wind` from environment state.
- [Breakage](breakage-and-debris.md), [physics](physics-and-ragdoll.md), [damage](damage-model.md) and [falls](player-ragdoll-and-get-up.md) own contact results.
- [Level of detail](level-of-detail.md), [world streaming](world-streaming.md), [night lighting](night-light-rendering.md), [audio](audio-system.md), [localized text](localized-text-system.md) and [sign faces](sign-face-generator.md) own their usual parts.

### Who uses it

No wishlist item depends on this one. The tower items, `party-system`, `social-study-group`, `sport-gym-workouts`, `game-pool`, `job-property-manager` and `rooftop-equipment-and-solar` can read rooms and anchors. Roof equipment must keep off terrace rectangles. `game-pool` and `pub-and-bar-interiors` should use this pool table.

### Existing game

Nothing is replaced. `poolTable` in `src/west-pool.ts` has callers in nine files. Eight are campus rooms and `city-wmrc-pavilion` is the city's recreation complex. All keep their tables. The new Blender table drives the same `Billiards` class, which is already exported with `reset`, `hit` and `advance`. Keep `gymEquipment`, `pingPong` and `foosball` as they are.

ICON today lets the player into its ground floor shops only. Keep those, the passage, the planters and every collider. Until a tower interior opens, the live city gains only what stands on the roof, and the player reaches the rooms only in the inspection scene.

## Coverage

The want line maps to three gym sizes with treadmills, with racks in all but the compact one, where a rack does not fit beside safe treadmills. It maps to one, three or six bookable study rooms, two sizes of games room with a pool table, two of party room with a full kitchen, and three of terrace with barbecues and lounge chairs. The roster and area formula decide which student and condo buildings have them. The hourly table fills them when residents really use them.

Waterloo coverage is the 84 mapped blocks plus towers added by later classification work. Kitchener coverage is every confirmed tower there. Two are in no map data yet and must be found by address in the roster survey: Charlie West at 60 Charles Street West and Station Park at 5 and 15 Wellington Street South. Charlie West lists a gym, a yoga room, table tennis, and a party room with a full kitchen beside a sixth floor terrace with gas barbecues. Station Park lists fitness and yoga rooms, a pool table, foosball, and a terrace with gas barbecues.

There are 3 gyms, 1 study room, 2 games rooms, 2 party rooms and 3 terraces, which is 11 layouts. Each has two finishes, student and condo, and mirrors left to right, which gives 44 forms. Neighbouring sites never share finish, mirror and accent colour together.

## Art direction

These rooms are a little worn. Student rooms have hard floors, one strong accent wall and scuffs at chair height. Condo rooms have warmer lamps, wood grain panels and fewer marks.

- **Gym.** Black speckled rubber, white walls, a mirror with fingerprints at hand height, one ceiling fan and cool light.
- **Study room.** Clear glass front with a frosted band, and marks left on the whiteboard.
- **Games room.** Dark walls, a long lamp 0.85 above the table bed, chalk dust on the rail and worn cloth at the break spot.
- **Party room.** Pale counter, steel fridge and tape marks on the wall from the last birthday.
- **Terrace.** Grey pavers with darker joints, faded sling fabric, grease below the barbecue lid, and warm bulbs on a sagging wire.

Use the material library for rubber, glass, steel, wood, cloth and concrete. Text is limited to small plates with the room name and number, the rules plate and the booking panel. Building names appear as words with no copied logo. Rules are short original sentences, such as "Last song 11:30".

Build the pool table, barbecue, lounge chair, guard, panel and plate in Blender. Render each beside the approved Arts Quad bench from the [reference set](art-reference-set.md) in the standard rig.

### Detail and cost

|Part|Triangles each|Most in view|Total|
|---|---|---|---|
|Barbecue counter|5,000|3|15,000|
|Lounge chair|2,400|12|28,800|
|Guard panel and post|60|54|3,240|
|Light post with its wire|300|8|2,400|
|Pool table|6,000|1|6,000|
|Pool balls|320|16|5,120|
|Cues|120|6|720|
|Booking panels|600|2|1,200|
|Plates|100|4|400|

The total is 62,880, so the ceiling is 63,000 triangles for this item's own full detail parts, with a terrace and a games room both in view. Instancing gives 8 colour draws on the terrace, 4 at the pool table and 3 for panels, screens and plates, or 15. Allow 12 more in each shadow pass.

All six families share one 2,048 × 2,048 set of colour, normal and roughness maps in ETC2 RGBA8. Each map with its smaller levels is 5,592,405 bytes, so three are 16.00 MiB. One 1,024 map for panels and plates adds 1.33 MiB, for 17.33 MiB in total, loaded once for both cities. The rooms' baked light images are extra. Measure them in milestone 6.

Machines, kitchens, tables and people are charged to their own items. The whole frame must still pass the [performance budget](performance-budget.md): 1,500 calls and 5,000,000 triangles on a laptop, and 1,200 and 4,000,000 on a phone. Its recorded room to spare is 469 calls and 1,326,631 triangles on the laptop and 241 and 684,837 on the phone. Those figures were measured for that item, and this item's own cost is a chosen ceiling that nobody has measured. With one shadow pass it uses 27 calls and at most 126,000 triangles, about 11% and 18% of the phone's.

Seen from the street, each terrace becomes one merged shape of at most 1,500 triangles in two draws. With all ten possible podium roofs in view that is 15,000 triangles and 20 draws. A room behind a window is drawn only when level of detail says the player can see into it.

A simpler model may be used only when the picture is the same. The detail check in the shared setup decides. If the simpler one fails, keep the full one.

## Milestones

```json
[
  {
    "title": "Decide which towers have which shared rooms",
    "goal": "Compile the dated roster of towers in both cities with homes, area sums, published lists and inferred programmes, and build the walkable inspection scene that shows rooms before tower interiors are open."
  },
  {
    "title": "Open the apartment gyms",
    "goal": "Build the compact, standard and large gyms with treadmills, cycles, racks, weights and mirrors, each usable by the player and safe to step away from."
  },
  {
    "title": "Open study rooms and games rooms",
    "goal": "Build study rooms with door panels and working bookings, and games rooms with a modelled pool table that plays with the existing ball physics."
  },
  {
    "title": "Open party rooms with kitchens",
    "goal": "Build both party rooms with full kitchens, posted limits, bookings, fees and deposits, and host a real resident's party that ends on time."
  },
  {
    "title": "Build the rooftop terraces",
    "goal": "Build three terrace sizes with glass guards, gas barbecues and lounge chairs that change with season, weather and night, and draw ICON's terrace in the live city."
  },
  {
    "title": "Fill the rooms with real residents at real hours",
    "goal": "Offer places by hour, age, season and weather so that real residents come and go, with correct access for residents, guests and strangers."
  },
  {
    "title": "Finish both cities and prove the cost",
    "goal": "Give every eligible tower in Waterloo and Kitchener its rooms, and meet the drawing and memory budget with no visible change in detail."
  }
]
```

## Acceptance checks

### Shared setup

Milestone 1 supplies `node tools/things/apartment-amenity-spaces/check.mjs N --out DIR`. It opens fresh desktop Chrome at 1,440 × 900, scale 1, with `?qa` and empty storage, and installs `prime` from the [capture harness](capture-harness.md) so that dates, timers and random draws are fixed. Every case has `sky` Clear, `seed` 12345 and `when` 2026-10-06T20:00:00-04:00, a Tuesday, unless a check says otherwise. Freeze the game, clear the controls and use no input except what is listed. A harness case can send only keys, mouse and touch, so this checker makes the service and `walk` calls itself.

Tower interiors do not exist yet, so Milestone 1 builds an inspection scene in the game's own renderer. The player starts at U, then the checker opens the scene through `amenityQA`, which does not exist today and is added only on localhost with `?qa`. Its calls are `open(fixture)`, `ready()`, `place(pose)`, `render(view)`, `at(instant)`, `weather(pins)`, `enabled(on)`, `info()`, `detail(mode)`, `force(draws)` and `close()`. `at` pins the clock through `walk.clockQA`, because `walk.waterloo.set` takes whole minutes only. `weather` passes environment state fields to `walk.environmentQA.capture`. `enabled` switches this item's drawing and work for comparisons.

Room fixtures have their floor centre at (0, 0) with the floor at 0 in the scene's own frame, away from the live ground, which is 5.17 high at that point. The terrace fixture uses ICON's real coordinates, outline and height. Milestone 1 must hand the scene's floors, walls and doors to the player's own `Physics`. The shell kit's `fixturePhysics` is a separate test world that does not carry the player. Furnishing, residents, routines and access come from recorded fixtures, named in each result, until the real owners ship. A reload closes the scene, so open the same fixture again afterwards. When a tower interior opens, repeat the check there.

In the live world call `walk.go` and require true, then `walk.update(0,true)`, await `walk.streaming.drain()` and call `walk.render()`. In the scene await `ready()`. A pose inside a wall or with a loading message fails the setup.

Poses are x, z, yaw and pitch in metres and radians. The camera looks along (−sin yaw, −cos yaw).

|Name|Pose|Where|
|---|---|---|
|G|−3.60, −1.00, −1.5708, 0.08|Standard gym, inside the west door looking east|
|S|−1.45, 1.05, −0.70, 0.08|Study room, inside the door|
|R|3.80, 0.00, 1.5708, 0.08|Standard games room, looking west at the tables|
|P|−0.80, 0.00, −1.5708, 0.08|Standard party room, kitchen behind, terrace doors ahead|
|T|249.63, −688.26, −2.642, 0.08|ICON terrace, at its north end looking along it|
|X|206.40, −618.02, −0.663, −0.10|Live world, open ground, 68 m from the podium edge below the terrace|
|XF|148.71, −590.78, −0.873, −0.10|Live world, the same side from 127 m|
|U|246.28, −244.24, −1.15, 0.06|Live world, University Plaza, unchanged control|

By map data T is 2.0 m inside its terrace edge. X is 45 m and XF 8.5 m from the nearest building, on dry ground at 7.64 and 7.13. From both, the lines to the terrace's near long side clear every building and the widest crown of every mapped tree. Nearer Phillip Street the tree at (214, −654) hides the roof. Parked and moving cars were not checked.

At each pose take the normal following view C at 0 s. Take the wide view W at 1 s from an independent fixed camera. The first five are the scene's own. The harness fixes its cameras at 56°, so the live ones use that:

|Pose|Camera (x, height, z)|Aimed at|Vertical field|
|---|---|---|---|
|G|−4.2, 2.4, −3.2|1.5, 0.8, 1.0|75°|
|S|1.6, 2.4, −1.3|−0.6, 0.7, 0.5|80°|
|R|4.4, 2.4, 3.6|−1.8, 0.8, −0.5|75°|
|P|−4.2, 2.4, −3.2|2.0, 0.8, 1.0|75°|
|T|231.59, 45.84, −667.03|254.42, 28.84, −679.48|55°|
|X, XF|24 m behind the player, 30 m above the ground at the player|254.42, 29.84, −679.48|56°|
|U|24 m behind the player, 30 m above ground|21 m ahead, 1 m above ground|56°|

Run listed operations from 2 s, one per second. Repeat C and W after the last. Save lossless images and look at them. For a detail check draw the same frozen frame with full models forced and then with the chosen level, subtract, and allow no channel to differ by more than 1.

### Milestone 1

1. Milestone 1 runs `roster.mjs check` with rows in order and reversed. Expect identical files, 148 apartment blocks, 91 of five or more storeys, 7 left to other items and 84 kept. Expect every record to have a confidence, a source and a date.
2. Milestone 1 evaluates the area rule. Expect 0 for 49 one-bedroom homes, 45 for 50, 321.3 for Fergus House, 300.3 for myREZ and 635 for `kitchener-2166381`. Expect ladder totals of 35.0, 293.4 and 496.8 for 45, 321.3 and 635, and 190.8 for Fergus House after its published list. Expect 720.8 for ICON.
3. Milestone 1 at G, S, R, P and T draws bare shells with coloured rectangles for equipment and clear zones. In C and W expect no two solid rectangles to overlap, each clear zone inside its room, and a 0.90 path from the door to every station. At T expect the rectangle inside the roof outline by at least 2.85 m.
4. Milestone 1 edge case feeds a tower with no homes, a published court, a roof 9 m wide and a duplicate block. Expect `unresolved`, `published, not built` with no door, no terrace with the reason, and one owner. Then make the roster file fail to load and expect the game to start with no amenity rooms and one logged error. C and W at X and U must match a build without this item exactly.

### Milestone 2

5. Milestone 2 at G shows three treadmills facing the window, two cycles, a rack, a bench, hand weights, a cable station and a mirror. In W expect all of them on the floor, none crossing a wall, and the lit windows of the room visible. Repeat for the compact and large gyms from the same corner offsets.
6. Milestone 2 at G walks to the nearest treadmill, presses E, sets 10 km/h on the console, runs for 10 s, then holds S. The belt covers 10 ÷ 3.6 × 10 = 27.8 m while the player stays over the deck within 0.10 m. Holding S must end it in the same frame as the input is read, with the feet on the floor and no snap over 0.05 m.
7. Milestone 2 edge case forces a fall at 15 km/h. Expect the belt to stop within 1.0 s and the body to rest inside the 2.00 clear floor. Send two residents to one machine in the same step and expect one to win and the other to choose another place. Close the scene mid-run and reopen it, and expect no held station.

### Milestone 3

8. Milestone 3 at S shows a table, four chairs, a screen, a whiteboard and a lit panel by the door with today's times. In W expect every chair to pull out 0.75 without touching a wall. Outside the door expect the panel to be readable from 1.0 m.
9. Milestone 3, at noon, books 19:00 for three hours and two other slots, then tries a fourth active booking. In fresh runs it tries 3.5 hours and 8 days ahead. Expect three successes, then three named refusals. With `at`, move the clock to 19:14:59 with nobody there and expect the room held. At 19:15:00 expect it free. Capture C and W at S before and after.
10. Milestone 3 at R shows the pool table under its lamp, table tennis, foosball and room to walk round all three. Render the pool table beside the reference bench. Press E at the head of the table and expect a break. Give one angle to this table and to the current campus table, and compare every ball position each second until both stop or 12 s pass. Expect a difference of 0, since both use one simulation.
11. Milestone 3 edge case breaks at both ends of the aim, −0.043 and 0.043, and walks out while the balls roll. Expect every ball potted or inside the rails, none on the floor, the shot over within 12 s, and a full rack at the next press. Cut the power and expect dark panels with doors that open from inside. With four fixture players at the table, join as a fifth and expect to be able to watch only.

### Milestone 4

12. Milestone 4 at P shows the long table, chairs, sofas, screen and glass doors, with the kitchen behind. In W expect sink, range, hood, fridge and island with 0.90 between run and island. The plate reads 49, and 23 in the compact room.
13. Milestone 4 sets the clock to noon on Wednesday 7 October 2026 and books Friday 9 October from 19:00 to 23:30 for a fixture resident with 100,000 cents and 18 fixture friends. Expect one transfer, leaving 40,000 with the resident and 60,000 in the building's escrow account. At 20:00 expect at most 19 guests and host together, each with a home and a reason to be there, and an ordinary conversation to open with one of them through `crowd.guests`. At 23:30 the music stops, and by 00:00 the room is empty. Next noon expect 50,000 back, or in a fresh run 40,000 if a spill is left. Capture C and W at 18:00, 20:00 and 00:05.
14. Milestone 4 edge case cancels at 8 days and at 6 days, and expects 60,000 and then 50,000 cents back. Book with 59,999 cents and expect `insufficient`, a shortfall of 1, no charge and a free slot. Close the page after the transfer and before the confirmation, and expect the reload to confirm one booking with one charge. Reload during the party, open the same fixture, and expect one booking, one charge and no doubled guests. Offer 50 fixture residents to the standard room's admission count and expect the 50th to be turned away while the player is not blocked. Capture C and W at P after each reload.

### Milestone 5

15. Milestone 5 at T, at 2026-07-14T18:00:00-04:00, shows three barbecues, twelve lounge chairs, four tables, the sofa group and glass on every open side. In W expect all of it inside the guard and clear of both towers. Render the barbecue and chair beside the reference bench.
16. Milestone 5 at X and XF compares the live street with a build without this item. By geometry from X, the roof edge hides anything below 0.86 m at the near long guard as seen by the following camera at height 8.54: (27.84 − 8.54) ÷ 72.3 × 3.2. Expect the light posts there to show about 2.1 m and the glass its top 0.2 m. From XF it hides 0.44 m, so expect about 2.6 m of post and 0.6 m of glass. Nothing below the roof may change.
17. Milestone 5 at T walks into a lounge chair, then lights a barbecue, lies on a chair, tilts it through five positions and gets up by moving. Expect the chair to slide with both bodies losing speed, a flame within 2 s, and the head and heels on the chair within 0.02 m.
18. Milestone 5 edge case opens a valve unlit with the lid shut, and lights it after 8.0 s and, in a fresh run, after 8.6 s. Expect a normal flame, then a flash with the lid thrown open and a burn within 0.9 m only. Break a guard panel and push a chair out. Expect a real gap, a fall of about 2.0 s, residents staying 1.5 m away and the terrace locked until 09:00 next day.
19. Milestone 5 repeats C and W at T on 2026-01-20T17:30:00-05:00 with `snowDepthM` 0.20, on 2026-07-14T21:30:00-04:00, and that evening with `precipitation` rain and `rateMmH` 8. Expect stacked and covered chairs with a covered grill, then warm lamps with readable faces, then wet pavers and four fixture people gone inside within two minutes. With `wind` [17, 0] expect the door to refuse from inside the building and open from the terrace.

### Milestone 6

20. Milestone 6 calls `demand` for a fixture tower of 476 students. Expect 3.57 for the gym at 20:00, 1.55 at 08:00 and 0 at 04:00, and 1.38 for games at 20:00. Expect 9.75 for 1,000 students at 20:00 on 12 January 2027. For the terrace expect weather factors of 0, 0.5, 1, 1 and 0.3 at 8, 14, 20, 29 and 36 °C.
21. Milestone 6 plays a full Tuesday at G in the fixture tower with the real routine planner, or its recorded fixture until it ships, naming which was used. Force every remainder draw to 0.5. Expect 4 offered places at 20:00, 2 at 08:00 and 0 at 04:00. Every person must be a resident or a named guest who arrives through the door and goes home or to their next plan. Capture C and W at each hour.
22. Milestone 6 edge case empties 80% of homes from 1 May and expects 95 residents and 0.71 at the gym at 20:00. Remove Occupancy and expect empty rooms, no error and no invented people. Try the door as a resident, a guest, a stranger and a stranger following a resident. Expect in, in, refused, and in but unauthorised. Stand 2.5 m in front of a resident in the lit gym as the stranger and expect to be asked who you are here with, and not when a wall is between you. Capture C and W after each.

### Milestone 7

23. Milestone 7 runs `audit` for both cities. Expect all 84 mapped blocks, every confirmed Kitchener tower, Charlie West and Station Park, each with rooms or a stated reason for none. In the inspection scene, view C and W of every site's largest room and terrace and list anything that floats, sinks, crosses a wall or blocks a door.
24. Milestone 7 at T with the party room open, and at R, warms for 5 draws and reads `info()`. Compare after `enabled(false)`. Expect at most 63,000 triangles and 15 colour draws, with shadow draws listed apart, and at most 17.33 MiB from adding the bytes of each loaded texture level. At X expect at most 1,500 triangles and 2 draws for one roof. At U expect zero added draws, triangles and changed pixels.
25. Milestone 7 at T and X times 120 frames with this item off and on in alternating blocks of 20. Use a page without `prime`, which replaces the timer. Expect the median to rise by at most 0.5 ms, chosen as 3% of a 60 frame per second budget. First record the spread between two blocks with the item off, and if it passes 0.5 ms use more frames. The whole frame must stay inside the laptop and phone ceilings above. The phone is an emulated profile on the same Mac.
26. Milestone 7 edge case moves the camera from X to XF, 63.8 m, and back three times at 14 m/s, and separately from 1 m to 40 m from a lounge chair in 1 m steps, running the detail check at every switch. Cancel every second load. Expect no failed check, no missing roof, no flicker at one distance, and no growth in listeners, textures or bookings after the third return.

## Out of scope

- Corridors, lifts, lobbies, laundries, bike and garbage rooms, and the towers themselves.
- Basketball courts, saunas, pools, bowling lanes, guest suites and dog washes, beyond recording them.
- Campus and seniors' residences, community housing, public gyms, pubs and paid pool halls.
- Rules, scoring and opponents for the table games.
- Workout benefits, party invitations, mood and drinking.
- Cooking results beyond placing food on heat.
- Matching the private floor plans of real buildings.
