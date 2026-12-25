# Fog, mist and low visibility

## Summary

On calm spring, summer and autumn mornings pale fog lies in the low ground under a clear sky. It follows Laurel Creek, covers Columbia, Silver, Clair and Victoria Park Lakes, fills the Grand River valley below the Homer Watson Park bluffs and Doon, and lies over the Huron Natural Area wetlands and the north campus fields. The weather system's existing fog mornings gain three characters: radiation fog in April to October, thicker thaw fog between November and March, and freezing fog that leaves white rime on trees, fences and signs. In map-wide fog distant towers disappear and street lights stand inside glowing halos. One shared calculation supplies both the picture and the answers given to other systems. The item adds no control, no prompt and no change to player movement.

## References

No game footage was timed, because this item's basis is place and the writing computer cannot play video. Every timing is calculated from weather records or marked chosen.

- [Environment and Climate Change Canada hourly records, station Kitchener/Waterloo (climate ID 6144239)](https://climate.weather.gc.ca/climate_data/bulk_data_e.html?format=csv&stationID=48569&Year=2025&Month=10&Day=1&timeframe=1), January 2016 to December 2025, fetched 24 December 2026: 120 monthly files with 87,397 valid hours of visibility. They give the fog values quoted below. The station stands on an open plain, so it under-reports valley fog.
- [MANOBS, 8th edition, Amendment 3](https://www.canada.ca/en/environment-climate-change/services/weather-manuals-documentation/manobs-surface-observations.html), effective 9 October 2026. It defines fog (half a mile or less), mist (5/8 to 6 miles), freezing fog (−0.1 to −30 °C) and shallow fog (below eye level). Take these terms.
- [Radiation fog measurements in Atmospheric Chemistry and Physics, volume 25](https://acp.copernicus.org/articles/25/13493/2025/), 23 October 2025. Visibility fell to 100 to 200 m and the fog thinned from the top and the bottom together. Take the visibility range and the way it clears.
- [Stull, Practical Meteorology, section 6.8](https://geo.libretexts.org/Bookshelves/Meteorology_and_Climate_Science/Practical_Meteorology_(Stull)/06:_Clouds/6.08:_Fog), undated online edition, consulted 24 December 2026. Take the conditions: clear, nearly calm nights for radiation fog and moist air over snow or cold ground for thaw fog.
- World Meteorological Organization, International Cloud Atlas, 2017 edition, consulted 24 December 2026: [rime](https://cloudatlas.wmo.int/en/rime.html), [soft rime](https://cloudatlas.wmo.int/en/soft-rime.html) and [hard rime](https://cloudatlas.wmo.int/en/hard-rime.html). Soft rime grows in calm air on every side of thin objects, mostly below −8 °C, and falls off when shaken. Hard rime grows toward the wind, mostly from −2 to −10 °C. Take the shapes.
- [Sun, Ramamoorthi, Narasimhan and Nayar, A Practical Analytic Single Scattering Model for Real Time Rendering](https://www.ri.cmu.edu/publications/a-practical-analytic-single-scattering-model-for-real-time-rendering), SIGGRAPH 2005. Take the shape of the halo, which falls steeply and then slowly.
- [Bauer, Creating the Atmospheric World of Red Dead Redemption 2](https://advances.realtimerendering.com/s2019/index.htm), SIGGRAPH 2019, slides updated 30 July 2019. Take the rule that the same light falls on local fog and distance haze, not the volume grid.
- [Homer Watson Park](https://homerwatson.on.ca/visit/walking-tours/homer-watson-park/), Homer Watson House and Gallery, undated, consulted 24 December 2026. Take the high, steep, wooded bluffs above the Grand River.
- [CBC on the Huron Natural Area trails](https://www.cbc.ca/news/canada/kitchener-waterloo/kitchener-huron-natural-area-trail-improvements-1.4024809), 2017. It describes 107 hectares with Strasburg Creek and a wetland. Take the location of the wetland pools.

The airport records give these values, computed for this spec from the hourly files.

| Month | Days with fog below 1 km, of valid days | Calm dry mornings with fog or mist |
|---|---|---|
| Jan, Feb, Mar | 22 of 310, 23 of 283, 22 of 310 | 0.065, 0.071, 0.048 |
| Apr, May, Jun | 19 of 300, 27 of 310, 19 of 300 | 0.037, 0.116, 0.157 |
| Jul, Aug, Sep | 45 of 310, 64 of 310, 85 of 300 | 0.287, 0.372, 0.321 |
| Oct, Nov, Dec | 63 of 310, 35 of 300, 40 of 310 | 0.194, 0.083, 0.056 |

Fog is commonest at 05:00 standard time (186 hours) and rarest at 13:00 (8 hours). Its median visibility is 0.4 km and the lower quartile 0.2 km. In April, May, September and October its median wind is 3.7 km/h. Between November and March 41 of 142 fog days were below freezing, a share of 0.289. Thaw fogs on 25 December 2023, 26 January 2024 and 15 December 2024 lasted 12 to 16 hours at 0.2 to 6 °C with 0.2 to 0.4 km.

## Player experience

I walk toward Columbia Lake at 07:00 on a clear October morning. The sky is pale blue and the grass at my feet is sharp, but the far shore is gone. A soft white layer lies on the water and thins up the bank, so after a 40 m climb back toward campus I look over it. Tree crowns stand above it. As the sun rises, the layer warms in colour, loosens, lifts a little and is gone two and a half hours after sunrise.

At the creek, trees along the valley fade one behind another, and the other bank shows through a thinner veil. From a rooftop I see pale bands that trace the creek and the lakes, with clear streets between them.

In a January thaw the whole city is inside the fog. I can read a sign across the street, but the Onyx towers east of campus are gone. Each street light has a bright core and a dim round glow, which walls and tree trunks in front of the lamp cut off. In freezing fog the light is the same, but by breakfast every twig, fence and wire carries white rime, and a tree struck by a car sheds a small white shower.

A good version has no visible boundary. Walking into a pool is a gradual loss of distance. Fog has no edge against the ground, no tile, no flat card, no shimmer when the camera turns and no jump when a pool is selected. Indoor air stays clear and the view through the window stays foggy. A bad version paints every distant thing the same grey, lights night fog like noon, puts halos on lamps in clear air or in front of walls, or leaves a pale outline of a tower that fog should have removed.

The player takes no action to use fog, and sound does not change here. The Weather readout keeps the weather system's label, so a pool under a clear sky still reads Clear and only the map-wide bank reads Fog.

## Behaviour and numbers

### Units and the visibility law

Use metres, seconds and extinction per metre. Use the sky item's law, transmission = 20^(−d/V), so extinction is β = ln(20)/V. At V = 150 m, β = 2.995732/150 = 0.019971548 per metre. All fog is neutral in colour before lighting, with single scattering albedo 0.9 and asymmetry g = 0.8, as the sky item states.

### Which kind of fog

Decide the kind once for each civil date from the published weather plan. Use `draw(seed, dayKey, stream)` from `src/things/weather-system/climate.ts` with the weather seed. Streams 0 to 11 belong to the weather system. This item uses stream 32 for pool mornings and stream 33 for the winter kind.

- When `plan(date).background` is `fog` in April to October, the kind is `radiation`.
- When it is `fog` in November to March, the kind is `thaw` if stream 33 is below 0.711 and `freezing` otherwise. The share is 1 − 0.289 = 0.711 from the station record.
- Otherwise, a date in March to November has the kind `pools` when the background is `clear`, `few clouds` or `haze`, no precipitation phase of that date or the previous date overlaps 01:30 to 11:00 local time, and stream 32 is below q.
- Otherwise the kind is `none`.

The values of q for March to November are 0.15, 0.15, 0.40, 0.35, 0.65, 0.70, 0.90, 0.90 and 0.35. They are chosen so that pool mornings are 1.6 to 3.0 times as common as airport fog in April to October, because low wet ground saturates before an open plain. This ratio is inferred, not measured. A sweep of the weather planner over 20 seeds and two years gave eligible shares for March to November of 0.413, 0.380, 0.413, 0.427, 0.441, 0.523, 0.442, 0.337 and 0.330. Multiplying by q and adding fog backgrounds in April to October gives pool shares of 0.062, 0.122, 0.246, 0.189, 0.329, 0.426, 0.485, 0.397 and 0.116, about 73 mornings a year. December to February have none.

Fog backgrounds in November to March have shares of 0.072, 0.043, 0.040, 0.037 and 0.066, about 7.8 days a winter. About 7.8 × 0.711 = 5.5 of them are thaws and 2.3 are freezing.

### Temperature that agrees with the kind

Add `registerDeparture(owner, reader)` to `temperature-and-comfort`. The reader receives a station date and the original low and high and returns a replacement pair. The existing cosine curve then joins the new anchors, so no temperature step occurs.

- On a thaw date the low becomes max(low, 2 °C). Let delta be the rise of the low. The high rises by clamp(6 − high, 0, delta). On 14 January 2026 the low rises from −12.17 to 2 °C, delta is 14.17, and the high rises from −4.20 by 10.20 to 6.00 °C. If the original low is above 2 °C, delta is 0 and nothing changes.
- On a freezing date the low becomes min(low, −4 °C) and the high falls by the same amount. On 14 January 2026 the low is already −12.17 °C and nothing changes.
- The values 2 and 6 °C are chosen from inside the range of the three recorded thaws. The value −4 °C is chosen to sit inside the hard rime range.

Registering or releasing a reader must clear the comfort service's cached curves. While no departure is registered, classify a November to March fog date by the unmodified temperature at 06:00: `thaw` at 0 °C or above, `freezing` below. This keeps the picture and the thermometer in agreement, but yields fewer thaws. Only `fault('noDeparture')` reaches it. It is not a startup fallback, because an error in any feature's setup stops every feature and the map.

### Map-wide fog

The weather system supplies a bank weight w that rises from 0 at 04:00 to 1 at 05:00, holds to 08:00 and returns to 0 at 09:00 local time, and it supplies a visibility of 150 m at full weight. Do not change those times. This item adds a residual extinction to the air model.

- Radiation and freezing fog add nothing, so visibility stays 150 m.
- Thaw fog adds ln(20) × (1/100 − 1/150) × w = 0.009985774 × w per metre, so full thaw fog has a visibility of 100 m. The value 100 m is chosen at half of the recorded lower quartile of 200 m, so that thaw fog is clearly thicker than the ordinary bank.
- After a thaw bank a mist of 1,500 m remains. Its weight m rises from 0 at 08:00 to 1 at 09:00, holds to 11:00 and falls to 0 at 12:00, using the same smooth curve S(u) = u²(3 − 2u). Add m × max(0, ln(20)/1500 − β of the weather visibility). When the weather visibility is already below 1,500 m this term is 0. The value 1,500 m is chosen to remain mist and never contradict the label after the bank.

At noon m is 0 and nothing remains. The weather system owns the length of its bank, so a five-hour bank with a mist tail stands in for the longer recorded thaws.

Add `registerExtinction(owner, reader)` to the sky service. It returns one non-negative number per metre that is added to the aerosol coefficient M in the profile, before the sky table, the surface column, the flight and every query use it. Apply the same 1,200 m scale height. The term must reach both `profile()` and `direct()`, because `direct()` works out its own aerosol from the visibility, and the reader's version must join the cache key of `frame()`. Do not send this term through `registerLayer`, or the queries would count it twice.

### Ground fog pools

A pool is an anisotropic Gaussian field. In its own frame, with u along the long axis, v across it and y up,

ρ = peak × w × exp(−(u/a)² − (v/b)² − ((y − y0)/(H × lift))²) per metre.

The long axis is (cos t, 0, sin t) and the cross axis is (−sin t, 0, cos t), where t is the angle in radians. Peak is ln(20)/V. For the creek chain divide the peak by 1.47, because neighbouring rows spaced 241.345 m apart overlap by 1 + 2 × (exp(−1.2067²) + exp(−2.4135²)) = 1.47.

For a ray from the camera with length L, let A, B and C be the squared direction, the dot product and the squared origin in the pool's scaled frame. The optical depth is

τ = peak × w × exp(−(C − B²/A)) × √π/(2√A) × [erf(√A × L + B/√A) − erf(B/√A)].

Use the Abramowitz and Stegun formula 7.1.26 for erf, whose error is below 1.5 × 10⁻⁷. A is never zero, because the direction is a unit vector and the largest half width is 300 m, so A is at least 1/90,000. At L = 0 the result is 0. A result below 0 from rounding is set to 0.

Sum τ over the pools. The transmission is T = exp(−τ). Place the combined fog at the τ-weighted mean of each pool's clamp(−B/A, 0, L). Compose it there as one finite layer, with the air column split at that distance. Its light is I = (1 − T) × J. J is the clear-model light at the camera: 0.9 × (direct beam × 0.02864788976 × (1.64 − 1.6μ)^(−1.5) + diffuse sky) + the existing fill, where μ is the cosine between the ray and the direction to the light. This is the constant and phase already used in `incident`. Therefore a pool toward the sunrise is brighter than a pool away from it, and at night a pool has only sky light and the lamp halos below.

Add slow wisps. Multiply τ by 1 + 0.35 × n, where n is procedural noise between −1 and 1 with two octaves at 28 m and 11 m, evaluated in world space at the mean fog position. Move the noise by 6 m × sin(2π × t/240 s) along the pool's long axis, using the city clock. All of these are chosen, slow enough not to read as scrolling. The factor stays between 0.65 and 1.35. The CPU query uses the factor 1, because no rule should depend on a wisp.

### Pool timing

Take sunrise SR from the ephemeris at the campus observer. The weight w is S((t − SR + 4 h)/3 h) until SR − 1 h, then 1 until SR + 0.5 h, then 1 − S((t − SR − 0.5 h)/2 h) until SR + 2.5 h. The lift is 1 until SR + 0.5 h and then rises to 1.6 by SR + 2.5 h as 1 + 0.6 × S. The timing is chosen to place the peak at the recorded early morning maximum and to clear after sunrise.

On 6 October 2026 sunrise is 07:25.5 local time, so the fog starts at 03:25.5, is full at 06:25.5, begins to clear at 07:55.5 and is gone at 09:55.5. Sunrise is 06:31.4 on 20 April and 07:01.7 on 15 September 2026.

A `pools` date and a `radiation` date both use this weight. On a radiation date the pools are added to the 150 m bank, so the air at the centre of Columbia Lake reaches ln(20)/(0.019972 + 0.019972) = 75 m. A thaw date and a freezing date have no pools.

### Calm air

Add `settle(owner, reader)` to the wind field. On a pools or radiation date multiply the weather provider's mean wind m0 by 1 + w × (min(1, 1.111/m0) − 1). At w = 1 the mean becomes at most 1.111 m/s, which is 4 km/h, close to the recorded 3.7 km/h. With m0 of 2.75 m/s the factor is 0.404, and with m0 of 0 use 1. `baseline()` in `field.ts` already calms clear provider mornings from June to August, to 0 between 06:00 and 07:00. Keep that calm and apply `settle` after it, so m0 is the mean it returns. A change in the reader must also clear the wind field's frame cache and steady cache. Pinned, manual and reported winds are never changed. With `fault('noSettle')` the wind is unchanged and the pools stay, because the plan has already decided the morning.

### Pools in the loaded map

These 20 rows use metres east (x) and south (z) and the game's elevation. They were computed for this spec from the current water and ground data. Creek rows have a 200 m, b 60 m, H 6 m and V 200 m before the overlap division, which gives a peak of 0.010190 per metre.

| Row | x | z | y0 | t |
|---|---|---|---|---|
| laurel-creek/0 | −1076.6 | −30.4 | 0.35 | 0.523 |
| laurel-creek/1 | −859.9 | −21.3 | −0.16 | −0.089 |
| laurel-creek/2 | −650.7 | 6.1 | −0.52 | −0.234 |
| laurel-creek/3 | −467.9 | −19.6 | −1.06 | −0.244 |
| laurel-creek/4 | −273.8 | −101.3 | −1.12 | 0.467 |
| laurel-creek/5 | −177.5 | 102.9 | −2.12 | 1.549 |
| laurel-creek/6 | −171.3 | 328.9 | −2.78 | 1.181 |
| laurel-creek/7 | −95.7 | 531.9 | −2.84 | 0.980 |
| laurel-creek/8 | 110.2 | 621.8 | −3.78 | −0.073 |
| laurel-creek/9 | 193.5 | 477.7 | −4.18 | −1.285 |
| laurel-creek/10 | 371.9 | 382.1 | −4.92 | −0.389 |
| laurel-creek/11 | 580.9 | 319.3 | −5.63 | −0.181 |
| laurel-creek/12 | 767.3 | 359.6 | −5.89 | 0.987 |

| Row | x | z | y0 | t | a | b | H | V |
|---|---|---|---|---|---|---|---|---|
| columbia-lake | −1144.6 | −395.5 | 2.57 | −1.226 | 250 | 175 | 4 | 150 |
| silver-lake | 1126.4 | 426.1 | −6.267 | −0.030 | 147 | 60 | 4 | 150 |
| clair-lake | −929.8 | 780.8 | 5.84 | −0.397 | 96 | 60 | 4 | 150 |
| field-west | −1113.7 | −820.4 | 7.05 | 1.279 | 197 | 63 | 2.5 | 250 |
| field-north | −792.8 | −938.5 | 15.93 | −0.658 | 201 | 102 | 2.5 | 250 |
| field-middle | −705.3 | −624.3 | 15.45 | −0.926 | 92 | 70 | 2.5 | 250 |
| field-east | −286.8 | −817.4 | 8.59 | −0.344 | 138 | 91 | 2.5 | 250 |

The heights and visibilities are chosen. Lakes use the middle of the measured 100 to 200 m range, the creek is deeper and thinner because its banks hold the fog, and the fields are shallow. Laurel Lake lies under row 6. The total visibility at a row centre is 186 to 278 m on the creek, 150 m on the lakes and 245 to 250 m on the fields.

At eye level, 1.58 m above ground, pool-only visibility along z = −395 is 502 m at x = −960, 2,281 m at −920 and 21.9 km at −880. This is the gradual exit described above.

### Pools elsewhere

Generate every row in the table format with a script, `tools/things/fog-and-mist/pools.mjs`, and write `public/assets/things/fog-and-mist/pools.json`. Use these rules for ground that is not covered above.

- For a lake or pond of at least 5,000 m², take the centroid and the covariance of its polygon. Set a and b to 1.7 times the standard deviations, with b at least 60 m. Use y0 at the published water level, H 4 m and V 150 m.
- For a wetland or low field, use the same rule with y0 at the 25th percentile of the ground elevation and V 250 m. Use H 2.5 m for fields and 4 m for wetlands.
- For a creek valley, place rows along the centreline every 1.2 × a, with a 200 m, b 60 m, H 6 m and V 200 m, and divide the peak by 1.47.
- For the Grand River, place rows along the centreline every 1.2 × a, with a 300 m, b 180 m, H 14 m and V 150 m, and divide the peak by 1.47. Take y0 from the river surface at each row. H is chosen so that the fog at 28 m above the river has exp(−4) = 1.8 percent of its peak, which leaves the tops of the Homer Watson bluffs above it.
- Choose the fields by hand from the current land-use polygons and record the polygon ID in each row.

### Rows drawn at once

At each camera, keep the rows whose centre is within 1,250 m + 3a. At that edge the field has fallen to exp(−9) = 0.00012 of its peak, so selection is invisible. The worst place in the loaded map selects 20 rows. The cap is 24. If a generated district selects more anywhere on a 50 m grid, the script increases the spacing and a of its chain by 10 percent and repeats. The script fails if five repeats do not reach 24.

### Lamp halos

Night-light rendering keeps its lamps, colours, occlusion and the small additive glow it already draws at each lens in all weather, 0.5 m wide and 3 to 48 pixels. This item adds one camera-facing halo quad per glowing lamp, drawn after opaque surfaces with depth testing and additive blending. The glow buffers are private to `renderBinding`, so read position, tint, gate and `effectiveCandela` from `service.current().sources`. Rectangular sources show a halo only from their front half, as their glow does. The flight copies glow batches into its own scene, so it must copy the halo batches too.

- β is the extinction at the lamp, including the map-wide fog and the pools.
- The radius R is min(6 m, 0.9 × lamp height above the ground), so a lens at 8 m has 6 m, the campus Single lamp with its lens at 4.38 m has 3.94 m, and a 1 m bollard has 0.9 m. The halo then does not cut into flat ground. The source list holds no height above ground, so subtract the ground height once when a source appears.
- The core radius r0 is 0.35 m. At q metres from the lamp the profile is g = max(0, (r0/√(q² + r0²) − e)/(1 − e)), with e = r0/√(R² + r0²). It is 1 at the centre and 0 at R. With R = 6 m it is 0.179 at 1.5 m and 0.061 at 3 m.
- The strength is 0.45 × β/(β + 0.01) × min(1, I/80 cd) × S((β − 0.001)/0.001), multiplied by the lamp's tint. I is `effectiveCandela`, which includes the dimmer. Do not also multiply by the renderer's glow control, which is already min(1, candela/80) times the dimmer. At 80 cd or more it is 0.300 at 150 m visibility, 0.337 at 100 m, 0.075 at 1,500 m, and 0 at 5,000 m or more. The limit for infinite β is 0.45.
- Fade the quad over the last 0.5 m before a surface by comparing its depth with the scene depth when that depth is available. Otherwise move the quad 0.35 m toward the camera and use ordinary depth testing.
- Transmission through the air between the lamp and the camera applies as it does to any surface. Skip a lamp farther than ln(255)/β, where even a full-strength lamp is below one display step. This is 277 m at 150 m visibility and 185 m at 100 m.
- A broken or unlit lamp has I = 0 and no halo. A moving vehicle lamp has the round halo only. `vehicle-headlight-lighting` owns the beam.

The constants are chosen to keep the halo dimmer than the lamp in every fog.

### Rime

Calculate the thickness in millimetres of rime at a point from the weather plan, so nothing is saved. Integrate from 72 hours before the current instant in steps of 10 minutes, taking every input at the middle of its step and clamping to 0 to 12 mm after each step. T is `curve(instant)` from `temperature-and-comfort`, including the departure above. Do not use the temperature in `effectiveAt()`, which is only the monthly normal. Cloud and wind come from the weather plan. Keep two sums, one with the map-wide bank weight as f and one with the pool weight as f. The point's thickness is min(12, bank sum + pool sum × min(1, ρ0/0.019972)), where ρ0 is the pool field at w = 1 at that point.

- Growth is 2 mm/h × f × S(−T/1 °C). It is 0 at 0 °C and full at −1 °C.
- Melting is 4 mm/h × clamp(T/1 °C, 0, 1).
- Loss in sunlight is 1.5 mm/h × S(solar altitude/10°) × (1 − cloud).
- Sublimation is 0.2 mm/h × (1 − f) at all times. In 72 hours it removes 14.4 mm, which exceeds the 12 mm cap, so nothing older than 72 hours can matter.

All four rates are chosen so that a bank gives a clear coat by breakfast and winter sun removes most of it by evening. On 14 January 2026 as a freezing date, calculation gives 2.93 mm at 06:00, 6.93 mm at 08:00, 7.71 mm at 08:30, 7.66 mm at 09:00, 5.62 mm at noon, 2.90 mm at 16:00 and 0 by 06:00 the next day. As a thaw date the temperature never falls below 0 °C during the bank and the result is 0 mm.

Coverage of the surface is c = 1 − exp(−thickness/2 mm). It is 0.22 at 0.5 mm, 0.63 at 2 mm and 0.98 at 8 mm. At temperatures below −8 °C, or wind below 2 m/s, cover all sides equally. Otherwise multiply c by 0.35 + 0.65 × max(0, normal · upwind direction). The temperature and wind are the means during growth, weighted by growth.

`surface-weather-layer` already draws frost on exposed surfaces when the air is at or below 0 °C and dry and the sun is between −12° and 8°, mixed at no more than 0.45. Expect it on a freezing morning. Rime is a separate uniform, because the `frost` channel accepts one contributor and is kept for `frost-and-dew`. Where a surface also carries snow or frost, draw the greater coverage, never the sum. Interior surfaces and surfaces under a roof receive none. The shader finds roofs with the existing `rainHeight` projection in `src/shelter.ts`, which covers a 96 m square. There is no CPU roof query, so `rimeAt` excludes only the active room.

When a tree, sign, fence or wire receives an impulse of at least 50 N s, chosen as a firm shove by a person, remove 80 percent of its rime and release 200 flakes. Listen for the `impact` events of `physics-and-ragdoll`, use their `impulse`, and shed the rimed object nearest the contact `point` within a chosen 0.5 m. The damage model has no parts for trees, lamps, signs or wires, and a walking player sends no impulse, so those hits shed nothing until a later item reports them. The listener and `fogQA.shake` call the same shed function. Flakes are 4 to 12 mm wide, fall at 1.0 m/s and last until they meet the ground, at most 10 s. The object keeps the reduced factor until the calculated thickness returns to 0. At most 400 flakes start in one second. These values are chosen for a short, visible shower.

## States and edge cases

The state is a pure function of the weather seed, the date, the time and the place, so nothing is saved and a reload at the same instant gives the same fog, pools and rime. The only exception is that a shaken object regains its rime on reload.

- **Midnight.** The kind belongs to the civil date. All weights are 0 at midnight, so no change of kind is visible. On the days when clocks change, use the clock's own boundary function and the sunrise instant, never minutes added to midnight.
- **Time skips.** Sleeping, bus travel and captures set the new state at once. The renderer never animates from the old time.
- **Rain or snow.** On a radiation date multiply the pool weight by 1 minus the front's cloud blend. A pools date has no front between 01:30 and 11:00 by definition.
- **Manual weather.** When the player selects a weather, the map-wide fog keeps the preset's 150 m and this item adds no residual, no mist tail and no pools. Halos follow the resulting visibility. Rime starts at 0 and grows during the session only while the preset is Fog and the temperature is below 0 °C. The Fog preset is 19 °C and the comfort curve skips manual weather, so today this needs a temperature pinned below 0 °C. Returning to automatic weather recalculates at once.
- **Pinned visibility.** A capture or debug pin of `visibilityM` is final. No residual is added.
- **Live reports.** The weather plan overrides a live report whenever `weather-system` is attached, so this path runs only when that provider is detached or has failed. `env.trace().simulated` shows which is in use. Then use the report's visibility for the map-wide fog. Allow pools in March to November if its humidity is at least 95 percent, and multiply their weight by 1 − S((wind − 2.222 m/s)/2.222 m/s). The gate is 1 at 8 km/h and 0 at 16 km/h. Accumulate rime in the session from 0.
- **Night.** The sky, the moon and the lamp halos light fog before dawn. Without moon or lamps it is nearly black.
- **Snow and frozen lakes.** Pools need no open water, so in March they lie on ice.
- **Indoors.** Room air is clear. The fog segment starts where the ray leaves the building, using the existing `exteriorStart`, which knows only the camera's active room. The CPU `segment` knows no rooms, so `between` must clip its line against the active room's outline itself. A query for a point in that room returns no pool fog. A closed door does not change this, and an open door does not let fog in.
- **Underwater.** Below a water surface, skip the pools. The water owner supplies that view.
- **Hills, walls and floors.** Solid surfaces hide fog through ordinary depth.
- **Fast travel.** The flight uses the same rows and shader inputs as the ground view and selects rows again at each camera position. Landing in a pool needs no fade.
- **Player movement.** Fog never slows, staggers or steers the player.
- **Reflections.** The reflection cube uses its own origin, so rebind the pool centres to it and add the pool state to `air.reflectionKey`.
- **Residents.** The label Fog still halves light quality q through the weather factor in `src/things/perception/senses.ts`. Motion is seen to 4 + 36q metres, so full light gives 22 m instead of 40 m. A shallow pool does not change that factor.

Failures have fixed results. Setup must not throw, so load the pool file and the tuft after setup and catch their errors. If `pools.json` is missing or malformed, draw the map-wide fog, halos and rime without pools, report `degraded` with the reason and retry once after 2 seconds, chosen to match the sky item. If one row has a non-finite value or a non-positive a, b, H or V, skip that row and name it in the report. If the changed shader fails to compile, the sky item's own recovery runs, and this item draws no pools in the original fallback mode, because that path supports a single distance fog. If the tuft model fails, keep the surface coat and omit tufts. Controls, weather and travel always continue.

Starting twice returns the same service. Stopping removes the four registrations (extinction, local fog, departure and settle), the halo quads, the tufts, the flakes and the listeners, and sets the pool count to 0. A pool file that arrives after a stop is discarded by comparing a start number. A late row file never replaces a newer one.

## Interfaces

### Provided

The code lives in `src/things/fog-and-mist/`. The service is registered as `fog-and-mist` through the feature module context.

- `kind(date)` returns `none`, `pools`, `radiation`, `thaw` or `freezing`.
- `at(instant)` returns the kind, bank weight, residual extinction, pool weight, lift and mean rime sums.
- `fogAt(point)` returns the pool extinction, the total extinction and the visibility in metres at a point.
- `between(from, to)` returns the pool optical depth, the transmission and the weighted distance along a straight line. It uses the formula of the renderer.
- `rimeAt(point)` returns thickness in millimetres, coverage and the windward vector.
- `pools()` returns frozen rows with their IDs.
- `subscribe(owner, fn)` sends `fogKind` when the date's kind changes, `poolsBegin` and `poolsEnd` when the weight leaves or reaches 0, `rimeBegin` and `rimeEnd` when the bank rime crosses 0.5 mm, and `rimeShed` with an object ID and position.

Intended consumers:

- `vehicle-headlight-lighting` depends directly on this item. It uses `fogAt` along each beam, must not draw a second round halo, and owns when residents switch on lamps in fog.
- `vehicle-effects` uses `between` for beams in fog, and `sun-glare-and-god-rays` uses it to weaken glare.
- `atmospheric-optics` uses `at` for fogbows and light pillars.
- `perception` may later use `between(...).transmission`. Until then its label factor decides what residents see.
- `frost-and-dew` owns the frost channel, and the greater coverage wins.
- `ambience-director` may use `poolsBegin` and `fogKind`.

### Used

- From `weather-system`: `plan`, `at`, `between`, `subscribe`, `effectiveAt` and the exported `draw`.
- From `sky-and-atmosphere`: `segment`, `skyAt` and the shared surface column. Pools do not use `registerLayer`. Any provider there rebuilds the 191 × 108 = 20,628 sky rays on the CPU whenever its revision or the camera's x or z changes, and writes the pools into that table, which is too coarse for them.
- From `temperature-and-comfort`: `curve`.
- From `sun-moon-ephemeris`: the sunrise instant and solar altitude.
- From `night-light-rendering`: the lamp list, positions, tint, intensity and lit state.
- From `environment-state`: visibility, cloud, wind, temperature and their origins.
- From `water-bodies-system` and `city-terrain-elevation`: polygons, centrelines, water levels and ground elevation for districts that are not loaded today.

### New shared hooks

The builder of this item makes four additions to existing code.

1. `registerExtinction(owner, reader)` in `src/things/sky-and-atmosphere/service.ts`.
2. `registerLocalFog(owner, reader)` in the same service, with a pool block in `src/things/sky-and-atmosphere/surface.ts`. The reader returns one finite layer with `distance`, `T` and `I` for the CPU `segment` and `skyAt`, and the selected rows for the GPU. It must not count as a layer provider. Add uniforms `poolCount`, `poolBeam`, `poolFill` and 24 × 2 `vec4` values. The first vec4 holds the centre relative to the camera and the peak. The second holds the three horizontal quadratic terms and 1/H². Use uniforms and no texture, because built materials already use all 16 fragment samplers. Evaluate the same block in the sky dome's own fragment shader, with L equal to the camera's 1,250 m far plane, after the last sky term and before output conversion.
3. `registerDeparture(owner, reader)` in `src/things/temperature-and-comfort/curve.ts` and its service. Apply it inside the private `daily()`, which `anchors` and `curve` share, and in the QA sandboxes that install their own service.
4. `settle(owner, reader)` in `src/things/wind-field/field.ts`.

### Existing code that must keep working

- Change the program tag in `surface.ts` from `-view-column-v2` to `-view-column-v3`, so no cached program lacks the pool block. Change the same tag in `tools/things/sky-and-atmosphere/coverage.mjs`, which tests for it.
- `COLUMN_ADDITIVE` materials, including the halos, are attenuated and receive no pool light of their own.
- The sky reference in `tools/things/sky-and-atmosphere/reference.ts` and the `walk.skyQA.probe` comparison must include the residual term. Sky checks that pin a manual sky see no pools and keep their numbers. `skyQA.pin` without a `sky` keeps the current choice, so on automatic weather add `fogQA` mode `off`.
- `src/atmosphere.ts`, `src/aerial.ts` and the `FogExp2` object from `src/main.ts` stay for the original fallback mode.
- The humidity floor in `src/things/temperature-and-comfort/air.ts` and the gate in `src/yard-life.ts` keep reading the Fog label. `src/trail-host.ts` closes on the preset's `mist` value, which is above 0 in fog and haze, and stays as it is.
- In `src/trees.ts` the `frost` uniform is the snowpack, and `surface-weather-layer` removes the leaf shader's frost line while it is active. Add rime as a separate uniform that works in both cases, use the greater value, and change the leaf key and the `'bark-'` key.
- `tests/temperature-and-comfort.test.mjs`, `tests/comfort-applications.test.mjs` and `tests/wind-field.test.mjs` must pass unchanged when no reader is registered.

There is no old pool, halo or rime code to delete.

### Test control

Add `fogQA` to the `walk` object in `src/main.ts`, on the local QA page only. Milestone 1 delivers it, and each later milestone adds the controls its checks use.

- `reset({date, minute, seed, weather, draws, pose, mode})` first releases any weather fixture it holds and calls `skyQA.reset`, because both controls throw when a fixture is already active. It then pins the clock to a whole minute, prepares the weather fixture on automatic weather, sets streams 32 and 33 from `draws`, places the recording camera through `walk.skyQA.pose` and stops all resident movement. Use `weatherQA.prepare({seed, draws, automatic})` when `__take` is in the window, because it exists only then, and `weatherQA.bind(draws)` otherwise.
- `mode` is `full`, `reduced`, `off`, `poolsOnly`, `halo` or `rimeOnly`. `off` removes this item's drawing and residual.
- `minute(m)` changes the time. `force({w, lift, rimeMm, celsius, windMs, windFromDeg})` replaces a value until it is cleared. `fault(name)` accepts `noDeparture`, `noSettle`, `missing`, `badRow`, `lateRows`, `shader` and `tufts`, and throws on any other name. The last five repeat the load or compile after setup.
- `room({polygon, opening, roof})` gives one closed outline with one opening to both the shader's room uniforms and `between`. With `roof`, a height in metres above the ground, it instead draws a slab over the polygon that the shelter projection sees, with a 1 m post under it. `lampOff(id)` holds one light source at 0 cd. `shake(objectId, newtonSeconds)` calls the shed function.
- `probe(from, to)` returns the CPU result and a one-pixel GPU result for the pools alone.
- `lamp({distance, candela, height})` draws a single test lamp on black in `halo` mode and returns linear values at given offsets.
- `settled()` resolves on the event `fogReady`, sent when the pool file, programs, terrain near the camera and tuft model have loaded or failed.
- `stats()` returns the selected row IDs, dropped rows, draw calls, triangles and the status.

## Coverage

The bank, thaw mist, halos and rime apply everywhere in both cities, including later districts. Pools apply where a row exists.

- Laurel Creek valley, including Laurel Lake: 13 rows from the current 3,137.5 m water centreline.
- Columbia Lake, Silver Lake and Clair Lake: 3 rows from the current water polygons.
- North campus fields: 4 rows from the current ground and land-use data.
- Victoria Park Lake: 1 row by the lake rule, from `water-bodies-system`.
- Grand River from below the Homer Watson bluffs to Doon: one row per 360 m of its `water-bodies-system` centreline.
- Huron Natural Area, near x 4689, z 7827: one row per wetland polygon of at least 5,000 m².
- Other lakes and creek valleys in both cities: by the rules above, from `water-bodies-system`.

The loaded world has a radius of 1,300 m, so the last four places are not visible today. Neither `water-bodies-system` nor `city-terrain-elevation` has code yet. The script prints one line for each named place with its row count, or `not available` while its source data does not exist. Generate rows as soon as the data exists, and never type in guessed coordinates.

Halos cover every lamp that night-light rendering lists with a glow. This spec assumes 2,265 of the 2,931 static lights in the night-light spec. No code states 2,265, so the builder must count them at run time first and rescale the halo rows of the budget. Rime covers trees, shrubs, long grass, fences, railings, sign edges, wires, lamp poles and parked bicycles. It does not cover roads, walls, roofs or glass.

A year has about 73 pool mornings (radiation dates included), 5.5 thaw fogs and 2.3 freezing fogs.

## Art direction

**Silhouette.** Fog has no outline. It hides the bottoms of trees first, then trunks, then the far bank. The top of a pool is a soft gradient over about one H, never a horizontal line.

**Colour.** The scene lights all fog: blue-grey before dawn, warm on the sunward side at sunrise and nearly white in an overcast thaw. Do not author a fog colour.

**Halo.** The halo is round and smooth, keeps the tint of its lamp, and has no rays, rings, coloured fringes or lens texture.

**Rime.** Rime is matt white with linear albedo 0.80, roughness 0.9 and no metal response. The albedo is chosen slightly below fresh snow. Vary the coat with procedural noise at 8 mm and 60 mm, so bark shows through where coverage is below 1. Displace wood vertices outward by the thickness. Within 12 m of the camera add tufts, which are feathered clumps 8 to 20 mm long made of eight triangles. Model one tuft with the Blender script `tools/things/fog-and-mist/rime_tuft.py`, exported to `public/assets/things/fog-and-mist/rime-tuft.glb` with vertex colour only. Place tufts on rime surfaces by a stable hash of the object ID and position. Fade them between 9 and 12 m. At 12 m a coat 8 mm deep is 0.008 × 691.55/12 = 0.46 pixels in the 1280 by 720 view, so their end cannot be seen. No tuft grows below 3 mm of rime.

**Text and wear.** This item has no text. Rime covers at most 0.3 of a sign's face, so it stays readable.

**Reference asset.** Render the halo and the rime beside the approved concrete street light, at night in fog and at 08:30 on a freezing morning.

**Distance.** Full and reduced modes use the same formula. Reduced mode omits the 11 m noise octave beyond 300 m, where it is 11 × 691.55/300 = 25 pixels wide with little contrast, and drops the weakest rows while the sum of their largest possible τ in the view stays below 0.002. That changes transmission by at most 0.2 percent, less than one display step. Normal play uses reduced mode.

**Budget.** The worst case has every part visible in one view.

| Part | Triangles | Draw calls | Memory |
|---|---|---|---|
| Pools, 24 rows | 0 | 0 | 48 vec4 = 768 bytes |
| Static halos | 2,265 × 2 = 4,530 | 1 | 2,265 × 28 bytes = 0.06 MB |
| Moving halos | 400 × 2 = 800 | 1 | 0.01 MB |
| Tufts | 4,000 × 8 = 32,000 | 1 | 4,000 × 64 bytes = 0.26 MB |
| Falling flakes | 400 × 2 = 800 | 1 | 0.01 MB |
| Total | 38,130 | 4 | 0.34 MB of buffers |

Texture memory is 0 MB, because no image is shipped. A later image must be KTX2 with UASTC compression and must first show that a sampler is free. The pool file must be at most 64 KB and the tuft GLB at most 8 KB.

The frame cost may exceed the same pose in `off` mode by at most 1.5 ms at the median and 3 ms at the 95th percentile. These limits are chosen from the sky item's recorded 13 and 18 ms at Near and 11 and 14 ms at Wide. The cost of this item has not been measured.

## Milestones

```json
[
  {
    "title": "Fog kinds, thaw thickness and vanishing towers",
    "goal": "Classify each date, add the temperature departure and the residual extinction, and show radiation, thaw and freezing banks and the thaw mist tail across the loaded map. Deliver the shared service and the walk.fogQA control."
  },
  {
    "title": "Ground fog pools in the loaded map",
    "goal": "Generate the 20 current rows and draw them on every surface, the sky and the flight with the same result as the CPU query. Add sunrise timing, wisps, calm wind, indoor exclusion and failure handling."
  },
  {
    "title": "Lamp halos",
    "goal": "Give every lit static and moving lamp a round halo that follows the fog density at the lamp, is hidden by solid objects and vanishes in clear air."
  },
  {
    "title": "Freezing fog rime",
    "goal": "Calculate rime from the weather plan and show the coat, windward growth, near tufts and shedding on trees and thin objects, with melting and sublimation through the day."
  },
  {
    "title": "Both cities, matched detail and cost",
    "goal": "Generate rows for Victoria Park Lake, the Grand River valley, Doon, the Huron wetlands and all other water, report any missing source, and prove detail parity, flight parity and the frame budget."
  }
]
```

## Acceptance checks

Use a 1280 by 720 recorder with a 55 degree vertical field of view and a 1,250 m far plane. Poses are [x, y, z, yaw, pitch] in metres and radians, with x east and z south. Yaw 0 looks north, π/2 looks west, and positive pitch looks down. Times are local. Use weather seed 17. Call `await walk.fogQA.settled()` before every reading and capture. The recorder stays still while the player moves, unless a check says otherwise.

Fixture DRY is the weather rows `{"*":{"1":0.99,"2":0.2}}`, which give a dry clear plan from March to November. Fixture BANK adds `{"1":0.99,"2":0}` to the row of the date before the tested date: `2026-01-13` for 14 January and `2026-10-05` for 6 October. On these dates `mass()` in `plan.ts` reads streams 1 and 2 from the previous date's air mass, so a row on the tested date would put the fog one day late. Run in node, the planner gives fog on the tested date only. `fogQA` holds draws 32 and 33 itself, because the weather fixture accepts only streams 0 to 11. Draw 32 at 0 forces pools on an eligible date. Draw 33 at 0 forces thaw and at 0.99 forces freezing.

These poses are used.

- Near is the ordinary player camera after `walk.go(57.8, 58.1, 1.438, -0.18)`.
- Wide is [57.8, 74, 58.1, −2.15, 0.045]. The Onyx towers at (892.454, 595.284) and (926.955, 629.04) are 992.6 m and 1,039.9 m away.
- Shore is [−955.5, 5.2, −395, 1.5708, 0]. It is a recorder pose only, 2.6 m above the lake. The water's edge crosses z = −395 between x = −955 and −950.
- Bank is the player start (−945, −395) on grass, where the ground is 3.27 m.
- Lake Wide is [−900, 40, −395, 1.5708, 0.152].
- Creek is [−190, 0.06, 120, 0, 0]. The ground there is −1.54 m.
- Field is [−705.3, 17.476, −624.3, −1.5708, 0]. The ground there is 15.876 m.

1. Milestone 1, kinds. Call `kind` for these fixtures. 14 January 2026 with BANK gives `thaw` for draw 33 at 0 and 0.710999, and `freezing` at 0.711 and 0.99. 6 October 2026 with BANK gives `radiation` for either draw. 6 October 2026 with DRY gives `pools` for draw 32 at 0 and 0.899999 and `none` at 0.9. 14 January 2026 with DRY gives `none` at every draw. Repeat in reverse order and require the same results.

2. Milestone 1, wide view. At Wide set 14 January 2026 with BANK. Capture 03:59, 06:30 with draw 33 at 0.99, 06:30 with draw 33 at 0, 10:00 with draw 33 at 0, and 12:00 with draw 33 at 0. Pool-free horizontal visibility at elevation 0 must be 150 m in the second and 100 m in the third, within 0.5 m. Ignoring the small thinning with height, tower transmission is 20^(−992.6/150) = 2.5 × 10⁻⁹ and then 20^(−9.926) = 1.2 × 10⁻¹³, so neither tower may differ from the adjacent sky by more than 1 of 255 in any channel. At 10:00 visibility is 1,500 m, transmission is 20^(−992.6/1500) = 0.138 at elevation 0, and the towers are faint but present. At 12:00 the mist tail contributes 0.

3. Milestone 1, player view. From Near on 14 January 2026 with BANK and draw 33 at 0, capture 08:00, 08:30 and 09:00. The label is Fog at 08:00. Residual extinction is 0.009985774 at 08:00. At 08:30 the weather visibility is 9,075 m, so it is 0.004992887 + 0.5 × (0.001997 − 0.000330) = 0.005827, within 0.00001. The bank part is 0 at 09:00. Objects nearer than 5 m must keep at least 20^(−5/100) = 0.861 of their contrast at 08:00. The Fog label must not return after it ends.

4. Milestone 1, temperature edge. On 14 January 2026 read the unmodified low and high, −12.17 and −4.20 °C. As thaw require 2.00 and −4.20 + min(10.20, 14.17) = 6.00 °C. As freezing require −12.17 and −4.20 °C. Sample every minute from 13 to 15 January and require no change above 0.1 °C between minutes. Then set `fault('noDeparture')`, which releases the departure while the game runs, and require the original low and high. Require `freezing` for draw 33 at 0, because the unmodified 06:00 temperature is below 0 °C.

5. Milestone 1, manual and pinned weather. On 14 January 2026 select Fog manually and require 150 m, no residual and `source` manual. Then pin `visibilityM` at 400 and require 400 m. Release both and require the planned state. Reload at the same instant and require the same values from `at`.

6. Milestone 2, player view. Run `walk.go(-945, -395, 1.5708, 0)` on 6 October 2026 at 07:00 with DRY and draw 32 at 0. Capture the ordinary player camera at Bank and then Shore. The weight is 1, because 07:00 lies between 06:25.5 and 07:55.5. From Shore, `probe` over 200 m due west must give τ = 1.930 and T = 0.145, and over 400 m τ = 3.658 and T = 0.026, each within 0.005. The weather label remains Clear, the sky at 45 degrees elevation remains clear and the far shore is hidden. No horizontal line may cross the picture.

7. Milestone 2, walking out. With the setup of check 6, call `fogAt` at z = −395. Require pool-only visibilities of 479 m at (x, y) = (−1000, 5.470), 502 m at (−960, 4.175), 704 m at (−945, 4.845), 2,281 m at (−920, 6.920) and 21.9 km at (−880, 9.310), each within 1 percent. The first two points are over water and are queries only. Hold W for 20 s from Bank facing east with a recorder that follows at the ordinary camera distance. At the walking speed of 1.93 m/s this covers about 39 m of open grass, and the first trees are 49 m away. The mean brightness of consecutive frames at 60 frames per second may not change by more than 2 of 255 because of fog. Measure this as the difference between matched `full` and `off` replays.

8. Milestone 2, wide view and clearing. At Lake Wide on 6 October 2026, capture 03:20, 07:00, 08:55 and 10:00. The game clock is set in whole minutes. At 08:55 u is 59.5/120 = 0.496, so the weights are 0, 1, 0.506 and 0, and the lifts are 1, 1, 1.296 and 1.6. A probe to (−1144.6, 2.57, −395.5) must give τ of 0, 0.463, 0.302 and 0, within 0.005. From Shore at 08:55 the 200 m probe must give τ = 1.164 and T = 0.312. The lake appears as a pale soft shape with the surrounding ground clear.

9. Milestone 2, creek and fields. At 07:00 with the fixture of check 6, probe from Creek 200 m north and require τ = 2.075 and T = 0.126. Probe 100 m south and require τ = 1.029 and T = 0.357. From Field probe 100 m east and 200 m east and require τ of 0.392 and 0.419. All tolerances are 0.005. The two field values are close because the pool is only 70 to 92 m in half width. `probe` ignores solids, and the 200 m field line passes through the Columbia Icefield building, so the capture shows its wall. Capture both poses in `full` and `poolsOnly` modes.

10. Milestone 2, silver lake and agreement. Run `walk.go(1087.094, 376.925, -2.77, 0.10)`. Probe from (1085.341764, −2.956808, 372.428587) to (1126.4, −6.267, 426.1). Require τ = 0.878 and T = 0.416 within 0.005. For this probe, the probes of checks 6, 8 and 9, and 200 rays with random seed 17 inside the loaded map, the CPU and GPU transmissions must agree within 0.002. The reflection in the lake must also lose the far bank.

11. Milestone 2, indoors and faults. No room in the loaded map has pool fog and no sandbox builds one. At Shore use `fogQA.room` with a 6 m square centred on the recorder and one 2 m opening in the middle of its west side. A segment that ends inside the room has τ = 0. A segment due west through the opening starts 3 m from the recorder. Clear the room, then use `fault('missing')` and require a working game, no pools, the status `degraded` and one retry after 2 seconds. With `fault('badRow')` on `clair-lake` require 19 rows and that name in the report. With `fault('lateRows')`, stop and restart before the file arrives and require one set of 20 rows.

12. Milestone 3, halo numbers. In `halo` mode place one lamp of 80 cd at 8 m height, 40 m from the recorder, with visibility 150 m and the dimmer at 1. At the lamp the added linear value is 0.300 × 20^(−40/150) = 0.300 × 0.450 = 0.135. At 1.5 m it is 0.135 × 0.179 = 0.024, at 3 m it is 0.135 × 0.061 = 0.008 and at 6 m it is 0. At 100 m visibility the centre is 0.337 × 20^(−0.4) = 0.337 × 0.302 = 0.102. Require each within 0.003 after dividing by the lamp tint. At 30,000 m require exactly 0. At 0 cd require exactly 0.

13. Milestone 3, player view. From Near on 14 January 2026 with BANK, capture 06:30 as thaw and the same minute with DRY. Lamps stand at (52.257, 56.603) and (44.781, 46.712). In fog each visible lamp has one round halo with a dimmer edge than its core. With DRY only the existing lens glows remain. Walk behind the nearest tree or wall and require it to cover the halo without a hard cut on the ground. Lamps cannot be broken today, so call `lampOff` on the nearer lamp and require its halo to end in the same frame as its light.

14. Milestone 3, wide view. From Wide with the thaw setup at 06:30 record `stats`. Lamps beyond ln(255)/0.029957 = 185 m must submit no visible halo. The static and moving halos use at most 2 draw calls and 5,330 triangles. Move the recorder at 5 m/s for 10 s along the road and require no halo to appear or vanish with a change above 1 of 255.

15. Milestone 4, rime numbers. On 14 January 2026 with BANK, DRY on other dates and draw 33 at 0.99, call `rimeAt` in the open at Near. Require 2.93 mm at 06:00, 6.93 mm at 08:00, 7.66 mm at 09:00, 5.62 mm at 12:00 and 2.90 mm at 16:00, within 0.15 mm to allow for the ephemeris. The 08:00 value is 2 × 3.5 h − 0.2 × 0.5 h = 6.90 mm before the lower clamp. On 15 January at 06:00 require 0 mm. With draw 33 at 0 require 0 mm at every time. Read the values in reverse time order and after a reload and require the same results.

16. Milestone 4, player and wide views. With the freezing setup, capture Near and Wide at 08:30 and 16:00, and place the recorder 3 m from the tree at (57.02, 69.70). At 08:30 twigs, fences and wires are white on all sides, because the temperature is below −8 °C. Coverage at 16:00 is 1 − exp(−2.90/2) = 0.77. Walls, roads and glass have no rime. Then use `force` with 6 mm, −4 °C and 4 m/s wind from 270 degrees. Coverage is 1 − exp(−6/2) = 0.95 on the west side and 0.35 × 0.95 = 0.33 on the east side.

17. Milestone 4, shedding edge. At 08:30 call `shake` with 50 N s on the same tree. Require 200 flakes, one `rimeShed` event and a remaining factor of 0.2. Call it with 49 N s on another tree and require no event. Use `fogQA.room` with a 4 m square at Near and `roof` 3, and require no white on its post in `rimeOnly` mode. Without `roof`, require `rimeAt` inside the square to be 0 mm. Use `fault('tufts')` and require the coat without tufts.

18. Milestone 5, coverage. Run `node tools/things/fog-and-mist/pools.mjs --report`. Require 20 rows inside the 1,300 m loaded radius with the IDs above and at most 24 selected at every point of a 50 m grid over the generated area. The report must name Victoria Park Lake, Grand River at Homer Watson Park, Doon and Huron Natural Area, each with at least one row or with `not available` and the missing source. For every generated Grand River row, y0 must equal the source water level within 0.1 m. Where those districts are loaded, capture one player view and one bluff-top view at 07:00 on 6 October 2026.

19. Milestone 5, matched detail. On 6 October 2026 at 07:00 with pools, capture `full` and `reduced` from the player camera of check 6, Shore, Lake Wide, Creek, Field and [−1144.6, 300, −395.5, 0, 1.5708]. The last pose looks straight down on the lake, where τ is 0.071. Capture the same poses on 14 January 2026 at 08:30 as freezing fog. With wisps held at the same instant, no channel of any pixel may differ by more than 2 of 255, and the mean difference may not exceed 0.25.

20. Milestone 5, flight. With the October setup start fast travel from (57.8, 58.1) to (1087.094, 376.925). At each of the three upward holds and three downward steps, capture the flight picture and the full world from the same camera. Use the limits of check 19 inside pools. The pools must not switch off, move or flash.

21. Milestone 5, cost. On Ralph, measure `off` and `reduced` in alternating runs of 300 frames after 120 warm-up frames, three runs each. Use Near and Wide at 06:30 on 14 January 2026 as freezing fog, and Shore and Creek at 07:00 on 6 October 2026. Read frame time and `renderer.info.render` through `tools/things/performance-budget/meter.mjs` with the live clock running. The builder must first register this item with `registerCost`, giving its cases, peak, resources, batches and controls. The median may rise by at most 1.5 ms and the 95th percentile by at most 3 ms. This item adds at most 4 draw calls and 38,130 triangles. Texture count must not rise. At 13:00 on a clear day `poolCount` is 0 and the median may rise by at most 0.2 ms.

## Out of scope

- The dates, hours and label of the map-wide bank belong to `weather-system`. Handover between weather states belongs to `weather-transitions`.
- Clear air, sky colour and sunrise: `sky-and-atmosphere` and `time-of-day-lighting`.
- Vehicle beams, cones and drivers' use of lamps: `vehicle-headlight-lighting` and `vehicle-lights`.
- Sun shafts and glare: `sun-glare-and-god-rays`. Fogbows and light pillars: `atmospheric-optics`.
- Smoke and summer haze: `smoke-and-haze-days`. Low cloud: `clouds`.
- Clear-night frost and dew: `frost-and-dew`. Glaze and slippery ground: `ice-and-black-ice`.
- Condensation on windows: `rain-on-glass`. Breath and exhaust vapour: the character and vehicle effect owners.
- Shapes of lakes, rivers and valleys: `water-bodies-system` and `city-terrain-elevation`.
- How residents see, drive and dress in fog: `perception`, the traffic items and `temperature-and-comfort`.
- Breaking lamps and signs: `breakable-street-props`. Fog sounds and quieter mornings: `ambience-director`.
