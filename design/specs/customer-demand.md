# Where residents shop and eat

## Summary

Every resident aged 15 or over decides for themselves when to buy lunch, dinner, coffee, groceries and goods, and where. Each decision weighs need, money left this week, habit, distance, price, ratings, what friends said, the last wait and any trouble at the shop. The decisions become real visits by named residents, so on most weekdays two to five people wait at the busiest University Plaza lunch counter at 12:15, and about 28 shoppers fill T&T Supermarket at 14:30 on a Sunday against about six on a Tuesday. A shop the player robs loses about half its lunch visits in the first week and wins them back over four weeks. The player never sees a score or a menu for this, only who is in the shop.

## References

I opened every source on 31 December 2026 and read the quoted figures there.

* [Survey of Household Spending 2023, Statistics Canada](https://www150.statcan.gc.ca/n1/daily-quotidien/260918/dq260918a-eng.htm), revised release of 18 September 2026, tables 11-10-0222-01 and 11-10-0223-01. Ontario households spent an average of $3,321 on restaurant meals, $366 on restaurant snacks and drinks, $7,974 on food from stores, $3,086 on clothing, $3,449 on furnishings, $1,714 on personal care and $5,153 on recreation. By income quintile from lowest to highest, restaurant meals were $1,696, $2,471, $2,726, $3,738 and $5,959. These rows leave out the snacks and drinks, which pay for coffee. Take every budget and goods share below from them.
* [Time use in Ontario, used by the daily routine planner](daily-routine-planner.md). On an average day 26.3% of people aged 15 and over shop. Keep the sum of grocery and goods trips at this rate.
* [How Bad Is Crime for Business?](https://cheps.sdsu.edu/_resources/docs/working-papers/cheps-working-paper-crime-and-business.pdf), Hao Fe and Viviane Sanfelice, December 2020. Food and entertainment venues had a mean of 315.49 visits a month with a standard deviation of 805.47. One standard deviation more property crime nearby cut the following month's visits by 37.63, about 12%. Take the month-long length of the effect and the wide spread between places.
* [Multi-Facility Location Models Incorporating Multipurpose Shopping Trips](https://arxiv.org/pdf/2402.07765), Kalczynski, Drezner and O'Kelly, 12 February 2024. It reports Drezner's 2006 finding that an exponential curve fits shopping centre visits against distance better than a power curve. Take the shape. The rates below are chosen.
* [Wait lines and perceived popularity, Penn State](https://www.psu.edu/news/health-and-human-development/story/wait-lines-may-boost-perceived-popularity-restaurant-brands/), 24 April 2024. In a survey of 269 people a wait of up to 15 minutes still helped a restaurant's image, and the benefit then declined. Take 15 minutes as the most patient resident's limit.
* [Sunday is no longer the busiest grocery day during COVID-19, Circana](https://circana.com/post/sunday-no-longer-busiest-shopping-day), 1 January 2021. Before then Sunday was the busiest grocery day, then Saturday, then Friday. Take that order. I found no hourly curve for Waterloo, so the afternoon peak is chosen.
* Three visitor guides to the Plaza: [a UW mathematician's dining guide](https://www.math.uwaterloo.ca/~m2branna/dining-guide.pdf), created 6 July 2024, [the Fulkerson 100 conference list](https://math.uwaterloo.ca/~fulkerso/fulkerson100-localinfo-restaurants.pdf), created 17 July 2024, and [the 2019 colouring workshop list](https://www.math.uwaterloo.ca/~mdelcour/Watercolor2019/RestaurantList.pdf), created 20 September 2019. The first says Gol's Lanzhou Noodles is "likely to have a line-up" and does not open on Monday. The number of guides naming a place is the only public evidence of popularity I found. They were written for visitors, so label it inferred.
* [Fast Food Simulator, customer line](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2916430/extras/f4d6d07475d5054f17ad75656155b59b.mp4), Steam clip modified 1 August 2025, 12.5 frames a second. Counting from 0, the next customer first moves on frame 39 (00:03.12) and settles at the counter on 47 (00:03.76), which is 0.64 s. The second first moves on 43 (00:03.44), 0.32 s later. Take the step-up and the ripple down the line.
* [Resident spec](resident-model.md), [stock spec](shop-stock-and-assortment.md), [hours spec](business-hours-and-staffing.md), [reviews spec](reviews-and-ratings.md), [routine planner spec](daily-routine-planner.md) and [food orders spec](food-service-orders.md). Use their names and rules as written. Only the resident model is built.

## Player experience

At 12:15 on a Tuesday I walk into Lazeez. Several people stand in a line that starts at the till and runs back along the front of the counter. Each faces the person ahead. When the person at the front takes their food and turns, the next one steps up, then the one behind, and the movement ripples to the back. Somebody opens the door, looks at the line and goes next door instead. At 15:00 the same counter has one customer or none.

On Sunday afternoon the aisles at T&T have shoppers in them, some in pairs, and the tills are busy. On Tuesday at the same hour I can hear my own footsteps. At night it is closed and empty.

If I rob Lazeez at lunch, people who saw it leave the line. The next day at 12:15 the line is gone or much shorter while the counter two doors down is busier. Over the following weeks the regulars return, and someone who watched me do it stays away longest.

The people are the same people I meet elsewhere, so the one I greeted on Ring Road is the one holding a wrap. Differences between shops have reasons I can work out, such as price, distance or a friend's bad lunch. Turning the camera away or walking round the block changes nothing about who is in line. A bad version shows the same three figures at every counter all day, fills a shop the moment I look at it, sends everyone out at exactly noon, or keeps a robbed shop busy.

I can buy from the counter exactly as today, with the same key and reach, without joining the line. There is no new control, marker, meter or sound.

## Behaviour and numbers

### Terms and time

Use Toronto civil time through the game clock, whole UTC milliseconds for instants, whole cents for money and metres for distance. The game runs at real speed, so one game minute is 60 real seconds. Intervals include their start and exclude their end.

A **branch** is one seller at one address, keyed as Stock keys it, which is the building or unit ID in `public/assets/campus.json` for every current shop. A **family** is lunch, dinner, coffee, groceries or goods. An **occasion** is one person, or one household for groceries, with one local date and one family. Each occasion yields at most one trip.

Draw every random number as the first value of `geo.random` seeded with the resident model's `seed` over `JSON.stringify([worldSeed, key, date, family, 0, purpose])`, as the planner does. Use the literal "habit" in place of the date for a lasting trait. Use a world seed of 1 when the save has none. A retry never draws again. `tri(u; a, m, b)` is the triangular distribution's inverse. With c = (m − a) / (b − a) it returns a + √(u(b − a)(m − a)) when u < c, and b − √((1 − u)(b − a)(b − m)) otherwise. It returns a at u = 0 and approaches b as u approaches 1.

### Who decides, and how often

A person qualifies when they are 15 or over, alive, present, out of custody, and free for the occasion. The routine planner owns "free" when it is attached. Until then use the resident's current activity and shift, and treat a person on shift as free for lunch only, because a worker gets a lunch break. A person already booked by another system, such as a pharmacy visit from pharmacy-interiors, is not free, and that system should read `visits` in return. Children under 15 come along with an adult and never choose.

The chance of eating out comes from money. The town has six income bands and the survey has five quintiles. Rank the 1,000 town households by band and read each band's position against quintile edges at 200, 400, 600 and 800. Bands 0 to 5 hold 127, 214, 270, 123, 88 and 178 households. Band 1, for example, covers ranks 127 to 341, so its average is (73 × 1,696 + 141 × 2,471) / 214 = $2,206.63.

| Band | Restaurant cents per household per week | Mean household | Allowance per person per week | Plate target in cents | Weekday lunch cutoff | Other meal cutoff |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 3262 | 2.35 | 1388 | 1100 | 134 | 50 |
| 1 | 4244 | 2.38 | 1783 | 1250 | 151 | 56 |
| 2 | 5214 | 2.50 | 2086 | 1400 | 158 | 59 |
| 3 | 7188 | 2.63 | 2733 | 1600 | 181 | 67 |
| 4 | 8256 | 2.59 | 3188 | 1800 | 188 | 70 |
| 5 | 11460 | 2.57 | 4459 | 2200 | 215 | 80 |

The plate targets are chosen to span the Plaza's lunch prices. A cutoff is out of 1,000. An occasion goes ahead when `floor(1000 × draw(eligibility))` is strictly below it. The allowance divided by the plate target with 13% tax gives meals per week, from 1388 / 1243 = 1.117 in band 0 to 4459 / 2486 = 1.794 in band 5. Spend 60% of those meals on the five weekday lunches and 40% on the other nine slots, which are seven dinners and two weekend lunches. Band 0 therefore gets 1.117 × 0.60 / 5 = 0.134 per weekday lunch and 1.117 × 0.40 / 9 = 0.050 per other slot. The 60% is chosen because the registered town lives beside the Plaza. When population-synthesis reports its full baseline of 378,321 residents, use 30% and 70%. That halves the lunch column and multiplies the other by 1.75.

* **Coffee** has one occasion per person per day with a cutoff of 118. The survey's $366 per household is $0.40 per person per day, and a 300-cent coffee with tax is 339 cents, so 40.3 / 339 = 0.119.
* **Groceries** have one weekly occasion per household on its own weekday. Take the weekday once from a habit draw with cumulative cuts for Sunday 230, Monday 320, Tuesday 420, Wednesday 530, Thursday 650, Friday 800 and Saturday 1000. The order follows Circana and the sizes are chosen. The cutoff is 400 × members, capped at 1,000, so one person shops 0.4 times a week and a household of three or more shops weekly. A walker counts as a household of one. The shopper is the free adult aged 18 or over with the fewest scheduled minutes that day, then the lowest resident key. A second free member comes along when a separate draw is below 0.4, which is chosen. The town then makes 1,046.5 person-trips a week, or 72.0 per 1,000 adults a day.
* **Goods** have one occasion per person per day with a cutoff of 263 − 72 = 191, so shopping of both kinds matches the Ontario figure of 263. Use 170 once pharmacy-interiors supplies its 21 visits per 1,000. Choose the type with one draw over clothing 230, furnishing 257, personal care 128 and recreation 385, which are the four survey rows divided by their sum of $13,402. A known need overrides that draw. A missing or broken possession, a household chore, or an unmet item Stock recorded for that person names the type and the item, and counts as today's occasion.

Need moves a meal as well. Take hunger as the lower of `needs` and the minutes since their last `bought` or `served` meal, wherever the player was. When hunger has reached 270 of its 360 points, the meal occasion for the current window goes ahead regardless of its cutoff if the person has no food at home or in hand, and the household allowance still limits where they can go. Without a pantry owner assume there is food at home.

Draw the intended arrival with `tri` in civil minutes. All the shapes are chosen. Lunch is narrow so the line peaks at 12:15.

| Occasion | Earliest | Peak | Latest |
| --- | ---: | ---: | ---: |
| Lunch, Monday to Friday | 11:45 (705) | 12:05 (725) | 13:00 (780) |
| Lunch, weekend | 11:30 (690) | 12:45 (765) | 14:30 (870) |
| Dinner | 17:00 (1020) | 18:15 (1095) | 20:30 (1230) |
| Coffee | 07:30 (450) | 08:45 (525) | 16:00 (960) |
| Groceries, Monday to Friday | 10:00 (600) | 17:30 (1050) | 21:00 (1260) |
| Groceries, weekend | 10:00 (600) | 14:30 (870) | 20:00 (1200) |
| Goods | 10:00 (600) | 14:00 (840) | 20:00 (1200) |

### The choice

Make the decision one full reach's walk before the drawn arrival, at 1.33 m/s, so any candidate can be reached on time. For lunch that is 19 minutes. List the branches that serve the family in ascending branch key. Give each one a weight that is the product of the factors below. Divide by the sum, walk the list in order, and take the first branch whose cumulative share is strictly greater than the one choice draw. The last positive entry absorbs rounding. If no weight is positive there is no trip. This is the rule of `choose` in the reviews spec. When that provider is attached, pass it the base weights without the rating factor and use its answer.

A branch is excluded, with weight 0, when any of these is true at the intended arrival: it is closed or not accepting customers, it has nothing the person can buy, its cheapest suitable quote exceeds their weekly limit or the money an owner says they have, it is beyond the reach in the table, the person is barred or under age for it, or the person is avoiding it completely. No later factor can revive it.

* **Pull** is how much trade a place of its size and name attracts. For meals it is `clamp(√(floor area / 150), 0.6, 2) × (1 + 3g)`, where g is the number of the three guides that name the place. It is 3 for Williams, Seoul Soul, Kismet, Ken Sushi and Graduate House, 2 for Molly Bloom's, and 1 for Shawerma Plus, Sowon, Hakka Nation, Rani Chettinad, iPotato, Kabob Hut, Indian Sweet Master, Mel's Diner, Yummy Chongqing, Yunshang, Asakusa and iPho. Use 3 for Gol's Lanzhou Noodle because its guide reports a line, and 3 for Lazeez, chosen because the existing lunch errand already makes it the Plaza's lunch counter. Everywhere else g is 0, so the result runs from 0.6 to 20. For groceries use `clamp(floor area / 1000, 0.2, 4)`. For coffee and goods use the meal size term alone. A dated visit count for a branch, once anyone publishes one, replaces g.
* **Price** is `min(1, (target / price)²)`. Target is the plate target for meals and the median suitable quote for other families. At or below target the factor is 1 and at twice the target 0.25.
* **Distance** is `2^(−m / h)`, where h is the half distance and m is 1.5 times the straight line in metres. Use that estimate for every choice, even when navigation could quote the route, because quotes and live positions exist only near the player and would make the choice depend on where the player stands. The game's route search gave a median of 1.50 over 147 trips of 60 to 1,150 m to Plaza doors. Precipitation multiplies m by 1.5 and a storm by 2.5, both chosen so that people stay closer in bad weather.

| Family | Half distance | Reach |
| --- | ---: | ---: |
| Lunch | 300 m | 1,500 m |
| Dinner | 800 m | 5,000 m |
| Coffee | 200 m | 800 m |
| Groceries | 1,000 m | 5,000 m |
| Goods | 1,500 m | 6,000 m |

* **Habit** is 3 for the person's usual branch in that family and 1 for every other. Draw the usual branch once with a habit draw over the same weights without habit, rating, advice, wait or trouble. Move it after three satisfying visits in a row to one other branch of that family. Clear it after two unsatisfying ones in a row to the usual branch.
* **Rating** is the factor from reviews-and-ratings, bounded 0.5 to 1.5. It is 1 without that provider.
* **Advice** is `clamp(1 + 0.25 × Σ(tie × remark), 0.5, 1.5)`. Use the latest remark from each adviser about this branch in the last 14 days. A remark is +1 for satisfaction of 0.25 or more, −1 for −0.25 or less, and 0 between. Tie is 1 for a partner, housemate, parent, child or close friend, 0.75 for a friend and 0.5 for another person they have met with trust of 0 or more. Negative trust gives 0. One unhappy partner gives 0.75 and two happy close friends give the cap of 1.5.
* **Wait memory** is `1 − 0.5 × min(1, last wait / patience)` for 14 days after the person's last visit, multiplied by 0.5 more if that visit was unsatisfying. Patience is 5 + 10 × habit draw minutes, from 5 up to just under 15.
* **Trouble** is described under "After a robbery". It runs from 0 to 1.

The weekly limit keeps the town inside its budget. A person's meals in one ISO week, with the new quote and its tax, may not exceed the larger of one plate target with tax and 1.5 times their allowance. Band 0 gets max(1243, 2082) = 2,082 cents, which buys one plate at target and refuses a second at 2,486. Band 5 gets 6,688. Groceries use the household's $7,974-based store budget in the same way, scaled by band with the survey's store rows of $5,098, $6,475, $7,605, $9,836 and $10,837. Coffee and goods have no weekly limit, because their cutoffs already spread the survey's spending.

Until Stock can quote, use the prices before tax in the Coverage table. They come from Stock's minimum profiles, except poke, campus plate and hotpot, which are chosen. Coffee is 300. Hotpot is dinner only. Groceries quote one week of the household's store budget and goods quote 7,700 cents, both with tax and the same at every branch, so their price factor is 1. The goods figure is $13,402 / 365 / 2.49 people / 0.191 trips.

### Where people start from

A walker starts from the middle of their route's `path`, and a town resident from their planned place at that time once the planner exists. Never use a live position for the choice. A walker's `x` and `z` stay at 0 until the player comes near. Only p0001 to p0004 have mapped homes today, and 998 of the 1,000 households have none. For the others pick a **day place** once by habit draw, weighted by footprint area times storeys. People who are at work, school or university at noon draw from the 290 current campus, office, school and commercial blocks. Everyone else, and every household for groceries, draws from the 1,178 current homes and apartment blocks. This place is a starting point for distance only. Never write it to the resident as a home, and drop it once population-synthesis or the planner supplies a real one.

### Going there, lining up and being served

Leave early enough to arrive at the drawn time, at 1.33 m/s over m. If navigation then finds no permitted route, the visit closes as unreachable. A resident with a body walks through navigation's `guide`. Without one they move in the visit record alone.

On arrival look at the line. Expected wait is `people ahead × service time / stations`, counting the person being served as a full service, because an arriving customer cannot tell how far along the order is. If that exceeds the person's patience, or there is no free standing place, they turn away. They choose again with the same draw, this branch excluded, starting from this door. After a third refusal they go without, and the planner gets the time back. At a 120-second counter the most patient person joins behind 7 people (14 minutes) and refuses 8 (16 minutes), and the least patient joins behind 2 (4 minutes) and refuses 3 (6 minutes). So a 120-second counter never grows past 8 people, including the one being served. At faster counters the nine places below are the limit.

Serve in arrival order, with ties by resident key. Service time runs from the hand-over and includes the step-up. Until food-service-orders and shop-service-flow supply their own times, one order holds a station for:

| Counter | Seconds | Stations |
| --- | ---: | --- |
| Shawarma, burrito, sub or poke built in front of the customer | 120 | One per order counter |
| Every other food or coffee counter | 60 | One per order counter |
| Grocery till | 150 | One per staffed till |
| Goods till | 90 | One per staffed till |

The 120 is the food orders spec's 4-minute wrap shared by the two workers behind each shawarma counter. The others are chosen. Grocery shoppers first spend 35 minutes in the aisles and goods shoppers 20, both chosen. Diners who stay take a seat for the planner's 25 to 30 minutes. Stay when a seat is free and the stay draw is below 0.45, chosen so that takeaway leads at lunch.

A person who has waited five minutes past their patience gives up and leaves. When a shop closes, people already in line are served and nobody joins. When Stock reports the wanted item sold out, each waiting person takes another suitable one there, or turns away as above.

Satisfaction after a visit is `0.5 − clamp((wait minutes − 5) / 10, 0, 1)`, minus 0.5 if something promised was missing, plus any food or service quality in −0.5 to 0.5 that its owner supplies, clamped to −1 and 1. A wait of 5 minutes or less gives 0.5, 10 gives 0, and 15 or more gives −0.5. A visit interrupted by a robbery gives −1. Being turned away or never arriving changes no satisfaction, habit or wait memory. Everywhere in this spec a satisfying visit is one at 0 or above and an unsatisfying one is below 0.

### The line in the room

Until queues-and-waiting takes over, place the line like this. The first place is the order point. Put the next ones 0.9 m apart, which is the spacing in the food orders spec, in a straight row along one of the room's wall directions. Try both directions both ways, and try standing the row 0 to 0.6 m out from the order point in steps of 0.15 m, because most order points sit too close to the counter for a body. Where a row is blocked, step 0.9 m sideways and double back. Also try the walkable route from the order point to the entrance. Keep the layout with the most places, then the longest first row, then the smallest step out.

The order point is always accepted. Accept any other place only if all of these hold. `physics.blocked(x, y + 0.2, z, 0.3)` is false there. It is inside the shop's own footprint and can be walked to from the order point without using a door, or a row can step through a wall. It is at least 0.9 m from every earlier place, and at least 1.5 m from a door. Stop at 9 places per counter.

I ran this on the 47 Plaza rooms that have an order point. It gave 9 places in 44 of them, 8 at The Alley, 6 at Slap Burgers and 2 at Harvey's. T&T staffs six tills, lanes 1, 3, 4, 6, 7 and 9. No `Lane` exists there yet, so stand customers 0.98 m from the lane centre on the order-point side, one at room v = 9.54 and two waiting at 8.64 and 7.74. When all six are full a shopper keeps browsing. A place occupied by the player or by an authored figure is skipped, not taken.

People stand facing the next place ahead. On a hand-over, the person in front turns and leaves, and the first in line starts forward at the same moment, taking 0.64 s over 0.9 m. Each person behind starts 0.32 s after the one ahead. With four people waiting the last settles at 3 × 0.32 + 0.64 = 1.60 s. Ease the position with a smoothstep and advance the walking phase by distance so feet do not slide. If someone leaves mid-line, those behind close up by the same rule. If the player stands in the way, the person waits and tries again each tick, and nobody pushes the player. Bodies stay solid to the player under `Crowd.separateContacts`, which stops the player at 0.69 m and does not move the resident.

### Bodies

The visit record is the truth and a body is only its picture. Give a visit a body when its room or the street outside is loaded.

* If the resident already has a body nearby, such as a walker on a route, take that one over through `crowd.guidance` and give it back to its route afterwards with navigation's `rejoin`.
* Otherwise give them a body whose number is always the same, because name, clothes and the player's memory of a person come from it. A walker uses their route's own `tag`, and world-streaming's `revise` marks that route `absent` until the visit ends. A town resident uses their number in group walking's `aliases` or the four staff numbers in `sources.ts`. Otherwise use 4,000,000,000,000 plus their row in `shoppers.bin`, bound with the resident model's `alias` and added to group walking's `aliases`.
* Bring a new body in only where the player cannot see it start: outside the camera view, or behind a wall or closed door, and at least 30 m away in the open. It then walks in. When a room first loads, place everyone who is already inside at their recorded place before the first frame is drawn.
* When the player leaves, remove the bodies and keep the records.

The crowd draws at most 43 people on desktop and 26 on a phone, and the player's crowd setting can hold either to 12, 26 or 43. Rank people in line above people browsing, so a full room drops distant shoppers first and a line of 8 still fits the smallest setting. A person over the cap still holds their turn.

Replace the authored customers, or a robbed shop would still look busy. In every shop room with a branch, demand fills the `browse`, `standing`, `talk`, `seated` and `dining` slots with real visitors and leaves the others empty. Workers stay with their current owners. Three authored people keep their places: Lazeez's cook 5901510843, the lunch customer 5901510846 whom `src/supply.ts` uses, and the biryani shift's customer in Aunty's `pickup` slot, without whom the player's shift cannot go on. Never offer a `pickup` slot to demand. The line skips the lunch customer's spot while that errand needs them.

Shoppers beyond the authored slots, as in T&T with its 8 standing slots, stand on a 2 m grid of points that pass the line's place test. Choose the point by draw and walk to a new one every five minutes, which is chosen. T&T has about 330 reachable points.

### After a robbery

Trouble lowers a shop's weight for the people who know about it. `trouble = 1 − min(1, Σ severity × knowledge × fade(age))` over the incidents that person knows of at that branch.

* Severity is 1 for a robbery, 0.7 for an assault inside the shop and 0.4 for a theft someone saw. An unseen theft is 0.
* Knowledge is 1 for a person who saw or heard it, 0.8 for someone a witness they have a tie with has told, and 0.6 for everyone else from 06:00 the next morning. That last group applies to robberies only, and only if someone reported it. A theft stays with its witnesses and the people they tell.
* A tie tells at their next meeting, or at 18:00 that day for someone in the same household.
* Fade is 1 for the first 7 days and then falls in a straight line to 0 at 28 days. At 17.5 days it is 0.5.

All of these are chosen. The witness factor is 0 for the first week. The public factor is 0.4 in that week. I ran these rules in 60 random worlds with a robbery at Lazeez on 6 October. Lunch visits over the next four sets of five weekdays had medians of 50%, 66%, 85% and 98% of the same days without it. That is deeper than the crime study's 12%, which averages mostly outdoor incidents, because the player has to be able to see it.

When `crowd.flee` or an encounter takes someone in line, drop them from the line at once and let the others close up. Their visit ends with no purchase. Police, wanted level and staff behaviour stay with their owners, and this system adds no second report or shop closure.

Nothing in the game can rob a till yet. The player can take food without paying, and `Connections.buy` then records a shoplifting incident that has no shop on it. Add an optional callback there, `taken(receipt, point)`, called once after the incident is stored, and use the action point to find the branch. Witnesses come from the receipt. Full robberies arrive with crime-store-robbery through `disturb`.

### One lunch from start to finish

1. At decision time the occasion is drawn, candidates are weighed and one branch is chosen. `chosen` is published.
2. At departure the person is free, the shop's hours and stock are checked again with the same draw, and the planner slot is taken. `departed` is published.
3. Crossing the door publishes `arrived`. They look at the line and either `joined` or `turned-away` follows.
4. When a station frees, the front person steps up in 0.64 s and `serving` is published when they are in reach of the order point.
5. At the end of the service time Stock's `checkout` or the food order's receipt decides. Only a committed sale publishes `bought` and moves money and goods. Without Stock the visit completes as `served` and moves neither. Either way it sets satisfaction, counts its quote toward any weekly limit and relieves hunger as described under Resident model.
6. They sit or leave. `left` closes the visit with its reason and satisfaction, and remarks reach the people they meet.

A cancel before step 5 leaves no charge. A late sale for a closed visit is refunded through Stock and never reopens it. Two events at one instant run in this order: closings, leavings, service ends, hand-overs, then arrivals by resident key.

## States and edge cases

A visit is `chosen`, `travelling`, `in-line`, `serving`, `browsing`, `seated` or `closed`. Closed visits carry one reason: bought, served, turned-away, gave-up, shop-closed, sold-out, frightened, called-away or unreachable. A closed visit never reopens.

* **Shop closes or loses its staff.** Nobody new is sent. People travelling choose again from where they are, with the same draw. People in line follow the closing rule above, or leave at once if the hours owner says the shop has closed for an emergency.
* **Player buys or steals in front of the line.** The counter action works unchanged, and the station stays with the resident it was serving.
* **Player blocks the whole line.** A person who cannot reach the counter for 20 seconds, chosen to outlast a passing player, is served from where they stand if they are within 2.47 m, the reach of today's counters. Otherwise they keep waiting under the patience rule.
* **Resident is hit, arrested, called to work or dies.** The visit closes as called-away or frightened, and the line closes up.
* **Time skip.** Run the same events in order through the skipped time and show no catch-up motion. A skip of any length gives the same records as playing through. Run long ones in slices across frames.
* **Clock change.** Civil minutes resolve through the game clock. A time that does not exist moves to the first valid instant, and a repeated time uses its first occurrence.
* **Weather.** It changes distance as above. Stock owns the extra battery and shovel visits before a storm. In a storm skip coffee and goods occasions, which is chosen.
* **Night.** With no open branch at the drawn time, move the arrival to the nearest open instant inside the same window, later before earlier. With none, skip it.
* **Public holidays.** On a date in the game clock's holiday list use the weekend arrival times. Until the hours owner exists, keep grocery and goods shops closed that day except on Boxing Day, which is chosen.
* **Page not loaded.** Decisions use the compact shopper table, never a resident page. Load a page only when a visit needs a body. If that fails, keep the record, show no body and retry after 5 seconds.

**Saving.** Keep one record under the feature's own key with version 1. It holds the world seed, event serials, incidents younger than 28 days, open visits, household and personal spending this week, weekly summaries, and for each person their usual branches, progress toward changing them and up to four recent visits. Also keep active surges and followed branches. Everything else is recomputed from draws. Write it at most once a game minute and when the page closes.

Pack the people and summaries as base64 text. A person takes 26 characters for the row, the week's cents, and five usual branches each with the other branch in the running, its run and the bad run, and 7 per visit for the branch, family, minute, wait in minutes and satisfaction in tenths. I packed and unpacked 4,000 people with four visits each, 400 open visits and every summary below in 281,932 characters, so cap the record at 4,000 people and 300,000 characters. The vehicle damage spec found 0.45 MB in a new save and room for another 3.6 MB, of which it reserves 1.23 MB and the sports rules 0.26 MB. This record leaves about 1.81 MB, or some 430 opened stores at container-contents' 4.2 kB each.

Past 4,000 people, whoever's latest visit is oldest falls back to their drawn habits. A fifth visit pushes out the oldest, so a busy eater can forget a bad wait before its 14 days end. If the store still reports `pending`, keep two visits each and try once more. A missing record starts from defaults. An unreadable or newer record leaves the saved bytes alone, runs from defaults and does not write.

**Starting and stopping.** Setup registers branches, then people, then the crowd hooks. If any step fails, undo the earlier ones in reverse order and leave the authored customers in place. Stopping removes the demand bodies, returns borrowed walkers and restores the authored customers. Starting again rebuilds the same day from the record and the draws. Give each start a generation number and ignore any route, page, quote or sale that returns with an older one, apart from the refund above.

## Interfaces

Put the code in `src/things/customer-demand/` and the tools in `tools/things/customer-demand/`. The feature ID is `customer-demand`. It requires `game-clock`, `resident-model`, `relationships`, `navigation`, `world-streaming` and `save-state`, and reads the rest when present.

### What it provides

* `visits({branch, person, from, until})`, with either filter optional, returns visit rows: encounter ID, person, branch, family, state, reason, instants for each step, companions, wait, order, total and satisfaction.
* `line(branch)` returns the stations, the people in order with their places, free places and the wait for a new arrival.
* `forecast(branch, from, until, changes?)` returns expected visits, sales and turned-away customers per quarter hour. `changes` may hold proposed prices, hours or service time. It writes nothing.
* `summary(branch, week)` returns visits, sales cents, units, turned-away customers and mean wait for one ISO week. Save the last 13 weeks of every branch, and 104 of up to ten branches named with `follow(branch)`, such as a business the player owns.
* `explain(encounter)` returns every candidate with its factors, for tests and for dialogue that answers "why here?".
* `disturb({id, branch, kind, instant, reported, witnesses})` records trouble once per ID.
* `surge({id, families, branches, from, until, factor})` multiplies cutoffs or pull between 0 and 5 for a dated period. `withdraw(id)` removes it.
* `subscribe(filter, fn)` delivers events with producer `customer-demand`, a serial, the encounter, person, branch, role, instant, outcome, order and authorised observations. `audit()` returns the coverage counts.

These serve:

* **reviews-and-ratings** gets the visit events in the shape its spec lists, and supplies `aggregate`, `factor` and `choose`. Its 12:15 fallback trip turns off when this feature attaches. Demand owns robbery avoidance and personal advice, and reviews owns the rating factor.
* **player-owned-business** uses `forecast` to show what a new price would do, and `visits` and `summary` for the day's trade.
* **business-lifecycle** uses `summary` for three months of income, `surge` for an opening crowd of up to 3 times normal pull for 14 days, both chosen, and the hours owner for the closure.
* **shopping-behaviour** takes over what happens between `arrived` and the till and returns the dwell time and basket. It uses `surge` for Boxing Day and back-to-school.

### What it uses

* **Resident model (built).** `get`, `household`, `needs`, `edge`, `current`, `alias`, `loadIdentity`, `subscribe` and `commit`. Write `activity`, `relief`, `observation` and `fact` changes under this producer, but only for a person with a body, and join them into at most one commit a game minute. Stamp each activity with the commit's minute, or the model refuses the whole batch. Each commit adds a permanent event of about 150 bytes and saves the whole model again. Everyone else's visits stay in this record. Use `relationships` for friend levels.
* **Stock (not built).** `opportunities`, `find`, `quote`, `checkout` and `subscribe`. Accept each opportunity Stock offers and answer with this system's visits for that branch and interval. Stock's spec lets an accepted schedule replace its fallback visits but names no function, so request `acceptSchedule(branch, from, until, visits, revision)`, where an empty list means zero visits. Without it, publish the schedule through `subscribe` and make no sales.
* **Hours (not built).** `status(service, instant)` and `windows`. Until then food is open 11:00 to 22:00, cafés 07:00 to 21:00, groceries 09:00 to 21:00 and goods 10:00 to 20:00, all chosen. Aunty's uses its published 11:00 to 03:00 and keeps the biryani till closure from `shifts.ts`. Gol's Lanzhou Noodle is closed on Mondays.
* **Routine planner (not built).** Register as a provider of meal and shopping candidates with the window, preferred time and minimum stay. These replace the planner's own shopping draw, which would otherwise count twice. The planner decides whether the trip fits the person's day.
* **Food orders (not built).** `queue(kitchen)`, `estimate(draft)` and `ticket` replace the service times above. The line is then the people waiting to order plus the people waiting at the pass.
* **Queues-and-waiting (no spec yet).** It should take the ordered list, order point and entrance, and return places and motion, which turns the fallback line off. It owns reactions to the player cutting in.
* **Perception and encounters (built).** They supply who saw or heard an incident and who left the line.
* **Ambient-population-density (not built).** Density counts these visitors first and fills only what is left. Read the bubble tea spec's dining targets, half of places before 21:00 and nine tenths after, as a limit on seats, not as extra people.
* **Landmark register (built).** Read its status for places that close.

### Existing code that changes

* `src/crowd.ts` `find` gains one optional callback beside `pickup` and `cashier`, `customer(building, level, slot, type)`, which returns a resident number, or nothing to leave the slot empty. Without the callback the loop behaves as now.
* Other readers of `room.patrons` keep their input: `src/folding-seats.ts`, `src/sound.ts`, `src/service.ts`, perception's `population.ts` and `rooms.ts`, smoking, smart objects, the restaurant seating survey and inspection, and the night lighting pass, which already switches resident creation off. Seat blocking, perception and room sound must ask the same callback whether a slot is filled, so that an empty chair is free, silent and unseen. `src/room.ts` gives a chair either a patron or a Sit point, so add the Sit point when the callback leaves the slot empty. Worker slots never change.
* `src/connections.ts` `buy` gains the `taken` callback. `counterPaid`, prices, notices and the fine stay the same.
* `src/supply.ts` stays as it is. Residents order the wrap at Lazeez, which it does not ration, and leave the boxes to the lunch errand until Stock adopts the kitchen.

## Coverage

Build a catalogue from `campus.json` with `tools/things/customer-demand/catalogue.mjs`, one row per branch with key, name, families, Stock profile, position, floor area, guide count and evidence label. The extract now has 126 shops and 45 campus food outlets. An outlet has no outline, so give it 100 m², which is chosen.

Sort the names with this table. Ignore case and take the first row with a part that appears anywhere in the name. Slashes separate the parts. The rows serve both lunch and dinner, except hotpot.

| Kind | Parts of the name | Cents |
| --- | --- | ---: |
| Hotpot, dinner only | `hotpot/hot pot/shabu` | 2500 |
| Shawarma | `shawarm/shawerm/lazeez/kabob/tahini/aunty` | 1100 |
| Burrito | `burrito` | 1199 |
| Sub | `subway` | 1100 |
| Poke | `poke/rolltation` | 1400 |
| Pizza | `pizza` | 800 |
| Burger | `harvey/burger/bomber/smokehouse` | 1199 |
| Chicken | `rooster/popeyes/chicken/donkatsu/dairy` | 999 |
| Noodles | `noodle/bun/wok/stination/hakka/chongqing/onnuri` | 1499 |
| South Asian | `tandoori/rani/kismet/chaska/masala/naija/agha/sweet master` | 1200 |
| Vietnamese | `banh/phở/ipho` | 899 |
| Korean | `seoul/sowon/nuri/myung/chungchun/ye house/looba/bowl` | 1499 |
| Japanese and other | `ipotato/garden/shinwa/hou kee/momoya/asakusa/mizu/sushi/teriyaki` | 1699 |
| Diner | `diner/molly/williams/graduate` | 1299 |
| Campus plate | `food court/south side/mudie/revel/cafeteria/grebel/watson` | 1099 |

That gives 85 lunch places, 35 of them in the University Plaza strips between 210 and 440 m east and 160 and 345 m north of the origin. Coffee is a separate list, so Williams is in both: `starbucks/tim hortons/café/cafe/coffee/c&d/williams`, leaving out `cafeteria`. For goods, clothing is `boutique`, personal care is `pharmasave/salon/nails/skin/supplements` and recreation is `michaels/uniclaw/wireless`. Nothing in the extract sells furnishings, so that draw makes no trip yet. Four sellers carry groceries: T&T Supermarket (3,502 m²), Waterloo Central Supermarket (1,162 m²), Farah Foods (201 m²) and Temi's Afro Mart (144 m²). List every row that matches no family with a reason, such as a clinic.

Build `public/assets/things/customer-demand/shoppers.bin` at 16 bytes per person from `population.json` and every compiled walker route. A town resident's row holds household, band, age group, weekday role and day place. A walker's row holds the route's `tag`, its walk key as a 32-bit hash and the middle of its path. The current 2,493 people and 1,609 routes take 4,102 × 16 = 65,632 bytes, and 2,077 + 1,609 = 3,686 of them decide. Streaming adds and removes routes as the player moves, so never use the list of loaded walkers. Patrons exist only while their room is loaded and never decide. Draw a walker's band by habit from the town's household shares of 127, 214, 270, 123, 88 and 178 per 1,000.

I ran a prototype with patience, habit, wait memory and nine places for those 3,686 people over 20 weekdays from 1 October 2026. Over 26 seeds with the weekly limit, at least two people waited at the busiest Plaza counter at 12:15 on a median of 17 of the 20 days, range 14 to 20. The Plaza had 182 to 286 lunch visits a day. At 14:30 T&T held a median of 28 shoppers on a Sunday and 6 on a Tuesday over 40 seeds.

When Kitchener and the rest of Waterloo load, the same rules cover their shops and residents. At 440,500 people decide only for those within reach of a branch that is loaded or subscribed to, and keep quarter-hour counts for other branches.

## Art direction

This system draws nothing of its own. It adds no triangles, draw calls, textures or sounds, and only decides which residents stand where. Use the crowd's present models, clothes, level of detail and shadows, and add no props, markings or signs. Judge the result beside today's Lazeez room, with its three standing customers and nine diners. Nobody may stand in furniture, overlap another person, face a wall in line or appear while in view. The crowd's present cap bounds the cost, and this feature never raises it.

## Milestones

```json
[
  {"title":"Choose lunch and line up at the Plaza","goal":"Residents pick a lunch place from money, distance, price and habit, walk there, line up at the counter at 12:15, turn away from a long line and replace the authored customers in Plaza food rooms."},
  {"title":"Remember, recommend and avoid","goal":"Satisfaction, wait memory, usual places, friends' advice, ratings and trouble change later choices, so a robbed shop visibly loses customers and recovers over 28 days."},
  {"title":"Fill the grocery store, cafes and goods shops","goal":"Add groceries, coffee, dinner and goods with budgets, weekdays, companions and aisles, so T&T fills on Sunday afternoon and is quiet on a Tuesday."},
  {"title":"Cover the whole map and hand over to other systems","goal":"Catalogue every seller, connect the stock, hours, planner, order and review adapters with their fallbacks, and prove saves, skips, restarts, coverage and performance."}
]
```

## Acceptance checks

Milestone 1 delivers `node tools/things/customer-demand/check.mjs N OUT`, which runs the checks of milestone N and earlier and writes numbers and captures to OUT. It uses a loopback-only `walk.demandQA` with these controls: `reset(seed)`, `clock(instant)`, `sky(name)`, `person(id, fields)`, `force(id, purpose, draw)`, `arrive(id, branch, instant)`, `only(ids)` to silence all other occasions, `hold(ids)` to stop flight and ordinary routes, `disturb(event)`, `advance(instant)`, `eye(name)` and `trace()`. Each later milestone extends it. Wait on `walk.things.ready`, `room.ready` and `walk.streaming.drain()`, never on a frame count.

Common start: seed 12345, world seed 1, viewport 1152 × 720 at scale 1, Clear sky, frozen frame loop. "Tuesday" is 6 October 2026. Positions are metres east, up and south, and angles are radians. The recording camera is separate from the player's aim.

* **Pose Z, Lazeez.** Building 39606058, level 1, floor height 7.755. The player stands at (263.2, 7.755, −257.4) with yaw −0.3 and pitch 0.14. The wide camera is at (267.66, 10.25, −259.17), looks at (264, 8.7, −260.9) and has an 80 degree field of view. A second wide camera for the door side is at (259.6, 10.2, −255.5), looks at (266, 8.4, −260.2) and has the same field of view. The line rule gives these places from the till back: (266.20, −261.89), (265.48, −261.33), (264.69, −260.90), (263.90, −260.47), (263.11, −260.04), (262.32, −259.61), (261.53, −259.17), (260.74, −258.74) and (259.96, −258.31).
* **Pose T, Aunty's Kitchen.** Building 39606010, level 1. The player stands at (382.68852, 8.416, −245.32957) with yaw −1.29234 and pitch 0.14. The wide camera is at (379.820061, 11.052708, −244.094539), looks at (382.68852, 9.616, −245.32957) and has a 90 degree field of view.
* **Pose G, T&T.** Building 225058918, level 1. The player stands at (301.5, −0.613, 838.5) with yaw 2.25 and pitch 0.14. The wide camera is at (305.2, 2.45, 835.4), looks at (297, 0.3, 829.5) and has an 85 degree field of view.

1. Milestone 1, one choice. Use resident C01 in band 1 with 5,000 cents, no spending this week, no usual place and only these three branches: Kismet 39606014 at 600 m, Campus Pizza 39606032 at 150 m and Lazeez 39606058 at 300 m. Force the metres. Floor areas are 117.345, 84.325 and 230.412 m². Pulls are √(117.345 / 150) × 10 = 8.8448, √(84.325 / 150) = 0.7498 and √(230.412 / 150) × 10 = 12.3939. Prices 1200, 800 and 1100 are all below the 1250 target, so price is 1. Distances give 0.25, 0.7071 and 0.5. Expect weights 2.2112, 0.5302 and 6.1969, and cumulative shares 0.2474, 0.3067 and 1. Draws of 0.20, 0.30 and 0.31 choose Kismet, Campus Pizza and Lazeez. Close Lazeez and repeat 0.31. The total is 2.7414 and Kismet's share is 0.8066, so expect Kismet.
2. Milestone 1, money. Repeat check 1 with 1,000 cents. Quotes with 13% tax are 1356, 904 and 1243, so only Campus Pizza is left and every draw from 0 to 0.999 chooses it. With 900 cents expect no trip and no charge. With 5,000 cents and 1,700 already spent this week, the limit is max(1412, 1.5 × 1783) = 2,674. Totals would be 3056, 2604 and 2943, so again only Campus Pizza is left.
3. Milestone 1, the line at 12:15 from the player's camera, pose Z, Tuesday. Silence everyone else. Make the 12 residents Q00 to Q11 arrive at Lazeez from 12:05:00 at 30-second intervals, each with 15 minutes of patience. Service takes 120 s at one station. Force every stay draw to 0.99, so nobody sits. Arrival i at 12:05 + i / 2 minutes finds i − floor(i / 4) people there. Q09 finds 9 − 2 = 7, a 14-minute wait, and joins. Q10 finds 10 − 2 = 8, a 16-minute wait, and turns away. Q11 also finds 10 joined less 2 finished = 8 and turns away. Ten people join and start at 12:05, 12:07 and so on to 12:23. At 12:15:02, once the step-up has settled, expect Q05 being served, Q06 to Q09 waiting in order, five people gone and two turned away. The four waiting people stand on the second to fifth places listed for pose Z within 0.02 m, each facing the next place within 5 degrees, with no overlap and no contact with furniture. Look at the capture and confirm it reads as a line.
4. Milestone 1, the same instant from both wide cameras at pose Z. Confirm the whole line and the counter are in frame from the first and the door from the second, the door is clear, and the two Lazeez people used by the lunch errand are present. Show every other authored browsing or dining slot empty, because nobody else was sent.
5. Milestone 1, step-up. Continue check 3 from 12:14:58 to 12:15:03 at 60 steps a second. At 12:15:00 Q04 turns and Q05 starts. Expect Q05 to settle at 0.64 s, and Q06, Q07, Q08 and Q09 to start at 0.32, 0.64, 0.96 and 1.28 s and settle at 0.96, 1.28, 1.60 and 1.92 s, each within one step of 0.017 s. Foot travel and body travel match within 0.02 m. Repeat with the probe putting the player on Q06's next place at 12:15:00.30, with contact between the player and Q05 off, until 12:15:10. Q06 waits, the player is not moved, and Q06 advances within 1 s of the player leaving. Then buy a wrap with the usual key while the line stands. Expect the sale at once and nobody's place to change.
6. Milestone 1, edge cases. Repeat check 3 with the room unloaded until 12:15:02, then enter at pose Z. Expect the same five people in the same places on the first drawn frame, and the same event trace. Repeat, closing the shop at 12:15:00. The five remaining are served by 12:25:00 and nobody joins. Repeat with a navigation failure for Q08. That visit closes as unreachable and charges nothing. Q10 now finds 7 people and joins, so only Q11 turns away.
7. Milestone 1, five ordinary weekdays with no forced visits, at poses Z and T. Start fresh on Monday 5 October and run 11:20 to 13:30 each day to Friday. The 3,686 people give an expected 623.1 lunch occasions a day with a standard deviation of 22.7, so require 555 to 691 to pass the cutoff each day, three deviations either side. The weekly limit then refuses more each day, about 60 by Friday. Require at least 180 Plaza visits each day, and a Plaza counter with 2 or more people waiting at 12:15:00 on at least two of the five days. A prototype with the limit met that in 77 of 78 random worlds. Name the five busiest counters and print `explain` for one visitor at each. Then run Tuesday again with the player starting at T&T instead, and expect the same trips.
8. Milestone 2, advice and ratings. Use two equal branches A and B with weight 1 each and 1,000 draws of i / 1000. Expect 500 at each. Give the resident's partner a visit to A with satisfaction −0.5. A's weight is 0.75, its share is 0.75 / 1.75 = 0.428571, and 429 draws choose it. Give two close friends satisfying visits instead. The weight is 1.5, the share 0.6, and 600 draws choose it. Give the partner trust of −1 and expect 500. With a stand-in rating factor of 0.9 and no advice expect 0.9 / 1.9 = 0.473684, or 474.
9. Milestone 2, waits and habits. A wait of 5, 10, 15 and 40 minutes gives satisfaction of 0.5, 0, −0.5 and −0.5. With 10 minutes of patience and a last wait of 10 minutes, A has weight 0.5 and 334 of 1,000 draws choose it against B at 1. After 14 days and one millisecond it is 500 again. Make three satisfying visits to B without visiting A, the usual place. The usual place becomes B on the third and not on the second.
10. Milestone 2, robbery numbers. Rob A at 12:10 on Tuesday with one witness, one told partner and one member of the public, all reported. On Wednesday at 12:15 expect A's weight to be 0, 0.2 and 0.4, and 0, 167 and 286 of 1,000 draws to choose it, from 0.2 / 1.2 = 0.166667 and 0.4 / 1.4 = 0.285714. At 17.5 days the public weight is 1 − 0.6 × 0.5 = 0.7 and 0.7 / 1.7 = 0.411765 gives 412. At exactly 28 days expect 500 for all three. Before 06:00 on Wednesday the public weight is still 1. Repeat the same event ID and expect no change. Repeat as an unseen theft and expect 500 throughout.
11. Milestone 2, robbery in the room at pose Z, player and wide cameras. Start from check 3 at 12:12 and call `disturb` with a robbery that everyone in line sees. Send them off through the crowd's flight. Expect an empty line within 10 s, no purchase for anyone who had not finished, and satisfaction of −1. Then run ordinary lunches to 4 November with the same draws, with and without the robbery. Expect Lazeez to have at most 70% of its unrobbed visits from 7 to 14 October and at least 85% from 29 October to 4 November. Capture 12:15 on the day before and the day after, side by side.
12. Milestone 2, the theft that exists today. At the Lazeez order counter take a wrap without paying. Expect exactly one new shoplifting receipt with its fine unchanged, one `taken` call naming branch 39606058, and a weight of 1 − 0.4 = 0.6 for each witness on the receipt and 1 for everyone else. With no witnesses expect no change for anyone. Remove the feature and expect the same receipt, notice and fine.
13. Milestone 3, T&T on a Sunday, 4 October 2026 at 14:30, pose G, player and wide cameras. Run ordinary occasions from 08:50. Require 15 to 45 shoppers in the visit record. At most 34 have bodies, because the 9 workers count toward the cap of 43. Run Tuesday 6 October to 14:30 from the same pose and require at most 60% of Sunday's number. Shoppers stand or walk in aisles, none inside a fixture, and no till lane has more than two people waiting.
14. Milestone 3, budgets and rates. Over 1,000 stratified eligibility draws the band 0 and band 5 lunch cutoffs accept 134 and 215, coffee accepts 118 and goods 191. A household of one, two and three accepts 400, 800 and 1,000 grocery occasions. The cumulative weekday cuts give 230 Sundays and 90 Mondays in 1,000. Arrival draws of 0 give 10:00 for a Sunday grocery trip and draws of 0.45 give its 14:30 peak, because (870 − 600) / (1200 − 600) = 0.45. Simulate four weeks of the town and require no person above their weekly limit.
15. Milestone 3, edge cases. Close T&T at 14:00 on the Sunday for an emergency. Nobody new arrives, people on the way choose again, and the other grocers gain them. Sell out the last suitable line at a two-item branch and expect the next person to take the other item or turn away, with no charge for the missing one. On Thanksgiving, 12 October, expect T&T closed and no grocery trips. Set a storm and expect zero coffee and goods trips, and grocery distance multiplied by 2.5.
16. Milestone 4, coverage. Run the catalogue audit and compare it with the map. All 126 shops and 45 food outlets appear once, either with a family or with a reason. Report counts per family, and require 85 lunch places with the present extract or an explained difference. Then attach stand-ins for Stock, hours, the planner, food orders, queues-and-waiting and reviews one at a time and remove them again. Each replaces its fallback, no trip is counted twice, and the fallback returns. List any owner not built yet instead of failing.
17. Milestone 4, saves and time. Save at 12:14:30 during check 3, reload, and run to 12:25. Compare the events with an uninterrupted run. Skip from 11:30 to 13:30 in one step and compare again. Stop and restart the feature at 12:15 and compare again. Each comparison has zero differences. Return an old route and an old sale after the restart and expect no effect apart from one refund. Fail setup at each step in turn and expect the authored customers back. Use a damaged and a newer record and expect default behaviour and untouched bytes. Fill 4,001 people with four visits each and expect 4,000 kept in at most 300,000 characters. Reload and expect the same weekly summaries and progress toward a new usual branch.
18. Milestone 4, performance on Ralph at pose Z at 12:15 with check 3's line and at pose G on Sunday, player and wide cameras. Use the budget meter with `registerCost`, `scope` and `bind`, and the live frame loop. Compare 120 s with the feature against 120 s with the same bodies placed by a recorded trace. Feature work stays at or below 0.3 ms median and 1 ms at the 95th percentile per frame. Planning never takes more than 1 ms in a frame and has the next day ready within 60 s of the slice starting. My Node prototype took up to 160 ms to plan and run one lunch for all 3,686 people on a busy machine, so the day has to be planned in slices. Triangles and draw calls match the recorded trace exactly. Add 440,500 compact people with no nearby branch and expect no increase in idle work beyond 0.05 ms.

## Out of scope

* Motion, gaze, phone checking and reactions inside a line belong to queues-and-waiting. Carts, browsing and baskets belong to shopping-behaviour.
* Prescription visits belong to pharmacy-interiors, which has its own daily count. Demand sends people there only for ordinary goods.
* Prices, stock, sales and refunds belong to shop-stock-and-assortment and economy, opening hours and workers to business-hours-and-staffing, and cooking, tickets and the pass to food-service-orders.
* Rating arithmetic and written reviews belong to reviews-and-ratings, and the player's standing with staff to reputation-and-gossip.
* Holding up a shop belongs to crime-store-robbery, and taking goods to shoplifting-and-loss-prevention.
* Income, leases, openings and closures belong to player-owned-business and business-lifecycle, and delivery to online-orders.
* The player has no needs or budget, and nothing here tells them where to eat.
