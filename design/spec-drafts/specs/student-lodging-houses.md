# Student rental houses and lodging houses

## Summary

When this item is finished, the houses that the city has licensed for four or more tenants look and work like student rentals instead of ordinary family homes. Each licensed dwelling has four, five or six bedrooms with a lock on every door, one shared kitchen, shared baths and hard parking at the front or rear. Some are older houses that were carved up, and others are boxy rentals built for the purpose. Their condition runs from tidy to neglected, which shows on the walls, yard, doors and halls. The shipped map gets 168 such houses holding 222 licensed dwellings in Northdale, near Laurier and in the streets around them. Lakeshore in Waterloo and the streets around Conestoga College's Doon campus in Kitchener lie outside the shipped map and follow the same rules when their map pages arrive.

## References

All web sources were read or queried between 22 and 24 December 2026. No street photo, aerial or video was measured, so every value that needs one is a survey step in milestone 1 or is marked chosen.

- [City of Waterloo issued rental licences](https://gis.waterloo.ca/maps/rest/services/Public/Public_Amanda/MapServer/3), live layer, queried 23 December 2026. It returned 3,499 points with 3,499 distinct licence numbers. The classes used here are A4 with 597, A5 with 13, D with 420, D Class 1 with 3, D Class 2 with 23 and Z with 2, which total 1,058. Take the location, class and count of every Waterloo house from it. The layer changes daily, so freeze a dated copy. Its `ESRI_OID` numbers changed between two requests on one day, so only the licence number `LICNO` identifies a licence.
- [Waterloo Rental Housing Licensing By-law 2025-044](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/rental-housing-licensing-bylaw/), passed 23 June 2025. It defines the classes, requires a floor plan that names every bedroom and a parking plan, and says of a lodging licence that "each Bedroom shall have a door that is capable of being locked". Take the lock on every door and the shared kitchen. housing-registry owns the licence rules.
- [Waterloo Zoning By-law 2018-050](https://www.waterloo.ca/media/ybpnbhdm/zoning-bylaw.pdf) and its [parking section](https://www.waterloo.ca/en/government/resources/Documents/Zoning-bylaw/Web-PDFs/2018-050/2018-050_Parking_Driveways_Loading.pdf), consolidated copies read December 2026. Take one parking space per two lodging occupants, 2.8 by 5.5 m right-angle stalls, a driveway 3.0 to 7.0 m wide, a 3 m side yard where parking sits at the side or rear, and a 10 m height limit.
- [Waterloo Prohibition on Parking in Yards By-law 2010-049](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/prohibition-on-parking-in-yards-bylaw/), 29 March 2010. It separates legal paved pads from cars on grass and lists about 115 addresses, including 258 and 260 Albert Street and 114 Hickory Street West. Take the paved pad as normal and the listed addresses as evidence of front or yard parking.
- [342 Albert Street listing](https://uwrent.com/portfolio/342-albert-st-waterloo/), for occupancy from September 2026. It describes three bedrooms on the ground floor and two above, one kitchen, a bath on the ground floor and one in the basement, a basement living room and laundry, and shared parking on the front driveway. This house is block 219963681 on the shipped map. Take it as the measured example of a converted house.
- [Hazel Street rental listings](https://www.dsrentals.ca/propertyDetails.php?propertyId=MQ), undated, seen only through a search summary. They describe five locking bedrooms, two baths and three levels. Take the three levels as an example of a purpose-built unit, not a measured plan.
- [Northdale monitoring report](https://uwaterloo.ca/planning/sites/default/files/uploads/documents/nag_final-report_20190405-8.5x11-compressed.pdf), 5 April 2019. It describes detached houses renovated into student rentals with added bedrooms.
- [Ontario Human Rights Commission report on Waterloo licensing](https://www.ohrc.on.ca/en/report-inquiry-rental-housing-licensing-city-waterloo/3-background). It records that "more than 80 percent of the electrical inspections required by the by-law identified defects". A neat outside can hide poor upkeep inside.
- [Kitchener building outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0), queried 23 December 2026. Inside the Lower Doon planning community it returned 735 footprints, of which seven carry the occupancy "RESIDENTIAL ROOMING, BOARDING LODGING HOUSES". One is a shed. Take the locations, storeys and years of the other six.
- [Waterloo neighbourhood associations](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/NeighbourhoodAssociations/FeatureServer/0), queried 23 December 2026. Take the polygons that name Northdale, Lakeshore and MacGregor Albert.
- The game's own data: `public/assets/campus.json` with 2,391 blocks, and the 2,841 footprint rows that `readBuildings(root).rows()` in `tools/things/building-classification/survey.mjs` returns for [building-classification](building-classification.md). A row names its map block in `aliases` with source `campus`.

## Player experience

The player turns onto Hickory Street or Hazel Street and knows from the houses that students live here. One is a plain bungalow whose front lawn is half asphalt. The next is a tall flat box with the same window on every floor and unit doors along its side. Two cars stand nose to tail on a strip of paving. One house is freshly swept, and the next has a bent eavestrough, a stained wall and weeds along the pad.

The player walks up to a unit door, and a resident's key opens it. Inside is a narrow, bare, lit hall. Doors stand close together, each with a lock and a small number. The hall leads to one kitchen that everyone in the unit uses. The player can walk into the kitchen, the hall and an unoccupied bath. Somebody else's bedroom door rattles when tried and stays shut. The player's own key opens the player's own room and no other. A door that is let go swings shut under its closer and the latch clicks. From the street at night, bedrooms light up at separate times behind their own windows.

In a good version every outside window belongs to a real room, the number of bedroom doors matches the licence, and the parking pad meets the driveway and the walk. A tidy and a neglected house of the same type can be told apart from across the street at a glance.

In a bad version all of the houses are the same family home with a new label. Doors are painted on a wall, bedrooms have no windows, each bedroom has its own kitchen, cars stand on untouched grass, and "neglected" only means a darker texture or a ruin. Most are ordinary, used and sound.

## Behaviour and numbers

### Which houses qualify

Use one programme for each licensed dwelling, never one for the building, because a building can hold several licences.

| Licence class | Eligible | Bedrooms |
|---|---|---|
| A4 | yes | 4 |
| A5 | yes | 5 |
| D Class 1 | yes | 6 |
| D Class 2 | yes | 5 |
| D and Z without a class | yes | 4, 5 or 6 by the rule below |
| Z - 4 Bedroom | yes | 4 |
| A1, A2, A3 | no, too few bedrooms | ordinary rental |
| B1 to B4 | no, the owner lives there | ordinary home |
| Block licence | no | apartment building |
| C | yes when one is issued; none were on 23 December 2026 | the licensed count, held to 5 or 6 |

A Class C licence for more than six bedrooms goes to rooming-houses. A Kitchener dwelling qualifies when the frozen outline copy gives it a lodging occupancy and it is not a shed, garage or other accessory. Nearness to the college never makes a house licensed.

Choose the bedrooms of an untyped D or Z licence in this order.

1. Use a dated listing, floor plan or licence document for that address. Block 219963681 has five by its listing.
2. Otherwise hash the text `student-lodging-houses/beds/BLOCK/ORDINAL` with 32-bit FNV-1a, using offset 2,166,136,261 and prime 16,777,619, and take the remainder on division by 26. Results 0 to 2 give six bedrooms, 3 to 14 give five and 15 to 25 give four. ORDINAL counts from zero over the eligible licences on the block in ascending `LICNO` text order.

The three results in 26 for six bedrooms repeat the measured 3 D Class 1 licences among 26 typed D licences. The split of the other 23 results into 12 and 11 is chosen because no source separates four from five. Results 0 to 25 are all covered. Label them inferred.

### Two kinds of house

- **Converted** houses keep the mapped footprint, roof and front of an older house. They have one front entrance, plus one more for each further licensed dwelling. A garage is kept unless evidence shows it was made into a room.
- **Purpose-built** houses are plain boxes. Walls are flat with no bays or dormers, and the mapped outline may step in and out. Windows repeat at the same position on every storey. Each dwelling has its own outside door, and those doors may be along the side. Fit the roof that the map records.

Use a dated photo or permit to decide the kind. Without one, call a house purpose-built when it has at least two eligible licences and at least two storeys, and otherwise converted. This rule is chosen because several large units on two or more floors rarely come from one family house. One licence on three storeys and two licences on one storey both give converted.

### Construction year

All 168 mapped houses carry the inferred era 1961 to 1980 and a null year in building-classification. That value is a default, not an observation. Milestone 1 must survey each house and record a year band, its evidence and its date. Where no evidence is found, keep 1961 to 1980 for a converted house and choose 2000 or later for a purpose-built house, because the box with several large units is the rental form of that period. Mark both as inferred. The band selects the interior and facade profiles.

### Rooms in each dwelling

Use the clear rectangles in [interior-layout-generator](interior-layout-generator.md). This item only sets the counts.

| Item | 4 bedrooms | 5 bedrooms | 6 bedrooms |
|---|---|---|---|
| Single bedrooms, 2.50 by 3.00 m | 4 | 5 | 6 |
| Living, 3.00 by 3.20 m | 1 | 1 | 1 |
| Kitchen, 2.40 by 2.00 m | 1 | 1 | 1 |
| Dining, 2.00 by 2.00 m | 1 | 1 | 1 |
| Common full bath, 1.60 by 2.20 m | 1 | 2 | 2 |
| Laundry and service bay, 1.50 by 1.50 m | 1 | 1 | 1 |
| Sum of rectangles | 54.17 m² | 65.19 m² | 72.69 m² |
| Gross area needed, sum × 1.35 | 73.1 m² | 88.0 m² | 98.1 m² |

The factor 1.35 is chosen for walls, halls and stairs. Passing this area test only permits an attempt, and the layout generator decides the fit.

One person holds each bedroom. Every bedroom has a daylight opening. Tenants never pass through one another's rooms or through a bath. Doors on bedrooms and baths open inward into that room. Halls stay at least 0.90 m clear.

### Making the rooms fit

Give each eligible dwelling an equal share of the above-grade floor area after reserving the same share for each smaller licence in the building. Where counts differ, give the largest share of a level to the dwelling with the most bedrooms. Then try the following steps in order and stop at the first that the layout generator validates.

1. Keep all rooms above grade.
2. Use a surveyed basement, or add one when the area is short. Put living, laundry and one bath there first. Put a bedroom there only at a real window or window well.
3. Move the party lines between dwellings to other solid piers, up to 1.50 m from the equal share, then stack dwellings by storey. The 1.50 m limit is chosen.
4. Lower an inferred bedroom count by one, down to four, and record the reduction.
5. Keep the original house, make no claim that the interior is a rental, and put the block on the failure list.

Never use step 4 on a count that comes from a class or a document. The area test alone, with shares reserved for the 40 smaller licences in these houses, gives 183 dwellings that fit above grade, 39 that need a basement and none that fail.

The following plan shows that a five bedroom dwelling fits a slice 5.87 m wide and 9.95 m deep at the end of a row. The outline of block 219957253 has the full 9.95 m depth for 8.55 m of its length, at the end away from its mapped front, so the slice fits there. Clear width is 5.87 − 0.24 − 0.10 = 5.53 m and clear depth is 9.95 − 0.24 − 0.24 = 9.47 m. The stair is a return flight of 16 rises. Its two flights are 1.00 m wide with 0.10 m between them, so it is 2.10 m wide and 8 × 0.28 + 1.00 = 3.24 m long.

- The upper floor has two front bedrooms, each (5.53 − 0.10) / 2 = 2.715 m wide. Behind them is a hall 1.00 m deep, the layout generator's minimum for the stair landing that it also serves. The stair stands behind the hall on one side and ends 3.00 + 0.10 + 1.00 + 0.10 + 3.24 = 7.44 m from the front. The other side is 5.53 − 2.10 − 0.10 = 3.33 m wide. It holds the bath, a passage of 3.33 − 1.60 − 0.10 = 1.63 m, and behind them a third bedroom 3.00 m wide and 2.50 m deep. The depth is 3.00 + 0.10 + 1.00 + 0.10 + 2.20 + 0.10 + 2.50 = 9.00 m, which leaves 0.47 m.
- The ground floor repeats the stair and the bath. It has the entry and dining room at one front corner, 0.90 + 2.00 = 2.90 m wide, beside a fourth bedroom 2.50 m wide. These take 2.90 + 0.10 + 2.50 = 5.50 m of the 5.53 m. The kitchen stands at the rear.
- The basement has the fifth bedroom at a window well, the living room beside the stair in a width of 5.53 − 2.10 − 0.10 = 3.33 m, and the laundry.

### Doors, locks and keys

- Fit every bedroom with a 0.94 m opening, a 0.04 m leaf and a lever lock at 0.95 m above the floor. The lever height is chosen from a standing adult's usual hand height. The key or keypad is on the hall side and a thumb turn is on the room side, so nobody can be locked in.
- Use keyed levers in houses where the hash of `student-lodging-houses/lock/BLOCK` has a remainder below 75 on division by 100, and keypad levers otherwise. The split is chosen because older houses usually have keys. All bedroom doors in one house match.
- Use the closer that door-handling already gives an ordinary leaf. After the leaf is let go and comes to rest it waits 2.0 s, then shuts from fully open, 1.559 radians, in 1.6 s. Both values are fixed in `src/things/door-handling/hinge.ts`. A leaf that meets a person or object becomes `blocked`, stays there, and starts the 2.0 s wait again once the way is clear.
- Put a number plate 0.10 m wide and 0.05 m high on each bedroom door, centred 1.50 m above the floor, with one digit 0.03 m high. Number from 1 in walking order from the unit door, ground floor first, then upper floors, then the basement. These sizes are chosen.
- Each resident has two rights: the unit's outside door and that resident's own bedroom. The landlord has the rights that housing-registry gives after notice. Kitchen, dining, living, laundry and hall have no lock. A bath has a keyless privacy bolt.
- The outside door follows exterior-door-family. One unit's key does not open another unit.

One attempt on a locked bedroom door follows one timeline, which door-handling already runs. The press at 0 s starts the reach. At 0.30 s the hand touches the lever and the access owner decides once. With a right, the lever turns, the lock releases and the ordinary door motion starts. Without a right, door-handling today reports `contact` then `refusal`, plays the rattle, shows "Locked" for 1.5 s and moves nothing. building-access-and-locks adds a visible lever movement of 0.08 radians that returns in 0.12 s. Until it lands, expect only the sound. A release before 0.30 s is a tap and does not cancel: contact and the decision still happen, and a granted tap opens the door fully. Holding makes the granted leaf follow the player. Only losing window focus, losing the hands to another activity, leaving the ground or unloading the door before 0.30 s cancels, with no contact and no decision. A player who is out of reach at 0.30 s gets a miss. Holding does not repeat the attempt, and a second press is ignored until the hand recovers. An open door needs no right to walk through, but property-access-and-keys still judges entry without consent as an offence.

Nobody can operate the lever through a wall, a window or the wrong side of a closed door. Door-handling allows 1.20 m of reach and 0.30 m of level difference, and needs a clear line from the hand's side of the leaf.

### Shared spaces

Treat the kitchen and living room as shared by the dwelling's leases. Bind one refrigerator, one sink, one range and one counter run through the furnishing programme. Reserve one named shelf in the refrigerator and one cupboard for each bedroom, giving 4, 5 or 6. The shelves are chosen. Provide 4, 5 or 6 dining seats where they fit and never fewer than 4. The activities that use them belong to student-house-life.

### Yards and parking

The target number of stalls is the number of bedrooms divided by two and rounded up: 2 for four bedrooms, 3 for five and 3 for six. The bylaw asks this only of lodging houses, and using it for all is chosen.

Choose the layout for each lot in this order.

1. Use the observed pad, its material and its stall count from dated imagery.
2. Use a rear court when one side passage is at least 3.0 m clear and the rear yard is at least 11.5 m deep. The depth is one 5.5 m stall and a chosen 6.0 m aisle. A second row needs 5.5 + 6.0 + 5.5 = 17.0 m.
3. Otherwise widen the front drive into a pad no more than 7.0 m wide. It holds floor(7.0 / 2.8) = 2 cars side by side. Put further cars nose to tail beside the house where a strip 2.8 m wide and 6.0 m long per car is clear.
4. Otherwise keep the existing drive.

A passage of 2.999 m or a yard of 11.499 m fails step 2, and 3.000 m with 11.500 m passes. Record any shortfall and never narrow a stall to hide it. Keep at least 20 percent of the lot soft when this item creates a new pad. Never pave across an entry walk, a lot line, a tree trunk or a neighbour's drive. Leave 0.90 m clear from every outside door to the street. Unless observed, make new pads 80 percent asphalt and 20 percent concrete, a chosen split.

[residential-driveways](residential-driveways.md) builds the pad and controls its use. This item only submits the request.

### Condition

property-condition-and-wear decides the condition. It has no spec or code yet. Until it exists, hash `student-lodging-houses/condition/BLOCK` and take the remainder on division by 100. Results 0 to 19 are tidy, 20 to 84 are used and 85 to 99 are neglected. These limits match the default groups in facade-material-palettes, which names them clean, used and worn. Send `clean` for tidy and `worn` for neglected. The table gives the fallback appearance. Its amounts are chosen so that each step shows from across a street.

| Part | Tidy | Used | Neglected |
|---|---|---|---|
| Facade wear mask | 0 percent | 12 percent | 36 percent |
| Pad surface | no cracks | cracks over 2 percent of the area | cracks over 8 percent, one pothole at most 0.40 m wide |
| Weeds along the pad edge | none | 10 percent of the edge length | 50 percent of the edge length |
| Eavestrough | straight | straight, stained | one run sags by 0.06 m |
| Bedroom doors | clean | scuffed below 0.30 m | scuffed below 0.60 m, one leaf with a patched dent |
| Hall walls | clean | marks over 3 percent | marks over 12 percent, one patch in another white |
| Hall lights | all lit | all lit | one of every four fittings out, never the only one |

Condition never blocks a route, breaks a lock, removes a stair guard or opens a hole in a wall. The condition owner may give the inside and facade different values. The fallback uses one for both.

## States and edge cases

- **Unadopted.** The original house stays, with its drawing, collision and map record.
- **Staging.** The new parts and access records are prepared while the original stays visible. Nothing can be entered.
- **Ready.** All parts are swapped in one update. The original drawing, wall barriers, address plate and fixed front door stop together. The skyline skips city blocks lower than 12 m and the tallest of these is 10.9 m, so there is no distant copy. Send `ready` once.
- **Failed.** Any missing part, bad plan or timeout after 45 active seconds discards the staged parts and keeps the original. Report the block, stage and reason. A later visit can retry. Catch every such error inside this item. An error that escapes `setup` stops every feature and the map, and one that escapes `update` stops this item and everything that requires it. If the item's own data file is missing or invalid, `setup` still returns a working service with no adopted houses and the error in `audit`.
- **Cancelled or late.** Each staging run has a generation number. A result from an older generation is released and ignored.
- **Pad failure.** If only the pad fails, publish the house with the old driveway and record the shortfall.
- **Unloading.** Release parts and listeners once. Doors, leases and damage remain with their owners, and an untouched house adds nothing to the save. Door-handling saves the state of a door once somebody has used it.
- **Player inside during a change.** Do not swap a house while a person is within its walls or in a doorway.
- **Blocked door.** If the closer meets a person, the leaf stops at contact, as described above. If an object hits a door, that door's own physics decides the leaf's motion and the damage model decides breakage.
- **Broken lock.** A broken bedroom door no longer keeps anyone out, but the room stays private. Repairs restore the same lock.
- **Vacant room.** The door is locked and the lights stay off.
- **Lost or returned key.** building-access-and-locks and property-access-and-keys keep that record. This item reads the result.
- **Licence change.** A house keeps its rooms when a licence lapses, and `Housing.licence` reports the status. A new frozen release can change counts only for unvisited houses, or through a recorded renovation.
- **Fire or evacuation.** All room-side thumb turns and the unit door's inside handle always work, even with no power.
- **Power failure.** Keypad levers use batteries and keep working. Hall lights follow the power owner.
- **Time of day.** Night windows on today's houses come from one shader pattern. In an adopted house each occupied bedroom has its own light. Until student-house-life supplies real routines, take H, the hash of `student-lodging-houses/light/BLOCK/DWELLING/ROOM`. The light goes on at minute 1,140 + (H mod 180) and off at minute 1,380 + (floor(H / 180) mod 120), so it is on by 21:59 and off between 23:00 and 00:59. Vacant rooms stay dark. Hall and kitchen lights are on from minute 1,080 to 1,440. All these hours are chosen.
- **Weather and season.** The weather and ground owners supply rain, snow and leaves. Snow covers weeds and cracks without removing them.
- **Term changes.** Turnover and vacancies come from housing-registry and move-in-move-out-season. The building does not change.
- **Reload.** Block, unit, room, lock and plate IDs never change between sessions, so saved leases and damage reattach. Never reuse a removed room's ID.

## Interfaces

Put the code in `src/things/student-lodging-houses/`, the Blender and data tools in `tools/things/student-lodging-houses/` and the exports in `public/assets/things/student-lodging-houses/`. Start through the feature host in `src/things/feature-modules/` with `setup(ctx)`, stop work on `ctx.signal` and register every removal with `ctx.onCleanup`.

The host stops the whole game when `requires` names a feature that is not registered, and `ctx.get` throws for any ID outside `requires`. So list only features that are in the build. When a later one lands, add its ID and delete the matching fallback in the same change.

### What this item provides

- `StudentHouses.get(block)` returns the kind, year band, condition source, evidence, dwellings, stage and revision.
- `StudentHouses.dwelling(id)` returns the occupancy unit ID, licence class, bedroom rooms and beds, shared rooms, outside doors, stall target and actual stalls.
- `StudentHouses.inArea(key)` returns sorted block IDs for a neighbourhood, a street or a rectangle.
- `StudentHouses.anchors(block, kind)` returns stable places with a position, facing and clear size. Kinds are `porch`, `front-yard`, `rear-yard`, `pad`, `roof`, `balcony`, `street-window`, `bike-rail`, `bin-spot`, `notice`, `hall-floor`, `shared-room` and `kitchen`. A known kind that the house does not have returns an empty list. An unknown kind or block throws an error that names it.
- `StudentHouses.on(listener)` sends `ready`, `changed`, `failed`, `cancelled` and `removed` with the block, generation and revision. It returns a function that unsubscribes. Events are sent after the swap, and an error in one listener is reported without stopping the others.
- `StudentHouses.audit(city)` returns counts, inferred fields, shortfalls and failures.
- `window.studentHousesQA` exists only when `ctx.controls.capture` is set, which needs `?qa` on localhost. Milestone 1 delivers `overlay(on)` and `audit`. Milestone 2 adds `stage(block)`, `fail(block, stage)`, `late(block)`, `release(block)`, `open(door)` and `hide(on)`. Milestone 4 adds `grant(person, key)`, `revoke(person)`, `blur()`, `obstruct(body)`, `breakLock(door)` and `repairLock(door)`. Milestone 5 adds `condition(block, value)`, `lot(fixture)`, `failPad(block)` and `sheet(counts)`. An unknown block, door or value throws. The same methods are registered with `registerCapture('student-lodging-houses', …)` so that a harness case can name them in `fixtures`. Fixtures last for one page load and are never saved.

The five items that depend on this one use these hooks.

| Item | Hook |
|---|---|
| student-rental-dressing | `anchors` for couches, flags, foil, bikes, bins, notices and carpets, plus the condition value |
| student-house-life | `dwelling` for bedrooms, beds, shelves and shared rooms |
| house-party-configuration | `shared-room`, `porch`, `rear-yard` and outside door IDs. The party item owns moved furniture and an open door |
| event-st-patricks-ezra | `inArea` for Ezra Avenue, with `roof`, `balcony`, `porch` and `front-yard`, each with its support and edge |
| event-homecoming | the same `inArea` and `anchors` calls |

A `roof` anchor is a surface, not permission to climb to it.

### What this item uses

On 24 December 2026 only level-of-detail, door-handling, exterior-door-family, interaction-arbitration, sign-face-generator, material-library, damage-model, world-streaming and capture-harness below have code. The rest are specs. building-shell-generator, interior-layout-generator, building-occupancy-registry and facade-material-palettes are this item's listed dependencies and must land before milestone 2. Every other unbuilt one has a fallback below.

- **[building-shell-generator](building-shell-generator.md)**: `planShell` and its `shell.mjs build` command offline, then `stageShell`, `shell`, `applyShellState` and `onShell`. Send separate unit, entrance, party wall, basement and addition records. It owns wall, roof and opening geometry.
- **[interior-layout-generator](interior-layout-generator.md)**: `LayoutService.prepare`, `publish`, `release`, `current`, `windowRoom`, `routeBatch` and `validate`. Send explicit room counts and lockable single lodging rooms.
- **[building-occupancy-registry](building-occupancy-registry.md)**: `Occupancy.register` with one unit per dwelling, room and bed leases as children, and at most one named person per bed. Shared kitchens and halls add no units. Use `anchor`, `access` and `subscribe` for reads.
- **[facade-material-palettes](facade-material-palettes.md)**: `resolveFacade` and `bindFacade` for each wall. An observed facade wins over the kind and the year band.
- **[housing-registry](housing-registry.md)**: `Housing.licence`, `terms` and `door`. It decides licence status, rent and who may hold a room.
- **[building-access-and-locks](building-access-and-locks.md)**: `bind` for each lock, plus `decide`, `apply` and `subscribe`. It passes each lock on to property-access-and-keys, so never bind the same key there as well. Physical leaves use the built `DoorHandling.bind(source, revision, leaves)` with a revision that rises on every call. Door-handling already registers the interact button.
- **[property-access-and-keys](property-access-and-keys.md)**: `PropertyAccess.decide` for reads. It alone judges trespass.
- **[residential-lot-layout](residential-lot-layout.md)**: `LotService.lotsIn(rect, signal)` resolves to a handle with side passages, rear depth and entry walks. `fits` for a proposed pad is a method of that handle.
- **[residential-driveways](residential-driveways.md)**: `stageDrivewayEdit`, `drivewayReady` and `drivewayFailed` for pads.
- **[enterable-interior-runtime](enterable-interior-runtime.md)** and **[room-furnishing-generator](room-furnishing-generator.md)**: `InteriorRuntime.register` and `Furnishings.registerProgramme` for loading and shared goods.
- **[level-of-detail](level-of-detail.md)**: `registerPart`, `registerOpening` and `changePart`. A lower level is used only when the part's `proof` returns true. `registerPart` throws on a duplicate key and `changePart` on an unknown one.
- **sign-face-generator** for the digits on number plates, and **material-library** for every surface.

### Fallbacks while other items are missing

- Without lot or driveway services, keep the mapped driveway and store the pad request in the audit.
- Without property-condition-and-wear, use the condition hash.
- Without the porch item, use the shell kit's 0.15 m entry step and return no `porch` anchor.
- Without housing-registry at runtime, use the frozen class and treat the licence as active.
- Without property-access-and-keys, a local reader passed to `DoorHandling.access(read)` returns `{locked, revision}` from the two rights of each resident. That method holds one reader, the last caller replaces it, and no game code calls it today. The reader must return `undefined` for every door this item does not own. Remove it in the change that adds the real service.
- Without building-access-and-locks, use door-handling's own locked refusal and no visible lever rattle.
- Without enterable-interior-runtime, stage the partitions, floors, stairs and room links in the same batch as the shell, using the shell's own floors, collision and room IDs.
- Without art-reference-set, compare with the shell generator's test bungalow and record that no approved entry exists.
- Without the kitchen and bathroom generators, the furnishing programme's basic fixtures are used. Without room-furnishing-generator, place one plain refrigerator, sink, range, counter, toilet, basin and tub for each room above, built with interior-shell-kit surfaces.

### Which rule wins

1. A dated observation of one house wins over any rule here.
2. The layout generator's refusal wins over a bedroom count from the hash. A class or document count wins over the equal area share.
3. The lock owner decides whether a door opens. This item never opens one.
4. The damage state wins over the condition appearance for the same surface.
5. The driveway owner wins on the shape of a pad, and the ground owner wins on contact.
6. When `override(record)` from [per-house-facade-fitting](per-house-facade-fitting.md) supplies opening positions, those openings win and the rooms are planned again.
7. A block claimed by a named landmark, tower or rooming-houses record is not adopted here.

### Existing code and what happens to it

- Keep every export of `src/city-homes.ts`: `homes`, `homeEntries`, `clearSpans` and `homeFacade`. They are used by `src/city-skin.ts`, `tools/city-access.mjs`, `tools/city-address.mjs`, `tools/city-profiles.mjs`, `tools/world/band.mjs`, `tools/world/restore-bays.mjs`, `release-expanded-city-approaches/inventory.mjs` and the `audit.mjs` of `spec-enterable-interior-runtime`, `spec-exterior-door-family`, `spec-interior-layout-generator` and `spec-residential-driveways` in `tools/world/findings/`, and the tests `city-survey.test.mjs`, `city.test.mjs` and `west-villas.test.mjs`. Suppress the old facade only for a block that is ready. `Architecture` draws each house as one group and `Physics.shells` adds its walls. Neither can skip one block today, so milestone 2 adds one reversible per-block hook to each, unless building-shell-generator has already added it.
- `homeDoor` in `city-homes.ts` gives each house front a `fixed` door from `src/things/door-handling/mounts.ts`. Remove that mount with the old facade and restore it on rollback, or an always locked door will stand in front of the new one.
- `addressPlate` in `city-entries.ts` already draws the mapped street number. Draw the same number on the new front and draw nothing for blocks without one, such as 219957253 and 219957252.
- Keep `city-windows.ts`, `city-roofs.ts`, `buildings.ts` and `city-skyline.ts` for unadopted houses. Houses are drawn within 440 m of the player, removed beyond 485 m, and use near detail within 114 m. Adopted houses use the same 440 m and 485 m limits.
- Keep the block IDs. They are used by `tests/verges.test.mjs`, `tools/city-driveways.json`, `tools/city-laser.json`, `tools/city-offsets.json`, `tools/city-survey.json` and `tools/world/findings/weather-tree-clearance/sweep.test.mjs`. The two tests use block 219957247, one of the 168 houses.
- Keep `student-rooms.ts`, `home-life.ts`, `household.ts` and `neighbours.ts` working through their existing layouts until the occupancy adapter takes a block over. YardLife's wash and chore site at block 219956329 keeps its clear ground.
- Keep the saves `waterloo.households.v1` and `waterloo.city.1`. This item adds no save key. `public/assets/population.json` places households only at blocks 219956329 and 565144326, neither of which is one of the 168, so no resident lives in one of these houses today. Occupancy assigns the first tenants, and their homes keep the same block and unit.
- Delete nothing.

## Coverage

### Data and matching

Store the frozen licence copy, query date and digest in the tools folder. The build reads only that copy. Request the points with `outSR=4326`, because `outSR=4269` moves them by up to 0.95 m and changes the matches. Sort by `LICNO` and drop repeats before use. Convert Waterloo longitude and latitude with east = (longitude + 80.542) × 80,920 + 0.30 and south = (43.47 − latitude) × 111,110 + 0.945, in metres. Attach a licence to the footprint that holds it, or to the nearest footprint within 3 m. Put the rest on an exception list and settle them by street address and lot, never by nearness alone.

### Shipped map

An offline script, run on 24 December 2026 against licences downloaded on 23 December and `campus.json`, returned these values. The download is not in the repository, so the copy that milestone 1 freezes can differ.

```text
eligible licences citywide 1058; inside shipped rectangle 540
on house blocks with fitted form 222 licences, 168 houses
other matched: residential 35, yes 21, apartments 18, terrace 14, detached 10, semidetached 4, house without form 2
unmatched 214
levels 1:71 2:88 3:9
licences per house 1:129 2:27 3:9 4:3
kind converted 144, purpose-built 24
bedrooms per dwelling 4:133 5:70 6:19
condition tidy 29, used 115, neglected 24
locks keyed 130, keypad 38
```

The licences add up: 222 + 35 + 21 + 18 + 14 + 10 + 4 + 2 + 214 = 540. Bedrooms are 133 × 4 + 70 × 5 + 19 × 6 = 996. The stall target is 133 × 2 + 70 × 3 + 19 × 3 = 533.

| Area | Houses | Dwellings |
|---|---|---|
| Northdale | 56 | 83 |
| MacGregor Albert, near Laurier, with Ezra, Bricker, Clayfield and Central | 32 | 44 |
| Sugarbush Park | 23 | 30 |
| Uptown West | 17 | 21 |
| Beechwood Park | 13 | 14 |
| Erb West | 8 | 8 |
| Outside the association polygons | 19 | 22 |
| Total | 168 | 222 |

The last milestone also reviews the 14 terrace, 10 detached, 4 semidetached, 21 untyped and 2 formless matches, which total 51 licences, and adopts those that are houses. The 35 residential and 18 apartment matches, 53 licences, go to the apartment and tower items unless a survey shows a house. Each of the 214 unmatched licences ends with a block, an owner item or a stated reason.

### Beyond the shipped map

- Lakeshore South has 86 eligible licences and Lakeshore North has 5. An earlier footprint query, not repeated, matched 48 with 5 licences left over in the south, and 5 in the north. None are on the shipped map.
- Citywide 1,058 − 540 = 518 eligible Waterloo licences are outside the shipped rectangle.
- Lower Doon has six recorded lodging houses, listed below in the game's metres east and south. None was found for Doon South, Pioneer Park or Pioneer Tower West.

| Outline ID | East, south (m) | Storeys | Year |
|---|---|---|---|
| 2051324 | 10399.5, 8834.2 | 1 | 1974 |
| 2051016 | 10417.7, 8671.3 | 1 | 1983 |
| 2051034 | 10814.0, 8682.4 | 2 | 1994 |
| 2051051 | 10798.4, 8686.3 | 2 | 1994 |
| 2051060 | 10783.0, 8689.9 | 2 | 1994 |
| 2050870 | 10360.7, 8626.2 | 2 | 1870 |

Give each of the six Kitchener houses five bedrooms for each recorded dwelling, chosen because five is the smallest group that needs a Kitchener lodging licence. Exclude the shed 2105085. Smaller student houses near the college need no lodging licence. Give those the converted type only where a dated listing or registry record supports it, mark them unlicensed and count them separately.

Adopt these houses when city map pages contain their footprints. Until then `audit` lists them as `awaiting-map`, and they count neither as built nor as failed.

## Art direction

**Silhouette.** A converted house keeps the outline of its bungalow, storey and a half or two storey original. Signs of conversion are small: an extra side door, a window well, more meters and more paving. A purpose-built house is a clear box with a shallow roof, aligned windows and no ornament. Its height never exceeds 10 m unless the map records more, as it does for three of these houses, up to 10.9 m.

**Materials.** Use material library surfaces through facade-material-palettes. Earlier masonry serves houses through 1949, blended postwar brick through 1979, a red brick front with vinyl sides through 1999, and modern brick with panel, fibre or batten fields from 2000. Inside use painted drywall, sheet vinyl, laminate, worn carpet on stairs and hollow painted doors. Keep walls, frames, leaves, locks, glass, pad and gutters as separate breakable parts.

**Wear and text.** Put grime under sills and downspouts, on bottom rails, around levers and at hall corners, in the amounts of the condition table. The only text this item makes is the digit on each bedroom door and the street number that the map records.

**Detail with distance.** Level 0 has real reveals, locks, gutters and plate relief. Level 1 simplifies gutters, meters and trim. Level 2 keeps the outline, openings, glass and colour. Change level only where the two are indistinguishable. The shell and layouts behind glass follow level-of-detail and its 74 m request and 60 m ready boundaries.

**Budget.** One instance is one whole house block with its shell, all its unit doors and its gutters. These ceilings are tighter than the generator's 32,000, 8,000 and 2,000 triangles for each bay.

| Level | Triangles per house | Draws per house | Most visible | Triangles | Draws |
|---|---|---|---|---|---|
| 0 | 24,000 | 10 | 6 | 144,000 | 60 |
| 1 | 6,000 | 5 | 12 | 72,000 | 60 |
| 2 | 1,500 | 2 | 24 | 36,000 | 48 |
| Total | | | 42 | 252,000 | 168 |

The budgets are chosen, and nothing in this family has been timed or measured. Before milestone 5 sets levels, the builder measures the triangles, draws and frame time of the original houses in views H, Z and R. The offline scan of front points counted, around each of these houses and including it, at most 6 houses within 32 m, 12 within 60 m and 29 within 180 m in every direction, so 6 + 12 + 24 = 42 covers them. A 90 degree street view held at most 16 within 150 m.

Bedroom doors have a separate limit of 1,200 triangles for each leaf, lock, closer and plate, and one instanced draw for each material with at most 4 materials. Three visible six bedroom dwellings use 3 × 6 × 1,200 = 21,600 triangles and 4 draws.

Private texture memory is 0 MB. All surfaces use the shared facade arrays, planned at 6.991040 MB, in KTX2 as BC7 or ASTC 4 by 4, counted once by their owner. Digits use the shared sign atlas.

**Reference.** Render one front wall of each kind beside the approved entry `referenceFor('facade-material-palettes','bay')` and compare them with `compareReference`. Both functions belong to [art-reference-set](art-reference-set.md) and do not exist yet. Until they do, use the fallback above.

## Milestones

```json
[
  {
    "title": "Freeze and survey every eligible house",
    "goal": "Deliver the frozen licence and outline copies, matching, bedroom counts, house kind, year band, condition and parking evidence, the StudentHouses read API, the audit command and a map overlay of all 168 houses in the test build."
  },
  {
    "title": "Carve up one converted house",
    "goal": "Replace 104 Hickory Street West with an enterable four bedroom rental that has a shared kitchen, a bath, daylight in every bedroom, matching windows, safe staging and full rollback."
  },
  {
    "title": "Build the purpose-built rentals on Hazel Street",
    "goal": "Deliver the boxy type with several dwellings, side entrances, party walls and basements on blocks 219957253 and 219957252, including five and six bedroom dwellings and the recorded fitting steps."
  },
  {
    "title": "Lock every bedroom and share the rest",
    "goal": "Deliver bedroom locks, closers, number plates, unit keys, room leases and shared rooms, with refused, cancelled, blocked and broken doors all handled on the three test houses."
  },
  {
    "title": "Pave the yards and show tidy to neglected",
    "goal": "Deliver front and rear parking requests, the three conditions inside and out, consumer anchors, reduced detail and the measured family budget on the test streets."
  },
  {
    "title": "Finish every licensed house in both cities",
    "goal": "Adopt all 168 houses, settle the 51 possible house matches and 214 unmatched licences, and process Lakeshore, the rest of Waterloo and Lower Doon for every map page that exists, with a complete audit."
  }
]
```

## Acceptance checks

### Common setup

These checks have not been run, but every view was seen in the game at `3bf1df27`. If a parked car hides a subject, move the camera to the nearest clear point and record it.

Milestone 1 supplies `node tools/things/student-lodging-houses/check.mjs --case N --out DIR`. It writes a case file for the built [capture harness](capture-harness.md) and runs it with `tools/things/capture-harness/run.mjs record`. Use Chrome on Ralph at 1,440 by 900 pixels, scale 1, with empty saves. Set the case's `when` to `2026-10-06T13:00:00-04:00`, its `seed` to 37 and its sky to Clear. The harness reads the minute from the characters of `when`, so this gives 13 × 60 = 780, and it replaces the clock and `Math.random` before the game loads. Night cases use `2026-10-06T22:00:00-04:00`, which is minute 1,320.

Give the player's place as the case's `pose`. The harness refuses a pose that is blocked or lands more than 0.1 m away. Name the needed `studentHousesQA` state in `fixtures`, and wait for `ready` from each adopted block that the case names. Times below count from that moment in harness ticks of 1/60 s. Move residents and traffic only by the test script. Recording cameras are separate harness views with `at` and `angles`, given as yaw and downward pitch in radians, and a fixed 56 degree vertical field. All positions are metres east and south. Forward is (−sin yaw, −cos yaw).

The named views are these.

| View | Player pose or recording camera |
|---|---|
| H, 104 Hickory, block 219956313 | `walk.go(593.84, -704.98, 0.4846, 0)`, 13 m from the front |
| HW, wide | recording camera at east 603.6, south −686.4, 18 m above the house base, looking at east 583.0, south −720.5, 3 m above the base, angles [0.5434, 0.3601] |
| Z, Hazel, block 219957253 | `walk.go(1066.89, -672.32, 2.0473, 0)`, 13 m from the front |
| ZW, wide | recording camera at east 1071.92, south −662.59, height 7.29 m, showing the front and a side wall between two trees, angles [1.4472, 0.1029] |
| S, Hazel, block 219957252 | `walk.go(1058.89, -687.71, 2.0506, 0)`, 13 m from the front |
| SW, wide | recording camera at east 1064.71, south −671.77, height 16.49 m, showing the front and a side wall over the trees, angles [1.1669, 0.4679] |
| R, Hickory row | `walk.go(909.26, -823.89, -2.0944, 0)`, with 15 eligible houses in a 90 degree cone within 150 m. A tree hides part of the row, so also record from east 891.94, south −833.89, height 21.46 m, angles [−2.0944, 0.3000] |

The base heights are 13.2 m for block 219956313, 2.3 m for 219957253 and 2.45 m for 219957252 in `campus.json`. In the game no building blocks these views. In Z the trunk of a 12.08 m tree stands left of the house, and in S a 6.85 m conifer covers a window and part of the wall beside the door.

1. Milestone 1. Run the audit on the frozen copy twice, once with the input rows reversed. Expect byte-identical output with 1,058 eligible licences, 540 in the shipped rectangle, 168 houses, 222 dwellings, 996 bedrooms and 214 unmatched when the copy has the 23 December licences. Expect kinds 144 + 24 = 168 and dwellings 133 + 70 + 19 = 222. For a newer copy or a surveyed change, list every licence, kind or count that changed with its source, and require the new totals to equal the old totals plus those changes.

2. Milestone 1. Turn on `studentHousesQA.overlay`. Capture H, HW and R. In H, one coloured outline surrounds block 219956313 and reads A4, four bedrooms and converted. In R, the script lists 15 eligible houses inside the cone, and every visible one has an outline on its own footprint. Turn off the overlay and require the same image as before it was turned on, with a maximum difference of 0 out of 255.

3. Milestone 1, edge case. Feed the audit a licence 3.000 m from a footprint, one 3.001 m away, a B4 licence, a D licence on a shed and a duplicate licence number. Expect one match, one exception, two exclusions and one named duplicate error. Test the bedroom rule with remainders 0, 2, 3, 14, 15 and 25. Expect 6, 6, 5, 5, 4 and 4. Then capture H and HW and require that the last good overlay remains.

4. Milestone 2. At H, capture the original at 0 s and stage the converted house at 1 s. Wait for `ready`. Capture H and HW. The footprint and roof ridge stay in place and no second wall or roof shows through. Require four bedrooms, one kitchen, one full bath, one living room and one dining room. The footprint is 133.2 m² on one level, and the need is 54.17 × 1.35 = 73.1 m². Every bedroom has at least one daylight opening, and every street window reports one real room from `windowRoom`.

5. Milestone 2. Start at H. Open the unit door with `studentHousesQA.open`, because locks arrive in milestone 4, then drive the player along the scripted route from the hall to the kitchen and back. Record from a fixed camera 1.6 m above the hall floor. The walker reaches the kitchen without entering a bedroom or bath, and at every sample the hall is at least 0.90 m clear. Repeat with all four bedroom doors closed. The route is the same. Trying the front door gives one door attempt on the new leaf and none on the old fixed door.

6. Milestone 2, edge case. From H, use `studentHousesQA.fail` to force a truncated model, a failed layout and a timeout of 45 active seconds in three separate runs. Each run emits one `failed`, no `ready`, and leaves the original image unchanged to within 0 out of 255. The other features and the map keep running. Then use `late` to start two generations and deliver the older result last. Expect one house, one `cancelled` and one `ready`. Release the house twice and expect one `removed` and the original drawing, wall barriers, address plate and fixed front door restored. Load once with an invalid data file and require the game to start with every original house.

7. Milestone 3. Capture Z and ZW before and after adoption. The new house has plain flat walls on the mapped, stepped footprint of 157.0 m², with three outside unit doors in the audit and at least one visible in ZW or in a second recording camera facing the side wall. Windows on the upper floor stand above those on the ground floor within 0.05 m wherever both floors have a bedroom. Require three dwellings that share no internal door and no street number. The area for each dwelling above grade is 157.0 × 2 / 3 = 104.7 m², which exceeds 65.19 × 1.35 = 88.0 m².

8. Milestone 3. For the same block, read the three plans. The rear dwelling, with a slice at least 5.87 m wide and 9.95 m deep, must have five bedrooms because the plan under Behaviour uses 9.00 of 9.47 m of clear depth. The other two target five. Accept four only when the audit shows that steps 1 to 3 failed and step 4 was used. No dwelling has fewer than four. Every bedroom has a daylight opening, and all baths and stairs pass the layout validator.

9. Milestone 3, edge case. Capture S and SW. The target counts are six, six and four. Equal area is 186.3 × 2 / 3 = 124.2 m² for each, above the 72.69 × 1.35 = 98.1 m² needed for six. The dwelling with the most floor area must have six bedrooms, two common baths and one kitchen. List any reduction in the other one. A six bedroom input with 60 m² on one level and no basement allowed must fail with the original house kept.

10. Milestone 4. At H, place the player 0.8 m from bedroom 1 on the hall side, facing the lever, and record from the hall. Grant the player the unit and bedroom 1. Press interact at 0 s and release it at 0.5 s, which are ticks 0 and 30. Expect one contact at 0.30 s, tick 18, one granted decision and one opening. Walk in, open the leaf fully, move clear and let it go. It waits 2.0 s and closes in 1.6 s, so it seats 2.0 + 1.6 = 3.6 s after it comes to rest, within 0.1 s, and the latch sounds once. Stand at bedroom 2 and repeat the press. Expect one contact, one refusal, one rattle sound and no leaf movement. Require the 0.08 radian lever movement only if building-access-and-locks is in the build, and otherwise report it as not yet delivered. Press again and release at 0.25 s, tick 15. Expect the same contact and refusal at 0.30 s, because an early release is a tap. Press once more and call `studentHousesQA.blur()` at 0.25 s. Expect no contact and no decision.

11. Milestone 4. In the same house, enter bedroom 1, let the door lock and remove all rights. The thumb turn still opens the door from inside. Enlist a scripted resident through `DoorHandling.route` with the right to bedroom 3 and send both people to the kitchen. Both arrive, and neither opens another person's room. Capture H, HW and one hall view, where each visible plate has a different digit from 1 to 4 and none is wider than 0.10 m.

12. Milestone 4, edge case. Use `obstruct` to put a standing body with a 0.29 m radius in the path of the closing leaf. The leaf stops at contact and reports `blocked`, the body stays standing and moves at most 0.01 m, a chosen limit, and no overlap exceeds 0.001 m. Remove the body. The leaf waits 2.0 s and then finishes closing. Try the lever from the other side of the wall and from the floor above, and expect no attempt. Break the lock with `breakLock`, which sends an ordinary contact to the damage model. The door opens without a key and the rights reader still reports the room as private. Repair it with `repairLock` and require the original lock and plate IDs.

13. Milestone 4. At Z and ZW, test all combinations of three unit keys and three unit doors. Expect 3 openings and 9 − 3 = 6 refusals. Grant the keys again after any reload, because fixtures are not saved. For every bedroom in the house, test each resident's key as a direct decision. With n bedrooms in total, expect n openings and n × n − n refusals. At the target n = 15 this is 15 openings and 225 − 15 = 210 refusals. Reload the page and repeat with identical IDs and results.

14. Milestone 5. At H, use `condition` to force tidy, used and neglected at 0, 2 and 4 s, waiting for `changed` after each. Capture H, HW, the pad and the hall. The wear masks read 0, 12 and 36 percent, weeds cover 0, 10 and 50 percent of the pad edge, and scuffs reach 0, 0.30 and 0.60 m, each within 2 percentage points or 0.02 m. In H the three images differ in the wall, pad edge and eavestrough. No route, lock or opening changes between them.

15. Milestone 5. Read the lot and pad for blocks 219956313 and 219957253, then capture H, HW, Z and ZW. The stall targets are ceil(4 / 2) = 2 and 3 × ceil(5 / 2) = 9. Require each actual count to equal its target or show a recorded shortfall and reason. A front pad is at most 7.0 m wide, each right-angle stall is at least 2.8 by 5.5 m, a 0.90 m walk to each outside door stays clear, and no part of the pad crosses the lot line. If residential-driveways is absent, require the old driveway and a stored request instead.

16. Milestone 5, edge case. Run four synthetic lots through `lot`, which feeds this item's own layout rule and needs no lot service. A 3.000 m side passage with an 11.500 m rear yard gives a rear court. A 2.999 m passage or an 11.499 m yard gives a front pad. A 17.000 m yard allows two rows. A lot with no clear strip keeps its old driveway and records the shortfall. Use H and HW before and after `failPad`. The house is ready, the old driveway returns and the ground has no hole.

17. Milestone 5. At H, HW, Z, ZW and R, capture automatic detail and forced level 0 from the same frozen tick. Force level 0 with `courtDetail.full = true`. Cover all three conditions, day at minute 780 and night at minute 1,320. Require identical outline and opening masks and a maximum absolute difference of 1 out of 255 for each colour channel at every pixel. Require a lower triangle count than forced level 0 in R. A deliberate 2 out of 255 change must fail the comparison.

18. Milestone 5, performance. At H, Z and R, render once to warm up and then read `walk.info().calls` and `walk.info().triangles` straight after `walk.render()`, with this family visible and with it hidden through `hide`. The game resets these counters once for each full render, so they include every pass. The difference must be at most 252,000 triangles and 168 draws in the main view, with shadow passes reported separately. Use `sheet` to draw 6, 12 and 24 copies at levels 0, 1 and 2 in an empty scene and require the same limits, from 144,000 + 72,000 + 36,000 and 60 + 60 + 48. Private texture memory is 0 bytes.

19. Milestone 5, frame time. The capture harness replaces the browser clock, and `walk.info().ms` is a rounded average in whole milliseconds, so neither can measure this. Use a second page without the harness, with `?qa`, `walk.go` to R and `walk.waterloo.set({sky: 'Clear', minute: 780})`. Record the time between animation frames in Chrome started with `--disable-frame-rate-limit` and `--disable-gpu-vsync`. After 10 s of warming, alternate five 20 s runs of the original houses with five runs of this family, using the same seed and a still player. The median of the five run medians may rise by at most 1.0 ms. This limit is chosen. Confirm first that two sets of original runs agree within 0.3 ms. No such run exists yet.

20. Milestone 6. Run the audit after all shipped pages are processed. Require 168 records for the original house set, each ready or on the failure list with a reason, and no failure without a kept original house. The 51 possible house matches and 214 unmatched licences each have one result, so 168 houses plus 51 + 214 = 265 reviewed licences are all accounted for. The 53 residential and apartment matches name their owner item. Require zero duplicate unit, room, bed or lock IDs.

21. Milestone 6. Capture R, a high view of Northdale and an ordinary walk. For the high view stand the player at H and put the recording camera at east 775, south −780, 450 m above the ground, with angles [0, 1.5708]. Its 56 degree field covers about 766 by 479 m. Houses are drawn only within 440 m of the player, so require every ready house inside both limits. For the walk, follow the mapped sidewalk from H through (609.90, −714.50) to its end at (651.96, −735.71), 18.7 + 47.1 = 65.8 m, at walking speed, with a separate camera 6 m behind and 3 m above. No house appears, disappears or changes its walls in view. The area's audit has both kinds and all three conditions. Repeat the walk after a reload and require the same houses and conditions.

22. Milestone 6, edge case. Process a test page that has the Lower Doon outlines and one with Lakeshore footprints. Expect six Kitchener houses and no shed 2105085. For Lakeshore South and North expect 86 + 5 = 91 licences, 48 + 5 = 53 matched footprints and 5 unmatched licences, and report any difference in the frozen footprint copy with its cause. If the real pages exist, travel to outline 2051051 at east 10,798.4, south 8,686.3 and take a street view 13 m from its front and a wide view 34 m out. If they do not exist, require `awaiting-map` for all of them and never report them as built.

23. Milestone 6. Run `node tests/world.mjs`, the city, city-survey, west-villas, albert-392 and verges tests, and `tools/world/findings/weather-tree-clearance/sweep.test.mjs`. All pass. Load a save made before adoption. It opens with the same money, homes and residents. No household has a home on these blocks in today's population file, so for the second part use Occupancy to place one fixture household in an adopted block, save, and reload. The same home resolves and no resident is duplicated. An untouched visit adds 0 bytes to the save. A visit that opens one door may add only door-handling's record of that door.

## Out of scope

- Rent, applications, licence rules and fines belong to housing-registry.
- Low-income rooms and houses with more than six lodging rooms belong to rooming-houses.
- Duplexes, triplexes and added suites belong to duplex-triplex-conversions and additional-residential-units.
- High-rise and block student housing belongs to purpose-built-student-towers.
- Couches, flags, foil, bikes, bins, notices and carpets belong to student-rental-dressing.
- Roommate routines and chores belong to student-house-life. Parties belong to house-party-configuration and the two event items.
- Yearly turnover and moving trucks belong to move-in-move-out-season.
- The cause and progress of decay belong to property-condition-and-wear.
- Porches and steps belong to porches-steps-and-stoops. Exact windows on main roads belong to per-house-facade-fitting.
- Paving construction belongs to residential-driveways, and parked cars belong to parked-vehicles.
- Door physics, trespass and general locks belong to their own dependency specs.
