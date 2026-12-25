# Light pollution and skyglow

## Summary

This item adds the light that cities throw up into the night sky. It brightens the sky by a different amount at every place in Waterloo and Kitchener, using a published map of artificial sky brightness. The sky low toward Cambridge and Toronto carries a dome of glow, low clouds turn orange-grey from below, and snow makes the whole night much brighter. It also gives other features one shared answer for how bright the sky is at a point and in a direction. Stars, stargazing, clouds, outdoor night fill and exposure use that answer. The lamps themselves and the pools of light they cast stay with [night-light-rendering](night-light-rendering.md).

## References

Web sources were read on 24 December 2026. "Search summary only" means that the page itself was not opened.

- [Light Pollution Atlas, David Lorenz](https://djlorenz.github.io/astronomy/lp/), 2025 edition, files last modified 6 August 2026. Take the ratio of artificial to natural brightness at the zenith on a grid of 1/120 degree. It is a model made from satellite data, not a set of measurements in Waterloo. The author asks sites not to conflate his zones with the Bortle scale, so show no Bortle numbers. No licence text was found, so Milestone 1 includes a permission step and a fallback.
- [EOG product licence](https://eogdata.mines.edu/files/EOG_products_CC_License.pdf), Colorado School of Mines. Search summary only: the annual VIIRS night lights are offered under CC BY 4.0 at 15 arc-seconds, with a free sign-in. This is the fallback source.
- [Jechow and others, Berlin transect](https://arxiv.org/abs/2202.08258), measured 28 to 30 March 2017. Take the twelve pairs of clear and overcast zenith brightness from the centre to 58.5 km out. Also take the colour temperatures, about 3400 to 4100 K under clear sky and 2800 to 3200 K under city cloud.
- [Jechow and Hölker, Snowglow, 2019](https://www.mdpi.com/2313-433X/5/8/69). Take the zenith values in Ludwigsfelde: 1.3 mcd/m² clear, 7.3 overcast and 244 overcast with fresh snow. The colour fell from 3400 K to 2600 K and then 2300 K. The 33-fold snow factor was measured under cloud, not under a clear sky.
- [Kyba and others, 2011](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0017307). Overcast sky was 10.1 times brighter in Berlin and 2.8 times brighter 32 km away. Take the lesson that cloud amplifies more over a brighter city.
- [Birriel and others, JAAVSO volume 42, 2014](https://www.aavso.org/sites/default/files/jaavso/v42n1/219.pdf). Search summary only: the relation, credited to Schaefer (1990), between sky brightness and the faintest star visible to the naked eye.
- [Overview of skyglow, John Barentine](https://www.johncbarentine.com/skyglow.html). Search summary only: brightness falls by a median of about 5% per hour through the night.
- [Walker's law](https://en.wikipedia.org/wiki/Skyglow). Search summary only: a town's glow falls with distance to the power −2.5.
- [Regional LED conversion](https://visibledark.ca/waterloo-region-led-street-lights-conversion/). Search summary only: most regional street lights are now 3000 K LEDs. The glow is therefore a muted warm grey under clear sky, not sodium orange.
- Place references from the wishlist: [campus grounds](https://uwaterloo.ca/sustainability/operations/grounds), [Huron Natural Area](https://www.kitchener.ca/parks-and-trails/parks/huron-natural-area/) and [Homer Watson Park](https://homerwatson.on.ca/visit/walking-tours/homer-watson-park/).
- Project sources: [sky-and-atmosphere](sky-and-atmosphere.md), [night-light-rendering](night-light-rendering.md), [time-of-day-lighting](time-of-day-lighting.md), [cloud-shadows](cloud-shadows.md), [clouds](clouds.md), [moon-and-moonlight](moon-and-moonlight.md) and the [dome shader](../../src/horizon.ts). Clouds and moon-and-moonlight are specs only: no code for either exists yet. `stars-and-night-sky`, `hobby-stargazing` and `power-outages` are wishlist entries without a spec.

## Player experience

On a clear summer night on Ring Road the sky overhead is a dull grey-blue. Looking southeast over the plaza, the low sky is clearly paler, because downtown Kitchener and Cambridge lie that way. A half-quarter turn left, toward Toronto, it is still pale. To the northwest, over the Laurel Creek reservoir and the farms, the low sky is darker and more stars show.

Today the game loads only the campus map, x from −1,455.54 to 1,571.69 and z from −1,411.57 to 1,467.61. The player can therefore walk the campus part of this now. The other places appear through the test controls until their map exists.

In Uptown Waterloo or beside Kitchener City Hall only the brightest stars survive. At Laurel Creek Conservation Area the zenith is less than half as bright as in downtown Kitchener, but the southeast still glows. When low cloud arrives over town the sky becomes a warm orange-grey ceiling, and trees and roofs stand dark against it. With fresh snow under that cloud the player can read the shape of a field or path without a lamp.

Nothing flashes or jumps. The glow changes smoothly as the player walks, travels, waits through dusk or watches a storm arrive. There is no control or prompt for it. The player notices it by looking up.

## Behaviour and numbers

### Units and coordinates

Use x metres east and z metres south of the campus origin, with longitude = −80.542 + x/80920 and latitude = 43.47 − z/111110. A bearing b is in degrees clockwise from north and an elevation e is in degrees above the horizon. The horizontal direction is (sin b, −cos b) in (x, z). Camera yaw is −b in radians and camera pitch is positive downward.

Luminance L is in millicandela per square metre (mcd/m²) and covers artificial light only. The natural sky is 0.174 mcd/m², a standard value chosen here to match the atlas convention that an unpolluted zenith is 22.0 magnitudes per square arcsecond.

### The brightness field

The field a(x,z) is the ratio of artificial to natural zenith brightness. Ship one crop with longitude from −81.9 to −78.2 and latitude from 42.3 to 45.0. That is 444 columns by 324 rows of 32-bit floats, or 575,424 bytes, held in memory once. The crop reaches about 110 km west and 190 km east of campus, which includes all of Toronto. Read it with bilinear interpolation between cell centres. Clamp positions beyond the outer centres to the edge. In this crop the lowest value is 0.026 and the highest is 83.82.

The two source tiles are `binary_tile_20_22.dat.gz` and `binary_tile_21_22.dat.gz` in `https://djlorenz.github.io/astronomy/binary_tiles/2025/`. Their SHA-256 values are:

- `5261893d8893e031fe35bec843d43a168cccfca60f3602398d85102efff87b18`
- `f96dd589754fa448ec882631d0ea0f2222eb2148d287f1f97f96408f476c5a16`

Each is a gzipped list of signed bytes d for 600 by 600 cells, starting at the southwest corner. The first value is 128·d[0] + d[1]. Going up the first column to row j, add d[600j + 1]. Going east along that row to column i, add d[600j + 1 + i]. Convert each sum v to a ratio with (5/195)·(exp(0.0195·v) − 1).

These values were computed from the 2025 tiles. Positions marked approximate are chosen points inside the named place. The builder checks them against project map data where it exists.

| Place | x, z in metres | a | Clear zenith, mcd/m² | mag/arcsec² |
| --- | --- | --- | --- | --- |
| Arts Quad | 57, 11 | 26.09 | 4.54 | 18.42 |
| Waterloo Public Square | 1585.2, 683.3 | 29.60 | 5.15 | 18.29 |
| Kitchener City Hall | 4012.3, 2026.8 | 32.12 | 5.59 | 18.20 |
| Conestoga Mall, approximate | 1214, −3111 | 24.66 | 4.29 | 18.48 |
| Fairview Park, approximate | 8254, 5078 | 31.82 | 5.54 | 18.21 |
| Sunrise Centre, approximate | 3237, 5356 | 26.45 | 4.60 | 18.40 |
| The Boardwalk, approximate | −1780, 4111 | 16.73 | 2.91 | 18.88 |
| Laurel Creek Conservation Area, approximate | −2751, −2111 | 13.30 | 2.31 | 19.11 |
| North campus fields, approximate | −1052, −1111 | 20.59 | 3.58 | 18.66 |
| Huron Natural Area, approximate | 5098, 7944 | 25.34 | 4.41 | 18.45 |
| Homer Watson Park, approximate | 9306, 7667 | 26.56 | 4.62 | 18.40 |

Two facts in this table limit the want line. Huron Natural Area and Homer Watson Park are darker overhead than downtown Kitchener by 21% and 17%, but they are about level with campus. The Boardwalk is a bright power centre on the ground, yet its zenith is darker than campus. Do not paint in a darker or brighter zenith to hide this. In the two parks the darker feel comes from the direction of the glow, as computed below, and from having no lamps nearby.

### Clear sky by direction

The zenith value alone cannot make a dome, so spread it along each view ray. Air at each point on the ray glows in proportion to the field on the ground below it.

Let R = 6,360,000 m be the Earth's radius and y the observer's height above the vertical origin, clamped to [0, 30,000] m. For visibility V in metres, clamped to [1000, 30,000], use the green coefficients from sky-and-atmosphere: molecular G = 13.558e-6 per metre and aerosol M = ln(20)/V − G. At height h the molecular part is m = G·exp(−h/8000) and the aerosol part is q = M·exp(−h/1200).

Follow the ray for a length S until it reaches 30,000 m. Divide it into 32 steps with ends at S·(i/32)² for i from 1 to 32. For a step of length D and midpoint s:

- height h = max(0, √((R+y)² + s² + 2(R+y)·s·sin e) − R)
- extinction k = (m + q)·D
- weight w = (m + 0.9·q)·D·exp(−τ − k/2), where τ is the sum of k over the earlier steps
- ground point = observer + s·cos e in the horizontal direction of the ray

The directional ratio is A(e,b) = Σ w·a(ground point) ÷ Z(V). Z is the sum of the same weights for a vertical ray from y = 0. The clear luminance is 0.174·A. For e below 0 use e = 0. At y = 30,000 m the ray length, and so the glow, is zero.

This is a chosen approximation. It treats the zenith field as the light entering the air above each place. It gives these results on a clear night with V = 30,000 m, y = 0 and e = 10°.

| Observer | Brightest bearing and A | Darkest bearing and A | Ratio |
| --- | --- | --- | --- |
| Arts Quad | 115°, 95.5 | 285°, 36.0 | 2.65 |
| Uptown Waterloo | 115°, 96.3 | 280°, 46.5 | 2.07 |
| Kitchener City Hall | 115°, 94.6 | 10°, 56.3 | 1.68 |
| Laurel Creek | 115°, 82.7 | 290°, 20.0 | 4.13 |
| North campus fields | 115°, 91.6 | 290°, 28.0 | 3.27 |
| Huron Natural Area | 70°, 94.7 | 200°, 39.0 | 2.43 |
| Homer Watson Park | 65°, 91.7 | 205°, 47.3 | 1.94 |

From campus the bearing to Cambridge is 123° and the bearing to Toronto is 78°. Along the Toronto bearing at e = 5°, A is 100.4. It falls to 85.9 when every cell east of x = 55,000 m is set to 0.5. The Greater Toronto Area therefore supplies about 14% of that glow and nearer towns supply the rest. Do not draw a separate Toronto dome. The glow at 285° is much weaker, so the player still sees a brighter sky to the east.

At the zenith over the Arts Quad, A is 26.05 at y = 0, 24.03 at 202 m, 21.14 at 545 m, 18.13 at 1000 m, 8.05 at 5000 m and 4.10 at 10,000 m. The glow fades by itself as the player rises in fast travel. Flights stay below about 545 m today, so the player sees at most a fall of about a fifth. The higher values are for tests and later use.

### Cloud lit from below

Until clouds is built use a base height H of 1000 m, chosen as a typical low overcast base. After that use the base that clouds reports, clamped to [200, 6000] m. Its spec chooses 600 m for Overcast, 800 m for Rain and Snow and 1200 m for Partly cloudy. For an observer below H, find the ground point Q under the place where the ray meets H on the curved Earth. Let T be the transmission exp(−τ) to that place, using 16 equal steps. The ceiling ratio is A′ = T·a(Q) + (1 − T)·a(observer). The second part is chosen so that haze close to the player takes the local brightness.

With L₁ = 0.174·A′ the cloud luminance is:

`Lc = L₁ × max(1, 4.14 × clamp(L₁, 0.26, 11.3)^0.63)`

The constants are a least-squares fit in logarithms to the twelve Berlin pairs, 4.14·x^1.63. The clamp is the measured range. At L₁ of 0, 0.26, 1, 5.59, 11.3 and 14.58 the factor is 1.77, 1.77, 4.14, 12.24, 19.07 and 19.07. The fit is loose: at 11.3 it gives 215 where 285 was measured, and at 1.9 it gives 11.8 where 3.8 was measured. Over downtown Kitchener the zenith becomes 68.4 mcd/m². Over Laurel Creek it becomes 16.2.

An observer at or above H sees no lit underside, so use Lc = 0. Fade from full to zero over the 40 m below H, a chosen length, so that a camera rising through the base does not step. A longer fade would reach down into normal flight height under a 600 m base.

Mix by cover c, from 0 to 1, after the snow gains: L = (1 − c)·L_clear + c·L_cloud. City cover is the `cloud` value of environment-state itself: 0 for Clear, 0.45 for Partly cloudy and 1 for Overcast, Fog, Rain and Snow when the player sets the weather. Do not use smoothstep(0.06, 0.51, cloud) for it. That is the strength of the dome's cloud mask and is already about 0.95 at Partly cloudy.

### Snow

Let s = clamp(snow depth in metres / 0.05, 0, 1), the same ramp as the existing snowpack uniform in `src/atmosphere.ts`.

Take care with the depth. Without a weather report, `environment.current().snowDepthM` is above 0 only while snow falls: 0.05 m for the manual Snow setting, then 0 when the storm ends. `surface-weather-layer` keeps the lying snow after that, but its public service does not give the depth. Add one read there, `openSnowDepthM()`, which returns `sample(1, 1).snowDepthM` from its internal winter record. Use the larger of that and the city value. A pinned city value wins over both. If the read is not accepted, use the city value alone and record that the glow loses its snow gain when the storm ends.

Ground albedo is p = 0.12 + 0.48·s. The bare value is chosen for mixed pavement and grass. The snowy value of 0.60 is chosen to be lower than fresh snow because roads are ploughed. Assume 2% of lamp light goes straight up, chosen for shielded LED heads.

- Clear gain = (0.02 + 0.98·p) / 0.1376. At s of 0, 0.5 and 1 it is 1, 2.71 and 4.42.
- Cloud gain = clear gain × 0.928 / (1 − 0.6·p), for repeated bounces between snow and a cloud of albedo 0.6. At s of 0, 0.5 and 1 it is 1, 3.21 and 6.41.

Apply these gains after the cloud formula. They are deliberately below the 33-fold measured case in Ludwigsfelde, because that much gain would turn a street night into day. Over the Arts Quad, overcast with 0.05 m of snow gives 311.6 mcd/m² at the zenith against 4.5 on a clear bare night, a factor of 69.

### Time of night

Multiply a by n(t), where t is the local clock time in hours at the projected instant. Values between the listed times are as stated.

- From 22:00 to 04:00 use n = 0.95 raised to the hours after 01:30. This gives 1.197 at 22:00, 1.137 at 23:00, 1 at 01:30 and 0.880 at 04:00.
- From 04:00 to 07:00 rise linearly to 1.197, chosen for people waking and traffic starting.
- From 07:00 to 22:00 hold 1.197.

The atlas is tied to 01:30, chosen as the approximate time of the night satellite pass. Every piece joins its neighbour at the same value.

Multiply the final visible result by the existing twilight value, which is 0 by day and 1 when the sun is 10° or more below the horizon. Queries return the physical luminance before this gate and the gate as a separate field.

### Lamps that go out

Read lamps from night-light-rendering, keep the records whose `gate` is `automatic`, and group them by atlas cell. The records hold no designed output, so remember the largest candela × dimmer seen for each lamp ID and use that as its design value. For a cell with at least 10 such records, let g be the sum of candela × dimmer over enabled lamps, divided by the sum of the design values. Clamp g to [0, 1]. Other cells use g = 1. A record that its owner removes leaves both sums, because removal is not a power cut. Never use `effectiveCandela`, which already contains twilight.

The service also notifies on every clock change with empty lists, and lists every automatic lamp when twilight changes. Recompute only when a listed lamp's candela, dimmer, enabled state or presence has really changed. Lamps exist only for the loaded campus map, so every other cell stays at g = 1. No feature cuts power today. The rule waits for `power-outages`, and the test control drives it until then.

The threshold of 10 is chosen so that one broken lamp in a sparse cell has no effect on the sky. Do not multiply by twilight here, because the gate above already does that.

For each cell C within 30 km of a changed cell use:

`a(C) = a₀(C) × (1 − Σ share(d) × (1 − g))`

Here share(d) = (d² + 1)^−1.25 with d in kilometres, divided by the sum of the same term over every cell within 30 km. The exponent follows Walker's law and the 1 is chosen to avoid a peak at zero distance. With cells of 0.6743 by 0.9259 km that sum is 16.47. One dark cell lowers itself by 6.07%. A dark block of three by three cells lowers its centre by 27.8%. Ease toward a new target over 2 s, chosen to match lamps dying across a district. This only removes light, since the atlas already includes every normal lamp.

### From luminance to the picture

The game's night sky is painted much brighter than a real one, so real luminance must be compressed. For L in mcd/m² the added scene-linear luminance is:

`D = 0.006 × u / (1 + u/40), where u = L^0.75`

The constants are chosen. They make the downtown zenith add about twice the existing clear night floor, whose linear luminance is about 0.0116, and stop snowy cloud from looking like day. D is 0 at 0, 0.0059 at 1, 0.0296 at 10, 0.1060 at 100 and 0.1959 at 1000, and it can never reach 0.24.

Multiply D by a tint of luminance 1:

- Clear sky (1.150, 0.976, 0.792), from 3700 K.
- Bare ground under cloud (1.300, 0.944, 0.668), from 2800 K.
- Snow under cloud (1.531, 0.885, 0.577), from 2300 K.

Each is the kelvin colour from night-light-rendering, scaled to luminance 1 and mixed 35% toward grey. That share is chosen to give orange-grey and not orange. The first two temperatures lie inside the Berlin ranges and the third is the Ludwigsfelde value. Move from the bare to the snowy cloud tint by s. Mix the clear and cloud tints by the share of L that came from cloud.

On the dome, let the present cloud detail show by multiplying the cloud part of D by clamp(0.8 + 0.4·layers, 0.8, 1.2), where `layers` is the shader's existing cloud detail sample. These limits are chosen. Leave this factor out of queries, reflections and test readbacks.

Add the result to the sky colour in linear space as the dome's last step. It is a plain sum, so the moon and stars keep their own light. Do not multiply it by the sky's daylight exposure gain. Apply a fixed grain of ±2% per screen pixel, taken from a hash of the pixel position without time, so that the slow gradient does not show bands.

### Stars and outdoor fill

For any direction the total sky brightness is μ = 22 − 2.5·log₁₀(1 + L/0.174) in mag/arcsec². The faintest visible star is N = 7.93 − 5·log₁₀(10^(4.316 − μ/5) + 1). For μ of 22, 19.11, 18.42 and 18.20 this gives N of 6.62, 4.86, 4.31 and 4.13. Moonlight is not included, and `stars-and-night-sky` adds it.

Until that item exists, thin the present stars. Let v = clamp((N − 2.5)/4.12, 0.05, 1) and replace the existing star value with max(0, star − (1 − v))/v. At v = 1 nothing changes. With clear sky, v is 0.40 in downtown Kitchener and 0.57 at Laurel Creek, at the zenith. The faint stars go first and the brightest keep their strength.

Skyglow also lights the ground slightly. Give time-of-day-lighting an extra sky colour of 1.5 × D × tint, using L at the zenith, and half of that for the light from below. The factor is chosen against the existing night sky strength. At the Arts Quad the extra luminance is 0.026 clear, 0.114 overcast and 0.234 overcast with snow, against about 0.087 from the present night sky fill.

### The table the renderer uses

Running 32 steps for every pixel is too slow for a phone, so build a small table on the processor with the same function the queries use. It has 96 columns and 54 rows with two half-float channels: L_clear and L_cloud after every gain. Column i holds bearing 3.75°·i and wraps. Row j holds elevation 90°·((j + 0.5)/54)² and clamps. The squared spacing is chosen to put detail near the horizon. The shader finds the row with √(e/90°), reads with linear filtering, and then applies the cover mix, D and the tint. Compared with the direct formula at the Arts Quad in 520 directions, the largest error of the clear channel was 0.96% at V = 30,000 m and 0.02% at 1000 m.

The step weights do not depend on bearing. Compute them once per row and reuse them for all 96 columns. Two trials of this method in Node on the authoring computer took 7.9 and 13.7 ms for one clear channel. That is a guide for slicing and not a measurement of the game. The cloud channel adds work that was not timed.

Start a new table when any of these changes from the values in the current one:

- The observer moves 100 m horizontally. Across four sampled places, a 100 m move changed A by at most 2.1%.
- The observer height or the cloud base changes by 50 m.
- Visibility changes by 5%, n by 1%, or s by 0.02.
- The lamp field or the atlas revision changes.

Drive this work from the sky draw, not from the feature's `update`. The host does not call `update` during travel, pause or freeze, but `prepareSky` still runs for every drawn frame and knows the camera that is drawing.

Build 4 columns per frame, so a table takes 24 frames. Then blend from the shown table to the new one over 0.4 s of real time. If inputs change during a build, finish it and then start one more with the newest inputs. Build the whole table in one frame only at start-up, after a jump of more than 2000 m, or on a QA request. When the twilight value is 0, build nothing and skip the shader work. When it first rises above 0, build in slices and hold the glow at 0 until the first table is ready.

Full and reduced detail use the same table and formula, so their skyglow is the same by construction.

## States and edge cases

- **Off by day.** At a sun altitude of 5° or more the gate is 0 and the picture is unchanged. Queries still answer.
- **Dusk and dawn.** The gate moves with the existing twilight ramp. Scrubbing the clock backward gives the same sky as arriving forward.
- **Waiting and time jumps.** Use the projected instant. A jump rebuilds once at the new time and never plays the hours between.
- **Weather change.** Cover, visibility and snow come from environment-state. Pinned values win.
- **Fog.** Visibility clamps at 1000 m, although the Fog setting is 150 m, and cover comes from the weather. Distant surfaces fade toward the sky's own air light, which holds no skyglow, so fogged ground would stay dark against a glowing sky. Shared change 7 adds the missing light.
- **Rain and falling snow.** Use the same cloud formula. Only snow lying on the ground changes the albedo.
- **Indoors.** The sky seen through a window has glow. The extra fill enters the outdoor sky slot, so time-of-day-lighting applies its own indoor treatment, which multiplies the sky light by up to 1.66.
- **Fast travel.** The observer is always the camera that draws the sky, so in flight it is the flight camera. On landing or cancelling it returns to the player position and builds at once if the jump exceeds 2000 m.
- **Outside the crop.** Clamp to the edge. Every edge is more than 90 km from both city centres.
- **Power cut.** Nothing causes one today. When `power-outages` turns lamps off through their `enabled` or `dimmer` state, the glow dims as described above and returns with them.
- **Start-up.** An error in any feature's `setup` stops every feature and the game start. Setup must therefore not wait for the atlas or throw because of it. Start the download, return the service at once with the constant below, and swap the field in when it arrives.
- **Atlas missing or damaged.** Check length and hash at load. Until a good file is in place use a constant a of 25.5, chosen as a middle value for the two cities, set `ready` to false and keep playing. Retry when the sky's own `retry()` is called. Do not show an error to the player.
- **Late load.** Ignore a file that arrives after the feature was released. A valid late file starts a normal build and blend.
- **Lost graphics context.** Keep the processor copy of the table and upload it again on restore.
- **Invalid query.** Non-finite positions or a zero direction throw RangeError. Heights and elevations are clamped as stated.
- **Restart and save.** Everything derives from place, clock, weather and lamps, so save nothing. The same inputs give the same result after a reload. The two exceptions are history held elsewhere: snow left by an earlier storm, and lamps that were already off when the feature first saw them.
- **Subscriber error.** Catch it, log it once and continue with the other subscribers.

## Interfaces

### Files and service

Keep code in `src/things/light-pollution-skyglow/`, tools in `tools/things/light-pollution-skyglow/` and the field in `public/assets/things/light-pollution-skyglow/`. Put the pure formulas in one module without Three.js so that tests can call them. The bake tool downloads the two tiles, checks the hashes, decodes and crops them, and writes the field with a JSON record of source, date, bounds, units and hash. It must give the same bytes on every run. The game never contacts the atlas site.

Expose `ctx.get<Skyglow>('light-pollution-skyglow')`:

- `at(point, direction, cover?)` returns `{revision, ready, gate, clear, cloud, cover, luminance, magnitude, faintestStar, displayRGB}`. The optional cover is the value on that ray. Without it the city value is used.
- `ground(point)` returns zenith luminance, zenith magnitude, the approximate light on level ground in millilux, and the fill colour. For the ground light use 2π × L_clear and π × L_cloud, mixed by cover, as in the Berlin paper.
- `cloudBase(point)` returns luminance and linear colour under a cloud at a world position, using a at that x and z. This is for volumetric clouds and low scud.
- `subscribe(owner, fn)` reports each new revision once and returns a disposer that can be called twice.

Results are immutable. Duplicate owners throw. Queries use the direct formula and do not read the graphics card.

### What it reads

The feature's `requires` list is `environment-state`, `night-light-rendering`, `sky-and-atmosphere` and `time-of-day-lighting`, plus `surface-weather-layer` if the snow read is added. `ctx.get` throws for any feature outside that list, and a missing one stops the game start, so none of them can be absent while the game runs. The fallbacks below for a hook that is not accepted are choices made while building.

- `environment-state`: `current()` for `cloud`, `snowDepthM`, `visibilityM` and `instant`.
- `night-light-rendering`: `current()` and `subscribe`, read as described under lamps that go out.
- `clouds`: not built, so do not require it yet. Until then use H = 1000 m and the mask in the present dome. When it is built, add it to `requires` and read the base and cover from its planned `current()`, `at()` and `transmittance()`. Clouds does not call this item. Instead register once with its planned `registerGlow(owner, reader)`, where the reader returns the `cloudBase` display colour × gate. `replaceClouds` is then 1, the dome adds only the clear part, and the cloud pass dims that part and the stars. The light is then not counted twice.

### Shared changes

1. **`src/horizon.ts`.** Add the table, the previous table, the blend and the gate to the uniforms of Air, and one GLSL function that returns the glow for a direction and cover. In `firmament()` add the glow as the last step, after the legacy form's final `mix(lowSky, col, …)`, which would otherwise wash it out near the horizon. Cover on a ray is mix(vis × clamp(density, 0, 1), 1, blanket) × (1 − replaceClouds). Full overcast is then exactly 1 down to the horizon, although the mask's own density varies from about 0.68. A cover pinned for tests replaces this on every ray. Replace the star line as described. With no service bound the gate is 0 and every pixel is unchanged. This covers all three forms of the dome: table, analytic and legacy.
2. **Reflections, in `src/things/sky-and-atmosphere/renderer.ts`.** Windows in `src/buildings.ts`, `reflection()` in `src/graphics.ts` and `probeSky` in the ambient light item read the sky map texture directly, so a change to `horizon()` would miss them. Instead draw one composed map, unfolded at 191 × 108 with four half-float channels (165,024 bytes), that holds the air table plus the glow at city cover × gate. Publish it as `air.reflectionMap`. No caller needs a new texture slot.
   - The dome keeps reading the plain air table, so it does not add the glow twice. The renderer's uniforms share `air.airFold` and `air.airBasis` today. Give the dome and the compose pass their own copies, and while the composed map is published set the shared fold to 0 and basis to (1, 0).
   - Compose again when the air table or the glow changes. Add the skyglow revision to `air.reflectionKey` where `bind` builds it. Raise that revision at the start and end of a blend only, because each new key redraws six cube faces and the lake reflection.
   - In the analytic and legacy forms `physicalSky` is 0 and reflections use the sky photo. They get no glow. That is the stated fallback.
   - `src/park-water.ts` compiles without `REFLECT_SKY`. With `VIEW_COLUMN` it reads only the cube of the drawn sky, which already holds the glow, so leave it alone. In its other form, `mix(horizon(R), sky, .61)`, add the glow to the `horizon` part only.
   - The clouds spec also wants to combine this map with its panorama. Whichever item lands second extends the one compose pass.
3. **Sky provider.** The sky spec asks this item to supply emission through `registerLayer`. In the built renderer, any registered layer recomputes 20,628 sky rays on the processor whenever the player moves, and turns off the folded table. Clouds asks for an option that marks a reader as drawn elsewhere. Agree one form for both items, for example `{screen: false, segments: false}`. `screen: false` keeps the layer out of `layered()`, the fold tests and the frame's `zenith` and `horizon`, which already feed the lighting and the dome's clouds. `segments: false` keeps it out of `segment()`, so a wall across the street gains no sky light. The layer still counts in `skyAt`, `irradianceAt`, `sampleSky` and `reflectionProbe`. Its reader samples the processor copy of the glow table and returns one sheet at distance 0 with transmission 1 and light `displayRGB × gate`. The transport code adds a sheet at distance 0 before any air, so the glow is not dimmed twice. Other layers keep today's behaviour. Nothing in `src` calls `irradianceAt` today. If the option is not accepted, do not register, and let callers add `at().displayRGB × gate` themselves.
4. **Observer, in `thing.ts` and `renderer.ts` of the sky item.** Add one hook that `draw` and `prepareSky` call with `frame.origin`, the position of the camera in use. It drives the table build and gives the right observer for the player, flight, harness and `walk.skyQA` cameras. `flight.ts` only borrows the dome material and needs no change. The cube pass uses the same table as the main view.
5. **`src/things/time-of-day-lighting/`.** Add `bindSkyGlow(owner, reader)` beside `bindMoon`. Add its colour × gate to `skyRGB` and half of it to `groundRGB` before flash. `unchanged()` compares inputs only, so include the glow colour there or a new value is never published. Reject a second owner. Count a bad value as 0 and warn once. The sum is independent of the moon's. Without a binding the output is the same as today. If this hook is not accepted, leave the fill out and keep the sky.
6. **Exposure.** It measures the picture and needs no new input. Its adaptation will hide part of the difference between places, so checks on place values read the glow before exposure.
7. **Distant surfaces, in `src/things/sky-and-atmosphere/surface.ts`.** `throughAir()` fades every surface toward air light. Add one uniform colour × (1 − transmission) there: the mean displayed glow of the lowest table row at city cover × gate. Change the program key tag, now `-view-column-v2`, so that cached shaders are not reused. A single mean colour is chosen for cost and leaves a small mismatch toward the brightest and darkest bearings.
8. **`src/things/surface-weather-layer/service.ts`.** Add the `openSnowDepthM()` read described under snow.

### What it gives to later items

`stars-and-night-sky` uses `magnitude` and `faintestStar` for each direction, adds moonlight and removes the temporary star rule. `hobby-stargazing` can rank spots by `ground(point).magnitude`. It should use these real values, since the darkest listed place is only 19.11. `moon-and-moonlight` keeps its own light. `clouds` receives `cloudBase` through its own `registerGlow`. None of these consumers is built yet.

### Test controls

None of these exist today. Milestones 1 to 4 deliver them as each needs them. With `?qa` on a local host, expose `walk.skyglowQA`:

- `mode('on' | 'off')`, `pin({cover, snowDepthM, visibilityM, cloudBaseM})` and `clear()`. Pins act on this item only, and `clear()` also removes faults and forced lamps. Set the date with the capture harness case field `when`, because no running control changes it. Step the time with `walk.waterloo.set({sky, minute})`.
- `mirror(on)` adds a flat mirror test patch at the pose of check 16. Milestone 4 delivers it.
- `observe(x, z, y)` builds the sky as if the camera stood at another place, without moving the player. It allows visual checks of places that the loaded campus map does not contain.
- `lamps(cells, g)` forces the lamp ratio by cell. `fault('missing' | 'damaged')` and `retry()` test the file.
- `probe(bearing, elevation)` returns the service values and a float readback of the glow alone in that direction. The readback leaves out grain, exposure, bloom and tone mapping.
- `settled()` builds the table for the newest inputs in one go, finishes the blend and draws, then resolves. A frozen harness runs no frames of its own, so it cannot simply wait. It leaves the 2 s lamp easing alone. `stats()` returns builds, slice times, memory, file size and revision.

## Coverage

- **Whole map.** The crop covers every point in Waterloo and Kitchener, including places not yet streamed. No place needs hand painting.
- **Washed-out centres.** Uptown Waterloo, downtown Kitchener, Conestoga Mall, Fairview Park, Sunrise Centre and The Boardwalk come from the field at their own positions. The last keeps its true, lower value.
- **Domes.** Cambridge and Toronto come from the directional sum. Guelph and other towns inside the crop come with it.
- **Cloud and snow.** Both apply everywhere through one formula.
- **Dark places.** Laurel Creek and the north campus fields are darker overhead. At Huron Natural Area, bearing 200° is 2.43 times darker than bearing 70°. At Homer Watson Park, bearing 205° is 1.94 times darker than bearing 65°. The specs for those parks must not add lamps that do not exist.
- **Views.** The dome, its reflections, fast travel and every quality level use the same table.

## Art direction

A clear night over town should look like deep slate with a thin warm wash, paler and slightly brown near the southeast horizon. It should not look like sunset, and the edge of the dome must not be visible as a circle. The brightness falls smoothly toward the zenith and around to the northwest.

Low overcast over town is a dull orange-grey. The existing cloud detail must still show through it. Gaps between broken clouds are darker than the clouds. Snow makes the cloud warmer and lighter and makes roofs and trunks read as clear dark shapes. It still has to look like night: street lamps and lit windows remain the brightest things in view.

LED streets keep the clear glow a muted cream-grey. Avoid pure orange, purple or green. The benchmark is the night sky in GTA V: city haze low down, with the sky overhead keeping its own colour.

## Milestones

```json
[
  {"title": "Brightness field and shared formula", "goal": "Bake the cropped atlas with a recorded source, confirm permission or use the fallback data, and expose place, direction, cloud, snow, time and star queries with tests."},
  {"title": "Clear night glow on the dome", "goal": "Draw the directional glow table on every form of the sky dome, with smooth rebuilds, twilight gating, thinned stars, and test controls for remote places."},
  {"title": "Cloud, snow and lamp response", "goal": "Light low clouds from below, brighten snowy nights, follow the hour and power cuts, and add the outdoor fill hook with its fallback."},
  {"title": "Reflections, travel and full map", "goal": "Carry the same glow into reflections and fast travel, cover both cities, and pass the detail comparison and performance limits."}
]
```

For the permission step in Milestone 1, write to the atlas author and record the reply with the asset. If there is no permission when the milestone is ready to submit, do not ship his numbers. Instead take the EOG annual radiance, average it to the same cells, and convolve it with (d² + 1)^−1.25 out to 200 km, with d in kilometres. Scale the result by one factor so that the mean clear zenith at Waterloo Public Square and Kitchener City Hall is 5.4 mcd/m², chosen to keep the same artistic level. Then regenerate the tables above and the place numbers in the checks with the same tools, and record the new values beside the asset.

## Acceptance checks

**Shared setup.** Use the capture harness with `?qa`, case `when` 2026-06-21T01:30:00-04:00, `sky` Clear, seed 1 and a 1600 × 900 view. The game camera has a 56° vertical field. Replacing `Date.now` alone does not set the game's date. Wait for `body.ready` and `walk.things.ready`, call `walk.freeze()`, await `walk.streaming.drain()`, then `walk.update(0, true)` and `walk.render()`. The harness and `walk.skyQA` exist today. `walk.skyglowQA` arrives with the milestones.

Unless a check says otherwise, pin V = 30,000 m, cover 0, no snow and g = 1, with H = 1000 m. The moon is below the horizon at 01:30. For any other hour pin `moonPhase` to 0 through `walk.skyQA.pin`. For cover 1 also set the sky to Overcast, so that the clouds and stars in the picture agree. Wait for `settled()` before reading.

The near pose is `walk.go(57.8, 58.1, yaw, pitch)`, which puts the camera about 5.7 m up by the camera code. The wide pose is `walk.skyQA.pose([57.8, 74, 58.1, yaw, pitch])`. Buildings may cover part of either view, so take values from `probe`, which ignores the scene. Values are for the 2025 atlas. The limit for a value is ±2% of it. That allows 0.96% for the table and the rest for half floats and the small shift of the chase camera.

1. **Milestone 1, data.** Run the bake twice. Both fields are 444 × 324 × 4 = 575,424 bytes and identical, and the record holds both source hashes. The minimum is 0.026 and the maximum is 83.82, each within 0.01.
2. **Milestone 1, places.** With y = 0, `ground()` returns the magnitudes in the place table within 0.02. Laurel Creek is 19.11 − 18.20 = 0.91 magnitudes darker than Kitchener City Hall. The ratio of their luminances is 13.30 / 32.12 = 0.41.
3. **Milestone 1, edges.** With L₁ at 0, 0.26 and 14.58 the cloud factor is 1.77, 1.77 and 19.07. At 22:00, 01:30, 04:00 and 07:00 n is 1.197, 1, 0.880 and 1.197. Use a limit of 0.01. The field at (1,000,000, 0) equals the field at the east edge on the same row. A position with NaN throws RangeError.
4. **Milestone 1, fallback.** Reload with the atlas request blocked. The game still starts, a is 25.5 at every place and `ready` is false. `fault('missing')` in a running game gives the same result and play continues. After `clear()` and `retry()`, `ready` is true and check 2 passes.
5. **Milestone 2, normal view toward Cambridge.** Near pose, yaw −2.007, pitch −0.1745, so the centre is at bearing 115° and elevation 10°. `probe(115, 10)` gives L of 95.34 × 0.174 = 16.59 and D of 0.0409. The colour is (0.0471, 0.0399, 0.0324).
6. **Milestone 2, normal view to the dark side.** Same position, yaw 1.309, pitch −0.1745, so the centre is at bearing 285°. L is 35.93 × 0.174 = 6.25 and D is 0.0216. The D of check 5 divided by this one is 0.0409 / 0.0216 = 1.89.
7. **Milestone 2, wide view.** Wide pose, yaw −2.15, pitch −0.1745. At bearing 123.2° and elevation 10°, L is 88.56 × 0.174 = 15.41 and D is 0.0391. In the glow readback no two neighbouring sky pixels differ by more than 0.001. The formula's own steepest step along this bearing is about 0.0001 per pixel. Turn to yaw 0 and confirm that no seam shows at north, where the table wraps.
8. **Milestone 2, remote places.** From the near pose use `observe` with a height of 5.7 m. The zenith D is 0.0200 for Kitchener City Hall, 0.0189 for Waterloo Public Square and 0.0107 for Laurel Creek. At Laurel Creek and elevation 10°, D is 0.0374 at bearing 115° and 0.0144 at bearing 290°.
9. **Milestone 2, stars.** At the zenith v is (4.13 − 2.5) / 4.12 = 0.40 for City Hall and (4.86 − 2.5) / 4.12 = 0.57 for Laurel Creek, within 0.02. Use `walk.skyQA.pose('zenith')`, which looks straight up from 74 m, with each place in turn under `observe` at 5.7 m. Do not use `walk.go` for this, because its camera sits behind the player on a boom and would drop into the ground. Every star seen for City Hall is also there for Laurel Creek, and Laurel Creek shows more.
10. **Milestone 2, edge case at dusk.** Step the clock from 20:00 to 23:30 with `walk.waterloo.set({sky: 'Clear', minute})`, one minute at a time, and call `walk.update(0, true)` after each. By the game's sun formula the gate is 0 at 20:00 (altitude 9.77°), 0.244 at 21:00 (0.18°), 0.671 at 21:30 (−4.24°), 0.966 at 22:00 (−8.35°) and 1 from 22:30 (−12.07°), within 0.005. It never falls on the way. At noon a capture with the item on matches one with `mode('off')` at every pixel.
11. **Milestone 3, normal overcast view.** Pose of check 5 with cover 1 and V = 15,000 m. The ceiling ratio is 28.64, L is 56.7 and D is 0.0818. The colour is (0.1063, 0.0772, 0.0546), so red divided by blue is 1.300 / 0.668 = 1.95. At the zenith L is 48.63, which is 48.63 / 4.52 = 10.8 times the clear value. Then pin the bases that clouds plans. At 115° and 10°, a base of 600 m gives L of 57.8 and D of 0.0825, and 800 m gives 58.2 and 0.0828.
12. **Milestone 3, wide snow view.** Wide pose, yaw −2.15, pitch −0.30, cover 1 and V = 15,000 m. Compare snow depths of 0 and 0.05 m. At the near zenith L goes from 48.63 to 48.63 × 6.407 = 311.6 and D goes from 0.0757 to 0.1559. In the wide view every sky pixel gets brighter in the glow readback, and none has a luminance above 0.24. Lit windows stay brighter than the sky.
13. **Milestone 3, edge cases for cover and snow.** At the near zenith with V = 15,000 m, cover 0.5 without snow gives L of (4.52 + 48.63) / 2 = 26.6 and D of 0.0543. Cover 1 with 0.025 m of snow gives L of 48.63 × 3.207 = 156.0. A depth of 1 m gives the same result as 0.05 m. If `openSnowDepthM()` was added, clear the snow pin and call `walk.environmentQA.replacePins('skyglow-check', {celsius: -5})`. Set manual Snow at minute 60, step to minute 75, which is longer than the 0.05 × 12,000 = 600 s that the layer needs, then set Overcast at minute 75. The city depth is now 0 and the lying depth is not, so the snow gain stays. Clear the pins afterwards.
14. **Milestone 3, power cut.** No real power cut can be set up today, so this check forces the ratio. Use `lamps` with g = 0 for the one cell that contains the Arts Quad. The field at that cell's centre becomes 1 − 0.0607 = 0.939 of its old value, within 0.001. For a block of three by three cells it becomes 1 − 0.278 = 0.722. Outside a freeze, the change takes 2 s without a visible jump, and the old value returns exactly when the lamps do.
15. **Milestone 3, ground fill.** At the near pose, outdoors, read the difference in `skyRGB` with the item on and off. The added sky luminance is 1.5 × 0.0173 = 0.026 clear, 1.5 × 0.0757 = 0.114 overcast and 1.5 × 0.1559 = 0.234 overcast with snow, each within 3%. At noon it is 0. Without the binding, time-of-day samples equal those of the earlier build.
16. **Milestone 4, reflections.** At the Ring Road pose `walk.go(280.32, -101.35, 0.67, 0.16)` call `mirror(true)`. Its patch, built in this milestone, stands in front of the camera, reads `air.reflectionMap` and is turned to reflect bearing 115° and elevation 10°. Turning the item on adds the clear glow colour that `probe(115, 10)` returns there, within 5%. The wider limit allows for the coarser composed map. A cube of the drawn sky gains the glow once, not twice. An ordinary building window at the same pose also gets brighter. In analytic mode the patch does not change.
17. **Milestone 4, fast travel.** Kitchener is not loaded, so use the route from the clouds spec. Start at (153.918780562, −369.626498451), yaw −2.645225839, pitch −0.22, and call `walk.travel(0, {label: 'Skyglow check', x: 17.65, z: 66.70, yaw: 0, pitch: 0})`. Its highest point is 443.138 m. Record each frame through `walk.skyQA.record.flight`. At 5.7 m the zenith ratio A is 26.40 at the start and 25.81 at the end, within 2%. The table's observer follows the flight camera within one rebuild, and the mean glow changes by at most 10% between frames unless travel clouds hide the view. Cancelling returns the values from before departure. Then use `observe` at (57.8, 58.1). A is 21.93 at 443.138 m, 18.13 at 1000 m and 8.05 at 5000 m, within 2%. With cover 1 and H = 1000 m, L_cloud is 0 at 1000 m and above.
18. **Milestone 4, whole map.** Query a 500 m grid over the box x −7000 to 18,000 and z −7000 to 16,000, chosen to contain both cities, with y = 0. Every result is finite and `ready`, and every zenith magnitude is between 18.0 and 20.4. The field gives 18.10 to 20.28 there, and 18.28 to 18.77 inside the loaded campus map. Use `observe` to save one clear and one overcast picture for each row of the place table.
19. **Milestone 4, detail comparison.** Capture the views of checks 5, 7, 11 and 12 at full and reduced detail with the same output size. The glow readback differs by at most 0.001 per channel at every sky pixel. In the final picture, with the item on, no sky pixel differs by more than 2 of 255 per channel.
20. **Milestone 4, performance.** Work outside the capture harness, which replaces `performance.now`, and without a freeze. On the reference Mac, first record a baseline before this item is added. Then record 600 frames after warm-up with the item on and off, in the near and wide poses and on a 1000 m night run along Ring Road from (280.32, −101.35). Record the run's path once and replay it for both. The median rises by at most 0.5 ms and the 95th percentile by at most 1 ms. A build slice takes at most 1 ms at the 95th percentile. The browser clock steps by 0.1 ms, so time batches of slices together and divide. Memory is at most 1 MB: the field is 575,424 bytes, the composed map 165,024 and the two glow tables 20,736 each, or 781,920 bytes before processor copies. The downloaded field is at most 600 kB. Standing still for 60 s with a stopped clock starts no build. Register the cost with `registerCost` from `performance-budget`. All these time limits are chosen to fit well inside the +2 and +4 ms that the sky spec allowed for the whole sky. None has been measured.

Checks 1 to 4 and the field part of check 14 can run without graphics. All values here were worked out from the atlas data and the formulas. None were read from the running game.

## Out of scope

- Lamps, pools of light, halos and light shafts in fog. Those belong to night-light-rendering and the fog items.
- The star catalogue, the Milky Way, planets and moonlight.
- The shape, motion and thickness of clouds, and lightning.
- City lights seen from above in fast travel.
- Measured sky brightness in Waterloo, seasonal differences in leaf cover, and changes from year to year.
- A stargazing activity, a map of dark places or any new control.
