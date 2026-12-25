# Home bathrooms, ensuites and powder rooms

## Summary

Every generated home in Waterloo and Kitchener has bathrooms that fit its age, its size and the people who live there. There are main baths, ensuites, two-piece powder rooms, three-piece basement baths and the shared baths of student rentals. Each one has tiled wet walls, a basin or vanity, a mirror that really reflects, towels and toiletries that belong to named residents, and one of four visible levels of cleanliness. In the morning residents use them one at a time behind a bolted door, and the others stand in the hall and wait. The rooms are assembled from six arrangements and a small kit of original parts, never by hand.

## References

I checked these on 24 December 2026 without running the game or playing video. Every timing below comes from a finished spec that counted it, and names that spec.

- [2024 Ontario Building Code, section 9.29](https://buildaid.co/obc-section/9-29/), third-party copy, matching the [City of Markham builder tip](https://www.markham.ca/sites/default/files/about-city-markham/Bulider%20tips/TIP+8-2015-Waterproof+wall+finish+around+bathtubs.pdf) of March 2015. Waterproof finish reaches at least 1.8 m above the floor in a shower stall, 1.2 m above the rim of a tub with a shower and 400 mm above the rim of a tub without one. Take these as the lowest legal tile heights.
- [BC Building Code 9.31](https://free.bcpublications.ca/civix/document/id/public/bcbc2012/ep001029.31), 2012 edition. A dwelling needs a lavatory, a bathtub or shower and a toilet, as a search extract of Ontario's code also says. So the common full bath can never be dropped.
- [NKBA planning guidelines](https://static1.squarespace.com/static/5e59b7a4f8286310c13d30b5/t/623e91d067470403a461354b/1648267754293/NKBA+Code.pdf), dated 2022 by its address. They ask for 30 in (762 mm) of clear floor in front of a fixture and at least 30 in between the centres of two basins. Shower controls sit 38 to 48 in above the floor. The 15 in (381 mm) toilet side distance comes from [this summary](https://roomsketch3d.com/help/room-planning/bathroom-layout-and-clearances), updated 9 December 2026.
- [171 David Bergey Drive, Kitchener](https://wrxpropertygroup.com/listing/171-david-bergey-drive-kitchener-40874174/), listing read as of 2 November 2026, house built in 2009. It has a 1.4 by 1.7 two-piece on the main floor, a 2.4 by 2.8 four-piece and an ensuite upstairs, and a 1.8 by 2.2 three-piece in the basement. The page says feet, which is impossible, so I read metres. Take all four room types and the larger sizes.
- [251 Lester Street, Waterloo](https://amberstudent.com/places/251-lester-st-waterloo-on-2606164380748), available from 21 December 2026. Five private bedrooms share two bathrooms. Take that ratio for students.
- [Canvas Builds, Kitchener-Waterloo bathrooms](https://www.canvasbuilds.ca/areas-we-serve/kitchener-waterloo/bathroom-renovation), undated. One local bath went from a curtain shower and pedestal sink to large-format tile and a floating vanity. Take both looks.
- [MAAX Olio 6030 tub](https://maax.com/product/olio-6030-acrylx-alcove-bathtub/141431/141431-l-000-002), undated. It is 60 by 30 in with an 18 in skirt and a well of 45.75 by 22.25 by 14.75 in. Take the sizes, not the design.
- [Kohler K-3577 sheet](https://resources.kohler.com/onlinecatalog/pdf/K-3577_spec.pdf), 4 December 2018. The toilet is 27-1/2 in (699 mm) deep and uses 4.8 L. A search extract for a sister model gives 18-1/4 in (464 mm) wide and 28-3/4 in (730 mm) high.
- [Home Depot Canada 30 in vanities](https://www.homedepot.ca/product/home-decorators-collection-vistara-30-inch-w-x-19-inch-d-freestanding-bath-vanity-with-black-handle/1001725617), undated search extract. Depths run from 398 to 546 mm and heights from 876 to 893 mm.
- [Antique wall tile, circa 1950 to 1960](https://www.historichouseparts.com/antique-pink-ceramic-wall-tile-4-1-4-x-4-1-4-circa-1950-1960.html), search extract. Glazed wall tile was 4-1/4 in (108 mm) square, in pink, pale green and blue.
- [Showering time-of-day analysis](https://map-testing.com/wp-content/uploads/2022/10/Time-of-Day_shower_report-Jan_20-2017.pdf), January 2017, from about 58,000 logged showers in the USA and Canada. People take 0.69 showers a day, each about 7.8 minutes long. Between 06:00 and 09:00 fall 29.5 percent of them. The [2016 end-use study](https://www.circleofblue.org/wp-content/uploads/2016/04/WRF_REU2016.pdf), search extract, gives 5.0 flushes per person per day.
- The Sims 2 and The Sims 4, through search extracts of the [Sims wiki](https://sims.fandom.com/wiki/Bathtub) and [StrategyWiki](https://strategywiki.org/wiki/The_Sims_2/Plumbing/Showers_and_Tub). Tubs and showers grow visibly dirty with use, faster with sloppy users. Take that idea, but no hygiene meter and no timing.
- [Three.js reflection guide](https://threejsresources.com/guides/reflections), undated search extract. A planar reflector draws the scene again for each mirror. The game already uses one in [eng-court.ts](../../src/eng-court.ts).
- Dependencies: [room-furnishing-generator](room-furnishing-generator.md), [interior-finish-palettes](interior-finish-palettes.md), [furniture-interactions](furniture-interactions.md), [interior-layout-generator](interior-layout-generator.md), [container-contents](container-contents.md), [student-lodging-houses](student-lodging-houses.md) and [daily-routine-planner](daily-routine-planner.md).

The game has no generated home bathroom today. Existing washrooms are mostly labels on closed doors. The gallery has modelled stalls in `city-gallery-service.ts`. Nothing is replaced or deleted.

## Player experience

I open a door off an upstairs hall. The tub runs across the far wall under a curtain, the toilet is beside it and the sink is close to the door. Pale green tile stops at chest height with a darker cap. I walk in, turn, and see myself in the cabinet mirror. I tap E at the sink and water runs over my hands.

The next house is a student rental. Four toothbrushes stand in one cup, four towels in different colours crowd the hooks, and a plastic caddy hangs from the shower arm. The grout is dark, the mirror is flecked and there is an empty roll on the tank. Nobody thinks it is their turn.

At nine minutes past seven the bathroom door is shut, with light under it. One student leans on the hall wall with a towel over an arm and another stands behind. The bolt clicks, the first one comes out into the hall, and the next goes in. I can try the handle, and it rattles and stays shut. I am never put in the line or told to wait. If the room is open and empty I can walk in ahead of them.

A good version lets you guess the decade, the number of people and how they live from the doorway. A bad version has a door that hits the vanity, a tub that floats off the wall, a grey rectangle for a mirror, the same three bottles in every home, a crowd pressed against the door, a retired couple's bath as filthy as the student one, or four students who all wait at 07:00 exactly.

## Behaviour and numbers

### Who decides what

interior-layout-generator owns walls, doors, wet walls and the reserved space for each fixture. This item asks it for rooms, fills them, and owns the arrangement, wall tile, vanity box and counter, mirror, towel bars, visible toiletries, cleanliness, waiting points and morning visits. furniture-interactions owns water, flushing, reservations and the order of the line. interior-finish-palettes owns the year of the room, floor, fixture colour, cabinet front and metal.

### Which bathrooms a home asks for

The layout already gives each home one common full bath for up to four sleepers, two for five to eight and three for nine. Keep that rule. This item asks for extra rooms with one draw each. Draw `floor(100 × geo.random(resident-model seed(JSON.stringify([worldSeed, homeKey, 'bathroom', slot, purpose])))())`, where purpose is `powder`, `ensuite` or `basement`. Ask for the room when the draw is below the rate. Set is the construction set from interior-finish-palettes. All rates are chosen, because I found no local count of bathrooms by age. Powder rooms and ensuites rise toward newer sets because the 2009 listing has all four rooms.

|Construction set | Powder room | Ensuite | Basement three-piece|
|---|---:|---:|---:|
|A, to 1919 | 15 | 5 | 15|
|B, 1920 to 1944 | 15 | 5 | 20|
|C, 1945 to 1964 | 15 | 5 | 35|
|D, 1965 to 1979 | 45 | 15 | 35|
|E, 1980 to 1989 | 70 | 45 | 35|
|F, 1990 to 2004 | 85 | 65 | 35|
|G, 2005 to 2009 | 90 | 80 | 30|
|H, 2010 onward | 90 | 90 | 25|

- A powder room needs two or more floors above ground and goes on the entry floor.
- An ensuite needs three or more bedrooms and opens only from the largest bedroom.
- A basement bath needs a basement that already exists and is not a separate suite. Never add a basement for it.
- An apartment of two or more bedrooms uses only the ensuite column. A smaller apartment asks for nothing extra.
- A licensed student rental follows student-lodging-houses, with one, two and two common baths for four, five and six bedrooms, and asks for nothing extra.
- A sourced plan or an explicit room list always wins over a draw.

If the layout cannot fit everything, drop the basement bath first, then the powder room, then the ensuite, and try again after each. Never drop or shrink the common full bath. Record each dropped room and its reason.

### Six arrangements

Local coordinates are metres. `u` runs across the room from the wet wall and `v` runs from the door wall to the far wall. Every rectangle is `u from–to, v from–to`. Mirror `u` when the wet wall is on the other side.

|Code and use | Room | Fixtures | Door|
|---|---|---|---|
|M, main or shared bath | 1.60 × 2.20 | vanity 0–0.53, 0–0.61; toilet 0–0.699, 0.761–1.221; tub 0–1.60, 1.438–2.20 | hinge at u 1.50, opens in|
|C, basement or small ensuite, or second student bath | 1.60 × 2.20 | vanity and toilet as M; shower 0–0.80, 1.40–2.20 | as M|
|L, large main bath | 2.40 × 2.80 | vanity 0–0.53, 0–1.219; toilet 0–0.699, 1.37–1.83; tub 0–1.524, 2.038–2.80; linen cupboard 1.80–2.40, 2.35–2.80 | hinge at u 2.30, opens in|
|E, large ensuite | 2.40 × 2.80 | double vanity 0–0.53, 0–1.524; toilet 1.701–2.40, 1.151–1.611; shower 0–1.524, 1.986–2.80 | hinge at u 2.30, opens in|
|P, small powder room | 1.00 × 1.60 | basin 0–0.30, 0.12–0.58; toilet 0.37–0.83, 0.901–1.60 | outward or pocket|
|Q, larger powder room | 1.40 × 1.70 | vanity 0–0.40, 0–0.61; toilet 0.55–1.01, 1.001–1.70 | hinge at u 1.35, opens in|

M, C and P use the layout's default room sizes. L, E and Q come from the listing. Ask for the larger size first when the home has 140 m² or more of finished floor above ground, a chosen limit, and take the default size when that is refused.

These use the layout's 0.94 by 0.04 m leaf, a body of 0.30 m radius and the layout's 0.35 m approach circles.

- The nearest fixture to the hinge is 0.970 m away in M and C, 1.770 m in L, 1.151 m in E and 0.950 m in Q. The leaf's far corner sweeps √(0.94² + 0.04²) = 0.941 m, so every door opens fully.
- The toilet's centre is at least 0.381 m from the wall or the next fixture on both sides. In M the two distances are 0.991 − 0.610 = 0.381 m and 1.438 − 0.991 = 0.447 m.
- The floor in front of the toilet is 1.60 − 0.699 = 0.901 m in M, C and P, above 0.762 m. In Q it is 1.001 m. In E it is 1.701 − 0.53 = 1.171 m.
- Standing points in room coordinates are as follows. A point is the centre of a clear 0.35 m circle with the door parked.

|Code | Basin | Toilet | Tub or shower | Linen|
|---|---|---|---|---|
|M | 0.88, 0.355 | 1.049, 0.991 | 1.049, 1.088 | none|
|C | 0.88, 0.355 | 1.049, 0.991 | 1.15, 1.80 | none|
|L | 0.88, 0.61 | 1.049, 1.60 | 1.049, 1.688 | 2.05, 2.00|
|E | 0.88, 0.762 | 1.351, 1.381 | 0.90, 1.636 | none|
|P | 0.65, 0.35 | 0.65, 0.55 | none | none|
|Q | 0.75, 0.355 | 0.78, 0.65 | none | none|

Points may overlap because one person has the room. The basin point lies inside the door's swing. A moving door that touches a body stops, as door-handling already requires, and neither the body nor the fixture is pushed.

In P the 0.30 m deep basin leaves 0.70 m beside it. The layout's 0.40 m deep basin would leave 0.60 m, which fails its own 0.601 m rule.

M replaces the reserved 0.80 m shower with a tub through room-furnishing-generator's rule for replacing a trial group in the same validation pass. If that pass refuses, use C, which is still legal.

If neither end wall can hold the door, try the mirrored arrangement, then an outward door, then a pocket door, in the layout's own order. If no arrangement passes in an actual room, keep the basic fixtures from the layout's reservation, finish them with this item's materials, and report the room as `plain`.

### Fixtures and joinery

Until plumbing-fixtures registers its range, ship one plain member of each role below, and swap it by role when a registered part fits the same rectangle.

|Part | Size | Source|
|---|---|---|
|Toilet | 699 deep × 460 wide × 730 high, seat at 400 mm | Kohler sheet and extract, seat height chosen|
|Tub | 1,524 × 762 mm, rim at 457 mm, well 1,162 × 565 × 375 mm | MAAX sheet|
|Filler ledge in M | 1,600 − 1,524 = 76 mm, tiled, at rim height, on the end away from the taps | arithmetic|
|Small shower | 800 × 800 mm tray, 90 mm curb, open side facing the room | layout reservation, curb chosen|
|Large shower | 1,524 × 814 mm tray, glass panel 914 mm wide | chosen to fill the end of E|
|Shower head | 2,030 mm above the floor or tub deck | chosen to clear a 1.74 m body|
|Valve | 1,100 mm above the floor in a shower, 750 mm at a tub | inside the 965 to 1,219 mm range, and between the tub's 457 mm rim and the guideline's 838 mm|
|Vanity | 876 mm high to the counter top, 530 mm deep | retail extract, depth chosen|
|Vanity box | 495 mm deep, toe kick 102 high × 76 mm deep | chosen from common stock|
|Powder vanity Q | 400 mm deep | chosen so the 0.94 m door clears, inside the 398 to 546 mm retail range|
|Pedestal basin | 560 wide × 480 deep × 840 mm high | chosen, for sets with no vanity|

A cabinet front spans the box between 3 mm gaps. A 610 mm vanity has two doors of (610 − 9) / 2 = 300.5 mm. A 1,219 mm vanity has two doors and one bank of three drawers, each (1,219 − 12) / 3 = 402.3 mm wide. A 1,524 mm vanity has four fronts of (1,524 − 15) / 4 = 377.25 mm. Every width is inside the palette item's 228.6 to 914.4 mm range. Door height is 876 − 38 − 102 − 6 = 730 mm. With a 30 mm stone counter it is 738 mm. E's two basins sit 762 mm apart, at v 0.381 and 1.143.

The tap, towel bar, hooks, paper holder, shower trim and mirror clips all use the palette's `metal`.

### Tile

Floors come from the palette. Walls are supplied here, because the palette has no wall tile. The set is the bathroom's last gut year, not the year of the house. Row 1 and row 2 are the palette's own rows.

|Set | Wall tile and field size | Height outside the wet area | Colour, row 1 / row 2|
|---|---|---|---|
|A | white brick tile, 152 × 76 mm | 1.22 m | #ECEAE2 / #ECEAE2|
|B | white brick tile, 152 × 76 mm, black cap | 1.22 m | #ECEAE2 / #E9E1CB|
|C | square glazed tile, 108 mm, dark cap | 1.22 m | keyed: pink #D9A9A6, blue #A9BFCB, yellow #DDCF9E / green #BFCDB4|
|D | square glazed tile, 108 mm | wet area only | #D8C7A0 / #C9BE9B|
|E | moulded surround, no joints | wet area only | #E8DCC4 / #F3F1EA|
|F | square tile, 152 mm | wet area only | #F0EDE6 / #E8DCC4|
|G | tile, 254 × 203 mm, one accent strip | wet area only | #DDD0B8 / #CDBFA6|
|H | large tile, 610 × 305 mm, or brick tile | wet area only | #C9C8C3 / #F2F2EF|

The 108 mm tile and its colours come from the reference. The other sizes, the height and the hex values are chosen. Joints are 2 mm for sets A to C, 3 mm for D to G and 2 mm for H. In set C cut three equal colours at buckets 0–32, 33–65 and 66–99 for row 1.

Wet tile rises to 2.03 m above the floor in every shower and tub. Over a tub that is 2.03 − 0.457 = 1.573 m above the rim. Both exceed the required 1.8 m and 1.2 m. It wraps all three sides and runs 76 mm past the front edge. Start whole tiles at the rim or tray and at the centre of the back wall, and cut them at the corners. A cut narrower than a third of a tile shifts the run by half a tile. Tile is a flat cover 8 mm thick with real edges at its cap and ends. A window in a wet wall gets tiled returns and privacy glass.

### Mirrors

Sets A to D use a recessed or surface medicine cabinet 406 × 610 mm. Sets E to H use a plain mirror as wide as the vanity less 50 mm and 760 mm high, and E and F also keep a cabinet on the side wall if one fits. The lower edge is 1.016 m above the floor, so the top is at 1.626 or 1.776 m. A light bar sits 100 mm above, with three 2,700 K lamps of 60 W equivalent, chosen. home-lighting-fixtures later replaces it.

The mirror is a live reflection. Use the Three.js `Reflector` as eng-court.ts does, bound to the main camera, with `multisample: 0`. Draw it only when its face is inside the view and faces the camera. `Reflector` draws the whole scene, so put the home's room meshes, lights and bodies on one extra layer and set the reflector's own camera to that layer. Set the target's longer side to the mirror's projected length in screen pixels, rounded up to the next 64, between 64 and 768, with `getRenderTarget().setSize`. Allow two live mirrors, because a sight line can cross a main bath and one ensuite. If a third is in view, the smallest on screen reuses its last image and redraws every second frame. A mirror seen in another mirror shows plain #C8CCCB. Swap its material to that colour during the other mirror's pass, because skipping the nested draw alone leaves an old image. Never draw a mirror for a room that is not loaded, and leave the outdoor passes in `main.ts` alone.

After a shower has run for 60 game seconds the glass fogs from the top. Full fog takes 300 game seconds of running water, and it clears in 600 game seconds after the water stops. Both are chosen to sit near the 7.8-minute shower. Fog is `clamp(run − 60, 0, 300) / 300`. The player's short clothed wash of four seconds never fogs it.

### Towels and toiletries

Each visible thing has one owner and one stable key made from the room key, the resident key and the item name. Count people from Residents, not beds.

- Give each resident aged one or more one bath towel. M has one 457 mm bar on the wall opposite the toilet, centred at v 1.17 and 1.22 m up, and three hooks on the inside of the door. That holds 1 + 3 = 4 towels. A hook and folded towel together stand out 70 mm, inside the 100 mm between the parked door and the wall. L and E have two 610 mm bars with two towels each and three hooks, for 7. C holds 4 as M does. Any more towels stay in the owner's bedroom.
- Family members in one household share one towel colour per room. Unrelated housemates each draw a different colour from #7A8FA3, #A65B4B, #5F7F63, #C9A24C, #6A5A78, #E6E2D8, #34383D and #B98BA0, in resident key order.
- Give each room one 400 mm hand towel on a ring by the basin. A powder room gets only that.
- Give each resident aged three or more one toothbrush, in a common cup for a household and in the same cup for housemates. A brush uses its owner's towel colour. The ages are chosen.
- Show one hand soap, one toothpaste and one spare paper roll per room. Show one shampoo and one body wash per household. Each unrelated housemate has their own pair, in a hanging caddy with four pairs at most. Others keep theirs in the bedroom.
- With a child under seven show one step stool and two bath toys, and one non-slip mat in the tub.
- With a resident aged 65 or more show a grab bar at the tub or shower, 610 mm long and 1.0 m up, and a non-slip mat. The age is chosen.
- A vanity counter shows at most six loose things, a pedestal basin with its 457 mm shelf shows four and basin P shows two. Drop the lowest in this order: spare soap, lotion, razor, toothpaste. Never drop a brush.

container-contents owns whatever is inside the cabinet, vanity and linen cupboard. Pass it the room's visible items so that it does not issue them twice. A visible item is a normal inventory item with a value in cents and can be taken, broken or thrown under the furniture asset contract. All packages use made-up names on printed labels.

After a shower the user's towel is darker and hangs flat for 120 game minutes, chosen. The towel is empty from the bar while a bather waits with it.

### Cleanliness

Each room has `grime`, a whole number from 0 to 1,000. A toilet visit adds 2 and a shower or bath adds 10, both chosen. One person's ordinary day is 5.0 × 2 + 0.69 × 10 = 16.9 points, shared equally among the rooms that person may use. Only rooms with a tub or shower take the bathing part. Children under five add nothing.

|Grime | Level | What shows|
|---|---|---|
|0–249 | clean | dry, folded towels, bright joints|
|250–499 | lived-in | flecks on the mirror, soap ring, uneven towels|
|500–749 | dirty | grey joints, limescale at the taps, hair on the floor, full bin|
|750–1,000 | filthy | dark joints, ring in the tub, a towel on the floor, empty rolls, stained bowl|

The household cleans every `round(7 × 4^(1 − tidiness))` days, with tidiness from room-furnishing-generator. Tidiness 1 gives 7 days, 0.5 gives 14 and 0 gives 28. A person who keeps an exact chore date from household-home-routines overrides this. Cleaning sets grime to 0 at the end of the task, not the start.

In one bath, two people at tidiness 1 reach 2 × 16.9 × 7 = 236 points, so it always looks clean. Three at tidiness 0.5 reach 3 × 16.9 × 14 = 709, so it gets dirty before each cleaning. Four students at tidiness 0 gain 67.6 a day. They reach 250 on day 3.7, 500 on day 7.4, 750 on day 11.1 and the cap on day 14.8, and clean on day 28.

While a home is loaded, add points from actual completed uses. While it is not loaded, add the daily rate times the elapsed game time, rounded down when the home loads. Never count both for the same moment. Dirt does not affect health, mood or prices. At `dirty` or worse set the toilet's visible soiling when the room loads. A flush clears only the bowl, as furniture-interactions says. The flush itself does not change grime, but the toilet visit it ends adds its 2 points.

A resident, a hired cleaner or the player can clean. Each unfinished fixture offers `Clean` when the level is lived-in or worse, or a cleaning has begun, and the actor holds a cloth, sponge or brush. The game has no such inventory item, so Milestone 3 registers a cleaning sponge. The action uses furniture-interactions' counted one-second scrub cycle and four cycles per fixture. Four fixtures in M therefore take 16 s of scrubbing. Each finished fixture removes an equal share of the grime that was there when the first one started, and the last one sets it to 0. Stopping early keeps the finished shares. Save the starting grime and the finished fixtures, so a cleaning can continue after a reload. It lapses after 24 game hours, a chosen limit.

### Morning visits and the line

A resident's wake time comes from daily-routine-planner, between 06:30 and 07:30. Everyone aged five or more needs one morning visit. It is the planner's 5-minute toilet visit followed by its 10-minute wash, so 15 minutes. The wash is a shower or bath when that day's draw is below 20, and otherwise happens at the basin. The rate is 0.69 × 0.295 = 0.204, rounded to 20 of 100. A child under five goes with a parent and adds no visit. These minutes are game minutes.

Choose a room in this order: the resident's own ensuite, then a free common bath in the order of walking distance and room key, then the common bath that will be free first. If all full baths are busy and a powder room is free, the resident does the 5-minute part there and joins the line for the 10-minute part.

A resident joins the line in person only when the expected wait is 20 minutes or less, chosen so that two people can stand there. Until then the resident stays in the bedroom. Expected wait is what is left of the current visit plus 15 minutes for each person already in line, or 10 for someone who has finished the toilet part. A person who must leave for work before the visit could end skips the wash and uses the first free toilet.

The room is one contested set in furniture-interactions, made of its bolt and all its fixtures, so only one actor at a time can use it. The first in line gets it. The order inside the line, the 10-second limit to reach the room after a grant and every withdrawal belong to that spec.

Provide up to two waiting points for each bathroom and none for a powder room. Look first at the hall outside the door, then the landing, then another common room within 6 m of walking. A point's centre is 0.35 m from a wall. The first is at least 0.55 m along the wall from the door opening and the next is 0.70 m farther. It must leave the layout's 0.90 m strip clear, so a hall needs 0.35 + 0.30 + 0.90 = 1.55 m of width there. With no point, residents wait in their own bedrooms and still keep the order of asking. An ensuite uses its bedroom.

I calculated this rule, outside the game, for the 1,000 households in `public/assets/population.json`, with world seed 1, 15 minutes each and only the layout's default common baths.

|People aged 5 or more | Homes | Homes where someone waits | Longest wait|
|---:|---:|---:|---:|
|1 | 267 | 0 | 0 min|
|2 | 337 | 147 | 15 min|
|3 | 183 | 152 | 28 min|
|4 | 141 | 135 | 39 min|
|5 | 62 | 49 | 14 min|
|6 | 10 | 9 | 20 min|

Five and six people wait less than four because a second bath starts at five sleepers. Of the 733 homes with two or more such people, 492 have somebody waiting and 116 have two standing at once.

### Privacy

Every bathroom door has a keyless bolt inside. The layout owns the door, and property-access-and-keys and door-handling will move it. Today door-handling binds only exterior entrances and the EIT leaves, so use the fallback under Interfaces until they accept home doors. A resident closes the door, then bolts it with those specs' control contact at 0.30 s and 0.18 s of recovery, and unbolts it the same way. The visit starts when the bolt is home.

From the hall, a bolted door gives the normal locked rattle and never opens. The game has no knock, so this item adds `Knock` as the bolted door's second action through interaction-arbitration. It emits an `impact` sound to perception, whose 16 m range less 8 m for a closed door leaves 8 m. An occupied room gets one short answer, `Someone's in here.`, at most once every 20 s, chosen so that repeated knocking stays quiet. voice-pipeline plays only recorded takes, so show the localized line as a caption until a take exists. The bolt has a slot outside that a coin or screwdriver turns, so nobody can be trapped. A broken door gives no privacy, and the visit ends at once.

The player may use an unlocked bathroom, wash, shower or sit as furniture-interactions allows, and may bolt it. While the player is inside, the room counts as taken even with the bolt open. A waiting resident knocks once after 120 s of game time and then waits or picks another room. The player is never added to the line. If the player walks in ahead of waiting residents, send `cut` with their IDs, and let queues-and-waiting decide what they say.

People keep their clothes on, and the view never shows undress. In the shower a resident stands behind a drawn curtain or glass that is fogged to 1 on its lower 1.6 m.

## States and edge cases

- A room is `absent`, `preparing`, `ready`, `plain`, `stale` or `failed`. It starts preparing when its home loads, and publishes in one step as ready only after the layout, arrangement, parts, colliders and stations are in place.
- If a load fails part way, release what was made, keep the previous complete room or the plain fixtures, and retry when the home next loads. A result from an earlier start checks its ticket and revision and frees itself. Stopping twice does nothing the second time.
- An unloaded home keeps only its room list, last-cleaned time, grime, unfinished cleaning, taken or broken items, renovation revision and the current visitor. Reload rebuilds the same room from the same keys. Save no lines, poses or bolts. Residents plan again from the present minute.
- If the home loads during a visit, place that resident at the fixture for the current part, with the door bolted, and place the others at their waiting points. Do not replay earlier steps.
- If a resident dies, is arrested, flees, fights or moves out, release the room at once. An unconscious person in a bolted bath keeps the room taken until someone moves them. The outside slot still opens it.
- If the player blocks a waiting point, use the next one. If the player blocks the door, a resident uses the normal walk-around and gives up after the 10 s grant.
- When water is off, the taps, showers and refill stop as furniture-interactions says. Residents then make only the 5-minute visit, if the tank is full. When power is off, the light is dark, the fan is silent and the line works as usual.
- A broken toilet makes a full bath fail for the toilet part only. Residents choose another room. If there is none, they use a neighbour's or a public washroom through the planner. Flooding belongs to plumbing-fixtures. A broken mirror shows its cracked pieces with no live reflection until someone replaces it. A thrown body or item hits the actual tub, basin and glass, and both bodies receive the contact through physics-and-ragdoll and damage-model.
- When a renovation changes the bathroom's gut year, hold new visits, wait for the room to empty, replace it in one step and keep the people's own things. Set grime to 0. renovation-and-construction-states owns the work site between.
- When a resident is added or leaves, change only that person's towel and toiletries.
- In winter a bathroom window fogs with the mirror. Weather has no other effect. Clocks that skip or repeat an hour follow the planner's times. No visit is repeated on the November date.
- A long time skip counts each visit once as finished. For unloaded homes never simulate the line step by step. Compute the state at any minute from the wake times and room order.
- A party adds guests, not residents. social-house-party may send guest requests to the same room, and its line replaces the morning rule while it runs.

## Interfaces

Put gameplay in `src/things/bathrooms-generator/`, Blender sources and checks in `tools/things/bathrooms-generator/` and exports in `public/assets/things/bathrooms-generator/`. Use the feature-modules Thing with world scope. List only built Things in `requires`: interior-shell-kit, material-library, asset-pipeline, resident-model, game-clock, navigation, save-state, level-of-detail, door-handling, physics-and-ragdoll, inventory-and-ownership, interaction-arbitration, perception, damage-model, sound-asset-pipeline, voice-pipeline, subtitles-and-captions and localized-text-system. The host cannot discover a Thing that is not in `requires`. A dependency built later therefore lists `bathrooms-generator` in its own `requires` and calls `Bathrooms.connect(role, service)`, which returns a function that disconnects it. A role is an ID from the table below, and an unknown one throws. `setup` must never throw for a missing service, asset or save, because one failed setup stops every feature and the map.

This item provides the following calls, whose names are chosen.

- `Bathrooms.wanted(home)` returns the rooms to ask the layout for, with type, floor, size and draw. Whoever calls the layout's `prepare` passes them in as the home's specified baths.
- `rooms(home)` and `room(id)` return type, arrangement, set, state, level, grime, fixtures, stations, waiting points, visible items and current visitor.
- `plan(home, date)` returns each resident's wake, visit, room, start and end. daily-routine-planner uses it as the provider for the two needs.
- `visit(room, actor, kind, serial)` asks for a visit and returns granted, queued with a position, or refused with a reason. The kinds are `toilet`, `basin`, `shower`, `bath` and `morning`, and any other throws with its name. `leave(token, cause)` ends it.
- `knock(door, actor)` makes the knock sound and asks an occupant to answer.
- `clean(room, actor, fixture)` applies one finished fixture. job-house-cleaner, household-home-routines and student-house-life call it.
- `audit(city)` and `stats()` count wanted, built, plain, dropped and failed rooms.
- `on(event, listener)` sends `ready`, `removed`, `occupied`, `vacated`, `queued`, `cut`, `knocked`, `levelChanged` and `cleaned`, each once with the room, actor, game time and revision. Send them after the state has changed, call each listener in its own `try`, and never wait for one.

Save version 1 as plain JSON through the feature's `saved`, `accepts` and `checkpoint`, for visited homes only, with the fields listed under States.

window-light-at-night reads occupied and vacated. crime-burglary and container-contents read rooms and visible items. job-tradesperson-calls and plumbing-fixtures use the fixture roles. basements-generator, apartment-unit-types and property-condition-and-wear read type and level. No wishlist item depends on this one today.

This item uses the following from its dependencies. None of these services exists in the code today, apart from door-handling, and each row has a fallback.

|Dependency | What is used | Fallback until it exists|
|---|---|---|
|interior-layout-generator | `prepare`, `current`, `roomAt`, fixture reservations and routes | only the test stage and authored rooms that supply the same record|
|room-furnishing-generator | `registerFamily`, `registerProgramme`, `room`, `changed` | place the six arrangements directly|
|interior-finish-palettes | `palette(p, room)`, `front`, `subscribe` | set C for every room, with plain slab fronts of the same size|
|furniture-interactions | `register`, `request`, `end`, `subscribe` | a local first-in line with the same results, and no new water actions|
|daily-routine-planner | wake time and need slots | its own wake formula, copied once in this module|
|container-contents | `register` for the medicine cabinet, vanity and linen cupboard, supplied as furnishing stores with their roles, plus the visible list | closed empty cabinets that do not open|
|plumbing-fixtures | parts by role | the plain kit|
|queues-and-waiting | reactions to cutting in | the event only|
|property-access-and-keys, door-handling | home doors and bolts | this item's plain 0.94 m leaf and bolt, worked through an interaction-arbitration provider with door-handling's timings|

interior-shell-kit makes hinged leaves of only 768 and 818.8 mm, so cut the 0.94 m opening as a plain hole with `wallCuts`. Its QA colliders sit in a private physics service that the player never touches. Add a third named set, `homes`, beside `entrances` and `local` in door-handling's `collision.ts`, and publish the room's walls, fixtures and moving leaf there. Residents on the stage are bodies made by this item. They are outside `crowd.selected`, so the player cannot talk to them.

When a real service arrives, switch to it between visits and remove the local copy in the same step. Never run both.

In a conflict, the layout decides whether a room fits, the palette its year, furniture-interactions who is next and the planner whether a resident may be late. An authored room with its own bathroom beats this generator.

On localhost with `?qa`, expose `walk.bathroomsQA`. Milestone 1 delivers it, and each later milestone adds the controls its checks use.

- `mount({key, arrangement, mirrored, set, row, bucket, household, tidiness, hall, beside, mirror, plan, detail})` builds a stage and resolves when it is ready. `household` is a list of literal records with ID, age, tenancy and wake time, because Residents would save them and draw their ages. `hall` is the hall's width in metres, `beside` adds a second room and `mirror` a second test mirror. `reset()` removes the stage and its saved record.
- `clock(iso)` pins the time with `walk.clockQA.pin`. `grime(n)`, `cleaned(iso)`, `fog(seconds)`, `wash(actor, 'basin' or 'shower')` and `wake(actor, hhmm)` force the state and draws.
- `step(gameSeconds)` advances a private clock from `createClock`, in steps of 1/60 s while a stage actor or door moves and otherwise straight to the next visit event, then pins the game at the result. A pinned game clock does not advance by itself. Never use `setTimeout`, which the harness holds.
- `resident(id, pose)`, `player(pose)`, `cube(position)`, `camera(position, target, fov)` and `cutaway(on)` control what is on stage. No other actor, route or weather runs.
- `door('open' or 'close')`, `breakDoor()`, `knock(actor)`, `interrupt(actor, 'flee' or 'unconscious')` and `water(on, tankFull)` force the edge cases.
- `fail(phase)` rejects one load at `layout`, `parts`, `colliders`, `stations` or `tub`.
- `probe()` returns rectangles, clearances, stations, items, level, line, mirror sizes and counters. It lists residents who have no waiting point as `bedroom`.

## Coverage

The generator covers every home interior that the layout service builds, in both cities. The census counts 99,812 occupied dwellings in Kitchener and 47,040 in Waterloo, so 146,852 in all, each with at least one full bath. Rooms are computed when a home loads, never stored in bulk.

The shipped campus map has 1,178 domestic blocks. The palette spec draws their construction sets as 24, 16, 114, 216, 196, 306, 70 and 236. Weighted by those counts, the rate table gives 67.3 percent powder rooms, 50.6 percent ensuites and 32.1 percent basement baths, before the site rules remove some. For the 992 blocks that are neither apartments nor dormitories, that is about 668, 502 and 318 requests.

student-lodging-houses supplies 222 licensed dwellings in 168 houses. They use M for the first common bath and C for the second, with separate towels and toiletries for each tenant. Campus residences keep their authored rooms. A dormitory block gets a generated bath only where the layout makes a self-contained unit.

A home shows one of 8 sets × 2 rows = 16 finish pairs, plus two more wall colours in set C. Neighbouring homes must not repeat the same arrangement, set, row and mirror side in more than four of any ten nearest homes.

Two linked homes serve as map checks. Household h0001 is in the 1983 house at block 219956329, and h0002 is in the 2005 apartment block 565144326. The ordinary rules make their rooms.

## Art direction

From the door a bathroom reads as tub or shower, then tile colour, then the things people left out. Keep porcelain slightly warm at #F3F1EA, with soft wide edges and a sharp highlight only at the rim. Older tiles differ in tone within 2 percent and have a visible curve at the cap. Newer tile is flat and even. Joints never glow. Curtains hang in uneven folds and stop 50 mm above the tub floor.

Limescale follows the drip line under the tap. Dark joints begin at the lowest 300 mm of the wet wall and in corners. Flecks cover the lower half of the mirror. Never tint the whole room brown. The four levels only change a mask, small loose props and towel shape.

Use material-library glaze, chrome, wood, glass and fabric. Labels are printed in the texture of their object, with invented brands, and stay legible at 0.5 m.

|Part | Triangles at full detail|
|---|---:|
|Toilet with seat and lever | 2,400|
|Vanity or pedestal with basin and tap | 2,800|
|Tub or shower with trim, curtain or glass | 2,800|
|Mirror, cabinet and light bar | 900|
|Wall tile covers, caps and returns | 700|
|Bars, hooks, holder, bin and mat | 1,100|
|Towels, up to 7 at 180 | 1,260|
|Toiletries and dirt props | 2,000|
|Room total | 13,960|

The room limit is 14,000 triangles and 14 draw calls, using instances per material. The worst view holds a main bath and an ensuite, and two mirrors can each draw both again. That is 3 × 28,000 = 84,000 triangles and 3 × 28 = 84 calls, without people. Shadows from the light bars are off for loose props, and add at most 28 calls.

Use one 2,048 square colour atlas and two 1,024 square atlases for normals and for roughness, metal and masks. With mip levels in BC7 or ASTC 4 × 4 they take 5.59 + 1.40 + 1.40 = 8.39 MB. Add one six-layer 512 square tile array for colour and one for normals, at 6 × 2 × 0.35 = 4.19 MB. The loaded set is 12.58 MB for any number of rooms. `Reflector` uses half-float colour at 8 bytes per pixel and 4 bytes of depth, so two targets of 768 square take 2 × 7.08 = 14.16 MB more, only while visible. The total is 26.74 MB. The colour atlas has 16 cells of 512, for toilet, basin, tub, shower trim, vanity box, counter, curtain, towels, mat, labels in two cells, small props in two, dirt masks in two and one spare. The six tile layers are brick, 108 mm, 152 mm, 254 mm, 610 mm and moulded.

A middle model at 40 percent and a far model at 15 percent of the triangles may replace a part only when its outline moves by no more than 0.25 pixel. Loose props keep their colour and place at every step. Behind a street window the privacy glass shows only the room's light and wall colour. When a home unloads, its lit window belongs to window-light-at-night.

Render beside the approved `bay` reference of interior-shell-kit, in the same light, and match its edge wear, joint shadow and texel scale.

Use the existing handle and door sounds. Water and flush sounds do not exist yet and come with furniture-interactions. Add a knock, a fan hum, a curtain slide, a bolt click and a drip at `dirty` or worse. The fan is 38 dBA at 1 m and the drip is one drop every 4 s, both chosen to be heard only inside the room. Register them through sound-asset-pipeline and name none of them in subtitles except the spoken answer.

## Milestones

```json
[
  {"title":"Main bath and three-piece bath on the test stage","goal":"Arrangements M and C build with fixtures, vanity, wall tile, colliders, standing points, a full door swing and clean failure recovery on the QA stage."},
  {"title":"Every room type, every era and live mirrors","goal":"L, E, P and Q join M and C, all eight tile sets follow the palette's gut year, and mirrors reflect the room and its people within budget."},
  {"title":"Residents' things and four levels of cleanliness","goal":"Towels, brushes, bottles and aids match the named residents, grime grows with use and time, and any actor can clean a room and have it persist."},
  {"title":"Bolted doors, morning visits and the line in the hall","goal":"Residents take 15-minute visits from their wake times, wait at clear points in the right order, and respond correctly to the player, interruptions and lost water."},
  {"title":"Bathrooms in every generated home on the map","goal":"All homes that the layout service builds in Waterloo and Kitchener, including licensed student rentals, request and receive their bathrooms, and an audit reports every plain or dropped one."}
]
```

## Acceptance checks

These checks were traced in code but never run. The poses reuse a spot that interior-finish-palettes reports as clear. The builder must confirm the first setup before relying on them.

**Common setup.** Use Chrome with Metal on Ralph at 1,440 × 900, scale 1, 55 degree view, Toronto time, clean storage and `?qa`. Run each check as a capture-harness case with `when` 2026-10-06T13:00:00-04:00, `seed` 37, `sky` Clear and `pose` at V for the mounted arrangement, so [58.03, 58.60, 0, 0.15] for M. The harness rejects a player who is blocked or more than 0.1 m from that pose after mounting, so move the player only afterwards. The harness fixes the date, freezes the game and pins minute 780. Replacing `Date.now` alone does not set the game's clock. Milestone 1 registers this item with `registerCapture`, whose `prepare` calls `walk.bathroomsQA.mount` and awaits it. All draws not named by a check are forced to 0, tidiness is 1, grime is 0 and utilities are on. Reset between checks.

**Stage.** The finished floor is at 5.407 m. The room is centred on x 57.8. The face of its far wall is at z 55.2, so the inner face of the door wall is at z = 55.2 + depth. A room point (u, v) is at x = 57.8 − width / 2 + u and z = 55.2 + depth − v. For M and C the door wall is at 57.4, and the toilet point (1.049, 0.991) is at x 58.049, z 56.409. Mirrored rooms use x′ = 115.6 − x. The optional hall, used only with M and C, runs from x 56.70 to 58.60 and from z 57.50 to 60.70, so it is 1.90 m wide. Its south end has no wall or collider, because the follow camera sits up to 4.85 m behind the player.

**Views.** The door centre x and door wall z are 58.03 and 57.4 for M and C, 58.43 and 58.0 for L and E, 57.98 and 56.9 for Q, and 57.8 and 56.8 for P. V is the normal player camera with the player on the door centre, 1.20 m south of the door wall, yaw 0 and pitch 0.15, with the door parked open. For M that is (58.03, 5.407, 58.60). W is fixed at (57.8, 10.4, 58.6), looking at (57.8, 5.9, 56.3), with the stage roof and door wall hidden by `cutaway(true)`. D is fixed at y 7.0 on the door centre, 0.50 m south of the door wall, looking 0.45 m toward the wet wall at y 6.3, z 55.6. For M it is (58.03, 7.0, 57.90) looking at (57.58, 6.3, 55.6). W and D never move with the player.

1. Milestone 1, normal and wide views. Mount M with set C, row 1, and capture V and W. In V the tub is at the far end, the toilet and vanity are on one side and the door is parked against the other wall. `probe` must give 0 overlaps, 0.970 m from hinge to vanity, toilet sides of 0.381 and 0.447 m, and 0.901 m in front of the toilet, each within 0.001 m. Wet tile must end at 5.407 + 2.03 = 7.437 m, and wainscot at 5.407 + 1.22 = 6.627 m. Repeat with C and expect toilet sides of 0.381 and 0.409 m.

2. Milestone 1, movement. With M and the hall mounted, start the player at V and drive the player through the door to the basin, toilet and tub points, then out, using a scripted path at the normal walk speed. Record from D. The feet reach each point within 0.05 m, no body enters a fixture and `door('close')` closes the door fully after the player leaves. Then open it, stand the player at the basin point (57.88, 57.045) and call `door('close')`. The door stops on the player, the player does not move and no fixture moves.

3. Milestone 1, edge case. Mount M four times with `fail` set to `layout`, `parts`, `colliders` and `stations`. After each the stage has no loose parts, no collider and no station, and `walk.info()` still updates. Then mount M again and require one toilet, one tub and one vanity. Start two mounts together, M then C, and finish M last. Only C may appear. Mount M with `fail('tub')` and require C with state `ready`.

4. Milestone 2, all types. Mount each of the six arrangements in both mirror sides and capture V and W. That is 12 rooms. Require 0 overlaps and every standing point reachable by a 0.30 m body. Hinge distances are 0.970, 0.970, 1.770, 1.151 and 0.950 m for M, C, L, E and Q. P has an outward or pocket door and 0.70 m beside its basin.

5. Milestone 2, eras. Mount M in 8 sets × 2 rows = 16 rooms and capture D. For set C mount buckets 0, 33 and 66 and expect pink, blue and yellow. The floor, fixture colour, front and metal must equal the values returned by `palette`, or by the stage's fixed copy of the palette spec's tables if that service is not built. The three rooms of set A rows 1 and 2 and set B row 1 show a pedestal basin. In the other 13, every cabinet front is 300.5 mm wide within 0.5 mm. No tile piece at a corner is narrower than a third of its tile. A stranger shown the 16 captures beside the tile table can match each to its row.

6. Milestone 2, mirror. Mount M, set H, and capture V and D. Then put the player at the basin point (57.88, 5.407, 57.045) facing west, yaw π/2, and capture from a fixed camera at (58.30, 7.15, 57.30) looking at (57.0, 6.90, 57.10). The reflection contains the player and the opposite wall. A red 0.10 m cube at (58.35, 7.0, 56.75), behind the player's right shoulder, appears to the right of the player's head. Move the cube away and it leaves the reflection in the next frame. Turn the camera to face south and require 0 mirror draws. For the edge case add a second test mirror, 0.60 × 0.76 m, on the opposite wall at v 1.30 to 1.90, keep the tub curtain open and capture from D. Require exactly 2 live targets, no more than 768 pixels on a side, and #C8CCCB where a mirror shows a mirror. Set shower run times of 60, 210 and 360 game seconds, and expect fog of 0, 0.5 and 1.

7. Milestone 3, whose bathroom it is. Mount M with four unrelated tenants aged 19, 20, 21 and 22. Capture V and W. Expect 4 bath towels in 4 colours, with 1 on the bar and 3 on hooks, 1 hand towel, 4 brushes, and 4 shampoo and wash pairs in the caddy. Mount it with partners aged 31 and 33 and children aged 1 and 6. Expect 4 bath towels in one colour, 3 brushes, one shared pair, one stool and 2 bath toys. Mount it with partners aged 68 and 71. Expect 2 towels, 2 brushes and one grab bar. Remove tenant 2 from the first household. Only that tenant's items disappear.

8. Milestone 3, cleanliness. With the four tenants and tidiness 0, set `cleaned` 3, 4, 8, 12 and 15 days earlier and mount the room again each time. At 67.6 points a day expect 202, 270, 540, 811 and 1,000 points, and the levels clean, lived-in, dirty, filthy and filthy. Capture D for the four levels. Each differs from the one before in at least two of the listed signs. With two people at tidiness 1 and 6.99 days, expect 2 × 16.9 × 6.99 = 236 points and clean.

9. Milestone 3, cleaning and edge case. Set grime to 800 with four fixtures and give the player a sponge. Clean two fixtures. Expect 800 − 2 × 200 = 400 and lived-in. Run `await walk.things.flush()`, reload the page, pin the same time and mount with the same `key`. Expect 400 again. Clean the other two and expect 200, then 0, although 200 is already `clean`. Repeat from 800 and cancel at 3 s into the first fixture. Expect 800 and no share removed. Finish one toilet visit with its flush at 800 and expect a clean bowl and 800 + 2 = 802.

10. Milestone 4, the line. Mount M with the hall and tenants `bathroomsQA/n1` to `n4`, world seed 1, and force each wash to `basin`. The wake formula gives 06:57, 06:53, 07:08 and 06:40 in that order. Step from 06:40 to 07:45. The visits must start at 06:40 for n4, 06:55 for n2, 07:10 for n1 and 07:25 for n3. The waits are 0, 2, 13 and 17 minutes. Allow each start to be up to 1 game minute late for walking and the bolt, and add that delay to later starts. At 07:09 capture V and W with the door shut. n2 is inside. n1 stands at (57.05, 58.30) and n3 at (57.05, 59.00), each within 0.05 m. The clear width beside them is 1.90 − 0.35 − 0.30 = 1.25 m. No two people are ever in the room.

11. Milestone 4, the player and the bolt. From the state at 07:09 put the player at (58.03, 58.00) facing the door and press E for 50 ms. The handle rattles, the door does not open and the line is unchanged. Choose `Knock` three times within 10 s and expect three knock sounds and one answer, shown as a caption. Step to n2's exit and move the player in before n1 arrives. Expect one `cut` with n1 and n3, the room taken by the player, and neither n1 nor n3 entering. After 120 game seconds expect one knock. Move the player out and expect n1 to enter next.

12. Milestone 4, edge cases. From 07:09 run these separately with the named controls. `interrupt(n1, 'flee')`, and n3 gets the next grant. `interrupt(n2, 'unconscious')`, and nobody enters until `resident` moves the body out. `breakDoor()`, and n2's visit ends. `water(false, false)`, and new visits are refused with `no water`. Mount with a hall 1.50 m wide and require 0 waiting points, n1 and n3 off the stage and listed as `bedroom`, and the same order. With 1.55 m require points again. Flush the save, reload, pin 07:09 and mount with the same `key`, and require one visitor, the same order and no doubled person.

13. Milestone 5, requests. Run `audit` from a Node script in `tools/things/bathrooms-generator/` on the 992 domestic blocks that are neither apartments nor dormitories, with the palette spec's draws. The requests before site rules must be within 5 percentage points of the rates weighted by the sets actually drawn. Using the sets of all 1,178 blocks as an estimate, those rates are 67.3, 50.6 and 32.1 percent. If the palette service is not built, every home is set C and they are 15, 5 and 35 percent. Five points is about three standard errors, because √(0.5 × 0.5 / 992) = 1.6 points. Every home that the layout builds has at least one common full bath, and until it exists the script reports requests only. Print the count of ready, plain, dropped and failed rooms, with a reason for each of the last three. Run it twice with the input order reversed and require identical output.

14. Milestone 5, homes on the map. Load the house at block 219956329, h0002's unit in the six-level apartment block 565144326, one licensed student dwelling with five bedrooms, and one basement bath chosen by the lowest block ID in the audit. Capture the normal player camera from the hall outside each bath, and a wide view from the opposite upper corner of the room. The student dwelling has two common baths, M and C unless the audit gives a reason, and five sets of towels and brushes in all. Walk in and out of each. If the layout service has not built homes at these blocks, use the first eligible IDs it reports and print them. If it has built none, run the same four cases on the stage and list them as `waiting for layout`.

15. Milestone 5, edge case. Load and unload the student dwelling, or its stage version, 20 times. The rooms, colours, items and grime are identical each time, except grime from elapsed time. Listeners, colliders, mirror targets and geometry counts return to their first unloaded values. Mount an explicit `plan` with one bath of 1.60 × 2.00 m. No arrangement fits, because M needs 2.20 m. The room is `plain`, usable and listed in the audit.

16. Milestone 5, reduced detail. Mount each arrangement without a hall. From V, and from fixed cameras at y 7.0 on the door centre, 3, 6 and 12 m south of the door wall and looking north, freeze time and capture the selected detail and the forced full detail in the same page. Outline masks must be equal, and every pixel may differ by at most 2 of 255 in each channel. Repeat with the mirror in view and at the filthy level. Report the first distance at which each model is used.

17. Milestone 5, performance. Mount M at its usual place with E `beside` it, spanning x 58.80 to 61.20, with no hall and with roofs and door walls hidden. Use the fixed camera S at (60.5, 10.4, 60.5) looking at (59.1, 6.2, 56.5), and require two live mirrors. First measure the two empty tiled shells and the same two residents from S. Then add everything else, filthy, with 4 towels in M and 7 in E. Time this outside the capture harness, which freezes `performance.now`. Discard 60 frames, then time 600 calls of `walk.render()`, each followed by a one-pixel read. The bathrooms may add at most 84,000 triangles and 84 calls without shadows, and at most 112 calls with them, as `walk.info()` counts them, mirror passes included. Report what the residents add in the mirrors separately. The median frame may rise by at most 1.5 ms and the 95th percentile by at most 2.0 ms. These limits are chosen to leave most of a 16.7 ms frame to the rest of the home, and nobody has timed them yet, so record the baseline first. Texture memory, computed from formats and sizes in `stats()`, must be at most 26.8 MB. Building one room must take at most 4 ms on the main thread in any frame, also chosen, as the longest slice in `stats()`. Spread it over several frames if it needs more.

## Out of scope

- plumbing-fixtures owns the range of toilets, sinks, tubs and showers, and leaks, flooding and burst pipes.
- furniture-interactions owns washing, showering, sitting, flushing, water and the order of a line.
- interior-layout-generator owns walls, doors, pipes, and whether a room fits.
- interior-finish-palettes owns renovation years, floors, cabinet fronts and metal.
- container-contents owns what is inside closed cabinets, and personal-care-actions owns shaving, brushing teeth and hair care as actions.
- wetness-dirt-and-washing owns wet and dirty people. No player need or meter is added here.
- queues-and-waiting owns what people say and do when someone cuts in.
- household-home-routines and student-house-life own chore lists and arguments over whose turn it is.
- home-lighting-fixtures and home-utilities-and-hvac own lamps, fans and hot water supply.
- commercial-washrooms owns shops, schools, offices and campus washrooms.
