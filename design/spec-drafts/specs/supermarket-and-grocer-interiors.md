# Supermarket and grocery interiors

## Summary

This item fits out every grocer in Waterloo and Kitchener, from the T&T at Westmount Place to a one-room Indian grocery under an apartment tower. It adds what shelving, coolers and tills leave open: produce tables, wet walls, bakery cases, fish ice, live tanks, hot cases, bulk racks, baskets and carts. It also decides which departments a store has, how much of each, and which culture's food fills them. A player can fill a basket from real shelves, order sliced meat and pay at a belt. The two existing supermarkets keep their measured plans while their painted produce mounds become goods. Four supermarkets fall inside today's map, and the final milestone covers the rest of both cities.

## References

I opened the pages below on 24 December 2026 unless a line says otherwise. I did not watch video, visit a store or run the game. "Inherited" items were checked by the linked spec's author, not by me.

**Which grocers exist**

- [OpenStreetMap through Overpass](https://overpass-api.de/api/interpreter), snapshot 2026-12-24T10:29:02Z. I asked for `shop` values inside each city's boundary. Output: `Waterloo 79 {"supermarket":25,"convenience":35,"bakery":15,"butcher":2,"pastry":1,"cheese":1}` and `Kitchener 194 {"bakery":20,"convenience":107,"supermarket":46,"grocery":4,"butcher":7,"seafood":1,"greengrocer":3,"pastry":3,"deli":3}`. Take the names, addresses, hours and `cuisine` tags. Kitchener's 46 matches the wishlist. Its 64 for Waterloo equals 79 − 15 bakeries, so it probably (inferred) counted convenience stores.
- [Waterloo Region Specialty Grocery Guide](https://www.travelwithtmc.com/waterloo-region-specialty-grocery-guide/), undated, probably November 2020. Take the culture of each independent it lists. The Coverage table uses them.

**What each kind of store holds**

- Portuguese: [Torreense](https://www.torreensestore.com/), 223 Mill Street, Kitchener, since 1972. Take the departments (fish, cheese, charcuterie, bakery, olive oil, gifts, religious goods) and the Thursday fish delivery. [Toque Magazine](https://toquemagazine.com/2022/05/17/international-grocers-a-world-beyond-the-everyday/), 17 May 2022, adds wooden racks, the fish at the back, salt cod, ring loaves and clay cookware.
- Korean: [KW Korean Food Market reviews](https://wanderlog.com/place/details/11592191/kw-korean-food-market), 501 Krug Street, Kitchener, 2 July 2023 to 23 April 2025. Take the small size, homemade kimchi, fresh meat and the ice cream bar freezer.
- Eastern European: [Glogowski Euro Food reviews](https://www.restaurantji.com/on/kitchener/glogowski-euro-food-ltd-/), page updated 24 November 2026. Take the narrow aisles, the deli counter as the main draw, cured meats, cheese and candy.
- Middle Eastern: [Ammar's](https://ammarhalalmeats.com/), 317 Lancaster Street West, Kitchener, founded 2004. Take the halal butcher counter with groceries and its own hours. [Noor Food Market](https://wanderlog.com/place/details/3156285/noor-food-market--butcher), Waterloo, confirms a halal butcher and daily hours of 9:00 to 20:00.
- South Asian: [India Food and Grocery](https://india-food-and-grocery.wheree.com/), 272 Larch Street, Waterloo. Take spices, flours, vegetables, frozen food, samosas, sweets and pooja goods.
- Chinese: the existing rooms follow photographs cited in [checkout counters](checkout-counters-and-tills.md) and [drink coolers](drink-coolers-and-freezers.md) (inherited). [New City Supermarket listings](https://m.yelp.com/biz/new-city-supermarket-kitchener), read only as a search summary, describe fish tanks, roast duck and roast pig at 236 King Street East.

**Fixture sizes**

- Cart: [Unarco M141-TL](https://www.unarco.com/new-shopping-and-grocery-carts/single-basket-carts/large-shopping-cart-m141-tl/), 41 7/16 × 25 1/16 × 42 3/16 inches, 14 3/4 inch nesting, 48 lb, 180 L basket and 112 L lower rack.
- Basket: [Versacart 28 litre](https://versacart.com/products/plastic-shopping-basket-28-liter/), 19.2 × 13.3 × 10 inches, 1.3 inch nesting, 2 lb, 30 lb limit.
- Refrigerated produce wall: [Hussmann P4 data sheet](https://www.hussmann.com/ns/Technical-Documents/0378425C_P4.pdf), December 2003. Take the 96 3/8 inch (2448 mm) case, 46 1/4 inch (1174 mm) outside depth and 81 1/8 inch (2061 mm) section height.
- Produce table: [Bradley euro table](https://bradleyind.com/product/euro-table-produce-display-table-48-36-28/), 48 × 36 × 28 inches with a tilting top, and the [DGS orchard bin](https://www.dgsretail.com/P2787/Classic-Wood-Orchard-Display-Bin-With-4-Shelves-Casters-36W-36H-36D), 36 inches each way. I read both as search summaries.
- Bakery case: [FixtureDisplays self-serve case](https://www.amazon.com/Self-Serve-Bakery-Display-Shelves-WS-345ITDS4826B-NPF/dp/B0DTHSP6RL), 48 wide, 33 deep and 52 inches high, read as a search summary.
- Misting: the [Hillphoenix SSAM and SSFM manual](https://www.hillphoenix.com/wp-content/uploads/2018/02/SSAM-RG-SSFM-RG-display-case-i-o-manual.pdf), April 2016, note 2: "30 seconds misting at 6 minute intervals". That is for meat and seafood cases, so using it for greens is chosen.
- Produce codes: [plu.pro](https://plu.pro/plu-directory), search summary. Banana is 4011, Hass avocado 4225 and green pepper 4065.

**A source to avoid.** The [AgMRC rural grocery module](https://www.agmrc.org/media/cms/Module_6_Departments_and_Layout_in__F54DC02135F85.pdf) gives a department floor share table. A chatbot generated it, and its "5,000 square foot" parts add up to 5,700.

**How a strong game does it.** [Supermarket Simulator](https://store.steampowered.com/app/2670630/Supermarket_Simulator/), full release 19 June 2025 (store page read as a search summary, not opened), makes each shelf item a countable object that travels from shelf to carrier to belt. Take that continuity.

## Player experience

I walk into Waterloo Central for dinner. A stack of baskets stands just inside the door. I press E and the top one comes up on my left arm. The stack is one shorter.

The produce tables are the first thing I see. The peppers are separate peppers. I take two and there is a gap where they were. At the shelf I press E on a bag of noodles and it lands in my basket, not in my hand. A small line says "3 items, $11.27".

At T&T a fine spray comes on behind the greens, runs for half a minute and leaves the leaves shining. I ask for sliced meat. The person behind the glass picks up the piece, slices it, wraps it and passes me a packet with a printed weight. In the tanks, fish hang in the current, and one fewer swims there after the man ahead of me buys his.

Under the tower on Larch Street the shop is one room, with sacks of rice and flour by the door, a wall of spices and samosas in a warm case at the till. At a Portuguese shop on a Thursday the ice at the back is full of fish. On Monday it is clean and empty.

At the lane I set the basket on the belt, pay, and my food goes into bags. The basket drops onto the stack under the counter.

## Behaviour and numbers

Every size, time, mass, price, ratio and limit below without a source named beside it is **chosen**, for the reason given in its paragraph. Sizes are width × height × depth in millimetres. All stock counts, prices and lots belong to [ShopStock](shop-stock-and-assortment.md).

### How big each department is

`A` is the public floor of the unit in square metres. A pinned observation always beats these rules. The rules were fitted to the two supermarkets already in the game, so a generated store has the density of a real one.

| Quantity | Rule | At 20 m² | At 60 | At 249 | At 1162.5 | At 3502.2 |
|---|---|---|---|---|---|---|
| Produce table modules | min(40, ceil(A / 75)) | 1 | 1 | 4 | 16 | 40 |
| Frozen run, metres | min(38, A / 30) | 0.67 | 2.0 | 8.3 | 38 | 38 |
| Chilled wall, metres | min(46, A / 25) | 0.8 | 2.4 | 9.96 | 46 | 46 |
| Dry gondola run, metres | min(112, A / 10) | 2 | 6 | 24.9 | 112 | 112 |
| Checkout positions | min(24, ceil(A / 390)) | 1 | 1 | 1 | 3 | 9 |

The two right-hand columns are the building outline areas of Waterloo Central and T&T, used as `A` because neither room records its public floor separately. For a generated store, `A` is the sales floor inside the walls. Measured from [city-supermarket.ts](../../src/city-supermarket.ts) and [shops-market.ts](../../src/shops-market.ts), Central has 4 produce stands (16 modules), 37.7 m of frozen island, 46.6 m of chilled wall, 111.8 m of dry run (without its 14.4 m snack run at the front) and 3 lanes. T&T has 10 stands (40 modules), 38.6 m of frozen aisle island, 39.0 m of chilled wall, 101.1 m of dry run and 9 lanes. Positions change just above a boundary: 390 m² gives 1 and 391 m² gives 2. The lane cap is reached at 9,360 m².

Round frozen and chilled runs down to whole modules. Give any grocer at least one chilled bay and one freezer module, because a grocer without either reads as a corner store. So 20 m² gets one 1220 mm dairy bay and one 686 mm upright freezer, not 0.8 m and 0.67 m.

Use four formats. A *counter grocer* is under 60 m², a *corner grocer* is 60 up to but not including 250, a *market* is 250 up to but not including 1,000 and a *supermarket* is 1,000 or more. Format sets the carrier: counter grocers have six baskets and no carts, corner grocers twelve baskets, markets 24 baskets and ten carts, supermarkets 48 baskets and 40 carts. These suit the aisles that fit in each.

If ShopLayouts cannot fit the request, remove in this order and retry after each step: seasonal stack, orchard bins, bulk rack, bakery case, one gondola, one produce table. Never remove the till, the arrival space, the 1.20 m route, the last cold module or a culture's required department. If those alone do not fit, report `unfit` and keep the existing room.

### Where departments go

Ask [ShopLayouts](shop-layout-generator.md) for these adjacencies. Produce lies within 12 m of the entrance along the main route in generated markets and supermarkets. Neither pinned store obeys this: their nearest stands are about 17 m from the main door in a straight line. Keep those stands where they are. Service counters, tanks and chilled walls stand on the perimeter with their staff side toward back of house. Dry runs fill the centre. Frozen is the last department before the tills when space allows. Checkouts face the exit. The basket stack and cart bay lie inside the first 5 m, clear of the 1.50 m arrival square.

Request a 2.00 m clear aisle in supermarkets with carts and 1.60 m in markets. Two 637 mm carts side by side with three 100 mm gaps need 2 × 637 + 300 = 1,574 mm. T&T's dry aisles are 3.089 − 1.027 = 2.062 m clear and Central's are 2.685 − 1.027 = 1.658 m, so both pass two carts. Central's gap between its two frozen islands is 2.806 − 1.653 = 1.153 m. Mark it one-way for carts and keep it. Corner grocers use the 1.20 m main route, which matches the narrow aisles reported at Glogowski.

### New fixtures

Every module uses the furniture floor centre, X to the shopper's right, Y up and Z toward the shopper. Shelves, end caps and simple bins come from [RetailDisplays](retail-shelving-and-displays.md). Dairy, freezers, chests, meat, deli cases and drink bays come from [ColdCases](drink-coolers-and-freezers.md). Tills, belts and self-checkouts come from [Checkouts](checkout-counters-and-tills.md). This item adds twelve.

1. **Produce table**, 1200 × 980 × 850, 90 kg. The top slopes from 760 at the front to 980 at the back, which is atan(220 / 850) = 14.5 degrees and close to the 15 degree setting on the reference table. Two wells of 560 × 160 × 780 hold loose produce, 40 kg each. With 5 mm margins a 120 mm vegetable gives floor(560 / 130) = 4 columns and floor(780 / 130) = 6 rows, so 24 per well in one layer. A black mesh false bottom raises that layer and is never sold. Four modules back to back measure 2400 × 1700, inside the existing 2530 × 1755 blockers.
2. **Orchard bin**, 914 × 914 × 914, 28 kg. One 850 × 300 × 850 well for melons, cabbages, corn and pumpkins, up to 136 kg from the reference's 300 lb.
3. **Wet wall bay**, 1224 × 2061 × 1174, 260 kg, half of one P4 case. Two decks each have two regions of 560 × 260 × 480. The case holds 2 °C, the same as dairy. That needs its own ColdCases profile, because ColdCases' `setClimate` sets the air of the room, not a case. Bays stand 1.224 m apart and need a 1174 mm deep corner to themselves. At T&T put ten bays on the back wall, between room x 0.32 and 12.56 with their backs at z −22.73, and nine on the side wall with their backs at x 14.04, from z −21.54 to −10.52. That is 23.3 m in place of the two painted walls of 12.643 and 11.089 m. Their fronts reach x 12.87, and the last bay ends 0.23 m before the existing cold case at z −10.289. Central has no produce wall today, so it gets none in milestone 1.
4. **Bakery case**, 1219 × 1321 × 838, 85 kg. Three shelves behind two lift-up acrylic doors, with tongs on a cord and a slot for bags. Each shelf has two 560 × 200 × 600 regions.
5. **Ice counter**, 1500 × 1250 × 1000, 140 kg. A stainless tray slopes 10 degrees toward the shopper with 80 mm of ice, a 300 mm glass guard and a rear staff side. Whole fish lie in eight 170 mm lanes.
6. **Live tank**, 1881 × 1900 × 1400, 210 kg dry. Two stepped tiers match T&T's 1.881 m divisions. Each tier holds 1800 × 420 × 400 of water, or 302.4 L, near the 272 L of a listed three-tier unit's single tank. Each tier shows up to five animals, so T&T's four modules show up to 40, as its room draws now. Nobody serves there today: T&T's clerks stand at the kitchen and lanes only.
7. **Hot case**, 1200 × 700 × 600, 45 kg, on a counter. A rail carries six hanging pieces, with a lit pan of three wells below. Food is held at 63 °C.
8. **Bulk rack**, 1200 × 1500 × 600, 70 kg. Eight clear bins in two tiers with lids and scoops, for nuts, lentils, dates, candy and flour.
9. **Sack base**, 1972 × 173 × 1611, 40 kg, copied from Central. It carries six stacks of up to five 633 × 156 × 747 sacks, or 30 sacks. The two bases hold the 60 sacks counted in the merchandise spec.
10. **Cart**, 637 × 1072 × 1053, 21.8 kg. Nested pitch is 375. A row of n is 1053 + 375 × (n − 1) long: 1053 for one, 1428 for two and 4428 for ten.
11. **Basket**, 488 × 254 × 338, 0.9 kg. A stand base is 100 high, and a stack is 100 + 254 + 33 × (n − 1): 354 for one and 717 for twelve.
12. **Scale post**, 300 × 1400 × 300, 12 kg, with a 10 kg dial scale and a roll of thin bags. Provide one per eight produce modules, rounded up.

### Baskets and carts

A basket accepts an item when all three tests pass. The item's three sides, sorted, fit within 440 × 290 × 240. The total mass stays at or below 13,600 g (the reference's 30 lb). The total box volume stays at or below 60% of 31.0 L, which is 18.6 L, because boxes never pack perfectly. A 95 × 235 × 95 carton is 2.12 L, so eight cartons use 17.0 L and the ninth would need 19.1 L and is refused. An 8 kg rice sack is 747 mm long and never fits.

Make the basket an Inventory unit with one bin of 440 × 290 × 240 inside, 13,600 g, 18,600,000 mm³ and 60 items. Inventory then applies the rule and throws `size` ("Too long") or `capacity` ("Too heavy" if mass is over, otherwise "Full"). It also limits everything one person carries to 20,000 g, so a full 14,500 g basket leaves 5,500 g for other belongings. Show that refusal, `carried`, as "Too heavy".

Carry the basket on the forearm, not in a hand slot. In a hand, Inventory takes both hands once an item passes 5,000 g, which a basket does with 4,100 g of goods, and Grips refuses every reach while either hand holds something. An Inventory slot named `forearm`, matching the basket's `socket`, avoids both. Grips accepts only `back` and `shoulder` as worn places today, so milestone 2 needs its owner to add `forearm` on the left side. A single item over 5,000 g still needs both hands: set the basket down to load it.

A cart uses the same rule with 108.0 L and 45 kg above, and 67.2 L and 25 kg on the lower rack. Sacks go below. One child seat stays folded.

Items settle in the order they were added, largest face down, in up to three layers. Show every item up to 24 in a basket or 60 in a cart. Past that, keep the first ones drawn and hide those fully covered. Counts always come from Inventory's list of units inside the carrier.

### Taking, returning and paying

- Look at the stack within 1.5 m and press E. The hand reaches the handle at 0.25 s, and the basket is on the forearm at 0.60 s. Its worn place comes from [Grips](held-props-and-grips.md). Both hands must be empty to take it or to shop with it. If one is full, the prompt reads "Free your hands".
- With a basket on the arm, E on a shelf region puts one item in the basket. Contact happens at 0.30 s and release at 0.55 s. Stock moves once, at contact, through `ShopStock.pick`, with the basket as the destination. The unit is then in the shopper's unpaid custody and the shop still owns it. ShopStock's `release` ends holds only and does not bring it back.
- Look at a shelf region holding the same line and hold E for 0.5 s to put the newest matching unit back. ShopStock's spec allows this return but names no call for it, so ask its owner for `putBack(unit, region, revision)` in milestone 2. If the shelf is full, the prompt says so and nothing moves.
- The held-item line shows the count and the running total for 2 s after each change. It is hidden otherwise.
- T sets the basket on clear floor 0.6 m ahead. This is new: today T drops a satchel or throws the item in hand, in `connections.ts`, and that key handler must check for a basket first. The basket keeps its goods, still unpaid. E picks it up again.
- At a staffed lane, E starts a Checkouts sale with the basket's units through `preview` and `begin`. (`Checkouts.attach` connects a stock provider, not a basket.) Goods move to the belt in reverse order. At a self-checkout, lanes 2, 5 and 8 at T&T, the shelf takes only 300 × 350 × 300, so the basket stays on the floor and goods are scanned one at a time. Those lanes take no cash. After payment, paid goods go into bags at the bag point and the empty basket joins the under-lane stack. Staff return those baskets to the door when the lane stack reaches twelve.
- Goods taken out unpaid stay in custody as shop property. They cannot be eaten, given or sold. Where a store has a gate, [RetailDisplays](retail-shelving-and-displays.md) reports the crossing. Until shoplifting-and-loss-prevention exists, there is no accusation. When the player is 60 m from the store's door, or the room unloads, one committed `ShopStock.recover` takes every unpaid unit and the basket goes back to its stack, with the message "Unpaid items were returned". Recovered goods wait in the back for inspection, then staff `fill` the shelf. They do not reappear on it at once. Submit each batch with current revisions, and read them again if refused as stale.

Until push-wheeled-things exists, carts are solid parked objects with no prompt. A cart in a nested row is held by its neighbours. A free cart gives way to a walking body with its brake friction, 0.4 of its weight, or 21.8 × 9.81 × 0.4 = 85.5 N.

### Service counters

A counter runs one order at a time: idle, waiting, ordering, preparing, handing over, idle. One customer stands at the glass and at most two wait behind, matching the checkout lanes. The order is taken in 100 g steps from 100 g to 1,000 g, with 200 g selected first. Whole fish and hot pieces are ordered by count, one to four.

Preparation takes 4 s plus 1 s per 100 g: 5 s at 100 g, 6 s at 200 g and 14 s at 1,000 g. Whole fish takes 12 s. The clerk's hands move the actual piece, slicer, paper and packet through [smart-object-actions](smart-object-actions.md). Price in cents is `(centsPer100g × grams + 50) div 100`. At 433 cents per 100 g, 200 g costs (86,600 + 50) div 100 = 866 cents. The packet is a held item, 160 × 40 × 120, tagged with weight and price and paid for at the till. In a store with one till, the same person does both jobs and finishes the current customer first.

At T&T, milestone 3 adds a clerk at the north end of the tank, room (−32.9, −5.0), which is clear floor. Append that `r.patron` call after every existing one. Resident IDs count the order of those calls, so an earlier one would change who the later people are. The player can talk to them only while `crowd.selected` holds them. Shoppers stand still today, so until shopping-behaviour exists, only the player and lab actors take baskets.

A customer buying a live fish causes one animal to be netted, and the tank count drops by one. Animals swim at 0.05 to 0.15 m/s, stay 40 mm from the glass and never overlap. At zero animals the pump and light stay on.

### Freshness you can see

Each wet wall mists for 30 s in every 360 s, so it is dry for 330 s. Offset each wall by its placement serial × 47 s, modulo 360, so two walls rarely start together. At 0 s spray begins, at 29.99 s it is on and at 30.00 s it is off. A bay stops spraying while a hand is within 0.5 m and does not add the time back. Leaves get a wet film that rises over 5 s and dries over 120 s. Drops never pool on the floor.

Produce shows its real count. Bread and hot food also follow count, so a case looks sparse at the end of the day. Staff refill from a trolley when ShopStock publishes a delivery, never by appearing goods in view.

When [ShopStock](shop-stock-and-assortment.md) marks a store closed, close the hot case, cover the ice counter and pull a night blind down each wet wall over 4 s. Reopen in reverse. Ice counters show fish only on the branch's fish days. Torreense's day is Thursday, and its Friday and Saturday hold what is left.

### Which culture fills the shelves

Each branch names one primary culture and up to two others. A pinned store may mark a required department `absent` with its reason. Central does so for the wet wall, because its measured plan shows none. The program sets required departments, the share of dry regions given to its own lines and the language order on signs. The other regions use ShopStock profile 1 (Grocery) and profile 17 (Produce stalls).

| Culture | Required departments | Own dry share | Lines to import first | Signs |
|---|---|---|---|---|
| Chinese | wet wall, rice sacks; tanks and hot case in supermarkets | 70% | jasmine rice, dried noodles, instant noodles, light soy, oyster sauce, chilli crisp, dried mushrooms, frozen dumplings, bok choy, gai lan | English, Chinese |
| Korean | two chilled kimchi bays, ice cream bar chest | 80% | cabbage kimchi, radish kimchi, gochujang, doenjang, ramyeon, seaweed, rice cakes, fish cake, short-grain rice, natto | English, Korean |
| South Asian | sack base, bulk rack, warm case at till | 80% | basmati, atta, toor dal, chana, cumin, turmeric, ghee, pickle, frozen paratha, paneer, okra, samosa | English, Hindi or Punjabi if shown |
| Middle Eastern | halal service counter, bread rack, bulk rack | 65% | pita, bulgur, tahini, olives, labneh, dates, za'atar, rosewater, canned fava beans, pistachio baklava | English, Arabic or Persian if shown |
| Portuguese | ice counter, deli case, bread rack | 75% | salt cod, tinned sardines, piri piri, olive oil, chouriço, island cheese, ring loaf, custard tart, tinned coffee | English, Portuguese |
| Eastern European | deli case (two if at least 100 m²), bread rack | 75% | smoked sausage, farmer's cheese, rye loaf, perogies, sauerkraut, pickles, buckwheat, wrapped candy, black tea | English, Polish or Ukrainian if shown |
| African and Caribbean | freezer, sack base | 70% | yam, plantain, cassava flour, palm oil, scotch bonnet, dried fish, black-eyed peas, malt drink | English |
| Latin American | chilled bay, hot counter | 70% | corn tortillas, masa flour, dried chiles, black beans, tomatillos, fresh cheese, banana leaf | English, Spanish |
| Southeast Asian and Filipino | freezer, rice sacks | 70% | fish sauce, rice paper, coconut milk, cane vinegar, pancit noodles, banana sauce, lemongrass | English, Vietnamese or Tagalog if shown |
| Mainstream | produce, deli, bakery, dairy | 0% | profile 1 and 17 lines | English |
| Bulk and organic | four or more bulk racks | 40% | oats, almonds, lentils, chocolate, honey, soap refills | English |

The shares are chosen so the culture is obvious from any aisle while milk and eggs remain. Apply a share as `floor(share × regions)`: 70% of 1 region is 0, of 2 is 1 and of 20 is 14. If that gives 0, give the store's own lines the single region.

A listed line is a request, not a price. ShopStock accepts it only with a dated price, size and language from a shelf photograph, flyer or store page for that branch, or for another branch of the same culture. Until a line is imported, its region uses profile 1 or 17. A region with neither stays empty with a clean shelf. Packs use fictional makers and correct everyday words. Never print a real brand or logo.

Produce stickers carry the standard four-digit code, for example 4011 for bananas. Organic adds a leading 9, giving 94011. Import the other codes from the official list with the stock rows.

### Breaking and spilling

Fixtures use the wood, steel, acrylic, glass, wire and ice materials with their own collision. [Physics](physics-and-ragdoll.md) and [damage-model.md](damage-model.md) resolve hits.

- Fixed tables, walls, tanks and counters do not move when a person hits them. The person stops or stumbles by the body rules.
- A cart that hits a person below 1.0 m/s makes them step aside. From 1.0 up to but not including 2.5 m/s they stumble, and at 2.5 m/s or more they fall. The cart keeps the equal and opposite impulse. These bands are chosen between a slow walk and a run, and push-wheeled-things may replace them. Built Physics would never make this fall: it drops a person only when the hit would change their speed by 3.2 m/s, and an empty cart at 2.5 m/s changes a 75 kg adult's by 2.5 × 1.1 ÷ (1 + 75 ÷ 21.8) = 0.62 m/s. So at 2.5 m/s this item asks the Physics owner for a down decision. The step and stumble are new motions, since no feature has them.
- A basket dropped from the arm keeps upright goods up to 0.5 m of fall. Beyond that, all loose goods leave as bodies. Eggs and jars break by their own rules.
- Broken tank glass empties one 302.4 L tier at 5 L/s, so in 60.5 s. Water covers at most 12 m² of floor and runs to a drain. The game has no spill or drain service, so this item draws and times both. Animals slide out with it, and staff put them in a bucket. That tier shows no stock until repaired.
- Broken wet wall lines stop misting. A power loss stops mist, lights, pumps and the hot case at once, and temperature then follows ColdCases. Nothing cuts a building's power today, so this item's `setPower(unit, on)` takes the state and passes it to `ColdCases.setSupply`. A later power service calls the same function.

## States and edge cases

- **Nobody serving.** The counter prompt reads "Closed" with the return time from CommercialTenancy. Goods inside stay behind glass.
- **Two hands, one item.** The first valid contact wins. The other person's reach ends with an empty hand and no charge.
- **The player walks off mid-order.** Before slicing starts, the order ends. After it starts, the clerk finishes, sets the packet on the counter and holds it for 60 s. Then it returns to the case as a packet for sale.
- **Till closed with a basket in hand.** The nearest open position takes it. If all are closed, the attendant asks for the basket at the door. The basket stays where it is put.
- **Closing time.** At closing, no new baskets are given. A player inside may still pay for 5 minutes, then unpaid goods are recovered and the clerk asks them to leave. Nothing walks a player out of a shop today, so keep the exit open.
- **Empty stack.** The prompt is absent. Shoppers use their hands and take at most two items.
- **Full basket.** Show the refusal's reason. Nothing leaves the shelf.
- **Fall, arrest or injury.** The basket drops with its goods. The goods stay in unpaid custody for 120 s, then `ShopStock.recover` returns them for inspection.
- **Occupied floor.** A basket cannot be set down in a door swing, on a person or on the 1.20 m route's centre 0.60 m. Try left, right and behind, then refuse.
- **Late or failed loading.** Keep the existing room fully drawn and usable until every new fixture, stock binding and collision shape is ready. The room is one merged mesh today, so the swap needs a room builder that can leave out the old fixtures. Swap in one update while the player is outside the room. If one provider fails or arrives with an old revision, discard the ticket, keep the old room and report `held`.
- **Unload.** Finish or cancel hands first, then recover unpaid goods and release claims once. A second attempt does nothing. A result that arrives after release is ignored.
- **Save and restart.** Save paid goods, tank damage and fixture damage through their owners. Every pick is an Inventory commit, and Inventory saves its journal, so unpaid goods in a basket do come back after a restart. On loading, before the first basket prompt, recover every unpaid unit and return every basket to its stack in committed batches. If that stops halfway, the next start finishes it.
- **Doors, walls and glass.** Reach never passes glass, a wall, a shut lid or a closed case. Bakery doors must be open first. Produce tables can be reached from the shopper side only.
- **Touch and controller.** The same actions use the shared use control. Order size steps with the same left and right controls as other counters. No action depends on hover.
- **Portrait screens.** The basket line wraps to two lines and never covers the use prompt.
- **Reduced motion.** Mist becomes a steady wet film with a faint still haze. Timers do not change.
- **Bad source data.** An OSM name without a proven unit creates no store. A closed or moved business follows CommercialTenancy at its effective date.

## Interfaces

Put code in `src/things/supermarket-and-grocer-interiors/`, Blender sources in `tools/things/supermarket-and-grocer-interiors/` and models in `public/assets/things/supermarket-and-grocer-interiors/`.

**What exists today.** Inventory, Economy, Grips, food and drink items, interaction arbitration, material library, game clock, save state, resident model, physics, damage model, level of detail, performance budget and the capture harness are built. ShopLayouts, Merchandise, ShopStock, RetailDisplays, ColdCases, Checkouts, CommercialTenancy, Back-of-house rooms, smart-object-actions, menu boards and self-checkout screens are specs with no code. Anything said here about those is what their specs promise.

A setup error, or a `requires` entry that is not present, stops every feature and the map. So list only built features in `requires`. Export `connectGroceries(ctx, providers)`, which milestone 1 calls with whichever unbuilt providers have landed. If one is absent, `propose` still works, `bind` returns `held` with the provider's name and the old room stays. Catch errors in this item's own setup and report them as `held` too. No milestone can replace a fixture before its provider exists: milestone 1 needs ShopLayouts, Merchandise and ShopStock, plus ColdCases for wet walls. Milestone 2 adds Checkouts and the Grips `forearm` place, milestone 3 smart-object-actions, and milestone 4 CommercialTenancy.

Refuse an unknown fixture kind, role, culture, event filter or line with its name. Never ignore it. Inventory calls its listeners one after another inside each commit, so this item's listener only marks a store as changed, and the next `update` does the work.

Expose `GroceryStores`:

- `propose(unit, evidence)` returns the format, culture program, department list, module counts and layout requests, or `unfit` with reasons.
- `bind(plan, providers, signal)` returns one ticket for fixtures, collision and stock regions. `release(ticket)` is safe to repeat.
- `departments(unit)` and `locate(unit, line)` return department zones and the aisle, side and region of a line.
- `equivalents(line)` returns same-use lines in order: same product in another size, same product from another maker, then same family. It returns an empty list if there are none.
- `points(unit, role, observer)` returns entry, stance and exit for basket, cart, produce, counter, clerk, attendant and restock.
- `carriers(unit)` returns baskets and carts with owner, contents, mass, volume and position. `carry.begin(request)`, `carry.contact(token, evidence)` and `carry.cancel(token)` move one item or carrier.
- `serve.begin(request)`, `serve.cancel(token)` and `serve.state(unit)` run service counters.
- `mist(unit)`, `setOpen(unit, state)`, `setPower(unit, on)`, `impact(event)`, `subscribe(filter, fn)` and `audit(city)`.

Events are `basket`, `added`, `returned`, `recovered`, `order`, `served`, `mist`, `blind`, `tank` and `broken`. Each carries the store, item, time and revision.

**What this item uses**

- [ShopLayouts](shop-layout-generator.md) solves and publishes the plan. This item only sends requests and pinned observations.
- [Merchandise](shop-merchandise-generator.md) draws all goods and tags. Call `registerFixture(source, revision, records)` starting at revision 1. This item never draws a pack.
- RetailDisplays, ColdCases and Checkouts keep their own hardware, prompts and doors.
- [CommercialTenancy](commercial-unit-tenancy.md) decides which business is in a unit, its name and hours. [Back-of-house rooms](back-of-house-rooms.md) supplies the grocery stockroom.
- [Menu boards and food displays](menu-boards-and-food-displays.md) owns boards above hot counters. Food effects belong to [food and drink items](food-and-drink-items.md).

**What dependants get**

- job-grocery-clerk: `points` for till, counter, restock and closing, `locate`, produce codes and `setOpen`. Its trolley and pallet use the restock points.
- job-grocery-shopper: `locate`, `equivalents`, `carriers` and the basket actions.
- waterloo-central-supermarket: the pinned plan and fixtures. That item owns its kitchen, façade and history.
- costco-waterloo and big-box-stores: fixtures and departments, with no lane cap once they pin their own count.
- [Vending and self-checkout screens](vending-and-self-checkout-screens.md): kiosk places from Checkouts and one attendant stance per self-checkout group, 1.2 m from the rear pads with every screen in view.
- newcomer-and-cultural-community-life: the primary culture and required departments of each branch.
- shopping-behaviour: carriers, department zones and queue points. Until it exists, keep today's still shoppers at the same count.
- push-wheeled-things: the cart mesh, handle grips at 1,000 mm, four caster axes and contents. parking-lot-fixtures uses the same cart for its corrals and owns every cart outside the door.
- alcohol-cannabis-and-age-rules: a zone marked `restricted`, off until that item supplies it.
- event-thanksgiving-dinners and event-valentines-day: a seasonal stack point near produce, with stock from ShopStock.
- ambience-retail-interiors: mist, pump, slicer, basket and cart positions. Until it exists, play the short local sounds only.

If any provider is missing, keep the old fixture for that part. There is never an old and a new fixture in the same place.

**What this item replaces**

`island` and `crates` in [shops-market.ts](../../src/shops-market.ts) are used only there and in [city-supermarket.ts](../../src/city-supermarket.ts). Retire them after both rooms adopt. `stock` is also imported by city-albert-rooms, city-court-services, city-icon-food, city-lester-service, city-retail-rooms, shops-west-food and shops-west. It stays until RetailDisplays and ColdCases retire it. Replace the `seafood` tank geometry, but keep its sign, tiled wall and zone. Room cleanup, seats and patrons keep working. `serveShop` already does nothing in these rooms, because it returns at once when a room has a product point.

**Food points that must stay.** T&T has nine `r.counter` product points, Central six and Temi's two. [directory.ts](../../src/things/food-and-drink-items/directory.ts) records each by building, level and position in millimetres. Keep every point and label where it is. If one must move, or a new room adds one, its owner regenerates that file with `tools/things/food-and-drink-items/directory.mjs`. Today E at such a point hands over food with no basket. When a new shelf or case covers the same goods, one press goes to one of them: the new fixture if it is in reach and stocked, otherwise the old point. Keep T&T's kitchen and Bakery and Central's kitchen, and add the hot and bakery cases beside them on proved clear floor. [retail.ts](../../src/things/food-and-drink-items/retail.ts) already has stock-backed `pick`, `scan` and `tender` steps for one unit. Reuse its reach rule, 1.2 m with a clear line, for shelves.

Keep the assertions in `tests/shops.test.mjs`, including nine registers, the SEAFOOD, BAKERY, DAIRY, MEAT and PRODUCE signs within 1 m of their places, the KITCHEN sign, two doors and at least nine product approaches with more than 24 clear standing positions each. Baskets, carts and tables must not take those positions. Also run `tests/city-retail.test.mjs`, `tests/inventory-and-ownership.test.mjs`, and under `src/things` the food (`food.test.mjs`, `district.test.mjs`), Grips (`grips.test.mjs`, `orders.test.mjs`) and Economy (`commerce.test.mjs`, `ledger.test.mjs`) tests. `tests/world.mjs` and `tests/activity.mjs` are helpers those tests import, not tests. Saves gain no new field from this item, but each pick, return and recovery adds one entry to Inventory's saved journal.

## Coverage

**Inside today's map.** Building outlines in the 13 December 2026 [campus extract](../../public/assets/campus.json) span −1455.54 to 1571.69 m east and −1411.57 to 1467.61 m south. I placed the OSM records on that grid. Four `supermarket` records fall inside a drawn building:

| Store | OSM record | Building | State now | Program |
|---|---|---|---|---|
| T&T Supermarket, 50 Westmount Road North | n1654542143 | 225058918, 3,502.2 m² | furnished | Chinese, with Korean and Southeast Asian |
| Waterloo Central, 140 University Avenue West | w555850424 | 555850424, 1,162.5 m² | furnished | Chinese |
| Rong Natural Food Store, 308 Lester Street | n7165698682 | 565144326, apartments | no shop | Chinese is a guess from the name; confirm first |
| India Food and Grocery, 272 Larch Street | n8826295178 | 438272567, apartments | no shop | South Asian |

Your Independent Grocer at 75 King Street South falls at about 1463 east, 694 south, inside the extent but with no drawn building. It joins when its block does. The map gives Rong's and India Food's buildings no door and no room to enter today. Both need a unit, floor and entrance from CommercialTenancy before they can open. Temi's Afro Mart, building 2100280115, 144 m², is furnished now. It gets the African and Caribbean program although OSM does not list it as a supermarket.

**Both cities.** The final milestone covers all 71 `supermarket` records:

| Program | Waterloo (25) | Kitchener (46) |
|---|---|---|
| Mainstream | 11 | 22 |
| Discount warehouse, shell owned by big-box-stores | 2 | 2 |
| Bulk and organic | 4 | 2 |
| Italian or European specialty | 1 (Vincenzo's) | 1 (Italo Foods) |
| Chinese and Southeast Asian | 3 | 2 (New City, Bến Thành) |
| Korean | 0 | 1 (KW Korean) |
| South Asian | 2 (India Food, Swagat) | 6 (both Indian Supermarkets, Om India, Onkar, Tasty Grains, Asian Food Land) |
| Middle Eastern and halal | 2 (Kishki, Noor) | 4 (Amiri, Ammar, Oma, Sadaqat) |
| African and Caribbean | 0 | 2 (Beerbaul, Tena Injera) |
| Culture not proven | 0 | 4 (Roua, Eastern Prince, Chelsea, Stop to Shop) |

The columns add to 25 and 46. A store of unproven culture uses the mainstream program until a photograph or store page settles it.

Add grocers that OSM files under other tags. Eastern European: Glogowski (`greengrocer`), Jasna's, Dorel's and Tasty Deli (`deli`), Taste of Europe and Montenegro Foods (`butcher`). Produce: Legacy Greens and Markatoo. Others: Aryana, Bombay Spices, Tosyn, SMK, Afri-Can, Midat, J and P Filipino, Mi Tienda Latina, America Latina, Onkar's `convenience` branches, Full Circle and T&J Seafoods. Torreense does not appear in the query at all, so add it from its own site. Ordinary convenience stores, including Farah Foods beside campus, belong to convenience-store-interiors. Bakeries and butchers without groceries belong to their own shop items.

St. Jacobs market stalls, farm stands and the Kitchener Market hall are separate items.

`GroceryStores.audit(city)` lists each record once as `complete`, `held` with a reason, or `other owner`. Nothing may be missing or counted twice.

## Art direction

Aim for a store open for years. Tables have scuffed kick plates, price rails have old tape marks and basket handles are worn pale. Chain stores are brighter and more regular. Small grocers are denser, with goods to the ceiling and handwritten cards. Let the food, counters and sign language carry each culture, not decoration.

Use the brick house window bay as the reference for material detail and the backed bench for metal and wood edges, from the [approved reference set](art-reference-set.md). Compare tables beside the bench. Use materials from [material-library](material-library.md). Main colours are pale timber #C9A977, black mesh #2B2B29, stainless at roughness 0.33, warm white #E2DDCF and one accent from the store's own sign. Central keeps chartreuse checkouts and blue aisle signs. T&T keeps its department wall lettering.

Light produce at 3000 K, meat at 3500 K and dry aisles at 4000 K. These are chosen to separate departments. No fixture casts more than one shadow-casting light.

Model rims, casters, wire, hinges, tongs and scoops in Blender. Do not paint them on. Wet leaves darken by 12% and drop to roughness 0.25. Water has slow caustic movement and one bubble column per tier.

**Budgets.** These triangle, call and texture limits are chosen, and no model exists to measure yet. The third column is the most of each that could be visible at T&T.

| Asset | Full / middle / far triangles | Visible | Shown full | Shown middle |
|---|---|---|---|---|
| Produce table | 1200 / 400 / 120 | 40 | 8 | 32 |
| Orchard bin | 1000 / 350 / 100 | 8 | 2 | 6 |
| Wet wall bay | 2400 / 800 / 240 | 19 | 4 | 15 |
| Bakery case | 2000 / 700 / 200 | 8 | 2 | 6 |
| Ice counter | 1800 / 600 / 180 | 4 | 1 | 3 |
| Live tank | 2600 / 900 / 260 | 4 | 2 | 2 |
| Hot case | 1500 / 500 / 150 | 2 | 1 | 1 |
| Bulk rack | 1600 / 550 / 160 | 8 | 2 | 6 |
| Sack base | 600 / 200 / 60 | 2 | 1 | 1 |
| Cart | 6000 / 1500 / 400 | 50 | 10 | 40 |
| Basket | 900 / 300 / 80 | 60 | 12 | 48 |
| Scale post | 600 / 200 / 60 | 10 | 2 | 8 |

The planned mix is 109,500 full plus 114,700 middle, or 224,200 triangles. The hard cap is 250,000. Everything at full detail would be 512,200, which is why the middle level is required. Use the full model above 96 physical pixels of longest extent, the middle above 24 to 96 and the far model at 24 or less. Goods are charged to Merchandise.

Instance by family, material and level. Twelve opaque materials and four glass ones at three levels give at most 16 × 3 = 48 draw calls. Mist adds one call and at most 400 particles per visible wall.

Share one 1024 × 1024 set of colour, normal and packed surface maps. With mips that is 4,194,384 bytes (4.2 MB) in BC7 or ASTC 4×4, or 16,777,212 bytes (16.8 MB) in RGBA8 if compression is not confirmed. Private copies for 215 visible fixtures would take 901.8 MB, so sharing is required.

## Milestones

```json
[
  {"title": "Put real produce floors in the two supermarkets", "goal": "Add GroceryStores proposals, the QA grocery lab and the store ledger. Replace the painted produce mounds at Waterloo Central and T&T, Central's rice stacks and T&T's painted produce walls with produce tables, orchard bins, sack bases, scale posts and misting wet walls that hold countable stock."},
  {"title": "Fill a basket and take it to the till", "goal": "Add basket stacks and the cart bay. Let the player take a basket on the forearm, add and return goods, set it down, put it on a belt and leave with paid bags, with every unpaid item recovered on failure or restart. Shoppers use the same actions once shopping-behaviour moves them."},
  {"title": "Serve customers at counters, cases and tanks", "goal": "Add bakery cases, ice counters, live tanks and hot cases. Run weighed and counted orders with a visible clerk, real portions, exact prices and correct behaviour when the order is abandoned."},
  {"title": "Open small grocers with their own food", "goal": "Add bulk racks and the eleven culture programs. Fit Temi's Afro Mart, India Food and Grocery and Rong Natural Food Store, with dated stock lines and signs that match each store."},
  {"title": "Survive closing, breakage and crowds at full speed", "goal": "Add closing and opening, power loss, tank breakage, cart impacts, unload and restart. Finish reduced detail and prove the frame, triangle, call and texture budgets."},
  {"title": "Finish every grocer in Waterloo and Kitchener", "goal": "Apply evidence, programs and fitted plans to all 71 supermarket records and the listed grocers under other tags as their blocks load, with an audit that accounts for each record once."}
]
```

## Acceptance checks

These come from code and data and have not been run. The builder must confirm the views.

**Common setup.** Use the capture harness with `?qa` in desktop Chrome on the project's Mac mini, 960 × 540, scale 1, with fresh storage. Set the harness case's `when` to `2026-10-06T13:00:00-04:00`, which is minute 13 × 60 = 780, its `sky` to Clear and its `seed` to 421. Replacing `Date.now` alone does not set the game's clock. Wait for `walk.things.ready`, fonts and terrain, then call `walk.freeze()` and await `walk.streaming.drain()`. Load the store's layout with `walk.rooms.load(layout, level)`, pass it to `walk.rooms.enter` and await `room.ready`. Place the player, set the camera with `walk.chase.place(yaw, pitch)`, then call `walk.update(0, true)` and `walk.render()`. The player is the default student with empty hands and $45.00. Indoors the camera follows at 3.35 m at most. Positions are metres east, up and south, then yaw and pitch in radians. Harness cameras have no lens setting, so `groceryLab.capturePair` sets the wide view's position, target and lens itself, after `walk.update` and before `walk.render`. No check can be staged today: each needs `groceryLab` and the providers its milestone names in "What exists today".
- **C**, Central produce: (569.787, 10.056, −331.085), 2.020796, 0.24. This is room (8.4, 9.657), facing the second produce stand. Clearance is 0.917 m to that stand and 1.636 m to the frozen island behind. Wide camera: room (8.9, 3.0, 14.0) toward (6.2, 0.9, 7.7), 70 degrees vertical.
- **P**, T&T produce: (310.596, −0.613, 806.256), 0.677, 0.24. This is room (6.29, −12.0), midway between two columns of stands with 1.25 m on each side. Each view shows about four of the ten stands. Wide camera: room (6.29, 3.2, −9.3) toward (6.64, 1.1, −22.4), 70 degrees.
- **S**, T&T seafood: (284.281, −0.613, 830.485), 2.247796, 0.20. This is room (−29.4, −9.6), 2.74 m from the tank blocker. Wide camera: room (−27.5, 3.0, −13.6) toward (−32.3, 1.3, −9.6), 70 degrees, which keeps the column at (−29.164, −8.724) off the line to the tank.
- **T**, T&T lane 5 (inherited pose, self-checkout, used for performance only): (301.676, −0.613, 841.060), −0.893796, 0.26. Wide camera: room (−21.5, 3.24, 15.0) toward (−21.486, 1.12, 9.54), 70 degrees.
- **K**, T&T lane 6, staffed: (303.376, −0.613, 839.694), −0.893796, 0.26. This is room (−20.285, 9.54), facing the lane at x −19.305. Wide camera: room (−19.3, 3.24, 15.0) toward (−19.305, 1.12, 9.54), 70 degrees.
- **L**, the grocery lab: a dry 20 × 20 m level floor with one of each fixture 3 m apart. The player stands 0.45 m from the named fixture, facing it. Wide camera at local (3, 3, 4) toward (0, 0.9, 0), 55 degrees.

Milestone 1 delivers the QA calls `groceryLab.reset, stage, actor, clock, stock, snapshot, capturePair`. Milestone 2 adds `carry`. Milestone 3 adds `order` and `clerk`. Milestone 4 adds `branch` and `culture`. Milestone 5 adds `hit, power, close, unload, restart`. Milestone 6 adds `city`. Other people, random draws and weather changes stay off unless a check turns them on. Each check records the chase view, then the wide view, before and after its inputs.

1. **Milestone 1, normal view.** At C, set the second stand to 4 table modules of 48 peppers. Expect 4 × 48 = 192 separate peppers, visible price tags, no old painted mound and no fixture outside the old 2530 × 1755 mm blocker. Press E at 1.0 s with empty hands. By 2.0 s expect one pepper in the hand, 191 on the table, one visible gap and the ShopStock line reduced by exactly 1.
2. **Milestone 1, wide view.** At P, set the clock to the wall's cycle start. Capture at 0, 15, 29.99, 30.00, 149.99 and 359.99 s. Expect spray in the first three and none after. Leaves are fully wet from 5 s until 30 s and dry by 30 + 120 = 150 s. Hold a hand 0.4 m from one bay at 10 s. That bay stops while the others continue. The PRODUCE sign and about four stands are in view. `groceryLab.snapshot` lists all ten stands at their old centres, room x 3.774 and 8.803 and z −16.252 + 4.219j for j 0 to 4, and 19 wet wall bays, none touching the cold case. If ColdCases has not landed, the snapshot reports the wet walls as `held`, the painted walls remain and the mist part is run in the lab.
3. **Milestone 1, edge case.** In the lab, propose stores of 20, 60, 75, 76, 249, 390, 391, 1162.5, 3502.2 and 9,360 m². Expect table modules 1, 1, 1, 2, 4, 6, 6, 16, 40 and 40, and lanes 1, 1, 1, 1, 1, 1, 2, 3, 9 and 24. At 20 m² expect one dairy bay and one freezer. Remove floor until nothing fits. Expect `unfit`, no partial room and the removal order given above.
4. **Milestone 2, normal view.** At L beside twelve baskets, measure a stack height of 717 mm. Press E at 1.0 s. Expect hand contact at 1.25 s, the basket on the arm at 1.60 s and eleven baskets 684 mm high. Add a 599 cent tub and a 362 cent loaf. Expect "2 items, $9.61", since 599 + 362 = 961.
5. **Milestone 2, wide view.** Start at K, staffed lane 6, with those two items. The lab adds dated price rows for both with tax `zero`, since Economy has no grocery rows for T&T, and funds the drawer with one $10 note, one quarter, one dime and one nickel. Press E at 1.0 s and pay cash with $20.00. Economy rounds 961 cents to 960 for cash, so expect change of 2,000 − 960 = 1,040 cents, $10.40, in exactly those pieces. The money changes hands 0.67 s after the drawer starts. Expect both goods on the belt once, both in one bag and the basket under the lane. Total stock falls by exactly 2. Repeat the press 50 ms after the first and expect one sale and no food from lane 6's old "Pick up groceries" point. Pay by card in a second run and expect exactly 961 cents.
6. **Milestone 2, edge case.** In the lab, add 95 × 235 × 95 mm cartons. Expect eight accepted at 16.97 L and the ninth refused as "Full" at 19.09 L. With the lab actor carrying nothing else, and small dense goods under 5,000 g each, test 13,600 g accepted, 13,601 g refused as "Too heavy", and an 8 kg sack refused as "Too long". With the basket holding more than 4,100 g, both hands still reach the shelf. Give the actor a filled backpack of 6,000 g in all and expect goods to stop at 20,000 − 6,000 − 900 = 13,100 g. Carry two unpaid items to 60 m from the store. Expect both in the back awaiting inspection, not on the shelf, no money taken, the stated message and no second recovery on unload. After staff `fill`, the shelf count is as before. Restart with two unpaid items in the basket and expect the same recovery before the first prompt. Also check that all ten nested carts measure 4,428 mm and offer no prompt.
7. **Milestone 3, normal view.** At S, with the clerk this milestone adds at room (−32.9, −5.0), set one tier to five fish and order one. The IDs of every older clerk and shopper in the room are the same as before the milestone. Expect the clerk to net a visible fish, a wrapped fish on the counter 12 s after the order is confirmed and four fish left. No fish crosses the glass or overlaps another. The player pays at the till, not at the tank.
8. **Milestone 3, wide view.** At L beside the deli and ice counters, set cheese to 433 cents per 100 g. Order 100, 200 and 1,000 g in turn. Expect 5, 6 and 14 s, and 433, 866 and 4,330 cents. The case loses 1,300 g in total. Two lab actors wait 0.90 m apart and a third does not join. Hands, slicer and paper stay in contact with the food.
9. **Milestone 3, edge case.** Order 200 g and leave at 0.5 s, before slicing. Expect no loss and no charge. Repeat and leave 1 s after slicing starts. Expect a packet on the counter for 60 s, then back in the case for sale. Cancel twice and expect one result. Close the bakery door and expect no reach through it.
10. **Milestone 4, normal view.** Enter India Food and Grocery through its CommercialTenancy door and stand 1 m inside. The building has no door today, so if that item has not delivered one, `audit` reports the store as `held` for that reason and this check runs on its program in the lab at 120 m². Expect sacks, spices, a bulk rack and a warm case in view, with no tanks, no Chinese signs and no real brands. With 20 dry regions, floor(0.80 × 20) = 16 hold South Asian lines and four hold general ones. Every own line drawn has a dated import. Regions still waiting for one are listed and show profile 1 or 17 goods or a clean shelf.
11. **Milestone 4, wide view.** Stage all eleven programs in the lab at 120 m². Expect every required department, signs in the listed languages and own-line regions equal to `floor(share × regions)`. Hide the signs and shuffle the pictures. A reviewer who did not build them, given only the eleven pictures and the eleven program names, should match at least nine.
12. **Milestone 4, edge case.** Stage a Portuguese branch on Monday, Thursday and Saturday. Expect clean empty ice, a full counter, then Thursday's remaining count. Remove one import and expect profile 1 or 17 goods in its place, or an empty shelf. Give a program one dry region and expect one own line. Test Temi's with its room at 144 m²: ceil(144 / 75) = 2 table modules and a 1.20 m route from the door at room (−1.609, 9.576) to the till. Its two food points, chin chin at (2.42, 6.51) and malt drink at (−2.59, 7.75), still work.
13. **Milestone 5, normal view.** At P, close the store at 1.0 s with a paid-up player inside. Expect blinds to finish at 5.0 s, no reach through them and no new basket. Reopen and expect the same counts. Cut power with `groceryLab.power`, because no other feature cuts it yet, and expect mist, pumps and lights off in the same update.
14. **Milestone 5, edge case.** At S, break the lower tier. Expect 302.4 L to drain in 60.5 s, no more than 12 m² wet, five animals accounted for and the upper tier unchanged. In the lab, hit a standing adult with a free cart at 0.99, 1.00, 2.49 and 2.50 m/s. Expect a step, a stumble, a stumble and a fall, with equal and opposite impulses within 1%. Restart. Expect the glass still broken, baskets back in their stacks, their unpaid goods awaiting inspection, and shelf units plus recovered units equal to the count before the picks.
15. **Milestone 5, performance.** At P and T, read `walk.info()` directly after `walk.render()`. The inherited T&T figures were 294 calls and 2,718,872 triangles in the lane chase view and 544 calls and 2,846,363 wide. Re-measure the accepted build first. With goods hidden, this item may submit at most 250,000 triangles and 49 calls, and 4.2 MB of compressed maps. With goods shown, stay within 1.2 times the re-measured baseline. On the old figures the wide limit is 653 calls and 3,415,636 triangles. Time frames on the Mac mini only, the one test machine. First record the 95th percentile frame of the accepted build at both poses, three runs each. The finished rooms must be no more than 2 ms slower in every matching run. That margin is chosen. No frame time has been measured here.
16. **Milestone 5, reduced detail.** At C, P, S and L, freeze all motion. Render once with normal levels and once with full detail forced, from the same camera and light. Repeat with fixtures at 24, 25, 96 and 97 pixels. Compare only this item's fixtures, using a mask of their pixels. Expect at least 99% of those pixels within 8 codes out of 255 in each colour channel, and the outline moved by at most 1 pixel. Both limits are chosen, because two meshes cannot match exactly at their edges. Collision, prompts and counts are identical. Over 60 frames of a 0.5 m sideways move, no cart wire disappears in one frame and returns in the next.
17. **Milestone 6, normal and wide views.** With `city`, visit one real store of each program in each city where the Coverage table has one and its building is loaded. Use the lab for a program with no such store and list which were staged. Capture from 1 m inside the public door and from a high front corner. Expect the right name, language, format, required departments and a clear route from door to basket, produce, counter, till and exit.
18. **Milestone 6, edge case and completion.** Run `audit` for both cities on the frozen store ledger. Expect 25 + 46 = 71 supermarket records, plus every other grocer named in Coverage, each listed once. No `held` row may remain for a unit whose building is drawn, whose tenant is proven and whose door CommercialTenancy has delivered. List every other `held` row with its reason: no drawn building, no door or no proven tenant. Move a store to a new tenant date and expect the old one to close without duplicate stock. Unload and reload each block and expect the same plan.

## Out of scope

- Which business is in a unit, storefronts, façades and opening hours.
- Shelving, coolers, freezers, tills, belts, self-checkout screens and price tags as objects.
- Stock counts, prices, deliveries, tax and money.
- Cart pushing, outdoor corrals and carts left on the street.
- Shopper decisions, queues away from counters, theft accusations, age checks and grocery jobs.
- Costco's plan, Waterloo Central's kitchen and history, convenience stores, farmers' markets, stand-alone bakeries and butchers.
