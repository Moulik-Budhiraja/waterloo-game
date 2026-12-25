# Drive-through lanes and their queues

## Summary

Every mapped drive-through in Waterloo and Kitchener has a working line of real resident drivers. Cars arrive, close up behind each other, stop at the speaker to order, stop at the window to pay and collect, and drive away. Coffee lines are longest from 07:00 to 10:00. Fast food lines are longest at noon, around 18:00, and late on Friday and Saturday nights. A long line backs up into the parking lot and then along the kerb of the street, without blocking sidewalks or the lot's aisles. The player drives to the end of the line, orders at the speaker, pays at the window and gets the food in the car. Lines keep moving as data while the player is elsewhere, so the same cars are there in the same order when the player comes back.

This item owns the behaviour only. The lane, speaker, menu board and window are models that belong to `drive-through-lanes` and `fast-food-pad-buildings`.

## References

1. [Spack Solutions Drive-Thru Queue Study](https://www.mikeontraffic.com/wp-content/uploads/2022/06/Spack-Drive-Thru-Queue-Study-2019.pdf), counts from November 2018 to March 2019 in Minneapolis. The daily longest line, including the car at the window, averaged 9.57 cars at coffee shops (standard deviation 1.90, range 7 to 13, 85th percentile 12.4). It averaged 8.00 at fast food (3.41, range 5 to 14, 13.8), 3.5 at banks and 4.25 at pharmacies. Coffee peaked from 07:00 to 10:00 and spilled onto the street. Fast food peaked at various times from 12:00 to 23:30 and rarely left its lane. These figures set the demand below.
2. [Trip Generation Study of Coffee/Donut Shops in Western New York](https://www.cedengineering.com/userfiles/Trip%20Generation%20Study%20of%20Coffee%20Shops.pdf), undated copy, read in December 2026. It observed 30 s of service per car in the morning peak, or 120 cars per hour. This sets the coffee service rate.
3. [Intouch Insight Drive-Thru Study 2026](https://go.intouchinsight.com/hubfs/website/intouch-insight/resources/reports/drive-thru/2026-intouch-insight-drive-thru-study-report.pdf), fieldwork June and July 2026, 2,145 visits in the United States. The mean visit took 324 s: 80 s waiting to order and 244 s from ordering to leaving, with 100 s at the window. It supports the order of steps and shows that a visit lasts minutes.
4. [City of Kitchener Zoning By-law 2019-051, section 5](https://app2.kitchener.ca/appdocs/Zonebylaw2019/publishedcurrenttext/section%205%20-%20parking,%20loading,%20and%20stacking//Section%205.pdf), read in December 2026. A stacking space is at least 2.6 m by 6.5 m, a restaurant needs 13, and a stacking lane stays 3 m from the street line. Existing lanes are exempt, so mapped lanes are used as they are.
5. [Drive-Through Queuing and Stacking Study in Ontario](https://trafficstudies.ca/drive-through-queuing-study/), undated, read in December 2026. London, Ontario asks for 15 spaces for coffee and 12 for fast food.6. [Maclean's](https://macleans.ca/news/canada/this-fredericton-tim-hortons-drive-through-is-a-notorious-traffic-nuisance/) and [CBC](https://www.cbc.ca/news/canada/new-brunswick/tim-hortons-regent-street-fredericton-parking-police-1.4582245) on a Fredericton coffee line that blocked a street, about 2018, search extracts only. They support the spill onto the street.
7. OpenStreetMap, extract of 24 December 2026: [the coffee shop at 151 Columbia Street West](https://www.openstreetmap.org/node/648487908), [its drive-through lane](https://www.openstreetmap.org/way/1351998928) and everything under Coverage.
8. [GTA fan page on San Andreas](https://grandtheftfans.com/gameplay/cluckin-bell-gta-guide/), undated, search extract only. One mission uses a drive-through. No reference game gives a timing, and no footage was timed, because this item has basis `place`.
9. `design/specs/traffic-driver-ai.md`, the source of all following, stopping, horn and passing values below.

## Player experience

At 08:00 on a weekday the player passes a coffee shop and sees cars nose to tail round the building. The lamps of the last car glow, the front car pulls out with a cup, and a wave of small movements runs back down the line. Each driver stops beside the speaker, lowers the window and talks. A tinny voice answers. On a busy morning the last cars stand along the kerb of the street with the right indicator flashing, while other traffic edges past. At 23:00 on a Saturday the coffee shop is quiet, but a burger place has a line under the lot lights.

To join, the player drives to the end of the line. There is no join prompt, marker or number, and nothing scores the player. At the speaker a voice greets the player, E opens the order list, and choosing an item places the order. At the window the attendant says the total, E pays, and the food goes into the player's bag. The player can close the list and drive off at any time.

In a good version, cars never touch, every car moves up soon after the one in front, no one stops across a sidewalk, and the line's length matches the time of day. In a bad version, cars pop into slots, slide at a constant speed, turn on the spot, leave a two-car gap or vanish at the window, and the line is always the same length.

## Behaviour and numbers

All timers add up the host's `Frame.dt`, the same simulation seconds as `Drivers`. The calendar (`Frame.local`) is read only for the arrival rate and opening hours. If it runs faster than the simulation, the rate per simulation hour stays the same.

### The route and its stations

Each outlet has one **line route**, a polyline in this order: street mouth, approach through the lot, lane, exit. Distance along it is `s` in metres. The outlet record stores `s` for the speaker, the window, the lane entry, the lane end, and each keep-clear box.

- A car's `s` is its centre. The driver's door anchor is only 0.04 m from it along the car (`src/cabins.ts`), so the two are treated as equal.
- A car stops at the window within 0.4 m of the window's `s` (chosen, because an arm reaches that far).
- A car can order within 2.0 m of the speaker's `s` (chosen, so that longer or shorter cars ahead do not prevent ordering).
- The driver sits on the left, so the window and speaker must be on the left of the route. An outlet whose anchors are on the right is reported as a data error and is `unavailable`.
- Speed on the route is at most 2.5 m/s in the lane and 4.2 m/s on the approach (chosen, walking to jogging pace beside a building).
- Cars follow with the standstill gap `s0` = 1.332 + 1.42c m from `traffic-driver-ai`, unchanged. A sedan is 4.736 m long, so sedans with middle drivers stand 4.736 + 2.042 = 6.778 m apart, centre to centre. The four bodies average 4.62 m, giving 6.66 m.
- One move of 6.778 m from rest to rest takes 6.778 / 2.5 + (2.5 / 2) × (1 / 1.97 + 1 / 3.05) = 3.76 s, plus the 0.7 s start delay, or 4.46 s.

With `B` = floor((window `s` − speaker `s`) / 6.66), the number of cars that fit between the car at the speaker and the car at the window is `max(0, B − 1)`. The mapped site has 20 / 6.66 = 3.0 spacings and so **2 cars between**.

### The first site

The coffee shop at 151 Columbia Street West is the only food drive-through with a mapped lane in today's map. Its building is block 143670689, 4.04 m high. The route comes from `public/assets/campus.json` and OpenStreetMap way 1351998928. Positions are metres east and south.

| Point | `s` (m) | Position | Yaw |
|---|---|---|---|
| Mouth, on the centreline of Phillip Street | 0 | (183.10, −745.70) | −1.08 |
| Where northbound lane 16 crosses the approach | 2.91 | (185.67, −747.06) | |
| East edge of the pavement (street width 12.92 m) | 6.46 | | |
| Sidewalk, 2 m wide | 7.45 to 9.45 | centre (190.6, −749.6) | |
| Keep-clear box where the exit aisle joins | 14.46 to 21.06 | centre (198.80, −754.00) | |
| Lane entry | 69.49 | (235.20, −754.80) | |
| Speaker | 70.0 | (235.35, −755.29) | −0.30 |
| Window | 90.0 | (227.86, −773.11) | 0.49 |
| Lane end | 106.47 | (214.50, −779.70) | |

The approach is 69.49 m long and the lane 36.98 m. The positions of the speaker and window are chosen, because no source gives them. The window is 9.2 m along the 12.9 m east wall, and the speaker is at the lane entry, 20 m before it. The speaker post stands 2.1 m left of the route at (233.35, −755.91).

After the window a car leaves by (212.0, −776.5), (202.2, −771.9) and (195.8, −768.9), then takes the service road north to Columbia Street West or south to Phillip Street, whichever its next trip needs. This way out runs under the gas canopy (block 143670688, underside 4.3 m) and passes the pump islands with about 1 m beside the car.

One lot aisle, from (235.19, −754.84) to (205.25, −740.81), meets the approach at `s` 32.35 and 69.49. It leads nowhere else, so it has no keep-clear box (chosen) and the parked car rule below covers it.

The site lies on two streaming pages, `0_-3` and `0_-4`, divided at z = −768. The speaker is on the first and the window on the second, so the site needs both.

### Where the line stands

The line grows backwards from the window. A car stops at the first legal place behind the car in front.

1. **Lane.** Cars fill the lane first.
2. **Lot approach.** A keep-clear box covers each aisle that crosses the approach, 0.5 m wider than the aisle on both sides (chosen). A driver enters it only when the whole car fits beyond it, so no car stops inside.
3. **Pocket.** One car may wait between the street and the first box if its rear stays off the sidewalk.
4. **Street.** At most 4 cars wait on the street (chosen). They stand in the lane next to the entrance, on the entrance side only. The first one's nose is 1.0 m before the edge of the driveway. Cars move toward the kerb until their right side is 0.54 m from the pavement edge, and the right indicator stays on.

At the first site with sedans, cars stand at `s` = 90.00, 83.22, 76.44, 69.67, 62.89, 56.11, 49.33, 42.55, 35.78 and 29.00. An eleventh at 22.22 would have its rear at 19.85, inside the box, so it waits in the pocket at 12.09, with its rear at 9.72 and the sidewalk clear by 0.27 m. The site holds 10 + 1 = **11 cars** off the street and 11 + 4 = **15 in total**. The four street cars stand at lane 16 distances 583.53, 576.75, 569.97 and 563.19. After the 2.1 m move to the right their centres are (190.45, −742.63), (193.67, −736.66), (196.88, −730.69) and (200.10, −724.72).

Through traffic passes the street cars inside its own lane. Lane 16 is 2.91 m from the centreline, so a waiting car's left side is 2.91 + 2.10 − 0.907 = 4.10 m from it. A passing sedan with 0.66 m of clearance moves to 4.10 − 0.66 − 0.907 = 2.53 m, and its left side is still 1.63 m from the centreline. Where the half road is narrower than 4.84 m (0.35 kerb gap + 1.81 + 0.66 + 1.81 + 0.20 m), the traffic item's passing rule for the oncoming lane decides.

The street part is shortened, down to zero, so that no car waits within 20 m of a signalled stop line (chosen), on a pedestrian crossing, across another driveway, in a bus stop, in a bicycle lane or on rails. A driver who must turn left across the road joins only when the pocket or the lot has room, and otherwise goes past, because waiting there would block both directions.

### Arrivals

Each outlet has a rate of `peak × size × shape(hour)` cars per hour while it is open. `size` runs evenly from 0.8 to 1.2 and comes from a hash of the outlet ID (chosen, because outlets differ but no local counts exist). Arrival times are a Poisson process from a random stream seeded by outlet ID and calendar date. The peaks and the hourly shapes are chosen, fitted to reference 1, and labelled `inferred` in the data.

| Class | Peak (cars/h) | Outlets |
|---|---|---|
| Coffee | 88 | Cafes, doughnut and coffee chains |
| Food | 48 | Burgers, chicken, tacos and other fast food |
| Counter | 12 | Bank, bank machine, pharmacy and other single-window lanes |

Shapes for hours 0 to 23, as a share of the peak:

```text
hour             0   1   2   3   4   5   6   7   8   9   10  11  12  13  14  15  16  17  18  19  20  21  22  23
Coffee-weekday  .10 .06 .05 .05 .12 .40 .75 1   1   .85 .65 .50 .48 .45 .45 .48 .50 .42 .35 .32 .28 .24 .20 .15
Coffee-weekend  .12 .08 .06 .05 .08 .18 .35 .55 .80 .95 .95 .80 .65 .55 .50 .48 .45 .40 .35 .32 .30 .26 .22 .17
Food-weekday    .40 .25 .15 .08 .08 .15 .30 .42 .45 .38 .40 .70 1   .80 .50 .50 .62 .90 1   .80 .65 .62 .65 .55
Food-weekend    .85 .70 .45 .20 .10 .10 .18 .28 .40 .45 .50 .72 .95 .92 .70 .62 .70 .92 1   .88 .78 .78 .90 .95
Counter-all     .05 .03 .03 .03 .05 .10 .20 .35 .50 .75 .90 1   1   .95 .90 .95 1   .90 .60 .45 .35 .25 .15 .10
```

Each hour uses its value without blending. Saturday, Sunday and public holidays use the weekend tables. Friday from 20:00 also uses the weekend tables, and Sunday from 20:00 uses the weekday tables. Weather and season do not change the rate, because no source gives a size for the effect.

**Balking.** An arriving driver counts `n`, the cars already in line including the one at the window. The driver joins with probability 1 when `n` ≤ 8, 1 − (n − 8) / 8 from 8 to 16, and 0 at 16 or more (chosen). A site's own total is a hard limit below that, so at the first site the probability is 0 at 15. A driver who balks keeps driving and drops the stop. Draws use the arrival's own number, so the result does not depend on frame rate.

**Who arrives.** 60% of arrivals are resident drivers already passing within 400 m whose trip has at least 6 minutes to spare. The rest make a trip for the purpose (both chosen). If no passing driver qualifies within 20 s of the arrival time, the trip source supplies one. Each car has a real resident, and no resident is in two lines.

### Service

| Class | Order, mean | Window, mean | Spread | Clear-up and move |
|---|---|---|---|---|
| Coffee | 24 s | 22 s | 0.45 | 6 s |
| Food | 36 s | 44 s | 0.50 | 7 s |
| Counter | none | 75 s | 0.50 | 6 s |

The spread is the standard deviation divided by the mean. Times are drawn from a lognormal distribution and limited to between 0.4 and 4 times the mean, for example 9.6 to 96 s for a coffee order. Clear-up and move is the time from "bag handed over" until the next car stands at the same station. It contains the 4.46 s move above, and the driver uses the remaining 1.5 s (coffee) or 2.5 s (food) to put the food down.

The coffee order station handles 3,600 / (24 + 6) = **120 cars per hour**, which matches reference 2. The window handles 3,600 / 28 = 128. The busiest coffee outlet gets 88 × 1.2 = 106 per hour, 88% of capacity. Food handles 3,600 / 51 = 70.6 at the window against at most 57.6, or 82%. Counter handles 3,600 / 81 = 44 against 14.4. Balking bounds the random surges.

The times are shorter than in reference 3, because a 100 s window stop serves only 36 cars per hour and could not produce the counts in references 1 and 2.

A prototype of these rules in a Node script, 400 simulated days per case with outlets open all day, gave the daily longest line below. The script is not in the repository, so milestone 2 must write it again as a Node test.

| Case | size 0.8 | size 1.0 | size 1.2 | Source |
|---|---|---|---|---|
| Coffee, weekday | 7.3 | 9.4 | 11.8 | 9.57, range 7 to 13 |
| Coffee, weekend | 6.9 | 8.9 | 10.9 | |
| Food, weekday | 6.5 | 8.0 | 10.1 | 8.00, range 5 to 14 |
| Food, weekend | 7.0 | 8.9 | 10.8 | |
| Counter | 3.0 | 3.4 | 3.7 | 3.5 banks, 4.25 pharmacy |

At size 1.0 the coffee line reaches 12 cars, the first on the street at the first site, on 10% of weekdays, and at 1.2 on 62%. Between 08:00 and 09:00 on a weekday a car at size 1.0 finds about three cars there.

### What a resident driver does

1. **Joins.** The driver indicates, takes the route and stops behind the last car. The place becomes final when the car stops or closes to within 8 m of the car ahead. The `joined` event fires then.
2. **Moves up.** When the gap ahead grows by more than 1.0 m (chosen, so that the line does not twitch), the driver starts after the usual 0.4 + 0.6a s.
3. **Orders.** After stopping at the speaker, the driver's window opens in 0.8 s and the head turns 60° left (both chosen). Neither movement exists today: `src/cabins.ts` always uses the `seated` pose and the glass is part of the car mesh. Milestone 1 adds them and the hand-over reach there. The order time starts at the stop. The driver and the speaker voice take turns, with 2 to 5 lines in total.
4. **Waits for room.** A driver who has ordered leaves the speaker only when the next place is free. The next driver may begin only when the station is empty.
5. **Pays and collects.** The window time starts when the car stops there. Payment is made at 35% of the time and the bag or cup crosses in the last 1.2 s (chosen).
6. **Leaves.** The car moves off only when the exit has its own length plus 2.0 m free. The driver then resumes the trip and the `left` event fires. The resident gets the item in hand or on the seat.

Waiting drivers hold the foot brake, so their brake lamps show. Today only the nearest 10 drivers within 32 m are drawn (5 on a phone), so cars further off look empty. This item keeps that limit, but always includes the drivers at the speaker and the window when they are within 32 m.

**Leaving early.** A driver before the lane entry who has waited more than 300 + 600p s without ordering leaves if the way out is clear (chosen). `p` is the patience trait, so the limit runs from 5 to 15 minutes.

**Parked cars.** If a car behind the line signals to leave a stall on the approach, the next driver who would stop across that stall holds back for up to 8 s to let it out (chosen). Each driver does this once.

### The player in the line

**Joining.** The player's car is a member when its centre is within 1.6 m of the route's centreline, or of a street waiting place, its heading is within 45° of the route, its speed is below 4.2 m/s, and it is before the window. All values are chosen, and 1.6 m is less than half the 4.5 m lane. The player's place is simply where the car is, so cutting in is possible when a gap is at least one car length plus 1.0 m. The player stops being a member after leaving those limits for 2.0 s, or on passing the window.

**At the speaker.** The outlet must be open, the player seated as driver, the car within reach of the speaker and slower than 0.3 m/s.

| Time | What happens |
|---|---|
| 0 s | The car stops in reach. |
| 1.0 s | The voice greets the player, with a caption. The E label "Order" appears. |
| E pressed | The order list opens (`Connections.show`). While it is open the game's focus rule stops driving and mouse look, so the car stands still. |
| List open | The player picks with digits 1 to 9, Enter or a tap, and can still change the choice. The voice repeats the item. |
| Confirm | The order is final. The voice gives the total and says to drive ahead. `ordered` fires, the list closes and driving works again. |

E is a press with no hold. A press before the greeting is kept for 0.3 s and then dropped. Escape, choosing Close, or being pushed more than 2.0 m out of reach closes the list and discards the draft. The list has no time limit. Drivers behind start impatient horns only after the player has been able to order for 45 s (chosen, about twice the mean coffee order).

**One item for now.** The game holds one food item at a time (`Save.item`, and `book.food` in the food journal), so an order has exactly 1 item. When `food-service-orders` can fill a bag with several, the limit becomes 6 (chosen).

**E and getting out.** In a slow car E already means "exit", at priority 240 (`src/main.ts`). "Order" and "Pay" are offered at priority 250 with `continuation: true`, so they win while they are on offer. After Escape, "Order" is not offered again for 5 s (chosen) and E gets the player out as usual. "Order" also goes away once the order is placed, and "Pay" once it is paid or refused.

**At the window.** The car must be within 0.6 m of the window's `s` and slower than 0.3 m/s. The extra 0.2 m over residents is chosen.

| Time | What happens |
|---|---|
| 0 s | The car stops in reach. |
| 0.8 s | The attendant says the total, and the E label "Pay" with the amount appears. |
| E pressed | The money is taken once, in one step with no held action, because a held action blocks driving. `paid` fires. |
| Later of 2.0 s after paying and the ready time | The attendant holds the bag or cup out for 0.72 s, the food goes into the player's bag and `collected` fires. |

There is no second press to take the food. The ready time is the confirm time plus 20 s for a coffee class item or 36 s for a food class item, plus 8 s for each further item once several are allowed (chosen, close to the order and window means). With six it would be at most 36 + 5 × 8 = 76 s. If the order is not ready, the attendant says how many seconds are left. A player who did not order at the speaker can press E at the window to open the same list, and the ready time counts from there.

**Paying is refused**, with the reason spoken and nothing taken, when the player has too little money, is in custody, already holds a food item, or wears no open bag. The order is cancelled when the car leaves.

**Money first, food later.** `CityState.purchase` charges and hands over together, so it does not fit. "Pay" checks the refusals above, saves the order as `paying`, and calls `CityState.record(ref, -price, 'food-counter', 'drive-thru/' + serial)`, which refuses the same event twice. The hand-over calls `state.food.order(item, price, apply, false)`, whose `apply` sets `data.item` and saves without charging. If it is refused because the player has picked up other food since, the order stays paid and held.

**Driving away.**

- Before confirming: nothing is kept.
- After confirming, before paying: the order is cancelled when the car leaves the line. This is not a crime.
- After paying, before collecting: the food is held for 1,800 s, the time in `food-service-orders`. The player can collect it by driving to the window again, and also at the counter inside once `food-service-orders` exists. After that it is lost without a refund.

**Effects.** The items are ordinary food items. They can be eaten only after getting out, because the game puts food away on entering a car. The catalogue marks filter coffee `stamina`, but no code applies that mark yet. This item adds no effect.

**On foot or on a bicycle.** The speaker answers only a motor vehicle, including a motorcycle, as real speakers use a detector loop under the lane. A person on foot at the window is told to use the counter inside.

**On touch.** The context button takes the place of E.

## States and edge cases

**An outlet** is `closed`, `open`, `blocked` or `unavailable`.

- `closed` to `open` at the opening time. Cars that arrive earlier drive on.
- `open` to `closed` at the closing time. No new car joins, and everyone already in line is served, including the player.
- `open` to `blocked` when a station or the lane cannot be passed for 180 s (chosen). It returns to `open` 5 s after the lane is clear.
- `unavailable` when the building, speaker and window data are missing or invalid, or the lane is destroyed. No cars come. An error thrown in any feature's `setup` stops every feature and the map, so `setup` here checks each outlet record by itself, logs a bad one, marks it `unavailable` and never throws.

**A resident car** is `approaching`, `queued`, `ordering`, `ordered`, `atWindow`, `leaving` or `gone`. It moves forward through these only. An approaching, or a queued car before the lane, can also go to `leaving`.

**The player** is `none`, `queued`, `atSpeaker`, `ordered`, `atWindow` or `paid`.

- **A car ahead does not move up.** When the gap ahead of a car exceeds 7.8 m (a sedan plus 3 m, chosen) and that car could move, the driver behind honks after 2.5 + 6p s from the moment the gap opened, at most three times. Drivers with `p` above 0.84 do not honk. This applies to the player and to residents.
- **The player blocks a station or the lane.** The line waits lawfully behind. At 60 s the speaker asks the driver to pull ahead. At 180 s the outlet is `blocked`: arrivals stop and the line unwinds from the tail. The last car leaves first, one car at a time, reversing at up to 1.5 m/s if it cannot turn out. It starts only when the space behind is clear for its length plus 2 m, and the next starts when it is 8 m away. Cars inside the kerbed lane also reverse out in this order. Only cars under full control can reverse, so the leaving car takes, or waits for, one of the traffic item's 12 full control places.
- **An empty car stands in the lane.** The same steps apply. Towing belongs to `job-tow-truck-driver`. If nobody moves the car, the outlet stays `blocked` and the inside counter still works.
- **The player gets out in the line.** The car stays a member until the outlet is `blocked`.
- **The player cuts in.** The car behind stops without contact. A driver with temper above 0.6 honks once within 1 s (chosen).
- **The player goes the wrong way through the lane.** The first car stops at its usual gap, and the steps at 60 s and 180 s above apply.
- **A crash in the line.** The traffic item decides who stops, flees or chases. Members that no longer drive count as empty cars.
- **A threat, a shot or a fire.** The traffic item's flight rules win over the line. An unpaid order of a fleeing driver is cancelled. Arrivals stop for 120 s after the last threat within 60 m (chosen).
- **An emergency vehicle needs the street.** Street cars go into the pocket or the lot if there is room and otherwise stay at the kerb.
- **The speaker is destroyed.** Residents pass it and order at the window, so the window time becomes order plus window: 46 s for coffee and 80 s for food. That gives 3,600 / 52 = 69 coffee cars per hour, so a busy line grows until drivers balk.
- **The window is destroyed or its attendant has fled.** The outlet is `blocked` at once, and all unpaid orders are cancelled. It opens again when the building item reports the window repaired and staffed.
- **Two lanes at one outlet.** Each lane has its own speaker and line. They merge before the window in the order in which drivers finished ordering. An arriving driver takes the lane with fewer cars, and the left one on a tie.
- **No room beyond the window.** The served car waits at the window, and the next one waits behind it.
- **Snow, rain and ice.** Following gaps grow by the traffic item's own weather rules, so fewer cars fit and the street part starts earlier. Service times do not change.
- **A late answer.** Every arrival, route request and order carries the outlet's revision and its own number. An answer for an old revision is dropped and its car goes back to the traffic item.
- **A route that fails.** The driver drops the stop. The arrival counts as balked, and its random draws are used up so later arrivals do not shift.
- **Save and load.** Resident lines are not saved, because traffic is made again on load. Only the player's order is saved, under the feature's own key with `version: 1`: serial, outlet, item, price, state (`ordered`, `paying` or `paid`), seconds left to ready and expiry, and the calendar time of saving. It is saved with `ctx.checkpoint()` at confirm, payment and collection. The game does not save cars: after a load the player stands on foot without the car. An order that was not paid is therefore cancelled. A `paying` order becomes paid if the money ledger holds its event, and is cancelled if not. A paid order loses the calendar time that has passed and waits at the window until the player drives there.
- **Sleep, fast travel and time jumps.** The line is computed for the new time from an empty line 120 minutes earlier. A full line of 16 cars at 51 s drains in 14 minutes. The player's ready and expiry times pass as normal.

### Lines the player cannot see

Every outlet runs as a list of arrivals, service times and departures. An outlet also has real cars while **every** 256 m page under its route and street places is loaded. The same draws feed both, so an outlet does not change its story when its pages load.

- **Pages load.** When the last of them is ready, cars are placed at rest at their legal places in list order, before the picture shows them. A car with a time already running at a station keeps its remaining time.
- **A page unloads.** As soon as one page leaves, the whole site goes back to data. Each car's exact position, place, state and remaining time go into the list. A car that has not moved up when the site loads again returns to that exact position.
- **While loaded, the real cars decide.** The list copies what they do.
- **If loading fails or stops half way**, cars already placed are removed together, the list keeps running and the next load starts again from it.

## Interfaces

Code goes in `src/things/drive-thru-queues/` and tools in `tools/things/drive-thru-queues/`.

### What this item provides

The service is `DriveThru`:

- `outlets()` and `outlet(id)` return the class, route, stations, limits, state, size and the source and confidence of each value.
- `line(id)` returns the members in order with vehicle, resident or player, place, state and remaining time.
- `waitEstimate(id)` returns the seconds until a new car would leave the window. `daily-routine-planner` and `commute-mode-choice` can use it.
- `lawful(vehicle, viewer)` returns true for a member with a proper reason to stand still. For a viewer who is not in the line, it returns `passable` for street cars.
- `playerOrder()` returns the player's order and its state.
- `setAvailable(id, lane, available, reason, owner)` is for building, damage and business items. Any owner can close an outlet, only that owner can lift its own closure, and the outlet opens when none is left.
- `on(name, handler)` reports `joined`, `balked`, `movedUp`, `ordering`, `ordered`, `paid`, `collected`, `left`, `abandoned`, `spilled`, `cleared`, `blocked` and `opened`. Each has the outlet, vehicle, person, `s` and time. `spilled` fires when the first car stops on the street and `cleared` when the last leaves it. Handlers run after the change is complete, once per frame, each in its own `try`, so a slow or failing one cannot delay or undo a payment.
- An unknown outlet, class, part, place or event name throws an error that names it.

The fixed order for a normal visit is `joined`, `ordering`, `ordered`, `paid`, `collected`, `left`. `movedUp` can fire between any two of them. A cancelled visit ends with `abandoned` in place of the remaining events.

No wishlist item lists this one as a dependency. None of these users is built yet:

| Item | Hook |
|---|---|
| `ambience-uptown-and-commercial` | `ordering`, `ordered` and speaker positions for speaker voices |
| `bank-branch-interiors`, `pharmacy-interiors` | An outlet of class Counter, `setAvailable` and the `left` event |
| `fairway-road-power-centre` | Two-lane outlets, and closing the window until its lane exists |
| `job-barista` and later fast food jobs | `line` and `ordered`. A working player can take over the window time through `registerServer(id, server)` |
| `radio-news-and-traffic-reports` | `spilled` and `cleared` |

The test controls are on `walk.driveThruQA`, which needs a new getter in the `?qa` block of `src/main.ts`. A capture case cannot call them while it records. Milestone 1 therefore also registers `registerCapture('drive-thru-queues', …)`, whose fixture is `{script: [[tick, control, ...arguments], …]}`. The adapter's `prepare` runs the rows at tick 0 that do not move the player, and this item's `update` runs each other row at its tick. Unknown controls throw. Fixtures do not outlive a reload, so a case that reloads runs its script again.

- Milestone 1: `site(id)` clears other cars and people from the site and holds its random arrivals. `fill(n, options)` places n cars at rest, with given bodies, traits and states. `service(order, window)` forces both times. `arrive(resident)` sends one car. `person(s, seconds)` stands a test person on the route. `trace()` returns every event and position, and the adapter's `observe` puts it in the capture report.
- Milestone 2: `demand(id, size, seed)` and `day(class, table, size, seeds)`. `hours(id, text)` replaces the opening hours. `clock(text)` sets the calendar that this item reads and lets it advance with simulation seconds, because the harness pins the game clock for the whole take.
- Milestone 3: `draw(value)` forces the balking draw. `through(count, spacing)` sends passing cars.
- Milestone 4: `player(place, options)` puts the player's sedan at rest at a place, or at `pocket`, with a given amount of cash (set by `city.money.adjust`, which exists only with `?qa`). It runs after the first tick, because the harness first checks that the player stands at the case's `pose`. `drive(s, speed)` moves the car along the route to `s` through the ordinary forward, steer and brake inputs and stops it there. It does nothing while the list is open.
- Milestone 5: `block(place)` puts an empty car there and `unblock()` removes it. `destroy(part)` reports a part as destroyed. `hold(place)` stops a resident from moving.
- Milestone 6: `unload(id, page)`, `load(id, page)` and `failLoad(id)` act on the site's list and cars as if its pages (all, if no page is given) had left, come or failed. They do not touch `world-streaming`. `routes(delay, rejected)` delays and rejects route answers. `still(n)` stands n parked sedans on the line's places with this item's update switched off.

### What this item needs

| Item | What is used | If it is missing or does not promise it |
|---|---|---|
| `traffic-driver-ai` | `registerBehaviour`, `registerTripSource`, `request`, `on`, `playerHorn`, traits, following and passing | **Not built, spec only.** Today's cars (`src/traffic.ts`) follow street lanes only and cannot enter a lot, so this item cannot start before it. Milestones 1 and 2 here need its milestones 1, 2 and 7. Milestone 3 also needs 5 (passing), and milestone 5 needs 3 (reversing), 4 (horn) and 6 (threats). Its spec does not say how a behaviour declares a lawful wait. Hook needed: a `lawful(vehicle, viewer)` result that its unstuck clock and horn read. Until it exists, this item renews `request` `hold` every 2 s for members waiting at their place, and removes it when they may move. |
| `traffic-driver-ai`, milestone 7 | Navigation edges in lots, `addUnit`, `removeUnit` and the `private` class off screen | This item registers its own edges for the outlet's route, joined to the nearest street lane, and keeps its own list. It removes its edges when lot edges for the same route arrive. |
| `drive-through-lanes` | Lane centreline, width, entry, end, direction and number of lanes | No spec yet. Use the mapped polyline from `campus.json` and OpenStreetMap. |
| `fast-food-pad-buildings` | Anchors `speaker`, `window` and `driverReach`, with position, yaw and state | No spec yet. Its real anchors replace the chosen ones later. Until then use the table for the first site. Elsewhere, put the window 60% along the building wall that the lane follows on its left, and the speaker 20 m before it or at the lane entry if the lane is shorter. Show a grey QA post at each point only while the test controls are active. |
| `food-service-orders` | `quote`, `place`, `collect`, `cancel` and the order list | Not built. Hook needed: a `drive-through` channel with its own crew and held food, so that a 240 s burger does not hold the lane. Until then use the ready times above, `prices` in `src/city-state.ts` (coffee $3), and the two steps under "Money first, food later". Hook needed: `src/things/economy/city.ts` must offer its private `charged(event)` test, which a load uses to settle a `paying` order. |
| `business-hours-and-staffing` | `status` for the drive-through channel, `subscribe` | Not built. Use the opening hours in the outlet record, read in Toronto time. |
| `player-activity-state` | Permission for ordering and paying while driving | Built. With body `driving` it refuses `interact`, `use` and `pickup` to every owner. Register `drive-thru-queues` as an owner with `control`, `openMenu`, `menuChoice` and `closeMenu` only. "Order" asks for `openMenu` and "Pay" for `control`. `Connections.buy` is refused in a car, so do not call it. |
| `interaction-arbitration` | `register` with a provider that offers "Order" and "Pay" | Built. |
| `voice-pipeline` | Speaker and attendant voices | Built, but `connect` accepts only the names in `src/things/voice-pipeline/consumers.ts`. Hook needed: add `drive-thru-queues` there. Until then show the caption and play a 0.12 s click at 900 Hz (chosen). |
| `subtitles-and-captions`, `localized-text-system`, `audio-system` | Captions, sounds and text in every language | Built. |
| `src/cabins.ts` | Head turn, hand-over reach, lowered glass, and drivers at stations drawn first | Not there today. Milestone 1 adds them. |
| `vehicle-lights`, `vehicle-audio` | Brake lamps, indicators, horn and idle | Not built. Use the `blinker` and `brake` fields and the traffic item's fallback horn. |
| `inventory-and-ownership`, `food-and-drink-items` | The item given to the player | Built. `food.order` puts it in the bag worn on the back, and refuses without one. |

### Who decides

- The traffic item owns every car's motion. This item only gives a place to stop, a reason to wait and a time to go. Collision avoidance and people on foot always win over a place in the line.
- Navigation owns legal routes. This item never sends a car the wrong way along a one-way lane, except while unwinding a blocked line.
- For residents, this item owns the order and window times. For the player, `food-service-orders` owns the ready time once the channel exists.
- The unstuck steps at 3, 10, 20, 45 and 90 s do not run for a lawful member. The 180 s rule replaces them.

### Existing code

There is no drive-through behaviour in the game today, so nothing is deleted. `src/city-fuel.ts` already draws "Drive Thru" on the fuel sign at the first site, at (189.50, −768.20). The shop has an inside counter today (the `petroCanada` room). Both stay. `src/driving.ts` keeps the player's controls and its exit rule (0.55 m/s or slower). There is no player horn key, so a player's horn needs the traffic item's milestone 4.

No parked car may stand on a line route, so each route is a cleared strip 3.0 m wide. Filter both the finished list in `src/stalls.ts` and the ready-made `parked:` rows of streamed pages. Never skip a random draw, or every other parked car in the city changes.

An error in this item's `update` stops it and every feature that requires it until the next load (`src/things/feature-modules/index.ts`).

## Coverage

The outlets come from the OpenStreetMap extract of 24 December 2026, 16:30 UTC, for features tagged `drive_through`, filtered by the city boundaries. That extract is not in the repository, so these counts could not be repeated from the project's files. The import tool, delivered by milestone 6, must store the filtered extract and write one record per outlet with the OpenStreetMap ID, class, lane IDs, hours and date.

| | Waterloo | Kitchener | Total |
|---|---|---|---|
| Coffee | 13 | 25 | 38 |
| Fast food | 9 | 20 | 29 |
| **Food outlets** | **22** | **45** | **67** |

There are also 13 tagged outlets of class Counter: 9 banks, 2 bank machines, 1 pharmacy and 1 beer store. That gives 80 lines. Post boxes, unnamed features and car washes have no line here.

- 51 of the 67 food outlets have a mapped lane within 25 m. Their connected lanes run from 37 to 172 m, with a median of 95 m. The other 16 use a lane that `drive-through-lanes` infers and labels `inferred`. If it supplies none, the outlet stays `unavailable` and is listed in the report.
- 33 have opening hours, and 14 of those are open all day and night. An outlet without hours uses 06:00 to 23:00 for coffee and 10:30 to 24:00 for food (chosen, near the mapped examples), labelled `inferred`. Counter outlets without hours use 09:00 to 17:00 on weekdays, and bank machines are always open.
- The market at (497, −46) is tagged as a drive-through but its nearest mapped lane is 756 m away. The tool keeps it in the count and marks it `unavailable`.
- The map today is a circle of about 1,300 m and holds one working outlet, at 151 Columbia Street West. It is open 06:00 to 23:00 from Monday to Saturday and from 07:00 on Sunday, so late lines there need forced hours. The others start when their part of the map loads, with no new code.
- Useful later sites are the coffee shop near (1660, −776) with a 95 m lane, the burger place near (4747, 5016) with a 152 m lane, both open all day, and the two-lane chicken restaurant near (8269, 5430).

Business names in records are for matching data only. This item's own text and voices use the game's names.

## Art direction

This item adds no models, triangles, draw calls or textures. The cars, lamps, people, speaker and window belong to other items. The largest line, 15 cars at the first site and 16 at any site, counts within the traffic item's car budget. The grey QA posts never show in normal play.

## Milestones

```json
[
  {"title": "A line of cars orders, pays and leaves", "goal": "At 151 Columbia Street West a placed line of resident cars orders at the speaker, pays and collects at the window and drives out through the lot without contact, and the wait counts as lawful."},
  {"title": "Morning and late-night rushes", "goal": "Residents arrive by outlet class, hour and day within opening hours, so that daily longest lines match the counted ones and peak at the right hours."},
  {"title": "Lines that spill into the lot and the street", "goal": "A long line fills the lane, the lot approach, the pocket and up to four kerbside places, keeps the sidewalk and aisles clear, lets traffic pass, and turns drivers away as it grows."},
  {"title": "The player joins, orders and collects", "goal": "The player drives to the end of the line, orders at the speaker, pays once at the window, receives the food in the car and can leave at any moment with a clear result."},
  {"title": "Blocked lanes, cutting in and damage", "goal": "Drivers react to gaps, cutting in, blocked lanes, a destroyed speaker and a closed window, and a blocked line unwinds from the tail and recovers."},
  {"title": "Unseen lines and the whole map", "goal": "All 80 mapped outlets run as data, lines appear with the same cars in the same order when their pages load, and every outlet with a lane works or is listed with a reason."}
]
```

## Acceptance checks

None of these checks has been run in the game. Positions, distances and times are calculated.

**What exists now.** The capture harness, the map and the player's car. No check can be set up until `traffic-driver-ai` has the milestones listed under "What this item needs" and the check's own milestone has delivered its test controls.

**Common setup.** Capture harness cases with `when` `2026-10-06T08:00:00-04:00`, a Tuesday, `sky` `Clear`, `seed` 713, `device` `desktop`, `viewport` [960, 540] and `wait` game, fonts, terrain and pose, on Ralph. The harness runs 60 ticks per second. Every control named below is a row in the fixture's script, and key presses are the case's `inputs`. The first row is `site('n648487908')`. Test cars are sedans with all traits 0.5 unless stated. Coffee times are forced to 24 s and 22 s. Times count from tick 0. A player's distance or place is read from `trace()`, not from the picture.

**Forced timeline.** `fill` marks cars 1 to 3 as ordered. Car 1 starts its window time at 0 s, and car 4 starts ordering at 0 s if present. Window arrival is the later of 6 s after the previous car leaves the window and 12 s after leaving the speaker. Cars leave the window at 22 + 28k s: 22, 50, 78 and so on to 218 s for the eighth.

**Cameras.** In a case their IDs are lowercase (`player-s`, `wide-a`). Fixed cameras take absolute heights, calculated from `ground.bin`. The following camera is `type` `follow` with `target` `player`. Drivers are judged only in player views, because of the drawing limit.

- PLAYER-S: the player stands at (226.7, −755.2), yaw −1.56, pitch 0.05, 8.7 m from the car at the speaker and on the driver's side. The point is 6.2 m from the building and 3.9 m from the centre of the nearest aisle.
- PLAYER-W: the player stands at (234.5, −776), yaw 1.98, pitch 0.05, looking at the window across the lane. The car's right side faces the camera, so the hand-over is seen through the glass and timed from `trace()`.
- PLAYER-ST: the player stands at (178, −736), yaw −1.60, pitch 0.05, 2.2 m off the west side of Phillip Street, facing the street places.
- WIDE-A: fixed, `at` [246, 42.9, −772], 34 m above the ground, `angles` [2.12, 0.68]. Calculated lines of sight to the speaker, window, lot and pocket are clear of every mapped building.
- WIDE-B: fixed, `at` [166, 37.7, −728], 30 m above the ground, `angles` [−1.35, 0.65]. It sees the approach, the pocket and all street places. The building hides the window.

1. **Milestone 1, player view, PLAYER-S.** `fill(5)`. Car 4 stands at `s` = 69.67 and is ordering, with its window open by 0.8 s and its driver's head turned to the speaker. Car 1 leaves at 22 s, so car 4 leaves the speaker when it has ordered, at 24 s, within 1 s. Car 5 stops at the speaker at 30 s, within 1.5 s.
2. **Milestone 1, wide view, WIDE-A.** `fill(8)` and record 230 s. Cars leave the window in the order they were placed, at 22 + 28k s, each within 1 + 0.5k s. All eight leave the lot by the exit. At rest, neighbouring centres are 6.78 m apart along the route, within 0.45 m. No two cars overlap and no car turns while standing.
3. **Milestone 1, player view, PLAYER-W.** `fill(2)`. Car 1's door anchor rests within 0.4 m of `s` = 90. Its driver pays at 7.7 s (35% of 22 s) and takes the cup between 20.8 and 22.0 s. Car 2 stops at the window at 28 s, within 1 s, and the events for each car come in the fixed order.
4. **Milestone 1, edge case, WIDE-A.** Force the window time of car 1 to 88 s, the limit of four times the mean, with `fill(8)` and all patience traits at 0. Nobody honks, reverses, passes or leaves the line in those 88 s. Then in a second run, with car 1 back at 22 s, `person(86.6, 40)` stands in the gap between cars 1 and 2 from 0 to 40 s: car 2 waits for the person although the window is free, and moves within 5 s after the person has gone.
5. **Milestone 2, player view, PLAYER-S.** Use `clock('2026-10-06T07:55:00')`, `demand('n648487908', 1.0, 713)` and random service times, and record 108,000 ticks, from 07:55 to 08:25. Cars arrive on their own from the street. The number of arrivals in 30 minutes is 44, within 20 (three standard deviations of 6.6). Each has a different resident with an origin and a destination.
6. **Milestone 2, wide view, WIDE-A.** Run `day` for 400 seeds of each class, table and size in the prototype table, as a Node test. Each mean daily longest line is within 0.6 cars of the value in the table. Then record two cases of one minute, at 08:30 and at 14:30 on the same day. The mean line over 08:00 to 09:00, across 400 seeds, is longer than over 14:00 to 15:00. The arrival rates are 88 and 39.6 per hour (88 × 0.45).
7. **Milestone 2, edge case, late night, WIDE-A.** Use `hours` to set all-day opening and the Food class at size 1.0. Set each time with `clock`. At 23:30 the rate is 48 × 0.95 = 45.6 per hour on Friday 9 and Saturday 10 October 2026, and 48 × 0.55 = 26.4 on Tuesday 6 October. Restore the real hours and class, then `clock('2026-10-06T22:59:50')` and `fill(3)`: arrivals stop 10 s later, at 23:00. All three cars are served, the last leaving the window at 78 s, and the outlet then reads `closed`.
8. **Milestone 3, player view, PLAYER-ST.** `fill(15)`. Four sedans stand along the kerb at the four street centres given under "Where the line stands", each within 0.6 m, with right indicators flashing. `through(5, 40)` sends five cars north at 40 m spacing. All five pass without crossing the centreline, touching a car or stopping for more than 5 s.
9. **Milestone 3, wide view, WIDE-B.** Record check 8's case from this camera as well. Eleven cars are off the street. The pocket car is centred at `s` = 12.09, within 0.05 m, and no part of any car lies between `s` = 7.45 and 9.45 or between 14.46 and 21.06. When car 1 leaves the window, the movement runs back through the line and one street car enters the pocket. `spilled` has fired once. `cleared` fires when the line has 11 cars and none is on the street.
10. **Milestone 3, edge case, WIDE-B.** Force the balking draw to 0.6. An arrival that finds 11 cars joins, because the probability is 0.625. One that finds 12 drives on, because it is 0.5. With the draw at 0 and 15 cars in line, the arrival still drives on, because the site is full. A southbound car on lane 17 that finds 12 cars does not stop to turn left. During each case, a car from the exit aisle drives through the keep-clear box without waiting for the line.
11. **Milestone 4, player view, following camera.** `fill(3)` and `player(4)`, which puts the player's sedan at the speaker, with $50, an open bag on the back and no food. The greeting starts at 1.0 s. Press E at 2.0 s: the list opens, not the car door. Choose coffee with its digit and confirm at 10.0 s with Enter. The order is ready at 30.0 s. Use `drive` at 2 m/s to close each gap as the line moves. Car 3 leaves the window at 78 s, so the player can stop at the window from about 84 s. The total is spoken 0.8 s after the stop. Press E 2.0 s after the stop: cash falls once, from $50 to $47, and the coffee is in the bag between 2.0 and 2.8 s after that press. There is no other press. Press E again after `collected`: the player gets out.
12. **Milestone 4, wide view, WIDE-A.** `fill(3)` and `player('pocket')`, then `drive(69.67, 2)`. No prompt or marker appears. `line` lists the player fourth when the car is within 1.6 m and 45° of the route and slower than 4.2 m/s. `arrive` then sends a resident who stops behind the player with a 2.04 to 2.49 m gap.
13. **Milestone 4, edge case, following camera.** Run six cases from `player(4)` with no cars ahead. (a) Open the list and hold W: the car does not move. Release W, press Escape and drive on: the list has closed and nothing is ordered. (b) Confirm and drive past the window: the order is cancelled, no money is taken and no crime is reported. (c) With the class set to Food, order one burger, `drive(90, 2)`, pay at once and drive off: the food is ready 36 s after the confirm and is held for 1,800 s after that. Then `player(4)`, which keeps the order, and `drive(90, 2)`: the burger comes without a second payment. (d) With $0, E at the window gives no food and the car can leave. (e) On foot, neither the speaker nor the window serves the player. (f) In live play with `?qa`, because a case cannot reload: pay, drive off before the food comes and reload the page. The player stands on foot without the car and `playerOrder()` still says paid. Call `site` and `player(4)` again and drive to the window: the food comes once and cash does not fall again.
14. **Milestone 5, player view, following camera.** `fill(4)`, then `player(1)`, which replaces car 1 with the player, already paid and served. At 5 s, `drive(100, 2)`. Car 2 starts to move within 2 s of the player passing `s` = 97 and stops at the window. In a second run, `fill(4)` with patience 0 for car 3, 0.9 for car 4, and `hold(2)`. Car 1 leaves at 22 s. The gap ahead of car 2 passes 7.8 m and car 3 honks 2.5 s later, within 0.2 s, and at most three times. Car 4 never honks. In a third run car 3 has patience 0.5 and first honks at 2.5 + 3.0 = 5.5 s after the gap passed 7.8 m, within 0.2 s.
15. **Milestone 5, wide view, WIDE-B.** `fill(12)` and `block(1)`, which replaces the car at the window with an empty one. The speaker asks at 60 s. Nothing reverses before 180 s, when, within 1 s, the outlet reads `blocked`. The twelfth car leaves first and the others follow from the tail, one at a time, without contact. In live play, call `unblock()` when four are left: the outlet is `open` after 5 s, and those four are served.
16. **Milestone 5, edge case, WIDE-A.** `destroy('speaker')` and `fill(4)` with nobody marked as ordered. Each car spends 24 + 22 = 46 s at the window and none stops at the speaker, so departures are at 46, 98, 150 and 202 s, each within 2 s. Then `destroy('window')`: the outlet is `blocked` at once and unpaid orders are cancelled. In a third run, drive the player's car into a gap widened to 6 m. The driver behind stops without contact, and honks once within 1 s with temper 0.7 and not at all with temper 0.5.
17. **Milestone 6, player view, PLAYER-S, reduced detail.** `fill(8)` twice, once with the site always loaded and once with `unload` at 2 s and `load` at 12 s. No car moves up before 22 s, so at 15 s every car is within 0.02 m of its place in the first run. Capture both from PLAYER-S and WIDE-A at 15 s. No pixel differs by more than 8 of 255 in any channel. Then repeat with `unload` at 15 s and `load` at 60 s. At 61 s both runs show two departures (22 and 50 s), and the same six residents and vehicles stand in the same order, each within 0.5 m.
18. **Milestone 6, edge case, WIDE-A.** Call `unload`, then `failLoad`, which rejects after three cars. None of the three remains, and the list continues. A second `load` shows the full line. Report only page `0_-4` as gone: all cars go back to data, and they return only when both pages are ready. Then delay every route answer by 2 s and reject one in five: no resident is in two lines, no car is left without an owner, and rejected arrivals do not change the times of later ones. Jump with `clock` from 03:00 to 08:30: the line equals the one computed from an empty line at 06:30 with the same seed.
19. **Milestone 6, wide view, whole map.** Run the coverage tool. It reports 67 food outlets, 22 in Waterloo and 45 in Kitchener, and 13 Counter outlets, from the stored extract. It lists each as working, waiting for its map area, or `unavailable` with a reason. For each outlet with a loaded lane, a Node test drives 20 cars through it with no overlap and no car stopped on a sidewalk, crossing, rail or keep-clear box. Then record WIDE-A and one capture from 34 m above each further outlet that the map then holds.
20. **Milestone 6, performance, PLAYER-ST.** Use live play, because the capture harness replaces `performance.now`. First measure the baseline: with `still(15)`, record the median and 95th percentile frame time for 60 s at this pose at 08:00. Then, with `fill(15)` moving, the median rises by at most 0.5 ms on Ralph. `DriveThru` itself costs at most 0.2 ms per frame with all 80 outlets running as data. The browser's clock is too coarse for one call, so add up the time round its update for 3,600 frames and divide. Both limits are chosen and nothing has been timed yet. It adds no draw calls or triangles beyond its cars.

Any failure keeps its milestone open. Record both views of each milestone on video.

## Out of scope

- Lane surfaces, kerbs, arrows and clearance bars: `drive-through-lanes`.
- Buildings, menu boards, speaker posts and windows: `fast-food-pad-buildings`.
- How cars steer, brake, honk, pass, crash and flee: `traffic-driver-ai`.
- Menus, prices, kitchens and the inside line: `food-service-orders` and `queues-and-waiting`.
- Opening hours and staff: `business-hours-and-staffing` and `commercial-unit-tenancy`.
- The number of trips in the city: `traffic-population-mix`.
- Lines at car washes and fuel pumps: `car-washes` and `gas-stations`.
- Teller and pharmacy transactions: `bank-branch-interiors` and `pharmacy-interiors`.
- Robbing a window: `crime-store-robbery`. Towing: `job-tow-truck-driver`.
