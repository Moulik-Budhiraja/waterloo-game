# Volumetric clouds for every weather

## Summary

The sky over Waterloo and Kitchener carries clouds with real height, thickness and shade. White cumulus fills a summer afternoon, a storm tower climbs on the upwind horizon hours before the thunder, and a flat grey deck covers more than half of the daylight hours in January. Cirrus streaks, mackerel sky and ragged scud appear when the weather calls for them. All move with the wind and take their light from the game's own sun, moon and sky. Fast travel rises into a soft cloud layer, waits inside it for loading and drops out without a white flash. The clouds hold their shape from below, inside and above.

## References

I read these sources in December 2026. I counted no footage, so no interval below comes from a video. The only action timing is the fast-travel camera, already fixed by the [direction](../direction.md) and the [flight code](../../src/aerial.ts). Someone with a video player should still compare the finished sky and flight with GTA V.

- [Schneider and Vos, "Nubis: Authoring Real-Time Volumetric Cloudscapes with the Decima Engine"](https://advances.realtimerendering.com/s2017/Nubis%20-%20Authoring%20Realtime%20Volumetric%20Cloudscapes%20with%20the%20Decima%20Engine%20-%20Final%20.pdf), SIGGRAPH 2017. It builds clouds from a flat map of cover and type, height profiles and two sizes of noise, and leans them along the wind by 500 m. Larger steps, light samples only inside cloud and reuse of earlier frames cut its cost from 22 ms to 1.2 ms. Take the shape method and the order of the savings.
- [Schneider, clouds in Horizon Forbidden West: Burning Shores](https://blog.playstation.com/2023/03/29/pushing-the-envelope-achieving-next-level-clouds-in-horizon-forbidden-west-burning-shores/), 29 March 2023. The player flies through dense cloud. Take the goal that nearby cloud has visible depth around the camera.
- [WMO International Cloud Atlas, levels](https://cloudatlas.wmo.int/en/some-useful-concepts-levels.html), undated, read December 2026. In temperate regions high cloud lies at 5 to 13 km, middle cloud at 2 to 7 km and low cloud below 2 km. Take the heights.
- [WMO International Cloud Atlas, volume I](https://cloudatlas.wmo.int/docs/wmo_407_en-v1.pdf), revised edition, read through search extracts. Most elements of altocumulus look 1 to 5 degrees wide when more than 30 degrees above the horizon. Take the size of the mackerel pattern.
- [WMO International Cloud Atlas, pannus](https://cloudatlas.wmo.int/en/clouds-accessory-pannus.html), undated, read through search extracts. Ragged shreds form below nimbostratus and cumulonimbus. Take the look and place of scud.
- [NOAA, Ten Basic Clouds](https://www.noaa.gov/jetstream/clouds/ten-basic-clouds), undated, read December 2026. Cumulus has sharp outlines and bulging tops, stratus a uniform grey base and cumulonimbus an anvil top. Take the features a viewer must recognize.
- [Ryan Hodnett, "Clouds above Columbia Lake"](https://commons.wikimedia.org/wiki/File:Clouds_above_Columbia_Lake_-_Waterloo,_Ontario_2019-10-11.jpg), 11 October 2019 at 16:59, CC BY-SA 4.0. I read its page but did not view the picture at full size.
- [Adrian Courrèges, "GTA V: Graphics Study"](https://www.adriancourreges.com/blog/2015/11/02/gta-v-graphics-study/), 2 November 2015. GTA V draws clouds on a ring near the horizon from two flat 2048 × 512 textures. Take the benchmark of a full horizon. Flat clouds cannot be entered or seen from above, so this item uses volumes.
- [Weather in GTA](https://gta.wiki/w/Weather), edited 17 November 2026. It gives no cloud timings.

Project sources are the specs for [sky and atmosphere](sky-and-atmosphere.md), [weather system](weather-system.md), [wind field](wind-field.md), [cloud shadows](cloud-shadows.md), [weather transitions](weather-transitions.md) and [performance budget](performance-budget.md), and the [legacy sky](../../src/horizon.ts), [sky service](../../src/things/sky-and-atmosphere/service.ts) and [weather sample](../../src/things/weather-system/sample.ts) code.

## Player experience

On a July afternoon I walk onto the Arts Quad and look up. Separate white clouds sit on one level, flat and grey underneath, heaped on top and bright toward the sun. Within ten seconds I see them slide past the edge of a roof. Their shade crosses the grass the same way.

On a storm day I notice a pale, flat-topped tower low upwind, two or three hours before any rain. An hour before the rain it fills that side of the sky, and a grey sheet from its top reaches over my head. When thunder starts, the base above me is dark and ragged.

On most January days the sky is one grey layer with faint broad variation and no sun disc. When rain sets in, small torn scraps pass quickly below the grey. On a dry evening the high sky holds fine streaks or rows of ripples, still sunlit after the ground has gone dark.

When I fast travel, the third pull lifts me through soft banks into a cloud layer. The city stays readable between them. If loading takes longer than usual, the banks close around me until the destination is ready. Then I drop out below them in three steps. The screen never flashes white and never cuts.

If I pause the game, the clouds stop. If I skip six hours, the correct sky for that hour is already in place. The player has no control, prompt or sound for clouds.

## Behaviour and numbers

All heights are metres above the game's zero level, which is the same as the sky item's `position.y`. Vectors are ordered east, up, south. S(x) means x² (3 − 2x) with x limited to 0 to 1, so S(0) = 0, S(0.5) = 0.5 and S(1) = 1. Times without another label are seconds of game time, which runs at one game second per real second in ordinary play.

### Which clouds appear

The weather system decides how much cloud there is. This item only divides that amount between cloud types, so the total always equals the published cloud fraction c. `weather-system.at(instant)` gives the first two inputs today.

- F is its `front` weight from 0 to 1.
- G is its `fog` bank weight from 0 to 1.
- B is the background cloud fraction, without the front or fog. The weather code computes it from the plan's blend of neighbouring days, but does not publish it. Add the background cloud and background humidity to that sample. Do not divide B out of c, because that fails when F or G is 1.

A test pin or a failed weather provider can make the effective cloud differ from the plan. When the difference is above 0.0001, use the effective value as the whole cover. Give it to the front deck if there is precipitation, to the fog lid if the sky is Fog, and otherwise treat it as B. A live weather report does not cause this, because the seeded weather already replaces it.

The daily cumulus curve is q = S((h − 9) / 3) × (1 − S((h − 17) / 3)), where h is the local hour. It is 0 at 09:00, 0.5 at 10:30, 1 from 12:00 to 17:00, 0.5 at 18:30 and 0 at 20:00. The hours are chosen. Outside them q is 0.

| Part | Rule for its cover | Shape |
|---|---|---|
| Low deck L | B when B is at least 0.875. Also B when B is at least 0.5 from October to April. Otherwise 0. | Stratus at 0.875 or more, stratocumulus below that |
| Cumulus C | B × q from May to September when L is 0. Otherwise 0. | Cumulus |
| Upper cloud U | 1 − (1 − B) / (1 − C) when L is 0. Otherwise 0. | Mackerel when humidity is at least 60 percent, otherwise cirrus |
| Front deck | F | Rain deck, or storm for a thunderstorm phase |
| Fog lid | G | Stratus |

The thresholds are chosen from the weather system's five background values, 0.04, 0.25, 0.35, 0.68 and 1. Combining the parts gives 1 − (1 − F)(1 − G)(1 − L)(1 − C)(1 − U) = c. For example, few clouds at 10:30 in July have B = 0.25 and C = 0.125. Then U = 1 − 0.75 / 0.875 = 0.143. At noon U = 0, and at 20:00 U = 0.25. B is at most 0.68 wherever C is above 0, so 1 − C never falls below 0.32 and the division is safe.

I ran the weather modules over seeds 1 to 200 for 2026, sampling at half past each hour. From 08:00 to 17:00 the low deck L, or a front with F of at least 0.5, covers this share of the hours: December 0.560, January 0.636, February 0.553 and March 0.532. This meets the request for grey cloud through most of winter. From 13:00 to 17:00 in June, July and August, cumulus with B above 0.04 and F below 0.5 is present in 0.491, 0.489 and 0.505 of the hours. Storm days number 2.17, 2.27 and 1.77 in those months.

The two monthly changes happen at midnight, when q is 0. Between 23:00 and 01:00, let each day pick its part from its own background value and month. Give today's part the weather system's midnight blend w and yesterday's part 1 − w. Each part then has cover 1 − (1 − B)^weight, where B is the blended background. If both days pick the same part, it keeps cover B. Otherwise the two covers combine to exactly B. For B = 0.68 and w = 0.5 each part has 1 − 0.32^0.5 = 0.434, and 1 − 0.566² = 0.68. At w = 0 and w = 1 only one part remains. No part may jump.

A manual sky uses this table at every hour and month, because the player chose that sky and must be able to recognize it. `weather-system.current().source` is then `'manual'`, while `at()` still returns the hidden natural weather, so do not read F, G, B or e from it. Use e = 1 for manual Rain and Snow.

| Manual sky | Clouds |
|---|---|
| Clear | None |
| Partly cloudy | Cumulus with cover 0.45, base 1,200 m |
| Overcast | Stratus with cover 1, base 600 m |
| Fog | Stratus with cover 1, base 600 m, behind the fog |
| Rain | Rain deck with F = 1 and scud |
| Snow | Rain deck with F = 1 and sparse scud |

### Heights and thickness

| Shape | Base, m | Thickness, m | Peak extinction, per m |
|---|---|---|---|
| Stratus | Air rule, limited to 600 to 900 | 400 | 0.03 |
| Stratocumulus | Air rule, limited to 600 to 1,500 | 400 | 0.03 |
| Cumulus | Air rule, limited to 600 to 1,800 | 300 + 1,500 C | 0.04 |
| Rain deck | 3,500 − 2,700 S((F − 0.2) / 0.8) | 500 + 2,700 F | 48 F² / thickness |
| Scud | 600 | 200 | 0.015 |
| Storm body | 800 | Up to a top at 12,000 | 0.06 |
| Storm anvil | 8,000 | 2,000 | 0.002 |
| Mackerel | 4,000 | 200 | 0.01 |
| Cirrus | 9,000 | Flat sheet | Optical depth 0.3 |

The air rule is 125 m for each degree between the air temperature T and its dew point. Find the dew point with g = ln(RH / 100) + 17.62 T / (243.12 + T) and Td = 243.12 g / (17.62 − g), in degrees Celsius. Limit RH to 1 to 100 percent first. Use the plan's background humidity, because the published value rises to 95 percent during a front and would drag cumulus down as it passes. July few clouds at 20.2 °C and 55 percent give 1,167 m. July broken cloud at 68 percent gives 762 m. January overcast at −6.3 °C and 80 percent gives 361 m, which the limit raises to 600 m.

The 600 m floor is chosen for the flight. The highest flight camera is 545 m and the travel layer described below ends 40 m above it, at 585 m. The real deck therefore never cuts through the travel layer. A real winter base can be lower, but a featureless deck looks alike from the ground. Thickness and extinction are chosen to give the right opacity. Stratus has an optical depth of 0.03 × 400 = 12, so it passes e⁻¹² = 0.000006 of direct light and hides the sun disc. Mackerel has 0.01 × 200 = 2, so the sun shows through its thin parts.

### How a front arrives

For any place in the sky, let s be its distance in metres upwind of the camera, limited to ±20,000 m. Use the weather at time t + s / 10 m/s, as [weather transitions](weather-transitions.md) requires. That item is not built. Apply the shift to F, G and B from the weather system now, and take the total from its `cloudAt` when it exists. This makes the deck arrive from the upwind side.

A rain or snow front starts as a thin sheet at 3,500 m, thickens and lowers to 800 m.

At F = 0.2, 0.5, 0.8 and 1 its base is 3,500, 2,646, 1,222 and 800 m, and its optical depth 1.92, 12.0, 30.7 and 48.0. At F = 0 nothing is drawn. The order runs backwards when the front leaves.

Scud cover is 0.35 e in rain, drizzle, freezing rain and thunderstorms, and 0.15 e in snow, where e is the published precipitation envelope from 0 to 1. The values are chosen so that scraps stay separate. Scud moves at 1.3 times the low cloud speed, chosen so that it visibly slides under the deck.

### How a storm grows

A storm is a line of towers at right angles to the wind. Let a be the first rain of a thunderstorm phase, and let the front edge travel at 10 m/s, or 36 km in an hour. This is the same speed as the arriving cloud above. Its distance upwind is 36 km × (a − t) with times in hours. Before a − 4 h nothing is drawn. From a − 4 h to a − 3 h the top climbs as 4,000 + 8,000 S(t − a + 4) m. It stays at 12,000 m until the rear edge has passed. The rear edge follows four hours later, matching the phase length. The storm is removed at a + 8 h, when that edge is 144 km downwind. This window can cross midnight, so also read the plans of the days before and after.

The angles below include the Earth's curve as a drop of d² / 12,720 km. Pixels are above the horizon of a level 720-pixel view with a 55° vertical field.

| Hours from a | Edge distance, km | Top, m | Angle | Pixels |
|---|---|---|---|---|
| −4 | 144 | 4,000 | 0.94° | 11.3 |
| −3 | 108 | 12,000 | 5.86° | 71.0 |
| −2 | 72 | 12,000 | 9.15° | 111.3 |
| −1.5 | 54 | 12,000 | 12.30° | 150.7 |
| −1 | 36 | 12,000 | 18.29° | 228.6 |
| −0.5 | 18 | 12,000 | 33.63° | 460.1 |

Air near the ground hides the lower part of a distant storm. In 25 km visibility, haze with the sky's 1,200 m scale height passes about e^(−(3.912 / 25,000) × 1,200 / sin(angle)) of the light from the top. That is 0.16 at three hours, 0.31 at two and 0.55 at one. Never remove the haze to show the storm sooner.

Set towers along the line at a mean spacing of 12 km with a width of 8 km. Vary each spacing by up to 3 km and each top by up to 1,500 m below 12,000 m, seeded by the phase ID. The nearest tower keeps the full height. The line is 120 km long. These sizes are chosen to leave visible gaps between separate heads. Above 8,000 m the anvil spreads 36 km ahead of the front edge. It supplies the front cover F for a thunderstorm during the last hour, in place of the lowering sheet. Its optical depth is 0.002 × 2,000 = 4.

At the front edge the body base reaches the camera at F = 1. From there overhead cloud is the storm body at 800 m, with scud below it.

### Movement

Read `wind-field.current().sky`, the free city wind without gusts, streets or the dawn adjustment. Low clouds, decks and the rain deck move at 2.5 times that vector, limited to 30 m/s. The cloud-shadows spec uses the same factor and limit. Upper cloud moves at 4 times the vector, limited to 45 m/s, chosen because wind usually strengthens with height. The storm line moves by its own rule above.

For example, July's 2.97 m/s wind gives 7.42 m/s for low cloud, or 4.4 pixels each second for a base 1,167 m overhead, and 11.88 m/s for upper cloud.

Add velocity × elapsed simulation seconds to one stored offset for each speed. Wrap every offset at 32,768 m, the repeat length of the cloud map. After a load or a jump of the clock, set the offset to velocity × UTC seconds, wrapped at the same length. The same seed and instant then give the same sky. A pin that moves time forward by 30 s or less is an ordinary step, as in the wind controls. Any other pin is a jump. Compute the wrap in double precision on the processor. Move the small detail noise upward at 0.5 m/s, chosen so that cloud edges change over minutes and do not boil.

### Shape

The cloud map is a 512 × 512 square covering 32,768 m, so one cell is 64 m. Its first channel holds a rank from 0 to 1. Every rank value covers an equal share of the square, and cloud fills the lowest ranks first. Other channels hold a type variation, a height variation and a second rank for scud.

Inside a cell the density is built in four steps.

1. Find the height fraction z from 0 at the base to 1 at the top.
2. Take the cover strength k = limit((1.12 × cover − rank) / 0.12, 0, 1). The value 0.12 is chosen to give clouds a firm edge with a short slope. At cover 0, k is 0 everywhere. At cover 1, k is 1 everywhere, so a full deck has no holes.
3. Multiply k by the height profile. Stratus uses S(z / 0.1) × (1 − S((z − 0.8) / 0.2)). Stratocumulus uses S(z / 0.1) × (1 − S((z − 0.5) / 0.5)). Cumulus uses S(z / 0.07) × (1 − S((z − 0.25 − 0.75 v) / 0.25)), where v is the height variation, limited so that density is 0 at z = 1. The storm body uses S(z / 0.03) × (1 − S((z − 0.95) / 0.05)).
4. Erode the result with noise. Subtract a large noise of 4,096 m repeat first, then a fine noise of 512 m repeat. Use the remapped form from the Nubis talk, so a full cell keeps density 1 in its core. Limit the erosion at the edge to 0.35 for the large noise and 0.2 for the fine noise, chosen to give bulging tops. Turn the fine noise upside down in the lowest quarter, so bases look wispy and tops look billowed.

Every profile is 0 at z = 0 and z = 1, so no flat cut can show at either limit. Lean each cloud downwind by 500 m × z, the value in the Nubis talk, multiplied by the smaller of 1 and thickness / 1,500 m, so thin cumulus is not smeared.

Mackerel uses rows of rounded elements 240 m wide on a 400 m spacing, at right angles to the wind. An element is 3.4° wide overhead and 1.7° at 30° above the horizon, inside the atlas range. Shift alternate rows by half a spacing and vary each element's size by 25 percent, so it never reads as a grid. Cirrus is a flat texture of streaks about 6,000 m long and 300 m wide, stretched along the wind with a hooked end, repeated at 32,768 m.

### Light

Take the sun and moon directions, colours and exposure from the sky item. Never add a separate cloud colour. The same `gain` and `display` functions that finish the sky also finish the clouds.

For each lit point, take six samples toward the source at 40, 80, 160, 320, 640 and 1,280 m, each standing for the gap since the last one. Let τ be the optical depth found. The direct light is the source colour at that height times the sum, for n = 0, 1 and 2, of 0.5ⁿ × e^(−τ 0.5ⁿ) × P with its two lobe strengths multiplied by 0.5ⁿ. This stands for light scattered several times. Without the phase factor P, the sum is 1.75 at τ = 0, 0.178 at 4 and 0.0239 at 10.

P is half a forward lobe of strength 0.7 and half a backward lobe of strength −0.2, using the Henyey-Greenstein form. It gives 0.774 per steradian looking toward the sun, 0.047 at right angles and 0.079 with the sun behind the viewer. The values are chosen.

Add light from the sky dome. Use the sky's zenith colour times (0.4 + 0.6 z) from above, and the ground return times (1 − z) from below, both reduced by e^(−0.25 τv), where τv is the optical depth straight up to the cloud top. The factors are chosen so that flat bases are grey and never black. In overcast daylight, give the base at least the sky item's published overcast fill. When the source is below the horizon at the height of the cloud, its direct light is 0. High cloud can still be sunlit after the ground is dark, because the sky item tests the horizon at that height. Fade the moon in as its own light with the same steps. When both are up, sample only the one with the greater illuminance and give the other the dome term only.

Apply the sky item's air between the camera and the cloud at the mean depth of the cloud light.
### Drawing the clouds

The existing `registerLayer` reader is evaluated on the processor for a 191 × 108 table. That is too coarse and too slow for cloud edges. Draw clouds in their own graphics pass and keep the reader only for processor queries.

Today one render inside `Lens.scenePass` draws the solid scene together with falling rain and snow, lamp glows and steam (`drops`, `flares` and `plume` in `src/atmosphere.ts`). Both the ordinary and the exposure path use that function, so put the hook there. Hide those objects for the first render, combine the clouds into `lens.screen`, then draw the objects in a second render without clearing or updating shadows. That buffer has up to four samples. Read its resolved depth texture. With no extra samples, copy the depth first, because a pass cannot read the depth it is writing to. The second render has not been timed.

1. After the solid scene is drawn, march the clouds at a quarter of the screen width and height. Stop each ray at the solid scene depth. Rays that miss solid objects continue to 40 km. Beyond that, blend over the last 8 km into the mean cover, seen through the air. The storm is marched separately in its own bounds, out to 150 km.
2. Use the cloud map to skip empty cells with large steps. Use at most 48 steps through low cloud, 12 through mackerel and 24 through a storm. Stop when less than 1 percent of the background light remains, then set the rest to 0 and rescale the opacity.
3. Offset the first step with a fixed blue-noise pattern that changes over a four-frame cycle. Combine the result with the previous frame at half width and height, moved by the camera and cloud motion. Limit old values to the range of the new neighbours. Reject history when the solid depth changes by more than 5 percent.
4. Enlarge to full size with solid depth as a guide, so no cloud leaks over a roof edge. Combine once as cloud light + transmittance × picture, before the second render and the lens finish.

This pass covers the sun disc, stars and moon with the same transmittance as the sky, so a star cannot show through a deck. When a held view has been still for 16 frames, the settled picture must stop changing apart from cloud motion.

When the camera is inside cloud, start the march at the camera. Use 20 m steps for the first 400 m, so banks part and close smoothly. Fade the cirrus sheet to 0 when the camera is within 300 m of its height, so crossing it shows no hard line.

### Fast travel

The current flight reaches 202 m for an outdoor trip under 100 m in a view narrower than 1.85 to 1, and otherwise 370 + 0.16 × distance, up to 545 m. Real clouds are higher. Draw a separate travel layer around the top of the flight, using the same march, noise and light. It replaces the three CSS patches drawn by `--mist`, `--haze` and `--drift`.

Let H be the flight height. The travel layer runs from H − 120 m to H + 40 m. Bank cover is 0.35 on a 180 m noise scale. Peak extinction is 0.03 per metre, so looking down through 120 m of bank passes e^(−3.6) = 0.027 of the ground light. Keep the middle of the view open. Within 30 m of the camera's vertical line multiply density by 0.15, rising with S to 1 at 70 m. The ground at the centre then keeps at least e^(−0.54) = 0.58 of its light. At 120 m below, the view reaches 62 m from centre to top edge, so the banks frame the picture.

The camera starts the third pull 72 m above its first height, which is about 79.5 m from a street start. It then enters the layer during that 365 ms pull. The code eases each pull with S(t / 365 ms), so the entry times below solve 79.5 + (H − 79.5) × S = H − 120.

| Flight height, m | Layer, m | Entry in the third pull |
|---|---|---|
| 202 | 82 to 242 | 31 ms |
| 370 | 250 to 410 | 204 ms |
| 443.138 | 323.138 to 483.138 | 225 ms |
| 545 | 425 to 585 | 244 ms |

The camera is inside cloud through the 720 ms top hold, the level crossing of 1,050 to 2,150 ms and the hold above the destination. Banks stay fixed to the world and pass by during the crossing. If the 820 ms destination hold ends and the destination is not ready, raise the cover to 1 and remove the open middle over 600 ms with S. Hold there until `arrive()` finishes. This hides late work behind 97 percent cloud. Reverse that change during the first step down. Add no time to the flight.

Today each hold is a plain timer and draws no frames, including the wait for the destination. Closing the banks needs a new draw loop during that wait. `arrive()` meanwhile moves the shared camera to the street, compiles shaders and draws into `lens.screen`. The loop must therefore keep its own overhead camera position, set it for each draw and put the shared state back afterwards. Loading work on the main thread can still delay its frames. The feature host does not update during travel, so take the cloud time step from the flight. The other holds remain still pictures.

The travel layer takes its light from the same sun, moon and exposure. Limit any presented channel of the cloud to 0.80 of display white, and any change of the mean picture brightness to 0.10 of display white between frames 1/60 s apart. Both limits are chosen to rule out a white flash. The layer exists only during the flight, for every weather. In rain it sits under the real deck and takes that dimmer light. With reduced motion there is no flight and no travel layer.

## States and edge cases

- **Loading.** Keep the legacy photographic clouds until the maps, noise and warmed shaders are ready. Then raise the registered mix from 0 to 1 over 2 s of play, fading the new pass in by the same amount. If the first frame has not been shown yet, switch at once. `setup` must start loading without waiting for it.
- **Partly built.** Until milestone 3 is accepted, use the new clouds only when every part with cover above 0.05 has a finished shape. Leave out smaller unfinished parts, because every clear sky has 0.04 of upper cloud. Otherwise show the legacy clouds for the whole sky. A storm line counts as present from a − 4 h. Never mix the two in a settled view.
- **Failure.** A missing file, a wrong checksum, a shader error or an unsupported texture format keeps the legacy clouds and the CSS travel veil. Log one error with its cause. Retry once after 2 s, and once after each later `skyReady` call or context return. Ignore the call that `subscribe` makes at once with the present status. An error thrown from `setup` stops every feature and the map, and one thrown from `update` ends this item until a restart. So catch every error inside both. If there is no graphics bridge, the sky has no service, so check for the bridge first and return an empty instance. Movement and travel must work throughout.
- **Lost graphics context.** Discard both histories and all graphics resources. Rebuild them after the context returns. Offsets and weather are kept, so the same clouds return in the same places.
- **Stop and restart.** Remove the reader, the shadow field, the travel layer and the graphics pass, in that order. `ctx.onCleanup` runs the last registered function first, so register them in the opposite order. Give each start a generation number. A file or shader that finishes for an older generation is freed and never shown.
- **Bad input.** If a cover, wind or temperature is not finite, keep the last good value for that input and log one error. If there is no good value, use Partly cloudy with zero wind.
- **Pause, map pause and hidden page.** Movement and noise stop. The history stays valid.
- **Skip, preview, pin and load.** Rebuild cover, storm position and offsets for the new instant in one frame. Discard the history and draw that first frame with 48 steps at half width. Cancelling a preview returns to the exact earlier offset.
- **Midnight, month change and clock changes.** The midnight mix above covers the first two. Local hours set q. Epoch time sets everything else. The repeated hour in November falls where q is 0, so it has no effect.
- **Two fronts in one day.** Evaluate each phase separately and take the greater F at each place.
- **Night.** Clouds are lit by the moon, the night floor of the sky item and any registered ground glow. With none of these they must still hide stars.
- **Indoors.** Skip the whole pass when no pixel of the resolved depth is at the far limit. The game has no signal today for a room that shows no sky, so milestone 1 must add this test. Until it works, draw the pass. Offsets still advance.
- **Sharp turns and cuts.** Discard the history when the camera moves more than 50 m or turns more than 30° in one frame, chosen as more than ordinary play can produce. Raise the first frame to half width as above.
- **Interrupted flight.** On cancellation or failure, remove the travel layer in the same frame as the landing or return view. A late `arrive()` result cannot bring it back.
- **Camera height.** Below the base, inside, between layers and above the top are all valid at every height from 0 to 20,000 m. Above 20,000 m, use 20,000 m for the shape calculation.
- **Save data.** Nothing is saved. The weather seed and clock already rebuild the sky.

## Interfaces

Put the code in `src/things/clouds/`: `kinds.ts` for the division into types, `field.ts` for the map and offsets, `storm.ts`, `light.ts`, `pass.ts` for drawing, `travel.ts`, `thing.ts` and `qa.ts`. Put the builders and checks in `tools/things/clouds/`. Put the built data in `public/assets/things/clouds/`. Require game-clock, environment-state, weather-system, wind-field and sky-and-atmosphere.

### Provided

`ctx.get('clouds')` returns these members.

- `current()` returns one frozen record: instant, revision, generation, the cover and base of each part, thickness, offsets in metres, storm edge distance and heading, and whether it is ready.
- `at(point, instant)` returns the same cover values for a place in either city. It changes nothing.
- `transmittance(from, direction, distance)` returns the light that remains, from 0 to 1, from the processor copy of the map without fine noise.
- `field` is the object for cloud shadows. It has `opacity(point, direction, instant)`, a matching `glsl` part, a drift vector, a mean opacity and a revision, as that spec asks.
- `registerGlow(owner, reader)` takes linear light from the ground, by place, for the base of low cloud. It returns a removal function. `light-pollution-skyglow` will use it. Until then the glow is 0.
- `registerFlash(owner, reader)` takes up to four lightning sources, each with a position, radius in metres, linear colour and strength. It returns a removal function. `thunderstorms-and-lightning` will use it. Until then, turn the existing sky `flash` value into one source of 3,000 m radius inside the nearest tower at 3,000 m height. While the mix is 1, stop the dome adding that flash evenly over the whole sky.
- `travel` has `begin(height)`, `draw(position, waiting)` and `end()`.
- `subscribe(owner, fn)` calls back once per ready state or type change. It returns a removal function.

### Shared code to change

None of these changes has been made.

1. `src/things/sky-and-atmosphere/`: `registerLayer(owner, reader, signal)` has no options, and any layer moves the whole 191 × 108 table to the processor. Add an option that marks a reader as drawn elsewhere, with a panorama and a 0 to 1 mix. Its reader still serves `skyAt`, `sampleSky`, `reflectionProbe` and `irradianceAt`. Windows, water and other surfaces read `reflectionMap` with the same mapping as the dome. So keep the graphics-card table, unfolded at 191 × 108, and combine it with the panorama into a second table bound as `reflectionMap`. Include the panorama's revision in `reflectionKey`, which vehicles and water use to refresh. Milestone 5 delivers this reflection part. Until then reflections may lack the new clouds. Export the shader part for air between two points.
2. `src/things/sky-and-atmosphere/renderer.ts` and `src/horizon.ts`: the renderer sets `replaceClouds` to 0 or 1 on every draw, from whether a provider named `clouds` exists. Take the registered mix instead. At 1, the photographic density, the disc's `blanket` factor and the stars' `cloudiness` factor must all stop dimming, because the new pass already does so. Keep `public/assets/sky.webp` as the fallback.
3. `src/lens.ts`: add the hook in `scenePass` described above. The lens, flight and sky cannot call `ctx.get('clouds')`, because clouds depends on the sky. Export a lookup by graphics object from `clouds/thing.ts`, as `aerialSky(gfx)` does. In `src/main.ts`, add `walk.cloudsQA` with `?qa` on loopback only.
4. `src/aerial.ts`: call `travel` from `cloud(...)`, from the new gate loop and from the `finally` block. Keep every duration, the 820 ms gate and the existing arguments of `fly`. When `travel` is active leave `--mist` at 0. Keep the CSS as the fallback. If `fast-travel-sky-switch` later takes over the camera, it must call the same three functions.
5. `src/things/exposure-and-tonemapping/binding.ts`: with exposure active, `compose` mixes the two city views inside its final shaders. The layer cannot be drawn after that mix. March it once per frame, then apply the same light and transmittance to both views before mixing, which gives the same result. Use the near view's depth until the mix reaches 1, then the aerial depth. Without exposure, combine once after the overlay.
6. `src/things/weather-system/`: publish the background cloud and background humidity in the sample.
7. `src/things/wind-field/motion.ts`: it currently writes the wind to the legacy sky. Leave it for the fallback.
8. `src/things/cloud-shadows/`, when it exists: add it to this item's `requires` in the same change, because `ctx.get` rejects an unlisted feature and a missing listed one stops the game from starting. Call its `registerField(field)` and keep the removal function. Until then there are no moving patches. If it rejects the field, keep the visible clouds and log the error once.

### What each item decides

- The weather system decides amounts. This item decides type, height and shape.
- Cloud shadows applies shade on the ground. Time-of-day lighting already dims direct light using the square of the cloud fraction. This item never changes either light.
- The flight does not report its time step today. The cloud-shadows spec plans one optional callback on `fly` for it, so add that callback once and share it. It advances the cloud offset. Cloud shadows then reads that offset and must not advance its own.
- `atmospheric-optics` and `contrails-and-aircraft-lights` may read `transmittance` and `current()`.

## Coverage

One sky covers Waterloo, Kitchener and every place reachable on the map. The present map runs from x −1,455.54 to 1,571.69 m and z −1,411.57 to 1,467.61 m, about 3.0 by 2.9 km. The cloud map repeats after 32.768 km, about ten times that width. Added map areas need no new cloud data, and there are no exceptions by place.

Cover every shape in the height table by day, at sunset and at night, and all six manual skies. Cover all natural weather states: clear, few clouds, broken, overcast, haze, fog, rain, drizzle, freezing rain, thunderstorm, flurries, steady snow and blowing snow. Include views from the street, a roof, each flight stage, inside each volume and above it, reflections in windows and water, desktop and touch layouts, and wind from at least two directions.

## Art direction

The in-game reference is the present sky picture, `public/assets/sky.webp`, for its contrast between white and blue. Judge light on the ground against `campus-bench.glb`, which the shadow specs already use. The Columbia Lake photograph is the reference for broken low cloud. Do not copy its pixels into the game.

- **Cumulus** has one shared flat base level, a crisp sunny edge and heaped tops of unequal height. Equal round puffs and smoke are wrong.
- **Stratus** is a quiet grey with variation wider than a city block, lighter toward the sun. It shows no blue gaps, sun disc or tiling.
- **Rain deck** is darker than stratus, with scud as torn scraps of a slightly different grey.
- **Storm** has a dark flat base, hard bright towers and a smooth anvil reaching ahead of it.
- **Mackerel** is small shaded ripples in rows. **Cirrus** is thin white hair with hooked ends and no shading.
- **From above**, the deck is a bright uneven floor with its own shade. From inside, near banks pass faster than far ones.

### Data and budget

Clouds are volumes, so there is no Blender model or GLB. Build every file with one command, `node tools/things/clouds/build.mjs`, from fixed seeds. Two runs must give identical bytes. Record each file's checksum in a manifest.

| Data | Format | Bytes |
|---|---|---|
| Large noise, 128³ with smaller levels | One 8-bit channel | 2,396,745 |
| Fine noise, 32³ with smaller levels | One 8-bit channel | 37,449 |
| Cloud map, 512² | Four 8-bit channels | 1,048,576 |
| Cirrus and mackerel, 512² with smaller levels | Four 8-bit channels | 1,398,100 |
| Blue noise, 128² | One 8-bit channel | 16,384 |
| Storm and reflection panorama, 512 × 256 | Four 16-bit floats | 1,048,576 |
| Sun opacity map for shadows, 512² | One 8-bit channel | 262,144 |
| Combined reflection table, 191 × 108 | Four 16-bit floats | 165,024 |
| Fixed total | | 6,372,998 |

The quarter-size march uses 12 bytes per pixel, for colour and depth. The two half-size histories use 12 bytes per pixel each. Totals follow.

| Drawing size | March | Histories | Total |
|---|---|---|---|
| 1280 × 720, budget laptop | 691,200 | 5,529,600 | 12,593,798 bytes, 12.01 MiB |
| 844 × 390, budget phone | 248,136 | 1,974,960 | 8,596,094 bytes, 8.20 MiB |
| 3,350,000 pixels, the desktop cap in `main.ts` | 2,512,500 | 20,100,000 | 28,985,498 bytes, 27.64 MiB |
| 1,400,000 pixels, the mobile cap | 1,050,000 | 8,400,000 | 15,822,998 bytes, 15.09 MiB |

Sizes that do not divide evenly round up. The totals fit the performance budget's limits for a new item, 32 MiB on the laptop and 16 MiB on the phone. They leave out the depth copy, which adds 4 bytes per pixel when the scene buffer has no extra samples and would pass both limits at the two caps. If a size passes the limit, reduce the histories first, and keep check 15 passing. The files may take at most 4 MB to download, chosen because the noise compresses poorly.

Use at most 8 draw calls and 8 triangles for each view, chosen for three full-screen steps, the travel layer, one panorama update, the reflection table and a depth copy. The objects moved to the second render are existing draws and do not count. A builder must first measure that render and the extra resolve of the scene buffer, because both count against the time limit. The added time may be at most 1 ms on the laptop and 2 ms on the phone, the budget's limits for a new item. Measure it against the same frame with the legacy clouds. Processor work may take at most 0.2 ms per frame, chosen because it updates a few dozen numbers. Nothing here has been timed.

If the time limit is missed, save in this order: skip more empty cells, stop dense rays sooner, refresh the panorama less often, then lower the march size. Never remove a cloud type, a light step's effect or the inside view on any device.

## Milestones

```json
[
  {
    "title": "Fill a summer afternoon with real cumulus",
    "goal": "Deliver the cloud map, noise, light, drawing pass, movement and sky hook. Cumulus replaces the photographic clouds in its own weather, with loading, failure and capture controls."
  },
  {
    "title": "Bring in grey winter decks, rain fronts and scud",
    "goal": "Add stratus, stratocumulus, the lowering rain deck and scud. A front arrives from upwind and clears behind, and every manual sky has its clouds."
  },
  {
    "title": "Raise storm towers, mackerel sky and cirrus",
    "goal": "Add the storm line with its anvil, both upper clouds, and sunset and night light. Every weather state now uses the new clouds."
  },
  {
    "title": "Fly up into the clouds and drop out below them",
    "goal": "Replace the travel veil with a cloud layer that hides late loading. Prove every cloud type from inside and from above, with no flash or cut."
  },
  {
    "title": "Match the shadows and finish the whole map",
    "goal": "Connect ground shadows, reflections, lightning and ground glow. Match reduced to full detail, meet the budgets and verify all weather across the full map and flight."
  }
]
```

## Acceptance checks

### Common setup

None of these checks has been run. Expected values come from the formulas above and the weather modules, run outside the game.

Use desktop Chrome at 1280 × 720, scale 1, a 55° vertical field and Toronto time, with no saved data. Load the loopback page with `?qa`. A harness case sets the date with `when`, the weather with `seed: 17` and must name a `sky`, which is stored as a manual choice. For natural weather also give the fixture `'weather-system': {draws, automatic: true}`. The harness already stubs `/conditions` with a null report.

None of the cloud controls exists today. Milestone 1 delivers `registerCapture('clouds', adapter)` and the same controls as `walk.cloudsQA`. Fixtures are prepared in alphabetical order, so `prepare` for clouds runs before the clock, weather and wind are set. It may only store its parameters. Build the sky in `ready('settled')`.

- `stage(fixture, minute)` calls `walk.weatherQA.unbind` if a fixture is bound, pins the instant with `walk.clockQA.pin`, then calls `walk.weatherQA.bind`, which selects the automatic sky. Pinning with a named sky afterwards would hide the natural weather.
- `run(seconds)` repeats 1/60 s steps of `walk.windQA.stepTo`, which keeps the chosen sky, and updates the clouds after each, because that control does not run other features.
- `setOffset([east, south])` and `hold(on)` control movement. `setWind([east, south])` calls `walk.environmentQA.replacePins('clouds-check', {wind})`, which accepts at most 25 m/s. A null value releases it.
- `cover(value)` forces one part's cover.
- `camera(position, yaw, pitch)` moves a recording camera without turning the player.
- `probe(position, direction)` returns transmittance, light, mean distance and the part that was hit.
- `coverStats()` returns the share of map cells with k above 0 and at least 0.5.
- `reference(on)` draws at full size with 256 steps and 64 averaged frames.
- `gate(name)`, `fault(name)`, `reload()` and `stats()` control loading and report work. Gates and faults accept `shader`, `context` or `arrive`, and throw on any other name. `reload()` rebuilds only this item. `walk.things.stop()` and `walk.things.restart()` restart every feature.

These controls appear after startup. To delay or corrupt a data file on the first load, intercept its request in the test browser.

Freeze residents and traffic. Wait for `walk.things.ready`, the harness gates `game`, `fonts`, `terrain` and `pose`, then `sky-and-atmosphere/settled` and `clouds/settled` before each capture. `clouds/settled` means that one revision has been drawn for 16 still frames. Send no input unless a check gives it. Dispose restores every pin.

Every fixture is the listed date plus `'*': {}`, which makes every unlisted stream 0.5. Without it, other dates use seeded draws. Stream 0 at 0.1 makes the listed date's air mass govern that day. Otherwise a tie gives it to the day before. The same air mass also covers the days on either side, so the days next to JUL and OCT have rain from 10:00.

| Fixture | Date and draws | Weather |
|---|---|---|
| JUL | 2026-07-06 {0: 0.1, 1: 0.2, 4: 0.9, 7: 0.5, 8: 0.8} | Few clouds, thunderstorm from 16:00 |
| BRK | 2026-07-07 {0: 0.1, 1: 0.9, 2: 0.7} | Broken cloud, 68 percent humidity |
| FEW | 2026-07-07 {0: 0.1, 1: 0.9, 2: 0.5} | Few clouds, 55 percent humidity |
| OCT | 2026-10-06 {0: 0.1, 1: 0.2, 2: 0.2, 8: 0.6} | Clear, rain from 12:00 to 16:00 |
| JAN | 2026-01-15 {0: 0.1, 1: 0.95, 2: 0.9} | Overcast, −6.3 °C |
| SEP | 2026-10-01 {0: 0.1, 1: 0.95, 2: 0.7} | Broken cloud and dry from 30 September to 2 October |

Positions are east, up, south in metres. Yaw and pitch are radians, and positive pitch looks down.

- **Near**: player at (57.8, 5.207, 58.1), yaw 1.438, pitch −0.18, normal chase camera.
- **Wide**: camera (57.8, 74, 58.1), yaw −2.15, pitch 0.045.
- **Zenith**: the same position, yaw 0, pitch −π/2.
- **Upwind**: the same position, yaw 0.785, pitch 0. It faces northwest, where JUL's wind comes from.
- **West**: the same position, yaw 1.69, pitch −0.18.

### Checks

1. **Milestone 1, normal and wide views.** Stage FEW at 10:30, 12:00 and 15:00. JUL has an unfinished storm line on the horizon after 12:00. Record Near, Wide and Zenith at 12:00 and 15:00, then compare with NOAA's cumulus description. The record must give cumulus cover 0.125, 0.25 and 0.25 and thickness 300 + 1,500 × cover = 488, 675 and 675 m. The base must be 1,167 m at all three times, within 1 m. At 10:30 the unfinished upper cloud must keep the whole legacy sky on screen in this milestone. In Near at 12:00 and 15:00 a viewer must see separate clouds with flat bases, a bright side and a shaded side. No cloud may show over a roof, branch or lamp in front of it.

2. **Milestone 1, movement.** Stage FEW at 13:00, set the offset to [0, 0] and call `run(60)` in Zenith. The wind is [2.1017, 2.1017] m/s. The offset must be 2.1017 × 2.5 × 60 = 315.3 m on each axis, within 0.5 m. A cloud base moves 445.8 m, which from 74 m up is 445.8 / 1,093 × 691.6 = 282 pixels, toward the southeast, within 10 pixels. Repeat as a harness case with the `wind-field` fixture's `pulse` gust and require no change of cloud speed. Set wind [20, 0] and require 30 m/s, since 20 × 2.5 = 50 is above the limit. Pause for 10 s and require identical pictures.

3. **Milestone 1, edge cases.** With manual Partly cloudy, force cover to 0, 0.25, 0.45 and 1. `coverStats` must give shares above 0 of 0, 0.280, 0.504 and 1, and shares of at least one half of 0, 0.220, 0.444 and 1, within 0.005. At cover 0 the sky must match the same frame with the mix at 1 and the cloud pass off, within 1/255. Set the offset to [32,767, 0] and the wind to [4, 0], which gives 10 m/s eastward, and run 1 s. No line or jump may appear when it wraps.

4. **Milestone 1, loading.** Reload the page while the test browser holds one data file. Require legacy clouds and working movement. Release the file after 2 s of play. Once `stats()` reports ready, the full change must take 2 s, with no black or empty sky frame. Repeat with altered file bytes, then with a shader fault and a lost graphics context. Each must keep the map and every other feature running. Then hold a file, call `reload()` twice and release the old file. Require one pass, one reader and no draw from an old generation. Restart all features ten times with `walk.things.stop()` and `walk.things.restart()` and require no growth in this item's graphics memory.

5. **Milestone 2, winter deck.** Stage JAN at 13:00. Record Near, Wide and Zenith. Require deck cover 1, base 600 m and optical depth 0.03 × 400 = 12. Probe the sun direction at 100 seeded offsets and require transmittance below 0.01 at each, allowing for erosion. No sun disc, blue gap or repeated tile may show. Then select manual Overcast in the same view. It must show the same kind of deck, also at 600 m.

6. **Milestone 2, front.** Stage OCT at 10:00, 11:30, 13:00, 16:30 and 17:00. Record Near and Wide. Overhead F must be 0, 0.5, 1, 0.5 and 0. Published cloud must be 0.040, 0.520, 1, 0.520 and 0.040. At F = 0.5 the base is 3,500 − 2,700 × 0.3164 = 2,646 m and the optical depth is 48 × 0.25 = 12. At F = 1 they are 800 m and 48. The wind is from the west. At 11:30 Wide's `at` query must give more cloud 10,000 m west than 10,000 m east, and the reverse at 16:30. At 13:00 scud cover is 0.35, its speed is 1.3 times the deck's, and a 30 s recording must show scraps passing below the deck.

7. **Milestone 2, edge cases.** Step through all six manual skies in Zenith and match the manual table. Step OCT from 11:00 to 17:00 in one-minute stages, without drawing motion. The combined cover of all parts must equal published cloud within 0.0001 at every step, using overhead values. Stage SEP and step from 23:00 on 30 September to 01:00 on 1 October. Upper cloud must hand over to the low deck with no jump above 0.02 in any part's cover between one-minute steps.

8. **Milestone 3, storm.** Stage JUL at 13:00, 14:00, 15:00, 15:30 and 17:00 and record Upwind and Near. Edge distance must be 108, 72, 36, 18 and −36 km. The nearest top must stand 71.0, 111.3, 228.6 and 460.1 pixels above the horizon at the first four times, within 5 percent. The last value is above the frame of a level camera, so read it from `probe` angles, 33.63°. A viewer must recognize a tower with a flat top at 14:00 and 15:00. At 17:00 the overhead base is 800 m and the sky is dark but not black. Repeat with `setWind([2.1017, −2.1017])` and the camera at yaw 2.356, facing southwest, and require the storm there.

9. **Milestone 3, upper cloud at sunset and night.** Stage BRK and FEW at 20:30, when q is 0. Record West, Near and Zenith. BRK must give mackerel with cover 0.68. Elements above 30° must measure 1 to 5 degrees wide, near 3.4° overhead. FEW must give cirrus with cover 0.25, streaks along the wind and no shading. Then hold BRK and pin the sun with `walk.environmentQA.replacePins`, as a unit `sun` vector, to elevations 5°, 0° and −1°. At −1° the ground has no direct sun, but cloud at 4,000 m must still receive it, because its horizon dips by acos(6,360 / 6,364) = 2.03°. Then pin −4° and require its direct sun to be 0. At 01:00 with manual Overcast, no star or moon disc may show through.

10. **Milestone 4, flight.** Set manual Partly cloudy. Start at (153.918780562, −369.626498451) m east and south, yaw −2.645225839, pitch −0.22, and call `walk.travel(0, {label: 'Clouds check', x: 17.65, z: 66.70, yaw: 0, pitch: 0})`. The height is 370 + 0.16 × 457.110 = 443.138 m. Set `walk.skyQA.record.flight` to a callback that saves each frame and the flight camera. Solve the entry time from the recorded start height plus 72 m. For 79.5 m it is 225 ms into the third pull. The camera must enter within one frame of it. The crossing lasts 1,050 + 0.64 × 457.110 = 1,343 ms. The whole flight lasts 3,140 + 1,343 + 820 + 2,500 = 7,803 ms plus frame rounding when loading is on time, the same as with this item off. During the top hold at least 0.25 of the ground light must remain at the screen centre, and a viewer must be able to follow one street. No channel of a cloud pixel may exceed 0.80 of display white. Mean brightness may not change by more than 0.10 between drawn frames, which excludes the still holds. No CSS veil may show.

11. **Milestone 4, late loading and cancellation.** Repeat check 10 with `arrive` gated until 3 s after the destination hold starts. Between 820 and 1,420 ms the new gate loop must draw frames and the banks must close with no step. After that, 25 evenly spaced ground probes must each keep at most 0.10 of their light until the gate opens. The first step down must uncover the destination without a cut. Then cancel one flight in the crossing and fail one in the hold. The travel layer must be gone in the first returned view, and a late result must draw nothing. Repeat for a 60 m trip in a portrait touch window, with height 202 m and a layer from 82 to 242 m, and for reduced motion, which must show no travel layer.

12. **Milestone 4, inside and above.** Hold JUL at 13:00. Move the recording camera from 800 to 3,000 m above (57.8, 58.1) at 100 m/s, once looking level at yaw 1.438 and once looking down. Choose an offset that puts a cloud in the path. The base is at 1,167 m and the top is at most 1,842 m. Nearby density must part around the camera, and no flat sheet, ring, popping bank or hard cut may show. Above the top, flat gaps and heaped tops must be visible with sunny and shaded sides. Repeat through JAN, OCT at 13:00, BRK at 20:30 and JUL at 17:00, stopping inside and 500 m above each top. End at 0 and 20,000 m and require finite colours. A real flight pixel may not differ when these test cameras are absent.

13. **Milestone 5, shadows and reflections.** With `cloud-shadows` installed, set manual Partly cloudy at 13:00 on 6 October and hold movement. For 200 ground points, compare the `field` opacity toward the sun with 1 − `transmittance` along the same ray. They must agree within 0.05, chosen to allow for the map's 64 m cells. Run 60 s and require cloud and patch offsets to be equal in every frame, including through one flight. That item is not built, so this half waits for it. Until then require a normal start and no ground patches. In the Lake pose of the sky spec, `walk.go(1087.094, 376.925, -2.77, 0.10)`, clouds must appear in the water in the same direction as in the sky.

14. **Milestone 5, lightning and ground glow.** Stage JUL at 18:00 and send one test flash of radius 3,000 m inside the nearest tower for 0.2 s. Cloud near it must brighten more than cloud 10,000 m away, and the sky may not brighten evenly. At 01:00 with manual Overcast, register a test glow over one half of the map. Only the deck base above that half may brighten. Remove both and require the original picture within 1/255.

15. **Milestone 5, reduced against full detail.** Compare ordinary drawing with `reference` in Near, Wide, Zenith, Upwind and West for JUL at 13:00 and 15:00, JAN, OCT at 13:00 and BRK at 20:30, on desktop and touch. Also replay every tenth camera position recorded in check 10 through `camera` and `travel.draw`, held for 16 frames each. At least 99.5 percent of pixels must differ by at most 6 of 255 in every channel, and no pixel by more than 16. Solid outlines must be identical. In a 10 s ordinary walk and turn, no crawling dots, trails behind roofs or late-sharpening clouds may be visible.

16. **Milestone 5, budget.** On both budget devices, warm the shaders and use the performance budget's three-run method. Run Near, Wide, Upwind and the flight for JAN, JUL at 13:00 and JUL at 17:00, against the same frames with legacy clouds. Require at most 1 ms added on the laptop and 2 ms on the phone, 8 calls and 8 triangles per view, 32 and 16 MiB, and no overrun of the scene limits. At 1280 × 720 the reported texture bytes must be 6,372,998 + 691,200 + 5,529,600 = 12,593,798, with the usual four samples and no depth copy. Run the builder twice and require identical files under 4 MB in total.

17. **Milestone 5, full coverage.** Visit the four corners and centre of the present map and one place in each city. Run every manual sky at 08:00, 13:00, at sunset and at 01:00. Use forced draws for every natural state listed under Coverage. Show dry states at the same four times, fog at 06:00, since it lasts only from 04:00 to 09:00, and each kind of rain or snow at its own peak. Check automatically for finite colours, matching total cover, the expected type and one active pass. Inspect one normal and one wide picture of every type. `at` must give the same type in both cities for the same instant.

## Out of scope

- Weather amounts belong to weather-system, and a front's order on the ground to weather-transitions.
- Sun, moon, stars, haze and exposure belong to sky-and-atmosphere.
- Shade on the ground belongs to cloud-shadows.
- Bolts, thunder, gust fronts and shelter belong to thunderstorms-and-lightning. This item only lights cloud from a given flash.
- Falling rain and snow, and the curtain below a deck, belong to rain-rendering and snowfall-rendering.
- Ground fog, steam and smoke belong to fog-and-mist and smoke-and-haze-days.
- Rainbows, halos and light shafts belong to atmospheric-optics, aircraft trails to contrails-and-aircraft-lights and city glow to light-pollution-skyglow.
- The flight's route and timing belong to fast-travel-sky-switch. This item adds no flying control.
- Tornadoes, funnel clouds and live satellite cloud positions are not included.

