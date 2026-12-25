# Stars, planets and the Milky Way

## Summary

The random sparkle pattern in the night sky is replaced by 9,096 real stars from the Bright Star Catalogue and the five planets that can be seen without a telescope. Each one stands where it really stands from Waterloo at the current game date and minute, with its real brightness and colour. The brightness of the sky in each direction decides which can be seen, so about 145 show over Uptown Waterloo on a clear October night, 355 over campus and 844 at Laurel Creek. Twilight, moonlight, snow, haze, cloud and nearby lamps thin the stars further. Stars twinkle strongly near the horizon and hardly at all overhead, and planets stay steadier. The Milky Way is a faint band only where the sky is dark enough, and other items can ask which bodies are visible and where.

## References

Each entry says how far it was confirmed on 24 December 2026. No footage was timed.

- [Bright Star Catalogue, 5th revised edition](http://tdc-www.harvard.edu/catalogs/bsc5.readme), Hoffleit and Warren, 1991, with the data file [bsc5.dat.gz](http://tdc-www.harvard.edu/catalogs/bsc5.dat.gz). The file was parsed: it holds 9,110 records, of which 9,096 have a position and a magnitude. Take position, proper motion, V magnitude and B−V colour. No licence statement was found, so record the source and this fact in the asset's provenance file.
- [JPL approximate positions of the planets](https://ssd.jpl.nasa.gov/planets/approx_pos.html), read December 2026. Take the elements and rates of Table 1, valid from 1800 to 2050, and Table 2 with its extra terms in Table 2b for later dates.
- [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/), queried December 2026 for 43.47° N, 80.542° W. Take the four comparison positions quoted in check 2.
- [Computing apparent planetary magnitudes for the Astronomical Almanac](https://arxiv.org/pdf/1808.01973), Mallama and Hilton, 2018. The paper was read. Take the magnitude formulas listed under Behaviour and numbers.
- [Human contrast threshold and astronomical visibility](https://arxiv.org/pdf/1405.4209), Crumey, 2014. The paper was read. Take the principle that sky brightness sets the faintest visible star. Its night formula is not used, because between 15.5 and 17 mag/arcsec² a brighter sky shows fainter stars.
- [Bortle scale](https://en.wikipedia.org/wiki/Bortle_scale), read December 2026. Take the pairs of sky brightness and faintest visible star, and the descriptions of when the Milky Way can be seen.
- [Light pollution map for Kitchener and Waterloo](https://www.cleardarksky.com/lp/KitchenerWaterloolp.html), page updated 16 December 2026, using the Light Pollution Atlas 2022. It shows a bright core over the two downtowns and darker ground west and north, in ranges only.
- [Deep Star Maps 2020](https://science.nasa.gov/svs/deep-star-maps-2020), NASA Scientific Visualization Studio, 9 September 2020. Take `milkyway_2020_4k.exr`, 34.75 MB, which shows the Milky Way without the bright stars. It is centred on 0 h right ascension, increasing to the left. Credit NASA/Goddard Space Flight Center Scientific Visualization Studio and ESA/Gaia/DPAC. A search summary calls it public domain; the builder confirms this on the page before committing the derived file.
- [A model of the brightness of moonlight](https://iopscience.iop.org/article/10.1086/132921/pdf), Krisciunas and Schaefer, 1991. Its main formulas were confirmed through [a later paper](https://ar5iv.labs.arxiv.org/html/1304.7107). The two scattering coefficients below are recalled, not confirmed.
- [Twilight sky brightness at Paranal](https://www.aanda.org/articles/aa/pdf/2006/31/aa4992-06.pdf), Patat and others, 2006. Take the V-band twilight curve for a sun 5° to 15° below the horizon. The coefficients were confirmed only by a search summary.
- [New insights into black bodies](https://www.researchgate.net/publication/51988273_New_insights_into_black_bodies), Ballesteros, 2012. Take the formula from B−V to temperature, confirmed only by a search summary.
- [Atmospheric intensity scintillation of stars](https://ui.adsabs.harvard.edu/abs/1997PASP..109..173D/abstract), Dravins and others, 1997. Take the fact that twinkle grows with the length of air crossed. The amounts and rates below are chosen.
- [Sun and moon for Waterloo](https://www.timeanddate.com/sun/canada/waterloo), the wishlist reference, for comparing twilight times.
- [Gustav Bakos Observatory](https://uwaterloo.ca/physics-astronomy/community-outreach/gustav-bakos-observatory), a later user of the planet data.

## Player experience

On a clear July evening Venus appears first, low in the west, while the sky is still blue. By 21:30 four objects show over campus, and more arrive one by one. None switches on. Each grows from nothing as the sky behind it darkens.

At 23:00 in October the player stands on campus and tilts the camera up. Saturn is a steady cream point in the south-southeast, Vega is bright white in the west, and Polaris sits due north at a height of 44°. An hour later Vega has sunk by ten degrees. In February Orion and Sirius stand in the south.

Under a street lamp the faint stars vanish, and in a dark part of the grounds they return over several seconds. Over Uptown the sky is a grey wash with only the brightest stars. Laurel Creek shows more than twice as many as campus, and a faint cloudy band crosses overhead.

Close to the horizon stars flicker quickly and change colour slightly. High up they are almost still. Low stars are also dimmer and warmer.

The player's pitch stops at −0.38 rad, but that is the slope of the camera's arm and not of its picture. `src/camera.ts` aims above the player's head and widens the field when the ground shortens the arm. On flat ground at 16:9 the traced result at that pitch is an arm of 3.06 m, a view tilted 29.6° up and a vertical field of 58.1°. The top edge reaches 58.6° of altitude, so the overhead sky cannot be seen. This item does not change the camera. `hobby-stargazing` owns a view straight up.

A good version looks like points of light far behind everything. Roofs, trees, wires and the moon cover them cleanly, and they never slide against the sky when the player walks. A bad version has a uniform sprinkle of equal white dots, stars in front of the moon's dark side or cloud, stars that shimmer when the camera turns, square or blurry blobs, the same dense sky over King Street as over a dark field, or a vivid Milky Way over campus.

The item adds no sound, no control and no display.

## Behaviour and numbers

### Frames, time and place

Read the instant, latitude, longitude and `localSiderealDeg` from `sun-moon-ephemeris`. The observer is the `origin` of the sky frame being drawn. That is the player for the normal camera, and the camera itself for the flight and for fixed cameras. The dependency converts metres to degrees as latitude = 43.47 − z/111110 and longitude = −80.542 + x/80920.

Directions use the game's axes: x east, y up, z south. To turn a J2000 unit vector into a local direction, first apply the precession matrix, giving (X, Y, Z), and then with local sidereal angle a and latitude f:

```
meridian = X cos a + Y sin a
east  = Y cos a − X sin a
up    = meridian cos f + Z sin f
south = meridian sin f − Z cos f
```

With T in Julian centuries from J2000 the precession angles in arcseconds are ζ = 2306.2181 T + 0.30188 T² + 0.017998 T³, z = 2306.2181 T + 1.09468 T² + 0.018203 T³ and θ = 2004.3109 T − 0.42665 T² − 0.041833 T³. These are the IAU 1976 values, recalled and tested only through the Horizons comparison. Combine precession and the local rotation into one 3 × 3 matrix per drawn frame. The game clock today runs at one second per active second or jumps.

Nutation, aberration and refraction are left out. The first two are about 0.01° at most. Refraction is about 0.5° at the horizon and 0.1° at 10°, and the dependency's sun and moon also ignore it.

### Stars

Build one file, `stars.bin`, from the 9,096 usable records. Apply proper motion from 2000.0 to 2026.5. The catalogue's right ascension motion already includes the cosine of the declination, so divide by that cosine before adding it. Do not move stars again at run time. By 2099 the fastest bright star, Arcturus, is off by about 0.046°, less than one pixel at 1080 lines (0.052°).

Each record is 12 bytes: three signed 16-bit normalized direction components, the HR number as an unsigned 16-bit integer, V in thousandths of a magnitude as a signed 16-bit integer, and B−V in thousandths as a signed 16-bit integer. The file is 9,096 × 12 = 109,152 bytes. One direction step is 1/32767 rad = 0.0017°. Sort by V, brightest first, and break ties by HR number. For the 310 stars without a B−V value use 0.3, chosen because it is close to white.

These counts from the parsed catalogue are the test of the file. For V at most 0, 1, 2, 3, 4, 5, 6, 6.5 and 6.6 there are 4, 15, 50, 174, 518, 1,630, 5,080, 8,404 and 8,777 stars, and 9,096 in all.

### Planets

Compute Mercury, Venus, Mars, Jupiter and Saturn from the JPL elements. Use Table 1 through the end of 2050 and Table 2 with Table 2b after that. Solve Kepler's equation with eight Newton steps. Use the Earth-Moon barycentre element row as Earth. Rotate from the ecliptic to the equator by 23.43928°, and then apply precession and the local rotation as for a star. Light travel time is ignored, which costs less than 0.02° for these planets. Uranus, at best near magnitude 5.4, and Neptune are left out.

With r and d the distances from the sun and Earth in au, α the phase angle in degrees and k = 5 log10(r d), the magnitudes are:

- Mercury: k − 0.613 + 0.06328α − 0.0016336α² + 3.3644e-5α³ − 3.4265e-7α⁴ + 1.6893e-9α⁵ − 3.0334e-12α⁶.
- Venus for α up to 163.7°: k − 4.384 − 0.001044α + 3.687e-4α² − 2.814e-6α³ + 8.938e-9α⁴. Above 163.7°: k + 236.05828 − 2.81914α + 0.00839034α².
- Mars: k − 1.601 + 0.02267α − 0.0001302α². The paper's surface terms are left out, because they change the result by less than the 0.05 magnitude tolerance. The phase angle never exceeds about 48°, inside the formula's 50° limit.
- Jupiter: k − 9.395 − 0.00037α + 0.000616α².
- Saturn: k − 8.914 − 1.825 sin β + 0.026α − 0.378 sin β e^(−2.25α). Here β is the square root of the product of the ring latitudes of Earth and the sun, and it is 0 when they have opposite signs. The ring pole is at right ascension 40.589° and declination 83.537°, a recalled value that reproduces the Horizons magnitude within 0.001.

Use these B−V values, chosen from the usual published colours: Mercury 0.93, Venus 0.82, Mars 1.36, Jupiter 0.83 and Saturn 1.04. Recompute planets when the instant differs from the last computed one by 60 s or more in either direction. In 60 s of game time no planet moves 0.002° against the stars.

### Brightness of the sky

The brightness of the sky B in a direction, in cd/m², is the sum of natural, artificial, twilight and moon parts. Convert to magnitudes per square arcsecond with μ = −2.5 log10(B/108000). Let u be the vertical component of the direction, limited to 0 or more.

**Natural.** N = 1.712e-4 cd/m², which is 22.0 mag/arcsec², the unlit end of the Bortle table.

**Artificial.** `light-pollution-skyglow` owns this value. When that feature is installed, use its `luminance(point, direction)` in cd/m² alone. Otherwise use the fallback here. It is chosen so that campus lands in Bortle class 7, the two downtowns in class 8 and Laurel Creek in class 5. The zenith value is

a = N × (5 + Σ A / (1 + D²/R²))

where D is the distance in metres from the observer to each source:

Source | x, z (m) | A | R (m)
---|---|---|---
Uptown Waterloo | 1585, 683 | 34 | 1500
Downtown Kitchener | 4012, 2027 | 44 | 1800
Conestoga Mall | 1230, −3078 | 12 | 900
Fairview Park | 8286, 5078 | 16 | 1100
The Boardwalk | −1659, 4389 | 10 | 900

The mall positions are approximate. An error of 300 m changes the campus limit by less than 0.05 magnitude. For a direction, the artificial part is

a × (1 + 1.5(1 − u)²) + N × Σ D₀ (1 − u)⁴ max(0, cos Δ)²

where Δ is the angle in azimuth from the far city. Cambridge is at azimuth 123° with D₀ = 10, and Toronto is at 78° with D₀ = 12. All strengths are chosen. Snow on the ground multiplies the whole artificial part by 1 + 1.5 min(1, depth/0.05 m), which is chosen. The service includes snow itself, so this factor is not applied to it.

**Twilight.** Use the sun's altitude h in degrees.

h | Value
---|---
10 or more | 4.0 mag/arcsec²
0 to 10 | linear from 6.0 to 4.0
−5 to 0 | linear from 11.84 to 6.0
−15 to −5 | 11.84 + 1.518 y − 0.057 y², where y = −h − 5
−18 to −15 | luminance 3.2e-4 × (h + 18)/3 cd/m²
−18 or less | zero

Patat's curve is used only where it is valid. At −15° it gives 21.32 mag/arcsec², or 3.2e-4 cd/m², so the next segment joins it. The first three rows are chosen to hide the stars by day while leaving Venus possible in bright twilight.

**Moon.** When the moon is above the horizon, let p be the phase angle in degrees, from cos p = 2 × `illuminated` − 1. Let I = 10^(−0.4(3.84 + 0.026p + 4e-9 p⁴)). Let ρ be the angle from the moon in degrees, raised to at least 10°, chosen to stop the formula from running away beside the disc. Let X(v) = 1/√(1 − 0.96(1 − v²)) for vertical component v. Then

B = 3.183e-6 × [10^5.36 (1.06 + cos²ρ) + 10^(6.15 − ρ/40)] × I × 10^(−0.4 × 0.172 X(moon)) × (1 − 10^(−0.4 × 0.172 X(u)))

The factor 3.183e-6 converts nanolamberts to cd/m². Multiply the result by smoothstep(0°, 10°, moon altitude), and use zero when the moon is on or below the horizon. This fade is chosen because the formula alone jumps to as much as 0.029 cd/m² as a full moon rises.

### Faintest visible star

The faintest visible magnitude L comes from the pairs below by linear interpolation in μ, with the end values outside them. Pairs from 18 upward are anchored on the Bortle scale. Those below are chosen to fall steadily and to let Venus, at −4.1, disappear in full daylight.

Pairs of μ in mag/arcsec² and L in mag: (4, −4.75), (6, −3.05), (8, −1.45), (10, 0.05), (11.84, 1.3), (13, 2.05), (15, 2.9), (17, 3.6), (18, 4.55), (18.5, 5.05), (19.25, 5.55), (20.3, 6.05), (21.3, 6.5), (22, 6.6).

L never falls as μ rises, so a darker sky never hides a star.

### Air, lamps and the final margin

**Extinction.** A = max(0, −2.5 log10(T) − 0.23) magnitudes, where T is the green transmission from the eye to space given by `sunlight(h, u, aerosol(visibility))` in `src/things/sky-and-atmosphere/optics.ts`. Subtracting 0.23 leaves nothing at the zenith in clear air, which the limits L already include. At 30 km visibility and an eye height of 5.2 m, A is 0.23 at 30°, 0.44 at 20°, 1.07 at 10°, 2.22 at 5° and 14.1 at the horizon. Multiply the star's red and blue by their transmission relative to green, so low stars turn warm. Use the `visibilityM` of the sky frame being drawn. In fog at 150 m no star survives.

**Lamp glare.** Outdoors read `light` from `night-light-rendering` with `at(point)` at the player's head, passing the player's `world` and `level`. That service knows only registered lamps, not the light baked into rooms, so indoors use `light` from `environment-state` `at(point)` instead. Both run from 0 to 1, and for lamps 1 is 20 lux or more. Sample four times per active second, chosen because G is eased anyway. Fixed cameras and the flight use the same G as the player. The loss is G = 1.5 √light magnitudes. It is 0 in the dark, 0.34 at 1 lux and 1.5 under a lamp, and it can never exceed 1.5. Ease G toward its target with a time constant of 0.33 s when it rises and 2 s when it falls. Both are chosen as a short version of real dark adaptation. Use active game seconds, so a pause stops it. Set G to its target at once on the first drawn frame, and when the player has moved more than 10 m (chosen) between two drawn frames, which marks a teleport.

**Margin.** e = L − V − A − G. A body is visible when e > 0, it is above the horizon, it is not behind the moon and cloud does not hide it.

### Look of one star

- Peak linear radiance P = min(1.2, 0.035 (10^(0.2e) − 1)) for e > 0, and 0 otherwise. The curve starts at zero, so stars fade in. It uses half the exponent of real brightness, chosen to fit the screen's range.
- Diameter in pixels at 1080 lines d = min(5.2, 2.6 + 0.4e).
- Inside the point use exp(−3.5 r²), where r is 0 at the centre and 1 at the edge, and discard beyond r = 1. The summed flux of a star is 0.2177 d² P.
- For another view, scale d by (height/1080) × min(1, tan 28°/tan(fov/2)), where height is the height in pixels of the view being drawn and fov is that camera's vertical field. Set both in the mesh's `onBeforeRender(renderer, scene, camera)`, because one frame can draw the player's view, cube faces and the lake mirror with different sizes and fields. When the result is below 2.6 pixels draw 2.6 pixels and multiply P by the square of (scaled size/2.6). This keeps the light the same and stops small points from flashing as the camera turns.
- Do not enlarge stars when a scope or telescope narrows the field.

At e = 0.1 the peak is 0.0016, about a seventh of the clear night sky's 0.0116. At e = 4.25 it is 0.213.

Colour is a table on B−V with linear interpolation, clamped at both ends. The colours come from Ballesteros' temperature and a black-body spectrum, normalized to a luminance of 1.

B−V | Linear red, green, blue
---|---
−0.3 | 0.772, 0.991, 1.758
0.0 | 0.868, 0.995, 1.439
0.3 | 0.974, 0.991, 1.170
0.6 | 1.088, 0.979, 0.946
1.0 | 1.249, 0.956, 0.706
1.5 | 1.459, 0.916, 0.480
2.0 | 1.676, 0.868, 0.316

Mix from white to that colour by min(1, e/3), chosen because the eye sees no colour in faint stars.

### Twinkle

The air mass is X = 1/(u + 0.025 e^(−11u)). The twinkle amount is a = min(0.5, 0.04 X^1.5). It is 0.040 at the zenith, 0.073 at 42°, 0.113 at 30° and 0.5 at 10° and below. Multiply radiance by 1 + a n(t). Here n is the mean of three sine waves at 3.1, 5.3 and 8.9 Hz, each with its own phase taken from a hash of the HR number. n stays between −1 and 1, so the factor stays between 0.5 and 1.5 and never goes negative. Apply the factor after the limit on P, so the greatest radiance is 1.8.

Below 20° of altitude shift red by +0.3 a n(t + 0.05 s) and blue by −0.3 a n(t + 0.05 s) as fractions, fading to zero between 20° and 30°. All five planets use 0.15 a and no colour shift, because their discs average out the flicker.

Twinkle runs on the active seconds summed in the feature's `update(dt)`, not on the game clock, so a clock jump does not disturb it. The host does not call `update` while the game is paused or travelling, so it stops then. It is zero under `prefers-reduced-motion: reduce`, the game's only reduced motion setting. Listen for changes to that query. All amounts and rates are chosen.

### Cloud and moon

Use the cloud mask already in `firmament`, moved into one shared GLSL string that both shaders include. Evaluate it once per star in the vertex shader. The transmission is

C = (1 − smoothstep(0.48, 0.8, cloudiness)) × (1 − vis × clamp(density, 0, 1))

At cloudiness 0 the result is 1 above the horizon band. At 0.45 stars show through the gaps. From 0.8 up, in overcast, rain, snow and fog, no star shows. Multiply P by C, and treat a body with C below 0.02 as not visible in service answers. When `clouds` is installed, its transmission decides and this mask returns 1.

Drop any star or planet closer than 0.0132 rad to the moon's direction while the moon is above the horizon. That is the radius of the drawn disc, so no star shows on the moon's dark side.

### Milky Way

Add the Milky Way in the dome's fragment shader. Declare its map, matrix, tables and strength as uniforms in `firmament` itself, with a neutral 1 × 1 texture and strength 0, because `sky-and-atmosphere/renderer.ts` copies the shader and shares its uniforms when it starts, so later ones would be missing. Look up the map by the ray turned back to J2000. Its brightness is M cd/m². The radiance added is

0.030 × smoothstep(0.08, 0.6, M/B) × 10^(−0.4(A + G)) × C

in a neutral colour of (0.95, 0.98, 1.10). The ceiling of 0.030, the two thresholds and the colour are chosen. For a part of the band at 20.7 mag/arcsec², which is 5.67e-4 cd/m², the result at the zenith on a moonless night is 0.0000 in Uptown (ratio 0.061), 0.0004 on campus (0.114), 0.0097 at Laurel Creek (0.278) and 0.0114 at Huron Natural Area (0.298). This agrees with the Bortle table.

## States and edge cases

- **Day.** At noon L is −4.75. Venus has a margin of −0.79 on 6 July 2026, so nothing is drawn and the draw is skipped when no body can pass.
- **Dusk and dawn.** The same rules run backwards at dawn.
- **Time jumps.** The rotation, planets, sky table and G all take their new values on the draw path, before the next drawn frame. `src/main.ts` skips feature updates during a snap, a pause, a freeze and travel but still draws. No star slides across the sky.
- **Running time.** Rotation is computed every drawn frame, planets every 60 s of game time, and the sky table at most four times per real second, except that a jump of 60 s or more, or a move of the observer of 50 m or more, rebuilds it at once. Both limits are chosen.
- **Years outside the modelled range.** The dependency marks its results as modelled or extrapolated. Pass that mark through in every service answer.
- **Observer outside 43° to 44° N or 81° to 80° W.** The dependency throws on such points, and on an instant that is not a whole number of milliseconds. Clamp the observer to that box, and keep drawing.
- **Indoors.** Stars are depth-tested at infinite distance, so walls and ceilings hide them and windows show and tint them. A bright room raises G, so few stars show through its windows.
- **Weather change.** Cloudiness, visibility and snow depth are read as the environment publishes them, so its own transitions fade the stars.
- **Lightning.** The dome adds the flash. Stars are already hidden by the cloud that comes with it.
- **Season.** Nothing seasonal is stored. The date alone decides which stars are up.
- **Power cut.** When lamps go out, G falls through `night-light-rendering`. The skyglow fallback does not change. `light-pollution-skyglow` owns the link to the grid.
- **Load failure.** If `stars.bin` fails, or its length is not a multiple of 12, draw the planets alone and retry after 5, 30 and 120 s. After that wait for `retry()`. Take the timer as an option, as `sky-and-atmosphere/recovery.ts` does, so a test can step it. If the Milky Way map fails, draw the sky without it and retry likewise. Neither failure delays the start of the game or shows a message. The old random pattern is never a fallback.
- **Partial setup.** In `feature-modules`, a `setup` that throws stops every feature and the game does not start, and an awaited file delays the whole start. So `setup` awaits neither file and catches every error of its own. Create geometry and materials off screen and add them to the scene in one step. If any part throws, dispose what was made, log one warning, leave the plain dome working and still return the service. Then `current()` has the status `failed`, `bodies`, `star` and `conditions` still compute, `pick` returns an empty list, and `retry()` builds again. Treat draw path errors alike.
- **Stop and restart.** The host stops or restarts only all features together, so for tests the feature holds an inner runtime that can stop and start alone. Each start takes a new generation number. Teardown removes the mesh and the sky companion, sets the Milky Way strength to 0 with its neutral texture, disposes buffers and textures, aborts requests and cancels retry timers. A result for an old generation is dropped and disposed.
- **Lost graphics context.** Keep the decoded star array in memory (109,152 bytes) and upload it again on restore.
- **Reload.** Nothing is saved. The sky follows from the saved clock, place and weather.

## Interfaces

### Files and drawing

Put the code in `src/things/stars-and-night-sky/`, the build scripts in `tools/things/stars-and-night-sky/` and the two binary files with their provenance in `public/assets/things/stars-and-night-sky/`. Register a feature module with the id `stars-and-night-sky` whose `requires` list is `environment-state`, `sun-moon-ephemeris`, `sky-and-atmosphere` and `night-light-rendering`. `performance-budget` returns no service, so import `registerCost` and `scope` from its folder and do not list it.

A feature cannot look up another one optionally: `ctx.get` answers only for ids in `requires`, and an id there that is not installed stops the start of the game. The wishlist puts `light-pollution-skyglow` and `clouds` before this item, but neither has a spec or code today. If one is installed when this item is built, add its id to `requires` and use its service. If not, ship the fallback, and whoever installs it later adds the id and switches the source here.

Update on the draw path and not in `update()`. Every drawn frame calls `prepareSky(gfx, camera, flight)` in `src/things/sky-and-atmosphere/thing.ts`, which builds a frame with the instant, origin, sun, `moonDirection`, `moonPhase`, `cloud` and `visibilityM`. Milestone 1 adds `companion(owner, fn)` to that feature's service. It returns a release function, rejects a duplicate owner, and calls `fn(frame, camera, flight)` after the sky is bound, inside its own `try`, so an error is logged and the sky is still drawn. There the item writes its matrix, planets, tables and uniforms, with snow depth from `environment-state` `current()`. Only the easing of G and the twinkle seconds use `update(dt)`. A cube face drawn before `prepareSky` uses the previous frame's values.

Draw the bodies with one `THREE.Points` and one `ShaderMaterial`. Use additive blending, `transparent: true`, `depthWrite: false`, depth testing on and `frustumCulled = false`. Set `renderOrder` to −9, so it follows the dome at −10 and precedes windows and particles. Place each vertex at infinity by multiplying by `mat3(viewMatrix)` and setting z = w, as the dome does. Vertices 0 to 255 hold registered bodies, filled downward from 255, vertices 256 to 260 are the planets, and the stars follow in order of V. The draw range starts at the first registered body in use, or at 256 when there is none, and ends at the last star with V no greater than the largest L in the sky table plus any `lens` gain for that camera. A high moon moves that maximum away from the zenith.

`src/things/sky-and-atmosphere/surface.ts` line 187 adds an air column to every material except the dome, depth and distance materials and `RawShaderMaterial`. That column would dim stars a second time. A raw material would lack the output conversion function that the dome's `colorspace_fragment` include calls. So use a `ShaderMaterial` with that include, set `userData.skyBody = true` on it, and add that flag to the exceptions on line 187. The shader writes linear radiance to the dome's target, and `exposure-and-tonemapping` applies its gain and tone curve to both. All radiances in this spec are linear values before that gain.

Hold two small tables on the GPU. One is a 32 × 16 table of μ by azimuth and altitude, as half floats. The other is a 128 × 1 table of A and the red and blue ratios, spaced so that altitude = 90° × v². Computed against the exact formulas at 30 km visibility, the largest errors are 0.041 magnitude for μ under a full moon, 0.004 without a moon, and 0.0072 for A above an altitude of 0.05°.

### What changes in existing code

- `src/horizon.ts`: delete the lines that compute `p`, `dice` and `star`, the line that adds the star colour, and the function `sparkle`, which nothing else uses. Keep the moon in the same block unchanged, since `moon-and-moonlight` will take it over. Move the cloud mask into the shared string without changing its numbers, and add the Milky Way there.
- `src/things/sky-and-atmosphere/flight.ts`: `flightPass` adds its own dome to the flight's scene. Let a companion also hand over one object for that scene, add it after the dome and remove it in the same `finally` block. This item hands over a second `Points` with the same geometry and material, because one object cannot be in two scenes. On an outdoor trip the flight scene looks almost straight down, so it shows sky only when a trip starts indoors.
- `src/things/sky-and-atmosphere/thing.ts` gains `companion`, and `surface.ts` gains the exception. `src/main.ts` gains the `starsQA` getter beside `skyQA`.
- `src/graphics.ts` near line 1233 and `src/main.ts` near lines 224, 955, 970, 977, 1117 and 1147 to 1174 keep working, because the dome object, its material and its uniform names stay.
- `isolateSky` in the dome hides discs and stars for the sky's own tests. The star mesh must also hide when it is 1. Read it from the current `gfx.sky.material.uniforms` on each draw, because the sky swaps the dome's material. This keeps `walk.skyQA` results unchanged.
- `src/motors.ts` renders the main scene into cube faces of 256 pixels, or 128 on touch, for car paint, transit and polished metal. The star mesh appears there without a change. The faces hold 8 bits per channel, and Saturn's 0.213 becomes 0.009, about 2 steps of 255, so only the brightest bodies leave a trace. The cube refreshes when the player has moved over 74 m or the sky's reflection key changes. That key holds the sun's direction, so it can change on almost every drawn frame.
- `src/buildings.ts` line 440 and `src/graphics.ts` line 1243 take window reflections from the sky table and not from the cube, so building windows reflect no stars. `src/park-water.ts` mirrors the scene at Silver Lake on desktop, at most about every 66 ms, and shows the stars there. Other water uses the table.
- `wind-field/motion.ts` lines 16 and 74, `capture-harness/browser.mjs` lines 200 and 241, `ground-surfaces/thing.ts` line 123, `tools/survey/replay.mjs` line 71 and `tools/things/damage-model/check.mjs` touch the sky mesh or its material but not the star lines. Run their existing tests after the change.
- Run the tests named `sky-and-atmosphere`, `sky-air-surfaces`, `sun-moon-ephemeris`, `exposure-and-tonemapping`, `weather` and `weather-system`. No code outside `horizon.ts` reads the old star variables. Stored night screenshots will differ where old stars were, and are captured again once.
- `src/eng-observatory.ts` shows fixed animations of Jupiter, Saturn and the Moon in the telescope. Keep it. `event-observatory-open-house` and `hobby-stargazing` replace that view.

### Service

`ctx.get('stars-and-night-sky')` returns:

- `current()`: the frozen state of the last drawn frame, with status, instant, site, zenith μ, zenith L, G, cloud transmission at the zenith, visible count, sources used and a revision.
- `conditions(point, direction?, instant?)`: B, μ and L for any supported place, direction and time. The default direction is the zenith.
- `bodies(point, instant?)`: for each planet the direction, altitude and azimuth in degrees, V, distance in au, phase angle, lit fraction, apparent diameter in arcseconds, Saturn's ring tilt in degrees, and margin e.
- `star(hr)`: the J2000 direction, V, B−V, catalogue name and current local direction, or null.
- `pick(direction, radiusRad)`: the visible bodies within that angle, nearest first.
- `lens(camera, gain)`: takes the three.js camera object that draws the view and returns a release function. The gain, from 0 to 6 magnitudes, is added to L for that camera alone in `onBeforeRender`. Throw `RangeError` for any other gain.
- `registerBodies(owner, reader, signal)`: adds up to 64 moving points per owner and 4 owners at once, 256 in all, with direction, V and colour, under the same visibility rules. Throw for a duplicate owner, a fifth owner or a 65th point, and remove an owner's points when its signal aborts. If a reader throws, drop its points for that frame and log one warning.
- `subscribe(owner, fn)`: called after a frame in which the state changed. Each listener runs in its own `try` inside the frame, so it must do no heavy work. The call returns a release function.
- `retry()`: starts loading failed files again.

`visible count` is computed on the processor with the exact formulas, and only when asked. It counts planets and stars with e > 0 and an altitude above 0°, and ignores buildings and trees.

### What dependants get

- `hobby-stargazing` uses `bodies`, `star`, `pick`, `lens` and `conditions`.
- `event-observatory-open-house` uses `bodies` for Saturn's direction, ring tilt and diameter, and `conditions` to cancel a cloudy evening.
- `aurora-and-rare-sky-events` uses `registerBodies`, for meteors and the space station, and `conditions`. An eclipse changes the moon's light through the moon's owner, and this item follows.

### What this item needs from its dependencies

- `sun-moon-ephemeris` has code. Use `at(point, instant?)`, whose instant is a whole number of milliseconds, for the instant, sidereal angle, sun altitude, moon direction, moon altitude and lit fraction. It gives no planets.
- `sky-and-atmosphere` has code but no `companion` hook yet. Milestone 1 adds it.
- `light-pollution-skyglow` has no spec or code. The hook needed is `luminance(point, direction)` in cd/m², which excludes natural light, twilight and moonlight and includes snow and low cloud, plus a `revision` number.
- `clouds` has no spec or code. The hook needed is transmission from 0 to 1 along a direction.

When two rules conflict, the skyglow service overrides the fallback table. `clouds` overrides the shared mask. The moon's owner decides where the disc is. World depth decides what covers a star.

### Test control

Provide `walk.starsQA` only where `walk.skyQA` exists, on localhost with `qa` in the address. An unknown mode, file or kind throws `RangeError`.

- `reset()`, `settled()` and `stats()`. `settled()` resolves when both files, both tables and the frame using them are complete. `stats()` gives the current state, points submitted per view, summed star flux and memory.
- `view([x, y, z, yaw, pitch] or null)` draws from a fixed camera with a 56° field. It calls `skyQA.reset()` and `skyQA.pose(...)` and then sets `skyQA.camera.fov` to 56, because `pose` copies the player camera's field. Null calls `skyQA.dispose()`, which returns to the live player camera, and pins the last instant again, because `dispose` restores the clock it saved.
- `site(x, z)` pins the observer and skyglow place without moving the camera. `eye(h)` pins the height used for extinction.
- `glare(value or null)` pins `light`, and applies at the next update without waiting for the quarter-second sample. `moon(direction or null)` pins the direction used only for hiding bodies behind the moon. `snow(depth or null)` and `visibility(metres or null)` pin those inputs.
- `twinkle(seconds or null)` freezes the twinkle time.
- `isolate(mode)` with `all`, `stars`, `one` with an HR number or planet name, `milkyway` or `off`. The isolated modes draw on black without world geometry and return linear values before exposure.
- `milkyWay(mag or null)` replaces the map with an even brightness. `exact(true)` replaces both tables with per-body values computed on the processor.
- `project(name)` gives a body's pixel in the view last drawn, from that camera's real matrices, whether world depth covers it, and the view's tilt and vertical field.
- `service` is the object that `ctx.get` returns.
- `fault(file, kind)`, or `starsFault=kind` in the address for a fault at start, with kinds `missing`, `truncated` and `late`. All three act inside the item's loader, so no failed request reaches the browser. `missing` rejects without sending a request, and `late` holds an arrived file until `release()`. `requests()` lists the times at which each file was tried.
- `advance(seconds)` steps the retry timer, which is a manual clock like that of `skyQA`.
- `skyglow(fn or null)` replaces the source of the artificial part with a given function.
- `teardown()` and `start()` stop and restart the item's inner runtime alone.

## Coverage

The sky is drawn for every camera and place, as one instance without variants. Differences between places come from the skyglow rule. The table evaluates the fallback, computed on 24 December 2026, with a clear sky, 30 km visibility, no lamp and an eye height of 5.2 m. October means 03:00 UTC on 11 October 2026, which is 23:00 EDT on 10 October. February means 03:00 UTC on 7 February 2027, which is 22:00 EST on 6 February. The moon is down at both times.

Place | x, z (m) | Zenith μ | L | October count | February count
---|---|---|---|---|---
Kitchener City Hall | 4012.3, 2026.8 | 17.575 | 4.147 | 134 | 155
Uptown Waterloo | 1585.2, 683.3 | 17.663 | 4.230 | 145 | 170
Campus | 57.8, 58.1 | 18.343 | 4.893 | 355 | 346
North campus fields | −890, −889 | 18.836 | 5.274 | 588 | 596
Homer Watson Park | 9427, 7055 | 19.272 | 5.561 | 819 | 882
Laurel Creek | −2589, −2111 | 19.310 | 5.579 | 844 | 902
Huron Natural Area | 5219, 8500 | 19.385 | 5.614 | 896 | 951

The positions of the last four rows are approximate. The walkable map is a circle of 1,300 m around (−21.24, 30.51) with an extension toward Silver Lake (`edgeRadius` in `src/geo.ts`), so of these places only campus and the near part of the fields can be reached on foot today. The others are tested through `site`.

The stars also appear in the fast-travel flight, in cube reflections, in the desktop mirror at Silver Lake, and through windows from inside every room, but not in the reflections of building windows.

## Art direction

A star is a soft round point 2.6 to 5.2 pixels across at 1080 lines, with no spikes, rings or cross. The brightest objects get their glow from the existing exposure pass, not from a painted halo. Colours are pale. Betelgeuse is a light orange, Rigel a light blue-white, and faint stars show no colour. The Milky Way is neutral grey with soft dark lanes, never purple or blue. There are no text or constellation lines. Nothing is taken from the material library.

Render the approved concrete street light from the art reference set beside the sky at night. The lamp must stay the brightest thing in the picture, and its pole must cut cleanly across the stars.

Every view uses the same draw, with no reduced version for the flight or the cube. The only approximations are the two GPU tables, and check 14 limits their error.

Budget | Limit | Worst case
---|---|---
Draw calls, player view | 1 | 1, plus any passes below
Points, one view | 9,101 plus up to 256 registered | 5 planets + 9,096 stars; 1,422 stars on campus, 643 in Uptown and 3,129 at Laurel Creek
Triangles | 0 | 0
Cube reflection refresh | 6 calls | 6 × 9,101 = 54,606 points, on almost every drawn frame when the clock runs
Silver Lake mirror | 1 call | 1 more at each mirror update
Flight | 2 calls | 2 while the main and flight scenes are blended
Milky Way texture | 0.67 MiB | 1024 × 512 × 4/3 for mip levels = 0.667 MiB
Tables | 0.01 MiB | (32 × 16 + 128) × 8 = 5,120 bytes
Vertex data | 0.25 MiB | (9,101 + 256) × 12 = 112,284 bytes, held on the GPU and in memory
Total memory | 2 MiB | 0.67 + 0.01 + 0.22 = 0.90 MiB
Processor time per frame | 0.3 ms at the 95th percentile | chosen, not measured. Existing budget cases run by day, so the builder first records a night baseline in the views of check 18

Bake the Milky Way map to 1024 × 512 in equirectangular J2000 coordinates and in one 8-bit channel. The stored value t, from 0 to 1, means M = 1.424e-3 t² cd/m². The top is then 19.7 mag/arcsec². Scale the source so that the 99.5th percentile, weighted by the area each pixel covers on the sphere, equals 20.7 mag/arcsec². That makes t = √(5.67e-4/1.424e-3) = 0.631, or 161 of 255. Ship it as a lossless PNG and upload it as uncompressed `R8`, because block formats can show blocks in a dark gradient. Wrap it horizontally and clamp it vertically.

## Milestones

```json
[
  {
    "title": "Real stars and planets replace the random sparkle",
    "goal": "Bake the star catalogue, compute the five planets, and draw both at their true directions, brightness and colour for the current date and place, using the full sky brightness rule without moon, snow or lamp terms. Hide them by day, behind cloud, behind world geometry and behind the moon disc. Delete the old star lines, add the companion hook to the sky, and provide the service basics, the test control and the check script."
  },
  {
    "title": "Skyglow, moonlight, snow, haze and lamps thin the stars",
    "goal": "Vary the visible stars by place through the skyglow hook and its fallback, and add the moon, snow, visibility and lamp glare terms with dark adaptation, so the counts match the table for all seven named places."
  },
  {
    "title": "Twinkle near the horizon",
    "goal": "Add the flicker and slight colour change that grow toward the horizon, keep planets steadier than stars, stop with pause, and switch off with the reduced motion setting."
  },
  {
    "title": "The Milky Way in dark places",
    "goal": "Bake the Milky Way map and add the band to the sky so it is absent in Uptown, barely present on campus and visible at Laurel Creek, and is hidden by moonlight and cloud."
  },
  {
    "title": "Every view across the map, failure handling and hooks",
    "goal": "Carry the sky into the fast-travel flight, reflections and views through windows, handle failed and late loads and restarts, finish the hooks for telescopes, meteors and events, and confirm the budget."
  }
]
```

## Acceptance checks

None of these checks was run. The expected numbers were computed from the rules above with the real catalogue, `orbits.ts` and `optics.ts`.

`walk.starsQA`, the stars and the check script do not exist today. Milestone 1 supplies `node tools/things/stars-and-night-sky/check.mjs --case N --out DIR`. The capture harness's `record` cannot call page functions, set reduced motion or return linear values, and it stops on any failed request. So the script opens its own page as `tools/things/sky-and-atmosphere/check.mjs` does, with a view build, `?qa`, `window.__take = {seed: 17}`, a fixed page clock, a routed `/conditions` reply and `walk.freeze()`. The page then draws only on `walk.render()`, and one tick is `walk.update(1/60)`. Run on Ralph in Chrome at 1920 × 1080 and pixel ratio 1 unless a check says otherwise, with an empty profile, the en-CA language and the Toronto time zone.

Every check starts the same way. Go to the player position with `walk.go(x, z, yaw, pitch)`. Set the instant with `walk.clockQA.pin(instant, 'Clear')`, also whenever a check changes the time. Pin `cloud: 0, wind: [0, 0], snowDepthM: 0, visibilityM: 30000` with `walk.environmentQA.replacePins('stars-check', …)`, and pin cloud 1 there when a check asks for it. Call `walk.starsQA.reset()`, `eye(5.2)`, `visibility(30000)`, `glare(0)`, `isolate('off')` and `twinkle(0)`. Call Playwright's `page.emulateMedia` with reduced motion on, which removes twinkle, for every check except 10, 11 and 15. Pins that belong to milestone 2 or 3 do nothing before that milestone. Wait for the terrain and font loads and `starsQA.settled()`. Hold no keys. The simulation stays at tick 0 unless a check gives a timed sequence. Read linear values by drawing into the float target that `walk.skyQA.audit.target(width, height)` returns.

Three cameras are used. P is the normal player camera with the player at (57.8, 58.1). W is a fixed camera at x 57.8, y 74, z 58.1 m with a 56° vertical field, above the campus roofs. Z is W with pitch −π/2, looking straight up. Yaw 0 looks north and positive yaw turns west. Negative pitch looks up. Turning P never moves W or Z. Place W and Z with `starsQA.view([x, y, z, yaw, pitch])`, and return to P with `view(null)`. The point is open ground 17.6 m from the nearest building in the map data. Expected pixels for P come from the arm rule in `src/camera.ts` on flat ground and are nominal. In P, require a body within 2 pixels of the pixel that `project` gives, and report its distance from the nominal one. If `project` says that world depth covers it, require no star light there instead and report it as covered. "October" and "February" mean the two instants under Coverage. A pixel is x from the left, y from the top.

1. Milestone 1. The file and counts. Run the bake twice from the downloaded catalogue. Expect identical bytes, a length of 9,096 × 12 = 109,152 bytes, and the ten counts under Stars. Expect HR 2491, Sirius, as the first record.

2. Milestone 1. Planet positions. Call `bodies` for the point (0, 0), which is 43.47° N, 80.542° W, and compare with Horizons. Require each azimuth and altitude within 0.15° and each magnitude within 0.05. The computed results already differ by at most 0.106° and 0.019 magnitude.

   Body and UTC time | Azimuth | Altitude | V
   ---|---|---|---
   Saturn, 2026-10-11 03:00 | 142.697° | 41.972° | 0.365
   Mars, 2027-02-07 03:00 | 102.974° | 32.710° | −1.039
   Jupiter, 2027-02-07 03:00 | 113.607° | 43.156° | −2.555
   Venus, 2026-07-07 01:45 | 274.193° | 16.063° | −4.103

3. Milestone 1. Player view. In October set P to yaw −2.489 and pitch −0.38. Saturn is at azimuth 142.59° and altitude 41.97°, with a nominal pixel of (959.8, 326.0). In the map data nothing on that bearing rises above about 3°, so it must not be covered. Isolate Saturn. Its margin is 4.893 − 0.364 − 0.113 less the small loss from the brighter sky at 42°, which gives e = 4.252. P = 0.035 × (10^0.8504 − 1) = 0.213, d = 2.6 + 0.4 × 4.252 = 4.30 pixels, and the summed luminance flux in a 56° view is 0.2177 × 4.30² × 0.213 = 0.858. P's field is wider, so the expected flux is 0.858 × (tan 28°/tan(fov/2))², which is 0.787 at the nominal 58.1°. Require the flux within 10%. In the normal frame no random sparkle remains and Saturn is a single pale point.

4. Milestone 1. Wide view. In W draw October at yaw 0 and pitch −0.6, and then February at yaw −3.14 and pitch −0.6. In October Polaris is at (970.0, 372.2). In February Orion must be recognizable with Sirius at (959.5, 621.7), Betelgeuse at (1194.5, 175.3), Bellatrix at (1345.6, 191.3), Rigel at (1378.1, 480.7) and Saiph at (1214.9, 500.9). Require each within 1.5 pixels. Betelgeuse is visibly warmer than Rigel. Then set the time to 04:00 UTC on 11 October. Vega (HR 7001) moves from altitude 42.27° and azimuth 287.78° to 32.12° and 295.12°, within 0.05°, and Polaris moves less than 1°.

5. Milestone 1. Dusk and day. In W with yaw 1.498 and pitch −0.18 use 6 July 2026. At 13:00 EDT the count is 0 and Venus has e = −0.790. At 21:30 the sun is at −4.480°, μ at the zenith is 11.23, L is 0.89 and the count is 4. At 21:45 the values are −6.607°, 14.11, 2.52 and 22, and Venus is at (960.3, 437.7) with e = 6.025 and P = 0.035 × (10^1.205 − 1) = 0.526. At 22:00 they are −8.649°, 16.42, 3.40 and 71. Require angles within 0.01°, μ and L within 0.02 and counts within 2. The moon is more than 15° below the horizon at all three evening times, so milestone 2 must not change these values. For the player view, set P to the same yaw and pitch at 21:45. In the map data the Dana Porter Library fills that bearing up to 25.6°, and Venus is at 16.07°, so require `project` to report Venus as covered and no star light at its pixel.

6. Milestone 1. Edge cases of covering. In October in W at yaw 1.26 and pitch −0.6, record the flux of Vega. Call `moon` with Vega's direction (−0.70460, 0.67268, −0.22592) and require zero. Move that direction by 0.014 rad and require the first flux again. Reset, and then set cloud to 1 and require zero star flux in the whole frame. Turn P through a full circle in eight steps of π/4 at pitch −0.1. For every body that `project` reports as covered, require no star light at its pixel, which shows that roofs and trees hide stars.

7. Milestone 2. Counts by place. Keep Z fixed. For each of the seven places in the Coverage table call `site`, and read `current()` for October and February. Require μ and L within 0.01 and each count within 4. The arithmetic for campus is a/N = 28.02, so B = 29.02 × 1.712e-4 = 4.968e-3 cd/m², μ = 18.343 and L = 4.55 + (0.343/0.5) × 0.5 = 4.893. For the player view, set P to yaw 0 and pitch −0.38, where Polaris has a nominal pixel of (969.7, 293.9), and switch from Uptown to Laurel Creek. Polaris must go from e = 1.972 to 3.379 and the frame must clearly show more stars at Laurel Creek.

8. Milestone 2. Moon, snow and haze, in W at yaw 0 and pitch −0.6. At 04:00 UTC on 26 October 2026 the moon is at altitude 59.89° and 0.999 lit. Require μ = 17.405, L = 3.985 and a count of 131 on campus, and 17.716, 4.280 and 224 at Laurel Creek. Return to October. With `snow(0.05)` the artificial part is multiplied by 2.5, so campus gives B = (1 + 70.06) × 1.712e-4 = 1.216e-2, μ = 17.371, L = 3.952 and a count of 106. With `snow(0.025)` the factor is 1.75 and the count is 164. Without snow, visibility of 25, 15, 4 and 1.2 km gives 335, 267, 69 and 1, and 150 m gives 0. Require μ and L within 0.02 and counts within 4.

9. Milestone 2. Lamp glare and adaptation, with P at yaw 0 and pitch −0.38 in October. With `glare` at 0, 0.05, 0.25 and 1 the losses are 0, 0.335, 0.75 and 1.5 magnitudes, and the counts are 355, 224, 132 and 53, within 4. Now settle at `glare(1)` and set `glare(0)` at tick 0. At tick 120, which is 2 s, G is 1.5 × e^(−1) = 0.552. At tick 360 it is 1.5 × e^(−3) = 0.075. Set `glare(1)` at tick 360. At tick 420 G is 1.5 − 1.425 × e^(−1/0.33) = 1.431. Require each within 0.03. In a repeat run open the map menu at tick 120, which pauses the game, call `walk.advance()` and `walk.render()` 300 times and require no change of G. Do not use `walk.update` here, because it steps even while paused. Finally release `glare` and confirm that the sampled `light` equals `night-light-rendering` `at` at the player's head outdoors, and `environment-state` `at` inside one room.

10. Milestone 3. Twinkle by altitude, in October on campus, with bodies isolated one at a time. Record 600 frames at 60 per second by stepping `twinkle` from 0 to 10 s. Aldebaran (HR 1457) is at altitude 14.74°, where X = 3.91 and a = 0.04 × 3.91^1.5 = 0.309. Vega at 42.27° has a = 0.072. Saturn at 41.97° has 0.15 × 0.073 = 0.011. For each body divide flux by its value with reduced motion emulated. The ratio must stay within 1 ± a, its mean must be within 0.03 of 1, and its largest departure must be at least 0.6 a. Aldebaran must vary at least three times as much as Vega.

11. Milestone 3. Twinkle views. In W at yaw −1.41 and pitch −0.2, record 5 s at 60 frames per second in October. Low stars flicker independently and no two flash together. P at the same yaw shows the same. Release `twinkle` for the edge case. Open the map menu, call `walk.advance()` 180 times and require identical star pixels in W. Close it, turn on reduced motion with `page.emulateMedia` and require identical star pixels over 60 ticks with the clock pinned. Move the clock pin by one hour with `twinkle` frozen and require the twinkle factor of Vega to change only through its altitude.

12. Milestone 4. Milky Way map and orientation. Read the baked map. Its area-weighted 99.5th percentile must be 161 of 255, within 2. The mean M within 5° of galactic longitude 80°, latitude 0° must be at least twice the mean within 5° of the north galactic pole. In isolated mode at Laurel Creek in October, a line from Deneb (HR 7924) to the matching point of the map must agree within 0.2°. This test fails if the map is mirrored.

13. Milestone 4. Milky Way by place. In Z set `milkyWay(20.7)` in October and read linear luminance at the centre of the isolated layer. The ratio M/B is 5.67e-4 divided by B. Require 0 in Uptown (0.061, below the threshold of 0.08), 0.0004 on campus, 0.0097 at Laurel Creek and 0.0114 at Huron Natural Area, each within 0.0002. Restore the real map. W at yaw 1.26 and pitch −0.9 shows a soft neutral band at Laurel Creek, and none in Uptown. P at pitch −0.38 on campus shows no obvious band. As the edge case, use the full moon instant of check 8 at Laurel Creek, where M/B is 5.67e-4/8.85e-3 = 0.064, and require 0. Set cloud 1 and require 0.

14. Milestone 5. Tables against exact values. From W at yaw −2.489 and pitch −0.5, capture linear frames with the tables and with `exact(true)`, for October on campus, February at Laurel Creek, and the full moon instant on campus. Require the largest difference in any channel of any pixel to be at most 0.006 without a moon and 0.03 with it. In the final 8-bit frame require at most 3 steps of 255.

15. Milestone 5. Flight and reflections. Emulate `no-preference` for reduced motion, because the game skips the flight otherwise. In October start a flight from P with `walk.travel(0, {label: 'test', x: 246.28, z: -244.24, yaw: -1.15, pitch: 0.19})`, as `tools/things/sky-and-atmosphere/travel.mjs` does. Set `walk.skyQA.record.flight` to a function that, on its first call with a `mix` of 1, when only the flight scene is drawn, puts the camera at W's position with yaw −2.489 and pitch −0.5, calls `redraw()`, keeps the pixels and restores the camera. After landing render W at the same angles. Use `isolate('stars')`, a 56° field and linear values in both, and require the largest difference in any pixel to be at most 0.003, which is chosen. Start and cancel a flight ten times and require the same number of objects in both scenes and in memory as before. For the cube, draw W's position with a 90° field aimed at Saturn into float targets of 256 × 256 and 128 × 128 pixels, not the 8-bit cube itself. At 256 the scaled size is 4.30 × (256/1080) × 0.532 = 0.542 pixels, so P is 0.213 × (0.542/2.6)² = 0.0093. Flux times the solid angle of a centre pixel, (2 tan(fov/2)/height)², is then 8.3e-7 in both this view and W aimed at Saturn. Require agreement within 10%, of which up to 4.4% is pixel sampling. Then draw one real cube refresh and require the star mesh in all six faces. As the player view, stand 4 m from the parked car nearest to P in the traffic data, record its position, and confirm that it shows no flashing points while the camera turns by 0.5 rad over 60 ticks.

16. Milestone 5. Failures and restart, with W in October at yaw −2.489 and pitch −0.5. Call `teardown()`, set `fault('stars.bin','missing')` and call `start()`. Saturn appears at (959.8, 299.6) and no star is drawn. Step `starsQA.advance` by 5, 30, 120 and 600 s, and require `requests()` to show a first try and three more, after 5, 30 and 120 s, and then none. A second page sets the same fault from the address with `starsFault=missing` before the game loads, and must reach ready. Clear the fault, call `retry()` and require the count of 355 within 4. Repeat with `truncated`. With `late`, start, wait until the file is held, call `teardown()`, then `start()` without the fault, and then `release()` the held file. Require one star mesh, no use of the old result and no page error. Require the plain dome to stay visible throughout and `walk.things.ready` to stay true.

17. Milestone 5. Hooks. Call `pick` with the direction (0.45168, 0.66871, 0.59060) and a radius of 0.01 rad in October, and require Saturn first. The check reads the service through `starsQA.service`. Hold `lens(walk.skyQA.camera, 3)` for W and require more stars in W and no change in P. Release it and require the first frame again. Register one body of V = −3 at the zenith, require it to be drawn, abort its signal and require it gone on the next frame. A second registration by the same owner, a fifth owner and a 65th point must each throw. Subscribe one listener that throws and one that counts, and require the count to rise and the frame to finish. `current()` must name the fallback as its source, or `light-pollution-skyglow` when that is installed. Then set `starsQA.skyglow` to a stand-in that returns 28.02 N in every direction, and require L = 4.893 within 0.01 at Laurel Creek's `site` as well as on campus.

18. Milestone 5. Performance and memory. In October at `site(−2589, −2111)` use P at yaw 1.26 and pitch −0.38, and then W at the same angles. Take a paired run with the star mesh hidden and the Milky Way off, using the same scene, for 600 frames each after 120 frames of warm-up. Keep the clock pinned, so that no cube refresh falls inside the run. Leave `performance.now` real, and count calls over all passes by wrapping `renderer.info.reset`, as `tools/things/sky-and-atmosphere/check.mjs` does. The item must add exactly 1 draw call and 0 triangles per frame. It must submit 5 + 3,129 = 3,134 points. Then move the pin by one minute, force one cube refresh, and require 6 more calls from this item in that frame. Its processor time, measured through `scope` of `performance-budget` with the cost registered by `registerCost`, must be at most 0.3 ms at the 95th percentile. Total frame time, taken from before `walk.render()` until a one-pixel `readPixels` returns, may rise by at most 0.5 ms at the 95th percentile. Both limits are chosen and not timed. If two runs without stars differ by more than 0.5 ms, report the spread and take the median of five pairs. `stats()` must report at most 2 MiB. Repeat at 844 × 390 with emulated touch.

## Out of scope

- `light-pollution-skyglow`: the visible glow over the city and toward Cambridge and Toronto, lit cloud bases and the light grid's part in them.
- `moon-and-moonlight`: the moon's disc, phase, texture and light on the ground.
- `clouds`: cloud shapes and motion.
- `aurora-and-rare-sky-events`: meteors, aurora, eclipses and the space station.
- `hobby-stargazing`: looking straight up, constellation learning, telescopes and binoculars.
- `event-observatory-open-house`: the open evening at the observatory.
- `exposure-and-tonemapping`: exposure, bloom and the tone curve.
- `night-light-rendering`: lamps and their light level.
