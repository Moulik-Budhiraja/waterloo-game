# Morning frost and dew

## Summary

On a clear, still, cold morning the lawns, car windshields, roofs and rails of Waterloo and Kitchener turn white before sunrise. On a humid summer morning the grass carries dew that glints towards the low sun. When the sun clears a rooftop, the white goes from the lit grass first and stays in the shape of the building's shadow. This item works out how much frost and dew each surface collects overnight, how much sunshine each place has had since sunrise, and draws the difference.

## References

I checked these sources on 24 December 2026. This computer cannot play video or run the game, so I counted no footage and timed nothing on screen. The item is passive and has no action timing to match. Every number below comes from a cited page, the project's own code and data, or a choice marked as chosen.

- [As frost starts melting](https://mirjamglessmer.com/2015/10/19/as-frost-starts-melting-and-the-roof-is-getting-dry-oh-the-sun-is-up/), 19 October 2015, describes photographs of a roof in Hamburg. One corner is dry, other parts are wet, the parts lit most recently still have frost, and the shaded parts are frosty. This is the main visual target. The order is frost, wet, dry.
- [Why does dew form?](https://artwaste.land/strata/why-does-dew-form/), 26 September 2026, reports William Wells's measurements of grass 7 to 9 °F colder than the air on calm, clear nights, gives a range of 3.9 to 6.7 °C, and reports a 2025 mean of 4.6 °C at Bondville, Illinois. Wells saw grass warm by 7 °F in 20 minutes when cloud arrived.
- [Why does your car windshield not frost over under a carport?](https://www.madsci.org/posts/archives/2003-04/1051303424.Ph.r.html), April 2003, explains that a surface which sees less sky cools less. Car tops frost over while the sides can stay clear.
- [Frost by Steve Symonds](https://stfc.org.au/articles/frost-by-steve-symonds/), undated, says air measured at 1.5 m can be 2 to 3 °C while frost lies on the ground, and that wind and cloud both prevent it.
- The [October 2026 summary](https://uwweatherstation.blogspot.com/2026/11/october-2026-summary.html) from the University of Waterloo weather station gives a first freeze at 03:45 on 21 October, about a week later than average, a monthly low of −1.4 °C and an average daily low of 4.9 °C. October frost here therefore depends mostly on surfaces being colder than the air.
- [Canadian frost dates](https://growersguide.ca/canadian-frost-dates-data), undated, quotes 1991–2020 federal normals for Kitchener with a first fall frost on 2 October and a last spring frost on 9 May.
- A search summary of [turfgrass dew measurements](https://acsess.onlinelibrary.wiley.com/doi/10.2135/cropsci1998.0011183X003800060033x), published in 1998, gives a mean of 0.195 mm at 08:00. The page itself refused my request, so treat this as a secondary reading.
- A search summary of [dew yield studies](https://www.sciencedirect.com/science/article/abs/pii/S0048969713002982) puts 99 percent of dew events below a wind of 4 m/s. I did not open the paper.
- [Heiligenschein](https://earthsky.org/earth/heiligenschein-holy-light-shadow-hiding-opposition-surge/), 28 January 2026, describes the glow around the shadow of your own head on dewy grass under a low sun.
- [Real-time glints on anisotropic grids](https://diglib.eg.org/items/d3e19c8a-e9e3-424b-be75-8b984153b39b), 2023, is the precedent for sparkles fixed to a surface grid whose average replaces them as they shrink below a pixel. I use a simpler version of that idea.

The closest finished dependencies are [surface weather](surface-weather-layer.md), whose [shader](../../src/things/surface-weather-layer/shader.ts) and [dawn estimate](../../src/things/surface-weather-layer/winter.ts) this item extends, and [temperature and comfort](temperature-and-comfort.md), whose [film code](../../src/things/temperature-and-comfort/film.ts) names the frost and dew kinds. [Vehicle framework](vehicle-framework.md) is a specification with no code yet, so cars use the current [motor fleet](../../src/motors.ts) first.

I found no usable footage of frost burning off in Grand Theft Auto V or another reference game. A person with video should look for one, and the photographed Hamburg roof stands as the target until then.

## Player experience

I leave a building at 07:00 in October. The quad is white and the paved path through it is dark. The cars along the road have white windshields and white roofs, and I can still see into them through the side windows. The top of the handrail is white and its underside is bare.

By 09:15 the sun is over the rooftops. Most of the lawn is green and wet. Beside the Graduate House a white patch remains, with the slanted edge of the building's shadow. If I wait, the patch shrinks towards the wall.

In July the grass is pale with dew at 07:30. Walking towards the sun, I see small points of light that go out and come on as I move. When I stop, they stop. With the sun behind me there is a soft glow around the shadow of my head.

It fails if the whole lawn fades evenly, if white patches slide with the camera, if the sparkle flickers while I stand still, or if a car's frost disappears as I walk away from it. There is no prompt, meter, score, sound or change to movement.

## Behaviour and numbers

### Overnight amounts

Track two amounts per surface in millimetres of water, frost F and liquid L. One millimetre is one kilogram per square metre. Start both at zero when the sun's altitude falls through −0.833° in the evening. Integrate in steps of 10 minutes on a fixed lattice counted from the UTC epoch, plus one partial step to the current instant. The chosen 10 minutes keeps a 20-hour span to 120 steps.

Use the surface layer's catchment A, from 0 to 1. It is exposure E times clamp(0.25 + 0.75u), where u is the upward part of the outward normal. E already covers roofs, rooms and tree crowns. The surface temperature in °C is

`Ts = T − D × A × (1 − cloud) × clamp(1 − wind / 5) × N`

T is the air temperature in °C and wind is in m/s. The 5 m/s cut-off matches the existing dawn estimate and lies just above the 4 m/s in the dew studies. N is 1 while the sun's altitude is at or below 0°, falls linearly to 0.25 at 20° and stays there. This is chosen, so shaded grass stays cold after sunrise and then warms.

D is the greatest cooling below the air:

| Class | D, °C | Reason |
| --- | --- | --- |
| Grass | 6 | Inside the 3.9 to 6.7 °C range from Wells |
| Building roof | 6 | Chosen equal to grass, as an insulated surface facing the sky |
| Vehicle glass and body | 7 | Chosen above grass because thin panels hold little heat |
| Rails and slender metal | 5 | Chosen, since air flows around them |
| Wood, leaves and other raised surfaces | 4 | Chosen between metal and paving |
| Paving, bare soil and roads | 1.5 | Chosen low because the ground supplies heat |
| Water and every interior | 0 | No layer is drawn |

Saturation pressure is S(t) = 6.112 × 10^(7.5t / (237.7 + t)) hPa, the formula already used by temperature and comfort. Vapour pressure e is S(T) times relative humidity. For each step of h hours:

1. If e > S(Ts), add min(0.01 × (e − S(Ts)) × h, 0.4 − F − L), and never less than zero. It joins F when Ts < 0 and L otherwise. The 0.01 mm/hPa/h rate is chosen because it gives 0.214 to 0.289 mm on the October fixture, close to the measured mean. The 0.4 mm cap is chosen below the 0.7 mm peak reported in the dew searches, to keep one ceiling for both looks.
2. Otherwise remove 0.02 × (S(Ts) − e) × h from L. This is the existing drying rate, which `film` applies only above 0 °C. Here it also runs below 0 °C, but step 3 has usually frozen the liquid by then.
3. Move min(F, 0.25 × Ts × h) from F to L when Ts > 0, or min(L, −0.25 × Ts × h) from L to F when Ts < 0. This is the existing freeze and thaw rate. At exactly 0 °C nothing moves.

During rain, drizzle, freezing rain or mixed precipitation set F and L to zero, because the wetness and ice channels then own the water. During snow, ice pellets or hail, or while the sky is `Fog`, add nothing and keep what is there. Fog is a sky in the environment, not a kind of precipitation. Snow is drawn over it.

### Sunshine since sunrise

For each place keep a dose vector H in J/m². Store it in textures as kJ/m², because a July morning passes 2,400,000 J/m² and a half-float number stops at 65,504. It is the sum over time of beam × (1 − cloud) × visibility × sun direction. The beam is 1000 × exp(−0.14 / sin(altitude)) W/m² above 0° and zero at or below it. The two constants are chosen for a clear low sun. They give 388 W/m² at 8.5° and 549 W/m² at 13.5°. The dose on a face is max(0, normal · H).

Turn dose into loss:

- melted = min(F, 0.3 × dose / 334000). The latent heat of melting is 334000 J/kg. The 0.3 share is chosen because white frost reflects most sunlight.
- dried = 0.6 × max(0, dose − melted × 334000 / 0.3) / 2500000. The latent heat of evaporation is about 2500000 J/kg and the 0.6 share is chosen for dark, wet grass.
- Visible frost is F − melted. Visible liquid is max(0, L + melted − dried).

Take F and L from the shaded table, so warm air clears the shade later through the thaw rule.

The table shows an open horizontal lawn on 15 October 2026 with T = 3 °C, humidity 92 percent, no cloud and no wind. The sun comes from the [ephemeris code](../../src/things/sun-moon-ephemeris/orbits.ts) at the Arts Quad.

| Local time | Sun altitude | Dose, kJ/m² | Shaded frost, mm | Sunlit frost, mm | Sunlit liquid, mm |
| --- | --- | --- | --- | --- | --- |
| 07:00 | −7.3° | 0 | 0.255 | 0.255 | 0 |
| 08:30 | 8.5° | 54 | 0.283 | 0.235 | 0.049 |
| 09:00 | 13.5° | 223 | 0.289 | 0.088 | 0.200 |
| 09:30 | 18.3° | 521 | 0.218 | 0 | 0.225 |
| 10:00 | 22.7° | 947 | 0.041 | 0 | 0.077 |

Vehicle glass uses a fixed A by the way the pane faces in the car's own frame: 0.80 × E for the windshield and rear window, and 0.40 × E for the sides. The four near models' own normals average 0.75 to 0.85 for windshields and 0.39 to 0.47 for sides. The distant boxes have vertical sides, which would give 0.25, so using normals would make a car change as it swaps model.

At 07:00 on the same morning a windshield at A = 0.80 is at −2.6 °C and has 0.237 mm of frost. A side window at A = 0.4 is at 3 − 7 × 0.4 = 0.2 °C and has 0.095 mm of dew and no frost. A rail top has 0.209 mm of frost and paving has 0.020 mm of dew. In January at −10.3 °C and 85 percent, a lawn has 0.091 mm of frost at 07:00. In July at 13.7 °C and 95.6 percent, it reaches the 0.4 mm cap by 06:00 and an open lawn is dry at 09:00.

There is no month test. October to April frost and summer dew follow from the air. A cold, clear May night can give frost when a live report or pin supplies one, which agrees with the 9 May normal.

### End of the day

Multiply both visible amounts by a day factor. It is 1 until solar noon and falls linearly to 0 three hours later. On 15 October 2026 those times are 13:07:45 and 16:07:45. The chosen fade means one night never has to be carried into the next. Deep January shade can lose its frost a little early as a result.

### Weather history

Evaluate the sun and weather at the middle of each step. In my script this stayed within 0.002 mm of 1-minute steps on the October morning, while using the start of the step was wrong by up to 0.029 mm.

Two services supply the past. `weather-system.effectiveAt(t, snapshotOverrides())` gives cloud, wind and precipitation. Its temperature is a monthly mean with no day and night cycle and its humidity is a preset, so neither can make frost. Take those two from `temperature-and-comfort.curve(t)`, which has a daily cycle, whenever the field's origin in the environment is `offline`, `preset` or `provider`. Use a pinned or live value as it stands. A manual sky has preset humidity too and follows the same rule.

The natural wind is also a monthly mean, 3.72 m/s in October, and would prevent nearly all frost. For the same three origins multiply the wind by a calming factor. It is 0.2 at cloud 0.25 or less, rises linearly to 1 at cloud 0.68, and also returns to 1 as the sun climbs from 0° to 10°. The 0.2 is chosen to stand for the still air near the ground on a clear night. This changes only this item's sums, not the game's wind. With cloud 0.04, a script using the real curve gives these amounts on open grass at 11:30 UTC:

| Date | Air, °C | Result |
| --- | --- | --- |
| 15 July 2026 | 9.8 | 0.171 mm of dew |
| 5 October 2026 | 3.3 | 0.118 mm of frost |
| 15 October 2026 | 5.5 | 0.124 mm of dew |
| 22 October 2026 | 2.3 | 0.101 mm of frost |
| 15 January 2027 | −12.2 | 0.052 mm of frost |
| 5 May 2027 | 4.3 | 0.053 mm of dew |

If the weather is overridden, pinned, manual or from a live report, the natural history does not describe the sky the player sees. Use the current effective values, after the two rules above, for every sample that was never observed. Keep up to 144 observed samples, one per 10 minutes for 24 hours, and never rewrite an observed one while its source is unchanged. A manual choice or pin rebuilds the whole night from its values. This lets a player who picks Clear at dawn see frost at once.

### Sun-reach field

Today's shadow map shows where the shadow is now. Burn-off needs where it has been. Bake a height tile for each of the 141 map tiles, 256 by 256 texels at 1 m. Store the top of buildings and terrain in two 8-bit channels at 1/128 m from −64 m, the crown top in a third at 0.5 m steps above terrain, and ground class in the fourth with one bit marking needle trees. The fourth channel is alpha, so load the tiles as raw bytes, never as an image that premultiplies colour by alpha.

Also bake maximum-height copies of every tile at 4 m and 16 m. The coarsest level spans 4096 m and could otherwise need all 141 tiles at full size, which is 141 × 256 KiB = 35.25 MiB. The copies take 141 × 17 KiB = 2.3 MiB.

At runtime keep three square levels around the camera, each 256 by 256 texels, with texels of 1, 4 and 16 m. They span 256, 1024 and 4096 m. Recentre a level in whole blocks of 16 texels with wrapped addressing. Give each level two receiver heights, 0.1 m and 1.5 m above the ground, plus the top surface for anything more than 2.4 m above ground. The 1.5 m receiver matches car roofs and the 2.4 m limit is chosen above a tall van. Interpolate between the two lower receivers by height.

For each texel, loop over the lattice from sunrise to now, at most 30 samples or five hours. The dose stops growing after that, which matters only in summer, when open grass is already dry. At each sample march 24 steps towards the sun, spaced geometrically from 1 to 400 m. When the march leaves a level, read the next coarser one. The margin is the sun's altitude minus the steepest skyline angle met. Between two samples the margin changes from m0 to m1. The lit fraction of the interval is 1 when both are positive, 0 when neither is, and otherwise the positive share max(m0, m1) / (|m0| + |m1|). This gives a smooth edge where 10-minute shadows would leave bands. A 20 m building beyond 400 m rises less than atan(20 / 400) = 2.9°, so the range loses only the first minutes of sun.

A crown above the ray scales the beam by 0.25 in full leaf and 0.7 when bare. Both are chosen. `seasonal-phenology` has no ready-made leaf state, so use 0.7 − 0.45 × `plant('deciduous', snapshot).cover`, and always 0.25 for needle trees, which are type 2 in the map. The map gives no species. Cover is still about 1 on 15 October. If the read throws, treat crowns as bare from November to April and leafy otherwise. [Trees](../../src/trees.ts) currently draw leafy crowns all year, so in winter the drawn shadow will be darker than the dose until that item changes.

Compute the field at the previous and next lattice times and mix by the current fraction, so it moves without steps.

## States and edge cases

- **Waiting, sleeping or loading:** compute the table and the first level before the existing transition ends. The result depends only on the instant, weather and place, so arriving by a skip, a reload or ordinary play gives the same picture.
- **Clock moving backwards in QA:** rebuild from the previous sunset. No amount is saved.
- **Rain at breakfast:** the amounts go to zero in the same update that starts the wetness film.
- **Snow over frost:** snow covers it by its existing weight. Frost returns to view if thin snow melts before noon.
- **Player's shadow and footprints:** they do not change the amounts. The footprints item owns its mask.
- **Shelter:** at E = 0 the temperature equals the air. If humidity is 100 percent then e equals S(T) and the amount is still zero, because condensation needs a strict excess.
- **Cars that drive:** once a car has moved 0.2 m, clear its glass at once, as its driver would have before leaving. Reduce its body frost linearly to zero over 600 s of driving. It keeps that state when it parks, until the next sunset. A car parked outside, then moved under cover, never regains frost there. This covers the cars of the [motor fleet](../../src/motors.ts), whose matrices keep their identity from parked to driven and back. Coaches have no such record and keep the ordinary amount for their place, as do bicycles.
- **Player takes a frosted car:** use the same rule until `winter-vehicle-routines` supplies scraping. The view through the windshield is never blocked when driving starts.
- **Map edge and missing tiles:** treat terrain outside the map as flat, with full sun. Fade the last 16 texels of each level into the next and the last level into unshaded dose.
- **Fast travel by air:** keep the old level visible while the next is prepared. Never show an empty level.
- **Late results:** every bake request and field job carries a generation number. Discard a result from an older instant, weather revision or centre.
- **Failure:** if a tile fails, retry once and then use full sun in that tile. If the shader hook fails, release it and return to the existing city-wide dawn estimate. Log each fault once. Catch all of these inside this item. The [feature host](../../src/things/feature-modules/index.ts) stops every feature and the map if any `setup` throws or rejects, so load tiles after `setup` returns. A throw in `update` releases this item and everything that requires it.
- **What the fallback shows:** the dawn estimate is zero when the air is above 0 °C, so on a 3 °C October morning the fallback has no frost at all. That is today's picture and is accepted.
- **Lost graphics context or host restart:** rebuild from the clock. Remove listeners, textures and hooks on disposal.
- **Invalid weather:** reject nonfinite values, keep the last valid table and report once.
- **Polar and calendar cases:** not needed at 43.47° north. Repeated and missing clock hours are safe because the lattice uses UTC.

## Interfaces

Put runtime code in `src/things/frost-and-dew/`, the baker in `tools/things/frost-and-dew/` and tiles in `public/assets/things/frost-and-dew/`. Export the Thing with id `frost-and-dew`, requiring `surface-weather-layer`, `temperature-and-comfort`, `environment-state`, `ground-surfaces`, `sun-moon-ephemeris`, `game-clock`, `weather-system` and `seasonal-phenology`.

The service has:

- `sample(hit)` returning `{instant, revision, class, A, surfaceC, frostMm, liquidMm, frost, dew, doseJm2}`. Here frost and dew are covers from 0 to 1.
- `subscribe(owner, listener)` with a removal function. It publishes when the lattice, weather or geometry revision changes.
- `clearVehicle(id, parts)` for a driver, scraper or defroster. Until the vehicle framework exists, the ID is the car's matrix object from the fleet and the only part names are `glass` and `body`. Later, parts use the framework's pane keys, such as `glass-front-left`. Throw a `RangeError` for an unknown car or part.
- `ready(revision)`, rejecting when that revision is replaced.

Read the time from `env.current().instant`, not from the clock, because a clock pin separates the two. The surface layer's own `commit()` returns early under a clock pin and also when nothing is wet, icy or snowy, which is the usual state of a dry frosty morning. This item must therefore update its uniforms and vehicle numbers in its own `update`. The host skips `update` when the frame time is zero, so `ready()` must finish the work itself. The environment notifies its subscribers almost every frame while the clock runs, so the listener may only mark work as due.

Call the surface layer's `contribute('frost-and-dew', 'frost', reader)`, which returns a cover from 0 to 1 and allows one owner per channel. That reader reaches contact queries only. The present shader applies one city-wide frost number, multiplied by A, and accepts at most 24 corrected half-metre cells. This item must therefore make a small shared change:

- Add an optional `morning` binding to `SurfaceStage` in [shader.ts](../../src/things/surface-weather-layer/shader.ts), holding uniforms, shader text and a `needed()` test. When bound, `swLayer` takes frost from it. Ignore frost values from the corrected cells in that state, since they would show as half-metre squares. When unbound, the compiled source must match today's exactly. Binding or releasing it must change each tracked material's program cache key and set `needsUpdate`.
- Pass the full normal and the surface class to `swLayer` when bound. Today it receives only `up`, the vertical part, but the dose needs the direction. Every call site must supply them: terrain (`field`, class from its grass weight), raised objects (`raised`, class from `finishId` and paving), `specialist` roles, `swFilm`, the grass blades and the QA world probe.
- Include `needed()` in the existing `swNeeded` and `needsShelter` tests in `render.ts`, which run in `sync()` before each render, so the layer sleeps on a dry afternoon.
- Extend the car attribute `swRide` in [vehicles.ts](../../src/things/surface-weather-layer/vehicles.ts) from three to four numbers. The fourth carries the body's share b of frost and dew. Store b, from 0 to 1, while the glass still has its own frost, and −1 − b once the glass is clear. The default is 1. The buffer is shared by the bodies and their panes and is filled with −1 today, so change its constructor, its fill, `setXYZ`, the reuse test (which must compare item size), the `swRide` and `swDeposit` declarations in `shader.ts`, and `winter.test.mjs`.
- Keep the `dawn` function as the fallback.

Pass the overnight table as 6 classes × 11 values of A = 66 pairs, packed in 33 four-number uniforms, and interpolate between neighbouring values of A. Steps of 0.1 put the glass values 0.4 and 0.8 exactly on a sample. With steps of 0.125 a side window at 0.2 °C would be mixed with a freezing sample and show false frost. Keep the sun-reach field in one texture array so it uses one sampler. The height levels are read only by the field pass.

That one sampler does not fit today. Comments in the [ambient light shader](../../src/things/ambient-light-and-occlusion/shader.ts) and the [night light renderer](../../src/things/night-light-rendering/renderer.ts) say the terrain and building materials already use all 16. Milestone 1 needs only uniforms. Before Milestone 2 binds the field, free one unit in each, as the ambient light code already does for gravel, earth and cement:

- Terrain: merge `roadTex` and `paverTex` (asphalt and pavers) into one array. Both are 1024 pixels square with the same anisotropy of 8.
- Buildings: merge `streetTex`, `stoneTex` and `barkTex` (gravel, cement and bark) into one array. All are 512 pixels square with an anisotropy of 4.

Check first that filters and colour space match, and require images identical to the old build after the merge. Count the samplers in the other materials that show frost before binding there.

Dew stays out of the wetness channel. That keeps puddles, spray and drying unchanged. Callers that want damp grass read `dew`.

Existing readers of frost need no migration. [Ambient light](../../src/things/ambient-light-and-occlusion/thing.ts) reads `deposit.frost` through the surface sample and receives the local value. The [sign face code](../../src/things/sign-face-generator/finish.ts) takes the greater of snow and frost from the coating its caller passes. I did not find a caller that passes frost today, so do not count on signs changing through it.

No wishlist item names this one as a dependency. None of these neighbours has code yet, and each can use it later:

- `winter-vehicle-routines` calls `clearVehicle` and owns scrapers, peepholes and defrosters.
- `vehicle-framework` supplies stable pane IDs and normals. Until it does, use fleet matrix identity and the pane meshes.
- `boardwalks` and `ice-and-black-ice` read `frost` for grip. This item changes no friction.
- `rain-on-glass` owns drops and interior fog.
- `lawn-grass-system` replaces the current blades and passes the same root position and grass class.

Provide loopback `walk.frostQA` in Milestone 1 with `table()`, `probe(hit, force)`, `mode(active, detail)`, `ready()`, `stats()`, `fault(name)` and `restart()`. The force argument may fix E, class and normal. Milestone 2 adds `field(x, z, receiver)` and `level(n)`, which forces one level. Milestone 3 adds `drive(id, metres, seconds)` on a detached car state. `walk` is a fixed list of getters in [main.ts](../../src/main.ts), so add a `frostQA` line there, in the way `surfaceWeatherQA` is done.

Also call `registerCapture('frost-and-dew', adapter)`. The [capture harness](../../src/things/capture-harness/thing.ts) accepts only `prepare`, `ready`, `target`, `observe` and `dispose`, so the functions above stay on `walk.frostQA`. The adapter's `ready` waits for the table and field, and `prepare` accepts `mode` settings. In a capture case, `when` and `seed` set the date and seed, and the `environment-state` fixture `{"global": {...}}` sets the pins.

## Coverage

Apply the finish to every exterior surface in the 141 map tiles of Waterloo and Kitchener. The [map](../../public/assets/campus.json), dated 13 December 2026, has 2,391 building footprints, 1,070 areas and 16,206 trees. The areas include 288 of grass, 85 pitches, 69 gardens and 51 woods. The finish reads classes and normals, so it needs no list of placed objects.

- Grass, pitches and gardens use the grass class. Woods use the same class under their crown exposure.
- Roof means an upward face above 2.4 m on a building.
- Rails means the existing `rail` and `metal` roles and the metal family inside merged buildings.
- Vehicles means every parked, driven, near and distant car, bus and bicycle.
- Benches, signs, bins and tree leaves use the remaining raised class.
- Rooms, water and covered platforms stay clear.

The baker reads footprints, heights, bases, terrain and tree rows. Building details smaller than their footprint cast no dose shadow. The ordinary shadow map still draws their live shadow. Bake on Ralph from a fixed map date and record input hashes. Two runs must give identical files. A changed building rebuilds its own tile and any tile within 400 m.

## Art direction

Frost is matte, slightly blue and grainy. Cover is C = clamp(frost mm / 0.15). The 0.15 mm full point is chosen below the measured mean, so an ordinary frosty lawn is white and a thin January one is patchy. Mix towards the existing linear colour (0.76, 0.82, 0.88) with roughness 0.72. The weight is min(0.95, 0.85 × C × (0.8 + 0.4g)), where g is the material's own grain. At C = 1 and g of 0, 0.5 and 1 it gives 0.68, 0.85 and 0.95. The existing 0.45 was right for a rough city-wide estimate, but it leaves a lawn grey-green. At night frost adds no light.

Car glass near the player is a separate transparent pane with opacity 0.245. Distant cars paint their glass as an opaque surface. To make both agree, let w be min(0.95, 0.9 × C × (0.8 + 0.4g)). For a near pane set opacity to 1 − 0.755 × (1 − w), and set its colour to (w × frost + (1 − w) × 0.245 × glass) / opacity. The result over the interior equals a plain mix of frost over the clear pane by w. Distant glass uses the same w. At w = 0.9 the opacity is 1 − 0.0755 = 0.9245. Dew on glass uses weight 0.35 × dew cover and grey (0.55, 0.60, 0.64), chosen as a light mist. Vehicles always have g = 0.5, because only the city wear signal replaces that default. The switch between models is at 43 m for parked cars, and sooner when 78 near cars are already drawn, but at 69 m for driven ones.

Dew cover is clamp(liquid mm / 0.15). On grass mix towards linear (0.62, 0.70, 0.66) by 0.12 × dew. On other surfaces apply a darkening of 0.15 × dew. All three values are chosen to stay quieter than rain.

Sparkle appears on grass in direct sun only. Divide the world into fixed 0.04 m cells. Hash each cell to a drop facet inside a 25° cone around up. Its brightness is 8 × dew × sun colour × smoothstep(0.9985, 0.9995, facet · half-vector), using the direction halfway between sun and eye. The lit share of facets is about (1 − 0.999) / (1 − cos 25°) = 0.001 / 0.0937 = 1.1 percent. When a pixel's ground footprint grows from 0.02 to 0.04 m, fade the points into their mean, 8 × 0.0107 = 0.085 times dew and sun colour, within the cone. Nothing in this formula uses time, so a still camera gives still points.

For the glow around the head's shadow add 0.25 × dew × sun colour × grass colour × exp(−(angle / 2.5°)²), measured from the point opposite the sun. The size and strength are chosen to be visible and easy to miss.

Add no meshes, scene draws or triangles. The field passes do count as draw calls in the [performance budget](performance-budget.md), at most two a frame against its caps for a new item of 32 calls on the laptop and 16 on the phone. The memory figures here are arithmetic, not measurements. The dose field uses 256 × 256 × 8 bytes × 3 levels × 3 receivers × 2 times = 9 MiB, and one spare copy during a rebuild makes 18 MiB. The 8 bytes are four half floats, which need the `EXT_color_buffer_float` extension, so use unshaded dose where it is missing. The height levels add 0.75 MiB. The total of 18.75 MiB is under the 32 MiB laptop cap. Loaded height tiles and their coarse copies also take ordinary memory and must be measured within the same cap. On the phone use 192 by 192 texels with the same texel sizes. That gives 5.0625 × 2 + 0.421875 = 10.55 MiB, under the 16 MiB cap.

A full rebuild is 3 × 3 × 2 = 18 fields. Split each into four tiles and draw at most two tiles per frame, so 72 tiles take 36 frames. Nothing here has been timed. Late in the morning one texel reads up to 30 × 24 = 720 heights, so the builder must time one tile on both budget devices first and use smaller tiles over more frames if it is too slow. At normal clock speed only the next field is needed every 10 minutes, and a stationary camera on a dry afternoon does no field work.

## Milestones

```json
[
  {
    "title": "White lawns and wet grass from the night's weather",
    "goal": "Compute overnight frost and dew for every surface class, bind it to the surface weather layer on lawns and paving, answer contact queries, and fall back safely to the existing dawn estimate."
  },
  {
    "title": "Frost that burns off where the sun has reached",
    "goal": "Free one texture sampler in the terrain and building materials without changing their images, bake the height tiles around the Arts Quad, build the sun-reach field at all three levels, and leave frost in the shape of building shadows through waits, reloads and camera travel."
  },
  {
    "title": "Frosted windshields, car roofs, building roofs and rails",
    "goal": "Apply each class to vehicles, roofs and slender metal, match near and distant glass, and clear cars that drive away."
  },
  {
    "title": "Sparkling dew and the whole of Waterloo and Kitchener",
    "goal": "Add dew glints and the shadow glow on grass, bake all 141 tiles, cover every exterior surface and the fast-travel flight, and meet the laptop and phone budgets."
  }
]
```

## Acceptance checks

These are instructions for a machine that can run the game. I have run none of them. I worked out expected amounts in a small script outside the project, using the formulas above, the ephemeris code and building footprints from the map. That script used 1-minute steps and flat ground at 5.6 m, so allow 0.02 mm on every amount unless a check says otherwise. Trees are included where a check says so.

The existing tools these checks need are `walk.go`, `walk.freeze`, `walk.step`, `walk.clockQA`, `walk.environmentQA` and the capture harness, all on localhost with `?qa`. Everything on `walk.frostQA` is new and arrives with the milestone named in Interfaces.

Use seed 17, a fixed camera with a 56° vertical field of view at 960 × 540, and `walk.clockQA.pin(t, 'Clear')`, where t is in epoch milliseconds. Set weather with `walk.environmentQA.replacePins('frost-check', {...})`. In a capture case use its `when`, `seed` and `environment-state` fixture instead. Replacing `Date.now` alone does not set the game clock. Pins vanish on reload, so apply them again after each one. Fixture **Frost** is 15 October 2026 with 3 °C, 92 percent humidity, cloud 0, wind [0, 0] and no precipitation. Fixture **Dew** is 15 July 2026 with 13.7 °C, 95.6 percent and the same clear, still sky. Leave the sun unpinned. Await `walk.frostQA.ready()` after every change. The player view **Q** is `walk.go(46.24, 44.16, 0.644, 0.19)`. The **wide** camera is at (46.24, 11.4864, 53.16) with yaw 0 and downward pitch 0.5. Both poses come from the surface weather spec.

1. Milestone 1, Frost at 07:00, views Q and wide. Record both stills. Probe an open horizontal face with E forced to 1. Grass must be 3 − 6 = −3 °C with 0.255 mm of frost and cover clamp(0.255 / 0.15) = 1. Paving must be 3 − 1.5 = 1.5 °C with 0.020 mm of liquid and no frost. The lawn must read white and the path dark, with a clear edge between them.

2. Milestone 1, Frost at 07:00, probe only. Change one input at a time from the fixture. With cloud 1, with wind [5, 0] and with E = 0, Ts must be 3 °C and both amounts zero. With wind [2.5, 0], Ts must be 3 − 6 × 0.5 = 0 °C. Pin `precipitation: 'rain'` together with `rateMmH: 1` and require zero frost after the next `walk.step`. The instant does not change under a clock pin, so this must follow the environment revision. When returning to `'none'`, pin the rate to 0 as well, since the environment rejects a dry sky with a rate. Restore the fixture and require 0.255 mm again. Set 15 January 2027 at 07:00, −10.3 °C and 85 percent, and expect 0.091 mm and cover 0.61. Then remove every pin and use the natural weather functions with cloud fixed at 0.04 in a unit test. Require the six amounts in the Weather history table within 0.02 mm.

3. Milestone 1, Frost at 07:00, view Q. Call `fault('hook')`. Require one logged error, every other feature still running, and an image identical to the build before this item. That image has no frost, because the old estimate is zero above 0 °C. To see the old estimate work, repeat the fault on 15 January 2027 at 07:30 with −10.3 °C, 100 percent humidity, no snow, no cloud and no wind. The sun is then at −4.4° in the east, `dawn` returns 1, and the image must again match the earlier build. Return to Frost, call `restart()` and require the first still again with no pixel different. Dispose the item and require zero remaining listeners, hooks and textures owned by it.

4. Milestone 2, Frost at 09:15, wide view and Q. The sun is at altitude 15.9° and azimuth 119°. Force E = 1 and the grass class. With crowns in full leaf, at lawn point (50, 10) expect a dose near 24 kJ/m² and 0.25 mm of frost, cover 1. At lawn point (40, 0) expect about 292 kJ/m², 0.01 mm of frost and 0.28 mm of liquid. At (65, 18), in the building's shadow all morning, expect no dose and 0.270 mm of frost. Allow 60 kJ/m² and 0.05 mm here, because terrain, eaves and 1 m texels move a shadow edge. In the wide still the white patch must lie on the north-west side of the Graduate House, away from the sun. Repeat at 10:30 and require no frost at any of the three points.

5. Milestone 2, Frost, wide view. Reach 09:15 three ways: by a pin from 07:00, by a page reload after which the harness applies the same pins and 09:15 again, and by pinning 11:00 and then 09:15. Freeze wind animation and actors. Require identical field bytes and images. Then pin the clock from 08:30 to 10:00 in 5-minute steps, giving 90 / 5 + 1 = 19 stills. At every probe frost must never increase by more than 0.01 mm after the point is first lit. The allowance is needed because shaded frost still grows from 0.283 to 0.289 mm until 09:00. No image may show a white patch that has moved without the shadow moving.

6. Milestone 2, Frost at 09:15, detail comparison. From Q, wide, and a camera at (0, 202, 50) looking straight down, compare automatic levels with a reference that uses 1 m texels. Milestone 2 must supply that reference as `mode(true, 'reference')`, a slow QA path that fills a 1024 m square at 1 m in tiles. Compare only pixels whose ground point lies in the square. Require at least 99 percent of pixels within 2 of 255 in every colour channel. Any pixel more than 6 apart must lie within one texel of the level drawn there, 1, 4 or 16 m on the ground, from an edge of the dose. The limits are chosen, since a coarse texel must move a shadow edge a little. Hold the clock pinned and move the wide camera 64 m east in steps of 8/60 m with `walk.step(1/60)`. The same limits apply on all 8 × 60 + 1 = 481 frames.

7. Milestone 3, Frost at 07:00. Use the player pose (255.994428, 7.439004, −245.41275), yaw −1.08041905 and pitch 0.18, which faces a parked white utility vehicle according to the vehicle spec. Add a wide camera 6 m higher and 9 m south. Probe a windshield and a side window with E forced to 1, which gives A of 0.80 and 0.40. Expect 3 − 7 × 0.80 = −2.6 °C with 0.237 mm of frost, and 0.2 °C with 0.095 mm of dew and no frost. At g = 0.5 and cover 1 the near pane's opacity must be 0.9245. The windshield and roof must be white and the interior must remain visible through the side windows. Require the numbers to update although the surface layer's own `commit()` does nothing here. Check that every near and distant model classes each pane as front, rear or side correctly.

8. Milestone 3, same place and time. Force the near and distant models of that car in turn from a camera 43 m away, the current switch distance for parked cars. `mode(true, 'near')` and `mode(true, 'distant')` must be built for this. Compare only pixels on glass covered by both models. The clear glass of the two models already differs, so first measure the mean difference d per channel with this item off. At w = 0.9 frost leaves 0.1 of it, and at full cover dew leaves 0.65. Allow a chosen 0.3 × d + 2 of 255 on the windshield and 0.7 × d + 2 on side windows. Then, on the detached car state, call `drive` for 0.3 m in 0 s and require zero glass frost and full body frost. After 300 s of driving expect a body share of 1 − 300 / 600 = 0.5, and zero at 600 s. Park it and require no return of frost at 08:00.

9. Milestone 3, Frost at 07:00, Engineering 7 pose (165.0124, 6.002, −371.311), yaw 1.4 and pitch 0.16, with the wide camera at (169.0124, 13.002, −366.311) and angles (0.59, 0.47). Probe with the metal class, an upward normal and E forced to 1 and expect 3 − 5 = −2 °C and 0.209 mm. Probe the bicycle pad beneath the glass shelter at (160.98249, −378.7517), without forcing E, and expect zero. An open building roof must have the same amount as grass, 0.255 mm at A = 1. Rail undersides must be visibly barer than their tops.

10. Milestone 4, Dew at 08:00, view Q, then two player views on the lawn, since Q itself stands on paving. The sun is at altitude 20.2° and azimuth 79°. Use `walk.go(40, 5, −1.379, 0.19)` to face it and `walk.go(40, 5, 1.763, 0.19)` to face away. No mapped building or tree blocks the sun at (40, 5) at 08:00. Probe there with E = 1 and expect a dose near 581 kJ/m², 0.26 mm of dew within 0.05 and dew cover 1. Hold the camera still for 60 frames with wind animation and actors frozen and require identical pixels. Facing the sun, points must change as the camera moves 0.1 m sideways. Facing away, a soft glow must surround the head's shadow only. At 09:30 the same probe must be dry.

11. Milestone 4, sparkle at a distance. In the sun-facing view, average the sparkle layer alone over the lawn between 5 and 10 m and between 30 and 40 m, at 16 camera positions spaced 0.05 m apart. Require the two means, corrected for dew and view angle, to agree within 10 percent. Across those positions no pixel beyond 30 m may change by more than 4 of 255. Both limits are chosen to catch shimmer.

12. Milestone 4, whole map. Milestone 4 delivers `tools/things/frost-and-dew/check.mjs`, which scans all 141 tiles. Run it. Require one height tile for each, two identical bakes, and valid results at every tile centre and corner. Fly the ordinary fast-travel route from the Arts Quad to central Kitchener at 07:30 and 09:15 in Frost, and require no empty level, seam or sudden change of frost. In the last tile at each edge of the map expect normal frost and no line where the field ends. Rooms and water must report zero.

13. Milestone 4, performance. At Q and the car pose, run Frost at 09:15 on both devices in the performance budget, at its own viewports of 1280 × 720 and 844 × 390, three times for 120 frames after readiness. Repeat while walking 32 m and during a skip from 03:00 to 09:15. Compare against the same build with this item off. The item may add at most 1 ms on the laptop and 2 ms on the phone at the 95th percentile. It must add no scene draws or triangles, at most 2 field draws per frame, 18.75 MiB on the laptop and 10.55 MiB on the phone. A full rebuild must finish within 36 field frames. Count active texture samplers in every changed material and require no more than 16. At 17:00, after the day factor reaches zero at 16:07:45, require zero field draws. The devices are a 2020 M1 MacBook Air and a Pixel 7. Results from the M4 Mac mini do not count.

## Out of scope

- Scraping, defrosters, block heaters and the effect of a frosted windshield on driving belong to `winter-vehicle-routines`.
- Slipping and grip belong to the ice and boardwalk items.
- Rain drops, interior fog on glass, breath, ground mist and steam from sunlit roofs belong to their own items.
- Footprints and tyre tracks through frost belong to the footprint item, which can read this item's cover.
- Frost ferns on house windows, icicles, hoar crystals with raised geometry and frost damage to plants are not included.
- This item does not change the forecast, the air temperature, the sun or the ordinary shadow map. It adds no gameplay need, warning or reward.
