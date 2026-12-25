# Hardware, paint and home improvement stores

## Summary

This item fits out the shops where people in Waterloo and Kitchener buy screws, keys, paint, lumber and plants. A small hardware store has walls of labelled drawers and a counter where keys are copied. A paint shop has a chip wall, a tint machine and a loud shaker. A home improvement store has steel pallet racks, a lumber zone with a saw, aisles that staff close for lift work, and a garden centre. A copied key carries the original's lock record, a tinted can holds the colour poured into it, and a cut sheet becomes smaller sheets. The map data has 27 real shop rows in the two cities, not 43, all outside today's playable map. This item is therefore proved on test stores and switches on as the map grows.

## References

Unless a line says otherwise, I read these as search summaries on 24 December 2026. Take the facts each line gives. I timed no footage. I found no local floor plan or interior photograph, so every local layout is inferred.

- [Pallet display guide](https://leader-display.com/home-depot-pallet-display-requirements-guide/), third party, fetched: 40 × 48 in pallets and a 2,500 lb floor load.
- [Rack uprights](https://arkerwarehouse.com/standard-upright-sizes/) and [rack dimensions](http://okeracking.com/pallet-racking-dimensions-what-you-need-to-know/): frames commonly 42 in deep, main aisles 10 to 14 ft.
- [Ilco 045 key machine](https://clksupplies.com/products/ilco-045-hd-performance-series-manual-key-machine) and its [second listing](https://www.key4.com/ilco-silca-speed-045-manual-key-duplicator-machine-120v): 400 W × 460 D × 250 H mm, 14 kg, cutter at 1,350 rpm, paired clamps, sideways carriage.
- [How long a key copy takes](https://mixedkreations.com/how-long-does-it-take-to-copy-keys/) and [a hardware store's key page](https://www.lowcountryace.com/2025/06/18/hardware-store-copy-keys/): cutting takes 30 s at least, and a visit 2 to 6 minutes.
- [AccuTinter 1600](https://recycledgoods.com/fluid-management-accutinter-1600hs-paint-dispenser-4-channel/) and the [maker's page](https://fluidman.com/products/at1600-hs-automatic-paint-dispenser/): 35 W × 24 D × 48 H in, 12 or 16 canisters, 64 fl oz a minute.
- [Red Devil 5400 shaker](https://theequipmenthub.com/product/red-devil-5400-twin-arm-paint-shaker-mixer/): 36 W × 20 D × 27 H in, one exposed can on each of two arms, a timer.
- [Safety Speed C4 panel saw](https://www.normanmachinetool.com/product/safety-speed-c4-vertical-panel-saw/): 60 W × 11 D × 70 H in, crosscuts 50 in, leaning frame, two guide tubes and sliding saw.
- [60-drawer fastener cabinet](https://nutsandbolts.com/products/60-drawer-unit-with-base-gray): 34 W × 12.25 D × 47.31 H in with its base.
- [Lumber sizes](https://www.woodshopmath.com/reference/lumber-sizes-mm). A 2 × 4 measures 38 × 89 mm.
- [Falling stock in warehouse stores](https://www.sfgate.com/news/article/warehouse-stores-injuries-increase-practice-of-3303258.php) and [OSHA advice](https://www.osha.gov/warehousing/hazards-solutions): wrapped overhead pallets and lift work at night.
- [Staff forum copy of a lift procedure](https://www.tapatalk.com/groups/theorangebloodbank/lift-truck-safety-sop-t2065.html), low authority: the work aisle and the one behind it are both barred, with a spotter.
- Local pages: [Swanson's](https://www.homehardware.ca/en/store/17049) cuts keys, matches paint and sells lumber and propane. [Ontario Seed Company](https://www.oscseeds.com/resources/faq/) sells seeds and hardware, [Lee Valley](https://www.leevalley.com/en-ca/storelocations/waterloo) is a tool showroom and [RONA+](https://www.rona.ca/en/store/82889) a large store. Take services, never logos or packaging.

## Player experience

I walk into a small hardware store and the clerk looks up. One wall is all grey drawers, each with a real screw glued to its front. I press E and a drawer slides out. I press E again and take a paper bag of ten.

At the counter I hand over a key. The clerk picks a blank off the board, clamps both keys and pushes the carriage across. It screams for twenty seconds and throws brass dust. Now I have two keys that open the same door, even if that door is someone else's.

In the paint shop I put a chip from the wall on the counter. Thin lines of black and yellow fall into a white can. The shaker hammers so hard that the counter hums. The clerk dabs the lid, and the dab matches my chip.

In the big store, wrapped pallets sit two levels above my head. A gate closes ahead of me, a worker with a flag waves people out, and a lift reverses in with a load. If I duck past the gate the lift stops and she shouts at me. At the lumber end I take a board from a stack while somebody saws a sheet in half. In May the garden centre is full of flowers, and in December of cut trees.

It can go wrong. A car comes through the front and a rack folds, dropping pallets. A dropped can leaves a coloured pool, and I leave coloured footprints. A bad version has painted-on drawers, a menu instead of a machine and pallets that never fall.

## Behaviour and numbers

Distances are in metres and prices are Canadian. A value called chosen has no source beyond the reason given with it.

### Which store gets which programme

`programme(facts)` reads the trade, evidence and net sales area `S` in m² from the room plan. When only a footprint is known, use 0.75 of it, chosen to allow for walls, stock and staff.

| Programme | Used for | Main parts |
|---|---|---|
| `hardware` | Small and mid-size hardware stores | Drawers, tool hooks, key counter, one tint station from 150 m² |
| `tools` | Tool showrooms and surplus tool stores | Showcases, tool walls, floor pads, a drawer wall, no tint |
| `paint` | Paint shops | Chip wall, tint, shakers, sundries |
| `box` | Home improvement stores from 5,000 m² gross | All of the above, racks, lumber, saw, garden |
| `trade` | Plumbing, hose and window counters | One long counter, two displays, a closed stock room |

The 5,000 m² limit is chosen to match [big-box stores](big-box-stores.md). A `hardware` store with evidence of lumber also gets the lumber rack and saw. A store under 40 m² gets drawers, a key counter and wall hooks only, because one gondola needs 3.30 × 4.20 m of room.

These counts are chosen to scale with floor area. Real evidence replaces them. Each `hardware` store has one key station, and each tint station has one shaker.

| Part | Rule | S = 40 | S = 300 | S = 1,200 |
|---|---|---:|---:|---:|
| Fastener cabinets, `hardware` | clamp(floor(S / 60), 2, 10) | 2 | 5 | 10 |
| Double gondolas, `hardware` | min(floor(0.12 S), 60) | 4 | 36 | 60 |
| Tint stations, `hardware` | 1 when S ≥ 150 | 0 | 1 | 1 |
| Tint stations, `paint` | 1, then 2 when S ≥ 250 | 1 | 2 | 2 |
| Chip wall width, `paint` | clamp(0.02 S, 1.8, 7.2) | 1.8 | 6.0 | 7.2 |

One gondola with its aisle needs 1.80 × (0.90 + 1.20) = 3.78 m², so 36 take 45 percent of a 300 m² floor. If fewer fit, drop gondolas first, then chip wall, then cabinets, and record each omission. Never narrow a route.

### Fastener drawers

A cabinet is 0.864 W × 0.311 D × 1.202 H with 60 drawers in 6 columns and 10 rows. Each front is chosen as 0.128 × 0.096 m, on a base 0.20 m high. The lowest drawer centre is at 0.248 m and the top one at 0.248 + 9 × 0.096 = 1.112 m. People crouch for the rows out of a standing reach.

Each front has a real sample, a size line and a price tag. A drawer holds up to 40 paper bags of one line, each a chosen 10 pieces.

1. E at a drawer front pulls it 0.22 m in 0.40 s.
2. E at the open drawer takes one bag, with contact at 0.35 s and the bag in hand at 0.60 s. It stays unpaid stock until the till.
3. E on the front edge of an open drawer pushes it shut in 0.35 s. Walking away leaves it open. Staff close open drawers on their next round.

These values are chosen to feel like a light steel drawer. An open drawer is solid. A body that walks into it pushes it shut. A hit can break it out and spill its bags.

### Key counter

The counter is 1.80 × 0.75 m, with 1.20 m in front and 0.90 m behind, from the shop layout rules. A chosen blank board 1.20 × 1.20 m hangs behind it, on the wall or on a panel 2.00 m wide and 2.40 m high, with 12 × 10 = 120 hooks at 0.10 m centres. Each hook holds up to 20 blanks. The machine stands at the clerk's right, with its cutter in the customer's view.

The customer presses E at the counter with the key held. The clerk's step times are chosen to stay near the 30 s source minimum.

| Step | Time | What moves |
|---|---:|---|
| Match a blank | 4.0 s | Clerk turns and takes one blank from its hook |
| Clamp both keys | 5.0 s | Two clamps close at 88.9 mm centres |
| Cut | 20.0 s | Cutter spins, carriage crosses 35 mm in two passes |
| Brush and check | 4.0 s | Cutter stops, wire wheel turns, keys held together |
| Hand back | 3.0 s | Original first, then the copy |

The total is 36.0 s. The carriage moves at 2 × 35 / 20 = 3.5 mm/s. The blank is used when the cut starts. The copy exists only when the cut ends.

The copy takes the original's cuts and lock version. It adds one depth error for the whole key. A trained clerk makes 0.00 to 0.05 mm, chosen as harmless. A copy of a copy adds its errors together. From 0.20 mm the copy turns only after a 0.50 s wiggle, and from 0.30 mm it does not turn. These limits are chosen so three careless generations still work and the fourth, 4 × 0.05 = 0.20 mm, sticks.

Inventory issues the copy as a `key` unit, 60 × 25 × 5 mm and 20 g, whose `credentials` repeat the original's lock, version and uses. That record has no place for a depth error, so save the error here by unit ID, as a whole number of hundredths of a millimetre. Inventory `access` decides the right to turn. `turn(unit)` here returns `turns`, `sticks` or `stuck`, and the door owner must ask for both. No room or house key exists in the code today, and no door reads `turn`. Until property access is built, only the test lock does. A hand holds one key, so the customer needs the other hand empty. Otherwise the copy waits on the counter.

The clerk does not ask who owns an ordinary key. The clerk refuses a restricted key, a car key with a chip, a card or a fob, because no blank fits. Lock ownership, consent and blame stay with [property access](property-access-and-keys.md).

### Paint: chip, tint and shake

The chip wall uses original colour names, never a real maker's. It has 144 chips on 24 strips of six, chosen to cover house colours without repeating. A strip is free to take. Light the wall at 4,000 K, chosen as neutral.

The tint machine is 0.889 W × 0.610 D × 1.219 H with 12 canisters. It pours 64 fl oz a minute, which is 64 × 29.574 / 60 = 31.5 mL/s. A recipe is a base can and up to three colourants. They pour one after another, with a chosen 1.0 s turn between nozzles.

`pour time = total mL / 31.5 + 1.0 × (colourants − 1)`

- No colourant: 0 s, and the can goes straight to the shaker.
- A pale colour with 6 mL of one colourant: 0.19 s. Slow the nozzle so flow lasts at least 0.50 s.
- The deepest colour with 118 mL of three: 3.75 + 2.0 = 5.75 s.

A 3.78 L can takes at most 118 mL. This is chosen to equal 4 fl oz, and deep bases are filled that much lower. A canister holds a chosen 2,500 mL, so it covers floor(2,500 / 118) = 21 cans at the limit. Below 118 mL a low lamp lights and staff refill it.

The can's colour comes from what was poured, not from the order. Each colourant and base has an absorption ratio `Q` per colour channel. For each channel add the base ratio to `mL × strength`, then find the linear brightness with the Kubelka–Munk form:

`R = 1 + Q − sqrt(Q² + 2Q)`

A white base with Q = 0.01 gives 1.01 − sqrt(0.0201) = 0.868. Adding 118 mL of black at a chosen strength of 0.02 per mL gives Q = 2.37 and R = 3.37 − sqrt(10.357) = 0.152. Q never falls below 0.001, so R stays between 0 and 1. Colour each chip from its own recipe with the same formula. A wrong pour gives a visibly wrong colour that the player can still buy.

The shaker is 0.914 W × 0.508 D × 0.686 H. A person clamps the can in 3.0 s, shuts the guard and starts it. It runs 60 s, chosen as short enough to wait for, because game time runs at real speed. The can moves 60 mm at 6 Hz, chosen to look violent without blurring. The mix fraction is `min(1, run / 60)`. Paint below 1 shows streaks that fade as the fraction rises. Opening the guard stops the arm within 0.30 s.

An order takes a chosen 5 s of set-up, up to 5.75 s of pour, 3 s to clamp, 60 s to shake and 6 s to dab and hand over, at most 79.75 s. A second order can use the free arm or the tint machine meanwhile.

### Pallet racks

The box shell gives a 5.40 m working height. One rack bay has:

- Frames 1.067 m deep and 4.88 m high, with 0.076 m posts.
- Beams 2.44 m long between posts, so bays repeat every 2.516 m. A run of 11 bays is 11 × 2.516 + 0.076 = 27.752 m.
- Selling decks at 0.15, 0.75 and 1.35 m. Customers use only these.
- Storage beams with tops at 2.40 and 3.80 m, each 0.13 m deep.

The heights and beam length are chosen so two pallets fit side by side and two stored levels clear the roof. A pallet is 1.016 × 1.219 m, so two leave three gaps of 0.136 m, and each sticks out 0.076 m past both sides of the frame. Pallet and load are at most 1.15 m high. The first stored load ends at 3.55 m, below the next beam at 3.67 m, and the second at 4.95 m.

A double run has two frames and a 0.305 m gap between them, so it is 2 × 1.067 + 0.305 = 2.439 m deep. Aisles are 3.10 m between frames and 3.10 − 2 × 0.076 = 2.948 m between stored pallets. This is just under the source's 10 ft, chosen so 16 runs fit.

Overhead pallets are wrapped back stock of the goods below. A position is filled when a stable hash is below 0.85, chosen so gaps show. The plan refuses a pallet over a chosen 900 kg, which is below the source's 1,134 kg floor limit.

### The home improvement floor

Use the frame from big-box stores: `u` to the right and `v` out from the front, with `u = 0` in the middle. Inside walls are taken as 0.30 m thick, so the floor runs from `u = −59.7` to 59.7. The front wall is at `v = −1.20` and the back at −85.20.

| Band | v from | v to |
|---|---:|---:|
| Front: entrance, tills, desk, cart room | −1.200 | −13.200 |
| Front racks, 11 bays | −13.200 | −40.952 |
| Centre cross aisle, 3.600 m | −40.952 | −44.552 |
| Rear racks, 11 bays | −44.552 | −72.304 |
| Rear cross aisle | −72.304 | −76.200 |
| Receiving, behind a wall | −76.200 | −85.200 |

Leave a 3.60 m aisle on the garden side. Double run `i`, from 0 to 15, starts at `u = −56.1 + 5.539 i`. Run 15 ends at −56.1 + 83.085 + 2.439 = 29.424.

For another size, the number of runs is `floor((W-34.476+3.10)/5.539+0.001)`, where 34.476 is the lumber zone's 30.276, the garden aisle and the walls. W = 120 gives 16 exactly, so the 0.001 guards against rounding. W = 94 gives 11.3, or 11. Bays in each block are `floor(((D-28.2)/2-0.076)/2.516)`. D = 84 gives 11.06, or 11. Below four runs or four bays, use the `hardware` programme with a lumber rack.

**Low field.** In the front block, run positions 4 to 9 have no pallet racks, so someone at the entrance, `u = −18`, can see across the store. They cover `u = −33.944` to −3.810. In another size, use `min(6, floor(0.4 × runs))` positions nearest the entrance.

Fit ten rows of double gondolas with nine aisles of (30.134 − 10 × 0.90) / 9 = 2.348 m. A full row has 15 units and two end caps, 15 × 1.80 + 2 × 0.30 = 27.60 m long. Three rows at each side have only ten units and are 18.60 m long. This frees two places behind them, each 3 × 0.90 + 2 × 2.348 = 7.396 m wide and 27.752 − 18.60 = 9.152 m deep. The left one is the paint centre and the right one the key and fastener centre. The field has 10 × 15 − 6 × 5 = 120 gondolas.

Pallet racks fill the other 10 front positions and all 16 rear ones. That is 26 double runs, 26 × 2 × 11 = 572 bays and 572 × 2 × 2 = 2,288 upper pallet positions, of which about 1,945 are full.

**Front band.** Keep the way in, `u = −17.4` to −13.4, clear to the first aisle. Ask Checkouts to place tills between `u = −50` and −22 and `v = −6.0` and −10.4, on the way to the exit bank at `u = −20.6`. Put returns and pickup at one desk on the right, reached from the pickup door.

### Lumber and the saw

The lumber zone lies right of run 15 and lines up with the canopy.

| Part | u from | u to |
|---|---:|---:|
| Aisle, 4.600 wide | 29.424 | 34.024 |
| Double rack 1 | 34.024 | 36.764 |
| Aisle | 36.764 | 41.364 |
| Double rack 2 | 41.364 | 44.104 |
| Aisle | 44.104 | 48.704 |
| Double rack 3 | 48.704 | 51.444 |
| Loading aisle | 51.444 | 58.330 |
| Single wall rack | 58.330 | 59.700 |

The aisles are chosen to exceed the 14 ft (4.27 m) source limit, so people can turn long boards. A double cantilever rack is a 0.30 m column with a 1.22 m arm on each side. A bay is 5.10 m long, chosen to hold a 4.88 m board. Five bays take 25.5 m of each 27.752 m block. Three double racks and one single give 7 sides × 5 bays × 2 blocks = 70 bay sides. Arms are at chosen heights of 0.15, 1.10, 2.05 and 3.40 m. Customers take from the lowest two. The upper two hold strapped bundles.

Ask the shell for its lumber door centred at `u = 54.887`, the middle of the loading aisle. If the shell puts it elsewhere, keep a clear 4.27 m lane from the door to the loading aisle and drop the racks in the way.

Boards are 38 × 89 mm and 38 × 140 mm in lengths of 2.44, 3.05, 3.66 and 4.88 m. Sheets are 1.22 × 2.44 m. E takes the top board with two hands. A 2.44 m board at a chosen 450 kg/m³, typical of dry softwood, weighs 0.038 × 0.089 × 2.44 × 450 = 3.71 kg. Inventory refuses anything over 1.20 m in the hands today. The [tools spec](tools-and-yard-equipment.md) plans `carrier:'long'`, up to 3.70 m and 16 kg. Give the boards that carrier. Until it is built, E on a board says "Needs a cart" and moves nothing. A longer board, a full sheet or a 1.2185 × 1.22 m half sheet needs a flat cart. Without carts, staff hold cut pieces at the saw as paid goods.

The panel saw stands in the centre cross aisle end of the lumber zone, against the end of rack 1. It is 1.524 W × 0.279 D × 1.778 H and leans back 10 degrees, chosen so a sheet rests by itself. Leave 2.60 m clear on both sides for a sheet and 1.50 m in front, with a yellow line at 1.20 m. The leaning saw is 0.279 + 1.778 × sin 10° = 0.588 m deep, so it needs 2.088 m. Push rack 1's five front bays toward the front wall. The spare 27.752 − 25.5 = 2.252 m then holds the saw, and the cross aisle keeps its 3.60 m. In another size, remove the nearest bay if the aisle would fall below 1.80 m. Staff run the saw.

1. The customer gives a width in steps of 10 mm, from 300 mm, chosen to keep hands away from the blade.
2. Loading takes a chosen 6.0 s and the blade reaches speed in 1.0 s.
3. The saw comes down at a chosen 0.25 m/s. A 1.22 m cut takes 1.22 / 0.25 = 4.88 s.
4. The blade stops in a chosen 3.0 s, then the pieces come off.

The blade removes a chosen 3 mm. A 2.440 m sheet cut in the middle, with the exact-half option, gives two pieces of (2.440 − 0.003) / 2 = 1.2185 m. The last piece must also be at least 300 mm, so the largest first cut is 2.440 − 0.003 − 0.300 = 2.137 m, or 2.130 m on the 10 mm steps. The first two cuts on a purchase are free and later ones cost $1, chosen to discourage using the store as a workshop. Cut goods cannot be returned.

### Closing an aisle for lift work

To move an upper pallet, staff bar two aisles in that block: the one the lift stands in and the one behind the rack, because goods can fall out the far side. If the rack backs onto the low field, bar the aisle beside it.

1. **Asked.** The restocking owner asks for one pallet position. Refuse if the aisle is the only route to an exit, another closure in that block is active, or no spotter is free.
2. **Clearing.** A spotter stands at the open end of the second aisle. Gates 1.00 m high slide across both ends of both aisles in 1.5 s each, leaving the last one open until the aisles are empty. Customers get up to 45 s to leave, chosen as about three times the 14.4 s walk along the aisle at 1.93 m/s.
3. **Closed.** Both aisles are empty and all gates are shut. Only now may the lift enter.
4. **Moving.** The lift owner moves the pallet.
5. **Checking.** The load is down, the lift has left, and nothing loose lies in either aisle. This takes at least a chosen 5.0 s.
6. **Open.** Gates slide back.

If the aisles are not empty after 45 s, cancel and try again no sooner than 10 minutes later. If anyone crosses a gate during step 3 or 4, the spotter calls out and the lift stops within 0.50 s, holding its load. Anyone can climb or push the gates, so nobody is locked in.

Do routine lift work from 21:00 to 06:00, chosen from the night-work advice. By day, allow it only when the selling shelf is empty, and never from 10:00 to 18:00 on a weekend.

### Garden centre

The shell supplies a 28.0 × 60.0 m fenced yard at `u = −88` to −60, `v = −1.2` to −61.2, and a growing house of 12.0 × 24.0 m in its front corner by the store.

**Growing house.** Three bench rows run from front to back: one 0.90 m wide on the store wall and two 1.50 m wide, with three aisles of (12.0 − 3.90) / 3 = 2.70 m. Each row has eight 2.40 m benches, with 2.40 m free at each end. Bench tops are at a chosen 0.75 m. Leave out any wall bench that overlaps the shop doors.

A tray is a chosen 0.54 × 0.28 m. A wide bench takes 4 × 5 = 20 and a wall bench 4 × 3 = 12. The full house shows 16 × 20 + 8 × 12 = 416 trays.

**Bagged goods.** Soil, mulch and stone stand on floor pallets in the 16 m strip beside the fence. From the fence the widths are 0.50 clear, 1.22 single, 3.00 aisle, 2.44 double, 3.00 aisle, 2.44 double and 3.40 aisle. Five lines run from `v = −16.2` to −55.3. At 1.15 m spacing each holds 34 pallets, or 170 in all. Stacks are at most 1.20 m high.

**Shrubs and young trees.** Behind the house stand eight blocks of pots, each 3.0 × 6.0 m, in two columns. Lanes are 2.40 m, with a 1.20 m staff lane by the store wall. That fills 12.0 m across and 4 × 6.0 + 5 × 2.4 = 36.0 m of depth. At 0.45 m spacing a block holds 6 × 13 = 78 pots, or 624 in all.

**Front 15 m.** In spring this has bedding tables. From 15 November to 24 December it has three cut-tree rails, each 10 m long and used from both sides. At 0.80 m spacing that is 3 × 2 × floor(10 / 0.80) = 72 trees.

| Dates | House benches | Pots | Bagged goods | Front |
|---|---|---|---|---|
| 15 April to 14 May | Pansies, herbs and other hardy trays | Bare or budding | Full | Hardy tables |
| 15 May to 30 June | Full bedding and vegetables | In leaf | Full | Bedding tables |
| 1 July to 31 August | Half full, marked down | In leaf | Half | Patio pots |
| 1 September to 31 October | Mums and pumpkins | Autumn colour | Half | Pumpkins |
| 1 to 14 November | Empty | Empty | Covered | Empty |
| 15 November to 24 December | Empty | Empty | Covered | Cut trees |
| 25 December to 14 April | Empty | Empty | Covered | Empty |

Open-season dates are chosen from the local frost pattern. Staff water plants at opening. Trays that miss two waterings wilt and are thrown out. At 0 °C or below on an open day, staff put cloth over the hardy tables.

### Storms and seasons at the front

Each `hardware` and `box` store keeps one front display for the season: shovels, salt and scrapers from 1 November to 31 March, and hoses, fans and garden tools from 1 April to 31 October. It shows exactly the count the stock owner gives, so shovels vanish one by one before a storm. At zero the price tag stays and a "SOLD OUT" card appears.

### Breaking and spilling

All damage goes through [the damage model](damage-model.md). It grades a hit in damage points (DP), not impulse: `min(200, floor(min(40, speed) × sqrt(min(4000, mass) / 60)))`, or 0 below 0.75 m/s. A steel part loses only a quarter of the DP from its 100 condition points, so one hit can never break it.

- **Drawer or small rack.** Use the planned 12 N·s tray joint and 40 N·s frame joint from [retail shelving](retail-shelving-and-displays.md). These are physics joints, separate from DP.
- **Pallet frame.** Register each post as a `fixture` part with the `steel` profile. This item folds the post on one `resolved` event with cause `impact` and a dose of at least 40 DP, and saves the fold itself. The limit is chosen so a car must be moving at street speed. A 1,400 kg car gives 9 DP at 2 m/s, 38 at 8 m/s and 43 at 9 m/s, so it folds a post from 8.28 m/s. A 4,000 kg lift gives 0 at 0.30 m/s and folds one from 4.90 m/s. A punch has another cause and never folds it.
- **Collapse.** When a frame fails, the bays on both sides lose support at that end. Their beams drop in 0.60 s and their pallets fall under physics. A frame shared by two bays carries at most 2 × 2 × 2 = 8 upper pallets. Frames farther along stay up unless hit. At most 24 pallets move in one event, and any more fall after the first ones rest.
- **Falling pallet.** It hurts and moves people through the normal hit path. A 900 kg pallet falling 3.80 m lands at sqrt(2 × 9.81 × 3.80) = 8.63 m/s and gives 33 DP.
- **Paint.** A burst 3.78 L can spreads in a layer 1.5 mm thick, chosen for thick paint. It covers 0.00378 / 0.0015 = 2.52 m², a circle of radius 0.896 m on open floor. It stops at walls and shelves. Shoes carry the colour for up to 12 steps, chosen as a trail long enough to follow. The surface weather code has no paint or coloured footprints, so this item draws both. Staff sand it away in 20 minutes. Otherwise it dries in two hours and stays until the next night crew.
- **Solvents and propane.** Solvent cans burn if the fire owner supports them. Propane cylinders stand outside in the locked cage owned by `parking-lot-fixtures`, never on these shelves.

Staff bar a damaged aisle with the same gates and clear loose goods first. A broken drawer is replaced after 24 hours and a folded rack overnight after 72 hours, both chosen.

## States and edge cases

A station is `closed`, `free`, `reserved`, `working`, `waiting`, `fault` or `broken`. One actor owns it from `reserved` until the last step.

- **Cancel and leaving.** Before the key cut starts, cancel returns the original and the blank. After it starts, the original comes back and the blank is scrap, with no charge. A tint order cancelled after the first pour leaves a mistinted can, sold at half price. A key left behind is held for 7 days, then becomes lost property.
- **Two people at once.** A second customer waits at the plan's queue points. The first valid request wins, and ties go to the lower actor ID.
- **Clerk called away or hurt.** The machine stops, the station holds its step and another clerk may continue. After 60 s, return the customer's things.
- **Machine hazards.** If any body enters the saw line, the blade stops descending at once and its power cuts. Add no gore.
- **Power loss.** The cutter coasts for 1.0 s, the saw for 3.0 s and the shaker for 0.30 s. A pour stops with the amount already in the can. On return, the clerk restarts by hand.
- **No price or no stock.** Do not start. The clerk says what is missing. An empty drawer still opens.
- **Closing time.** Finish an order that has started. Refuse new cuts and tints in the last 5 minutes, chosen to clear two waiting orders. Staff clear the garden before its gate locks.
- **Save and reload.** On load, a working station goes to the start of its present step. A started cut stays started, so the blank is not used twice. Any lift closure reloads as checking.
- **Load failure or late result.** Keep the big-box fallback shelves, or an empty room for a small shop, until every solid part is ready, then swap in one step. Discard a load that ends after the store closed or changed. Never show a rack without its collision.
- **Player in the way of a swap.** Wait until no body overlaps a new solid. After 10 s, leave out that fixture and retry when the room is empty.
- **Player bodies.** The game has one player body today. Test routes and reaches with every body that has shipped. Refuse a body that cannot reach before the motion starts.
- **Glass and sound.** Front fixtures are visible from outside. Machines are heard through doors by the audio owner's rules.
- **Weather.** Rain and snow reach only the open yard. Bagged goods darken when wet. Snow lies on covered pallets and cut trees.
- **Camera.** In a drawer or key action the camera stays in normal third person. At the default pitch of 0.18 and 4.85 m distance it is at 1.38 + 4.85 × sin 0.18 = 2.25 m, just under the first storage beam at 2.27 m. The player can tilt or zoom it higher, so racks, beams and pallets must be camera solids that shorten its arm.
- **Two owners disagree.** The layout plan decides positions, stock decides counts and prices, the lock owner decides rights and the damage model grades hits. This item decides steps, key fit, folds, canister volumes and closures.

## Interfaces

Put code in `src/things/hardware-and-home-improvement-interiors/`, Blender recipes and checks in `tools/things/hardware-and-home-improvement-interiors/`, and models in `public/assets/things/hardware-and-home-improvement-interiors/`. Follow [feature modules](feature-modules.md): `thing.ts` provides `setup(ctx)`, stops on `ctx.signal` and releases with `ctx.onCleanup`. `ctx.get` throws for an ID that is not in `requires`, and a missing ID in `requires` stops every feature and the map. So require only built features: `inventory-and-ownership`, `damage-model`, `interaction-arbitration`, `physics-and-ragdoll`, `economy`, `seasonal-phenology`, `game-clock` and `save-state`. Unbuilt services arrive through the `providers` given to `bind`, and join `requires` when they ship. A rejected `setup` also stops the host, so `setup` only registers. Catch model and data errors and mark that store failed.

E actions are `interact` offers from one provider registered with `interaction-arbitration`. Reread revisions before every Inventory or damage change, since both refuse old ones. Listeners only mark work for the next `update`.

Export `HardwareStores`:

- `programme(facts)` returns the programme, counts, fixture requests, evidence and omissions. The same facts always give the same result.
- `bind(plan, providers, signal)` installs fixtures and resolves to a disposer that is safe to call twice. `ready(store)`, `read(key)` and `points(key, actor)` return frozen copies. An unknown key gives `undefined` or an empty list.
- `begin(request)`, `contact(token, evidence)` and `cancel(token)` run the key, tint, shake and saw stations and the drawers. A repeated finished request returns its first receipt and changes nothing. An unknown station or kind returns `unknown`.
- `closeAisle(request)` and `openAisle(token)` run closures. `closeAisle` returns a token or one of `only-exit`, `busy` and `no-spotter`. `aisles(store)` lists each aisle, its state and the gates.
- `supply(store, powered, revision)`, `impact(event)` for damage-model `resolved` events, `turn(unit)`, `audit(city)` and `subscribe(filter, listener)`. Events are `ready`, `step`, `finished`, `cancelled`, `aisle-changed`, `spilled`, `broken` and `repaired`. One failing listener does not stop the others.

Of the owners below, only Inventory and Phenology have code today. The rest are specs or wishlist entries.

| Need | Owner | If it is missing |
|---|---|---|
| Room plan, routes, queue points | [ShopLayouts](shop-layout-generator.md) | Use the authored test plans. Generated stores wait |
| Packs, tags, samples in bins | [Merchandise](shop-merchandise-generator.md) | Show fixed original packs with no action |
| Gondolas, end caps, tool hooks, bins | [RetailDisplays](retail-shelving-and-displays.md) | Draw plain solids of the same size. `Room.shelf` is no substitute: its stacks are 2.26 m high |
| Box shell, garden, doors, canopy | [BigBoxStores](big-box-stores.md) | Build no box store |
| Stock, prices, unpaid goods | [ShopStock](shop-stock-and-assortment.md) | Display only. Do not sell |
| Tills | [Checkouts](checkout-counters-and-tills.md) | Keep the counter plain. Use Inventory `settleSale` on the test store only |
| Store identity and hours | [Tenancy](commercial-unit-tenancy.md) and [business hours](business-hours-and-staffing.md) | Use fixed test hours, 07:00 to 21:00 |
| Key identity and lock result | [Property access](property-access-and-keys.md) and [Inventory](inventory-and-ownership.md) | Without property access, copy only test keys. Elsewhere the machine is out of order |
| Tool models | [Tools and yard equipment](tools-and-yard-equipment.md) | Show empty hooks with tags |
| Boards and sheets | [Crafting materials](crafting-materials.md) | Use this item's retail sizes as display only |
| Lift, pallet and flat cart | `forklifts-and-pallet-jacks`, `moving-boxes-dollies-and-pallets` | Draw fixed pallets and accept no closure requests |
| Plants | [Phenology](seasonal-phenology.md) for season state | Use the date table above |

New ShopStock lines go in as a dated import for `hardware`, `paint`, `lumber` and `garden`. Keep the hammer at $15.99, screwdriver at $8.99, tape at $12.99 and flashlight at $14.99 from its spec. None of these has a price row in the code yet. Economy `registerPrices` wants a web source and date on every row, so enter chosen prices as `comparable` rows with a `basis`. Starting prices are chosen as plausible values: key copy $4.00, bag of ten screws $2.49, 3.78 L paint $54.99, tint free, 2.44 m 2 × 4 $4.49, sheet of plywood $49.99, salt $9.99, snow shovel $29.99, soil $5.99 and cut tree $59.99. The economy owner may change them.

**Retail boards and craft blanks.** The crafting code has one hardwood blank, 310 × 50 × 20 mm, and the crafting materials spec plans 250 × 100 × 20 mm blanks. A full board is a separate stocked object of its real size, and cutting it here makes shorter boards. The crafting owner turns boards into craft blanks from the saved size and wood.

Hooks for others:

- `job-hardware-store-clerk` makes the same station requests, and may supply its own key error, poured amounts, cut position and shake time. It reads `points` for every station.
- `forklifts-and-pallet-jacks` reads aisle width, beam heights and gates, and waits for `closed`.
- `store-deliveries-and-restocking` reads empty upper positions and receiving. It asks for closures.
- `salvaging-materials` and `home-furnishing-by-player` read boards and paint cans. A can holds its final linear colour, mix fraction, volume and chip ID.
- `job-locksmith` may buy blanks. It keeps its own cutter.
- `the-boardwalk-waterloo`, `kitchener-shopping-plazas-north-and-east` and other district items may replace any layout with surveyed facts.

`public/assets/campus.json` has no such shop, so this item replaces none. `src/shopgoods.ts`, `src/shops-market.ts` and `src/west-crafts-store.ts` stay as they are.

Save version 1 under this module's ID. Each record has the store key, revision, open drawers, 12 canister volumes for each tint machine, active orders, spills, folded and broken parts with their times, barred aisles and key errors. Check each store record alone, and start a fresh one if it has a volume below 0 or above 2,500 mL, an unknown step or an unknown part ID. Do not fail the module's `accepts` for this, because the host then keeps the old bytes and drops every later save. `ctx.checkpoint()` does nothing until the host is ready. Never save money, stock counts, key permissions or hours here.

## Coverage

The wishlist says 26 shops in Waterloo and 17 in Kitchener. I ran the query on 24 December 2026, with map data to 10:52 UTC. A search by the name "Waterloo" also matches other countries and returns 26, which may explain that number. Waterloo, Ontario, has **10**: 3 hardware, 4 home improvement and 3 paint. Kitchener has **17**: 3 hardware, 9 home improvement and 5 paint.

```text
[out:json][timeout:90];(area(3602062154);area(3602062153);)->.a;nwr["shop"~"^(hardware|doityourself|paint)$"](area.a);out tags center;
```

All 27 lie outside the present map, which runs from about −1,455 to 1,572 m east and −1,412 to 1,468 m south. Positions below are metres east and south, worked out from the map data. Use them to find a row, not to place a building.

The first ten rows are in Waterloo and the other 17 in Kitchener.

| Row | Position | Result |
|---|---|---|
| Ontario Seed Company, 16 King St S, n8048414839 | 1610, 580 | `hardware`, plus seed drawers |
| Home Hardware, 262 Weber St N, w69013082, 2,470 m² | 1795, −1061 | `hardware` |
| Lee Valley, 620 Davenport Rd, n2885391478 | 1081, −3821 | `tools` |
| Dulux, n9061302978 | 2106, −1096 | `paint` |
| Dulux, 405 Weber St N, w264542380, 492 m² | 1296, −1653 | `paint` |
| Sherwin-Williams, 239 Weber St N, n10308014737 | 1798, −811 | `paint` |
| Home Depot, w133561194, 10,501 m² | 705, −3633 | `box`, garden w1255110467 |
| RONA+, 345 The Boardwalk, w172973111 | −1844, 3655 | `box`, outline includes yard |
| PartSource, w117548395 | 1689, −1141 | Rejected: car parts |
| Water Depot, w467842063 | 181, −1841 | Rejected: water treatment |
| Swanson's, 166 Park St, w67691637, 3,165 m² | 3028, 2181 | `hardware` with lumber |
| Home Depot, 100 Gateway Park Dr, w153366140, 11,816 m² | 12425, 6939 | `box`, garden w1321992205 |
| Home Depot, 1450 Ottawa St S, w160377173, 9,464 m² | 2065, 6235 | `box` |
| Rona, 730 Ottawa St S, w179866613, 10,463 m² | 4570, 4935 | `box` |
| Princess Auto, 2 Executive Pl, n3146749109 | 10743, 9925 | `tools`, large |
| Sherwin-Williams, 235 Ira Needles Blvd, n1838329316 | −963, 5063 | `paint` |
| Sherwin-Williams, n5021027943 | 7872, 5404 | `paint` |
| Sherwin-Williams, 370 Highland Rd W, n9112115316 | 2464, 3476 | `paint` |
| Dulux, 875 Highland Rd W, n7873462068 | 1379, 4521 | `paint` |
| Dulux, n2905105547 | 7201, 5592 | `paint`, old record, check it is open |
| Heer's, n13869860255 | 1583, 2797 | `paint` |
| Wolseley, n5021008523 | 8111, 6142 | `trade` |
| Regional Hose, 250 Trillium Dr, n12586230964 | 6495, 7423 | `trade` |
| Dan's Discount Windows and Doors, w180991289, 906 m² | 3133, 2527 | `trade` |
| In the Woods, n4341801179 | 4522, 1179 | Rejected: cleaning supplies |
| Peavey Mart, w293808301 | 10328, 9327 | Closed in 2025 |
| Home Hardware, 1014 Victoria St N, w67791823 | 6536, 468 | Closed, building tagged demolished |

Together that is 3 `hardware`, 2 `tools`, 9 `paint`, 5 `box` and 3 `trade`, or 8 + 14 = 22 equipped, with 3 rejected and 2 closed.

The tenancy and signage owners decide public names. The two mapped garden ways join their stores.

Each equipped row stays `awaiting-data` until the map has its building. Then use the newest dated photograph or owner page first, a surveyed layout next and this programme last, marked inferred. If a store closes, clear its fixtures through the vacancy owner.

## Art direction

The hardware store is close and warm: scuffed vinyl tile, worn grey enamel drawers `#7C8285`, brass keys and handwritten bin cards. The paint shop is flat white so colour stands out. The home improvement store has concrete and high cool light, with rust beams `#8F4B2E` on dark green posts `#2F4A3C` that copy no real chain.

Model drawer lips, cup pulls, clamp jaws, the wire wheel, nozzles, can handles, beam hooks and post holes. Post holes above 2.40 m may be a texture. Pallet wrap is one clear skin with folds, over carton shapes. Boards show end grain and slight bends, and neighbours never share a grain crop. Plants vary in size and turn.

Show wear where work happens: brass dust under the cutter, drips below the nozzles, sawdust by the saw, tyre marks in the loading aisle and scraped yellow corner guards at 0 to 0.40 m. Print bay numbers, size lines, load plates and the saw warning on their objects. Packs and signs use invented names.

Sounds are the drawer slide, cutter scream, pump clicks, 6 Hz shaker knock, saw and gate rattle.

The ceilings below are chosen from the parts lists, not measured. Gondolas, tills, shell, people and lifts use their own budgets.

| Store at its worst view | Triangles | Draws |
|---|---:|---:|
| `hardware` | 36,000 | 16 |
| `paint` | 24,000 | 12 |
| `box`, inside | 90,000 | 28 |
| Garden centre | 30,000 | 12 |

For the box, 572 far bays at 24 triangles, about 1,945 far pallets at 12, forty near bays with 600 extra and 70 lumber sides at 200 use 75,068. That leaves 14,932 for stations and gates. In the garden, 416 trays at 24, 170 pallets at 36 and 624 pots at 16 use 26,088. Draw repeated parts as instances. Shadows are counted separately.

A far version may drop post holes, wrap folds and drawer pulls only when it passes check 13. It must keep pallet gaps, open drawers, empty places and broken parts.

## Milestones

```json
[
  {
    "title": "Fastener drawers and the key counter",
    "goal": "Deliver the small hardware store programme, its test room, opening drawers of bagged fasteners, and a key counter whose copy works in the original's lock."
  },
  {
    "title": "Paint shop with chips, tinting and shaking",
    "goal": "Deliver the paint and trade programmes, the chip wall, the pouring tint machine with real colour mixing, the shaker, mistinted cans and coloured paint spills."
  },
  {
    "title": "Home improvement racks, lumber and saw",
    "goal": "Deliver the home improvement floor with pallet racks, low field, lumber racks, panel saw, front seasonal stock and clear routes to every door."
  },
  {
    "title": "Aisle closures, collapse and garden centre",
    "goal": "Deliver gated aisles for lift work, rack collapse and repair, and the garden centre with its yearly stock changes."
  },
  {
    "title": "Map coverage, saving, detail and speed",
    "goal": "Deliver a result for all 27 mapped shops, save and reload, late and failed loads, matching reduced detail and the performance limits."
  }
]
```

## Acceptance checks

No check here has been run. The builder of milestone 1 must first confirm the poses in the running game.

**Set-up.** Milestone 1 supplies `node tools/things/hardware-and-home-improvement-interiors/check.mjs --case N --out DIR`. Run it on Ralph, the Apple silicon Mac mini, at 960 × 540, scale 1, `?qa`. It writes capture-harness cases with `seed` 12345, `sky` `Clear` and `when` `2026-09-17T17:03:00-04:00` unless a check names another. The harness sets the date only from `when`. One case has one `when`, cannot reload and replaces `performance.now`. So run timing, reload and clock-skip checks in an ordinary localhost page with `?qa`, using the same fixture.

Register the fixture with `registerCapture`, following the reversible bay in `src/things/exterior-door-family/qa.ts`. Reuse the flat floor from the big-box spec, 200 m up with its origin at east 240, south 460, or build the same one if it does not exist. A point `(u, v)` is at world `(240 + u, 200 + h, 460 + v)`, and yaw 0 faces into the store. The harness first sends the player to the same east and south on the real map. By the map data every pose below is in Waterloo Park, outside all buildings and about 2 m or more from any trunk. A reload removes the fixture, so prepare it again with the same IDs.

Clerks, spotters, customers and lifts are labelled test actors, because no shop staff exist today. They have no city ID, so the player cannot talk to them, and they create no memory or gossip. Their lines are this item's captions and sounds. Missing dependencies are labelled test providers.

**Test rooms.** Room H is 12 × 25 m with its door at `u = 0`. Its key counter is centred at (3.0, −6.0), so the customer stands at `v = −6.0 + 0.375 + 0.45 = −5.175`. The blank board is on a panel at `v = −7.275`. Five drawer cabinets stand on the left wall from `v = −8.0` to −8.0 − 5 × 0.864 = −12.32. Their fronts are at `u = −6 + 0.311 = −5.689`. Gondolas are 1.70 m high and would hide things, so keep them behind `v = −8.0`, and 1.90 m clear of the drawers. Record those that do not fit as omitted. Room C is a 10 × 15 m paint shop with its tint counter centred at (0, −8.0). Store B is the 120 × 84 m home improvement store.

| View | Feet, or eye | Target |
|---|---|---|
| H key, normal player camera | feet (243.000, 200, 454.825), yaw 0 | Chase camera |
| H drawers, normal player camera | feet (234.761, 200, 449.840), facing west | Chase camera |
| H wide | eye (245.5, 202.4, 459.5) | (238.0, 200.8, 446.0) |
| H cabinets | eye (235.6, 201.6, 455.0) | (234.4, 200.7, 449.5) |
| C paint, normal player camera | feet (240.000, 200, 452.825), yaw 0 | Chase camera |
| C wide | eye (244.5, 202.4, 459.5) | (238.0, 200.8, 450.0) |
| B aisle, normal player camera | feet (187.889, 200, 448.000), yaw 0 | Chase camera |
| B wide | eye (222.0, 204.8, 452.0) | (240.0, 201.0, 400.0) |
| B lumber, normal player camera | feet (294.887, 200, 448.000), yaw 0 | Chase camera |
| Garden, normal player camera | feet (173.550, 200, 453.000), yaw 0 | Chase camera |
| Garden wide | eye (150, 212, 470) | (168, 200, 425) |

The B aisle lies between runs 0 and 1, from `u = −53.661` to −50.561, with its centre at −52.111. The garden aisle lies between the two wide benches, from `u = −67.8` to −65.1. The garden player stands at `v = −7.0`, so the camera at about −2.2 stays inside the front glass at −1.2. All chase views use pitch 0.18, and facing west is yaw 1.571. Extra cameras take `at` and `angles` with a fixed 56° vertical view, so the tool turns each target into angles.

1. **Milestone 1, drawers, normal view.** At H drawers, press E at 1.00 s on a front with 40 bags. Expect 0.22 m of travel by 1.40 s. Press E at 2.00 s. Expect contact at 2.35 s, one unpaid bag in hand at 2.60 s and 39 left. Push it shut at 3.00 s and expect it closed at 3.35 s. As the edge case, an empty drawer gives no item, and a body walking into an open drawer shuts it without passing through. Allow one 1/60 s step on every time.
2. **Milestone 1, key copy, normal view.** Register a test key and test lock with Inventory. At H key, with the key in the right hand and the left empty, press E at 1.00 s. Steps end at 5.0, 10.0, 30.0, 34.0 and 37.0 s. The stock of that blank falls by one at 10.0 s. The copy exists from 30.0 s, and both keys are in the player's hands at 37.0 s. For both, Inventory `access` gives `physical` true on the test lock and false on a different lock, and `turn` gives `turns`. On a reset, cancel at 20.0 s. Expect the original back, one scrap blank, no copy and no charge.
3. **Milestone 1, key edge cases.** Set the copy error to 0.05 mm and copy each copy from the last one. The totals are 0.05, 0.10, 0.15 and 0.20 mm. `turn` gives `turns` for the first three and `sticks` for the fourth, where the test lock plays the 0.50 s wiggle. A total of 0.30 mm gives `stuck`. Offer a restricted key, a fob and a card. Each is refused before a blank leaves the board. Cut the power at 20.0 s and expect the cutter to stop at 21.0 s, with the blank not used again after power returns.
4. **Milestone 1, programme and wide view.** Run `programme` for 39.9, 40, 149.9, 150, 300 and 1,200 m². Gondolas are 0, 4, 17, 18, 36 and 60. Cabinets are 2, 2, 2, 2, 5 and 10. Tint stations are 0, 0, 0, 1, 1 and 1. H wide shows the board and counter, and H cabinets shows all five cabinets. The clerk's eye at 1.55 m has a clear line to the door. A 0.35 m radius body reaches the door, counter, drawers and every gondola.
5. **Milestone 2, tint and shake, normal view.** At C paint, order the deep test colour with 118 mL of three colourants. Pouring takes 118 / 31.5 + 2 = 5.75 s. The whole order takes 79.75 s, and the canisters fall by exactly 118 mL in total. Order a colour with none and expect no pour. Order 6 mL of one colour and expect 0.50 s of visible flow. Stop the shaker at 30 s and expect a mix of 0.50 with streaks.
6. **Milestone 2, colour match, wide view.** For all 144 chips, compute the can colour from the poured amounts. Each linear channel matches its chip within 0.002. With Q = 0.01 expect R = 0.868, and with Q = 2.37 expect 0.152, both within 0.001. Swap two colourants in one order and expect a can that differs from its chip and is labelled mistinted. Capture C wide with both shaker arms full. Drop a full can on open floor and expect a pool of 2.52 m² within 0.05. Beside a wall, no paint crosses it.
7. **Milestone 3, store plan and wide view.** Plan store B. Expect 26 pallet runs, 572 bays, 2,288 upper positions, 120 low gondolas and 70 lumber bay sides. Run 15 ends at `u = 29.424`. The rear racks end at `v = −72.304`. No part is higher than 4.95 m. Repeat for W = 94 and expect 11 runs, with 4 low positions. From B wide, the low field is below 1.80 m and the rear racks can be seen past it. The lumber zone is hidden there, so view it from B lumber. Two plans from the same facts are identical.
8. **Milestone 3, aisle and routes, normal view.** At B aisle, two stored levels stand on each side. Stored pallets leave 2.948 m between them. Walk a 0.35 m radius body from the entrance to each aisle, the tills, garden bank, pickup door, lumber door and every exit. Push a 0.637 m wide cart box along the same routes. As the edge case, move the lumber door to `u = 45` and expect a clear 4.27 m lane, with the omitted racks recorded.
9. **Milestone 3, lumber and saw.** Stand within reach of rack 3 in the loading aisle and press E on a 2.44 m board. With the long carrier built, the 3.71 kg board is taken and the stack falls by one. Without it, expect "Needs a cart" and no change. Report which case ran. A 4.88 m board is refused in both. Capture B lumber. Order a middle cut on a 2.440 m sheet at the saw. The blade moves for 4.88 s and leaves two pieces of 1.2185 m. Widths of 290 and 2,140 mm are refused, and 300 and 2,130 mm are accepted. Step a body over the line in mid-cut and expect the blade to stop descending in that step. The third cut on one purchase costs $1.
10. **Milestone 4, closed aisle, normal view.** At B aisle, empty the selling shelf below the lowest upper pallet of run 1, as daytime lift work requires, and request that pallet. The aisles on both sides of run 1 are barred in the front block only. With the player still inside, no gate traps the player and the request is cancelled at 45 s. On a reset, walk out and expect `closed`. Climb the gate while the test lift moves and expect it to stop within 0.50 s. An aisle that is the only way out returns `only-exit`. Gates reopen only after 5.0 s of checking.
11. **Milestone 4, collapse, wide view.** In the ordinary page, send the second frame of rear run 7 a damage-model contact with `impact` mass 1,400 and speed 8. Expect 38 DP, 91 condition points and no fold. Send speed 9 to the same frame of rear run 8. Expect 43 DP, 90 points and a fold. Its two bays drop and up to 8 upper pallets fall. The next frames still stand. No more than 24 pallets move at once, none passes through the floor, and the aisle is barred. Capture B wide at 0, 1 and 5 s. From 17 September 17:03, use game-clock `skip` for 71 h 59 min, with a new request ID each time until the receipt says `complete`. At 17:02 on 20 September it is still down. Skip to 06:00 on 21 September and expect it rebuilt.
12. **Milestone 4, garden year.** Capture both garden views at noon in five cases, with `when` 2026-05-20 and 2026-08-20 at `T12:00:00-04:00`, and 2026-11-05, 2026-12-01 and 2027-01-10 at `T12:00:00-05:00`. On 20 May count 416 trays, 624 pots and 170 bagged pallets. On 1 December count 72 cut trees and no trays. On 5 November and 10 January the benches are empty and the bags are covered. The date table gives trees on 24 December and none on 25 December. All three house aisles measure 2.70 m. In a sixth case, 1 December with `sky` `Snow`, no flake or snow layer appears under the clear roof.
13. **Milestone 5, reduced against full detail.** For every view in the table, by day and in a second case at `2026-09-17T23:00:00-04:00` with lights on, draw with the level-of-detail service's `full` flag on, then off. Include an open drawer, a missing pallet and a folded rack. Every colour channel of every pixel may differ by at most 2 of 255. As a control, raise one channel by 3 and expect a failure. If a level fails, keep the finer one.
14. **Milestone 5, speed.** In the ordinary page at H wide, C wide, B wide and Garden wide, first record the view without this item. Warm five frames, then take 20 pairs with the item shown and hidden, timing `walk.render()` plus a one-pixel read. Sort the differences. Chosen limits are 2 ms at rank 10 and 4 ms at rank 19. Read calls and triangles from `walk.info()` after rendering, and keep the added counts within the budget table. Repeat B wide during a collapse and allow 4 ms at rank 10. Label the result as Ralph only.
15. **Milestone 5, saving and late loads.** Save with a drawer open, one canister at 2,382 mL, a key cut half finished, a folded rack and a barred aisle. In the ordinary page call `walk.things.flush()`, reload and prepare the same fixture. All five return, and the blank is not used twice. A record with a canister at 2,501 mL starts fresh while the other store keeps its state. Delay the rack model by 10 s and expect the fallback until the full set is ready. Close the store during the delay and expect the late model to be discarded. Fail one model and expect no invisible collision. Repeat the walk in check 8 with a second player body if one has shipped.
16. **Milestone 5, map coverage.** Run `audit` for both cities. Expect 10 Waterloo rows and 17 Kitchener rows, each once. Results are 22 equipped programmes marked `awaiting-data`, 3 rejected and 2 closed, and 22 + 3 + 2 = 27. No fixture appears on the present map. The rows' real positions are off the map, so give one row in each city a test building on the fixture floor and expect it to move to `ready`. For each, capture a normal player view from inside the door and a wide view. As the edge case, give one a 9 × 9 m footprint and expect recorded omissions with clear routes.

For milestones 1 to 4, run checks 13 and 14 on the views already built before accepting each one.

## Out of scope

- The job itself, its training, pay and mistakes: `job-hardware-store-clerk`.
- Driving lifts, pushing carts and wrapping pallets: `forklifts-and-pallet-jacks`, `push-wheeled-things` and `moving-boxes-dollies-and-pallets`.
- Tool models, prices, tills, delivery trucks and staff schedules, which have their own owners.
- Building shells and outside signs: [big-box stores](big-box-stores.md) and the storefront owners.
- Painting rooms, building from lumber and planting gardens after purchase.
- Propane cages, tool rental, kitchen design desks, garden nurseries, car parts and water shops.
- Extending the playable map.
