# Corridors, stair cores, garbage rooms and laundry rooms

## Summary

Every apartment building gets the shared space between its lobby and its homes: corridors of numbered unit doors with peepholes, and enclosed exit stairs with self-closing fire doors and painted floor numbers. Taller buildings have a garbage chute into a sorting room, and most have a laundry room, lockers and a bike room. Smells, sounds and notices there have real causes.

The item covers the 148 apartment blocks on the map and any later building with the same plan data.

## References

Web pages were read on 24 December 2026. "Search summary" means only the search extract was read.

### Building rules and guidelines

- [Ontario Building Code 3.3.1.9](https://codeindex.ca/article/3.3.1.9), undated copy. A public corridor is at least 1,100 mm wide and a residential dead end is at most 6 m.
- [Ontario Building Code 3.4.6.19](https://codeindex.ca/article/3.4.6.19), undated copy, and [Markham Builder Tip 32](https://www.markham.ca/sites/default/files/2024-12/Builder%20Tip%20No.%2032%20-%20Floor%20Numbering%20and%20Identification%20of%20Stair%20Shafts.pdf), 1 January 2025. Stair doors have a floor number and a capital stair letter at the latch, on both sides. The entrance floor is 1.
- [BuildCodes.ca section 9.9](https://www.buildcodes.ca/part-9/9-9-means-of-egress/), 2024 code. Numerals are at least 60 mm high, raised about 0.8 mm, 1,500 mm up and within 300 mm of the door. Emergency light averages 10 lx for 30 minutes. Exit headroom is 2.1 m.
- [O. Reg. 332/12](https://www.ontario.ca/laws/regulation/120332), search summary. A suite door is solid core with a self-closer, does not lock by itself and has a viewer or glazing.
- [Waterloo Region Housing design guidelines](https://www.regionofwaterloo.ca/media/eh4apibh/wrh-affordable-housing-design-guidelines.pdf), undated, document 3361053. The main local source for the fit-out, including handrails, corner guards, motion sensors on every other light, a central chute with a dual sorter and a bike room with an outside door.

### Fittings and equipment

- [Wilkinson trash chutes](https://www.whrise.com/products/trash-chutes/), undated. A 24 in (0.610 m) chute has a 15 × 18 in (0.381 × 0.457 m) bottom-hinged self-closing hopper door.
- [WireCrafters tenant lockers](https://www.wirecrafters.com/products/storage-lockers/tenant-storage-lockers/), undated, search summary. Lockers are 7 ft 6 in (2.286 m) high in one or two tiers of 2 × 2 in mesh, with the tenant's own padlock.
- [City of Waterloo Zoning By-law 2018-050, section 6](https://www.waterloo.ca/en/government/resources/Documents/Zoning-bylaw/Web-PDFs/2018-050/2018-050_Parking_Driveways_Loading.pdf), 2018. A floor bike space is 0.6 × 2.0 m with a 1.75 m aisle. From 20 units, 0.3 indoor spaces a unit are needed (inferred from a garbled table).
- [NRDC and SAHF common laundry guide](https://www.nrdc.org/sites/default/files/efficiency-common-laundry-areas-sahf-20170327.pdf), 2017. One washer and dryer pair serves 8 to 15 units, with at least two washers.
- [Coinamatic customer reviews](https://www.bbb.org/ca/on/mississauga/profile/coin-card/coinamatic-canada-inc-0107-1177231/customer-reviews), February 2025. A load costs 2.50 to 3.00 dollars.
- [Region of Waterloo waste collection requirements](https://www.regionofwaterloo.ca/media/ai2expxj/2025-12-11-region-of-waterloo-waste-collection-requirements-effective-march-2026-aoda.pdf), 11 December 2025. Garbage, recycling and organics go in separate labelled containers.

### Noise, smell and notices

- [RDH corridor pressurization study](https://www.rdh.com/resource/corridor-pressurization-system-performance-in-multi-unit-residential-buildings/), undated. About 20% of corridor air reached one tower's suites through door undercuts, so a closed door passes 0.20.
- [CMHC noise guide](https://publications.gc.ca/collections/collection_2008/cmhc-schl/nh18-30/NH18-30-2-2005E.pdf), 2005, search summary. Suite doors rate STC 27 to 32 and the gap under the door is the weak point.
- [Waterloo noise bylaw](https://www.waterloo.ca/en/living/noise-bylaw.aspx), undated. Quiet hours are 23:00 to 07:00, and to 09:00 on Sunday.
- [Ontario landlord entry guide](https://www.sqrft.ca/guide/ontario-landlord-entry/), undated and secondary. Entry needs 24 hours of written notice and falls between 08:00 and 20:00.

### Games

- [Radiator on Thief](https://www.blog.radiator.debacle.us/2018/05/so-you-want-to-try-playing-thief-1.html?m=1), May 2018. A player close to a closed door hears more.

Hand and door timings are constants of the built [door family](exterior-door-family.md): contact at 0.30 s, opening in 0.48 s and closing in 0.64 s. Milestone 3 measures them first.

### What the game has today

`public/assets/campus.json` of 13 December 2026 has 148 blocks of kind `apartments`, all solid. Keep the playable dryer of `src/west-laundry.ts` (a cycle of about 8.3 s), also used by `src/city-mkv-room.ts` and `src/city-rev-room.ts`, and `src/fold.ts`, which already owns the Inventory provider name `laundry`. Keep the outdoor and campus bins of `src/waste-stations.ts` and `src/waste-sites.ts`. No resident cooks, does laundry, watches television or takes out garbage today. The authored lobbies in `src/city-entries.ts` stay until [apartment lobbies](apartment-lobbies-and-mailrooms.md) adopts them.

## Player experience

I come out on the sixth floor and see numbered doors in pairs down both sides. One lamp in two is dim until I walk toward it. I smell onions at 608. Behind 611 a television is muffled, and close to the door I make out the voices. A woman with a garbage bag keeps right and nods. I drop my own bag in the hopper, hear it bang down the pipe and later find it in the bin. The fire door clanks behind me. If I leave my laundry too long, somebody puts it on the table.

**A bad version** has fake doors, cooking sounds from an empty home, a chute that deletes things and a stair that teleports. Nothing shows a meter, score or floating label.

## Behaviour and numbers

Lengths are in metres unless marked. The game clock runs one game second per real second. A value with no source is marked "chosen".

### Which plan is used

Use the first source that exists for a building, and record it.

1. A published layout from `interior-layout-generator`, or a building owner's records such as the laundry bay in [rental slab towers](rental-slab-towers-1970s.md).
2. A hand-authored plan in `src/things/apartment-corridors-and-cores/plans.ts`. The 21 irregular buildings use these.
3. The fallback rules below, marked `inferred`.

Fit the smallest rectangle around the outline whose side follows an outline edge at least 3 m long. L and D are its long and short sides less 0.30 for each outer wall (chosen). Seen from outside the front, u runs along the long side from the left inside corner, and v runs inward from the front inside face. A building with no mapped entrance uses the middle of its longer street side, or of either long side when no street is within 40 m.

| Type | Test, in this order | Plan | Buildings |
|---|---|---|---:|
| Wings | The outline fills less than 0.80 of its rectangle | Authored centre line | 21 |
| Stair hall | Rectangle less than 12 m deep | One stair for every 16 m of length, rounded, at least one, with two homes on each landing | 25 |
| Ring | Rectangle at least 24 m deep, and the stairs, elevators and chute fit in the middle | Homes 8.50 deep around a corridor loop | 18 |
| Bar | All others | One central corridor between two rows of homes | 84 |

These limits and the 8.50 depth are chosen. The tests for 12 and 24 m use the outside rectangle. For the ring test, the middle measures L and D each less 2 × (8.50 + 0.1144 + 1.50 + 0.1144) = 20.4576. Its short side must be at least 3.10. A core takes a 2.60 slot of the long side when the short side is at least the core length plus 0.10. Otherwise it is turned and takes its length plus 0.30. The long side must hold two such slots and the elevator and chute group. The 3.10 is chosen: ring 67691634 has 3.1028, so its elevator setback is 0.87. Six bars have homes deeper than 11 m. Keep their plan and list them as `deep-plan`.

### Corridors

- The clear width is 1.50 (chosen, so two people pass). A real layout may go down to the legal 1.10.
- Partitions are the shell kit's 0.1144 stock.
- The ceiling is at the smaller of 2.40 and the storey height less 0.25 (chosen). The lowest mapped storey, 2.433, gives 2.183, above the 2.10 exit headroom.
- In a bar, each side is (D − 1.50 − 2 × 0.1144) ÷ 2 deep. The smallest is 4.926.
- No corridor runs more than 6.0 past an exit door.
- A handrail 0.038 thick runs on the elevator side at 0.90 high, 0.05 from the wall, broken at doors. Outside corners have steel guards 0.05 wide and 1.20 high. Both are chosen.

**Homes.** Split each run of wall into round(length ÷ 7.2) equal bays, at least one, if the run is 5.0 or longer (both chosen). Shorter runs become a closet. The current map gives bays from 5.19 to 10.21 wide. A registry or published layout replaces this split.

**Doors.** Put a door centre 0.80 from a party wall. In each run count bays from zero in the direction of u. Even bays use their far wall and odd bays their near wall, so doors come in pairs. The chute door must be at least 1.50 along the corridor from any unit door opposite. If not, move the chute past the elevators, or else swap even and odd bays opposite.

**Numbers.** Use registry numbers when they exist. Otherwise the number is floor × 100 plus a position. Front homes take 1, 3, 5 and so on along u, and rear homes 2, 4, 6. No floor number is skipped. Each unit door has a plate 0.12 × 0.06 with digits 0.035 high, centred 1.50 above the floor and 0.12 beyond the latch side of the frame. Before 1980, brass digits 0.05 high sit on the leaf at 1.62. These sizes are chosen to read from about 3 m.

### Exit stairs

- Each bar and ring has two enclosed stairs, and a wings building has at least two. Stair A is the one nearer the entrance, or at the smaller u in a tie. Bars place them at the two ends, on the rear side, and rings at the two ends of the middle block. A stair hall has one stair for each hall, lettered along u.
- The rises per storey are ceil(storey height ÷ 0.180), counted in whole millimetres. The going is 0.28 a rise, as the layout generator uses. Mapped buildings need 14 to 26 rises.
- The stair returns once at a half landing. Each flight is 1.10 wide with a 0.10 well, so the core is 2.30 clear. The core length is ceil(rises ÷ 2) × 0.28 + 1.10 + 1.50.
- A core takes a 2.60 slot of corridor wall. If the side is shallower than the core length, turn the core parallel to the corridor and take its length plus 0.30. Six bars do this.
- The depth left behind a core is a locked electrical closet on upper floors, and on the ground floor an exit passage at least 1.10 wide to an outside service door.
- Each door is the door family's steel service leaf, 1.00 × 2.144, with a crash bar, the 0.20 × 0.60 glass light and a return closer. Its record must say `locked: false` and `glazed: true`, because the family defaults to locked and plain. It swings into the stair, and outward at the outside exit. The family holds it for 2.00 s after the last body clears it and returns it in 1.60 s. It sees only the player and the crowd's selected residents, so pass other bodies through `options.occupants`.
- **Painted numbers.** On the stair side, paint the floor number 0.30 high (chosen) on the wall at the latch side, centred 1.50 above the floor with its nearest edge at most 0.30 from the frame, and the stair letter 0.10 high under it. On the corridor side use a raised plate with numerals 0.06 high and 0.8 mm proud.
- Guards are painted steel 1.07 high with a rail at 0.90 (chosen). A flight has a 0.05 contrasting strip on its first and last nosing.
- The walking path for one storey is √((0.28 × rises)² + storey²) + 2.40. For 16 rises and 2.8545 it is 7.71.
- For the shaft's echo call `AudioService.profile(owner, key, contains, response)` with a delay of 0.03 s, a decay of 2.2 s and a wet share of 0.35 (chosen). Give corridors the engine's `inside` response the same way, since places outside `Interiors` rooms otherwise sound outdoors.

### Elevators and the chute group

Reserve no shaft for up to 3 storeys, one for 4 to 6 and two for 7 or more (chosen). Each takes 2.80 of wall. The elevator doors are set back 0.90 from the corridor, so the floor in front is 2.40 deep, above the 1.50 that [building elevators](building-elevators.md) asks for. The shaft is 2.23 deep behind that. `building-elevators` supplies the car, doors and buttons, and its shaft count wins.

A chute room takes 2.00 of wall in buildings of 5 or more storeys (chosen). The chute comes first along u, then the elevators. Centre the group on the entrance's u on the rear side, and slide it so that each remaining run is at least 5.0, or else against the nearer stair.

### Garbage chute

The room is 2.00 × 2.23 with a self-closing service leaf, a drain, a fan and one motion lamp. The hopper is 0.457 wide and 0.381 high, 0.90 above the floor. The pipe is 0.610 across. From 2005 a panel of two buttons, Garbage and Recycling, sets a diverter at the foot. Earlier buildings have garbage only. The year is the last year of `attributes.era` in `BuildingClassification.get('campus-' + id)` when `attributes.basis.era.confidence` is `observed`. The service knows only loaded map pages. Otherwise a block styled `old` counts as 1970 and any other as 2010 (chosen). Store the year at the first staging.

An item fits if its two smaller dimensions are at most 0.36 and 0.34, its longest at most 0.75 and its mass at most 10 kg (chosen). A person or animal never fits. A misfit thuds and stays in the hand.

Inventory has no garbage bag today. Milestone 4 registers one, 330 × 350 × 350 mm and up to 10,000 g (chosen). Food and drinks in the hand belong to `city-property`, so move them through its `settle`.

| Time from the press | What happens |
|---:|---|
| 0.00 s | E on the hopper with a carried item. Moving more than 0.30 m cancels until 0.30 s |
| 0.30 s | The hand meets the handle. The hopper starts to open |
| 0.78 s | The hopper is open. The item leaves the hand. `chuteDropped` is sent |
| 0.78 to 1.42 s | The hopper closes in 0.64 s |
| 1.42 s | The hand is free |

A second press during the action is ignored. If the player is knocked away before 0.78 s, the hopper closes and the item stays with them or falls loose. With empty hands, E opens the hopper for 1.00 s. The diverter keeps its last setting, shown by a lit button, and turns in 1.0 s (chosen).

The item falls freely to 10 m/s and then keeps that speed (chosen). With h metres to fall, the time is √(2h ÷ 9.81) up to h = 5.10 and 1.02 + (h − 5.10) ÷ 10 above it. From floor 25 of the tallest block, 24 storeys of 82.35 ÷ 25 give 79.06 m and 8.42 s. Play a knock at each floor passed. On landing the same item appears in the bin and `chuteLanded` is sent.

Make one Inventory commit, at 0.78 s, from the hand to the bin's anchor. A second one at landing would be refused, because nobody holds the item. This item's own record keeps the landing time or place in a jam, and the bag is drawn in the bin only after it lands.

One drop in 200 jams, drawn from the building ID and drop serial (chosen). Later drops stack above the jam. After 5 items the hopper no longer opens, a card is taped to it and residents carry bags to the sorting room. A caretaker clears it at the next 09:00, when all items fall in order.

### Sorting room

It joins the foot of the chute. N is the number of homes above the ground floor and d the room depth.

| Container | Number | Most that fit |
|---|---|---|
| Garbage bin of 2.29 m³, 1.83 × 1.07 × 1.25 | ceil(N ÷ 45) with a chute and compactor, ceil(N ÷ 15) without | the smaller of 6 and floor(d ÷ 1.30) |
| Recycling cart of 360 L, 0.60 × 0.70 × 1.10 | ceil(N ÷ 15) | the smaller of 12 and floor(d ÷ 0.70) |
| Organics cart of 240 L, 0.58 × 0.70 × 1.07 | ceil(N ÷ 50) | 4 |

These are chosen from 3.5 bags of 0.04 m³ a home each week, two pickups a week and a compactor ratio of 3, or 2.10 m³ a bin each week. Where a limit applies, use ceil(2 × needed ÷ placed) pickups a week. Until `garbage-collection` exists, bins empty at 07:00, on Monday and Thursday first, while the player is over 30 m away or on another floor.

Bins stand on one long wall and carts on the other with at least 1.50 between them. The visible bags show the fill level. A full bin holds 57 bags (2.29 ÷ 0.04), and up to 20 more pile beside it. After that residents keep theirs at home. Lids are black, blue and green in the table's order, each with a picture. The floor has a 0.10 curb, a hose tap and a drain.

### Laundry room

A building with N of 6 or more has a laundry room with probability 0.90, the rule in [service shops](service-shop-interiors.md). Draw it with `random((abs(id) mod 2147483647) xor 37)()` from `src/geo.ts` and accept values below 0.90. An owner record wins.

- Washers are max(2, ceil(N ÷ 15)), at most twice floor((d − 1.50) ÷ 0.80). There is one dryer pocket for each washer, in stacks of two. The limit binds in 8 buildings, which get 16 of each.
- Use the small washer and the 2 × 30 lb dryer stack from service-shop-interiors with their cycles: a 28-minute wash with the door locked, and 36 minutes to dry a wet load. Washers stand on 0.70 centres along one wall and continue in one row down the middle. Dryers stand on 0.80 centres along the other wall.
- Fit one folding table of 1.80 × 0.75, half at 0.90 and half at 0.75 high, a deep sink, a bench, a lint bin and a clock showing the game time.
- A wash costs 300 cents and a 45-minute dry 275 cents, from the prices above. This replaces the shops' 25 cents for 6 minutes. Before the first sale, open a till for the building with `economy.open` and publish both rows with `registerPrices`.
- Every machine has a coin slide, and buildings from 2005 add a card reader. The slide takes exact cash, and the hand pushes coins for 1.20 s (chosen) before contact. A card takes 0.30 s from E to the tap. The reader refuses today, because the player's bank account starts at 0 and nothing fills it. Loading, paying and starting are separate touches.
- Too little money blinks the display twice in 0.80 s and changes nothing. The machine shows its remaining minutes.
- A finished load stays inside. When every machine is taken, a waiting resident moves a load finished for 20 minutes (chosen) to the folding table. It keeps its owner and contents.

### Lockers and bikes

- The storage room has ceil(0.5 × N) lockers (chosen). Each is 1.2192 wide and 0.9144 deep in two tiers of 1.143. In a bay at least 6.06 wide there are four rows, two against the walls and two back to back, with 1.20 aisles. The capacity is 8 × floor((d − 1.20) ÷ 1.2192). A narrower bay has the two wall rows and half the capacity.
- The bike room has ceil(0.3 × N) floor stands in buildings from 2018 with 20 or more homes, and ceil(0.2 × N) in others (chosen from the housing guideline). Two rows of 2.00 stands face a 1.75 aisle. The capacity is 2 × floor((d − 1.00) ÷ 0.60). A bay narrower than 5.75 has one row and half the capacity.
- The bike room has an outside service door if the shell supplies one, with a 6.00 s hold for wheeling a bike through (chosen).
- Each locker has a padlock and a number tag 0.04 high. Its tenant opens it with E in 0.30 + 0.48 s. Others get a rattle and 0.12 s of movement. Everyone can see the contents through the mesh.
- Fill lockers and stands from residents' real belongings when their owners publish them. Until then fill 70% of lockers and 60% of stands (chosen) from five generic arrangements each, drawn by ID and not takeable.

### Choosing rooms on the ground floor

The lobby takes the front bay containing the entrance. Shared rooms take whole rear bays, nearest the chute first, or nearest the entrance when there is no chute, in the order sorting, laundry, bikes, lockers. A basement in the layout takes them instead. When N is 24 or fewer, or bays are short, bikes and lockers share one bay with one row of stands, a 1.75 aisle and one wall row of lockers.

If the rear is still short, use up to floor((front bays − 1) ÷ 2) front bays, farthest from the entrance first. If that is too few, drop storage. If fewer than two bays remain, halve one into sorting and laundry. A stair hall with N of 6 or more halves the ground home nearest the entrance the same way. Where the laundry draw fails, that half is storage. Buildings with N below 6 have no shared room and use outdoor carts.

### Worked pilots

| | 200, block 67691550 | Walk-up, block 144575012 | 365, block 710344441 |
|---|---|---|---|
| Storeys and storey height | 11 at 2.8545 | 2 at 3.795 | 6 at 3.265 |
| L × D, side depth | 55.65 × 19.19, 8.73 | 53.92 × 12.73, 5.50 | 38.08 × 16.46, 7.37 |
| Assumed year | 1970 | 2010 | 2010 |
| Rises, core length | 16, 4.84 | 22, 5.68, turned | 19, 5.40 |
| Elevators, chute | 2, garbage only | 0, none | 1, with diverter |
| Upper homes, front and rear | 8, 6 | 7, 6 | 5, 4 |
| N | 140 | 13 | 45 |
| Washers | 10 | 2 | 3 |
| Bikes, lockers | 28, 70 | 3, 7 | 9, 23 |
| Bins, recycling, organics | 4, 10, 3 | 1, 1, 1 | 1, 3, 1 |
| Ground bays shared | 6 | 3 | 4 |
| Homes in all | 147 | 22 | 49 |

Homes in all is N plus one more floor, less the lobby bay and the shared bays. In 200 the entrance is at u 32.93 and the chute group runs from 29.13 to 36.73. Stair B takes 0 to 2.60 and stair A 53.05 to 55.65. The corridor runs from v 8.85 to 10.35. On floor 6 the rear home 608 has its door at u 23.30 and the front home 609 at 33.98. The chute door is at 30.13, 3.85 from the nearest opposite unit door.

### Unit doors in use

Each unit door is the door family's front leaf, 0.9204 × 2.044, opening into the home. That leaf never closes by itself today. This item times 2.00 s after the last body clears it (chosen), then sends `ExteriorDoors.request` with phase `resident`, part `lever`, target 0, the current revision and generation and a new serial. If something blocks the leaf, the family drops the target, so ask again after another 2.00 s. The door does not lock itself.

**Knocking.** E on a closed door to which the player has no access knocks. The door family already offers its lever there at priority 160 in the same `interact` slot. Register the knock at 170, only outside and without access, so it replaces the rattle. Three knocks sound at 0.30, 0.55 and 0.80 s. The access owner decides who answers. Until it exists, a resident who is home comes after 4 to 9 s, and an empty home stays silent. These times are chosen.

**Peephole.** A brass bead 0.014 across sits at 1.50 on the centre of every unit door. From inside, E on the bead moves the head to it in 0.30 s. Priority beats aim in arbitration, so make this offer (175) only while the view ray passes within 0.10 m of the bead. Sheets taped to a door follow the same rule within their own edges. The screen then shows a round picture of the real corridor, 0.80 of the screen height across, from a camera at the outer face with a 120° field and barrel distortion of 0.25. E or any movement key returns in 0.30 s. From outside, the bead is lit when a lamp is on behind it and goes dark within 0.10 s when anybody looks out. These values are chosen.

### Lights and power

Ceiling lamps stand 3.60 apart along the centre of a corridor, with the row centred. Register each with `NightLights` as a `point` of 477 cd (1,500 lm ÷ π) at 3,500 K, `rangeM` 14 (chosen) and its `evidence`. Under a lamp 2.40 up, that gives 477 ÷ 2.40² = 83 lx, and 117 lx with its neighbours. Every other lamp drops to 50% when nobody has been within 8 m of it for 60 s, and rises in 0.40 s, through `patch` with `dimmer`. Then the floor has 102 lx under a full lamp, 73 under a dimmed one and 74 midway, in direct light away from the ends. The end lamps never dim. Stair lamps, one on each landing, never dim. Shared rooms have motion lamps with a 120 s hold. These are chosen.

In a power cut the corridor lamps, displays, chute diverter and card readers stop. Battery lamps at every stair door and every 10 m along the corridor give 10 lx on average for 30 minutes and then go out. Fire doors still close.

### Smell

Each real source has a strength S from 0 to 1.

| Source | S | When |
|---|---:|---|
| Cooking in a home | 0.90 | While somebody cooks, and for 20 minutes after |
| Garbage in the sorting room | 0.20 + 0.60 × fill share, with the share capped at 1 | Always. A chute room gets half |
| Laundry | 0.60 | While a dryer runs |
| Fresh paint | 0.80 | For 48 hours after a repaint |

A closed door passes 0.20 and an open one 1.00, with a straight line between by opening angle. In the corridor, strength is S × door share × e^(−distance ÷ 8), measured along the corridor. Combine sources of one kind as 1 minus the product of (1 − s). The level follows a change with a time constant of 20 s. Walls and floors block smell.

A person notices a smell at 0.15 and finds it strong at 0.45. Cooking behind a closed door is noticed within 8 × ln(0.18 ÷ 0.15) = 1.46 m. With the door open it is noticed within 14.33 m and is strong within 5.55 m. The strengths, the 8 m and the limits are chosen.

On first noticing a kind, the character turns the head toward its source and sniffs for 0.80 s without stopping. Strong garbage or paint wrinkles the nose. With captions on, one line such as "Onions frying" shows for 2.0 s. Captions attach to a playing sound, so give the sniff voice the line, with its English and French messages. The same source then stays quiet for 10 minutes. Residents make the same gestures. Steam shows at the open door of a home that is cooking. These are chosen.

### Noise

A sound in a home, such as a television, a dog or a party, exists only while its cause does. Play it from the home's door when the player is in the corridor. A closed door lowers it by 18 dB (chosen below the real 27 dB), an open one by 0 dB, with a straight line between. Party walls lower it by 30 dB and floors by 36 dB (chosen).

`AudioService.surface` gives part of this. A closed `solid door` takes 9.03 dB with a 2,000 Hz filter, and a `wall` or `floor` 12.04 dB with a 1,000 Hz one. It uses the strongest surface on the path and never adds them. So register the surfaces, move the door's `open` value with the leaf, and take the rest with the voice's `setGain`: 8.97, 17.96 and 23.96 dB.

If the player stands within 0.45 m of a closed door, faces it within 45° and stays still for 0.50 s, the extra 8.97 dB fades out over 0.30 s. Moving ends it in 0.15 s. These are chosen.

Slamming doors, a dropped bag and laundry machines go through `Perception.emit` or `begin`, so residents hear them too. Give each a known `kind` or its own range `R`. Perception charges 8 m for a door and 16 m for a wall in `ctx.physics`, so `latch` (6 m) never leaves a home and a slam needs `R`.

Perception has no decibels, so this item computes the level itself: the source's level at 1 m, given by its owner, less 20 × log10 of the distance and the losses above. In quiet hours, music or party noise above 45 dB at a neighbour's door (chosen) sends `noiseHeard` with the source home. `party-system` and `job-residence-don` decide who complains. Until owners exist, only the test control `source` makes noise or cooking.

### Notices

Each floor has a cork board 0.60 wide × 0.70 high beside the elevators, or beside stair A where there are none. It holds four letter sheets of 0.216 × 0.279 in two rows. A framed fire plan of 0.30 × 0.42 hangs beside it. Sheets for one home are taped to its door at 1.35. E on a sheet moves the camera to 0.45 from it in 0.30 s, and any movement returns.

| Notice | Where | Posted | Removed |
|---|---|---|---|
| Water, power or elevator shut off | Every board | 48 hours before | 2 hours after the work |
| Entry to a home | That unit door | 24 hours before, for work between 08:00 and 20:00 | When the tenant opens the door |
| Laundry or chute out of order | On the machine or hopper | When it fails | When it is repaired |
| Lost cat, sofa for sale, noise request | Boards | By the resident who wrote it | After 14 days, or when resolved |
| Landlord letters | That unit door | When `email-and-notices` or `landlord-tenant-disputes` serves them | When the tenant takes it |

A notice needs a real event. Without one the board has only the laundry hours. A fifth sheet covers the oldest resident sheet, never an official one. Times other than the 24 hours are chosen.

### Neighbours meeting

Residents pass through when their own routine sends them here. No routine does so today, and `Navigation` accepts edges above the ground only inside a real `Interiors` room. So residents arrive when `enterable-interior-runtime` publishes the rooms and routine owners exist. Until then checks move this item's own test actors, who cannot be spoken to because they are not in the crowd's selected list. Two who approach each move 0.35 to their right from 3.0 away, which leaves 0.10 between bodies 0.60 wide. Someone with an object wider than 0.70 gets the whole corridor, and the other waits at the nearest door or recess.

When two acquaintances come within 2.0 m with a clear line, they nod or greet in passing. With probability 0.15, if neither is late, they stop for 8 to 25 s and talk against one wall, leaving 0.90 clear. At most one pair stands in any 6.0 m of corridor. In a laundry room, a wait over 60 s raises the chance to 0.40. Send `neighboursMet` at most once a day for each pair. Only a `Residents.commit` by the relationship's owner can change the relationship. "Acquaintances" means a relationship row with `met` true and familiarity of 1 or more. These are chosen.

## States and edge cases

### States

- **Building.** Unplanned, planned, staged, ready, failed. A failed one keeps today's solid block and lists its reason.
- **Floor.** Away, simple, full. The player's floor and the ones directly above and below are full. Others have only stair landings, sounds and records.
- **Hopper.** Shut, opening, open, closing, jammed, broken.
- **Machine.** As in service-shop-interiors.
- **Notice.** Due, posted, covered, removed. The door family owns door states.

### Loading and failure

- Staging builds floor by floor, starting at the player's. Doors to a floor that is not ready stay shut and rattle.
- If a floor fails, retry once. If it fails again, free its parts, lock its stair door, keep the stair passing it and report `commonFailed`.
- Every staging has a new generation number. An answer from an earlier generation is released unseen.
- An error thrown in `setup`, or a missing ID in `requires`, stops every feature and the map. So `setup` only registers, catches its own plan and model loading errors, and marks that building failed. An error in `update` releases this feature and its dependents, so catch per building there too.
- If the registry changes unit numbers while the player is inside, change each plate when it is out of view.

### Interruptions and bodies

- A closing door or hopper that meets a body or object stops and hurts nobody.
- Others stop 0.80 m from a person lying in a corridor and step around if 0.70 m is clear.
- One person uses a hopper, machine or locker at a time. The first reservation wins, and resident ID breaks a tie. A person who is hit or walks off loses it in the same frame.
- When people meet on the stairs each keeps right. If either carries an object wider than 0.70 m, the one going up waits at the landing.
- The foot of the chute is caged, so a falling bag hits nobody. Bin lids open 0.45 m at most, so nobody gets in.

### Damage

Register hoppers, plates, viewers, lamps, rails, boards, bins, lids, machines and locker panels as separate parts with `registerPart`, giving `kind`, `source` and one of the profiles metal, wood, glass, plastic or drywall. The door family already registers the unit and stair leaves. No paper or cork profile exists and an unknown one becomes masonry, so use wood for boards and handle a torn sheet here. A broken lamp goes dark. A broken viewer loses its lens and its peephole offer. A broken hopper counts as a jam. A torn notice leaves its tape. A caretaker replaces a lamp, viewer or hopper after 1 to 3 days (chosen), and the building owner schedules other repairs.

### Time, weather and season

- The laundry room is open from 07:00 to 23:00 (chosen to match quiet hours) and otherwise locked from outside. It always opens from inside. A sheet on its door gives the hours.
- Wet or snowy shoes leave tracks for 12 m from the entrance, and salt marks the ground-floor stair doors in winter (chosen).
- Cooking smells have no schedule of their own. They peak when residents cook.
- At the ends of April and August `job-mover` supplies movers who book the elevator and prop doors open.

### What persists

Save world state in version 1 as differences from the plan. Store items in chutes and bins, a jam and its order, machine loads, posted and removed notices, open or broken parts, changed locker and stand contents, and pairs who met today. Store a smell as its cause and start time. `accepts` checks only the outer shape, because a rejected record is kept but never loaded or overwritten. `setup` then drops one bad building record alone. A falling item is stored with its landing time. After a reload it is in the bin if that time has passed, and otherwise lands on time. A machine load keeps its finishing time the same way.

## Interfaces

Put code in `src/things/apartment-corridors-and-cores/`, Blender sources and tools in `tools/things/apartment-corridors-and-cores/` and exports in `public/assets/things/apartment-corridors-and-cores/`. List only built features in `requires`: `interior-shell-kit`, `exterior-door-family`, `door-handling`, `interaction-arbitration`, `inventory-and-ownership`, `economy`, `perception`, `audio-system`, `night-light-rendering`, `navigation`, `sign-face-generator`, `damage-model`, `physics-and-ragdoll`, `relationships`, `resident-model`, `subtitles-and-captions`, `localized-text-system`, `level-of-detail`, `performance-budget`, `game-clock`, `building-classification`, `material-library`, `save-state` and `capture-harness`.

### Provided

```ts
interface ApartmentCommons {
  plan(building: string): CommonPlan | { noPlan: string }
  reservations(building: string): readonly Reservation[]
  shafts(building: string): readonly Shaft[]
  places(building: string, kind: PlaceKind): readonly Place[]
  drop(command: DropCommand): CommonResult
  post(notice: PaperNotice): CommonResult
  remove(source: string, serial: number): CommonResult
  emptied(command: BinCommand): CommonResult
  smell(owner: string, source: SmellSource): () => void
  smellAt(point: Point): readonly { kind: string, strength: number, toward: Point }[]
  audit(city: 'Waterloo' | 'Kitchener'): CommonAudit
  subscribe(listener: (event: CommonEvent) => void): () => void
}
```

- `plan` is pure and names its source as published, authored or inferred.
- `reservations` gives the rectangles of stairs, shafts, chutes and shared rooms by floor. A `Shaft` has its rectangle, landing heights, names, clear floor and stair path length per storey.
- `PlaceKind` is `stair`, `chute`, `sorting`, `laundry`, `bikes`, `lockers`, `board`, `pull-station`, `extinguisher`, `unit-door` or `closet`.
- `CommonResult` is `committed`, `duplicate`, `stale`, `blocked`, `full`, `misfit`, `closed` or `broken`. Every command has an actor, serial and revision.
- Events are `commonReady`, `commonFailed`, `chuteDropped`, `chuteLanded`, `chuteJammed`, `chuteCleared`, `noticePosted`, `noticeRemoved`, `noticeRead`, `smellNoticed`, `noiseHeard` and `neighboursMet`. Each is sent once after its change is stored. A throwing listener does not stop the others.
- A cancelled drop sends nothing. A drop onto a jam sends `chuteLanded` only after `chuteCleared`. A paid wash gives the Economy receipt first, then the machine's change.

### Used

| Need | Service | Until it is built |
|---|---|---|
| Walls, floors, ceilings | `planShell` and `openShell` of the shell kit | Built. This item supplies the collision through its `providers.register` |
| Unit and stair doors | `ExteriorDoors.bind(owner, revision, records, options)`, `sweep`, `subscribe`, `request`, with `storm: false`, a rising revision and an explicit `stock` | Built. Never call `DoorHandling.bind` too |
| Room plan | `LayoutService.current`, `roomAt`, `on` | The fallback rules here |
| Floors joined to the street | `building-shell-generator`, `enterable-interior-runtime` | The stage under Acceptance checks |
| Units and tenants | `Occupancy.building`, `units`, `occupants`, `access` | Fallback numbers, with each home empty unless a resident's saved address matches |
| Who may open a door | `building-access-and-locks`, `property-access-and-keys` | Unit doors refuse and stair doors open. Rebind at a higher revision when the owner exists |
| Laundry machines | `service-shop-interiors`, with a new hook for a branch of kind `laundry-room` | The same states and times on this item's own simple machines |
| Payment | Economy `open`, `registerPrices`, `quote`, `settle` | Built for cash. Cards refuse |
| Bags and lockers | Inventory `register`, `get`, `held`, `preview`, `commit` | Built, without a bag kind or container contents |
| Movement | `Navigation.registerNetwork`, `registerGate`, `change` | Built, but upper floors need real `Interiors` rooms. Test actors only |
| Breakage, light, sound | `registerPart`, `NightLights.register`, `AudioService.register` | Built |
| Events for notices | `commercial-building-services`, `email-and-notices` | Only notices from this item's own machines and hoppers |

### Hooks for others

- `building-elevators` gets shafts, landings and path lengths. `apartment-lobbies-and-mailrooms` gets the corridor side of its 1.80 opening, and floor boards repeat its notices.
- `building-fire-alarms` gets pull-station mounts at 1.20 beside each stair door and routes outside. `fire-extinguisher-use` gets one place beside stair A on every floor.
- `garbage-collection` and `job-garbage-collection` get bins, fill levels and `emptied`. `job-mover` gets corridor widths, door sweeps, stair turns and wall parts.
- `job-property-manager`, `strand-landlord`, `quest-sublet-hunt` and `quest-rental-scam-victim` get `post`, the unit-door places and `noticeRead`. `crime-burglary` gets viewers, noise and held doors.
- `apartment-amenity-spaces` may claim ground bays before homes do. `party-system` and `job-residence-don` get `noiseHeard`.
- `animal-behaviour-framework` may read `smellAt`, but its own animal scents stay separate.

## Coverage

All 148 blocks of `campus.json` are on the Waterloo map. Kitchener has none yet, and its blocks join by the same rules. Scratch scripts ran the fallback rules on 24 December 2026. Milestone 1 puts them in `tools/things/apartment-corridors-and-cores/audit.mjs`.

```text
types { bar: 84, wings: 21, ring: 18, hall: 25 }
corridor floors, bar and ring 915    stair landings 170 in 44 halls    wings floors 153
elevator shafts 167    buildings with a chute 91, on 973 floors
laundry draws 99, plus 19 of the 21 wings
estimates, all but wings: homes 10507
rooms { full: 48, merged: 27, front: 13, nostorage: 8, split: 18, none: 13 }
```

A second script gave the same figures above the estimates. It gave 10,462 homes, and different room groups except for `none`, because "bays are short" and the ring's corner homes leave room for choice. Milestone 1 fixes those choices and records both lines here. `front` means a front bay was used, `merged` that bikes and lockers share one, and `split` that one is halved.

The authored plans are for blocks 43325843, 43352675, 113045568, 156065044, 193324865, 193324874, 239780410, 421342755, 553423729, 553423731, 563363874, 627465175, 718222524, 741767828, 741767829, 767464770, 1086329663, 1383473330, -1584007, 218039701 and 218039702. Draw a corridor line along the middle of each wing and a stair near each wing end, with no point more than 6.0 m past an exit. A wing less than 12.1 m wide outside, too narrow for two homes 4.90 deep (chosen), has homes on one side only. All other rules apply unchanged.

A building keeps one of the three finish sets on every floor.

## Art direction

**Silhouette.** A long low hall with a strong rhythm of door pairs and lamps. Stairs are bare and tall, service rooms plain and bright.

| Set | Year | Kit walls | Kit floor | Door family leaf |
|---|---|---|---|---|
| Older | before 1980 | `clay`, brown rail | `carpet` | Wood, #75503a, 6 panels, brass digits |
| Middle | 1980 to 2004 | `sage` | `linoleum` | Steel, #344b57, 2 panels |
| Newer | from 2005 | `neutral` | `vinyl` | Steel, #384447, 4 panels, black plates |

Sets are chosen from finishes that the kit and door family have today. Stairs, sorting and bike rooms have `neutral` walls and `concrete` floors.

**Wear.** Use the kit's `used` until `property-condition-and-wear` drives it. Add scuffs at 0.10 to 0.35 above the floor, hand marks at door edges and drips under the hopper.

**Text.** Only on plates, painted numbers, machine panels, lids, tags and paper. Companies are fictional.

**Detail with distance.** Added parts keep full detail to 8 m, then 35% of triangles to 25 m, then 10% (chosen). Mesh lockers change to a cut-out texture past 8 m.

The limits below are chosen estimates and not timed. Milestone 1 measures one corridor and corrects them.

| Worst case seen at once | Triangles | Draws |
|---|---:|---:|
| Longest bar corridor, 80.30 m: 24 doors at 700, 22 lamps at 300, 22 rail pieces at 200, signs 8,000 | 35,800 | 16 |
| Three storeys of stair at 8,000 | 24,000 | 10 |
| Largest laundry: 16 washers at 4,500, 8 dryer stacks at 6,000, fittings 10,000 | 130,000 | 24 |
| **Total** | **189,800** | **50** |

Ring 957225261's longer side costs less, 34,800, and so does the deepest bike bay, 110,000. The kit's walls, the doors and residents keep their own budgets.

One 2048 × 2048 atlas has colour, normal and surface maps in BC7, or ASTC 4 × 4 on Apple hardware, with mipmaps: 3 × 5.59 = 16.78 MB. One 1024 × 1024 paper sheet of 4 × 3 notices adds 1.40 MB. The total is 18.18 MB. Numbers use shared digit cells.

**Reference.** Render each asset beside the 1.76 m Person of `art-reference-set`, or the shell kit's fixture bay until a Person is approved.

## Milestones

```json
[
  {"title":"Plans and numbered corridors","goal":"Plan every apartment block, pass the audit figures and stage a walkable double-loaded corridor with numbered unit doors in the three pilots."},
  {"title":"Exit stairs","goal":"Join all floors of the pilots by real stairs with self-closing fire doors, floor numbers, letters, ground exits and correct path lengths."},
  {"title":"Doors, viewers and light","goal":"Add knocking, the working peephole, self-closing unit doors, the three finish sets, motion lamps and battery lights."},
  {"title":"Chute and sorting room","goal":"Drop a real carried item down the chute, find it in the sorting room, and handle misfits, jams, full bins and pickups."},
  {"title":"Laundry room","goal":"Fit washers and dryers that take cash, refuse a card that cannot pay, keep real loads, show their time and work for residents and the player."},
  {"title":"Lockers and bike room","goal":"Fit padlocked mesh lockers and bike stands with correct counts, access and an outside door."},
  {"title":"Neighbours, smells, noise and notices","goal":"Carry smells and sounds from real causes, post and remove dated notices, and let residents pass, greet and talk."},
  {"title":"Every apartment building","goal":"Cover all 148 blocks with authored plans for the 21 irregular ones, saving, recovery, distant detail and the performance budget."}
]
```

## Acceptance checks

### Common setup

These checks have not been run. A bare stage was tried in the game at `3bf1df27`: at 217.07 m the player walked between walls 1.50 m apart, and the follow camera kept its full 4.85 m. Only the built services and the [capture harness](capture-harness.md) exist today. Milestone 1 adds `node tools/things/apartment-corridors-and-cores/check.mjs --case N --out DIR`, which writes and records a harness case. Use Chrome on Ralph at 1,440 × 900, scale 1, empty saves, seed 37, a Clear sky and `when` 2026-10-06T13:00:00-04:00. Night cases use 22:00. Times count from the first tick after the harness reports ready. Navigation ends a harness case, so reload steps use a separate Playwright script, `reload.mjs`. It also replaces `performance.now`, so check 25 uses `perf.mjs`.

**Stage.** The blocks are solid today, so each check stages the plan at its real place on the map, raised by 200.00 m to clear every block. The stage registers with `registerCapture('apartment-corridors-and-cores', …)` and is named in the case's `fixtures`. The harness refuses a case unless the player stands unblocked within 0.10 m of its pose, so convert u and v to the case `pose` and stage the player there. The stage adds its walls to `ctx.physics.walls`, sets `interiorHeight` and `stairs`, and restores all three on dispose.

**Places.** Each building uses its own u and v. The map position is O + u × e + v × n, in metres east and south:

| Building | O | e | n | Yaw along +u, along +v | Floor 1 height on the stage |
|---|---|---|---|---|---:|
| 200 | (−88.16, 695.57) | (0.9084, −0.4180) | (−0.4180, −0.9084) | −1.140, 0.431 | 2.80 + 200 = 202.80 |
| Walk-up | (648.52, 1119.07) | (−0.8637, 0.5041) | (0.5041, 0.8637) | 2.099, −2.613 | 206.60 |
| 365 | (508.77, −999.22) | (−0.4717, −0.8818) | (−0.8818, 0.4717) | 0.491, 2.062 | 214.90 |

Floor 6 of 200 is at 202.80 + 5 × 2.8545 = 217.07. "Player at" means the feet, with the normal follow camera. "Camera at" means a fixed camera with a 56° vertical field at the given height above that floor. Downward pitch is positive.

**Controls.** Milestone 1 supplies `apartmentCommonsQA`, present only on localhost with `?qa`. It has `stage(building)`, `pose(building, floor, u, v, yaw)`, `actor(id, floor, u, v)`, `open(door, share)`, `foyer(unit)` for a bare lit room 3 m deep behind a door, `year(value)`, and `trace()` for events. Later milestones add `draw(name, value)`, `source(kind, unit, on)`, `machine(id, state, secondsLeft)`, `fill(bin, share)`, `event(notice)`, `power(on)`, `advance(seconds)` and `fail(asset)`. `advance` moves this item's own timers and not the game clock. Test actors are moved by this item and passed to the doors as `occupants`. They are not residents, so perception and conversation do not know them.

### Milestone 1

1. **Milestone 1, player view.** Stage 200, player at floor 6, u 12.00, v 9.60, yaw −1.140. Walk forward for 3 s. The player stays between the walls, unit doors come in pairs 1.60 m apart, and the plates or digits read even numbers on the left and odd on the right. Then pose the player 3 m from the door of 608, which is at u 23.30. Its number is readable.
2. **Milestone 1, wide view.** Camera at floor 6, u 0.50, v 9.60, height 2.10, yaw −1.140, pitch 0.05. Expect 14 unit doors, two stair doors, one chute door and an opening for two elevators, with no gap in floor, wall or ceiling. Clear width measures 1.50 ± 0.01 m along the whole corridor.
3. **Milestone 1, edge case.** Run the audit. It prints exactly the Coverage figures above the estimates. Its home total is within 1% of 10,507, and its room groups add to 127. For the walk-up it gives 7 front and 6 rear bays, turned stairs, no shaft and no chute. For 365 it gives 5 + 4 homes and one shaft. Giving 200 a published plan with 12 homes a floor replaces 14, and the source reads `published`.

### Milestone 2

4. **Milestone 2, player view.** Player at floor 1 of 200 inside stair A, facing up. Walk to floor 11 without a jump or teleport. Count 10 × 16 = 160 rises of 178.4 mm. Every landing shows its own number from 1 to 11 with A under it, on the latch side with the nearest edge within 0.30 m of the frame.
5. **Milestone 2, wide view.** Camera in stair A of 200 at the half landing above floor 6, height 2.00, looking down the flight. The painted 6, both flights, guards and nosing strips are visible. The reported path for one storey is 7.71 ± 0.02 m.
6. **Milestone 2, fire door edge case.** Player walks through the floor 6 door and clears it at time t. It starts to close at t + 2.00 s and latches at t + 3.60 s, each within 0.05 s. Repeat with a test actor, passed in `occupants`, standing in the sweep. The door stops, the actor does not move, and the door starts to close 2.00 s after the actor leaves. In the walk-up, both turned stairs reach floor 2 in 22 rises of 172.5 mm, and both ground doors lead outside.

### Milestone 3

7. **Milestone 3, player view.** Stage 200, use `foyer(609)` and an actor in the corridor at u 33.98, v 9.60. Player at u 33.98, v 7.90, yaw 0.431, with the pitch turned until the bead's offer shows. Away from the bead the door's own lever is offered. Press E on the bead at 1 s. The round view is complete at 1.30 s and shows the actor's face and the wall opposite. Press E at 3 s and the normal view is back at 3.30 s. A second camera in the corridor sees the bead go dark within 0.10 s of the view starting.
8. **Milestone 3, wide view.** Repeat check 2 at 22:00 with the player on floor 1 for 61 s, then with an actor walking the corridor. Alternate lamps sit at 50% and rise within 0.40 s as the actor comes within 8 m. Read `NightLights.at(point, [0, 1, 0]).lux` on the floor at u from 20 to 35 with the lamps dimmed. It is 102 ± 2 under a full lamp and at least 70 everywhere. Capture 200, 200 with `year(1990)`, and 365 for the three finish sets.
9. **Milestone 3, edge cases.** Knock on the closed door of 608. Sounds start at 0.30, 0.55 and 0.80 s, and nobody comes from an empty home. Open 608 with the test control and clear it. It starts to close 2.00 s later. Break the viewer and its offer disappears. Cut the power with `power(false)`. Corridor lamps stop, battery lamps average at least 10 lx, and after `advance(1800)` they are out. Record the door family's contact, opening and closing times and compare them with 0.30, 0.48 and 0.64 s.

### Milestone 4

10. **Milestone 4, player view.** Stage 200, player in the floor 6 chute room with a garbage bag, `draw('jam', false)`. Press E at 1 s. The bag leaves the hand at 1.78 s and the hand is free at 2.42 s. The fall is 5 × 2.8545 = 14.27 m, which takes 1.02 + 9.17 ÷ 10 = 1.94 s, so it lands at 3.72 ± 0.05 s. Inventory shows the same item ID at the bin from 1.78 s, the bag is drawn there from 3.72 s, and the events are `chuteDropped` then `chuteLanded`, once each.
11. **Milestone 4, wide view.** Camera in a corner of the sorting room of 200 at height 2.10. Expect 4 bins, 10 recycling carts and 3 organics carts, with 1.50 m clear between rows. Set a bin to 0, 0.5 and 1 and see three different bag levels. In 365 the chute room has two buttons.
12. **Milestone 4, edge cases.** Let go of the action by moving 0.40 m at 0.20 s. The bag stays in the hand and no event is sent. A 0.40 m cube returns `misfit`. Force a jam and drop 5 bags. The hopper then refuses and shows its card. In a second case with `when` 08:59:30, set the same jam first. At 09:00 all 5 land in their original order.

### Milestone 5

13. **Milestone 5, player view.** Stage 200, player at a free washer with a load and cash set to 1,000 cents by the test (a new player has 4,500). Load it, pay and start. The wallet reads 700 after contact, which is 1.20 + 0.30 = 1.50 s after the pay press. The panel shows 28 minutes. Set 10 s left, wait, and the door unlocks. Dry the load for 275 cents and the wallet reads 425. The same clothes come out.
14. **Milestone 5, wide view.** Camera in the corner of the laundry of 200 at height 2.10. Expect 10 washers, 5 stacks of two dryers, coin slides, a folding table, a sink and a bench. In 365 expect 3 washers with a slide and a card reader each.
15. **Milestone 5, edge cases.** With 100 cents, paying blinks the display twice in 0.80 s and takes nothing. In 365 a card tap is refused and takes nothing while the bank account holds 0. With every machine taken, one load finished, `advance(1200)` and a test actor waiting, the actor puts that load on the table, and its owner is unchanged. In a case with `when` 22:59:50, the door locks from outside at 23:00 and still opens from inside.

### Milestone 6

16. **Milestone 6, player view.** Stage 365, player in the locker room facing a locker that the test gives them. E opens it in 0.78 s. The next locker rattles and stays shut. Contents are visible through the mesh of both.
17. **Milestone 6, wide view.** Camera in a corner of each storage and bike room of 200 at height 2.10. Expect 70 lockers and 28 stands over two bays each, with aisles of at least 1.20 and 1.75 m.
18. **Milestone 6, edge case.** In the walk-up, bikes and lockers share one bay with 3 stands and 7 lockers, and a bike wheeled by an actor passes through the door without touching the frame. The bay is 6.99 m wide and needs 4.66.

### Milestone 7

19. **Milestone 7, player view.** Stage 200, player on floor 6, with `source('cooking', 608, true)` for 120 s and its door shut. This tests the smell and not its cause. At u 24.30, 1.00 m along the corridor, the strength is 0.18 × e^(−0.125) = 0.159, so the character sniffs once for 0.80 s. In a fresh run at u 25.30 it is 0.140 and nothing happens. Open the door and wait 120 s. At 13 m it is 0.90 × e^(−1.625) = 0.177 and is noticed. At 15 m it is 0.138 and is not.
20. **Milestone 7, wide view.** Camera as in check 2 with two test actors marked as acquainted walking toward each other. They pass with 0.10 ± 0.03 m between bodies and nod. Repeating this with real residents waits for `enterable-interior-runtime`. Force the talk draw. They stop at one wall for 8 to 25 s, leave at least 0.90 m, and `neighboursMet` is sent once. The floor board shows a forced water notice of a real test event.
21. **Milestone 7, edge cases.** Play a television in 611 with `source`. At the closed door, the voice's gain with the engine's door strength of 0.75 is 18 ± 1 dB below its open-door gain from 1 m away, and 9 ± 1 dB below after standing still within 0.45 m for 0.80 s. With the source off there is silence. Post an entry notice on 608 at 13:00 for 13:00 the next day. A request for 12:59 is refused. Post five sheets on one board. The oldest resident sheet is covered and the official one is not.

### Milestone 8

22. **Milestone 8, player view and coverage.** Stage each of the 148 blocks in turn and walk an actor from the lobby opening to one home on every floor and to each shared room. The list of failures must be empty. Run it in batches, because one case lasts at most 3,600 s. In 200 the player walks the route with the normal camera. All 21 wings plans have source `authored`, and no corridor point is more than 6.0 m past an exit.
23. **Milestone 8, wide view.** On the stage, camera at a corner of the loop in ring building 957225261, height 2.10, looking along the longer corridor. The doors, both corners and the inner block have no gaps. Once `building-shell-generator` publishes 200, repeat check 1 at its real floor 6, height 17.07 m, and expect the same picture. Until then report that part as waiting.
24. **Milestone 8, detail.** Camera as in check 2, once with the chosen detail and once with everything forced to full. No pixel differs by more than 2 of 255 in any channel. Repeat for the lockers from 9 m through the open door.
25. **Milestone 8, performance.** Stage 957225261 with the laundry door open and all 16 washers running, player in the corridor facing it. Run `perf.mjs` outside the capture harness. Warm for 5 s and time 600 frames with the frame-rate limit and vertical sync off, with this item's parts shown and then hidden. The median rises by at most 1.0 ms (chosen, not timed). Read `walk.info()` after `walk.render()`. The added parts use at most 189,800 triangles, 50 draws and 18.18 MB of textures, or the limits Milestone 1 corrected.
26. **Milestone 8, recovery edge case.** Run `reload.mjs` with saves kept, not the harness. In 200, post a notice and leave a washer with 600 s left. Drop a bag from floor 11 and save 0.5 s later. Reload after 10 s and stage 200 again. The bag is in the bin once, the notice is up, and the washer shows about 590 s. Then use `fail` on one floor's model. It retries once, the floor stays locked, the stairs still reach every other floor, and other features keep running. Leave during staging and return: no part appears twice.

## Out of scope

- Lobby fittings: `apartment-lobbies-and-mailrooms`. Elevator cars and buttons: `building-elevators`.
- Rooms inside homes: `apartment-unit-types` and `interior-layout-generator`. Outside walls and roofs: `building-shell-generator`.
- Lockers and bike rooms on a parking level: `underground-residential-garages`. A building never gets both kinds for the same homes.
- Alarms, sprinklers and evacuation: `building-fire-alarms`. Extinguishers: `fire-extinguisher-use`.
- Pickup trucks: `garbage-collection` and `waste-collection-trucks`. Washers inside homes: `entries-halls-and-laundry`. University residences: `residence-common-spaces`. Gyms and party rooms: `apartment-amenity-spaces`.
- Keys, lock picking, theft and eviction: their own items.
