# Cafes, coffee shops and bakeries

## Summary

This item gives every café, coffee shop and bakery in Waterloo and Kitchener a working bar, a place to collect drinks, places to work, and bread on the shelves. It supplies the espresso machine, grinder, brewer, hand-off ledge, condiment stand, bread rack, tray rack, armchair and power outlet. It also decides how busy each branch is, who stays and for how long.

It joins five other items. [Shop layouts](shop-layout-generator.md) choose where things stand. [Restaurant seating](restaurant-seating.md) owns tables and dining chairs. [Food displays](menu-boards-and-food-displays.md) own the menu boards, pastry case and pickup shelf. [Food and drink items](food-and-drink-items.md) own cups and pastries. [Food service orders](food-service-orders.md) own the order, its preparation time and the call. Of these five, only food and drink items is built today. The other four are specs.

Two moments define success. At 08:45 a line of commuters reaches past the pastry case, two baristas are working and paper cups leave the ledge as each order is called. At 14:00 the line is gone, but most tables hold one student, one laptop and one cold cup.

## References

All pages were read on 24 December 2026. Items marked undated show no publication date.

- [La Marzocco Linea PB, US product page](https://www.lamarzoccousa.com/commercial-products/espresso-machines/linea-pb/), undated. It gives a two-group machine as 71.1 × 58.4 × 53.3 cm and 61 kg, and a three-group machine as 95.3 × 58.4 × 53.3 cm and 77.1 kg. Take the size and mass. Do not copy the shape or the badge.
- [Mahlkönig E65S grinder](https://www.mahlkoenig.us/products/e65s), undated. It is 19.5 × 58.3 × 28.3 cm and 11.2 kg, holds about 1,200 g of beans and grinds 4 to 7 g/s. Take the size, mass and grinding time.
- [Black Oak Coffee, Crush the Rush](https://blackoakcoffee.com/blogs/black-oak-wholesale-blog/crush-the-rush), undated. Shots run 20 to 30 seconds. The barista has about 20 seconds to knock out, clean, dose, tamp and start the next one. The page models 50, 80 and 100 customers an hour for a full crew. Take the order of work and the upper limit on trade.
- [Square café data, reported by Sprudge](https://sprudge.com/square-collecting-coffee-shop-data-62118.html), 4 September 2014. Thousands of US cafés were busiest between 08:00 and 10:00. Take the position of the peak. The page does not give an hourly curve, so the curve below is chosen.
- [Bloom Intelligence coffee shop guide](https://bloomintelligence.com/coffee-shop-marketing/), July 2026, updated 24 September 2026. Across 37,209 devices in 25 coffee shops, average time on site was 32 minutes for one-time visitors, 60 minutes for people who came 4 to 12 times in 90 days and 116 minutes for those who came 40 times or more. Take the wide spread between quick visits and regulars.
- [Local Foodies, study cafés in Kitchener and Waterloo](https://localfoodies.app/ca/on/waterloo-region/blog/cafes-working-studying-kitchener-waterloo), 18 September 2026. It describes the quiet community room at Seven Shores and the acoustics at Midnight Run, and warns that Wi-Fi and outlets are not guaranteed. Take the variety, and record outlets for each site.
- [Smile Tiger Coffee Roasters on Wanderlog](https://wanderlog.com/place/details/3284390/smile-tiger-coffee-roasters), with reviews from 2026. It opens at 06:30 on weekdays. Reviewers describe exposed brick, big windows, a big couch, a spacious wooden table and people on laptops, with one visit of almost two hours. Take the mix of soft seats and one large table.
- [COBS Bread redesign by SLD](https://www.sld.com/case-studies/cobs), undated. Shelves of fresh bread stand on the back wall with a view through to the bakers, beside a glass tower, a counter moved to one side and a separate online pickup area. Take the bread wall and the view of the bakery. Use none of its slogans or graphics.
- [COBS bakers' day](https://www.cobsbread.com/blogs/blogs/the-cobs-difference), 1 October 2024. Bakers start between midnight and 04:00, and leftovers go to local charities at closing. This supports the 04:00 start and the empty shelves at night.
- [National Cart bread racks](https://nationalcart.com/products/bread-display-racks/), undated. One steel model is 28 inches wide, 23 inches long and 78 inches high, weighs 57 lb, takes 11 trays and rolls on four swivel casters. Take these for the tray rack.
- [Griffith lounge chair](https://designformfurnishings.com/Collections/griffith-lounge-chair/), undated. It is 32 × 31 × 31 inches with a seat at 16.5 inches, tested to 400 lb. Take the envelope and draw an original chair.
- [OpenStreetMap](https://www.openstreetmap.org/), queried through Overpass at data time 2026-12-24 10:37 UTC, for sites and opening hours. The counts are under Coverage.

The existing game was read as code, not run. The relevant files are `src/furniture.ts`, `src/foodrow.ts`, `src/health-cafe.ts`, `src/city-icon-food.ts`, `src/city-retail-rooms.ts` and `src/room.ts`. No interior photograph was measured for this spec. The builder must look at current photographs of a site before giving it site-specific fittings.

## Player experience

**Morning.** From the pavement I see warm light, a moving line and steam behind the glass. Inside, the grinder runs for a few seconds, a used puck is knocked out and milk hisses. I order at the till, step past the line and wait by the ledge. The barista does the steps in a sensible order and a cup with a lid lands on the ledge. My order is called, with a tone and a caption, and I pick up that cup.

**Afternoon.** The bar is quiet. Students sit alone at tables for two, laptops open, some with a cord running to the wall. Two friends talk in the armchairs. One student packs up after two hours and the table becomes free. I take it, set down my coffee and stay as long as I like.

**Bakery.** Before dawn only the back room is lit. By opening, the wall behind the counter is full of loaves. By late afternoon there are gaps. After closing the shelves are bare.

A good version can be read without signs: the player can tell where to order, where to wait and which seats have power. The room at 08:45 is clearly different from the same room at 14:00. In a bad version, steam plays with nobody at the machine, every customer has a laptop, cups appear from nowhere, the queue blocks the ledge, or a bakery has the same full shelves at midnight.

## Behaviour and numbers

Values are chosen unless a source is named. Lengths are in millimetres and listed as width × height × depth. Clock times are Toronto time.

### Fixtures

| ID | Size | Mass | Basis and use |
|---|---|---|---|
| `espresso-3` | 953 × 533 × 584 | 77,100 g | sourced; main bar with two baristas |
| `espresso-2` | 711 × 533 × 584 | 61,000 g | sourced; small bar with one |
| `grinder` | 195 × 583 × 283 | 11,200 g | sourced; one per machine, two on the full bar |
| `brewer` | 520 × 900 × 540 | 32,000 g | chosen to stand on a 925 counter with two urns |
| `knock-box` | 160 × 150 × 160 | 1,200 g | chosen to clear a filter handle |
| `milk-fridge` | 600 × 850 × 600 | 48,000 g | chosen to slide under a 925 counter |
| `hand-off` | 900 × 1,050 × 400 | 38,000 g | chosen; raised so that customers see cups over the bar |
| `condiments` | 900 × 925 × 500 | 45,000 g | chosen; lids, sugar, milk, stirrers and a bin slot |
| `bread-rack` | 1,200 × 1,800 × 450 | 52,000 g | chosen; five shelves within a standing reach |
| `tray-rack` | 711 × 1,981 × 584 | 25,900 g | sourced and converted from inches and pounds; back room, 11 trays |
| `armchair` | 813 × 787 × 787 | 24,000 g | size sourced, mass chosen; seat at 419, limit 181 kg, sourced |
| `side-table` | 450 × 480 × 450 | 6,000 g | chosen; holds two cups beside an arm |
| `outlet-wall` | 70 × 114 × 6 | 90 g | chosen as a common North American cover plate; two sockets |
| `outlet-table` | 160 × 60 × 70 | 350 g | chosen to hide under a table edge; two sockets |

The counter under the machines is 925 high and 750 deep, which leaves 750 − 584 = 166 for the drip edge.

**Full bar.** The full bar is 2,400 wide, the width of the layout generator's specialist station. From the order side it holds a grinder, `espresso-3`, a second grinder, the knock box and a 400 clear landing for jugs. Together these take 195 + 953 + 195 + 160 + 400 = 1,903. Six gaps of 50 add 300, for 2,203. The remaining 197 goes to the landing. The small bar is 1,800 wide with one grinder, `espresso-2`, the knock box and the 400 landing: 195 + 711 + 160 + 400 + 5 × 50 = 1,716.

**Hand-off ledge.** It has six cup places at 140 pitch, centred. They span 5 × 140 + 90 = 790 of the 900 width. Each place takes one finished order of up to 2,000 g. If all six are full, further orders go to the pickup shelf when there is one, then to the bar landing. The ledge stands beyond the bar in the walking direction. Its pickup point is 450 in front of its face, outside the queue.

**Bread rack.** Five shelves have their front lips at 450, 770, 1,090, 1,410 and 1,730 above the floor. Each tilts 12° down to the front. Six loaves stand end-on at 200 pitch on each shelf, so a rack has 5 × 6 = 30 places. A loaf 130 high needs 130 + 450 × sin 12° = 224 of the 320 pitch. The limit is 15,000 g per shelf, and six 800 g loaves weigh 4,800 g. The top shelf uses the open space above the frame.

**Loaves.** There are three foods: `loaf-tin` at 130 × 130 × 300 and 675 g, `loaf-round` at 180 × 110 × 220 and 800 g, and `baguette` at 60 × 600 × 60 and 250 g. These sizes and masses are chosen, and the widest loaf leaves 20 between neighbours at 200 pitch. Suggested prices are 600, 800 and 400 cents until ShopStock supplies them.

`FoodItems.register` cannot add these by itself. It throws `definition` for any `form` that is not already a family, and none of the 25 families is a loaf. Using the `bakery` form fails too, because its model is 135 × 60 × 135 and the loader checks bounds within 1 mm. Milestone 1 therefore adds three rows to `rows` in `food-and-drink-items/catalogue.ts`, each with four variants and its own `manifest.json` folder of at most 768 triangles. It also adds their prices, and updates `food.test.mjs`, which today requires 25 families and 100 recipes. The new totals are 28 and 112. Mass is tare plus net: 5 + 670, 5 + 795 and 5 + 245 g, chosen. Append the rows, because the first seven are treated as round by their position. The `round` and `under` lists and the grip limits must be extended for the new forms. Baguettes stand in a basket of 12 beside the rack because they are longer than a shelf is deep.

### Kinds of shop

| Kind | Chosen when the evidence says | Bar | Extra fixtures |
|---|---|---|---|
| `coffee-bar` | independent café or roaster | full at 60 m² and up, otherwise small | hand-off, condiments, armchairs |
| `chain-counter` | chain café | two brewers, small bar | hand-off, condiments |
| `bakery-counter` | bakery without seats | none | two bread racks, baguette basket |
| `bakery-cafe` | bakery with seats | small | one bread rack, hand-off, condiments |
| `coffee-kiosk` | counter under 30 m² | one brewer, `espresso-2` | hand-off only |

Areas are public floor plus service floor. The 60 m² limit is chosen because the full bar with its 0.90 m staff aisle and 1.20 m of clear floor in front takes 2.40 × (0.75 + 0.90 + 1.20) = 6.84 m², about a ninth of that room. Evidence always wins over this table. A bakery known only for cakes gets no bread rack. A site photographed without armchairs gets none.

### Seats, armchairs and outlets

Use the café bay order in RestaurantSeating: Pair, Pair, Four, Shared. In a `coffee-bar` with no contrary evidence, replace every fifth bay with a lounge bay of 2,400 × 2,400. It has two armchairs side by side with a side table between them: 813 + 450 + 813 = 2,076, leaving 324 for three gaps of 108 (one at the wall, two around the table). The chairs take 787 of the depth, leaving 1,613 for legs and access. Five bays then have 2 + 2 + 4 + 8 + 2 = 18 places.

An outlet record has an ID, position, two sockets, `powered` and evidence: `observed`, `reported` or `inferred`. Where nothing is known, place one wall outlet per 3.6 m of public wall that has seats, 400 mm above the floor, and one table outlet per two places at a Shared table. Mark them `inferred`. The spacing is chosen so that some seats have power and some do not.

A place has power if a free socket on the same table, or on a wall within 1.8 m, can be reached without the cord crossing a walking route. The 1.8 m is chosen as a laptop cord's usable length. A distance of 1.800 m is accepted and 1.801 m is refused. Choose the nearest socket, then the lower ID.

### Making a drink

FoodOrders decides when a drink starts and how long the barista's hands are busy. This item shows the work. An espresso drink takes 75 s before the order's own multiplier m, between 0.8 and 1.2.

| From s | To s | Work | Machine and sound |
|---|---|---|---|
| 0 | 6 | Knock out and wipe | knock at 1 s |
| 6 | 11 | Grind 18 g | grinder runs; at 4 g/s, 18 g needs 4.5 s |
| 11 | 17 | Level and tamp | none |
| 17 | 20 | Lock in and start | click at 20 s |
| 20 | 45 | Shot runs while milk steams | stream from 25 s, steam from 21 to 43 s |
| 45 | 60 | Pour | none |
| 60 | 70 | Lid and name | none |
| 70 | 75 | Set on the hand-off | cup contact at 75 s |

The first 20 s match the Black Oak figure. Multiply every time by m. The shot then lasts 25 × 0.8 = 20 s to 25 × 1.2 = 30 s, which is the sourced range. The whole drink lasts 60 to 90 s. At m = 0.8 the 18 g must be ground in 4 s, which is 4.5 g/s and still inside the grinder's range. A brewed coffee takes 20 s: cup 3, fill 9, lid 4, set down 4. The cup reaches the ledge at the end of the hands time. FoodOrders adds its 10 s finishing time, and only then is the order ready and called. The cup cannot be taken before that. The call is a tone and a caption, not a voice. A resident is called by first name. The player is called by number unless the player record holds a name.

Until FoodOrders is built nothing in the game holds an order in preparation, so there is no elapsed time to show. The state comes from elapsed kitchen seconds, so entering the shop halfway through a drink shows the correct step. Each group serves one drink at a time, and two baristas on `espresso-3` use the outer groups. If the barista leaves, the current step stops at once, FoodOrders restarts the serving, and any half-made cup is removed.

**Mess.** The bar holds a mess value from 0 to 100. An espresso drink adds 2 and a brewed coffee adds 1. A free barista wipes at 30 or above, taking 15 s and removing 30, never below 0. At 40 or above, coffee rings and grounds are visible. At closing a value of 40 or more counts as messy for job-barista. A value of 39 does not. The value returns to 0 at each opening.

### How busy a branch is

A branch's peak rate P is set by its number of places: 20 customers an hour below 16 places, 40 from 16 to 39, and 60 from 40. A shop with no seats uses 30. These are chosen. They keep the busiest single branch near the lower Black Oak case. A measured rate for a site replaces P.

Multiply P by the hourly factor. The factor is constant within the hour.

| Hour | 05 | 06 | 07 | 08 | 09 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | other |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Weekday | 0.10 | 0.35 | 0.75 | 1.00 | 1.00 | 0.65 | 0.60 | 0.65 | 0.55 | 0.50 | 0.45 | 0.40 | 0.30 | 0.25 | 0.25 | 0.20 | 0.15 | 0.05 |
| Weekend | 0.05 | 0.10 | 0.30 | 0.55 | 0.90 | 1.00 | 0.90 | 0.75 | 0.65 | 0.60 | 0.50 | 0.40 | 0.30 | 0.25 | 0.20 | 0.20 | 0.15 | 0.05 |

The weekday peak from 08:00 to 10:00 follows the Square finding. All other factors are chosen. A closed branch has a rate of 0.

**Class rush.** At a branch within 600 m on foot of a teaching building, multiply by 1.5 in the 20 minutes before 09:30 and 11:30 on teaching days. The interval includes 09:10 and excludes 09:30. The distance is about an eight-minute walk at 1.28 m/s. A teaching day is one where `clock.now().teachingWeekday` is not null, and an exam period is one where `phase` is `exams`. Both exist today in `game-clock/calendar.ts`. The two rush times are chosen. Do not read them from `uw-course-timetable`, whose published release is marked `ready: false`.

**Load on the bar.** Assume 1.2 servings per customer, with 45% brewed coffee at 20 s, 40% espresso drinks at 75 s and 15% tea or food at 60 s. The mean is 9 + 30 + 9 = 48 s. At 60 customers an hour one barista is busy for 60 × 1.2 × 48 ÷ 3,600 = 96% of the time and two are busy for 48%. At 09:10 the rate is 90 and two baristas reach 72%. At 11:10 it is 60 × 0.60 × 1.5 = 54, and a single barista reaches 86%. A line forms but does not grow without limit. Staffing comes from the employers item.

### Who stays

| Visit | 05:00 to 10:00 | 10:00 to 17:00 | 17:00 to close | Length |
|---|---|---|---|---|
| Takeaway | 75% | 40% | 35% | leaves after collecting |
| Quick sit | 12% | 20% | 20% | 10 to 30 min |
| Meeting | 5% | 18% | 25% | 30 to 75 min, two people or more |
| Study | 8% | 22% | 20% | 60 to 240 min |

All shares and ranges are chosen, with the Bloom averages lying inside them. Draw the length evenly from the range, using `seed` from `src/things/resident-model/index.ts`. It takes one string and returns an unsigned 32-bit number, so use `seed(JSON.stringify([branch, resident, visit])) / 2 ** 32`. During an exam period multiply the study share by 1.5 and take the difference from takeaway. The daytime shares become 33% and 29%.

When the player arrives, fill the room as if it had been running. The number seated is the rate times the sum of each share and its mean length in hours. The sums S are:

- morning: 0.12 × 0.333 + 0.05 × 0.875 + 0.08 × 2.5 = 0.284
- daytime: 0.20 × 0.333 + 0.18 × 0.875 + 0.22 × 2.5 = 0.774
- evening: 0.20 × 0.333 + 0.25 × 0.875 + 0.20 × 2.5 = 0.785

A 48-place branch on a weekday has 60 × 0.284 = 17 people seated at 08:00, 39 × 0.774 = 30 at 10:00 and 18 × 0.785 = 14 at 17:00. Round to the nearest whole person. Divide the total by each type's part of S, giving leftover people to the largest remainders. The 17 people at 08:00 are 2 quick, 3 meeting and 12 study. The 14 at 17:00 are 1, 4 and 9.

At most 90% of places may be filled and at most 60% may be used for study, both rounded down. For 48 places these limits are 43 and 28. Someone who finds no allowed place takes the order away. No study visit starts less than 60 minutes before closing. All seated people are asked to leave at closing and are out within 10 minutes.

**Study.** Of study visitors 80% bring a laptop and 20% bring paper. They prefer a place with power, then a Pair, then a Shared table, then any place, and then the shortest walk. A laptop user with power plugs in 70% of the time. At 90 minutes into a visit, half buy one more drink. The bag marks the place while they queue. Typing, reading and dozing come from study-and-desk-work-actions, which is not built. Until it is, use the present `study` and `dining` patron poses.

**Commuters.** Takeaway visitors walk from the door to the queue, order, wait clear of the ledge and leave. Their next destination belongs to their routine.

**Whose bodies they are.** Everyone uses the present room-patron route in `crowd.ts`, so that the player can see them and talk to them. `find()` gives a patron the ID `200000 + building × 149 + level × 8,192 + array index`, using the building's absolute number, and `residentPatron` in ResidentModel makes the matching resident record. Two rules follow:

- Never remove or reorder a room's `patrons`. That would change the identity of every person later in the array. Add new entries at the end and switch entries on and off.
- To seat a known resident, add an optional callback that returns that person's numeric ID, as the `pickup` and `biryaniTill` entries already do. When it returns nothing, the slot is empty. A visitor made in any other way is outside `crowd.selected` and cannot be spoken to.

`crowd.selected` holds the nearest 43 bodies, or 26 on a phone, less any reserved. A full 48-place branch can have 43 people seated plus a line and staff, so not everyone can be a body at once. `visitors(branch)` is the true count and seat record, and seat choice reads it instead of the bodies. The game's own seat test looks only at `crowd.selected`, so milestone 3 also makes it refuse a seat claimed in `visitors`. People who walk inside a shop use `crowd.guidance`, which moves a body within 29 m of the player.

### Bread through the day

Bakers arrive 180 minutes before opening. A 07:00 bakery starts at 04:00, as job-bakery requires. The back room lights come on then and the front stays dark. Loaves go onto the front racks from 30 minutes before opening, evenly, and the rack is full at opening.

ShopStock owns the count. Until it exists, the filled share is 1 − 0.8 × (now − opening) ÷ (closing − opening). A 30-place rack holds 30 loaves at opening, 18 halfway through the day and 6 at closing. Round to the nearest loaf. Empty places start at the top shelf's right end. Leftovers are packed within 30 minutes after closing, and the rack is then empty until the next morning.

### What the player can do

1. **Order and collect.** FoodOrders and FoodDisplays own these. This item supplies the bar positions and the visible cup.
2. **Take a loaf from a self-serve rack.** On E down the hand starts to reach. At 360 ms the hand touches the loaf, and that single loaf leaves the rack. At 720 ms the gesture ends. The length matches the present `collect` gesture of 0.72 s in `life.ts`, but the rest is new. Today the player pays and holds the product at the press, there is no contact moment, and moving does not cancel. Do not use a `product` point for this. Register a provider with `interaction-arbitration`, whose handles already report contact, commit, miss, finish and cancel. The game ends a gesture on the first frame past its length. Holding E takes no second loaf. Pressing again before 720 ms is ignored, not buffered. Moving away or being hit before 360 ms cancels and the loaf stays. After 360 ms the loaf is in the hand. If another person takes it first, the hand closes on nothing and control returns at 720 ms. E on the empty place puts the held loaf back. This also needs the new provider, because product points are skipped while the player holds a product. The player pays at the till, and Inventory decides whether leaving is theft.
3. **Buy from a staffed rack.** Racks behind the counter have no take action. Order at the till, and the worker lifts the loaf from the rack.
4. **Sit in an armchair.** Use the FurnitureInteractions sequence: approach at 1.28 m/s for at least 300 ms, contact 250 ms later, settled 200 ms after that, and 350 ms to stand. A player already at the chair touches at 550 ms and is settled at 750 ms. FurnitureInteractions is only a spec. Until it is built, an armchair is a normal room seat, and sitting and standing happen at once, as they do for every seat today.
5. **Add milk or sugar.** This is a 1,200 ms gesture at the condiment stand with a cup in hand, through the same provider as the loaves. It changes no value.

Pressing E at the espresso machine does nothing for a customer. Behind the bar is staff space, and the access owner handles trespass.

### Sound

| Sound | Length | Full level within | Silent from |
|---|---|---|---|
| Grinder | 5 s × m | 1 m | 12 m |
| Steam | 22 s × m | 1 m | 10 m |
| Knock box | 0.2 s | 1 m | 10 m |
| Cup on ledge | 0.15 s | 1 m | 6 m |

Register them with `audio-system`, which shares 48 places across the whole game by default. Play at most three bar sounds at once in a room, dropping the furthest. This item must apply that limit itself. Every sound follows its visible step. The crowd murmur belongs to the ambience items.

## States and edge cases

- **No dependency service.** This is the state of the game today, so these fallbacks are the first thing built. Without ShopLayouts, use the authored room coordinates. Without FoodOrders, keep the present instant purchase and show the bar idle. Without RestaurantSeating, keep existing chairs and offer no outlet. Without BusinessHours, the branch is open whenever its door is today.
- **Loading.** Keep the old fixtures until all new models for that room are ready, then exchange them in one frame. If a model fails, keep the old set for the whole room and report it once. Discard a result from an earlier visit by its generation number.
- **Leaving and returning.** Seated people keep their leaving times. On return, remove those whose time has passed and add arrivals for the gap. After more than 240 minutes, rebuild the room from the formula, because every visit has ended by then.
- **Clock jumps and sleep.** Use the same rule. Do not play missed sounds or name calls.
- **Closing while someone is in line.** Orders already paid are finished. Others leave.
- **Power cut.** Set `powered` to false, stop grinders, machines and brewers, and unplug nobody. Laptops continue. This item only reports `powered` for the branch. FoodOrders decides what happens to each order: steps that need only hands go on, and an order not yet started is cancelled if its recipe needs power. Bread can still be sold.
- **Damage.** Register parts with the existing DamageModel profiles: `metal` for the machines, `wood` for racks, `upholstery` for armchairs and `plastic` for outlets. An unknown profile is silently treated as masonry apart from a console warning, so test these names. A broken machine stops espresso drinks only. A broken shelf drops its six places through physics, and the loaves become waste.
- **All sockets taken.** The place is still offered, with no power.
- **Player in a claimed seat.** Residents choose another place. They never push the player out, and the game does not limit how long the player stays.
- **Narrow room.** Remove fixtures in this order until the layout is valid: lounge bay, condiments, second bread rack, full bar replaced by small bar. Never remove the order point, the ledge or the clear route. If it still fails, leave the old room and report the unit.
- **Reload.** Save the mess value, the branch, and rack counts only while ShopStock is absent, under `waterloo.thing.1.cafe-and-bakery-interiors`, version 1. The feature module must supply `version`, `accepts(data)` and `save()`. Seated people are rebuilt. Newer or rejected data is kept, `ctx.saved` is undefined, and the host then skips every save by this item for that session. The room starts with mess 0 and the formula's bread count.
- **Failure in one branch.** Restore that room's old fixtures and leave the others running. Catch errors for each branch in both `setup` and `update`. An uncaught exception in `setup` stops every feature and the map. One in `update` releases this item and everything that depends on it until reload. If setup cannot finish, remove hooks in reverse order and still return a `service` whose calls report `disabled`, because a dependent that finds no service throws and stops the host.

## Interfaces

Put code in `src/things/cafe-and-bakery-interiors/`, Blender scripts in `tools/things/cafe-and-bakery-interiors/` and exports in `public/assets/things/cafe-and-bakery-interiors/`. Require `game-clock`, `save-state`, `resident-model`, `material-library`, `audio-system`, `food-and-drink-items`, `inventory-and-ownership` and `interaction-arbitration`, which exist in `src/things/` today. Milestone 1 also requires `capture-harness` and `performance-budget`, milestone 2 `damage-model`, and milestone 3 `navigation`.

Do not probe for unbuilt services with `ctx.get`. It throws unless the ID is in `requires`, and a required ID missing from the catalogue stops the whole host. Add each ID to `requires` in the change that ships that service. Until then use the fallbacks above. A later item that must be optional registers itself through `provide(role, adapter)` below. Put new text in `src/things/localized-text-system/messages.ts`.

### Provided: `CafeInteriors`

- `fixtures(unit, evidence)` returns fixture IDs, sizes, working areas and connections for ShopLayouts before it solves.
- `attach(unit, plan)` and `detach(unit)` place and remove the set.
- `station(branch, role)` returns the standing point and hand targets for `till`, `shot`, `milk`, `hand-off`, `brew`, `bread` and `bake`.
- `drink(ticket, elapsed)` returns the visible step.
- `outlets(branch)` and `power(place)` return outlet records and the nearest free socket.
- `rate(branch, instant)` returns customers an hour. `visitors(branch)` returns who is present, their visit type, place and leaving time.
- `mess(branch)` and `wipe(branch, worker, serial)` read and clean the bar.
- `subscribe(filter, listener)` reports `step`, `placed`, `seated`, `left`, `wiped`, `stocked`, `sold-out` and `power`, and returns its own removal function.
- `audit(city)` lists every site with its kind, evidence, fixtures and disposition. The city comes from `municipality(x, z)` in `held-props-and-grips/municipality.ts`.
- `provide(role, adapter)` accepts `layout`, `seating`, `display`, `orders`, `hours`, `crew` or `stock` and returns a removal function. The test doubles use the same call. An unknown role or a second adapter for one role throws at registration.

Returned records are frozen. A repeated serial returns the first result. Unknown branches, roles and event names throw instead of doing nothing. Events are sent after the change is complete. Each listener runs in its own `try`, and must only queue work, because it runs inside the update.

### Used

Only FoodItems below exists as code today. The names under the others come from their specs.

- **ShopLayouts:** `prepare`, `publish`, `station`, `validate`. It decides positions and routes.
- **RestaurantSeating:** `plan`, `places`, `surface`. It owns all tables and upright chairs. Its spec has no armchair, so this item owns `armchair` for shops and offers the same model to the wishlist item sofas-and-armchairs. If that item registers an armchair first, use it.
- **FoodDisplays:** `atStation`, `slots`, `points`. It owns the pastry case, chalkboard, menu and pickup shelf. This item asks for one pastry case for each baking station and one chalkboard for each confirmed list of specials.
- **FoodItems:** `consumer('cafe-and-bakery-interiors', provider)`, whose owner name is already in its list, then `preview`, `contact` and `cancel` on the returned handle. Also `ready`, `grip` and `support`. `support` returns nothing until `ready(key, revision)` has loaded the model. It decides who holds a cup.
- **FoodOrders:** `queue`, `read` and its events. The hands times and name calls are its own. This item never starts or finishes a ticket.
- **BusinessHours, CommercialTenancy, Employers and ShopStock:** hours, branch, staff and stock.

### Existing code

- **Keep** `espresso(m)` and `laptop(m)` in `src/furniture.ts` as loading and failure fallbacks. Keep `pastryCase`, `service` and `coffeeSign` in `src/foodrow.ts` until FoodDisplays adopts each caller.
- **Replace** the `espresso` prop, through one hook in `Room.prop`, for these callers: `eng-earth-gallery.ts`, `eng-pollock-life.ts`, `environment-commons.ts` (two), `foodrow.ts`, `health-cafe.ts`, `math-community.ts`, `nuri.ts`, `optometry-commons.ts`, `venues.ts` and `west-watson.ts` (two). Preserve each centre, yaw and height, except for the correction described under Coverage. Nuri and the campus rooms get the machine only, with no visitor programme.
- **Two callers need care.** `perimeter.ts`, the Black Hole Bistro, calls `espresso(m)` directly, so a hook in `Room.prop` never sees it. Edit that call or leave it. `tea.ts` belongs to bubble-tea-and-dessert-interiors and keeps the old prop.
- **Fit.** In `prop(name, x, z, a, y, s)` the fifth value is a height in metres and the sixth is the scale. The old machine is 0.896 m wide with three groups. Optometry uses scale 0.829 and one Environment counter uses 0.751, which are 0.743 and 0.673 m wide. `espresso-2` at 0.711 m fits the first place only. The second keeps the old prop. The two machines in `eng-pollock-life.ts` are 1.09 m apart, so 0.953 m machines leave 0.137 m. The old model's box centre is 0.088 m in front of its origin, so align the new body by its box, not its origin.
- **Existing soft seats.** `seat-<colour>`, `sofa-<colour>`, `seat-tub` and `table-lounge` already exist. Keep them where a room has them.
- **Replace** the random people only in rooms that this item has attached, so that no person appears twice. They come from `Room.prop` (`study`, `dining` and `seated`), from the health café's own `chair` helper, and at Williams from the authored `who` seats in `dining()`. Switch these entries off without removing them. All other rooms keep them.
- **Delete** nothing. Keep every existing `counter` point, label and product at its exact position. `food-and-drink-items/directory.ts` finds prices by the point's position in millimetres, so moving a counter by 1 mm loses its food.
- **Venue kinds.** `map-icon-set/campus.ts` already lists cafés, bakeries, tea and dessert shops. Check the audit against it and correct disagreements with evidence.
- **Tests to keep passing:** `food.test.mjs` and `district.test.mjs` in `food-and-drink-items`, and `activities.test.mjs`, `shops-photos.test.mjs`, `city-retail.test.mjs`, `map-icon-set.test.mjs`, `optometry.test.mjs`, `eng-earth.test.mjs` and `play.mjs` in `tests/`.

### Hooks for dependent items

- job-barista uses `station`, the drink steps as its task list, `rate`, `mess` and `wipe`. A player's step replaces the timed one.
- job-bakery uses the `bake` and `bread` stations, the 180-minute start and `stocked`. Ovens belong to commercial-kitchen-equipment. Without them, the bake station is a marked empty bay of 2,400 × 2,400.
- food-service-workers uses `station` for staff. retirees-routines books a morning group of four to six through `visitors`.
- social-coffee-and-food, social-dating-first-dates and social-language-cafes ask for adjoining places. Armchair pairs suit two people and a Shared table suits a group. A booked place is left out of the visitor formula.
- bubble-tea-and-dessert-interiors may reuse `hand-off` and `rate`, with its own late-night table.
- commute-mode-choice may treat a branch on a route as a stop, using `rate` only for display.

## Coverage

### Sites

On 24 December 2026 OpenStreetMap had 100 `amenity=cafe` and 27 `shop=bakery` features inside the City of Waterloo, and 83 and 20 inside Kitchener. That is 100 + 83 + 27 + 20 = 230 features. The wishlist's 101 cafés and 27 bakeries therefore match Waterloo alone, with one café fewer since that count. Kitchener is also required. Some features are bubble tea or dessert shops that are tagged as cafés, and one business can appear twice.

Each feature gets exactly one disposition:

| Disposition | Rule |
|---|---|
| `authored` | An existing room is kept and fitted |
| `generated` | CommercialTenancy confirms the branch and ShopLayouts has a unit for it |
| `waiting` | The branch is confirmed but there is no unit yet |
| `other-owner` | Bubble tea, dessert, campus society and quick-service shops, naming the owner |
| `duplicate` | Same business and address, naming the kept record |
| `closed` | A dated source shows that it has closed |

The totals must add up to the number of features read that day. Known chains keep their real names as existing map text. New cups, signs, packaging and machines use original artwork and no real logo.

### Existing rooms

- **Williams Fresh Cafe, 39606059.** This is a `coffee-bar`. Two machines stand at local (−2.884, −5.033) and (−3.811, −5.021), at height 1.059 and scale 1, so each is 0.896 m wide with a gap of 0.031 m. Their centres are 0.927 m apart, so 0.953 m machines would overlap by 26 mm. Move the second centre to x = −3.847, which gives a spacing of 0.963 m and a 10 mm gap. The back counter's top is at 1.068 and it runs from z −5.699 to −4.813. Centre both new bodies at z = −5.121, base 1.068. They then reach from −5.413 to −4.829, inside the counter, where the old machines hang over its front, and their tops at 1.601 stay under the cup rack, whose lowest part is at about 1.64. No grinder fits between them. One fits to the left, at about x −4.57 to −4.37. Keep the counters, both pastry cases, four boards, the urns, 48 places and 41 free seats. The other seven places hold authored people today. From milestone 3 the visitor formula takes over all 48. Add seven table outlets under the 14-place shared table, marked `inferred`. Add no armchairs or bread rack without a photograph.
- **Health café, level 1, in `src/health-cafe.ts`.** This is a `chain-counter`. Its machines are at (22.797, 44.223) and (23.970, 44.223), 1.173 m apart. The gap is 1.173 − 0.953 = 0.220 m, which takes one 195 mm grinder with 12.5 mm on each side. Keep the piano, seats and neighbouring bowl counter.
- **O.Hime Bakery, 2100330009.** This is a `bakery-cafe` known here for cakes and mochi. Keep the case, tea machines and four tables with 16 places, 14 of them free today. Add the hand-off ledge only if the 1.20 m route stays clear. Add no bread rack.
- **Tim Hortons counter in the Petro-Canada, 143670689, in `src/city-retail-rooms.ts`.** This is one place, not two, and it is a `coffee-kiosk`. Keep the case, queue posts and both points.
- **Phillip Street Shell, in the same file.** It has a brewer and a self-serve `pour-a-coffee` point. It is a shop, not a café, so keep it as it is and record it as `other-owner`.
- **Hooland Cafe, 2100250005.** Take the kind from current evidence before fitting it.
- **D Spot, The Bingsu Café, Heytea, Hero Tea, Yi Fang, Now Tea and Sweet Dreams** belong to bubble-tea-and-dessert-interiors.

### The want line

Espresso machines, pastry cases, pickup counters, laptop tables with outlets, armchairs and bread racks are all covered above, with pastry cases supplied by FoodDisplays. Students are the study visits and commuters are the takeaway visits.

## Art direction

**Silhouette.** The machine is a low, wide metal box with a cup rail on top and separate groups below. The grinder is a narrow post with a clear hopper. The two must be recognisable from the queue. The armchair is low and square with thin timber legs. The bread rack is a dark frame filled with rounded, uneven loaves.

**Materials.** Use the shared material library: brushed metal at 0.25 m scale and roughness 0.33 for machines, wood at 0.5 m and 0.57 for the ledge and rack, fabric with a 128 mm repeat for armchairs, plastic at roughness 0.41 for outlets, and glass with opacity 0.18 for hoppers. In the café finish use honey timber `#A66A41` and espresso brown `#49352D` with taupe `#90847B`, as RestaurantSeating does. Armchairs come in taupe, moss `#5E6650` and rust `#8C4F36`, chosen by unit ID so that a pair matches.

**Bread.** Crust runs from `#D9A15C` to `#8A4B22`. Vary each loaf by up to 8% in length and 6° in yaw, from its place ID. Dust round loaves lightly with flour. Repeated identical loaves are a failure.

**Wear.** Use the shared split of 20% clean, 65% used and 15% worn. Put wear at the steam wand, drip tray, ledge front and chair arms. Coffee rings follow the mess value. They are not baked in.

**Text.** Only gauge marks, the words HOT and MILK, and price cards appear. Cups show a handwritten first word of the customer's name in the detailed model only.

**Light.** The machine has a small warm status lamp, on only when powered. Rack lighting comes from the room's fixtures.

**Reference asset.** Compare finish and detail with the approved `bench` reference. If its approval is still pending, calibrate with the yellow-backed campus bench.

**Detail with distance.** Use the full model above 120 pixels, the middle model from 40 to 120 and the far model below 40. The present level-of-detail code measures the larger of projected width and height, and it moves to a simpler model only at 90% of a limit, so going away the switches fall at 108 and 36. The far model keeps the outline, main colour and rack gaps. Switching must not change the outline mask, and no colour channel may differ by more than 2/255 at the switch size. This limit is chosen to match the dependency specs. If a model fails, raise its switch size rather than hiding the change with a fade.

### Budgets

Every limit here is chosen. No model exists yet and nothing was timed. The builder must first measure the unmodified game at C, then declare the item's cost with `registerCost` in `performance-budget`. The worst room is a combined test café holding every fixture at its maximum count.

| Part | Count | Full model triangles | Total |
|---|---|---|---|
| Espresso machine | 2 | 6,000 | 12,000 |
| Grinder | 4 | 1,500 | 6,000 |
| Brewer, ledge, condiments, fridge | 4 | 2,000 | 8,000 |
| Bread rack and tray rack | 3 | 4,000 | 12,000 |
| Loaf | 60 | 300 | 18,000 |
| Armchair | 8 | 3,000 | 24,000 |
| Outlet | 30 | 120 | 3,600 |

One full room is 83,600 triangles. The middle models are limited to 25%, or 20,900 a room, and the far models to 5%, or 4,180. The worst street view has one full room, three middle rooms and eight far rooms: 83,600 + 62,700 + 33,440 = 179,740 triangles. Colour draws are limited to 24, 8 and 2 a room, so 24 + 24 + 16 = 64. Shadow draws are limited to 8, for the full room only. Tables, people, cases and boards count against their own items.

Use the shared material arrays and one extra pair of 512 × 512 KTX2 textures, colour and normal, for crust, gauges and stains. In BC7 or ASTC 4×4 each takes 349,552 bytes with all its smaller levels, so the pair takes 699,104 bytes, or 0.70 MB. All sites share this one pair.

## Milestones

```json
[
  {"title":"Build the bar and bakery fixtures and fit two real cafés","goal":"Deliver every fixture and loaf model with its finish and distance models, replace the espresso prop safely at Williams and the health café, and build the check command, the test doubles and the two test rooms."},
  {"title":"Run the bar and the bread wall through a day","goal":"Show each drink step from order times, live or from the test double, with matching sound, set cups on the hand-off ledge, track mess, and fill and empty bread racks from the 04:00 start to closing."},
  {"title":"Fill rooms with commuters and students who stay","goal":"Deliver outlets, armchairs, hourly customer rates, visit types and lengths, seat choice, and correct rebuilding after travel, clock jumps and closing."},
  {"title":"Cover every café and bakery in Waterloo and Kitchener","goal":"Give every mapped site one disposition, fit all available units, publish the hooks for dependent items and prove appearance, failure handling and cost across both cities."}
]
```

## Acceptance checks

### Setup for every check

These are instructions for the builder on Ralph, the Apple silicon Mac mini. Nothing here has been run for this spec. Poses C and B were measured by the authors of the dependency specs. The expected results below were worked out from code, data and the formulas above.

**What exists now.** The capture harness, the authored rooms at C, B and H, the clock, FoodItems and `window.walk` under `?qa` on localhost. The test rooms, the check command, `cafeCase` and every service listed as unbuilt under Interfaces do not exist.

**What milestone 1 delivers.** `node tools/things/cafe-and-bakery-interiors/check.mjs --case N --out DIR`, the two test rooms T, and `registerCapture('cafe-and-bakery-interiors', adapter)`. The adapter reads the case's `fixtures` entry, called `cafeCase` here. It installs small test doubles through `provide`: `layout` and `seating` for T, `orders` with a set kitchen time and multiplier, `crew`, `hours`, `stock` and a forced visitor list. A double stands in until the real service ships. The check is then run again with the real one, and the report says which was used.

Set time only with the harness case field `when`, never by replacing `Date.now` alone. Use `when: "2026-09-17T17:03:00-04:00"`, which is Thursday, minute 1,023, `sky: "Clear"`, `seed: 12345`, `viewport` 1,060 × 648 at scale 1 and fresh storage. Checks that need another time change `when`. Put `game`, `fonts`, `terrain`, `pose` and this item's own ready gate in `wait`. The harness pose is world `[x, z, yaw, pitch]` with `level` as text, and it rejects a stance that is blocked or pushed more than 0.1 m. The poses below are given in room coordinates, so convert them with the room's own `world` function.

The harness steps time by 1/60 s. An event due at t ms shows on the first tick at or after t: 350 ms is tick 21, 360 ms is tick 22, 500 ms is tick 30, 550 ms is tick 33, 720 ms is tick 44 and 750 ms is tick 45. Inputs start at tick 0.

- **C, Williams.** Call `walk.go(275.5, −261.2, 0.5, 0.18)`, level 1. Stand at local (2.350, 4.360), yaw 2.070796, pitch 0.34, chase distance 4.5 m. The wide view is from local (3.85, 2.56, 8.21) toward (0.491, 0.82, 4.36).
- **B, O.Hime.** Call `walk.go(229, −709, 0, 0.1)`, level 1. Stand at local (−2.36, −0.18), yaw −1.291168, pitch 0.055. The wide view is from (0.2, 2.55, 3.55) toward (−1.3, 1.5, −1.7).
- **H, health café.** Level 1. Stand at building-local (23.3, 47.3) facing the bar, toward −z, in the normal camera. This point lies between the bar-side chairs, which end at about x 22.21, and the booth partition, which starts at about x 24.41. The wide view is from (27.5, 2.6, 49.0) toward (23.4, 1.1, 44.2) and passes over the 1.207 m partition at about 1.70 m. Both are clear in the room code but have not been stood in.
- **T, test rooms.** Milestone 1 builds these from the layout generator's 16 × 20 m fixture A, which is only described in that spec: public door at (8, 0) and staff door at (14, 20). Build it twice, as a `coffee-bar` and as a `bakery-counter` open from 07:00 to 19:00. Use the normal camera 3 m inside the public door, and a wide view from the opposite public corner at 2.5 m height.

Save the normal view and the wide view for every check, plus the named edge case.

### Checks

1. Milestone 1 at T measures every fixture against the table, within 2 mm and 1 g. The full bar must total 2,203 mm before spare landing space and the small bar 1,716 mm. Load a bread rack with 30 round loaves, giving 6 × 800 = 4,800 g a shelf. Edge case: a 15,001 g shelf load is refused and 15,000 g is accepted.
2. Milestone 1 at C and H compares the old and new machines. At C the centres are 0.963 m apart with a 10 mm gap, and the bar still has 48 places and 41 free. At H one grinder fits in the 0.220 m gap. All present order points keep their label, position and product, and `food-and-drink-items` still finds the food at both Williams coffee points. Edge case: use `cafeCase` to make one model fail to load. The whole room keeps its old fixtures and one error is reported.
3. Milestone 1 at T narrows the coffee bar unit in 0.10 m steps, using the `layout` double, which tests overlap, reach and the 1.20 m route by itself until ShopLayouts ships. Fixtures disappear in the stated order. The 1.20 m main route, order point and ledge remain at every accepted width. Edge case: the first width that cannot fit keeps the old room and is listed in the audit.
4. Milestone 2 at C forces one espresso order with m = 1 through the `orders` and `crew` doubles. At 5.9, 6.1, 19.9, 20.1, 44.9, 45.1 and 75.0 kitchen seconds expect wiping, grinding, locking in, shot, shot, pouring and the cup on the ledge. Repeat with m = 0.8 and 1.2, which finish at 60 and 90 s. With m = 1 the order is ready and called at 85 s, not at 75. One grinder sound and one steam sound play per drink. Edge case: remove the barista at 30 s. The machine stops in that update, no cup appears, and the restarted drink needs its full time again.
5. Milestone 2 at T starts with mess 0 and makes 15 espresso drinks with wiping disabled, giving 30. Enable wiping and expect 0 after 15 s. Set 39 and 40 at closing and expect clean and messy. Fill all six ledge places and complete a seventh order. It goes to the pickup shelf or the landing and overlaps nothing. Edge case: cut the power during grinding. Sound and motion stop together and bread is still sold.
6. Milestone 2 in the T bakery sets the clock to 03:59, 04:00, 06:30, 07:00, 13:00, 19:00 and 19:30. Expect a dark shop, a lit back room, first loading, then 30, 18, 6 and 0 loaves on each rack. In a self-serve copy press E at tick 0 and again at tick 30. Exactly one loaf leaves, at tick 22, and control returns at tick 44. Then press E at the empty place and expect the loaf back. Edge case: move away at tick 21, 350 ms, and expect no loaf in hand.
7. Milestone 3 at C uses Thursday 15 October 2026, which is in reading week, so `phase` is `reading` and `teachingWeekday` is null. Set `when` to 08:00, 10:00 and 17:00 and enter fresh each time. Expect 17, 30 and 14 people seated in `visitors(branch)`. Do not count bodies, which stop at 43 or 26. Every seated person among the nearest bodies is in `crowd.selected` with a numeric ID and can be spoken to. At 08:00 they are 2 quick, 3 meeting and 12 study. At 17:00 they are 1, 4 and 9. Nobody appears twice. Edge case: force 60 study candidates. No more than 28 study and 43 people in total are seated.
8. Milestone 3 at C sets 08:45 on the default Thursday, with two baristas, and records ten game minutes. The rate is 60 an hour, so the expected mean over 100 seeds is 10 arrivals, with an accepted mean from 9 to 11. The default Thursday is a teaching day, and Williams is about 140 m in a straight line from the engineering forecourt, so first confirm with `navigation` that the walk is under 600 m. If it is not, set the distance in `cafeCase`. The rate is 60 at 09:09, 90 at 09:10 and 60 at 09:30. No waiting person stands in the bypass or in front of the ledge while not collecting. Edge case: close the branch. The rate becomes 0, paid orders finish and seated people are out within 10 minutes.
9. Milestone 3 at T places a laptop user 1.800 m and then 1.801 m from the only socket. Expect power, then none. Sit in an armchair from beside it. While FurnitureInteractions is unbuilt, expect the player seated on the next update. Once it ships, expect contact at tick 33 and settling at tick 45. A resident who wanted that chair chooses another. Edge case: leave for 30 minutes and then for 241 minutes. The first return keeps the people whose time is not over. The second rebuilds the room.
10. Milestone 4 runs `audit('Waterloo')` and `audit('Kitchener')`, then repeats with the sites in reverse order. Every feature has exactly one disposition, both runs match, and the totals equal the number of features in a dated query snapshot. Milestone 4 commits that snapshot with the item, so the check never depends on a live query. The 24 December baseline is 127 for Waterloo and 103 for Kitchener, and the snapshot may differ from it. Sites that are not map features, such as the Shell coffee point, are listed separately and not counted. At B the case, tables and points are unchanged and there is no bread rack. Edge case: a cake shop, a duplicate site and a café without a unit get no invented fixture.
11. Milestone 4 at C, H and T compares the detail levels at 120 and 40 pixels, and again at 108 and 36 while moving away. The outline masks are identical and no colour channel differs by more than 2/255. Capture a slow approach through the shop window. Edge case: a half-empty bread rack keeps its visible gaps in the far model.
12. Milestone 4 at C takes three warm renders and then 20 timed draws, each followed by a one-pixel readback. Take the 19th smallest, because 0.95 × 20 = 19. Run the unmodified game on the same machine first. The new result may be at most 2 ms slower. Isolate this item's draws in the worst street view: at most 179,740 triangles, 64 colour draws, 8 shadow draws and 0.70 MB of its own textures. Edge case: enter and leave ten times. Listener, texture and geometry counts return to their first values.

## Out of scope

- Ovens, mixers, sinks and dish areas belong to commercial-kitchen-equipment and back-of-house-rooms.
- Orders, payment, tips, wrong drinks, refunds and name calls belong to food-service-orders.
- Pastry cases, menus, chalkboards and pickup shelves belong to menu-boards-and-food-displays.
- Bubble tea, ice cream and dessert shops, student society cafés, drive-through lanes and patios have their own items.
- The playable barista and baker jobs, conversations, dates and group meetings are built by the dependent items.
- Player laptop use, phone charging and Wi-Fi are not included. The outlet record is ready for them.
