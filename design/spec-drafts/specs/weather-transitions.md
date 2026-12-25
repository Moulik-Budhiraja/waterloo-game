# Believable weather transitions

## Summary

Every front in Waterloo and Kitchener passes in the order of a real one. Cloud thickens first, the wind picks up, the first drops or flakes fall, the front peaks, and the sky clears behind it. Pavement is still wet when the last drop falls and dries over the next ten game minutes. Snow stays on the ground after the snowfall until the air is above freezing for long enough to melt it. Temperature and humidity move with the front, without a jump at the first or last drop. Waiting, sleeping, previewing a time, reloading a save and fast travel all arrive at the same sky, air and ground that continuous play would have reached.

## References

I opened the web sources on 24 December 2026. I also ran the game's own weather modules in plain Node on that date to find the faults and the expected numbers below. I did not run the game itself.

- [University of Waterloo weather station, 15-minute data](http://weather.uwaterloo.ca/data.html), the 2023 file, with instrument notes on the [information page](https://weather.uwaterloo.ca/info.html). I selected rain events from 24 April to the end of October with at least 2 mm over 1 to 10 hours. They average 8.4 mm over 3.84 hours. The median 15-minute mean wind rises from 2.90 m/s two hours before the first rain to 5.67 m/s half an hour before it. The median gust is 7.67 m/s at two hours before, 10.57 m/s at half an hour before and 9.10 m/s at the first rain. Median relative humidity is 69.7 percent two hours before, 77.3 percent at the first rain, 86.8 percent at the end and still 84.4 percent two hours later. Take from it that wind leads the rain and that humidity falls slowly afterwards.
- [Warm front](https://en.wikipedia.org/wiki/Warm_front) and [Cold front](https://en.wikipedia.org/wiki/Cold_front), Wikipedia, read on 24 December 2026. Cloud ahead of a warm front goes from cirrus to cirrostratus, altostratus and nimbostratus. A cold front brings gusty, shifting wind and showers, then clearing. Take the order of events.
- [Water drop 2b, Sébastien Lagarde](https://seblagarde.wordpress.com/2013/01/03/water-drop-2b-dynamic-rain-and-its-effects/), 3 January 2013. After rain stops, open surfaces dry first, cracks next and puddles last, with levels falling over time. Take from it that the ground needs its own state, separate from the falling rain.
- [Weather in GTA](https://gta.wiki/w/Weather), edited 17 November 2026. It describes cloud, slight drizzle, rain and then a thunderstorm. It gives no durations, so no timing is taken from it.
- [GTA V rain clip](https://media.tenor.com/7lpiG7aEvBkAAAAM/obs-walking-rain-storm.gif), 21 January 2022, 72 frames at 10 frames per second. The [weather system spec](weather-system.md) counted this clip. The street stays wet from frame 29 (00:02.9) to frame 35 (00:03.5) while the light changes. The clip shows no start or end of rain. I found no reference footage of a full front, so this spec counts no frames and marks its feel values as chosen.
- The existing specs for the [weather system](weather-system.md), [surface weather layer](surface-weather-layer.md), [environment](environment-state.md), [clock](game-clock.md) and [temperature and comfort](temperature-and-comfort.md). Their interfaces and timings are used unchanged unless this spec says otherwise.

## Player experience

The player is on Arts Quad an hour before noon under a clear sky. Grey cloud builds over the next hour, first on the side the wind comes from. In the last half hour the trees move more and the air feels damper. The path is still dry. The first drops are thin and sparse, and the paving darkens over the following minutes. Rain thickens for an hour, holds, then thins for an hour.

When the last drop falls, the path is as wet as it was at the peak. Open patches go pale first and small dark patches remain for up to ten game minutes. The grey cloud then thins from the upwind side and the wind settles.

In a January front the same order brings flakes. The lawn and path turn white and stay white that evening, the next morning and on later days, until a thaw. In a March front the snow lies through the snowfall and is gone about half an hour after it, because the air is above freezing.

If the player waits through the afternoon, the picture after the wait matches the clock. Three minutes after the rain, the ground is wet under a grey sky. A day later it is dry. If they fast travel in the rain, the clouds they rise into, the rain they fall through and the ground they land on belong to one moment.

A good version is one the player never notices as a system. These are the signs of a bad version:

- The ground fades to dry while rain is still falling, and is bone dry at the last drop. The game does this now.
- A wait lands on soaked paving on a clear day, or on dry paving in a downpour. The game does this now.
- The temperature jumps several degrees at the first flake or drop. The game does this now.
- A white lawn turns green when the page is reloaded.
- The sky changes between the climb and the descent of a fast travel.

This item adds no player action, prompt, delay or grade.

## Behaviour and numbers

### What is wrong today

I ran the current modules through one October front, called fixture O below, with rain from 12:00 to 16:00 EDT on 6 October 2026. These results are the faults to remove.

| Fault | Current result |
|---|---|
| Ground dries before the rain ends | Wetness is 0.8282 at 15:00, 0.7158 at 15:30, 0.4587 at 15:50, 0.0521 at 15:55 and 0 at 16:00 |
| A wait carries old ground forward | From 14:00 to 16:10, or to 10:00 the next day, arrives 0.8282 wet under a dry sky |
| A wait misses a whole front | From 11:00 to 14:00 arrives dry at peak rain. From 11:00 to 16:10 shows no trace of rain |
| Humidity jumps | 73.1 to 95.0 percent at the first drop and 95.0 to 59.1 percent at the last |
| Temperature jumps | In a December rain, −5.195 to 0.5 °C at the start and 0.5 to −4.671 °C at the end |
| Snow melts during the snowfall | In a March snowfall the depth is 0.04399 m at the peak, about 0.0063 m at the last flake and 0 ten minutes later |

The first fault comes from feeding the ground the fading strength of the rain. The second and third come from giving the ground one weather sample per skip. The jumps come from temperature-and-comfort receiving no front record.

### Order of a front

The weather system owns every front, its dates, its kind and its keys. This item never rolls a draw or moves a key. Let a be the first instant of precipitation and b the last. Let smooth(x) be 0 below 0, 1 above 1 and x²(3 − 2x) between. The order in game time is as follows.

| Time | What changes | Source |
|---|---|---|
| a − 60 min to a | Cloud rises from background to full | Weather system |
| a − 30 min to a | Wind rises from background to the front's value | Weather system |
| a − 30 min to a | Temperature and humidity move to their values in precipitation | This item, matched to the wind |
| a to a + 60 min | Precipitation rises. Ground wetness or snow rises behind it | Weather system, then this item |
| a + 60 min to b − 60 min | Peak | Weather system |
| b − 60 min to b | Precipitation falls. Ground holds its peak | Weather system, then this item |
| b to b + 60 min | Cloud, wind, temperature and humidity return to background | Weather system, then this item |
| from b | Ground dries in at most 600 s. Snow melts only above 0 °C | Surface weather layer |

A single front lasts four hours from a to b. A front joined across midnight lasts eight hours, with its peak from a + 60 min to b − 60 min.

In fixture O the background cloud is 0.04 and background wind is 3.722 m/s. The wind factor for rain is 1.5. These values follow from the keys.

| Minutes from a | Cloud | Wind, m/s | Falling |
|---|---|---|---|
| −60 | 0.040 | 3.722 | none |
| −45 | 0.04 + 0.96 × 0.15625 = 0.190 | 3.722 | none |
| −30 | 0.04 + 0.96 × 0.5 = 0.520 | 3.722 | none |
| −15 | 0.04 + 0.96 × 0.84375 = 0.850 | 3.722 + 1.861 × 0.5 = 4.653 | none |
| 0 | 1 | 5.583 | none until 1 ms later |
| 60 to 180 | 1 | 5.583 | peak rain |
| 240 | 1 | 5.583 | none |
| 270 | 0.520 | 4.653 | none |
| 300 | 0.040 | 3.722 | none |

### Temperature and humidity

Give temperature-and-comfort a front record for each instant t from a − 60 min to b + 60 min. Its `Front` type already exists and its `constrain` function already blends the two ends. The record is {instant: t, outgoing, incoming, weight}.

- `outgoing` has precipitation none, rate 0 and the sky label of the dry state at t from the weather system. During precipitation use Overcast. A Fog label keeps its existing 100 percent humidity floor. The weather system changes that label from Fog to Overcast when cloud passes half, at a − 30 min, where the weight is still 0 and the floor would vanish at once. So keep Fog in `outgoing` for as long as `weather.at(t).fog` is at least 0.5.
- `incoming` has the front's precipitation: snow with sky Snow, or rain or freezingRain with sky Rain. Its rate is the front's peak rate in mm/h.
- `weight` is smooth(1 + 2(t − a)/1 h) before a, 1 from a to b, and smooth(1 + (b − t)/1 h) after b. These are the weather system's own wind weights.

At a − 30 min and earlier the weight is 0. At a − 15 min and at b + 30 min it is 0.5. At a and b it is 1, so both sides of each edge agree. At b + 60 min it is 0. Outside these times return null.

With this record fixture O gives relative humidity of 84.77 percent at −15 min, 95.00 at 0 and at 240, 77.09 at 270 and 59.46 at 300. The December rain, fixture DEC below, gives −5.019 °C at −30 min, −2.306 at −15, 0.500 at 0, −1.862 at 270 and −3.708 at 300. The rise of about 5.5 °C now takes half an hour. It used to happen in one millisecond.

### Ground target while something is falling

The environment already estimates how wet or white the ground should be for a rate r in mm/h. Let e be the weather system's envelope from 0 to 1, g = smooth(e / 0.1), and S = min(1, max(0.27, 0.204 + 0.342√r)).

- Wet estimate = g × min(1, 0.24 + S), without a unit, from 0 to 1.
- Snow estimate = 0.05 m × g × min(1, 0.14 + S), from 0 to 0.05 m.

Replace the input to the surface weather layer. From a until b the ground target is the largest value the estimate has reached since a. This is the held target. It is 0 before a and from b onwards. Rain ending therefore never lowers the target until the last drop has fallen. The held target is chosen because ground cannot dry while rain is still falling on it.

Find the held target from the plan alone. Take the largest estimate among t itself and each passed key: the peak's start and end and, in a joined front, one hour before midnight, midnight and one hour after midnight. The estimate only rises or falls between those keys, so no other instant can be larger.

At r = 0 the estimate is 0. As r approaches 0 with g = 1, the wet estimate is 0.51 and the snow estimate 0.0205 m. The wet estimate reaches 1 when S is 0.76, at r = 2.643 mm/h. The snow estimate reaches 0.05 m when S is 0.86, at r = 3.679 mm/h. No input exceeds these limits.

Freezing rain uses the wet estimate and also sets the layer's freeze flag while its target is above 0. The thaw flag is true when the blended air temperature is above 0 °C.

The falling drops, flakes, sound and mist keep the weather system's fading strength and `gain`. Only the ground is held.

### Ground response

Keep the surface weather layer's rates without change.

- Wetness rises at 1/30 per second towards the target. It dries at 1/T per second, where T runs from 600 s at a patch centre to 120 s at its edge.
- Snow rises at 1/12000 m per second. It melts at 1/36000 m per second above 0 °C and holds at or below 0 °C.
- Glaze grows at 1/120 per second in freezing rain, melts at 1/600 per second above 0 °C and holds at or below 0 °C.

The longest drying time is 600 s of game time. The game clock runs at one to one, so a player who stays sees the whole of it. Water that lasts longer belongs to puddles-and-pooling.

Expected results on open, level ground are as follows. I replayed the design with the real modules to get them. The three wetness values are for T of 600, 360 and 120 s.

| Fixture O, minutes from a | Wetness at 600 / 360 / 120 s |
|---|---|
| 5 | 0.0484 at all three |
| 10 | 0.4490 at all three |
| 30 | 0.7151 at all three |
| 60 to 240 | 0.8282 at all three |
| 241 | 0.7282 / 0.6615 / 0.3282 |
| 243 | 0.5282 / 0.3282 / 0 |
| 245 | 0.3282 / 0 / 0 |
| 247 | 0.1282 / 0 / 0 |
| 250 | 0 / 0 / 0 |

The peak is 0.24 + 0.204 + 0.342 × √1.261784 = 0.828166. The dry times after b are 0.828166 × 600 = 496.9 s, 298.1 s and 99.4 s.

| Snow fixture | Depth on open level ground |
|---|---|
| March, above 0 °C after the front | 0.02003 m at 10 min, 0.04399 from 60 to 240, 0.02732 at 250, 0.01899 at 255, 0.00232 at 265, 0 at 270 |
| January, below 0 °C throughout | 0.01979 m at 10 min, 0.03535 at 30, 0.04292 from 60 min to 72 hours |

### One history for play, waits, previews and loads

The ground depends on the past, so every way of reaching an instant must use the same past. Write one function, `rows(from, through)`, which returns the ground inputs over an interval from the plan. Live play, a skip, a preview and a load all call it. Nothing else feeds the ground while the weather is automatic.

Each row holds its start instant, wet target, snow target, freeze flag and thaw flag. A row stays in force until the next row. Place rows at these instants only, so that the same instants appear however the time was reached:

1. Every key of a front: a, the peak's start and end, b, and b + 60 min.
2. Every multiple of 5,000 ms of epoch time from a to the peak's start, and through the whole of a joined front. The 5 s step is chosen because wetness can rise at most 5/30 = 0.167 in it and the shape matched a finer replay.
3. Every whole minute inside a front's window, from a − 60 min to b + 60 min, for the thaw flag.
4. Outside those windows, the first whole minute at which the temperature curve has crossed 0 °C. The curve has one rising and one falling piece per day, so test the ends of each piece and bisect to the minute.

Never add a row at the current frame's own instant. A query between rows uses the last row and the exact elapsed time. In the existing classes, call `set(now, value)` with the last row's value: that moves the history's instant and adds nothing. This rule makes live play and a skip identical. It also stops live play from adding a row on almost every frame while the rain strengthens, as it does now.

A skip from t0 to t1 appends rows(t0, t1) before any dependant reads the destination. No clock participant is needed, because the clock publishes one destination per skip.

Two existing limits matter here. The shader reads at most 64 rows of each history, or 48 of the film while a test patch is shown. Longer histories are grouped: the film takes the time average of each group and the snow takes the last row of each group. The film settles soon after each change, so it kept at most one unsettled row in every fixture I replayed. The snow history cannot be trimmed until a thaw, so one snowfall leaves 720 rows. Grouping them drew the snow at most 0.00015 m wrong, 11 minutes after a, in MAR and JAN. That is 0.3 percent of full cover and is acceptable.

The second limit is time. In plain Node on the old computer, one snow sample took 36 µs with 722 rows, and the February 2034 load below left 7,475 rows. Milestone 2 must therefore shorten the snow history. Once a snow target has held for 600 s with no thaw, every patch holds the larger of its earlier depth and its share of that target. Drop the rows of that rise that have smaller targets, keep the last, and keep any row that changes the freeze or thaw flag. Prove the shortened history against the full one in a unit test before using it.

### How far back a fresh load looks

A load, or a return from manual to automatic weather, rebuilds the ground from the seed. Save nothing new. Work backwards from the current whole minute in steps of 10 minutes. Stop at the first run of four samples, spanning 30 minutes, in which nothing is falling and the air is above 0 °C. Thirty minutes is 1,800 s, which melts 1,800 / 36,000 = 0.05 m, the deepest possible estimate, and more than the 600 s that full glaze needs. The ground is bare at the end of that run whatever came before.

Always go back at least 630 s, which covers the longest drying time and one 30 s rise. If that point lies inside a front's window, go back to a. Start from bare ground and replay forwards.

Stop after 45 days in any case, or at the start of the clock's calendar. The limit of 45 days is chosen from the longest wait for a thaw. With fronts applied, I found 35.87 days with seed 17 and 35.92 days with seed 4, both from 6 January to 11 February 2034, in all winters from 2026 to 2040.

Read each half-day temperature piece and each day's plan once per replay and reuse them. On the old computer that ran this study, a replay that called the public weather query for every minute of 45 days took 25 s. A replay that reused plans and temperature pieces took 0.272 s for the 35.8 day case and 0.101 s for a 12.9 day case. The first form is not acceptable. Nothing has been timed in the game or on Ralph. A preview of a distant time needs the same replay, so keep the last rebuilt copy while the preview is open.

### Clouds arriving and leaving

Cloud may vary across the sky so that the bank arrives from upwind. For a point s metres upwind of the camera, use the weather system's cloud at t + s / 10 m/s. Limit s to ±20,000 m, so the shift is at most ±2,000 s, or 33.3 minutes. The speed of 10 m/s is chosen so that the shift stays inside the one-hour cloud ramp. The upwind direction is opposite to the current wind vector.

In fixture O at −60 min the cloud overhead is 0.04. At the upwind limit the instant is −26.67 min, the weight is smooth(0.5556) = 0.5830, and cloud is 0.04 + 0.96 × 0.5830 = 0.600. At 270 min the cloud overhead is 0.520, the upwind limit is 0.04 and the downwind limit is 1. The bank thus clears from the same side it came from.

Only cloud uses this shift. Wind, rain, snow, air and ground stay the same everywhere in both cities, as the weather system specifies. Until the clouds item exists, draw uniform cloud with the overhead value.

### Fast travel

Take one frozen record at departure, at the instant then shown, and use its instant and revision for the sky, clouds, light, falling weather and ground for the whole flight. Keep the camera sequence on the direction page exactly as written: the camera leaves the player, then makes three separate pulls up with a hold of about 0.6 s after each pull, loading while in the clouds, three steps down, no white flash.

`src/aerial.ts` already does this. The three pulls take 460, 315 and 365 ms, with holds of 640, 640 and 720 ms. The camera then crosses level to the destination and holds there for at least 820 ms, and for longer until the landing is ready. Three steps down follow. A trip under 100 m uses a lower path without the cloud crossfade. With the reduced-motion setting there is no flight, only a direct arrival. The record rule is the same in all three cases.

The clock is frozen during travel today, so the departure and arrival instants are equal. One case needs care. If the player chose a time on the map before travelling, the flight shows that preview and `src/main.ts` commits it after landing. The shown instant does not change, so the committed history must be filled to it in the same publication, with no visible change. When fast-travel-landing-rules adds a trip duration, it must complete its clock skip while the camera is inside the clouds, during the hold after the level crossing and before the first step down. Swap to the destination record at that point, in one frame. The three steps down then show the destination's sky and ground. If that skip fails, keep the departure record and land in the departure weather.

Map tiles loaded during the flight read the shared history. They never start from dry ground.

## States and edge cases

- **Automatic weather.** Rows come from the plan. This is the only state in which this item supplies ground, front or air values.
- **Manual sky.** The surface layer keeps its present behaviour, with one constant input from the frozen `snapshotOverrides()` record. This item returns nothing in its environment slot and a null front. The ground the player had before the choice dries or melts from the moment of the choice.
- **Return to automatic.** Discard the manual history and rebuild from the seed at the current instant. The change happens in one publication.
- **Pins.** A pin on sky, precipitation or rate makes the interval constant for as long as it is held, as it does today. The slot returns nothing and the front is null. Releasing the pin rebuilds the ground from the seed, exactly as a return to automatic does. An explicit pin on wetness, snow depth or ice wins over this item. A pin on temperature sets the thaw flag for as long as it is held.
- **No simulation.** The weather system cannot be absent while the rest of the game runs. An error during any feature's setup stops every feature, including this one. If the weather reader throws after startup, the environment catches it, records a failure and shows the report or preset. Then `snapshotOverrides().simulated` is not true, so use the surface layer's present inputs until the simulation returns, and rebuild then.
- **Preview or pin of another time.** The surface layer already works on copies of the film and snow histories when the shown instant is not the clock's committed instant. Fill each copy from its own last row to the shown instant. If the shown instant is earlier than the committed one, rebuild the copy as for a load at that instant. Cancelling discards the copy and leaves the committed ground untouched. A pinned clock never adds to the committed history.
- **Interrupted skip.** The clock publishes the instant that was reached. Append rows to it. A later request continues from there.
- **Failed skip.** The clock publishes nothing, so append nothing.
- **Backward seek.** The committed clock refuses to go back. Only a preview or a pin can show an earlier time, and the rule above covers it.
- **Two fronts on one day.** The held target restarts at 0 at the second front's a. Snow from the first stays until it melts. Rain falling on it does not remove it, apart from the thaw rule.
- **Rain that restarts while the ground is damp.** Wetness continues from its present value towards the new target. It never drops first.
- **A front in progress on load.** The look-back starts at or before a, so the player arrives in the correct part of the front.
- **Clock changes.** All arithmetic uses epoch milliseconds. The missing and repeated local hours have no effect.
- **Page hidden, pause and map pause.** The clock is frozen, so nothing dries or melts.
- **Indoors and under cover.** The surface layer's exposure and shelter rules decide for its own surfaces. This item supplies the open-sky input only. The environment's own reads need a new rule: `at(point)` starts from every city slot and turns off only precipitation for a covered or inside point. It must also drop this slot's three ground values there, unless they are pinned. Otherwise a room or porch would report the wet or white ground outside. Today those reads give 0.
- **Season.** The weather system gives no snow from June to September. The thaw flag is then always true.
- **Failure inside this item.** Setup must not throw for a fault it can recover from, because a setup error in one feature stops every feature and the map. Catch errors from `rows` where the surface layer calls it. If it throws, or returns a value outside its limits, keep the last committed rows, log one error naming the instant, and retry at the next whole game minute. On success append from the history's last row, so the missed interval is filled. The front reader needs no catch of its own: `temperature-and-comfort` already treats a throw as null.
- **Stop and restart.** Stopping disconnects the slot, the front reader and the history source in that order, through `ctx.onCleanup`. The surface layer then uses its present inputs. The game never restarts one feature by itself, so a restart exists only in the test control and rebuilds as for a load. `rows` is synchronous, so no late result can arrive. A disconnect function from an earlier start must do nothing once a newer source is connected.
- **Reload.** The weather system already saves its seed. The clock already saves its instant. Those two values are enough to rebuild everything here.

## Interfaces

Put the code in `src/things/weather-transitions/`: `front.ts` for the front record and held target, `history.ts` for `rows` and the look-back, `thing.ts` for installation and `qa.ts` for test controls. Put verification scripts in `tools/things/weather-transitions/`. There are no exported assets.

### Provided

`weather-transitions` returns a service with these members.

- `current()` returns one frozen record. A second call at the same revision returns the same object. The revision is this item's own counter. It rises only when the instant, the selection or the rows change. The environment's revision also rises when map tiles or shelter data load, so it cannot identify one moment during a flight.
- `at(t)` returns the record for another instant without changing any state.
- `rows(from, through)` returns the frozen ground inputs described above.
- `cloudAt(offsetM, t)` returns cloud from 0 to 1 for an upwind offset in metres.
- `subscribe(owner, fn)` calls the listener once per changed stage or revision and returns an unsubscribe function.
- `stats()` returns counts of rows, look-back days, rebuilds and errors.

The record holds: instant in ms, revision, phaseId or null, kind or null, stage, cloud weight, wind weight, precipitation envelope, gain, ground wetness from 0 to 1, snow depth in m, glaze from 0 to 1, seconds until the 600 s patches are dry, and the upwind unit vector. The stage names are the weather system's: background, approach, rise, peak, fall and retreat.

Ground wetness in the record is the open, level film with T = 360 s, chosen as the middle of the drying range. Snow depth and glaze are the open, level values.

### Shared code to change

Give the feature the `requires` list game-clock, environment-state, weather-system, temperature-and-comfort and surface-weather-layer. The build finds `thing.ts` in its folder, so there is no list to edit. None of those five may require it. Its setup connects the front reader first, then the history source, then registers its slot. Registering the slot republishes the environment, so the first complete publication already has all three.

1. `src/things/surface-weather-layer/service.ts`: add `useHistory(owner, source)`, which returns a disconnect function. While a source is present and weather is automatic, the layer's environment subscription fills its film and winter histories with `source.rows(last, now)`, in place of `supply(city)` and `winter(city)`. Here `last` is the instant of the chosen history's own last fill. Do not use the previous city instant, which is wrong after a copy, a cancelled preview or a retried error. It must happen inside that same subscription, before the layer publishes, so that no dependant sees new sky with old ground. Keep the copies already made for uncommitted instants. While the source is in use, ignore the city's own wetness and snow depth unless their origin is a pin. Without this rule `winter(city)` would treat this item's estimate as a measured depth. Four other places build a history from `supply` and `winter`: the constructor, the branch for a weather producer that joins late, `reset()`, and `setup()` in the layer's `qa.ts`. Connecting a source must rebuild the histories made by the first two. Leave the last two alone, because the layer's own tests use them.
2. `src/things/temperature-and-comfort/thing.ts`: pass a `frontAt` function to the existing second argument of `install(env, frontAt)`. Today `thing.ts` leaves it out. Make it read a connection exported by `src/things/weather-transitions/front.ts`, which returns null until this item starts. Replace the comment that says no transition record is available. No change to `air.ts` is needed.
3. `src/things/environment-state/service.ts` and `local.ts`: add the city slot `weather-transitions` after `temperature-and-comfort` and before `sun-moon-ephemeris`. The order is a literal list inside `project()`, and the permitted fields are the `slots` table in `local.ts`. Change both. Allow the fields wetness, snowDepthM and ice. In `at(point)`, leave these provided fields out for covered and inside points.
4. `src/main.ts`: hold the frozen record for the flight and release it on landing, cancellation or failure. Add `walk.transitionQA` beside the existing `walk.weatherQA`.
5. `src/park-water.ts` and `src/park-weir.ts`: read falling rain in place of ground wetness, as described under Existing readers.
6. `src/things/weather-system/capture.ts`: let `weatherQA.bind(draws, seed)` accept an optional seed. Today it always uses the saved seed, which is random in a new browser profile.

The slot and front readers run while the environment is resolving. Any call back into the environment then throws, and `weather.snapshotOverrides()` makes such a call. Both readers must decide from the reading they are given: weather is manual when its `source` is manual, and pinned when the origin of sky, precipitation or rateMmH is `pin`. The `frontAt` argument receives only an instant, so widen that call in `src/things/temperature-and-comfort/index.ts` to pass the reading as well. The slot must compute its values from the plan. Keep one reference film and one reference winter history in this item, filled from the same rows, so that a frame costs one append and one sample instead of a replay.

### Existing readers

The city's wetness and snow depth reach `src/atmosphere.ts`, which already keeps falling rain separate from ground wetness and snow. These readers use those values as the state of the ground and need no edits: motors, the trail, transit beams, park butterflies, park planting, trees, grass, night lighting, time-of-day lighting, ambient light, the sun glint on the light rail, the sign face generator and the older shaders in `graphics.ts`. After this change they show wet ground after rain, in agreement with the paving. The West office screen uses wetness as rain only when no environment sky exists, so it is also right. Wind transport reads the falling drops' own uniforms, not the ground.

Two readers treat ground wetness as falling rain and must change. `src/park-water.ts` adds 0.024 × wetness to its ripple amplitude, so the lake would stay rough for minutes after the rain. `src/park-weir.ts` multiplies its running clock by 1 + 0.27 × wetness, so its pattern would slide backwards as the ground dries. Give both the falling rain strength that `src/atmosphere.ts` already computes for the drops. In the weir, add the extra speed to an accumulated time instead of multiplying the clock.

Run `node tools/world/findings/spec-surface-weather-layer/audit.mjs` and `node tools/world/findings/spec-weather-system/audit.mjs` for the full file lists. Delete no file. Keep these tests passing: `tests/weather.test.mjs`, `weather-system`, `environment-state`, `environment`, `game-clock`, `temperature-and-comfort`, `comfort-applications`, `sky-and-atmosphere` and `sky-air-surfaces` in the same folder, and the four test files in `src/things/surface-weather-layer/`. A test that expects dry ground at the last drop, or a temperature jump at a, records a fault listed above. Update its expected value and name this spec beside it.

No new saved value is added, and old saves need no migration.

### Used from dependencies

- **weather-system**, built: `plan`, `at`, `subscribe`, `snapshotOverrides` and its phase keys. It decides what falls and when.
- **clouds**, not built and without a spec: it should call `cloudAt` for each part of the sky and draw the cloud types by stage. The fallback is the present uniform cloud from the environment.
- **rain-rendering**, not built and without a spec: it should take falling strength from the environment's rain and `gain`, and take ground state from this record only for splashes and ripples. The fallback is the present streaks.
- **snowfall-rendering**, not built and without a spec: the same rule applies for flakes. The fallback is the present flakes.

### Who decides when two rules meet

- The weather system decides the sky, the kind and the amount. This item decides the ground input and the front's blend for air.
- For a ground value, the order is explicit pin, durable change, specialist contributor, then this item's history. The surface layer already applies that order.
- This item claims no `contribute` channel. Those stay free for snow-cover-accumulation, ice-and-black-ice and frost-and-dew. When one of them supplies a value, its value replaces this one on that surface.
- No wishlist entry in the nature, weather and lighting list names weather-transitions as a dependency. Puddles-and-pooling and runoff-and-drips can use `rows` and the record to learn when rain ended.

## Coverage

One history serves the whole map, both cities, every map tile, every room's exterior, distant views and the flight. There are no placed instances. The weather system's audit found 141 terrain keys, and the same input applies on all of them. All seven precipitation kinds are covered. Drizzle, rain and thunderstorm wet the ground. Freezing rain wets and glazes it. Flurries, steady snow and blowing snow whiten it. The six dry states use the retreat and background rules. How often each occurs comes from the weather system's monthly rows, at 164.3 wet dates in a mean year.

## Art direction

This item draws nothing of its own. It drives the existing sky, falling weather and surface finishes. Its budget is zero added triangles, zero added draw calls and 0 MB of texture memory in every view, so the worst case with everything visible is also zero. No reference asset is needed. Near and distant surfaces read the same history and must match.

## Milestones

```json
[
  {
    "title": "Play one front in the right order with ground that outlasts it",
    "goal": "Add the front record, held ground target and shared rows for live play. Rain leaves wet paving, snow lasts until it thaws, and temperature and humidity change smoothly. Deliver the test controls."
  },
  {
    "title": "Arrive at the right sky and ground after any change of time",
    "goal": "Use the same rows for waits, previews, interrupted waits, loads and the return to automatic weather. Rebuild from the seed within the time budget and recover from failures."
  },
  {
    "title": "Keep one consistent moment through fast travel and across the map",
    "goal": "Hold one record for the whole flight, publish the renderer record and upwind cloud, settle manual and pinned cases, and verify every terrain key and existing reader."
  }
]
```

## Acceptance checks

### Common setup

Use headless Chrome with Metal, 960 × 540 CSS pixels at ratio 1, a fresh loopback context with `?qa` in the address, and /conditions stubbed with a null report. Prime the page as `tools/things/capture-harness/run.mjs` does, with its case fields `when`, `seed` 17 and `sky`, then drive it with `page.evaluate`. `when` is Toronto time to the minute with its offset, for example `2026-10-06T10:59:00-04:00` for fixture O at −60. Do not run these checks as harness cases, because `settle` pins the clock and a pinned clock never builds ground history. Do not use the `weather-system` or `surface-weather-layer` fixtures either. The first holds the environment and the second replaces the ground with a settled one. A page keeps the primed date only until it is reloaded, so use a new page for each stage.

Call `walk.freeze()`, set the pose, then wait for ready, fonts, terrain, pose, `walk.streaming.drain()`, environment-state/published and surface-weather-layer/committed. Call `walk.update(0, true)` and `walk.render()` before each image. Send no player input unless a check says so. The primed page also replaces `performance.now()`, so time costs in a separate page without priming. A browser's clock moves in steps of about 0.1 ms, so time a whole batch and divide.

- **Q, Arts Quad.** Player at (46.24, 5.4864, 44.16) m in east, up, south, yaw 0.644 and pitch 0.19 radians, with the normal chase camera. The wide camera is fixed at (46.24, 11.4864, 53.16) m, yaw 0, downward pitch 0.5.
- **E, Engineering 7.** Player at (165.0124, 6.002, −371.311) m, yaw 1.4 and pitch 0.16. The wide camera is fixed at (169.0124, 13.002, −366.311) m, yaw 0.59, downward pitch 0.47. The high camera is at (165.0124, 126.002, −356.311) m with angles (0, 1.44).

All cameras have a 56° vertical field. The recording cameras do not turn the player. These poses come from the two finished specs, whose authors inspected them in the game.

None of the controls below exists today. Milestone 1 provides `walk.transitionQA` on loopback only. It works on the live, committed clock.

- `stage(rows, instant)` calls `clockQA.live()` and `clockQA.unpin()`, then `weatherQA.bind(rows)`, which also clears the manual sky. It moves the committed clock forward to the instant with one `clock.skip` and rebuilds the ground there. The clock cannot go back, so open the page with `when` one minute before the instant. In milestone 1 the rebuild starts from bare ground 60 minutes before a. From milestone 2 it uses the look-back, and `stage(rows, instant, {bare: true})` keeps the first form for checks 1 to 6. JAN and ICE need that choice, because their 14 January rows bring an earlier front. Require a complete receipt from every staging skip.
- `play(to)` repeats `clock.step(1)` and `environmentQA.refresh()` until the instant, without moving actors. The refresh is needed because the environment ignores clock ticks while the game is linked.
- `read()` returns the record, air values and film at T of 600, 360 and 120 s on open level ground.
- `stats()` returns the counters. `release()` calls `weatherQA.unbind()`, removes test participants and rebuilds the ground from the seed. The clock stays where it is.

Milestone 2 adds these.

- `skip(to)` calls `clock.skip` with a new request ID each time and returns the receipt.
- `preview(to)` pins the shown time with `clockQA.pin(to, undefined)`, so that no manual sky is chosen. `cancel()` calls `clockQA.unpin()`.
- `load()` drops all history and rebuilds as a fresh page does. It does not reload the page.
- `interrupt(at)` and `fault('participant')` register a test participant through `clock.participate`. The first calls `view.interrupt` at the instant. The second returns false from `validate`. The existing `clockQA.fault` changes only a separate test clock, so it cannot do this. `fault('rows')` makes `rows` throw once.
- `restart()` disconnects and reconnects this item's three links.

Milestone 3 adds `flight(step)`, which holds the fast travel camera at a named step. The holds in `src/aerial.ts` use `setTimeout` and the primed clock, so in a primed page the control must also advance ticks with `__take.advance`.

In every fixture an unlisted stream is 0.5. Star means every day not listed. Stream numbers are the weather system's.

| Fixture | Forced draws | Precipitation |
|---|---|---|
| O | star {1: 0.2, 2: 0.2, 8: 0.6} | Rain 12:00 to 16:00 EDT, 6 Oct 2026, 3.785352 mm |
| MAR | 10 Mar 2027 {1: 0.2, 3: 0.9, 5: 0.5}, 9 Mar {1: 0.2}, star {1: 0.99} | Snow 15:00 to 19:00 UTC, 7.3611 mm |
| JAN | 15 Jan 2027 {1: 0.2, 3: 0.9, 5: 0.5}, 14 Jan {1: 0.2}, star {1: 0.99} | Snow 15:00 to 19:00 UTC, 6.7857 mm |
| ICE | 15 Jan 2027 {1: 0.55, 6: 0}, 14 Jan {1: 0.55}, star {1: 0.99} | Freezing rain 15:00 to 19:00 UTC, 3.0268 mm |
| DEC | star {1: 0.2, 3: 0.9, 5: 0.5} | Rain 09:00 to 13:00 UTC, 10 Dec 2026, 1.924 mm |
| JOIN | O, with 6 Oct 2026 also {11: 0.1} | Rain 20:00 EDT, 6 Oct to 04:00, 7 Oct |

The 14 January and 9 March rows are needed because equal draws in stream 0 make each date use the previous day's air mass. For the same reason JAN has light flurries on 16 January from 15:00 UTC, 24 hours after a, which do not deepen the snow. Minutes below count from a. Tolerances are chosen to cover rounding of the printed values: 0.0001 for wetness and glaze, 0.00001 m for snow, 0.01 for humidity in percent, 0.001 for cloud and wind in m/s, and 0.001 °C.

### Checks

1. **Milestone 1, normal and wide views at Q.** Stage O at −60 and play to 300. Pause at −60, −45, −30, −15, 0, 60, 150, 240, 243, 250, 270 and 300 minutes and capture both cameras. Cloud must be 0.040, 0.190, 0.520, 0.850, 1, 1, 1, 1, then 0.993 at 243, 0.929 at 250, 0.520 and 0.040. The value at 243 is 0.04 + 0.96 × smooth(0.95) = 0.04 + 0.96 × 0.99275 = 0.993. At 250 it is 0.04 + 0.96 × smooth(0.83333) = 0.04 + 0.96 × 0.92593 = 0.929. Wind must be 3.722 until −30, 4.653 at −15 and 5.583 from 0 to 240. In the images the sky darkens while the path is dry, no streak appears before 0, the path is dark at 240 with no streaks, and it is dry at 250 under grey cloud.

2. **Milestone 1, ground values at Q.** Stage O at −60 and play to 250. At 5, 10, 30, 60, 150 and 240 minutes all three films must read 0.0484, 0.4490, 0.7151, 0.8282, 0.8282 and 0.8282. At 241 they must read 0.8282 − 60/600 = 0.7282, 0.8282 − 60/360 = 0.6615 and 0.8282 − 60/120 = 0.3282. At 243 expect 0.5282, 0.3282 and 0. At 245 expect 0.3282, 0 and 0. At 250 expect 0 for all. Between 180 and 240 minutes, read each minute and require that no film falls.

3. **Milestone 1, air at Q.** With O, humidity must be 84.77 percent at −15, 95.00 at 0 and 240, 77.09 at 270 and 59.46 at 300. With fixture DEC, temperature must be −5.019 °C at −30, −2.306 at −15, 0.500 at 0, −1.862 at 270 and −3.708 at 300. Read 1 ms each side of a and of b in both cases, with `clock.step(0.001)` and a refresh. Humidity may differ by at most 0.01 percent and temperature by at most 0.001 °C across each edge.

4. **Milestone 1, snow at E, normal and wide views.** Stage MAR at −60 and play to 270. Depth must be 0.02003 m at 10, 0.04399 at 60 and 240, 0.04399 − 600/36000 = 0.02732 at 250, 0.01899 at 255, 0.00232 at 265 and 0 at 270. The peak is 0.05 × (0.14 + 0.204 + 0.342 × √2.45370) = 0.04399. Temperature must be 0.830 °C at 240. Repeat with JAN. Depth must be 0.01979 m at 10, 0.03535 at 30 and 0.04292 at 60 and 240, with −4.541 °C at 240. Images at 240 must show white open ground in both fixtures with no flakes falling, and paving under the canopy without cover.

5. **Milestone 1, edge cases at Q.** Stage ICE at −60 and play to 300. Glaze must be 55/120 = 0.458 at 1 minute, because the first row with a target above 0 is 5 s after a. It must be 115/120 = 0.958 at 2 minutes and 1 from 3 minutes to 300. Wetness must be 0.24 + 0.204 + 0.342 × √1.008929 = 0.7875 from 60 to 240 and 0 at 300. Stage JOIN at −60 and play to 490. Wetness must be 0.7997 at 60, 240 and 480 for all films, then 0.4997, 0.2997 and 0 at 483 and 0 at 490. Local midnight is at 240, and nothing may change there.

6. **Milestone 1, cost at Q.** Capture both cameras at −60, 150 and 243 minutes with the item on, then with it stopped and the same final fields forced through `environment-state` pins. Read `renderer.info.render` after one draw. Draw calls, triangles and texture count must be equal in each pair. `stats().rows` must rise by exactly 120 between 10 and 20 minutes, since 600 s / 5 s = 120, whatever the step size. Then open an unprimed page with `?qa`. This item provides a cost control there that calls `rows`, both history appends and one sample for 600 consecutive 1 s steps of fixture O from 0 minutes, on copies. Time the whole batch and divide by 600. The mean must be at most 0.2 ms on Ralph, chosen as about one percent of a 16.7 ms frame. Nothing like it has been timed yet, so record the first result before changing the limit.

7. **Milestone 2, waits at Q, normal and wide views.** Use O. For each pair, stage the first time and call `skip` to the second. All times are EDT on 6 October unless stated.

   | From | To | Films at 600 / 360 / 120 s | Falling |
   |---|---|---|---|
   | 11:00 | 12:10 | 0.4490 at all | drizzle |
   | 11:00 | 14:00 | 0.8282 at all | rain |
   | 14:00 | 15:30 | 0.8282 at all | drizzle |
   | 11:00 | 16:03 | 0.5282 / 0.3282 / 0 | none |
   | 14:00 | 16:03 | 0.5282 / 0.3282 / 0 | none |
   | 14:00 | 16:10 | 0 at all | none |

   Then stage 11:00, play to 16:03 and compare with the skip. Every film value must be equal to within 0.000001, chosen for floating-point order. The two images must match in every pixel to within one 8-bit code per channel, because the scene is frozen and the inputs are equal.

8. **Milestone 2, previews and interruptions at Q.** Stage O at 14:00. Preview 16:03 and require films of 0.5282, 0.3282 and 0. Cancel and require 0.8282 at all three and an unchanged count of committed rows. In a new page stage O at 11:00, call `interrupt(13:00)` and skip to 16:10. The receipt must read interrupted, at 13:00, with 0.8282. Skip again to 16:10 and require 0. In a new page stage 14:00, make a skip to 16:10 fail with `fault('participant')`, and require a failed receipt and the instant, rows and ground from before it. Remove the participant and play on. Make `rows` throw once with `fault('rows')`. Require one logged error, the earlier ground, a running clock, and correct values at the next whole game minute.

9. **Milestone 2, loads at Q and E.** Stage O at 14:00, skip to 16:03, call `load()` and require 0.5282, 0.3282 and 0. Stage JAN at −60 minutes, skip to 1,200 and load. Require 0.04292 m both before and after. Skip on to 4,320 minutes and require the same depth before and after a second load. The look-backs are 13.521 and 15.688 days. Stage MAR at −60, skip to 270 and load. Require 0. Capture the player and wide views at E for JAN at 1,200 minutes before and after the load. The ground must be white in both. Choose manual Clear, play 60 s, then return to automatic, and require the values of a new `load()` at that instant. Restart twice, then call the first start's disconnect function again. Nothing may change and one history source must be connected. Force the saved seed in a second page with the same `when` and require the same record there: that is the real reload.

10. **Milestone 2, load time.** Bind an empty set of draws with seed 17, through the new seed argument, so that every draw is natural. Load at 17:00 UTC on 15 January 2027 and on 11 February 2034. The look-back must be 12.944 and 35.806 days, and depths 0.03129 m and 0.05000 m. For cost, call the same rebuild for both instants in an unprimed page, on copies, with five cold runs each. A cold run starts with no cached plans or temperature pieces. Each must take at most 100 ms on Ralph. That limit is chosen to hide inside the loading screen. It is not proven: the old computer took 272 and 101 ms outside the game, so measure Ralph first. Any look-back over 45 days fails.

11. **Milestone 3, fast travel from Q to E.** Stage O at 14:00 and travel through the map. Then repeat at 16:03. Use `flight(step)` to hold and capture each of the three pulls, the cloud hold after the level crossing and the three steps down, then capture the player and wide views at E after landing. Every step must report the same instant and the same revision of this item's record. Do not compare the environment's revision, which rises as tiles load. At 14:00 the sky is overcast, rain falls and the ground reads 0.8282 before and after. At 16:03 no rain falls and the ground reads 0.5282, 0.3282 and 0 before and after. No frame may be plain white. Q to E is about 432 m, so this is a full flight. Repeat at 14:00 with reduced motion set, where there is no flight, and require the same values on arrival. Cancel one flight at the second pull by ending the player's travel action. Require the record to be released, the same instant and ground values at Q as before departure, and the same sky and wet paving in its image. In a separate run, let the test control complete a skip from 14:00 to 16:03 during the cloud hold. All pulls must report 14:00 and all steps down 16:03. Make that skip fail and require 14:00 throughout.

12. **Milestone 3, upwind cloud and overrides at Q, wide view.** With O, call `cloudAt` at −60 minutes for 0, 20,000 and 40,000 m. Require 0.040, 0.600 and 0.600, since larger offsets are limited. At 270 minutes require 0.040 at 20,000 m, 0.520 at 0 and 1 at −20,000 m. If the clouds item is absent, the image shows uniform cloud and the check reports that. Then stage O at 150 minutes. Use `environmentQA.replacePins('debug', …)` for the pins and null to release them. Pin wetness to 0.3 and require 0.3 on the open path at Q. Release it and require 0.8282. Pin precipitation to none and the rate to 0, play 60 s and require one constant dry input. Release them and require 0.8282 again, from the rebuild. Then read `env.at` for a point at Q with enclosure exposure covered, and again with inside. Both must give wetness 0, and open must give 0.8282. Select each of the six manual skies in turn. In a second page stop this item with `restart()`'s disconnect half, make the same choices at the same instants, and require the same ground values.

13. **Milestone 3, whole map and distant views.** Stage O at 243 minutes. Query `env.at` at (256i + 128, 200, 256j + 128) m for every terrain key i_j, using the current manifest, with `enclosure: {exposure: 'open'}`. Without the enclosure a tile that is not loaded reads as unknown, and the surface layer's own `sample` returns null there. The height of 200 m keeps the point off the ground surface, where the local drying time would replace the shared value. All 141 keys, or the current count, must give one instant, one record revision and the record's wetness of 0.3282. Repeat with JAN at 1,200 minutes. At E, capture the high camera with the surface layer's automatic detail and with its forced full detail, through `surfaceWeatherQA.mode`. Require at most one 8-bit code of difference in every channel of every pixel, the surface layer's own limit. List each existing reader named in Interfaces with the wetness and snow it read. All must equal the record. Repeat the counts of check 6 in the high view and require zero added draw calls, triangles and textures.

Run the tests named in Interfaces, new tests for `front.ts` and `history.ts`, and `npm run check`. None of these checks needs an item that is not built.

## Out of scope

- Choosing fronts, their odds, amounts and times belongs to weather-system.
- Cloud shapes and types belong to clouds, and their shadows to cloud-shadows. Streaks, splashes and ripples belong to rain-rendering. Flakes belong to snowfall-rendering.
- Standing water that outlasts the film belongs to puddles-and-pooling. Dripping and gutters belong to runoff-and-drips.
- Deeper snow, drifts, packing and shade belong to snow-cover-accumulation. Refreezing belongs to ice-and-black-ice. Frost and dew belong to frost-and-dew, and fog to fog-and-mist.
- Surface rates, shelter and materials belong to surface-weather-layer.
- Gusts and shelter from buildings belong to wind-field.
- The flight camera and its sky switch belong to fast-travel-sky-switch. Trip duration and landing places belong to fast-travel-landing-rules.
- Forecasts, warnings and residents' reactions to weather belong to their own items.
