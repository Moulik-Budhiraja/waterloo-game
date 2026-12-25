# Moving cloud shadows

## Summary

On a day of broken cloud, patches of shade several hundred metres long slide across the campus, the parks and the rooftops with the wind. A walker on the Arts Quad sees the paving dim over several seconds, stay cool for a while and then brighten from the upwind side. From a high place the same patches read as large soft shapes crossing lawns, roads and roofs together. During the fast-travel flight they give the city below a visible sign of weather. The shade only reduces direct sunlight or moonlight, so shaded ground keeps its colour under the sky light. A clear sky has no patches and an overcast sky has no edges.

## References

I read and searched these sources in December 2026. I looked for game footage of a cloud shadow crossing open ground and downloaded ten animated GTA V clips. None of the frames I viewed showed one, so this spec claims no counted footage. The item adds no player action, input or prompt. Its timing comes from measured cloud and wind behaviour instead. A person should still compare the finished result with GTA V on a partly cloudy day.

- [Mol, van Stratum, Knap and van Heerwaarden, "Reconciling observations of solar irradiance variability with cloud size distributions"](https://arxiv.org/abs/2209.10284), version 2, 10 January 2023, uses ten years of measurements at one reading per second from Cabauw in the Netherlands. Shadow lengths follow a power law with exponent −1.643 ± 0.039 between 0.765 and 296 km. There are many small shadows and a few very large ones. The count falls away from that law below about 750 m because thin cloud edges blur small shadows. Take from it a mix of sizes and soft edges.
- [Lappalainen and Valkealahti, "Analysis of shading periods caused by moving clouds"](https://www.sciencedirect.com/science/article/abs/pii/S0038092X16304030), Solar Energy, 15 November 2016, reports about 27,000 measured shade transitions. I could read only the abstract through search results. It gives an average apparent edge speed of about 9 m/s and a typical transition length of about 100 m. Take from it the pace and the edge softness.
- [Adrian Courrèges, "GTA V: Graphics Study"](https://www.adriancourreges.com/blog/2015/11/02/gta-v-graphics-study/), 2 November 2015, shows one captured frame of the game. Cloud shadows are kept beside the sun shadows in the shadow buffer and combined with them before lighting. Take from it the rule that cloud shade belongs to the direct light and never to a dark overlay.
- [Advances in Real-Time Rendering, SIGGRAPH 2015](https://advances.realtimerendering.com/s2015/), includes the Horizon Zero Dawn cloudscapes talk. I read only a search summary, which places the low cloud layer between 1,500 and 4,000 m. This spec chooses a lower plane, explained below.

The project sources are the [direction](../direction.md), [sun shadows](sun-shadows.md), [time-of-day lighting](time-of-day-lighting.md), [sky and atmosphere](sky-and-atmosphere.md), [performance budget](performance-budget.md), the [wind field](../../src/things/wind-field/field.ts), the [weather sample](../../src/things/weather-system/sample.ts), the [legacy sky](../../src/horizon.ts), the [flight view](../../src/aerial.ts) and the [campus export](../../public/assets/campus.json). The `clouds` item has no spec yet, so this spec works from its [wishlist entry](../wishlist/nature-weather-lighting.json).

## Player experience

I walk out of the Dana Porter Library onto the court with the sun on the paving. The far lawn is already dim. The dimness reaches the benches, then my shoes, and my own shadow fades to a faint shape. For most of a minute the court has a flat, cool light. Then the far wall brightens, the edge crosses the paving and my shadow is crisp again.

From above, I can follow one patch as it leaves a playing field, bends up over a roof and drops onto the road behind. The roof changes a little before or after the ground beside it because it is closer to the cloud. The patches all travel the same way at the same speed. When I travel across the city, the flight rises out of one patch and I can see others lying across the map. They slide while the view climbs, crosses and descends, and they stop with the rest of the picture during its short still holds.

At night with a bright moon the same thing happens faintly. Street lamps do not dim. Under full overcast nothing slides at all. Turning the camera never moves a patch, and no patch may pop in, crawl along a surface, shimmer or show a square tile.

There is no control, prompt, sound, score, notification or saved progress.

## Behaviour and numbers

Distances are in metres. World coordinates are x east, y up and z south. Light arithmetic is linear and happens before exposure. Values marked chosen have no direct source.

### How much light a patch removes

Let N be the published cloud fraction from 0 to 1. The lighting owner already multiplies direct strength by 1 − N², so that average loss must not be applied twice. Let m be the shade mask at a receiver, from 0 in a gap to 1 in the core of a patch. Let A be the patch strength for the height of the light source. The cloud transmission is:

`T = 1 − [m × A + N × (1 − A)] / (1 + N)`

A is the product of two chosen fades, `A = E × V`. E follows the elevation of the source, as set out below. V is a smoothstep of N from 0.06 to 0.25. V is needed because the weather system's simulated clear sky has N = 0.04, not 0, while the sky dome draws no cloud until N passes 0.06. Without V a clear sky would drop dark patches with no cloud above them. At N = 0.04 V is 0, so every receiver gets the even mean of 0.962. V is 0.271 at 0.125 and 1 from 0.25 upward.

The mean of m equals N, by the construction below. The mean of T is therefore 1 − N/(1 + N) = 1/(1 + N) for every value of A. Multiplied by the lighting owner's factor, average direct light is (1 − N²)/(1 + N) = 1 − N. This is the share of the ground in full sun, which is the physically expected average. With A = 1 a gap has T = 1 and a core has T = N/(1 + N).

| Cloud fraction N | Weather that uses it | T in a gap | T in a core | Mean T |
|---|---|---|---|---|
| 0 | Manual Clear | 1 | no patches | 1 |
| 0.04 | Simulated clear | 0.962 | no patches | 0.962 |
| 0.25 | Simulated few clouds | 1 | 0.200 | 0.800 |
| 0.35 | Simulated haze | 1 | 0.259 | 0.741 |
| 0.45 | Manual Partly cloudy | 1 | 0.310 | 0.690 |
| 0.68 | Simulated broken cloud | 1 | 0.405 | 0.595 |
| 0.90 | A live report of 90 percent | 1 | 0.474 | 0.526 |
| 1 | Overcast and full fog | no gaps | 0.500 | 0.500 |

The simulated values come from the [weather sample](../../src/things/weather-system/sample.ts) and the manual ones from [`outlook`](../../src/weather.ts). A live report can give any whole percentage, and precipitation can raise N to 1. At N = 1 the lighting owner's beam is zero, so the 0.5 has no visible effect. T stays between 0 and 1 for every valid N, m and A.

Sky light is not reduced, so shaded ground never goes black. The table uses the [time-of-day lighting](time-of-day-lighting.md) strengths for a level surface. It gives shaded brightness divided by sunlit brightness, in linear light, before haze and exposure. It uses the strengths D and K only, without their tints. The sun is warmer than the sky, so red falls further than blue. At 33.905° and N = 0.45 the red, green and blue ratios are 0.618, 0.660 and 0.759.

| Sun elevation | N = 0.25 | N = 0.45 | N = 0.68 | N = 0.90 |
|---|---|---|---|---|
| 8° | 0.864 | 0.902 | 0.945 | 0.984 |
| 20° | 0.675 | 0.755 | 0.849 | 0.949 |
| 33.905° | 0.575 | 0.671 | 0.786 | 0.921 |
| 60° | 0.492 | 0.597 | 0.724 | 0.887 |
| 70° | 0.477 | 0.584 | 0.713 | 0.880 |

Few clouds therefore give the strongest patches and nearly overcast skies give faint ones. Do not add a separate contrast control.

### Low sun and moon

Set E to a smoothstep of the source's elevation from 3° to 8°. At 3° and below E is 0 and all receivers get the mean 1/(1 + N). At 5.5° E is 0.5. At 8° and above E is 1. The range is chosen because the projected position of a cloud runs away as the sun nears the horizon. Turning at 0.0000727 radians per second, the sun can move a shadow from 1,200 m at up to 1,200 × 0.0000727 / sin²(3°) = 31.9 m/s at 3°. At 8° this is 4.5 m/s and at 33.905° it is 0.28 m/s.

Evaluate T for the one active source, with that source's direction and E. The lighting owner never lights both at once. Its solar beam D is zero at 0° and below, and its lunar beam is zero until the sun is below −6°. Return 1 for a source with no positive energy. The moon uses the same formula with no extra strength. When `incomingRay` is null neither source casts, so do no work.

### Where a patch falls

Put one flat cloud plane at a world height of H = 1,200 m. The height is chosen as a low fair-weather cloud base that is well above the highest flight camera, 545 m, and keeps patches from racing at low sun. For a receiver p and the unit vector s from the receiver toward the source, the lookup position in the drifting field is:

`q = (p.x, p.z) + (s.x, s.z) / s.y × (H − p.y) − O`

O is the accumulated drift, east then south. A receiver at or above H gets T = 1. No map content reaches that height. The division is safe because E is 0 at 3° and below. Skip the lookup whenever A is 0.

The formula puts roofs, walls and streets on the same ray through the cloud. At 13:00 on 26 October the measured direction to the sun is (0.02600854, 0.55780584, 0.82956386). The shift per metre of height is 0.82956386/0.55780584 = 1.487 m. The Dana Porter Library roof is 34.995 m above its base, so the lookup differs by 52.0 m between them. That is the slight bend the player sees where a patch climbs a building. Do not flatten it by using the ground height for a whole building.

### The patches before the cloud item exists

Until `clouds` supplies real cloud opacity, use a stored field that repeats every 16,384 m. The building blocks span 3,027.23 m east to west and 2,879.18 m north to south, and the 141 land tiles fit inside 3,584 by 3,328 m, so no view contains the same patch twice. The size, the seed and the shape settings below are chosen from a numerical prototype.

Bake the field with a build tool as follows.

1. Use 1,024 × 1,024 samples, each 16 m wide, in row order with x first. Sample column i lies at i × 16 m and row j at j × 16 m during generation.
2. Add three layers of smooth random values with cells of 512, 256 and 128 m and strengths 1, 0.5 and 0.25. The layers have 32, 64 and 128 cells along each side. Layer number o, starting at 0, fills its corner values in row order from `random(8161 + o)` in [`src/geo.ts`](../../src/geo.ts), each as 2r − 1. Blend corners with t³(t(6t − 15) + 10). Wrap all indices.
3. Sort all samples by value, breaking ties by index. Replace each sample by its rank u = (position + 0.5)/1,048,576. This makes the shaded share equal N for any N.
4. Store round(u × 65,535) as two bytes, high byte first. The file is 1,024 × 1,024 × 2 = 2,097,152 bytes, exactly 2 MiB.

At run time upload it as an RG8 texture with no smaller levels. Decode rank as (high × 256 + low)/65,535 and blend the four nearest samples by hand using exact texel fetches. In lookup space the centre of sample i is at (i + 0.5) × 16 m. Hardware filtering is not allowed because it would blend the two bytes separately. The same arithmetic runs in TypeScript, so processor and graphics results agree. `sample` and `shadeAt` need the bytes too, so keep the 2 MiB processor copy as well as the texture, 4 MiB in total. Rounding moves a rank by at most 0.5/65,535 = 0.0000076. For N from 0.25 to 0.90 that changes T by at most 0.00003, well below 1/255 = 0.0039.

The mask is then:

`w = min(0.30, 2N, 2(1 − N))` and `m = S((u − (1 − N))/w + 0.5)`

S clamps its input to 0 to 1 and returns t²(3 − 2t). For N = 0 return m = 0, and for N = 1 return m = 1, without dividing. The width 0.30 is chosen to bring edges close to the published 100 m. The two other limits keep the ramp inside the range of ranks, so mean m remains exactly N. The prototype gives these lengths along straight lines through the field.

| N | Shade length: 10th percentile, median, 90th (m) | Median gap (m) | Median edge, 10 to 90 percent (m) | 90th percentile edge (m) |
|---|---|---|---|---|
| 0.25 | 84, 292, 712 | 676 | 80 | 252 |
| 0.45 | 96, 452, 1,224 | 520 | 68 | 204 |
| 0.68 | 112, 644, 2,004 | 340 | 72 | 232 |
| 0.90 | 132, 1,256, 4,528 | 212 | 96 | 300 |

A second set of 64 lines gave medians within 15 percent of these, so treat them as typical sizes and not as exact limits. These edges are a little sharper than the typical measured 100 m, chosen so a patch still has a readable outline from the flight. The field is an approximation of the measured size law and does not claim to reproduce its exponent.

### Movement

The patches move at 2.5 times the vector `wind-field.current().sky`, in the same direction, with a cap of 30 m/s. The factor is chosen for stronger wind at cloud height. The monthly wind averages in the weather system are 9.9 to 16.5 km/h, or 2.75 to 4.58 m/s. They give 6.9 to 11.5 m/s, around the measured average of about 9 m/s. A median 68 m edge at 9 m/s takes 7.6 s to pass and a median 452 m patch takes 50 s. The offline wind [2.436, −0.562] m/s gives [6.09, −1.41] m/s. A wind of 12 m/s or more reaches the cap. Zero wind leaves the patches still, except for the slow movement of the sun.

Use the sky value because it excludes gusts, building shelter and the dawn calm near the ground. A gust must not jerk a patch. The sky dome's wind already uses the same value, so the drawn sky and the shade share one direction.

Advance O by velocity × `frame.dt` in this feature's `update(frame)`. The host calls it only for a forward step, so O holds by itself while the game is paused, hidden, frozen or travelling. During a bus shift the game runs five times faster, and `frame.dt` already includes that. The snap `update(0, true)` does not call it.

The flight never reaches the host update, so it needs its own step. Today `fly` in [`aerial.ts`](../../src/aerial.ts) adds up a private `seconds` inside its two `animate` callbacks and passes no step to `illuminate` or `captureFlight`. Milestone 2 adds one optional callback to `fly` that receives the same `dt` in both places. Advance O from it and never add both steps for the same moment. The pull holds, 640 to 820 ms each, only wait on a timer and draw nothing, so O holds with the picture. For the 457.110 m flight in check 8 the animated time is 2 × (0.460 + 0.315 + 0.365) + 1.050 + 0.00064 × 457.110 = 3.623 s, which is 36.2 m of drift at 10 m/s. A nearby trip or the reduced motion setting may skip some or all of the flight, and then O gains only the steps that ran.

Wrap O to 16,384 m on each axis on the processor and wrap the combined lookup offset there too, so graphics code never subtracts large numbers.

On load, or after a clock jump such as sleep, waiting or a manual time choice, set O to velocity × (UTC instant in seconds) modulo 16,384 m. Find jumps with `subscribe('cloud-shadows', fn)` on `game-clock`. A jump is a completed or interrupted receipt with no `kind` and a reason other than `tick`, `exhaustion` or `duty`. Skip `duty` because the player has already watched that time pass. The QA clock pin sends no receipt, so tests set O directly. Loading twice at exactly the same instant and wind gives the same patches. The rule is a repeatable starting point only. UTC seconds are about 1.8 billion, so a wind change of one millionth of a metre per second moves O by about 4.5 km, and a reload during play will show different patches. This cut is allowed because the lighting itself changes at that moment. A manual weather change leaves O alone. Ordinary fast travel does not jump the clock, so O runs through it without a cut. Nothing is saved.

When N changes gradually, patches grow or shrink in place. When the wind turns, O continues from its current value with the new velocity. The weather owner controls how quickly both inputs change, so add no second smoothing.

## States and edge cases

- **Clear sky.** At N = 0 bind a constant T of 1. From there to N = 0.06 bind the constant 1/(1 + N). Skip all field lookups in both.
- **Overcast and fog.** At N = 1 the beam is zero. Bind the constant 0.5 and skip lookups.
- **Field still loading.** Use the uniform mean 1/(1 + N) for every receiver. When the field arrives, blend from the mean to the patches over a chosen 2 s of simulation time, so lighting does not jump. If it arrives before the loading screen clears, apply it at once.
- **Field fails to load.** Keep the uniform mean, record one failure and retry on the next host start, which in play means the next page load. Average brightness stays correct. Never show a missing texture. `setup` must start the load without awaiting it and must catch its error. A `setup` that throws or rejects makes the feature host stop every feature, and `main.ts` then shows the start failure screen instead of the map.
- **Update error.** If this feature's `update` throws, the host releases it and everything that requires it until the next host start. Its cleanup removes the provider, so sun-shadows returns to T = 1 and the rest of the game continues.
- **Late result.** Tag every load and every `clouds` binding with a generation. A result from a stopped or replaced generation is released and never drawn.
- **Invalid inputs.** If wind or cloud fraction is not finite, keep the last valid value. Before any valid value, use zero wind and N = 0.
- **Feature restart.** The host stops and starts all features together. It cannot restart one. Remove the provider, release the texture and subscriptions, then register once. Sun-shadows returns to T = 1 between the two, so do both between presentations. Compute O by the load rule unless the previous O is still held in memory.
- **Player falls, sits, drives, rides or enters a building.** Shade follows the world position of each surface and ignores player state. Sunlight entering a window is dimmed with the ground outside because sun-shadows applies the same transmission there. Lamp-lit surfaces do not change.
- **Moving objects.** Each rendered point of a car, bus or person is evaluated at its present position. A long bus can be half shaded.
- **Water, snow and wet paving.** Direct highlights fade with T. Reflections of the sky do not.
- **Lightning.** Leave the flash alone. It comes from inside the cloud.
- **Handoff between sun and moon.** The lighting owner switches direction at a solar elevation of −3°, when both beams are zero. Change the lookup direction and E in the same update, so a patch from one source never appears with the other's direction.
- **Reduced motion setting.** Patches keep moving. They are slow lighting, do not move the camera and never flash. For N from 0 to 0.90 the steepest edge found in 300,000 prototype points for each of 11 fractions changes T by 0.032 per metre, near N = 0.35. That is 0.016 in one sixtieth of a second at the 30 m/s cap. Edges sharpen further as N nears 1, while the beam they act on fades to nothing. That is a dimming spread over many frames, not a flash.
- **No visible match with the old sky.** The current sky is physical air with clouds taken from a photograph. The wind moves that photograph across the dome, but it has no positions over the map. Until `clouds` binds, a cloud image may not sit above its patch. Do not try to move the photograph to hide this.
- **Clouds item bound.** Follow the handoff below. Never multiply both fields.

## Interfaces

The code lives in `src/things/cloud-shadows/`, its tools in `tools/things/cloud-shadows/` and the field in `public/assets/things/cloud-shadows/field.bin`.

**Feature entry.** `thing.ts` lists `requires: ['time-of-day-lighting', 'environment-state', 'wind-field', 'game-clock', 'sun-shadows']`. The host throws from `ctx.get` for any service not listed or not supplied. All of these are in the code today except `sun-shadows`. This feature saves nothing, so it has no `save` or `version`.

**Lighting and position inputs.** Read `ctx.get<TimeOfDayLighting>('time-of-day-lighting')` for `activeDirection`, `incomingRay`, `sunRGB`, `moonRGB`, the instant and the revision. `current()` throws until the first sample is applied, so use the constant T of 1 until then. Subscribe as `cloud-shadows` and refresh direction, E, N and w there. That also covers snaps and time choices, which never reach `update`. A lighting notice arrives about once per drawn frame while the clock runs, and listeners run one after another, so do only this small arithmetic in it. Read the city cloud fraction from `environment-state` `current()`. Read `ctx.get('wind-field').current().sky` for wind. Local overrides at a covered point do not change city patches.

**Sun shadows.** Register once through `registerCloud(provider)` from [sun-shadows](sun-shadows.md) and keep its removal function. That spec multiplies direct light by geometric visibility and by this transmission, once. The provider has these parts:

- `sample(point, source, instant)` returns `{transmission, revision}` on the processor.
- `glsl` holds a function with the same arithmetic, and `uniforms` holds the field, the combined offset for the active source, N, w and A.
- `revision` increases when the field, its owner, N or the active source changes. Drift and the slow turn of the sun update uniforms only. Neither may rebuild any shadow depth.

Sun-shadows has a spec but no code in this source. Its spec promises only the sampled `{transmission, revision}`. The `glsl` and `uniforms` parts are an addition that this item must agree with its builder. If its delivered provider accepts only a processor function, extend its receiver adapter at the single line where it applies cloud transmission. Do not add another material patch. Until sun-shadows ships, this item cannot be shown in the game and should not be started with a screen overlay. Sun-shadows covers only the Arts Quad at street level in its first milestone and adds the whole map and the flight in its second. Start both milestones here after its second, because the high view, the park and the flight need those receivers.

**Shader limits.** The field uses one texture unit. The check tool must list each receiving shader program and its texture units, and fail if any exceeds 16. In that case the owner of the program must combine two of its inputs. Do not quietly leave a material without shade.

**Clouds.** The wishlist makes this item depend on `clouds`, which has no spec or code. The stored field lets this item ship first. The sky already has a place for `clouds`: `registerLayer('clouds', reader, signal)` on `sky-and-atmosphere` hides the photographed clouds. That call says nothing about ground shade, so the future `clouds` item should also call `registerField(field)` on this service, with a removal function in return. Its field supplies `opacity(point, direction, instant)` equal to 1 − exp(−optical depth) along the ray, a matching `glsl` part, a drift vector, a mean opacity and a revision. This item then uses that opacity as m, uses the supplied mean in place of N inside the bracket of the formula and keeps 1 + N as the divisor. Clamp T to 0 to 1. Its visible clouds and ground patches then share positions. Reject a second active field. On removal or failure return to the stored field. Blend from the old transmission to the new one over the same chosen 2 s in either direction. The stored field and its lookup are exported so `clouds` may shape its first clouds from them.

**Flight.** Receive the flight step from the new optional `fly` callback described under Movement. `main.ts` supplies it in `travel`. The lighting service keeps its flight sample apart, sends no notice for it and leaves `current()` unchanged. Take the direction for flight draws from the sample that sun-shadows binds for the flight, which `atmosphere.lighting.flight()` returns. Sun-shadows binds the aerial scene, so its ground, roofs and trees use this same provider. If a later `fast-travel-sky-switch` replaces that callback, it must pass its presentation step.

**Other items.** Export `ctx.get('cloud-shadows')` with `shadeAt(point)`, returning m, T, source and revision, and `subscribe(owner, listener)` for changes of field owner or loading state only. Return a removal function and throw on a duplicate owner. Do not notify for drift, N or the sun, which can change on every frame. No current wishlist item depends on this item, so no other caller changes.

**Capture controls.** Register `registerCapture('cloud-shadows', adapter)` on the capture harness. The harness exists only on `localhost` or `127.0.0.1` with `?qa` in the address and `window.__take` set before the page loads. The adapter's `prepare(params, seed)` accepts plain data with the keys `drift: [east, south]`, `velocity: [east, south]`, `fraction: N`, `field: 'stored' | 'reference' | 'test'` and `maskOnly: true`. It throws on an unknown key or value. `velocity` replaces the patch velocity after the 2.5 factor. `reference` uses unquantized 32-bit ranks generated in memory. `maskOnly` writes T as grey through the real receiver pass. `ready('settled')`, reached as `cloud-shadows/settled`, resolves when the field has loaded or failed, the provider is registered and all warmed shader programs share one revision. It rejects any other name. `observe()` returns drift, velocity, N, A, field state, generation, failures, texture count and the lookups drawn. `dispose` removes every override.

`prepare` can run only after every feature has started, so it cannot delay the first load of the field. The check tool holds or fails the request for `field.bin` in the browser instead. Restart with `walk.things.stop()` and then `await walk.things.restart()`, which restart every feature. That clears all adapters and pins, so prepare again afterwards.

## Coverage

The rule covers every surface that receives direct sun or moon light in sun-shadows, over the whole map. The exported blocks run from x = −1,455.54 to 1,571.69 m and z = −1,411.57 to 1,467.61 m. The count at the time of writing is 2,391 building blocks, 7,344 streets, 1,070 ground areas, 16,206 trees and 141 tiles. No per-building authoring is needed.

Start with the Arts Quad and the Dana Porter Library, then the open places where patches show best: Waterloo Park at (741.5, 357.9), the 120,263 m² grass at (−763.5, −373.0), the 25,138 m² field at (−686.9, −628.5) and the 24,203 m² grass at (14.0, 457.4). Each point lies inside its mapped area and inside the edge of the playable world. No mapped tree stands within 15 m of the park point or 28 m of the others. The 107,896 m² grass near (−1,091, −1,156) lies outside the playable edge, so judge it only where the flight shows it. Finish with streets, all roofs, water, trees, vehicles, people, building interiors with sunlit windows and both layers of the flight view.

A finished feature lists every direct-light shader program as receiving the provider, or as unlit with a reason. Unexplained omissions must be zero. The sky, interface, lamps, signs, screens and window glow do not receive it. Programs added by later items join through sun-shadows and need no work here.

## Art direction

The approved assets already supply colour and texture. Judge the shade on `campus-bench.glb`, the approved reference asset named by sun-shadows, standing on the Arts paving. In a patch the bench wood keeps its hue, its form is still readable from sky light and its hard shadow nearly disappears. In the sun it matches the version without this feature exactly.

A patch has no line at its edge, no blue or black tint and no texture of its own. It should look like a dimmer sun. From 440 m up, the viewer should see irregular shapes of mixed size, longer than a building and often longer than a block. Round dots, stripes, a visible grid, equal spacing and smoke-like fine wisps are wrong. The two stored-field settings that protect this are the 128 m smallest cell and the 0.30 edge width.

The amount of contrast is set by the tables above. If patches look weak in the flight, inspect the travel veil, which `aerial.ts` sets through the page style `--mist` up to 0.42, and the exposure first and report the finding to their owners. Do not deepen the patches to compensate.

The full version uses one field lookup of four samples for each receiving pixel, because only one source is ever active. There is no cheaper drawn form. Desktop, touch, near, far and flight views all use the same lookup, so a detail change cannot move an edge.

## Milestones

```json
[
  {
    "title": "Slide soft cloud shade across the Arts Quad and the parks",
    "goal": "Deliver the baked field, transmission formula, wind drift, sun-shadows provider, loading behaviour and capture controls. Prove one full crossing at street level and moving patches from above."
  },
  {
    "title": "Carry the same shade over every roof, the flight and the whole map",
    "goal": "Cover every direct-light program, both flight layers, moonlight and low sun. Pass the flight step out of the travel camera. Add the clouds handoff and recovery, then prove reference parity, complete coverage and cost on desktop and touch."
  }
]
```

## Acceptance checks

### Common setup

None of these checks has been run. The expected transmissions come from a script that built the stored field described above and evaluated the formulas. None can be set up today, because sun-shadows, this feature and its check tool are not built. The harness, clock pin, weather pins and wind fixture named below do exist. Poses C and W come from the [sun-shadows](sun-shadows.md) setup record of 19 December 2026. Poses A, V and L were chosen from map data and have not been seen in the game. Render cost has been recorded only at W, never at C, A or V.

Run on Ralph in fresh headless Chrome with Metal, muted, with normal motion, empty storage and the default avatar. Desktop is 1440 × 900 at scale 1 with a 55° vertical field. Touch is 390 × 844 at scale 2 with a 60° vertical field. Open the game on `localhost` with `?qa`. Before navigation set `window.__take`, seed Math.random with `random(37)`, set the browser's `Date` to start at 26 October 2026 17:00 UTC and answer `/conditions` with a null report. Wait for `walk` and `body.ready`. The browser date alone does not hold the game clock, so then do these steps in order.

- Call `capture.prepare` with `'environment-state': {global: {cloud: 0.45, wind: [4, 0]}}`, and with the `cloud-shadows` data the case names. The wind gives patches moving 10 m/s east.
- Call `walk.clockQA.pin(Date.UTC(2026, 9, 26, 17), 'Partly cloudy')`. This holds 13:00 Toronto and the sun direction.
- Call `walk.go` for the pose, then await `capture.ready(['cloud-shadows/settled'])`.

With `__take` set the ordinary frame loop never starts. Time passes only when the test calls `walk.step(1/60)`, which updates and draws, or `walk.update(1/60)`, which does not draw. Milestone 1 supplies `node tools/things/cloud-shadows/check.mjs --case N --out DIR`, which performs each numbered case, saves lossless PNGs outside the source and saves the transmission samples.

These poses are used below.

- **C** is the player at (17.65, 66.70) east and south, yaw 2.45, pitch 0.38, on ground at 5.6905 m, seen by the normal chase camera.
- **W** is a recording camera at (28, 20.6905, 55) looking at (19, 6.1905, 73).
- **A** is a recording camera at (0, 443.137677, 50) with Euler YXZ X = −π/2 and Y = Z = 0. The player stays at C, whose loaded land tiles cover the whole of this view. On a level plane at 6 m, chosen for sampling, its half height on desktop is 437.14 × tan(27.5°) = 227.6 m and its half width is 364.1 m.
- **V** has the player at (839.99, 336.23), yaw 0.71057, pitch 0.093, the game's own Waterloo Park travel stop. A recording camera at (741.5, 60, 440) looks at the open grass at (741.5, −5.46, 357.9). The player must be here because land loads only within 410 m, and the park point is about 780 m from C.
- **L** is the player at C with yaw 0.694 and pitch −0.3, which turns the normal chase camera toward the front wall of the Dana Porter Library, 29 m away.

Recording cameras move independently of the player's aim. Leave people and vehicles out of image comparisons, because the harness has no switch that freezes them all. Unless a case says otherwise, allow 0.01 in T. Case times are simulation seconds after the named drift is set. No input is given except where stated.

1. Milestone 1. At C set drift to [3900, 0] and let it run for 95 s, recording every 1/60 s from the chase camera. Sample T at (17.65, 5.69, 66.70). Require these values.

   | Time (s) | 0 | 3 | 5 | 8 | 11 | 20 | 40 | 50 | 60 | 69 | 75 | 82 | 90 |
   |---|---|---|---|---|---|---|---|---|---|---|---|---|---|
   | T | 0.977 | 0.809 | 0.673 | 0.470 | 0.315 | 0.310 | 0.310 | 0.343 | 0.669 | 0.698 | 0.956 | 0.998 | 1.000 |

   Before 0 s confirm that `maskOnly` at the sample point matches the first value. The core value is 0.45/1.45 = 0.310. At 10 m/s one frame moves the field 0.167 m. The prototype's steepest slope at this N is 0.0311 per metre, so no single frame may change T by more than 0.167 × 0.0311 + 1/255 = 0.0091. The player's own cast shadow must fade and return, and the ground must never go black. On a level patch of open paving the linear colour before haze in the core, divided by the same pixels at 90 s, must be 0.618 in red, 0.660 in green and 0.759 in blue, each within 0.03. Those values assume a level surface under the whole sky. If ambient occlusion darkens the chosen patch, choose more open paving.

2. Milestone 1. Hold C and set drift to [0, 0]. Step with `walk.update(1/60)`, without drawing, to 0, 30, 60, 90 and 420 s. Require T of 1.000, 0.408, 0.828, 0.354 and 0.310. Repeat with pinned wind [0, 0] from drift [0, 0] for 60 s and require T at C to stay 1.000 with the solar direction pinned. Pin wind [20, 0] and require exactly 30 m/s, since 20 × 2.5 = 50 exceeds the cap. A pinned wind never gusts, so for the gust leave `wind` out of the weather pins. Prepare `'wind-field': {base: [4, 0], pulse: {origin: [17.65, 66.70], startMs: S, amplitude: 1}}`, where S is the pinned instant plus 500 ms. Move the clock pin forward by one sixtieth of a second with each step for 3 s, which covers the 2.2 s pulse. Require `gust` from the wind field's `sample` at C to rise above 0, and the patch velocity to stay [10, 0] throughout.

3. Milestone 1, wide view. Use A with drifts [0, 0], [1500, 0], [3000, 0] and [3900, 0]. Sample T at height 6 m at the 25 points formed by x = −300, −150, 0, 150, 300 and z = −120, −40, 50, 140, 220. At drift [3900, 0] the row at z = 50 must read 0.310, 0.310, 0.894, 1.000, 1.000. At [0, 0] that row must read 0.314, 1.000, 1.000, 0.310, 0.310. At [3000, 0] all 25 points must read 1.000. Then run 20 s from [3900, 0] and require the soft edge to travel 20 × 10 = 200 m east in the image, within 2 m. On touch the view is only 116.6 m from centre to side, so run 10 s and require 100 m. During the run move camera A 10 m south and back. The world position of the edge must not change with it.

4. Milestone 1, wide view. Use V from drift [0, 0]. Sample the park grass at its ground height, (741.5, −5.46, 357.9), every 30 s from 0 to 240 s. Require 0.872, 0.310, 1.000, 1.000, 1.000, 0.795, 0.310, 0.310 and 0.937. Inspect a recording of the first 60 s. A dark edge must cross the sample point in the first 15 s and a bright edge between 45 and 60 s. Both must be visible on open grass, with no grid, stripe or repeated shape.

5. Milestone 1, edge case. At C with drift [4200, 0], force N to 0, 0.04, 0.25, 0.45, 0.68, 0.90 and 1. Require T of 1.000, 0.962, 0.200, 0.310, 0.405, 0.474 and 0.500. At drift [3000, 0] the same list must give 1.000, 0.962, 1.000, 1.000, 1.000, 0.968 and 0.500. At N = 0.04 all 25 points of check 3 must also read 0.962, so a simulated clear sky shows no patch. At N = 0 the C and W images must be byte-identical to the build with this feature disabled. At N = 1 no direct light may remain in the direct-light buffer.

6. Milestone 1, edge case. Reload with the browser holding the request for `field.bin`. Require the game to finish loading and become playable without it. Do not use the harness's `prime` or `drain` here, because `drain` waits for every open request. At C prepare drift [4200, 0], velocity [0, 0] and N = 0.45, but do not wait for settled yet. Require a uniform 1/1.45 = 0.690 at C and at 100 spread points. Release the request at 2 s of play and wait for it to arrive before the next step. Require C to reach 0.310 after 2 s more, with no frame step above 0.01. The step limit follows from (0.690 − 0.310)/120 frames = 0.0032 for an even blend, times the 1.5 peak slope of a smooth blend, or 0.0048. Repeat with the request failed and require 0.690 throughout, one recorded failure, every other feature still running and working movement. Then hold a load, restart the host twice, prepare again and deliver the old result. Require one provider, one texture and zero draws from the old generation.

7. Milestone 2. At L set drift to [4730, 0]. Compare T on the front wall of the Dana Porter Library at x = −1.01, z = 44.27 between its base at 6.763 m and its roof at 6.763 + 34.995 = 41.758 m. The world origin is on the grass outside this building, so do not sample there. Require 0.939 at the base and 0.363 on the roof. At [4740, 0] require 0.982 and 0.421. Then set drift to [4650, 0] and run 15 s, watching the wall through the normal chase camera while the edge climbs. Walls must show one continuous slanted edge with no step between floors or between wall and roof.

8. Milestone 2, flight. Keep the common setup, with reduced motion off. Use `walk.go` to stand at engineering, (153.918780562, −369.626498451), yaw −2.645225839, pitch −0.22, on ground at 6.002 m, and wait for its land to load. Then set drift [3900, 0]. Call `walk.travel(0, destination)`, where the destination holds the x, z, yaw and pitch of C, and record the real flight camera. Without the second argument the trip ends at the first listed place, (57.8, 58.1), and not at C. The highest point is 370 + 0.16 × 457.110483 = 443.138 m. Require the recorded flight steps to add up to 3.623 s within 0.01 s, and the drift added from the first flight step to landing to equal 10 m/s times that sum, 36.2 m, within 0.2 m. No drift may be added during the still holds. This catches both a stopped drift and a double one. For 200 fixed ground points visible in both flight layers, T must match between layers within 1/255. At the last flight presentation and the first street presentation T at C must agree within 0.01 after allowing for one frame of drift. No patch may cut, slide against the ground or change size. At the top hold, a viewer must be able to identify at least one patch edge. If the travel veil hides it, report the `--mist` value at that moment, 0.42 at the top, to the owner of the flight view in `aerial.ts`.

9. Milestone 2, edge case. Stand at C with N = 0.45 and velocity [0, 0]. Pin the clock at `Date.UTC(2026, 9, 26, 5)`, which is 01:00 in Toronto, when the moon vector is (0.00486018, 0.89056484, 0.45483036). At drift [900, 0] require lunar T of 0.513, and at [600, 0] require 1.000. Then add a `moonDirection` below the horizon to the weather pins, so that only lamps and sky light remain. The images at the two drifts must be byte-identical, which proves that lamps do not dim. Next return the clock to 17:00 UTC, set drift [900, 0] and pin the sun due south through the weather pins' `sun`, at elevation a with vector (0, sin a, cos a). At 2.9° require 0.690 at C and at 100 spread points. At 5.5° the full patch value at C is 0.310 and E is 0.5, so require (0.310 + 0.690)/2 = 0.500. At 8° require the full patch value, 1.000. Sweep evenly from 8° to 2.9° over 60 s of simulation. Every frame must match the formula within 0.01, and no frame step in T at C may exceed 0.062. That limit comes from this sweep, about 20 times faster than the real sun, sliding the lookup up to 2.3 m per frame where E is 0.78, times the slope of 0.0311 per metre, plus 1/255.

10. Milestone 2. Compare `field: 'stored'` with `field: 'reference'` at C, W, A and V and every tenth flight presentation, on both profiles. Two flights never draw at exactly the same moments, so hold each chosen presentation and redraw it with the other field, using the redraw function that `fly` already passes to `captureFlight`. Use drifts [0, 0], [1500, 0] and [3900, 0] and N = 0.04, 0.25, 0.45 and 0.68. N = 0.04 uses no lookup, so its two images must be byte-identical. Elsewhere every channel of every pixel must differ by at most 1 of 255, with identical coverage and alpha. The predicted largest change in T is 0.00003, so any larger difference shows a mistake in decoding or blending. Compare `sample` with `maskOnly` at 1,000 seeded map points and allow 1/255.

11. Milestone 2. Run the coverage audit over all 141 tiles, both flight layers and one sunlit interior. List every receiving program, its texture units and its provider revision. Require zero unexplained programs and at most 16 texture units each. Remove one binding in a copy and require exactly one named failure. Then hold drift [0, 0] and velocity [0, 0] and prepare `field: 'test'`, which binds a test cloud field through `registerField`. Its opacity is 1 for a receiving point with x below 0 and 0 for all others, whatever the light direction, and its mean is 0.45. The rule must use the receiving point because the 13:00 ray meets the cloud plane about 56 m further east. After the 2 s blend require T of 0.310 at x = −50 and 1.000 at x = 50, both at z = 50. While it is bound, offer a second field through `registerField` and require it to be rejected with the first still active. Prepare `field: 'stored'` to remove the test field, and require the stored values 2 s later.

12. Milestone 2, performance. At C, W, A and V on both profiles, warm the shaders and make one settled draw. Measure 21 synchronized renders with a one-pixel readback and take the middle sample. Run three fresh paired launches with this feature disabled, so that sun-shadows uses T = 1, and with it active, alternating the order, and take the middle result. The active version may add at most 1 ms on desktop and 2 ms on touch, with 0 added draws, 0 added triangles, 2 MiB of texture and about 2 MiB of processor memory for the copy that `sample` reads. The time limits equal the new-item limits in the performance budget, and 4 MiB is inside its 32 MiB on laptop and 16 MiB on phone. That budget measures at 1280 × 720 and 844 × 390, not at the sizes used here, so its own run is still needed as well. Before sun-shadows or this item existed, W took 13 ms on desktop and 11 ms on touch. Nothing has been recorded at C, A or V, so measure those baselines first and recompute all of them from the paired run. Processor work for drift must stay below 0.05 ms per frame, a chosen limit that has not been timed, because it updates only a few numbers. Shadow depth updates must be equal in both versions.

## Out of scope

- The `clouds` item owns the look, shape, height and opacity of visible clouds and the veil during travel. Matching the visible sky to the ground waits for its field.
- Time-of-day lighting owns the strength and colour of the sun, moon and sky and the average loss under cloud.
- Sun-shadows owns cast shadows, the receiving shader pass and the binding of the flight scenes.
- The weather system owns cloud fraction and how fast weather changes. The wind field owns wind speed and direction.
- Shafts of light through cloud gaps, haze shading, exposure and rain shadows belong to the sky, haze and lens owners.
- Temperature, animal or pedestrian reactions to shade are not included. Those items may read `shadeAt` later.
