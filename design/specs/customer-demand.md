# Where residents shop and eat

## Summary

Every resident aged 15 or over decides for themselves when to buy lunch, dinner, coffee, groceries and goods, and where. Each decision weighs need, money left this week, habit, distance, price, ratings, what friends said, the last wait and any trouble at the shop. The decisions become real visits by named residents, so two to six people wait at the busiest University Plaza lunch counter at 12:15 on nearly every weekday, and about 25 shoppers fill T&T Supermarket at 14:30 on a Sunday against about three on a Tuesday. A shop the player robs loses about half its lunch visits in the first week and wins them back over four weeks. The player never sees a score or a menu for any of this. They see who is in the shop.

## References

I checked these sources on 31 December 2026. Items marked "read" were opened and the quoted figure was read in the source itself.

* [Survey of Household Spending 2023, Statistics Canada](https://www150.statcan.gc.ca/n1/daily-quotidien/260918/dq260918a-eng.htm), revised release of 18 September 2026, tables 11-10-0222-01 and 11-10-0223-01, read. Ontario households spent an average of $3,321 on restaurant meals, $366 on restaurant snacks and drinks, $7,974 on food from stores, $3,086 on clothing, $3,449 on furnishings, $1,714 on personal care and $5,153 on recreation. By income quintile from lowest to highest, restaurant spending was $1,920, $2,789, $3,113, $4,067 and $6,529. Take every budget and every goods share below from these rows.
* [Time use in Ontario, used by the daily routine planner](daily-routine-planner.md). On an average day 26.3% of people aged 15 and over shop. Keep the sum of grocery and goods trips at this rate.
* [How Bad Is Crime for Business?](https://cheps.sdsu.edu/_resources/docs/working-papers/cheps-working-paper-crime-and-business.pdf), Hao Fe and Viviane Sanfelice, December 2020, read. Food and entertainment venues had a mean of 315.49 visits a month with a standard deviation of 805.47. One standard deviation more property crime nearby cut the following month's visits by 37.63, about 12%. Take the month-long length of the effect and the wide spread between places.
* [Multi-Facility Location Models Incorporating Multipurpose Shopping Trips](https://arxiv.org/pdf/2402.07765), Kalczynski, Drezner and O'Kelly, 12 February 2024, read. It reports an earlier finding by Drezner (2006) that an exponential curve fits real shopping centre visits against distance better than a power curve, and says the rate depends on the type of shop. Take the curve's shape. The rates below are chosen.
* [Wait lines and perceived popularity, Penn State](https://www.psu.edu/news/health-and-human-development/story/wait-lines-may-boost-perceived-popularity-restaurant-brands/), 24 April 2024, read. In a survey of 269 people a wait of up to 15 minutes still helped a restaurant's image, and the benefit then declined. Take 15 minutes as the most patient resident's limit.
* [Sunday is no longer the busiest grocery day during COVID-19, Circana](https://circana.com/post/sunday-no-longer-busiest-shopping-day), 1 January 2021, read. It states that Sunday had been the busiest grocery day for years, with Saturday second and Friday third. Take the order of days. No source I could open gives an hourly curve for a Sunday in Waterloo, so the afternoon peak is chosen to match the request.
* Three visitor guides to the Plaza, all read: [a UW mathematician's dining guide](https://www.math.uwaterloo.ca/~m2branna/dining-guide.pdf), created 6 July 2024, [the Fulkerson 100 conference list](https://math.uwaterloo.ca/~fulkerso/fulkerson100-localinfo-restaurants.pdf), created 17 July 2024, and [the 2019 colouring workshop list](https://www.math.uwaterloo.ca/~mdelcour/Watercolor2019/RestaurantList.pdf), created 20 September 2019. The first says Gol's Lanzhou Noodles is "likely to have a line-up" and does not open on Monday. Take the number of guides naming each place as the only public popularity evidence found. They were written for visitors, so label the result inferred.
* [Fast Food Simulator, customer line](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2916430/extras/f4d6d07475d5054f17ad75656155b59b.mp4), Steam clip modified 1 August 2025, 12.5 frames a second, 85 frames. Counting from frame 0, the next customer is still on frame 38, first moves on 39 (00:03.12) and is settled at the counter on 47 (00:03.76), which is (47 − 39) / 12.5 = 0.64 s. The second customer first moves on 43 (00:03.44), which is (43 − 39) / 12.5 = 0.32 s later, and is settled on 52 (00:04.16). The served customer has begun turning away on 41 (00:03.28). Take the step-up and the ripple down the line.
* [Resident spec](resident-model.md), [stock spec](shop-stock-and-assortment.md), [hours spec](business-hours-and-staffing.md), [reviews spec](reviews-and-ratings.md), [routine planner spec](daily-routine-planner.md) and [food orders spec](food-service-orders.md). Use their names and rules as written. Of these only the resident model is in the source today.

## Player experience

At 12:15 on a Tuesday I walk into Lazeez. Several people stand in a line that starts at the till and runs back along the front of the counter. Each faces the person ahead. When the person at the front takes their food and turns, the next one steps up, then the one behind, and the movement ripples to the back. Somebody opens the door, looks at the line and goes next door instead. At 15:00 the same counter has one customer or none.

On Sunday afternoon the aisles at T&T have shoppers in them, some in pairs, and the tills are busy. On Tuesday at the same hour I can hear my own footsteps. If I come back at night the shop is empty because it is closed.

If I rob Lazeez at lunch, people who saw it leave the line. The next day at 12:15 the line is gone or much shorter while the counter two doors down is busier. Over the following weeks the regulars return. Someone who watched me do it stays away longer than someone who heard about it.

A good version passes three tests. The people are the same people I meet elsewhere, so the one I greeted on Ring Road is the one holding a wrap. The differences between shops have reasons I can work out, such as price, distance or a friend's bad lunch. Turning the camera away or walking round the block changes nothing about who is in line. A bad version shows the same three figures at every counter all day, fills a shop the moment I look at it, sends everyone out at exactly noon, or keeps a robbed shop busy.

I can buy from the counter exactly as today, with the same key, the same reach and no added wait. I do not have to join the line. What people think of a player who cuts in belongs to queues-and-waiting. There is no new control, marker, meter or sound.

## Behaviour and numbers

### Terms and time

Use Toronto civil time through the game clock, whole UTC milliseconds for instants, whole cents for money and metres for distance. The game runs at real speed, so one game minute is 60 real seconds. Intervals include their start and exclude their end.

A **branch** is one seller at one address, keyed as Stock keys it, which is the building or unit ID in `public/assets/campus.json` for every current shop. A **family** is lunch, dinner, coffee, groceries or goods. An **occasion** is one person, or one household for groceries, with one local date and one family. Each occasion yields at most one trip.

Draw every random number as the first value of `geo.random` seeded with the resident model's `seed` over `JSON.stringify([worldSeed, key, date, family, 0, purpose])`, as the planner does. Use the literal "habit" in place of the date for a lasting trait. Use a world seed of 1 when the save has none. A retry never draws again. `tri(u; a, m, b)` is the triangular distribution's inverse. With c = (m − a) / (b − a) it returns a + √(u(b − a)(m − a)) when u < c, and b − √((1 − u)(b − a)(b − m)) otherwise. It returns a at u = 0 and approaches b as u approaches 1.

### Who decides, and how often

A person qualifies when they are 15 or over, alive, present, out of custody, and free for the occasion. The routine planner owns "free" when it is attached. Until then use the resident's current activity and shift, and treat a person on shift as free for lunch only, because a worker gets a lunch break. Children under 15 come along with an adult and never choose.

The chance of eating out comes from money. The town has six income bands and the survey has five quintiles. Rank the 1,000 town households by band and read each band's position against quintile edges at 200, 400, 600 and 800. Bands 0 to 5 hold 127, 214, 270, 123, 88 and 178 households. Band 1, for example, covers ranks 127 to 341, so its average is (73 × 1,920 + 141 × 2,789) / 214 = $2,492.57. The household-weighted mean of all six bands is $3,683.60, the same as the plain mean of the five quintiles.

| Band | Restaurant cents per household per week | Mean household | Allowance per person per week | Plate target in cents | Weekday lunch cutoff | Other meal cutoff |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 3692 | 2.35 | 1571 | 1100 | 152 | 56 |
| 1 | 4793 | 2.38 | 2014 | 1250 | 171 | 63 |
| 2 | 5925 | 2.50 | 2370 | 1400 | 180 | 67 |
| 3 | 7821 | 2.63 | 2974 | 1600 | 197 | 73 |
| 4 | 9005 | 2.59 | 3477 | 1800 | 205 | 76 |
| 5 | 12556 | 2.57 | 4886 | 2200 | 236 | 87 |

The plate targets are chosen to span the Plaza's real lunch prices. A cutoff is out of 1,000. An occasion goes ahead when `floor(1000 × draw(eligibility))` is strictly below it. The allowance divided by the plate target with 13% tax gives meals per week, from 1571 / 1243 = 1.26 in band 0 to 4886 / 2486 = 1.97 in band 5. Spend 60% of those meals on the five weekday lunches and 40% on the other nine slots, which are seven dinners and two weekend lunches. Band 0 therefore gets 1.264 × 0.60 / 5 = 0.152 per weekday lunch and 1.264 × 0.40 / 9 = 0.056 per other slot, and 5 × 0.152 + 9 × 0.056 returns 1.264. The 60% is chosen because the registered town is small and lives beside the Plaza, where lunch is the visible rush. When population-synthesis reports its full baseline of 378,321 residents, use 30% and 70%. That halves the lunch column and multiplies the other column by 1.75, and the meals per week stay the same.

* **Coffee** has one occasion per person per day with a cutoff of 118. The survey's $366 per household is $0.40 per person per day, and a 300-cent coffee with tax is 339 cents, so 40.3 / 339 = 0.119.
* **Groceries** have one weekly occasion per household on its own weekday. Take the weekday once from a habit draw with cumulative cuts for Sunday 230, Monday 320, Tuesday 420, Wednesday 530, Thursday 650, Friday 800 and Saturday 1000. The order follows Circana and the sizes are chosen. The cutoff is 400 × members, capped at 1,000, so one person shops 0.4 times a week and a household of three or more shops weekly. A walker without a household counts as a household of one. The shopper is the free adult aged 18 or over with the fewest scheduled minutes that day, then the lowest resident key. A second free member comes along when a separate draw is below 0.4. Both numbers are chosen. In the current town this gives 1,046.5 person-trips a week, or 72.0 per 1,000 adults a day.
* **Goods** have one occasion per person per day with a cutoff of 263 − 72 = 191, so shopping of both kinds matches the Ontario figure of 263. Choose the type with one draw over clothing 230, furnishing 257, personal care 128 and recreation 385, which are the four survey rows divided by their sum of $13,402. A known need overrides that draw. A missing or broken possession, a household chore, or an unmet item Stock recorded for that person names the type and the item, and counts as today's occasion.

Need moves a meal as well. When hunger has reached 270 of its 360 points, the meal occasion for the current window goes ahead regardless of its cutoff if the person has no food at home or in hand, and the household allowance still limits where they can go. Hunger below 270 adds nothing. Without a pantry owner assume there is food at home, so this rule stays quiet rather than sending the whole town out.

Draw the intended arrival with `tri` in civil minutes. All five shapes are chosen. Lunch is narrow so the line peaks at 12:15, and 20 / 75 = 26.7% of arrivals come before 12:05.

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

Make the decision at the time the person would have to leave for the nearest candidate, and no earlier. List the branches that serve the family in ascending branch key. Give each one a weight that is the product of the factors below. Divide by the sum, walk the list in order, and take the first branch whose cumulative share is strictly greater than the one choice draw. The last positive entry absorbs rounding. If no weight is positive there is no trip. This is the same selection rule as `choose` in the reviews spec. When that provider is attached, pass it the base weights without the rating factor and use its answer.

A branch is excluded, with weight 0, when any of these is true at the intended arrival: it is closed or not accepting customers, it has nothing the person can buy, its cheapest suitable quote exceeds their spendable money or weekly limit, it is beyond the reach in the table, no permitted route exists, the person is barred or under age for it, or the person is avoiding it completely. No later factor can revive it.

* **Pull** is how much trade a place of its size and name attracts. For meals it is `clamp(√(floor area / 150), 0.6, 2) × (1 + 3g)`, where g is the number of the three guides that name the place. Count Gol's Lanzhou Noodle as 3 because its guide reports a line, and Lazeez as 3, chosen because the game's existing lunch errand already makes it the Plaza's lunch counter. The result runs from 0.6 to 20. For groceries use `clamp(floor area / 1000, 0.2, 4)`. For coffee and goods use the meal size term alone. A dated visit count for a branch, once anyone publishes one, replaces g.
* **Price** is `min(1, (target / price)²)`. Target is the plate target for meals and the median suitable quote for other families. At or below target the factor is 1, at twice the target it is 0.25, and it approaches 0 for very high prices without reaching it.
* **Distance** is `2^(−m / h)`, where m is the route length in metres and h is the half distance. Use navigation's quote when it is ready and 1.5 times the straight line before that. I ran the game's route search on 147 trips of 60 to 1,150 m from walker routes to Plaza doors, and the median route was 1.50 times the straight line. The 11 trips under 300 m had a median of 2.6, so replace the estimate as soon as the quote arrives. Start from the person's confirmed position, then their current destination, then their day place. Precipitation multiplies m by 1.5 and a storm by 2.5, both chosen so that people choose somewhere closer in bad weather.

| Family | Half distance | Reach |
| --- | ---: | ---: |
| Lunch | 300 m | 1,500 m |
| Dinner | 800 m | 5,000 m |
| Coffee | 200 m | 800 m |
| Groceries | 1,000 m | 5,000 m |
| Goods | 1,500 m | 6,000 m |

* **Habit** is 3 for the person's usual branch in that family and 1 for every other. Draw the usual branch once with a habit draw over the same weights without habit, rating, advice, wait or trouble. Move it when another branch has given three satisfying visits since the last visit to the usual one. Clear it after two unsatisfying visits in a row to the usual one.
* **Rating** is the factor from reviews-and-ratings, bounded 0.5 to 1.5. It is 1 without that provider.
* **Advice** is `clamp(1 + 0.25 × Σ(tie × remark), 0.5, 1.5)`. Use the latest remark from each adviser about this branch in the last 14 days. A remark is +1 for satisfaction of 0.25 or more, −1 for −0.25 or less, and 0 between. Tie is 1 for a partner, housemate, parent, child or close friend, 0.75 for a friend and 0.5 for another person they have met with trust of 0 or more. Negative trust gives 0. One unhappy partner gives 0.75 and two happy close friends give the cap of 1.5.
* **Wait memory** is `1 − 0.5 × min(1, last wait / patience)` for 14 days after the person's last visit, multiplied by 0.5 more if that visit was unsatisfying. It runs from 1 down to 0.25. Patience is 5 + 10 × habit draw minutes, from 5 up to just under 15.
* **Trouble** is described under "After a robbery". It runs from 0 to 1.

The weekly limit keeps the town inside its budget. A person's meals in one ISO week, with the new quote and its tax, may not exceed the larger of one plate target with tax and 1.5 times their allowance. Band 0 gets max(1243, 2357) = 2,357 cents, which buys one plate at target and refuses a second at 2,486. Band 5 gets 7,329. Groceries use the household's $7,974-based store budget in the same way, scaled by band with the survey's store rows of $5,098, $6,475, $7,605, $9,836 and $10,837.

Until Stock can quote, use these prices before tax, taken from Stock's own minimum profiles: shawarma wrap 1100, burrito 1199, sub 1100, two pizza slices 800, burger with fries 1199, chicken sandwich 999, beef noodles 1499, biryani 1200, Vietnamese sandwich 899, bibimbap 1499, bento 1699, omelette 1299 and coffee 300. A poke bowl at 1400 and a campus food court plate at 1099 are chosen to match Stock's rice box and deli sandwich. Hotpot restaurants are dinner only, because a shared pot does not fit a lunch break.

### Where people start from

Use the real position of anyone with a body and the real destination of anyone with a plan. A registered walker's `x` and `z` stay at 0 until the player comes near, so read a walker who is not being shown from the middle of their route's `path`. Only p0001 to p0004 have mapped homes today, and 998 of the 1,000 households have none. For the rest pick a **day place** once by habit draw, weighted by footprint area times storeys. People who are at work, school or university at noon draw from the 290 current campus, office, school and commercial blocks. Everyone else, and every household for groceries, draws from the 1,178 current homes and apartment blocks. This place is a starting point for distance only. Never write it to the resident as a home, and drop it as soon as population-synthesis or the planner supplies a real one.

### Going there, lining up and being served

Leave early enough to arrive at the drawn time, using the route duration. A resident with a body walks through navigation's `guide`. A resident without one is moved by the visit record alone and gets a body only under the rules in "Bodies".

On arrival look at the line. Expected wait is `people ahead × service time / stations`, counting the person being served as a full service, because an arriving customer cannot tell how far along the order is. If that exceeds the person's patience, or there is no free standing place, they turn away. They choose again with the same draw, this branch excluded, starting from this door. After a third refusal they go without, and the planner gets the time back. At a 120-second counter the most patient person joins behind 7 people (14 minutes) and refuses 8 (16 minutes), and the least patient joins behind 2 (4 minutes) and refuses 3 (6 minutes). So a one-station line never grows past 8 people including the one being served, unless an owner changes the service time.

Serve in arrival order, with ties by resident key. Until food-service-orders and shop-service-flow supply their own times, one order holds a station for:

| Counter | Seconds | Stations |
| --- | ---: | --- |
| Shawarma, burrito, sub or poke built in front of the customer | 120 | One per order counter |
| Every other food or coffee counter | 60 | One per order counter |
| Grocery till | 150 | One per staffed till |
| Goods till | 90 | One per staffed till |

The 120 is the food orders spec's 4-minute wrap shared by the two workers who stand behind each current shawarma counter. The others are chosen. Grocery shoppers first spend 35 minutes in the aisles and goods shoppers 20, both chosen. Diners who stay take a seat for the planner's 25 to 30 minutes. Stay when a seat is free and a draw is below 0.45, chosen so that takeaway leads at lunch.

A person who has waited five minutes past their patience gives up and leaves. When a shop closes, people already in line are served and nobody joins. When Stock reports the wanted line sold out, each waiting person takes another suitable line at the same branch, or turns away as above.

Satisfaction after a visit is `0.5 − clamp((wait minutes − 5) / 10, 0, 1)`, minus 0.5 if something promised was missing, plus any food or service quality in −0.5 to 0.5 that its owner supplies, clamped to −1 and 1. A wait of 5 minutes or less gives 0.5, 10 gives 0, and 15 or more gives −0.5. A visit interrupted by a robbery gives −1. Everywhere in this spec a satisfying visit is one at 0 or above and an unsatisfying one is below 0.

### The line in the room

Until queues-and-waiting takes over, place the line like this. The first place is the order point. Put the next ones 0.9 m apart, which is the spacing in the food orders spec, in a straight row along one of the room's wall directions. Try both directions both ways, and try standing the row 0 to 0.6 m out from the order point in steps of 0.15 m, because most order points sit too close to the counter for a body. Where a row is blocked, step 0.9 m sideways and double back. Also try the walkable route from the order point to the entrance. Keep the layout with the most places, then the longest first row, then the smallest step out, with the entrance route last.

The order point is always accepted. Accept any other place only if all of these hold. `physics.blocked(x, y + 0.2, z, 0.3)` is false there. It is inside the shop's own footprint and can be walked to from the order point without using a door, or a row can step through a wall. It is at least 0.9 m from every earlier place, and at least 1.5 m from a door. Stop at 9 places per counter.

I ran this on the 47 Plaza rooms that have an order point, using the game's own room and collision code. It gave 9 places in 44 of them, 8 at The Alley, 6 at Slap Burgers and 2 at Harvey's. Following the route to the door alone is not enough. It gives 4 places at Lazeez, where the door is 4.2 m from the till. A room with a rope line, such as T&T, uses one line for all tills. A place occupied by the player or by an authored figure is skipped, not taken.

People stand facing the next place ahead. On a hand-over, the person in front turns and leaves, and the first in line starts forward at the same moment, taking 0.64 s over 0.9 m. Each person behind starts 0.32 s after the one ahead. With four people waiting the last settles at 3 × 0.32 + 0.64 = 1.60 s. Ease the position with a smoothstep over the 0.64 s, and advance the walking phase by distance so feet do not slide. If someone ahead leaves mid-line, those behind close up by the same rule. If the player stands in the way, the person waits and tries again each tick, and nobody pushes the player. Bodies stay solid to the player under `Crowd.separateContacts`, which stops the player at 0.69 m and does not move the resident.

### Bodies

The visit record is the truth and a body is only its picture. Give a visit a body when its room or the street outside is loaded.

* If the resident already has a body nearby, such as a walker on a route, take that one over through `crowd.guidance` and give it back to its route afterwards with navigation's `rejoin`.
* Otherwise reserve a number from 4,000,000,000,000 upward and bind it with the resident model's `alias`. That is above the highest patron number the crowd can build from a current building ID, and is a safe integer.
* Bring a new body in only where the player cannot see it start: outside the camera view, or behind a wall or closed door, and at least 30 m away in the open. It then walks in. When a room first loads, place everyone who is already inside at their recorded place before the first frame is drawn.
* When the player leaves, remove the bodies and keep the records. Coming back shows the result of the time between.

The crowd draws at most 43 people on desktop and 26 on a phone, and the player's crowd setting can hold either to 12, 26 or 43. Rank people in line above people browsing, so a full room drops distant shoppers first and a line of 8 still fits the smallest setting. A person over the cap still holds their place and their turn.

Replace the authored customers, or a robbed shop would still look busy. In every shop room that has a branch, demand fills the `browse`, `standing`, `talk`, `seated` and `dining` slots with real visitors and leaves the others empty. Workers stay with their current owners. Two authored people keep their places: Lazeez's cook 5901510843 and the lunch customer 5901510846 whom `src/supply.ts` uses. The line skips that customer's spot while the lunch errand needs them.

### After a robbery

Trouble lowers a shop's weight for the people who know about it. `trouble = 1 − min(1, Σ severity × knowledge × fade(age))` over the incidents that person knows of at that branch.

* Severity is 1 for a robbery, 0.7 for an assault inside the shop and 0.4 for a theft someone saw. An unseen theft is 0.
* Knowledge is 1 for a person who saw or heard it, 0.8 for someone a witness they have a tie with has told, and 0.6 for everyone else from 06:00 the next morning. That last group applies to robberies only, and only if someone reported it. A theft stays with its witnesses and the people they tell.
* A tie tells at their next meeting, or at 18:00 that day for someone in the same household.
* Fade is 1 for the first 7 days and then falls in a straight line to 0 at 28 days. At 17.5 days it is 0.5.

All of these are chosen. The witness factor is 0 for the first week, so a witness does not go at all. The public factor is 0.4 in that week. I ran these rules over 30 weekdays of the current town with a robbery at Lazeez before lunch on day 6. Lunch visits in the following weeks were 52%, 62%, 84% and 96% of the same weeks without a robbery, and then level. That is deeper than the 12% in the crime study, because the study averages mostly outdoor incidents and this one happened at the counter, and because the player has to be able to see it.

The moment itself belongs to others. When `crowd.flee` or an encounter takes someone in line, drop them from the line at once and let the others close up. Their visit ends with no purchase. Police, wanted level and staff behaviour stay with their owners. This system adds no second report and no second shop closure.

Nothing in the game can rob a till yet. The player can take food without paying, and `Connections.buy` then records a shoplifting incident that has no shop on it. Add an optional callback there, `taken(receipt, point)`, called once after the incident is stored, and use the action point to find the branch. Witnesses come from the receipt. The full robbery arrives with crime-store-robbery through `disturb`.

### One lunch from start to finish

1. At decision time the occasion is drawn, candidates are weighed and one branch is chosen. `chosen` is published. Nothing is charged and nobody else can rely on the visit.
2. At departure the person is free, the shop's hours and stock are checked again with the same draw, and the planner slot is taken. `departed` is published.
3. Crossing the door publishes `arrived`. They look at the line and either `joined` or `turned-away` follows.
4. When a station frees, the front person steps up in 0.64 s and `serving` is published when they are in reach of the order point.
5. At the end of the service time Stock's `checkout` or the food order's receipt decides. Only a committed sale publishes `bought`, and only then do money, goods and satisfaction change. Without Stock the visit completes as `served` with no money moved, no goods created and hunger relieved through the resident model's `relief`.
6. They sit or leave. `left` closes the visit with its reason and satisfaction, and remarks become available to the people they meet.

A cancel before step 5 leaves no charge. A late answer from Stock for a closed visit is refunded through Stock and never reopens the visit. Two events at one instant run in this order: closings, leavings, service ends, hand-overs, then arrivals by resident key.

## States and edge cases

A visit is `chosen`, `travelling`, `in-line`, `serving`, `browsing`, `seated` or `closed`. Closed visits carry one reason: bought, served, turned-away, gave-up, shop-closed, sold-out, frightened, called-away or unreachable. A closed visit never reopens.

* **Shop closes or loses its staff.** Nobody new is sent. People travelling choose again from where they are, with the same draw. People in line follow the closing rule above, or leave at once if the hours owner says the shop has closed for an emergency.
* **Player buys or steals in front of the line.** The existing counter action works unchanged. The station stays with the resident it was serving.
* **Player blocks the whole line.** A person who cannot reach the counter for 20 seconds, chosen to outlast a passing player, is served from where they stand if they are within 2.47 m, the reach of today's counters. Otherwise they keep waiting under the patience rule.
* **Resident is hit, arrested, called to work or dies.** The visit closes as called-away or frightened. Their place closes up.
* **Time skip.** Run the same events in order through the skipped time. For a skip longer than 28 days run only the last 28, because no memory in this system lasts longer. Show no catch-up motion. A skip gives the same records as playing through.
* **Clock change.** Civil minutes resolve through the game clock. A time that does not exist moves to the first valid instant, and a repeated time uses its first occurrence.
* **Weather and season.** Weather changes distance as above. Stock owns the extra battery and shovel visits before a storm. In a storm skip coffee and goods occasions, chosen because people stay in. Holidays follow the published hours.
* **Night.** With no open branch at the drawn time, move the arrival to the nearest open instant inside the same window, later before earlier. With none, skip the occasion.
* **Route quote never arrives.** Wait at most 2 seconds, which is chosen, then abort it through the signal `quote` accepts and use the straight-line estimate.
* **Page not loaded.** Decisions use the compact shopper table, never a resident page. Load a page only when a visit needs a body. If that fails, keep the record, show no body and retry after 5 seconds.

**Saving.** Keep one record under the feature's own key with version 1. It holds the world seed, event serials, incidents younger than 28 days, open visits, this week's spending, and for each person who differs from their drawn defaults the usual branch and up to four recent visits. Everything else is recomputed from draws. Cap it at 4,000 people and 128 kB, dropping whoever's latest visit is oldest. They fall back to their drawn habits. A missing record starts from defaults. An unreadable or newer record leaves the saved bytes alone, runs from defaults and does not write.

**Starting and stopping.** Setup registers branches, then people, then the crowd hooks. If any step fails, undo the earlier ones in reverse order and leave the authored customers in place, so the game looks as it does today. Stopping removes the demand bodies, returns borrowed walkers, restores the authored customers and unsubscribes. Starting again rebuilds the same day from the record and the draws. Give each start a generation number and ignore any route, page, quote or sale that returns with an older one, apart from the refund above.

## Interfaces

Put the code in `src/things/customer-demand/` and the tools in `tools/things/customer-demand/`. The feature ID is `customer-demand`. It requires `game-clock`, `resident-model`, `relationships`, `navigation`, `world-streaming` and `save-state`, and reads the rest when present.

### What it provides

* `visits(branch, from, until)` returns visit rows: encounter ID, person, branch, family, state, reason, instants for each step, companions, wait, order, total and satisfaction.
* `line(branch)` returns the stations, the people in order with their places, free places and the expected wait for a new arrival.
* `forecast(branch, from, until, changes?)` returns expected visits, sales and turned-away customers per quarter hour. `changes` may hold proposed prices, hours or service time. It reads draws and writes nothing.
* `summary(branch, week)` returns visits, sales cents, units, turned-away customers and mean wait for one ISO week. Keep 104 weeks per branch.
* `explain(encounter)` returns every candidate with its factors, for tests and for dialogue that answers "why here?".
* `disturb({id, branch, kind, instant, reported, witnesses})` records trouble once per ID.
* `surge({id, families, branches, from, until, factor})` multiplies cutoffs or pull between 0 and 5 for a dated period. `withdraw(id)` removes it.
* `subscribe(filter, fn)` delivers events with producer `customer-demand`, a serial, the encounter, person, branch, role, instant, outcome, order and authorised observations. `audit()` returns the coverage counts.

These serve the items that depend on this one:

* **reviews-and-ratings** gets the visit events in the shape its spec lists, and supplies `aggregate`, `factor` and `choose`. Its 12:15 fallback trip turns off when this feature attaches. Demand owns robbery avoidance and personal advice, and reviews owns the rating factor. Each is applied once.
* **player-owned-business** uses `forecast` to show what a new price would do, `visits` and `summary` for the day's trade. Prices and opening times still change through Stock and the hours owner.
* **business-lifecycle** uses `summary` for months of income, `surge` for an opening crowd of up to 3 times normal pull for 14 days, both chosen, and the hours owner for the closure.
* **shopping-behaviour** takes over what happens between `arrived` and the till, including carts, browsing and baskets. It returns the dwell time and basket. It uses `surge` for Boxing Day and back-to-school.

### What it uses

* **Resident model (built).** `get`, `household`, `needs`, `edge`, `current`, `alias`, `loadIdentity`, `subscribe` and `commit`. Write `activity`, `relief`, `observation` and `fact` changes under this producer. Use `relationships` for the friend and close friend levels.
* **Stock (not built).** `opportunities`, `find`, `quote`, `checkout` and `subscribe`. Accept each opportunity Stock offers and answer with this system's visits for that branch and interval. Stock's spec says an accepted schedule replaces its fallback visits but names no function, so request `acceptSchedule(branch, from, until, visits, revision)` from Stock, where an empty list means zero visits. Without it, publish the schedule through `subscribe` and make no sales.
* **Hours (not built).** `status(service, instant)` and `windows`. Until then food is open 11:00 to 22:00, cafés 07:00 to 21:00, groceries 09:00 to 21:00 and goods 10:00 to 20:00, chosen as ordinary local hours. Aunty's uses its published 11:00 to 03:00 and keeps the biryani till closure from `shifts.ts`. Gol's Lanzhou Noodle is closed on Mondays.
* **Routine planner (not built).** Register as a provider of meal and shopping candidates with the window, preferred time and minimum stay. These replace the planner's own shopping draw, which would otherwise count twice. The planner decides whether the trip fits the person's day.
* **Food orders (not built).** `queue(kitchen)`, `estimate(draft)` and `ticket` replace the service times above. The line is then the people waiting to order plus the people waiting at the pass.
* **Queues-and-waiting (no spec yet).** It should take the ordered list, the order point and the entrance, and return places and motion. Then the fallback line turns off. It owns reactions to the player cutting in.
* **Perception, encounters and reputation-and-gossip (built).** Perception supplies who saw or heard an incident. Gossip carries what staff think of the player. This feature only keeps where customers will not shop.
* **Ambient-population-density (not built).** Demand's visits are real scheduled people, so density counts them first and fills only what is left. The bubble tea spec's dining targets, half of places before 21:00 and nine tenths after, are read as a limit on seats, not as extra people.
* **Landmark register (built).** Read its status and zones for places that close or refuse late arrivals.

### Existing code that changes

* `src/crowd.ts` `find` gains one optional callback beside `pickup` and `cashier`, `customer(building, level, slot, type)`, which returns a resident number, or nothing to leave the slot empty. Without the callback the loop behaves as now.
* Other readers of `room.patrons` keep their input: `src/folding-seats.ts`, `src/sound.ts`, `src/service.ts`, perception's `population.ts` and `rooms.ts`, smoking, smart objects, the restaurant seating survey and inspection, and the night lighting pass, which already switches resident creation off. Seat blocking, perception and room sound must ask the same callback whether a slot is filled, so that an empty chair is free, silent and unseen. Worker slots and slot numbers never change.
* `src/connections.ts` `buy` gains the `taken` callback. `counterPaid`, prices, notices and the fine stay the same.
* `src/supply.ts` stays as it is. Residents order the wrap at Lazeez, which that batch does not ration, and leave the boxes to the existing errand until Stock adopts the kitchen.

## Coverage

Build a catalogue from `campus.json` with `tools/things/customer-demand/catalogue.mjs`. It holds one row per branch with key, name, families, Stock profile, position, floor area, guide count and evidence label. The extract now has 126 shops and 45 campus food outlets. My run of the price list above over those 171 names gave 84 lunch places, 35 of them in the University Plaza strips between 210 and 440 m east and 160 and 345 m north of the origin. Four sellers carry groceries: T&T Supermarket (3,502 m²), Waterloo Central Supermarket (1,162 m²), Farah Foods (201 m²) and Temi's Afro Mart (144 m²). Every row that matches no family is listed with a reason, such as a clinic.

Build `public/assets/things/customer-demand/shoppers.bin` from `population.json` at 16 bytes per person: index, household, band, age group, weekday role and day place. The current 2,493 people take 2,493 × 16 = 39,888 bytes, and 2,077 of them are 15 or over. Registered walkers and patrons join at run time as they load. The full map has 1,609 walker routes. The game had 819 of them loaded when I measured it, and the middle of the route was within 300 m of the Plaza's centre at (350, −280) for 121 and within 500 m for 295. A walker has no income band, so draw one from the town's household shares of 127, 214, 270, 123, 88 and 178 per 1,000.

I ran a prototype of these rules, including patience, habit and wait memory, over 20 weekdays from 1 October 2026 with the 2,077 town adults and those 819 walkers at their real places. The longest Plaza line at 12:15 had between 1 and 6 people waiting, and at least 2 on 19 of the 20 days. On Tuesday 6 October it had 6, at Lazeez. The whole Plaza had 234 to 275 lunch visits a day and 2 to 15 people waiting at 12:15. Visits per place had a standard deviation 1.12 times their mean. The crime study's venues show 805.47 / 315.49 = 2.55, so trade here is spread more evenly than in the real sample.

The walkers matter to the result. With the town adults alone the longest line was 0 to 5 and reached 2 on only 11 of the 20 days, from 150 to 184 Plaza visits. With all 1,609 walkers it was 2 to 7, from 266 to 309 visits. So decide for every registered walker, including those the player cannot see. T&T held 23 to 25 shoppers at 14:30 on four Sundays and 1 to 5 on three Tuesdays. The prototype measures distance as 1.5 times the straight line, so the game's own counts will differ inside the ranges the checks allow.

When Kitchener and the rest of Waterloo load, the same catalogue rules apply to their shops, and the same draws to their residents. At 440,500 people decide only for those within reach of a branch that is loaded or that someone has subscribed to. Keep quarter-hour counts for other branches.

## Art direction

This system draws nothing of its own. It adds zero triangles, draw calls, textures and sounds, and it decides which existing resident bodies stand where. Use the crowd's present models, clothes, level of detail and shadows. Do not add props, floor markings, signs or a counter for waiting people. Judge the result beside the Lazeez room as it is today, with its three authored standing customers and nine diners. Nobody may stand in furniture, overlap another person, face a wall in line or appear while in view. Cost is bounded by the crowd's existing cap of 43 bodies on desktop and 26 on a phone, which this feature never raises, so the worst case visible at once is unchanged. Distant people use the crowd's existing reduced detail without a new variant.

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
2. Milestone 1, money. Repeat check 1 with 1,000 cents. Quotes with 13% tax are 1356, 904 and 1243, so only Campus Pizza is left and every draw from 0 to 0.999 chooses it. With 900 cents expect no trip and no charge. With 5,000 cents and 2,000 already spent this week, the limit is max(1412, 1.5 × 2014) = 3,021. Totals would be 3356, 2904 and 3243, so again only Campus Pizza is left.
3. Milestone 1, the line at 12:15 from the player's camera, pose Z, Tuesday. Silence everyone else. Make the 12 residents Q00 to Q11 arrive at Lazeez from 12:05:00 at 30-second intervals, each with 15 minutes of patience. Service takes 120 s at one station. Arrival i at 12:05 + i / 2 minutes finds i − floor(i / 4) people there. Q09 finds 9 − 2 = 7, a 14-minute wait, and joins. Q10 finds 10 − 2 = 8, a 16-minute wait, and turns away. Q11 also finds 10 joined less 2 finished = 8 and turns away. Ten people join and start at 12:05, 12:07 and so on to 12:23. At 12:15:00, after all events at that instant, expect Q05 being served, Q06 to Q09 waiting in order, five people gone and two turned away. The four waiting people stand on the second to fifth places listed for pose Z within 0.02 m, each facing the next place within 5 degrees, with no overlap and no contact with furniture. Look at the capture and confirm it reads as a line.
4. Milestone 1, the same instant from both wide cameras at pose Z. Confirm the whole line and the counter are in frame from the first and the door from the second, the door is clear, and the two Lazeez people used by the lunch errand are present. Show every other authored browsing or dining slot empty, because nobody else was sent.
5. Milestone 1, step-up. Continue check 3 from 12:14:58 to 12:15:03 at 60 steps a second. At 12:15:00 Q04 turns and Q05 starts. Expect Q05 to settle at 0.64 s, and Q06, Q07, Q08 and Q09 to start at 0.32, 0.64, 0.96 and 1.28 s and settle at 0.96, 1.28, 1.60 and 1.92 s, each within one step of 0.017 s. Foot travel and body travel match within 0.02 m. Repeat with the player standing in Q06's next place until 12:15:10. Q06 waits, the player is not moved, and Q06 advances within 1 s of the player leaving.
6. Milestone 1, edge cases. Repeat check 3 with the room unloaded until 12:15:00, then enter at pose Z. Expect the same five people in the same places on the first drawn frame, and the same event trace. Repeat, closing the shop at 12:15:00. The five remaining are served by 12:25:00 and nobody joins. Repeat with a navigation failure for Q08. The visit closes as unreachable, charges nothing, and the other nine keep their order.
7. Milestone 1, an ordinary Tuesday with no forced visits, at the Lazeez pose Z and at Aunty's pose T. Run 11:30 to 13:30. With the 2,077 town adults alone the cutoffs give an expected 392.8 lunches with a standard deviation of 17.8, so require 339 to 447 chosen trips, three deviations either side. With the loaded walkers as well, require at least 200 Plaza visits and at least one Plaza counter with 2 or more people waiting at 12:15:00. Name the five busiest counters and print `explain` for one visitor at each.
8. Milestone 2, advice and ratings. Use two equal branches A and B with weight 1 each and 1,000 draws of i / 1000. Expect 500 at each. Give the resident's partner an unsatisfying visit to A. A's weight is 0.75, its share is 0.75 / 1.75 = 0.428571, and 429 draws choose it. Give two close friends satisfying visits instead. The weight is 1.5, the share 0.6, and 600 draws choose it. Give the partner trust of −1 and expect 500. With a stand-in rating factor of 0.9 and no advice expect 0.9 / 1.9 = 0.473684, or 474.
9. Milestone 2, waits and habits. A wait of 5, 10, 15 and 40 minutes gives satisfaction of 0.5, 0, −0.5 and −0.5. With 10 minutes of patience and a last wait of 10 minutes, A has weight 0.5 and 334 of 1,000 draws choose it against B at 1. After 14 days and one millisecond it is 500 again. Make three satisfying visits to B without visiting A, the usual place. The usual place becomes B on the third and not on the second.
10. Milestone 2, robbery numbers. Rob A at 12:10 on Tuesday with one witness, one told partner and one member of the public, all reported. On Wednesday at 12:15 expect A's weight to be 0, 0.2 and 0.4, and 0, 167 and 286 of 1,000 draws to choose it, from 0.2 / 1.2 = 0.166667 and 0.4 / 1.4 = 0.285714. At 17.5 days the public weight is 1 − 0.6 × 0.5 = 0.7 and 0.7 / 1.7 = 0.411765 gives 412. At exactly 28 days expect 500 for all three. Before 06:00 on Wednesday the public weight is still 1. Repeat the same event ID and expect no change. Repeat as an unseen theft and expect 500 throughout.
11. Milestone 2, robbery in the room at pose Z, player and wide cameras. Start from check 3 at 12:12 and call `disturb` with a robbery that everyone in line sees. Send them off through the crowd's flight. Expect an empty line within 10 s, no purchase for anyone who had not finished, and satisfaction of −1. Then run ordinary lunches for the 5 weekdays before and the 5 weekdays after, with the same draws with and without the robbery. Expect Lazeez to have at most 70% of its unrobbed visits in the week after, and at least 85% in the week that starts 21 days after. My prototype gave 52% and 96%. Capture 12:15 on the day before and the day after, side by side.
12. Milestone 2, the theft that exists today. At the Lazeez order counter take a wrap without paying. Expect exactly one new shoplifting receipt with its fine unchanged, one `taken` call naming branch 39606058, and a weight of 1 − 0.4 = 0.6 for each witness on the receipt and 1 for everyone else. With no witnesses expect no change for anyone. Remove the feature and expect the same receipt, notice and fine.
13. Milestone 3, T&T on a Sunday, 4 October 2026 at 14:30, pose G, player and wide cameras. Run ordinary occasions from 10:00. Require 15 to 34 shoppers inside. With 9 workers that is at most 43, the crowd cap. Run Tuesday 6 October to 14:30 from the same pose and require at most 8 shoppers and at most a third of Sunday's number. Shoppers stand or walk in aisles, none inside a fixture, and a line uses the rope side of the tills.
14. Milestone 3, budgets and rates. Over 1,000 stratified eligibility draws the band 0 and band 5 lunch cutoffs accept 152 and 236, coffee accepts 118 and goods 191. A household of one, two and three accepts 400, 800 and 1,000 grocery occasions. The cumulative weekday cuts give 230 Sundays and 90 Mondays in 1,000. Arrival draws of 0 give 10:00 for a Sunday grocery trip and draws of 0.45 give its 14:30 peak, because (870 − 600) / (1200 − 600) = 0.45. Simulate four weeks of the town and require no person above their weekly limit.
15. Milestone 3, edge cases. Close T&T at 14:00 on the Sunday for an emergency. Nobody new arrives, people on the way choose again, and the other grocers gain them. Sell out the last suitable line at a two-item branch and expect the next person to take the other item or turn away, with no charge for the missing one. Set a storm and expect zero coffee and goods trips, and grocery distance multiplied by 2.5.
16. Milestone 4, coverage. Run the catalogue audit and compare it with the map. All 126 shops and 45 food outlets appear once, either with a family or with a reason. Report counts per family, and require 84 lunch places with the present extract or an explained difference. Then attach stand-ins for Stock, hours, the planner, food orders, queues-and-waiting and reviews one at a time and remove them again. Each replaces its fallback, no trip is counted twice, and the fallback returns. List any real owner that is not built yet instead of failing.
17. Milestone 4, saves and time. Save at 12:14:30 during check 3, reload, and run to 12:25. Compare the events with an uninterrupted run. Skip from 11:30 to 13:30 in one step and compare again. Stop and restart the feature at 12:15 and compare again. Each comparison has zero differences. Return an old route and an old sale after the restart and expect no effect apart from one refund. Fail setup at each step in turn and expect the authored customers back. Use a damaged and a newer record and expect default behaviour and untouched bytes. Fill 4,001 people and expect 4,000 kept and at most 128 kB.
18. Milestone 4, performance on Ralph at pose Z at 12:15 with check 3's line and at pose G on Sunday, player and wide cameras. Use the budget meter with `registerCost`, `scope` and `bind`, and the live frame loop. Compare 120 s with the feature against 120 s with the same bodies placed by a recorded trace. Feature work stays at or below 0.3 ms median and 1 ms at the 95th percentile per frame. Planning never takes more than 1 ms in a frame and has the next day ready within 60 s of the slice starting. My Node prototype took 15 to 360 ms for a full day of 2,896 people and 84 places, depending on what else the machine was running, and that includes its list-based line simulation. So the day has to be planned in slices. Triangles and draw calls match the recorded trace exactly. Add 440,500 compact people with no nearby branch and expect no increase in idle work beyond 0.05 ms.

## Out of scope

* Motion, gaze, phone checking and reactions inside a line belong to queues-and-waiting. Carts, browsing and baskets belong to shopping-behaviour.
* Prescription visits belong to pharmacy-interiors, which has its own daily count. Demand sends people to a pharmacy only for ordinary goods.
* Prices, stock, sales and refunds belong to shop-stock-and-assortment and economy. Opening hours and workers belong to business-hours-and-staffing. Cooking, tickets and the pass belong to food-service-orders.
* Rating arithmetic and written reviews belong to reviews-and-ratings. The player's standing with staff belongs to reputation-and-gossip.
* Holding up a shop belongs to crime-store-robbery, and taking goods to shoplifting-and-loss-prevention. Alarms and police belong to their own items.
* Income, leases, openings and closures belong to player-owned-business and business-lifecycle. Delivery orders belong to online-orders.
* The player has no needs, budget or line to keep. Nothing here tells the player where to eat.
