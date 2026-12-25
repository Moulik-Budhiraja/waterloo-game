# Where residents shop and eat

## Summary

Residents decide where to buy lunch, coffee, groceries and goods. Each one weighs the price against their household's means, the walk, the line they remember, their habits, the rating, a friend's advice and what happened to them there last time. The daily planner decides when a person is free and hungry. This item decides where they go, what they ask for, whether they join the line they find and where they go if they refuse it. Their choices replace the fixed customers who stand in shops today and the placeholder shopping visits planned in the stock spec. The fixed people behind the counters are staff and stay. At 12:15 on a teaching day the popular counters in the University Avenue plazas have lines, on Sunday afternoon the supermarket is fuller than on Monday, and people who saw or heard about a robbery stay away from that shop for up to two weeks.

## References

I read the pages below on 24 December 2026 unless an entry says otherwise. I cannot play video or run the game on this computer, so I timed no footage. This spec adds no new body motion, and every visible interval is reused or marked chosen.

- [Roy Morgan, grocery shopping times](https://www.roymorgan.com/findings/the-best-and-worst-times-to-do-your-grocery-shopping), 2 June 2015, 12,629 Australian grocery buyers in 2014. Saturday is the regular day of 14.2 percent and Monday of 5.0. Among buyers under 25 Sunday has 12.2 percent, and Sunday shoppers favour 13:00 to 17:00. Take the shape of the week and the Sunday afternoon peak. It is not Waterloo data.
- [Time Use Institute, Grocery Shopping: Who, Where and When](https://pdf4pro.com/amp/view/grocery-shopping-who-where-and-when-time-use-research-4dea2a.html), October 2008, from 38,229 American diaries of 2005 to 2007. On weekdays more shoppers arrive between 16:00 and 17:00 than in any other hour. Take the weekday late-afternoon peak.
- [USDA grocery chart](http://www.ers.usda.gov/data-products/charts-of-note/chart-detail?chartId=95392), data for 2014 to 2017. Read as a search summary only. It puts the weekend peak from 11:00 to 12:59. Take the caution that Sunday noon is busy too.
- [Statistics Canada, Survey of Household Spending 2023](https://www150.statcan.gc.ca/n1/daily-quotidien/250521/dq250521a-eng.htm), 21 May 2025. The average household spent $8,659 on food from stores and $3,351 on food from restaurants. Take both as the scale for the spending limits below. A search summary gave $2,813 to $4,165 across income quintiles for restaurants. Confirm that range before shipping it.
- [Luca, Reviews, Reputation, and Revenue](https://www.hbs.edu/ris/Publication%20Files/12-016_a7e4a5a2-03f9-490d-b093-8f951238dba2.pdf), Harvard working paper 12-016, 2011. I read the search summary, not the paper. One more Yelp star goes with 5 to 9 percent more revenue at independent restaurants and no measured change at chains. Take the size of the rating effect and the chain exception.
- [Lu, Musalem, Olivares and Schilkrut, Measuring the Effect of Queues on Customer Purchases](https://pubsonline.informs.org/doi/10.1287/mnsc.1120.1686), Management Science, 2013. I read its search summary only. Shoppers react mainly to the number of people in the line, and differ in how much they mind. Take a personal limit counted in people.
- [Jaskiewicz, Immediate Effects of Crime on Foot Traffic to Chicago Businesses](https://zenodo.org/records/17595173), 9 October 2025. Crimes in the past two weeks go with fewer visits, and the most recent count most. Take a fading effect that ends after 14 days.
- [Fe and Sanfelice, How bad is crime for business?](https://econpapers.repec.org/article/eeejuecon/v_3a129_3ay_3a2022_3ai_3ac_3as0094119022000250.htm), Journal of Urban Economics, 2022. Local crime changes whether people visit, not how long they stay. Take avoidance as a decision about going.
- [Waterloo Central Supermarket](https://waterloocentralsupermarket.com/) lists 140 University Avenue West, 09:00 to 23:00, seven days a week. Take the opening window for the grocery check.
- [Red Dead Redemption 2 forum thread](https://steamcommunity.com/app/1174180/discussions/0/6149188575104773648/), undated. Players say a robbed store closes for a short time and then reopens. This establishes no timing. Take the local consequence that ends, and let the customers react as well as the door.
- [The Sims 4 Dine Out star rating guide](https://www.carls-sims-4-guide.com/gamepacks/dineout/star-rating.php), read as a search summary. Guests judge waiting, price and food, and better-rated restaurants get more guests. Take the loop from a visit to a later choice, without the visible star.
- [Big Ambitions pricing guide](https://bigambitions-game.wiki/money/pricing/), 1 September 2026. A higher margin can reduce demand enough to lower profit. Take price as a pull relative to nearby alternatives.

## Player experience

At noon I walk from campus towards the plaza. Two people I have seen in the library are ahead of me. One goes into the shawarma shop, sees eight people in line, turns around and goes to the burrito place. The other joins the end. By 12:15 the line at the busy counter is long and the restaurant next door has two people in it. At 14:30 the same counter has nobody waiting. When I ask the person who turned around, they say the line was too long. I never see a number, a gauge or a list of customers.

On Sunday afternoon the aisles at Waterloo Central Supermarket are busy with people from shared houses, and on Monday at the same time I can walk straight to a till. If I rob a shop while four customers watch, those four do not come back the next day. Their friends hear about it and some go elsewhere too. A person who was away that week and heard nothing still walks in. Over the following two weeks the regulars return, one at a time.

The good version looks like people with reasons. The bad versions are these. Everybody breaks for lunch at 12:00 exactly. A crowd appears because I arrived. Every person picks the same cheapest place. The line grows until it blocks the road. A whole city knows about a robbery nobody saw. Someone in line vanishes when I look away. A person walks back and forth between two shops because the scores keep changing.

The player has no hunger, budget score or shopping advice. This item adds one question to an ordinary conversation, and no sound, marker, cost or wait to anything the player does. The player's existing counter action still works while residents stand in line, until shop-service-flow brings in its own rule.

## Behaviour and numbers

### Who decides what

The planner owns the time, the length and the priority of a meal or an errand. Its meal slots follow a wake time of 07:00 plus or minus 30 minutes, with lunch preferred 330 minutes after waking. A lunch therefore prefers a minute from 12:00 through 13:00. This item answers the planner's request for places with a ranked list and answers again at departure and on arrival. Shop stock owns units. Economy owns prices, tax and payment. Business hours owns whether a service is trading. Navigation owns the route and the walking time. Queues-and-waiting owns where bodies stand.

### Which outings become purchases

A meal or drink slot becomes a purchase in one draw per person, local date and slot. Use `random` from src/geo.ts seeded by the exported `seed` function of src/things/resident-model/index.ts on JSON.stringify([worldSeed, person, date, family, slot, "buy"]) and take floor(1000 × draw). The world seed is the number 1 when no other is stored, as in the planner spec. The person is the resident ID string and the date is written 2026-10-06. Accept a value strictly below the cutoff. The slots are 0 for breakfast, 1 for lunch and 2 for dinner in family "meal", and 0 in family "drink". Never draw again after a retry, a reload or a changed plan.

| Slot | Cutoff per 1,000 when away from home | Cutoff per 1,000 when at home |
| --- | ---: | ---: |
| Breakfast | 50 | 50 |
| Lunch | 300 | 50 |
| Dinner | 100 | 100 |
| Coffee, tea or cold drink | 200 | 200 |

These cutoffs are chosen to match the national spending figure. If 60 percent of people aged 15 and over are away at noon, a chosen planning share, lunch purchases average 0.6 × 0.300 + 0.4 × 0.050 = 0.200 a day. With the stock spec's starting prices the average is 0.200 × 1,100 + 0.100 × 1,400 + 0.050 × 870 + 0.200 × 275 = 458.5 cents per person. The town has 2,077 people aged 15 or over in 1,000 households, so a household spends 458.5 × 2.077 = 952 cents a day. The survey average is 335,100 / 365 = 918 cents, 3.7 percent less. At a cutoff of 0 nobody buys and at 1,000 everybody does.

A person who does not buy eats food they have through the food owner. Someone with a supplied plan, a dinner invitation or a work meal follows that plan and skips the draw. Children under 15 do not choose alone. They join the adult or school activity they are already in.

### Candidates

Build the list for one outing from branches that the person knows and that sell the wanted family. A person knows a branch they have visited, one within 800 m of their home, work or teaching building, one they passed on a confirmed walk, or one a contact told them about. The 800 m radius is chosen as a ten-minute walk at 80 m a minute. Take the 12 with the shortest travel time, then the lowest branch key on a tie. Twelve is chosen to cover a plaza block without scoring a city.

Apply these gates before any score. A branch that fails one is out, no matter how good it is.

1. Business hours says the service will trade at the predicted arrival and for the whole expected service after it. Arriving when service would end exactly at closing passes, and one second later fails.
2. The route exists for this person's mode and access needs, and the round trip plus service fits in the planner's window.
3. At least one line of the family is in stock or made to order.
4. Economy's final quote, tax included, is at most the money the payer can use. With 1,100 cents a quote of 1,100 passes and 1,101 fails.
5. The purchase keeps the household's food-out spending for the week within its limit, unless the outing is a coffee, a shared celebration or travel with no food at hand.
6. The person is not barred, and a branch's age or membership rule allows them.

The weekly limits by income band 0 through 5 are 5,410, 5,930, 6,450, 6,970, 7,490 and 8,010 cents for meals out. They are chosen as an even spread between $2,813 / 52 = $54.10 and $4,165 / 52 = $80.10. The average over the town's bands is 6,639.8 cents against a survey average of 335,100 / 52 = 6,444. The week starts on Monday at 00:00 Toronto time. An unknown band uses band 0, following resident-model.

If no candidate passes, return none with the failed gate for each. The planner then keeps the person at home or in place. Never lower a gate to fill a shop.

### The score

Give every remaining candidate a cost in whole cents. The lowest cost wins. A tie goes to the lower branch key. Round each division towards zero.

`cost = price + travel + wait + repeat + avoidance + mood − taste − habit − experience − rating − advice`

| Part | Rule | Range |
| --- | --- | --- |
| price | final quote × weight / 100, where the weight for bands 0 through 5 is 150, 130, 110, 90, 75, 60 | a $11.00 wrap costs 1,650 down to 660 |
| travel | extra seconds beyond the trip the person would make anyway × 25 / 60 | 0 upward |
| wait | the wait in seconds the person remembers for this branch and hour × 40 / 60 | 0 upward, 0 when unknown |
| repeat | 120 if the previous bought meal was at this branch, otherwise 0 | 0 or 120 |
| avoidance | see robbery below | 0 to 1,200 |
| mood | floor(201 × daily draw), purpose "mood" plus the branch key | 0 to 200 |
| taste | floor(301 × habit draw) − 150, purpose "taste" plus the branch key | −150 to 150 |
| habit | 30 × the smaller of 5 and the visits in the past 28 days | 0 to 150 |
| experience | twice the average satisfaction of the latest five visits | −200 to 200 |
| rating | quote × 7 × (R − 35) × n / (1,000 × (n + 10)) | about −17.5 to 10.5 percent of the quote |
| advice | see friends below | −150 to 150 |

The weights are chosen so that a dollar matters more to a poorer household and less to a richer one. A minute of walking costs 25 cents, about $15 an hour, chosen near an entry wage. A minute of waiting costs 40 cents because standing still annoys people more than walking. The mood draw keeps two similar places both in use.

R is the public rating in tenths from 10 to 50 and n is the number of reviews. One star is ten tenths, so with many reviews it moves the cost by 7 percent of the quote, the middle of Luca's 5 to 9 percent. At R 45 and n 10 a 1,100-cent meal gains 1,100 × 7 × 10 × 10 / 20,000 = 38 cents. At n 0 or R 35 the part is 0. A chain always gets 0. Until reviews-and-ratings is installed every branch has n 0. Never copy a real business's review score into the game.

A personality owner may change the price weight and the queue limit through one adapter. Use the published modifiers for frugal, foodie, patient and impatient. Clamp the price weight to 40 through 200 and the queue limit to 2 through 20 after the change. Without that owner use no change.

Score a group's outing by adding its members' costs at each candidate that passes the gates for all of them. The planner's group decides whether to accept. No member is dropped to reach a cheaper place.

### What they buy

At a meal or drink counter list the branch's available lines of the family. Pick the line with the lowest value of price × weight / 100 plus its own mood draw from 0 to 400, with the line key in the draw. This lets people order different dishes. If the line sells out before contact, take the next available line that passes the money gate, once. If that is gone too, leave with the reason "sold out".

At Lazeez residents buy only the shawarma wrap, order kind `meal`, and the ordinary drinks, order kind `drink`. The legacy chicken lines stay with src/supply.ts and its 120-minute batches, and this item creates no demand for them.

A household needs groceries once a week. Draw its day, hour band and minute once per week with the key [worldSeed, household, Monday date, "grocery", 0, purpose] and the purposes "day", "band" and "minute". Take floor(1000 × draw) against the rows below in order, and floor(band length in minutes × draw) for the minute. The adult with the fewest scheduled minutes goes, following the planner's household rule. Suppress the planner's diary-based shopping draw for that adult on that day, so nobody shops twice for one need.

| Day | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Share per 1,000 | 90 | 95 | 110 | 135 | 125 | 190 | 255 |

| Hour band | 09–11 | 11–13 | 13–17 | 17–20 | 20–23 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Sunday share per 1,000 | 80 | 200 | 520 | 160 | 40 |
| Other days per 1,000 | 100 | 130 | 270 | 370 | 130 |

Both rows and the day row add to 1,000. They are chosen from the shape in the references, with Sunday raised above Saturday because this neighbourhood is mostly students. The Sunday afternoon holds 0.255 × 0.520 = 13.3 percent of the week's trips in 4 of the 98 opening hours, 3.2 times an even share. Snap a drawn start to the first later minute that the store, the route and the person allow on the same day. If none exists, use the next day that works.

A grocery visit lasts 30 minutes from entry to leaving the till, chosen inside the planner's 20 to 60 minute range. The basket has the smaller of 12 and 2 + 2 × members lines, one unit each, so one person needs 4 and five or more need 12. Rotate through the branch's grocery families in key order, starting after the last family the household bought. Stop before a line that would take the basket over 6,600 cents per member or over the money available. The 6,600 is chosen from $8,659 / 52 / 2.493 people = $66.79. Score each store on the quote for the lines it carries, plus 40 cents for every missing line, a chosen nuisance.

Other goods start only from a real need: a broken or used-up possession, a dated storm or exam pressure from shop stock, a gift with a date, or a task from another owner. The person then chooses a store by the same score. Without a need nobody buys goods.

### Arriving, joining and leaving a line

Commit a place at departure. Keep it unless a gate fails. On arrival read the actual line. Let n be the number of people already in the line, including the one being served and including the player when they stand in it. Let c be the staffed stations and s the service seconds. The quoted wait is floor(n × s / c).

| Service | Chosen seconds per customer and station |
| --- | ---: |
| Convenience counter | 30 |
| Coffee, tea and dessert | 40 |
| Fast counter meal | 60 |
| Grocery lane | 120 |

These are chosen fallbacks so that one till clears one meal order a minute. Shop-service-flow, food-service-orders and checkout owners replace them with their real completions when they are built. The checkout spec allows one customer and two waiting claims in a lane, so its lanes hold three people whatever a resident's own limit is, and later arrivals try another lane or refuse. A table restaurant uses free seats from its owner and has no counter line here.

Every resident has a queue limit L of 6 + floor(9 × habit draw), purpose "limit", so 6 through 14 people. Join when n is less than L. Refuse when n equals L or is higher. An empty line is always accepted. After refusing, remove that branch for this outing and choose again from where the person stands. After a second refusal stop trying, return "lines too long" to the planner, and never send the person round a third time.

A person in line gives up when the time since joining reaches the smaller of 900 seconds and the larger of 300 seconds and twice the quoted wait. They also leave when the planner's window ends, the service stops trading, the line they want sells out or danger interrupts them. With n 1 and s 60 the quote is 60 s and the limit is max(300, 120) = 300 s. With n 14 the quote is 840 s and the limit is min(900, 1,680) = 900 s. At 299 s the first person stays and at 300 s they go. Once the till has begun with a person they no longer give up.

### One timeline from decision to outcome

1. Plan. The planner asks for places. The answer has a revision and holds nothing.
2. Depart. Recheck the gates, commit one branch and publish "chosen". Other items may now see the plan.
3. Arrive. The person's body, or their confirmed off-screen presence, is at the entrance. Recheck hours and stock.
4. Join or refuse. Publish "joined" with n and the quoted wait, or "refused" with the reason.
5. Serve. At the front with a staffed station, the service owner starts. No unit or money has moved.
6. Contact. Stock and Economy settle one unit, one payment and one receipt together. Publish "bought". This is final.
7. Leave. Publish "left" and record the satisfaction. The planner continues with the meal or the next task.

A stop before step 6 leaves the money, the shelf and the record of purchases unchanged. A stop after it keeps the purchase. A failed settlement returns the person to choosing a line once, then ends the visit.

### Satisfaction, memory and friends

Score each finished visit from −100 to 100. Start at 20. Add 30 for a wait of 180 s or less. Subtract 5 for each full minute of waiting beyond 5, up to 50. Subtract 30 if the wanted line had sold out. Subtract 15 if the price was at least 10 percent above the last one they paid for that line. An owner such as food-service-orders may add one signed service result from −40 to 40. Clamp the total. Giving up after waiting scores −40 and refusing a line scores nothing. These points are chosen.

Remember the latest five scores, the latest three waits per branch and hour, and the visit days of the past 28 days. The remembered wait is the average of those three.

A friend's advice counts only after the two people really met or wrote. Nothing in the game carries such advice today, because the gossip code handles only the station shove. Milestone 4 delivers this item's own record of advice, with teller, listener, branch, sign and minute. It is written when two residents with a row in Relationships finish a visit within 2 m of each other, a chosen distance, or through `tell`. Messages and posts may add records later. A visit scoring 50 or higher, or −50 or lower, becomes a topic the visitor may raise. The listener gets 150 cents of advice from a partner or close friend, 100 from a friend and 50 from an acquaintance, with the sign of the visit. Use the strongest single piece per branch, the newest on a tie, and drop it at 14 days, or 20,160 minutes. A stranger and a rival count for 0. The stage comes from `read(from,to)` on the relationships service. Housemates in the same home are treated as friends when it says stranger or has no row. The sizes are chosen.

A person who has never been simulated still has regular places. Give each resident three usual branches per family from the best three taste values among the branches they know, with 5, 3 and 1 visits.
### A robbery

A robbery makes a branch less attractive only to people who know about it. Someone who was present and noticed it starts with 1,200 cents of avoidance. Someone told by a contact, message or post starts with 500. The value fades evenly to nothing over 20,160 minutes: floor(A × (20,160 − age) / 20,160), and it is 0 from that minute onward. The age runs from the robbery for a witness and also for a person told later, so old news is weaker. The witness value is chosen as roughly the price of a meal. Two robberies give the larger value, not the sum, whoever robbed the shop.

Nothing in the game can rob a shop today. The nearest thing is taking a counter product without paying. `Connections.buy` records that as the incident "Shoplifting" with its witnesses, but neither the receipt nor the resident's memory of it names the shop. So this item provides `robbed(record)` with an event ID, a branch, a minute and the resident IDs that saw it, and crime-store-robbery must call it. Refuse and report an unknown branch, an unknown resident or a used event ID. Until that item exists only the `incident` control calls it. Shoplifting causes no avoidance here.

The caller finds witnesses with the existing `prepare` on the perception actions, as Connections does. It gives the city numbers of residents who saw both the act and the face. For avoidance the act alone is enough, so the caller adds those reported by the `emit` notices. The senses see an act within 10 × q metres, where q is the light from 0 to 1. Indoors q comes from the room's light map, and is 0 without one or for a watcher outside or in another room. A shout carries at most 32 m.

A person counts as told only through this item's own advice record, with the event ID in place of a visit. Gossip `topics` name no branch and stop spreading after 7 days, so they cannot supply this. A person who only hears that the player is dangerous, without the shop, avoids nothing here. While the shop is shut or taped off, business hours reports it closed and everyone fails gate 1. The avoidance is separate and outlasts the closure. It never blocks a worker's shift.

## States and edge cases

- A visit is planned, travelling, looking, waiting, serving, bought, refused, gave up or cancelled. Each visit has one key from person, date, family and slot. A repeated command returns the first receipt.
- If the shop closes during a trip, the person learns it at the door unless they had a way to know. They choose again from there. Closing while people wait follows the service owner's last-customer rule. Without one, those already joined are served and new arrivals are refused.
- If all staff leave, c is 0. Refuse new arrivals and let the waiting people reach their limit. Never divide by zero.
- If the last unit goes, the front person changes line or leaves and the next person is asked in order.
- At the same instant process closings first, then completions, then people giving up, then arrivals, in resident key order inside each group. A completion at 12:15:00 frees its place before a 12:15:00 arrival counts the line.
- A knocked-down, arrested, dead or fleeing person loses their place at once. A person who returns joins the end. Pushing follows the existing contact rules, and this item only learns that the place is lost.
- In rain, snow or heat use the route that navigation returns, and travel cost rises by itself. Snow that closes the service is a gate. Add no weather multiplier.
- Holidays, exam weeks and reading week come through hours, the calendar and the timetable. A closed supermarket moves the weekly trip to the next open day. Reading week reduces lunch because fewer students are away from home, not through a factor here.
- On a clock change use the game clock's resolved instants. A skipped hour moves a start to the first valid minute and a repeated hour creates no second visit.
- When a room loads, place only people whose confirmed visit is under way. When it unloads, hand the same visits to off-screen presence at the same position in line. Never respawn a line because the player turned around. No off-screen owner of shop lines exists, so until one does this item keeps the visit records running itself without a body.
- When a late route or quote arrives for an older revision, discard it. When the item stops, cancel unsettled visits, release holds, remove its subscriptions, its guidance entries and its patron filter, so the original customers come back at the next crowd refresh, 0.228 s later at most. Restart from the saved records and the clock, and continue only visits that others still confirm.
- If a provider throws or is missing, that part of the score is 0 and the missing name is reported. The adapter itself must catch the error. In the feature host an error during setup, or a missing required feature, stops every feature and the map, and an error in `update` releases this item and its dependents. A missing price, unit or hours answer fails its gate, because no sale may be invented. Economy answers `'missing'`, not zero, for an unknown price or balance, and that word must fail gate 4.
- If the save fails, keep the committed purchase, retry at the next checkpoint and mark the record unsaved. Save-state never overwrites data that is corrupt, newer or unsupported. In those cases run the session on seeded habits without saving, leave the stored bytes alone and report the status.
- Refuse an unknown family, branch, resident or reason with an error the caller can see. Never accept it and do nothing.

When rules overlap, danger and medical care come first, then duty and appointments, then the closing of the shop, then the place in line, then the score.

## Interfaces

### Provided

Put the code in src/things/customer-demand/ with thing.ts as the descriptor and index.ts as the exports. It requires game-clock, save-state, resident-model, economy, relationships and navigation, which all exist. The feature host throws when code asks for a feature that is not in `requires`, so the unbuilt owners below cannot be read directly. Each joins later through `provide(name, provider)` on this service, called by a small joining feature that requires both sides. `provide` accepts only the names below and refuses any other.

- `places(person, window, family)` returns ranked branches with costs, failed gates and a revision. The planner reads it as its list of authorised venues, in order.
- `depart(visit)`, `arrive(visit)`, `join`, `leave` and `finish(visit, receipt)` move one visit through the timeline above.
- `schedule(branch, from, until)` returns the accepted visits for shop stock, including an explicit empty list.
- `line(branch, service)` returns the people in order, stations, quoted wait and revision. `traffic(branch, from, until)` returns arrivals, purchases, refusals, people who gave up, and unmet interest by reason.
- `forecast(branch, date)` returns expected visits per hour with every random part at its middle value.- `explain(observer, person)` returns the reason in words the observer may know, such as "line too long", "heard about the robbery" or "a friend recommended it". Dialogue owns the sentence.
- `subscribe(filter, listener)` reports chosen, joined, refused, bought, gave up and left, in sequence. It returns a remover that may be called twice. Queue the events and deliver them in this item's own update, after the visit is settled, at most 64 a frame, a chosen limit. A listener that throws is removed and reported.
- `robbed(record)` takes a shop robbery, as described above.
- `audit(city)` returns branches, families, known residents, visits and missing providers.

### Used, with the fallback until the owner exists

Shop-stock-and-assortment, business-hours-and-staffing, daily-routine-planner, queues-and-waiting, checkout-counters-and-tills, off-screen-resident-simulation and personality-traits are specs only. Their method names below come from those specs. The other owners are in the game.

- Shop-stock: `opportunities`, `find`, `line`, `quote`, `hold`, `release` and `checkout`, and the event `soldOut`. The accepted schedule covers whole intervals and replaces that spec's one visit an hour and its pressure visits. Without it no unit exists and gate 3 fails. The purchase in `Connections.buy` and `CityState.purchase` cannot stand in, because it serves only the player.
- Business hours: `status`, `windows`, `roster` and `subscribe`. Without it gate 1 fails, because the game holds no hours for shops. The one timetable in src/shifts.ts is the biryani till's absence notice, and the hours on shop doors are painted.
- Daily planner: `register` with candidates, reserve and finish. Without it no outing starts except from the test control. Give no one a new home or journey.
- Resident model: `needs`, `household`, `possessions`, `edge`, `recall`, `subscribe` and `commit`, all present. See Saving for what is committed. A bought meal's hunger relief stays with the food owner.
- Economy: `price(key,instant)`, `quote(basket,tender,instant)`, `settle` and `balance(id)`, all present. Its catalogue holds no plaza shop, so `price` answers `'missing'` for every branch here, and I found nothing that gives residents an opening balance. Shop stock must supply the prices and another item the balances. Until then gate 4 fails for everybody, and `audit` names both.
- Navigation: `quote(request,signal)` is asynchronous and gives an itinerary or undefined. `plan(request)` with `guide(number,handle,heading)` already walks a resident, and the messaging feature uses it.
- Relationships: `read(from,to)`, whose row has `stage`, and `contacts(from,filter)`. Off-screen-resident-simulation: `occupants` and `register`. The offscreen-city-simulation in the game is a different item. Events calendar and the course timetable: dated groups and dismissals, which add people near a building but do not move their meal times.
- Queues-and-waiting: anchors and the order of bodies. Until it is built, use a list of up to eight standing points per counter, 0.90 m apart, following the spacing between the checkout spec's waiting claims. The list may bend. A point that fails the room's collision or exit check is not used. People without a point wait at a validated point outside the entrance, and if there is none they refuse the line. No body is ever placed in a doorway or on a road.

So in the ordinary game nobody buys anything until shop stock, business hours, the planner and resident balances are present, and milestones 1 to 4 are reached through the test control. A branch without hours, stock and price answers is not managed, and its original customers stay.

### Standing points at Lazeez

In room coordinates the counter front is at z 5.5 and the window stools begin near z 8.6, so a straight line of eight does not fit. The line turns along the counter. I worked these points out from src/takeout.ts, and a builder must test each against the loaded room's `barriers`.

- Places 1 to 8 as room (x,z), with place 1 for ordering: (4.523,5.809), (3.900,6.550), (3.000,6.550), (2.100,6.550), (1.200,6.550), (0.300,6.550), (−0.600,6.550), (−1.500,6.550).
- The same places as world (x,z): (266.202,−261.895), (266.010,−260.946), (265.220,−260.515), (264.431,−260.083), (263.641,−259.652), (262.851,−259.220), (262.061,−258.789), (261.271,−258.357).

The first gap is 0.97 m and the others 0.90 m. Place 4 is 0.66 m from the supply customer at room (2.003, 7.206). `Crowd.separateContacts` keeps the player 0.69 m from a standing person. Setup L stands 0.71 m from places 3 and 4, so nobody is pushed there. The player can still order over the line, because a counter answers within 2.47 m.

### Bodies and talking

A person can be drawn, seen and talked to only when they are in `crowd.selected`, under a city number. This item puts them there with the existing map `crowd.guidance`, which navigation also writes. An entry has x, y, z, a, phase and moving.

- The number is 9,400,000,000 plus the person's position in the people list of public/assets/population.json, counted from 0. Bind it at every start with `alias(number, residentId)` of the resident model, because that link is not saved. A resident who already has a city number keeps it. The range is chosen clear of those in the personal-records and sports-rules specs.
- Navigation deletes its entry when a trip ends. In the same frame this item writes its own entry with moving 0 at the standing point, and it later deletes only its own.
- A guided person is always drawn with the walk action, which stands still when moving is 0. Their distance limit is 107 m outdoors, 78 m on a phone and 29 m inside a room without outdoor ground. Beyond the 43 or 26 nearest people nobody has a body, and the visit goes on.
- The conversation heading uses `firstName(number)`, which would give a wrong name. Milestone 1 adds one optional name lookup beside it for this range, answered from the resident's own record.
- Talking works within 3 m of a visible person. `explain` needs one new optional dialogue choice, "Where are you eating?", which milestone 1 adds to Connections.
### Hooks for items that depend on this one

- reviews-and-ratings reads "left" with the receipt, wait, satisfaction and reasons, and supplies R and n per branch. A robbery review comes from its own witness check.
- player-owned-business reads `traffic` and `forecast`, and changes demand only by changing real prices, hours, stock and staff.
- business-lifecycle reads daily totals of purchases and unmet interest. A new branch starts with no habits, and its opening crowd comes from dated topics and the people who learn of it.
- shopping-behaviour takes a visit after arrival, owns the browsing, the cart and the way through the aisles, and may replace the 30-minute stay and the weekly draw for a household it manages.
- food-delivery-backend and online-orders may ask for `places` with their own channel. Their orders use the kitchen, and their couriers are not customers in n unless they stand in the line.

### Existing code

Keep src/service.ts and its order table, the player's purchase in src/connections.ts and src/city-state.ts, src/supply.ts and the shift workers. The fixed people of a room are its `patrons` list. An entry of type `counter` is an employee, who tells the player "I'm on shift", and business-hours-and-staffing replaces those. A standing customer is `browse`. A customer at a table is `dining` or `seated`. This item hides only the `browse` entries of a branch it manages, and leaves the diners until food-service-orders can seat a real buyer. It never hides `study` places, an entry with `pickup` or `biryaniTill`, or the supply customer.

Lazeez has 14 entries, built by `lazeez` in src/takeout.ts. Entries 0 to 8 are diners, 9 is the cook 5901510843 and 10 is a second worker. Entries 11, 12 and 13 are browsing customers. Entry 12 is the supply customer 5901510846, who takes one chicken on the rocks from each 120-minute batch, so hide only 11 and 13.

A patron's city number is 200,000 + building ID × 149 + level × 8,192 + the entry's position in the list. Removing an entry would give everybody after it another identity, so never change the list. Add one optional function `crowd.patronHidden(building, level, index)` and skip an entry when it returns true. Three readers need that test: `Crowd.find` in src/crowd.ts, src/things/perception/population.ts and the crowd level in src/sound.ts, which today compares the length of the list with 2. The other readers stay as they are: src/service.ts places order points from `counter` entries, src/folding-seats.ts reads `seated` and `study`, and src/things/perception/rooms.ts registers each slot's identity. Removing the function restores the old behaviour. No file is deleted and no save key changes.

### Saving

Save at most 500 residents with full records, choosing those the player has met or whose memory holds a crime, then the most recent visitors. Each keeps at most 12 branches. At a chosen limit of 720 bytes each this is 360,000 bytes. Nobody has measured it. The save, `waterloo.thing.1.customer-demand`, shares local storage with every other feature, so milestone 5 must measure the real size beside a full city save and lower the 500 if a write fails. Everyone else returns to seeded habits on reload. Save the visits under way, today's draws already used, the past seven daily totals per branch, the weekly spending of saved households, the robbery and advice records younger than 14 days, and the next resident-model serial.

Keep ordinary visits in this save only. Every resident-model commit adds a row to an event list that is never shortened, and only 32 ordinary memories are kept per person. Commit just two things: a robbery the person saw or was told about, and advice that changed a choice.

- One commit is `commit('customer-demand', serial, expected, changes)` with `serial('customer-demand') + 1` and the current revision of each resident, read immediately before. The answer is committed, duplicate, stale, invalid or disposed. Read again and retry once after stale, and report the rest.
- An observation has `kind`, `id`, `subject`, `actor`, `source`, `channel`, `event`, `place`, `outcome` and `objects`. For a robbery use `channel` direct, sight or hearing for a witness and retelling for a told person, `event` "shop-robbery", the branch key as `place`, the event ID as `outcome` and an empty `objects`, because objects must be item IDs the model knows.
- The matching fact has `kind`, `id`, `provider` "customer-demand", `key` "avoid/" plus the branch, `version` and `value` with the event ID, minute and starting cents. Avoidance is computed from that fact and is stored nowhere else.
- A commit made inside a resident-model listener is refused as invalid, and listeners run before the commit returns. So this item's listener only marks a person for the next update.

## Coverage

The system covers every branch in Waterloo and Kitchener that sells food, drink, groceries or goods in person, including campus food halls, markets, kiosks and seasonal stands. The tenancy item's list counts about 516 restaurants, 470 fast food, 210 convenience stores, 184 cafés and 110 supermarkets or grocers. Services with no goods, such as a haircut or a clinic, stay with their own items.

On 24 December 2026 I read public/assets/campus.json. It has 126 shop rows and 45 food points. The plazas at University Avenue include Lazeez 39606058, Fresh Burrito 39606036, Subway 39606027, Campus Pizza 39606032, Baba Chicken Grill 39606047, Harvey's 39606064 and Aunty's Kitchen 39606010. Waterloo Central Supermarket is 555850424, Farah Foods 39606068 and T&T Supermarket 225058918. Each branch gets a family, a format and a chain flag from tenancy and shop stock. A branch without all three is listed as missing and receives no visits.

The population limits what the real game can show today. public/assets/population.json has 2,493 people in 1,000 households, and only two homes have a building. I ran the lunch draw for 6 October 2026 over all 2,077 people aged 15 or over, as if all were away from home. It selected 588 lunches. With the planner's wake draw, key [1, person, "habit", "sleep", 0, "wake"], 148 of them prefer a minute up to and including 12:15. One till that serves one person a minute needs more than one arrival a minute to form a line. Four people waiting at 12:15 need (15 + 4) / 15 = 1.27 arrivals a minute, or 76 lunches an hour at that counter. The town alone cannot do that at many places. The audit reports the shortage to ambient-population-density and the student cohort owners. Until those people arrive the checks use test residents.

Report per city, day and family: people drawn, places chosen, purchases, refusals, people who gave up, unmet interest and the reason. Off-map households shop at off-map branches.

## Art direction

This system has nothing of its own to see. It adds no model, texture, light, label or sound, so its cost is 0 triangles, 0 textures and 0 draw calls of its own. The residents it places use the existing people, clothing and animation inside the limit of 43 detailed people on desktop and 26 on mobile, less the reserved ones. The rest appear through the crowd owner's distant versions. People in line face the counter, stand 0.90 m apart and differ because they are different residents. Do not add an icon, a thought bubble or a coloured outline to show a choice.

## Milestones

```json
[
 {"title":"Choose one place and buy one lunch there","goal":"Publish candidates, gates, scores and explanations, add the test control, patron filter and talking name, and let one resident walk into Lazeez, buy a wrap from supplied stock and leave."},
 {"title":"Make lines grow and shrink at lunch","goal":"Add standing points, arrivals, quoted waits, personal line limits, refusals, giving up and second choices, so supplied arrivals form a line at 12:15 that later clears."},
 {"title":"Send households for groceries, coffee and goods","goal":"Add weekly grocery trips with the Sunday afternoon peak, baskets, drinks and goods needs, and supply shop stock with the accepted visits."},
 {"title":"Remember good meals, bad waits and robberies","goal":"Add satisfaction, habits, ratings, an advice record and the fading avoidance of a robbed shop with its own robbery hook, each from things a resident saw or was told."},
 {"title":"Cover every shop in both cities","goal":"Register all branches and residents, keep visits running while a room is unloaded, save and restore them, join the real owners as they arrive, and measure time and save size."}
]
```

## Acceptance checks

I worked out every expected number below from the rules above and the files named. I ran none of these checks in the game. None can be set up today, because `walk.demandQA` does not exist. Milestone 1 delivers it in the way src/main.ts offers `walk.inventoryQA`, only on a loopback address with `?qa`. It has `reset()`, `fixture(records)`, `draws(values)`, `advanceTo(instant)`, `read()`, `trace()`, `fault(stage,person)`, `stop()` and `restart()`. Milestone 2 adds `arrivals(list)`, `stations(branch,count,seconds)`, `limits(values)` and `points(on)`. Milestone 4 adds `incident(record)` and `tell(from,to,topic)`. Milestone 5 adds `coverage()` and `bench()`. The fixtures supply hours, stock, prices, balances, payments, ratings, routes and stages through `provide`, so each milestone can run before those owners exist. A check that used fixtures says nothing about the real owners, so the report must name every fixture in use.

The date, the weather and the draws of the game come from the capture harness. Register an adapter with `registerCapture('customer-demand', adapter)` and give each case the fields `when`, `seed`, `sky`, `pose`, `wait` and `fixtures`. The harness replaces `Date` and `Math.random` before the game loads, and a later change does not move the game's date. `advanceTo` moves only this item's own visits, in steps of one second, so a picture on another date is a separate case with its own `when`. Fixtures live in memory only and are gone after a reload.

Setup L is Lazeez. Use headless Chrome at 960 × 540 pixels and scale 1, fresh storage, `when` 2026-10-06T12:15:00-04:00, a Tuesday, seed 421 and sky Clear. Clear does not by itself prevent a weather report, so close any that is open. Wait for `body.ready` and `walk.things.ready`, call `walk.freeze()`, await `walk.go(264.561834,−260.781460,0.85,0.15)`, await `walk.streaming.drain()`, then call `walk.update(0,true)`. Require Lazeez Shawarma, level 1. This is the normal view. The wide view puts only the recording camera at (267.663454,10.25,−259.171350) with YXZ rotation (−0.22,1.09,0). The place comes from the shop-stock spec, but its yaw of 1.35 puts the ordering point at the picture's edge. At 1.09 all eight standing points lie within 35° of the centre by calculation, and the picture reaches 50°.

Setup C is Waterloo Central Supermarket, prepared the same way with `when` 2026-10-11T16:09:00-04:00 for Sunday or 2026-10-05T16:09:00-04:00 for Monday, at (561.448469,−322.422569) with feet at 10.056, yaw 2.020796 and pitch 0.27. The food-and-drink spec notes that the cashier partly hides this view, so judge the wide view of the checkout-counters spec from room point (−4.1,2.83,19.7) towards (−4.146,1.17,14.391).

The test people R01, R02 and so on are the town residents aged 15 or over in list order from p0102, so children such as p0101 and p0106 are skipped. The control refuses one who already has a body. The trip to the shop runs on the fixture's time, without a body. The body appears at the inside of the door and walks to its point with `plan` and `guide`. Unless a check says otherwise, all test people are in band 2 with 4,500 cents, start at map point (230,−290), have taste, mood, habit, experience, advice and repeat at 0, and know only the listed branches. The fixture walk is the straight line to the shop's centre rounded to a metre, there and back at 1.33 m/s, rounded up to a second. It stands in for a navigation quote. Prices are final. Wait for the named event, not for a fixed delay.

1. Milestone 1 at L sets 12:00 and offers Lazeez, Fresh Burrito and Subway to resident R01. The distances are 39, 98 and 105 m and the round trips 59, 148 and 158 s. Lazeez costs 1,100 × 1.10 + floor(59 × 25 / 60) = 1,210 + 24 = 1,234. Subway costs 1,210 + 65 = 1,275. Fresh Burrito costs floor(1,199 × 1.10) + 61 = 1,318 + 61 = 1,379. Expect Lazeez. Let R01 arrive, reach the counter and buy. Capture the normal and wide views before arrival, at contact and after leaving. Expect R01 at place 1 at contact, both workers behind the counter, the supply customer in place, patron entries 11 and 13 absent, one receipt, 4,500 − 1,100 = 3,400 cents left and one unit fewer, all in the fixture's own purse and shelf. Then require R01 in `crowd.selected` under 9,400,000,101, move the player within 2.4 m, talk, and expect R01's own name in the heading and price and distance as the reasons from `explain`.
2. Milestone 1 tests the gates in fresh resets at L. With 1,100 cents Lazeez passes and with 1,099 it fails on money. When the shop's trade ends exactly as the service would end, it passes. When trade ends one second before that, it fails on hours. With zero wraps and zero other lines it fails on stock. With the household already at 5,350 of its 6,450 weekly cents a 1,100 quote passes, since 5,350 + 1,100 = 6,450, and at 5,351 it fails. Add Campus Pizza at 800 cents and 95 m and expect it to win at 880 + 59 = 939. Repeat with band 0 and band 5 and expect Lazeez to cost 1,650 + 24 = 1,674 and 660 + 24 = 684. In the normal view nobody enters after a failed gate.
3. Milestone 1 calls `fault` at quote, at settlement and at save, then `restart`. A failed quote gives no candidate. A failed settlement leaves 4,500 cents and the unit in place, and the person leaves. A failed save keeps one purchase and marks it unsaved. Deliver the old route answer after the restart and expect it to be ignored. Remove the fixture prices and expect `'missing'` to fail the money gate. Offer `provide` an unknown name and expect an error. Call `stop()` and, at the next crowd refresh, require patron entries 11 and 13 back in `crowd.selected` with the same city numbers as before, and look for them in the wide view near room points (3.819,6.496) and (−0.924,6.717).
4. Milestone 2 at L sets one station of 60 s, 40 wraps, limits of 8 for all and one arrival every 30 s from 12:00:00, each choosing Lazeez first. At 12:05:00 expect 11 arrivals, 5 served and 11 − 5 = 6 in line. At 12:10:00 expect 21 arrivals, 18 joined, 3 refused, 10 served and 8 in line. At 12:15:00 expect 31 arrivals, 23 joined, 8 refused, 15 served and 23 − 15 = 8 in line. Stop arrivals after that one. The last person finishes at 12:15 + 8 × 1 = 12:23:00 and the line is 0. Capture normal and wide views at 12:00, 12:15 and 12:23. Expect eight people at 12:15 on the eight Lazeez points, in order of joining, nobody in the doorway and no two bodies closer than 0.45 m. If a point fails the room check, replace it first.
5. Milestone 2 repeats check 4 with arrivals every 60 s and expects 1 in line at 12:15. It repeats with two stations and arrivals every 30 s and expects 2 in line and no refusal. With limits of 14, one station and `points(false)`, which lifts the limit of standing points for the records only, it expects 14 in line at 12:15, 29 joined and 2 refused. With `points(true)`, eight points and no outside point, the places run out at eight, so it expects the numbers of check 4 again: 23 joined and 8 refused, now for want of a point. The eight refused people of check 4 must each appear at their next choice, Subway, and none may return to Lazeez. Capture both views at 12:15 in each run with `points(true)`.
6. Milestone 2 tests giving up. Freeze the station with one person being served and let R02 join. The quote is 60 s. At 299 s R02 waits and at 300 s R02 leaves, with no payment. With 14 ahead, a limit of 15 supplied by the control and `points(false)`, the quote is 840 s and the person leaves at 900 s. In a third run serve R02 from 299 s and require them to stay until the sale. Set the stations to 0 and require that new arrivals refuse. Call `fault('down',R02)`, which reports R02 as knocked down without a real fall, and require the next person to move up once. Capture both views after each result.
7. Milestone 3 runs `advanceTo` through the week of Monday 5 October 2026 with worldSeed 1, all 1,000 town households, a 30-minute stay and every person free. I ran the draw rules in a separate script on public/assets/population.json. The trips from Monday to Sunday are 110, 83, 103, 151, 117, 186 and 250, which add to 1,000. From 13:00 up to 17:00 there are 120 on Sunday and 34 on Monday. At 16:09 on Sunday 23 households are shopping and at the same minute on Monday 4. The Sunday peak is 26 at 12:51. Direct them all to Central by fixture. Central has no standing points for shoppers today, so milestone 3 first delivers a table of them in the aisles, each tested against the room's `barriers`, with no more than three people in a till lane. At C capture normal and wide views at 16:09 in the Sunday and the Monday case, with a body for each household that has a point within the crowd limits and the rest listed. Expect 23 households in the Sunday record and 4 in the Monday record, more bodies on Sunday, and a clear path to a till for each.
8. Milestone 3 tests one basket. A household of three needs 2 + 2 × 3 = 8 lines, one of one needs 4 and one of six needs 12, not 14. Remove one line from the shelf during the visit and expect 7 units, one recorded unmet interest and one receipt. Close Central on Sunday through the fixture and expect the trips on Monday with none lost or doubled. Let a fixture stand in for the unbuilt shop stock, offer its pressure case of 9 opportunities in one hour and return an empty schedule. Expect 9 answers, 0 receipts and 0 fallback visits. Give nobody a need and expect 0 goods purchases. At C both views show nobody placed by this item for a refused schedule.
9. Milestone 4 at L tests advice and memory with the people and places of check 1. A partner's good word for Fresh Burrito gives 1,379 − 150 = 1,229, below 1,234, so it wins. A friend's gives 1,279 and Lazeez still wins. A remembered wait of 60 s at Lazeez adds 40 for 1,274 and it still beats Subway at 1,275. A wait of 120 s adds 80 for 1,314 and Subway wins. A rating of 4.5 from 10 reviews lowers Lazeez by 38 to 1,196. The same rating on Subway changes nothing, because it is a chain. Give the advice with `tell` and the partner and friend stages by fixture. Before `tell` is called the advice must be absent from the score, and after it one advice record must exist. The gossip service's `topics` must be unchanged. The normal view shows the winner entering or passing by.
10. Milestone 4 at L makes ten regulars with a habit of 5 held for the whole test, so Lazeez costs 1,234 − 150 = 1,084 and Subway 1,275. At 12:30 on 6 October call `incident` with four witnesses and `tell` for three others. Three know nothing. Shut the shop for the rest of that day. Exactly 1,440 minutes after the robbery the witnesses' cost is 1,084 + 1,114 = 2,198 and the told people's 1,084 + 464 = 1,548. Expect 3 of 10 at Lazeez and 7 at Subway. At 12,458 minutes the told value is 191, a tie at 1,275, and Subway's lower key 39606027 wins. At 12,459 it is 190 and all three told people return, for 6. At 16,951 minutes the witnesses tie and at 16,952 they return, for 10. Repeat with an unseen robbery and expect 10 of 10 as soon as the shop opens. Nobody can rob a shop yet, so `incident` calls `robbed` with the witnesses listed. Call it with an unknown branch and expect a refusal, and twice with one event ID and expect one event. Expect seven residents, and no others, to have one new observation and one new fact in the resident model. Capture both views in three cases with `when` at 12:30 on 5, 7 and 18 October, with the robbery records placed by fixture and one arrival a minute. On 18 October 17,280 minutes have passed, so all ten come.
11. Milestone 5 runs `coverage()` over both cities. Every in-person seller appears once with a family, format, city and chain flag, or in the missing list with the name of the absent provider. The campus extract must account for 126 shop rows and 45 food points. Every wishlist dependent has a bound hook or a named absence. Send one resident from Waterloo to a Kitchener shop on a fixture route, without a body, and expect one visit under one key. With no fixture, expect `audit` to name shop stock, business hours, the planner and resident balances as missing, no purchase anywhere and every original customer still in place. Set the town alone at 12:15 on 6 October and report the actual lines without adding people.
12. Milestone 5 at L runs check 4 to 12:10:00, awaits `walk.go(57.8,58.1,1.438,0.084)`, which is about 380 m away, until `read()` says the room is unloaded, advances five minutes and returns to L. Expect the same people and 8 in line at 12:15:00. Await `walk.things.flush()`, reload with the same case, and call the same `fixture(records)` again before anything advances, because the fixtures vanish on reload. Expect the same order, money and receipts. Without that call expect the visits to end as cancelled, with the purchases kept. Load a save with 501 eligible residents and expect 500 kept. Repeat across the clock change of 1 November 2026 and expect no second visit in the repeated hour. Capture normal and wide views before leaving and after returning, plus the distant crowd version from the wide pose.
13. Milestone 5 measures time on Ralph with `bench()`. Score 5,000 outings of 12 candidates with ready quotes. The median of five batches must be at most 50 ms, or 0.01 ms per outing. The live update handles at most 64 outings and an idle update at most 0.05 ms median over 300 updates. Render L and C with the item on and off and the same people visible, reading the renderer's counters after each separate draw. Expect equal draw calls and triangles in both the normal and the wide view. Every time limit here is chosen to leave the frame to the game, and nothing has been timed. First record the frame time and the resident-model commit time with the item off, then report both beside the results. Report the save's size in bytes with 500 residents of 12 branches, against the chosen 360,000.

## Out of scope

- When people wake, eat, work and travel belongs to daily-routine-planner. Body positions in a line, pushing in and line manners belong to queues-and-waiting.
- The ordering conversation, tills and payment presentation belong to shop-service-flow, food-service-orders and checkout-counters-and-tills. Browsing, carts, Boxing Day crowds and back-to-school rushes belong to shopping-behaviour.
- Written reviews, stars on the map and the player's own review belong to reviews-and-ratings. The spread of a story belongs to reputation-and-gossip. The robbery, police tape and arrest belong to crime-store-robbery and the police items.
- Shop closures, profits and new openings belong to business-lifecycle and player-owned-business. Deliveries to homes, drive-through lanes and online orders keep their own owners.
- The number of people in the city belongs to the population items. This item never adds a person to fill a shop.
- No player hunger, budget advice, popularity meter, customer count or loyalty score is added.
