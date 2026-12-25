# Ordering food and drink

## Summary

Every food counter takes a real order instead of handing over food at the press of a key. An order is paid for or put on a bill, queued in that branch's kitchen, prepared in a stated number of seconds, called, and then collected or carried to the table. Six service styles cover the city: counter, assembly line, order screen, table service, bar, and ready food. Residents, the player, order-ahead customers and couriers share one kitchen queue, so a resident's large order delays the player's coffee. Bills can be split, tips reach the staff, and late, wrong, missing or cold food can be remade or refunded. Orders continue while the player is elsewhere and survive a reload.

## References

No gameplay footage was timed, because this computer cannot play video. "Values without footage" names the timings that still need counting.

- [The Sims 4 Dine Out guide, SimsVIP](https://simsvip.com/sims-4-dine-out-guide/), undated, read 24 December 2026. Take the sequence of host, order for the table, chef, waiter and bill, and the comped meal for an unhappy guest.
- [Red Dead Redemption 2 saloons, Red Dead Wiki](https://reddead.fandom.com/wiki/Saloon), undated, seen in search results on 24 December 2026. Take the single meal prompt at the bar. It gives no timings.
- [Omnico patience survey, Public Sector Catering](https://www.publicsectorcatering.co.uk/news/survey-measures-patience-pub-restaurant-customers-uk), 2 April 2014, 5,000 UK consumers. Its average tolerated waits, from 15 min 54 s in restaurants to 5 min 34 s for a sandwich, are the patience values. No Canadian equivalent was found.
- [Restaurant ticket time standards, DineCard](https://www.dinecard.in/blog/restaurant-kitchen-ticket-time-standards-service-speed), a vendor article, undated, read 24 December 2026. It gives 5 to 8 minutes for quick service and cafés, 8 to 10 for casual appetizers and 12 to 18 for casual mains, from order fired to pass. Use these to check the recipe table.
- [Commercial pizza ovens, WebstaurantStore](https://www.webstaurantstore.com/article/34/how-choose-best-commercial-pizza-oven-business.html), undated, read 24 December 2026. A deck oven bakes a pizza in 6 to 8 minutes. Use 7 minutes, the middle.
- [Shawarma assembly guide](https://shawarmaking.com/guides/bread-pickles-and-the-perfect-wrap), page undated, read 24 December 2026. A rolled wrap is pressed for 60 to 90 seconds per side. Use two sides at 60 seconds.
- [Intouch Insight drive-thru study](https://www.intouchinsight.com/press-releases/drive-thru-study-2025-press-release), fieldwork June and July 2025, 13 chains. Average order accuracy was 87%. Use 100% − 87% = 13% as the ceiling for wrong orders.
- [Angus Reid Institute tipping poll](https://angusreid.org/tipping-tipflation-gratuity-canadians-polling-tips/), 23 to 26 November 2026, 1,840 Canadians. 51% typically tip 15 to 19% at restaurants and 15% tip for takeout. A [summary of the poll](https://ca.news.yahoo.com/clicking-no-tip-more-often-090000237.html) gives 22% at coffee shops and 62% for delivery. Search summaries add that one in five tip 20% or more and 24% tip 14% or less. Use these shares for resident tips.
- [Littler on Ontario hospitality law](https://www.littler.com/news-analysis/asap/ontario-canada-hospitality-employment-law-update-5-key-compliance-considerations), 7 July 2026. An employer cannot use tips to cover walkouts, shortages or breakage, and tip pooling is permitted. The tip rules follow this.
- [First Orion delivery survey, Restaurant Dive](https://www.restaurantdive.com/news/research-shows-delivery-pain-points-from-unidentifiable-calls-to-incorrect/584787/), 10 September 2020, 2,000 consumers. Late food (50%), an incorrect order (37%) and cold food (36%) are the complaint causes to use.
- [Uwaterloo Food Services mobile app](https://uwaterloo.ca/food-services/about-us/mobile-app), seen only in search results on 24 December 2026. Campus Order Up takes orders ahead for outlets in the SLC and South Campus Hall, paid by WatCard and collected at a designated spot. Use this for the order-ahead channel.
- [Now Tea reviews, Restaurantji](https://www.restaurantji.com/on/waterloo/now-tea-/). A December 2026 search summary says that reviewers used a self-serve kiosk there. The loaded page does not mention it, so treat it as probable. No dated source was found for any other named branch.
- [Current purchase code](../../src/city-state.ts) and [prompt code](../../src/life.ts), read 24 December 2026. A press charges the player and puts the food in hand in one action, with a 0.72 s collect gesture.

## Player experience

### Ordering at a counter

The player walks up to the shawarma counter in Lazeez and sees `Order a shawarma wrap · $11 · about 4 min`. One press of E places and pays for the order. A notice says "About four minutes". The player's hands stay empty and they can move at once. The counter prompt now reads `Your wrap · about 4 min`. When the wrap is ready a tone sounds with the caption "Shawarma wrap, order 101". The prompt changes to `Pick up your shawarma wrap`, and one press puts the wrap in the player's hands with the existing collect gesture.

GTA V and Red Dead Redemption 2 hand over food almost immediately. This item adds a wait because the wishlist asks for preparation in believable minutes. To keep it from becoming a chore, the player is never held in place, the expected time is shown before paying, and ready food never makes anyone wait.

### Other styles

At an assembly line the customer watches the food being built, then pays and takes it at the end. At an order screen the customer pays and gets a number. At a bar the bartender serves the drink across the bar. Ready food, such as a pastry or a canned drink, is bought and taken in one press as it is today.

### At a table

The player sits down in a table-service restaurant. When a server is free, E opens the existing choice panel with the dishes as choices. The food arrives at the table. When the player asks for the bill they see the lines, the total and four tip choices, and they can pay for everything or split it. Walking keys stand the player up at any time, just as they do now. Leaving without paying makes the server call out, and the restaurant remembers.

### When something goes wrong

The bag may hold the wrong item, or the food may be late or cold. The player presses E at the counter and chooses `Something is wrong with my order`. If the order record supports the complaint, staff offer a remake or a refund. Residents do the same.

### Good and bad versions

In a good version people ahead lengthen the quoted time and a second barista shortens it. A bad version ignores the queue, locks the player at the counter, makes chips take three minutes or repeats a call every few seconds.

## Behaviour and numbers

All times are kitchen seconds. The [game clock](game-clock.md) normally runs at one game second per second of play, but it stands still when the player has chosen a fixed time, and QA mode pins it. Kitchen time therefore adds every forward step of the game clock, including waits and sleep. While the clock reports `pinned` it adds the update's `dt` instead. Without this rule an order placed at a fixed time would never finish. Opening hours, days and food freshness still read the game clock.

### Service styles

| Style | Given to | Paid | Handed over | Announced by |
|---|---|---|---|---|
| counter | cashier or barista | when ordering | pickup point | name at cafés and tea shops, number elsewhere |
| line | worker building the food | after assembly | end of the line | spoken to the customer directly |
| screen | order screen, or the cashier if there is none | when ordering | pickup point | number |
| table | server | from the bill, after eating | table | no call, the server brings it |
| bar | bartender | when ordering, or on a tab | bar | spoken to the customer directly |
| ready | till | in the same press | in the same press | nothing |

Self-serve points are not orders. Pouring a coffee, filling a cup, a salad bar, a buffet and a vending machine keep their present behaviour.

A service style is a property of a product point at a branch, because one branch can mix styles. A pub serves food at the table and drinks at the bar. Delivery and order-ahead are channels, usable with any style that has a kitchen.

### Placing an order

1. A draft contains the branch, actor, channel, lines and quantities. One order holds 1 to 12 lines and 1 to 20 servings, chosen to cover a table of eight.
2. `quote` checks opening hours, staff, stock and price, and returns the total and the expected time.
3. `place` checks them again, holds the ingredients, takes the payment or opens the bill, and enters the kitchen queue as one step. If any part fails, nothing is charged, held or queued.
4. The player may have 3 open orders in the city at once, chosen to allow a group order at a food court. Residents may have 1.

A new order is accepted only when the branch is open, at least one confirmed worker can prepare it, and its expected time is 3,600 s or less. Delivery and order-ahead are refused above 1,800 s, so 1,800 s is accepted and 1,801 s is refused. Both limits are chosen. Last orders are at the closing time given by the business-hours service. A paid order is always finished after closing.

### Kitchen queue

Each branch has one queue. Tickets are taken in the sequence they were placed. A remake goes ahead of every ticket that has not started, behind earlier remakes.

Each serving has hands time, when one worker is busy with it, followed by equipment time, when it cooks unattended. Equipment has a limited number of places. A serving waits for a free place after its hands time. An order is ready 10 s after its last serving finishes, chosen for plating or bagging. A delivery order takes 45 s more for sealing, chosen as the time to pack and label one bag.

| Recipe | Hands s | Equipment s | Equipment places | Basis |
|---|---|---|---|---|
| Brewed coffee | 20 | 0 | none | chosen |
| Espresso drink | 75 | 0 | none | chosen |
| Tea or bubble tea | 60 | 0 | none | chosen |
| Bar drink or soft drink made to order | 30 | 0 | none | chosen |
| Lazeez chicken box | 60 | 0 | none | chosen, already cooked |
| Shawarma or burrito wrap | 90 | 120 | press, 2 | press from the guide, hands chosen |
| Burger | 60 | 240 | grill, 8 | chosen |
| Whole pizza | 120 | 420 | oven, 4 | oven from WebstaurantStore, hands chosen |
| Bowl or noodles | 60 | 180 | burner, 4 | chosen |
| Fried or grilled plate at a counter | 60 | 300 | fryer or grill, 4 | chosen, in the quick-service range |
| Table starter | 60 | 420 | burner, 4 | 490 s with plating, in 8 to 10 min |
| Table main | 120 | 600 | burner, 8 | 730 s with plating, in 12 to 18 min |
| Made dessert or snack | 60 | 0 | none | chosen |
| Line item | 75 | 0 | none | chosen |

A counter pizza takes 120 + 420 + 10 = 550 s in an empty kitchen, just above the 5 to 8 minute quick-service range.

Hands time is multiplied by a draw from a uniform range of 0.8 to 1.2, chosen so that times vary without changing the average. Equipment time does not vary. The draw comes from a 32-bit hash of the branch, order and serving, so a reload repeats it. The quote uses a multiplier of 1.

Workers are the confirmed kitchen workers at the branch. Each one handles one serving at a time. When two workers are free, the one free for longest takes the next serving, then the lower resident-model ID, compared as text because those IDs are strings. The inferred default crew has no IDs, so use its place number. Zero workers means no progress. If a worker leaves, a serving still in its hands time returns to the front of the queue and restarts with the next worker, using no more ingredients. Equipment time keeps running.

A serving starts at the later of its order time and the time the worker is free. Its hands time ends H seconds later. It enters the equipment at the later of that time and the first free place, and finishes E seconds later.

### Expected time

The expected time is the scheduled ready time minus now, using the present queue and workers. The prompt rounds it up to a whole minute with a minimum of 1. A 60 s wait shows 1 min and 61 s shows 2 min. Below 60 s remaining the prompt reads `almost ready`.

Recalculate when an order is placed, cancelled, remade or finished, or when the staff change. If the time moves later by 120 s or more after payment, the staff tell the customer once. The 120 s step is chosen.

### Calling and collecting

Numbers run from 101 to 199 per branch and restart at 101 after 199 and at each day's opening. If a number is still in use, skip it. Residents' names come from `firstName(id)`, which needs a numeric city ID and returns text such as "Alex B.". Call only the first word. The player is called by the name in the player record when one exists, otherwise by number. Never invent a name.

The first call is made when the food reaches the pass. It repeats after 45 s and 120 s if nobody has come, and then stops. These intervals are chosen to give a second chance without constant noise. No staff voice exists yet, and this item is not a voice-pipeline consumer, so the call is a short tone made with `AudioService.register` at the pickup point, with `r` 2 and `R` 12. Attach its words with `Captions.attach` under the same owner and key. A caption shows only while the tone is audible and the player's caption setting allows it. The 12 m range is chosen to cover one plaza unit, and the audio system's gain is exactly 0 from there. Walls, glass and closed doors follow its rules. When two orders are ready in the same second, call them in number sequence with 2 s between the starts, chosen to avoid overlap.

An uncollected order stays on the pickup point for 1,800 s, which equals the 30-minute quality window for immediate food in the [food spec](food-and-drink-items.md). Then staff discard it. It is not refunded, because it was made and called. If the branch closes first, the order waits until 900 s after closing or until its 1,800 s are over, whichever is sooner. The 900 s matches the closing shift in the employers spec.

Only the customer, their courier or a person they have named can collect without stealing. Anyone else who takes the food commits theft through the existing incident path. The kitchen then remakes the order free of charge as soon as the customer asks.

### Table service

| Step | Time or rule | Basis |
|---|---|---|
| Host greets a waiting party | within 30 s of a host being free | chosen |
| Server takes the drink and food order | 120 s after the party sits | chosen, time to read a menu |
| Menu questions and order | 20 s plus 5 s per guest | chosen, 25 s for one, 60 s for eight |
| Drinks | sent to the bar first, brought when ready | the usual sequence |
| Mains start cooking | when the starter plates are cleared or 600 s after the starters arrive, whichever is sooner | chosen |
| Server checks on the food | 120 s after the mains arrive | chosen |
| Bill arrives after it is requested | 60 s, when a server is free | chosen |

Each server looks after 6 tables, chosen as a normal section. With zero servers no new party is seated. Parties already seated can go to the till to order and pay.

All courses for one table arrive together. The table's dishes are ready when the slowest one is, and the kitchen schedules the others in the normal way. A table with no order is released 600 s after the last guest leaves it, chosen so that a player who steps out briefly keeps it.

### Bills

A bill starts at zero and gains lines as they are served. A dish the kitchen never served is never charged. The bill can be paid whole, split equally or split by item.

An equal split of C cents between n people gives each person floor(C ÷ n) and gives one extra cent to the first C mod n people in seat order. For 1,300 cents and 3 people the shares are 434, 433 and 433. For 2 cents and 3 people the shares are 1, 1 and 0, and a zero share needs no payment. A split by item assigns each line to one person, and shared lines use the equal rule. n runs from 1 to 20.

A paid share cannot be paid again. The remaining amount can be split again between the people who have not paid.

A guest who is outside with an unpaid bill and more than 15 m from the door, or outside for more than 60 s, has walked out. These limits are chosen so that taking a call on the step is not a crime. Distance inside never counts. The guest is outside when `rooms.active` stops being this restaurant, and the server calls after them at that moment. At the limit the branch calls `incident` once with `Unpaid bill` and the unpaid amount in dollars. Its witnesses are the table's server, if that worker is a resident with a numeric city ID, and anyone `perception.prepare` returns. With no witness `incident` charges and reports nothing, so the bill simply stays unpaid at the branch. Paying within 600 s of the report closes the debt through `settleIncident`, chosen as time to turn around honestly. The amount is never taken from the staff's tips.

### Prices and tax

This item never sets a price. It uses the economy's quote for a menu line, including its HST rule. Where a point still uses one of the twelve legacy final prices, charge that price once with no added tax.

### Tips

Tips are always optional and no tip is selected for the player in advance. At a table the bill offers 15%, 18%, 20%, another amount or no tip. At a counter paying asks nothing, and `Leave a tip` is available after collection. The percentages are chosen from the poll's most common range.

The tip is a share of the bill before tax. For legacy final prices use the final price. Round to the nearest cent, with half a cent rounded up. At 18% a 1,300-cent bill gives 234 cents. An entered amount runs from 0 to the lower of the player's remaining money and 100% of the bill, chosen to stop typing mistakes.

At tables 4% of residents tip nothing, 24% tip 10%, 26% tip 15%, 25% tip 18% and 21% tip 20%. The poll's 51% is split 26 and 25, and its unassigned 5% into 4 for no tip and 1 for the top group. The average is (24 × 10 + 26 × 15 + 25 × 18 + 21 × 20) ÷ 100 = 15.0%.

At café and tea counters 22% of residents tip, and at other counters 15% do. Both use 10% of the order with a minimum of 25 cents, chosen as a coin in the jar. Order-ahead customers tip at the counter rate. For delivery pass a 62% tip chance to the delivery service, which owns the courier's tip.

Subtract 5 percentage points from a resident's table tip for each of late, wrong or missing, and cold, with a floor of 0%. A 20% tipper with all three problems tips 5%. The 5 points are chosen. A problem fixed within 300 s of the complaint costs nothing.

A table tip gives 70% to the server and 30% to the confirmed kitchen workers equally. The shares are chosen. Round the server's share to the nearest cent and give the kitchen the rest. With no kitchen workers confirmed the server receives everything. A counter tip is divided equally between the confirmed workers. Leftover cents go to the lowest resident-model IDs first. Tips for the inferred crew stay held until a real worker is confirmed. The employer's share is always 0. Tips are never reduced for walkouts, mistakes or till shortages.

### Late, wrong, missing and cold

The patience P comes from the Omnico survey: 954 s for table service, 747 s for pub food, 471 s for a bar drink, 378 s for counter, line or screen food, 362 s for a café or tea shop and 334 s for a sandwich line.

An order is late when it has waited longer than L = max(P, Q + 180), where Q is the quoted time in seconds after rounding up to a minute. The 180 s allowance is chosen for customers who accepted a long quote. For a coffee quoted at 60 s, L = max(362, 240) = 362 s. Exactly L is on time and L + 1 s is late.

The chance that an order is packed wrongly is p = min(0.13, 0.04 + 0.01 × max(0, W − 4)), where W is the number of unfinished tickets ahead of it when it is placed. The 4% base is chosen for a calm kitchen. With W of 13 or more it is 13%, the drive-thru study's average.

If a packing mistake happens and the order has at least 2 servings, 60% of mistakes leave one serving out and 40% swap one serving for another menu item. A single-serving order can only be swapped. The split is chosen. A swapped item must be a real product of that branch that is in stock and within 300 cents of the right one. If there is none, the order is packed correctly. A swap uses the ingredients of what was actually made and keeps the ordered item's preparation time. A wrong order is decided when preparation starts. It is never announced.

Cold means that hot food reached the customer when it was already fading. The food spec sets that point at 1,350 s for immediate food and 5,400 s for a meal. Time before collection counts only from the first call plus 300 s, so a customer who ignores three calls cannot complain that the food went cold.

### Complaints

A customer can complain while the order is late, or within 600 s of collecting it if at least 75% of the food is left. Both limits are chosen to prevent refunds on finished meals. A meal of 4 portions allows one portion eaten.

| Finding in the record | Staff response |
|---|---|
| Wrong or missing item | remake, or refund that line |
| Cold through the branch's delay | remake, or refund that line |
| Late and not yet started | cancel with a full refund, or keep waiting |
| Late and being made | keep waiting with the order moved up, or cancel with a full refund |
| Nothing supports the complaint | one goodwill remake if the worker's trust in the customer is above 0, otherwise a polite refusal |

The customer chooses between the options. Residents choose a remake 70% of the time and a refund 30%, both chosen. If the kitchen cannot remake the item, only the refund is offered.

A remake uses new ingredients and costs nothing. The customer hands back what is left of the wrong food, except for a missing item. A refund returns the exact cents paid for the line and its tax to the same payment source, as a linked refund. A tip on an order that is refunded in full is returned if it has not been paid out.

A third unsupported complaint by one customer at one branch within 30 days gets a refusal even with positive trust. Both numbers are chosen to stop a free-food loop.

A resident notices a late order at L + 1 s. They go to the counter and ask, if the service-flow owner supplies their body. At 1.5 × L they ask for a refund with a 50% chance, otherwise they wait. At 2 × L they always cancel. For a coffee these times are 363, 543 and 724 s. A resident always notices a missing item, and notices a swap or cold food 80% of the time, both chosen.

### Delivery and order-ahead

A delivery order is an ordinary order with the delivery channel. It joins the same queue at its placement time, with no priority. When it is ready it is sealed and its number is called. The courier shows the number and takes the sealed bag. The bag is only a record of the order ID, lines, ready time and sealed state until food-delivery-backend supplies a container.

If the courier has not come after 1,800 s, the kitchen discards the food and reports `expired` to the delivery service, which decides whether to order again. If the courier comes early, they wait. This item reports the arrival, ready and collection times, so the delivery service can pay for waiting. Wrong and missing items stay in the bag's true contents. The delivery service reports the customer's complaint through `complain`, and this item applies the same table as at the counter, with the 600 s counted from the doorstep.

Order-ahead uses the same rules with a pickup time chosen by the customer. The kitchen starts it at the pickup time minus the expected time, and never earlier than when it was placed. It is offered at the SLC and South Campus Hall counters.

### Values without footage

Count these from footage when it can be played, and adjust the chosen value only if the counted one differs by more than 20%.

- Red Dead Redemption 2, a saloon meal: from the prompt disappearing to the plate touching the bar, then to the player regaining control. This item uses zero locked time.
- The Sims 4 Dine Out, one table: from the waiter arriving to leaving, against 25 s for one guest.
- GTA V, a shop purchase: from the press to the item received, against the existing 0.72 s collect gesture.

## States and edge cases

### Order states

| State | Meaning | Next states |
|---|---|---|
| draft | being chosen, nothing reserved | placed, dropped |
| placed | paid or on a bill, ingredients held, waiting its turn | preparing, cancelled |
| preparing | the first serving has started | ready, cancelled if late or by the branch |
| ready | at the pass and called | collected, served, stolen, expired |
| collected or served | with the customer | closed, complained |
| complained | staff are deciding | remaking, refunded, refused |
| remaking | a new linked ticket is in the queue | ready |
| closed, cancelled, refunded, expired | finished | none |

Each change has one increasing revision. A repeated request with the same serial returns the first result. A request with an old revision is refused without changing anything.

### The player's press at a counter

| Time from the press | Event |
|---|---|
| 0 s | The press is accepted. The order is checked, paid, numbered and queued in the same update. |
| 0 s | No body gesture starts, so walking is never blocked. The existing `press` gesture is unsuitable, because `Life.anchored` stops walking for its 0.74 s. |
| 0.10 s | The notice with the expected time appears, chosen as a natural response gap. |

- Holding or releasing E does nothing more, and no input is buffered. One long press places one order.
- A press that fails a check places nothing. The staff say the reason, such as `Sold out`, `Closed`, `Not enough money` or `The kitchen is full`.
- If the world is paused or the player is arrested before the press is accepted, nothing is placed.

### The player's press at pickup

At 0 s `collectOrder` creates the serving in the player's hand, dated from when it was made, and the existing 0.72 s `collect` gesture and two tones start. If the hands or the bag are full, the press is refused with the existing full-bag notice and the food stays at the pass. If two people take the food in the same update, the arbitration winner gets it. A press outside the point's 2.47 m reach offers nothing.

### The counter while an order is open

With an order waiting, E at the same counter opens the existing choice panel through its general `show` call. `Connections.talk` needs a numeric resident within 3 m and refuses a seated player. The panel shows the order, its number and its expected time, with `Cancel the order`, `Order something else` and `Close`. When the order is ready, E collects it directly without a panel. For 600 s after collection, while the food is still held, the panel offers `Something is wrong with my order`, `Leave a tip` and `Order something else`. After that, or once the food is gone, one press orders again.

Today `Life.collect` skips every product point while food is held, so E only means bite or sip. The `orderOffer` hook below adds this one point back. An aimed point outranks eating in the arbitration, so the player turns away from the counter to eat.

### Cancelling

Before preparation starts the customer gets a full refund and the ingredients are released. After it has started the customer cannot cancel unless the order is late. The branch cancels an unstarted order with a full refund when an ingredient is destroyed, when the building burns or loses the power a recipe needs, or when no confirmed worker has been present for 900 s, chosen to cover a normal break.

### Interruptions

- The player leaves, travels, sleeps or waits: the kitchen continues, and on return the order is in the state its times give.
- The player is arrested or taken to hospital: the order expires normally.
- Staff flee from violence: they stop being confirmed workers, so the queue stops until they return.
- The shop closes: paid orders are finished and new orders are refused.
- The till is robbed: paid orders remain valid.
- A power cut stops equipment time and resumes it with the remaining seconds. Hands-only recipes continue. Screens go dark and the cashier takes orders.
- A glass wall, closed door or floor between the player and the counter blocks the offer, as for other points.
- Two people press at the same moment: arbitration decides who is first. If one unit remains, the second is told that it is sold out and is not charged.
- Weather, season and time of day act only through demand and opening hours.

### Saving

Save open orders, including finished food on the pass, unpaid bills, held tips, complaint counts and the last 64 finished orders per branch under `waterloo.thing.1.food-service-orders`, version 1. The 64 is chosen to cover the complaint window at a busy counter. Store times as instants, never as remaining frames. Store no positions, gestures, captions or panel state.

After a reload, compare each order with the money ledger and the food owner before showing it. A payment with no order becomes a refund. An order with no payment is dropped. An order already marked collected never issues food again. Calls that would have sounded while the game was closed are not replayed. If the order is still waiting, one call is made when the player comes within hearing range.

Unknown or newer saved data is kept untouched, and counters use the legacy purchase meanwhile.

### Starting, stopping and failing

An exception thrown from any feature's setup stops the whole feature host and the map. So `setup` must catch its own errors, remove its hooks in reverse order, report the fault and return a disabled service. Every counter then keeps the present instant purchase. An exception in `update` releases only this item and the items that require it, so its cleanup must also remove the hooks. If the item stops while orders are open, save them and hide their prompts. On restart, load them once. Ignore a result from an earlier start by its generation number, and release its reservations. A failure in one branch's data disables ordering in that branch only.

## Interfaces

Put the code in `src/things/food-service-orders/`, the checks in `tools/things/food-service-orders/` and any later exports in `public/assets/things/food-service-orders/`. Declare `id: 'food-service-orders'`. Require `game-clock`, `save-state`, `economy`, `food-and-drink-items`, `inventory-and-ownership`, `interaction-arbitration`, `resident-model`, `audio-system`, `subtitles-and-captions` and `localized-text-system`, which exist in `src/things/` today. Put new text keys in `src/things/localized-text-system/messages.ts`. Read the other services below only if they are present.

### Provided

`FoodOrders` has these calls.

- `styles(branch)` returns the style, channels, pickup point and evidence for each product point.
- `quote(draft)` returns lines, cents, expected seconds or a reason for refusal. It changes nothing.
- `place(draft, payment, serial)` returns the order. `payment` is `now`, `bill` or `tab`.
- `read(order)`, `forActor(actor)`, `forBranch(branch)` and `queue(branch)` return frozen records.
- `cancel(order, serial)`, `collect(order, actor, serial)`, `serve(order, worker, serial)` and `complain(order, cause, choice, serial)` act on an order.
- `bill(table)`, `split(bill, plan)`, `payShare(share, tender, tip, serial)` and `tip(order, cents, serial)` handle payment after service.
- `workNext(branch, worker)`, `start(ticket, serving, worker, serial)` and `finish(ticket, serving, quality, serial)` let a playable job do a serving by hand.
- `subscribe(filter, listener)` returns a function that removes the listener.
- `audit(city)` lists every product point with its style and source.

The events are `placed`, `started`, `delayed`, `ready`, `called`, `collected`, `served`, `expired`, `stolen`, `cancelled`, `complained`, `remade`, `refunded`, `tipped`, `billed`, `billPaid` and `walkedOut`. Each has the order, branch, actor, channel, instant and revision. Publish them after the change is complete, from a queue drained in `update`, so a slow or failing listener cannot delay or undo it. Any call refuses an unknown style, channel, payment or cause with a reason.

### Used from the three dependencies

- **ShopStock** will supply `find`, `quote`, `hold`, `release`, `checkout` and the recipe inputs. Hold all inputs at placement until the order's latest possible discard time, and consume them when a serving starts. It has no runtime yet. Until it does, treat every made product as in stock except the Lazeez boxes, which use `supply.ts`.
- **Employers** will supply `forBranch`, `coverage(site, service, instant)` and `roster`. It has no runtime yet. Until it does, use its published default crew of one café barista, with a second from 07:00 to 10:00, and one cook and one server in a restaurant. Label this crew `inferred` in the audit.
- **FoodItems** exists. Its `consumer('food-service-orders', provider)` returns `catalogue`, `view`, `preview`, `contact`, `cancel`, `subscribe` and `release`. The service itself has `register` and `definition`. Finished food stays part of the order record, and collection creates the unit through `food.order`. Do not issue it with `contact` on the pass: no verb moves it from there to the player's hands, and issuing to a hand marks it prepared, which courier jobs reject.

### Used from other items

Checkouts, FoodDisplays, RestaurantSeating and BusinessHours are only specs today, like ShopStock and Employers.

- Economy exists, but its `quote` has no rows for these counter points, so use the whole-dollar `prices` until it does. `city.money` has no refund, transfer or escrow call. Refund with a positive `post` and event `<order>/refund`, which is ignored if repeated. Post player tips to party `food-tips` and hold them in this item's record until collection or the end of the shift.
- BusinessHours: `status(service, instant)` decides whether new orders are admitted. Without it the counter is open whenever it is today.
- Checkouts own the reader, till drawer, printer and payment gestures. This item supplies the terms and the bill shares.
- FoodDisplays own menu boards, screens and pickup shelves. Use its `points` for the screen and pickup positions. Without it, order and collect at the present product point.
- RestaurantSeating owns seats, tables and place settings. Use its `service` for courses and the bill. Without it use the existing `Sit down` points.
- Relationships and reputation may subscribe later to complaint, tip and walk-out events. Nothing does today, and gossip cannot carry them. This item never writes trust itself, though `incident` lowers each witness's trust. "Trust" here is `remember(id).trust` in `CityState`.
- Work shifts receive tips by receipt ID through `result`.

### Which rule decides

- Stock decides whether an item exists, and the queue when it is made. The economy decides whether money moved. The food owner decides who holds the food and whether it is fading.
- For Lazeez, `supply.ts` remains the only authority on chicken, rice and fries. Compare each box order with the present stock minus boxes that are placed and not started. Call `issue` when the box starts. Today it is called at purchase.
- A shift the player is working at the biryani till stays with `src/shifts.ts`. That point takes no player orders during it.

### Hooks for items that depend on this one

- food-delivery-backend uses `place` with the delivery channel, `complain`, the arrival and ready times, and the `ready`, `collected` and `expired` events.
- shop-purchase-interface passes its finished draft to `quote` and `place`. Until it exists, one point orders its one labelled product.
- uw-food-services-outlets supplies outlet hours, WatCard as a tender and real menus. It uses `styles` and `queue`.
- student-society-cafes and university-club register their own styles. The university club can restrict seating.
- shop-service-flow reads `queue`, `called` and `served`. Without it no resident bodies move, and a resident order is only a record and calls.
- job-barista, job-line-cook, job-server and job-pizza-delivery-driver use the worker calls, `serve`, `collect` and `tip`. A playable worker replaces the timed hands period and keeps the equipment time.
- The landmark, plaza and restaurant interior items supply style evidence.

### Existing code

Milestone 1 adds these optional hooks. None exists today, and nothing is deleted.

- `Life.order?:(point) => {result:'placed'|'refused'} | {result:'collected', product} | undefined`, called in `execute` before `charge`. `undefined` continues to `charge`. `placed` starts no gesture. `collected` starts `collect` and its tones. Use the returned product, because `execute` otherwise sets `q.product`, which is wrong for a swapped item. At the biryani till return `undefined` while a shift is on, so `charge` still makes its shift and `serviceNotice` checks. `Connections.onShift()` is private, so add a public read.
- `Life.orderOffer?:(point) => Offer | undefined`, called in `collect` for product points even while food is held.
- `Life.tableOffer?:(seat) => Offer | undefined`, in milestone 3. A seated player is otherwise offered only eating or `Stand up`, whose priority is 240 with `continuation`. Give the table offer `continuation:true` and priority 250, below the resolver's maximum of 255, and put `Leave table` in the panel.
- `Journal.order` gets an optional made-at instant. It now starts freshness at collection, which would lose the time on the pass.
- `CityState.takeBack(receipt, apply)` in milestone 4 removes returned food and then clears `Life.product`. Today `contact` refuses food in the journal, and `give` needs a numeric resident.
- `CityState.settleIncident(id)` in milestone 3 closes one debt. Today `repay()` pays every court debt together.

| Existing code | How it keeps working |
|---|---|
| `Life.counterLabel` | Called first. It returns text only for the biryani till and box shortages, and that text wins. Otherwise this item supplies the label. `main.ts` adds the price to any offer with `order:true`, so set that only on labels that place an order, never on `Your wrap`. |
| `Life.charge` and `Connections.buy` | Used unchanged for ready food, self-serve points and any branch without this item. |
| `CityState.purchase` | Unchanged. Add `prepay(type, order)`, which calls `city.money.post` with party `food-order` and event `food-service-orders/<order>` and leaves `item` empty. Do not use party `food-counter`, which links a sale to an older property receipt of the same price. |
| `food.order` | Add `collectOrder(order)`. It calls `food.order` with the item's real price and its own product point, because `Journal.order` refuses any other price or product. Its `apply` sets `data.item` and posts no money. Do not copy `refill`, which only makes a drink that cannot be shared or delivered. |
| Take without paying | This is a phone choice that calls `buy(shop, true, false, servicePoint)`. It still works for ready food. For a made product it can only take an order on the pass. With none there, say `Nothing is ready to take`. |
| `supply.ts` | Its stock values, events and save fields stay. Only the moment of `issue` moves for orders placed here. If `issue` fails when a box starts, because another customer took the food, cancel with a full refund. |
| `lunchReceived`, trust, `Memory.pickup`, courier jobs | Unchanged. |
| Hot sauce line and chicken box contents | Unchanged. They begin when the box is collected. |
| The one-item limit in `data.item` | It limits collection, not ordering. |
| `waterloo.city.1` | No field is changed or removed. |

Some replay scripts, tests and QA tools press E at a made point and expect food at once. Before adoption, search `src/`, `tests/` and `tools/` for `purchase(`, `buy(`, `life.act`, `life.execute`, `life.offer` and the made labels. In QA mode keep the instant path by default. A script opts in with `walk.foodOrdersQA.enable(true)`, so existing scripts pass unchanged. Add that getter where `src/main.ts` assembles `walk`. Live play has orders on at adopted points only: Lazeez in milestone 1, counter, screen and line points in milestone 2, and table and bar points in milestone 3. Every other point keeps the instant purchase, so no food is unreachable between milestones.

## Coverage

These counts come from the existing audit script `tools/world/findings/spec-food-and-drink-items/audit.mjs`, run on 24 December 2026 against map data dated 13 December 2026. It reported 211 venues, 346 levels, 343 indoor product points in 137 buildings and 3 outdoor points.

Sort each point by its English label and product, in this order.

1. Self-serve: a label that starts with Pour, Fill, Take, Buy, Grab, Make, Heat or Vending, the label `Choose from the buffet`, and any drink whose label does not start with Order.
2. Ready: `Choose a hot lunch`, `Choose a hot entrée`, `AHSUM snack shop`, a label that starts with Pick or Collect, and a snack or pizza that starts with Get.
3. Made: every other point, which means those starting with Order, Choose, Build, Try or Get, and `Black Hole Bistro`.

| Group | Points | Buildings |
|---|---|---|
| Made to order | 157 | 103 |
| Ready | 83 | 61 |
| Self-serve | 103 | 55 |

The check is 157 + 83 + 103 = 343. One building can be in more than one group.

The 157 made points have these first styles.

| Style | Points | Where |
|---|---|---|
| counter | 104 | every made point not listed below |
| table | 31 | the 24 venues listed below, except the pub's ginger ale |
| line | 12 | Fresh Burrito, Izna Poke Plus, Poketopia, Bowl’d Up, Qing Shu Hot Pot, Souper Hot Pot, and the burrito and Rolltation points on campus |
| screen | 9 | Burger King, Popeyes, Now Tea, The Alley, Gong Cha, Heytea |
| bar | 1 | the ginger ale at Molly Bloom’s |

The sum is 104 + 31 + 12 + 9 + 1 = 157. The table venues are Molly Bloom’s, Nuri Village, Kismet, Xiang Hotpot, Shinwa, Yummy Chongqing, Phở Anh Vũ, Seoul Soul, Sowon, Hakka Nation, Mel’s Diner, Onnuri, Momoya, Brown Donkatsu, Mizu, Asakusa, iPho, Ye House, Hou Kee, Kuroki Shabu Shabu, Myung Ga, Ken Sushi House, Agha Turkish Cuisine and the Black Hole Bistro.

The audit must label these styles `inferred`, and Now Tea `probable`. Replace one when a dated photo, owner statement or menu shows the real practice, and record its link and date.

For a branch with no product point yet, including those in Kitchener, use the first rule that matches.

1. A dated source for that branch.
2. A pub, bar or brewery uses bar for drinks and table for food.
3. A sit-down restaurant uses table.
4. A fast-food chain with an installed order screen uses screen, and otherwise counter.
5. A sandwich, burrito, poke or salad shop uses line.
6. A café, bakery, tea shop or food court stall uses counter.
7. Packaged food in a grocery or convenience store is ready.

The three outdoor points use the same rules. An outdoor cone or stand that prepares food uses counter.

## Art direction

This item adds nothing visible of its own. Its budget is 0 triangles, 0 draw calls and 0 MB of texture memory. All text uses the existing prompt, choice panel and caption styles. The present Lazeez counter prompt is the approved reference.

## Milestones

```json
[
  {
    "title": "Order, wait and collect at one counter",
    "goal": "At Lazeez the player places and pays for an order, the kitchen queue prepares it on the game clock, and the player collects it, with cancelling, refusal, saving and the legacy fallback working."
  },
  {
    "title": "Calls, order screens and assembly lines",
    "goal": "Ready orders are called by name or number with repeats and expiry, and the counter, screen, line and ready styles each follow their own sequence."
  },
  {
    "title": "Table service, bar and bills",
    "goal": "At Molly Bloom's a seated guest is served, asks for the bill, splits and pays it, and a walk-out is detected and can be settled."
  },
  {
    "title": "Tips, mistakes and complaints",
    "goal": "Tips reach the right staff, orders can be late, wrong, missing or cold, and every complaint ends in a remake, a refund or a refusal supported by the order record."
  },
  {
    "title": "Residents, order-ahead and delivery in one queue",
    "goal": "Residents, order-ahead customers and couriers place orders through the same calls as the player and compete for the same workers and equipment."
  },
  {
    "title": "Every food counter on the map",
    "goal": "All 346 current product points and every new branch have a style, unloaded kitchens keep correct time, and the whole city stays inside the time and save budgets."
  }
]
```

## Acceptance checks

Milestone 1 delivers `walk.foodOrdersQA`, available only on loopback with `?qa`. None of it exists today. Its controls are `enable(on)`, `reset()`, `advance(seconds)`, `crew(branch, workers)`, `cash(cents)`, `multiplier(value)`, `stock(branch, values)`, `draw(name, value)`, `fail(stage)`, `order(draft)`, `read()` and `trace()`. `advance` moves only kitchen time, because the harness pins the game clock. `draw` forces a named random result. Milestone 2 adds `listener(east, south)` and `witness(cityId)`, milestone 3 `server(cityId)` and milestone 4 `portions(count)`. `crew` takes fixture workers with IDs. No check depends on resident behaviour. Fixtures vanish on reload, so set them again.

Unless a check says otherwise, use the capture harness with `?qa`, a fresh browser context at 960 × 540 pixels and pixel ratio 1, sky Clear, and the case fields `when:'2026-10-06T13:00:00-04:00'` and `seed:421`. That is a Tuesday, minute 780. Call `walk.freeze()` and step with `walk.update(dt)`. Start with 4,500 cents, empty hands, multiplier 1, no packing mistakes, one kitchen worker and Lazeez stock of 4 chicken, 2 rice and 4 fries. Await `walk.go`, the fonts and `foodOrdersQA`.

The poses use metres east and south, then yaw and pitch in radians.

- **Pose L, Lazeez:** `walk.go(265.0205, -260.7825, -0.8154, 0.14)`, feet at 7.755 m. The wide camera is at (267.663454, 10.25, −259.171350) with YXZ rotation (−0.22, 1.35, 0).
- **Pose N, Now Tea:** `walk.go(517.3897, -606.0232, -1.0362, 0.14)`, feet at 13.96 m. The wide camera is at (511.03, 16.30, −600.83) looking at (518.5, 14.9, −606.7).
- **Pose B, Molly Bloom’s bar drink:** `walk.go(380.1449, -335.9238, -1.1811, 0.14)`, feet at 9.374 m, 1.22 m from the ginger ale. The ale is 4.86 m from M, beyond reach.
- **Pose M, Molly Bloom’s food counter:** `walk.go(382.4313, -331.6635, -1.4589, 0.14)`, feet at 9.374 m. It offers `Order fish and chips`. The wide camera is at (370.84, 11.80, −336.75) looking at (383.7, 10.3, −331.8).
- **Pose T, table at Molly Bloom’s:** `walk.go(377.3998, -328.9733, 1.1486, 0.14)`, feet at 9.374 m. It faces the seat at (376.528, −329.365).
- **Pose S, Student Life Centre court:** `walk.go(-241.4047, -195.9821, 2.8122, 0.14)`, feet at 3.165 m. The wide camera is at (−239.9, 5.6, −200.4) looking at (−241.8, 4.2, −194.7).

All poses were calculated from the room code, not seen. The builder must confirm each one in the running game first. The wide cameras never move the player's aim.

1. Milestone 1, normal camera at L. Read the prompt, then press E at 0 s and release at 0.1 s. Expect `Order a shawarma wrap`, $11 and `about 4 min`, because 90 + 120 + 10 = 220 s rounds up to 4 minutes. After the press expect number 101, 4,500 − 1,100 = 3,400 cents, one payment and empty hands. Hold W from 0.2 s and expect the player to move in that update or the next. Release W and return to L with `walk.go`. At 219 s the order is preparing. At 220 s it is ready. Press E and expect one wrap in hand after the 0.72 s gesture, with 3,400 cents unchanged.
2. Milestone 1, wide camera at L. Place a wrap A, a Chicken on the Sticks B and a wrap C at 0 s in that sequence for three fixture actors. With one worker, A uses hands 0 to 90 and the press 90 to 210 and is ready at 220. B uses hands 90 to 150 and is ready at 160. C uses hands 150 to 240 and the press 240 to 360 and is ready at 370. Reset and repeat with two workers. A is ready at 220, B at 60 + 10 = 70, and C uses hands 60 to 150 and the press 150 to 270 and is ready at 280. The trace shows these exact values. The wide picture shows no added objects.
3. Milestone 1, edge cases at L. In separate trials cancel at 0 s while another ticket occupies the only worker, press with `cash(1099)`, press with zero workers, hold E for 5 s, and set chicken to 0 and order a box. Expect a full refund to 4,500 cents and released stock in the first trial, and no charge or ticket in the second, third and fifth. Holding E gives exactly one order. Try to cancel once preparation has started and expect a refusal.
4. Milestone 1, reload at L. Order a wrap, advance to 100 s, save and reload. Expect order 101 to be ready at 220 s. Reload again after collection and expect one wrap, one payment and no new food. In a fresh trial use `fail('after-payment')`, which stops before the order is saved, then reload. Expect 4,500 cents and no order.
5. Milestone 1, legacy path at L. Disable the item and press E. Expect the present behaviour, with a wrap in hand after one press and 3,400 cents. Enable it again and call `purchase` for the cold drink whose product point is at (267.086, −261.140). That is the point itself, not a place to stand. Expect the drink in hand, no ticket and 4,500 − 200 = 4,300 cents in a fresh trial.
6. Milestone 2, normal camera at N. Press E on the tea order. The style is screen, and with no installed screen the counter takes the order. Expect 60 + 10 = 70 s, a prompt of `about 2 min`, number 101 and 4,500 − 500 = 4,000 cents. With captions on, expect at 70 s one tone and one caption with the drink and number 101. Do not collect. Expect further calls at 70 + 45 = 115 s and 70 + 120 = 190 s and none after that. At 70 + 1,800 = 1,870 s the tea is discarded without a refund.
7. Milestone 2, wide camera at N. Make two fixture orders ready in the same second. Expect the lower number to be called first and the second call to start 2 s later. No inside point of Now Tea is more than 11.03 m from its pickup, so test hearing at Lazeez with a call at the wrap point (266.202, −261.895). With the listener at (254.704, −262.107), 11.5 m away, expect a gain of about 0.029 before walls and one caption. At (253.822, −263.620), 12.5 m away, expect a gain of 0 and no caption.
8. Milestone 2, edge cases at N. Fill numbers 101 to 199 with one open order at 150 and place another. After 199 the next numbers run 101 to 149 and then 151. Force one witness, take a ready order as a different actor, and expect one theft incident and a free remake when its owner asks. Run one line fixture order and expect 75 + 10 = 85 s and payment at 85 s. Run one ready item and expect no ticket.
9. Milestone 3, normal camera at T. Press E to sit. Force the server to be present at 120 s. Expect the table offer to replace `Stand up`, open the panel with E and order fish and chips and a ginger ale. The menu order takes 25 s, so both are placed at 145 s. With one kitchen worker and one bartender, the drink is ready at 145 + 30 + 10 = 185 s and the main at 145 + 120 + 600 + 10 = 875 s. The bill is 1,100 + 200 = 1,300 cents. Request it, wait 60 s and pay with an 18% tip. Expect 234 cents of tip, a payment of 1,534 cents and 4,500 − 1,534 = 2,966 cents left.
10. Milestone 3, wide camera at M. Split a 1,300-cent bill three ways and expect 434, 433 and 433. Pay the first share twice with the same serial and expect one payment and 866 cents remaining. Go to B, order a ginger ale and expect it 30 + 10 = 40 s later without a number call.
11. Milestone 3, edge cases at T. With 1,300 cents unpaid and `server` set to a numeric resident, move the player out of the door at (377.81, −324.78) and hold them outside, 10 m from it, for 59 s. Expect one call from the server and no incident. At 61 s expect one $13 incident with the server as witness. Pay 599 s after the report and expect `settleIncident` to close it. Repeat and pay at 601 s, and expect the bill to be paid and the incident to remain. Repeat with no numeric server and no witness, and expect an unpaid bill, no fine and no report. Press a walking key while seated and expect the player to stand.
12. Milestone 4, normal camera at L. Force the wrap to be swapped for the Chicken Half and Half, whose 1,300 cents is 200 from the wrap's 1,100. A swap keeps the wrap's time. Collect at 220 s and expect the box, not a wrap, in hand. Choose the complaint and a remake. Expect `takeBack` to empty the hands, no payment and the new wrap 220 s later in an empty kitchen. Repeat with a refund and expect 4,500 cents.
13. Milestone 4, wide camera at M. Give a 234-cent table tip with one server and two kitchen workers, all fixtures with IDs. The server gets round(163.8) = 164 cents and the kitchen 70, as 35 and 35. The employer gets 0. Close a walk-out in the same shift and expect the tips to stay the same. Force a 20% resident tipper with late, wrong and cold service and expect 5%.
14. Milestone 4, edge cases at L. For a wrap quoted at 240 s, L = max(378, 420) = 420 s. Stop the kitchen and complain at 420 s and at 421 s. Expect no supported complaint at 420 and a late finding at 421. Set `portions(2)` of 4, complain and expect a refusal. Make three unsupported complaints to a fixture worker with a numeric city ID and trust 1, and expect one goodwill remake at most and a refusal on the third. Evaluate the mistake chance for 0, 4, 8, 13 and 200 tickets and expect 4%, 4%, 8%, 13% and 13%.
15. Milestone 5, normal camera at L. Place identical wrap orders for a resident, a courier and the player, each alone in a reset kitchen. Expect ready times of 220, 220 + 45 = 265 and 220 s. The three traces must match apart from sealing. Then place the resident's order just before the player's and expect the player's wrap at 90 + 90 + 120 + 10 = 310 s with the prompt showing 6 minutes.
16. Milestone 5, wide camera at S. Place an order-ahead bowl at the lunch counter for pickup at 1,200 s. A bowl takes 60 + 180 + 10 = 250 s, so it starts at 950 s and is ready at 1,200 s. Fixture actors only are used. Expect no resident body to move because of the order.
17. Milestone 5, edge cases at L. Set the expected time to 1,800 s and then 1,801 s and place a delivery order each time. Expect acceptance and then refusal, while a counter order is accepted at both. Leave a delivery uncollected for 1,800 s and expect one `expired` event. Send the same collection serial twice and expect one bag.
18. Milestone 6, data check. Run `audit` for the whole city and print every point. For the unchanged map data expect 343 indoor points as 157 made, 83 ready and 103 self-serve, 3 outdoor points, no unassigned point, and the made styles 104 counter, 31 table, 12 line, 9 screen and 1 bar. If the map data has changed, print the new totals and explain each difference by point.
19. Milestone 6, normal camera at S and wide camera at S. Order lunch, travel to L, advance 250 s and return. Expect the order to be ready at its original instant with no replayed call and one new call on arrival. Compare with an identical order where the player stays. The instants must be equal.
20. Milestone 6, edge case and performance at L. Create 1,000 open orders across the 103 buildings with made points and advance 3,600 s in one step. Compare every ready time with the same orders advanced in 60 s steps, and expect equality. Over five batches after one warm-up, the median time must be 50 ms or less for the single step, measured with `performance.now()` on a plain `?qa` page, because the harness replaces that clock. With no order event due, 100,000 updates must take 100 ms or less. The saved record must be 512 KB or less. Render the normal and wide views with the item on and off in the same frozen state and require identical draw calls and triangles. Measure the item-off baseline in the same run.

The limits of 50 ms, 100 ms and 512 KB are chosen, and nothing has been timed. They allow 0.001 ms per idle update and about 500 bytes per order.

## Out of scope

- shop-purchase-interface: browsing, tender choice, HST display and receipts.
- shop-service-flow: where residents queue, stand and sit. customer-demand: who eats when.
- food-service-workers: staff bodies. employers-and-workplaces and business-hours-and-staffing: schedules.
- shop-stock-and-assortment: stock and deliveries. economy: money and prices.
- food-and-drink-items and eat-and-drink: food models, freshness and eating.
- menu-boards-and-food-displays, checkout-counters-and-tills and restaurant-seating: their fixtures.
- food-delivery-backend: the app, couriers, routes, fees and doorsteps.
- The job items: playable shifts.
- Alcohol rules, age checks, drunkenness and cooking at home.
