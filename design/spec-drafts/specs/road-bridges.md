# Road and rail bridges

## Summary

Every road and rail bridge in Waterloo and Kitchener becomes a real structure with a top, an underside and a space beneath it. Each has its own spans, girders or slab, joints, parapets, approach slabs, piers, abutments and slopes. Cars and people cross the top, and people, water, trains and other roads pass underneath. Residents can shelter there from the rain and the player can hide.

Today the game has no space under any road or rail bridge. The map build raises the ground towards a plane between the two ends and the game draws rails along it. Only the enclosed footbridge from CPH to Lot A already stands clear of the road. Milestone 1 opens the Rev Road bridge over Laurel Creek beside Ron Eydt Village. Milestone 2 finishes the playable map and proves shelter and hiding under a copy of the Highway 85 overpass at King Street North. Milestone 3 builds Kitchener's own bridges and Milestone 4 the rest, 137 records in all.

This item owns the bridge ledger, the structures and the levels above and below them. Other items own footbridges, culvert barrels, Grand River crossings, tracks, signs and separate railings.

## References

All web pages and data below were read on 24 December 2026. No video was played and no game footage was timed.

### Inventories

- [City of Kitchener bridges](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Bridge/FeatureServer/0), edited 8 December 2026, 149 rows. Its [metadata](https://app2.kitchener.ca/appdocs/GISImages/GIS_Web_External/GIS_Metadata_Open_Data/IndividualReports/Bridge.pdf) states an accuracy of ±3 m. Contains information licensed under the Open Government Licence – Kitchener.
- [City of Waterloo bridges](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Bridges/FeatureServer/0), edited 3 July 2018, exactly 100 rows. The [newer layer](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Bridge/FeatureServer/0), edited 14 September 2022, has 76 rows with sizes.
- [Ontario bridge conditions](https://data.ontario.ca/dataset/bridge-conditions), file dated 9 June 2021 with inspections to 2020. It covers the provincial bridges.
- [OpenStreetMap](https://www.openstreetmap.org/copyright), Overpass snapshots of 24 December 2026, © OpenStreetMap contributors, ODbL. It fills in regional, rail and private bridges. No public Region of Waterloo inventory was found.

### Single structures

- The [Huron Road bridge plaque](https://www.regionofwaterloo.ca/media/bnelgshb/huron_road_bridge_plaque_final_access.pdf), undated. One span and one lane, 1930, with six visible steel I-beams and five added later. It has open concrete post and rail barriers. Beams and railings were replaced to match in 2012.
- [HistoricBridges.org on Doon Village Road](https://historicbridges.org/bridges/browser/?bridgebrowser=ontario/schneidercreekbridgewest/), documented 29 June 2014. One of two near-identical closed spandrel concrete arches, refaced with new concrete.
- [CTV on the Park Street rail bridge](https://kitchener.ctvnews.ca/truck-v-bridge-recent-incidents-causing-concern-1.5911487) quotes a neighbour: trucks get stuck three or four times a year. [570 News, 3 March 2016](https://www.570news.com/2016/03/03/truck-drivers-reminded-to-avoid-park-street/) calls it the lowest clearance in the region. Both were read as excerpts.
- [CBC on the Frederick Street bridge](https://www.cbc.ca/news/canada/kitchener-waterloo/kitchener-frederick-bridge-demolition-9.7006316) and the [project site](https://www.frederickstreetbridge.com/). The 1968 bridge was demolished on 6 and 7 December 2025. A longer replacement should open in June 2027.
- [City of Waterloo spring 2026 aerial](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44.

### How they are built

- Ontario's [draft Structural Manual, December 2025, part 1](https://tcp.mto.gov.on.ca/sites/default/files/2025-11/Draft%20Structural%20Manual%20Dec%202025%20-%20For%20External%20Review-part-1.pdf) and [part 2](https://tcp.mto.gov.on.ca/sites/default/files/2025-11/Draft%20Structural%20Manual%20Dec%202025%20-%20For%20External%20Review-part-2.pdf). They cover new work, so they never overrule a record. They give 6.0 m approach slabs with 90 mm of asphalt, a 225 mm minimum deck, a 350 to 600 mm fascia, a span to depth ratio of at most 26 for voided slabs, box depths of 700 to 1,000 mm, 1,000 mm columns, 813 mm and 1.07 m barrier walls, a 1,050 mm handrail, a drip groove within 250 mm of the fascia and drains 400 mm below the girders. Decks without a sidewalk have barrier walls. Decks with one have a parapet and railing.
- The [MTO Truck Handbook](https://www.ontario.ca/document/official-ministry-transportation-mto-truck-handbook/clearances) gives 4.15 m as the maximum vehicle height in Ontario.

### Reference games

- [GTA Wiki on weather](https://gta.wiki/w/Weather), edited 17 November 2026: in rain, pedestrians run for cover or shelter their heads. [GamingBolt, 20 October 2013](https://gamingbolt.com/100-jaw-dropping-features-in-gta-5-you-might-not-know-about/75), says the same of GTA V. A fault to avoid: rain can appear inside a tunnel.
- [A SuperCheats player guide](https://www.supercheats.com/playstation3/grand-theft-auto-5/5520/losing-police-helicopters/), undated, claims that hiding under a bridge breaks a police helicopter's line of sight. Read as an excerpt.

### In the game

- [tools/map.mjs](../../tools/map.mjs), the loop under "Narrow bridge decks span a continuous gentle grade", lifts the ground under each bridge row and blends it out over 3 m. [src/site.ts](../../src/site.ts) `transport` and `streetSpan` draw a stone strip and three rails. [src/physics.ts](../../src/physics.ts) holds `bridges`, `wet`, `height` and `roof`. [src/shelter.ts](../../src/shelter.ts) draws the rain cover map.
- [src/city-bridge.ts](../../src/city-bridge.ts) is the model for a deck with space below: solid piers, a drawn soffit and open roads. [src/things/player-controller](../../src/things/player-controller/controller.ts) moves the player. `Physics.move` and `Walker.tick` do not move them in play.
- Read [road network geometry](road-network-geometry.md), [city terrain elevation](city-terrain-elevation.md), [ground surfaces](ground-surfaces.md), [perception](perception.md) and [level of detail](level-of-detail.md) first. At base e18b1ca4 the first two have no module in `src/things`. The last three are built.

### Conflicts in the evidence

- The "100 city structures" in the wishlist are Waterloo's 100 rows, 37 pedestrian bridges and 63 culverts. None is a road or rail deck.
- Clearances: the city records 4.80 m at Belmont Avenue and 4.29 m at Wellington Street, where OpenStreetMap says 6 and 4.5. Use the city's inspection minimums.
- Park Street: OpenStreetMap posts 3.4 m. A [local blog of 1 May 2016](https://bowjamesbow.ca/2016/05/01/our-very-own-ca.shtml) gives 11 feet, which is 3.35 m. Build 3.45 m, chosen so that a load at the posted height just passes.
- OpenStreetMap way 219946707 maps a bridge over Clair Creek. The 2026 aerial shows continuous pavement and parked cars, so it is a road over a buried pipe.

## Player experience

You walk down Rev Road and the asphalt changes note at a dark joint. For a few steps there is a railing on each side and Laurel Creek below. From the creek path the road is a pale concrete slab on two walls, with a shadow under it and light on the water beyond.

Under the King Street North overpass the rain simply ends. There is a wet line on the sidewalk below the edge of the deck and dry concrete after it. Two rows of round columns stand beside the lanes. Behind the sidewalk a pale paved slope climbs until there is no room to stand. Walk on and the rain returns in the slot of daylight between the two decks, then stops again.

Someone caught in the same rain has stopped by a column. An officer on foot at the end of the bridge can see you. Step behind a column and that sight line is gone. From above there is only concrete to look at. No icon or prompt announces any of this. Today no resident runs from rain and there is no police helicopter. `weather-reactions` and `police-response` add them.

At Doon Village Road a single lane climbs over a low arch. At Park Street a truck that is too tall stops hard against the steel.

A bad version is a road on a hump of grass, a paper-thin deck, rain falling through concrete, a column in a lane, or a dark box where the far side should be.

## Behaviour and numbers

Coordinates are metres east, up and south. Game y equals CGVD2013 height minus 330 m. Angles are in radians unless marked. s runs along a deck from its centre and o across it, positive to the right. A value marked "chosen" has no source.

### The ledger

Compile one record for each deck. Twin decks are two records that share a site. A record holds:

- a stable ID, source IDs and dates, owner, city and state;
- what it carries, what passes under it, and the clearance over each;
- centre line, spans, skew, widths, profile, depth, family, substructure, slopes, joints and edges;
- a flag on every number: recorded, measured, standard or inferred.

Sources rank in this order for each property: a dated plan or inspection, the municipal or provincial row, a measurement from the 2026 aerial, OpenStreetMap, then the rules below. Join two rows as one structure when their centres are within 45 m, they carry the same way and pass over the same thing. Use 75 m for provincial rows, whose points sit less exactly. Both are chosen to join the known pairs. Never merge decks with a visible gap.

A structure is built here when traffic runs directly on its slab, girders, frame or arch. When a pipe, plate arch or box is buried in fill, the ledger keeps the row and `culverts` builds it. Two Kitchener rows labelled as bridges are of that second kind: Dinison Crescent 836 and Henry Sturm Greenway 912.

A state is `standing`, `gap` or `candidate`. Frederick Street is a `gap`: two abutments, cleared ground beside the expressway and closed street ends. Its replacement is a `candidate`, not drawn until a dated release confirms that it has opened.

### Rev Road over Laurel Creek

Game row 212 runs from (−880.46,−3.02) to (−888.40,−19.94), 18.69 m long and 7.8 m wide. The centre is (−884.43,−11.48). The unit vector along it is (−0.42483,−0.90528) and to the right (0.90528,−0.42483).

In the aerial two dark joints cross a slab about 19.1 m long, about 9.1 m apart. The banks run in under the end panels, so read those as approach slabs and the middle as the span, which is inferred. The aerial axis lies about 1.2 m southwest of the mapped one. Keep the mapped axis so the deck meets its roads.

- **Clear span:** 9.10 m, s from −4.55 to 4.55 (aerial).
- **End panels:** s from ±4.55 to ±9.35, 4.80 m each (aerial, trimmed to the mapped length).
- **Deck surface:** y = 2.550 − 0.170 × (s + 9.35) / 18.70 (ground.bin at both ends).
- **Asphalt and slab:** 0.09 m on a 0.45 m solid slab (asphalt from the manual, slab chosen).
- **Edge kerbs:** 0.30 m wide, 0.15 m high (chosen to match the pale edge in the aerial).
- **Clear road:** 7.80 − 2 × 0.30 = 7.20 m.
- **Railing:** steel posts every 2.2 m on the kerb, 3 rails, top 1.07 m above the road (spacing from the aerial, height from the manual).
- **Joints:** 40 mm black seal between two 60 mm steel edges (chosen).
- **Abutments:** concrete walls at s = ±4.55, 0.60 m thick, down to 0.5 m below the bed (chosen to close the bank and pass below the water).
- **Wingwalls:** 2.5 m long at 45° to the road, one at 35° for a tree, sloping down to 0.4 m above the bank (chosen).
- **Riprap:** grey stones 0.20 to 0.45 m, one closed surface 0.30 m above the bank, from each abutment to the water's edge, about 1.7 m wide on the north side and 0.7 m on the south (chosen; loose stone shows on the south bank in the aerial).

The deck is at 2.506, 2.465 and 2.424 m at s = −4.55, 0 and 4.55, and the soffit 0.54 m lower at 1.966, 1.925 and 1.884 m.

The creek bed 10 m to each side reads −0.121 and −0.101 m, so its middle is −0.111 m here and the space above it is 1.925 + 0.111 = 2.04 m high. At the abutment toes the natural bank averages 0.527 and 0.597 m, so the headroom is 1.44 and 1.29 m.

The game treats the creek as wet within 7.6 × 0.44 = 3.34 m of its mapped line. Under the deck that is s = −2.8 to 3.9. On the dry strip north of it the headroom reaches 1.82 m, more than the 1.74 m a standing player needs. The riprap, 0.30 m above the bank, leaves at most 1.52 m. So nobody can walk in from the bank, and the controller already refuses a step from dry ground into the creek. Someone knocked into the water can wade out.

**The upper level.** Leave `ground.bin` alone, because other tools and tests read it. Its 2 m grid does not hold the deck plane near the edges: 3.9 m from the centre line it reads as low as 1.99 m, where the plane is about 2.47. Add one `Grade` in `src/layout.ts`, as `creekGrades` in `src/park-plan.ts` does for the park footbridges. Strictly inside the deck outline it returns the plane exactly.

**The lower level.** On the outline and beyond it, the same `Grade` returns the restored creek. The build does not save its samples from before the bridge loop. So use a straight line, at each s, between the sections at o = −10 and o = 10 m. Apply it between the wingwall lines. Behind them keep today's fill, and from the wall ends to 6.9 m from the centre line blend the two over 1.0 m, chosen. Milestone 1 reruns the build into a scratch folder, dumps those samples and lists each one more than 0.30 m from the line, the registration limit the curb spec uses.

**The hole.** Terrain facets here are at best 0.25 m wide, so one that crossed the outline would draw as a ramp. Cut the ground for the outline plus 0.5 m on every side. This item's own mesh fills that margin and the ground below. One young tree, row 12979 of `trees`, has its trunk at s = 4.87, o = 4.97, in front of the south wingwall. Keep it, set it on the lowered bank and turn that wall to 35° from the road, which clears the trunk by about 0.4 m.

### The Clair Creek service road

Row 1269 runs from (55.09,877.01) to (49.96,865.81). Remove its rails and stone strips. Keep its present grade and mark it as a culvert crossing. Today the ground there reads as concrete. Without the bridge flag it becomes asphalt like the drives it joins. The pavement stays dry to walk over, because it is on fill. `culverts` later adds the pipe ends.

### Laurel Creek at the ION line

ION and the Waterloo Spur cross the creek in Waterloo Park on one ballasted deck. OpenStreetMap maps two bridges, ways 39971664 and 421340533. In the aerial it is one, 11.3 m between its edges.

- The southwest edge is a concrete wall from (931.13,478.60) to (957.71,501.86), 35.3 m long.
- The northeast edge runs from (944.95,475.68) to (960.78,489.27), 20.9 m long. Wingwalls turn out from it to (944.99,469.67) and (967.39,488.41).
- Both walls are 0.35 m thick with tops 0.30 m above the ballast shoulder. Both are chosen from the thin pale line in the aerial.

The ground under the tracks lies at −4.93 to −4.74 m. Beside the walls it slopes down over about 4 m to the bed. The lowest ground within 10 m is −6.04 m on the southwest side and −6.00 m on the northeast. A wall in that slope would be buried, so a second `Grade` cuts it back. Along the wet part of each wall it takes the level found 4 m out up to the wall face and joins today's slope over 2.0 m at each end, both chosen. The game's water there is area 712, not a stream row. It touches the southwest wall from 4.5 to 30.5 m along and the northeast wall from 0 to 20.75 m.

No source gives the opening. Build the outer walls 0.5 m below the lowest ground, to −6.54 and −6.50 m. Draw one low opening 12 m wide in each, centred at 17.5 and 10.4 m along, with its top at −5.50 m. That is chosen to leave about 0.6 m of structure below the ballast. Nobody can enter it. Mark it inferred.

`railFence` in `src/rail-bed.ts` already runs a solid fence along both sides. It stands on the southwest wall line but about 1.6 m outside the northeast one, over the water. Move that stretch onto the wall top. Keep the present track, ballast, overhead line and platforms.

### Families and default sizes

Use the recorded family. Where a size is missing, use this list, which gives the structure below the asphalt. Round a depth up to the next 0.05 m, chosen.

- **Circular or rectangular voided slab:** depth = max(0.70, longest span / 26). Smooth soffit, sloped side cantilevers 1.5 m long and 0.25 m thick at the tip. Substructure: round columns set straight into the slab.
- **Precast boxes side by side:** 0.70 m to 20 m of span, 0.80 to 25, 0.90 to 30, 1.00 above. Joint lines every 1.2 m, chosen. A 0.225 m deck on top. Substructure: cap beam on columns.
- **Precast I-girders:** 1.20 m to 24 m of span, 1.40 to 32, 1.90 above. Girders at 2.4 m centres. A 0.225 m deck. Substructure: cap beam on columns, or abutments only.
- **Steel girders:** depth = max(0.70, span / 24), at 2.6 m centres, with cross frames every 7 m. Substructure: cap beam or wall.
- **Steel tubs:** depth = span / 24, two or three tubs 2.0 m wide at the bottom. Substructure: abutments.
- **Rigid frame or box:** mid-span depth = max(0.35, span / 25), thickening to twice that at the wall over the last 15% of the span. Substructure: its own walls, 0.45 m or more.
- **Solid slab, unknown short span:** depth = max(0.45, span / 20). Substructure: walls.
- **Unknown road deck over 15 m:** girders, depth = max(0.70, span / 20). Substructure: cap beam on columns.
- **Rail deck with no record:** two steel girders and a ballast trough, depth = max(0.90, span / 12). Substructure: concrete walls.

The ratios other than 26, the girder depths and the spacings are chosen as ordinary proportions.

A deck with no recorded spans has n = ceil(length / 35) equal spans. The 35 m is chosen because most recorded spans here are shorter. A deck with no recorded width gets lanes × 3.5 + 2.9 m, plus 1.8 m for each mapped sidewalk. Use an aerial or mapped outline first. A single track deck is 5.4 m wide, as at Wellington Street. Each extra track adds 4.0 m, chosen.

### Clearance and profile

A recorded clearance sets the lowest point of the underside over the lane. Without one, take the surveyed deck height minus the depth. Where the survey cannot separate the levels, use these chosen minimums:

- 5.0 m over a road, 0.85 m above the tallest legal vehicle;
- 7.2 m over rail, 3.0 m over a trail and 1.5 m over normal water.

Label the result inferred. If it would lift the deck more than 0.30 m above its surveyed road, keep the road and accept the smaller clearance. The deck meets the road's profile and crossfall at both ends and follows its grade between them.

### Deck, edges and joints

- **Surface:** 0.09 m of asphalt on road decks, 0.30 m of ballast under the ties on rail decks, chosen.
- **Fascia:** 0.40 m high under a barrier wall and 0.55 m under a railing or sidewalk. A drip groove 20 mm wide and 20 mm deep runs 0.20 m in from each edge. The size is chosen to read as one dark line.
- **Barrier wall:** 0.813 m high, 0.45 m wide at the base and 0.23 m at the top, on decks with no sidewalk. The widths are chosen. Decks that carry Highway 8 or 401 use 1.07 m, chosen for their heavy trucks.
- **Parapet and railing:** a 0.30 m thick wall 0.60 m high with a single steel rail at 1.05 m above the sidewalk. The wall height is chosen.
- **Expansion joints:** a deck built before 1995 has one at each abutment, following the skew. Two 0.50 m concrete strips flank a 50 mm gap with steel edges and a recessed black seal. A deck built since 1995 and up to 125 m long has instead a 40 mm sealed joint at the far end of each approach slab. The year is chosen.
- **Approach slabs:** 6.0 m long, the width of the road, with a saw cut or joint at the far end. Rev Road keeps 4.80 m.
- **Drains:** only on decks longer than 120 m or with a low point on the span. Pipes are 0.15 m wide and stop 0.40 m below the girders. None empties over a road, sidewalk or railway.
- **Bearings:** 0.40 × 0.30 × 0.08 m black pads on 0.10 m pedestals under girders, chosen.

A wheel crossing a joint produces one `jointCrossed` record with time, wheel, speed, joint and surface. The game's cars have axles 2 × 1.36 = 2.72 m apart, so at 25 m/s they cross 2.72 / 25 = 0.109 s apart. Read the wheels of physical cars from `Cars.wheels`. Distant traffic without a physical body gives no record. This item makes no sound and adds no height step to the wheel contact.

### Below the deck

Round columns are 1.0 m wide. Where the number is unknown, put them at most 7.0 m apart, starting 4.3 m or less from the deck edge, both chosen. No column may stand inside a lane, sidewalk or track. Move such a column to the nearest clear strip, or leave it out if there is none.

End slopes fall at 2 to 1, or 26.57°, chosen. The player's controller allows 40°. A bench 1.0 m wide sits 0.60 m below the soffit in front of the abutment wall. Over a road the slope is paved in concrete panels 3.0 m square with 20 mm joints, as the aerial shows at King Street North. Over water it is riprap 0.45 m thick, with separate stones only along its edges. Greenways and trails get compacted stone dust between the slopes.

Unpaved ground under a deck is compacted earth, with sparse weeds only within 3.0 m of the opening, chosen.

### The King Street North overpasses

The under-deck fixture copies two decks built in 1970 (33X-0267), each 64.4 m long and 21.65 m wide with spans of 15.2, 33.0 and 15.2 m. The aerial shows an 8.4 m slot between them, paved slopes at both ends, two lines of piers and a sidewalk on each side of the street. X runs along the decks, Z across them and Y up from King Street, from an origin on the road at the middle of the slot.

- **South deck:** Z from 4.20 to 25.85, centre 15.025.
- **North deck:** Z from −25.85 to −4.20, centre −15.025.
- **Structure:** 33 / 26 = 1.269, so 1.30 m deep. Soffit at Y 5.00, road at 5.00 + 1.30 + 0.09 = 6.39.
- **Columns:** at X = ±16.5, at Z = ±8.525, ±15.025 and ±21.525, radius 0.50 m.
- **Slope toe:** X = ±21.90, Y 0.
- **Bench:** X from ±30.70 to ±31.70, Y (30.70 − 21.90) / 2 = 4.40, which leaves 0.60 m.
- **Abutment wall:** X = ±31.70.

The sidewalk lies between the column faces at 17.0 and the slope toe at 21.9.

### Headroom and movement

The player's capsule is 1.74 m high. `player-controller` compares it with `Physics.roof` and refuses a step that does not fit, so give `roof` the soffit and add no second rule. A jump needs more than 2.05 m, as today. The camera keeps 0.2 m below the same roof. Lower headroom belongs to `crouch-and-sneak`.

On the fixture slope the feet are at (X − 21.90) / 2. The limit is 5.00 − 1.74 = 3.26 m, reached at X = 21.90 + 6.52 = 28.42.

Two surfaces may share one point on the map. `Physics.height` already picks a parking deck or a ramp from `walkY`, the player's last feet height. Here, feet at or above the soffit use the deck and lower feet use the lower ground. `Plan.floor(x,z)` takes no height and about 70 places call it, so it stays the deck. Traffic, residents and spawns keep using it, and `walk.go`, travel and reload arrive there through `arrivalY`. A resident, vehicle or dropped item on the lower level must ask this item for its floor.

### Rain, light and sight

The deck is real geometry in the group that draws the rain cover map. One pixel of that map is 96 / 448 = 0.214 m on a computer and 96 / 288 = 0.333 m on a phone. The dry edge may be off by one pixel. `environment-state` already returns `covered` when a surface lies more than 0.35 m above a point and three neighbouring samples agree. Rain, wetness, snow, frost and rain sound follow those two readers, so add no zone. But `environment-state` records a ground surface only within 0.65 m of `Ground.at`, which is the deck, and names it by x and z alone. Give it the lower ground and add the level to that name.

Add no lamp and no darkness volume. A deck, column, wall and slope each block light and sight as solids. `perception` decides what an observer notices, up to 40 m away and less in shade. This item gives no bonus for hiding.

### Vehicles that hit the structure

The edge of a soffit is solid. A vehicle taller than the clearance stops there under its owner's collision rules and takes the damage. The structure does not move. The bridge publishes `bridgeStruck` once per contact episode with vehicle, height, clearance, speed, point and impulse.

Concrete barrier walls and parapets hold for a normal kinetic energy up to 130 kJ. That is chosen from the ordinary truck barrier test of 132 kJ. A light steel railing holds to 30 kJ, chosen so that the game's 1,480 kg sedan breaks it square on at sqrt(2 × 30,000 / 1,480) = 6.37 m/s. Below the limit the barrier stays. At or above it the hit bay is offered to `breakage-and-debris`. Until that module exists, every barrier holds.

Decks, girders, piers, abutments and arches do not fail in this item. Each is its own part with its own collision.

## States and edge cases

### Loading and failure

- **What cannot fail alone:** a feature whose `setup` throws stops every feature, and one provider whose `stage` rejects fails the whole streaming ticket for every page. So report setup errors and return, and never let the structure depend on a request. Keep each playable bridge's outline, levels, solids and a plain slab with walls and rails in code. Draw them where `src/site.ts` draws the CPH footbridge. No hole can then open without a slab and lower ground.
- **Detail model:** only the GLB and its textures are fetched. The provider's `stage` always returns a batch. The new model replaces the plain one in one step between ticks.
- **Waiting:** a detail request may take 45 active seconds, the road graph's limit. Paused, hidden and loading time does not count. After that, or on any error, keep the plain bridge, which is whole and safe to cross, and send `bridgesFailed` once. Retry on request.
- **Late results:** compare release, page, revision and request number after every wait. A cancelled request's result only frees its own memory.
- **Stop and restart:** the feature host stops and starts all features together. On stop remove listeners, solids and detail meshes once each. The plain bridge returns in the same step. If the player is below a deck, first move them to the nearest standing point outside it.
- **Page leaves:** keep a bridge while any page it crosses is loaded, and never draw it twice. The Rev Road deck lies wholly in tile −4_−1, from z = −19.94 to −3.02. Its north approach reaches −4_0. World streaming loads both together around the player.

### Bodies in awkward places

- **Player in the changed volume:** a change to solids waits until no body is within 1.0 m, chosen. After 45 active seconds it is withdrawn and retried later.
- **On the railing or parapet:** `ledge-grab-and-mantle` and `railings-and-handrails` decide whether it can be climbed. Until they exist it blocks, as today.
- **Camera:** `cameraLimit` in `src/physics.ts` tests the ground and `roof` for the player's level. A camera below the deck stays below it. When the player is on the deck the soffit does not limit it.
- **Traffic and residents:** those on the road keep their present routes and heights. A lower route joins the upper one only at mapped connections.
- **Deep skew:** Doon Village Road 2 has a skew of 30°. Joints, abutments, wingwalls and girder ends follow it. Parapet ends stay square to the road.

### Time, weather, season and reload

Rain wets the deck, parapets and the outer edge of the slope. Under-deck concrete stays dry except below a joint or drain. Snow collects on top and not beneath. A deck can freeze before the road on fill, so publish `exposedBelow` for `ice-and-black-ice` and change no grip here. When high water, from its owner, reaches the lower walking surface, that surface reports `flooded` and stops being a shelter spot.

Nothing in this item needs its own saved state. The ledger is rebuilt from the release. A broken parapet bay is saved by its damage owner under the part ID. The game does not save where the player stood. A reload starts at a fixed place, in custody, at Platform 5 or beside a carried item, always on `Plan.floor`, so never under a bridge. A later save that keeps a position must keep the height too.

## Interfaces

Put runtime code in `src/things/road-bridges/`, Blender and data tools in `tools/things/road-bridges/`, and the packed ledger and models in `public/assets/things/road-bridges/`. Follow the feature module contract. The host lets a feature read only the IDs in its `requires` list, and an ID that is not installed stops every feature. So choose a service or its fallback when the feature list is assembled. What `Physics`, `Ground` and `perception` need every step lives in a plain module, `src/road-bridges.ts`, because those run without features.

### Service

Provide `RoadBridges`:

- `bridgeInfo()` gives release, revision, counts by source and state, and dates.
- `bridgesIn(bounds, revision)` gives each record touching the bounds once, in ID order.
- `bridge(id, revision)` gives the full record with its evidence flags.
- `bridgeSection(id, s, revision)` gives deck height, crossfall, widths, soffit height and depth at a station. A station off the bridge gives nothing.
- `underAt(x, z, feetY)` gives the bridge ID, soffit height, headroom, lower ground, finish, flooded state and distance to the opening, or nothing.
- `clearanceAlong(id, way)` gives the lowest clearance over each lane, track or path below, with its flag.
- `shelterSpots(bounds, revision)` gives dry standing points with headroom of 1.95 m or more, enough for a tall resident, at least 0.9 m from a road edge, column or slope limit, and at least 0.6 m apart. The sizes are chosen. Each has a facing direction and a stable ID. No spot blocks a path narrower than 2.0 m.
- `occludes(a, b)` gives the first solid part between two points.
- `stageBridge(base, parts, signal)` returns `commit` and `cancel`. It checks every part's own revision. A wrong revision or an unknown part or family is an error that names it and changes nothing.
- `bridgesReady(keys, revision)`, `bridgesChanged`, `bridgesFailed`, `jointCrossed` and `bridgeStruck`. A new listener gets the current ready state once. Send events after the commit from a copied list and catch each error, so one failing listener cannot stop the others. Listeners must do long work later.

Return frozen objects and reject nonfinite numbers and unknown revisions.

### What it uses

- **`road-network-geometry`** (not built): deck and abutment ports, `roadSection`, `roadReady`, `roadChanged` and `stageRoad`. Return structural levels, clearances and load limits there. Until it exists, use `Campus.streets` rows and the present drives. This item does not change a lane.
- **`city-terrain-elevation`** (not built): `terrainSection`, `terrainAt` and `stageTerrain` for joins, portals, side faces and holes. Until it exists, use the two `Grade` rules above, and terrain extracts for remote previews.
- **`ground-surfaces`**: `supportsAt`, `sweepGround` and `groundReady`. Its live `stageGround` changes only the blend of known curb runs and throws for any other ID. So add the hole to its compiled plan, in `tools/things/ground-surfaces/record.mjs`, with part code 8. The atlas already accepts that code, skips it when drawing and gives no ground there. `Surfaces.surface` still returns 8 to callers that expect 1 to 7, so make it give the deck's asphalt, 5. `deckAt` in `decks.ts` answers only for the park lake crossings. Add the Rev Road deck there as a second level.
- **`world-streaming`**: one provider with ID `road-bridges`. Its layer name `structures` is not in the fixed order, so it publishes after terrain, shells, props, rooms and people, in the same commit.
- **`level-of-detail`**: `registerPart` for each bay and end. **`material-library`**: `bind`. **`capture-harness`**: `registerCapture`. **`damage-model`**: part keys.
- **`physics-and-ragdoll`**: today's solids are vertical barriers, terrain faces, 2 m triangles of `Plan.floor` and rooms. None is a horizontal outdoor slab, and the floor triangles would run past the deck edge. Register the slab, walls, slopes and round columns with `registerBody` as static bodies with part IDs, and leave the `Plan.floor` triangles out over the hole. `player-controller` casts against those bodies.
- **`perception`**: `registerScene` replaces a whole scene, so it cannot add a blocker to the live one. In the live `scene.ts`, `underground` tests every ray against `Ground.at`. Under a deck that would call everything buried. Test the lower ground there and add `occludes` to `hits`. A column 1.0 m wide counts as a `post`, which blocks sight.

### What others take from it

- `railings-and-handrails`: edge lines, post sockets, sidewalk or road height, and the 30 and 130 kJ limits. It replaces the plain railing by part ID.
- `underpasses-and-tunnels`: `underAt`, `clearanceAlong`, portals, wall faces and lower paths.
- `kitchener-rail-lines`, `ion-dedicated-corridor`, `railway-track-kit`: ballast trough, track heights, end joints and clearances.
- `conestoga-parkway`, `freeport-diversion-highway-8`, `highway-401-kitchener-edge`: deck sections, barrier ends, median piers, joints and ramp decks.
- `grand-river-bridges`: the same families, builder, ledger fields and service. It adds the river records.
- `culverts`, `footbridges`: ledger rows with source IDs, and the road edge above a culvert.
- `truck-route-and-load-signs`: recorded clearances and load limits. Inferred values never become signs.
- `guide-rails-and-median-barriers`, `noise-walls`: barrier end faces and fixing points.
- `weather-reactions`, `daily-routine-planner`: `shelterSpots` and `exposedBelow`.
- `people-experiencing-homelessness`, `homelessness-and-outreach`: spots and headroom only.
- `police-response`, `wanted-level`: sight through `perception`.
- `ambience-freeway-corridors`, `audio-system`: `jointCrossed`, joint positions and solid faces.
- `runoff-and-drips`, `icicles`, `ice-and-black-ice`, `seasonal-water-levels`: joints, drains, drip lines, exposed decks and flood heights.
- `crime-graffiti`, `graffiti-stickers-and-wear`: named wall, pier and parapet faces with stable coordinates.
- `urban-birds`, `crouch-and-sneak`, `ledge-grab-and-mantle`: bench ledges, exact headroom and deck edges.
- `vehicles-in-water`, `building-destruction-layers`, `breakage-and-debris`: open lower water, separate structural parts and barrier bays.

### Existing code to change

- `tools/map.mjs`: replace `bridge` on row 1269 with a new `culvert` flag, and let the bridge loop grade both flags. Change nothing else, so `ground.bin` stays the same.
- `src/layout.ts`: register the Rev Road and ION crossing grades.
- `src/physics.ts`: `bridges` must also accept `culvert` rows, or the pavement over Clair Creek would turn into water. Make `height` and `wet` use `walkY` over a bridge, and add the soffit to `roof`. The controller's `fence` calls `wet`, so its answer on the deck must stay dry. The rail barrier on row 212 now starts at the soffit instead of 0.22 m below the road.
- `src/site.ts` `transport`: skip rows 212 and 1269. In play the rails come from packed `streetSpan` records, so repack with `tools/things/world-streaming/pack.mjs` too. Keep the generic rails for the footbridges and the other exceptions there.
- `src/main.ts`: add the bridge group to the roof map's groups and expose the check controls on `walk`. `src/shelter.ts` needs no change.
- `src/things/environment-state/geometry.ts`, `src/things/perception/scene.ts` and `src/things/physics-and-ragdoll/world.ts`: the lower level, as above. `sees` and `clear` in `src/response.ts` compare heights with `Plan.floor`. Give them the player's level, or no officer could see anybody below a deck.
- `design/specs/creeks-and-streams.md` treats (−885,−12) and (53,873) as covered until this item opens them. The first is now open and the second goes to `culverts`.
- `tools/things/navigation/pack.mjs` joins only ways with the same bridge flag. Keep row 212 as it is. Repack after row 1269 changes and check that both drives now join it.
- These also read the bridge flag and must give the same answers for every other row: `src/things/ground-surfaces/ring.ts`, `src/things/junction-control-and-signal-timing/plan.ts`, and under `tools` `city-driveways.mjs`, `city-lot-a.mjs`, `city-access.mjs`, `city-rev.mjs`, `surfaces.mjs`, `path-grade.mjs`, `park-lake.mjs`, `walks.mjs`, `park.mjs`, `city-map.mjs`, `streets-detail.mjs`, `things/ground-surfaces/record.mjs`, `survey/path-datum.mjs` and `survey/grade.mjs`.
- Run the tests for city-rev, streets, walkways, creek-deck, park-lake, park-transit, ion-crossing, campus-lamp, west-united, west-icefield, city-deck, surface-fit, terrain and world-streaming, and `tests/play.mjs`. Navigation and ground surfaces keep their checks in `tools/things`.

## Coverage

These counts come from read-only scripts run on 24 December 2026 against the municipal boundaries in the street furniture survey.

**Waterloo, 100 rows.** 37 pedestrian bridges go to `footbridges` and 63 culverts to `culverts`.

**Kitchener, 149 rows.** 77 pedestrian bridges and boardwalks go to `footbridges`, with Kolb Greenway 1113, a steel truss listed as a culvert. The other 34 culvert bridges and rows 836 and 912 go to `culverts`. The remaining 35 are built here. 78 + 36 + 35 = 149.

**Province.** 52 bridge rows lie inside the cities and two Trussler Road decks stand within 10 m of the boundary. Four are Grand River decks, leaving 50, of which 49 stand and Frederick Street is a gap. Another 16 provincial culvert rows go to `culverts`.

**Built here.** 50 provincial, 35 Kitchener, and from OpenStreetMap 22 other road, 18 rail and 12 private or service decks, Rev Road among them. That is 137.

That is 136 standing decks and one gap. 20 lie in Waterloo, 114 in Kitchener and three on Trussler Road at the boundary. They touch 101 map tiles by centre point, with at most three in one tile.

By family the 50 provincial decks are 24 voided slabs, 10 precast boxes, 5 precast girders, 8 rigid frames, slabs or small boxes, 2 steel tubs and one boat-shaped T beam for rail. The 35 city ones are 18 frames, slabs or small boxes, 6 precast girders, 3 steel beam or girder, 2 spandrel arches, 1 concrete box girder and 5 with no type recorded.

The untyped rows are Strasburg Road, Block Line Road over rail, Blair Creek Drive, Margaret Avenue over rail and Park Street.

**City structures with known sizes.**

- Doon Village Road 1, 1924, at (9615.5,9056.3): arch, span 13.4, deck 20.0, width 8.1, road 5.2, fill 0.3, one lane.
- Doon Village Road 2, 1929, at (9425.6,9040.4): arch, span 12.0, deck 18.3, width 8.1, road 5.25, fill 0.3, skew 30°.
- Huron Road, 1930, at (8586.8,7678.2): steel beams, span 9.7, deck 17.6, width 5.92, road 5.4.
- Park Street underpass, 1930, at (3047.1,2279.9): rail over road, posted 3.4 m.
- Belmont Avenue underpass, 1960, at (2200.5,2382.1): concrete frame, span 20.4, width 5.5, clearance 4.80.
- Wellington Street underpass, 1961, at (4925.7,880.9): through girder, span 15.2, width 5.4, skew 21°, clearance 4.29.
- Stirling Avenue over rail, 1967, at (4538.6,3412.3): box girder, 12.2 + 12.8 + 12.2, width 18.3.
- Wilson Avenue over rail, 1970, at (8081.4,5662.9): steel girders, 10.2 + 14.4 + 10.2, width 17.1.
- Old Mill Road, 1980, at (10189.8,8467.2): girders, 11.5 + 17.6 + 11.5, width 12.9.

The arches have no recorded rise. Use a quarter of the span, chosen: 3.35 and 3.00 m. The circular soffits then have radii of 8.375 and 7.50 m. The ring is 0.35 m thick at the crown and 0.60 m at the springing. Springings sit 0.60 m above normal water. Side walls and the parapet are solid, the parapet 1.05 m high and 0.30 m thick. Those four sizes are chosen.

Huron Road has 11 beams 0.50 m deep, spaced 5.4 / 11 = 0.49 m apart, under a 0.225 m deck. The beam depth is chosen from span / 20. The railing has concrete posts 0.25 m square every 1.8 m and two rails, 1.05 m high. Those sizes are chosen.

Park Street has no recorded form. Build two concrete walls 14 m apart square to the street and a steel through girder with its bottom at 3.45 m. The width is chosen. Mark the form inferred.

**Regional and other road decks, 22.** Ira Needles over the Guelph Subdivision (2), Weber Street North over ION and the spur (1), Fischer-Hallman over the Guelph Subdivision (2) and over Henry Sturm Creek (2), Homer Watson over Huron Road (2) and over Schneider Creek at two places (4), Bleams (2), Manitou (1), Bridge Street West over Laurel Creek (1), Ottawa Street South over Schneider Creek (1), Trussler south (1), Beaver Creek Road over its trail (1), Carisbrook (1) and Forwell (1).

**Rail decks, 18.** ION over Highway 85 (2), the park crossing (1), the Guelph Subdivision over Westmount (1), the Iron Horse Trail (1), King Street West (2), Weber Street West (2) and Victoria Street North (1), the Huron Park Spur over Westmount Creek (1) and Schneider Creek (1), ION over Schneider Creek (4), and the Waterloo Subdivision over Manitou (1) and Sportsworld (1).

**Handed to `grand-river-bridges`, 8.** Bridgeport, Victoria Street, King Street East, Highway 8, Highway 401, Fairway Road, and the Metrolinx and CPKC rail bridges. Its wishlist entry does not name the last three.

**Inside the playable map.** Rev Road, the park rail crossing and the corrected Clair Creek row. Every road overpass a person can stand under lies outside today's 141 tiles. They appear only in the fixture until their pages open.

## Art direction

The silhouette comes first: a straight road line, a shadow under the fascia, then daylight. Voided slabs are smooth with faint board marks and run-off stains below joints and drains. Precast girders are paler and sharper. Weathering steel at Sportsworld Drive is dark brown. Painted rail girders are dull black, rusted at rivet lines and scraped along the lowest flange.

Use the material library's clean, used and worn states. A stain needs a cause in the model: a joint, drain, drip groove, bearing or splash line. Print no bridge numbers, dates or names. Build every family from one Blender script that reads the ledger and exports GLB.

### Budgets

A bay is one span. An end is an abutment with its walls, slope and approach slab.

- **Full:** 6,000 triangles a bay and 3,000 an end, 6 colour and 3 shadow draws a deck.
- **First reduction:** 1,500 and 800, 3 colour and 2 shadow draws.
- **Second reduction:** 400 and 200, 1 colour and 1 shadow draw.

These are chosen and stay below the asset pipeline's 32,000, 8,000 and 2,000 triangles for a structure bay.

Rev Road costs at most 6,000 + 2 × 3,000 = 12,000 triangles. The densest 1,280 m square, near the CNR overhead at (5539,4451), holds 12 decks with 25 bays, six of them assumed, and 24 ends. At full detail that is 25 × 6,000 + 24 × 3,000 = 222,000 triangles, 72 colour and 36 shadow draws. The performance budget's chosen laptop limits are 5,000,000 triangles and 1,500 calls. Batch each deck by material.

Use one shared stain mask of 1,024 × 1,024 pixels with four channels for rust, water, patching and soot. In BC7 or ASTC 4 × 4 with mipmaps it takes 1.33 MiB. It is the only private texture. A packed record is at most 2 KiB, chosen, so 137 take at most 274 KiB.

At a distance keep the deck line, opening, piers and the light behind them. Drop bearings, grooves, seals and form marks first.

## Milestones

```json
[
  {
    "title": "Open the Rev Road bridge over Laurel Creek",
    "goal": "Build the ledger, service, builder and check tools, replace the filled ground at Rev Road with a deck, abutments, railings and restored creek, and keep walking, driving, water and streaming correct on both levels."
  },
  {
    "title": "Finish the playable bridges and prove the space underneath",
    "goal": "Correct the Clair Creek row, add the ION and spur crossing walls in Waterloo Park, and show shelter, headroom, slopes, columns and blocked sight under the isolated King Street North overpasses."
  },
  {
    "title": "Build Kitchener's city bridges and rail underpasses",
    "goal": "Build all 35 Kitchener structures, with the two Doon arches, Huron Road and the Park, Belmont and Wellington underpasses, and prove recorded clearances, vehicle strikes and skewed ends in isolated fixtures."
  },
  {
    "title": "Complete every road and rail bridge in both cities",
    "goal": "Build the provincial, regional, rail and private decks and the Frederick Street gap, resolve all 137 records and handed-over rows, finish every consumer hook and the barrier limits, and meet the detail and cost budgets."
  }
]
```

## Acceptance checks

### Shared setup

No check can run today. Milestone 1 delivers `node tools/things/road-bridges/check.mjs --through N --out DIR`, and later milestones extend N. On localhost with `?qa` it drives:

- An adapter given to `registerCapture`, with that module's methods `prepare`, `ready`, `target`, `observe` and `dispose`. `prepare` takes a fixture name and starting poses.
- `walk.bridgeQA`, a new getter in `src/main.ts`, with `inspect`, `stage`, `fault`, `advance`, `body`, `sight` and `mode`. `body` places and moves a test box or walker on a level. `sight` tests two points. `mode` forces full or automatic detail.

The run writes images, inputs and counters outside the source. A missing assertion, failed asset or browser error that the check did not inject fails it.

Use [the capture harness](../../src/things/capture-harness/browser.mjs) on Ralph with a fresh headless Chrome Metal context, 960 × 540 pixels at scale 1. Each case has `when` 2026-10-06T13:00:00-04:00, `seed` 713, `sky` Clear unless a check says otherwise, the normal waits and `road-bridges/ready`. "At 3 s" means after 180 steps of 1/60 s. Clear any seeded car within 30 m of a bridge and record it.

The harness places the player with `walk.go`, which always lands on `Plan.floor`. For a lower level the adapter's `ready` then moves the player to the given feet and sets `walkY`, as `movement-test-courses` does. The harness also replaces the page's clock, so measure time with `tools/things/performance-budget/run.mjs`, which keeps the real one.

Chase views use the normal camera with a vertical field of 55°. Its eye is 4.733 m behind and 2.438 m above the feet. Other views use a separate harness camera with a field of 56°. Offline, the shipped data puts each foot position on dry, clear ground at these heights, and no trunk, wall or ground crosses the centre line of Deck, Return, Bank or Wide. Nobody has rendered these views or tested leaves. If something blocks one, move that camera at most 2 m sideways and record it.

- **Deck:** feet −879.262, 2.547, 3.769, yaw 0.438780, eye −877.251, 4.985, 8.054.
- **Return:** feet −889.598, 2.437, −26.729, yaw −2.702812, eye −891.609, 4.875, −31.014.
- **Bank:** feet −866.500, 0.778, −28.700, yaw 2.395024, eye −863.286, 3.216, −32.174.
- **Low:** yaw 2.009585, eye −873.567, 1.000, −16.578, level.
- **Wide:** yaw 0, eye −884.430, 32.465, 12.520, pitch down atan(30/24) = 0.896055.

Low looks through the opening from 12 m to the right of the centre. Wide looks at the centre from 30 m up and 24 m south.

The fixture borrows the live player, camera, weather, roof map and light, because those exist only once. `prepare` hides the city's groups and connects the player's controller to a separate physics service, as `src/things/physics-and-ragdoll/lab.ts` does. It gives `Physics`, `perception` and the roof map the fixture's own surfaces. The origin is game (−21.24,30.51), the centre of the playable circle, so every pose is inside the world. `dispose` puts everything back. Fixture coordinates are the local axes given for each structure.

1. **Milestone 1, the bridge as a player sees it.** Capture Deck, Bank, Low and Wide at 0, 1, 2 and 3 s. Deck shows two joints 9.10 m apart, a kerb and railing on each side and no step in the road. Bank shows the slab edge, a shadow and water or the far bank through the opening. Low shows the underside, both abutments and daylight beyond. Wide shows the creek passing under the road with no grass bank across it. No part floats or intersects another.
2. **Milestone 1, sizes.** Inspect s = −9.35, −4.55, 0, 4.55 and 9.35. Expect deck heights 2.550, 2.506, 2.465, 2.424 and 2.380 m, each within 0.010 m, also at o = ±3.5. The tolerance is chosen. Expect the soffit 0.54 m lower at the middle three. Expect 7.20 m between kerbs. The creek middle is −0.111 m within 0.30 m, so the opening there is 2.036 m high within 0.31 m. On a 0.1 m grid no dry point under the deck has 1.74 m of headroom.
3. **Milestone 1, crossing on foot and by car.** From Deck hold W and Shift for 6 s. At 5.8 m/s with a start lag of 1/12 s, 25.0 m takes 25.0 / 5.8 + 0.083 = 4.39 s. The player is then within 0.5 m of (−889.883,−18.863), at s = 9.0. The feet stay within 0.03 m of the deck with no fall or stop. Then have the adapter park a sedan at s = −30, facing the bridge. Board it with E and hold W until s = 20. Repeat from s = 30 towards −20. The harness has no driver, so take the speed from the log. Each pass gives one `jointCrossed` record per wheel and joint, 4 × 2 = 8. The body height never jumps over 0.02 m in one step.
4. **Milestone 1, the edges and the space below.** Place a walker at o = 3.0, s = 0 and hold it towards o = 6 for 3 s. It stops at the railing with its centre near o = 3.5 and its feet on the deck. Place another on the north bank at s = −3.6, o = 7, on the lower level, and walk it towards s = −3.6, o = 2 for 3 s. It stops before o = 3.9, because the riprap leaves about 1.39 m under the slab there. Turn it towards s = 0, o = 5. It stops at the creek's edge. Place a 0.10 m box at s = 0, o = 0, y = 1.0 and release it. It comes to rest in the creek below and never appears on the deck. Water at s = 0, o = 0 is wet for feet at y = 0 and dry for feet at y = 2.465.
5. **Milestone 1, failure and streaming.** Hold back the detail model. The plain bridge, hole, lower ground and collision are there from the first frame, and check 3's walk passes. At 45 active seconds, not at 44.999, one `bridgesFailed` arrives and the area is still live. Release the late result and nothing changes. Retry and the detail model replaces the plain one in one step. Cancel another request at 1 s and repeat. With `walk.streaming.inspect`, preview tile −4_−1 and then −4_0. The first holds the whole deck and the second none. Travel to the Student Life Centre and back, and one bridge is there. Run `walk.things.stop` and `restart` twice with a walker on the deck. It never falls, and the counts of barriers, meshes and listeners return to their first values.
6. **Milestone 1, rain and winter.** At Bank and Low use sky Rain and take the 60 s frame. For winter use sky Snow and pin `snowDepthM` to 0.05 through the `environment-state` fixture, so the check needs no long snowfall. The deck is wet and then white. The abutment faces more than 0.5 m inside the edge stay dry and bare, and the creek has no rain rings more than one cover pixel, 0.214 m, inside it. `environment-state` returns different ground names for the deck and the bank below it.
7. **Milestone 1, detail and cost.** At Deck, Bank and Wide compare automatic with full detail from the same frozen pose. No colour channel differs by more than 2 of 255 at any pixel. Then measure Deck with the performance budget's paired runs, with and without this item, on the laptop. The median added time is at most 0.4 ms, chosen as 2 percent of the laptop's 20 ms frame limit. Nothing here has been timed yet. The bridge submits at most 12,000 triangles and 6 colour draws.
8. **Milestone 2, Clair Creek and the park.** From (57.17,881.56) hold W towards (47.88,861.26) for 12 s, 22.3 m at 1.93 m/s. The player crosses without a stop or water, and no rail stands beside row 1269. Then stand on the trail bridge in the park at (960.08,474.17), yaw 2.427, for the player view. The feet are at −4.549 m and the northeast wall faces the player across about 9 m of water. For the wide view look at (948.5,−4.9,485.0) from (948.5,25.1,509.0). The southwest wall runs 35.3 m and the northeast one 20.9 m, each within 0.3 m. Both show an opening and carry the fence. Both tracks stay where they were, and a train touches neither wall. A walker held towards an opening for 3 s stops outside it.
9. **Milestone 2, walking into shelter.** Use the King Street North fixture in Rain. The player view starts at feet (19.2,0,40), yaw 0. Its wide view is from (70,30,70) looking at (0,3,0). Hold W and Shift for 12 s. At 5.8 m/s the player reaches Z = 25.85 at 14.15 / 5.8 + 0.083 = 2.52 s, Z = 4.20 at 6.26 s, Z = −4.20 at 7.70 s and Z = −25.85 at 11.44 s, each within 0.10 s. `environment-state` reports `open`, `covered`, `open`, `covered` and `open` at the player's feet in those five intervals. No drop is drawn beneath a deck. The ground there is dry, with a clean line at each edge.
10. **Milestone 2, the slope and headroom.** Start at (19.2,0,15) facing east with yaw −π/2. Hold W for 10 s. The player climbs and stops at X = 28.42 within 0.10 m, with the feet at 3.26 m. The camera stays at least 0.2 m below the soffit at 5.00. Hold A for 2 s and the player slides along the limit. A body with a height of 0.50 m placed at X = 31.2, on the bench, fits below its 0.60 m.
11. **Milestone 2, sight.** First use `sight`, which has no range limit. From (0,60,60) to (19.2,1.0,15) the ray is at Y 6.39 where t = (60 − 6.39)/59 = 0.909, at Z = 60 − 45 × 0.909 = 19.1. That is inside the south deck, so it is blocked. From (0,60,0) to (19.2,1.0,0) the ray stays in the slot at Z = 0 and is clear. Then use a perception observer, which sees moving people in shade only to 4 + 36 × 0.5 = 22 m. Put its eye at (10,1.6,2), aim it at yaw −2.30 and set the fixture light to 0.5. A walker's chest at (23.0,1.55,15.05) is 18.4 m away. The ray crosses X = 16.5 at Z = 8.525, the middle of a column, so it is blocked. Move the walker to Z = 12.0, 16.4 m away. The ray crosses X = 16.5 at Z = 7.0 and passes 1.21 m from the column's middle, so the walker is seen. `sight` agrees on both.
12. **Milestone 2, residents and spots.** Request `shelterSpots` for the whole fixture. Every spot keeps the limits under Service and none lies in the slot. No resident seeks shelter today, so the fixture walks four test walkers to four different spots. They arrive, face their stored directions and leave a clear path 2.0 m wide on the sidewalk. Flood the lower ground and the spots disappear in the next revision.
13. **Milestone 3, the two arches and Huron Road.** Show each with a player view 12 m from the deck end and a wide view from 15 m up and 25 m to the side. The first soffit rises 3.35 m over a 13.4 m span. At 3.35 m from the middle it is sqrt(8.375² − 3.35²) − 5.025 = 2.65 m above the springing, within 0.05 m. The second has a 12.0 m span, a 3.00 m rise and ends turned by 30° within 0.5°. Huron Road shows 11 beams, a 5.4 m road and creek between the railing posts. Compare the outlines with the linked photographs.
14. **Milestone 3, underpasses and tall loads.** Show Park, Belmont and Wellington from the street at 20 m and from a wide view. Measured clearances are 3.45, 4.80 and 4.29 m within 0.02 m. Wellington is turned by 21°. Traffic has no truck that tall yet, so move a box 2.5 × 4.15 × 8.0 m at 5 m/s towards Park Street. It stops at the edge, the structure does not move and one `bridgeStruck` reports 4.15 and 3.45. At 3.40 m high it passes with no event. At 4.15 m it passes Belmont and Wellington with 0.65 and 0.14 m to spare.
15. **Milestone 3, all city records.** Load all 35 Kitchener fixtures one at a time in forward and reverse order. Recorded spans, widths and skews match the source within 0.05 m or 0.5°. Drop a test ball on a 0.5 m grid over every deck and over its lower ground, starting below the soffit. It never falls through. Forward and reverse digests match. Rows 836 and 912 appear only as handed over.
16. **Milestone 4, the full ledger.** Load both cities. Expect 137 records: 50 provincial, 35 city, 22 other road, 18 rail and 12 private. Expect 136 standing and one gap, 20 in Waterloo, 114 in Kitchener and 3 on the boundary. Each of the 100 Waterloo and 149 Kitchener rows has one owner. No column stands in a lane, path or track. Every inferred value is flagged.
17. **Milestone 4, the densest place and the flyover.** Show the 12 decks around (5539,4451) from Courtland Avenue below the highway and from 120 m up and 120 m south. Then show the Highway 8 flyover, 388 m long in spans of 45.5, 60, 62.5, 57.2, 57.7, 60 and 45 m, with depth 62.5 / 26 = 2.404, rounded up to 2.45 m. Compare automatic with full detail as in check 7, at both views and along the fast-travel camera path. The 12 decks submit at most 222,000 triangles and 72 colour draws, and their private texture memory is 1.33 MiB. The median added time, measured as in check 7, is at most 1.0 ms, chosen as 5 percent of a 20 ms frame.
18. **Milestone 4, Frederick Street.** Show the gap from Frederick Street and from above. Two abutments face each other, no deck is drawn, no route crosses and both street ends are closed. Apply a test release that makes the candidate stand. It appears whole in one step and the closures lift. Withdraw it and the gap returns.
19. **Milestone 4, barriers.** Drive a 1,480 kg box square into a steel railing at 6.30 and 6.45 m/s. The energies are 29.4 and 30.8 kJ. The first rebounds and the bay holds. The second offers that bay once to `breakage-and-debris`. That module is not built, so until it is the bay holds and the report says so. Repeat on a concrete wall at 13.20 and 13.30 m/s, 128.9 and 130.9 kJ, with the same split.
20. **Milestone 4, everyone who uses it.** Most consumers are not built, so install a test consumer for each line under "What others take from it". Each gets the named data in one revision, survives a page leaving and returning, and stops cleanly. Make one listener throw and one wait 5 s. The others still get the change on the same tick. Repeat checks 1 to 6 in the finished build.

## Out of scope

- `footbridges`: pedestrian and trail bridges. Campus links stay with their buildings and `engineering-science-tunnels-bridges`.
- `culverts` and `storm-outlets-and-headwalls`: barrels, headwalls and creek aprons.
- `grand-river-bridges`: every crossing of the Grand River.
- `underpasses-and-tunnels`: lights, wall finish, drainage, echo and how residents feel about an underpass.
- Every other owner listed under Interfaces keeps its own work.
- `building-destruction-layers`, `breakage-and-debris` and `vehicle-damage-and-deformation`: collapse, loose pieces and dents.
- `map-edge-and-beyond` and `world-streaming`: opening new ground for play.
