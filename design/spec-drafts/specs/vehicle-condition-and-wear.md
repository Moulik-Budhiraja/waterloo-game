# Mileage, age, wear and breakdowns

## Summary

Every car in the city has an odometer, an age, worn parts and a service history. All of these come from its own key, so nothing is stored until somebody uses the car. A tired engine makes a car slower, thin brake pads make it stop later and bald tyres slide in the rain: a 2005 hatchback with 574,092 km takes about 1.6 times as long to reach 100 km/h as it did new. On a −20 °C morning about 1 car in 90 fails its first try, because its old battery cannot turn a stiff engine. Driving wears the parts further and can bring on a check-engine light, a dying alternator, a flat tyre or an overheating engine, always with a warning before the car loses power. Every repair goes through one service call, changes how the car drives at once and is written in its history, where a rolled-back odometer can be found out.

## References

I read each page on 2026-12-24 unless the entry says "search extract only". No gameplay footage was timed, because this computer cannot play video.

- [Global News, CAA calls in Waterloo and Guelph](https://globalnews.ca/news/4912403/caa-guelph-waterloo-cold), 2019-01-31. 181 calls on one day of a cold snap in Waterloo Region, and an old battery is about 5 years old. Take that failed starts cluster on cold mornings and old batteries.
- [Écodici, car will not start in the cold](https://ecodici.ca/en/car-battery-cold-wont-start-jump-start/), undated. About 50% of battery power at −18 °C and 25% at −30 °C, a battery life of 4 to 5 years, and slow cranking or clicking from a weak battery. Take the two power values and the sounds.
- [Batteries Plus, understanding battery ratings](https://www.batteriesplus.com/blog/power/crank-it-up), search extract only. At −18 °C an engine needs about 210% of its usual cranking effort. Take 2.1.
- [ADAC breakdown statistics, causes](https://vision-mobility.de/en/news/adac-statistics-breakdowns-continue-to-rise-even-with-electric-cars-the-starter-battery-is-failing-390210.html), 2026, for calls in 2025. Starter batteries caused 45.4% of breakdowns and engine management 21.8%. A search extract of the same statistics adds starter and alternator 10.4% and tyres 8.9%. Take the order of causes.
- [ADAC breakdown statistics by drive type](https://vision-mobility.de/en/news/adac-electric-cars-in-the-2026-breakdown-statistics-remain-better-than-combustion-engine-vehicles-390858.html), 2026. Breakdowns rise with age, and electric cars still fail mostly through the 12 V battery.
- [CarMD survey](https://www.prnewswire.com/news-releases/carmd-finds-nearly-half-of-drivers-have-a-dashboard-warning-light-on-check-engine-related-car-repair-costs-up-across-the-us-302125869.html), April 2024. 20% of drivers had the check-engine light on and 22% a tyre-pressure light. Take 20% for the fleet.
- [CarMD 2026 index](https://cdn.shopify.com/s/files/1/0934/4067/1876/files/CarMD_APR26VHI_Final.pdf?v=1776298967), April 2026, search extract only. Oxygen sensors and catalytic converters lead the repairs. Take the kinds of fault.
- [MotorWeek on Tire Rack's wet braking test](https://motorweek.org/this-just-in/tire-rack-testing-shows-tire-tread-influence-on-wet-braking/), undated. From 60 mph a Camry stopped in 205 feet on 11/32 inch of tread, 270 on 4/32 and 400 on 2/32. An F-150 took 216, 261 and 287. Take the ratios.
- [NHTSA tyre pressure rule](https://www.tiretraker.com/NationalSafetyActTPMS.pdf), search extract only. The lamp must light at 25% below the placard pressure, and tyres lose about 1 psi a month.
- [Geobrakes, when to replace pads](https://www.geobrakes.ca/fr/blog/post/when-to-replace-brake-pads), search extract only. New pads are 10 to 12 mm, are changed at 3 mm and last 40,000 to 80,000 km.
- [Canadian Vehicle Survey 2009](https://oee.nrcan.gc.ca/publications/statistics/cvs/2009/factsheet/summary.cfm?wbdisable=true), search extract only. Light vehicles averaged 16,196 km a year in Ontario, close to the catalogue's 15,000.
- `src/fleet-market.ts`, 52 Kitchener used-car listings of 2026-12-17. The ratio of real distance to 15,000 km a year has a median of 0.90 and a logarithmic spread of 0.31. I calculated both from the file. They set the odometers.
- [CP24 on odometer rollbacks](https://www.cp24.com/local/toronto/2026/05/15/new-report-finds-more-than-20000-vehicles-were-sold-with-rolled-back-odometers/), 2026-05-15. CARFAX Canada flagged 20,642 cars in 2025. Service records with a higher distance expose it.
- [Porsche 911 with 243,000 miles on a dyno](https://www.jalopnik.com/i-dyno-tested-my-1999-porsche-911-with-243-000-miles-1788130306/) and forum tests, search extracts only. Cared-for engines lose about 3% per 100,000 miles, and neglected ones 15 to 30%. The game sits towards the upper end.
- [GTA V engine health values](https://docs.fivem.net/natives/?_0x428CA6DBD1094446=), undated. An engine is perfect at 1,000, smokes and loses function at 300 and burns at 0. Take the order: a visible warning, then weakness, then failure. It gives no timing.
- [Jalopy guide](https://steamcommunity.com/sharedfiles/filedetails/?id=671720580), search extract only. Each part has its own condition. Take separate parts, and leave out the constant upkeep.

## Player experience

You walk up to an old grey hatchback on a January morning and press E. The existing dialog now says "2005 Seyori Alder Tourer · 574,092 km". You take the keys or steal it. The starter groans slowly, the HUD row reads "Weak battery", and nothing catches. You press W again and it groans more weakly. After a few tries there is only a click. You can get out at any moment and take a newer car, which starts at once.

In summer the same hatchback starts. It pulls away lazily and needs a few more metres to stop, more still in the rain on its bald tyres. A car with 20,000 km on it feels tight and quick.

If you keep a car, small things appear. "Check engine" lights, and the engine may feel a little weaker. "Tyre pressure low, rear left" gives you almost three minutes before a punctured tyre is flat. "Engine hot" gives you time to pull over. If you ignore it, power fades and finally the engine stops while you still steer and brake. After about three minutes of cooling it starts again.

A good version gives each car a character that you can explain from its age and distance. Every failure is announced first, and leaving the car is always possible. A bad version fails at random, stops a healthy car, hides the reason, demands chores, or makes the difference too small to notice. A petrol car with an engine loss of at most 0.10 never fails to start through this item down to −30 °C while its battery is less than 3 years old and at least 85% charged. The margin at that limit is 1.07.

## Behaviour and numbers

### Where a car's condition comes from

`baseline(key, body, instant)` is a pure function. It uses the row, year and power that the catalogue's `rowOf` gives for that key, and the catalogue's `draw` rule with the prefix `vehicle-condition/1/SALT/KEY` in place of `vehicle-catalogue/1/SALT/KEY`. `r(x)` below is that draw with salt `x`, at least 0 and below 1. The 1 is the assignment version.

|Value|Rule|Source|
|---|---|---|
|In service|1 July of the year before the model year, 00:00 Toronto, plus `r(sold)` × 365 days|chosen, because model years go on sale in the summer before|
|Age `a`|instant minus in service, in years of 365.25 days, at least 0.02|chosen floor of one week|
|Yearly distance|15,000 × 0.90 × exp(0.31·z) km. `z = sqrt(−2·ln(1 − r(km1)))·cos(2π·r(km2))`, limited to ±2.5|fitted to the 52 listings|
|Distance `km`|yearly distance × `a`||
|Neglect `n`|0.6 + 2·`r(care)`², so 0.6 to 2.6, mean 1.27|chosen, so that most owners are careful and a few are not|
|Oil interval|8,000·√n km. Distance since the change is `(km + r(oil)·interval) mod interval`|chosen, a usual synthetic oil interval|
|Engine loss|petrol, diesel and hybrids: 0.05·n·km/100,000, at most 0.35. Electric: 0.003·a, at most 0.10|chosen within the dyno range above|
|Front pads|11 mm new. Life `L` = 60,000·(0.7 + 0.6·`r(padlife)`) km wears 9 mm. The owner changes them after `e` = 9·min(1.05, 0.72 + 0.17·n) mm. Pad = max(0, 11 − 9·(km mod (L·e/9))/L)|life and thickness from Geobrakes, owner rule chosen|
|Brake ageing|1 − 0.006·(a − 6), between 0.90 and 1|chosen, for rusty discs and old fluid|
|Tread, all four|8 mm new. Life `L` = 70,000·(0.8 + 0.4·`r(tyrelife)`) km wears 6.4 mm. Changed after `e` = 6.4·min(1.1, 0.75 + 0.15·n) mm. Tread = max(0, 8 − 6.4·(km mod (L·e/6.4))/L)|life chosen, depths from the Tire Rack test|
|Tyre pressure|230 kPa less 28·`r(air)`² kPa, measured at 20 °C|up to four months of natural loss at 7 kPa a month|
|Battery age `b`|`a mod ((4 + 3.5·r(batlife))·(0.9 + 0.1·min(n, 2)))` years|spread chosen around the 4 to 5 years above|
|Battery health `h`|1 − 0.8·(b/7.5)^2.2, between 0.1 and 1|chosen, so that it falls late and quickly|
|Battery charge `s`|0.85 + 0.15·`r(charge)`|chosen, for short trips|
|Check-engine fault|not electric and `r(mil)` < min(0.55, 0.021·a). The code is drawn with `r(code)` from the table below|set to reach about 20% of drivers|
|Alternator dying|`r(alt)` < 0.003|chosen, rare|
|Flat tyre|`r(flat)` < 0.0025, on wheel floor(4·`r(flatw)`), order front left, front right, rear left, rear right. Its pressure is 0|chosen, about 1 car in 400|
|Slow leak|`r(slow)` < 0.0125, on wheel floor(4·`r(sloww)`). That tyre holds 120 + 80·`r(slowp)` kPa|chosen, 1 car in 80|
|Cooling `c`|1 − 0.45·min(1, max(0, (a − 8)/12))·`r(rad)`, less 0.35 when `r(coolant)` < 0.03. Electric cars have 1|chosen|
|Rolled-back odometer|a > 5 and `r(roll)` < 0.001. The display then shows 60% of the true distance|rate near CARFAX's 20,642 in about 25 million, 60% chosen|

Evaluate the periodic values exactly as written, so that a pad, tyre or battery starts again when its owner has changed it. When two rules touch the same tyre, the flat decides.

I ran these rules over the 6,553 parked cars that have a key, at 2026-06-16 12:00 Toronto. The mean distance is 123,868 km and the median 106,233. The mean engine factor with faults included is 0.916, 340 cars have pads below 3 mm, 1,184 have tread below 3.2 mm, 86 have tread below 1.6 mm, 1,169 (17.8%) show a check-engine light, 24 have a dying alternator, 19 have a flat and 67 a slow leak. One baseline took about 30 to 75 µs in Node on the writing computer, and was not measured on Ralph or in the game.

By model year at 2027-01-20 08:00, the 328 cars from before 2008 average 309,277 km, 0.798 of their power and 0.903 of their brakes, and 43.9% show a check-engine light. The 2,267 cars from 2021 on average 51,540 km, 0.966 and 0.996, and 5.7%.

### How condition changes the drive

`factors(vehicle)` returns these numbers.

- **Engine** `E` = (1 − engine loss) × fault factor × heat factor. It never goes below 0.25, so that a running car always moves.
- **Brakes** `B` = pad factor × brake ageing. The pad factor is 1 from 3 mm, falls in a straight line to 0.70 at 1 mm, and to 0.55 at 0 mm. All are chosen. Baseline `B` runs from 0.72 to 1. `B` never goes below 0.35 after damage is included.
- **Grip** has one value per wheel, for dry, wet and snow. Dry is 1 at any tread. Wet is 1 at 8 mm, 0.80 at 3.2 mm, 0.63 at 1.6 mm and 0.50 at 0 mm, straight between them. The middle values are the mean of the two vehicles in the test: (205/270 + 216/261)/2 = 0.79 and (205/400 + 216/287)/2 = 0.63. Snow is 1 at 8 mm, 0.85 at 4 mm, 0.65 at 1.6 mm and 0.50 at 0 mm, chosen.
- **Pressure** multiplies grip: 1 from 150 kPa, falling in a straight line to 0.85 at 60 kPa. Below 60 kPa the tyre is flat and the factor is 0.45. Each flat adds 0.35 m/s² of drag, and any flat limits speed to 22 m/s. All are chosen. Current pressure is `(p20 + 101.3)·(T + 273.15)/293.15 − 101.3`, with `T` the air temperature. A correct tyre reads 184.8 kPa at −20 °C.

|Code|Share of faults|Engine factor|Meaning told to a mechanic|
|---|---|---|---|
|P0420|0.24|0.96|catalytic converter|
|P0442|0.20|1|small fuel vapour leak|
|P0135|0.20|1|oxygen sensor heater|
|P0171|0.14|0.94|lean mixture|
|P0300|0.12|0.82|misfire|
|P0128|0.10|1|thermostat stuck open|

The shares and factors are chosen, in the spirit of the CarMD index. A car has at most three codes and their factors multiply. The lowest baseline `E` is 0.65 × 0.82 = 0.533. With three codes and an overheated engine it would be 0.65 × 0.82 × 0.94 × 0.96 × 0.4 = 0.192, so the floor of 0.25 applies.

Top speed is multiplied by the cube root of `E`, because drag power rises with the cube of speed. The damage spec uses the same rule. With today's power curve and the catalogue's profile, at 2027-01-20 08:00, the examples are:

|Car|Distance|E|Acceleration m/s²|Top m/s|0 to 100 km/h, new and now|100 to 0 km/h|
|---|---|---|---|---|---|---|
|2005 Seyori Alder Tourer `712.42/44.58/2`|574,092 km|0.650|2.803 → 1.822|53.9 → 46.7|10.9 → 17.3 s|35.7 → 39.6 m|
|2004 Hoshiro Teal `252.57/-243.25/0`, with P0300|429,643 km|0.714|3.219 → 2.299|56.9 → 50.9|9.4 → 13.4 s|35.7 → 39.7 m|
|2023 Onaru Fold `257.45/-246.19/1`|72,585 km|0.943|3.493 → 3.295|55.6 → 54.5|8.7 → 9.3 s|35.7 → 35.7 m|

These come from the formula without tyre slip or slope. The catalogue's launch times are for a new car, so wear is applied once. **Delete the catalogue's `worn` multipliers of 0.8 and 0.79** when milestone 2 lands. Keep the `worn` field on `Profile` and set it to `E < 0.8 || B < 0.8`, because the profile in `src/road-contact.ts` carries it today. `Driving.enter` reads the profile once, so this field is a label taken at entry, and the live values always come from `factors`.
### Starting the engine

`T` is the air temperature. The engine temperature `Te` and battery temperature `Tb` follow it.

- **Cooling when off.** `Te` moves towards `T` with a time constant of 5,400 s below 100 °C and 1,200 s above it. `Tb = T + 0.3·(Te − T)`. All are chosen. After 8 hours only 0.5% of the difference is left.
- **A car with no saved engine temperature** has stood all night. Start 24 hours earlier at that hour's air temperature, and advance in 96 steps of 900 s, each with the air temperature at its middle.
- **Air temperature** comes from `temperature-and-comfort` `curve(instant)` for every instant, including skipped ones. A manual sky preset has a fixed temperature that says nothing about the night, so it is not used. A car that stands inside a building, where `at(point).exposure` of `environment-state` is `'inside'`, uses the higher of that value and 5 °C (chosen, an unheated garage).
- **Battery strength** `f(Tb)` is 1 at 25 °C, 0.80 at 0, 0.50 at −18 and 0.25 at −30. **Engine effort** `D(Te)` is 1 at 25 °C, 1.3 at 0, 2.1 at −18 and 2.9 at −30. Both are straight between points and constant outside them. 0.50, 0.25 and 2.1 are sourced and the rest chosen.
- **Margin.** For petrol and diesel, `M = 18·h·s·f(Tb) / (D(Te)·(1 + engine loss)·k)`, with `k` 1.15 for diesel and 1 for petrol. Hybrids, plug-ins and electric cars only wake a computer with this battery: `M = h·s·f(Tb)/0.08`. 18 and 0.08 are chosen. A new petrol battery at 85% charge and −30 °C has M = 18·1·0.85·0.25/2.9 = 1.32, so it starts.

|Margin|What happens|
|---|---|
|At least 1.5|Normal start. It takes what the framework or audio item gives it. With neither, the engine runs at once, as today|
|1.0 to 1.5|Slow crank of 0.9 + 3·(1.5 − M) s, so 0.9 to 2.4 s, then it runs|
|0.6 to 1.0|Cranks for 2.4 s and catches at the end with chance `(M − 0.6)/0.4`. The draw is `r(start/N)` with `N` the car's saved attempt number|
|Below 0.6|One click of 0.4 s. It cannot start|

At M = 1.0 the chance is 1, and at 0.6 it is 0, so the bands join without a jump. For hybrids and electric cars only two results exist: ready at 1 or above, and a click below it. Every second of cranking takes 0.010 from `s`, and a click takes 0.004. A running engine with a good alternator adds 0.010 a minute up to 1. A recorded car that stands loses 0.003 a day, with a floor of 0.05.

At −20 °C, 71 of the 6,553 cars do not start at once (13 click, 58 may catch). At −28.3 °C, the coldest morning the climate model gives, it is about 1 in 10. This is some ten times the real rate, chosen so that a player meets it.

The Alder Tourer's battery has h 0.2483 and s 0.9363. At −20 °C its margin is 18 × 0.2483 × 0.9363 × 0.4583 / (2.2333 × 1.35) = 0.636. The chance on the first try is 0.09. Each failed crank costs 0.024 of charge, so the fourth try only clicks. At 0 °C the margin is 1.91, so it starts normally.

One timeline serves every start.

1. **Press.** Entering the car makes the first attempt. Today the car simply runs when the player is seated, so the attempt is new, but no key is added. A moving traffic car that the player takes through `src/cabins.ts` is already running and makes no attempt. The result is drawn and fixed at this moment, and `start` fires with `result`, `margin`, `duration` and `rate`.
2. **Hold.** Throttle held during the crank is kept and drives the car when the engine catches.
3. **Release or cancel.** Letting go of the throttle does not stop the crank. Leaving the car does, at the moment the exit begins. The exit in `src/cabins.ts` lasts 1.3 s, during which `Driving.step` does not run and `Driving.car` is still set. So this item's own `update` times the crank, and `Cabins` calls the new `Driving.condition.leave` where it sets `exiting`. The charge for the time already cranked is taken, and the attempt number still counts.
4. **Contact.** At the end of the duration `running` fires, or `failed`.
5. **Recovery.** 0.5 s after a failure, a new press of throttle forward or back starts the next attempt. A held key does not repeat it. During a failure the player can look around, use the horn and leave.

The crank sound is a row of pulses at 11·min(1, M/1.5) a second, with a floor of 3.3. 11 is the rate in `vehicle-audio`. Until that item exists, call `sound.engine?.tone(frequency, gain, duration, offset, slide, place)` from `src/sound.ts` once for each pulse: 92 Hz sliding to 0.72 of that, gain 0.05, 0.07 s, at the car. The click is one tone of 1,400 Hz sliding to 0.5 of that, gain 0.04, 0.03 s. These four are chosen. `sound.engine` is undefined until the browser allows sound, and the start then runs silently with the same timing.

### Wear while driving

- **The odometer** adds the increase of `Driving.distance` each frame. That is one running total in metres for whichever car the player is in, so remember the last value at entry and ignore a decrease, which the car lab causes when it restores the old total. It is shown in whole kilometres, rounded down. Pushing or towing a car does not change that total, so the item that moves it reports the metres through `use`. A respawn or a fast-travel jump adds nothing.
- **Wear distance** is the real distance × 20 (chosen). An hour of play is about 40 km, so at the true rate nobody would ever see a pad wear out. The odometer is never scaled.
- **Engine loss** grows by `0.05·n/100,000` for each wear kilometre, times `min(4, 1 + 1.5·max(0, oil distance/interval − 1))`. Loss may reach 0.50 in use. The baseline stops at 0.35.
- **Pads** lose 9 mm for each `L` wear kilometres of ordinary use, counted from braking energy: every 96 J per kilogram of car braked away counts as one wear kilometre after the ×20. 96 J/kg is one stop from 50 km/h. One full stop from 100 km/h is 386 J/kg, so it takes 386/96 × 20 = 80 wear km, or 0.012 mm of a 60,000 km pad.
- **Tread** loses 6.4 mm for each `L` wear kilometres.
- **A new fault** comes after a wear distance of `−ln(1 − r(fault/N))·40,000/(1 + a/6)` km, drawn again after each fault. For a ten-year-old car the mean is 15,000 wear km, or 750 real km. `r(kind/N)` picks a check-engine code below 0.50, a tyre puncture below 0.70, a dying alternator below 0.85 and a coolant leak above that. The shares follow ADAC's order, with coolant chosen. Electric cars count a check-engine or coolant result as a tyre puncture below 0.5 of `r(kind2/N)` and as an alternator fault otherwise. On them the alternator is the 12 V converter.
- **A puncture** loses 40 kPa a minute on a wheel picked by `r(wheel/N)`. From 230 kPa the lamp comes at 1.4 minutes and the tyre is flat after 4.25 minutes. A slow leak loses 10 kPa a day in a recorded car.
- **A dying alternator** drains `s` by 0.040 a minute while the engine runs. At 0.05 the engine stops. From 0.90 that is 21 minutes, with the battery lamp on throughout.

### Heat

This applies to every car with an engine. While it runs, once per physics step:

- Heat made is `q = 0.25 + 0.75·|throttle|`.
- Heat carried away is `Q = 1.6·c·(0.6 + 0.4·min(1, speed/14))·o·(Te − T)/60`, where the thermostat `o` goes from 0 at 86 °C to 1 at 92 °C.
- `Te` changes by `0.4·(q − Q)` °C a second and stops rising at 130.

All constants are chosen, and I tested them by stepping the rule at 0.1 s. A healthy car at full throttle settles at 89.6 °C on a 26.6 °C day and at 97.5 °C when it pushes without moving at 35 °C. The worst baseline without a leak, `c` 0.55, settles at 103.2 °C at full throttle and 14 m/s or more on a 35 °C day. Pushing without moving on such a day, it reaches the lamp after 309 s and stops after 501 s, counted from 20 °C. With `c` 0.30, from 90 °C at 20 m/s and full throttle, the engine stops after 326 s at 26.6 °C but settles at 105.0 °C at −20 °C, so it only fails in summer. With no coolant it fails in any weather.

|Engine temperature|Effect|
|---|---|
|112 °C|The "Engine hot" lamp and one chime|
|118 °C|Power falls in a straight line, from a factor of 1 here to 0.4 at 126 °C. `overheat` fires for steam|
|122 °C|Engine loss rises by 0.0002 a second, so a full minute here costs 1.2% of power for good|
|130 °C|The engine stops. It will not start again above 115 °C|

With no coolant, from 90 °C, the four points come after 55, 70, 80 and 100 s at full throttle, and take four times as long at idle. Cooling from 130 to 115 °C takes 1,200·ln(103.4/88.4) = 188 s on a 26.6 °C day and 126 s at −20 °C. A coolant leak takes 0.35 from `c` at once, with a floor of 0.

### When the engine stops while driving

The car keeps steering and its brakes keep working. It gives no power and coasts. This item never makes `Driving.operable` false for a stall, because `Driving.step` then forces the brakes on and `Connections.vehicle` refuses entry. `stalled` fires with the cause `heat` or `battery`. The next attempt follows the start timeline.

### Warnings

One warning row on the HUD shows the most urgent warning, for as long as the player sits in the car. The order is: engine hot, battery, flat tyre, brakes, tyre pressure, check engine. When several are on, the row ends with the number not shown, such as "+2". A flat tyre lights only the flat lamp, not the pressure lamp. Each lamp counts once, however many tyres or codes it covers.

|Lamp|On|Off|Text|
|---|---|---|---|
|Engine hot|at 112 °C|below 106 °C|Engine hot|
|Battery|alternator fault, failed start or M below 1.0|engine running and no fault|Weak battery|
|Flat|a tyre below 60 kPa|repaired|Flat tyre, front left|
|Brakes|pad below 3 mm|repaired|Brakes worn|
|Pressure|a tyre below 172.5 kPa, 25% under the placard|above 180 kPa|Tyre pressure low, rear left|
|Check engine|any code|codes cleared|Check engine|

At −20 °C a tyre that held less than 215.8 kPa at 20 °C lights the pressure lamp, because (172.5 + 101.3) × 293.15/253.15 − 101.3 = 215.8. With the slow leaks that is 1,904 of the 6,553 cars, or 29%, not far above CarMD's 22%.

The row uses two status handles from `hud-core-readouts`, `attach('vehicle-condition-and-wear', 'warning', 'status')` and the same with `'car'`. The warning is published with lifetime `active` and urgency `warning`, and cleared when no lamp is on. When the player sits down, the `car` row shows the car's name and distance with lifetime `change`, which the HUD keeps for 3.2 s. Publish it from the first `update` after the dialog has closed, because the HUD drops a `change` row while a dialog is open. Warnings sort above it. Name and value must be references to registered messages, so every lamp text, the "+2" and the distance with its unit are new rows in `src/things/localized-text-system/messages.ts`, with French in the row or in `tools/things/localized-text-system/fr-CA-pending.json`. The car's name is a `verbatim` value.

### Breakdowns of other drivers

In each clock hour one breakdown is planned with a chance of 0.15, at a minute drawn in that hour. Both draws use the key `HOUR` for the whole hours since 1970. At that minute take the moving cars 40 to 150 m from the player that are at least 25 m from their next turn (`turn.at − s` on the lane), are not in `Traffic.guidance` and have `stunned` 0. The car with the lowest `E·min(1, c/0.6)` is chosen, and ties go to the lower id. Do not use `stunned` for the 40 s, because `Cars.impact` and `src/cabins.ts` overwrite it. Add a separate field `hold`, in seconds, to the driver. `Traffic.avoid` and the traffic branch of `Cars.request` treat a positive `hold` like `stunned`, and `Traffic.advance` counts it down by `dt`. The car stops in its lane at today's 5.12 m/s², its queue waits behind it, and it then drives on. If the player takes the car, set `hold` to 0 and end the breakdown. If no car fits, the breakdown is dropped. At most one is active. 0.15 and 40 s are chosen, for about one in seven hours. `job-tow-truck-driver` can claim the event and keep the car there.

### Service, history and value

`service(vehicle, work, by)` does one kind of work and returns a receipt with the values before and after.

|Work|Result|
|---|---|
|`oil`|distance since oil 0|
|`pads`|11 mm, and brake ageing 1|
|`tyre` with a wheel and a depth|that depth, 230 kPa at 20 °C, no leak|
|`inflate`|all tyres that are not flat go to 230 kPa. A leak stays|
|`battery`|age 0, health 1, charge 1|
|`charge`|charge 1|
|`alternator`, `coolant`|the fault is gone. `coolant` sets `c` to 1|
|`code` with a code|that code is gone|
|`clear`|all codes are hidden. A cause that was not repaired lights again after 20 real km|
|`rebuild`|engine loss 0|

`by` carries a workmanship value `q` from 0 to 1. The part receives `old + (new − old)·q`. Below 0.5 the same fault also returns after 40 real km. Both are chosen, for `job-auto-mechanic`. The shop handles payment and time, and calls this when the work is finished.

`history(vehicle)` returns at most 12 entries, newest first, each with date, distance, work and place. For a car without saved entries, walk back through each oil, pad, tyre and battery change implied by the baseline, date each one by `in service + km/yearly distance`, and keep the newest eight. `n` above 1.8 removes every second oil entry, so neglect can be read.

`rollBack(vehicle, km, by)` lowers the displayed distance to `km`. It rejects a value above the current display. The true distance and the history stay. `rolled(vehicle)` is true when any history entry shows more than the display. Seven parked cars start this way at 2027-01-20, for example `330.62/70.98/2`.

`valueFactor(vehicle)` = 1.12 − engine loss − 0.06 (tread below 3.2 mm) − 0.05 (pads below 3 mm) − 0.08 (any code) − 0.03 (`h` below 0.5) − 0.05 (a flat) − 0.08 (`c` below 0.44). The best result is 1.12, and the worst with a baseline engine loss of 0.35 is 0.42. In the fleet at 2027-01-20 08:00 it runs from 0.58 to 1.118 with a mean of 1.007, so the catalogue's average price is kept. The catalogue's `value()` already has its $1,500 floor, so an item that prices a car multiplies the formula without the floor, `new × 0.9 × exp(−0.092·age − 0.30·(km − 15,000·age)/100,000)`, by `valueFactor` and applies the floor last. Export that unfloored formula from the catalogue's module in milestone 5. For the Alder Tourer it is 1.12 − 0.35 − 0.06 − 0.03 = 0.68, times $1,199, so the floor of $1,500 decides.

### Roadside help until its owners exist

Today `Connections.vehicle` opens no dialog for a car whose key is in `keys` or `taken`. It seats the player at once, so an offer in the first dialog would never be seen by the players allowed to use it. Add a second dialog for such a car. It opens in place of the immediate entry when the car needs help: its last attempt failed, its margin is below 0.6, it has a flat tyre, or it stalled from heat with `c` below 0.44. It shows the name and distance and offers "Get in", which enters as today, and "Roadside help · $30". A keyed car that needs no help is entered at once, as today.

The choice runs in this order. Refuse with a notice if the wallet holds less than $30. Call `Connections.elapse(10, 'repair')`, the call that `src/repairs.ts` uses to pass time, so the help takes 10 minutes of game time and no real waiting. If it returns false, stop. Then charge with `state.record(message, −30, 'roadside', event)`, with an event unique to the car and its attempt number. If that returns false, do no work and say so. Then do the work: set charge to 1, forget the failed attempt and give one start with M raised to at least 1.8, put 230 kPa into a flat tyre, set its tread to 8 mm, and set `c` to 1 if it was below 0.44. The price is chosen so that a new player can pay it: the starting $45 less $12 for the keys leaves $33. No truck is drawn. When `job-tow-truck-driver` is ready it registers a responder, this offer disappears, and its visible truck does the same work. 
## States and edge cases

- **Baseline.** A car nobody has used has no saved row. Its distance and battery age follow the date, because its owner uses it. Reading never creates a row.
- **Recorded.** The first enter, service, roll-back or push of a car by any item freezes its baseline at that instant into a row. From then on only real use and the rules above change it.
- **Engine states** are off, cranking, running and stalled. Off or stalled goes to cranking. Cranking goes to running, or back to off when it fails or the player leaves. Running goes to stalled through heat or battery, and to off when the player leaves. If the vehicle framework exists it owns the state, and this item only supplies the result.
- **Damage and wear together.** An engine that damage has disabled is refused before any crank, as today. If both weaken the engine, multiply: `E` total = damage `E` × this `E`, and the same for `B` and each grip.
- **Two owners of a flat or of heat.** This item decides flats and coolant loss from wear, age or a leak. `tyres-wheels-and-mechanical-damage` decides them for nails, bullets and kerbs. The one pressure, coolant level and engine temperature are held here until that item exists. Its spec holds them itself and starts every vehicle sound, so from then on this item sends its causes through that item's `puncture` and `service`, reads the values back with its `read`, and stops its own heat and pressure rules. A baseline slow leak, flat or weak radiator is passed once, when the car is first recorded.
- **Rain and snow.** `Driving.road` is the `environment-state` sample at the driver, set at the start of `Driving.step`. Grip is the constant 1.35 today, so this is the first wet-road effect on a car. Use the wet table when its `wetness` is above 0.05, and the snow table when `snowDepthM` is above 0.005. Snow wins over wet. `winter-driving-traction` multiplies its own surface value on top.
- **Skipping time.** Waiting moves `Te`, standing charge loss and slow leaks to the new instant, with the same result as playing through. Apply cooling in steps of at most 900 s of the climate curve. The game refuses `elapse` and `waitUntil` while the player is in a car, so a skip with the engine running can come only from a direct `skip` on the clock service, and it first stops the engine. The clock runs at one second per second, but while it is pinned, cooling, charge loss and slow leaks stand still too.
- **Reload.** The save holds the instant of the last change. On load nothing happens for real time that passed outside the game. A car saved while cranking or running loads as off, with its attempts counted and its engine temperature kept, because the game reloads the player on foot at the first entry of `places`, and the physics save parks the car where it was.
- **A late result.** Each attempt carries a number. If the car is left, destroyed or replaced before its crank ends, the timer's number no longer matches and it does nothing.
- **An exception from the temperature service.** Use 10 °C, log once and let the car start. A missing required feature is different: the feature host then refuses to start any feature, and the game does not load.
- **An error in this item.** An error that leaves `setup` stops every feature, and one that leaves `update` releases this feature and every feature that requires it. So `setup` catches its own errors and returns a neutral service, in which every factor is 1, every start succeeds, the lists are empty and nothing is saved. `update` catches errors for each car, logs each car once and leaves it neutral. `factors` returns 1 for every value on any error. On cleanup, remove `Driving.condition`, both HUD handles, the clock adapter and every `hold`, so that a restart begins clean and today's driving works without this item.
- **Corrupt or old save rows.** When `accepts` returns false, the save service loads no row at all. So `accepts` checks only the version and that the rows are a list, and this item's loader checks each row. It drops a bad row, uses that car's baseline, keeps the others and logs the count.
- **An unknown kind of work or event.** `service` throws a `TypeError` for an unknown `work`, wheel or code and changes nothing, and `on` throws for an unknown kind. A listener that throws is logged and the others still run.
- **Storage limit.** Keep 300 rows. The estimate is about 420 bytes each, so 126 kB, and milestone 2 measures the encoded size of a full row. When a 301st is needed, drop the least recently used row that is not owned, taken, a household's, or within 150 m. If none can be dropped, keep more than 300.
- **Traffic cars** with a `driver/` key use the baseline and keep changes only in memory, because neither `city-state` nor the physics save keeps a `driver/` key. If the player takes one, its row lasts as long as the car does.
- **Raised-deck cars** without a parking key use the catalogue's fallback key and cannot be entered.
- **Season** acts only through the temperature.
- **A crash that destroys the car.** Its row stays until the vehicle is removed, and then it is deleted.

## Interfaces

All code goes in `src/things/vehicle-condition-and-wear/`. The feature's `requires` are `feature-modules`, `game-clock`, `environment-state`, `temperature-and-comfort`, `damage-model`, `save-state`, `hud-core-readouts`, `localized-text-system`, `economy`, `vehicle-catalogue` and `vehicle-damage-and-deformation`. The last two have only specs today and must land first. The others are built. `ctx.get` throws for an id that is not in `requires`. For an item that may not exist yet (`tyres-wheels-and-mechanical-damage`, `vehicle-framework`, `vehicle-audio`, `vehicle-hud`), make `requires` a getter that adds the id only when the feature catalogue contains it, as `src/things/seasonal-phenology/thing.ts` does.

### What this item provides

`ctx.get<Condition>('vehicle-condition-and-wear')`. A vehicle is its parking key, or `driver/ID`.

|Function|Use|
|---|---|
|`read(vehicle)`|a frozen copy: `trueKm`, `shownKm`, `age`, engine loss, pads, tread, pressures, battery, codes, `c`, `Te`, lamps, revision|
|`factors(vehicle, surface)`|`{engine, top, brake, grip[4], drag, limit}`|
|`willStart(vehicle, instant)`|margin and band without using an attempt. For residents, quests and off-screen trips|
|`start(vehicle, by)`|makes an attempt and returns its result and duration|
|`boost(vehicle, by)`|raises M to at least 1.8 for the next attempt within 120 s|
|`heat(vehicle, on)`|a block heater holds `Te` at least 25 °C above the air. The 25 is chosen|
|`service`, `history`, `rollBack`, `rolled`, `valueFactor`|as above|
|`use(vehicle, metres, brakeJoulesPerKg, seconds)`|off-screen or towed movement|
|`drain(vehicle, amount)`|lamps or radio left on|
|`puncture(vehicle, wheel, rate)`|starts a leak in kPa a minute|
|`lamps(vehicle)`|the ordered list for a gauge cluster or HUD|
|`on(kind, listener)`|`start`, `running`, `failed`, `stalled`, `overheat`, `puncture`, `flat`, `lamp`, `breakdown`, `serviced`. Returns its removal function. Listeners run after the state is stored. They must be quick and leave slow work to a later frame|
|`responder(owner, fn)`|takes over roadside help and driver breakdowns|

No wishlist entry lists this item as a dependency, but these describe a need for it. `job-auto-mechanic`, `vehicle-repair-shops` and `auto-repair-and-tire-shops` use `read`, `lamps` and `service`. `job-tow-truck-driver`, `quest-car-trouble` and `winter-vehicle-routines` use `willStart`, `boost`, `heat` and `responder`. `job-used-car-flipping` uses `rollBack` and `rolled`. `buying-and-selling-vehicles`, `vehicle-sales-sites` and `car-dealerships` use `valueFactor` and `history`. `vehicle-hud` and `vehicle-interiors` use `lamps`, and when `vehicle-hud` is ready this item stops publishing its own row. `vehicle-effects` and `vehicle-fire` use `overheat`. `vehicle-audio` uses `start` with its rate.

### What it uses

- **`vehicle-catalogue`**: `rowOf`, `profile` and `value`. Its `draw` rule has a fixed prefix and is not a listed service. Repeat its ten lines with the prefix as an argument, and test the copy with the catalogue's own prefix on the three example keys in that spec.
- **`game-clock`**: `now`, and one `participate` adapter for skips, with `due(from, to)`, `snapshot`, `nextBoundary`, `advance`, `reduce`, `validate`, `commit` and `restore`. Its `due` returns true only when a row is recorded and time has jumped by more than 60 s. The adapter's snapshot holds recorded rows only. Without `due` the clock copies the snapshot on every tick. `update` moves the rows on for ordinary time.
- **`environment-state`**: `at(point)` for `exposure`, `wetness` and `snowDepthM`. **`temperature-and-comfort`**: the pure function `curve(instant)` and its `celsius`.
- **`economy`**: charges go through `CityState.record(message, −dollars, party, event)`, which returns false when the wallet cannot pay or the event was already charged. The producer `city` is reserved for it.
- **`vehicle-damage-and-deformation`**: `drive(vehicle)`. Only one item may call the handling item's `setCondition`, and it is never this one. Until `tyres-wheels-and-mechanical-damage` exists it is the damage item, which must multiply `factors(vehicle)` into its values. Its spec has no function for that, so milestone 2 adds the hook `contribute(owner, fn)` to it, where `null` removes the function. Once the tyres item exists, use its `factor('vehicle-condition-and-wear', vehicle, {engine, brake, grip})` instead, and `factor(..., null)` on cleanup.
- **`vehicle-handling-physics`**: when it exists, `E`, `B` and grip go through that single caller, and engine states through `setEngine`. A raw `hatch06` row already carries 0.88 of its torque for wear. For a car that uses that row directly pass `min(1, E/0.88)`. Rows made by the catalogue's `handlingValues` are fitted to new launch times and take `E` as it is.
- **`vehicle-framework`**: when it exists its saved odometer in metres is the only one. Copy each row's distance into it once, then read it and stop writing.
- **`damage-model`**: `operable`, unchanged.
- **`fuel-and-refuelling`** decides an empty tank. A dry tank is asked before the start margin.

### Changes to existing code

- `src/driving.ts`: add `condition?: {factors, engine, start, leave}` beside `operable`. Milestone 2 uses `factors` only and the engine runs at once, as today. Flats and leaks act on driving from milestone 4, together with their lamps. From milestone 3 `enter` calls `start` after the car is attached. `step` treats throttle as 0 unless the engine runs, and passes a new throttle press to `start`. It must do so before the line `if(phys.bodies?.cars?.control(c,input))return`, because in the running game `step` ends there and the solver takes that input. With no `condition` it works as today, so `tests/free-roam.test.mjs`, `tests/driver-return.test.mjs`, `tests/city-life.test.mjs` and `tests/phillip-exit.test.mjs` stay valid.
- `src/cabins.ts`: call `condition.leave` where an exit sets `exiting`, and clear `hold` when a driver is pulled out.
- `src/traffic.ts` and the traffic branch of `Cars.request`: the `hold` field, in milestone 6.
- `src/main.ts`: the localhost getter `walk.conditionQA` beside `comfortQA`.
- `src/things/physics-and-ragdoll/cars.ts`, `request`: for the player's car multiply `tune.acceleration` and the reverse 4.6 by `E`, `tune.top` by the cube root, `tune.brake` by `B` and 1.35 by the mean grip. Take the lower of the top speed and `limit`, and add `drag` to the coasting value and take it from power. Keep the traffic branch's accelerations, because 1.5 to 2.44 m/s² is below what nearly every worn car can do. If the damage item's fallback has already added its factors here, both use one shared `compose` function. In this fallback, tyres lengthen a stop only when `1.35·grip·9.81` falls below the 10.8 m/s² brakes, at a grip below 0.815.
- `src/road-contact.ts`, `handling`: stays as the fallback for fixtures, with its own `worn`.
- `src/connections.ts`, `vehicle`: replace the title `names[c.body]` with the car's name, add the distance to the text, and add the second dialog for a keyed or taken car that needs help. The nearby-car lines that also use `names` may keep it. Do not change its keys, prices or theft rules.
- Tests and replays that enter or drive a car and must stay green: the four above, `src/things/physics-and-ragdoll/cars.test.mjs`, `src/things/player-controller/ownership.test.mjs`, `tests/traffic.test.mjs`, `tests/traffic-clock.test.mjs`, `tools/things/physics-and-ragdoll/cars.mjs`, `tests/play.mjs` and `tests/driver-interrupt-play.mjs`. `src/things/physics-and-ragdoll/car-lab.ts` drives cars with no `condition` and keeps its values. Give replays that enter a parked car at a cold date `air(20)`.
- New files: `src/things/vehicle-condition-and-wear/thing.ts`, `rules.ts` and `rules.test.mjs` for the Node checks, and `tools/things/vehicle-condition-and-wear/check.mjs` for the browser checks.
- The catalogue's milestone 2 check that expects 2.58 m/s² for the Teal is replaced by 2.299 in this item's tests. Update the catalogue's test in the same change.

The save row, version 1, holds: key, instant, true and shown metres, engine loss, pads, disc factor, four treads, four pressures, leak rates, battery age instant, `h`, `s`, codes, alternator, `c`, `Te`, oil distance, attempt and fault numbers, wear distance to the next fault, block heater, and up to 12 history entries.

### Test control

`walk.conditionQA` will exist only on localhost with the QA flag, like `walk.comfortQA`. It also exposes each function of the service, from the milestone that delivers it.

- Milestone 1 delivers `baseline(key, instant)`, `read`, `list({x, z, radius})` and `air(celsius | null)`, which replaces the air temperature and soaks every car to it.
- Milestone 2 adds `asNew(key, on)`, which makes every factor 1, `place(key, x, z, yaw)` and `traffic(on)`. `place` calls `Driving.unstore`, which also drops the solver's body, sets the car's position, height, yaw and matrix from the ground, and calls `store`. `store` alone would keep the old pose. `traffic(false)` empties `Traffic.cars`, skips `Traffic.tick` and clears the walls in `phys.vehicles`, because two traffic lanes run within 3 m of the start of road R.
- Milestone 3 adds `draw(value | null)` for start draws, `state(key)` and `events()`, the ordered list with the `elapsed` time of each event.
- Milestone 4 adds `set(key, patch)`.
- Milestone 6 adds `breakdown(driverId)`, which applies `hold` to that car and ignores the hourly chance, and `audit()`.

## Coverage

The item covers every light vehicle that has a catalogue row: 6,663 parked cars, of which 6,553 have a key and can be entered, and all moving cars. The campus file's `site.cars` places the parked ones, and `traffic.ts` the moving ones. Buses, trains, heavy trucks, motorcycles, bicycles and e-scooters are not included until their own items call `use` and `service`. The variants are the continuous values above. At 2027-01-20 08:00 there are 19 flats, 17 cars with `c` below 0.44, 7 rolled-back odometers and 1,227 check-engine lights.

The checks use three of the 124 parked cars within 90 m of the Alder Tourer: a 2019 Kazuno Wren that only clicks at −20 °C (`762.28/19.63/2`), and at −28.3 °C a 2017 Daevon Wick that cranks slowly (`711.30/34.61/1`) and an electric 2017 Lakeshire Spool that starts (`740.38/14.69/2`, M 2.73).

## Art direction

This item adds no mesh, material or texture, so its triangle, draw call and texture budgets are all 0. It must not change how a parked car looks. Its only visible parts are two HUD rows in the existing style and text in dialogs. Distances are whole kilometres with a comma between thousands. The approved reference to compare with is the current HUD health row.

The time budget is 0.05 ms a frame for the player's car, 0.10 ms for one entry including the 96 temperature steps, and no work per frame for unrecorded cars. Both numbers are chosen and nothing was timed in the game. The builder measures the 96 calls of `curve` on Ralph first, in milestone 3. If they alone take more than 0.10 ms, compute the 96 temperatures once for each hour and share them between cars.

## Milestones

```json
[
  {"title":"Every car has a history you can read","goal":"The pure baseline gives each parked and moving car its distance, age, parts, battery and faults from its key. The car dialog shows its name and odometer, and the QA control reads and lists cars. Nothing drives differently yet."},
  {"title":"Worn cars drive worn","goal":"Engine, brake and tyre factors change acceleration, top speed, braking and wet grip of the player's car, combined with damage. The catalogue's worn flag is replaced, the odometer counts real metres and changed cars are saved."},
  {"title":"Cold starts and dead batteries","goal":"Each start is decided from battery, charge, temperature and engine. Healthy cars start at once, weak ones crank slowly, may catch or only click, with sound, retry, free exit and correct results after a skip or reload."},
  {"title":"Warnings, wear, flats and overheating","goal":"Driving wears parts and brings on faults. Warning lamps appear in order on the HUD before any loss of power, tyres leak and go flat, engines overheat, stall, cool and start again."},
  {"title":"Service, history, value and roadside help","goal":"Every repair goes through one service call with a receipt and a history entry. Rolled-back odometers can be detected, condition changes the price, and the fallback roadside help frees a stranded player."},
  {"title":"The whole city breaks down and recovers","goal":"Moving cars suffer rare breakdowns without blocking roads, other items can ask about any resident's car, and an audit confirms valid values for every parked and moving vehicle on the map within the time budget."}
]
```

## Acceptance checks

None of these checks can run today, because `walk.conditionQA` and both vehicle dependencies have no code. The poses, floors and fleet counts below were computed in Node from the present map code. No view was seen in the game.

A capture-harness case cannot call `walk.conditionQA` and is aborted by a reload. So the browser checks run in `tools/things/vehicle-condition-and-wear/check.mjs`, built like `tools/things/jump-and-landing/check.mjs`: one Playwright page on `?qa`, the harness functions `prime`, `settle` and `boundary` from `src/things/capture-harness/browser.mjs`, real key presses, and fixed steps of 1/60 s.

These settings apply to every check unless it says otherwise: viewport 960 by 600, `seed` 1, `sky` Clear, empty storage, `when` 2027-01-20T08:00:00-05:00, and the waits `game`, `fonts`, `terrain` and `pose`. `settle` pins the game clock to `when`. A check that says "clock runs" calls `walk.clockQA.unpin()` first. Positions are metres east, up and south. Call `walk.conditionQA.air(20)` after loading, because January air would otherwise decide the starts. The recording camera is a `fixed` view passed to `boundary`, with a 56° field of view.

- **Pose H**: player at (711.693, 43.239), floor 0.562, yaw −2.6435, pitch 0.18, beside the Alder Tourer `712.42/44.58/2`. The yaw points at the car's centre: atan2(−0.731, −1.344).
- **Pose K**: player at (763.001, 20.980), floor 2.072, yaw 0.4943, pitch 0.18, beside the Wren `762.28/19.63/2`. The yaw is atan2(0.726, 1.347).
- **Pose W**: camera (−231, 30.57, −864), angles 1.5708 and 0.5003, player at (−267.54, −862.00), floor 8.750. This is the catalogue's wide view. 218 parked cars stand within 90 m of the player.
- **Pose V**: camera (735, 14, 70), yaw 0.724, pitch 0.36, looking north-west over the row of the Alder Tourer.
- **Road R**: Columbia Street West, 1,309.12 m west and 48.95 m north, so (−1309.12, −48.95), yaw −1.1157, with 1,100 m free of fixed obstacles according to the handling spec. Live traffic uses this road, so call `traffic(false)` first. Put a car there with `place`, and put the player 1.5 m to its left, at (−1309.78, −50.30), with `walk.go`.

To get in means: press E and choose "Get keys · $12". Stealing would add a report and could bring the police into the check. In milestones 1 and 2 the engine then runs at once. From milestone 3, a start means to get in and wait for the event `start`.

1. **Milestone 1, rules in Node.** Run the item's test over `site.cars` for the fixed instant 2026-06-16T16:00:00Z. Expect 6,553 keyed cars, a mean distance of 123,868 km within 1, 340 cars with pads below 3 mm, 1,169 with a code, 24 dying alternators, 19 flats and 67 slow leaks. At 2027-01-20T13:00:00Z, `712.42/44.58/2` is a 2005 Seyori Alder Tourer with 574,092 km, engine loss 0.350, pads 3.43 mm, tread 2.56 mm, `h` 0.2483 and `s` 0.9363, each within one unit of the last digit.
2. **Milestone 1, normal view.** From pose H press E. The dialog names "2005 Seyori Alder Tourer" and "574,092 km". Close it with Escape. The save contains no row for this car.
3. **Milestone 1, wide view.** A feature cannot be switched off, so run the same harness case from pose W on the builds before and after this item's change, with one still at tick 0. No pixel differs by more than 2 of 255 in any channel. `list` for the player's position and 90 m returns 218 cars, each with finite values.
4. **Milestone 1, edge case.** In Node evaluate a 2026 car one day before its in-service date, a car aged 60 years, a key `driver/7` and a raised-deck key. Ages are at least 0.02, engine loss at most 0.35, no value is NaN, and two calls give identical results.
5. **Milestone 2, driver's view.** `place` the Alder Tourer on road R and get in. Hold W until 27.78 m/s. Repeat from a fresh load after `asNew(key, true)`. The first time divided by the second is 1.59 within 0.16, because 17.29 / 10.9 = 1.586. Report both times.
6. **Milestone 2, braking.** On road R, bring the same car to 27.78 m/s and hold Space until it stands. Repeat with `asNew`. The distances have a ratio of 1.11 within 0.05, because 1 / 0.9015 = 1.109.
7. **Milestone 2, wide view.** Set a recording camera at (−1280, 40, −20) looking at the start of road R. Drive the Alder Tourer and, in a second recording from a fresh load, the Fold `257.45/-246.19/1` from the same place with W held for 10.0 s. The Fold is ahead by at least 40 m. The plain formula gives 155.6 − 88.6 = 67 m, and the lower limit leaves room for tyre slip and slope.
8. **Milestone 2, odometer and reload.** `place` the Alder Tourer at the start of road R again. Get in and note `trueKm` and `walk.city.drive.distance`. Drive at no more than 20 m/s, so that the stop fits on the road, until the distance has grown by at least 1,000 m, then hold Space until the car stands. The growth of `trueKm` × 1,000 equals the growth of the distance within 5 m. Leave with E, wait until the player stands outside, note the car's position, call `walk.things.flush()` and reload the page. The player is now at the game's first place, so return with `walk.go`. `trueKm` is unchanged and the car stands within 0.05 m of its position.
9. **Milestone 2, edge case with damage.** Unit test: damage `E` 0.5 and `B` 0.7 with this item's 0.65 and 0.9015 give 0.325 and 0.631. Damage 0.5 with a wear `E` of 0.3 gives the floor of 0.25. A thrown error in `factors` gives 1 everywhere, and the car drives.
10. **Milestone 3, normal view, a car that may catch.** From pose H, call `air(-20)` and `draw(0.5)`, then start. The margin is 0.636, the chance 0.09, and the event says `failed` after 2.4 s. The car has not moved by 0.05 m and the row reads "Weak battery". Hold W through the failure: no second attempt begins. Release and press W four times, 4 s apart. The margins are 0.620, 0.604, 0.587 and 0.585, each within 0.001. The first two crank for 2.4 s and the last two click. Press E, and the player stands outside.
11. **Milestone 3, the same car catching.** Repeat from a fresh load with `air(-20)`, `draw(0.05)` and W held from entry. The engine runs after 2.4 s, because 0.05 is below 0.09, and the car then moves without another press. Repeat with `air(20)`. The start is normal, with a margin above 2.7.
12. **Milestone 3, other cars.** From pose K with `air(-20)` the Wren clicks, at a margin of 0.553. With `air(-28.3)` the service's `willStart` gives 1.149 for `711.30/34.61/1`, a slow crank of 0.9 + 3 × 0.351 = 1.95 s, and "ready" for the electric `740.38/14.69/2`.
13. **Milestone 3, a real cold night.** On foot, clear the air override with `air(null)`, call `walk.comfortQA.setDraw(0)` and read the Alder Tourer. The air at 08:00 is −27.35 °C. The soaked engine is at −27.89 °C within 0.05, so the battery is at −27.35 + 0.3 × −0.54 = −27.51 °C, and the margin is 18 × 0.2483 × 0.9363 × 0.302 / (2.759 × 1.35) = 0.339 within 0.005. Clock runs. Skip to 15:00 with `walk.city.waitUntil(stamp, 'qa')`, where the stamp is the day key × 1,440 + 900. It returns true, and the engine is at −21.03 °C within 0.05.
14. **Milestone 3, wide view.** From pose V, record a failed start as in check 10. The car stays in its stall, no other car changes and the console has no error.
15. **Milestone 3, edge case.** Start as in check 10 and press E 1.0 s into the crank. The player stands outside after the 1.3 s exit, no `running` or `failed` event follows although the crank would have ended at 2.4 s, and the charge has fallen by 0.010 within 0.001. Call `walk.things.flush()` and reload the page. `state(key)` says off, with attempt number 1.
16. **Milestone 4, driver's view, heat.** Clock runs, because cooling follows it. From pose H start the Alder Tourer with `air(26.6)`, then `set` its `c` to 0 and `Te` to 111. Let it idle without input. Idle heat is 0.4 × 0.25 = 0.1 °C a second. The hot lamp appears at 10 s, `overheat` at 70 s, the heat factor is 0.4 at 150 s, and `stalled` comes at 190 s, each within 1 s. Pressing W at once gives no crank. After 188 s, within 3 s, the start is accepted.
17. **Milestone 4, flat tyre.** `place` the Fold on road R, with `air(20)`, `set` all pressures of the Fold to 230 kPa, start it, call `puncture(key, 2, 40)` and let the car stand with its engine running and no input. The pressure lamp for the rear left tyre lights at 86 s within 2 s, because (230 − 172.5)/40 is 1.44 minutes. The flat lamp comes at 255 s within 2 s, because (230 − 60)/40 is 4.25 minutes, and the pressure lamp goes out. Then hold W for 20 s. Speed never exceeds 22 m/s.
18. **Milestone 4, wide view of a stall.** Drive the Fold on road R at 20 m/s, seen from the camera in check 7, and `set` its alternator fault and charge 0.051. The engine stops within 2 s. The brake lamps stay dark and the car coasts, steers and stops on Space.
19. **Milestone 4, edge case, several warnings.** `set` pads to 2 mm, one code, one flat and `Te` 113 on a running car. The row reads "Engine hot" with "+3". Set `Te` to 105. The row changes to the flat tyre with "+2".
20. **Milestone 5, normal view.** From pose H with `air(-20)` and `draw(0.99)`, get in with the keys, so that cash falls from $45 to $33, and fail one start. Leave, press E at the same car, and the second dialog opens. Choose "Roadside help · $30". Cash falls from $33 to $3 and the game clock moves on by 10 minutes. Press E again. The dialog no longer opens, because the car has no fault left. The start succeeds with a margin of at least 1.8, and the history's newest entry is dated 2027-01-20. Repeat with $20 in the wallet: the offer is refused, and cash and clock do not change.
21. **Milestone 5, wide view of a repair.** Call `service` with `rebuild` and `pads` on the Alder Tourer. Its `E` becomes 1.00 and its `B` 1.00. Repeat the wide recording of check 7. The car now covers at least 1.3 times the distance it covered there. The plain formula gives 134.0 / 88.6 = 1.51.
22. **Milestone 5, edge case, fraud and value.** `valueFactor` of the Alder Tourer is 0.68 before the repair. `rollBack` to 120,000 km changes the dialog to "120,000 km", `trueKm` stays 574,092 and `rolled` is true. A roll-back to 130,000 is refused. `rolled` is also true for `330.62/70.98/2`, which nobody has touched.
23. **Milestone 6, normal view.** Player at pose H. Wait until `walk.conditionQA.audit()` reports a moving car that meets the breakdown rule, call `breakdown` with its id and follow it with a camera 12 m behind. It slows at no more than 5.12 m/s² on level road, its `hold` runs out 40 s within 1 s after the event, and then it drives on. If no car qualifies within 120 s of stepped time, move the player to road R with traffic on, take the first car the audit names there, and report that. In Node, a contact that sets `stunned` during the hold does not shorten it.
24. **Milestone 6, wide view.** With the same call, place a camera 40 m above the stopped car. No car behind it touches it, and 60 s after it drives on no car within 100 m is still held by it.
25. **Milestone 6, whole map.** `audit()` reads all 6,663 parked cars and every moving one. It reports no missing or non-finite value, and 1,227 check-engine lights and 7 rolled-back cars among the 6,553 keyed cars at 2027-01-20T13:00:00Z.
26. **Milestone 6, performance.** On Ralph from pose W, with a started car idling. `prime` freezes `performance.now`, so save the real one before it, as `jump-and-landing/check.mjs` does with `window.wallClock`. Over 600 updates, sum the real time around this item's own update and `factors` calls. The mean is at most 0.05 ms a frame. One hundred calls of the entry calculation on different cars average at most 0.10 ms. Sum many calls before dividing, because the browser's clock may round a single one. Report the values.
27. **Milestone 6, edge case, storage.** Player at pose H. Create 301 recorded cars through `use`, all more than 150 m away, with the key of the oldest one in `walk.city.state.data.keys`. The save holds 300 rows, the owned car is among them, and the least recently used other car is back at its baseline.

## Out of scope

- Dents, glass and loose parts: `vehicle-damage-and-deformation`. Punctures from objects, sparking rims, tyre shape, steering pull, smoke and steam: `tyres-wheels-and-mechanical-damage`.
- Fuel use, the gauge and running dry: `fuel-and-refuelling`. Charging the driving battery and its winter range: `ev-charging`.
- Rust, dirt and salt on the body: `vehicle-paint-dirt-and-salt`, although the damage spec names this item for them.
- Block heater cords, jumper cables, scraping and remote start: `winter-vehicle-routines`. Snow traction and winter tyres: `winter-driving-traction` and `wheels-and-tyres`.
- Shops, prices, queues and repair minigames: `vehicle-repair-shops`, `auto-repair-and-tire-shops` and `job-auto-mechanic`. Tow trucks: `job-tow-truck-driver`.
- Gauges and the final driving display: `vehicle-interiors` and `vehicle-hud`. Engine sounds: `vehicle-audio`.
- Upgrades that make a car better than new: `vehicle-builds-and-mods`.
- Legal results of odometer fraud: `job-used-car-flipping` and the police items.
