# Thrift, charity, second-hand and pawn shops

## Summary

Second-hand shops in Waterloo and Kitchener become places I can dig through, buy from and sell to. A thrift hall has long rails of donated clothes, a used game and record shop has bins I flip by hand, and a pawn shop has a counter where I can sell my things. Every used object is one of a kind. The shop pays a fraction of the resale price, and the same for stolen things, because the clerk cannot tell. A sold object waits on a dated shelf and then goes on sale. This covers all 36 mapped shops, one of them closed.

## References

I read every page below on 24 December 2026 and timed no gameplay footage. Timings come from the specs used here or are chosen.

* [The Beat Goes On, sell to us](https://beatgoeson.com/pages/sell-to-us), undated, is the buying policy of a local used media chain. It buys media, games and consoles on the spot, for cash or 30% more in store credit. Sellers must be 18 and show government photo ID. It keeps unaccepted items for 7 days, may refuse titles it has too many of and may run out of cash. Take all of these.
* [Plato's Closet, sell to us](https://platoscloset.com/sell-to-us/) and [its pricing page](https://platoscloset.com/how-much-does-platos-closet-pay-for-clothes/), undated, say that sellers show photo ID, that offers follow resale price, condition, demand and stock, and that unbought items are handed back. Clothes sell for up to 70% off retail. Take the steps and a used price of 30% of new.
* [Value Village in Kitchener](https://stores.savers.com/on/kitchener/valuevillage-thrift-store-2127.html), undated, lists its hours and a 20% coupon for donors. Take the coupon.
* [Thrift on Kent](https://mccthriftontario.com/kent/), undated, describes thousands of individually priced items. Take that.
* [Mission Thrift Store](https://missionthriftstorekitchener.com/), undated, shows board games from $1 to $30. Take the price level.
* [Worth a Second Look](https://www.theworkingcentre.org/projects/worth-a-second-look/), undated, lists no clothing among its departments. Its photographs show plywood shelves four high, small white price stickers, white block walls, a concrete floor and strip lights. Take all of these.
* [A Savers store in Las Vegas](https://commons.wikimedia.org/wiki/File:Las_Vegas,_Nevada_-_Savers_thrift_store_at_2300_E_Tropicana_Ave,_overview.jpg), 8 June 2024, has the same owner as Value Village. It shows packed white five-shelf gondolas, wire panels on row ends, red hanging department signs, framed pictures leaning on a wall and a pale polished floor. Take all of these.
* [A Value Village photograph](https://commons.wikimedia.org/wiki/File:Value_Village_Second_Hand_Used_Clothing_Shop_(29873192764).jpg), 22 October 2016, shows long chrome rails on casters with white hangers. Take the rails.
* [Two photographs of a Nevada pawn shop](https://commons.wikimedia.org/wiki/File:Pahrump,_Nevada_-_Patriot_Pawn_interior_1.jpg), 28 August 2024, show lit wooden glass cabinets, string tags, a dark speckled floor and a dropped ceiling. Take all of these.
* [Wikipedia, Pawnbroker](https://en.wikipedia.org/wiki/Pawnbroker) says bought goods are often held so that police can check them. Take the hold shelf.
* [Ontario Bill 66](https://www.ola.org/en/legislative-business/bills/parliament-42/session-1/bill-66), 2019, repeals the Pawnbrokers Act from a day to be proclaimed. [Kitchener's licence page](https://www.kitchener.ca/business-in-kitchener/licences/business-licences/), undated, names no pawn or second-hand category.
* [OpenStreetMap shop tags](https://wiki.openstreetmap.org/wiki/Key:shop), with my extract stamped 24 December 2026, 17:06 UTC, and the [Kitchener business directory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Business_Directory/FeatureServer/0), last edited 29 January 2026, give the shops and sizes in Coverage.

**Facts I could not source.** I found no picture or plan of a local pawn or used game shop, no share of value that one pays, no local rule for holding or reporting goods, and no date for the end of the Pawnbrokers Act. I chose those values.

## Player experience

I walk into a thrift hall, stop at a rail and tap E. My hand pushes the first shirt along and the next one turns toward me, faded blue with a paper tag. I tap quickly until a green coat turns up at $24.99. I hold E and it comes off into my hand. The rail keeps the gap.

In the record shop I tap through a bin of sleeves the same way. In the pawn shop I pass watches, cameras and somebody's trumpet behind glass. At the back I put my old phone on the felt tray. The clerk turns it over and lays a few notes beside it with a slip. The prompt says "Take $98 cash". Next I put down a laptop I took from an office, and the clerk treats it the same way. The laptop goes on the shelf behind the counter with today's date on it. Eight days later it is on show for $371, where its owner could see it.

In a bad version a menu lists my belongings, sold goods vanish and the shop somehow knows what is stolen.

## Behaviour and numbers

Every value here is chosen unless a source is named. Distances are clear metres and money is in whole Canadian cents.

### Choosing a programme

Read the branch, its trade and its unit from [commercial tenancy](commercial-unit-tenancy.md). Then pick a programme.

| Programme | What fills the floor | Buys from me |
| --- | --- | --- |
| Thrift | Rails of clothes and shelves of donated housewares | No. It takes donations |
| Used clothing | Rails, with shoes along one wall | Clothes and bags |
| Used games, media and electronics | Browser bins and shelves | Games, media, books and electronics that match the shop |
| Pawn | Glass counters, wall cabinets and one crowded island | Electronics, games, instruments, tools, cameras, watches and jewellery |

A shop that matches none of these is held. It keeps its general layout, and the audit gives the reason.

### Sharing the floor with the shop layout

Submit footprints, counts, clear zones and links to `ShopLayouts.prepare`. The [layout owner](shop-layout-generator.md) places walls, the stock room, fitting rooms, the main till and all routes. Use its 1.50 m arrival square, 1.80 × 0.75 m counter with 1.20 m clear in front and 0.90 m behind, 0.90 m staff route and 2.00 m headroom. This item fills only the sales zone it returns, with clear width W and clear depth L.

Main aisles are at least 1.50 m wide. Compare lengths in whole millimetres.

Thrift, used clothing and used media share one packing rule. Two wall strips are 0.45 m deep each. Islands run along the depth. Their own depth d is 1.00 m in a clothing or thrift shop and 1.20 m in a media shop.

* The number of islands is n = floor((W − 0.90 − 1.50) / (d + 1.50)), never below 0. All aisles share the remaining width equally.
* From W = 2.40 to below the first island, use both wall strips. From 1.95 use one. Below that show one spinner.
* Split islands along the depth into b = ceil(L / 16.2) blocks. A block holds k = floor((L / b − 1.80) / m) modules, where m is the module length of 1.80 m for rails and shelves or 1.20 m for bins. The rest of each block's share is the cross aisle behind it, never less than 1.80 m.

In a thrift shop, s is the share of islands that carry clothes. The first floor(n × s + 0.5) islands from the west carry rails and the others carry shelves, which are 0.90 m deep. Use s = 0.60 unless evidence differs. Worth a Second Look uses 0, and I assume the same for the Habitat ReStore.

Lab hall T has W = 48.00 and L = 37.80, or 1,814 m². It holds floor(45.6 / 2.5) = 18 islands, 11 with rails and 7 with shelves. The 19 aisles are (47.10 − 11.00 − 6.30) / 19 = 1.568 m wide. There are 3 blocks of 6 modules, so each island has 18. That gives 198 rails, 126 double shelves and 2 × 21 = 42 wall modules.

Lab shop C, used clothing, has W = 8.00 and L = 14.40. It holds 2 islands of 7 rails with 1.70 m aisles. Lab shop G, used games and records, has W = 8.40 and L = 12.00. It holds 2 islands of 8 bins with (7.50 − 2.40) / 3 = 1.70 m aisles and one 2.40 m cross aisle at the rear.

### The pawn floor

The pawn shop puts its valuable goods behind staff, on the right as I walk in.

* The staff side is 1.90 m deep. It is a 0.45 m wall cabinet, a 0.90 m staff aisle and a 0.55 m glass showcase.
* Below W = 3.40 no staff side fits, and the shop is held for a hand-made layout. From 3.85 the opposite wall takes a 0.45 m run of slat panels.
* Centre islands of 0.90 m number max(0, floor((W − 1.90 − 0.45 − 1.50) / 2.40)).
* Showcases start 1.50 m from the door and number floor((L − 4.20) / 1.20). The 4.20 m is the arrival depth, a 0.90 m staff gate and the 1.80 m counter. The wall behind holds one cabinet for each full 0.90 m of showcases.
* The far wall run holds floor((L − 1.50) / 0.90) slat panels. An island holds floor((L − 3.50) / 1.80) modules.

One counter at the rear serves both buying and selling. It projects 0.20 m past the showcase line.

Lab shop P has W = 6.40 and L = 14.00, or 89.6 m². P holds 8 showcases, floor(9.6 / 0.9) = 10 wall cabinets, 13 slat panels and one island of 5 modules. The two aisles are (4.50 − 0.45 − 0.90) / 2 = 1.575 m.

### New fixtures

Take gondolas, slat panels, showcases, spinners, tables and hooks from [retail displays](retail-shelving-and-displays.md). Add these six, which that item lacks.

| Fixture | Size, mm (long × deep × high) | Details |
| --- | --- | --- |
| Thrift rail | 1,800 × 1,000 × 1,600 | Two chrome tubes, 32 mm thick, 500 mm apart and 1,450 mm high, on four locked casters. 30 garments on each tube |
| Browser bin | 1,200 × 1,200 × 900 | Three compartments on each side, each 360 wide and 540 deep. 3 × 360 + 4 × 30 = 1,200 |
| Pawn cabinet | 900 × 450 × 2,000 | Dark oak, four glass shelves of three places, a light strip, two locked sliding doors |
| Hold shelf | 900 × 450 × 2,000 | Open grey steel behind the counter with 24 places and a card holder on each |
| Donation cart | 900 × 600 × 900 | Canvas sides on a steel frame, 40 places |
| Picture rack | 1,800 × 300 × 1,900 | Five tiers of four frames leaning back 12° |

A tube has 1,700 mm of clear length. Thirty garments at Merchandise's 45 mm envelope take 1,350 mm and leave a 350 mm gap to look into. A compartment holds 60 records at 9 mm each including the lean, or 30 cases at 15 mm, which use 450 of the 540 mm. Records are 315 × 315 × 4 mm and cases are 190 × 135 × 14 mm.

Hall T shows 198 × 60 = 11,880 garments. At five things on each half shelf, islands hold 126 × 20 × 5 = 12,600 and the walls 42 × 10 × 5 = 2,100. The total is 26,580. Shop G holds 48 record compartments with 2,880 records, 48 case compartments with 1,440 cases and 12 wall modules with 600 larger things. Shop P holds 8 × 24 = 192 things in showcases, 10 × 12 = 120 in cabinets, 13 × 4 = 52 on the slat wall and 5 × 20 = 100 on the island, or 464.

A red department sign 2,400 × 450 mm hangs over each group of three islands. A wire panel 900 × 1,800 mm with belts, bags or toys closes the end of each shelf run.

### One of a kind

Every used unit has one identity, one line, one grade, one source and one price. Its identity sets its look.

| Grade | Condition points, from the [damage model](damage-model.md) | Wear mask | Value factor |
| --- | --- | ---: | ---: |
| Clean | 100 | 0% | 100% |
| Used | 75 to 99 | 12% | 75% |
| Worn | 25 to 74 | 36% | 50% |
| Parts | 1 to 24 | 36% and visible damage | 20% |
| Broken | 0 | Not sold | 0% |

Thrift stock is drawn as 15% Clean, 60% Used and 25% Worn. Pawn and media stock adds 5% Parts, taken from Worn. Draw a condition inside the grade from the unit's own seed.

An untouched thrift find is not stored. It is computed from the branch, slot and turn number, and [Stock](shop-stock-and-assortment.md) holds it as an untouched range. Give a unit its Inventory row only at the contact that takes, moves, damages or sells it, under the identity `find` returned. Never register goods because I walk past. Inventory saves every registration in a journal it never trims and rebuilds its whole graph on each commit.

Each slot has a turn of 28 days with its own starting day from its seed. At the first staffed opening after its turn ends, an untouched unit leaves for recycling and a new donation takes its place. An empty slot is filled in the same way, with a new identity. The other programmes use a turn of 90 days.

Tags follow the week of arrival in the order blue, green, yellow and orange. In its fourth week a thrift find sells for half its tag, rounded down to a cent. A sign shows this week's colour.

Start thrift prices from Stock's spec, which has a shirt at 699, a novel at 299, a mug at 199 and a coat at 2,499. Add these starting lines. The seed adds nothing to 60% of units, 200 cents to 25% and 400 cents to 15%.

| Line | Cents | Line | Cents |
| --- | ---: | --- | ---: |
| Jeans | 899 | Vase | 299 |
| Sweater | 899 | Frying pan | 499 |
| Dress | 999 | Kettle | 699 |
| Jacket | 1,499 | Table lamp | 899 |
| Shoes, pair | 999 | Picture frame | 399 |
| Child's top | 399 | Board game | 399 |
| Belt or bag | 599 | Soft toy | 299 |
| Plate or bowl | 99 | Film on disc | 199 |
| Glass | 99 | Suitcase | 1,299 |

Hobby items can replace the find in a slot through `registerFinds`.

### Digging through rails and bins

Shelves keep the ordinary pick from [Merchandise](shop-merchandise-generator.md). Rails and bins work like this.

I aim at a garment or a sleeve and press E. If I let go before 350 ms, my hand moves to the next one. If E is still down at 350 ms, I take the one in front. My hand is still on its way then, so neither action waits. The indoor camera is 3.35 m behind me and cannot show a readable tag, so the prompt names the thing in front and its price.

| Step | Time |
| --- | --- |
| Hand reaches the goods | Approach A, which is 300 ms when I already stand there |
| Fingers touch | A + 150 ms |
| Garment slides across the gap or sleeve tips forward | 200 ms, eased as 3u² − 2u³ |
| Hand stays ready | 1,000 ms after the last move |
| Hand returns | 150 ms |

While the hand stays ready, a tap starts the next slide on release and a held press takes the thing at 350 ms. One tap made in the last 100 ms of a slide is kept for the next one. An earlier one is ignored.

A pushed garment travels 350 mm. The next one turns 40° on its hook to show its front and tag. A sleeve tips 55° and rests on those already seen. After the last one, the next tap moves the whole group back in 600 ms and starts again.

Register the offer in `interaction-arbitration` with policy `{duration: 350, on: 'crossing', tap: true}` and let `player-activity-state` own the hand. Accept assisted aim, never `directOnly`. Keep the offer's revision unchanged until the touch and commit there, because a changed revision cancels a held press and an uncommitted one blocks the next.

Taking uses `ShopStock.pick` at the touch and the thing is in my hand at once. The shop still owns it. A garment put back hangs in the gap. Movement before the touch cancels. After it the slide finishes alone.

Full hands, a closed rail, a broken bin, a wall or glass in the way, or a grip more than 1.20 m from my shoulder refuses before the hand moves. A second person on the same tube or compartment is refused until the first hand returns.

From a shoulder 1.374 m high and 0.35 m back from the bin to a sleeve top 0.95 m high and 0.55 m in is √(0.90² + 0.424²) = 0.995 m.

### What the shop will pay

Work out each offer in four steps.

1. **New price.** The dated shop price of the same line, or the starting value below.
2. **Resale price.** New price × the used share for its kind × the value factor of its grade, rounded down to a whole dollar. This becomes the tag.
3. **Cash offer.** Resale price × the shop's rate, rounded down to a whole dollar. The rate is 40% in pawn and media shops and 35% in clothing shops.
4. **Too many.** With one of the same line on show or on hold, use 80% of the cash offer before rounding, and 60% with two. With three or more refuse.

Store credit is the cash offer × 1.30, rounded down to a whole dollar. The 30% is sourced. Pawn shops give no credit. An offer under one dollar is a refusal.

Use shares of new price of 55% for electronics and cameras, 60% for instruments, 50% for games, records and tools, 40% for watches and jewellery, 30% for clothes and bags, and 25% for books and films. The clothing share is sourced.

| Line | New, cents | Tag when Used | Cash offer |
| --- | ---: | ---: | ---: |
| Laptop | 89,999 | 37,100 | 14,800 |
| Phone | 59,999 | 24,700 | 9,800 |
| Acoustic guitar | 39,999 | 17,900 | 7,100 |
| Game console | 44,999 | 16,800 | 6,700 |
| Gold ring | 49,999 | 14,900 | 5,900 |
| Power drill | 12,999 | 4,800 | 1,900 |
| Console game | 7,999 | 2,900 | 1,100 |
| Shirt, clothing shop | 2,999 | 600 | 200 |

For the phone, 59,999 × 0.55 × 0.75 = 24,749.6, so the tag is 24,700. Then 24,700 × 0.40 = 9,880, so I get 9,800. A stolen one gets the same. A second one gets 9,880 × 0.80, so 7,900. Credit for the console game is 1,100 × 1.30 = 1,430, so 1,400.

Phone and laptop prices come from Stock's spec. The others are my estimates until a dated seller price replaces them. More starting values are headphones 14,999, a camera 69,999, a watch 19,999, a record 3,499, a film 1,999, a novel 1,999, jeans 5,999 and a coat 14,999. Refuse an object with no value here or from `registerValue`.

**Private purchases.** `src/device-market.ts` already sells me a used laptop for $50 and phones for $18 and $44. At Stock's price that laptop would bring $148, so for these four models start from the private price and apply no used share. In Used grade the laptop gets a 3,700 tag and 1,400 cash, the $18 phone 1,300 and 500, and a $44 phone 3,300 and 1,300. My original phone uses the table.

### Selling at the counter

1. With the object in my hand I aim at the felt tray and press E. Nothing today puts an ordinary belonging in my hand. Until `pick-up-and-hold` exists, E lays down the next sellable object I carry, named in the prompt. The object is on the tray at 190 ms and my hand is back at 380 ms, as at [checkouts](checkout-counters-and-tills.md). Its owner does not change.
2. With the first object I also show my photo ID, with no extra press. Without ID the clerk buys nothing.
3. The clerk lifts and turns each object for 2,000 ms. I can add up to six objects in one deal, one at a time.
4. The clerk lays the cash on the tray 600 ms after the last object is checked, with a printed slip. It lists each object and price, a total and any credit amount. A credit slip lies beside the cash.
5. I aim at the cash or the credit slip and press E. At 190 ms my hand touches it and the sale happens. If I aim at my object instead, I take it back and the clerk changes the total. The prompt states each choice and amount. The cash, the credit slip and each object are separate offers of equal priority with centres at least 0.30 m apart, about 27 pixels in the follow view.

Adding or taking back an object repeats step 4. The offer stands for 120 s of game time while I stay within 3 m. After that the clerk puts the cash back. After ten minutes the object moves to the hold shelf with a "Left behind" card for the sourced 7 days, then to the stock room. It stays mine and I can ask for it back. I can talk only to a person in `crowd.selected`, so the slip and prompt, not speech, carry every reason.

**What can be sold today.** Only an object's own Inventory provider may sell it, and some put their objects back. A sold campus or household object would make every later city save fail, and a satchel would return as a dropped bag. So sell only through providers entered with `registerSource`. This item enters `city-property` for spare phones and the used laptop. It refuses the phone in use, because buying another would pull a sold one back into my pack, and the student pack, cards and food. Something of another person's with no open theft gets no offer, because Inventory cannot sell it.

**Refused things.** Refuse guns, ammunition, other weapons, alcohol, cannabis, medicine, food, identity and bank cards, keys, animals, vehicles and anything fixed, sealed as evidence, holding other objects, borrowed, unclaimed or too large for two hands. The limit is Inventory's 20,000 g and 1,200 mm. A reason has at most eight words. Inventory checks a bag's contents only in a lawful sale, so check a stolen one here.

**Cash limits.** The cash comes from the real till. An offer equal to the till's cash is allowed and leaves zero. If the till holds one cent less, a pawn shop cannot buy today, and a media or clothing shop offers only credit. Open each till once with `Economy.open`, with 100,000 cents for a pawn shop and 60,000 for the others. A repeat does nothing.

### What a sale records

Post one Economy transfer for each object, in tray order.

* The actor is the shop. There are exactly two legs. One takes the cash from the shop's till, `account(branch, 'till', 'counter')`, and the other adds it to my purse. A till name must not start with "[", which means a physical object.
* The delivery is an Inventory `sell` with me as actor and seller and the shop as buyer. Its place is a named spot on the hold shelf.
* The delivery uses the object provider's own stream, because the live Inventory accepts a transfer only from it. Read its serial and revisions again before each object, since the last sale moved them. A clerk's move, or handing back an object that is not mine, uses it too.
* If I own the object, the sale is ordinary and the shop becomes the owner.
* If someone else owns it and it has an open theft, set `illicit` to true. The shop then gets the object but not the title. The owner and the theft stay recorded, as `src/things/inventory-and-ownership/rights.ts` does today.
* For credit, the shop's clearing account pays my own prepaid account for that shop. Open both, and the shop's escrow account, at zero first. A buyer may not post to clearing, so credit is spent into escrow and the shop then moves it. Economy would accept that credit anywhere, so this item refuses it at other shops. Credit pays for a whole basket or none of it and never becomes cash.

If a transfer is refused, that object stays on the tray unpaid and the finished transfers stand. A repeated press never pays twice.

Write and save one purchase record for each object from milestone 3 on. It holds the branch, receipt, object, grade, offer, seller, ID reference, time and end of hold. Only the shop's staff and police with a reason can read it. This item sends no report.

### The hold shelf and resale

A bought object stands on the hold shelf with a dated card. It is not for sale for 7 × 24 hours. At the first staffed opening at or after the end, staff put it in a matching empty slot, hang a tag with the resale price and pass it to Stock. Register one Economy price row for each line and price step, not one per object, and again after each load, because rows live only in memory and are searched one by one.

If its 24 places are full, further objects wait in the stock room with their dates.

The price falls to 80% of the tag after 30 days on show and to 60% after 60 days, rounded down to a whole dollar, and no further.

A stolen object is sold on in the same way, but the title stays with the real owner. If I buy back my own stolen phone, an Inventory `recover` change in its provider's stream closes its theft.

### Donating

Thrift shops have a donation door or a corner with a cart. I press E at the cart with an object in my hand, and it lands there at 190 ms. My own object is a gift to the shop. One that is not mine keeps its recorded owner.

The clerk gives a donor one paper coupon per shop per calendar day. It takes 20% off one basket within 30 days, at most 2,000 cents. The 20% is sourced. Two coats at 2,499 make 4,998, less 1,000 is 3,998. Tax of 520 makes 4,518 by card and 4,520 in cash.

A donated object goes on show after two days at the first staffed opening, with a thrift price for its line. A broken object is recycled. The refused list applies here too.

### Residents and staff

Publish browse, tray, counter, donation, rail, bin and hold shelf points. The shopping, retail worker and population owners decide who comes. A resident uses the same calls. One pawn customer in three comes to sell. Add no conversation, memory or gossip.

Only a clerk can buy, open a cabinet or hang stock. When I press E at a thing behind glass, the clerk brings it to the tray under Stock's ordinary pick.

## States and edge cases

* **Fitting.** A partial plan shows nothing. If a model fails to load, the old room stays and the asset owner retries. The layout's 45 second limit applies. A late result is released undrawn. Stopping twice releases once. A restart cannot reuse an old offer or claim.
* **A deal moves** from empty tray to checking, offered, settling and done. Closing time, a missing clerk, a broken counter, my arrest or my collapse withdraws it. A committed sale stands.
* **Two people.** One owns the deal and the next queues.
* **The object changes.** If its owner, grade, contents, place or revision changes, the offer is void and the clerk checks it again.
* **Taking it back after the sale.** The object is now the shop's. Grabbing it from the tray or hold shelf is `ShopStock.take`, which opens a theft in Inventory. Witness reports wait for `shoplifting-and-loss-prevention`.
* **Theft found later.** When a theft case closes or police seize an object, remove it from sale at once, keep the record and leave the money.
* **Power.** No power service exists yet, so power is always on. Without it the cabinets go dark and cards fail. Cash deals and digging still work, with a handwritten slip.
* **Walls, glass, doors and floors.** They stop aim, reach and claims. The staff gate stops customers.
* **Contact.** A person walking into a rail or bin stops, and the locked fixture stays. At 0.75 m/s or more one garment falls. Below that the hangers sway for one second. A cart weighs 25 kg empty, rolls when pushed and stops at a wall or body.
* **Breaking.** Call the damage model's `bindOwner` once and `registerPart` for each part, 100 condition points each. Rails, frames and the hold shelf use profile `steel`, divisor 4. Bins, cabinets and tags use `wood`, 1. Glass, plates and vases use `glass`, 0.2. Garments and paper use `upholstery`, 0.5. Refuse other names, because the model treats an unknown one as masonry. Belongings have no part today, so register one at the first check, at 80 points, or 50 for the phone with the cracked back. A fragile thing that falls takes floor(40 × drop in metres) damage points, sent once as an explicit dose with no second physics hit. A plate that falls 0.50 m takes 20 points, or 100 condition points, and breaks. From 0.49 m it takes 19 and keeps 5. A broken cabinet door leaves the goods in reach.
* **Weather.** Rain and snow stay outside.
* **Closing.** Hours come from tenancy. A closed shop does no business, but its goods stay visible.
* **Unload and save.** Save purchase records, hold dates, final results, coupons, browsed positions, touched units and moved carts. Unloading withdraws an open offer and returns my object to my hand, or leaves it on the counter if my hands are full. If a save fails, keep the last one. If money was posted but the object did not move, Economy's reconcile step finishes that delivery before the shop opens.
* **Tenant change.** Bought and held objects keep their owner. Coupons and credit cannot be spent elsewhere.
* **Old records.** Keep a purchase record for 365 days after its object leaves the shop, then drop the ID reference and keep the receipt.

## Interfaces

Use the folder `second-hand-and-pawn-interiors` in `src/things/` for code, `tools/things/` for Blender scripts and checks and `public/assets/things/` for exports. Use a default `thing.ts`, [feature modules](feature-modules.md), `ctx.signal`, `ctx.saved`, `ctx.checkpoint` and `ctx.onCleanup`.

**What exists today.** Economy, Inventory, the damage model, game clock, material library, level of detail, `interaction-arbitration`, `player-activity-state`, `held-props-and-grips`, the performance budget and `capture-harness` are built. Name each one used in `requires`, since `ctx.get` throws for any other. Shop layout, Merchandise, Stock and tenancy are only specs, but this item's dependency chain builds them first. Retail displays, checkouts, business hours, `pick-up-and-hold`, `enterable-interior-runtime` and `wallet-and-id-cards` are outside it and may be missing. Report a missing provider and let it attach later. Never throw from `setup`, because one failed setup stops every feature and the map.

Expose `SecondHand` with these operations.

* `programme(branch)` returns the programme, what the shop buys, the evidence and the reason, or a held reason.
* `propose(zone, evidence, seed)` is pure and returns fixtures, counts, departments and clear zones.
* `find(branch, slot, instant)` is pure and returns the unit in a thrift slot at that time.
* `bind(plan, providers, signal)` returns one handle for this generation, with `release`.
* `facts(unit, observer)` returns line, grade, marks, source, tag and arrival week. It leaves out the seller unless the observer may read records.
* `browse(request)`, `contact(token, evidence)` and `cancel(token)` run the digging action.
* `value(unit, branch)` is pure and returns new price, resale price, cash, credit and each step, or a refusal reason.
* `present`, `withdraw` and `accept(deal, "cash" or "credit")` run a deal, and `deal(id)` reads it.
* `donate(request)` commits a gift or a drop and returns the coupon, if one is due.
* `records(branch, observer)` returns purchase records to staff and authorised police.
* `registerValue(provider)`, `registerFinds(provider)` and `registerPolicy(provider)` accept extension owners.
* `registerSource(source)` enters an Inventory provider whose objects may be sold. It lists what an actor can sell, sends a change in its own stream and hears of each sale.
* `subscribe(filter, listener)`, `stats()` and `audit(city)` report changes, resources and the city list.

An unknown kind or duplicate provider throws at the call. Run listeners from a queue after the commit, so a slow one cannot delay a sale.

Requests carry actor, consecutive serial, generation, expected revision and key. An identical repeat returns the first result.

**Policy for stolen goods.** `registerPolicy` is called after `value` and before the offer is laid down. It receives the branch, the seller's public facts and record history, and the object's public description. It never receives the theft flag and must not read Inventory's `view().stolen`, which anyone near can read. It may accept, lower the rate, refuse or date a report. The default accepts at the ordinary rate and reports nothing. `stolen-goods-and-pawn` attaches here. `strand-fence` uses `value`, `records` and `subscribe`.

**Shop layout.** Use `prepare`, `validate`, `routeBatch`, `current`, `station`, `release` and `on`. Ask for a sales till, buy counter, donation door, fitting rooms, sorting room and staff gate. If it is absent, use the lab rectangles.

**Merchandise and stock.** Send fixtures through `Merchandise.registerFixture` with a condition key and a source key for every unit. Use `ShopStock.registerRange`, `bindSlots`, `quote`, `pick`, `take`, `checkout`, `receive`, `fill` and `retire`. Submit a bought object through `receive` as a shipment of one, with the purchase record as its supplier key and its existing Inventory identity. Mark a stolen one as custody only and ask Stock's checkout to pass `illicit` for it. Until it can, this item builds that delivery itself and calls `Economy.settle`.

**Inventory and Economy.** Use `Inventory.get`, `held`, `contents`, `history`, `serial`, `preview`, `commit` and `subscribe`, and let `Economy.transfer` and `settle` call `settleSale`. Placing an object on the tray is an Inventory `settle` to a named spot by its holder.

**Identity.** `wallet-and-id-cards` supplies the photo ID and an opaque reference. Until it exists, treat my wallet as holding a valid adult ID and store my resident key. Never store a birth date or an address.

**Fallbacks.** Without retail displays use plain shelves of the same outside size. Without Merchandise draw this item's own goods and a plain stand-in of at most 256 triangles for each other line. Without checkouts use a plain counter with the same times. Replace each under the same keys later.

**Other consumers.** `hobby-thrifting` reads `find`, `facts` and history. `hobby-vinyl-collecting` supplies record finds and uses the bins. The Blues Festival guitar quest puts one guitar in a named pawn slot. `shoplifting-and-loss-prevention` and `crime-store-robbery` use the points, cabinets and till. Trying clothes on needs `clothing-layer-system`.

**Existing game.** None of the 126 shop names in `public/assets/campus.json` is a thrift, charity, used goods or pawn shop, so nothing is replaced. Keep the private sales in `src/device-market.ts`, `src/device-services.ts` and `src/connections.ts`. Delete nothing, leave tests unchanged and add no key handler.

## Coverage

Count every shop inside the two municipal boundaries that my map extract tags as charity, second-hand, pawnbroker, video games or selling second-hand goods. Leave out vehicles, tyres and bicycles. Add The Beat Goes On and White Tiger Vintage by their own evidence. That gives 36. Brackets hold game metres east and south. A leading n is a map node and w a way.

| Programme | Waterloo | Kitchener |
| --- | --- | --- |
| Thrift, 15 | Value Village w172998901 (−2284, 2809). Goodwill w140246869 (1273, −1750). Habitat ReStore n4827990736 (1340, −4120) | Value Village n13477118874 (4463, 5159) and w77825129 (12122, 6844). Talize n2685112554 (6622, 5284). Goodwill n3018823093 (8249, 4006). Salvation Army n1616159735 (2057, 3983). Thrift on Kent n3420115267 (5193, 2995). Mission Thrift n11689565733 (5651, 1530). Worth a Second Look w191170534 (4647, 2389). Change4Change w997074534 (6006, 3269). Retail Therapy n10844689634 (3230, 2329). Retail Therapy Thrift n13334991859 (6520, 3507). YW Thrift Boutique n10278996140 (4133, 2149) |
| Used clothing, 6 | None | Plato's Closet n6129083979 (5035, 6357). Once Upon a Child n7926436844 (−1406, 3787). The Clothing Exchange n9345256871 (4215, 2236). White Tiger n2017662466 (4616, 2423). Carousel w149309547 (4502, 1202). The Perfect Find n7857830090 (5007, 6341) |
| Used games, media and electronics, 12 | Good Time Games n4870705080 (2923, −1411). The Beat Goes On n12803264620 (1493, −1315). EB Games n6647152051 (1219, −3024) | EB Games n1136693131 (8375, 5006) and n4772113785 (4368, 4848). Microplay n7129489434 (2433, 6039). X-Disc-C Music n10979861636 (4651, 2364). A Second Look, books, n2098921320 (4110, 2171). KW Bookstore n4951987489 (3816, 2005). Bricks & Minifigs n7926436849 (−1404, 3884). Computer Recycling n2127975052 (4180, 2309). Tech Device Repair w205014622 (5286, 3679) |
| Pawn, 2 | None | Pawn Centre n6388413951 (4482, 2380). Second Hand World n12093867775 (4506, 2393) |
| Held, 1 | None | May Court Nearly New n1327020787 (1932, 1765), tagged disused |

The total is 15 + 6 + 12 + 2 + 1 = 36. Waterloo has 3 + 3 = 6 and Kitchener 12 + 6 + 9 + 2 + 1 = 30. Signs and slips use tenancy's approved names, not these.

I have evidence of buying from the public for The Beat Goes On and Plato's Closet. For the other used clothing and media shops I assume it.

The Kitchener directory and a chain's page name seven more, City Pawnbroker (record 1524), Stylfrugal (1664), KW New & Used (1788), KW Vintage Games (1831), Games Exchange (1864), Encore Records (1725) and The Beat Goes On at 385 Fairway Road South. They stay outside the 36 until tenancy confirms them.

None of the 36 can be visited today. The playable city is a circle of about 1,300 m around (−21, 31), and the nearest, The Beat Goes On, is 2,026 m from its centre. Shops become live as the map grows and [building classification](building-classification.md) and tenancy supply their units. Take the city from tenancy.

## Art direction

**Colour.** Thrift walls are white `#F1F0EC` with one painted band in sky blue `#5E93B8`. Department signs are brick red `#B23A32` with white letters. The floor is pale concrete `#B9B6AE`, darker along the aisles. The pawn shop has dark oak `#4A3426`, a brown speckled floor `#4B443D`, cream ceiling tiles and green felt `#2F5B45` on the tray. The media shop has black bins, warm white walls and handwritten divider cards.

**Materials.** Take chrome, oak, painted steel, canvas, glass and concrete from the [material library](material-library.md). Garments show a collar, a hem, two sleeves and a care label. Record sleeves have a paler ring. Wear sits on cuffs, corners and handles, never evenly.

**Tags.** A thrift tag is 45 × 70 mm with figures 10 mm high. At 0.60 m from the lens, a 10 mm figure covers 507.8 × 0.010 / 0.60 = 8.5 pixels at 540 pixels high with a 56° lens. A pawn tag is 40 × 25 mm.

**Light.** The hall has rows of 4000 K strips 4.0 m apart. The pawn shop has 3000 K cabinet strips and dim 3500 K ceiling panels. After closing one strip in eight stays on.

**Original work.** Design every sleeve, case, print and sign ourselves. Copy no logo, chain colour scheme, cover or character. The pawn sign may use the trade's three plain gold balls.

**Reference asset.** Render each new model beside the `bench` in the [art reference set](art-reference-set.md).

**Own goods.** Model 24 used shapes that no other spec supplies. They are a record, disc case, game case, game console, controller, handheld game, film camera, digital camera, watch, ring tray, necklace stand, acoustic guitar, electric guitar, trumpet, small amplifier, power drill, saw, toolbox, table radio, turntable, clock, trophy, typewriter and binoculars. Ordinary goods come from Merchandise.

**Detail by distance.** Each new fixture and shape has L0, L1 and L2, and goods have a 30 triangle L3 for phones. Switch only where the paired test passes, starting at 96 projected pixels for L1 and 24 for L2. Beyond 16 m a rail's 60 garments become one merged strip with every shoulder, colour and gap in place. Collision never depends on the level.

**Budget.** Keep to the laptop's 1 ms, 32 calls, 100,000 triangles and 32 MiB, and the phone's 2 ms, 16 calls, 50,000 triangles and 16 MiB, from the [performance budget](performance-budget.md). Batch into seven groups, namely metal, wood, glass, goods, garment strips, signs with tags, and fabric. Seven groups in an assumed three passes are 21 laptop calls. An assumed two are 14 phone calls. None of this is measured, so milestone 1 must count calls and time first.

| Part | Laptop | Phone |
| --- | ---: | ---: |
| Merged garment strips beyond 16 m, 148 | × 360 = 53,280 | × 180 = 26,640 |
| Rails L0 | 8 × 900 = 7,200 | 4 × 900 = 3,600 |
| Rails L1 | 42 × 240 = 10,080 | 20 × 240 = 4,800 |
| Rails L2 | 148 × 48 = 7,104 | 174 × 48 = 8,352 |
| Wire ends, 36 | × 96 = 3,456 | × 48 = 1,728 |
| Signs, 24 | × 40 = 960 | × 20 = 480 |
| Picture racks, 2 | × 600 = 1,200 | × 300 = 600 |
| Carts | 4 × 900 = 3,600 | 2 × 900 = 1,800 |
| Own goods | 8 × 768 = 6,144 | 2 × 768 = 1,536 |
| Sum | 93,024 | 49,536 |

That is hall T, the worst case for fixtures. Shop P is the worst for goods. On a laptop, 464 goods as 32 × 768 + 96 × 256 + 336 × 72 are 73,344. Ten cabinets and the hold shelf at 600, the counter set at 1,500 and 464 tags at 12 make 87,012. On a phone, 16 × 768 + 48 × 256 + 400 × 30 are 36,576. Cabinets at 300, the shelf, the counter set and tags at 4 make it 43,532. In shop G each bin draws only the eight sleeves nearest the hand singly. Never drop goods in view.

Goods from Merchandise stay under its own ceiling of 779,968 triangles. The performance budget's busiest measured player views use 3,673,369 on a laptop and 3,315,163 on a phone. A full shop on top is 3,673,369 + 779,968 + 100,000 = 4,553,337, below the 5,000,000 scene limit. On a phone 3,315,163 + 779,968 + 50,000 = 4,145,131, which is over 4,000,000. Unless milestone 1 measures less city behind the shop, Merchandise and retail displays share 4,000,000 − 3,315,163 − 50,000 = 634,837 there, so merge more distant goods.

**Texture memory.** Use BC7 or ASTC 4 × 4 at one byte per texel with full mipmaps. One 2048² goods atlas and one 2048² cover atlas take 5,592,432 bytes each. The cover atlas holds 8 × 8 = 64 original covers, and four colour versions make 256 looks. A 1024² sign and tag map and a 1024² wear map take 1,398,128 bytes each. The total is 13,981,120 bytes, or 13.3 MiB. Keep other buffers under 2.5 MiB, for at most 15.8 MiB on either device.

## Milestones

```json
[
  {"title": "Thrift hall with rails of clothes to dig through", "goal": "Fit rails, housewares shelves, signs, racks and one-of-a-kind priced finds into a thrift or used clothing unit, and let anyone push through a rail or take a garment."},
  {"title": "Used game and record shop, and pawn shop floor", "goal": "Add browser bins that flip by hand, lit pawn cabinets, the staff side, slat wall and crowded island, with 24 original used shapes and their tags."},
  {"title": "Selling belongings at the counter", "goal": "Put owned or stolen objects on the tray, get a clear offer from grade, kind and stock, take cash or credit, and leave the exact object and a saved record with the shop."},
  {"title": "Hold shelf, resale, donations and lasting records", "goal": "Hold bought objects by date, put them on sale, turn over thrift finds, take donations with a coupon, and keep every object, price and record through unloading and reload."},
  {"title": "Every second-hand and pawn shop in both cities", "goal": "Assign and audit all 36 mapped shops and seven candidates in Waterloo and Kitchener, hold the closed one, and meet the detail and speed budgets in the fullest shops."}
]
```

## Acceptance checks

### Shared setup

I did not run these checks. The lab method and poses are traced in code and need a first run.

Milestone 1 supplies `node tools/things/second-hand-and-pawn-interiors/check.mjs --through N --out DIR` and calls `registerCapture('second-hand-and-pawn-interiors', adapter)`, whose parameters force a line, grade, condition, turn day, till, clerk or fault. Picture and input checks are cases for `node tools/things/capture-harness/run.mjs record SPEC --case ID --out DIR`, with `?qa` on localhost, 960 × 540 pixels, `when` `2026-10-06T13:00:00-04:00` (minute 780), `sky` Clear and `seed` 421. Use layout seed 0. Harness input falls on 60 Hz ticks. The harness aborts on a reload, so reload checks open their own `?qa` page in `check.mjs` and call `walk.things.flush()` first. Later dates use the game clock's `skip`. Hide unnamed people and traffic.

**Test objects.** The lab registers its phones, coats and bags through `walk.inventoryQA.seed` under a test provider entered with `registerSource`, and puts them in my hand with Inventory `hold`. Lab shops, residents and tills get their accounts from `Economy.open`.

**Lab shops.** Today's game cannot open a room that is not on the map, so milestone 1 first builds this. A lab is a real `Room` on a test `Layout`, put in `Interiors.live` and opened with `Interiors.enter`. Without a true `visit` on its block, a `holdInside` that returns true and a level other than the entrance level, `Interiors.scan` closes it. Supply its light map at `public/assets/lights/ID_LEVEL.webp`. The lab origin is game east −870 and south −320 on Playing Field 1, with the floor 40 m above the ground there. The harness lands me on the grass and the adapter's `prepare` lifts me. One lab is open at a time, and it lists each stand-in for a missing service. Lab coordinates are metres east, up and south from that origin. Yaw 0 looks north, 1.5708 west and −1.5708 east. Each sales zone runs from east 0 to W and from south 0 to −L.

* T has a 4.5 m ceiling. The tills are in a separate 5 m strip south of 0. The first rail island covers east 2.018 to 3.018. The first shelf island covers east 30.271 to 31.171.
* C, G and P have 3 m ceilings. The first bin island in G covers east 2.15 to 3.35.
* P has its door at south 0 and its slat wall on the west. The island covers east 2.025 to 2.925 and south −1.50 to −10.50. Showcases cover east 4.50 to 5.05 and south −1.50 to −11.10. The counter covers east 4.30 to 5.05 and south −12.00 to −13.80.

**Views.** The normal view is the game's following camera. Every other view is a harness `fixed` camera with a 56° lens. Its case angles are yaw, then the negative of the X rotation below. Record both after every outcome. T tag is a fixed camera 0.60 m from the turned garment's tag along its normal, which the adapter reports, with my body hidden.

| Name | Player feet, yaw and pitch, or camera position and YXZ rotation |
| --- | --- |
| T rail | Feet (1.30, 0, −4.50), yaw −1.5708, pitch 0.10 |
| T shelf | Feet (29.55, 0, −4.50), yaw −1.5708, pitch 0.25 |
| T wide | Camera (47.20, 3.90, 4.00), rotation (−0.074, 0.839, 0) |
| C wide | Camera (7.50, 2.60, −0.40), rotation (−0.173, 0.482, 0) |
| G bin | Feet (1.80, 0, −4.20), yaw −1.5708, pitch 0.55 |
| G wide | Camera (7.90, 2.60, −0.40), rotation (−0.204, 0.614, 0) |
| P glass | Feet (3.91, 0, −4.50), yaw −1.5708, pitch 0.35 |
| P counter | Feet (3.85, 0, −12.90), yaw −1.5708, pitch 0.30 |
| P wide | Camera (0.70, 2.60, −0.40), rotation (−0.160, −0.405, 0) |

Wait for `game`, `fonts`, `terrain`, `pose` and this item's `fitted` gate before time zero. Send inputs at 1.00 s and release them at 1.10 s unless the check says otherwise. Fail on a page error, an unlisted missing owner or 90 real seconds without a result. Pixels may differ by one 8-bit code in each channel.

**City control.** For each milestone also record Lazeez with feet at (264.561834, 7.755, −260.781460), yaw 0.85 and pitch 0.15, and its independent camera at (267.663454, 10.25, −259.171350), rotation (−0.22, 1.35, 0). Nothing may differ from the same build with this feature off.

1. Milestone 1 fits T and records T rail, T shelf and T wide. Expect 11 rail islands, 7 shelf islands, 19 aisles of 1.568 m, 3 blocks of 6 modules, 198 rails, 126 double shelves and 42 wall modules. Expect 11,880 garments and 14,700 other things. T wide shows hanging signs. Then fit C and record C wide. Expect 2 islands of 7 rails, 840 garments and 1.70 m aisles. A body of 0.35 m radius walks every aisle without touching a fixture.
2. Milestone 1 calls `propose` at widths 1.949, 1.950, 2.399, 2.400, 4.899, 4.900, 7.399 and 7.400 m with rails. Expect 0, 1, 1 and 2 strips, then 0, 1, 1 and 2 islands. With bins at 5.099, 5.100, 7.799 and 7.800 m expect 0, 1, 1 and 2 islands. At depths 3.599, 3.600, 16.200 and 16.201 m expect 0, 1, 8 and 2 × 3 modules.
3. Milestone 1 starts at T rail with empty hands and aims at the first garment of the near tube. Press E at 1.00 s and release at 1.10 s. With the 300 ms approach, expect contact 450 ms after the press and the slide finished at 650 ms. The second garment is turned 40°, and the prompt gives its line and price. In T tag the figures are 8.5 ± 1 pixels high and match the prompt. Then hold E with the hand still ready. At 350 ms the garment is in my hand, Stock lists it as unpaid and the tube holds 29.
4. Milestone 1 calls the press rule with 349 and 350 ms held and expects a slide and a take. It then plays check 3 with release after 20 and 22 ticks, or 333 and 367 ms, for the same results. In fresh copies move at 0.40 s after the press, fill both hands, put a wall in the way, and have a second person hold the same tube. Expect a cancel and three refusals, with 30 garments each time. A person on the other tube succeeds. Tap once more after the last garment and expect the group to return in 600 ms.
5. Milestone 1 reads `find` for 1,000 slots of T on the same day twice, in two orders. Expect identical units and no new Inventory rows. Walk every aisle and still expect none. Take one garment and expect exactly one. Call `find` for 28 days later. Every slot has a new identity, and the taken garment keeps its own identity and look. Fail one model, stop twice, restart and deliver it late for one live shop.
6. Milestone 2 records G bin and G wide. Expect 16 bins and 96 compartments, with 2,880 records and 1,440 cases. Flip 60 sleeves with taps that end 50 ms before each flip ends. The last finishes 450 + 60 × 200 = 12,450 ms, or 747 ticks, after the first press, within one tick. Hold E on a sleeve and take it. The compartment shows a real gap of one sleeve and Stock falls by one. The far sleeve at 0.995 m can be taken and a test sleeve at 1.201 m is refused.
7. Milestone 2 records P glass and P wide. Expect 8 showcases, 10 cabinets, 13 slat panels, 5 island modules, 464 goods and two 1.575 m aisles. Call the pawn packer at widths 3.399, 3.400, 3.849, 3.850, 6.249, 6.250, 8.649 and 8.650 m. Expect held, a staff side, the same, a slat wall added, no island, one, one and two. Press E at a watch behind glass with no clerk and expect a refusal. With a clerk, the watch reaches the tray and still belongs to the shop. Break a cabinet door and reach the goods behind it.
8. Milestone 3 starts at P counter with 4,500 cents in my purse, 100,000 in the till, my own spare lab phone at 80 condition points in my hand and photo ID. Press E at the tray. Expect the phone on the tray at 190 ms, the check done 2,000 ms later and the cash down 600 ms after that. The slip shows 9,800 and the prompt "Take $98 cash". The phone is still mine. Press E at the cash. At 190 ms expect 4,500 + 9,800 = 14,300 in my purse, 90,200 in the till, one receipt, the shop as owner and the phone on the hold shelf. Send the same request again and expect the same receipt and no money. Repeat with the real used laptop and expect 1,400. The phone in use is never offered, and the next city save succeeds after each sale.
9. Milestone 3 repeats check 8 with a phone that has an open theft and another owner. Expect the same 9,800 and the same slip, pixel for pixel except the slip number. Afterwards the shop holds the phone, its owner is unchanged, the theft is open, Inventory's history names me as the seller and no report exists. In a fresh copy take the phone back from the tray and expect it in my hand. With a policy double that refuses, nothing moves.
10. Milestone 3 calls `value` for a phone at 100, 99, 75, 74, 25, 24, 1 and 0 condition points. Expect 13,100, 9,800, 9,800, 6,500, 6,500, 2,600, 2,600 and a refusal. With one, two and three phones already in the shop, expect 7,900, 5,900 and a refusal for a Used one. Check every row of the offer table. A film in Used grade gives a tag of 300 and an offer of 100, and in Parts grade a tag of 0 and a refusal.
11. Milestone 3 sets the till to 9,800 and then to 9,799 for the same phone. Expect a sale that leaves 0, then a refusal. In a media shop with 1,099 in the till, a Used console game gets no cash and 1,400 in credit. Accept it. My cash is unchanged, that shop owes me 1,400, and another shop refuses the credit. Spend it all on a basket of 1,400 with tax. The credit and escrow end at 0.
12. Milestone 3 tries a gun, a full bag, a borrowed laptop, a bank card, a sealed object and a seller without ID. Nobody can carry 20,001 g, so call `value` on such a lab unit beside the tray. Each is refused and nothing moves. A stolen bag with a wallet inside is refused until it is empty. Then offer three objects, take the second back from P counter by aim alone, and accept. Two sales post. In fresh copies let the offer reach 120 s, walk 3.01 m away, close the shop and change the phone's condition. Each offer is withdrawn and the object stays mine. Force the second of two transfers to fail. Only the first is sold and paid.
13. Milestone 4 sells the phone at 13:10 on 6 October in a shop that opens at 10:00 daily. It is on the hold shelf at 9:59 on 14 October and on show at 10:00 with a tag of 24,700. A lab resident pays 24,700 + 3,211 = 27,911 by card. Repeat with the stolen phone. The buyer holds it, the first owner keeps the title and the theft is open. With all 24 places full, one more waits in the stock room with its own date. After 30 and 60 days on show expect tags of 19,700 and 14,800.
14. Milestone 4 donates my own coat, then a stolen one, at the cart in T. The first now belongs to the shop and the second does not. I get one coupon that day, not two. Two coats at 2,499 with the coupon cost 4,518 by card and 4,520 in cash. The donated coat is on a rail at the first opening after two days with the same marks. In its fourth week a 2,499 coat costs 1,249. Grab a sold phone from the hold shelf and expect one open theft in Inventory.
15. Milestone 4 browses 12 garments along one tube, takes one, sells two objects, breaks one plate from 0.50 m, leaves one offer open and unloads. Flush, reload the page and open the lab again. Expect the same tube position, 29 garments, both objects on the hold shelf with their dates, the broken plate and the unsold object with me. Deny one write with `inventoryQA.fault` and expect the previous complete state. Stop between the money and the object's move and expect the restart to finish that one delivery once. Include a private phone purchase made after a sale.
16. Milestone 5 runs `audit('waterloo')` and `audit('kitchener')` against the stored list. Expect 6 and 30, programme totals of 15, 6, 12 and 2, one held shop and seven candidates outside the count. Retire one branch, change one unit's city and confirm one candidate. Only those records change. Open each shop whose unit is registered and record a view inside the door and one from a high rear corner. List the shops without a unit, which today is all 36.
17. Milestone 5 compares forced full detail with ordinary detail at every view in the table, at 97, 96, 95, 25, 24 and 23 projected pixels for each new shape, and at 15.99 and 16.01 m for a full rail. Repeat with a browsed rail and a broken cabinet, and at 23:00 with the shop closed. Every pixel is within one code, and collision and use points are identical.
18. Milestone 5 measures T, G and P on Ralph, an Apple silicon Mac mini, after 300 warm frames. Read calls and triangles from `walk.info()` immediately after `walk.render()`, with only this item's renderer toggled. Take time from the performance budget's `registerCost` and `scope`, because `ms` in `walk.info()` is a smoothed frame average. Expect no more than 32 calls, 100,000 triangles, 32 MiB and 1 ms at the 95th percentile on the laptop profile, and 16 calls, 50,000 triangles, 16 MiB and 2 ms on the phone profile. Whole frames stay within the scene limits. Load and unload each shop twenty times and expect handles, buffers and textures to return to their first counts.

## Out of scope

Suspicion, police lists, tracing, charges, refunds after a seizure and private buyers of stolen goods belong to `stolen-goods-and-pawn` and `strand-fence`. The wish asks only for selling, so pledge loans are left out, as are haggling, repair, online sales and cheque cashing.

General goods and shelves belong to Merchandise and retail displays, tills and taxes to checkouts and Economy, and fronts to the storefront owner. Furniture consignment stays with [furniture stores](furniture-and-mattress-store-interiors.md).
