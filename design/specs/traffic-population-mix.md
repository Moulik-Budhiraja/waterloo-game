# Traffic population and mix

## Summary

Every road in Waterloo and Kitchener carries the number of vehicles that real counts give it for that hour, weekday, month and university phase. Ring Road is busy at 8:30 on a term Tuesday, University Avenue is busier still at 17:00, and a Northdale side street sees about one car an hour at 3:00. Each moving vehicle belongs to a named resident or a named outside driver who is making a trip with a start, a destination and a reason. The same grey compact SUV therefore leaves the same Lester Street driveway at about 8:40 every working morning. Trucks follow truck routes, motorcycles and open convertibles come out in July, and most cars wear winter tyres in January. This item decides which vehicle enters the road, where and when. It draws nothing itself and it does not steer any vehicle.

## References

All sources were opened on 23 December 2026.

- [University of Waterloo DataHub, Mapping Mobility](https://datahub.uwaterloo.ca/api/studies/mapping-mobility), 15-minute optical counts from 1 August to 23 December 2026. Sensor T1 looks at Ring Road beside the General Services Complex (GSC) and T4 at Ring Road beside the Davis Centre (DC). Both count two directions. I used rows with at least 80% uptime and a passed quality flag. Take the quarter-hour medians and the ratios between term, reading week, exams and weekends. The sensors read zero in darkness and return the same number for every vehicle class, so they give no night counts and no class split.
- [City of Kitchener Traffic Volumes](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Volumes/FeatureServer/0), 5,434 road segments with annual average daily traffic (AADT), count years up to 2026, road class and truck access. Take the segment counts, the truck access field and the class medians for streets without a count. The Conestoga Parkway rows all read 15,000 with dates from 1979 to 2017. Treat them as placeholders and never as counts.
- [Region of Waterloo Roads](https://utility.arcgis.com/usrsvcs/servers/ab85e142e5de445aa75a678b049048dd/rest/services/OpenData/OpenData/MapServer/2), 3,374 regional road segments with AADT, most edited on 28 January 2026. The layer gives no count year. Take the AADT of every regional arterial in both cities.
- [City of Waterloo Roads](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Roads/FeatureServer/0), 3,475 segments. The AADT field exists and is empty on every row. Take the road class only.
- [GTA West existing conditions report](https://highway413.ca/en/wp-content/uploads/2018/11/GTA_West_Trans_Existing_Conditions_Jan-27-11.pdf), December 2010, printed pages 48 and 49, exhibit 4.7. It shows Regional Road 24 in fall 2007 with 24,280 vehicles on a weekday (8% trucks) and 18,502 on a weekend day (3% trucks), hour by hour. Take the weekday hourly shape, which `src/traffic-hours.ts` already holds in digitised form, the weekend ratio and the truck shares.
- [143 Columbia Street West transportation study](https://hdp-ca-prod-app-wr-engage-files.s3.ca-central-1.amazonaws.com/1017/7989/5772/h_Transportation_Impact_Study_Update_143_Columbia.pdf), October 2025, page 9, table 2.2. Columbia at Albert carried 2,411 vehicles in the July 2018 morning peak hour and 2,492 in November, and 2,986 and 3,092 in the afternoon peak hour. Take the morning to afternoon ratio and the 3.5% rise in term.
- [Transportation Tomorrow Survey 2022](https://dmg.utoronto.ca/wp-content/uploads/2025/08/2022-TTS-Travel-Summaries-TTS-Area-v5.pdf), pages 93 to 99. The Region has 227,000 households, 1.62 vehicles per household, 1,153,700 weekday trips of which 70% are made by drivers, and a 5.0 km median driver trip. Take trips per vehicle and trip length.
- [Statistics Canada table 23-10-0308](https://www150.statcan.gc.ca/n1/tbl/csv/23100308-eng.zip), Ontario registrations for 2025. Light vehicles are 34.9% cars, 45.1% multi-purpose vehicles, 13.5% pickups and 6.5% vans. Motorcycles and mopeds are 259,989 of 9,958,380, or 2.6%.
- [Ontario Value of Goods 2016](https://services.arcgis.com/6iGx1Dq91oKtcE7x/arcgis/rest/services/Value_of_Goods_2016/FeatureServer/0). Trucks per day on one carriageway are 1,691 to 1,831 on Highway 7/8, 971 to 1,962 on Highway 85 and 1,848 to 3,494 on Highway 8. Take the expressway truck volumes.
- [Fairview Park leasing sheet](https://assets.cadillacfairview.com/m/3fdbf60b7440ed82/original/CF_1P_FairviewPark_Feb24.pdf), February 2024. The mall has 113 stores and shoppers spend 43 minutes on average.
- [OpenStreetMap](https://www.openstreetmap.org/way/68282457), data of 24 December 2026. The eleven customer lots within 30 m of the mall building cover 89,065 m². The mapped mall hours are 10:00 to 18:00 on Saturday.
- [Tire and Rubber Association survey as reported by Insurance-Canada](https://insurance-canada.ca/2025/11/14/trac-drivers-prioritize-winter-safety/), 14 November 2025. In Ontario 77% of drivers use winter tyres.

I found no published total for the Conestoga Parkway or Highway 8, no count of motorcycles or convertibles by month, and no separate counts by direction. Those values are inferred or chosen below and are labelled that way.

## Player experience

At 8:30 on an October Tuesday the player stands on the north sidewalk of University Avenue between Lester and Phillip. A car passes about every two and a half seconds, in platoons that the signals release. About one vehicle in twelve is a truck. On Ring Road beside GSC a car passes every 19 seconds, so a student can cross between them.

At 3:00 the same sidewalk is quiet. One car goes by every two or three minutes on University Avenue, and Hickory Street stays empty long enough that a single pair of headlights is an event.

On Lester Street at 8:39 a grey compact SUV pulls out of a driveway. The player returns the next morning and sees the same vehicle, the same driver and the same turn, one minute earlier or later. On Thanksgiving Monday the vehicle stays in the driveway. If the player steals it on Wednesday, it does not leave on Thursday.

In a bad version traffic is a tap that opens and closes. Cars appear at random, no car is ever seen twice, every road rises and falls together, and Saturday looks like a quiet Tuesday. The builder must also avoid a second mistake, which is to delete a resident's car in view because a count has been reached.

The player hears and sees this item only through the vehicles that `traffic-driver-ai` drives. Nothing here grades the player, and there is no display to read.

## Behaviour and numbers

### How the count and the trips fit together

The count decides how many vehicles pass a point in an hour. The trip list decides who they are. For each road section and hour, the service first takes the confirmed trips of simulated residents. It fills the remaining number with standing trips, which are fixed trips of outside drivers. When the confirmed trips alone exceed the count, all of them still run and the service reports the surplus. It never removes a resident's trip to meet a count.

### Vehicles per hour

Use `V = AADT × D × M × H` for every section except Ring Road, the expressways and the mall approaches. V is vehicles per hour in both directions together. Each direction gets half. The half is chosen because none of the sources separates directions.

**AADT.** Take the regional value on regional roads and otherwise the newest Kitchener value. When the two disagree on one segment, use the regional value, because it was edited most recently. A section without a value uses the median of Kitchener segments of the same class counted since 2015, marked `inferred`.

| Class | Median AADT | Middle half of the segments |
|---|---|---|
| Local | 663 | 347 to 1,171 |
| Collector | 2,345 | 1,460 to 4,073 |
| Arterial | 16,241 | 11,122 to 20,781 |

Waterloo's own streets, which include Columbia, Lester, Sunview and Hickory, always use this table. The study at Columbia and Albert supports it. If each street carries half of the 3,092 vehicles entering in the afternoon peak, Columbia carries 1,546 in both directions together. The formula gives 16,241 × 1.073 × 1.014 × 0.0850 = 1,502, which is 3% lower.

**D, the day factor.** Use 1.073 from Monday to Friday, 0.88 on Saturday and 0.755 on Sunday and statutory holidays. The measured weekend ratio is 18,502 / 24,280 = 0.762. The factors preserve the weekly mean, because 5 × 1.073 + 0.88 + 0.755 = 7.00, and the average weekend factor over the weekday factor is 0.762. The split between Saturday and Sunday is chosen because the source reports one weekend figure. On 25 December and 1 January use 0.45, chosen because almost every workplace and shop is closed.

**M, the month factor.** From January to December use 0.94, 0.96, 0.99, 1.00, 1.03, 1.04, 0.98, 0.99, 1.04, 1.04, 1.014 and 0.976. They sum to 12.0. November over July is 1.014 / 0.98 = 1.035, which is the measured rise at Columbia and Albert. The other months are chosen to give a mild spring and autumn peak and a winter low.

**H, the hour share.** On weekdays divide these hourly numbers by their sum of 24,308, starting at midnight: 152, 66, 46, 29, 49, 185, 600, 1,080, 1,665, 1,356, 1,232, 1,356, 1,612, 1,539, 1,656, 1,832, 1,975, 2,066, 1,825, 1,488, 988, 761, 468 and 282. The 8:00 value replaces the 1,572 of Regional Road 24 with 2,066 × 2,492 / 3,092 = 1,665, so that the city morning peak matches Columbia and Albert. On weekends and holidays use these chosen percentages, starting at midnight: 1.6, 1.0, 0.7, 0.4, 0.4, 0.6, 1.2, 2.2, 3.6, 5.2, 6.6, 7.6, 8.1, 8.2, 8.1, 7.8, 7.4, 6.9, 6.1, 5.0, 4.0, 3.3, 2.5 and 1.5. They sum to 100. They are chosen because Saturday counts on Ring Road rise from 28 at 7:00 to one broad afternoon level (77 at 13:00 and 74 at 16:00) and have no morning peak, and because people drive home later at night.

Hold the rate constant inside each clock hour, so that a whole-hour count equals the table exactly.

**Weather.** When at least 5 cm of snow has fallen in the last 24 hours, multiply V by 0.85. Rain changes nothing. Both rules are chosen, because the sources do not separate days by weather.

The formula at its ends and at the places the item names gives these results.

| Place and time | Arithmetic | Vehicles per hour |
|---|---|---|
| University Avenue, Lester to Phillip, Tuesday 6 October 2026, 8:00 | 17,997 × 1.073 × 1.04 × 0.0685 | 1,376 |
| The same place, 3:00 | 17,997 × 1.073 × 1.04 × 0.00119 | 24 |
| The same place, Friday 9 October, 17:00 | 17,997 × 1.073 × 1.04 × 0.0850 | 1,707 |
| Hickory Street, local, Tuesday 6 October, 8:00 | 663 × 1.073 × 1.04 × 0.0685 | 51 |
| Hickory Street, 3:00 | 663 × 1.073 × 1.04 × 0.00119 | 0.88 |
| King Street West, Francis to Victoria, Thursday 8 October, 17:00 | 6,890 × 1.073 × 1.04 × 0.0850 | 653 |
| Victoria Street South at King, Thursday 8 October, 17:00 | 22,507 × 1.073 × 1.04 × 0.0850 | 2,135 |
| Westheights Drive, Forest Heights, Tuesday 6 October, 3:00 | 5,572 × 1.073 × 1.04 × 0.00119 | 7.4 |
| Westforest Trail, Forest Heights, 3:00 | 983 × 1.073 × 1.04 × 0.00119 | 1.3 |
| Busiest arterial in the data, October weekday, 17:00 | 46,940 × 1.073 × 1.04 × 0.0850 | 4,452 |
| Quiet local street, January Sunday, 3:00 | 347 × 0.755 × 0.94 × 0.004 | 0.99 |

The largest value is 742 vehicles per hour in each of six lanes, which a signalled arterial can carry. No input gives a negative or zero rate.

### Ring Road

Ring Road uses its own counts. These are the medians of ten term Tuesdays (15, 22 and 29 September, 6, 20 and 27 October, and 3, 10, 17 and 24 November 2026). Each group holds the four quarter-hours of one hour.

| Hour | GSC, vehicles per quarter | DC, vehicles per quarter |
|---|---|---|
| 7 | 18, 21, 32, 40 | 2, 12.5, 18, 31.5 |
| 8 | 46, 57, 59, 44 | 30, 39.5, 44, 34.5 |
| 9 | 46, 38, 35, 42 | 34, 29.5, 29, 31 |
| 10 | 50, 36, 35, 33 | 36, 24.5, 29.5, 23.5 |
| 11 | 32, 37.5, 38, 36 | 26, 26, 31, 24 |
| 12 | 25.5, 31.5, 34.5, 38.5 | 18.5, 18.5, 23, 26 |
| 13 | 46.5, 37, 34, 28.5 | 33, 25.5, 25, 22.5 |
| 14 | 31, 36, 41.5, 36 | 24, 25, 31, 28 |
| 15 | 35, 35.5, 32, 34 | 25.5, 30, 21.5, 27.5 |
| 16 | 49.5, 40, 43, 37.5 | 44, 30.5, 32, 29.5 |
| 17 | 37, 39.5, 39.5, 28 | 24.5, 24, 25.5, 21.5 |

The 7:00 row at DC is low partly because the sensor cannot see before sunrise. Keep it, since no better count exists. Outside 7:00 to 18:00 use the 17:00 hour total (144 at GSC and 95.5 at DC) times the weekday number for that hour divided by 2,066. At 3:00 that gives 144 × 29 / 2,066 = 2.0 and 1.3 vehicles per hour. These night values are inferred. Never add the two sensors, because they are two cuts across the same loop.

Multiply by a phase factor, given here for GSC and then DC. Use 1 on fall and winter teaching weekdays and 0.87 and 0.85 on spring-term weekdays, taken from the August ratio. Use 0.78 and 0.77 in reading week, 0.98 and 0.99 in exams, and 0.73 and 0.71 on weekdays when classes and exams are over. Use 0.39 and 0.44 on Saturdays, 0.33 and 0.35 on Sundays and 0.20 and 0.21 on holidays. The day factor, the month factor and the weekday shape do not apply again. When several phases match, the order is holiday, weekend, reading week, exams, break, spring and teaching.

### Expressways

Truck volumes come from the 2016 data, using the middle of each range on one carriageway: 1,761 a day on Highway 7/8, 1,467 on Highway 85 and 2,671 on Highway 8. Total volume is inferred as trucks divided by a chosen 3% truck share. The share is chosen because the rural road's 8% would leave Highway 7/8 with only 22,013 vehicles a day on a carriageway, too few for the daily jams that `freeway-traffic-volumes` describes. The result is 58,700, 48,900 and 89,033 vehicles a day on one carriageway. Mark all three `inferred`. `freeway-traffic-volumes` replaces these rows when it ships.

Spread expressway trucks over the day at 2% per hour from 0:00 to 6:00, 4% at 6:00, 6% per hour from 7:00 to 17:00, 5% per hour from 17:00 to 20:00, 3% at 20:00 and 2% per hour from 21:00 to midnight. These shares sum to 100 and are chosen to follow the report's midday truck peak while keeping freight moving all night. At 3:00 on an October Tuesday one carriageway of Highway 7/8 carries 1,761 × 0.02 = 35 trucks. It also carries 56,939 × 1.073 × 1.04 × 0.00119 = 76 light vehicles, so about one vehicle in three is a truck. On Highway 8 the numbers are 53 trucks and 115 light vehicles.

### Fairview Park Mall

The eleven lots hold 89,065 / 30 = 2,969 stalls, inferred from a chosen 30 m² for a stall and its share of the aisle. The parkade is not included until `parked-vehicles` supplies its count. On a December Saturday shoppers stay two hours. That is chosen above the 43-minute average because December visits include gifts and meals, and because 43 minutes would need more cars than the roads around the mall carry.

The occupied share of the stalls at each hour from 9:00 to 20:00 is chosen as 8, 25, 50, 75, 90, 95, 95, 85, 60, 30, 8 and 2%. In each hour, departures are the greater of the mean occupancy divided by two hours and the net fall. Arrivals are the net change plus departures, and never less than zero. From 14:00 to 15:00 the lots hold 2,821 cars, with 2,821 / 2 = 1,410 in and 1,410 out. From 17:00 to 18:00 occupancy falls by 891. Two-hour turnover alone would give only 668 departures, so the hour has 891 out and none in. On other Saturdays use 60% of these shares, and on weekdays use 45%, both chosen.

On the approach roads V is the greater of the table value and the mall movements plus 0.4 of the table value. The 0.4 is the chosen share of traffic that passes the mall without stopping. For 14:00 on Saturday 19 December the table gives 2,470 on Fairway Road South, 709 on Kingsway Drive and 781 on Wilson Avenue, 3,960 together. The rule gives 2,821 + 1,584 = 4,405, which is 11% more.

### Turning volumes into trips

A build tool makes a route table once. It lists candidate routes between gateways, driveways, lots and workplaces. A gateway is a road end at the edge of the simulated map. The tool starts every route at a chosen weight of 10 for routes that cross the whole corridor, 3 for shorter ones and 1 for those that use one section. It then multiplies each weight by the geometric mean of count divided by assigned flow over the route's sections, and repeats this up to 200 times. I ran this on the six University Avenue sections (19,225, 18,093, 17,997, 26,034, 17,529 and 16,694). The largest error was 27% after one pass, 4.6% after 20, 0.2% after 50 and 0.01% after 100, and 35% of the traffic at Lester drove the full length.

The table passes when every section is within 5% of its count, or within 5 vehicles per hour where the count is below 100. The tool prints the sections that fail and exits with an error. A difference between neighbouring sections is carried by routes that start or end at the driveways and lots between them.

Within an hour a route has N trips, where N is its rate plus the fraction left over from the hour before, rounded down. Trip i of N departs at `(i + u) / N` of the hour, where u is a fixed draw from 0 to 1. Hickory Street at 0.88 vehicles an hour therefore gets 88 vehicles in 100 such hours, and most of those hours have exactly one.

### Who drives

Every draw is `fnv(key)`. It is the 32-bit FNV-1a hash of the ASCII key, starting from 2,166,136,261 with multiplier 16,777,619. The result h becomes `(h XOR (h >>> 16)) / 2^32`. No draw uses a random number generator, so the same date gives the same traffic on every machine.

1. **Planned residents.** When `daily-routine-planner` has a drive for a person, use its departure, vehicle and destination without change.
2. **Fleet residents.** Until the planner exists, use `public/assets/population.json`. It holds 1,595 vehicles in 1,000 households, or 1.595 per household against 1.62 in the survey. Of these, 884 can be matched to a licensed offsite worker who is not already matched. Each such worker leaves at shift start minus travel time minus a 10-minute margin, plus a daily shift of `-4 + 8 × fnv(vehicle|date|depart)` minutes. The margin and the four minutes are chosen so that a neighbour would call the car punctual but not mechanical. Travel time is the route length at 30 km/h, and an offsite workplace without an address is 5.0 km away, the survey median, or 10 minutes. The return trip leaves at shift end plus the same kind of shift, using the word `return`. Each vehicle also makes other trips, so that a weekday averages 3.56 / 1.62 = 2.2 per vehicle.
3. **Outside drivers.** The rest are standing trips. The key is gateway, route, hour and trip number. Of these, 70% keep the same key every weekday, which is chosen because commuting and school repeat while shopping and visits vary. The other 30% swap places. On each date, the n varying trips of a route and hour take each other's identity, so that trip i uses the key of trip `(i + floor(n × fnv(route|hour|date))) mod n`. The key fixes the vehicle and the driver, and the trip number and u fix the minute. Most outside vehicles therefore also pass at about the same minute each morning. No vehicle is used twice in the hour, and the number of outside drivers does not grow from day to day.

A grey compact SUV on Lester Street is the fixed example. Vehicle `v0288` belongs to Jordan, `p0932`, in household `h0369`, who works in an office from 9:00 to 17:00. Its home driveway is `219954650` in `tools/city-driveways.json`, which runs from (575.3, −492.29) to the street at (562.53, −483.9). Its paint is `797e83`, a grey already in the traffic palette. It stands with its nose to the street, drives the 15.3 m of driveway at 1.5 m/s in about 10 s, turns right onto Lester Street and leaves by the Columbia Street gateway. The parked direction and the speed are chosen so that the first version needs no reversing. The base departure is 9:00 minus 10 minutes minus 10 minutes, or 8:40. The draws give 8:43:25 on Monday 5 October 2026, 8:38:56 on Tuesday, 8:38:48 on Wednesday, 8:38:08 on Thursday and 8:40:22 on Friday.

Only one of the 1,595 fleet vehicles has a placed home today, so this binding is an estimate. The other fleet vehicles are bound to the 533 mapped driveways in order of `fnv(vehicle|home)`. The 244 driveways at least 5 m wide take two vehicles side by side and the other 289 take one, a chosen limit that gives 777 places. The remaining 818 vehicles start at a gateway. Store the bindings in the item's own data as `estimated` and never commit them to `Residents`. When `building-occupancy-registry` gives a real home, its answer wins from the next midnight.

### Vehicle mix

A resident's own vehicle is never changed. The mix is corrected only through the standing trips. For each new standing trip, compute the target count minus the actual count for each class on that route in the current hour, and choose the class with the largest shortfall.

- **Light vehicles** are 34.9% cars, 45.1% multi-purpose vehicles, 13.5% pickups and 6.5% vans.
- **Trucks** are 8% of V on weekdays and 3% on weekends on sections open to trucks for 24 hours. On sections with limited hours the shares apply only inside those hours. On sections closed to trucks, delivery trucks are 1% from 7:00 to 19:00 and 0 at other times, chosen to cover parcels and moving vans. Kitchener's truck access field sets the rule there. In Waterloo, arterials count as open and other streets as closed until `truck-route-and-load-signs` supplies the routes. Ring Road counts as closed.
- **Motorcycles** are 1.2% of V in July and August in dry daylight at 8 °C or warmer. This is chosen as just under half of their 2.6% share of registrations, because they are ridden less than cars. For the months from January multiply by 0, 0, 0, 0.35, 0.7, 0.95, 1, 1, 0.8, 0.45, 0.1 and 0. Multiply by 0.2 in rain, 0.5 at night and 0.3 below 8 °C, and use 0 on snow or ice. These multipliers are chosen to follow the April to October season in the `motorcycles-and-scooters` entry.
- **Convertibles** are 2% of cars. From 15 November to 15 April, 70% of them are stored and make no trips. The roof is down when it is dry, daylight and at least 18 °C. All four values are chosen, since no source counts them.
- **Winter tyres** are on a light vehicle when `fnv(vehicle|tyres) < 0.77`. They go on 20 October plus `fnv(vehicle|fit) × 51` days, so the last are fitted on 10 December. They come off 1 April plus `fnv(vehicle|unfit) × 39` days, so the last come off on 10 May. The dates are chosen around the first frosts and the last snow. For `v0288` the draw is 0.726, so it has winter tyres, fitted 28.9 days after 20 October, on 17 November.

On University Avenue between Lester and Phillip at 14:00 on Saturday 18 July 2026, V is 17,997 × 0.88 × 0.98 × 0.081 = 1,257. In dry weather that holds 1,257 × 0.012 = 15 motorcycles and 1,257 × 0.349 × 0.02 = 9 convertibles. At 14:00 on Tuesday 20 January 2026, V is 17,997 × 1.073 × 0.94 × 0.0681 = 1,237, with no motorcycles, 1,237 × 0.349 × 0.02 × 0.3 = 3 convertibles and 1,237 × 0.08 = 99 trucks.

GRT buses belong to `grt-bus-fleet`. A bus that passes a section counts toward V, so standing trips fill the rest.

## States and edge cases

A trip moves through `planned`, `armed`, `departing`, `moving` and `arrived`, or it ends as `cancelled` or `displaced`.

1. At 120 seconds before departure the trip becomes `armed`. The vehicle, driver, route and minute are now final. Other items can observe it from this moment. The 120 seconds are chosen to give a driver time to walk to the vehicle.
2. At departure the driver must be in the vehicle and the way must be clear. Then the trip is `departing`, and `traffic-driver-ai` receives it.
3. When the vehicle has joined its first lane, the trip is `moving`, and it counts on each section as it crosses that section's line.
4. At the destination the trip is `arrived`, and the vehicle passes to `parked-vehicles`. At a gateway the vehicle is removed only when it is outside the map edge and out of the player's view.

**Driveways and stalls.** Navigation has no driveway or stall edges for cars today. The adapter therefore moves a departing vehicle along the driveway stroke to the lane, and hands it to the driver model when its whole body is on the lane. It enters only when no vehicle on that lane is due within 6 s, which is chosen as a comfortable gap for a right turn. When `traffic-driver-ai` adds stall edges, that route wins.

**Before departure.** `parked-vehicles` keeps a vehicle in its driveway between trips. Until it exists, the adapter places the vehicle there when its page loads, or at the end of its return trip, as a `Traffic` vehicle at rest. It does this for driveways in the loaded pages only. Vehicles at rest do not count toward the limit of 800 driven vehicles. `src/motors.ts` draws at most 136 near and 468 distant vehicles of one body and skips the rest without a message, so the adapter places a vehicle at rest only while its body has room, and reports the ones it left out. Today a resident cannot board a car alone, because `src/cabins.ts` acts only for the player. The driver therefore takes the seat while the vehicle is out of view, at most 10 minutes before departure. If the player watches the vehicle for all of that time, the driver is seated when the trip becomes `armed`, and the report counts it as `unboarded`. When `traffic-driver-ai` provides boarding, that replaces both rules.

**Blocked departure.** If a person, a vehicle or the player is within the driver's path, the vehicle waits. It tries again every 2 seconds. After 10 minutes the trip is cancelled with the reason `blocked`. Both values are chosen. A vehicle never appears within 93 m of the player, which is the exclusion `Traffic` already uses, except when it starts from a parked vehicle that the player can already see.

**Theft, damage and death.** When a vehicle is stolen, towed, undriveable or destroyed, its trips are cancelled until it is back at its owner's parking place and driveable. Its place in the count goes to a standing trip in the next hour. When the driver is dead, arrested or in hospital, the trip is cancelled. If another permitted driver of the household has the same trip in the planner, that driver takes it.

**Holidays and absences.** Fleet residents make no work trips on statutory holidays, on weekends or on dates outside their shift pattern. Standing trips follow the holiday count.

**Closed roads.** When a section closes, `navigation` finds a new route for trips that have not yet reached it. Trips without another route are cancelled, and `volume` reports the section as closed with a rate of 0. The diverted trips are added to other sections as a reported surplus.

**Time jumps.** When the clock jumps, every vehicle already on the road stays and finishes its route. That is what `game-clock` and `tests/traffic-clock.test.mjs` require, and it wins over the count. New arrivals follow the new hour at once. Trips whose departure was skipped are resolved without driving. The vehicle is placed at the trip's end if that place is out of view, and otherwise the trip is cancelled.

**Roads that are not loaded.** In the game today `Traffic.advance` admits arrivals only where the road end lies in a loaded page, and vehicles in other pages stand still. With the player on University Avenue I counted 143 vehicles at 8:30 and still 146 after a jump to 3:00. This item replaces that rule. A trip outside the loaded pages moves by time alone, at its section speed from its departure. It enters the loaded area where its route crosses the page border, at the minute it would be there. If that point is in the player's view and within 274 m, the picture limit of `Traffic`, or if it is within 93 m, the vehicle waits until it is not. A vehicle that leaves the loaded area continues by time in the same way.

**Fast travel and streaming.** When a page becomes ready, trips that should be on its roads are placed at the point they would have reached at their section speed. The service asks `world-streaming` for the page and places vehicles only in the batch for that page and generation. If the page fails or the player leaves, the batch is rolled back and the trips go on by time alone. A late result from an earlier generation is discarded and changes nothing.

**Limit on active vehicles.** At most 800 vehicles are driven at once. The current loop reaches 676 over the whole map on a Friday at 17:00 on the bench, so 800 leaves an 18% margin. With pages streaming I saw 102 to 166 in the game. Above the limit, standing trips farther than 300 m from the player and out of view move by time alone, the farthest first. Resident trips and trips within 300 m always stay active.

**Failure to load.** If the count table or the route table is missing or fails its checksum, the service starts with the class medians, sets `status` to `degraded` and logs one error. If the item stops, existing vehicles finish their routes, no new ones enter, and its schedules and subscriptions are removed. On restart it reads the saved trips and continues with the next departure, so no trip runs twice.

**Saved state.** Save version 1 under `waterloo.thing.1.traffic-population-mix`. It holds the active resident trips, the displaced vehicles, the fraction left over for each route and the last departure handled. Standing trips are not saved, because the date and hour recreate them. An unreadable save is dropped, and the service starts from the current time. There is no old saved value to migrate.

## Interfaces

Put the code in `src/things/traffic-population-mix/`, the build tool and checks in `tools/things/traffic-population-mix/` and the compiled tables in `public/assets/things/traffic-population-mix/`. Register `thing.ts` with the feature host under the ID `traffic-population-mix`.

### What this item provides

- `volume(section, epochMs)` returns the total rate and the rates of light vehicles, trucks, motorcycles and convertibles, the evidence (`counted`, `inferred` or `chosen`), the source and count year, and whether the section is closed. `ambience-roads-and-highways` reads it for distant traffic beds.
- `observed(section)` returns the last hour's passages, the mean speed and the number of waiting vehicles. `radio-news-and-traffic-reports` announces a slowdown from it.
- `trips(filter, from, until)` and `trip(id)` return the person, vehicle, origin, destination, purpose, departure and state. `vehicle-occupants-and-cargo` uses the purpose and the person to choose passengers and loads.
- `next(port, epochMs)` returns the next entry at a road end or driveway, and `acknowledge(id, state)` records what the driver did with it.
- `request(owner, trip)` adds a trip, and `cancel(owner, id, reason)` ends one. `commute-mode-choice` uses them to replace a fleet resident's default drive with a bus, a walk or another drive.
- `override(owner, {sections, from, until, factor, add, mix})` changes demand and returns a removal function. `event-traffic-surges` uses `add` for arrivals and `factor` for closures. Several factors multiply and several additions sum. The result is kept between 0 and 1,900 vehicles per hour per lane, a chosen lane limit.
- `replaceSections(owner, rows)` swaps count rows. `freeway-traffic-volumes` uses it for the expressways.
- `subscribe(owner, fn)` sends `armed`, `departed`, `arrived`, `cancelled` and `surplus` events after the state is committed. `street-crossing-behaviour` uses `observed` for the usual gap on a street, and takes the actual vehicles from `traffic-driver-ai`.
- `season(vehicle, epochMs)` returns winter tyres, stored and roof down.

### What this item uses

- [Game clock](game-clock.md): `now`, `at`, `calendar`, `registerSchedule`, `participate` and `subscribe`. The bridge in `src/main.ts` keeps calling `traffic.clock`.
- [World streaming](world-streaming.md): `register`, `current`, `on` and the provider batch with `publish`, `rollback` and `dispose`.
- [Building occupancy registry](building-occupancy-registry.md): `home`, `work`, `anchor`, `access` and `subscribe`. It is not built. Until then use the estimated driveways above.
- [Employers and workplaces](employers-and-workplaces.md): positions and shifts. It is not built. Until then use the shifts in `population.json`.
- [Resident model](resident-model.md): `Residents.get`, `household`, `current`, `resolve`, `alias`, `role`, `driver` and `subscribe`.
- [Navigation](navigation.md): `project`, `quote`, `plan`, `cancel` and `drive`.
- [Off-screen city simulation](offscreen-city-simulation.md): nothing yet. `registerOperator` takes a fixed list of service units, so ordinary cars move by time in this item. The draft of `traffic-driver-ai` adds a private class there. When it exists, that service owns the trips outside the loaded pages.
- [Vehicle handling physics](vehicle-handling-physics.md): `setCondition(handle, cond)`. This item supplies only the winter or all-season tyre state. `winter-driving-traction` turns that state into `cond.grip` on each wheel, and until it exists every tyre keeps the grip of its row.
- [Vehicle framework](vehicle-framework.md): `registerSource`, `spawn`, `retire` and `read`. It is not built. Until then `Traffic` creates the vehicles.
- [Events calendar](events-calendar.md) and [course timetable](uw-course-timetable.md) supply holidays and university phases through the clock.

Three dependencies have no accepted spec, so these are the hooks this item needs from them.

- `vehicle-catalogue` must provide rows with class, body style, palette and fleet share, and a draw that takes a class and a number from 0 to 1. Until it exists, cars use traffic body 0 for 45%, body 3 for 25% and body 2 for 30%, and multi-purpose vehicles, pickups and vans use body 1. Paint comes from the 21 existing colours by `fnv(vehicle|coat)`. A truck, motorcycle or convertible has no body today. Its trip is replaced by a light vehicle and listed as `substituted`, so the volume stays right and the gap is visible in the report.
- `traffic-driver-ai` must take trips from an outside source and report what became of them. Its draft, which is not accepted yet, names `Drivers.registerTripSource`, `get`, `near` and `on` with the events `spawned`, `stuck`, `recovered`, `crashed`, `parked` and `retired`. This item registers as that source and replaces the built-in one. It turns `spawned` into `moving`, `parked` and `retired` into `arrived`, and `crashed` into a check of whether the vehicle can still drive. It counts passages at gates itself from the vehicle positions, so it needs no crossing event. If the names change, only the adapter `src/things/traffic-population-mix/driver.ts` changes. Until that item exists, the same adapter feeds the current loop in `Traffic`.
- `vehicle-damage-and-deformation` must report `driveable(vehicle)` and an event when it changes. Until it exists, every vehicle that `vehicle-framework` or `Traffic` still holds is driveable, unless the player has taken it.

When rules conflict, a vehicle in view wins over a count, a planner trip wins over a fleet trip, a fleet trip wins over a standing trip, and an event override wins over the mall rule.

### Existing code

| Code today | What happens to it |
|---|---|
| `src/traffic-hours.ts`, `trafficDemand(hour, day, campus)` | It stays unchanged for a `Traffic` that has no service. `src/traffic.ts` and `tests/traffic-clock.test.mjs` are its only importers. The draft of `traffic-driver-ai` also keeps it for its built-in source. The build tool copies the hourly numbers into the compiled table once, with the 8:00 correction. |
| `Lane.volume`, `campus` and `entering` in `src/traffic.ts` | With the service, entries come from `next` and these fields are not read. Without it they work as today. The 93 m exclusion and the clear-gap test apply in both cases. |
| `Traffic.demand` and `campusDemand` | They keep today's values. With the service they decide nothing. |
| `Traffic.clock` | It stays, with the same calls from `src/main.ts` lines 673 and 829. It passes the hour on and moves no vehicle. |
| `spawn()` body and paint draws, `choose()` | With the service, milestone 1 replaces `choose` with the trip's route and milestone 2 replaces the body and paint draws. Turns forced by `guidance` still win. |
| `residentSpawn` in `src/things/resident-model/sources.ts` | Today it calls `Residents.driver(800000 + id)` for each new vehicle. `driver` adds one to `state.spawn` and creates a new `traffic` resident every time, so no driver ever returns. From milestone 2, a trip that has a person calls `Residents.alias(800000 + id, person)` instead. An outside driver is `Residents.role('traffic-mix', key)`, which returns the same resident whenever the key is the same. Create the role only when the trip becomes `armed`. The old call stays for vehicles without a trip. |
| `transfer`, `parkDistant`, `covered` and `away` | With the service, `parkDistant` hands a vehicle to its trip, which goes on by time, and `transfer` takes back the trips that are now inside. Without the service they work as today. |
| `visible`, `playerCar`, `tick` | They stay until `traffic-driver-ai` replaces the loop. |

`new Traffic(...)` without the service keeps today's metering, random draws and `trafficDemand`, so its tests and tools need no change. They are `traffic`, `traffic-clock`, `free-roam`, `driver-return`, `driver-contact-play`, `driver-opening-play`, `driver-interrupt-play`, `albert-university`, `phillip-exit`, `response`, `junction-control-and-signal-timing` and `world-streaming` in `tests/`, and the `navigation`, `perception`, `offscreen-city-simulation`, `junction-control-and-signal-timing` and `physics-and-ragdoll` folders in `tools/things/`. The readers `cabins`, `neighbours`, `shift`, `response`, `sound` and the capture harness use `cars` and `visible`, which do not change. `src/city-state.ts` drops saved `driver/` keys on load. That stays, and this item saves its own trips.

The service attaches in `src/main.ts` directly after `new Traffic(...)` at line 210, before the first arrival. The vehicles that the constructor placed are then replaced by the trips that should be under way at that instant, before the first frame is shown. The bus shift (`src/shift.ts`) and the police response (`src/response.ts`) keep control of the vehicles they hold through `guidance` and `handoff`. A held vehicle is `moving` until they release it.

## Coverage

The compiled table covers every public road section in both cities. The Kitchener layer has 5,434 segments, the regional layer 3,374 with counts and the Waterloo layer 3,475, for 12,283 rows before duplicates are merged. In Kitchener 991 segments have counts from 2020 or later, 968 from 2015 to 2019, 710 from 2005 to 2014 and 2,408 older. A further 346 have no year and 11 have no count. Each row keeps its year and evidence level. At 24 bytes a row the table is 295 kB.

The game map today is a circle of about 1,300 m around the campus. It holds 41 lanes with a total length of 68.2 km. University Avenue has 11.0 km of lane, Westmount Road 10.9 km, Columbia Street 10.5 km, Erb Street 7.2 km and Ring Road 5.3 km. The first four milestones run on these roads. King and Victoria in Kitchener, Fairview Park Mall, Forest Heights and the expressways are outside the circle, so nobody can stand there yet. The last milestone compiles and tests their demand through the service. Their vehicles appear when `world-streaming` marks the page as playable, without another change here.

There are no art variants. The classes and their shares are listed under Vehicle mix.

## Art direction

This item has nothing of its own to see. Its budget is zero triangles, zero draw calls and zero texture memory. Vehicle bodies and their distant versions belong to `vehicle-catalogue` and `vehicle-framework`, and this item changes neither, so it needs no comparison of reduced detail.

Its compiled data is at most 2 MB. Its work is at most 0.3 ms per simulation step at the 95th percentile and at most 2 ms in any one step, both chosen. The whole current traffic loop took 23.4 s for 28,800 steps with 532 cars in my Node run, or 0.81 ms a step, so the service may cost about a third of that.

## Milestones

```json
[
  {
    "title": "Counts set how many vehicles use each campus street",
    "goal": "Compile the count, hour, day, month and phase tables and the route table, meter the 41 current lanes from them in place of trafficDemand, bring vehicles in at the borders of loaded pages, and deliver walk.trafficMix with pinned dates, screen-line counters and a headless bench."
  },
  {
    "title": "The same vehicles and drivers return each working day",
    "goal": "Give every moving vehicle a stable person, vehicle, route and departure from the fleet and the standing trips, bind estimated driveways, and show v0288 leaving Lester Street on consecutive mornings and staying home on a holiday."
  },
  {
    "title": "Trucks, motorcycles, convertibles and winter tyres follow the season",
    "goal": "Correct the class mix through standing trips by road, hour, month and weather, expose seasonal vehicle state, and report every class that still lacks a body as substituted."
  },
  {
    "title": "Trips survive jumps, travel, blocked driveways, theft and reloads",
    "goal": "Add the trip states, the active limit, page batches, off-screen handover, closures, overrides, saved trips and restart, with no vehicle removed in view and no trip run twice."
  },
  {
    "title": "Both cities have their real traffic",
    "goal": "Compile all sections of Waterloo and Kitchener with the expressway and Fairview Park rules, resolve homes and workplaces through the registries where they exist, and pass the coverage report for every named place and hour."
  }
]
```

## Acceptance checks

**Bench.** Milestone 1 delivers `node tools/things/traffic-population-mix/check.mjs bench --at ISO --seconds N --out DIR`. It builds `Traffic` in Node with the service, places the player at (−600, 900) away from every gate, steps at 1/8 s and writes JSON. It has no camera. I ran the same setup against the current game with a scratch script. The gates below each stood on the named lanes and counted passages, and one hour took between 1 and 79 seconds to run. A gate counts a vehicle of the named street whose path crosses the line within 22 m of the point, in either direction. With the service, the bench starts 600 s early to fill the roads and does not count that time. My runs counted from the start, because the current loop fills its roads when it is created.

| Gate | East, south (m) | Lane direction (east, south) | Today, Tuesday 8:30 to 9:30 | Today, 3:00 to 4:00 | Today, Friday 17:00 to 18:00 |
|---|---|---|---|---|---|
| UNI, University Avenue, Lester to Phillip | 550.61, −276.63 | −0.902, 0.431 | 1,169 | 25 | 1,407 |
| GSC, Ring Road | −10.1, −432.67 | −0.452, −0.892 | 449 | 16 | 419 |
| DC, Ring Road | 33.65, −357.23 | −0.582, −0.813 | 450 | 16 | 417 |
| HICK, Hickory Street | 619, −713.13 | −0.893, 0.45 | 121 | 2 | 151 |
| COL, Columbia Street | −298.32, −559.84 | −0.899, 0.438 | 1,282 | 33 | 1,597 |

**Game views.** Open `?qa` in headless Chrome with Metal at 960 × 540, scale 1, with the capture harness (`prime`, `settle`, `draw`) as in `tools/world/findings/spec-ambient-population-density/observe.mjs`. Pin the time and sky with `walk.clockQA.pin(instant, sky)`, travel with `await walk.go(x, z, yaw, pitch)`, wait for `__take.drain()`, then advance with `__take.advance(tick)` at 1/60 s. In my runs a tick took 13 to 111 ms and mostly about 50, so 66 s of play takes about three and a half minutes. Longer counts therefore run on the bench. CHASE is the normal player camera behind the player. Yaw and pitch are in radians, 0 yaw looks north and positive pitch looks down. Wide cameras give height above the player's ground. The weather is Clear unless a check names another.

| Name | Player pose: east, south, yaw, pitch | Wide camera: east, height above the player, south, yaw, pitch | What I saw there |
|---|---|---|---|
| UNI-N, UNI-WIDE | 545.6, −283.2, −1.5776, 0.08 | 520, 18, −300, −2.132, 0.42 | North sidewalk of University Avenue, 143 vehicles in the loaded pages and 26 within the picture limit |
| RING, RING-WIDE | −18, −424, 0.3743, 0.08 | 10, 14, −392, 0.4636, 0.3 | The walk beside GSC with Ring Road on the right, 168 vehicles in the loaded pages. The wide camera looks along the whole road and the light rail tracks |
| HICK-E, HICK-WIDE | 606, −719, −1.6588, 0.08 | 598, 18, −731, −2.2048, 0.45 | Hickory Street at night under street lights, with houses on both sides. After opening the page at 3:00, 7 vehicles in the loaded pages and none within 60 m |
| LES, LES-WIDE | 552, −476, −0.9505, 0.08 | 540, 14, −470, −1.0191, 0.4 | West side of Lester Street, facing three bungalows. Driveway `219954650` leads to the right-hand one, which has two pale garage doors, and it is empty today |
| ALB, ALB-WIDE | 838, −432, 2.5213, 0.08 | 852, 20, −400, 1.1384, 0.55 | The corner of Albert Street and University Avenue, at 17:00 with 98 vehicles in the loaded pages. The wide camera looks down on the junction |

I travelled to every pose on 24 December 2026 at the dates, times and skies in the checks. `walk.go` succeeded, `walk.info().blocked` was false, and the named road was in the picture each time. Vehicles moved at every place.

`walk.trafficMix` is the test control from milestone 1. `gate(name)` returns passages by class since the last `reset()`, `plan(from, until)` lists the entries with their keys, and `state()` returns the counts of trips by state. Milestone 2 adds `hold(vehicle)` and `vehicle(id)`. Milestone 3 adds `classes()`, `season(id)` and `weather({airC, snow24hCm})`, which forces the two weather inputs of this item. Milestone 4 adds `block(id, on)`, `displace(id, reason)`, `close(section, on)` and `limit(n)`. All draws are fixed by date and key, so no seed is needed. Counts pass within 5%, or within 5 vehicles when the expected number is below 100, unless a check says otherwise.

1. Milestone 1, player view. At UNI-N at 8:30 on Tuesday 6 October 2026, with CHASE, call `reset()` and advance 66 s, one full signal cycle. Gate UNI shows 1,376 × 66 / 3,600 = 25 vehicles, within 10 because the signals release platoons. Vehicles are visible on University Avenue in the picture.
2. Milestone 1, wide view. At RING at the same time, with RING-WIDE, advance 60 s. Gate GSC shows 59 / 15 = 4 vehicles, within 3, and every vehicle on the road in the picture is a trip in `plan`. On the bench from 8:30 to 8:45, GSC shows 59 and DC shows 44, the measured medians, each within 6. Today's loop shows 449 an hour at GSC, or about 112 in 15 minutes.
3. Milestone 1, bench. Run 8:00 to 9:00 on Tuesday 6 October 2026. UNI shows 1,376, HICK shows 51 and COL shows 16,241 × 1.073 × 1.04 × 0.0685 = 1,241. Run 8:30 to 9:30. GSC shows 59 + 44 + 46 + 38 = 187 and DC shows 44 + 34.5 + 34 + 29.5 = 142.
4. Milestone 1, edge case, quiet hour. Open the page with its clock already at 3:00 on 6 October, so that no daytime traffic is left over. At HICK-E, with CHASE and HICK-WIDE, advance 60 s. At most one vehicle is moving within 60 m. On the bench from 3:00 to 4:00, UNI shows 24 within 5, GSC shows 2 within 2, and HICK shows 0 or 1. Then run `check.mjs plan --hours 100 --at 2026-10-06T03:00 --route HICK`, which plans that same hour 100 times in a row and passes the fraction on each time. Hickory has 88 entries within 1.
5. Milestone 1, edge case, reading week. At RING at 8:30 on Tuesday 13 October 2026, with CHASE, advance 60 s and see traffic on Ring Road. On the bench from 8:30 to 8:45, GSC shows 59 × 0.78 = 46 and DC shows 44 × 0.77 = 34, each within 6.
6. Milestone 1, performance. Run the bench on Friday 9 October 2026 from 17:00 to 18:00. UNI shows 1,707. The active vehicles never exceed 800. The service's own work, timed around each call with the native clock, is at most 0.3 ms per step at the 95th percentile and 2 ms at the most. In the game at ALB, time the same calls with a reference to `performance.now` saved before `prime` replaces it, and find the same limits over 600 ticks. Attaching the service adds no object to `walk.scene`, so it adds no draw call and no triangle.
7. Milestone 2, player view. At LES at 8:38:30 on Tuesday 6 October 2026, with CHASE, advance 120 s. `v0288`, body 1, paint `797e83`, driver `p0932`, starts to move at 8:38:56 within 1 s from driveway `219954650`. It enters Lester Street at (562.53, −483.9) once the way is clear, which must be within 60 s. Repeat on Wednesday 7 October. The same vehicle, driver and first turn appear, and the departure is 8:38:48.
8. Milestone 2, wide view. Repeat the Tuesday run with LES-WIDE. The vehicle is in the driveway in the first frame, drives out along the driveway line to the street and is not replaced or moved between frames by more than its speed allows.
9. Milestone 2, edge case, holiday. At LES at 8:38:30 on Monday 12 October 2026, which is Thanksgiving, with CHASE, advance 120 s. `v0288` stays in the driveway and `trip` returns none for that morning.
10. Milestone 2, repetition. Use `plan` for 7:00 to 9:00 on Tuesday 6 and Wednesday 7 October at the UNI gate. Both days have the same count. Between 67% and 80% of the standing trips have the same vehicle in the same place on both days. The fixed 70% always match, and the varying 30% match only on routes where the two dates draw the same shift. Every vehicle that appears on both days has the same driver, body and paint.
11. Milestone 3, player view. At UNI-N at 14:00 on Saturday 18 July 2026, with CHASE and the air forced to 25 °C, advance 66 s. Traffic passes and any convertible has its roof down. On the bench for the hour UNI shows 1,257 vehicles, with 15 motorcycles within 2, 9 convertibles within 2 and 38 trucks within 3 (1,257 × 0.03 = 37.7) planned. Any class without a body is listed in `classes().substituted`, and its vehicles still count in the 1,257.
12. Milestone 3, wide view. At UNI-N at 14:00 on Tuesday 20 January 2026 in Snow, with UNI-WIDE and the 24-hour snowfall forced to 0 cm, advance 66 s. Traffic passes in the snow. On the bench UNI shows 1,237 vehicles, with 0 motorcycles, 3 convertibles within 1 and 99 trucks within 5. Of all the light vehicles planned that day, 77% within 3 points have winter tyres.
13. Milestone 3, edge case, limits. With the snowfall forced to 4.9 cm UNI is planned at 1,237, and at 5 cm at 1,237 × 0.85 = 1,051. `season('v0288')` gives all-season tyres on 16 November 2026 and winter tyres on 18 November. On Ring Road, which is closed to trucks, there are none at 3:00 and 1% of the count at 14:00.
14. Milestone 4, player view, time jump. At UNI-N at 8:30 on 6 October, advance 60 s and note every vehicle. Pin 3:00 on the same date and draw one frame. Every noted vehicle is still there and has moved less than 1 m. Advance 66 s with CHASE. No vehicle vanishes in view within 274 m. On the bench run 600 s from 8:30, jump to 3:00 and run 1,200 s. The vehicles are the same just before and just after the jump, and at most 25 remain at the end. Today's loop does the same with 536 vehicles at the jump and 15 at the end.
15. Milestone 4, wide view, blocked and stolen. At LES at 8:38:30 on 6 October with LES-WIDE, call `block('v0288', true)`, which places a standing person 2 m behind the street end of the driveway. The trip stays `departing` with no contact. Call `block('v0288', false)` at 8:41. The vehicle leaves within 2 s. In a second run call `displace('v0288', 'stolen')` before advancing. The trip is `cancelled`, and it is also cancelled on 7 October. After the vehicle is returned, the trip of 8 October leaves at 8:38:08.
16. Milestone 4, edge case, reload and late page. At LES reload at 8:39:30 while `v0288` is moving. It returns once, within 5 m of its saved place, on the same route. Then call `walk.go` to ALB and, without waiting for it, `walk.go` to LES. In the current game the first call is rejected with an `AbortError` and the second succeeds with no duplicate vehicle ID. The first batch is rolled back, no vehicle exists twice and the event list holds one `departed` for `v0288`. On the bench with `limit(100)` at 17:00 the active vehicles stay at or below 100, and every vehicle within 300 m of the player is still driven.
17. Milestone 5, player view. At ALB at 17:00 on Friday 9 October 2026, with CHASE, advance 66 s. Vehicles pass on Albert Street and University Avenue. On the bench for the hour, Albert Street at (831.97, −427.58) shows 2,345 × 1.073 × 1.04 × 0.0850 = 222, because it is a collector without a count.
18. Milestone 5, wide view. Repeat with ALB-WIDE. Each vehicle that crosses the picture has a person, a home or gateway, and a destination in `trip`, with no missing field.
19. Milestone 5, both cities, data check without a camera, because these places are outside the playable circle. Run `check.mjs cities --out DIR`. `volume` gives 653 on King Street West between Francis and Victoria and 2,135 on Victoria Street South at King, both at 17:00 on Thursday 8 October 2026. It gives 7.4 on Westheights Drive and 1.3 on Westforest Trail at 3:00 on 6 October. It gives 35 trucks and 76 light vehicles on one carriageway of Highway 7/8 and 53 and 115 on Highway 8 at the same hour. All are within 1%.
20. Milestone 5, edge case, the mall. In the same report for Saturday 19 December 2026, the Fairview Park lots hold 2,821 cars at 14:00, with 1,410 in and 1,410 out in that hour, and the three approach roads carry 4,405 together. From 17:00 to 18:00 there are 0 in and 891 out. No hour has a negative number.
21. Milestone 5, coverage. The report lists every section with its count year and evidence, no section without a rate, every section of the route table within its limit, and the 41 current lanes at their expected values. It lists the dependencies that are not built and the estimated homes. It does not fail because of them.

## Out of scope

- `traffic-driver-ai` owns steering, following, signals, turning, horns and reactions to the player.
- `vehicle-catalogue`, `motorcycles-and-scooters` and `semi-trucks-and-trailers` own the bodies and models.
- `parked-vehicles` owns the cars in stalls and driveways, including the bodies in the Fairview Park lots. `parking-manoeuvres` owns the search for a stall.
- `event-traffic-surges` owns game nights, Oktoberfest, Boxing Day, officers and drivers circling at the mall.
- `freeway-traffic-volumes` and `highway-and-merging` own Highway 401, jams, lane choice and merging.
- `goods-movement-truck-trips` owns the freight purpose, the dock and the overnight stop of each truck.
- `commute-mode-choice` owns the choice between driving and other modes. `regional-commuters-and-go-riders` owns rail commuters.
- `winter-vehicle-routines` owns scraping and warming up, and `winter-driving-traction` owns the effect of tyres on snow.
- `grt-bus-fleet` and `grt-network-and-timetables` own the buses.
- `vehicle-registry-and-plates` owns plates.
