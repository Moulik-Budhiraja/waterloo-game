# Sun glare, light shafts and low-sun effects

## Summary

When this item is finished, a low sun dazzles. Walking or driving west on University Avenue West at 17:06 on 6 February puts the sun straight over the road, washes a warm veil across the view and turns oncoming cars and people into dark shapes. In the wood in Waterloo Park, beams of light stand between the leaves on a humid evening. The same beams appear in shallow ground mist and in dust blown off dry gravel. Low sun flashes off the glass of Engineering 5 and the other glazed buildings, and sunlit snow is bright enough to spill light over the picture. The effect is extra light added before the final tone curve, through the glare hook that already exists in `exposure-and-tonemapping`, and it never moves the camera, slows the player or adds a control.

## References

No footage was watched or timed for this spec, because the computer it was written on cannot play video. Every value that sets how the effect feels is therefore marked "chosen", and the builder must confirm it in the running game. Sources known only from a search summary say so.

- [Adrian Courrèges, GTA V graphics study](https://www.adriancourreges.com/blog/2015/11/02/gta-v-graphics-study/), 2 November 2015. GTA V marches rays through the sun's shadow map at half resolution, blurs the result and uses it to darken fog that the sun does not reach. Take the half-resolution march through the shadow map and the blur.
- [GPU Gems 3, chapter 13, Volumetric Light Scattering as a Post-Process](https://developer.nvidia.com/gpugems/gpugems3/part-ii-light-and-shadows/chapter-13-volumetric-light-scattering-post-process), 2007. Shafts smeared outwards from the sun in screen space flicker when an occluder leaves the frame, and they fail when the camera faces across the light. This is why this spec marches in world space.
- [Vos, On the cause of disability glare and its dependence on glare angle, age and ocular pigmentation](https://pubmed.ncbi.nlm.nih.gov/14632612/) and [Vos, Reflections on glare](https://journals.sagepub.com/doi/10.1191/1477153503li083oa), both 2003. Light scattered inside the eye forms a veil that falls with the angle from the source. Search summaries give the Stiles-Holladay form, veil luminance = 10 × illuminance ÷ angle² in degrees, valid from 1° to 30°. The full papers were not read. Take the shape and the constant 10.
- [Spencer, Shirley, Zimmerman and Greenberg, Physically-Based Glare Effects for Digital Images](https://www.graphics.cornell.edu/pubs/1995/SSZG95.html), 1995, from a search summary. Adding glare makes a source look brighter than the display can show. Take that principle.
- [Hudson, Warren and others, Spectral bidirectional reflectance of Antarctic snow](https://atmos.washington.edu/~sgw/PAPERS/2006_BRDF.pdf), 2006, and [Dumont and others, snow reflectance measurements](https://acp.copernicus.org/articles/10/2507/2010/acp-10-2507-2010.pdf), 2010, from a search summary. Snow reflects more light forwards, towards a viewer facing the sun, and this grows as the sun gets lower. Take the direction of the effect. Its size here is chosen.
- [Comparison of Diverse Dust Control Products in Wind-Induced Dust Emission from Unpaved Roads](https://doi.org/10.3390/app9235204), 2019, from a search summary. Distinct dust emission began at a wind of 4 m/s and the highest concentration was measured at 9.5 m/s. Take both speeds.
- [Study of sun glare and drivers](https://www.sciencedirect.com/science/article/abs/pii/S0360132322011325), about 2023, from a search summary. It uses sun heights of 0° to 15° as the glare range.
- [WCAG 2.1, Three Flashes or Below Threshold](https://www.w3.org/WAI/WCAG21/Understanding/three-flashes-or-below-threshold.html), 2018, cited from general knowledge and not reopened. Content should not flash more than three times in one second.
- Project data, read on 24 December 2026: `public/assets/campus.json` for streets, trees and building outlines, and `src/things/sun-moon-ephemeris/orbits.ts` for the sun. Every sun angle below was computed with that module.

## Player experience

**Facing the sun.** The player walks west on University Avenue West. The sun stands 4.9° above the far end of the road. The centre of the glare is white, the light around it is orange, and the road for about 10° on each side loses its contrast. A cyclist coming towards the player is a dark outline. Turning 90° away clears the view at once. When a person, pole or roof edge crosses the sun, the glare falls within a quarter of a second and returns when the sun clears it.

**Under trees.** Separate beams slant down between the crowns. They stay fixed in the world as the player walks around them, move slowly with the leaves, stop where they hit a trunk or a person, and are strongest when looking towards the sun.

**Mist and dust.** Beams are thicker in a shallow bank of mist. On a dry, windy day a gravel path shows a low, pale haze in the sunlight and none in the shade.

**Glass and snow.** Seen from the right spot, one group of panes on a glass building burns with a small image of the sun, broken up because the panes are not perfectly flat. It slides across the facade as the player moves and disappears where the geometry no longer works. Looking towards a low sun, sunlit snow is brighter than the same snow seen with the sun behind the player.

**Good and bad versions.** In a good version the player could point to the sun with their eyes closed, and objects between the eye and the sun cut the light. A bad version smears streaks from a point on the screen, draws lens ghosts or a dirty lens, pops when the sun leaves the frame, shines through walls, glows in the shade, fills overcast fog with beams, or makes all snow look blurred.

This item has no sound, no grade and no input. The bright picture itself is the only signal.

## Behaviour and numbers

### Inputs and units

Use `sunRGB` from `time-of-day-lighting` as E, the light arriving at the eye. It is in scene units. Its strength D is 0 at a sun altitude of 0°, 1.5 at 6°, 3 at 23° and 3.44 at 70°, smoothly interpolated and multiplied by (1 − cloud²). Because a white surface uses the same units, a rule of the form radiance = constant × E needs no conversion.

Dim E when the air is hazier than a normal clear day. Multiply it by h = exp(−1200 × m × max(0, a(V) − a(30000))). Here a is `aerosol(V)` from `src/things/sky-and-atmosphere/optics.ts`, V is the visibility in metres, 1200 m is that file's aerosol scale height, and m = 1 ÷ (sin(alt) + 0.50572 × (alt + 6.07995)^−1.6364) is the air path for an altitude in degrees. Clamp the altitude to 0 to 90. At V = 30,000 m or more, h is exactly 1. At V = 2,000 m and 5° altitude, h is below 0.000001, so the disc is hidden. The value always stays between 0 and 1.

Call the result Es. When every channel of Es is below 0.001, draw nothing. The moon and lightning never feed this item.

### The veil

For each pixel, let θ be the angle in degrees between the pixel's view ray and a source. Add this radiance:

`veil(θ) = Es × V × 10 ÷ (θ² + 2.25) × (1 − smoothstep(30, 45, θ))`

- The constant 10 comes from the Stiles-Holladay form.
- The 2.25 is 1.5² and is chosen. It stops the formula from becoming infinite inside the 1° limit of its valid range.
- The fade from 30° to 45° is chosen, because the source formula ends at 30°.
- V is the visible fraction of the source, from 0 to 1.

| θ | veil ÷ Es |
| --- | --- |
| 0° | 4.4444 |
| 2° | 1.6000 |
| 5° | 0.3670 |
| 10° | 0.0978 |
| 20° | 0.0249 |
| 30° | 0.0111 |
| 40° | 0.0016 |
| 45° and above | 0 |

The largest possible value is 3.44 × 4.4444 = 15.29 in red, reached by looking straight at the sun at 70° altitude. Clamp the sum of everything this item adds to 16 per channel before gain (chosen, equal to the input clamp of the exposure pass). Then multiply once by the gain in the alpha channel of the exposure state texture.

Do not add lens ghosts, streaks, dirt, a starburst or an afterimage. The view stands for an eye, not a camera (chosen).

### How much of the sun is visible

Take 16 fixed samples of the depth texture in a disc of 0.5° radius around the sun (chosen, between the true 0.27° and the drawn disc). A sample is open when its depth equals the cleared far value. The raw fraction is open samples ÷ 16. Leaves cut the sun because their depth is already alpha-tested.

A sample outside the frame cannot use depth. For these, cast one ray on the processor from the camera towards the sun, up to 600 m, against building outlines and heights and against tree crowns:

- A building gives 0.
- Each crossed crown multiplies the fraction by 0.35 in leaf and 0.25 for a conifer (chosen). The factor for a bare crown is 0.80 (chosen), but use it only when the tree code draws that tree without leaves. Today `src/trees.ts` draws leaves all year, so every broadleaf tree uses 0.35.
- Take the crown's width from `canopy()` and `spread()` in `src/canopy.ts`, which hold the drawn size of each tree. Let the crown run from 25 percent of the height to the top (chosen).
- When `sun-shadows` is installed, use its `visibility` instead of this ray. While that returns "pending", keep using the ray.
- When the camera is indoors, the off-screen fraction is 0.

The depth samples run on the graphics card, so the smoothed V lives in a small state texture and the shader reads it there. The texture is 8 × 8 RGBA16F, with one column for each of eight sources. The first row holds V, the last turning value and the direction. The other seven rows hold the age in seconds of the last seven reversals, for the flash rule below. Each view has two, one to read and one to write. `sources()` and `stats()` need a number on the processor. In play they return the ray estimate. Only the QA page reads the state texture back, because a readback stalls the frame.

Keep one V for each view, not one for the whole game. The glare provider runs once for every drawn view, and the capture recorder can draw up to eight views at the same tick. The view passed to the provider has no name and no time today, so this item adds both (see Changes to existing code). Two draws of the same view at the same second use dt = 0.

Blend from the depth result to the ray result over the last 2° inside the frame edge with a smoothstep (chosen), so that the sun can leave the frame without a jump. The depth result decides wherever the sun is more than 2° inside the frame. Whatever writes depth blocks the sun, including a window drawn as an opaque pane. The transparent `glazing` and `doorGlass` materials of near buildings do not write depth, so the sun shows through them at full strength.

Smooth V over time with V += (raw − V) × (1 − exp(−dt ÷ τ)). Use τ = 0.15 s when rising and 0.25 s when falling (chosen, quick enough to follow a passing person). At 60 frames a second the largest change per frame is 0.105 rising and 0.0645 falling. After a teleport, a time jump or the first frame, set V to the raw value directly. The signal for this already exists: `exposure.current(id)` is null during the first draw after a cut.

Driving past a row of trees could make the screen flash. Count reversals of direction larger than 0.10 in the raw fraction, before smoothing, so that the smoothing cannot hide the cause and switch itself off. If more than six occur within one second, which is more than three flashes, use τ = 1.5 s until one second passes with six or fewer. When the browser asks for reduced motion, always use 1.5 s. A square wave of 3.5 flashes a second then changes V by about tanh(0.286 ÷ 6) = 0.048, which is below 0.10.

### Shafts

A shaft is light scattered towards the eye by particles in the sunlit part of the air. March the view ray of each half-resolution pixel from the camera to the nearer of the scene depth and 60 m. Use 16 equal steps on a desktop and 8 on a coarse pointer device, offset by a fixed 4 × 4 pattern (chosen). At each step add:

`Es × 0.9 × σ × p(μ) × S × exp(−τ) × step length`

- σ is the extra extinction per metre from the media below.
- 0.9 is the scattering albedo that the sky item uses.
- p is the sky item's phase function with g = 0.8: p(μ) = 0.36 ÷ (4π × (1.64 − 1.6μ)^1.5). It is 3.581 looking at the sun, 0.568 at 20°, 0.0372 at 60° and 0.0049 with the sun behind.
- μ is the cosine of the angle between the view ray and the direction to the sun.
- S is 1 in sunlight and 0 in shade, from one comparison with the live sun shadow map.
- τ is the extra extinction summed from the camera to the step.

Integrate each step exactly as (1 − exp(−σ × length)) ÷ σ, using the length itself when σ is below 0.000001. Then blur twice, across and down, with a 5-tap filter that rejects samples whose depth differs by more than 5 percent. Enlarge to full resolution with the same depth test.

**The shadow map edge.** The map is a box lined up with the light, not with the ground. It is centred on the player's position rounded to 1 m, not on the camera. Across the light it reaches 42 m to each side on a desktop and 28 m on a coarse pointer device. Along the light it reaches about 116 m towards the sun and 129 m away. Measure the edge in the shadow camera's own x and y. Over the outer 8 m, blend S to the average sunlit share: 0.35 inside a canopy cell and 1 elsewhere (chosen). A point beyond the box uses the average too. Total light then stays level while the separate beams fade out. Read the matrix and extent on every draw, because `src/main.ts` widens the box during fast travel and restores it afterwards.

The same map serves the moon at night. If no shadow map exists, or D is 0, draw no shafts. Only trees within about 86 m of the player cast shadows, which covers the box across the light but can miss a tall tree far towards a low sun.

**What this cannot do.** The sky item already adds light to normal air as though nothing shaded it, and the exposure hook can only add light. So this item draws only the light from the extra media below, and it leaves the ordinary haze and the background unchanged. At the strongest canopy value of 0.00225 per metre over 40 m, the ignored dimming is 1 − exp(−0.09) = 8.6 percent. Darkening ordinary haze in the shade would need a shadow term inside `sky-and-atmosphere`, which owns that change.

### The media

Add the extinction of all media at a point and limit the sum to 0.03 per metre (chosen). All strengths are chosen unless a source is given.

| Medium | Where | Extinction per metre |
| --- | --- | --- |
| Canopy air | Under and between crowns, fading to 0 over 3 m above the crown tops | 0.0015 × c × (0.5 + smoothstep(50, 90, humidity %)), where c is crown cover from 0 to 1 |
| Ground mist | Wherever `fog-and-mist` returns pool extinction | The pool extinction from `fogAt(point)` |
| Fallback mist | Used only while `fog-and-mist` is absent | 0.004 × smoothstep(80, 95, humidity %) × (1 − smoothstep(1.5, 4, wind m/s)) × exp(−height ÷ 6 m) |
| Path dust | Within 6 m of the centre line of an unsealed path, dry and without snow | 0.002 × smoothstep(4, 9.5, wind m/s) × exp(−height ÷ 2.5 m) |
| Registered puffs | Where another item places them | Set by that item, up to 0.03 |

The canopy value runs from 0.00075 in dry air to 0.00225 in humid air. At 75 percent humidity it is 0.0015 × (0.5 + 0.68359) = 0.0017754. "Dry" means wetness below 0.1 and snow depth of 0. Unsealed means a `surface` of dirt, gravel, compacted, fine_gravel, ground, unpaved or sand. Dust multiplies the light by (1, 0.93, 0.82). Other media are neutral.

Keep crown cover in a 64 × 64 texture of 2 m cells centred on the camera and snapped to 2 m. Red holds cover, blurred over 4 m, and green holds the crown top. Rebuild it only when the snapped centre or the season changes. Multiply the cover of a tree by 0.3 only when the tree code draws it without leaves, which it never does today. This lowers the haze but the branches still cast their own shadows.

Indoors, use one room medium of 0.0008 per metre for dusty air, and only where `interior-daylight` reports the room as ready. Before that item exists, draw no shafts indoors, because the game has no reliable sunlight in rooms yet.

### Glass

Use the panes that are really drawn, not the building outlines. An outline edge can be a metal panel or brick, as on the low workshop wing of E5. The game already records drawn glass: `exterior` in `src/things/audio-system/panes.ts` maps a building model's group to rows of `{a, b, base, top}`, written by `Envelope.face` for kind 3 and for glazed batches. Add a second list there, `reflective`, that also takes kinds 12, 47, 69, 70 and 158 to 161 and stores the kind. Leave `exterior` and its order unchanged, because sound, damage, physics and night lighting read it and saved damage uses the row numbers.

When a building model is made, merge its rows into faces. Join rows that lie in one plane within 0.35 m and have gaps of at most 0.3 m, and keep faces at least 4 m long and 3 m high (chosen). The buildings are those in the `campusGlass` set of `src/buildings.ts` or with `cladding` equal to `glass`. This gives 148 faces from near models and 121 from far models. Drop a model's faces when the model is dropped. Models exist only within about 440 m of the player, and the near version is used within about 114 to 137 m.

For each listed face, reflect the direction to the sun, v, in the face's outward horizontal normal n: r = v − 2(v·n)n. The camera sees the sun in that face when all of these hold:

1. v·n is above 0, so the sun is in front of the face.
2. The ray from the camera along r hits the plane inside the face's length and height, and inside one of its recorded rows.
3. A ray from that point to the sun, up to 600 m, meets no building. Trees dim it as above.
4. The view of the point is clear. On screen, no depth sample around r may be more than 1.5 m nearer than the face, which allows for fins and frames. A farther depth is accepted, because near glazing does not write depth. Off screen, use the processor ray.

Each hit becomes an extra veil source in direction r with strength Es × R, where R = 0.18 + 0.82 × (1 − v·n)^5. The 0.18 is chosen for coated double glazing. R runs from 0.18 for light arriving square on to 1.0 at a grazing angle. Keep the four strongest, ranked by strength ÷ (θ² + 2.25). A source that drops out fades through the same V smoothing.

Test face positions again only when the camera has moved 0.5 m or the sun 0.1°, and cast at most four reflection rays per frame. Keep the last result in between.

The panes themselves must also show the reflection. In `src/graphics.ts`, add one shared function to glazing kinds 3, 12, 47, 69, 70 and 158 to 161. Add the same function to the `glazing` and `doorGlass` materials in `src/buildings.ts`, which draw much of the glass on near models. It adds sunRGB × R × min(14, 4265 × exp(−α² ÷ (2 × 0.35²))), where α is the angle in degrees between the reflected view ray and the sun. The width of 0.35° is the sun's 0.27° radius plus a small blur (chosen), and 4265 makes the lobe hold the whole sun. Limit the final added light to 14 per channel. Kinds 3 and 12 do not tilt their panes. They add an offset to the reflected vector itself, of up to 0.0115 on world x and 0.012 on world y, together at most 0.0166 or 0.95°. Feed that offset vector into α, so the image breaks up from pane to pane. Give the other kinds and the two transparent materials the same offset inside this function only.

Two sun highlights exist already and must not be drawn twice. Remove the `pow(…,320.)` term from kind 47. `glazing` and `doorGlass` are Phong materials with a specular highlight (shininess 95 on `glazing`), so set their direct specular light to 0 before adding this function. They are also transparent, so divide the added light by the pane's final opacity, or by 0.1 if that is smaller, to keep its strength after blending. Keep the wide `pow(…,48.)` glint that wet ground already has in `glints()`. Multiply by the sun shadow at the pane where the shader has one.

### Snow and other bright surfaces

Snow in direct sun gets a forward gain on its direct light only, in proportion to snow coverage:

`gain = 1 + 3 × exp(−(α ÷ 20°)²) × clamp(1 − 2 × sin(alt), 0, 1)`

Here α is the angle between the sun and the view ray reflected in the snow surface. The 3 and the 20° are chosen. At a sun altitude of 7.48° and α = 0 the gain is 1 + 3 × (1 − 0.2603) = 3.22. At 30° and above it is always 1, and it never drops below 1. With partial snow the gain is 1 + coverage × (gain − 1). The snow code in `src/things/surface-weather-layer/shader.ts` only blends snow into `diffuseColor` before lighting, and has no place that sees direct light alone. Add one: after `#include <lights_fragment_end>`, add (gain − 1) × coverage × the shadowed diffuse light of the sun to `reflectedLight.directDiffuse`. It must use the sun's light only, so no lamp or moon gets the gain.

Then spread light from every very bright surface: snow, wet road, water, glass and car bodies. From the unexposed scene, take each pixel's colour × smoothstep(0.9, 1.8, luminance × gain), limited to 4 per channel. Leave out pixels within 1° of any veil source, because the veil already covers them. Blur this with three Gaussians of 1.5°, 5° and 15° and add each at a weight of 0.045 (chosen). Work at one eighth resolution for the first two and one sixteenth for the third.

The weights add up to 0.135, so a completely white view gains at most 13.5 percent. The eye formula itself gives 10 × 2π × ln(30) × (π ÷ 180)² = 0.065. The doubling is deliberate, because a screen cannot show the true brightness of snow. A picture with luminance × gain at 0.9 or below gains nothing.

## States and edge cases

| State | Behaviour |
| --- | --- |
| Sun at or below 0° | D is 0, so nothing is drawn and no layer is allocated. |
| Overcast, Fog, or cloud of 1 | D is 0. There is no veil, no shaft and no glass flash, however thick the mist. |
| Partly cloudy, cloud 0.45 | Everything runs at 1 − 0.2025 = 79.75 percent. When `cloud-shadows` exists, also multiply V by its transmission at the camera. |
| Rain or snowfall | The cloud value decides. It can be as low as 0.83 in live rain or snow, which leaves 1 − 0.689 = 31 percent. No separate rule applies. |
| Mist between the eye and the source | Once `fog-and-mist` exists, multiply each source by the transmission from its `between(eye, point)`, with the point 600 m away along the sun ray or at the glass hit. Until then the factor is 1. |
| Ordinary haze or smoke days | h dims the source. `smoke-and-haze-days` colours it through `sunRGB`. |
| Pause or hidden tab | V and the media hold. On return, treat a gap above 0.25 s as a cut. |
| Teleport, time skip or sleep | Set V to its raw value on the first new frame. Do not carry over the old blur. |
| Fast travel | The veil stays on, but the flight camera turns to look straight down in the first 17 m of climb, so the sun is then at least 90° from the view centre and the veil is 0 until landing. The hook supplies a `far` view only while two pictures are being mixed. Then compute V from both depth images and mix them by its `weight`. Once the mix is complete, the ordinary depth is already the far one. Fade shafts out between 40 and 60 m above ground (chosen). With reduced motion there is no flight and the cut rule applies. |
| Player or vehicle in front of the sun | It writes depth, so it blocks the disc and casts shaft shadows. The player's own body counts. |
| Broken or opened glass | `damage-model` already makes each outside pane breakable, under the key `shell:<building id>/0/pane/<index>`, where the index is the row's place in `exterior`. When `readPart(key)` shows a pane as broken, remove its row from the face, and put it back on repair. Listen with `subscribe` for `partChanged` rows, and read all panes once when a model appears, because broken panes are saved. A broken outside pane is still drawn today, so the pane reflection stays until a facade item hides it. The extra glazing kinds have no such key and cannot break. |
| Exposure pass off | When the exposure pass is in its legacy fallback or its grade is 0, the hook is not called. Nothing is drawn, and the glass and snow changes stay. |

**Failure.** The game does not isolate failures for this item, so it must do so itself.

- An error thrown in `setup` stops every feature and the map. So `setup` only registers things. It creates programs, targets and lists on the first draw, inside a try block.
- An error thrown in `update` releases this feature and everything that depends on it. Catch errors there too.
- An error thrown by the glare provider makes the exposure pass clear the whole glare layer and write a warning on every frame. So catch the veil, shafts, glass and broad veil separately inside the provider. Turn off the part that failed, log its name once and try it again after a context restore.
- Three.js only logs a shader that does not link. Set `renderer.debug.onShaderError` to throw while building each program and restore it afterwards, as `gpu.ts` in the exposure item does. If the shaft program fails, the veil still draws.
- If the shadow map is missing, shafts stop for that frame and return when it does.
- A failure in a changed shared shader cannot be isolated, because it is part of the wall or ground material. That is why the tests listed under Interfaces must pass first.

**Stopping and restarting.** Stopping releases the `bindGlare` binding, every render target, the crown texture and the QA adapter. Starting again binds afresh, because the hook accepts only one provider and throws a RangeError for a second. Give each start a number. A tree or facade list that arrives for an earlier start is dropped. Losing the graphics context makes the exposure pass drop its glare binding. After the restore, bind again only once exposure's own `webglcontextrestored` handler has run. Because exposure is in `requires`, its listener is added first and runs first. Then rebuild every program, target and list.

**Saving.** Nothing is saved.

**Contacts and gameplay.** Nothing collides. Dazzle does not change the player's speed, aim or health.

## Interfaces

Put the code in `src/things/sun-glare-and-god-rays/` and the tools in `tools/things/sun-glare-and-god-rays/`. Require only the built services `exposure-and-tonemapping`, `sky-and-atmosphere`, `time-of-day-lighting`, `environment-state`, `damage-model` and `game-clock`. Never put an unbuilt item in `requires`, because a missing one stops startup.

### Provided

- `sources()` returns up to eight frozen rows of `{id, direction, rgb, visible}` for the player's view in the current frame. `visible` is the processor ray estimate.
- `glareAt(point, lookDirection)` returns `{rgb, visible, veil, angleDeg}` for the sun at any point, using only processor rays. `veil` is the formula above at the look direction. `traffic-driver-ai`, `perception` and resident animation can use it to slow a dazzled driver or make a person shade their eyes. This item changes no resident behaviour.
- `registerSource(owner, reader)` lets another item add veil sources. The reader returns rows of `{id, direction, rgb, visible}`. `vehicle-headlight-lighting` needs this for oncoming glare, because the exposure pass accepts one provider only. The sun and glass take up to five places. The brightest registered rows fill the rest, up to eight.
- `registerMedium(owner, reader)` accepts up to 32 puffs of `{centre, radius, extinction, tint}`. `vehicle-effects` and yard work can use it for dust. Each puff falls smoothly to 0 at its radius.
- `connect(kind, adapter)` lets a dependency that is built later replace a fallback. The kinds are `fog`, `shadows`, `cloud` and `rooms`, for `fogAt` and `between`, `visibility`, the cloud transmission and the room readiness. An unknown kind or a second owner throws a RangeError.
- `stats()` returns state, calls, triangles, target bytes, V, active faces, the largest added value (on the QA page only) and the last error.

All registrations return a remover. Reject duplicate owners and non-finite values before changing anything. A reader that throws gives no rows for that frame and is logged once. Readers run once per frame and must return stored rows, because a slow reader delays every frame. No wishlist item lists this one as a dependency today, so there is no other consumer to serve.

### Used

- `exposure-and-tonemapping`: `bindGlare(owner, draw)`. The view has `gpu.texture`, `scene`, `depth`, `sun`, `projection`, `view`, an optional `far` and `add(draw)`. The provider runs after metering and bloom, and the display adds the layer after the gain, so this item multiplies by the gain in the alpha channel itself. Several `add` calls need additive blending. The renderer comes from `graphics.get(ctx.gfx).renderer`. Its layer is excluded from metering and bloom, so glare never changes the exposure.
- `time-of-day-lighting`: `current()` for the sun, altitude, `sunRGB` and revision. It throws before the first sample. Draw nothing until then.
- `sky-and-atmosphere`: the functions and constants in `optics.ts`.
- `environment-state`: humidity, visibility, wind, wetness and snow depth.
- `damage-model`: `readPart(key)` and `subscribe(listener)` for broken outside panes. Keep the listener short, because it runs inside every damage commit.
- `performance-budget`: the imported function `registerCost(owner, descriptor)`, with the descriptor fields `cases`, `peak`, `resources`, `batches`, `active()`, `control()` and `replay(tick, outputs)`.
- `fog-and-mist`, `sun-shadows`, `cloud-shadows` and `interior-daylight` have specs but no code. `ctx.get` throws for any item that is not in `requires`, so this item cannot look for them. Each of them calls `connect` when it is built. Use the fallbacks above until then. When `fog-and-mist` lands, its pool light is drawn as though unshaded. This item adds beams on top, and the builder of the later item must then choose one owner for direct sunlight in pools.

### Changes to existing code

1. In `binding.ts`, `glare.ts` and `index.ts` of `src/things/exposure-and-tonemapping/`, add `id` and `seconds` to the view passed to the glare provider, taken from `lens.presentation`. Nothing else in that item changes. Its tests are `tests/exposure-and-tonemapping.test.mjs` and `check.mjs`, `flight.mjs` and `recovery.mjs` in `tools/things/exposure-and-tonemapping/`.
2. In `src/things/time-of-day-lighting/binding.ts`, add a read-only `sunShadow()` that returns the current shadow texture, matrix, extent and revision. No such function exists today. It returns null when there is no map or when D is 0, because the map then holds the moon's shadows or is not being updated. In three.js 0.180 the soft shadow map stores depth packed in RGBA, so unpack it with `unpackRGBAToDepth`. When `sun-shadows` replaces the map, it must keep this function or supply its own.
3. In `src/graphics.ts`, add the glass function to the listed kinds and remove the old glint of kind 47. That kind is also used in `src/buses.ts`, `src/light-rail.ts` and `src/field-house.ts`, which gain the new reflection without any change. The material has `toSun` and `twilight` but no sun colour, so add a shared `sunRGB` uniform, updated once per frame. Change the program cache key.
4. In `src/buildings.ts`, add the glass function to `glazing` and `doorGlass` inside their existing `onBeforeCompile`, remove their direct specular light and change their cache keys. In `src/things/audio-system/panes.ts`, add the `reflective` list and leave `exterior` as it is.
5. In `src/things/surface-weather-layer/shader.ts`, add the snow gain, a sun-only light uniform and a new cache key version. The rewrites around lines 306 to 314 target the glints of `src/motors.ts`, which stay as they are. Run the `shader`, `winter`, `film` and `service` tests of that item afterwards.

Keep the drawn sun disc in `src/horizon.ts`, the bloom in the exposure pass, and the car and train glints. Nothing is deleted except the kind 47 glint and the highlight of the two transparent glass materials. The checks of the exposure item must run with this item in mode `off`, so their recorded numbers stay valid. Mode `off` must also release the live glare binding, because a check that binds its own provider would otherwise get a RangeError.

### Test controls

None of these controls exists today. Milestone 1 delivers the adapter, `mode`, `fraction`, `probe`, `people`, `figure` and `fault`. Milestone 2 adds `medium`, `extinction`, `puff` and `row`. Milestone 3 adds `snow` and `broadInput`.

Call `registerCapture('sun-glare-and-god-rays', adapter)` when the page has the capture recorder. Install `window.glareQA` on any localhost page opened with `?qa`, with or without the recorder, because checks 10 and 11 run without it. The adapter's `prepare` reads the same controls from the case fixture. A schedule is a list of `[tick, value]` rows, which `observe(tick)` applies before that tick is drawn. `observe` returns the sources, V and the requested probe and pixel values, so they appear in the report. An unknown name or value throws.

- `mode(name)` accepts `full`, `off`, `veil`, `shafts`, `glass`, `broad`, `uniform` and `reference`. `off` also removes the glass and snow changes. `uniform` uses σ = 0.002 for exactly 40 m with S = 1. `reference` marches at full resolution with 64 steps and no blur.
- `medium({humidity, wind, extinction})` and `fraction(value)` replace live values until called with null. `fraction` replaces the raw visible fraction, before smoothing.
- `probe(angleDeg, bearingDeg, source)` returns the added linear RGB before gain at that angle from the sun, or from the named source. A bearing of 0 is up and 90 is right. It draws that one ray into a separate 1 × 1 target with the same shader, so it also works for a ray outside the frame.
- `row(y)` returns the added linear RGB along one row of pixels before gain.
- `extinction(x, y, z)` returns one value per medium at that point.
- `puff` places one registered puff, as `{centre, radius, extinction}`. `figure` places one standing adult at a distance in metres ahead of the player towards the sun.
- `snow()` returns the pixel with the smallest α among those with coverage of at least 0.2, with its α, coverage and gain. `broadInput(value)` replaces the scene for the broad veil with an even white image at that luminance × gain.
- `fault(name)` accepts `shaftProgram`, `shadowMap`, `lateList` and `throwOnce`.
- `people(false)` hides all residents, animals and vehicles, stops them and hides nothing else. Hide their parent groups, because `src/crowd.ts` sets the visibility of each person again on every update.
- `ready('settled')` on the adapter resolves when the programs, crown texture, face list and nearby terrain are ready. The recorder waits for it as `sun-glare-and-god-rays/settled`. It is a readiness name, not an event, and it says nothing about V: the recorder makes an exposure cut afterwards, so the first recorded draw starts at the raw V.

## Coverage

The effect works everywhere the map loads, in both cities, with no placed objects. Each new district brings its own streets, trees and building outlines, and the same rules read them. The current map file holds no separate Kitchener street set, so Kitchener gains the effect when its districts load.

These counts come from a script run over `public/assets/campus.json`:

- **Streets.** Of 57,692 m of road, 29,246 m has a direction that lines up within 3° of a sun between 0.8° and 10° high on at least one day of 2026. That covers headings from 55° to 139° in the morning and 221° to 299° in the evening.
- **University Avenue West.** It is not a true east-west street. West of about x = 1257 its westbound heading is 241° to 245°, and beside campus it bends to about 201°. At a heading of 244° the evening sun lines up on 69 days of 2026, in two groups: 21 January to about early February, and 3 to 20 November. Westbound afternoon traffic therefore meets the sun in winter. Eastbound at 64° it lines up on 89 days between 8 May and 4 August, but at about 06:15 to 07:15, before the morning rush. No date is adjusted to force a better match.
- **Other streets.** Columbia Street West has an axis of 63.9°, Erb Street West 59.1° and Hickory Street West 70.2°, so they behave in the same way on slightly different dates.
- **Trees.** 16,206 trees, of which 1,692 are conifers, and 51 wood areas.
- **Dust.** 141 path or street pieces have one of the seven unsealed surfaces.
- **Glass.** Building the 15 `campusGlass` models in Node and merging their recorded panes gives 148 faces near and 121 far. Near, by building: TC 37, QNC 25, SLC 24, PSE 14, E5 12, HLTH 11, E6 5, STC 5, M3 5, EIT 4, DC 3, SJ2 2, LHI 1, PAC 0 and EV3 0. PAC and EV3 draw their walls without calling `Envelope.face`, so nothing is recorded for them. Add records in their own wall builders for every pane that uses a listed glazing kind. If neither has such a pane, report zero faces for it. No block in the current map file has glass `cladding`, so the skyline blocks in `src/city-skyline.ts` join only when their data says so.

There are no random variants. Variety comes from the date, time, weather, season and place.

## Art direction

The colour comes from the light. At 4.9° the veil has the ratio 1 : 0.446 : 0.163 and its centre clips towards white. Near noon it is close to neutral. Beams have soft edges a few centimetres to a metre wide, following the real gaps in the crowns. They have no outline, no visible steps and no sparkle particles.

No model, texture file or text is needed. Render the approved "adult on foot" from `art-reference-set` as a silhouette against the sun. If that model has no approval yet, use the current pedestrian model and label it as unapproved in the report.

Detail does not change in steps. Beyond the shadow map, separate beams blend into their average. Within it, the half-resolution result must match the full-resolution reference to the limit in check 9.

**Budget.** The worst case is one view with every part active.

| Resource | Desktop, 3.35 million pixels | Coarse pointer, 1.4 million pixels |
| --- | --- | --- |
| Two half-size RGBA16F targets | 13.40 MB | 5.60 MB |
| Two eighth-size and two sixteenth-size RGBA16F targets | 1.05 MB | 0.44 MB |
| Crown texture RG8 (8 KB) and V states for eight views (8 KB) | 0.02 MB | 0.02 MB |
| Total owned here | 14.47 MB | 6.06 MB |
| Full-size layer owned by the exposure item | 26.80 MB | 11.20 MB |

These are uncompressed render targets, where compressed formats do not apply. The arithmetic for the first row is 3,350,000 ÷ 4 × 8 bytes × 2 = 13,400,000 bytes. Allow at most 12 draw calls and 12 triangles per frame, all full-screen. The paired frame cost must stay within 2 ms at the median and 4 ms at the 95th percentile (chosen, equal to the limits of the sky item). Neither limit has been measured. The builder measures mode `off` first, in the views of check 10. The half-size targets are shared by all views, because views are drawn one after another. Finish every half-size pass before the first `add`, because `add` draws into the full-size layer.

## Milestones

```json
[
  {"title":"The sun dazzles and is blocked correctly","goal":"Bind the glare provider, draw the sun veil with depth and off-screen visibility, smoothing, flash limiting, cuts, failure handling and the test controls. Show it on University Avenue West."},
  {"title":"Light shafts under trees, in mist and in dust","goal":"Expose the sun shadow map, march the canopy, mist, dust and registered media at half resolution, and fade beams at the shadow map edge. Show beams in the Waterloo Park wood."},
  {"title":"Glare off glass and snow","goal":"Add glass face sources, the pane reflection, the snow forward gain and the broad veil from bright surfaces. Show the flash on Engineering 5 and low sun on snow."},
  {"title":"The whole map, travel, weather and budget","goal":"Apply every rule to all loaded districts, verify each street, wood and glass building in the coverage lists, confirm fast travel and failure recovery, and meet the frame and memory budgets."}
]
```

## Acceptance checks

None of these checks has been run. The poses, sun angles and sight lines were computed from the map outlines, tree crowns, collision walls, ground heights and the sun module. A builder who finds a pose blocked by an object that is not in that data must report it and move the pose along the same sight line.

**Common setup.** Use a capture case for checks 1 to 9: `device` desktop, `viewport` 960 × 540, `seed` 17, and the instant in `when`. Replacing `Date.now` alone does not set the game's clock. Put the weather in `fixtures['environment-state']` as global pins: cloud 0, visibility 30,000 m, humidity 45 percent, wind 0, wetness 0 and snow 0, unless a check says otherwise. Wind must be pinned, because the default is 2.5 m/s. Put this item's controls in `fixtures['sun-glare-and-god-rays']`, with `people` false. The `wait` list is `game`, `fonts`, `terrain`, `pose`, `environment-state/published` and `sun-glare-and-god-rays/settled`. Do not call `walk.freeze()` in a case that has inputs, because it stops the player.

Yaw and pitch are in radians, and positive pitch looks down. A **fixed camera** has a vertical field of view of 56° and turns only through its `track`. The **player camera** is the normal following camera in `src/camera.ts`. Its field of view is 55° when walking, 4° wider when running. At pitch p its eye is 4.85 × cos(p) behind the player and 1.38 + 4.85 × sin(p) above the feet, and it looks at a point 1.937 m above the feet. Its pitch value is therefore not the angle of the view: pitch 0.05 looks 3.71° up, −0.06 looks 9.93° up and 0 looks 6.55° up. Heights y in the checks are world heights. Tolerance for a stated linear value is 2 percent or 0.002, whichever is larger. One tick is 1/60 s. Walking speed is 1.93 m/s and running speed 5.8 m/s.

Three setups are used repeatedly.

- **Setup A.** Player at x 1064.81, z −533.31 on University Avenue West, yaw 2.0360, pitch 0.05, at 17:06 EST on Friday 6 February 2026. The sun is at altitude 4.912° and azimuth 243.344°, and yaw = (360 − 243.344) × π ÷ 180 = 2.0360. D: u = 4.912 ÷ 6 = 0.8187, smoothstep = 0.9133, and 1.5 × 0.9133 = 1.3699. So Es = (1.3699, 0.6111, 0.2234).
- **Setup B.** Player at x 890, z 250 in the Waterloo Park wood, yaw 1.4434, pitch −0.06, at 18:30 EDT on 10 July 2026. The sun is at altitude 25.24° and azimuth 277.30°. D = 3 + 0.44 × 0.0066 = 3.003. The map has 92 trees within 40 m, and the ray from the player camera to the sun crosses about five crowns.
- **Setup C.** Player at x 119.10, z −248.35 on the road west of Engineering 5, yaw −1.0941, pitch 0, at 16:50 EST on 6 February 2026, facing Engineering 5. The sun is at altitude 7.478° and azimuth 240.43°, so D = 1.532. Engineering 3 (E3) blocks the direct sun at this spot. The sun is behind the camera.

1. Milestone 1. Use setup A with the player camera and mode `veil`. Probe at bearing 90. Expected red values are 1.3699 × the table: 6.089 at 0°, 2.192 at 2°, 0.503 at 5°, 0.134 at 10° and 0.034 at 20°. At 5°, green is 0.6111 × 0.3670 = 0.224 and blue is 0.082. The sun's centre must lie within 3 pixels of (480, 259), because the view looks 3.71° up and 270 − 270 × tan(4.912° − 3.71°) ÷ tan(27.5°) = 259.1. The outlines and crowns leave this sight line open for 600 m, so V must be at least 0.98. Then set the fixture's `figure` to 15 m, which places one standing adult that far ahead of the player on the sight line, and compare modes `veil` and `off`. The road beside the sun must be visibly washed out and the adult must read as a dark shape.

2. Milestone 1. Record a wide view of setup A from a fixed camera at x 1082.7, y 8, z −542.3, yaw 2.0360 and pitch 0.10. Compare `off` and `veil`. The glare must be centred on the sun above the street and fade evenly in every direction, with no ring, streak or ghost. Then set yaw to −1.1056, facing away. The angle to the sun is above 45° everywhere, so every added value must be exactly 0.

3. Milestone 1, edge case. In setup A, use a fixed camera at x 1064.81, y 5.80, z −533.31 with pitch −0.0648, which is 3.71° up. Its `track` turns it from yaw 2.0360 to 3.2360 in 60 equal ticks of 0.02. A fixed camera is needed because turning the player camera also swings its eye around the player. The horizontal half-view is 43.39°, so the sun leaves the frame near tick 38, and the ray test then has to give the same answer as the depth test did. V must stay between 0.98 and 1.00 at every tick, and no pixel's added light may jump by more than the change caused by its new angle to the sun, plus 2 percent. Then, in a second case, use the `fraction` schedule to hold the raw value at 1, switch it to 0 at tick 0 and back to 1 at tick 60. V must be exp(−1 ÷ 0.25) = 0.018 at tick 60, and 1 − 0.982 × exp(−1 ÷ 0.15) = 0.999 at tick 120. Finally, in a third case, alternate the raw value every 6 ticks, which is five flashes a second, for 180 ticks. In the last 60 ticks V must vary by less than 0.10.

4. Milestone 2. Use setup B with the player camera, mode `uniform`. Use `probe` with bearing 180, which works for any ray, including one outside the frame. At 20° from the sun the red value must be 3.003 × 0.9 × 0.5681 × (1 − exp(−0.08)) = 0.118. At 60° it must be 3.003 × 0.9 × 0.03721 × 0.07688 = 0.0077. Next use mode `shafts` with humidity 75. Read rows 100 to 260 in steps of 20. In at least five of the nine rows, the 90th percentile must be at least 1.5 times the 10th (chosen), which shows separate beams. The beams must point back to the sun and end at trunks.

5. Milestone 2. Record a wide view of the same wood from a fixed camera at x 905, y 6, z 252, yaw 1.4434 and pitch −0.10, in modes `off` and `shafts`, with humidity 45, 75 and 95. The ground there is at y 3.07, so the camera is 2.9 m above it. Beams must grow stronger with humidity. The canopy extinction values are 0.00075, 0.0017754 and 0.00225, so the average added light at 75 must be between 2.1 and 2.4 times that at 45. The ratio of the inputs is 2.37. At 95 the wind is 0, so the fallback mist adds up to 0.004 near the ground and the light must be higher again. Then return to humidity 75 and hold KeyD for 100 ticks, which moves the player about 3 m sideways. Each beam must stay fixed to the same gap in the crowns.

6. Milestone 2, edge case. In setup B, set the weather to Fog with cloud 1. D is 3.003 × (1 − 1) = 0, so the added light must be exactly 0 and this item must issue no draw calls. Return to Clear and use the fixture's `puff`, with extinction 0.01 and radius 3 m. First use setup A with the puff centred at x 1055.87, y 6.15, z −528.82, which is 10 m ahead of the player with an open line to the sun. It must add light. Then use setup C with the puff at x 127.99, y 7.00, z −252.94. Engineering 3 shades it from about 24 m away, inside the shadow map's reach, and the puff must add less than 0.001. Last, set the wind to 9.5 m/s and read `extinction` 0.1 m above the ground path at x 827.63, z 200.51. The dust row must be 0.002 × exp(−0.1 ÷ 2.5) = 0.00192. It must be 0 with wetness 0.2.

7. Milestone 3. Use setup C with the player camera. Mode `glass` must report a source on the west face of E5 that runs from (149.73, −305.51) to (168.77, −270.36) and from y 6.02 to 20.11, at azimuth 62.69° ± 0.3° and altitude 7.48° ± 0.1°. The computed hit is x 167.23, y 13.41, z −273.20, 59.5 m from the eye, on the transparent glazing of the near model. The direct sun must report V below 0.02. Here v·n is 0.991, so R = 0.18 and the red strength is 1.532 × 0.18 = 0.2758. A probe 5° from this source must read 0.2758 × 0.3670 = 0.101. The panes there must show a broken, bright image of the sun, drawn once. Record a wide view from a fixed camera at x 111.24, y 7.29, z −244.29 with yaw −1.0941 and pitch 0. Its hit is higher, at y 15.56, on the opaque curtain wall of kind 158. Then hold KeyD for 240 ticks, which moves the player about 7.7 m to the right. The hit starts 3.3 m from the north end of the face, so the source must leave the face within 3 to 4 m, fade by no more than 0.0645 of its strength per tick and be below 0.001 at tick 240.

8. Milestone 3. Set 0.05 m of snow in setup A at 16:50 EST, when the sun is at altitude 7.47° and azimuth 240.44°. Capture with the player camera and with a fixed wide camera at x 1082.7, y 8, z −542.3. For the fixed camera use pitch 0.130, which is 7.45° down, so the reflected ray at the centre points at the sun's height. For the player camera use pitch 0.244, which gives the same view angle. Capture with yaw 2.0867, towards the sun, and yaw 2.0867 − π, away from it. Read `snow()` at the pixel with the smallest α among those with coverage of at least 0.2. The pixel is found this way because the ground here slopes by about 2.6° and traffic thins the snow on the road. The smallest α must be below 2° facing the sun. There, (gain − 1) ÷ coverage must be 2.1 to 2.3, from 3 × (1 − 2 × 0.1300) = 2.22 at α = 0 and 2.20 at 2°. Away from the sun it must be below 0.01. Repeat towards the sun on 21 December at 12:20 EST with yaw 3.1428, a pitch of 0.403 for the fixed camera and 0.509 for the player camera, at altitude 23.09°. There the value is 3 × (1 − 2 × 0.3922) = 0.65, and 0.60 to 0.70 passes. For the edge case, use the fixture's `broadInput`, which feeds the broad pass an even test image. White at luminance × gain of 2.0 must gain 13.5 percent ± 0.5 at the centre, and 0.9 must gain 0.

9. Milestone 4. Compare mode `full` with mode `reference` in setups A, B at humidity 95, and C, from both the player and wide cameras. After tone mapping, the mean absolute difference must be at most 1/255, 99.5 percent of pixels must differ by at most 3/255 and no pixel by more than 8/255 (chosen). Also start at setup B with yaw 1.6057, which looks almost exactly towards −x, and hold KeyW and ShiftLeft for 620 ticks, which runs about 60 m. The collision data leaves this line clear, while the line at yaw 1.5708 hits a tree after 13.75 m. No band or ring may be visible at the shadow map edge.

10. Milestone 4. Run this in `tools/things/sun-glare-and-god-rays/check.mjs`, outside the capture recorder, because the recorder replaces `performance.now()` with tick time. Follow `tools/things/sky-and-atmosphere/check.mjs`, which fixes the date and keeps the real performance clock. Record the cost of mode `off` in each view first and put it in the report, since no baseline has been measured. Measure setup B at humidity 95, setup A and setup C. After five warm-up draws per mode, measure 20 alternating pairs of `off` and `full`. Time each with `performance.now()` from before the render call through a synchronous one-pixel read at (480, 270). The paired median must rise by at most 2 ms and the 95th percentile by at most 4 ms on Ralph. `stats()` must report at most 12 calls and 12 triangles. At 960 × 540 its targets must total at most 2.26 MB, from 518,400 ÷ 4 × 8 × 2 = 2.074 MB, 0.162 MB for the smaller ones and 0.016 MB for the crown and V textures.

11. Milestone 4. Run this in the item's own `recovery.mjs`, not in the capture recorder, which has no travel input and stops on a lost context. Turn reduced motion off, because with it on the game cuts straight to the destination without a flight. From setup A, start `walk.travel(0, {x: 890, z: 250, yaw: 1.4434, pitch: -0.06, label: 'glare'})` and hook every frame through `walk.skyQA.record.flight`, as `tools/things/exposure-and-tonemapping/flight.mjs` does. In each frame `stats()` must give a largest added value no higher than the higher of the near and far views computed alone, plus 0.002. While the camera looks straight down the veil must be 0. Repeat with reduced motion on, where the first frame at B must use the raw V. Then trigger each fault in turn. `shaftProgram` must leave the veil working. `shadowMap` must stop shafts only, and they must return within two frames of recovery. `throwOnce` must give a picture identical to mode `off` for that frame and one log line. `lateList` must change nothing. Stop and restart the item with the feature host, then lose and restore the context with `WEBGL_lose_context`. Each time the values of check 1 must return, and a second `bindGlare` call must throw a RangeError, which proves that one provider is bound.

12. Milestone 4. Run `tools/things/sun-glare-and-god-rays/coverage.mjs`, a Node tool this milestone delivers, over every district file. It must list each road segment with its aligned dates, each wood, each unsealed path and each glass face. For the current map it must report 148 faces from near models and 121 from far models, plus any faces the builder adds for PAC and EV3. A different count must be explained by a named change to a building. For Columbia Street West, Erb Street West and Hickory Street West, capture one automatically chosen aligned minute with a clear sun, from a player camera and from a camera 20 m behind and 8 m up. For each of the 15 glass buildings, capture one view with a valid reflection, or report that none exists in 2026 from public ground. Kitchener districts that are not loaded are reported as a list and do not fail this check.

## Out of scope

- The sky, the sun's disc and light in ordinary air belong to `sky-and-atmosphere`. Exposure, bloom and the tone curve belong to `exposure-and-tonemapping`.
- Mist banks and lamp halos belong to `fog-and-mist`. Smoke days belong to `smoke-and-haze-days`. Halos, sun dogs, rainbows and light pillars belong to `atmospheric-optics`.
- Clouds and their shade belong to `clouds` and `cloud-shadows`. Beams through cloud gaps are not drawn here, because the sun's shadow map holds no clouds.
- Sunlight and window light in rooms belong to `interior-daylight`. This item adds only the dusty air described above.
- Headlight beams and their glare belong to `vehicle-headlight-lighting`, which can use `registerSource`.
- Snow depth and wet surfaces belong to `snow-cover-accumulation` and `surface-weather-layer`. Road reflections at night belong to `wet-reflections-at-night`.
- Dust thrown up by tyres belongs to `vehicle-effects`, which can use `registerMedium`.
- How drivers and residents react to being dazzled belongs to `traffic-driver-ai`, `perception` and `reactions-to-player`.
