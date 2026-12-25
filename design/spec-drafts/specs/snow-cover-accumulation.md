# Snow cover that builds, packs and melts

## Summary

The game keeps a snow depth for every outdoor surface on the map, from the first flurry of autumn to the last grey patch in spring. Snow builds hour by hour on lawns, roofs, parked cars and untreated paths, settles under its own weight, packs where people walk and drive, and melts at a rate set by air temperature, sunlight, shade, slope direction and the colour of the ground. Dark roads and south roofs go bare first, and north roofs and the shaded side of buildings keep snow the longest. With weather seed 17 the open lawn holds 20.0 cm on 1 February 2027 and is bare on 8 March, while deep shade keeps snow until 15 March. The depth survives a reload, follows sleep and travel through time, and is available to walking, driving, clearing, sledding and every other winter item through one service. This item has no model of its own. It changes the depth that the existing snow finish draws.

## References

Entries marked "read" were opened for this spec. Entries marked "search summary" were seen only as a search result, so treat their numbers as orientation.

- [University of Waterloo weather station, April 2025 summary](https://weather.uwaterloo.ca/download/historical/2025/202504t.pdf), April 2025, read. It gives 196.5 cm of snowfall for 2024–25 against an average of 159.7 cm. Take the season total. The game's weather plan has an expected 159.8 cm a year, so its supply needs no scaling.
- [Waterloo Wellington A climate normals as quoted by a local lawn company](https://kwlawnmowing.com), undated, search summary. It gives about 11 cm of average snow on the ground in January and February. Take this as the target for the mean depth on an open lawn.
- [CLASS 3.4 documentation](https://gwfnet.net/sites/ip3/download/CLASS_v3_4_Documentation_v1_1.pdf), Environment Canada land surface scheme, 2009 version, read. Take albedo 0.84 for fresh snow, 0.70 for old dry snow and 0.50 for melting snow, and the exponential approach of density and albedo to their limits.
- [CLASS snow density study, Atmosphere-Ocean 44(3)](https://www.tandfonline.com/doi/pdf/10.3137/ao.440302), 2006, search summary. Take the settling rate of 0.01 per hour and the 300 kg/m³ limit for cold snow.
- [Snow on a university campus, C.L.I. Ho, University of Calgary report 20169](https://www.ucalgary.ca/engo_webdocs/CV/02.20169.CLIHo.pdf), December 2002, read. It is a field study of the winter of 2001–02. The south-facing site lost its snow faster than the shaded north-facing site, snow beside sidewalks darkened to an albedo of 0.5 to 0.6, and natural snow measured 100 to 500 kg/m³. Take the order of melting and the range of density.
- [Enhanced temperature-index melt model, Annals of Glaciology 54(63)](https://www.cambridge.org/core/journals/annals-of-glaciology/article/parameter-sensitivity-of-a-distributed-enhanced-temperatureindex-melt-model/A2CA90BD3C97C9EC2D4886920C2AA41A), 2013, read as a fetched summary. Take the form of the melt equation, the shortwave factor 0.0088 mm·m²/(h·W) and the 0 °C threshold for the temperature term.
- [USDA National Engineering Handbook part 630, subpart I, Snowmelt](https://directives.nrcs.usda.gov/sites/default/files2/1749747565/Subpart%20I%20-%20Snowmelt.pdf), amended June 2025, read. Melt without rain is typically 1.8 to 3.7 mm of water per °C per day. Take it as a range check on total melt.
- [Snow depth by slope and aspect, The Cryosphere 19](https://tc.copernicus.org/articles/19/2507/2025/), 14 July 2025, read. North aspects hold the deepest and longest-lasting snow and south aspects melt out first.
- [Density of new snow, Hydrology and Earth System Sciences 22](https://hess.copernicus.org/articles/22/2655/2018/), 4 May 2018, read. Mean hourly new snow is 68 ± 9 kg/m³. The game keeps 100 kg/m³, because the weather plan already defines 1 cm of new snow as 1 mm of water.
- [Virginia Tech review of snow on roads](https://vtechworks.lib.vt.edu/server/api/core/bitstreams/e8a317e0-532a-458f-b1ed-316012488684/content), undated copy, search summary. Compacted snow is 370 to 560 kg/m³. Take the packed limits.
- Project data: `public/assets/campus.json`, generated 13 December 2026, for streets, roofs, trees and tiles. The weather plan, temperature curve and sun direction come from `src/things/weather-system`, `src/things/temperature-and-comfort` and `src/things/sun-moon-ephemeris`.

No game footage was timed for this item. Its basis is place, and it has no player action of its own.

The seasonal numbers below come from a Node script that ran the formulas in this spec against the project's own weather, temperature and sun code. They do not come from the running game.

## Player experience

On a January evening the player leaves a building while it is snowing. The grass tips are still showing. An hour later they are buried, the roofs of parked cars are rounded with white, and the road is grey where cars have thinned the snow to a film. In the morning the lawn is ankle deep and the campus walks are thinner and firmer than the lawn beside them, because people have already crossed. A line that students take across the grass is lower than the snow around it.

On the first clear day after the storm the road shows black while the lawn stays white, although the air is below freezing. Over the next week the lawn sinks from its own weight without any melting. When a mild spell arrives, the south roofs of the houses on Marlowe Drive go bare while the north roofs across the ridge stay white. The strip of ground along the north wall of a tall building is the last to clear. In March the city is brown and green with white left in the shadows, and that pattern matches the buildings that cast them.

The player learns the depth from the world. Snow hides grass, softens sounds, slows sleds and vehicles and takes prints, each through the item that owns it. There is no meter and no prompt.

A good version differs from a bad one in these ways.

- Good snow arrives and leaves gradually. Bad snow switches from none to full or appears in square blocks.
- Good snow stays after the sky clears. In the current game without a measured report, the surface layer never holds more than 5 cm, forgets it on reload and loses all of it in 30 minutes above 0 °C. The city-wide depth is 0 as soon as no snow is falling.
- Good snow differs between a road, a walk, a lawn and both sides of a roof at the same moment. Bad snow is one depth everywhere.
- Good shade follows real buildings. Bad shade is noise.
- Good snow is the same after a reload, after sleeping and after walking away and back. Bad snow is rebuilt from the current weather each time.
- Good boundaries follow the real edge of the pavement. Bad boundaries follow a one metre grid.

## Behaviour and numbers

### State

Each snow column stores three numbers: snow water equivalent `W` in mm, density `ρ` in kg/m³ and albedo `a` with no unit. Depth in metres is `W / ρ`, because 1 mm of water over 1 m² has a mass of 1 kg. A bare column has W = 0, ρ = 100 and a = 0.84. W is limited to 2,000 mm, chosen because 2,000 / 100 = 20 m is the greatest depth the surface layer accepts.

The item does not simulate every square metre. It simulates a table of columns that cover every combination of surface, sunlight and catch. Each place on the map looks up its column. This gives every place its own depth at a fixed cost.

|Axis|Values|Count|
|---|---|---|
|Surface row|The 17 rows in the next table|17|
|January sun `Rj`|0, 0.5, 1, 1.5, 2|5|
|March sun `Rm`|0, 0.5, 1, 1.5|4|
|Catch `B`|0.25, 0.5, 0.75, 1|4|

The table has 17 × 5 × 4 × 4 = 1,360 columns. Interpolate W and depth linearly along both sun axes and the catch axis. Never interpolate between surface rows. For B below 0.25 multiply the B = 0.25 result by B / 0.25, so B = 0 gives no snow. Clamp sun values to the ends of their axes. The axis spacing is chosen as the coarsest that puts open flat ground and full shade exactly on a stored value.

### Surface rows

Passes are per hour from 07:00 to 22:00 at UTC−05:00 all year, and one tenth of that at other times. The fixed offset keeps the 23 and 25 hour days regular. All pass counts are chosen, because no count exists for most paths. They are ordered so that a busy campus walk packs within an hour and a quiet sidewalk within a day.

|Row|Name|Ground albedo|Foot passes|Vehicle passes|Used for|
|---|---|---|---|---|---|
|0|lawn|0.20|0|0|All untrodden vegetation and soil|
|1|trampledLawn|0.20|5|0|Mapped paths of grass, ground or dirt|
|2|trail|0.25|5|0|Gravel and compacted paths under 3 m wide, and unpaved service lanes|
|3|busyTrail|0.25|40|0|Gravel and compacted paths 3 m wide or more|
|4|pale0|0.35|0|0|Concrete driveways, plazas away from mapped paths, untrodden paving|
|5|pale1|0.35|5|0|Concrete and paver walks and steps under 3 m wide, and approaches of any width|
|6|pale2|0.35|40|0|Concrete and paver walks and steps from 3 m to under 4.5 m wide|
|7|pale3|0.35|200|0|Concrete and paver walks and steps 4.5 m wide or more|
|8|dark0|0.10|0|0|Asphalt driveways, parking stalls and untrodden asphalt|
|9|dark1|0.10|5|0|Asphalt walks under 3 m wide, and asphalt approaches of any width|
|10|dark2|0.10|40|0|Asphalt walks and cycle paths 3 m wide or more|
|11|street|0.10|0|8|Residential streets, paved service lanes and parking aisles|
|12|collector|0.10|0|100|Collector roads|
|13|arterial|0.10|0|500|Arterial roads|
|14|darkRoof|0.12|0|0|Pitched roofs|
|15|paleRoof|0.45|0|0|Flat roofs|
|16|car|0.30|0|0|Vehicle tops and all other exposed objects|

The ground albedos are chosen from ordinary values for each material. Parking stalls, canopies and other surfaces without a street record use the ground class that the finish already uses at that point.

Arterial roads are those whose name begins with King, Erb, University Avenue, Columbia, Westmount, Weber, Bridgeport or Fischer. Collector roads are those whose name begins with Hagey, Hazel, Phillip, Albert, Lester, Seagram, Bricker, Keats Way (as the whole name), Ring Road, Wes Graham, Frank Tompa, Bearinger, Lexington, Caroline or Father David. All other roads are residential. The lists are chosen from the street names in the current map. No code publishes a road class today, including `junction-control-and-signal-timing`. If one does later, use it and drop the name list.

### Hourly forcing

One step covers one whole hour from `t` to `t + 1 h`. Its inputs are the following.

- `snow` is the new snow in cm and `rain` is the liquid water in mm for that hour. Freezing rain adds nothing here, because ice-and-black-ice owns it.
- `T` is the air temperature in °C at the middle of the hour. Limit it to at most 1 °C in an hour with snow, to −5 to 0 °C in an hour with freezing rain and to at least 0.5 °C in an hour with rain. These are the limits temperature-and-comfort already uses. Never use wind chill.
- `n` is the cloud fraction from 0 to 1 at the middle of the hour.
- `μ` is the vertical part of the sun direction at the middle of the hour at 43.47° north, 80.54° west. One sun position serves the whole map, because the tiles span only 3.6 km by 3.3 km.

When μ ≤ 0 both sunlight terms are 0. Otherwise compute, in W/m²:

```text
G       = 1098 · μ · exp(−0.057 / μ)          clear-sky sunlight on level ground
beam    = 0.8 · (1 − n) · G
diffuse = G · (1 − 0.75 · n^3.4) − beam
```

The clear-sky formula is Haurwitz's and the cloud formula is Kasten and Czeplak's. Both were written from memory and not reopened, so treat their constants as chosen. The 0.8 beam share is chosen for a clear winter sky. At n = 0 beam is 0.8 G and diffuse is 0.2 G. At n = 1 beam is 0 and diffuse is 0.25 G. Diffuse stays positive between them. At μ = 1 the total is 1098 × 0.9446 = 1,037 W/m², which is the largest value possible.

The sun factor for a column is `R = Rj + (Rm − Rj) · k`, where `k = clamp((δ + 20) / 20, 0, 1)` and δ is the sun's declination in degrees at the middle of the hour. So k is 0 from late November to 20 January, and 1 from 21 March to late September.

### One step

Run these rules in this order for each column with B above 0. A column with B = 0 stays bare.

1. **Snowfall.** Let `add = snow · B`, in mm, since 1 cm of new snow is 1 mm of water. If add is above 0, set the new depth to the old depth plus add / 100, add it to W, and set ρ to W divided by the new depth. Move albedo toward 0.84 by the fraction clamp(add / 1 mm, 0, 1). One centimetre of new snow therefore restores a fresh surface.
2. **Stop if bare.** If W is 0, the step ends.
3. **Thin cover.** Let `w = clamp(1 − W / 5, 0, 1)`. The ground begins to show and to absorb light under 5 mm of water, which is 5 cm of fresh snow. This is the depth where the current finish stops being fully white. Effective albedo is `e = a + (ground − a) · w`.
4. **Sun threshold.** Sunlight melts snow when T is above `−0.5 − 4.5 · w · clamp((0.35 − ground) / 0.25, 0, 1)` °C. Thick snow melts in the sun above −0.5 °C. The thinnest film on asphalt melts above −5 °C. On concrete the threshold stays at −0.5 °C. The values are chosen so that the open lawn matches the measured mean depth and roads clear on cold sunny days, as they do in Waterloo.
5. **Melt.** In mm for the hour, `melt = 0.05 · max(0, T) + S + 0.0125 · rain · max(0, T)`. Here `S = 0.0088 · (1 − e) · (beam · R + diffuse)` above the sun threshold and 0 at or below it. The 0.05 mm per °C per hour is chosen as 1.2 mm per °C per day, below the USDA range because sunlight is counted separately. The rain term is the heat rain gives up as it cools to 0 °C, 4.186 / 334 = 0.0125.
6. **Settling.** If melt is above 0 the density limit is 450 kg/m³ and the rate is 0.02 per hour. Otherwise the limit is 300 kg/m³ and the rate is 0.01 per hour. If ρ is below the limit, set `ρ = limit + (ρ − limit) · exp(−rate)`. The wet limit is the cold limit in CLASS 3.4 and the doubled rate is chosen.
7. **Foot packing.** With `f` passes this hour and ρ below 480, set `ρ = 480 + (ρ − 480) · exp(−0.016 · f)`. One walker's prints cover about 0.04 m² per metre of path, and a 2.5 m path gives 0.04 / 2.5 = 0.016 of the surface per pass. The print area is chosen.
8. **Wheel packing and loss.** With `v` passes this hour and ρ below 550, set `ρ = 550 + (ρ − 550) · exp(−0.03 · v)`. Then multiply W by exp(−0.001 · v) for snow thrown and carried off by tires. Both rates are chosen.
9. **Ageing.** The albedo floor is 0.5 when melt is above 0 and 0.7 otherwise, with rates of 0.02 and 0.01 per hour. If albedo is above the floor, move it toward the floor with the same exponential form. If f + v is above 0 and albedo is above 0.65, move it toward 0.65 with the rate 0.016 · (f + v). The 0.65 is chosen between clean and dirty sidewalk snow in the Calgary study.
10. **Remove the melt.** Subtract melt from W and stop at 0. If W is under 0.01 mm, set the bare state.

W never falls below 0 and never rises without snowfall. Density stays between 100 and 550 kg/m³. At T = −30 °C no term melts anything. At T = 35 °C with full sun, R = 2 and 100 mm of rain in the hour, melt is limited by the snow present.

### Sunlight at a place

Every ground and roof point has two baked shade values, `fj` for 21 January and `fm` for 21 March. Each is the share of that day's direct sunlight on level ground that still arrives past buildings, terrain and trees. It is 1 in the open and 0 in full shade.

A sloped face turns this into the two sun values with its unit normal (east, up, south):

```text
Rj = fj · clamp(up + 2.3935 · south, 0, 2)
Rm = fm · clamp(up + 0.9315 · south, 0, 1.5)
```

The two constants are the ratios of southward to upward direct sunlight summed over each day by the project's own `sunDirection`. On 21 January the sums are 4,765 and 1,991 Wh/m², and on 21 March they are 4,073 and 4,372 Wh/m². East and west faces share the level value, because morning and afternoon are equal over a day.

House 335 on Marlowe Drive has roof faces that point exactly north and south, with a rise of 2.99 m over a half depth of 5.455 m. The slope is atan(2.99 / 5.455) = 28.7°, so up is 0.877 and south is ±0.481.

|Face|January `Rj`|March `Rm`|
|---|---|---|
|South roof|0.877 + 2.3935 × 0.481 = 2.027, limited to 2|0.877 + 0.9315 × 0.481 = 1.325|
|Level ground|1|1|
|North roof|0.877 − 1.150 = below 0, so 0|0.877 − 0.448 = 0.429|

### Catch

Catch B is the surface layer's own rule, `B = E · clamp((up − 0.2) / 0.6, 0, 1)`, where E is the exposure after roofs and tree crowns. Faces steeper than up = 0.2 hold no snow. Do not apply exposure twice. The house roof above has up = 0.877, so its slope factor is 1. Snow does not slide from roofs here. Snow-on-objects and icicles own sliding and dripping.

### Clearing

Clearing is an event on a street record or on a set of cells. It names a time, a residue in mm of water and the crew. At that moment set `W = min(W, residue · B)` and `ρ = max(ρ, 480)`, and set bare state where the residue is 0. Later snow builds on the cleared surface normally.

A cleared street needs a different history from an uncleared one with the same row. Keep 16 banks of the full column table. Bank 0 has never been cleared. Each clearing hour and residue pair creates one bank, copied from the earlier bank and then cleared. Streets point to a bank. Free a bank when no street or cell points to it. After each step merge two banks when every column differs by less than 0.5 mm of water, chosen because that is 5 mm of fresh snow at most. If all 16 are in use, a new clearing joins the bank whose last clearing is closest in time, and `stats()` counts it.

Until snow-clearing registers as the owner of clearing, use this provisional calendar. The delays are the published service times, gathered in research for the wishlist entry on snow clearing, and the residues and triggers are chosen.

|Class|Starts after snow ends|Trigger, new snow since last clearing|Residue|
|---|---|---|---|
|Arterial roads|6 h|2 cm|0 mm|
|Collector roads|12 h|2 cm|0 mm|
|Residential streets, service lanes, aisles and stalls|16 h|8 cm|8 mm, which is 1.7 cm packed|
|Dead-end residential streets|24 h|8 cm|8 mm|
|Paved walks, cycle paths, steps and driveways|24 h|2 cm|2 mm, which is 0.4 cm packed|
|Lawns, unpaved paths and roofs|never|||

Snow has ended when the weather plan has no snow for 3 hours, so linked storms count as one. When snow restarts before the clearing time, cancel that clearing and start again from the new end. Arterials still clear at least every 6 h during a storm, because a main road is worked continuously. Unpaved paths are the untreated paths in the want line. If multi-use-trails publishes `winter: 'cleared'` for one, treat it as a paved walk, and treat `uncleared` as never.

When snow-clearing registers with `ownClearing`, cancel every future provisional event in that call. Past events stay in the history.

### Local changes

Other items may change individual cells of 0.5 m, using the same cell key as the surface layer, `floor(2x), floor(2z)`.

- `press(cells, share)` packs. Each cell stores `q` from 0 to 1. The cell's density becomes `ρ + q · max(0, 480 − ρ)`. A second press gives `q = 1 − (1 − q)(1 − share)`.
- `disturb(cells, depthM)` removes snow down to a stated depth. Each cell stores a kept share `r` from 0 to 1, set so that its depth becomes the smaller of its current depth and the request.
- `clear(cells, residue)` points cells to a clearing bank and resets q to 0 and r to 1.

New snow covers local changes. In each hour with snowfall let W be the untouched column before the snowfall. Set `q = q · W / (W + add)` and `r = (r · W + add) / (W + add)`. When W and add are both 0, set q to 0 and r to 1. Delete a cell's record when q is below 0.02 and r is above 0.98.

### Vehicles

Today a parked car is a fixed `Car` in `Motors.map`, and only the player can drive one away. Residents' cars are traffic drivers, which are never parked there. A parked vehicle that has not moved since 1 September uses the shared car row. A vehicle that has moved keeps its own column with that row, R = 1 and B = 1, stepped each hour while it is outside. In a garage or under a deck it keeps its snow and gains none. A traffic driver starts with one tenth of the car row's W, chosen because people brush the glass and often leave some on the roof. Apply the same tenth if a later item lets a resident drive a parked car. The player's vehicle keeps its snow until snow-on-objects lets the player brush it. Above 50 km/h, W halves every 60 s, chosen so a loaded roof clears within a short trip.

### What is drawn

Give the finish the fresh-equivalent depth `D = W / 100` in metres, where W is after local changes. Give every gameplay reader the true depth `W / ρ`. The existing finish turns white over 0.05 m, so D reaches full cover at W = 5 mm. Fresh snow has the same value for both, so today's look is unchanged. Packed snow 1.04 cm deep at 480 kg/m³ has W = 5 mm and still draws as solid cover. Without this distinction a packed walk would look bare.

Grass blades hide by true depth using the existing smoothstep from 0.08 to 0.56 of depth / 0.05 m, so they begin to shorten at 0.4 cm and are gone at 2.8 cm. This item does not raise the ground. Snow-on-objects, roof-kit, footprints-and-tracks and plowed-banks-and-windrows build geometry from the true depth.

Store each table for the start and the end of the current hour and mix them by the time within the hour, so depth moves smoothly. The end table is computed from the weather plan, which is known in advance.

### Expected season

Running these rules on the weather plan for 1 September 2026 to 31 May 2027 gave the following. The first two number columns are means over seeds 17 to 26, and the last two are seed 17. All are uncleared, open and level unless named.

|Place|Mean depth, January and February|Highest depth, mean of ten seasons|Last day with 1 cm, seed 17|13:00 on 1 February 2027, seed 17|
|---|---|---|---|---|
|Open lawn|10.2 cm|22.5 cm|8 March|19.96 cm|
|Lawn in full shade|13.6 cm|26.5 cm|15 March|23.93 cm|
|South dark roof|8.1 cm|20.8 cm|5 or 6 March|17.98 cm|
|North dark roof|13.4 cm|26.2 cm|14 March|23.73 cm|
|Walk with 40 passes an hour|4.5 cm|11.2 cm|5 March|8.76 cm|
|Residential street|0.8 cm|8.5 cm|3 March|3.78 cm|
|Arterial road|0.0 cm|1.7 cm|never reached 1 cm|0.00 cm|

The ten-season roof rows used Rj 1.95 and Rm 1.4 for the south face and 0 and 0.36 for the north face, which are close to the house above. At 13:00 the open lawn has at least 1 cm on 70 days a season and averages 10.2 cm on those days, so ordinary cover is a few centimetres to 20 cm. It passes 20 cm at that hour on 6 days in a mean season.

Storm supply is unchanged. The weather plan expects 0.05 × 54.7 = 2.7 days a year with more than 10 cm. Seeds 17 to 26 gave 2, 1, 3, 0, 3, 4, 4, 2, 1 and 1 such days, a mean of 2.1 in these samples. This meets two or three storms a year, with quiet and severe winters around it. Do not add storms here.

## States and edge cases

- **Normal hour.** At each whole hour the end table becomes the start table, the next hour is computed and one change notice is sent.
- **First load.** Replay from the most recent 1 September at 05:00 UTC to the current hour. Draw the surface layer's own estimate until the replay finishes, then fade to the result over 1.5 s, chosen to hide the change. Gameplay readers get the estimate with `ready: false` during this time.
- **Replay cost.** One Node run on the computer used for this spec took 2.1 s to sample the weather for 6,552 hours and 1.6 s to step 1,360 columns through them. That is 0.57 ms an hour, and more with several banks. Nothing was timed in the game. Slice by a fixed count, not by a clock, because the capture harness freezes `performance.now`: 3 hours of one bank per frame in play and 20 behind a loading screen, both chosen. A full season is then 2,184 frames, about 36 s at 60 frames a second. The builder must time one slice on Ralph and lower the counts if it passes 2 ms in play or 12 ms while loading, both chosen.
- **Progress without time.** The host does not call a feature's `update` when `dt` is 0, as in a held capture. QA `ready()` therefore runs the remaining slices itself.
- **Sleep and time skips.** Compute the skipped hours in the same sliced job. Keep the old table on screen and swap both tables at once when finished. An eight hour sleep is 8 steps.
- **Preview times.** A clock preview or pin changes the projected instant, not `clock.now().instant`. Step columns only from `clock.now().instant`. A projection draws from a copy and changes no saved state.
- **Time moved backwards.** The committed clock never runs backwards. Only this item's QA `replay` can choose an earlier hour. It replays from the season start and drops clearing events after the new time.
- **Summer.** At each 1 September start from bare ground and delete all banks and cell records. Between June and August the columns are normally bare and cost one check per hour.
- **Save.** Save the model number, weather seed, hour, column tables, street banks, clearing events not yet run, cell records and moved vehicles. Store each table as base64 of 16-bit floats, W, ρ and a. One bank is 1,360 × 3 × 2 = 8,160 bytes, or 10,880 characters. Sixteen banks are 174,080 characters. Limit cell records to 20,000, oldest removed first. At 8 packed bytes each they add 213,336 characters. Both sizes are arithmetic. The save is one synchronous JSON write to `localStorage`, so the builder must time a full one and lower the cell limit if it causes a visible pause.
- **Load.** The feature sets `version: 1`, `save` and `accepts`. Continue from the saved hour. Save-state protects a record that `accepts` refuses and never writes over it, which would end saving for good. So `accepts` checks only that the record is a plain object. Setup checks the model number, seed and values, and if any is wrong it discards the state, replays and saves the new one. If saving fails, continue in memory and report `durability: 'session'`.
- **Interrupted replay.** Each replay has a generation number. A stop, a new target time or a teardown raises it, and any result from an older generation is discarded. A failed replay keeps the last good table, reports once and retries at the next whole hour. If no table exists, the surface layer's estimate remains.
- **Setup errors.** An exception in any feature's `setup` stops every feature and the map. Load site files after setup, catch every failure and never make `setup` wait for them.
- **Missing site data.** If a tile's site file is missing or fails to load, use fj = fm = 1, rows from the ground class and no street record. Report the tile once, and retry when the tile is next selected.
- **Manual weather.** The Snow button sets the city-wide depth to 5 cm at once. The surface layer, which draws the ground, grows from its old depth by 5 mm per game minute and reaches 5 cm after 10 minutes. It starts at 5 cm only when its history starts in snow or QA resets it. Keep this. While a manual preset is active, and until its snow has gone by the surface layer's own rule, draw and report the larger of this item's depth and the surface layer's estimate. The manual preset never enters the columns. Its fixed temperatures are not used either, so pressing Clear in January does not melt the city.
- **Live reports.** Without a manual sky, weather-system and temperature-and-comfort already replace a live report's precipitation and temperature with the plan and the curve. Use `totals` and `curve` for lived and replayed hours alike. Do not use `effectiveTotals`, which would bring manual snow and QA rate pins into the columns.
- **Measured depth.** The live report does carry a depth: `tools/conditions.mjs` requests Open-Meteo's `snow_depth`, and `env.trace().input` holds it with its `time`. When a report supplies a measured `snowDepthM`, compare it with the open lawn column. If the lawn has at least 1 cm, multiply W in every column by measured / lawn, limited to 0.25 to 4. If the lawn is thinner and the report is at least 1 cm, set the rows without passes to that depth at 250 kg/m³ times B. A report of 0 clears columns whose sun value R is at least 0.5 and multiplies the others by 0.25. Apply only the first report of each UTC−05:00 day, by its observation time. A new report arrives about every 10 minutes, and repeating the factor 0.25 would clear all shaded snow within an hour. Differences between places therefore survive a measurement.
- **Which rule decides.** An environment pin decides first, then a durable surface change, then this item, then the surface layer's estimate. Within this item a cell record decides over a street's bank, and a street's bank decides over bank 0.
- **Rooms and cover.** Indoor surfaces, covered bicycle pads and undersides have E = 0 and no snow. Snow that blows into porches belongs to blowing-snow-and-drifts.
- **Broken roofs and new buildings.** When a building is destroyed or built, the surface layer changes E at once. Snow under the opening starts from the season's column scaled to 0, so it must build from that hour. Store this as a cell record with r = 0. The baked shade stays as it was until the next bake.
- **Water.** Open water holds no snow. When lake-and-pond-ice reports ice of 0.05 m or more, use the lawn row and a bank created at that hour with W = 0. The 0.05 m is chosen for ice that supports a snow layer. That item owns the ice.
- **Snowmaking.** `deposit(surfaceId, waterMm, density)` adds water at a stated density to a named slope. The slope then uses its own column.

## Interfaces

Put code in `src/things/snow-cover-accumulation/`, tools in `tools/things/snow-cover-accumulation/` and generated files in `public/assets/things/snow-cover-accumulation/`. Install one `thing.ts` that requires `surface-weather-layer`, `weather-system`, `temperature-and-comfort`, `sun-moon-ephemeris`, `ground-surfaces`, `environment-state`, `game-clock` and `save-state`. Clean up through `ctx.onCleanup`.

### Provided

|Hook|Result|
|---|---|
|`sample(hit)`|Frozen record: `depthM`, `waterMm`, `density`, `albedo`, `packed` (`fresh` below 350 kg/m³, else `packed`), `sun`, `catch`, `row`, `street`, `clearedAt`, `meltMm` for the last hour, `ready`, `revision`. Null where the surface layer returns null|
|`reference()`|The open lawn column, for sky brightness, forecasts and moods|
|`press(cells, share)`, `disturb(cells, depthM)`, `clear(target, residueMm, at, crew)`|Local and street changes as defined above. Each checks all inputs before changing anything and returns the water removed, in mm times m²|
|`ownClearing(owner)`|Replaces the provisional calendar. A second owner is refused|
|`deposit(surfaceId, waterMm, density)`|Adds made or moved snow|
|`totals(from, through)`|New snow in cm, melt in mm and peak depth at the open lawn|
|`subscribe(owner, fn)`|One notice per whole hour or change: instant, revision, kind (`hour`, `clear`, `cells`, `replay`, `firstSnow`, `bare`), streets and bounds|

`firstSnow` is sent once a season when the open lawn first reaches 1 cm. `bare` is sent when it falls below 1 cm. Send neither during a replay. The 350 kg/m³ limit for `packed` is chosen between the settled limit of 300 and the lowest compacted density of 370.

### Used from dependencies

- **surface-weather-layer.** Register `contribute('snow-cover-accumulation', 'snowDepthM', reader)` and return the true depth. The reader gets the layer's frozen hit, with `B`, `normal`, `class` and `snowDepthM`, and returns null or 0 to 20 m. It must use this item's own tables, because the layer's `sample` throws while a reader runs. The layer copies contributed contacts into its 24 nearest edited cells for drawing. Those would show as half metre squares of a different value.
- **Two changes to `contribute`, both made by this item in milestone 1.** Add an option `display: false` so that this channel skips the copy. Today `contribute` returns only a function that removes the reader, and `env.invalidate` accepts only a registered producer, so this item cannot announce a change. Let the returned function also carry `invalidate()`, which calls `env.invalidate('surface-weather-layer')`. Call it once per hour or change.
- **surface-weather-layer shader.** Add one function to `swLayer` that replaces `solid.x` with D when the item's uniform is on. The pins and durable edits that follow it stay last. The existing depth in `solid.x` stays as the fallback when the uniform is off or a texture is missing. Keep the program cache key suffix `-surface-2-` plus the role and add `-snow-1`.
- **surface-weather-layer gates.** `swLayer` returns 0 at once when `swNeeded` is 0, and `render.ts` sets that uniform only from the layer's own films, edits and pins. On a clear day the item's snow would not draw at all. `needsShelter()` would also let the roof map go stale, and `commit()` would clear the snow carried by vehicles. All three must also count this item's snow.
- **Texture units.** A fragment shader has at least 16 in WebGL2, and the ground and wall materials already use several. Use one array texture for the near tiles, one for the far tiles and one for the cell pages, plus the column and street tables, which is 5 units. The builder must first count the units free in every material that calls `swLayer`.
- **snowfall-rendering.** It has no spec yet. This item needs nothing from its drawing. Both read `newSnowCmH` from weather-system, so falling and lying snow agree.
- **temperature-and-comfort.** Use `curve(t).celsius` with the precipitation limits above.
- **weather-system.** Use `totals(from, through)` for `newSnowCm`, `liquidMm` and `freezingLiquidMm`, and `at(t).cloud`. Rain is `liquidMm` less `freezingLiquidMm`. Its seed is the saved one, or random in a new game, and `save()` returns it. For a chosen seed the QA replay runs `createWeather` on a detached clock and environment, because the live ones refuse a second `weather-system` subscriber.
- **sun-moon-ephemeris.** Use `sunDirection(epoch, latitude, longitude)`. Latitude is in radians and longitude in degrees east. Passing 43.47 without conversion gives a plausible but wrong season.

Until the `display: false` option is in place, return null from the reader for `ground/` and `room/` keys and serve gameplay from this item's `sample`.

### Existing code to change

- `src/things/surface-weather-layer/shader.ts`, role `grass`, already replaces the snow term in `src/grass.ts` with `swLayer(...).w / 0.05` at the blade root. Leave the text in `grass.ts` alone, because it is the text being replaced and the fallback. Change the replacement to read true depth, since `swLayer` will return D. This read happens in the vertex shader, so the tables must be bound there too.
- `src/atmosphere.ts` sets `air.snowpack` to `snowDepthM / 0.05`, limited to 1, from the city-wide depth. Use `reference().waterMm / 5` limited to 1 instead. Its readers are the ground and wall fallback in `src/graphics.ts`, the fallback in `src/grass.ts`, frost in `src/trees.ts` and `src/park-planting.ts`, blooms there, `src/park-butterflies.ts` and the fallback text in `src/west-office-screen.ts`. That text would then say Snow on a clear day, so it must read the falling snow instead.
- `src/things/time-of-day-lighting/binding.ts` and `src/things/ambient-light-and-occlusion/thing.ts` brighten bounced light by `snowDepthM / 0.05`. Give both the reference water value the same way.
- `src/main.ts` stops trail dust at any depth above 0. It uses the layer's `sample` at the feet, or `air.snowpack` if there is none. The contributed depth reaches that `sample` without a change. Raise the limit to 0.005 m, chosen as the depth that covers dust.
- `src/things/surface-weather-layer/vehicles.ts` keeps a depth per vehicle, keyed by its matrix object, and passes it to the shader as `swRide`, which replaces the result of `swLayer`. Feed it D from the vehicle rule above.
- `src/things/surface-weather-layer/winter.ts` stays as the estimate and fallback. Delete nothing. Its tests `film.test.mjs`, `service.test.mjs`, `shader.test.mjs` and `winter.test.mjs`, and `tools/things/surface-weather-layer/check.mjs`, run with this item off and must pass unchanged.

### Items that depend on this one

- **snow-clearing, job-snow-clearing, shovelled-walks-and-driveways, yard-and-driveway-work:** `ownClearing`, `clear` and the returned water. The offscreen simulation has a `plow` unit class and work receipts, but only its QA fixture applies them. Nothing plows today, so snow-clearing must turn receipts into `clear` calls.
- **plowed-banks-and-windrows, parking-lot-snow-piles, comp-snow-sculpture:** the water returned by `clear`, to size piles. They own pile geometry and its melting, using `reference().meltMm`.
- **footprints-and-tracks, ice-and-snow-footing, surface-footstep-foley:** `depthM`, `density` and `packed`, and `press` per contact. When surface-footstep-foley is built, register with its `refineGround` as `freshSnow` or `packedSnow`. That hook exists only in its spec today.
- **slush-and-dirty-snow, ice-and-black-ice, spring-melt, lake-and-pond-ice:** `meltMm`, `albedo` and hour notices. Refreezing belongs to the ice item.
- **roof-kit, snow-on-objects, winter-trees:** `sample` with the face normal and part. Roof-kit's snow cap reads true depth.
- **blowing-snow-and-drifts, severe-weather-events, snowmaking, sport-chicopee-skiing:** `disturb` and `deposit`.
- **winter-driving-traction, sledding, sport-tobogganing, sport-cross-country-skiing, sport-ice-fishing, snowballs, hobby-winter-play, winter-recreation-actions:** `depthM` and `density`. Hobby-winter-play asked for `disturb(shape, depthM)`. Convert its shape to the cells whose centres it contains.
- **weather-reactions, clothing-wear-dirt-and-wetness, quests and winter events:** `sample`, `firstSnow`, `totals` and `reference`.

### QA control

On localhost with `?qa`, milestone 1 adds `walk.snowCoverQA` and `registerCapture('snow-cover-accumulation', adapter)`.

- `reset()` makes every column bare and stops the clock's own steps.
- `step(hours, forcing)` runs that many hours with fixed `{snow, rain, T, beam, diffuse, k, day}`.
- `replay({seed, through})` runs the real plan from 1 September with clearing off unless `clearing: true` is given.
- `column(row, Rj, Rm, B)` reads by interpolation. `probe(hit)` reads a real place.
- `show(mode)` draws `automatic`, `full`, `off`, `row`, `sun` or `bank`.
- `measure({at, depthM})` applies a depth report, because the harness always sets a manual sky and never receives one. `vehicle({moved, kmh, covered})` makes one detached vehicle column that `step` advances.
- `clear`, `press`, `disturb`, `save`, `load`, `fault(stage)`, `freeze()`, `stats()` and `ready()` drive the rest. `freeze()` stops the current replay after the slice it is in. `ready()` runs every remaining slice itself, uploads the visible tiles' textures and then resolves.

A name whose rule belongs to a later milestone throws a clear error until then. Later milestones add no new names.

## Coverage

The site tool reads `campus.json` and the terrain, and writes one file for each of the 141 map tiles of 256 m. It covers every tile the map has, including Kitchener tiles when the map grows.

Each file has 256 × 256 texels of 1 m. Each texel holds a 16-bit street number, 0 for none, and the two shade values in 8 bits each. Street numbers are the street's position in `campus.json` plus 1. Extend each street 2 m past its mapped width so that the true edge always comes from the ground finish. The fragment's own ground class chooses between a street and the ground beside it. If the nearest texel names a street whose surface group (dark, pale or soft) differs from the fragment's class, look in the 3 × 3 texels around it and take the nearest that agrees. If none agrees, use the untrodden row of that class.

Bake shade at ground level, and at roof height inside a building outline. Sample the sun every 15 minutes on 21 January and 21 March. Weight each sample by its direct sunlight on level ground. Cast against terrain, building heights and trees out to 250 m. Let leafless crowns pass 0.6 of the light and evergreen crowns 0.1, both chosen. Average 4 rays per texel. Round to 32 levels, chosen to help compression.

I ran the row rules over all 7,344 street records. The result was:

|Row|Records|Length|
|---|---|---|
|street|1,236|110.35 km|
|collector|253|17.13 km|
|arterial|205|10.81 km|
|pale1|3,630|129.19 km|
|pale2|307|9.30 km|
|pale3|32|1.51 km|
|pale0|10|0.15 km|
|dark0|506|7.91 km|
|dark1|756|26.74 km|
|dark2|107|14.14 km|
|trampledLawn|65|5.13 km|
|trail|88|6.89 km|
|busyTrail|11|1.02 km|
|no snow row: rail, stream, fence, wall and hedge|138|24.82 km|

The records sum to 7,344. Paths of unknown surface use dark or pale by the ground class baked there, and count as pale in this table. Rails use the ground beside them. Streams are water.

The rules also cover 2,391 building footprints, of which 1,686 have a pitched roof form, 370 parking areas with 10,407 mapped spaces, 288 grass areas, 85 pitches, 69 gardens and 51 woods. Pitched roofs use darkRoof and flat roofs use paleRoof. Pitches with artificial turf use the lawn row.

## Art direction

This item supplies depth and draws nothing alone. The snow colour, roughness and grain are the surface layer's and do not change. Do not add outlines, sparkles, labels or decals.

Snow edges follow the finish's own ground boundaries. Shade edges are soft over at least 1 m from the bake. Across a storm the lawn whitens before the road, and in a thaw brown and green appear in sunny ground first.

The textures have these budgets. They hold identifiers and exact values, so they are uncompressed.

|Texture|Size and format|Memory|
|---|---|---|
|Near site tiles, 9 around the camera|256 × 256 RGBA8 each, 0.262 MB|2.36 MB|
|All tiles for wide and flight views|141 × 128 × 128 RGBA8|9.24 MB|
|Column tables, D and true depth at the start and end of the hour|1,360 × 16 banks RGBA16F|0.17 MB|
|Street table, row and bank|128 × 58 RGBA8, 7,424 cells for 7,345 entries|0.03 MB|
|Local cell pages, at most 8 tiles|512 × 512 RGBA8 each, 1.049 MB|8.39 MB|
|Total||20.2 MB|

The pages count four channels, the safe case, because a driver may pad three to four. Allow 21 MB. Add no draw calls and no triangles. Allow 0.5 ms of extra GPU time at 960 by 540 and 1 ms of CPU time in any frame outside a replay, both chosen and neither timed. Stepping 16 banks is 21,760 column steps, which took up to 64 ms in Node here, so spread each hour's work over at least 100 frames in advance. Site files may total 12 MB compressed, and one tile may be at most 120 KB. Both limits are chosen and the tool must print the real sizes.

Beyond the near tiles use the 2 m version. The nearest point where it can appear is 256 m from the camera. There, a 56° view 540 pixels high covers 2 × 256 × tan 28° / 540 = 0.50 m per pixel. If the comparison check fails, widen the near set to 25 tiles, which adds 16 × 0.262 = 4.19 MB, and raise the allowance to 25.5 MB.

Compare against the surface layer's approved Snow capture at Q and E, which shows the same finish at 0.05 m.

## Milestones

```json
[
  {"title":"Snow columns that build, settle and melt by surface","goal":"Run the hourly column table and season replay from the real weather, temperature and sun, draw it on lawns, paving, roofs and cars through the surface layer with full sun everywhere, and deliver the QA control, capture adapter and depth service."},
  {"title":"Shade, slope direction and lasting snow","goal":"Bake the January and March shade values for the campus and Marlowe Drive tiles and use them with each face's normal so that north roofs and building shadows keep snow and south faces clear first."},
  {"title":"Packed walks and driven roads","goal":"Assign every street record in those tiles to its traffic row, follow true pavement edges, pack walks, thin the snow on roads and give vehicles their own snow."},
  {"title":"Clearing, local changes and saved history","goal":"Add clearing banks, the provisional calendar and its handover, press, disturb and deposit, measured reports, time skips, and saving and loading with recovery from failures."},
  {"title":"Snow across the whole map and from the air","goal":"Bake all 141 tiles, move the remaining callers to the new depth, add the wide and flight versions, meet the memory and time budgets and print the complete coverage report."}
]
```

## Acceptance checks

### Common setup

No check below has been run, because nothing in this item is built and this spec was written on a computer that cannot run the game. The expected depths come from a script of the rules above. Places come from the map data and from the poses recorded in the surface-weather-layer spec.

Use the capture harness on Ralph with Chrome, 960 by 540 at scale 1, `seed: 17`, `sky: 'Clear'`, `when: '2027-02-01T12:00:00-05:00'` unless a check names a date, and no inputs. Fixed cameras have a 56° vertical field. Player views use the game's own lens. Positions are east, up and south in metres. Angles are in radians, yaw first, and positive pitch looks down. The case `seed` does not reach the weather plan, so only `replay({seed: 17, …})` selects it. Wait for `game`, `fonts`, `terrain`, `pose` and `snow-cover-accumulation/ready`. A case has one fixture and no commands between stills. So this item's `prepare` takes an ordered list of the QA commands, and each state that is captured is its own case. Checks that need only readings use `walk.snowCoverQA` on localhost with `?qa`. Depth tolerance is 0.02 cm for column reads and 0.1 cm for places unless a check says otherwise.

|View|Player or camera position|Yaw and pitch|
|---|---|---|
|Q player|feet (46.24, 5.4864, 44.16)|0.644, 0.19|
|Q wide|camera (46.24, 11.4864, 53.16)|0, 0.5|
|E player|feet (165.0124, 6.002, −371.311)|1.4, 0.16|
|E wide|camera (169.0124, 13.002, −366.311)|0.59, 0.47|
|High|camera (165.0124, 126.002, −356.311)|0, 1.44|
|M player|feet (−716, resolved ground, 851.2), on Marlowe Drive facing the house|3.1416, 0.10|
|M north|camera (−721, 22, 851)|3.1416, 0.35|
|M south|camera (−721, 22, 899)|0, 0.35|

The fixture **storm10** is `reset()`, then `step(4, {snow: 2.5, rain: 0, T: −6, beam: 0, diffuse: 0, k: 0, day: true})`. The fixture **night** is `step(24, …)` with no snow, T = −8, no light and `day: true`. The fixture **thaw** is steps of 1 h with no snow or rain, T = 2, beam = 200, diffuse = 80, k = 0 and `day: true`.

### Checks

1. Milestone 1, column table. Run storm10 and read `column('lawn', 1, 1, 1)`. W is 4 × 2.5 = 10.000 mm. Depth is 9.535 cm, less than 10 because the first hours have begun to settle. Run night. Depth is 6.825 cm and W is still 10.000 mm. Read the same column at B = 0.5 and expect 5.000 mm and 3.413 cm. Read B = 0.1 and expect 0.1 / 0.25 = 0.4 of the B = 0.25 value. Read B = 0 and expect 0.

2. Milestone 1, melt arithmetic. Run storm10, then two 1 h steps with rain = 4 mm, T = 5, no light and no snow. Each hour melts 0.05 × 5 + 0.0125 × 4 × 5 = 0.25 + 0.25 = 0.50 mm. Lawn W falls from 10.000 to 9.000 mm. Run storm10 again and one step at T = −30 with beam 800 and diffuse 100. W stays 10.000 mm. Then step 100 h at T = 35 with beam 800 and diffuse 200. W is exactly 0 and never negative, and depth is 0.

3. Milestone 1, player view. Stand at Q player. Call `reset()` and capture. Run one step with snow = 1, T = −6, no light and `day: true`, and capture. Run three more and capture. Grass and paving begin bare. After one hour the lawn is partly white with grass visible (D = 1 mm / 100 = 0.01 m, 20 percent cover). After four hours D is 0.04 m and cover is 80 percent. The snow stays although the sky is Clear, which also proves that `swNeeded` counts this item.

4. Milestone 1, wide view. After storm10 capture E wide and High. Open plaza, roofs and parked cars are white, vertical walls keep their colour and the bicycle pad under the shelter at (160.98249, 5.895088, −378.7517) is bare. `probe` on the pad gives 0. No white square of half a metre appears anywhere.

5. Milestone 1, season replay and edge case. Call `replay({seed: 17, through: '2027-02-01T13:00-05:00'})` with clearing off. `column('lawn', 1, 1, 1)` gives 19.96 cm and `column('arterial', 1, 1, 1)` gives 0.00 cm. Continue to `'2027-03-13T13:00-05:00'`. The lawn gives 0.00 cm. Start a replay, call `freeze()` when `stats().hour` first passes 500 hours from the start, and start another to 1 February. Only the second result appears, one notice of kind `replay` is sent and the depth is again 19.96 cm. No `firstSnow` notice is sent. Then, outside the harness, because it freezes `performance.now`, replay in normal play and record this item's CPU time in each frame. It must be at most 2 ms.

6. Milestone 2, sun values. In a detached probe set the normals (0, 0.8769, 0.4807) and (0, 0.8769, −0.4807) with fj = fm = 1. Expect Rj = 2 and Rm = 0.8769 + 0.9315 × 0.4807 = 1.325 on the south face, and Rj = 0 and Rm = 0.429 on the north face, within 0.002. Probe the baked values at three places with no crown above them. A building-only estimate made for this spec gave (0.81, 1.00) at (95.05, −410.85) in the parking lot, (0.05, 0.84) at (170, −400) and (0.99, 0.99) at (46.24, 44.16) for January and March. The bake includes trees and terrain, so it may be lower by up to 0.4 but not higher by more than 0.05. At (170, −400) January must be below March.

7. Milestone 2, player and wide views of two roof faces. Replay seed 17 with clearing off through 13:00 on 9 March 2027. Capture M player, M north and M south. The columns are 0.00 cm for `column('darkRoof', 2, 1.325, 1)` and 10.18 cm for `column('darkRoof', 0, 0.429, 1)`. The north face of house 335 is solid white in M north and M player. Its south face is bare in M south wherever no tree or building shades it. Trees at (−708, 886) and (−700, 880) may hide or shade part of that face. Judge the unshaded part, using `show('sun')` to find it.

8. Milestone 2, thaw order. Run storm10, night and then thaw one hour at a time. Count the steps until each column first reads 0. Expect 9 for the south roof `darkRoof, 2, 1.325`, 13 for the open lawn, 30 for the lawn at R = 0 and 30 for the north roof `darkRoof, 0, 0.429`. The last two match because k is 0 in this fixture, so only the January value counts. After 12 thaw steps the open lawn has 0.43 cm and the shaded lawn 3.28 cm. Capture E wide at 0, 12 and 30 steps. Shaded ground beside the buildings is the last to go bare.

9. Milestone 3, rows and edges. At Q read `probe` on the paths of street records 1839 and 2467. They give rows pale2 and pale3, because their widths are 3.45 m and 6.2 m. At E record 2296 gives pale1 and record 1051 gives street. On Marlowe Drive record 66 gives street. In E player with `show('row')`, each colour boundary lies on the visible edge of the pavement within 0.25 m and has no steps of one metre.

10. Milestone 3, packing. Run storm10 and capture Q player and Q wide. The lawn has 9.535 cm, pale2 has 2.970 cm and trampledLawn 6.108 cm. All three have W = 10.000 mm, so all three draw as solid white. Run night. The values are 6.825, 2.083 and 2.302 cm. `sample` reports `fresh` on the lawn and `packed` on the walk. Grass blades stay hidden on the lawn.

11. Milestone 3, roads on a cold sunny day. Call `reset()`. Run 2 steps with snow = 1 and T = −3 without light, then 6 steps with no snow, T = −3, beam 200 and diffuse 80. Use k = 0 and `day: true` throughout. Untrodden asphalt, street and arterial have W = 0. Lawn, concrete and car have W = 2.000 mm. The air never rises above −3 °C. Capture E wide. Open asphalt is dark, the lawn and concrete are pale with snow, and the change follows the pavement edge.

12. Milestone 3, vehicles. Run storm10 with a parked car in view at E and `vehicle({moved: true, kmh: 0, covered: false})`. The car's level faces and the vehicle column both have W = 10.000 mm and 9.535 cm. The doors have none. Read a traffic driver that has just started, and expect W = 1.000 mm. Give the vehicle column W = 1.000 mm by `clear`, hold `kmh: 60` for 60 s and expect 0.500 mm. Set `covered: true`, step 4 h of snow at 2.5 cm/h and expect no gain. In play, drive a parked car away, stop it and see that its roof keeps its snow.

13. Milestone 4, clearing. Run storm10. Clear street record 2296 with residue 2 mm. An untrodden paver column in the new bank has depth 2 / 480 = 0.417 cm. Step one hour with snow = 2.5 at T = −6 without light. W is 4.500 mm. Before settling the depth is 0.417 + 2.5 = 2.917 cm and density is 154.3 kg/m³. After settling, density is 300 − 145.7 × 0.99005 = 155.7 and depth is 2.890 cm. Record 2296 is row pale1 with 5 passes, so its density is 480 − 324.3 × exp(−0.08) = 180.7 and its depth is 2.491 cm. Record 2295 was not cleared and keeps W = 12.500 mm. Capture E player and E wide before and after the clearing.

14. Milestone 4, local changes. Run storm10. Lawn density is 10 / 0.09535 = 104.9 kg/m³. Call `press` with share 0.5 on the four cells around (52, 38) on Graduate House Green. The map has grass there, no path within 2 m and no tree within 21 m, so B is 1. If `probe` gives another class, use the nearest lawn cells with B = 1. Density is 104.9 + 0.5 × 375.1 = 292.4 and depth is 3.42 cm. Disturb one other lawn cell to 0.02 m and expect 2.00 cm. Send a cell with depth −1 and expect a refusal with no change. In a normal `?qa` page, not a harness case, save, reload and load. All depths return within 0.05 cm. Change the seed inside the `localStorage` record `waterloo.thing.1.snow-cover-accumulation` and reload. The item replays, the next save replaces the record and the game stays playable.

15. Milestone 4, provisional calendar and handover. Replay seed 17 with `clearing: true` through 24 h after the end of the snowfall of 31 January 2027, which totals 13.57 cm and ends at 17:00. The next snow is at 20:00 on 1 February, so nothing restarts. Arterials have `clearedAt` 23:00, collectors 05:00, residential streets, service lanes and aisles 09:00, and dead ends, paved walks and driveways 17:00 on 1 February. Lawns, roofs and unpaved paths have none. Register a test owner with `ownClearing` 5 h after snow ends in a second run. No later provisional event runs. A second owner is refused. At most 16 banks exist and `stats()` reports the count.

16. Milestone 4, conflicts and skips. After storm10 pin `snowDepthM` to 0 and probe the lawn at (52, 38). It gives 0, and removing the pin restores 9.54 cm. From bare ground under Clear, choose the manual Snow preset in normal play. The lawn grows from 0 to 0.025 m after 5 game minutes and 0.05 m after 10, as today, and the column stays 0. After storm10 and night call `measure` with 0.20 m. The scale is 20 / 6.825 = 2.93, so the lawn is 20.00 cm and shaded and packed columns are multiplied by the same 2.93. Send the same report and a second one 10 minutes later, and expect no change from either. In normal play sleep 8 h, which commits the clock through its own `skip`, and expect 8 steps and one swap.

17. Milestone 5, coverage. Run the site tool and its report. It lists 141 tiles, 7,344 street records with the row counts in Coverage, 1,686 pitched roofs and no missing tile. On a newer map the counts equal that map's own totals. Print file sizes. All tiles total at most 12 MB and each at most 120 KB. The tiles do not form a rectangle, so use the outermost ones: `-7_-1`, `6_3`, `0_-6` and `0_6`, and `0_0` near the middle. After storm10 `probe` finds a depth on open ground in each that contains open ground.

18. Milestone 5, reduced detail. After storm10, night and 12 thaw steps capture High and the fast-travel flight's highest held pose, once in `automatic` and once in `full`, which uses the 1 m tiles everywhere in view. In every pixel each colour channel differs by at most 2 of 255. Repeat at E wide with the near set moved one tile west so that the boundary crosses the view. No line is visible at the boundary.

19. Milestone 5, player view, wide view and edge case in March. Replay seed 17 with clearing on through 13:00 on 13 March 2027. Capture Q player, E wide and M north. Open lawn is bare (0.00 cm), ground in full shade has 5.25 cm and the north roof column has 2.29 cm. No snow lies on roads. Delete one site file, reload and expect that tile to draw with full sun and its ground class rows, one report and no error in the game loop.

20. Milestone 5, performance. Measure in a normal `?qa` page, because the harness freezes the clock used for timing. At E player, E wide and High after storm10, alternate `show('off')` and `show('automatic')` in 5 blocks of 300 frames each after 120 warm-up frames. The median GPU time differs by at most 0.5 ms. If the browser gives no GPU timer, use the median frame interval with the frame limit removed and report which was used. Draw calls and triangles are identical between modes. `stats().textureBytes` is at most 21,000,000. Fill 8 cell pages first. CPU time of this item is at most 1 ms in every measured frame, including one that crosses a whole hour.

## Out of scope

- Falling flakes and ground blowing: `snowfall-rendering` and `blowing-snow-and-drifts`.
- How often and how hard it snows: `weather-system` and `severe-weather-events`.
- Snow colour, sparkle and the surface finish: `surface-weather-layer`. Grey slush and dirt: `slush-and-dirty-snow`.
- Raised snow shapes on benches, rails, roofs and branches: `snow-on-objects`, `roof-kit` and `winter-trees`.
- Prints and ruts: `footprints-and-tracks`. Slipping: `ice-and-snow-footing`. Tire grip: `winter-driving-traction`.
- Glaze, refrozen meltwater and salt: `ice-and-black-ice`. Lake ice: `lake-and-pond-ice`. Spring puddles and high water: `spring-melt`.
- Plows, shovels, routes and crews: `snow-clearing`, `job-snow-clearing` and `shovelled-walks-and-driveways`. The provisional calendar here only fills the gap until they exist.
- Snowbanks and piles: `plowed-banks-and-windrows` and `parking-lot-snow-piles`.
- Brushing off a car: `snow-on-objects`. Snow sports, snowballs and building with snow: their own items.
