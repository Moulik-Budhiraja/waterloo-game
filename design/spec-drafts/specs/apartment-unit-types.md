# Apartment unit plans: bachelor to five-bedroom suites

## Summary

Every apartment behind a unit door has a believable plan that suits the age, structure and windows of its building. The set runs from bachelors to family three-bedrooms and five-bedroom student suites. This item groups window bays into homes, chooses a plan for each, and passes the rooms, bed mix and dens to the interior layout service. It also tells the furnishing service who uses each room. Partition walls meet solid wall between windows and never cross glass. The finished item covers the 67 known mid-rise, slab, student and walk-up blocks, and gives every other apartment block a fitted plan from the same rules.

## References

All pages were read on 24 December 2026. No video was timed, because this item adds no player move. 1 m² is 10.7639 sq ft.

1. [Elora House, 250 Phillip Street](https://rez-one.ca/elora-house/), owner page with drawn plans, building opened September 2022. Suites of three bedrooms are 1,151 and 1,199 sq ft, of four 1,334 and of five 1,546 and 1,549. Room sizes are scaled from the published areas and may be 5 percent out: bedrooms about 2.85 m wide and 4.4 to 4.6 m deep, each with a private bath behind, and a living column about 3.38 m wide. Take the row of bedrooms on one window wall, the hall behind them and the kitchen near the suite door.
2. [200 Shakespeare Drive, two-bedroom and den plan](https://cdn.theliftsystem.com/timbercreek_communities/files/floorplans/1606128389_200_shakespeare_2bed_1bath_1den_960.pdf), undated, 960 sq ft. The living room, 14 ft 1 in by 13 ft 4 in, joins the kitchen and opens to the balcony. Bedrooms are 10 ft 0 in by 9 ft 1 in and 11 ft 7 in by 11 ft 1 in. The windowless den sits behind a bedroom. There is one bath and a laundry closet. Take this arrangement for older towers.
3. [200 Shakespeare on RentCafe](https://www.rentcafe.com/apartments/on/waterloo/200-shakespeare/default.aspx), live listing. Bachelors are 403 and 475 sq ft. One-bedrooms are 622 to 779 sq ft, and 658 with a den. Two-bedrooms are 915 to 979 sq ft with one bath, 960 and 1,015 with a den, and 1,407 and 1,490 in the largest type. Three-bedrooms are 1,071 and 1,093 sq ft with one bath. Take the range of types and sizes.
4. [Beacon Tower suites](https://www.beacontower.ca/suites), live owner page for a 1974 tower. One-, two- and three-bedroom homes are 850, 1,020 and 1,500 sq ft with large balconies. Take the generous family three-bedroom.
5. [253 Lester Street, unit 401](https://condos.ca/waterloo/253-lester-street-waterloo/unit-401-40874752), listed 28 October 2026. Five bedrooms and two baths share 1,158 sq ft. Two bedrooms are 4.34 × 2.29 and 2.57 × 3.35, labelled feet but plainly metres. The [RentCafe page](https://www.rentcafe.com/apartments/on/waterloo/253-lester-street/default.aspx) says suites come furnished. Take the compact five-bedroom with shared baths.
6. [308 Lester Street](https://condos.ca/waterloo/sage-9-308-lester-st), live building page, with suites from 414 to 863 sq ft. [Unit 402](https://condos.ca/waterloo/sage-9-308-lester-st/unit-402-40860699), listed 4 September 2026, has 490 sq ft and a 2.90 × 2.34 m bedroom. It is let with a double bed, bedside table, desk, chair, media unit, television, dining table and two chairs. Take the one-bedroom size and the landlord's furniture list.
7. [CMHC rental market tables, October 2025](https://assets.cmhc-schl.gc.ca/sites/cmhc/professional/housing-markets-data-and-research/housing-data-tables/rental-market/rental-market-report-data-tables/2025/rmr-kitchener-cambridge-waterloo-2025-en.xlsx). Table 1.1.3 counts private apartments. Waterloo has 135 studios, 3,085 one-bedrooms, 6,095 two-bedrooms and 870 larger, 10,185 in all. Kitchener has 552, 7,889, 13,188 and 1,152, 22,781 in all. Table 3.1.7 counts the region's homes completed since July 2022: 31, 2,078, 2,264 and 314, 4,687 in all. Take these as the default mix.
8. The specs for [interior layout](interior-layout-generator.md), [room furnishing](room-furnishing-generator.md), [mid-rise apartments](mid-rise-apartments.md), [1970s slab towers](rental-slab-towers-1970s.md), [student towers](purpose-built-student-towers.md), [walk-ups](low-rise-walkup-apartments.md) and [the occupancy registry](building-occupancy-registry.md). They supply room rectangles, bays, windows, suite counts and households.

From [The Sims](../direction.md) take only the idea that a home shows who lives in it. Copy no lot, object or art.

## Player experience

On the second floor of 200 Shakespeare Drive you open an unlocked unit door into a small foyer. The kitchen runs along the party wall, the table stands past it, and the living room ends in a patio door with a balcony beyond. Three bedrooms, a bath, a half bath and a laundry closet open from a hall behind the living room. One room has a shared double bed, another a child's bed and toy shelf.

At 308 Lester Street the home is small. Bedroom and living room each have a glass door, and the table has two chairs. At Elora House a hall leads past a big kitchen and closed bedroom doors with keypads. Every bedroom has the landlord's bed and desk, but bedding, posters and mess differ.

A good plan can be guessed from outside: living room behind the patio door, bedrooms behind ordinary windows, baths and closets in the dark middle. A bad one has a wall across a window, a bedroom reached through another, a bed in a windowless room, or the same furniture in every home.

Doors open with E under the existing rules. This item adds no prompt, meter, menu or wait.

## Behaviour and numbers

All lengths are metres. In a plan, `x` runs along the window wall from the inner face of one party wall and `y` runs inward from the inside face of the window wall. A rectangle is written `[x, y, width, depth]`. A mirrored plan replaces `x` by `W − x`, where `W` is the inside width of the home.

### Rules shared by every plan

Room rectangles come from the layout spec: single bedroom 2.50 × 3.00, double bedroom 3.00 × 3.40, living 3.00 × 3.20, dining 2.00 × 2.00, cooking 2.40 × 2.00, full bath 1.60 × 2.20 and half bath 1.00 × 1.60. Any of them may be turned a quarter turn.

- Every bedroom and every living room touches at least one exterior opening. A den may be unglazed, is never counted as a bedroom and never receives a permanent bed.
- Halls and routes are at least 0.90 clear. Partitions are 0.10 thick. Structure walls in slab towers are 0.20 thick and may be crossed only by a door opening or an open hall.
- A partition that meets the window wall lies in solid wall, at least 0.10 from the edge of each opening. If no such place exists, the plan is rejected.
- No bedroom, bath or den is reached through a bedroom, except a private bath, which opens only from its own bedroom.
- The unit door centre is 0.80 from a party wall, as the corridor spec sets. In walk-ups it is 0.55 from the balcony-side wall, because their corridor passes an end core by only 1.10: the 0.92 leaf spans 0.09 to 1.01. The first 1.20 inside the door is a foyer with no fixed furniture, chosen so that the leaf can swing past a person.
- Where possible the living room takes the patio door. A second patio door goes to a bedroom.
- Kitchens and baths of neighbouring homes are mirrored to back onto each other when the patio door position allows it. Patio position wins.

**Compact double.** A room of at least 2.90 × 3.40 may hold a 1.50 × 2.00 bed against the back or side wall with both sides free. The space on each side is (2.90 − 1.50) ÷ 2 = 0.70, exactly one approach disc of 0.35 radius. At 2.89 the room fails. A narrower bedroom of 2.50 to 2.89 holds a double only for one person, with one long side against a wall.

### Plan family

Areas are inside the party walls. "Listed" gives the closest published home.

| Key | Home | Inside size | Area | Listed |
|---|---|---|---:|---:|
| `studio` | Bachelor or studio | 6.044 × 6.19 | 37.41 m², 403 sq ft | 403 |
| `one-slab` | One bedroom, optional den | 6.044 × 8.91 | 53.85 m², 580 sq ft | 622 |
| `one-inset` | One bedroom behind an inset balcony | 6.207 × 7.5465 | 46.84 m², 504 sq ft | 490 |
| `one-deep` | One bedroom, optional den | 6.207 × 9.0465 | 56.15 m², 604 sq ft | 658 |
| `two-inset` | Two bedrooms | 9.4055 × 7.5465 | 70.98 m², 764 sq ft | up to 863 |
| `two-den` | Two bedrooms and unglazed den | 9.166 × 8.91 | 81.67 m², 879 sq ft | 960 |
| `two-wide` | Two bedrooms and glazed den | 12.288 × 8.91 | 109.49 m², 1,178 sq ft | 1,015 and 1,407 |
| `three-family` | Three bedrooms | 12.288 × 8.91 | 109.49 m², 1,178 sq ft | 1,093 |
| `two-walkup` | Two bedrooms | 12.60 or 12.66 × 5.52, 12.36 or 12.58 × 5.66 | 69.55 to 71.20 m², 749 to 766 sq ft | none |
| `one-walkup` | One bedroom | 9.11 × 5.66 or 9.94 × 5.52 | 51.56 or 54.87 m², 555 or 591 sq ft | none |
| `suite-own` | Three, four or five bedrooms, a bath each | see below | 119.5 m² for four | 1,334 sq ft for four |
| `suite-shared` | Five bedrooms, two baths | 16.30 × 7.20 | 117.36 m², 1,263 sq ft | 1,158 |

The rectangles below were tested with a short script. Each lies inside its plan, none overlap, and no partition comes closer than 0.10 to an opening. The space not listed is hall, foyer and storage. The layout spec's 0.20 service band and 2.40 limit on a wet branch are untested. Each milestone must run its plans through that rule first and correct any that fail. Expect two shafts where kitchen and bath are on opposite sides.

**`studio`.** Living `[0, 0, 3, 3.2]`, bed 1.50 × 2.00 at `[4.544, 0.1, 1.5, 2]`, dining `[4.044, 2.19, 2, 2]`, cooking `[3.644, 4.19, 2.4, 2]`, bath `[1.7, 3.99, 1.6, 2.2]`. The unit door is centred at x = 0.80. This home has no bedroom, and one room record with sleeping and living uses.

**`one-slab`.** Bedroom `[0, 0, 2.944, 3.4]`, partition at x 2.944 to 3.044, living `[3.044, 0, 3, 3.2]`, dining `[4.044, 3.2, 2, 2]`, cooking turned `[4.044, 5.2, 2, 2.4]`, den or storage `[0, 3.5, 2.5, 3]`, bath turned `[0, 6.7, 2.2, 1.6]`. The hall is x 3.044 to 4.044. The foyer lies behind y = 7.60, with the unit door 0.80 from the right party wall.

**`one-deep`.** As `one-slab` with a 3.107 bedroom, a partition at 3.107 to 3.207, and the living, dining and cooking rectangles moved 0.163 to the right.
**`one-inset`.** Bedroom `[0, 0, 3.107, 3.4]`, partition at 3.107 to 3.207, living `[3.207, 0, 3, 3.2]`, dining `[4.207, 3.2, 2, 2]`, cooking `[3.807, 5.2, 2.4, 2]`, bath `[0, 3.5, 1.6, 2.2]`. The bedroom door is in its back wall between x = 1.90 and 2.84. The unit door is 0.80 from the left party wall. There is no den.

**`two-inset`.** As `one-inset`, with a second bedroom `[6.307, 0, 3.0985, 3.4]` behind a partition at 6.207 to 6.307. A passage `[1.7, 3.5, 7.7055, 0.9]` serves both bedrooms. Dining moves to `[6.5, 4.4, 2, 2]`.

**`two-den`, `two-wide` and `three-family`.** These have two forms, because the patio door is not always on the same side of its bay.

- In the *inner* form the living room is next to the second bay. The first bay is `one-slab` with storage in place of its den. Beyond the structure wall at 6.044 to 6.244, `two-den` has a bedroom `[6.244, 0, 2.922, 3.4]` and the den `[6.244, 3.5, 2.5, 3]`.
- In the *outer* form the living room is against the party wall: living `[0, 0, 3, 3.2]`, dining `[0, 3.2, 2, 2]`, cooking turned `[0, 5.2, 2, 2.4]`, partition 3.00 to 3.10, first bedroom `[3.1, 0, 2.944, 3.4]`. A hall 0.90 wide runs from x = 3 at y = 3.5 to 4.4. `two-den` then has its second bedroom at `[6.244, 0, 2.922, 3.4]`, bath `[3.1, 4.5, 2.2, 1.6]` and den `[6.244, 4.5, 2.922, 3.1]`.
- `three-family` in both forms has bedrooms `[6.244, 0, 2.944, 3.4]` and `[9.288, 0, 3, 3.4]` in the second bay, bath `[10.088, 4.5, 2.2, 1.6]`, half bath `[8.4, 4.5, 1.6, 1]` and laundry `[6.244, 4.5, 1.5, 1.5]`. The 3.00 room is the main bedroom, and the other two hold a compact double or one or two single beds.
- `two-wide` is `three-family` with the 2.944 room of the second bay as a glazed den.

A home beside an end wall is narrower, because that wall is 0.24 inside the outline and not 0.10. Its width is 12.288 − 0.14 = 12.148. Slide the last partition to 9.144 to 9.244, which leaves two rooms of 2.90 and 2.904. Both remain compact doubles and the partition still misses both windows.

**`two-walkup`.** Living `[0, 0, 3, 3.2]`, dining `[3.5, 1.4, 2, 2]`, cooking `[2, 3.52, 2.4, 2]`, bedrooms `[6.05, 0, 3.35, 3.4]` and `[9.5, 0, W − 9.5, 3.22]`, hall `[6.05, 3.5, W − 7.75, 0.9]`, bath `[W − 1.6, 3.32, 1.6, 2.2]`. With W from 12.36 to 12.66 the second bedroom is 2.86 to 3.16 wide. The west block's extra 0.14 of depth goes to storage.

**`one-walkup`.** The same living, dining and cooking, one bedroom `[6.05, 0, W − 6.05, 3.22]` and a bath `[W − 1.6, 3.32, 1.6, 2.2]`. At the narrowest end home, W = 9.11, the bedroom is 3.06 wide and the lobby outside it is 9.11 − 1.60 − 0.10 − 6.05 = 1.36 wide.

**`suite-own`.** Bedrooms are 2.85 × 3.85 on a 2.95 pitch. Behind each is a private bath 1.60 × 2.20 at y = 3.95, on alternate sides so that baths pair on one shaft. The strip beside the bath is 2.85 − 1.60 − 0.10 = 1.15 wide and leads from the bedroom to the hall at y 6.25 to 7.15. The living column is 3.38 wide and 10.40 deep, at the end of the row. From its own left edge it holds living `[0, 0, 3, 3.2]`, dining `[1.38, 3.4, 2, 2]` and cooking `[0.98, 5.6, 2.4, 2]`. For four bedrooms the row is 4 × 2.95 + 3.38 = 15.18 long and the area is 11.80 × 7.15 + 3.38 × 10.40 = 119.5 m². Three bedrooms need 12.23 and five need 18.13. At a corner the row may turn, and one bedroom of a five may sit across the living column, as at Elora. The suite's row then loses 2.95. Any depth left behind the hall becomes storage or a larger kitchen.

**`suite-shared`.** Five bedrooms 2.50 × 3.60 on a 2.60 pitch, hall y 3.70 to 4.60, baths `[0, 4.7, 2.2, 1.6]` and `[2.4, 4.7, 2.2, 1.6]`, and a living column from x = 13.0 with living `[13, 0, 3, 3.2]`, dining `[13, 3.2, 2, 2]` and cooking `[13.9, 5.2, 2.4, 2]`. The listed unit has one bedroom of 2.29, narrower than the layout minimum of 2.50. Build 2.50 and record the 0.21 difference in the audit.

A plan stretches when the real bay is larger. Add spare width first to the living room up to 4.30, as in reference 2, then to the bedrooms equally up to a chosen 3.60, then to the living room again. Add spare depth to storage and foyer, then to the kitchen. A plan never shrinks below its rectangles. If it does not fit, try the next smaller plan.

### Grouping bays into homes

The building family owns bays, windows, doors, core and corridor. This item only groups bays into homes.

1. On each storey and side, remove bays taken by stairs, elevators, lobby, shops and shared rooms. The remaining consecutive bays form runs.
2. Tile each run with groups of 1, 1.5 or 2 bays. Groups of 1.5 come in pairs that share the middle bay, with a 0.20 party wall at its centre in a slab and 0.19 elsewhere. That wall must fall in solid wall between the openings. A bay shortened by a core to a depth of 6.19 to 8.90 becomes a studio.
3. At an outside corner a home may take two or three bays that turn the corner. The layout service fits it from a room list, with the living room at the corner.
4. A home holds at least 34 m², chosen just under the smallest listed bachelor, 403 sq ft or 37.4 m². It has at least one opening for each bedroom and the living room.
5. Among possible tilings choose, in this order: the one whose number of homes is closest to the registry's count for that storey, the one with the fewest homes that lack a balcony where the building has balconies, the one closest to the target mix, then the lowest rank by the layout spec's text rank with the building seed.

A bay's opening belongs to one home. The grouping depends on the building and its evidence, not on who lives there now, with one exception: a home already saved for a household with more unrelated adults than the plan has bedrooms receives the next larger group when the building is first planned.

| Group | Slab tower | Mid-rise | Walk-up and student |
|---|---|---|---|
| Shortened bay | `studio` | `studio` | not used |
| 1 bay | `one-slab` | `one-inset` or `one-deep` by clear depth | not used |
| 1.5 bays | `two-den` | `two-inset`, or `two-den` when the depth is 8.91 or more | not used |
| 2 bays | `two-wide` or `three-family` | `two-wide` or `three-family` when the depth is 8.91 or more, otherwise `two-inset` | not used |
| Supplied by the family | none | none | `units(id)` with its outline, or `suites(block)`, whose rows have no outline, so this item fits one |

**Mid-rise bay limits.** The mid-rise spec allows single bays from 3.30 wide. A bay whose inside width is under 6.00 cannot hold `one-inset`. Join it to the next bay. A combined width of 6.00 or more is one-bedroom size, and 9.10 or more is two-bedroom size. Two bays of 3.3005 give 6.601 − 0.19 = 6.411, a one-bedroom. A lone bay that cannot join becomes a shared storage room and is reported.

### Which mix

A documented mix for the building wins. Otherwise use these shares from reference 7.

| Building | Studio | One | Two | Three or more |
|---|---:|---:|---:|---:|
| Waterloo, before 2000 | 1.3 % | 30.3 % | 59.8 % | 8.5 % |
| Kitchener, before 2000 | 2.4 % | 34.6 % | 57.9 % | 5.1 % |
| Either city, 2000 and later | 0.7 % | 44.3 % | 48.3 % | 6.7 % |

Turn shares into whole homes with the largest remainder method, ties to the smaller type. Use the source counts, because the printed shares are rounded. Geometry and home count come first, so a building may miss its target, and the audit prints both.

When a group of two bays can be `two-wide` or `three-family`, give the three-bedrooms to one vertical stack at a time from the lowest storey up, so that baths line up. Take stacks away from end walls first, in ascending key order, because an end home loses its true double. A block built before 1990 with at least five storeys and at least 20 homes receives at least one family three-bedroom stack position if any two-bay group exists. This is chosen from references 3 and 4.

A den is present when a listing shows one. Without evidence, a one-bedroom of 53 m² or more has a den with probability 0.10 and otherwise keeps the space as storage. A 1.5-bay home has one with probability 0.50. Both are chosen from reference 3. Draw once per home from the building seed and home key. A draw of exactly the limit is storage.

### Worked buildings

**200 Shakespeare Drive (67691550).** Eleven storeys, nine 6.244 bays on each side and 84 listed homes. The family spec fixes the front lobby in bays 5 and 6, the superintendent in front bay 7 and the laundry in rear bay 5. The corridor spec's fallback gives 14 homes a floor, 147 in all, but lets a published layout replace it. This item publishes a chosen core: stairs in front bay 9 and rear bay 9, two elevators in rear bay 5 (2 × 2.80 = 5.60 of its 6.044) and the chute beside the front stair (2.60 + 0.20 + 2.00 = 4.80). On the ground the elevators take 0.90 + 2.23 = 3.13 of depth in rear bay 5. The laundry keeps 8.91 − 3.13 − 0.20 = 5.58 at the window and is entered from rear bay 6. Bays are numbered from the left when viewed from outside that side, so the two stairs stand at opposite ends.

- Storeys 2 to 11, front: groups 1–2, 3–4, 5–6 and 7–8.
- Storeys 2 to 11, rear: groups 1–2 and 3–4, then a pair of 1.5-bay homes in bays 6 to 8.
- That is 8 homes per storey. Balcony bays 2, 4, 6 and 8 give each home exactly one balcony. 8 × 10 = 80 homes and 80 balconies.
- Ground storey: front 1–2 and 3–4, the superintendent in 7 and a one-bedroom in 8, 4 homes. The other rear bays hold storage, bikes and equipment. 80 + 4 = 84.
- Forms: front 1–2 and 3–4 and rear 1–2 and 3–4 are outer, because the patio door of bays 2 and 4 is on the side away from the group's other bay. Front 5–6 and 7–8 are inner. The rear home of bay 6 and half of 7 is outer, and the home of half of 7 and bay 8 is inner.
- Three-bedrooms: 84 × 870 ÷ 10,185 = 7.18, so 7. The first stack is front 3–4, storeys 1 to 7.
- Result: 2 one-bedrooms, 20 `two-den`, 55 `two-wide` and 7 `three-family`. 2 + 20 + 55 + 7 = 84, with 2 + 40 + 110 + 21 = 173 bedrooms. Report the listed bachelors and most one-bedrooms, whose bays are unknown, as unplaced. When the tower owner publishes a real core, plan again under a new structural revision.

**308 Lester Street (565144326).** The mid-rise spec draws two balcony halves in every 6.397 bay and infers a home behind each. Half a bay is 6.397 ÷ 2 − 0.19 = 3.0085 wide, with at most 27.2 m². The smallest listed suite there is 414 sq ft, or 38.5 m², so the required rooms do not fit. Here a whole bay is one home, which takes both `homeBays` IDs and both balcony halves, replacing that spec's 160 inferred homes. The facade, screens and 80 front balconies do not change. That spec reserves one elevator and two stairs without placing them. This item puts the stairs in the 3.35 end strips and the elevator behind the 6.04 entrance strip, so no bay is lost. This is chosen.

- Bay inside width is 6.397 − 0.19 = 6.207. The party wall is a chosen 190 mm block.
- Depth from outer wall to corridor is (20.733 − 0.66 − 1.60 − 0.38) ÷ 2 = 9.0465 with 0.33 outer walls. Behind an inset balcony it is 9.0465 − 1.50 = 7.5465, so front homes use `one-inset`. Rear homes use the depth that `homeBays` reports.
- Patio doors span x 0.657 to 2.467 and 3.740 to 5.550 inside the bay. The partition at 3.107 to 3.207 clears them by 0.640 and 0.533.
- Eight bays on two sides of five storeys give 80 homes. The household `h0002`, two unrelated people, needs two lockable bedrooms. Its wing on storey 2, front bays 1 to 4, is tiled 1.5 + 1.5 + 1, three homes in place of four. The total is 79: 77 one-bedrooms and 2 `two-inset`, 81 bedrooms. The household takes the 1.5-bay home that begins at bay 1.
- The permit's 161 homes stay in the registry as the documented count. Report 161 − 79 = 82 as unplaced, without doors.

**222 Albert Street (438272087).** Each tower storey has 4 + 3 + 4 + 3 = 14 bays and six homes. The homes use 2 + 2 + 3 + 3 + 2 + 2 = 14, four of them at corners. Three-bay corners have two bedrooms and a den, or three bedrooms. The others have two.

**Erb Court (144575012 and 144575023).** Use the 47 units from `units(id)`: 35 `two-walkup` and 12 `one-walkup`. The lowest floor's small slider does not change the plan.

**Elora House (1061535234).** `StudentTowers.suites` will give 106 suites: 35 of five, 36 of four and 35 of three, with 424 bedrooms. The student item keeps IDs, counts and leases. This item supplies `suite-own` outlines.

**253 Lester Street (204014203).** Eleven `suite-shared`, one on the ground floor and two on each of five floors, with 55 bedrooms and 22 baths. The outline is 22.84 × 21.19. Two suites of 7.20 depth, a 1.60 corridor and walls take under 17 of the 21.19, and the suite length of 16.30 leaves 6.54 of the 22.84 for stairs and an elevator.

### Baths, laundry and storage

- Studio, one- and two-bedroom plans up to 90 m² have one full bath. Larger two-bedrooms have a full and a half bath. A `three-family` has a full and a half bath, or one full bath when a listing says so.
- Student suites use the count supplied by the student tower item. Private baths open from their own bedroom. In `suite-shared` two baths open from the hall, one bath for 2.5 people.
- These explicit counts override the ensuite draw in the bathrooms generator. The layout spec also gives every dwelling one common full bath, so `suite-own` must declare zero common baths. Agree that field with the layout item first.
- In-suite laundry exists in buildings from 2000 on, in `three-family`, and wherever a listing says so. A stacked pair takes 0.90 × 0.90 in storage, chosen to hold a 0.69 wide machine and its hoses. Other homes use the building laundry.
- Each home with a free wall in its foyer or storage has one reach-in closet, 0.60 deep and 0.90, 1.20 or 1.50 wide. Choose the widest that fits with one 0.35 radius approach disc in front. If none fits, the entry item supplies hooks. A closet counts as storage and never replaces a wardrobe that the furnishing service needs for a person.

### Furnished by its occupants

This item turns the registry's household into room memberships and requests. The furnishing service chooses and places the pieces. No resident is invented to fill a room.

| Household | Beds and rooms | Living and dining | Den or spare room |
|---|---|---|---|
| One adult | Shared-size bed in the widest bedroom | Two-seat sofa, table for 2 | Desk first |
| Couple | One shared bed, two bedside tables, storage for 2 | Sofa for 2 or more, table for 2 to 4 | Desk first |
| Family with children | Adults in the widest bedroom, children by age in the others, at most 2 to a room | Seats and places for each member, low toy shelf and floor area for a child under 13 | Play or homework first |
| Older adult or couple | One bed with 0.90 clear on one side | Armchair and sofa, table for 2 to 4 | Guest or hobby first |
| Unrelated housemates | One lockable bedroom each, own bed, desk and storage | Seats and places for all, named fridge shelf and cupboard for each | Shared desk |
| Student suite, a lease per bed | Landlord's double bed, bedside table, desk, chair and wardrobe in each room | Landlord's table and sofas for all | Not present |
| Vacant | Built-ins only | Built-ins only | Empty |

- **Bedroom order.** Assign the widest bedroom to a couple or a single parent. Then place children: under 3 in the room nearest the adults, siblings of 12 and under together before a teenager shares, and one teenager to a room while rooms last. If people remain, use a second single bed where two 1.00 × 2.00 beds and their routes fit. If they do not fit, report an unmet need. Never use a hall or a windowless den for a permanent bed.
- **Dining places.** Provide one place for each member. A 1.20 × 0.80 table seats four. Use a 1.60 table or a peninsula seat for the fifth.
- **Sofas.** Students and housemates need seats for all: two two-seat sofas and an armchair seat five.
- **Den use.** When more than one member could use the den, draw a use with weights study 45, play or guest 25, hobby 20 and storage 10. These are chosen. A registered home office, hobby or nursery need removes the draw. A choice that suits nobody's age has weight 0. A guest use has a folded sofa bed.
- **Landlord goods.** Student suites and homes listed as furnished receive the landlord's set, one style per building. Bedding, lamps, posters, dishes and mess come from each tenant's profile and leave with that tenant.
- **Neighbour variety.** No two homes that share a wall or floor may have the same plan, orientation, wall colour, sofa and table together. If they do, the higher home key calls furnishing `prepare` again with a programme that excludes the repeated sofa and table, because that spec has no call for the next candidate. Try three times, then report it.
- **Superintendent.** The superintendent's one-bedroom keeps a desk with building keys and a phone in its den or storage space.

### Finishes

This item tags each home. `interior-finish-palettes` and the room generators choose materials.

| Tag | Used for | Request |
|---|---|---|
| `tower-original` | Before 1990 and not renovated | Parquet or vinyl tile, off-white walls, flat doors, separate-look kitchen with white or oak fronts |
| `tower-renovated` | 40 percent of older homes, chosen | Grey-brown vinyl plank, white shaker fronts, new counter in the same position |
| `condo` | 2000 and later | Vinyl plank or laminate, white walls, flat fronts, stone-look counter |
| `student` | Suites leased by the bed | Vinyl plank, white walls, flat white fronts, plain hard-wearing sofas |

## States and edge cases

**Planning.** A building is `unplanned`, `planning`, `ready`, `partial` or `failed`. `partial` means some homes are ready and the rest are listed with a reason. The layout service solves a whole building and never returns part of one, so remove the failed homes from the input and call `prepare` again. A failed home's door stays locked and never opens onto a void. The rest of the building keeps working.

**Order of work.** Read the bays and the registry, group, choose plans, call layout, then furnishing. Publish a home only when both accept it. Nothing is visible before that.

**Failure and late results.** Each request carries a building revision and a generation. If any step fails or takes more than 45 seconds of active time, the layout spec's limit, release the tickets in reverse order and report the step. A retry uses a new generation. A result from an older generation is released without an event. Stopping a request twice is harmless.

**Fallback order for one home.** Try the exact plan, then its mirror, then the next smaller plan with the same bedroom count, then the layout service's own fit from the room list, then one bedroom fewer. If a bedroom has no window at the last step, remove the home from the plan and report `no-daylight`. A student suite is never reduced in bedrooms, because its leases are fixed. It is dropped and reported.

**Moves and life changes.** A new household or a baby changes memberships and furniture, never walls. The change waits until the player is out of the home and its windows are outside the view.

**Player inside.** A new plan waits until the player and residents have left and the interior runtime confirms it. Furniture the player moved stays. A renovation is a new structural revision from another item, never a result of reload.

**Reload.** The same source revisions and seed give the same groups, plans and room IDs. Save only the pinned plan version and source revisions per building that has been visited, through the interior runtime's recipe. Do not save geometry. If a family later publishes different bays, a visited or occupied home keeps its pinned plan until the runtime migrates it by room ID. Other homes use the new plan.

**Shared balconies.** At 308 Lester one home reaches both halves of its bay, the living half from the living room and the other from the bedroom. The screen between them stays.

**Doors, glass and floors.** A locked bedroom blocks access to that room only. Residents never path through a private room to reach another. A broken window or patio door does not change the plan. Perception reads indoor walls, floors and light only from rooms in `Interiors.live`. Until the interior runtime puts homes there, residents cannot be tested seeing into or out of them. A room lookup uses both the point and its supporting floor, so the home above is never returned.

**Time and weather.** Plans do not change with hour, season or weather. Lights, curtains, balcony snow and seasonal belongings belong to other items, which use these room IDs.

**Conflicts.** An authored or surveyed home wins. Next come a building owner's explicit unit outlines and counts, then registry counts that geometry allows, then the plans here, then the layout service's fallback. In the five blocks listed by both the mid-rise and student items, the student item decides suites and the mid-rise item decides the facade.

## Interfaces

### Files

Runtime code and tests go in `src/things/apartment-unit-types/`, with `thing.ts` for discovery and `index.ts` for exports. The plan checker, evidence table and Blender source go in `tools/things/apartment-unit-types/`, and exported closets in `public/assets/things/apartment-unit-types/`. Commit the evidence as `homes.json`: building ID, listed type, count, area, source and date.

### What this item provides

Export `ApartmentUnits` with these operations.

- `plan(building)` returns the immutable building plan: revision, runs, groups, homes, target mix, actual mix and unplaced records.
- `homes(building)` and `home(unit)` return unit ID, plan key, form, mirror flag, bays, openings, balcony IDs, outline, rooms, bedroom count, den, baths, door and confidence (`authored`, `listed` or `inferred`).
- `roomsFor(unit, person)` returns the private and shared rooms a member may use, filtered by the registry's permissions.
- `bind(source, revision, rows)` lets a building item supply its own bays, outlines or fixed plans. It returns a remover. Two sources for one building are refused unless their priorities differ.
- `on(event, listener)` reports `ready`, `changed`, `failed`, `cancelled` and `removed` with building, unit, revision, generation and reason. It returns a remover.
- `audit(city)` returns one row per apartment building, and `stats()` returns counts of live plans, tickets, listeners and pending jobs.

Room IDs come from the layout service. Home keys are `apt/<building>/<level>/<side>/<first bay>-<last bay>`, with `a` or `b` added for the halves of a shared bay. A key from `units(id)` or `suites(block)` is used unchanged. The registry's unit ID remains the public identity, and the key only binds geometry to it.

### What it uses

Every item in this table is a spec with no code on 24 December 2026. The feature host stops every feature and the map if `requires` names an absent feature or if any `setup` throws. So `requires` lists only features with code, owners join later through `bind`, and a planning error is caught and reported for its building.

| Dependency | Use | Until it exists |
|---|---|---|
| `interior-layout-generator` | `prepare`, `publish`, `release`, `validate`, `windowRoom`, with room counts, den reservations and bay assignments in the programme | A labelled test adapter builds plain rooms from this item's rectangles, on localhost only |
| `room-furnishing-generator` | `registerProgramme('apartment-unit-types', revision, requirements)`, then `prepare`, `publish` and `release` | The adapter places labelled boxes, and furniture checks stay open |
| `enterable-interior-runtime` | `register(source)`, so that a home can load, be entered and be saved | No live door opens. The adapter sets and restores the `Physics` floor, ceiling and furniture barriers for one staged storey |
| `mid-rise-apartments` | `homeBays(id)`, `balconiesFor(id)`, `midRise(id)`, `onMidRise` | Committed bay table and the plain test shell |
| `building-occupancy-registry` | `units`, `occupants`, `links`, `register`, `preview`, `commit`, `subscribe` | Isolated fixtures only, and no live door opens |
| `rental-slab-towers-1970s` | `rentalTower(id)`, `onRentalTower` | Committed bay table and a plain test shell, not placed in the live city |
| `purpose-built-student-towers` | `StudentTowers.suites(block)` | Same |
| `low-rise-walkup-apartments` | `units(id)` | Same |
| `kitchens-generator`, `bathrooms-generator` | Kitchen and bath fittings in the reserved rectangles | The layout and furnishing services' basic fixtures |

Two narrow additions are needed.

- **Fixed rectangles.** The layout spec accepts larger declared dimensions and room programmes, but does not name a field for room positions. Add an optional `anchors` list to the programme, with role, rectangle and opening IDs. If it is not accepted, pass the programme alone, then call `validate` on this item's plan through its isolated constructor. Reject any layout result that differs in bedroom count, daylight or bay ownership.
- **Compact double.** Add an optional `compactDouble: true` to a bedroom entry. If it is not accepted, request the 2.50 × 3.00 rectangle with a shared-bed furnishing request and check the 0.70 on both sides here.

**Registry changes.** When a group replaces an inferred default split, send the new units and the explicit removals through `register(source, revision, batch)`, with the next consecutive revision. `commit` changes leases and links, not which units exist. Retired keys are never used again. If the batch is refused, the building stays `unplanned` and the old split stays. The corridor item then receives the new door list. Household `h0002` keeps its ID, members and building. In `population.json` its `home` is only the building number, so the registry must first give it a unit.

### Hooks for other items

- `job-property-manager`, `strand-landlord` and `housing-registry`: `homes(building)` with type, bedrooms, area, vacancy link and confidence.
- `quest-rental-scam-victim` and `quest-sublet-hunt`: `home(unit)` and `roomsFor`, so a listing can be compared with the real rooms and one bedroom can be sublet.
- `factory-loft-conversions`, `bauer-lofts-and-vincenzos`, `seagram-lofts-and-barrel-warehouse-park` and `downtown-kitchener-factory-lofts`: `bind` with their own bays, using the studio, one- and two-bedroom programmes. They own double-height space and mezzanines.
- `laurier-quad-residences`, `laurier-seagram-drive-residences` and `laurier-king-street-residences`: the suite programmes through `bind`. Rooms with shared floor washrooms stay with those items.
- `barrel-yards-towers` and `podium-condo-towers`: bay grouping, corner homes and mix.
- `home-offices-and-study-rooms`, `entries-halls-and-laundry`, `home-electronics` and `balconies-and-balcony-life`: den, foyer, laundry, media wall and balcony IDs from `home(unit)`.

### Existing code

Keep `buildInterior` and `rooms.load` in `src/interiors.ts`, `Room` in `src/room.ts`, `src/furniture.ts`, `src/layout.ts`, `src/household.ts`, `src/neighbours.ts` and their tests. `Interiors` loads only blocks with `visit` set, and no apartment block has it today. Do not set it here, because it would build a default academic room. `src/neighbours.ts` keeps Nora of `h0002` and her book errand outdoors at 308 Lester. Delete nothing. No saved field is renamed.

### Test control

Milestone 1 delivers `window.apartmentQA`, only on localhost with `?qa`. It cannot hang on `walk`, which `main.ts` creates after features start. When `'__take' in window`, also call `registerCapture('apartment-unit-types', adapter)`. Its operations are `stage(building)`, `plan(building)`, `stand(home, x, y, yaw)`, `view(home, eye, target)`, `cutaway(home, on)`, `household(home, name)`, `hold(step)`, `fail(step)`, `late()`, `release(building)`, `trace()` and `clear()`. `stand` and `view` take plan coordinates and return the world pose. `cutaway` hides the ceiling and the storeys above. `household` uses fixed sample households in a separate registry and storage namespace. `stage` uses the real building when its owner is ready, and a plain shell with the committed openings otherwise. It reports which one it used. Milestone 2 adds `detail(level)` for closets, with levels `full`, `reduced` and `hidden`.

## Coverage

Counted by script in `public/assets/campus.json` on 24 December 2026.

| Family | Blocks | Source of homes |
|---|---:|---|
| Mid-rise | 50 | `homeBays` and this item's grouping |
| Student | 15 | `suites(block)` |
| Slab tower | 5 | Bays and this item's grouping |
| Walk-up | 2 | `units(id)` |
| In both the mid-rise and student lists | −5 | Student suites win |
| Distinct | 67 | |

The five shared blocks are 191973443, 202840540, 204014208, 204016364 and 451913512. All 67 IDs exist in the map file.

The map has 148 blocks of kind `apartments`. Of the 67, 64 are among them. The other three, 204014203, 204014209 and 204014212, have kind `residential`. So 148 − 64 = 84 remain. These other blocks use their shell openings as bays, grouped between structural walls or in 6.00 spans where no wall is known, chosen from the slab spec's shear wall spacing. Blocks whose openings are not known remain `unplanned` with the reason `no-openings`, and keep closed doors.

Known counts are 84 homes at 200 Shakespeare, 79 at 308 Lester, 66 at 222 Albert, 47 at Erb Court and up to 876 suites with 3,930 bedrooms in the 15 student blocks. For the other mid-rises and slabs use the registry count and publish what fits. Student blocks 202 and 261 Lester are `unread` in the student spec, which forbids adopting them until their pages are opened. Report both as `waits-for-owner`. Without them the total is 876 − 77 − 14 = 785 suites and 3,930 − 385 − 70 = 3,475 bedrooms.

Kitchener buildings join when the map covers them, with the Kitchener row of the mix table.

The audit gives every apartment building one of `unplanned`, `ready`, `partial`, `failed`, `authored` or `waits-for-owner`, with counts of homes, bedrooms, dens and unplaced records. A building with no row is an error.

## Art direction

**Silhouette and rooms.** Nothing changes outside a building. A home reads as one open space at the window, a darker service zone and closed bedrooms beside it. Older towers have flat hollow doors, and student suites a long hall with matching doors.

**Closets.** The only new meshes are three reach-in closets, 0.90, 1.20 and 1.50 wide, 2.03 high and 0.60 deep. The 0.90 has one hinged leaf. The others have two sliding leaves on a steel track. Inside are one shelf at 1.70 and one rail at 1.62. These sizes are chosen to suit a 2.37 clear ceiling. Doors open with E. `door-handling` has no general sliding leaf today: its `Telescope` is fixed to the Arts entrance, and a second set of plain leaves is refused. Milestone 2 must supply closet leaves as `ExteriorDoors` records through `bind`, and prove that E reaches them. The Blender script builds separate leaf, track, shelf and rail parts.

**Materials.** Use the material library's painted wood, brushed steel and white wire or painted board. Older closets have slight yellowing, a worn finger pull and scuffs in the bottom 0.15. New ones are clean. There is no printed text.

**Detail with distance.** A closet has at most 900 triangles at full detail and 220 at reduced detail. Switch only when the closet covers under 40 pixels in height, chosen so that the track and finger pull are under one pixel. Leaves stay separate in both. The switch must pass check 8.

**Budget.** Plans add no triangles or draws. Assume at most 12 visible homes with one closet each, a chosen worst case. At full detail that is 12 × 900 = 10,800 triangles. Instance frames, leaves and rails by material, at most 6 draw calls for all closets. Closets add 0 MB of private texture; yellowed paint is a vertex tint if the library lacks it. The exports stay under 0.3 MB on disk.

One home plan is at most 12 KB in memory. With 400 loaded homes that is 4.8 MB. Planning runs in a worker and takes at most 50 ms per home. The main thread spends at most 1 ms per frame on publication. These limits are chosen and not measured.

**Reference asset.** Render each closet beside the door of the approved [interior shell kit](interior-shell-kit.md) in the same light. Edge softness, sheen and hardware scale must match.

## Milestones

```json
[
  {"title":"One- and two-bedroom homes behind the bays of 308 Lester Street","goal":"Read the mid-rise bays, group them into 79 homes, fit the one-inset, one-deep and two-inset plans, furnish them for sample households, and publish or roll back a home as one unit. Use the layout and furnishing services where built and the labelled test adapter otherwise. Add the ApartmentUnits service and its test control."},
  {"title":"Studios, dens and family three-bedrooms in a 1970s slab tower","goal":"Add the slab plans in their inner and outer forms, the mix and den rules, the household programmes and the closets, and plan all 84 homes of 200 Shakespeare Drive."},
  {"title":"Student suites and walk-up homes","goal":"Add three-, four- and five-bedroom suites with private or shared baths at Elora House and 253 Lester Street with one lease per bed, and the one- and two-bedroom homes of Erb Court."},
  {"title":"Every apartment building on the map","goal":"Apply grouping, corner homes, mix and evidence to all listed blocks and the remaining apartment blocks, connect each finished building owner, and pass the city audit and performance limits."}
]
```

## Acceptance checks

No check has been run. Poses and counts come from the specs and map data, and nobody has seen them in the game.

Unless stated, use the [capture harness](capture-harness.md) with device `desktop`, viewport 1,440 × 900, `when` `2026-10-06T13:00:00-04:00`, sky `Clear`, seed 37 and 60 ticks per second. Wait for `game`, `fonts`, `terrain`, `pose` and `apartment-unit-types/ready`. Hide residents, vehicles and trees. Positions are metres east and south. Yaw 0 looks north, positive yaw turns west, and positive pitch looks down.

The case `pose` is an outdoor ground point beside the building. The adapter's async `prepare(params, seed)` calls `window.apartmentQA.clear()` and stages the building, and `stand` or `view` then supplies the indoor floor and pose. The harness has no timed operations: `observe(tick)` runs one synchronous operation every 60 ticks from tick 120 and returns finite JSON. A reload ends a take, so checks that reload use a separate Playwright page. "Clear route" means that the player's 0.30 radius moves along it without a contact that stops it.

What exists today is the harness, movement, the outdoor scene and `campus.json`. Milestone 1 delivers the planner, control and test adapter. Checks of beds, seats, desks and belongings stay open until furnishing exists. Checks of leases need the registry, and live entry, saving and streaming need the interior runtime. A check that waits is reported as open, never as passed.

Named views:

| View | Pose |
|---|---|
| LP, player in a one-bedroom | `stand` at 308 Lester, storey 3, front bay 3, plan (2.80, 6.90), which is east 465.96, south −705.49, floor 18.97, yaw 2.0424, pitch 0.05 |
| LO, fixed camera outside that bay | east 449.41, height 20.57, south −696.71, yaw −1.0992, pitch 0, 10 m from the front |
| VA, wide view of 308 Lester | east 414.20, height 41.11, south −713.25, yaw −2.0071, pitch 0.3505 |
| SP, player in a family home | `stand` at 200 Shakespeare, storey 2, front 3–4, plan (2.50, 7.00), which is east −70.96, south 680.02, floor 6.40, yaw −2.7103, pitch 0.05 |
| SH, player in its hall | plan (3.30, 3.95), which is east −70.41, south 683.13, floor 6.40, yaw 2.0021 |
| S2, wide view of the slab | east −33.47, height 16.80, south 747.80, yaw 0.4313, pitch −0.02 |
| EW, wide view of Elora | east 330, height 54.04, south −300, yaw −1.0675, pitch 0.1255 |

### Milestone 1

1. Milestone 1, player view. Stage 565144326 with the sample household `couple` in the LP home. Capture LP. The living room and its patio door are ahead, with the kitchen on one side and the table between them. `plan` reports a 6.207 × 7.5465 home with one bedroom of 3.107 × 3.40, one bath, no den, and two balcony halves. The household has one shared bed, two bedside tables and at least two dining places. From LP hold W for 1.0 s, release, and turn to the bedroom door. The routes from the unit door to the bed, bath, sink and patio door are clear.

2. Milestone 1, wide view. Capture VA and LO before and after staging. The facade, screens and 80 front balconies match before and after. `plan` reports 79 homes: 15 on storey 2 and 16 on each of storeys 3 to 6, 15 + 64 = 79. There are 77 one-bedrooms and 2 two-bedrooms, or 81 bedrooms, and 82 documented homes are unplaced. If the mid-rise owner's core takes a bay, each lost home must be listed and the total falls by that number. In LO, one bedroom and one living room are visible behind the two doors of bay 3, with the partition hidden behind solid wall.

3. Milestone 1, bay edge case. Send the planner single-bay runs with inside widths of 5.99, 6.00 and 6.207 at a depth of 7.5465, and a pair of 3.3005 bays. Expect no home and a `storage` record, then a one-bedroom only if every rectangle passes the validator, then `one-inset`, then one home 6.411 wide. For 6.00 the living and bedroom rectangles need 3.00 + 0.10 + 2.90 = 6.00, so it passes with a compact double and no spare width. Move one window so that the partition would be 0.09 from its edge. That plan is refused, and at 0.10 it is accepted.

4. Milestone 1, failure and restart. At LO, call `fail('layout')`, `fail('furnishing')` and `fail('publish')` in separate runs. Each gives one `failed` event, no open door and no visible interior from this item. Then hold the layout step, start again, let the second request finish and call `late()`. Expect one `ready` event for the newer generation and one set of rooms. After `release`, `stats()` returns to the values it had before staging, and LO matches the first image with a difference of 0 out of 255 while the scene is frozen.

5. Milestone 1, reload and housemates. In a separate Playwright page using `prime` and `settle`, stage household `h0002` in the storey 2 home that starts at bay 1. It is 9.4055 wide, has two bedrooms of 3.107 and 3.0985, and gives each person one bed, one desk and a lockable door. Neither bedroom opens into the other. Reload and stage again. Home, room and bed IDs and all rectangles are identical. This proves repeatable planning only, because nothing is saved before the interior runtime exists. Capture the living room through `view`, with the eye at plan (2.80, 6.90) and 1.60 high and the target at (4.70, 0) and 1.20 high, before and after. The images match within 2 out of 255 per pixel.

### Milestone 2

6. Milestone 2, player view. Stage 67691550 with the sample household `family-four`, two adults and children aged 6 and 14, in the SP home. Capture SP. The patio door is ahead behind the living area, and the kitchen is on the same side as it. The home is 12.288 × 8.91 with three bedrooms, one bath, one half bath and laundry. The adults have the 3.00 room, and the children have one room each. There are four dining places. From SH hold W for 4.0 s. At 1.93 m/s, less 0.16 m lost while starting, the player covers about 7.6 m, from x = 3.30 to about 10.9, without a stop and with every bedroom door off the hall.

7. Milestone 2, wide view and count. Capture S2 and a `cutaway` of storey 2 from 40 m above its centre. `plan` reports 84 homes: 8 on each of storeys 2 to 11, and 4 on the ground. Types are 2 one-bedrooms, 20 `two-den`, 55 `two-wide` and 7 `three-family`, with 2 + 40 + 110 + 21 = 173 bedrooms. The seven three-bedrooms are front 3–4 on storeys 1 to 7. Each upper home owns exactly one balcony, 80 in all, and its living room touches that patio door. No partition crosses an opening. Listed bachelors appear as unplaced.

8. Milestone 2, closets and detail. Place each closet beside the interior shell kit door in the staged home. Capture from 2 m, then move the camera away until the closet is 40 pixels high. Capture full and reduced detail from this same pose. No pixel differs by more than 8 out of 255, and the mean difference over the closet is at most 1 out of 255. Full closets have at most 900 triangles and reduced ones at most 220. With this milestone's closet provider bound, E opens each closet, a person in front of a sliding leaf is not moved by it, and a blocked leaf stops.

9. Milestone 2, studio, den and mix edge cases. Plan a bay 6.044 wide with depths of 6.18, 6.19, 8.90 and 8.91. Expect no home, `studio`, `studio` and `one-slab`. The studio has 37.41 m² at a depth of 6.19 and records no bedroom. Force den draws of 0.0999 and 0.10 in a 53.85 m² one-bedroom without listing evidence. The first has a den and the second has storage. Give the unglazed den to a family with too few beds. It receives no permanent bed, and the plan reports an unmet need. Feed the mix rule 100 Waterloo homes from before 2000. The exact shares are 1.33, 30.29, 59.84 and 8.54, whose floors sum to 98. The two spare homes go to the largest remainders, 0.84 and 0.54, so the result is 1, 30, 60 and 9.

10. Milestone 2, occupants. In the SP home stage `single`, `couple`, `family-four`, `seniors`, `housemates-three` and `vacant` in turn, and capture SP and a fixed `view` of each bedroom. Walls and room IDs never change. Beds, seats and desks follow the household table. `vacant` has no loose furniture. `housemates-three` has one lockable bedroom each. Change the household while the player stands in the home: nothing visible changes until the player has left and the windows are out of view.

### Milestone 3

11. Milestone 3, player view. Stage 1061535234 and choose the lowest home key with five bedrooms on storey 4. Stand 0.80 inside the suite door, facing along its route to the living room. Capture this view, one bedroom and the kitchen. There are five bedrooms of at least 2.50 × 3.00, five private baths, one kitchen, five dining places and lounge seats for five. Each bedroom has a window, a double bed, a bedside table, a desk, a chair and storage. Two of the tenants' rooms differ in bedding and wall items. The route from the suite door to every bedroom passes only shared space.

12. Milestone 3, wide view and count. Capture EW in two cases, because a case has one `when`: 13:00 and `2026-10-06T22:00:00-04:00`. `plan` reports 106 suites and 35 × 5 + 36 × 4 + 35 × 3 = 175 + 144 + 105 = 424 bedrooms. Each lit window resolves through `windowRoom` to one room in one suite. If the student tower owner is not built, use the plain shell and record that result.

13. Milestone 3, shared baths. Stage 204014203. Expect 11 suites, 55 bedrooms and 22 baths. In the reference suite the outline is 16.30 × 7.20 and bedrooms are 2.50 × 3.60. Both baths open from the hall. The audit records the listed 2.29 bedroom as a 0.21 difference. Capture one bedroom, the kitchen and a `cutaway` from 20 m above the suite.

14. Milestone 3, one lease ends. In a five-bedroom suite remove one tenant through `household`, or through the registry when built. That room keeps the landlord's bed, desk, chair, bedside table and wardrobe, and loses the tenant's belongings. The other four rooms, their leases and the shared rooms keep the same IDs. Next remove a window from one bedroom in the input. The suite is dropped with `no-daylight`, its door stays locked and no four-bedroom version appears.

15. Milestone 3, walk-ups. Stage 144575012 and 144575023. Expect 47 homes: 35 with two bedrooms and 12 with one. Stand in the reference middle home, 12.60 × 5.52, at plan (0.80, 4.70) with the camera toward the patio door. The routes to both bedrooms, the bath and the balcony are clear. The plan also passes at 12.36, 12.58 and 12.66 wide. In the 9.11 × 5.66 end home the bedroom is 3.06 wide and the lobby outside it is 1.36.

### Milestone 4

16. Milestone 4, city audit. Run `node tools/things/apartment-unit-types/audit.mjs` twice, once with input rows reversed. The outputs are identical. All 67 IDs in the family lists have one row, and the five shared blocks use student suites. While 202 and 261 Lester report `waits-for-owner`, the student rows total 785 suites and 3,475 bedrooms. With both adopted they total 876 and 3,930. Subtract any suite listed as dropped. Every other apartment block has a row, and each block without a plan states a reason. No bedroom lacks a window, no opening has two homes, and no home has an unreachable room.

17. Milestone 4, corner homes, player and wide views. Stage 438272087. A tower storey has six homes on 14 bays, and 11 storeys give 66 homes. Capture the living room of the lowest three-bay corner home from a player 1.50 inside its hall end, then the building from east 805.50, height 45.55, south −384.41, yaw −0.4546 and pitch 0.1905. The corner living room has openings on two sides, and no wall crosses an opening.

18. Milestone 4, late owner. Start with no slab source bound. The game starts normally, 200 Shakespeare reports `waits-for-owner` and its doors stay closed. Then `bind` the slab source, or a fixture of its rows. The building becomes `ready` once with 84 homes, and no other building changes. Send the same source and revision again. There is no second publication.

19. Milestone 4, performance. On Ralph, use `tools/things/performance-budget` with the frame loop running, not the capture harness, whose clock is fake. The runner has only the cases `budget-quad` and `budget-shops`, so this milestone adds LP, SP and VA. At each record 300 frames after a 60-frame warm-up in three fresh runs, first with the homes staged, closets set to `hidden` and no planning, and then with closets shown while the worker plans all homes of that building again. The median run's 95th percentile frame time may rise by at most 1 ms, and publication takes at most 1 ms in any frame. Closets add at most 10,800 triangles and 6 draw calls. The planning worker takes at most 50 ms per home over the 84 homes of 200 Shakespeare. Record the baseline first, because no baseline has been measured.

20. Milestone 4, streaming. This needs the interior runtime. Until it exists, `release` and stage again, and compare only IDs, plan and `stats()`. With it, stand at SP and record the room, bed and closet IDs. Walk or use the test control to move 700 m away, wait for the page to unload, and return. The IDs, plan and moved furniture match. `stats()` shows no additional ticket or listener. From S2, capture the front before and after the trip in the frozen scene. The images match within 2 out of 255 per pixel.

## Out of scope

- Outer walls, windows, balconies and storeys: the building families, `building-shell-generator`, `residential-window-family` and `balconies-and-balcony-life`.
- Corridors, stairs, elevators, unit numbers and lobbies: `apartment-corridors-and-cores`, `building-elevators` and `apartment-lobbies-and-mailrooms`. Shared gyms, lounges and laundry rooms: `apartment-amenity-spaces`.
- Room solving, collision and routes inside a home: `interior-layout-generator`. Choosing and placing furniture: `room-furnishing-generator`.
- Kitchen cabinets and bath fixtures: `kitchens-generator` and `bathrooms-generator`. Desks and working dens: `home-offices-and-study-rooms`.
- Residents, vacancy, leases and permissions: `building-occupancy-registry`. Rent and listings: `housing-registry`.
- Double-height lofts and mezzanines: `factory-loft-conversions`. Dormitory floors with shared washrooms: the residence items. Rooming houses: `student-lodging-houses`.
- Renovation, damage and mess after move-in: `property-condition-and-wear` and `home-state-follows-life`.
