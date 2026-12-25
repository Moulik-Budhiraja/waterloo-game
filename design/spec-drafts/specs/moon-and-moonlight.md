# Moon and moonlight

## Summary

The moon in the sky has the real size, phase, tilt and position for the date and place. It carries its familiar dark seas, rises dim and orange, and stands pale in a blue afternoon sky when it is really up. On full-moon nights it casts faint shadows. Over snow the same light bounces back up and the fields become easy to read without a lamp. A quarter moon gives far less light than a full one, and a thin crescent gives none that a walker could notice.

Two dependencies are already built. `sun-moon-ephemeris` supplies directions, distance and phase. `time-of-day-lighting` supplies one shared directional light, the switch from sun to moon and a place to plug in a moon reader. This item supplies the disc, that reader, the snow bounce and a small service for later items. The work adds no mesh, light or shadow map.

I could not run the game, a browser or Blender while writing this. Every number below comes from the code, the campus data or arithmetic in Node. Values marked "chosen" are my design decisions, each with its reason. They still need a look in the running game.

## References

- [NASA CGI Moon Kit](https://science.nasa.gov/svs/cgi-moon-kit), released 6 September 2019, colour map updated December 2025 and page updated 26 November 2026. It supplies the lunar colour map. The smallest 2025 map is `lroc_color_2k.jpg`, 2048 × 1024 pixels, in a cylindrical projection centred on longitude 0°. Credit Ernie Wright (USRA) and Noah Petro (NASA/GSFC). The page says the map is made for looks and not for science, which suits this use.
- [Krisciunas and Schaefer, A model of the brightness of moonlight](https://iopscience.iop.org/article/10.1086/132921/pdf), 1991. It gives the brightness of the moon against phase angle. I confirmed the equation through [this 2013 paper that reuses it](https://ar5iv.labs.arxiv.org/html/1304.7107).
- [Moonlight, Wikipedia](https://en.wikipedia.org/wiki/Moonlight), read 24 December 2026. A full moon gives about 0.05 to 0.3 lux, and up to 0.32 lux when closest. That is roughly 400,000 times less than sunlight.
- [Albedo, Wikipedia](https://en.wikipedia.org/wiki/Albedo), read 24 December 2026. Fresh snow reflects 0.80 of the light, green grass 0.25.
- [Moon times for Waterloo, December 2026](https://www.timeanddate.com/moon/canada/waterloo?month=12&year=2026), read December 2026. New moon is 8 December at 19:51, first quarter 17 December at 00:42 and full moon 23 December at 20:28, all in Eastern Standard Time. On 24 December the moon crosses the meridian at 73.3° and 356,666 km.
- [The Moon in the Afternoon](https://commons.wikimedia.org/wiki/File:The_Moon_in_the_Afternoon.jpg) by Flappy Pigeon, near St Austell, Cornwall, listed with the date 27 December 2020. Use it for the pale moon against blue sky. Its recorded clock time is 07:23, which does not match its title, so do not use it for timing.
- [A snowy landscape with trees and a full moon](https://unsplash.com/photos/a-snowy-landscape-with-trees-and-a-full-moon-jDVzoU86g8c) by Pascal Debrunner, Switzerland, published 25 February 2025. Use it for long tree shadows on snow under a blue night sky. Ignore its starburst, which comes from the lens, and its long-exposure brightness.
- [How Rockstar's night skies changed](https://gamerant.com/red-dead-redemption-2-night-sky-detail-realism-rockstar-games/) by Alice Vaughan Leon, 7 November 2021. It describes an oversized fixed moon in early Grand Theft Auto games, a natural lunar cycle in Grand Theft Auto V and moonlight that hides nearby stars in Red Dead Redemption 2. These are the game standard to match. I read the article and did not time any footage.
- [Lighting through the day](time-of-day-lighting.md) and [Sun and moon positions](sun-moon-ephemeris.md) are the finished dependency specs.

## Player experience

A walker crosses a snowy field north of the campus on the evening of 23 December. The full moon is about a third of the way up the eastern sky. It is a small bright disc with grey patches, not a huge lantern. The snow is pale blue and the edge of the field is easy to see. The walker's shadow stretches about two and a half metres to the west. The shadow stays readable but never black, because the sky still lights it.

The next evening the moon rises about an hour and a quarter later. It comes up dim and orange, then whitens as it climbs. Beside a street lamp its light is hard to notice. Away from the lamps it matters again.

On 18 December at half past two in the afternoon, a pale, bright-sided moon hangs low in the east. Its unlit part is simply blue sky. No dark circle surrounds it.

There is no prompt, meter, control or sound. The player looks up with the normal camera. That camera tilts up by at most 0.38 rad, or 21.8°. With its 55° vertical field the top of the picture is about 21.8 + 27.5 = 49.3° above the horizon. A moon higher than that is outside the ordinary view, and this item does not move the camera or lower the moon to show it. The player still sees its light and shadows.

Reduced motion changes nothing here, because the moon moves only with the clock. Phase is never given by colour alone, since the disc shows its shape.

## Behaviour and numbers

### Inputs and conventions

All directions are unit vectors in metres' axes: east, up, south. Colours are linear RGB. Take the sun and moon directions from the same `Air` uniforms that the sky uses, `toSun` and `toMoon`. Take `moonDistanceEarthRadii`, `latitude` and `localSiderealDeg` from `ctx.get<Ephemeris>('sun-moon-ephemeris').at(point, instant)`. `orbits.ts` already exports `lunarRadius(distance)` in degrees, so reuse it. Take visibility from `ctx.get('environment-state').at(point).visibilityM`. If a test pins `toMoon` or the sun, the pinned direction wins for position, phase and light together. Distance and tilt still come from the almanac.

Write S for the sun direction, M for the moon direction, R for the distance in Earth radii and e for the moon's elevation. smooth(a, b, x) is the usual clamped 3t² − 2t³ ramp.

- Phase angle α = acos(clamp(−S·M, −1, 1)), in degrees. It is 0° at full moon and 180° at new moon.
- Lit fraction F = (1 − S·M)/2.
- Angular radius ρ = asin(0.2723993/R). R runs from 54.9179 to 65.6153, so the diameter runs from 0.568° down to 0.476°.

The present disc uses a fixed radius of 0.0132 rad, which is 0.756°. At R = 60.2666 the true radius is 0.259°, so today's moon is 2.9 times too wide. Do not enlarge the new one for effect.

Position is airless, exactly like the drawn sun. Refraction would lift a rising moon by about half a degree, but buildings and trees hide the true horizon almost everywhere. Cut off any sky ray that hits the planet.

### Drawing the disc

Replace the moon lines in `firmament()` in `src/horizon.ts`. Keep one block that all three sky materials share: legacy, table and analytic. Run it after the legacy horizon mix, so that mix no longer washes out a low moon. Keep it inside the existing `isolateSky < .5` branch, because the sky recorder uses that switch to measure bare air.

Today's moon sits in the same `if(twilight>.03&&r.y>.007)` branch as the stars. It is also multiplied by `twilight` and by `vis`, a ramp from 0 to 1 between ray heights 0.005 and 0.202. Remove all four from the moon and keep them for the stars. Leaving `vis` in would dim a moon at 5.5° a second time, on top of T.

For each sky ray r, take the offset from M in a frame with lunar north up, and divide by the drawn radius to get (x, y) with d = hypot(x, y). The surface normal facing the viewer is n = x·right + y·north − M·√(1 − d²).

1. **Smallest size.** Let p be the angular size of one pixel, from screen derivatives taken outside any branch. The drawn radius is ρ′ = max(ρ, p). Multiply the brightness by (ρ/ρ′)². This keeps the total light the same and stops the moon from flickering in small reflections. At 960 × 540 with a 56° field, one pixel at the centre is 1/507.8 = 0.00197 rad and ρ is about 0.0049 rad, so the rule does nothing. On a 128-pixel cube face, p is about 1.5708/128 = 0.0123 rad and the factor is (0.0049/0.0123)² = 0.16.
2. **Edge.** Coverage A falls smoothly from 1 to 0 over one pixel, centred on ρ′.
3. **Phase shading.** Let μ₀ = max(0, n·S) and μ = max(0.001, −n·M). The shading L is min(1.25, 2μ₀/(μ₀ + μ)). At full moon μ₀ and μ are equal, so L is 1 across the disc. That gives the flat look of a real full moon and not a shaded ball. The limit of 1.25 is chosen so that a crescent's rim does not turn into a white wire. Soften the shadow line over one pixel, never less than 0.02 in μ₀ (chosen, to hide stair steps at small sizes).
4. **Surface.** Multiply by the albedo map a, scaled so that its average over the disc is 1. Sample it at (0.5 + x/2, 0.5 + y/2) with mipmaps.
5. **Brightness.** Let P(α) = 10^(−0.4(0.026α + 4 × 10⁻⁹α⁴)). The disc level is B = (0.20 + 0.20·twilight) × √(P/max(F, 0.001)). `twilight` is the existing uniform: 0 by day and 1 at night. Both 0.20 values are chosen. By day they give a pale moon. At night exposure can raise the picture by up to 2^1.5 = 2.83, and 0.40 × 2.83 = 1.13 stays under the bloom threshold of 1.25, so the dark seas remain visible. The square root is chosen because the true range from full to crescent is too wide for a screen.
6. **Air.** T = `sunlight(h, M.up, aerosol(visibility))` divided by the clear zenith value (0.8607, 0.8089, 0.6919) and limited to 1, computed on the CPU once for each view that binds the sky (see Interfaces). The divisor is always the value for 30,000 m visibility at height 0. If it changed with the weather, fog would cancel out and the moon would shine through it. h is the height of the viewer, never below 0. Multiply the disc by T. This makes a rising moon dim and orange in every sky material.
7. **Dark side.** By day add nothing. At night add earthshine of 0.012 × twilight × (1 − F) × a × T (chosen, just visible against the darkest sky near new moon). It disappears at full moon.
8. **Cloud.** Multiply everything by C = (1 − clamp(density, 0, 1)) × (1 − blanket). `blanket` is the existing smoothstep(0.48, 1, cloudiness) that the sun disc already uses. It is needed because `density` at cloud 1 can be as low as 0.68, which alone would leave 32% of the moon showing. The clamp matters too, because `density` can go above 1 and would subtract light. When a sky layer named `clouds` is registered, `density` is forced to 0, and that layer's owner must then supply the cover in front of the moon.
9. **Stars.** Multiply the star term by 1 − A, including behind the unlit part, so that no star shines through the moon. A pixel that held a star therefore becomes darker than the sky without a moon. Comparisons with a moonless sky must switch the star term off in both pictures.

Add a small glow around the disc: 0.02 × B/0.40 × F × T × C × exp(−(θ − ρ)/0.0087), outside the disc and only up to 0.052 rad (3°) from its centre. Fade it to exactly 0 between 2° and 3°. The strength and the half-degree width are chosen to suggest glare without lifting the whole sky. Multiply it by `twilight`, so there is none by day.

| Case, field F | α | F | P(α) | T relative to zenith | Average lit colour at a = 1, L = 1 |
| --- | --- | --- | --- | --- | --- |
| Full, 23 December 20:00, e 35.16° | 3.49° | 0.9991 | 0.9199 | 0.896, 0.856, 0.763 | 0.344, 0.329, 0.293 |
| Rising, 24 December 18:15, e 5.53° | 13.89° | 0.9854 | 0.7169 | 0.260, 0.155, 0.042 | 0.089, 0.053, 0.014 |
| First quarter, 17 December 20:00, e 48.35° | 80.97° | 0.5785 | 0.1228 | 0.951, 0.931, 0.883 | 0.175, 0.172, 0.163 |
| Crescent, 12 December 18:15, e 13.28° | 137.99° | 0.1285 | 0.0097 | 0.608, 0.496, 0.297 | 0.067, 0.054, 0.033 |
| Afternoon, 18 December 14:30, e 17.84° | 70.78° | 0.6646 | 0.1674 | 0.714, 0.622, 0.439 | 0.072, 0.062, 0.044 |

The table uses clear air with 30,000 m visibility, for which `aerosol` returns 0.0000863. The full row is 0.40 × 0.960 × T. The afternoon row is 0.20 × 0.502 × T, added to the blue sky.

The table is the level B × T before shading. The average over a whole disc is lower, because L is not exactly 1 and the dark part adds almost nothing. With a = 1, the disc averages of L are 0.996 for the full row, 0.956 rising, 0.430 at first quarter, 0.084 for the crescent and 0.512 in the afternoon. The measured averages in the checks include this factor.

### Tilt of the face

The seas must sit at the right angle, and that angle turns through the night. Approximate the moon's north axis by the north pole of the ecliptic, at right ascension 270° and declination δ = 66.56°. The real axis stays within 1.54° of it. That error moves a point on the rim by 0.03 of the radius, or 0.14 pixel on a 10-pixel disc. With latitude φ and H = local sidereal time − 270°:

- east = −cos δ · sin H
- up = sin φ · sin δ + cos φ · cos δ · cos H
- south = sin φ · cos δ · cos H − cos φ · sin δ

Remove the part along M and normalise. If what remains is shorter than 0.001, use the up axis, then the east axis. The right-hand axis is chosen so that Mare Crisium, on the moon's east side, appears to the right when north is up and the viewer is in Waterloo. Ignore the small monthly wobble of the face (chosen, because it shifts the centre of the disc by less than one pixel at ordinary sizes).

At field F the lunar north pole sits 55.2° anticlockwise from the top at 20:00 on 23 December, 42.7° clockwise at 20:00 on 17 December and 3.7° anticlockwise at 00:30 on 24 December. The direction to the sun, which the bright limb faces, is 132.2° clockwise from the top on 17 December and 64.4° clockwise at 14:30 on 18 December.

### Moonlight

Register one reader with `bindMoon('moon-and-moonlight', reader)`. Its input carries the point, instant, directions, phase, cloud and snow depth, but no visibility, so the reader asks the environment for that at the input point. The reader returns

beam = 0.266 × tint × P(α) × (60.2666/R)² × T × smooth(0, 0.05, M.up) × (1 − cloud²)

The factor 0.266 and the tint (0.328, 0.497, 0.823) are the ones already in the game, so a high full moon keeps the brightness that was tuned before. The distance factor runs from 0.84 to 1.20. Return exactly zero when M.up is 0 or less. To avoid drawing a shadow map for light nobody can see, multiply the result by smooth(0.002, 0.004, largest channel). Those two limits are chosen: 0.004 is about 2% of the 0.18 night sky light.

`time-of-day-lighting` then multiplies by its own dark ramp, which is 0 until the sun is 6° below the horizon and 1 from 12°. Do not apply it twice. The moon therefore gives no ground light by day or at dusk.

| Case, field F | Beam after the dark ramp | Present strongest channel | New strongest channel |
| --- | --- | --- | --- |
| Full, 23 December 20:00 | 0.0851, 0.1233, 0.1820 | 0.2658 × 0.823 = 0.2188 | 0.1820 |
| Full and high, 24 December 00:30 | 0.0941, 0.1422, 0.2339 | 0.2656 × 0.823 = 0.2186 | 0.2339 |
| Low summer full moon, 30 June 01:00 EDT, e 18.24° | 0.0504, 0.0668, 0.0789 | 0.2278 × 0.823 = 0.1875 | 0.0789 |
| First quarter, 17 December 20:00 | 0.0104, 0.0154, 0.0243 | 0.1539 × 0.823 = 0.1267 | 0.0243 |
| Rising, 24 December 18:15 | 0.0189, 0.0171, 0.0077 | 0.0366 × 0.823 = 0.0301 | 0.0189 |
| Crescent, 12 December 18:15 | 0, 0, 0 | 0.0202 × 0.823 = 0.0166 | 0 |

The quarter-moon row shows the main fault being fixed. The present rule uses the lit fraction, so half a disc gives half the light. The real moon gives about a tenth to an eighth.

At the extremes P(0°) = 1, P(90°) = 0.091 and P(180°) = 0.00028. All are finite and none is negative. With cloud 1 the beam is exactly 0.

### Snow under the moon

Snow brightens a moonlit field in two ways. The white coat reflects the beam directly, which the present snow material already does. The coat also throws light back up under eaves, chins, branches and walls.

The lighting owner already does part of this for skylight. With s = 1 it raises the ground strength G by half, from 0.07 to 0.105 at night, and shifts its tint toward (0.83, 0.91, 1). At night `groundRGB` therefore goes from (0.0392, 0.0434, 0.0700) to (0.0872, 0.0956, 0.1050) without any moon. Leave that alone. It does not know about the moon, so add the moon's own bounce to `groundRGB`:

bounce = beam × max(0, M.up) × (0.19 + 0.41s), where s = min(1, snow depth/0.05 m)

The numbers are 0.75 × 0.25 = 0.19 for grass and 0.75 × 0.80 = 0.60 for snow. The factor 0.75 is chosen because walls and trees cover part of the ground around a walker. For the full-moon row with 0.05 m of snow the bounce is (0.0294, 0.0426, 0.0629), and over grass it is (0.0093, 0.0135, 0.0199).

For that same moment the flat snow in the open receives sky light 0.18 × (0.31, 0.48, 1) = (0.0558, 0.0864, 0.1800), plus the beam times M.up 0.5759 = (0.0490, 0.0710, 0.1048). A surface facing straight up receives none of the ground colour, so the bounce does not enter. The lit-to-shaded ratio is (1.88, 1.82, 1.58). Shadows on the snow are therefore clear but soft in contrast.

### Shadows

Use the existing directional light and its shadow map unchanged. A 1.80 m walker at 20:00 on 23 December casts a shadow of 1.80/tan 35.16° = 2.56 m on level ground. Its tip lies 2.54 m west and 0.24 m south of the feet.

The real half-shadow is the moon's width times the distance the shadow travels. For the top of the walker that is 0.00984 × 1.80/0.5759 = 0.031 m. The desktop shadow texel is 84/3072 = 0.027 m and the phone texel is 56/1536 = 0.036 m, so the filter already in use gives a believable edge for people. A 20 m wall should have an edge 0.34 m wide, which this filter cannot give. `sun-shadows` owns that wider edge. Do not add a second filter.

### Water

`src/park-water.ts` draws a moon glint on Silver Lake and the small pool below its weir, the only water that uses this shader. The glint has a phase factor of ½ − ½cos(2π·phase) and a factor of 1 − cloud. Add a shared uniform `moonPower` on `Air`, equal to the strongest channel of the beam before the dark ramp divided by 0.2189 and limited to 1.25. Its default is −1. While it is negative the shader uses the two old factors, exactly as today. When it is 0 or more it replaces both, since it already includes cloud. A plain number cannot "restore the old formula" on stop, because the phase keeps changing, so the negative value is what makes stopping safe. At the full-moon case the value is 0.83. At the quarter it is 0.11. `water-surface-weather` keeps the width and exponent of the glint.

## States and edge cases

- **Moon below the horizon.** No disc, glow, beam, bounce or glint. The existing dark-night light remains.
- **Moonrise and moonset.** The disc is cut by the ground, buildings and trees in front of it. T and smooth(0, 0.05, M.up) both fall to zero, so the beam never jumps.
- **Sun and moon together.** The disc shows whenever the moon is up. Ground light stays with the sun until the lighting owner hands over, while both beams are zero.
- **New moon.** At 22:00 on 8 December, F is 0.0019 and the moon is at −58.66°. Nothing is drawn. If a pinned moon lies in front of the sun by day, its dark face adds nothing and the sun remains as drawn today.
- **Overcast.** Cloud 1 hides disc, glow and beam, because `blanket` is then 1. Up to cloud 0.48 `blanket` is 0. At partial cloud the moving cloud layer covers and uncovers the disc, while the ground light uses the average cloud amount. `cloud-shadows` may later vary it by place.
- **Rain and snowfall.** They follow their cloud and visibility values. Low visibility lowers T and dims the disc.
- **Storm flash.** The flash is added by its present owners, and is off under reduced motion. It does not change the moon.
- **Indoors.** Windows show the real sky and therefore the moon. Walls, floors and opaque doors hide it. Glass treats it like the rest of the sky. No patch of moonlight is drawn on an indoor floor.
- **Close to street lamps.** Lamps are added as now. Moonlight is never turned down near them.
- **Moving far.** Travel to Kitchener asks for a new distance and tilt at the new place. The change in R over the map is too small to see.
- **Time jumps.** A set clock, a new date or a fast-forward gives the new moon in the next update with no fade. Running time forward or backward gives the same picture for the same instant.
- **Late or missing texture.** Draw an even grey disc, a = 1, with the correct shape and light until the map is ready. Try once more after 5 seconds (chosen, to survive one dropped request), then keep the grey disc for the session and warn once. `setup` must start the load without waiting for it and must catch its failure. An error thrown or rejected from any feature's `setup` stops every feature and the map, not only the moon.
- **Bad input.** The almanac covers 43° to 44° N and 80° to 81° W and throws outside it. There, use R = 60.2666 and the up axis. If visibility is not finite, use the last good value, or 30,000 m if there is none. S and M are already checked by the environment and lighting owners before the reader runs. The reader catches its own errors, returns the fallback and warns once for each kind of fault. It must not throw. A throw makes the lighting owner report `invalid`, use its temporary beam and warn again at every new environment revision.
- **Lost graphics context.** three.js uploads the texture again from its pixels in memory, so keep them. Uniform values live in memory too, so only refresh them from the current instant. The lighting owner suspends itself but keeps the bound reader. Do not call `bindMoon` again after a restore, because a second binding throws `RangeError`, and any lighting call made while it is suspended throws `AbortError`. A load that began before the loss carries a generation number and is dropped if a stop has happened since.
- **Stop and restart.** Stop may be called twice. It releases the reader, the texture and the service, sets `moonPower` to −1 and switches the shader block to the old moon, whose code stays in `firmament()` behind a uniform. A restart leaves exactly one reader. In the shipped game a stopped feature is not started again until reload, so restart exists only for tests and tools.
- **Saving.** Nothing is saved. After a reload the moon follows the clock.

When rules conflict, use this order: context and lifecycle safety, then test pins, then the horizon, then cloud, then phase and distance.

## Interfaces

### Files

- `src/things/moon-and-moonlight/model.ts` holds pure functions for phase, radius, axis, transmission, beam and bounce. It must not import `three`, so that Node tests can load it directly.
- `src/things/moon-and-moonlight/shader.ts` exports the shared disc code. `thing.ts` binds everything and lists `game-clock`, `environment-state`, `sun-moon-ephemeris`, `sky-and-atmosphere` and `time-of-day-lighting` as required. It also registers the capture token `moon-and-moonlight/applied`, which does not exist today.
- `tools/things/moon-and-moonlight/albedo.mjs` builds the texture and `check.mjs` runs the numbered checks. The texture and its credit file go in `public/assets/things/moon-and-moonlight/`.
- `tests/moon-and-moonlight.test.mjs` is the focused test.

### Service

None of this exists yet. Milestone 1 delivers `current()`, `subscribe`, the capture token and the test adapter described under Acceptance checks. Milestone 2 adds the beam and bounce fields. Milestone 3 adds `at`, `face` and `bindEclipse`.

`ctx.get<Moon>('moon-and-moonlight')` offers:

- `current()` returns an immutable reading with revision, instant, point, direction, radiusRad, northAxis, phaseAngleDeg, illuminated, distanceEarthRadii, transmissionRGB, beamRGB, bounceRGB, power and `texture` state (`loading`, `ready` or `plain`).
- `at(point)` returns the same reading for the current instant at another place. It changes nothing and does not notify anyone.
- `subscribe(owner, fn)` calls back once for each changed reading and returns a disposer that can be called twice. A listener that throws is caught and reported, and the others still run. Listeners run one after another inside the lighting update, so they must only store values.
- `face()` returns the albedo texture and its layout for a telescope view. The caller must not dispose of it.
- `bindEclipse(owner, reader)` accepts one reader for eclipse shade. The reader returns null, or the offset of Earth's shadow centre in moon radii, the inner and outer shadow radii in moon radii, an RGB tint for the inner shadow and a beam factor from 0 to 1. With null, results must be identical to having no reader. Invalid values count as null with one warning.

After stop, every call throws `AbortError`. A duplicate owner throws `RangeError`.

### Changes to shared code

- **`src/horizon.ts`.** Add uniforms for radius, north axis, transmission, disc level, albedo map, texture-ready flag, a flag that selects the new or old moon, eclipse values and `moonPower` to `Air`. Create them as fields when `Air` is constructed and list them in its `uniforms` getter. The other sky materials and the lake copy the uniform objects once, when they are built, so an object added later never reaches them. After that change only `.value`. Keep `toMoon` and `moonPhase`, because the old moon, the old glint and `tools/things/sun-moon-ephemeris/live.mjs` read them.
- **`src/things/sky-and-atmosphere/renderer.ts`.** Its `bind()` runs each time a view prepares the sky, including cube faces and flight, and writes the directions for that view's position. Add two optional fields on `Air`: `moonView(frame)`, called there so that radius, axis, T and disc level belong to the same view, and `moonRevision`, appended to `air.reflectionKey`. The key already changes with the sun, moon, phase, cloud and air. The revision adds what it lacks: the texture becoming ready, stop, and eclipse shade. `src/motors.ts` and `src/park-water.ts` then refresh their reflections. In `original` mode `bind()` returns early with an empty key, so there the values from the last main update stay in use. This item loads after the sky, so both fields start empty. Do not use `registerLayer` for the glow. It would force the slow sky table for a very small effect.
- **`src/things/time-of-day-lighting/index.ts`.** Allow a moon reader to return either the present RGB triple or `{beam, ground}`. Validate both triples in the same way and require both to be zero when the moon is down. Multiply both by the existing dark ramp and add the ground part to `groundRGB`. Leave K, G and D as they are. A plain triple must give exactly today's result. This item makes that change in milestone 2, in the same commit as the reader. Today's code accepts only a triple. An object would make it report `invalid`, so the reader and this change cannot be shipped apart.
- **`src/things/time-of-day-lighting/binding.ts`.** Include `groundRGB` in the comparison that decides whether a sample changed.
- **`src/park-water.ts`.** Replace the phase and cloud factors as described above.
- **`src/atmosphere.ts`.** Leave its old moonlight branch for scenes without the lighting service.

The reader may call the ephemeris and the environment, but never the lighting service, which rejects nested queries. It must be a pure calculation. The lighting owner runs it for the main sample, and also for flight, for exposure of other views and for every `at(point)` call. If it wrote uniforms or published a reading, a question about Kitchener would change the picture at the player's feet. Publish the main reading and `moonPower` from a lighting subscription instead. The lighting owner refuses a subscription under the name that already holds the moon binding, so subscribe as `moon-and-moonlight/reading`.

Cache T by elevation rounded to 0.01°, viewer height rounded to 1 m and visibility, holding at most 64 entries. The flight view calls the same reader through its own sample, and `moonView` covers its disc.

`light-pollution-skyglow` plans a `bindSkyGlow` hook in the same lighting files. The two additions are independent sums. Whichever lands second keeps both.

### Tests and tools to update

- `tools/things/time-of-day-lighting/grade.mjs` line 18 requires `providers.lunar` to be `temporary`, and a later line expects a light power of 0.13584. Accept `bound` and compare with this item's model. Its `sweep` (lines 71 to 90) calls `resolveLighting` without a reader and stays valid.
- `expected()` and `verify()` in `tools/things/time-of-day-lighting/reference.mjs` compute the old moon strength, moon colour and ground colour. `grade.mjs`, `coverage.mjs` and `flight.mjs` in that folder all use them, so all three fail until `reference.mjs` knows the new model. `lifecycle.mjs` there builds its own host without this item and is unaffected.
- `tests/time-of-day-lighting.test.mjs` runs detached and must pass unchanged. Add cases for the two reader shapes.
- Run `tests/sky-and-atmosphere.test.mjs`, `tests/sky-air-surfaces.test.mjs`, `tests/exposure-and-tonemapping.test.mjs`, `tests/environment-state.test.mjs`, `tests/weather.test.mjs` and `tests/sun-moon-ephemeris.test.mjs`.

### Later items

`stars-and-night-sky` replaces the star term and must multiply its stars by 1 − A. `aurora-and-rare-sky-events` supplies eclipse dates through `bindEclipse`. `sun-shadows` reads the weighted beam from the lighting sample as it does for the sun. `hobby-stargazing` and `event-observatory-open-house` read `face()` and `current()`. None of them is needed for this item to work. Today only `sun-shadows`, `cloud-shadows`, `water-surface-weather` and `interior-daylight` among the later items named here have specs, and none of those is built. The first two work from the already weighted `moonRGB`, which this item changes only in value.

## Coverage

The same moon and light apply to the whole outdoor world: all 141 terrain tiles listed in `public/assets/campus.json`, the Kitchener travel area, any tiles added later, and every exterior seen through glass. There is no list of moonlit places and no local override. The rule is that every surface using the shared directional light receives moonlight, and every view that draws the sky dome shows the disc.

Check these paths, since each draws the sky or the light differently:

- the legacy, table and analytic sky materials
- the player camera, the flight view and a camera inside a building
- the vehicle and water reflections that use `reflectionKey`
- desktop and phone shadow sizes
- snow depths 0, 0.025 and 0.05 m
- all four seasons, all eight named phases and the closest and farthest moon

The observatory telescope in `src/eng-observatory.ts` keeps its own fixed picture of the moon, one of three targets on its monitor. The later observatory items own that change.

## Art direction

**Silhouette.** The moon is a clean circle with a phase shape. It has no outline, face, rays or lens flare. At 1920 × 1080 with a 56° field it is about 10 pixels wide, and at 960 × 540 about 5. That is small, and it is right.

**Surface.** Mare Imbrium, Serenitatis, Tranquillitatis and Crisium should be recognisable in a magnified view. At normal size they read as two or three soft grey patches. Keep the map almost neutral. The orange of moonrise comes only from the air.

**Texture.** Reproject the near side of `lroc_color_2k.jpg` to a 256 × 256 orthographic image with north up. For a point (x, y) on the disc, latitude is asin(y) and longitude is atan2(x, √(1 − x² − y²)). Extend the rim outward by 8 pixels so that mipmaps stay clean. Convert to linear grey, divide by the disc average, and limit the result to 0.45 to 1.5 (chosen, to keep the seas visible without black holes). Limiting moves the average, so repeat the division and the limit until the disc average is within 0.001 of 1. Store the value divided by 1.5 and multiply it back in the shader. `@napi-rs/canvas`, already a development dependency, can read the JPEG. The source has 2048/360 = 5.7 pixels per degree. At the centre of the disc the new image needs 128 × π/180 = 2.2 pixels per degree, so the source is sharp enough.

**Format and budget.** The game has no KTX2 loader or UASTC transcoder. The material library reads its own fixed BC7 files and unpacks them in script elsewhere. A single grey channel needs neither. Ship the 256 × 256 image as raw bytes, 65,536 of them, load it with `fetch` and check its length and SHA-256 hash as `src/things/material-library/resources.ts` does. Upload it as a one-channel 8-bit `DataTexture` (`RedFormat`) with no colour conversion, linear mipmap filtering and generated mipmaps. That uses 1 byte per pixel on every device, so 256 × 256 × 4/3 = 87,381 bytes, or 0.083 MB. The download is at most 96 KB with the credit file (chosen, to be no larger than a small interface image). There is one moon, so the worst case is one texture. Added triangles are 0, added draw calls are 0 and added lights are 0.

**Moonlight.** It is cool, low and directional. Compare it with the approved Ring Road scene in the time-of-day-lighting spec, whose asphalt, line paint and lamp posts must stay readable. Do not tint the night blue beyond the existing beam tint. Shadows keep sky light in them.

**Detail with distance.** The moon has no reduced model. Only mipmaps and the smallest-size rule change with resolution, and they apply at every quality level alike.

**Avoid.** Do not add a giant moon, a grey circle in a day sky, a white disc with no seas, a black shadow side cut out of a bright sky, a halo that lights half the sky, or snow that glows by itself.

## Milestones

```json
[
  {
    "title": "A true moon disc by night and by day",
    "goal": "Build the lunar texture and replace the old disc in all three sky materials. Show the real size, phase, tilt, air colour, earthshine and pale daytime moon, with stars hidden behind it and a safe grey disc while the texture loads. Add the current reading, the capture token and the moonQA test adapter."
  },
  {
    "title": "Moonlight, shadows and bright snow",
    "goal": "Bind the moon reader so beam strength follows phase, distance, air and cloud. Add the snow bounce through the extended reader, correct the water glint and update the lighting graders that expected the temporary moon."
  },
  {
    "title": "Every place, view and recovery",
    "goal": "Finish coverage of all tiles, Kitchener, flight, interiors and reflections. Complete the service with readings at any place, the eclipse hook and telescope access, then prove restart, context loss, equal detail and the performance budget across the whole map."
  }
]
```

## Acceptance checks

None of these checks has been run in the game. The expected values were worked out in Node from `orbits.ts` and `optics.ts` and from the equations above.

**Common setup.** Use the capture harness on loopback with `?qa`, headless Chrome with Metal, 960 × 540 pixels, ratio 1, en-CA, America/Toronto, reduced motion, seed 17 and the default avatar. Freeze people and traffic. Set the start time with the case field `when`, a local time with its offset such as `2026-12-23T20:00:00-05:00`, and set `seed` to 17. For each later moment follow `snap()` in `tools/things/time-of-day-lighting/check.mjs`. That is `capture.prepare` with `game-clock` and `environment-state` fixtures, then `walk.clockQA.pin(instant, sky)`, `walk.update(0, true)`, `capture.ready(wait)` and `__take.drain()`. Replacing `Date.now` does not move the game clock. Pin Clear, cloud 0, visibility 30,000 m, no wind, no wetness and snow depth 0 unless a check says otherwise. Wait for `environment-state/published`, `time-of-day-lighting/applied` and `moon-and-moonlight/applied`. Milestone 1 adds the last one. It resolves when the texture is `ready` or `plain` and the reading matches the clock. December times are UTC−5.

**Tools.** `skyQA` exists today. Its `mode()` picks the sky material (`original` is the legacy one, `automatic` the table and `analytic` the analytic one), and its `audit.target(w, h)` makes a floating-point target. Milestone 1 adds a small adapter, `walk.moonQA`, present only with `?qa`. It can hide the moon, switch the stars off, stop and start the item, hold or fail the texture request, and feed bad values to the reader. The harness replaces `setTimeout` and `performance.now`, so move its timers with `__take.advance` and take real timings from saved clocks, as `check.mjs` and `live.mjs` in the lighting folder do.

**Places.** Field F is (−1341.5, −721) m east and south. In `campus.json` it lies in a 120,263 m² grass area. The nearest listed tree is 182 m away, the nearest prop 186 m, the nearest building wall 318 m and the nearest footpath 18 m. Quad Q is (46.24, 44.16) m, ground 5.4864 m. Take the ground height at F from the game's ground query and record it.

**Cameras.** Yaw 0 looks north, and yaw −A looks toward compass bearing A. Positive pitch looks down. The player camera C uses the stated yaw and pitch −0.38, its highest tilt. The wide camera W is 12 m above the ground with a 56° field. W is an ordinary fixed harness camera. The lens Z is a detached 5° view centred on the moon, 540 pixels high, drawn to a floating-point target before exposure. The harness fixes its cameras at 56°, so make Z from a clone of `skyQA.camera` with `fov` set to 5, and draw it after `walk.update`. In Z one radian is 270/tan 2.5° = 6,184 pixels.

1. Milestone 1, player view. Stand at F on 23 December 2026 at 20:00 with yaw −1.4765. The moon must be at elevation 35.16° and bearing 84.60°, within 0.05°. In C it appears 35.16 − 21.8 = 13.4° above the aim line, inside the upper half of the picture, allowing for the small aim offset of the following camera. With the 55° player lens one radian is 270/tan 27.5° = 519 pixels at the centre. It must be a round disc about 0.00984 × 519 = 5.1 pixels wide, with uneven grey and no blank white. No star may show inside it.

2. Milestone 1, measured disc. Draw Z at the same moment. The disc must be 0.00984 × 6,184 = 60.8 pixels wide, within 1.5 pixels. With stars off, its average colour above the sky drawn without a moon must be (0.344, 0.329, 0.293) × 0.996 = (0.343, 0.327, 0.292), within 5%. Lunar north must point 55.2° anticlockwise from the top, within 2°, found by matching the source map. Mare Crisium must be on the side clockwise from north.

3. Milestone 1, phases. Draw Z at F on 17 December at 20:00 and on 12 December at 18:15. The lit share of the disc area must be 0.579 and 0.129, each within 0.03. The bright limb must face 132.2° clockwise from the top both times, within 2°. On 12 December the dark side must be faintly visible, at most 0.012 × 0.871 × 0.608 × 1.5 = 0.0095 above the sky in red, and must hide stars.

4. Milestone 1, wide daytime view. Use W at F on 18 December at 14:30 with yaw −1.6407 and pitch −0.17. The moon must be at 17.84° and bearing 94.01°, with the sun at 16.67°. It must look pale, with its bright side toward the upper right at 64.4° clockwise. In Z, every pixel more than 2 pixels into the dark side must equal the sky drawn without a moon within 0.001. `twilight` is 0 at this hour, so no stars are drawn in either picture. Compare the look with the Cornwall photograph.

5. Milestone 1, edge case. At F on 24 December, step from 17:20 to 18:45 in one-minute steps using Z. The computed moonrise is 17:31 at the quad. That time includes refraction, so the airless drawn disc clears a level horizon about five minutes later. The disc must appear without a jump, dim and orange first. At 18:15 its average must be (0.089, 0.053, 0.014) × 0.956 = (0.085, 0.051, 0.0133) above the sky, within 5%. Then set cloud to 1 and require no disc or glow. Repeat at cloud 0.45 with stars off in both pictures and require no pixel darker than the same sky without a moon. In a fresh page, make the texture request fail with `page.route`. Require the map to start normally and show the plain grey disc with the same outline. Advance the harness clock by 5 seconds and require exactly one more request, one warning and `texture` equal to `plain`.

6. Milestone 1, all sky materials. Repeat check 2 in the `skyQA` modes `original`, `automatic` and `analytic`, and confirm from its report which material was drawn. After subtracting each one's own sky, the three discs must agree within 0.002 per channel. Draw a 128-pixel cube face toward the moon at 10 headings, 0.1° apart. The summed light must vary by at most 10%.

7. Milestone 2, player view on snow. Stand at F on 23 December at 20:00 with snow depth 0.05 m and yaw 0. The beam reported by the lighting service must be (0.0851, 0.1233, 0.1820), within 0.001. The walker's shadow on level ground must reach 2.56 m, with its tip 2.54 m west and 0.24 m south. Allow 0.06 m plus the correction for the measured ground slope. The edge must look soft, and the shaded snow must remain visible. Before exposure, on equal level snow, the lit-to-shaded ratio must be (1.88, 1.82, 1.58) within 8%. Take both samples from a floating-point target, at least 0.5 m from the walker, where contact shading does not darken the snow, and subtract the haze between camera and ground. The same two points drawn with the walker hidden must match each other within 2%, which shows that the ground there is even.

8. Milestone 2, wide view. Use W at F facing yaw −1.4765 and pitch 0.10 with snow depths 0 and 0.05 m. `groundRGB` must rise above the unbound value at the same snow depth, which is (0.0392, 0.0434, 0.0700) bare and (0.0872, 0.0956, 0.1050) with snow, by (0.0093, 0.0135, 0.0199) and (0.0294, 0.0426, 0.0629), within 0.0005. With snow, the field must read as a pale surface to its far edge, clearly brighter than the bare grass. Compare the shadows and colour with the Swiss photograph.

9. Milestone 2, phase and cloud edge cases. At F with snow depth 0, read the beam on 17 December at 20:00, 12 December at 18:15 and 8 December at 22:00. Expect (0.0104, 0.0154, 0.0243), zero and zero, within 0.0005. On 23 December at 20:00 set cloud to 0.5. The beam must be 1 − 0.25 = 0.75 of the clear value, or (0.0638, 0.0925, 0.1365). At cloud 1 it must be exactly zero. At 14:30 on 18 December the moon beam must be zero while the disc is visible. On 18 December the sun lights the ground, so its own shadows continue. At each of the zero-beam night moments the shadow map must not redraw. The lighting owner already guarantees this, apart from the first draw that creates the map.

10. Milestone 2, continuity. In the Node test, sweep moon elevation from −2° to 90° in 0.01° steps for α from 0° to 180° in 5° steps, with R at 54.9179 and 65.6153 and visibility at 150 and 30,000 m. Every result must be finite and nonnegative, zero at or below the horizon, and no channel may change by more than 0.002 between steps. My own sweep of the full-moon formula in clear air found a largest step of 0.0007. At 150 m visibility the beam must be zero at every elevation. A reader that returns a plain triple must give a lighting sample identical to today's code path.

11. Milestone 2, player view on the quad. Stand at Q on 23 December at 20:00 with yaw 0.644 and pitch 0.19, then draw the quad's wide camera at (46.24, 11.4864, 53.16) with yaw 0 and pitch 0.5. Before exposure, the light added by the lamps alone must be identical to a build without this item. Measure it as the frame with lamps minus the frame without them. Tree or building shadows from the moon must fall toward the west. Then check the glint on Silver Lake, which uses this shader. Use a fixed camera at (1040, −4.27, 428), 2 m above the lake level of −6.267 m and 25 m from the nearest shore. Move the player to the lakeside first so that the terrain there is loaded. Face yaw −1.4765 and pitch 0.6139 on this night, when the mirror point is 2.0/tan 35.17° = 2.8 m ahead. Face yaw 2.6710 and pitch 0.8438 on 17 December, when the moon is at bearing 206.96° and elevation 48.35°. `moonPower` must be 0.83 and 0.11. With the item stopped it must be −1 and the lake must match today's build.

12. Milestone 3, coverage. At 20:00 on 23 December, query `at(point)` for the centre of each of the 141 tiles and for Kitchener. Tile `i_j` is 256 m square, so its centre is (256i + 128, 0, 256j + 128) m. Kitchener is at (4207.84, 0, 2222.2) m. Require 141 + 1 = 142 valid readings that match the model. No query may move the player, load terrain or change the reading revision.

13. Milestone 3, player, wide and flight views. From F, take C and W, then travel to Q with the clock pinned. Reduced motion skips the flight completely, so open this page with `reducedMotion: 'no-preference'`. Record each drawn flight frame through `skyQA.record.flight`, as `tools/things/time-of-day-lighting/flight.mjs` does. The moon direction, beam and shadow direction must agree between both flight layers in every frame, and no frame may show the old large disc. On arrival take C again. Then stand inside a room with a window that has a clear line to the moon. No room is named here, because the code does not show which window has a clear view. Before the check, cast a ray toward the moon from standing points in enterable rooms, once an hour from 17:00 on 23 December to 02:00. Keep a point where the ray meets only glass and the moon is below 45°, and record the room, point and hour. The moon must show through the glass and must be hidden by the wall beside it.

14. Milestone 3, recovery edge cases. Hold the texture request. Lose and restore the graphics context as `restoreContext()` in `tools/things/time-of-day-lighting/coverage.mjs` does, allowing for the "Lost WebGL context" error it causes on purpose. Release the texture, repeat check 2 and require one moon reader and no rebinding error. Then hold a new request, stop twice, release it and require no late write. While stopped, the lighting service must report `temporary` and the old disc must return. Start again and expect one reader and one texture. Through `moonQA`, feed the reader a point outside the almanac, a visibility that is not finite and an invalid eclipse reading. The environment refuses such values as pins, so they cannot be set there. Each must follow its fallback with one warning, and the lighting service must keep reporting `bound`. A null eclipse reader must give an identical picture.

15. Milestone 3, equal detail. Pair automatic detail with forced full detail for C and W at F and Q, from the same frozen moment on 23 December at 20:00 with 0.05 m of snow. Every pixel must differ by at most 1 of 255 per channel. For the moon texture, compare the chosen mipmap with an average of 16 samples per pixel from the full image in C. Inside the disc the difference must be at most 4 of 255. Report which detail level was drawn, so that a scene is never compared with itself by mistake.

16. Milestone 3, performance. Run C, W and the overhead view at F and Q with this item bound and unbound, in the same build and at the same moment on 23 December at 20:00. Added triangles, draw calls, lights and render targets must all be 0. Added texture memory must be at most 0.083 MB. No frame time has been measured for this item or recorded here for today's build, so first record the unbound build twice and report the difference between the two runs. If that difference exceeds 0.1 ms, take more runs before judging. Over 600 frames after a 120-frame warm-up, the median frame time may rise by at most 0.1 ms on Ralph, and the reader may take at most 0.05 ms per changed sample. Both time limits are chosen, because the disc touches few pixels and T is cached. On 12 December at 18:15 the bound build must draw fewer shadow passes than the unbound one.

## Out of scope

- Star positions, the Milky Way and star brightness belong to `stars-and-night-sky`.
- Eclipse dates and their shadow paths belong to `aurora-and-rare-sky-events`. This item provides only the hook.
- Shadow filtering, long-distance shadows and shadow map sizes belong to `sun-shadows`.
- Moving cloud patches belong to `cloud-shadows`. The glow of the whole night sky belongs to `sky-and-atmosphere` and `light-pollution-skyglow`.
- Moonlight patches on indoor floors belong to `interior-daylight`.
- Glint width on rough water belongs to `water-surface-weather`.
- Telescope views, tides, moon-phase calendars, animal behaviour, photo controls and a higher camera tilt belong to their own items.
