# Laundromats, dry cleaners, print shops, tailors and repair shops

## Summary

This item supplies the equipment, room recipes and working counters for the small service shops of Waterloo and Kitchener: coin laundromats, dry cleaners with garment conveyors, copy shops with large-format printers, tailors, shoe repair, phone repair and money lenders. The player can run a washer and dryer, send a conveyor round, print a city map, hand in a damaged item and collect it later. Residents whose homes have no washer make one laundry trip a week. Every branch comes from a dated tenancy record, and assumed equipment is reported. Authored rooms such as the Village 1 laundry, KW Switchboard and The UPS Store keep their shells, counters and working actions.

## References

All pages were read on 23 and 24 December 2026. No game footage was timed for this spec. Feel timings come from the specs named where they are used. “Search extract” means only the text shown by a search engine was read, so its value needs a second look.

**Laundry equipment and shops**

- [Speed Queen vended washer-extractors, AC18-0008](https://speedqueencommercial.com/SpeedQueenCommercial/media/SpeedQueen/Product20Brochures/AC18-0008_SQ_Vend_WasherExtractor_Brochure.pdf?ext=.pdf), 2018. It gives the 20, 40 and 60 lb cabinet sizes, door openings, cylinder diameters, masses and drum speeds used below.
- [Speed Queen 30 lb stacked dryer, AO18-0034](https://docs.alliancelaundry.com/adv_pdf/AO18-0034_STT30_OPL.pdf), 2018. It gives the cabinet, cylinder and door sizes. The sheet is for the on-premises model. The coin model has the same cabinet in a search extract.
- [Sunshine Laundry, Kitchener](https://www.sunshinelaundry.ca/about.php), undated. It lists a small washer at $4.50 and a large washer at $12, with attended hours shorter than opening hours. [Its dry cleaning page](https://www.sunshinelaundry.ca/dry-cleaning.php) lists shirts at $6, two-piece suits at $27, wool coats at $50 and three business days.
- [Sauders, Kitchener](https://localwiki.org/kitchener/Sauders_Dry_Cleaning_and_Laundromat), undated. It has four interior photographs. A search extract gives 38 washers and 25 dryers.
- [Lorraine Coin Laundry, Kitchener](https://lorrainecoinlaundr.wixsite.com/kitchener-dry-clean), undated. It gives dryers at $0.25 for 6 minutes.
- [Statistics Canada, household equipment 1998 to 2008](https://www150.statcan.gc.ca/n1/pub/11-402-x/2010000/chap/fam/tbl/tbl08-eng.htm), published 2010, search extract. It gives 82.2% of households with a washer in 2008. It is used only for a scale check.

**Other shops**

- [White Conveyors standard specifications](https://white-conveyors.com/standard-specs.php), undated. It gives 75 ft per minute and 12-inch frames with 3, 5 or 10 slots. [The Stor-U-Veyor page](https://white-conveyors.com/stor-u-veyor.php) gives 12 ft overall for 220 slots and 6 in more for each 10 slots. [The double-deck sheet](https://white-conveyors.com/literature/dd-storuveyor.pdf) gives 5 ft 6 in of width with garments, a two-way hand switch and a shortest-route keypad.
- [Canon imagePROGRAF TX-3100](https://bayprint.com/wp-content/uploads/2024/09/imagePROGRAF-TX-3100-SpecSheet.pdf), 2021. It gives the printer's size, 36-inch paper, 190 D-size prints per hour and 51 dB(A).
- [The UPS Store printing prices](https://www.theupsstore.ca/63/services/printing/), a Toronto branch, undated. It gives the three print prices used below. Local branches set their own, so these are stand-ins.
- [Basadi Sewing, Waterloo](https://www.basadisewing.ca/alterations-kitchener-waterloo), undated. A jean hem starts at $20 to $30.
- [Pfeifer's Shoe Repair, Kitchener](https://pfeifer-s-shoe-repair.wheree.com/), undated directory page. It gives about $70 for a heel and a zipper.
- [SimplyFixIT, Waterloo](https://simplyfixit.ca/locations/simplyfixit-phone-laptop-kitchener-waterloo), undated. Most repairs take under 60 minutes.
- [Landis S-500 finisher](https://www.atlasortho.com/Landis-S-500-Shoe-Machine_p_1115.html), search extract, for its size. [Juki DDL-8700](https://juki.com/pub/media/wysiwyg/products/DDL-8700_catalog.pdf), search extract: 5,500 stitches per minute at most, on a table about 48 in wide.
- [Ontario Regulation 98/09](https://www.canlii.org/en/on/laws/regu/o-reg-98-09/latest/o-reg-98-09.html), search extract. It sets a $14 maximum cost for each $100 advanced from 1 January 2025, and the wording and 144-point type of the poster.

**Places**

- [OpenStreetMap](https://www.openstreetmap.org/copyright), Overpass extract with base time 2026-12-24T06:37:51Z, licensed under ODbL. It gives the branch rows in Coverage. A tag shows that a trade was mapped there. It does not show which equipment is inside.

**Game code to preserve**

- [`src/west-laundry.ts`](../../src/west-laundry.ts) holds the Village 1 laundry: 28 stacked dryers, four washer islands, two folding tables and one playable dryer that runs for 8.276 s at 5.908 rad/s.
- [`src/city-court-services.ts`](../../src/city-court-services.ts) holds KW Switchboard's `printRoom`, with a counter, postage scale and copier.
- [`src/city-square-rooms.ts`](../../src/city-square-rooms.ts) holds The UPS Store's `parcelStore`.
- [`src/office-print.ts`](../../src/office-print.ts) holds the floor-standing `copier` of seven other rooms. It already prints a floor plan of its own building in about 3.3 s. The street map here is a new, separate job.

No garment conveyor, large-format printer, shoe bench or lender counter exists in `src/` today. The only conveyor is a pizza oven's.

The [shop layout generator](shop-layout-generator.md), [commercial unit tenancy](commercial-unit-tenancy.md) and [entries, halls and laundry](entries-halls-and-laundry.md) specs are the direct foundations. None is built. This spec keeps the last one's basket sizes, blurred spinning drum and exact elapsed time.

## Player experience

You walk into a laundromat on a Sunday afternoon. Steel-fronted washers stand in a double row down the middle, with larger ones along one wall and stacked dryers along the other. Two machines carry handwritten “out of order” cards, and a man folds towels on a long table. You put a basket into a free machine, shut the door and pay at its panel. The lock clicks, water rises behind the glass and the drum starts to rock. The machine counts 28 game minutes down. You can stay, walk to a café or come back later. The game has no general “wait” command, and this item does not add one. If you leave the load too long, it is still in the drum when you return, wet and cold.

Nothing makes you do this. There is no hygiene meter, and no mission depends on a clean shirt.

At the dry cleaner, bagged clothes hang from a rail that loops behind the counter. When a customer hands over a ticket, the attendant holds a switch, the whole rail moves, the bags swing, and it stops with the right garment at the front. Behind the counter you can hold the same switch, or steal a coat off the rail.

At the copy shop you can print a letter page, a wide black line drawing of the streets around you, or a colour poster. The sheet feeds out of the large-format printer at its true speed and drops into the basket. It is then a paper object that you can carry or drop. Folding and posting it wait for their owners.

Tailors, cobblers and phone repairers work at benches you can see from the counter. You can leave something that really is damaged, take a numbered ticket and return when it is ready.

A payday lender has steel bars across the counter and behind the window, a small pass-through for papers, and a large poster that states what a loan costs. An instalment lender has desks and no bars.

From the street, you can tell each trade by its shape: round washer doors in rows, a moving rail of clear bags, a wide printer with paper hanging from it, a wall of shoes, or a barred counter.

## Behaviour and numbers

Lengths are in millimetres or metres as marked, and money is in Canadian cents. The game clock runs at one game second per real second. A value without a source is chosen, and the reason is given beside it.

### Keep, replace and delete

- **Keep** every authored laundry, copy and parcel room as it is, including the Village 1 dryer, the KW Switchboard test page and both parcel scales. The one permitted change is under Add.
- **Replace** only the generic counter that `ShopLayouts` would otherwise place in a covered unit. The recipe goes into the layout request, so no second layout covers a finished one.
- **Add** one large-format printer to KW Switchboard by a small addition to `printRoom`, subject to the fit test under Copy shops.
- **Delete** nothing.

### Room recipes

Once `ShopLayouts` is built, the building owner puts a recipe in the request's `programme`, calls `prepare` and publishes the result once. No call registers a recipe. Generator defaults apply unless a row changes them: a 1,200 mm customer route, a 900 mm staff route, 2,000 mm of head clearance and whole bays only. A recipe scales by whole machines and never by stretching a model.

| Recipe | Test room, W × D | Required | Below this, report `equipment-unmet` |
|---|---|---|---|
|Laundromat|12.0×18.0 m|washers, dryers, folding table, changer, soap vendor, seats, attendant room|6 washers, 6 dryer pockets, 1 table|
|Dry cleaner|8.0×14.0 m|counter, ticket conveyor, one press, sorting rail|counter and one fixed rail|
|Copy shop|8.0×14.0 m|counter, self-serve copier, one large-format printer, trimming table|counter and one copier|
|Tailor|5.0×9.0 m|counter, two sewing tables, fitting cubicle, finished rail, iron|counter and one sewing table|
|Shoe repair|5.0×9.0 m|counter, finisher, outsole stitcher, last stand, shoe shelves|counter, finisher and shelves|
|Phone repair|5.0×9.0 m|counter, two repair mats, microscope, parts drawers, accessory panel|counter and one repair mat|
|Cash lender|6.0×10.0 m|barred counter with two wickets, barred window, cost poster, leaflet rack, staff door|one barred wicket and the poster|
|Instalment lender|6.0×10.0 m|two desks with two visitor chairs each, waiting seats|one desk|

Room sizes are chosen so that every required piece fits with its clearance. Ceilings are 3.20 m. In a smaller unit, remove optional pieces first and then reduce counts towards the last column. A unit that cannot meet the last column keeps the generic counter and is listed in the audit.

A branch with two trades solves its primary recipe first and adds the second recipe's counter and one workstation if they fit. Otherwise the audit names the missing trade.

### Laundromat plan

The 12.0 m test room is filled from the west wall as follows:

dryers 1.19, aisle 2.40, washer island 1.87, aisle 2.10, table 0.90, aisle 2.305 and large washers 1.235, which sum to 12.00 m.

- The dryer strip is the 1,090 mm cabinet plus a 100 mm service gap. Fourteen stacks at 810 mm pitch take 11.34 m and give 28 pockets.
- The island is two rows of 785 mm deep washers, back to back, with 300 mm between them for pipes. Eight pairs at 670 mm pitch take 5.36 m and give 16 small washers.
- The east strip is the deepest cabinet, 1,135 mm, plus 100 mm. Six medium washers at 787 mm and four large washers at 876 mm take 8.226 m.
- This gives 26 washers. The two folding tables are each 2,400×900 mm and 914 mm high.
- The first 3.0 m behind the glass holds seats, the change machine and the soap vendor. The last 3.6 m is an attendant and plant room with a wash-and-fold counter.

| Machine | W × D × H, mm | Door opening, mm | Drum, mm | Capacity, baskets | Price, cents |
|---|---|---|---|---|---|
|Small washer, 20 lb|660×785×1,092|295|533|1.5|450|
|Medium washer, 40 lb|777×1,074×1,199|414|668|3.0|800|
|Large washer, 60 lb|866×1,135×1,267|414|762|4.5|1,200|
|Stacked dryer, 2×30 lb|800×1,090×1,940|575|762|2.25 per pocket|25 for 6 minutes|

Capacities follow the machine's rated weight, with 1.5 baskets as the 20 lb value. The small and large prices are Sunshine Laundry's. The medium price is chosen between them.

### Wash and dry cycles

A wash takes 28 game minutes, chosen inside the common 20 to 30 minute range.

| Stage | Minutes | Drum | Water behind the glass |
|---|---|---|---|
|Fill|0 to 2|still|rises to 30% of the drum height|
|Wash|2 to 12|12 s on, 4 s off, direction alternates|30%, with suds|
|Drain|12 to 13|still|falls to 0|
|Rinse|13 to 20|as Wash|35%, clear|
|Drain|20 to 21|still|falls to 0|
|Spin|21 to 27|one direction, 60 s ramp up|none|
|Stop|27 to 28|slows to rest|none|

Wash speeds are 51, 46 and 43 rpm, or 5.34, 4.82 and 4.50 rad/s, for small, medium and large. Spin speeds are the 100 G figures of 579, 518 and 485 rpm, or 60.6, 54.2 and 50.8 rad/s. Above 31 rad/s, show the blurred drum texture that the laundry spec for homes uses, so the drum does not appear to turn backwards.

The door locks when the machine starts and unlocks at minute 28. A dryer has no lock. Opening it pauses the drum and the paid time. A dryer drum turns at 5.908 rad/s, the speed already used in `src/west-laundry.ts`.

Each dryer payment adds 6 minutes, up to 60 minutes on the display. A wet load needs 36 minutes, so it costs `36 ÷ 6 × 25 = 150` cents. Remaining dampness is `max(0, 1 − dried minutes ÷ 36)`. Thirty minutes leaves 0.17, which is still called damp.

A finished wet load becomes stale after 720 minutes, as at home. Washing it again clears this.

Each installed machine has a stable 6% chance of being out of order for a given week, drawn from the city seed, unit, machine number and week. With 26 machines, that averages 1.6. The share is chosen. At least three-quarters of each size always works, so a bad draw cannot close a shop.

### Pressing, loading and paying

Timings come from the entries and laundry spec and `ReachAndPress`.

| Moment | Machine button or coin panel | Machine door | Basket or load |
|---|---|---|---|
|Press E|reach starts and faces the control|reach starts|reach starts|
|Contact|0.30 s or later, when the fingertip is within 10 mm|0.30 s or later|0.58 s|
|Result|2 mm travel; lamp and beep 0.05 s after contact|leaf moves from 0.15 to 0.55 s after contact|hands take the weight, lift done at 1.12 s|
|Hand free|0.18 s after contact|0.85 s after contact|1.12 s|
|Cancel before contact|arm returns in 0.20 s; nothing is paid|door stays|load stays|

- Payment happens once, at contact, through one Economy `settle` to the branch till. The panel then shows the time.
- After contact, one further press is remembered for 0.25 s before the hand is free, then runs. Later presses in that window are ignored. Interaction arbitration has no such memory and refuses a second press while one is uncommitted, so this item keeps it.
- Holding E does not repeat a payment. Release and press again for another 6 dryer minutes.
- A press that finds the panel out of reach or behind glass is a miss: the reach stops, and no money moves.
- If the player is hit or falls after contact, the payment stands and the machine runs. Before contact, nothing happened.

Residents use the change machine and soap vendor, which can be broken. They offer the player no prompt, because the player's wallet has no separate count of quarters.

A resident and the player cannot use one door together. The first valid reservation holds the machine's standing point for 8 s or until the action ends. The other waits 900 mm back or chooses another machine.

### Who does laundry, and when

The shares in this section are chosen, except where a source is named.

1. The entries and laundry spec decides whether a home has its own washer: 98% of houses, and 10%, 40% or 90% of apartments by building age.
2. If a home has none, use the building's laundry room when a building record has one. If no record exists, 90% of apartment buildings with six or more homes have a room, by a stable draw. Houses have none.
3. A home with neither uses a laundromat every week. Of the homes with a building room, 10% also prefer the laundromat.

The household makes one trip a week. For `p` people, `fill = p × 7 ÷ 6` baskets. Use the fewest washers that hold it, then the smallest total capacity, then the most equal sizes. Dryer pockets are `ceil(fill ÷ 2.25)`.

| People | Fill, baskets | Washers | Dryer pockets | Cost, cents |
|---|---|---|---|---|
|1|1.17|small|1|600|
|2|2.33|medium|2|1,100|
|3|3.50|large|2|1,500|
|4|4.67|2 medium|3|2,050|
|5|5.83|2 medium|3|2,050|
|6|7.00|medium and large|4|2,600|

A visit takes `28 + 36 + 15 = 79` minutes, with 15 minutes for loading and folding. The household keeps one weekday, drawn from Sunday to Saturday with weights 0.24, 0.12, 0.10, 0.10, 0.11, 0.13 and 0.20. The start moves by up to 45 minutes each week. The last resident starts 90 minutes before closing. If the shop is shut that day, the trip moves to the next open day. A home short of money washes the first machine's load only.

Choose the nearest open laundromat by walking or driving time. If it has no free machine of the needed size, wait up to 20 minutes, then use the next larger set, then try the second nearest shop.

**Scale check.** The two cities had 146,852 occupied homes in the 2021 census. With the old 17.8% share without a washer, that is 26,140 homes. Under the rules above, 19% of them use laundromats, or 4,967 a week. Across ten public laundromats this is 497 visits each, and 119 on a Sunday. With 13 open hours, `119 × 79 ÷ 780 = 12.1` customers are present on average. Simulate at most 12 bodies in one laundromat. Any others exist as records whose machines still run.

Forty percent of customers leave during the wash and return for the dryer. Those who stay sit, read or stand by the machine.

### Dry cleaner and conveyor

The conveyor follows the Stor-U-Veyor slot standard of 304.8 mm frames with 10 slots, so slots are 30.48 mm apart.

- The standard loop has 240 slots on 7,315 mm of chain, with two 1,930 mm straights and turns of 1,100 mm outside diameter.
- Reserve 3,962 × 1,676 mm, from the maker's sizes with garments. Smaller rooms use 200 or 160 slots, with `305 mm` less length for each 20 slots.
- The rail top is 2,100 mm above the floor, chosen so that long coats clear the floor.
- Full speed is 0.381 m/s, or 12.5 slots a second. It starts and stops in 0.25 s.
- With the hand switch, the operator chooses the direction. With a ticket, the attendant takes the shorter way round. The farthest slot is 120 slots away, so the rail takes `120 ÷ 12.5 + 0.25 = 9.85 s`. One slot takes 0.28 s, because it never reaches full speed. Zero slots takes no time and makes no sound.

About 150 slots, or 62%, hold bagged clothes at opening on Monday. The number then follows real tickets and pickups. Fill never exceeds 90%.

Each bag is a pendulum 550 mm long with a period of 1.49 s. A sudden stop from full speed gives at most 0.164 rad, or 9.4°. Cap swing at 10° and damp it at a ratio of 0.15, so it falls below 1° after about 3.6 s. Neighbouring bags may touch but never pass through each other: a bag's angle is limited to the gap ahead of it.

Holding E on the switch starts the rail at contact, 0.30 s or later. Release, a hit, or a step more than 900 mm away stops it. The switch is behind the counter, so a player who uses it has entered staff space. The game has no trespass or staff-area rule today. This item publishes a `staff-area` change and a rostered attendant says to leave, but it records no crime.

Taking a bag uses the load timing above. This item issues every garment on the rail, so it may record a theft with Inventory's `take`, which names the owner in `victims`. Only an item's own provider may do this, so another provider's garment cannot be lifted. Follow `buy` in `src/connections.ts`: call Perception's `prepare('purchase')` before the item moves, then read the witnesses and pass them to `city.state.incident('Shoplifting', …)` with a fine, in dollars, of twice the garment's declared value. Only residents with an ID can be witnesses. Gossip carries only the station shove story, so it does not spread this.

The rail never pushes a person. A body standing in the loop moves the bags aside by up to 25°. Every walking route stays outside the loop.

Install a conveyor where the room fits it, mark it `conveyor: assumed` in the audit, and use fixed rails elsewhere.

### Copy shop and large-format printing

The large-format printer is 1,397×991×1,168 mm with its basket open, takes a 914 mm roll and has 610 mm clear in front.

| Job | Sheet | Price, cents | Time in the machine |
|---|---|---|---|
|Letter page|216×279 mm|25|3.25 s, from the existing test page|
|Line drawing|610×914 mm|900|20.7 s|
|Colour poster|610×914 mm|4,050|62.0 s|

At 190 D-size prints an hour, one 559 mm feed takes 18.9 s, so paper moves at 29.5 mm/s. The sheet lies across the roll and feeds 610 mm: `610 ÷ 29.5 = 20.7 s`. A colour poster runs at one third of that speed, chosen because dense colour needs more passes.

The player chooses one of the jobs at the panel. The line drawing is a street map centred on the shop at 1:1,000, so it covers 610 × 914 m. Posters are original designs from this item's set of six. The head sweeps while the sheet grows from the slot at the true feed speed. The cutter runs once, then the sheet falls 350 mm into the basket. It becomes an Inventory item at the moment of the cut and can be picked up from then on.

Cancelling before the first line prints refunds the job. After that, the cutter releases the partial sheet and there is no refund. A partial sheet is an item with its real length. The roll holds 45 m, or 73 sheets. An empty roll shows “LOAD PAPER” until staff change it, which takes 90 s.

**KW Switchboard.** Place one printer against the east wall at room position (4.30, 1.70), turned −90°, so it occupies x 3.80 to 4.80 and z 1.00 to 2.40. The room is 10.336 × 10.066 m in its own frame, with the east wall at x 5.168 and the door at (−1.302, 5.033). The clear distance to the copier's blocked area, which ends at z 0.325, is `1.70 − 0.699 − 0.325 = 0.676 m`. The benches start at z 3.778, which leaves 1.379 m. In the room's data, x 2.60 to 3.80 in front is free for the 1,200 mm customer route.

The printer stands under the PARCELS panel (x 4.854, z 2.059) and hides about its lowest 0.10 m, not under PRINTING at z −0.355. The copier's action point at (3.167, 0.329) reaches 1.962 m, so both offers are in range there and the player's aim must choose. The fit test must confirm these figures and find no overlap with the benches, door or existing blocks. If it fails, leave the room unchanged and report the branch.

**The UPS Store and other authored rooms.** Do not insert a printer without a measured clear space. Report the branch as `equipment-unmet: large-format`.

### Drop-off, work and pickup

The four repair and cleaning trades share one ticket. The counter offers it only for an item whose provider reports a condition that the shop can fix. The work clears only that condition.

**What exists today.** Inventory holds one free-text `condition` for each item, and no provider reports a repairable fault, including the phone. Until garment, shoe and phone owners do, only the test hall's own items can be repaired, and in the city the clerk says nothing needs work. A provider joins by supplying `faults(item)` and `clear(item, fault, ticket)`, which milestone 3 defines. Only the item's provider may `update` its condition or transfer it, so this item never writes another provider's row.

| Work | Price, cents | Ready |
|---|---|---|
|Clean a shirt|600|3 business days; next one if left before 09:00|
|Clean a two-piece suit|2,700|same|
|Clean a wool coat|5,000|same|
|Hem or mend a garment|2,500|2 business days|
|Replace heel tips|2,500|3 business days|
|Replace a phone screen|17,999|45 open minutes|

Tailor and heel prices are chosen from the local ranges above. The phone price is chosen as about 30% of the 59,999-cent phone in the shop-stock spec. In cash, Economy rounds it to 18,000. A new player holds 4,500 cents, so must earn or bring more first.

A business day is a day on which that branch is open. Work left on day 0 is ready at 16:00 on the due day, or one hour before closing if that is earlier. The customer pays at pickup. A ready item waits 90 days and then its provider is asked to transfer it to the shop. If the provider refuses, it stays on the shelf.

Item transfer happens at hand contact in both directions. It is an Inventory `move` by the owner to `{anchor:'service-shop-interiors/BRANCH', offsite:true}`, and a `move` back at pickup, so ownership never changes. If either person leaves before contact, the item stays with the person who holds it. The ticket is a small paper item. Losing it does not lose the coat, because the clerk finds the order by person in 20 s.

### Benches and visible work

- **Tailor.** The sewing table is 1,220 × 510 mm. The needle runs at 1,200 stitches a minute in 2 to 4 s bursts, because hemming is stop and start work. Above 10 cycles a second it is shown as a short blur.
- **Shoe repair.** The finisher is 1,016×762×1,575 mm. Its wheels turn only in use. The stitcher is 889×889×1,550 mm. Shelves hold 40 to 120 paired shoes with numbered tags.
- **Phone repair.** Each repair mat is 450 × 300 mm under a 5,000 K lamp. The phone on it shows its true state: closed, screen off, or finished.

Staff work only while a rostered worker is at that station. An unstaffed bench is still, with its lamp off.

### Money lenders

Only the eight cash-advance and cheque-cashing branches receive bars. No photograph of bars inside a local lender was found, so the bars come from the wishlist and are marked `bars: assumed`.

- Bars are 16 mm round steel at 110 mm centres, which leaves 94 mm gaps. They run from the 1,100 mm counter to 2,200 mm, with flat 40 × 8 mm rails at the top, middle and bottom.
- Each wicket has a pass-through 300 mm wide and 90 mm high. A hand, papers and cash pass. A person does not.
- Window bars use the same section, 60 mm behind the glass. Breaking the glass leaves them standing.
- Walking collision is one 40 mm thick box. Shots and thrown items test each bar. Bars block `16 ÷ 110 = 14.5%` of the area seen straight on, plus the rails.
- Glass panels 10 mm thick stand behind the counter bars, except at the pass-through.

The poster uses 144-point type, which is 50.8 mm. It reads “Maximum Allowable Cost per $100 Borrowed: $14”. Its $300 example shows $42 and $342 to repay. Leaflets stand within 2 m of the entrance.

`banking-and-cards` decides whether a loan is granted and its terms. Until that item is built, the clerk explains the poster and lends nothing.

## States and edge cases

**Machine states.** A washer or dryer is `idle`, `loaded`, `running`, `paused`, `done`, `open`, `broken` or `out-of-order`. Its state comes from the start minute and stage table, not from a running timer. After a clock jump or a reload, the same minute gives the same stage, water level and load. Old sounds are not replayed.

**Partial failure.**

| Situation | Result |
|---|---|
| Too little money | The price blinks twice in 0.8 s. |
|Economy answers `stale` or `busy`|Get a new quote and account revisions, then retry once on the next frame with the same unused serial. If that fails, show “TRY AGAIN” and take nothing.|
|Payment committed, but the machine broke in the same frame|Refund the full price once. The load stays in the open drum.|
| Payment sent twice with the same serial | The second call returns the first result. |
|Power fails|Elapsed time freezes, the drum coasts to rest in 2 s and the panel goes dark. Washer doors stay locked. The cycle continues when power returns.|
|Water fails|Fill waits. After 5 minutes the panel shows “NO WATER”, the door unlocks and the price is refunded.|
|Shop closes during a cycle|The cycle ends normally. The load waits inside until the next opening.|
|Load left for 48 hours after it finished|An attendant moves it to a labelled basket. In an unattended shop it stays in the drum.|
|A resident needs a machine with the player's finished load|After 20 minutes, they lift the load on to the nearest table.|
|Conveyor jams or loses power with a ticket in progress|The attendant walks to the bag at 1.2 m/s, plus 4 s to lift it. The order is still completed.|
|Ordered garment was stolen|The clerk says so and pays the listed cleaning price times 10, a chosen claim limit. The ticket closes.|
|Shop is robbed, burned or changes tenant|Open orders move to the branch's successor if it has the same trade. Otherwise they can be collected there for 14 days, and work not started is not charged.|
|A printer is hit during a job|The sheet is cut at its current length and the unprinted share is refunded, to the nearest cent, or 5 cents in cash.|
|The player's phone is left for repair|It leaves the pocket until pickup, and the phone page shows its existing “signed out” state, because `src/device-services.ts` treats only the `Porter` anchor as left behind. If its provider refuses, the clerk does not offer the repair.|
|Inventory is full at pickup|The item rests on the counter for 10 minutes, reserved for the customer.|

**Restart and late results.** Every command carries an actor, a serial and the revision it saw. An old revision returns `stale` and changes nothing. A layout or model that arrives after the player has left the area is released without being shown. A retired unit rejects new commands, and its open actions end in their cancelled pose.

**Two bodies.** One machine door, wicket, workstation or conveyor switch has one user at a time. Two bodies that arrive together are ordered by reservation time and then by resident ID. If the user is knocked away, the reservation ends in the same frame. An opening washer door that meets a body stops at 20 mm of clearance and reports `blocked`. It does not push the body.

**Walls, glass, doors and floors.** Reaches are tested from the shoulder to the control, so no one can press a button through the washer island, bars or window. Items handed through a wicket must fit 300 × 90 mm. A larger item goes through the staff door or is refused. Machine feet meet the real floor to within 5 mm, using up to 25 mm of levelling. If the floor varies more, report the piece and do not place it.

**Damage.** Glass doors, panels, cabinets, garments, sheets, bars and shoes are separate parts. A broken door on a washer with water spills a puddle up to 1.2 m in radius that dries in 20 game minutes. A drum above 100 rpm stops within 4 s once its door breaks. Loose clothes keep their owner. Register each part with a real kind (`fixture`, `glass`, `furniture` or `prop`) and profile (`tempered`, `steel`, `metal`, `plastic`, `laminated` or `wood`). An unknown profile silently becomes masonry with only a console warning, and there is no cloth or paper profile, so garments and sheets keep their own damage here. A bar breaks only as the `steel` profile allows, and vehicle impacts can remove the whole grille.

**Empty and dark shops.** When a branch is closed, lamps drop to one night light, machines show only their standby displays, and customers' doors lock. An unattended laundromat may be open with nobody on duty. A vacant unit shows no equipment from its former tenant.

**Saving.** Save version 1 holds only differences: running and finished loads, paid dryer time, broken parts, conveyor slots that differ from the seeded stock, open tickets, paper left on a roll and removed goods. The host's `accepts` judges the whole record, and a refused record is protected and never overwritten. So `accepts` checks only the outer shape, and `setup` checks each unit in `ctx.saved` and returns a damaged unit alone to its seeded state. `ctx.checkpoint()` does nothing during `setup`. Changes are safe to reload only when the save-state snapshot reads `durable`. Loads that belong to a resident also survive the player leaving the area.

## Interfaces

Create `src/things/service-shop-interiors/`, `tools/things/service-shop-interiors/` and `public/assets/things/service-shop-interiors/`. The feature registers as `service-shop-interiors`. List only built items in `requires`: one missing ID, or any error thrown in `setup`, stops every feature and the map. There are no optional requirements. So `setup` catches errors from its own models and data, marks that branch unavailable and returns normally. Add an unbuilt service to `requires` in the change that installs it, never before.

### Service offered to others

```ts
type ShopTrade = 'laundromat'|'dry-cleaner'|'copy-shop'|'tailor'|'shoe-repair'|'phone-repair'|'cash-lender'|'instalment-lender'
interface ServiceShops {
  recipe(trade: ShopTrade, unit: string): ShopRecipe
  branch(id: string): ServiceBranch | undefined
  machines(branch: string): readonly MachineView[]
  command(request: ShopCommand): ShopResult
  quote(branch: string, work: string, item: string): WorkQuote | undefined
  tickets(person: string): readonly ServiceTicket[]
  workstation(branch: string, role: string): Workstation | undefined
  audit(city: 'Waterloo'|'Kitchener'): ShopAudit
  subscribe(listener: (change: ShopChange) => void): () => void
}
```

- `command` accepts `load`, `unload`, `door`, `pay`, `start`, `conveyor-run`, `conveyor-stop`, `conveyor-find`, `print`, `cancel-print`, `drop-off`, `work-step`, `pickup` and `repair`. It returns `committed`, `duplicate`, `stale`, `insufficient`, `blocked`, `reserved`, `closed` or `broken`. An unknown kind throws an error that names it. A `duplicate` carries the first result.
- `subscribe` calls each listener in its own `try`. A listener may only mark work for its next update, so a slow one cannot delay a command.
- `workstation` gives an exclusive staff place, the linked customer slot, the tools there and the reason if work stops, for `personal-service-workers` to use.
- `tickets` never exposes another person's name to an observer without access.

### What this item uses

A row marked Built can be called today. Every other service is only a spec, so its names may change.

| Need | Service | Until it is built |
|---|---|---|
|Unit, trade and evidence|`CommercialTenancy.unit`, `branch`, `find`|A dated table of the Coverage rows in `tools/things/service-shop-interiors/`, removed when tenancy publishes the same branch|
|Room plan|`ShopLayouts.prepare`, `publish`, `station`, `validate`|The test hall and the KW Switchboard printer only. Do not write a second solver.|
|Opening hours and staff|`BusinessHours.status`, `Employers.coverage`|The recorded branch hours. Where none exist, use 07:00 to 22:00 for laundromats and 10:00 to 18:00 Monday to Saturday for other trades, marked assumed|
|Weekly trips|`Routines.register`|A plan computed for each household and shown in the audit, with no walking bodies|
|Reaching and pressing|`ReachAndPress.register`|One interaction-arbitration provider, which is built, with the times in this spec. `Life.offer` and `Life.act` accept no registrations|
|Machine and seat actions|`SmartObjects.define`, furniture interactions|The same provider. The conveyor switch uses a held `policy`, returns `pending`, reports `commit` at contact and stops in `release` or `cancel`. A `query` that throws is removed for good, so catch errors inside it|
|Payment|Economy `open`, `registerPrices`, `quote`, `settle`, `refund`|Built|
|Counters and receipts|`Checkouts.bind`, `attach`, `begin`|A plain counter and one Economy `settle` at hand contact|
|Goods, prints and tickets|Inventory `issue`, `move`, `take`, and held-props `register` with the `pages` mode|Built, but this item must add the sheet and ticket grip profiles|
|Clerks and attendants|Counter actions as this item's own offers|This item's own bodies. Conversation needs a resident with a numeric city ID in `crowd.selected`, so these bodies cannot be talked to|
|Garment and shoe models|Wardrobe generator, clothing layers|Eight fallback garments and four fallback shoe pairs from this item|
|Garment dirt and wear|Wetness, dirt and washing|Fold state only. Conditions come from the test hall|
|Loans|`banking-and-cards`|The clerk explains the poster|
|Breakage, sound, light and text|Damage model, audio, night lights, localized text|Built|

A till is opened once by actor `world`. A refund is sent by the till's owner, names the sale's receipt sequence and both account revisions, and can never total more than the sale. A full refund of a sale that delivered an item must also return that item; a partial refund carries no delivery. So print jobs are paid as a service with no delivery, and the sheet is issued separately at the cut.

Prices use tax kind `included` with `rate: 13`. The tax inside a price is `price × 13 ÷ 113`, so a 450-cent wash contains 52 cents.

Do not use `laundry` as an inventory provider name, because `src/fold.ts` already uses it. Use `service-shop-interiors`.

### Neighbours that keep their own work

None of these is built.

- `entries-halls-and-laundry` owns washers in homes and whether a home has one.
- `apartment-corridors-and-cores` and `residence-common-spaces` own shared laundry rooms and can use this item's machines.
- `watcard` owns payment in residence laundries and at W Print.
- `household-chore-actions` owns folding and ironing. `wetness-dirt-and-washing` owns what a wash does to cloth.
- `poster-surfaces-and-flyers` owns sticking a sheet to a wall.
- `second-hand-and-pawn-interiors` owns pawn counters. `crime-store-robbery` owns robbery.

## Coverage

The target is every branch in both cities that the tenancy record confirms. The counts below come from the OpenStreetMap extract, tested against the two municipal boundaries. The older wishlist estimates were lower.

| Trade | Waterloo | Kitchener | Rows served | Note |
|---|---|---|---|---|
|Laundromat|4|7|10|One Waterloo row is the authored Village 1 laundry|
|Dry cleaner|5|3|8|Some may be depots without a plant|
|Copy shop|7|9|14|Two rows are campus shops with other owners|
|Tailor|4|7|10|One row is a menswear retailer|
|Shoe repair|1|1|2|none|
|Phone and electronics repair|1|7|13|Eight tagged repairers and five phone shops that advertise repair|
|Cash lender|1|7|8|Payday and cheque-cashing names|
|Instalment lender|3|2|5|Desks and no bars|
|Mortgage office|1|0|0|Uses the ordinary office layout|

The served rows total 70. Three further `shop=printing` rows are screen or offset printers, left to workshop interiors.

**Laundromat rows.** Waterloo has Edward's Coin-Op (n1566548214), The Laundry Room (n10308014739) and Quarters Coin Laundry (w133561250). Kitchener has Quick Cleaners (n845328546), KC Cleaners & Laundromat (n1623082978), DJ's Laundry Cafe (n2765956324), an unnamed row (n3855131001), Sunshine Laundry (n4583560792), Sauders (n9061277828) and Victoria Hills Laundromat (n11183551153). Lorraine Coin Laundry, at 200 Lorraine Avenue, has a website but no map row. Send it to the tenancy owner for checking and do not place it before then.

**Cash lender rows.** n924217252, n1616159704, n1616159696, n13335142502, n5775909415, n6695747294, n11291655131 and n4280705318.

**Instalment rows.** n7857830094, n7797898025, n11191907860, n7068617410 and n12881056598.

**Dry cleaner rows.** Waterloo has n308705990, n1712713254, n4870705081, n11847867916 and n14465462489. Kitchener has n1327026091, n12164082177 and w518445987.

**Copy shop rows.** Waterloo has n418993206, n4952738475, n5359865529, n8019802044 and w555850423. Kitchener has n1509394038, n5031399640, n11291655130, n12697062192, n5070147976, n6566541835, n6874150773, n13869860183 and w207590812. W Print (n1983533621) and WStore Essentials (n2296089565) are the two campus rows left out.

**Tailor rows.** Waterloo has n7926265319, n8019802045 and w505305640. Kitchener has n1136693062, n1616144201, n2266363349, n8525742833, n11929709992, n14222418243 and w159844277. Tip Top (n6647078866) is the menswear retailer left out.

**Shoe repair rows.** n2140959284 in Kitchener and n4988915924 in Waterloo.

**Phone and electronics rows.** The tagged repairers are n1136693173, n5775909416, n6728328642, n8616477528, n11920457649, n14345223645 and w917970565 in Kitchener, and n10282978695 in Waterloo. The phone shops are n1136693178, n7926265325 and n6644326647 in Kitchener, and n12279430619 and n6647069986 in Waterloo. Only the SimplyFixIT site was read, so the other four names need checking. Computer shops use the same bench with laptops. Carrier stores receive no repair counter.

**Copy shops inside today's map**, which has a 1,300 m radius. The UPS Store (n5359865529) and Live Switchboard (w555850423) already have authored rooms. University Wireless is inside the map too, but no source shows a repair counter there, so it stays unchanged. The game's own block IDs differ from map IDs, so the audit keeps an alias table: KW Switchboard is block 555850423, The UPS Store is 2100256003 and University Wireless is 2100280103. The campus data has no public laundromat, dry cleaner, tailor, cobbler or lender. Those rows wait for their city tiles, and the audit lists each one with the tile it needs.

For every row, the audit prints its ID, name, city, trade, evidence date, unit, room size, pieces placed, pieces unmet and any `assumed` flag. Placed, waiting, authored and unmet rows must sum to the confirmed rows. Until milestone 7 and `ShopLayouts`, a player can reach only the KW Switchboard printer; everything else is in the test hall. A real name may appear as plain text where the tenancy record allows it. Logos and trade dress are always original.

## Art direction

**Tone.** These rooms are practical, brightly lit and a little worn. Use white and stainless machines, pale floor tile, laminate counters, printed price lists and handwritten notices. Avoid nostalgic neon.

**Making the models.** Build each machine with a reproducible Blender script in `tools/things/service-shop-interiors/` and export GLB files. The dimensions in the tables are the outside sizes, with a tolerance of 5 mm. Pivots sit at the floor centre of the rear face. Doors, drums, buttons, rail slots, needles, rollers, sheets and bars are separate named nodes. Glass, metal, plastic, rubber, cloth and paper use different material-library entries.

**Close detail.** At 1 m, the player should see door gaskets, drum perforations, a coin slot, lint at dryer doors, hanger hooks inside plastic, the paper roll's end and stitched seams. Panel text is localized text. The smallest text the player must read has 6 mm capitals.

**Variety.** Each laundromat takes one of three machine finishes, one of four table laminates and one of three floors by its stable branch seed. Wear depends on the unit's age. Repair cards and seat positions also vary. Adjacent branches of the same trade must differ in at least two of these.

**Light.** Ceiling panels are 4,000 K at 500 lux on the floor in laundromats and copy shops, and 3,500 K at 400 lux in the other trades. These values are chosen. They use the night-light service. Display lamps are emissive and cast no shadows.

**Sound.** Each running washer has one loop for wash and one for spin. Mix at most six machine loops at once, nearest first, and fold the rest into one room bed. Six is chosen; the game's mixer admits 48 voices for everything. The conveyor has a motor loop and a chain click every tenth slot. The large-format printer is quieter than conversation, from its 51 dB(A) rating.

**Reference.** Compare each machine beside the approved indoor asset in `art-reference-set.md`, or the interior shell kit's bay until Moulik approves one.

### Cost limits

These limits are chosen, and none has been timed. Before milestone 1 is accepted, measure the empty hall's frame time, draws and texture memory on the test Mac and record them beside this table.

| Worst visible room | Full-detail triangles | Colour draws | Texture memory |
|---|---|---|---|
|Laundromat|240,000|28|19.6 MB|
|Dry cleaner|95,000|24|9.8 MB|
|Copy shop|45,000|18|16.1 MB|
|Tailor, shoe or phone repair|85,000|22|9.8 MB|
|Lender|35,000|16|7.0 MB|

The laundromat row allows 4,500, 5,000 and 5,500 triangles for each small, medium and large washer, 6,000 for each dryer stack, 800 for each table, 1,200 for each of 12 loads and 14,400 for fittings, which is 238,400. The repair row is 120 shoe pairs at 500 triangles plus 25,000 of fittings. The dry cleaner is a 12,000 rail, 150 bags at 420 and 18,000 of fittings, or 93,000.

Machines of one size are instanced. Running drums share one draw for each size and texture. The laundromat uses three 2,048-pixel maps and two 1,024-pixel maps in BC7 or ASTC 4×4 with mips, or 19,573,552 bytes. The copy-shop row includes three posters or drawings of 1,024 × 1,536, at 2.1 MB each.

Give every piece three detail levels, at 100%, about 35% and at most 12% of its triangles, registered with `registerPart` and a `proof`. The live game does not yet choose levels with the main camera, so the hall calls `select` itself. A lower level may be shown only at distances where its mask is equal and no channel differs by more than 2 of 255. One near laundromat and three other shops at the lowest level cost at most 326,400 triangles.

## Milestones

```json
[
  {
    "title": "Build the test hall and furnish a laundromat",
    "goal": "Deliver the service-shop test hall with its own floor, walls and collision, the washer, dryer, table, changer and vendor models, and the laundromat recipe. Show a full 12 by 18 metre room, a small room and one that is too small."
  },
  {
    "title": "Run and pay for washers and dryers",
    "goal": "Load, lock, pay, run, pause and empty every machine size, with exact stages through waiting, reload, power loss, lack of money and damage. Residents and the player reserve machines from the same list."
  },
  {
    "title": "Open a dry cleaner with a moving garment rail",
    "goal": "Build the conveyor, bags, press and counter. Run the rail by switch and by ticket, take a garment from it, and carry a cleaning order from drop-off to pickup through closed days and a reload."
  },
  {
    "title": "Print maps and posters at a copy shop",
    "goal": "Build the large-format printer and copy-shop recipe, print and cancel real sheets at the true feed speed, and add one printer to KW Switchboard only if its measured space passes the fit test."
  },
  {
    "title": "Add tailor, shoe and phone repair counters",
    "goal": "Build the three workbenches, visible work and shared repair tickets, and return the same item with only the requested fault repaired."
  },
  {
    "title": "Add barred and open money lenders",
    "goal": "Build the barred cash counter, window grille, cost poster and leaflets, and the open desk layout. Bars stop bodies, pass papers and remain standing when glass breaks."
  },
  {
    "title": "Serve both cities and their weekly laundry trips",
    "goal": "Supply recipes for all 70 confirmed branch rows, fill every room whose city tile and layout service exist, plan a weekly trip for each home that needs one, report every waiting or unmet branch, and prove distance detail and cost."
  }
]
```

## Acceptance checks

None of these checks has been run. The expected values were worked out from the tables above and from the code.

**Setup.** Use capture-harness cases in Chrome on the Mac mini at 1,440 × 900 and scale 1, with `when: "2026-10-06T13:00:00-04:00"` (a Tuesday), `seed: 37`, sky Clear, and waits for `game`, `fonts`, `terrain`, `pose` and `service-shop-interiors/ready`. The harness replaces `Date`, `Math.random`, `performance.now` and timers. Replacing `Date.now` alone sets neither the date nor the clock. One tick is 1/60 s. The feature's `registerCapture` fixture supplies `prepare`, `ready`, `target`, `observe` and `dispose`. The player must stay within 0.1 m of the case's `pose`. Reload checks (8, 12 and 13) and check 28 need real time and storage, so they run on an ordinary `?qa` page after `walk.freeze()` and `walk.waterloo.set({sky:'Clear',minute:780})`, moved by `walk.step(1/60)`. Before a reload, wait until the item's save snapshot reads `durable`.

**Test hall.** Nothing here exists yet. Milestone 1 delivers `walk.serviceQA`, only on localhost with `?qa`, attached from this item's `thing.ts` as the interior shell kit attaches `shellQA`. The hall floor is at y = 100.00 m, above the 87.68 m top of the tallest block on the map. Its front glass is on z = 50.00 and faces south, with an 8 m apron outside. For a room of width `w`, a plan point `u` from the west wall and `v` from the glass is at `x=57.80+u−w÷2`, `z=50.00−v`. `phys.height` knows only terrain, so the hall registers one fixed body with the physics service for its floor, walls and pieces, and adds the walls to the camera and sight grids. It shows one room at a time. It is not a `rooms` room: the outdoor camera (4.85 m behind the player, 55° lens), daylight and outdoor sound apply.

Milestone 1 provides `open(recipe, options)`, `close()`, `stand(name)`, `pose(name)`, `camera(position, target, fov)`, `read()`, `level(n)`, `obstacle(box)`, `stats()`, `save()` and `restore()`. Milestone 2 adds `advance(minutes)`, `power(on)`, `water(on)`, `wallet(cents)`, `resident(action)` and `damage(part, points)`. Milestone 3 adds `rail(command)`, `date(iso)` and `item(kind, condition)`. Milestone 4 adds `print(job)` and `room(name)`. Milestone 6 adds `probe(shape, from, to)`. Milestone 7 adds `audit(city)`, `households(sizes, seed)` and `stress(count)`. `advance` and `date` change only the fixture's clock, so the light stays fixed. After a reload, open the same recipe again before calling `restore`.

1. Milestone 1. Normal view. Call `open('laundromat')` and `stand('aisle')`, which puts the feet at u 2.39, v 6.00, or x 54.19 and z 44.00, facing north. The lens is then near z 48.85, inside the glass. Expect stacked dryers on the left and small washers on the right, no overlapping parts, readable price panels and a clear aisle 2.40 m wide. Compare it beside the reference asset.
2. Milestone 1. Wide view. Use `camera([57.8,101.7,57.0],[57.8,101.3,41.0],80)`. Through the glass, expect the dryer wall, island, tables and large washers to be told apart by shape. `read()` must report 16 small, 6 medium and 4 large washers, 26 in all, 28 dryer pockets and 2 tables.
3. Milestone 1. Placement. Read the machine centres. The first dryer stack is at u 0.645, v 3.405, or x 52.445 and z 46.595. The fourteenth is 10.53 m farther north, at z 36.065. Allow 5 mm. Walk a 0.30 m radius body along each aisle in both directions and expect no contact.
4. Milestone 1. Edge case. Open a 6.0 × 9.0 m laundromat, then a 3.0 × 5.0 m one. The first keeps whole machines at the table sizes, with at least 6 washers, 6 pockets and 1 table, or names the piece it cannot place. The second returns `equipment-unmet` and places no washers. Put a 1.0 m box in the main aisle and expect the hall's own route test to name the blocked route. `ShopLayouts.validate` takes over once it is built.
5. Milestone 2. Normal action. Set the wallet to 4,500 cents, put 1.17 baskets into a small washer, close the door and press the panel once. Capture frames from the press to 1.20 s later. The fingertip reaches the panel no earlier than 0.30 s, the lamp lights 0.05 s after contact, and the door locks. The wallet reads 4,050. Hold E for 2 s more and expect no further charge.
6. Milestone 2. Cycle. From that start, read minutes 1, 5, 12.5, 15, 24 and 28. Expect Fill, Wash, Drain, Rinse, Spin and `done`, with 5.34 rad/s in Wash and 60.6 rad/s at full spin. The door cannot open at minute 27.9 and can at minute 28. Move the load to a dryer and pay six times. The wallet reads 3,900. Dampness is 0.17 after 30 minutes and 0 after 36.
7. Milestone 2. Wide view. Start eight washers and four dryer pockets, two minutes apart, and return to the wide camera of check 2. Expect different stages in different drums, water only in the Fill, Wash, Drain and Rinse stages, no visible backwards rotation and no more than six machine loops in `stats()`.
8. Milestone 2. Edge cases. With 449 cents, press a small washer: the price blinks twice in 0.8 s and the wallet stays at 449. With 4,500 cents, send the same payment serial twice and expect 4,050. Send an unknown command kind and expect an error that names it. Cut power at minute 10, advance 15 minutes and restore it: the washer still reads minute 10. Save, reload, restore and advance 18 minutes: it reads `done`, with no replayed sound. Damage one unit's saved row, reload, and expect only that unit to return to its seeded state. Break the door during Spin and expect the drum to stop within 4 s and a puddle no wider than 2.4 m.
9. Milestone 2. Two bodies. Let the resident and the player ask for the same washer door in one frame. Exactly one receives it, and the other waits 900 mm back or takes another machine. Stand in the door's path and expect it to stop 20 mm away and report `blocked`. From across the island, the panel offers no action.
10. Milestone 3. Normal view. Open the dry cleaner and stand at the customer side of the counter. Order the bag at slot 120 with slot 0 at the front. It arrives in 9.85 s, within one frame. From slot 0, slot 200 goes the short way in 3.45 s. Slot 1 takes 0.28 s, and slot 0 does not move. Bags swing no more than 10° and fall below 1° within 4 s.
11. Milestone 3. Wide view. From 7 m outside the glass, expect a full loop of clear bags, 1,676 mm wide or less and 2,100 mm to the rail top, with no bag through a wall, another bag or the floor. `read()` reports 240 slots and 150 filled.
12. Milestone 3. Ticket dates. Give the branch Monday to Saturday hours of 09:00 to 18:00 and close it on Monday 12 October 2026 for Thanksgiving. A shirt left on Thursday 8 October at 10:00 counts Friday, Saturday and Tuesday, and is ready on Tuesday 13 October at 16:00. A shirt left at 08:30 on Thursday through the open test door is ready on Friday 9 October at 16:00. Pickup charges 600 cents once and returns the same item ID with only its dirt cleared.
13. Milestone 3. Edge cases. Hold the switch, then step 1.0 m away: the rail stops within 0.25 s. Walk through the hanging bags and expect them to part by no more than 25° and not move the body. Take another customer's coat, issued by this item, and expect one committed Inventory `take` that names the customer in `victims`, plus one `Shoplifting` incident. Its witness list is empty, because hall bodies have no resident ID. Ask for a garment from a second provider and expect a refusal with no change. Reload with the shirt still in work and expect the same due time. Cut power during a search and expect the attendant to walk to the bag.
14. Milestone 4. Normal view. Open the copy shop with 4,500 cents and print the line drawing. The sheet measures 295 mm at 10 s and is cut at 20.7 s. The wallet reads 3,600. The map's scale bar, street names and map credit are readable at 0.5 m. In the hall, the map is centred on KW Switchboard.
15. Milestone 4. Wide view. From the street camera, expect the wide printer, hanging sheet and copier to be told apart. Print the colour poster with 4,500 cents. It takes 62.0 s and leaves 450. Drop the poster, pick it up and expect one object with the same image.
16. Milestone 4. Edge cases. Cancel before the first line and expect a full refund. Damage the printer at 10 s into a drawing: the sheet is about 295 mm long, and the refund is 900 × (1 − 295 ÷ 610) = 465 cents. Run 73 drawings on one roll and expect the 74th to show “LOAD PAPER” without a charge.
17. Milestone 4. KW Switchboard. Call `room('kw-switchboard')` and run the fit test for the printer at room position (4.30, 1.70), turned −90°. If it passes, capture a normal view and a view from the door, walk the 1,200 mm customer route, and confirm that the copier's test page and the parcel scale still work. Aim at each machine from the space between them and expect only that machine's offer. If it fails, the room must be unchanged and the audit must name the blocking object. In both cases, The UPS Store room has the same object count as before.
18. Milestone 5. Normal view. Open the tailor, shoe repair and phone repair rooms in turn from the customer side of each counter. Expect the correct tools at the table sizes, a worker's hands meeting the work within 10 mm, and a still, unlit bench when no worker is on duty.
19. Milestone 5. Tickets. Create damaged items with `item`, because no city item reports a fault yet. Leave them on Tuesday 6 October at 13:00, with branches open Monday to Saturday from 10:00 to 18:00. The hem is due on Thursday 8 October at 16:00 and the heels on Friday 9 October at 16:00. A phone left at 17:40 has twenty open minutes that day, so it is ready on Wednesday at 10:25. Set the wallet to 30,000 cents and pay cash. Pickups cost 2,500, 2,500 and 18,000 cents, which leaves 7,000. The player's own phone gets no offer.
20. Milestone 5. Wide view and edge cases. From 7 m outside, the three trades can be told apart without their signs. An undamaged item gets no repair offer. A shoe with worn heels and a torn strap returns with new heels and the torn strap. If the customer walks away before hand contact, the item stays in the customer's hand. With 2,499 cents, the pickup is refused and the item stays reserved.
21. Milestone 6. Normal view. Open the cash lender and stand at a wicket. Read “Maximum Allowable Cost per $100 Borrowed: $14” from 3 m. The $300 example shows $42 and $342. The bars are 16 mm thick at 110 mm centres, so the gaps are 94 mm.
22. Milestone 6. Edge cases. A 90 mm ball passes midway between two bars and a 100 mm ball does not. The player's body stops at the bars. A 290 × 80 mm envelope passes the wicket, and a 310 mm wide box does not. One ray every millimetre across 1,100 mm of bars, between rails and with the glass panel removed, gives 160 hits, or 14.5%. Break the front glass and expect every window bar to remain.
23. Milestone 6. Wide view. From 7 m outside, the barred lender and the open instalment office look different, the poster is visible and no real logo appears. The instalment room has no bars.
24. Milestone 7. Weekly trips. Run `households` with 260, 334, 161, 160, 68 and 17 homes of one to six people, all marked as laundromat users. Expect 1,245 washers, 2,002 dryer pockets and 1,276,500 cents in one week. Sunday trips lie between 186 and 294, which is four standard deviations either side of 240. Homes with their own washer make no trip.
25. Milestone 7. Coverage. Run the audit for both cities against the same dated rows. Expect 70 served rows before new tenancy evidence, split as in the Coverage table. The UPS Store and KW Switchboard must match their game blocks through the alias table. Placed, waiting, authored and unmet rows sum to 70, with no duplicate ID. Every waiting row names its city tile. On today's map, no public laundromat may be reported as placed.
26. Milestone 7. Player and street views. In every trade that has a published branch, capture the counter from 1.5 m, the whole room from the doorway and the shopfront from across the street, at 13:00 and at 21:00. Expect no floating feet, no second counter, and lights that match the branch's hours. For a trade with no published branch, repeat this in the test hall and record it as waiting, not passed.
27. Milestone 7. Reduced detail. At 5, 10, 25 and 60 m from the glass, capture the laundromat and dry cleaner with `level(0)` and with the automatic level from the same pose. Repeat in rain at 21:00. Masks must be equal and no channel may differ by more than 2 of 255. If they do, move that level's distance farther out.
28. Milestone 7. Cost. Render the empty laundromat hall as the baseline, then add all machines, 12 running loads and 12 residents. Report the residents' cost separately. Warm 5 renders, then time 20 with `performance.now()` around `walk.render()` and a one-pixel read. The shop itself may add at most 1 ms at the median, 2 ms at the 95th percentile, 240,000 triangles, 28 colour draws and 19.6 MB of textures. With `stress(4)`, expect at most 326,400 triangles. Open and close the room 100 times and expect geometry, texture, listener and body counts to return to their starting values.
29. Milestone 7. Existing rooms. Visit the Village 1 laundry, KW Switchboard and The UPS Store through their normal doors. The Village 1 dryer still runs for 8.276 s, the test page and both parcel scales still work, and `git diff` shows no change to `src/west-laundry.ts`.

## Out of scope

- Washers inside homes and shared residential laundry rooms.
- Loan approval, interest, repayment and collection.
- Named shop workers, their appointments and their schedules.
- Cloth dirt, stains and wetness on worn clothes, and the folding and ironing animations.
- Pawn shops, computer retailers, phone-carrier sales counters, screen-printing plants and industrial laundries.
- Robbery planning, police response and alarms, and any new trespass rule.
- Shop shells, plumbing walls, doors, signs outside the unit and opening hours.
- Real company logos, uniforms, price boards and copied artwork.
