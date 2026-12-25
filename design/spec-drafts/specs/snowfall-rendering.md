# Falling snow

## Summary

Falling snow in Waterloo and Kitchener looks different in different weather. A flurry is a few small dry flakes, a snowfall near freezing brings large tumbling clumps, and a squall drives fine snow almost sideways. Flakes follow the local wind, slow down behind buildings and circle in the sheltered air. At night they are dim until they cross real lamplight or headlights, where they brighten and take the colour of the lamp. A second layer of distant snow carries the motion out to 34 m, and the existing air model hides everything beyond it at the visibility the weather reports. This item replaces the look of the snow drawn by `src/atmosphere.ts` and keeps its particle family, its wind transport and its roof test.

## References

No footage was played or timed for this spec, because the computer it was written on cannot play video. Every motion value below comes from physical data, from the existing code or from a marked choice. The acceptance checks list what a person must confirm by eye in the running game.

- [Quantification and parameterization of snowflake fall speeds in the atmospheric surface layer](https://acp.copernicus.org/articles/25/16729/2025/), 25 November 2025. In its low-turbulence case 3 the median flake was 1.4 mm across, with quartiles of 1.1 and 1.8 mm, and the terminal velocity was 0.6 m/s, with quartiles of 0.4 and 0.8 m/s. Turbulence changed the mean settling speed between a 57.1% reduction and a 155.2% increase. Take the wide spread of fall speeds and the rule that turbulent air can hold flakes up.
- [Aggregate Terminal Velocity/Temperature Relations](https://journals.ametsoc.org/view/journals/apme/47/10/2008jamc1869.1.xml), October 2008. The publisher page refused an automated read, so the figures come from search extracts about this paper and the related 2007 Colorado study. The mass-weighted fall speed rose from about 0.9 to 1.3 m/s as air warmed from −5 to 0 °C. The same extracts give 0.4 to 1.2 m/s for natural aggregates measured by Locatelli and Hobbs in 1974. Take a faster fall for wet snow.
- [The Estimation of Snowfall Rate Using Visibility](https://journals.ametsoc.org/view/journals/apme/38/10/1520-0450_1999_038_1542_teosru_2.0.co_2.xml), October 1999, read as a search extract. At 2.0 mm/h of water the visibility ranges from 0.3 km in dry snow to 2.6 km in wet or rimed snow. Take the rule that snowfall rate alone does not fix visibility, so the weather's own visibility stays in charge.
- [Science of Snow, National Snow and Ice Data Center](https://nsidc.org/learn/parts-cryosphere/snow/science-snow), undated, read December 2026. Most snowflakes are under 1.3 cm across, and near freezing in light wind irregular flakes can approach 5 cm. It describes a squall as brief, intense snow that greatly reduces visibility, often with strong wind.
- [Snow squall warning](https://en.wikipedia.org/wiki/Snow_squall_warning), edited 9 December 2026. It quotes the Canadian criteria of at least 15 cm in 12 hours with visibility under 400 m. Take 400 m as the visibility at which snow reaches full density.
- [Snow squall warning for Waterloo Region](https://globalnews.ca/news/10372449/snow-squall-warning-waterloo-region-travel-advisory-guelph), 20 March 2024. The forecast gave peaks of 3 to 5 cm per hour, gusts to 70 km/h and sudden near-zero visibility. Take the local range. The weather system already reaches 4.907407 mm/h of water, which it treats as 4.907407 cm/h of new snow.
- [Practical Meteorology, section 18.3](https://geo.libretexts.org/Bookshelves/Meteorology_and_Climate_Science/Practical_Meteorology_(Stull)/18%3A_Atmospheric_Boundary_Layer/18.03%3A_Section_4-), page dated 19 May 2026. It gives the logarithmic wind profile and roughness lengths of 0.5 m for very rough ground and 1.0 m for suburban houses. Take the reduction from weather-station height to eye height.
- [Kitchener-Waterloo snowfall averages](https://currentresults.com/Weather/Canada/Ontario/Places/kitchener-waterloo-snowfall-totals-snow-accumulation-averages.php), the wishlist reference. The weather system owns these totals. This item does not use them directly.
- [GTA V snowy hillside clip](https://tenor.com/view/gta-gta-snow-gta-5-snow-gta-5-mountain-gta-mountain-snow-gif-11386796861282668193), 7 March 2025. The [surface weather spec](surface-weather-layer.md) counted 50 frames at 10 fps in this clip and reported flakes crossing a lit slope at frame 25, 00:02.5. That count belongs to that spec and was not repeated here. Take only the idea that lit surfaces and passing flakes read together.
- [Walking in a blizzard around Saint Denis, Red Dead Redemption 2](https://www.youtube.com/watch?v=527hT2sl05Q). The title was read but the video was not played and its date was not visible. Use it as a side-by-side comparison for squalls near buildings during the visual confirmation. No number here comes from it.
- [Weather system spec](weather-system.md), [wind field spec](wind-field.md), [night light spec](night-light-rendering.md) and [sky spec](sky-and-atmosphere.md), read December 2026. They supply the interfaces, poses, lamp values and visibility equation used below.

## Player experience

In a flurry I notice single flakes. They are small, separate and unhurried, and I can follow one with my eyes until it passes the player. The far side of the street stays clear.

In steady snow near freezing the flakes are clumps. They have uneven outlines, turn over as they fall and drop a little faster. Between them the smaller pale specks of more distant snow move in the same direction, so the snowfall has depth and does not stop at an invisible wall.

When a squall arrives the flakes shrink and stretch into short slanted streaks. The snow thickens and thins as gusts pass. Buildings down the street fade into white and return when the weather clears. I can still see the player, the pavement and the nearest door, and running, jumping and driving are unchanged.

Walking around the corner of a tower, I leave the stream and enter slower air. Flakes drift, curl back and briefly rise. Stepping out again puts me back in the stream. No flakes fall under a canopy or in a room, but I can see them through the window.

At night the dark air between lamp posts holds only faint flakes. In the pool under a street light they are bright and warm, and the lit cone is visible because snow is falling through it. Car headlights reveal a moving patch of snow ahead of the car. The wishlist phrase "camera light" means this lamplight near the camera. The game does not add a light to the camera.

A good version lets a person name the weather from a still picture. A bad version uses the same round dots everywhere, lets every flake glow in the dark, shows a box of snow travelling with the camera, slides flakes through roofs, makes every flake circle at the same moment, or turns a squall into a flat white screen with no movement in it.

There is no button, wait, warning or penalty in this item. The visible grades are flake size, count, slant, brightness and the distance at which buildings disappear.

## Behaviour and numbers

### What stays and what changes

Keep the `drops` mesh made by `particles()` in `src/atmosphere.ts`. Keep its 18,600 desktop and 8,300 touch-device instances, seed 41210071, 43 × 23 × 43 m camera volume, `snowpack` and `wetness` uniforms, roof test, draw order 6 and `transport` binding. Keep the source text of the rain branch byte for byte. The compiled program still gains the night-light functions described under Light, so the rain check compares pictures and not program text.

Replace only the snow branch's size, shape, opacity, colour and extra motion. Put the replacement shader text in `src/things/snowfall-rendering/` and select it on the same material with a `SNOWFALL` define. Do not replace the material object, because the wind field attaches to it. Without the define, the old snow branch compiles unchanged and is the fallback. Delete nothing until the last milestone passes, and even then keep the old branch as that fallback.

### Inputs

Read one city reading per presentation from `ctx.get('environment-state').current()`. Use `precipitation`, `rateMmH` as P in millimetres of water per hour, `celsius` as T and `visibilityM` as V in metres. Take U in m/s as the length of `wind-field.current().mean`, because that is the wind which moves the flakes. It can differ from the environment wind, for example when a wind fixture sets a base. Use the length of the environment `wind` when the wind service is missing. Read the presentation gain g, from 0 to 1, from the same `Conditions.presentation` that `Atmosphere.set` receives, and use 1 when it is absent. It is absent for manual weather and whenever precipitation or rate is pinned, so a gain fade can only be seen with simulated weather or the `gain` test control. Never read a weather state name to choose a look. A pin, a live report and the simulation then all behave the same way.

Let S(a,b,x) be the usual smoothstep: t = clamp((x − a)/(b − a),0,1), then t²(3 − 2t).

### Three kinds of flake

There are three looks, and they blend continuously.

- Wetness of the flakes is w = S(−3,0.5,T) with T in °C. The range is chosen so the simulation, which caps falling-snow temperature at −1 °C, still reaches a clearly wet look. At −3 °C or colder w = 0. At −1 °C, t = 2/3.5 = 0.571429 and w = 0.606414. At 0.5 °C or warmer w = 1.
- Wind-driven amount is b = S(7,12,U) with U in m/s. The range is chosen to start near the 30 km/h, or 8.33 m/s, that commonly raises blowing snow, and to finish just above 40 km/h, or 11.11 m/s. At 6.875 m/s, the strongest monthly wind in the weather system's steady state, b = 0. At 10 m/s b = 0.648. At the 13.75 m/s January blowing-snow wind b = 1.

For each flake use its existing seed value `id`, from 0 to 1. The drawn diameters are:

- Dry: 7 + 9 id² mm, so 7 to 16 mm with a mean of 10 mm.
- Wet: 18 + 27 id² mm, so 18 to 45 mm with a mean of 27 mm.
- Fine: 4 + 4 id mm, so 4 to 8 mm with a mean of 6 mm.

The drawn diameter is D = mix(mix(dry,wet,w),fine,b). These are about 3.5 times natural sizes of 2 to 4.6, 5 to 13 and 1.1 to 2.3 mm. The factor is chosen because the drawn flakes are a small sample of real snow, and a flake at natural size is under 1.5 pixels wide beyond 2 m at 720 lines. Wind wins over wetness because strong wind breaks clumps apart. The present quads are 18 to 54 mm wide before their distance growth. Remove that distance growth in the snow branch.

Base opacity is 0.75 dry, 0.90 wet and 0.55 fine, blended with the same w and b. Multiply it per flake by 0.7 + 0.3 fract(17.31 id). These values are chosen so that wet clumps look solid and fine snow looks thin.

### Number of flakes

The rate share is r = 0 when P = 0 and otherwise r = min(1, 0.10 + 0.90 √(P/5)). The square root and the 0.10 floor are chosen so that flurries stay visible and the heaviest hour nearly fills the budget. The squall share is q = b × min(1, 400/V). The density is f = max(r,q). When precipitation is not `snow` or `icePellets`, f = 0. The game gives `mixed` and `hail` a rain strength and no snow strength, so `snowpack` is 0 and the shared mesh runs its rain branch for them.

Draw the first ceil(f g N) flakes of N = 18,600, or 8,300 on touch devices, by setting `instanceCount` on the shared geometry. Put `instanceCount` back to N whenever `snowpack` is 0, the item is off or the fallback is running. Otherwise rain, which uses the same mesh, would lose drops. The seeds are random, so a prefix is an even sample. Fade each instance i by clamp((f g N − i)/(0.02 N),0,1), so flakes enter and leave gradually. The wind transport still advances all N flakes, so count changes never disturb a trajectory.

| Case | P mm/h | U m/s | V m | f | Whole flakes, desktop | Whole flakes, touch |
|---|---:|---:|---:|---:|---:|---:|
| Weakest flurry peak | 0.128205 | 5.73 | 3000 | 0.244115 | 4,540 | 2,026 |
| Manual Snow preset | 3.679218 | 2.5 | 1200 | 0.872032 | 16,219 | 7,237 |
| Heaviest steady hour | 4.907407 | 6.875 | 1200 | 0.991628 | 18,444 | 8,230 |
| Blowing snow at peak | 1 | 13.75 | 350 | 1 | 18,600 | 8,300 |

The table counts are floor(fN). The drawn count is one higher whenever fN is not whole, and that last instance is nearly transparent. At g = 0 nothing is drawn. Because b multiplies the visibility term, light snow in ordinary fog does not become a squall.

Move w, b and f toward new targets by at most 0.1 per real second. This rate is chosen so that a live report changes over seconds. The gain g is never delayed. Set all three immediately on first start, resume, fast travel, a time change of more than 2 s, a capture prepare and a plain `force` from the test control. A full change of w, b or f takes 10 s.

### Fall, drift and swirl

Keep the existing fall speed of 0.64 + 1.03 id m/s, which spans 0.64 to 1.67 m/s with a mean of 1.155 m/s. This lies inside the measured range once turbulence is included. Wet flakes fall up to 25% faster. The multiplier is k = 1 + 0.25 w, so fully wet snow has a mean of 1.44375 m/s and a maximum of 2.0875 m/s. The 25% is chosen because it is smaller than the measured rise from 0.9 to 1.3 m/s, and the existing mean is already above 0.9.

Never multiply elapsed time by a changing speed, because that would move every flake at once. Keep a fall clock Φ that starts equal to the particle clock and gains k dt each step. Use Φ in place of time in the vertical position only, in both `transport.ts` and the shader. Reset Φ to the particle clock whenever snow has zero gain. With w = 0 throughout a snowfall, Φ equals time exactly.

The particle clock is not `gfx.time`. While it is attached, the wind transport replaces the `time` uniform object on the `drops` material with its own phase object, shares that with the steam plume, and puts the old object back on release. Read `drops.material.uniforms.time.value` afresh at each use and never keep the object. In `transport.ts` the fall time appears in the predictor height, the corrector height and the receipt. `Step` values are also interpolated into substeps and replayed from `history` for a second camera, so Φ must be stored in `Step`, interpolated with it and replayed with it.

In play, `src/main.ts` advances the wind transport first, draws the atmosphere's view next and runs feature `update` functions last. A new k therefore reaches the transport on the next frame, which is accepted. A feature `update` does not run on `walk.update(0,true)` or under `windQA.stepTo`.

Keep the wind field's horizontal rule: a snowflake moves at 0.415 times the local wind at its centre. The wind field owns this value and its checks assert it. It is also physically reasonable. A logarithmic profile gives ln(2/z)/ln(10/z) = 0.415 between 10 m and 2 m for a roughness of z = 0.638 m, between the values for very rough ground and suburban houses. Do not add a second wind factor.

Keep the existing 0.57 m flutter unchanged, because the CPU and the shader both compute it. Add a swirl to the drawn position only. For a flake with transported horizontal velocity v, let its free speed be F = 0.415 U and define:

- lee = clamp((1 − |v|/max(F,0.04))/0.7,0,1). The 0.7 is the wind field's largest shelter reduction. Open air gives 0, full shelter gives 1 and an accelerated channel gives 0.
- R = 1.2 × min(1,U/8) m. The 1.2 m radius is chosen to be visible at street distance and smaller than a doorway's width plus its frame.
- ψ = 1.7 t + 2π(x + z)/9 + 1.2(s − 0.5), with t in seconds, x and z the transported centre in metres and s the second seed value. One turn takes 2π/1.7 = 3.696 s. The 9 m wavelength is chosen so neighbours curl together while the next bay of a building does something else.
- Offset = lee × R × (cos ψ, 0.35 sin ψ, sin ψ) in east, up and south metres.

At full shelter with U at least 8 m/s the swirl speed is 1.2 × 1.7 = 2.04 m/s from the clock term. A fully sheltered flake in a 10 m/s wind drifts at 0.3 × 4.15 = 1.245 m/s, so it visibly doubles back. The vertical part peaks at 0.35 × 2.04 = 0.714 m/s, which briefly lifts only the slowest flakes. With U = 0, R = 0 and flakes fall with flutter alone.

A gust reaches sheltered air too, so |v| rises and lee falls during it. In a 10 m/s wind a full gust crest raises fully sheltered wind to 5.83 m/s, which gives lee = (1 − 0.583)/0.7 = 0.595. The swirl weakens in the gust and returns after it, which is intended. When the `fallingWind` attribute is missing, use lee = 0 and draw no swirl.

Test the roof height at the final drawn position. A flake that swirls over a footprint is then hidden by its roof. Wind is still sampled at the transported centre, which can differ from the drawn position by at most 1.2 m. The receipt keeps reporting the transported centre, as the wind spec requires.

### Shape and motion blur

A flake turns about the view axis at ±(0.8 + 1.8 s) rad/s when dry and at half that rate when wet. Its width is multiplied by 0.55 + 0.45 |cos(ωt + 6.283 id)| with ω = 2.2 rad/s dry and 1.4 rad/s wet, so it appears to turn over. Both are chosen to be slow enough to follow. Compute each kind's motion from absolute time at fixed rates and blend the resulting shapes. Do not blend the rates.

Stretch each quad along its velocity as seen on screen. The exposure is τ = mix(1/960,1/240,b) s and the added length is L = min(60 mm, |velocity relative to the camera| × τ). The exposure times are chosen so calm flakes stay round and squall flakes become streaks. Multiply opacity by √(D/(D + L)). Fade the rolling and width change to none as b reaches 1. Camera velocity comes from successive camera positions and is zero on a cut, a teleport, a pause and in a recording camera that does not move.

At the peak of a January blowing snow, horizontal speed is 0.415 × 13.75 = 5.70625 m/s. With the mean fall of 1.155 m/s the total is 5.822 m/s, so L = 24.3 mm and a 6 mm flake becomes 30.3 mm long. Its path is atan(1.155/5.70625) = 11.4° below horizontal. In the manual Snow preset, 9 km/h is 2.5 m/s and the path is atan(1.0375/1.155) = 41.9° from vertical.

Never draw a quad narrower than 1.5 pixels. When the true width p is smaller, draw 1.5 pixels and multiply opacity by (p/1.5)². This keeps the same total light at each resolution and prevents sparkle. Keep the current distance fades, S(0.8,2,d) near the lens and 1 − S(14,21,d) far away, with d in metres.

### Distant snow layer

Add one instanced mesh named `Snow curtain` with 3,000 quads on desktop and 1,200 on touch devices. Seed it with 41210072. It fills a repeating 68 × 34 × 68 m volume around the camera, starting 12 m below it. Each quad is 0.9 to 1.6 m wide and shows one of 16 patterns of 14 to 24 tiny flakes. It faces the camera and does not rotate. These counts and sizes are chosen to put moving specks between the near flakes and the haze at one extra draw.

Draw the first ceil(f² g × 3000), so a flurry has 178 whole quads, the manual preset 2,281 and a squall 3,000. The square is chosen because distant grain should vanish faster than near flakes when snow is light. Opacity is 0.18 × (0.7 + 0.6 G), where G is `wind-field.current().gust(x,z)`, from 0 to 1, at the camera's east and south position. Do not use `sample(camera)`, because it returns zero wind and zero gust inside a room, and the snow seen through a window would change when the camera steps indoors. Opacity therefore runs from 0.126 to 0.234 as gusts pass. Use G = 0.5 when wind is missing. A pinned wind has no gusts and gives G = 0.

Move the whole layer with one CPU offset that adds 0.415 times `wind-field.current().mean` and one fall offset that uses the fall clock Φ at 1.155 m/s. It ignores local shelter because its specks are 12 m or farther away and wind-sheltered flakes in front of it carry the swirl. Fade it in with S(12,18,d), where d is the full distance from the camera, and out with 1 − S(28,34,h), where h is the horizontal distance, all in metres. The roof map covers 48 m each way, moves after 13 m and rounds its centre to a whole metre, so it always covers 48 − 13 − 0.5 = 34.5 m. Apply the roof test at each quad centre and fade each quad in over the first 0.6 m above that surface. Ordinary depth testing hides quads behind walls.

### Visibility

`sky-and-atmosphere` alone decides how distant things fade. It already turns `visibilityM` into transmission 20^(−d/V). Do not add fog, a screen overlay or a second extinction. At 50 m the green-channel transmission is 0.951297 for V = 3000 m, 0.882654 for 1200 m and 0.651836 for 350 m. At 200 m in a squall it is 0.180532.

The drawn particles add a little cover of their own inside 34 m. Estimate it as number per cubic metre times drawn area times opacity. The curtain contributes at most (3000/157,216) × 1.56 × (0.234 × 0.06) × 22 m = 0.0092. Wet near flakes contribute at most 0.437 × 0.00045 × 0.9 × 21 m = 0.0038. The sum of 0.013 is 0.43% of the ln 20 = 2.9957 that defines visibility. Keep the whole item below 2%, or 0.060, and make no correction to V.

Flakes themselves pass through the same air model as other custom materials. Keep the `<colorspace_fragment>` marker so its hook still applies.

### Light

Write scene-linear colour, as other world materials do. A flake has no single facing direction, so light it with the average over all directions.

By day read `time-of-day-lighting.at(camera)`. Flake colour is (0.5 skyRGB + 0.5 groundRGB + 0.25 sunRGB + 0.25 moonRGB)/π. This is a white sphere with reflectance 1.0, chosen to include the forward glow of thin ice. On 16 January 2026 at noon in full cloud with 0.05 m of snow, the sun is 25.27° high, the sky strength is 1.892 and the ground strength is 1.118. The colour is about (0.392,0.427,0.479). These values are calculated and not measured from a picture. Where the overcast sky behind a flake is brighter than this, the flake looks slightly dark, and against trees it looks pale. Both are correct. `at` can throw for a point it cannot light, so catch the error and keep the last good colour.

At night add lamps. Attach `receiver(air,material,'spray')` from night-light rendering and call `nightIrradiance(centre, vec3(0))` once per vertex at the flake centre. A zero normal receives light from every side. Multiply the result by 0.6, a chosen share for light scattered toward the eye, and limit its largest channel to 1.2 so flakes touching a lens do not become white discs. Skip the call for a flake that is already transparent. `receiver` adds the function and a `NIGHT_LIGHTS` define only while night lights are live, so wrap the call in `#ifdef NIGHT_LIGHTS`. There is no call that detaches a receiver, so attach it once for the life of the material and let `lamps(false)` and the fallback skip the term.

At 22:00 on that date under full cloud the sky and ground strengths are 0.252 and 0.084 and unlit flake colour is (0.0436,0.0475,0.0535). In the Ring Road pool at 18.2 lux the lamp term is 0.6 × 0.91 × (1,0.695,0.392) = (0.546,0.379,0.214). Red rises by (0.0436 + 0.546)/0.0436 = 13.5 times. This contrast makes snow collect visibly under the lamp. Vehicle lights, lit signs and windows work through the same records with no special case.

If the lighting service is missing, use the old colour from `src/atmosphere.ts`, (0.834,0.914,0.977) × (1 − 0.38 twilight). If night lights are missing, omit the lamp term.

## States and edge cases

- **No snow:** f g = 0. `drops.visible` follows its existing rule and the curtain is hidden. Nothing is sampled for the curtain.
- **Starting and ending:** the weather gain g raises and lowers the count. The outer half hours remain flurries because the weather supplies a small P. Flakes do not jump as the kind changes.
- **Squall:** the weather system has no separate squall state. Its blowing snow state, any pin and any live report with strong wind and visibility under 400 m all reach full density. `severe-weather-events` may supply stronger inputs through the same fields.
- **Warm snow:** the simulation stops at −1 °C. A live report, a pin or a later `temperature-and-comfort` reading can give up to 0.5 °C and reach w = 1. No fallback is needed.
- **Ice pellets:** draw them with b = 1 sizes and no width change until an item owns them. **Mixed and hail:** both reach the shared mesh as rain today and keep their present rain streaks, with f = 0 here. Drawing snow and rain together needs a second particle set, which belongs to `rain-rendering`. Hailstones belong to `hail`.
- **Roofs, canopies and rooms:** the existing roof map hides every flake below the highest surface at its position. A side-blown flake is also hidden under a canopy. The player standing indoors does not stop the snow outside, because the renderer uses the city reading. Clear glass and open doors show it by ordinary depth. Closed doors, walls and floors hide it.
- **Flakes and bodies:** a flake never collides with a person, car, wall or prop, and neither one is changed. Depth hides a flake behind a solid object. `snow-on-objects` owns snow that settles on clothes and cars, and ground cover never comes from these particles.
- **Season and time:** the item follows the inputs in every month. The manual Snow preset still works in July. Lamp response follows the night-light gate and not a clock hour.
- **Pause:** the particle clock stops and the picture holds still. The curtain, fall clock and easing also stop.
- **Time skip, sleep and fast travel:** set w, b and f immediately and reset the curtain offset. The wind transport already resets its own offsets. Fade both layers by 1 − S(30,50,camera speed in m/s), so a car at 28 m/s keeps its snow and the travel flight does not smear it. The flight's separate aerial scene has no flakes today and gains none. Its air model still carries the weather, and `fast-travel-sky-switch` owns the cloud holds.
- **Reduced motion:** set R to 0, hold G at 0.5 and set the exposure to 1/960 s. Snow still falls and drifts.
- **Second camera:** curtain offsets are shared by all cameras. Near flakes use the wind field's private replay, which exists only while the capture harness is running. A recording view must not advance either clock.
- **Invalid input:** keep the last valid look for a missing or non-finite T, U or V. With no valid look yet, use T = −3 °C, U = 0 and V = 1200 m. Report the field once. Environment state always supplies a finite rate today, so a missing P is a guard only. It uses the existing snow strength divided by g, called s, inverted as P = ((s − 0.204)/0.342)² for s above 0.27 and 0.0372 mm/h at or below it. With g = 0 nothing is drawn, so the division is skipped.
- **Startup failure:** an error that leaves any feature's `setup` stops every feature and the map, so `setup` must catch its own errors. Wrap each optional `ctx.get` as well, because it throws when a service returned nothing. If the atlas, the curtain or the new shader fails, remove the define, dispose what was created, report once and leave the old snow running. Try again only at the next start.
- **Shader failure:** Three only logs a shader that fails to link and does not throw. Detect it as `src/things/exposure-and-tonemapping/gpu.ts` does: set `renderer.debug.onShaderError` during one offscreen test draw and restore the earlier handler afterwards. Do not wait on `compileAsync`, because it polls timers that the capture harness freezes. `sign-face-generator` and `room-plates` poll at presentation frames for the same reason.
- **Stop and restart:** stopping unsubscribes, removes the curtain, disposes its geometry, material and atlas, removes the define and restores the fall clock to time. Every asynchronous step carries a start number. A result from an earlier start is disposed and ignored. Stopping twice is safe.
- **Lost graphics context:** keep the CPU state, upload the atlas and attributes again on restoration, and draw no curtain until they are ready.
- **Reload:** save nothing. The weather, clock and seeds recreate the same amount and kind of snow. Individual flakes need not resume their earlier positions.

## Interfaces

### Provided

Register `snowfall-rendering` as a feature `Thing` in the list in `src/main.ts`, with `requires` set to `environment-state`, `weather-system`, `wind-field`, `time-of-day-lighting`, `night-light-rendering` and `performance-budget`. All six exist in `src/things/`. Reach the mesh through `lightingScenes.get(ctx.city).drops`, the route the night-light feature uses for the same `Atmosphere`. Its service has these members.

- `current()` returns a frozen record with revision, instant, active, kind, w, b, density, nearCount, curtainCount, meanDiameterMm, visibilityM and gust. Kind is `fine` when b ≥ 0.5, otherwise `wet` when w ≥ 0.5, and otherwise `dry`.
- `classify({celsius,rateMmH,windMs,visibilityM,precipitation})` returns the target values as a pure function. It throws a `RangeError` for a precipitation kind that is not in the environment-state list, so a misspelled kind is never read as no snow.
- `subscribe(owner,fn)` sends the record after a committed change of kind, of active, or of density by at least 0.05. It returns an unsubscribe function. An error in one listener is caught and reported and does not stop the others. Listeners run during the frame, so they must only record the change and do slow work later.
- Active becomes true when density × g first reaches 0.02 and false when it falls under 0.01. The gap is chosen to avoid repeated events at the edge.

Consumers use it as follows. Except for `perception`, every item named in this list is only a wishlist entry today, with no spec and no code, so nothing calls this service yet and no milestone here waits for them.

- `snow-cover-accumulation` reads kind and w to choose wet or dry fresh snow. It takes depth from `weather-system.totals` and never counts particles. If the two disagree, the weather total decides.
- `weather-transitions` reads `active` and density to time the first flakes and may not set them. The weather gain decides the fade.
- `event-first-snow` listens for active becoming true while the player is present. For an off-screen first snowfall it uses the weather plan.
- `weather-audio` may read density, b and gust. `blowing-snow-and-drifts` owns snow lifted from the ground and may read b and `wind-field`. `perception` does not read the weather's visibility today. Its `senses.ts` accepts an optional visibility factor `V` on each point, from 0 to 1, and uses 1 when none is given. This item does not supply one and must not offer particle counts for it.
- `rain-rendering` shares the `drops` mesh. It may change only the rain branch and its `wetness` input. This item changes only the snow branch. `snowpack > 0` decides which branch runs, as now.

This item does not touch residents, conversation, gossip, resident memory or saved data.

### Used

- `environment-state.current()` and `subscribe` supply the input fields. `weather-system.current()` supplies the phase ID for the capture record only.
- `wind-field` supplies transported velocities in the `fallingWind` attribute, and `current()`, whose `mean` is the base wind and whose `gust(x,z)` is the gust. The mean normally follows the environment wind but a wind fixture can replace it.
- `time-of-day-lighting.at`, night-light `receiver` and `nightIrradiance`, the sky item's material hook and the shelter's `roofAt` are used under their current names.
- `registerCost`, `scope` and `bind` from performance-budget record this item under its own ID. `registerCapture` exposes the test adapter.

### Existing code that must keep working

- `src/atmosphere.ts` keeps exporting `drops`, `set` and `view`, with the same `snowpack` formula and `drops.visible` rule. `air.snowpack` drives ground cover and is not touched.
- `src/things/wind-field/transport.ts` gains only the fall clock in `Step`, defaulting to time. Its receipt, both cameras' replay and the tests in `tests/wind-field.test.mjs` then keep their results.
- `tools/things/wind-field/coverage.mjs` recomputes each flake height from `time`. It must read the `fallPhase` uniform and use `time` when that is absent. Its fixtures use the Snow preset at −3 °C, where w = 0, so both are equal and its 0.415 rate and zero difference still hold. It counts 18,600 from the length of the `seeds` attribute, not from `instanceCount`, so drawing fewer flakes does not change that count. The file has no command line of its own. `tools/things/wind-field/check.mjs` calls it, and that script itself reads only visibility and `snowpack`.
- `tests/conditions.mjs` and the check scripts of environment-state, sky-and-atmosphere, surface-weather-layer and weather-system read `drops.visible`, `wetness` or `snowpack`. `tools/world/findings/spec-environment-state/measure.mjs` reads the same mesh. `tools/things/weather-system/integration.mjs` also uses the mesh. All keep those names and values. `src/main.ts` gains one feature entry and one `walk.snowQA` getter beside `walk.windQA`. Triangle baselines in those tools may change by the budget below and must be recorded again.

### Test control

None of this control exists today. Milestone 1 adds a loopback-only `walk.snowQA` and a capture adapter with the ID `snowfall-rendering`. The control provides:

- `force(fields)`, `clear()`, `read()`, `flake(i,camera)`, `enabled(on)`, `freeze()`, `step(seconds)`, `gain(value)`, `breakShader(on)` and `flutter(on)` from milestone 1.
- `isolate('near'|'curtain'|'all')`, `swirl(on)` and `gust(value)` from milestone 2.
- `lamps(on)`, `card(metres)` and `colourAt(point)` from milestone 3. `colourAt` returns the unlit colour, the irradiance and the lamp term that the shader's formula gives at a point.
- `forceDetail('automatic'|'full')`, `fault(stage)` and `restart()` from milestone 4. `fault` accepts `atlas`, `shader` and `curtain` and throws for any other name.

`force` pins T, P, V, precipitation and optionally wind through `environment-state.replacePins` with owner `snowfall-rendering-qa`, sets the look at once and commits it. `force(fields,{ease:true})` changes the pins but keeps the 0.1 per second limit. `clear` removes those pins.

Two existing rules limit `force`. The capture harness's `environment-state` fixture overrides every other owner's pins, so a case that uses `force` may pin only `sky`, `cloud` and `snowDepthM` in that fixture. A pinned wind makes `wind-field` return still wind with no shelter, no channel and no gust. Force wind only for open, steady cases. Every case about shelter leaves wind out of `force` and sets the `wind-field` fixture's `base`, with `pulse` as `{origin,startMs,amplitude:0}` when it needs steady wind.

`step(seconds)` works in steps of 1/60 s. Each step calls `walk.windQA.stepTo` with the next instant, which moves the wind transport, and then commits this item's own easing, fall clock and curtain offset, because `stepTo` does not run feature updates. The adapter's `snowfall-rendering/applied` gate also commits directly. It passes after the shader has linked, the atlas is uploaded and the forced record is drawn, and it must poll the program at drawn frames and not use `compileAsync`. The harness prepares fixtures in alphabetical order, so this adapter is prepared before `wind-field`. List `wind-field/published` before `snowfall-rendering/applied` in `wait`, and read the wind only in the gate.

## Coverage

Snow falls anywhere the player can stand outdoors in both cities. Placement needs no map data beyond the existing roofs, terrain and buildings, because both layers surround the active camera. There is one near mesh and one curtain, whatever the number of buildings or lamps.

The current manifest, as counted in the night-light spec, holds 141 terrain tiles. That spec adds the unloaded Kitchener point at (4207.84,2222.2) m for 142 places, and the coverage check uses the same list. Where a tile or roof is missing, the wind field gives inferred open wind, and `roofAt` gives its lowest height of −36 m, so flakes still fall.

The kinds follow the weather instead of random draws. The weather system averages 62.29 snow dates and 159.8 cm per year. Its monthly temperatures make January and February dry at −6.3 and −5.9 °C. December is almost dry at −2.8 °C, where w = 0.0094. Snow in October, November, March, April and May sits at the −1 °C cap, where w = 0.606. Blowing snow is possible from November to March only.

Within a snowfall every flake has its own size, opacity and turn. The atlas gives eight dry shapes, eight wet shapes and sixteen distant patterns, each chosen with equal probability from the seed.

## Art direction

Dry flakes are small irregular stars and plates with soft broken arms. Wet flakes are lopsided clumps with two to five lobes, small gaps and no sharp points. Fine snow has no readable shape and appears as a short soft streak. Avoid perfect six-pointed symbols, round bokeh discs and hard white pixels. There is no text, marking or wear. Snow and ice colours come from light alone, so use a white base and no new material-library entry.

Build one 512 × 256 single-channel atlas in code at startup from seed 41210071. It holds 8 × 4 = 32 cells of 64 × 64 pixels, and 8 × 64 = 512 and 4 × 64 = 256, so the grid fits exactly. Row 1 is dry, row 2 is wet and rows 3 and 4 are distant patterns. Leave a 4-pixel empty border in each cell and stop the mip chain at level 3, where a cell is 8 pixels wide, so neighbours do not bleed. Uncompressed R8 needs 131,072 bytes. With mips it needs at most 174,763 bytes, or 0.175 MB. Compression is not used because the atlas is generated on the device and is this small. No Blender source or exported file is needed.

| Part | Worst case on desktop | Worst case on touch |
|---|---:|---:|
| Near flakes | 18,600 × 2 = 37,200 triangles, 1 draw | 8,300 × 2 = 16,600 triangles, 1 draw |
| Snow curtain | 3,000 × 2 = 6,000 triangles, 1 draw | 1,200 × 2 = 2,400 triangles, 1 draw |
| Total | 43,200 triangles, 2 draws | 19,000 triangles, 2 draws |
| Atlas | 0.175 MB | 0.175 MB |
| New instance data | 3,000 × 16 = 48,000 bytes | 1,200 × 16 = 19,200 bytes |

There is at most one of each part, so these are also the visible worst-case totals. Compared with the present game this adds at most 6,000 triangles and one draw on desktop.

Detail falls with projected size through the 1.5-pixel rule and the two distance fades. The automatic path may skip transparent flakes and useless lamp reads, but the picture must stay the same. For the visual comparison, place the approved street light from the art reference set beside the Ring Road lamp in the review picture. If it has no approval yet, use the installed Ring Road lamp and label it as the interim reference.

## Milestones

```json
[
  {"title":"Show flurries, wet clumps and fine snow from the weather", "goal":"Replace the uniform dots with dry, wet and fine flakes whose size, count, shape and streak follow temperature, rate, wind and visibility, with the old snow as a working fallback."},
  {"title":"Carry snow around buildings and into the distance", "goal":"Add sheltered swirl, gust response and the snow curtain out to 34 m while keeping the wind field's transport results and hiding snow under every roof."},
  {"title":"Light snow with real lamps and make squalls convincing", "goal":"Light each flake from daylight, street lamps and vehicle lights, and show moving squalls inside the air model's single visibility veil."},
  {"title":"Finish snowfall across both cities", "goal":"Prove all 142 map places, travel, restart, failure, unchanged automatic detail and the full cost limits on Ralph."}
]
```

## Acceptance checks

None of these checks has been run. The expected values were calculated from this spec, the dependency specs and the code. The builder creates `node tools/things/snowfall-rendering/check.mjs --case N --out DIR` and records each result.

Use a fresh Chrome context on Ralph at 1280 × 720 and pixel ratio 1, with no saved data and `reducedMotion:'no-preference'`. The wind and night-light scripts use `reduce`, which would remove the swirl and hold G at 0.5 here. Set up every case with the capture harness fields and never by replacing `Date.now` alone:

- `when:'2026-01-16T12:00:00-05:00'`, which is 1768582800000, `seed:17`, `sky:'Snow'` and `level:'ground'`. A night check uses `when:'2026-01-16T22:00:00-05:00'`, which is 1768618800000.
- `fixtures` with `game-clock:{instant}` for the same instant, `environment-state:{global:{sky:'Snow',cloud:1,snowDepthM:.05}}` and, when the check gives a base wind, `wind-field:{base,pulse:{origin:[x,z],startMs:instant,amplitude:0}}` with the player's x and z.
- `wait` with terrain, fonts, `environment-state/published`, `wind-field/published` and `snowfall-rendering/applied`, in that order.

Call `snowQA.force` after the case has settled. "Force" in a check means this call, with precipitation `snow` unless it says otherwise. Freeze other actors. Hold no keys. Use `snowQA.step` for time, in steps of 1/60 s, so waits do not depend on machine speed. The harness replaces the page's timers, so save the native `performance.now` before `prime` when a check measures cost. Fixed cameras have a 56° vertical view and move independently of the player's aim.

The Field pose has the player at (−705,−654) m east and south, y = 16.165 m, yaw 0 and pitch 0.26 rad. The Field wide camera is at (−705,38,−615) m, yaw 0 and pitch 0.46 rad. The Gap pose has the player at (379.68,−977.52) m, y = 13.1136 m, yaw 0.456 and pitch −0.15 rad. The Gap wide camera is at (400,75,−936) m, yaw 0.456 and pitch 0.84 rad. Those poses come from the wind spec. The Lamp player pose is Ring Road at (280.32,−101.35) m, y = 2.9486 m, yaw 0.67 and pitch 0.16 rad. Its wide camera is at (293,20,−86) m, yaw 0.68 and pitch 0.53 rad. Those come from the night-light spec.

1. Milestone 1. Use the normal player camera at Field. Force in turn a flurry (T −6.3 °C, P 0.128205 mm/h, wind (5.73,0) m/s, V 3000 m), wet snow (0.5 °C, 4.907407 mm/h, (2,0) m/s, 1200 m) and fine snow (−6.3 °C, 1 mm/h, (13.75,0) m/s, 350 m). A plain `force` sets the look at once. Step 2 s after each and capture. The wind is pinned, so there is no gust or shelter in this check. Expect kinds dry, wet and fine and densities 0.244115, 0.991628 and 1 within 0.000001. Expect ceil(f × 18,600) = 4,541, 18,445 and 18,600 drawn flakes. Mean diameters over all seeds must be within 2% of 10, 27 and 6 mm. A viewer given the three unlabelled pictures must match each to its name.

2. Milestone 1. Use the Field wide camera with the same three inputs. Expect the same records as check 1, because the camera does not affect them. Flurries must leave the field edge plainly visible, wet clumps must be larger than the dry flakes, and fine snow must slant from west to east. For fine snow, average the drawn paths of all flakes from `snowQA.flake` over 1 s after `flutter(false)`, leaving out any flake that wraps. Expect an angle of atan(1.155/5.70625) = 11.4° below horizontal, within 1°.

3. Milestone 1. This is the boundary case at the Field player pose. Call `classify` at T = −3, −1 and 0.5 °C and expect w = 0, 0.606414 and 1. At U = 7, 10 and 12 m/s expect b = 0, 0.648 and 1. At P = 0 expect density 0. With P = 0.128205 mm/h, U = 2 m/s and V = 100 m expect density 0.244115 and not 1. Expect a `RangeError` for precipitation `sleet`, and density 0 for `mixed`, `hail` and `rain`. Then force T −3 °C with P 3.679218 mm/h, wind (2,0) m/s and V 1200 m, change T to 0.5 °C with `force(fields,{ease:true})` while snow falls, and step 12 s. No flake may move more than (2.0875 × 1/60) + 0.01 m vertically in one step, apart from wrapping. The kind must change once from dry to wet. At a limit of 0.1 per second w must need 10 s.

4. Milestone 1. Use the Field player and wide cameras. Turn the item off with `enabled(false)` and expect the old snow and the original material object. Call `breakShader(true)`, which adds a test-only bad define, and expect the same old snow, one report and the other features still running. Call `breakShader(false)`, turn the item on again and expect the new snow. Set `gain(0.5)` with the check 1 flurry and expect ceil(0.244115 × 0.5 × 18,600) = 2,271 drawn flakes. In a second case with `sky:'Rain'` in both places, clear the forced values, capture the rain with the item off and on at the same frozen instant and expect every pixel to be identical and all 18,600 instances to be drawn.

5. Milestone 2. Use the normal player camera at Gap with the `wind-field` fixture base (4.4,8.98) m/s and a fixture point at (379.68,40,−977.52) m. Force T −6.3 °C, P 3.6792175370199374 mm/h and V 1200 m, and leave wind out of `force`, because a pinned wind has no channel. Step 4 s and record. The fixture point must report wind (5.5,11.225) m/s, so a flake there moves at 0.415 × (5.5,11.225) = (2.2825,4.658375) m/s with lee = 0. Read this from the point, because the near flakes reach only 15 m above the camera and none exist at y = 40 m in this view. The player stands under the building connector, whose roof is at 32.72 m, so no flake may be drawn at y = 14.1136 m under it. In the picture, snow over the open ground before and beyond the connector must slant with the wind.

6. Milestone 2. Use the Gap wide camera and a fixed close camera at (379.68,40,−977.52) m, yaw 0.456 and pitch 0 rad. Set the `wind-field` fixture base to (5,0) m/s and force the same T, P and V as check 5 without wind. At the close camera's point the wind field gives 1.500474 m/s, so expect particle speed 0.415 × 1.500474 = 0.622697 m/s and lee = (1 − 0.300095)/0.7 = 0.99986, each within 0.001. Expect R = 1.2 × 5/8 = 0.75 m. Compare 4 s recordings with `swirl(false)` and `swirl(true)`. Measure paths with `flutter(false)`, because flutter alone reaches 0.57 × 1.38 = 0.787 m/s, which is more than the 0.623 m/s drift and would reverse flakes by itself. The swirl reaches 0.75 × 1.7 = 1.275 m/s. Take only flakes whose lee stays over 0.9 for the whole 3.696 s. With swirl off none of them may reverse its east-west direction, and with swirl on at least 25% must reverse at least once. Record the pictures again with flutter on. Neighbours within 1 m must curl together, and the whole view must not turn in step.

7. Milestone 2. Use the Field player and wide cameras with the `wind-field` fixture base (2.5,0) m/s. Force the manual values of −3 °C, 3.6792175370199374 mm/h and 1200 m without wind. Isolate the curtain and expect ceil(0.760440 × 3000) = 2,282 quads. Every visible quad must be at least 12 m from the camera in a straight line and at most 34 m away horizontally, or be fully transparent. Show all layers and turn the player camera through one full circle in 8 s. No edge, box or empty ring may be visible between 14 and 21 m. Set `gust(value)` to 0, 0.5 and 1 and expect curtain opacity 0.126, 0.180 and 0.234.

8. Milestone 2. This edge case checks cover. Put the player at Engineering 7, (165.0124,6.002,−371.311) m, yaw 1.4 and pitch 0.16 rad, with the wide camera at (169.0124,13.002,−366.311) m, yaw 0.59 and pitch 0.47 rad. Force the wet case of check 1. Under the bicycle shelter at (160.98249,6.395088,−378.7517) m no flake may be drawn between the ground and the shelter's roof, which the baked roof data puts at about 3.8 m above grade. Snow must still fall in the open air above (165.0124,6.371245,−371.311) m. Then run `node tools/things/wind-field/check.mjs OUT gap lee passage flakes flakesWest snow seek`, where OUT is a new folder outside the source folder. This script runs the assertions in `coverage.mjs`. Expect its particle count of 18,600 and its velocity differences to stay within its own limits. It runs at 960 × 540 with reduced motion, so it tests the transport and not the swirl.

9. Milestone 3. Use the Lamp player pose at 22:00 EST, 1768618800000, which is 10 h or 36,000,000 ms after noon. Force the manual Snow values with wind (2.5,0) m/s. The test point on the axis below the lamp is (277.75,3.38765,−114.83) m. It is at ground level, where the roof test hides real flakes, so measure it with a probe. Prepare the `night-light-rendering` capture fixture with one entry in `points` at that position, no normal, `layers:[]` to exclude barriers and `ids` holding the key of the live fitting nearest the lamp in `walk.gfx.air.fittings`. Look the key up as `tools/things/night-light-rendering/scenarios.mjs` does and do not write it into the case. The probe's `shader` reading must be (0.91,0.632,0.357) within 0.002, which is 18.2 lux × tint/20. `snowQA.colourAt` at the same point must give a lamp term of 0.6 times that, (0.546,0.379,0.214), within 0.002 and an unlit colour of (0.0436,0.0475,0.0535) within 0.002. The red ratio must be 13.5 within 0.7. In the picture the lamp cone must be visible through its flakes, and flakes between poles must be faint. Call `lamps(false)` and expect the cone to vanish while the flakes keep their positions.

10. Milestone 3. Use the Lamp wide camera at the same instant and snow. The pool, the dark gap and the next pool must be distinguishable by the falling snow alone when the ground is masked out. Add the night-light spec's headlight fixture, two 160 cd white heads at east 279.72 and 280.92 m, south −101.35 m and height 6.9486 m, aimed down. These are two `records` of kind `spot` in the `night-light-rendering` capture fixture, not a parked car. Expect a neutral lit patch in the snow. Move both heads 2 m north, to −103.35 m south, by preparing the fixture again and expect that patch to follow in the next presentation, with no light left behind.

11. Milestone 3. Record a squall at the Field player and wide cameras at noon. Force −6.3 °C, 1 mm/h and wind (13.75,0) m/s, and set V to 3000, 1200 and 350 m in turn, stepping 5 s between them. With particles hidden, expect the air model's green transmission at 50 m to be 0.951, 0.883 and 0.652 within 0.002. Read this from a neutral 1 m grey card that this milestone's `snowQA.card(metres)` places on the camera axis, by comparing the card with and without the air model. The game has no such card today. With particles shown, the card at 50 m must lose at most 2% × 2.9957 = 0.060 further optical depth, averaged over 4 s. The pinned wind has no gusts, so change `gust(value)` from 0 to 1. The curtain opacity must rise from 0.126 to 0.234 and the snow must visibly thicken. The player and the ground within 5 m must remain readable. Record how the walk looks beside the blizzard reference and state who compared them.

12. Milestone 3. This is the interior edge case. Place the player in the northwest vestibule of Engineering 7 at (196.5619,−363.1762) m, `level:'1'`, yaw −1.0744 and pitch 0 rad. `tests/approach.test.mjs` walks through this point. It faces the glass doors 3.04 m ahead, at (199.2350,−364.6239) m, with open air beyond them. Use the player camera and an independent camera 2 m behind the player at (194.8032,7.72,−362.2237) m with the same angles. At noon and at 22:00 the wet case of check 1 must show falling snow through the glass and none in the vestibule. For the solid case, put a fixed camera at (163.1627,7.72,−349.4089) m, yaw 0.4964 and pitch 0 rad. It looks from 1 m inside at a solid steel panel and its single door leaf, which fill the view, and no flake may appear. A second fixed camera 1 m outside the same leaf, at (162.2102,7.72,−351.1675) m with the same angles, must show snow beyond the entrance canopy. These points were calculated from `src/eng-plan.ts` and have not been seen in the game, so confirm the glass is clear from inside before recording. If a post blocks the view, move along the glass by up to 0.8 m and write the new coordinates into the case file.

13. Milestone 4. Compare detail at Field, Gap and Lamp, in the player and wide cameras, for flurry, wet and squall inputs, at noon and at 22:00. This makes 3 × 2 × 3 × 2 = 36 pairs. Freeze the clock and draw `automatic` and `full` from the same state. Full detail computes every drawn flake and lamp read with no skipping. Expect a difference of at most 1 of 255 in every colour channel at every pixel. Prove that each frame contains snow by also requiring a difference from the same frame with the item off and precipitation hidden.

14. Milestone 4. Visit the 141 tile centres and the Kitchener point (4207.84,2222.2) m from the night-light spec, for 142 places. The player cannot stand at every place, because 13 of the tile centres are inside building footprints in `public/assets/campus.json` and the harness rejects a blocked pose. Leave the player at the Field pose and use two fixed cameras per place, one 1.7 m above the terrain height at the tile centre and one 20 m higher, both at pitch 0.2 rad. The harness allows eight cameras in a case, so use at most four places per case, or 36 cases. No terrain is loaded at the Kitchener point, so put its cameras at the chosen heights of 100 and 120 m. At each place force the manual Snow values with wind (2.5,0) m/s and wait for the applied gate. Expect 142 active records, 2 draws from this item in each view and no error. At the 13 covered centres, which include (−896,−128), (128,−128) and (1152,−640) m, expect no flakes below the roof. Where the higher camera is above that roof, expect snow in its view. Then, with the player at the Lamp pose, call `walk.travel(0,{x:46.24,z:44.16,yaw:.644,pitch:.19})` to reach Arts Quad. Snow must be complete on landing, with no smear during the flight.

15. Milestone 4. Measure cost at Field, Gap and Lamp in both cameras with fine snow at full density. Use matched fresh contexts with the item off, showing the old snow, and on. Take 600 warm frames each with native `performance.now` and a one-pixel WebGL readback after each draw. The item may add at most 1.0 ms at the median and 2.0 ms at the 95th percentile. Save the native timer before the harness starts, and record the old snow's own cost in these six views first, because nobody has measured it. The limits are chosen, not measured, to stay inside the wind field's 1.5 and 3 ms limits. Expect at most 37,200 + 6,000 = 43,200 triangles, 2 draws and 0.175 MB of atlas. Repeat at 844 × 390 with coarse touch and expect at most 16,600 + 2,400 = 19,000 triangles.

16. Milestone 4. This is the recovery case at the Lamp pose, in the player and wide cameras. Use `fault` to fail the atlas, the shader and the curtain in turn, with `restart()` after each. Each time expect the old snow, one report, no leftover curtain and every other feature still running. Stop twice, restart and deliver a result from the earlier start. Expect one curtain, one subscription and one atlas. Lose and restore the graphics context and expect lit snow again. Pause for 5 s and expect an unchanged picture. Turn on reduced motion and expect R = 0 and falling snow. Forced values and harness fixtures do not survive a reload, so reload, set the same case up again and expect the same record, with no saved snowfall data in storage.

## Out of scope

- Weather timing, snowfall amounts, temperature and visibility values belong to `weather-system`. Exceptional storms and their effects on the city belong to `severe-weather-events`.
- Wind speed, shelter, channels and gusts belong to `wind-field`.
- Snow on the ground belongs to `snow-cover-accumulation` and the surface weather layer. Snow on cars, clothes and props belongs to `snow-on-objects`. Snow lifted from the ground and drifts belong to `blowing-snow-and-drifts`.
- The distance veil belongs to `sky-and-atmosphere` and fog to `fog-and-mist`. Lamp power, reach and halos belong to `night-light-rendering` and the street light items.
- Rain belongs to `rain-rendering`, hail to `hail`, and drops on windows to `rain-on-glass`. Sound belongs to `weather-audio`.
- Snow made by machines at a ski hill belongs to `snowmaking`. Snowball fights and the first snow day belong to `event-first-snow` and its activity items.
- What residents can see in bad weather belongs to `perception`, which does not use the weather's visibility yet. This item never slows the player.
