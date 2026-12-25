# Big-box stores and power centres

## Summary

This item builds the large detached shops at the edges of Waterloo and Kitchener. Each one is a single tall storey with a raised entrance, a glazed double-door vestibule, a wide front walk and a plain back with a truck yard. Five store families share the kit: supermarket, home improvement, department, electronics and furniture. The home improvement family adds a fenced garden centre and a drive-through lumber canopy.

The item also joins boxes into power centres. A centre record holds the boxes, the front walks, the ring drive, the stall field, the cart corral positions and the crossings between them. Landmark items such as the Boardwalk and Sportsworld Crossing supply the surveyed positions and reuse the kit.

Today's playable map holds only two evidenced boxes, T&T and Michaels at Westmount Place. Both already have hand-built fronts, and this item keeps them. The new families are proved on an isolated fixture and are placed when the map reaches the city edges.

## References

I read these in December 2026. "Search summary" means I read only the summary shown by a search, because I did not open the page or could not read it. Confirm those values before treating them as measured.

- [SmartCentres, Kitchener Laurentian leasing plan](https://www.smartcentres.com/app/uploads/2016/03/KITCHENER_LAURENTIAN_MTL2018.pdf), dated 2018 by its file name. It shows 245 Strasburg Road, a 257,222 sq ft centre, a unit available from 15,000 to 116,000 sq ft and a 34,023 sq ft unit. Take the arrangement: a large anchor with a stepped back wall, smaller shops in line beside it, a separate skewed box, double-loaded stall rows with curbed end islands, a ring drive and service at the back. The aerial also shows a home improvement store with a glazed garden centre at one end and an outdoor goods yard at the other.
- [LoopNet, 245 Strasburg Road](https://www.loopnet.ca/Listing/245-Strasburg-Rd-Kitchener-ON/22779713/), search summary. It gives 435,537 sq ft and 1,590 spaces. That is 40,462.7 / 1,590 = 25.4 m² for each space. The floor area differs from the leasing plan, probably because the plan covers one owner's part. I could not confirm that.
- [Sportsworld Crossing](https://www.commercialcafe.com/commercial-property/ca/on/kitchener/sportsworld-crossing-1/), search summary. It gives 105,932 sq ft and 416 spaces for one property in the centre.
- [The Boardwalk on Ira Needles Boulevard](https://uwaterloo.ca/alumni/news/boardwalk-ira-needles-boulevard), search summary. The centre runs for about 1 km along Ira Needles Boulevard, with about half in each city. Use one centre record that crosses the city line.
- [Kitchener Zoning By-law 2019-051, Section 5](https://app2.kitchener.ca/appdocs/Zonebylaw2019/publishedcurrenttext/section%205%20-%20parking,%20loading,%20and%20stacking//Section%205.pdf), text with amendments to March 2026. Large merchandise retail needs at least 1 space per 33 m² and allows at most 1 per 25 m². Stalls are 2.6 × 5.5 m or larger, and aisles are at least 6 m wide. Loading spaces stay 6 m from a street line and 7.5 m from a residential zone.
- [O. Reg. 191/11](https://www.ontario.ca/laws/regulation/110191), section 80.36, search summary. A lot of 201 to 1,000 spaces needs 2 accessible spaces plus 2 percent.
- [Phoenix rezoning case Z-11-19, a home improvement store](https://www.phoenix.gov/content/dam/phoenix/pddsite/documents/pz/z-11-19n.pdf), 2019. It gives a typical store of 104,000 to 107,000 sq ft, an 18,000 sq ft garden centre, a 28 ft wall limit, a 44.5 ft entrance feature, black metal garden fencing with solid piers, metal canopies over the garden and lumber entrances, and a 10 ft screen wall at loading. Its spring sales area takes 44 stalls for 10,000 sq ft behind a 6 ft temporary fence. Take the parts and sizes. Do not copy the building.
- [Granada Hills home improvement store study](https://ghsnc.org/wp-content/uploads/2022/09/Granada-Hills-Home-Depot-Draft-ISMND_071122.pdf), July 2022. The search that listed it gave a wall of about 25 ft and an entrance parapet of 34 ft, without tying the figures to one document. Search summary only.
- [Collingwood development list](https://www.collingwood.ca/development-growth-economy/growth-planning-development-management-0/proposed-major-developments-31), search summary. A general merchandise store there proposed a garden compound of about 1,145 m². It is an Ontario comparison, not a local store.
- [Stanley Dura-Glide sliding doors](https://www.stanleyaccess.com/products/dura-glide-20003000/compare). Two-leaf sliding packages are 120 to 168 in wide. The search summary of the maker's data gives clear openings from 48.25 to 72.25 in and a header 8 in high.
- [Unarco M141-TL cart](https://www.unarco.com/new-shopping-and-grocery-carts/single-basket-carts/large-shopping-cart-m141-tl/). It is 41 7/16 in long, 25 1/16 in wide and 42 3/16 in high, and nests at 14 3/4 in.
- [Double cart corral](https://www.hubert.com/product/45723/National-Cart-Double-Wide-Steel-Shopping-Cart-Corral---120L-x-60W-x-64H). It is 120 × 60 × 64 in, in galvanized tube, with two lanes.

Project sources are the [storefront kit](storefront-kit.md), [shell generator](building-shell-generator.md), [sign family](business-signage-family.md), [tenancy](commercial-unit-tenancy.md), [building services](commercial-building-services.md), [strip plazas](strip-plaza-buildings.md) and [classification](building-classification.md) specs. `surface-parking-lots` has no spec yet, so its wishlist entry is the source. On 24 December 2026 only the classification had code. The other six and the parking item are plans, so every use of them below has a fallback.

I read `src/shops-portico.ts`, `src/shops-market.ts`, `src/shops-west-plan.ts`, `src/west-crafts.ts`, `src/west-crafts-plan.ts` and `public/assets/campus.json` dated 13 December 2026. I also traced the built `exterior-door-family`, `capture-harness`, `world-streaming`, `damage-model`, `game-clock`, `level-of-detail` and `player-controller` code in `src/things/`. Nothing in this spec was seen in the running game.

## Player experience

I cross a wide lot toward a long, plain wall. The entrance stands forward and taller than the rest, so I can find it from the far rows. I follow a painted crossing over the fire lane and pass between bollards under the canopy. The outer doors slide apart, and I step into a bright glass room with rows of nested carts at one side. The inner doors open to the shop floor. I leave through the other pair of doors.

At the home improvement store I walk past the main doors to the garden centre. In May its gate is open and I can walk under its clear roof. In January the gate is shut and I see empty paving through the fence. I can drive through the lumber canopy at the other end. Around the back I find dock doors, a screen wall and a yard large enough for a truck.

I can walk from one store to the next along the front without crossing the stalls. Some boxes are closed for the night, some are vacant with a blank band, and one large box may be split between two or three shops. A broken pane or a damaged fence panel stays where I left it.

## Behaviour and numbers

### Which buildings qualify

A building is a big box when all four statements are true.

1. Its classified type is `retail`, or a dated survey says it is a shop.
2. Its footprint is at least 1,000 m². This is chosen because the services planner starts dock doors at the same area.
3. It is one storey. A mezzanine does not count as a storey. Use a dated survey first, then `levels` in `campus.json`. Ignore a classified `storeys` value whose reason is `Enclosure fallback`. That value is a guess, and it says 2 for both T&T and Michaels, whose `levels` is 1. With no evidence, return `storeys-unknown`.
4. One tenant takes at least 70 percent of the ground floor, or the building was built as one box and later divided. The 70 percent is chosen so a small coffee or pharmacy counter does not change the building type.

At 999.9 m² the result is `too-small`, and at 1,000.0 m² it passes. A row of 4 to 20 units with a shared anchor stays with `strip-plaza-buildings`. A shop below apartments or offices stays with its podium owner. Self-storage, curling clubs, arenas and car dealers are rejected by use. The classification types a storage building and a curling club as `retail`, so the type alone cannot reject them. Keep a reviewed list of rejected building IDs, each with its dated name or use.

### Store families

The trade recorded by `commercial-unit-tenancy` chooses the family. W is the front width and D the depth of the main rectangle. All values are the default for a store with no survey. A mapped footprint always replaces W and D.

| Family | W × D, m | Area, m² | Main wall, m | Entrance top, m | Default name |
|---|---:|---:|---:|---:|---|
| Supermarket | 62.0 × 56.0 | 3,472 | 6.60 | 8.40 | Fernbrook Foods |
| Home improvement | 120.0 × 84.0 | 10,080 | 7.62 | 10.36 | Timber & Tack |
| Department | 110.0 × 98.0 | 10,780 | 7.00 | 9.00 | Hallmere |
| Electronics | 58.0 × 54.5 | 3,161 | 6.40 | 9.60 | Voltry |
| Furniture | 48.0 × 42.0 | 2,016 | 6.80 | 8.20 | Settle & Stay |

The supermarket area is chosen to match T&T's mapped 3,502 m². The home improvement area follows the 107,000 sq ft store, which is 9,941 m². Its wall and entrance heights are 25 and 34 ft from the search summary. The department area follows the 116,000 sq ft Laurentian unit, which is 10,777 m². The electronics area follows the 34,023 sq ft unit, which is 3,161 m². The furniture area is chosen to match Michaels at 2,012 m². The other heights are chosen so the entrances read as taller at the far end of the lot and the families differ in outline.

The five names are proposals. One web search found no shop called Hallmere or Voltry. The other three were not searched. Search all five before release and replace any that a real shop uses. An approved public name from the tenancy record always wins over a default.

If the trade is unknown, choose the shape by area and leave the sign band blank. Below 2,500 m² use furniture, from 2,500 to 4,999.9 m² use electronics, and from 5,000 m² use department. These limits are chosen to sit between the family areas. Mark the result `family-inferred`.

### Front and entrance

Use the storefront kit's frame. `u` runs along the front, positive to the right when facing the store. `v` points out from the store. `h` is height above the finished floor. The entrance face is at `v = 0`, and the main wall is at `v = −1.20`. The 1.20 m step is chosen to give the entrance a clear shadow at both sides. On a mapped footprint, put the entrance face on the mapped edge and add no step unless the outline has one.

- The entrance block is 12.00 m wide and uses the storefront kit's big-box template: a 4.00 m head, canopy top at 4.40 m, canopy 2.40 m deep, and two 0.50 m piers at `u = ±5.50` and `v = 2.00`. The template ends at 7.00 m. Continue the same cladding from there to the entrance top in the table.
- Centre the block on the front for the supermarket, department and furniture families. Put its centre at 0.35 W from the left for home improvement, because the garden centre and lumber canopy use the ends. Put it at 0.30 W for electronics, beside its glazed corner.
- Keep the block at least 1.50 m from each end of the wall. This is chosen so the corner of the main wall stays visible. A front narrower than 12.00 + 2 × 1.50 = 15.00 m returns `front-too-narrow` and uses the storefront kit's plaza template instead.
- Close all four sides of the raised block. Its back is visible from the roof and from flight.
- The parapet stands 1.10 m above the roof deck, chosen to hide a person's waist-high safety line and most of the roof edge. The supermarket deck is therefore at 6.60 − 1.10 = 5.50 m.

**Vestibule.** The outer door line is at `v = 0` and the inner line at `v = −3.00`. Each line has two sliding banks. The entrance bank is centred at `u = +2.60` and the exit bank at `u = −2.60`, so people keep to the right. Use the built `sensor` stock from `exterior-door-family`. Its clear opening is fixed at 2.00 × 2.284 m and needs 1.02 m of trim on each side for the parked leaves. A bank is therefore 2.00 + 2 × 1.02 = 4.04 m wide, inside the maker's 3.05 to 4.27 m range.

The entrance bank covers `u = 0.58` to 4.62 m. The piers start at 5.50 − 0.25 = 5.25 m, so 0.63 m remains. The two banks are 2 × 0.58 = 1.16 m apart. Two carts side by side need 2 × 0.637 = 1.274 m, which leaves 2.00 − 1.274 = 0.726 m. A sliding bank has no swing, so the full 3.00 m between door lines stays clear.

The door owner already sets the motion, and this item does not change it. A bank senses an approaching body within 2.00 m of its line and 1.00 m of its centre. It opens in 0.80 s, holds for 2 s after the opening is empty and closes in 1.20 s. The player walks at 1.93 m/s and covers 2.00 m in 1.04 s, so the leaves are open in time. A blocked closing leaf reopens, and a blocked opening leaf stops.

Lock both exit banks at all times. A locked bank admits only people coming from inside, which makes it an exit. Lock the entrance banks as well when the store is closed. The door owner senses only the player and the selected resident by itself. The `occupants` option replaces that list, so return the player, `people.selected` and every cart near the doors from it. Give each cart a physics body so that it can stop a leaf.

**Cart room.** The supermarket, home improvement and department families have a 9.00 × 3.00 m cart room to the right of the vestibule, from `u = 6.00` to 15.00 and `v = −1.50` to −4.50. It opens to the vestibule through a 1.50 m gap and to the shop floor behind. It holds four rows of 20 nested carts. A row is 1.0525 + 19 × 0.37465 = 8.17 m long. Four rows and three 0.10 m gaps are 4 × 0.637 + 0.30 = 2.85 m wide. The room holds 80 carts. If the front has less than 15.00 m to the right of the entrance centre, mirror the room to the left. If neither side fits, reserve no cart room and report `cart-room-omitted`. Electronics has one row of 20 inside the vestibule wall when the interior owner asks for it. Furniture has none.

### Walls and faces

Build walls with the shell generator's 0.24 m thickness. Every face below has a real joint or course. Colours are chosen to be distinct from each other and from known store brands.

| Family | Main wall | Repeat | Accent | Glass |
|---|---|---|---|---|
| Supermarket | Stucco `#D9D0BE` over a 1.00 m brick base `#8A5A44` | 8 bays of 7.75 m | Moss `#5E6B3C` | Two 5.00 × 2.40 m windows, sill at 0.90 m |
| Home improvement | Ribbed insulated panel `#B9B4A7` | 40 panels of 3.00 m | Rust `#8F4B2E` | Entrance only |
| Department | Split-face block `#A79C8C`, 0.20 m courses | 11 bays of 10.00 m | Plum `#5B3A4A` | Entrance only |
| Electronics | Flat metal panel `#565B60` | 1.20 m panel height | Teal `#2F7F86` | One glazed corner, 9.00 m front, 5.00 m high |
| Furniture | Stucco `#CFC6B8` with timber-look soffits | 6 bays of 8.00 m | Ochre `#B98A3C` | Four 5.00 × 3.00 m displays, sill at 0.45 m |

The repeats divide W exactly: 8 × 7.75 = 62, 40 × 3 = 120, 11 × 10 = 110 and 6 × 8 = 48. On a mapped front, choose the whole number of bays that keeps the bay nearest its default and divide the length equally. Omit any window or pilaster that meets the entrance block. The two supermarket windows go in the bays on the left of the entrance. The furniture displays go two on each side.

Side walls repeat the main wall without glass. The back wall drops the accent and uses the same material. Put a steel exit door, the door owner's 1.00 × 2.144 m `service` stock, at intervals of no more than 45.0 m along side and back walls. The spacing is a chosen placement rule that gives a large box several visible exits. It is not a building code claim.

**Main sign.** Give the sign owner one mount on the band from 4.40 to 7.00 m high, 11.00 m wide after 0.50 m at each side. Letter width is estimated at 0.65 of letter height for each character, including spaces. The letter heights are commissioned sizes, supplied as overrides to its smaller default:

- Fernbrook Foods, 1.10 m: 15 × 0.65 × 1.10 = 10.73 m wide.
- Timber & Tack, 1.30 m: 13 × 0.65 × 1.30 = 10.99 m wide.
- Hallmere, 1.50 m: 8 × 0.65 × 1.50 = 7.80 m wide.
- Voltry, 1.50 m: 6 × 0.65 × 1.50 = 5.85 m wide.
- Settle & Stay, 1.00 m: 13 × 0.65 × 1.00 = 8.45 m wide.

For another name, use the smaller of 1.50 m and 11.00 / (0.65 × character count). The tallest letters leave (2.60 − 1.50) / 2 = 0.55 m above and below. Secondary mounts, each 4.00 × 0.80 m, sit over the garden gate, the lumber canopy and the pickup door.

### Front walk and fire lane

- The walk runs the full front from `v = 0` to 5.00 m. Its outer edge has a 0.15 m curb. A flush section 12.00 m wide lies in front of the entrance.
- Nine bollards stand at `v = 4.60`, from `u = −6.00` to 6.00 at 1.50 m centres. Each is 0.168 m across and 1.00 m high. The gap is 1.50 − 0.168 = 1.332 m, which leaves 0.695 m beside one cart. The sizes are chosen to stop a car and let a cart pass.
- The fire lane runs from `v = 5.00` to 12.50 m. The 7.50 m width is chosen to be wider than the by-law's 6 m aisle, because cars stop there to load.
- A striped crossing 4.00 m wide joins the entrance to the stall field. Its paint belongs to `lane-and-road-markings`.
- Goods for sale may stand on the walk only from `v = 0` to 1.50 m and outside the entrance block. A clear path at least 1.80 m wide must remain. This item reserves the space. Stock belongs to its owner.

### Garden centre, lumber canopy and pickup

**Garden centre.** Only home improvement has a permanent one by default. It is 28.0 × 60.0 m, or 1,680 m², close to the 18,000 sq ft example at 1,672 m². It joins the left side wall, and its front lines up with the main wall.

- The fence is 3.05 m high on three sides, 28 + 60 + 28 = 116 m long. Masonry piers 0.60 m square stand at no more than 6.00 m centres. That gives ceil(116 / 6) = 20 bays and 21 piers. Black steel pickets 0.025 m square stand at 0.125 m centres between three rails.
- The front has one 4.80 m sliding gate for customers and the back has one 6.00 m gate for deliveries. The side wall has one sliding door bank to the shop floor.
- A clear-roofed growing house, 12.0 × 24.0 m, stands inside the front corner with its long side against the store. Its eaves are 4.20 m high and its ridge 5.70 m. The pitch is atan(1.50 / 6.00) = 14.0°. Its sides are open.
- The floor is concrete with 1 percent fall to drains. Reserve three aisles at least 2.40 m wide. Benches and plants belong to `hardware-and-home-improvement-interiors`.

The garden year is chosen from local growing conditions. Gates open during store hours from 15 April to 31 October. Cut trees may use the front 15 m from 15 November to 24 December. The gates are locked at other times. The events owner may move these dates.

A department store or supermarket may add a **spring garden compound** in the lot from 24 April to 30 June. It takes 12 stalls, or 12 × 2.75 × 5.50 = 181.5 m², behind a 1.83 m temporary fence. It never takes an accessible stall, a corral, a crossing or the fire lane. If a car is parked in a needed stall, wait until the car leaves. Do not move the car.

**Lumber canopy.** Home improvement has a canopy at the right end of the front, 24.0 m wide and 6.20 m deep, with 4.50 m clear below. It reaches from the main wall at `v = −1.20` to `v = 5.00`, so it stays out of the fire lane. The clear height is chosen for a truck 4.15 m tall, leaving 0.35 m. One 4.00 m lane runs under it from `v = 0.60` to 4.60, parallel to the front, and joins the fire lane at both ends. The curb is flush there, and the canopy posts stand at `v = 4.80`. The store wall below has one 3.66 × 4.27 m sectional door. The front walk passes behind the lane, against the wall, from `v = −1.20` to 0.60. It is 1.80 m wide.

**Pickup door.** Home improvement, department and electronics have a 3.00 × 3.00 m customer pickup door on the right side wall, 6.00 m from the front corner. Two stalls beside it are reserved for loading, chosen so one waiting car does not block the next.

The door owner's `sectional` stock is only 2.1336 m high and it has no gate stock. The lumber door, the pickup door and the two garden gates are therefore this item's own moving parts. Each slides or lifts at 0.50 m/s, chosen, stops on contact and reopens. The garden's side bank uses the `sensor` stock.

### Back of the store

The services planner owns docks, roof units, meters and grease bins. This item supplies the wall, the floor level and the yard. The planner's rule gives `min(ceil(A / 2300), floor((clear wall − 2.0) / 3.66), 6)` dock doors. The results are 2 for the supermarket, 5 for home improvement, 5 for department, 2 for electronics and 1 for furniture. Five doors need 2.0 + 5 × 3.66 = 20.3 m of clear wall.

Place the dock group toward the end of the back wall farthest from homes. Add a solid screen wall 3.05 m high beside the dock group when a home is within 60 m. Provide 41 m of clear yard for a semi-trailer. From 18 to 40.9 m provide a straight-truck yard, and below 18 m only a grade-level receiving door. Do not dig a pit until `service-lanes-and-loading` accepts it. A raised dock needs a store floor 1.17 to 1.32 m above the apron. These stores have a level floor, so until a pit is accepted each dock position gets a grade-level door and the reason `pit-required`.

The planner has no code yet, and its spec accepts only building IDs from its own build manifest. Until it accepts a plan record, `dockPlan(area, clearWall, yard)` in this item applies the same count and yard rules. Delete that function when the planner takes over.

### Power centres

A centre has at least two big boxes that share a lot, a ring drive or an entrance road. Two is chosen so a small site such as a grocery and one furniture box still gets joined walks. The centre record supplies the following.

1. **Boxes and pads.** Each has an owner, a position, a front edge and evidence. Restaurants, banks and fuel stations on pads keep their own owners.
2. **Front walk.** Neighbouring fronts in one line join with a walk at least 3.00 m wide. Boxes less than 0.30 m apart share a closed party wall, the same test the plaza item uses. Wider gaps up to 12 m have a gated passage. Gaps of 12 m or more may hold a truck lane.
3. **Stall field.** Rows run away from the front, so people walk down an aisle toward the doors. One module is 5.50 + 6.00 + 5.50 = 17.0 m wide. Stalls are 2.75 m wide, which matches the 2.74 to 2.77 m rows mapped beside T&T. Rows end in curbed islands 3.00 m deep.
4. **Stall count.** A mapped lot keeps its count. A new lot uses `ceil(A / 28)` for each box. This is chosen between Kitchener's limits of 1 per 33 and 1 per 25 m². It gives 124, 360, 385, 113 and 72 stalls in table order. The maximum allowed counts are 138, 403, 431, 126 and 80, and the minimum counts are 106, 306, 327, 96 and 62.
5. **Ring drive.** Use 7.50 m for two-way traffic around the field and behind the stores.
6. **Corrals.** Reserve one stall for each 40 stalls, rounded up, and only for stores with carts. No served stall may be more than 35 m from a corral in a straight line. Add corrals until this is true. Both limits are chosen to keep the return walk under half a minute. The player covers 35 m in 18.1 s at 1.93 m/s.
7. **Signs, lights and snow.** Reserve pylon, lamp and snow-pile areas for their owners. Snow never covers an accessible stall, corral or crossing.

A corral is 3.048 × 1.524 × 1.626 m and stands inside one 5.50 × 2.75 m stall with its open end 0.30 m from the aisle. One lane holds 1 + floor((3.048 − 1.0525) / 0.37465) = 6 carts, so a corral holds 12. `parking-lot-fixtures` supplies the corral and carts.

If N corrals serve M modules and N is less than M, corral `i`, counted from zero, goes in module `floor((i + 0.5) × M / N)`, in the right-hand row, at the middle stall. If N is at least M, repeat the same rule along each row.

**Test centre.** The fixture has home improvement, supermarket and electronics stores. Their area is 10,080 + 3,472 + 3,161 = 16,713 m². They need 360 + 124 + 113 = 597 stalls. Seventeen modules of two 18-stall rows give 612 positions. The 15 corrals from ceil(597 / 40) leave exactly 597. The field is 17 × 17.0 = 289 m wide and 18 × 2.75 = 49.5 m deep. The skipped modules are 4 and 12, counted from zero. The farthest stall is hypot(17.0, 24.75) = 30.0 m from a corral, inside the 35 m limit. The lot owner later changes some positions to accessible stalls and must recompute the total. For 597 spaces the rule gives 2 + 0.02 × 597 = 13.94, or 14.

### Divided and vacant boxes

A box may be divided when its tenancy record changes. Each new unit needs at least 15.00 m of front and 1,394 m², the 15,000 sq ft minimum on the Laurentian plan. A department box allows `min(floor(110 / 15), floor(10,780 / 1,394)) = min(7, 7) = 7` units. Limit it to four, chosen so the building still reads as one large box. Each unit gets its own entrance block, or shares the existing one when both tenants agree. The roof, back wall and side walls stay.

A vacant box keeps its walls and entrance. Remove the letters and leave a slightly cleaner patch in their outline when signs were present before. Lock the doors, empty the cart room and close the garden gate. Leasing signs belong to `vacant-units-and-turnover`.

## States and edge cases

- **Loading.** Keep the present building until the new shell, front, collision and required service parts are ready. Swap them in one update. Cancelling before the swap changes nothing.
- **Late result.** Ignore any result whose revision is older than the current one, and release it once.
- **Failed load.** Try again after 2 s. After a second failure keep the old building, or the plain shell if there was none, and emit one `failed` event. Never leave a gap in the wall or an invisible solid. The streaming provider must still return a valid batch that keeps the old building. A rejected batch rolls back the whole area move, not only this store.
- **Failed start.** If `setup` rejects, the feature host stops every feature and the game does not start. `setup` therefore only registers the service and the provider. It loads store data afterwards, catches every error and reports `failed`.
- **Open and closed.** The hours owner sets the state. At closing, people inside can still leave. Reopening does not reset carts, damage or stock.
- **Doors blocked.** A person, a supplied cart or an object with a physics body stops the leaf. The other three banks keep working. If an exit bank is blocked, people leave through the entrance bank on that line, which also opens from inside.
- **Power cut.** The service circuit turns off signs and most lights. The door owner stops and brakes sliding leaves where they are. Its `sensor` stock has no hand grip, so nobody can push it open today. Ask `exterior-door-family` for a manual release that opens a powerless bank from inside. Until it exists, open all four banks before cutting their power, so nobody is trapped.
- **Garden gate closes with someone inside.** The gate stays free to open from inside until the compound is empty, then locks.
- **Season changes while loaded.** Change stock and gates when no player can see the compound, or at the next opening time. A saved fence break stays.
- **Spring compound blocked.** Try once each morning. After seven failed mornings omit it for that year and record the reason. Seven is chosen so one abandoned car does not leave the job retrying all season.
- **Vehicle hits the front.** A bollard, canopy pier, picket panel, pane and wall section each have their own body and material. One hit reports one contact with speed, point and part. Damage rules belong to the damage owner. A canopy bay falls only when its support is gone.
- **Lumber canopy too low.** A vehicle above 4.50 m touches the canopy edge and stops or breaks it by normal physics. Traffic routes refuse such vehicles.
- **Snow and rain.** The canopy, growing house and vestibule are sheltered. The open garden, walk and stalls receive the weather layer. The clear roof keeps rain out and does not hide the sky.
- **Mapped footprint is irregular.** Follow every mapped wall. Choose the front from a surveyed entrance first, then the edge facing the largest linked lot. Reject an equal choice instead of guessing.
- **Mapped lot has too few stalls.** Keep the real rows. Report the ratio. Do not add stalls.
- **Store crosses the city line.** Count it once, in the city that contains its main entrance. A centre may belong to both cities.
- **Unknown services at the back.** Show the wall, receiving door and paving. Do not invent dock doors.
- **Save.** Store only changes: revision, damage, division, gate state and moved carts through their owner. The plan is rebuilt from data. Damage is saved by `damage-model` against each part's stable key, so register the same keys after every load. `ctx.checkpoint()` saves nothing until the feature host is ready.

## Interfaces

Put code in `src/things/big-box-stores/`, Blender and planning tools in `tools/things/big-box-stores/`, and output in `public/assets/things/big-box-stores/`. The default export of `thing.ts` provides `setup(ctx)`, uses `ctx.signal`, and registers all release work with `ctx.onCleanup`.

### Service

`BigBoxStores` provides these calls.

- `planBox(record)` returns an immutable plan or a list of errors. A plan includes family, evidence, walls, front, doors, cart room, garden centre, canopy, yard, mounts and reserved areas.
- `planCentre(record)` returns joined walks, drives, stall positions, corral positions and links to box plans.
- `stage(planId, signal)` prepares a building and returns the streaming batch shape: `publish`, `rollback`, `snapshot` and `dispose`.
- `box(id)`, `centre(id)` and `forUnit(unitId)` return current snapshots or null.
- `apply(id, revision, patch)` changes tenancy, division, garden state, compound state or damage. It accepts only the next whole revision and otherwise returns `stale` or `gap`. An unknown ID or patch kind returns `unknown-store` or `unknown-patch` and changes nothing. For several changes, read the revision again before each one.
- `subscribe(listener)` reports `ready`, `changed`, `failed` and `removed`, each once for a revision. Catch each listener's error separately. Listeners only mark work, which runs in the next `update`, so a slow one cannot delay a change.
- `audit(city)` returns every candidate with its result, owner, evidence and missing data. It reads a manifest built offline from the classification's placement files, because the running `building-classification` service offers only `get(id)` and `inArea(key)` for loaded pages.

Stable IDs use the building ID, volume, part role and source edge. They never use a draw index.

### Dependencies and fallbacks

| Item | What this item sends or receives | Until it exists in code |
|---|---|---|
| `building-shell-generator` | Sends walls, deck, parapet and openings to `planShell`. Receives the shell through `stageShell`. | Use the same plan through the local Blender recipe and load the result with `GLTFLoader`. |
| `storefront-kit` | Sends the entrance block to `StorefrontKit.bind`, with two bank records on each line. | Draw the template locally with the existing batch materials. Bind the doors with `ExteriorDoors.bind(owner, revision, cuts, options)`, which returns `ready` and `release`. |
| `business-signage-family` | Sends one main mount, up to three secondary mounts and commissioned sizes to `bindFrontage`. | Use the present `Signs.sign` call. It draws a blank for any title missing from `public/assets/signs.json`, so first build tiles for the five default names with `tools/signage.mjs`. |
| `commercial-unit-tenancy` | Reads `building`, `branch`, trade, hours and public name. Garden centre and pickup are separate anchors. | Use the map name for T&T and Michaels and default names on the fixture. |
| `surface-parking-lots` | Sends centre stalls, islands, drives, corral reservations and yard edges. Receives accessible stalls and access rules. | Draw this item's own lines with `paint` from `src/streets-paint.ts`. `populate` in `src/stalls.ts` cannot take rows, because it reads only mapped `parking`. Mapped rows stay unchanged. |

`commercial-building-services` receives the back wall, roof patches, floor area, street line, homes and yard once its `plan` accepts them. `parking-lot-fixtures` receives corral positions, cart room rows and bollard clearance. Until it exists, draw a plain two-lane tube corral and a nested cart at this item's sizes. `cart` in `src/shops-portico.ts` is private and has fixed sizes, so copy its shape instead of calling it. The carts are fixed. Pushing them belongs to `push-wheeled-things`.

Register damageable parts with `damage-model` `registerPart`, using a known material profile, because an unknown one silently becomes masonry after a warning.

### Hooks for dependants

- `hardware-and-home-improvement-interiors` receives the clear floor, 5.40 m working height, garden aisles, lumber door and pickup door. The roof deck is at 7.62 − 1.10 = 6.52 m, and 1.12 m is chosen for the roof frame.
- `department-store-interiors` and `supermarket-and-grocer-interiors` receive the clear floor, door routes, cart room and receiving door.
- `costco-waterloo`, `fairview-park-mall`, `sportsworld-crossing`, `fairway-road-power-centre`, `the-boardwalk-kitchener` and `the-boardwalk-waterloo` send surveyed records to `planBox` or `planCentre`. They may replace any size, colour, front or layout. They keep ownership of their special parts.
- `king-north-northfield-power-centre` and `kitchener-shopping-plazas-north-and-east`, which includes the Laurentian Power Centre, use the same route.
- `store-deliveries-and-restocking` and `semi-trucks-and-trailers` read yard shape and dock links. `job-grocery-clerk` and `job-retail-clerk` read cart room and corral links.

Until an interior owner supplies a room, draw plain shelf units of 1.20 × 0.603 × 2.26 m on the full floor, with 2.40 m aisles, the door routes and plain ceiling lights. These are the sizes of the existing market shelves. `Room.shelf` itself needs a room built from a mapped layout, so it cannot fill a store with none. The front must show this real floor through the glass. Do not use a painted picture.

### Existing code to keep

`marketFront`, `marketGable`, `marketProps` and `cart` in `src/shops-portico.ts`, the T&T room in `src/shops-market.ts`, and its plan in `src/shops-west-plan.ts` stay. The T&T branch in `src/campus.ts` stays. So do `craftsExterior`, `craftsSite`, the store room and print files for Michaels, and `tests/west-crafts.test.mjs`. Their callers stay too: `src/shops-front.ts` and `src/campus.ts` for T&T, and `src/buildings.ts` and `src/west-perimeter.ts` for Michaels. `tests/shops.test.mjs` covers T&T. This item registers records for both and draws nothing over them.

T&T already has two outdoor rows of 17 fixed nested carts with collision, an inner glazed line 3.082 m behind its front and nine checkouts. Its record lists these as `existing`, so do not add a second cart room or vestibule. Both stores keep the old doors run by `Architecture.moveDoor`.

When a new box replaces a plain building, stop its old wall drawing, skyline range, door cuts and wall collision in the same update. Restore all of them on rollback. Keep layout IDs, map icons, phone entries, visit records and saved orders.

## Coverage

### The present map

I read the classified footprints and `campus.json` offline. The classification has 2,392 unique building IDs, of which one is in Kitchener. Its pages hold 2,841 rows because some buildings repeat across pages, so remove duplicates by ID before counting. These are the candidates of 1,000 m² or more that needed a decision.

| Building | Area, m² | Result |
|---|---:|---|
| 225058918, T&T | 3,502 | `kept`. The strip-plaza item counts it in its Westmount Place row. This item records its cart, lot and receiving data only. |
| 225058919, Michaels | 2,012 | `kept`. Its survey-based builder remains the owner. |
| 555850424, Waterloo Central Supermarket | 1,162 | `rejected-plaza`. It belongs to the Campus Court plaza. |
| 133938886, YouPackWeStore | 1,044 | `rejected-use`. It is storage. |
| 151955106, KW Granite Club | 2,995 | `rejected-use`. It is a curling club. |

T&T stays a negative dock example with one grade-level receiving door. Neither store has corral evidence in the data I read, so report `corral-unknown` and add none.

### Both cities

Join every retail footprint of 1,000 m² or more in Waterloo and Kitchener when the classification covers them. Give each exactly one result: `placed`, `kept`, `landmark`, `rejected` with a reason, or `awaiting-data`. The number of input IDs must equal the total of the results. Never place an invented store on an empty site.

| Centre | City | Record owner | Known places |
|---|---|---|---|
| Laurentian | Kitchener | `kitchener-shopping-plazas-north-and-east` | 245 Strasburg Road, 730 and 750 Ottawa Street South |
| Sportsworld Crossing | Kitchener | `sportsworld-crossing` | 50 Sportsworld Crossing Road |
| Fairway Road | Kitchener | `fairway-road-power-centre` | 385, 560, 589 and 655 Fairway Road South |
| The Boardwalk | Both | the two Boardwalk items | 100, 225, 345 and 405 The Boardwalk |
| King Street North | Waterloo | `king-north-northfield-power-centre` | 571, 600 and 620 King Street North |
| Erb Street West | Waterloo | `costco-waterloo` | 930 Erb Street West |

None of these six is in the present map data. Report all six as `awaiting-data`. The kit is ready for them, but the coverage is not complete until their footprints, lots and landmark owners are present.

## Art direction

The buildings are plain, and the material work must carry them. Use the approved brick `bay` from the art reference set as the side-by-side standard for joints, edge wear, reveals and glass. If it is not approved, show the bench calibration and mark the reference missing.

- Show panel joints 0.012 m wide, block courses, a metal cap on every parapet, and rain streaks below scuppers. Vary them from the building ID, so two stores do not have the same stains.
- Put scuffs from carts between 0.15 and 0.90 m high near the doors and corrals. Put tire marks and small dents near docks. Do not cover the whole wall in dirt.
- Keep the entrance bright inside in daylight. At night the vestibule floor, cart row and first shelves are visible through both glass lines. Two clean panes pass 0.6724 of the light, as the storefront kit states.
- Give glass, wall, pier, fence, canopy and door parts separate materials and simple solids.
- Avoid store-brand colours, logos, slogans and copied entrance shapes. Do not copy a real store's sign layout onto an invented name.

### Budgets

These ceilings are chosen from the dependency specs' limits. None has been measured, and neither have the 2 ms and 4 ms limits in the checks. Before milestone 1 draws a store, measure the empty fixture at P and W on Ralph and save the result as the baseline. The main walls, entrance top, parapet and lumber canopy fit inside the shell budget.

| Part of one store | Full | First reduction | Second reduction |
|---|---:|---:|---:|
| Shell, triangles / draws | 32,000 / 16 | 8,000 / 8 | 2,000 / 4 |
| Entrance, triangles / draws | 8,000 / 12 | 2,000 / 6 | 500 / 3 |
| Garden centre, triangles / draws | 9,000 / 6 | 2,200 / 4 | 400 / 2 |

The full fence has 116 / 0.125 = 928 pickets. At 8 triangles each they use 7,424. Rails use 20 × 3 × 8 = 480, piers use 21 × 12 = 252, and 700 remain for the growing house. The sum is 8,856, below 9,000.

The worst chosen view has one full store, two at the first reduction and six at the second. It has one garden centre at each level. The shell total is 32,000 + 16,000 + 12,000 = 60,000 triangles and 16 + 16 + 24 = 56 draws. Entrances add 8,000 + 4,000 + 3,000 = 15,000 triangles and 12 + 12 + 18 = 42 draws. Garden centres add 11,600 triangles and 12 draws. The limit for this item is **86,600 triangles and 110 draws**. Services, signs, carts, cars and lamps use their own budgets. Report shadow draws separately.

Use no private texture. The shared material arrays take 6.991 MB once in KTX2 as BC7 or ASTC 4 × 4. Uncompressed RGBA8 takes 27.962 MB. The extra texture cost for each store is 0 MB, so nine stores add 9 × 0 = 0 MB.

The level-of-detail service chooses reductions from measured error. A picket fence may use a simpler solid only when the two views match under the limit in check 14. A reduced level never removes an entrance, canopy, fence or opening.

## Milestones

```json
[
  {
    "title": "Supermarket box with a working vestibule",
    "goal": "Deliver the box planner, the supermarket family, both sliding door lines, the cart room, front walk and bollards on the fixture, the fixture adapter and check tool, and the preserved T&T and Michaels records."
  },
  {
    "title": "Four more store families and their outdoor parts",
    "goal": "Deliver home improvement, department, electronics and furniture stores with the garden centre, lumber canopy, pickup doors, sign mounts, truck yards and divided or vacant boxes."
  },
  {
    "title": "Power centre layout and cart corrals",
    "goal": "Deliver the centre planner, joined walks, stall field, ring drive, corral positions, spring compound and the landmark record hooks on a three-store fixture."
  },
  {
    "title": "Map coverage, damage and reduced detail",
    "goal": "Deliver streaming, late and failed load handling, saved damage, qualified reductions, performance limits and a complete result for every big-box candidate in both cities."
  }
]
```

## Acceptance checks

No check here has been run. Positions, times and counts were traced through the code and map data. The person who builds milestone 1 confirms the setup first.

### Common setup

Milestone 1 supplies `node tools/things/big-box-stores/check.mjs <milestone> <output folder>`. Use a new output folder outside the source. It writes capture-harness cases at 960 × 540 with seed 12345, sky `Clear`, and waits on the game, fonts, terrain, pose and `big-box-stores/ready`. The harness runs 60 ticks per second and sets the game's date only from the case's `when`:

- **D** is `2026-09-17T17:03:00-04:00`.
- **N** is `2026-09-17T23:00:00-04:00`. The fixture supplies its own hours and stays open at N unless a check closes it.

One case has one `when` and cannot reload the page. The harness also replaces `performance.now`. Timing and reload checks therefore run in an ordinary localhost page with `?qa`, where the tool calls the same fixture through a test handle. Recording cameras always use a 56° vertical field and never move the player.

**Fixture.** Register an adapter with `registerCapture('big-box-stores', …)`. It adds a test-only flat floor at height 200 m, with its origin at east 240, south 460. This point is inside the world limit of 1,300 m, and 200 m clears the tallest mapped roof, 87.7 m. No mapped building lies below the floor, which matters because the game enters rooms by east and south alone. The floor is 400 m wide and runs from `v = −145` to 110. The department store ends at `v = −99.2`, which leaves a 45.8 m yard.

A store's front faces south. In these checks `u` is measured from the middle of the front, so world position is `(240 + u, 200 + h, 460 + v)`. For the supermarket this is also the middle of the entrance. Yaw 0 faces the front.

`prepare` follows the reversible test bay in `src/things/exterior-door-family/qa.ts`. It swaps the player's wall list, overrides `height`, `roof`, `wet` and `swimmable`, adds floor and store bodies, hides the terrain, buildings, grass, residents and traffic, and moves the player to the same east and south on the floor. `dispose` restores all of these. The fixture exists only on localhost with `?qa`. A reload removes it, so prepare it again with the same IDs.

| View | Player pose or camera | Target |
|---|---|---|
| P, normal player view | feet at (242.25, 200, 472.00), yaw 0, pitch −0.08 | Normal chase camera |
| W, wide view | eye (180, 222, 535) | (240, 203, 450) |
| T, T&T player view | feet at east 325.869, south 848.530 on the ground, yaw 0.6770 | Normal chase camera |
| M, Michaels player view | feet at east 419.084, south 1029.758 on the ground, yaw −0.8892 | Normal chase camera |

P is centred between the bollards at `u = 1.50` and 3.00. T is 14 m straight out from the mapped T&T entrance at east 317.097, south 837.618. The outward direction is (0.6265, 0.7795), and the yaw is atan2(0.6265, 0.7795) = 0.6770. M is 6 m out from the Michaels front, because 14 m out stands in a mapped parking stall.

### Milestone 1

1. **Milestone 1, normal player view.** Stage the supermarket at P, at D and N. The entrance top is at 8.40 m and the main wall at 6.60 m, a difference of 1.80 m. The entrance bank is ahead, with its centre 2.60 − 2.25 = 0.35 m to the right of the player. The exit bank is to its left. The cart room starts at `u = 6.00`. At N the vestibule floor and first shelf row are visible through both door lines.
2. **Milestone 1, wide view.** From W at D, count eight 7.75 m wall bays with the entrance block inside the middle two, two windows on the left, two canopy piers and nine bollards. From a second eye at (240, 222, 370), looking at (240, 206, 455), the raised block has closed sides and a closed back. The roof deck is 1.10 m below the main wall top. The bounds are 62.0 m wide and 56.0 m deep, plus the 1.20 m entrance step.
3. **Milestone 1, timed entry and blocked door.** Start at P. Hold `KeyW` from 1.0 s to 9.96 s. The walk is 17.0 m to `v = −5.00`, so it takes 17 / 1.93 + 0.15 = 8.96 s, allowing for the 0.30 s start. The player crosses both lines without touching a leaf. The outer bank starts to open at 1.0 + 10 / 1.93 + 0.15 = 6.33 s and the inner bank at 1.0 + 13 / 1.93 + 0.15 = 7.89 s, each within 0.10 s. The player is then 2.00 m from the line. Repeat, and place a 0.637 m wide test cart with a body beside a closing outer leaf after the player has passed. The leaf reopens and never passes through the cart. A test pair 1.274 m wide passes through the open bank, and a 2.01 m block does not. From outside, neither exit bank opens. From inside, both do.
4. **Milestone 1, plan limits.** Plan footprints of 999.9 and 1,000.0 m². Expect `too-small` and a valid plan. Plan fronts 14.99 and 15.00 m wide. Expect `front-too-narrow` and an entrance block with 1.50 m at both ends. A right side of 14.99 m mirrors the cart room. With both sides at 14.99 m, expect `cart-room-omitted`. Plan 70.0 and 69.9 percent main tenant shares and expect pass and reject.
5. **Milestone 1, existing stores.** Capture T and M at D and N with this item off and on. Every pixel must match exactly, because this item draws nothing there. Records show `kept`, T&T has no dock door, and both show `corral-unknown`. `tests/west-crafts.test.mjs` gives the same result as before.
6. **Milestone 1, performance.** In the ordinary page on Ralph, at P and W, warm five frames, then record 20 pairs with the store shown and hidden. Time `walk.render()` plus a one-pixel read with `performance.now`. Sort the differences. Allow at most 2 ms at rank 10 and 4 ms at rank 19. Read `walk.info().calls` and `.triangles` directly after rendering. The shell and entrance add at most 32,000 + 8,000 = 40,000 triangles and 16 + 12 = 28 colour draws. This is the limit for one full store without a garden centre.

### Milestone 2

7. **Milestone 2, normal player view of each family.** Stage each new family at the fixture origin with the player 12 m in front of its entrance bank, at D and N. Entrance tops are 10.36, 9.00, 9.60 and 8.20 m in table order. Compare the four images. Material, bay rhythm, glass and outline all differ. The sign text matches the plan, fits within 11.00 m, and has at least 0.55 m clear above and below.
8. **Milestone 2, wide garden and lumber view.** Stage home improvement with its front centre at `u = 0`. Use an eye at (140, 225, 530), looking at (200, 202, 435). The garden runs from `u = −88` to −60, because −60 − 28 = −88. The exported plan has 20 fence bays and 21 piers, and the visible front and left sides match it. The store wall shows through the pickets. Then use an eye at (315, 206, 495), looking at (288, 203, 460). The lumber canopy is 24.0 m wide, ends at `u = 60` and is 4.50 m clear.
9. **Milestone 2, garden year and closing.** Put the player inside the garden. Use one case for each date in 2026, at noon: 14 April, 15 April and 31 October at `-04:00`, and 1 November, 15 November and 25 December at `-05:00`. Expect locked, open, open, locked, open for trees and locked. On 31 October close the fixture's store hours at 2 s with the player inside. The gate still opens from inside. Walk out by 12 s. The gate locks after the player clears it. No date change removes a broken fence panel.
10. **Milestone 2, back and divided box.** Call this item's `dockPlan` for all five families with enough clear wall. Expect 2, 5, 5, 2 and 1 dock doors, each grade-level with `pit-required`. A yard of 40.9 m gives a straight-truck yard and 41.0 m gives a semi-trailer yard. At 17.9 m expect one receiving door. In the default view P, divide the department store into two 55.0 m fronts, then ask for five units. Two entrances appear. The five-unit request is rejected and the first division stays. Make one unit vacant. Its letters go, and its neighbour does not change.

### Milestone 3

11. **Milestone 3, normal player view in the lot.** Stage the test centre with home improvement from `u = −150` to −30, supermarket from 0 to 62, and electronics from 62 to 120. The 289 m stall field runs from `u = −169` to 120. Put the player in the aisle of module 11 at (266.5, 200, 510), yaw 0. The supermarket entrance is centred at `u = 31`, 4.5 m to the right. People can follow the front walk to both neighbours. The wall between supermarket and electronics is closed, with a 6.60 − 6.40 = 0.20 m step at the top.
12. **Milestone 3, wide count.** Use an eye at (216, 370, 650), looking at (216, 200, 480). Expect 17 modules, 612 positions, 15 corrals and 597 car stalls. Modules 4 and 12 have no corral. Export the positions and measure every stall. The greatest distance to a corral is 30.0 m, within 0.1 m, and none exceeds 35 m. Every aisle is at least 6.00 m. Corrals do not overlap a car, crossing or island.
13. **Milestone 3, compound conflict and cart limits.** Request the supermarket's 12-stall spring compound with one parked test car in its area. It waits, and the car keeps its exact position. Use a case dated 24 April 2026 at 07:00, `-04:00`. Remove the car and advance one day with the `game-clock` service's `skip`, using a new request ID each time. Another feature may interrupt a skip, so repeat until the receipt says `complete` at the target time. The compound appears and takes 181.5 m². In a second run block it, skip seven mornings one at a time and expect one omission record. Fit seven carts in one corral lane. Six fit and the seventh is refused.

    Then walk from the home improvement entrance at `u = −108` to the electronics entrance at `u = 79.4`. A straight line would cross the lumber lane, so follow these `(u, v)` points: (−108, 3.2), (−58, 3.2), (−55, −0.3), (−29, −0.3), (−26, 3.2), (79.4, 3.2). The length is 50 + 4.61 + 26 + 4.61 + 105.4 = 190.6 m, or about 99 s at 1.93 m/s. The player does not enter a stall. Run the timing method from check 6 on this lot. This item's own layout objects add no more than 2 ms at rank 10.

### Milestone 4

14. **Milestone 4, reduced detail against full detail.** Capture P, W and the garden view at D and N. Force full detail with the `level-of-detail` service's `full`, then use the automatic level, then each qualified reduction through a test force in the fixture. Every channel of every pixel may differ by at most 2 of 255, and the outline must be the same. At least one view must use a real reduction. Remove one fence panel and repeat. Then raise one channel by 3 as a control, and the test must fail.
15. **Milestone 4, late and failed loads.** At P, request the supermarket at 1 s and hold its result. Cancel at 2 s and request electronics at 3 s. Deliver the old result at 4 s. Only electronics may appear. In a second run fail both attempts. The fixture stages a plain shell first as the original building. Expect one `failed` event, that shell, its solids and no open hole. The streaming move still completes and other features keep running. Rollback restores doors, skyline drawing and collision together.
16. **Milestone 4, player damage view.** At P, strike one bollard, one outer pane and one canopy pier at 2, 4 and 6 s. No damage test tool exists, so the check tool sends each hit through the `damage-model` service. Each hit reports one contact and changes only its named part. The other pier still holds its half of the canopy. Stage home improvement and break one garden picket panel at 8 s. In the ordinary page call `walk.things.flush()`, reload, prepare the same fixture IDs and compare. All four changes remain, and no old solid blocks the player or camera. Repeat with the second avatar body.
17. **Milestone 4, both-city coverage.** Audit the stored 13 December map. The five buildings in the present-map table have the listed results. All six named centres show `awaiting-data`. For each city, input IDs equal the sum of result IDs with no duplicate owner. Add one test box across the city line with its door 1 m inside Kitchener. Kitchener counts it once. When a new map contains a named centre, capture one player view and one wide view with its landmark owner before calling that centre complete.
18. **Milestone 4, worst view.** Stage nine stores and three garden centres in the combination used for the budget. From the wide camera in check 12, this item with its shells and entrances uses at most 86,600 triangles and 110 colour draws. It adds no private texture. Repeat 20 timing pairs and allow at most 2 ms at rank 10 and 4 ms at rank 19. Run the performance budget check on Ralph and label the result provisional, because certification needs a MacBook Air and a Pixel 7. Report those two devices as missing results, not passes.

## Out of scope

- Fairview Park Mall, Conestoga Mall and the named centres as finished places. Their landmark items own them.
- Plaza rows with shared walls, restaurant pads, gas bars and dealerships.
- Shop floors, stock, checkouts, garden plants and department layouts.
- Dock equipment, roof units, grease bins and service-lane paving.
- Stall access rules, accessible stall design, lot lamps, snow piles, pylon signs and road markings.
- Loose carts, the finished corral asset and cart pushing. This item supplies positions and a plain temporary corral.
- Trucks, deliveries, forklifts, shopping behaviour, staff, prices and opening hours.
- Survey work for city-edge footprints that are missing from the map.
