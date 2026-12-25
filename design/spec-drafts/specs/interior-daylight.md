# Daylight through windows into interiors

## Summary

This item brings real daylight into every room the player can enter or look into. Direct sun passes through the actual windows, glazed doors, shop fronts and roof lights, and lands as patches on floors, desks, walls, furniture and people. The patches follow the shared sun, so they move, stretch and fade through the day. Sky and ground light spread from the same openings, so a cloudy day is flat and soft, and a place deep inside a plan is dimmer than a window seat. As the sun sets the daylight falls away and the room's own lamps take over without a switch or a flash. The item replaces the present shop-only blue strip and the flat scaled outdoor light. It adds no control, no prompt and no lamp of its own.

## References

- Adrian Courrèges, "GTA V Graphics Study", 2 November 2015, https://www.adriancourreges.com/blog/2015/11/02/gta-v-graphics-study/. The studied frame keeps a separate sun irradiance channel, draws four shadow cascades into one 1024 by 4096 texture and softens the result with a depth-aware blur. Take the separation of sun visibility from all other light, and one shadow answer shared by every receiver.
- Fabian Bauer, "Creating the Atmospheric World of Red Dead Redemption 2", SIGGRAPH course, 29 July 2019, https://advances.realtimerendering.com/s2019/index.htm. Take the principle that ambient light comes from the current sky, so weather and hour change the light in a sheltered place without separate hand-set colours.
- VELUX, "Daylight calculations and measurements", undated, read 24 December 2026, https://www.velux.com/healthy-buildings/research-and-knowledge/deic-basic-book/daylight/daylight-calculations-and-measurements. Take the .85 m work plane, the overcast-sky daylight factor, and the statement that a 2% average factor reads as daylit and 5% as strongly daylit.
- timeanddate, "Waterloo, Ontario, Canada: Sunrise, Sunset, and Daylength, December 2026", https://www.timeanddate.com/sun/canada/waterloo?month=12&year=2026, read 24 December 2026. On 21 December the sun rises at 07:51, stands 23.1° high at 12:20 and sets at 16:48, and civil twilight ends at 17:21. Take this as an outside check on the game's sun.
- Victor Vucicevich, "University of Waterloo Environmental Building 3 Skylight", photographed 19 April 2012 at 16:56, https://commons.wikimedia.org/wiki/File:University_of_Waterloo_Environmental_Building_3_Skylight.jpg. Use it as local evidence that the EV3 roof is glazed. Only the page data was read for this spec, so the builder must look at the image before taking its layout.
- "PAS Skylights", 17 February 2013 at 14:10:56, https://commons.wikimedia.org/wiki/File:PAS_Skylights.jpg. Use it in the same way for the Psychology, Anthropology and Sociology building.
- Saforrest, "Davis Centre, second floor", 13 March 2009, https://commons.wikimedia.org/wiki/File:Davis_Centre,_second_floor,_at_University_of_Waterloo.jpg. Use it in the same way to settle which parts of the Davis Centre street roof are glass.
- Perkins and Will, "Engineering 5 and 7", completed 2018, https://perkinswill.com/project/engineering-5-and-7/. The architect describes low iron clear glass in the public areas, fritted glass at labs and offices, and a central atrium. Take the clear and fritted split for these buildings.
- Masri O Architects, "Hagey Hall Atrium", undated, read 24 December 2026, https://masrioarchitects.ca/portfolio-item/hagey-hall-atrium/. The architect calls it a light-filled courtyard atrium with three interwoven levels. Take the intent that daylight reaches all three levels.
- Local code read for this spec: [the time of day spec](time-of-day-lighting.md), [the ambient light spec](ambient-light-and-occlusion.md), [the interior runtime spec](enterable-interior-runtime.md), [the sun shadow spec](sun-shadows.md), [room shading](../../src/lighting.ts), [rooms](../../src/room.ts), [interiors](../../src/interiors.ts), [the light map tool](../../tools/lightmaps.mjs) and [the audio pane list](../../src/things/audio-system/panes.ts).

No game footage was timed for this spec. The studies above give rendering structure. The numbers marked chosen are design values.

## Player experience

On a clear October afternoon the player walks up to the south windows on level 2 of Hagey Hall. Bright window shapes lie across the floor, slanted by the sun, with the frame bars drawn in them. The patch climbs a chair and lies across a desk. When the player steps into it, light falls on their sleeve and their shadow stretches away from the glass. The far side of the room is dimmer but still readable. After a skip from 13:00 to 14:00 the patch has slid 1.6 m along the floor.

In December the same patch reaches more than 7 m into the room. In June it hugs the window. Under full cloud there is no patch. The room is evenly lit, softest and brightest beside the glass. At dusk the floor beside the window falls through blue grey while the lamps hold steady, so the room slowly becomes lamplit and the windows become the dark part of the view.

A good result feels like the same afternoon on both sides of the glass. A bad result has any of these faults: a patch on a north wall at noon, light leaking under a wall, a patch that ticks forward in visible steps, a glowing skylight at midnight, a shop that is lit only because it is a shop, a shadowless person in full sun, or a flash when the player crosses a doorway.

This item is of basis feel. The player gives no input to it, so there is no player or resident action family, control or response interval to count. The clock, weather, doors and walking are its only stimuli.

## Behaviour and numbers

### Coordinates and light inputs

Positions are metres east, up and south in the world frame. Read `time-of-day-lighting` through `at(point)`. It returns the direct sun strength D, sky strength K, ground strength G and their linear colours. D is zero at 0° altitude and is 1.50, 3.00 and 3.44 at 6°, 23° and 70°. K is .18, .38, .68, .95, 1.35 and 1.57 at −12°, −6°, 0°, 6°, 23° and 70°. G is .07, .14, .31, .55, .93 and 1.16 at the same heights. Values between those heights use that item's smoothstep, and end values are held. With c equal to cloud squared, D is multiplied by 1−c and K by 1+.4c. G is also multiplied by 1−.2c² and by 1+.5 × snow depth/.05 m, with the snow part capped at full cover. These are existing values. Do not copy the table or the colours into this item, because the built colours differ slightly from the written ones.

The returned `sunRGB`, `skyRGB` and `groundRGB` are already multiplied by D, K and G. Use them alone and never multiply by D, K or G again. Where this spec quotes a number "times the sun colour" or "times the sky colour", the colour is the returned value divided by D or K, and the number already includes that strength.

### Opening catalogue

Every public level gets one generated record file. An opening record holds:

- a stable id, the level address and the corner polygon in world metres
- the outward unit normal and the room on each side
- a kind, one of window, storefront, door, rooflight or internal
- linear transmission per channel, .8 for clear glass and .5 for tinted glass, which are the values night-light-rendering already uses
- the geometry index ranges of the pane, so that it can be left out of the shadow casters
- the source of the evidence and a checksum of the level geometry it came from

Fritted glass uses .5 (chosen, because it matches the existing tinted value and no measured value was found). A frame or mullion is never part of an opening. It stays in the caster list and draws its own shadow. A door has transmission 0 while closed if its leaf is opaque, its glass value while closed if glazed, and 1 through the clear part of the doorway while open. Take the leaf angle from the live door, not from the file.

A level with no daylight gets an explicit `none` record with evidence. A missing file is an error and is never read as `none`.

For each opening, bake a horizon at 3 points across its width and 72 azimuths of 5° each, one byte per value from 0° to 90°. That is 216 bytes per opening. Terrain, other buildings, trees and the building's own wings count as blockers. The step of 90/255 = .353° is finer than the sun's .533° disc. Sun visibility at each point is a smoothstep from .5° below to .5° above the stored horizon (chosen, about one sun diameter each way so a sunset does not snap). Interpolate between the 3 points across the opening and between azimuths. When `sun-shadows` lands, use its `visibility(point, normal, source, revision)` at the opening instead, so a passing crane or a bare winter tree agrees indoors and outdoors. That call can answer `pending` for a point it has not prepared. Use the baked horizon until it answers.

### Direct sun

Draw a shadow map of the room along the sun ray. The casters are floors, ceilings, walls, stairs, furniture, frames and mullions. Leave out the opening panes and the building's own outdoor shell. Without the shell exclusion, the solid exterior behind a window would block its own room.

A second texture, the gate, records where sunlight can enter at all. Clear it to 0. Draw each opening that faces the sun, holding its transmission times its horizon visibility. Grow the polygon by one gate texel, because the wall around it already cuts the exact edge in the shadow map. Keep the greater value where two outside openings overlap. Then multiply in the internal panes that pass a depth test against the shadow map, so light that crosses an atrium roof and an office partition is reduced twice. A receiver gets sun only if it is unshadowed and its gate value is above 0. A wall without an opening therefore cannot leak even if the caster mesh has a crack.

| Setting | Laptop | Phone |
|---|---|---|
| Near region around the camera | 48 m square | 32 m square |
| Near static depth, two copies, 16 bit | 2048 square, 2.34 cm a texel | 1024 square, 3.13 cm a texel |
| Near gate, two copies, 4 bytes | 1024 square | 512 square |
| Near moving depth, 16 bit | 1024 square | 512 square |
| Far region | 160 m square | 128 m square |
| Far static depth, two copies, 16 bit | 1024 square | 512 square |
| Far gate, two copies, 4 bytes | 512 square | 256 square |

The sizes are chosen so that a near texel is finer than a thin mullion. The Hagey Hall windows have a centre mullion .042 m wide and .071 m deep, which is 1.8 near texels on a laptop and 1.3 on a phone. Their side bars are .08 m and their head and sill bars .082 m, and the head and sill bars are centred on the pane edges, so each covers .041 m of the opening. Blend near into far over the last 4 m of the near region. Fade far sun to zero from 76 m to 80 m on a laptop and from 60 m to 64 m on a phone.

Both limits lie beyond the distance at which rooms are shown today. In `src/interiors.ts` the listed glazed buildings load at 74 m on a laptop and 60 m on a phone. Every other room, including Hagey Hall, loads at 42 m and 32 m. A room is shown 3 m inside its load distance and is removed 13 m beyond it.

Offset each lookup by 1.5 texels along the surface normal, which is .035 m on a laptop, to stop self-shadow stripes (chosen). Filter with nine taps. The blur width is clamp(.0093 × d, .015, 1.50) m, where d is the distance along the ray from blocker to receiver. This is the sun-shadows value, and .0093 is the sun's angular width in radians. The filter reads static and moving casters with the same width.

Up to 12 people, held items and moving doors draw into the moving map each frame. Pick them by distance to the camera among those whose bounds meet a lit gate area. Twelve is chosen to fit the call budget below. Any further person receives light but casts no patch shadow.

### Refresh and smooth motion

Redraw the static map into its back copy when any of these happens: the sun has moved .05° since the front copy, the room revision changes, a caster moves for good, or the near region must shift by 4 m. The game clock runs at real speed, so .05° takes about 12 s. Shift the region only in whole texels.

Submit at most 100,000 static triangles in a frame on a laptop and 50,000 on a phone, then continue in the next frame. When the back copy is complete, blend from front to back over 2 s and swap. This turns each step, about 1 cm on a 6 m ray, into slow movement instead of a tick. Two seconds is chosen because it leaves 10 s of the 12 s step for the next redraw.

A clock skip, a pinned time, a teleport and a weather load change the light at once and have no cloud cover. Clouds hide the view only during map travel (`Aerial`). After any of these jumps, finish the complete static redraw before the next drawn frame and swap with no blend. The triangle cap does not apply to that one frame. Its cost has not been measured, so the builder must record it at the four views of check 16 before accepting this rule. Skips arrive as receipts through the `game-clock` subscription. Treat any sun change above .5° between two frames as a jump too.

### Sky and ground light

Bake one daylight map for each level at 4 pixels a metre, lowering the scale until the level has at most 60,000 pixels. Reject a file over 62,000 pixels. Each pixel stores the following at .85 m above the floor:

- F, the cosine-weighted fraction of the upward half sphere that sees the sky through openings, multiplied by transmission and outside obstruction
- H, the matching fraction for light from the outside ground on a downward-facing surface
- the red and blue balance of the glass that the light passed through

Real daylight falls much faster with depth than the eye reports. Compress it with S(F) = F/(F+.05). The .05 is chosen to put the reference's strongly daylit threshold at half strength. The ends and middle are S(0) = 0, S(.02) = .2857, S(.05) = .5, S(.25) = .8333 and S(1) = .9524. Use the same function for H.

One light bounce fills the shade. Φ is the sum over openings of transmission × area × cosine × mean horizon visibility, in square metres. Then B = .6 × Φ / A, where A is the total wall, floor and ceiling area of the connected space. The factor .6 is .3/(1−.5), from a floor reflectance of .3 and a room reflectance of .5 (chosen as ordinary flooring and light walls). B multiplies `sunRGB`, which carries D and the sun colour.

For a surface with normal n and upward part n.y, the light before dividing by π is:

`E = vis·gate·max(0,n·L)·sunRGB + S(F)·skyRGB·(.65+.35·n.y) + S(H)·groundRGB·(.55−.45·n.y) + B·sunRGB`

The surface shows albedo × E / π plus its lamp light. A floor gets full sky weight and .1 ground weight. A ceiling gets .3 sky and full ground weight, so daylight reflected from outside brightens ceilings near glass. A wall gets .65 and .55. These weights are chosen so that opposite faces always differ. Today the contact occlusion from the green channel of the room light map multiplies the whole lit result by 1 − mix(.61, .792, up) × ao. Keep that factor on the sky, ground, bounce and lamp terms, and take it off direct sun.

Today `outgoingLight`, which already holds the shared outdoor sun, its shadow and the hemisphere light, enters the room at (.516 + .328 × pool + .229 × daylight strip). A room that uses this item must drop that diffuse part completely, or the outdoor sun would be counted twice. Keep the specular and emissive parts. The bound lamps of `night-light-rendering` are safe, because `nightLocal` adds them after the room shader has finished.

For clear sky on 26 October at 13:00 the sun is 33.9° high, D is 3.0601 and K is 1.3800. A floor in full sun through clear glass gets 3.0601 × .5578 × .8 = 1.3655, which is .4347 of its albedo after dividing by π. Beside the glass, where F is .25, the sky adds .8333 × 1.3800 / π = .3661. The patch is therefore a little over twice as bright as its surround before bounce and lamps.

### Overcast

At full cloud D is 0, so the patch and bounce terms are exactly 0. K rises to 1.9320 in the October case, and the F = .25 floor gets .5125 of albedo. At cloud .5, D is 2.2951 and K is 1.5180, so patches remain but contrast falls. Never leave a faint patch at cloud 1. Weather already blends its cloud value, so add no second fade.

### Lamps and dusk

Two lamp paths exist today, and `roomSize.w` in the room shader chooses between them.

**Bound rooms.** `night-light-rendering` sets `roomSize.w` to 1 for any live room that has at least one bulb made of LIGHT material. A count of the 344 levels that build in Node found such a bulb in all 344, so this is the normal case. The baked lamp term is then 0. The lamps come from that item as 60 cd points with a 6 m range (10 cd and 3 m for string lights). They stay on all day at constant output and do not follow twilight. No room light switch exists. Keep this output unchanged, with no multiplier from here. The takeover at dusk happens because the daylight falls while the lamps hold.

**Unbound rooms.** A room is unbound before its bulbs are found, in the closed test room, and in any future room with no bulb. Here the baked term currently grows with twilight. Replace it with (.362 + .648 × pool) of albedo, where pool is the red map channel × 1.076, limited to 1. This equals the present night level. Keep the existing lamp tint, (.905, .898, .853) or (1.158, 1.017, .842) in shops, and the existing facing factor clamp(.91 + .13 × n.y, .68, 1), which is 1 on a floor. Multiply by 1 − .55 × S(F) × min(1, K/1.35). At full daylight beside a window the lamp reads at .5417 of its strength, as the eye adapts to daylight, and it returns to full strength at night away from windows.

This table is for an unbound room on the 21 June evening at F = .25 and pool .4. Sky and lamp values are fractions of albedo for an upward floor, before the sky colour, lamp tint and occlusion. The sky column also holds for bound rooms.

| Time (EDT) | Sun altitude | K | Sky part | Lamp multiplier | Lamp part |
|---|---:|---:|---:|---:|---:|
| 13:24 | 69.97° | 1.5700 | .4165 | .5417 | .3365 |
| 20:30 | 4.86° | .9246 | .2453 | .6861 | .4262 |
| 21:01 | .02° | .6800 | .1804 | .7691 | .4778 |
| 21:27 | −3.82° | .4703 | .1248 | .8403 | .5220 |
| 21:43 | −6.07° | .3799 | .1008 | .8710 | .5411 |
| 23:00 | −15.36° | .1800 | .0477 | .9389 | .5832 |

At this sample the sky part is larger at 13:24 and the lamp part is larger by 20:30. Deeper in the room the lamps lead all day. This is the takeover, and it has no trigger time. In a bound room the hour at which the lamps lead depends on the distance to each bulb, so it must be seen in the running game. Keep a floor of .012 of albedo in every room so that a dark room keeps its shapes (chosen, about one fiftieth of the lamp level). Do not add exposure here. `exposure-and-tonemapping` already adapts the lens over seconds.

The old shader also raises the outdoor dome by 66% while the player is inside. Room materials must stop reading that dome. Moonlight uses the small K value at night and casts no patch, because the moon's peak is .266 and lamps hide it.

### Roof lights

A roof light is an opening like any other. Its pane must also show the sky instead of acting as a lamp. Draw it at .92 × diffuse × min(1, K/1.35). That gives .92 at midday, .6301 at 20:30 in June and .1227 at 23:00. Today the E7 panes are quads of LIGHT material, drawn by `redStairs` in `src/eng-atrium.ts`. A LIGHT quad registers a light socket, so `night-light-rendering` turns each pane into a 60 cd bulb that glows at every hour. Give roof panes a new material kind that is neither LIGHT nor one of the panel kinds in `anchors.ts`, so that no socket is made. A roof light drawn as a box of LIGHT also registers an emitter for `tools/lightmaps.mjs`, and the same change removes that. Every room keeps its real lamps and stays bound. The code calls E7 `PSE`. Its eight north-facing roof lights are upright panes of 12.3 by 2.11 m, or 25.95 m² each and 207.62 m² in total. Treat the opaque central vault of the Davis Centre as opaque until the catalogue evidence proves otherwise.

### Reduced detail and budget

Reduced drawing may skip a caster only when its shadow could change no visible pixel by more than 1/255 in any channel. It may also skip openings whose sunlit volume is outside the view and every mirror, and stop drawing the far map when no visible receiver needs it. It may not remove a patch, a mullion shadow or a person's shadow because of a fixed distance. Full drawing submits every caster and opening. Phones and laptops use the same formula and filter, and differ only in the map sizes above.

| Limit for this item | Laptop | Phone |
|---|---:|---:|
| Added frame time, 95th percentile | 1 ms | 2 ms |
| Draw calls in any frame | 32 | 16 |
| Static triangles in any frame | 100,000 | 50,000 |
| Texture memory | 40 MiB | 16 MiB |

These are chosen shares of the whole-frame limits of 20 ms, 1,500 calls, 5,000,000 triangles and 2,048 MiB at the 95th percentile on a laptop, and 35 ms, 1,200 calls, 4,000,000 triangles and 1,536 MiB on a phone. At most 24 levels keep a daylight map. With mipmaps, which add one third, that is 24 × 62,000 × 4 × 4/3 bytes = 7.57 MiB. The laptop targets are 16 + 8 + 2 + 4 + 2 = 32 MiB, for 39.57 MiB in total. The phone targets are 4 + 2 + .5 + 1 + .5 = 8 MiB, for 15.57 MiB. The existing `LightPool` drops only maps that no room holds, so its 24 is a target and not a hard limit. This item must therefore refuse a 25th map, mark that level `off` and count it in `stats()`. Merge static casters by level so the call limit holds.

None of these costs has been measured for this item. The only related measurement is in the interior runtime spec: the whole frame at Nuri Village took 604 calls and 4,545,105 triangles on the desktop profile and 527 calls and 4,059,022 triangles on the phone profile. The phone figure is already 59,022 above its limit without this item. Before milestone 2 fixes the map sizes, the builder must measure one full static redraw, one near redraw and the frame-time cost of the filter.

A fragment shader may read at most 16 textures on the target devices. The room material already binds about 11, plus the lamp map, the night light data, the sun shadow, the ambient maps and the finish arrays. This item cannot add one sampler per map. Count the bound samplers first. Then pack the near and far depth copies into one depth atlas, the gates into one colour atlas, and the daylight map beside the lamp map in one array or atlas. If the count still passes 16, merge existing textures before adding this item's. A material that fails to compile is a failed milestone, not a fallback.

Register the item with `registerCost('interior-daylight', …)` from `src/things/performance-budget/index.ts`, and wrap its update and drawing in `scope`, so check 16 can separate its cost.

## States and edge cases

- **Off, building, ready, failed.** The service has these four states for each level. Off and failed use the old room shader for the whole level. Building keeps the previous complete result. Ready uses this item. Never mix old and new terms in one level.
- **Room arrives.** Request the record and map when `Interiors.load` creates the room, at 74, 60, 42 or 32 m as listed under Direct sun. The room may be drawn 3 m later, and nothing in the game waits for `room.ready` today. If the files are late, the room keeps the old shader until it is next hidden, then switches while hidden. It never switches in open view. The unbuilt interior runtime plans its own distances of 74, 60 and 87 m and a real ready event. Follow those once it lands.
- **Room leaves.** Release its textures and caster list from the room's own `cleanup` list, which `Interiors.unload` runs 13 m beyond the load distance. Discard a late file for a removed room, and dispose of it once.
- **File missing or damaged.** Log the level once, mark it failed and keep the old shader. Retry once on the next entry.
- **Startup failure.** An error thrown from `setup` stops every feature and shows the game's retry screen. An error thrown from `update` stops this feature and everything that requires it. Catch failures to load files, compile shaders or allocate targets inside this item, return a working service with every level `failed`, and log once.
- **Hidden layers.** `Room.setVisible` hides some floors of a stacked building, such as distant Dana Porter levels. A hidden floor still blocks sun, so the shadow pass draws casters regardless of `group.visible`.
- **Context loss.** Recreate the targets, redraw both maps and set the state to building until done.
- **Pause and hidden page.** The clock is held, so the sun does not move and no redraw is due. After resuming, compare the sun angle again. A step above .5° swaps with no blend.
- **Clock moves backwards.** Redraw for the new sun. Keep no history.
- **Sun below the horizon.** D is 0. Skip all shadow and gate drawing. The sky term continues.
- **Sun along a window plane.** The cosine reaches 0, so the gate polygon shrinks to a line. Skip an opening whose cosine is at most .01.
- **Sun near the zenith.** The highest sun here is 69.97°, so the ray basis is always well formed. Use south as the up reference for the map.
- **Resident sight.** `perception` reads indoor light straight from the red channel of the room lamp map, so taking false daylight out of that map would make residents see less in entrances, shops and atria. The perception hook under Interfaces prevents this and lands in the same change.
- **Doors.** An opening door updates the moving map every frame and the gate on each 5° of leaf angle. The baked F map does not follow doors. Scale a closed opaque door's share to 0 through a stored per-door mask only when the door is over 1 m² (chosen, since a smaller door changes S little).
- **Blinds and curtains.** An owner may set an opening's live transmission from 0 to 1. Until one does, every blind is open.
- **Glass broken or boarded.** Broken glass sets transmission to 1. Boarding sets 0. Both use the same live value.
- **Lower floors and shafts.** Floors are casters, so sun reaches a lower storey only through a real void. All storeys of a full stack share one map.
- **People and movable props.** They read S(F) and S(H) at their feet position and the shared sun maps at each pixel. The avatar in a doorway blends indoor and outdoor ambient by the existing inside value.
- **Seen from outside.** The same room result is visible through clear glass. Never use a dimmer outside version.
- **Reduced motion.** Patch movement is slow physical light and stays unchanged.
- **Multiplayer or saved games.** Nothing here is saved. The clock, weather, doors and lamps rebuild it.

## Interfaces

Put code in `src/things/interior-daylight/`, tools in `tools/things/interior-daylight/` and generated files in `public/assets/things/interior-daylight/`.

The service `ctx.get('interior-daylight')` offers:

- `at(point, normal)` returns status, revision, F, H, sun visibility, and the sun, sky, ground, bounce and total light as linear RGB. An unloaded place returns status `unknown`, never zero light.
- `openings(address)` returns the records with live transmission and mean sun visibility.
- `setTransmission(owner, openingId, rgb)` returns a release function. The lowest value among owners wins. This is for blinds, curtains, boarding and breakage. Transmission above the glass value is allowed only for a broken pane.
- `invalidate(owner, bounds)` marks casters or openings changed.
- `subscribe(owner, fn)` reports completed revisions, with owner cleanup.
- `stats()` returns state, calls, triangles, texture bytes, redraws and the last error.

No wishlist item currently lists this one as a dependency. `window-light-at-night` and `window-life` can use `openings` and `at`. A resident choosing a sunny seat, a plant, or `temperature-and-comfort` can use `at`. Exposure reads the drawn image and needs nothing extra.

Dependencies and fallbacks:

The feature's `requires` list names only built items: `time-of-day-lighting`, `ambient-light-and-occlusion`, `night-light-rendering`, `game-clock`, `door-handling`, `environment-state` and, for the check adapter, `capture-harness`. A missing id in that list stops startup for the whole game, and `ctx.get` throws for any id not in the list. Never list an item that has no code.

- `time-of-day-lighting` is built. Read `at(point)` every frame, because its `at` and `current` can throw. Catch that, keep the last good sample and log once.
- `ambient-light-and-occlusion` is built. Use `opening(point, outwardNormal)` for live outside sky colour and obstruction. It returns a status of `ready`, `degraded` or `unknown`, and its colours are already multiplied by K and G. Use `degraded` as given. `unknown` uses the baked horizon and an unobstructed colour.
- `door-handling` is built. `read(key)` gives the live leaf angle and geometry, `subscribe(key, fn)` reports movement, and `audit(city)` lists every door. Use these for every door it knows. A door it does not know stays closed.
- `game-clock` is built. Subscribe to it for skip receipts.
- `enterable-interior-runtime` has a spec but no code. Its `openings(address)` and `on(event, listener)` are the final source. Until it lands, write a small adapter over `Interiors.live`, `Interiors.rendered` (called after each render with a room) and `Room.cleanup`. `Interiors.unload` is a method and sends no event. Generated homes and shops wait for that item and then use its polygons with a horizon worked out on load.
- `sun-shadows` has a spec but no code. Use the baked horizon until it lands.
- `night-light-rendering` is built and owns lamp emission in every bound room.

Code to change, with its callers:

- `roomShade` in `src/lighting.ts` is called only by `Graphics.material(control, interior)` in `src/graphics.ts`. Replace the shop strip, the twilight lamp term and the scaled outdoor light. Keep the finish tracking, weather surface tracking, ambient receiver hook, double shadow side and the shader cache keys. Add this item's state to the cache key, which today is `fields`, `rooms` or `built`.
- `roomResponses` is a `WeakMap` from `Room` to a vector, not a function. `live.ts` and `thing.ts` of `night-light-rendering` read it and `live.ts` writes the vector's `w`. Keep the map, the vector's layout and that use of `w`. Hold this item's own state in a separate uniform.
- `tools/lightmaps.mjs` bakes false daylight into the lamp channel. Remove the shop-front strip at 3.141 m, the entrance lights at 4.27 m that every ground-floor room has, and the zone lights at 6.55 m in `EIT`, `PSE` and `SLC` zones named atrium, great hall or museum. Regenerate the maps with `npm run lights`, which accepts building ids or refs to limit the run. Do this level by level in the same change as that level's sky term, so no level has both or neither. A level still using the old shader keeps its old map.
- `src/things/perception/scene.ts` uses that same red channel as the light in the active room. In the same change, make its room light `clamp(red + S(F) × clamp((altitude + 6)/16))` (chosen, using the outdoor light rule already in `senses.ts`). A level without a ready daylight map keeps the red channel alone. Re-run the perception tests and the `personal-records` light checks, which need at least .65 at the pool and .45 at the climbing wall.
- People do not use the room material. Their ambient is `avatar.ambient`, set each frame in `src/main.ts` from `gfx.inside` and `gfx.air.person`. Add the room field there and in the material of residents and props, so that people receive S(F), S(H) and the sun maps.
- `src/eng-atrium.ts`, and any other roof light the catalogue finds drawn in LIGHT, moves to the roof pane kind described under Roof lights. Add the kind in `src/mesh.ts` and its look in `src/graphics.ts`.
- `src/room.ts` draws upper-storey perimeter windows as opaque glass faces that block sun. Record their index ranges for the catalogue. Their look does not change.
- `src/things/audio-system/panes.ts` records only upright `face` panes. Leave it to the audio system. Do not treat it as the opening list.

## Coverage

I counted the current levels by building each room class in Node 22 with a stand-in for the missing three package. The stand-in gives slabs no triangles, and two levels, OPT 2 and CCGG 1, did not build with it. The output, condensed to one line per count, was:

```text
layouts 211  shops 123  public levels 346  built 344  failed OPT/2 CCGG/1
light maps 360  maps without a current level 14  levels without a map 0
recorded panes 6955  on an outer boundary 1925  levels with one 67  without 277
levels with over 1 m2 of upright glass within .75 m of a boundary 127  without 217
levels with sloped or flat glass above 2.2 m 15
```

The 15 levels are 39606008/1, E5/1 to 5, V1/2, EIT/3, 225058918/1 and PSE/1 to 6. The E7 roof lights are drawn as lamps, so they are not found by a glass search. Neither are glazed walls that exist only in an exterior skin, such as the Dana Porter curtain wall in `src/porter-skin.ts`.

The count proves that no existing list is enough. The catalogue tool must merge room glass, exterior skins, storefront openings, doors and marked roof lights, then report every level as `openings` or `none`. Inspect these known roof candidates by name: Davis Centre streets, vault and west lantern, City Hall gallery roof lights and lantern, the CIM gallery lantern, the south engineering long lantern, Matthews skylight and clerestory, Needles Hall, E5 stairs, E7 atrium, EIT level 3, EV3 and PAS.

Coverage is finished when 346 of 346 public levels have a checked record and a daylight map, and the 14 unused light maps are listed as unused. At 4 pixels a metre with a 65,000 pixel limit the maps total 10,633,574 pixels, and the largest has 65,464. The chosen 60,000 limit makes the final total slightly smaller. The interior runtime spec names 1,955 candidate dwellings and shops. They have no built rooms yet, so they are counted by a runtime audit after that item lands and are never given invented files here.

## Art direction

Follow `design/direction.md`. This item has no object of its own, so its art is the behaviour of light on existing materials.

- Sun patches keep the colour from `time-of-day-lighting`: warm white at noon and amber near sunset. Do not tint them again.
- The shade beside a patch is cooler than the patch, because it is lit by sky. Keep the wood, carpet and paint recognisable in both.
- Patch edges are crisp at the sill and soften with distance. Mullion shadows stay visible close to the glass.
- Do not draw light shafts, dust, bloom sprites or painted light textures.
- Overcast rooms are quiet, not grey fog. Contact shadows under furniture carry the shape.
- At dusk the window turns blue before it turns black, while lamp pools stay warm.
- A person beside a window has a lit side and a shaded side. Faces remain readable in ordinary room light.

## Milestones

```json
[
 {"title":"Opening catalogue and daylight service","goal":"Build the catalogue tool, the horizon baker, the service and the adapter over the current rooms, with checked records for Hagey Hall level 2, Nuri Village, Dana Porter level 2 and E7 level 1. Show the records in a test overlay and leave the room shader unchanged."},
 {"title":"Moving sun patches through real openings","goal":"Add the near, far and moving sun maps with the gate, the shared soft edge, smooth refresh, doors and people as casters, and reduced drawing. Use them on the four fixture levels beside the old ambient light."},
 {"title":"Sky, ground and bounced light in rooms","goal":"Bake the daylight maps for the four fixture levels, replace the shop strip and scaled outdoor light there, remove false daylight from their lamp maps, keep resident sight correct through the perception hook, and light people and movable props with the same field."},
 {"title":"Roof lights, atria, dusk and lamps","goal":"Make roof lights and atria pass sun and sky, stop roof panes acting as lamps, and hand rooms over to their lamps through sunset, night and sunrise, with bound lamps held constant and the shared formula used in unbound rooms."},
 {"title":"Every level, late rooms and final budgets","goal":"Finish records and daylight maps for all 346 public levels, regenerate all lamp maps, connect generated homes and shops when the interior runtime is present, and pass failure, memory and frame budgets."}
]
```

## Acceptance checks

None of these checks has been run. This spec was written on a computer that cannot run the game. The sun directions, patch corners and light values were worked out from the project's own sun code, room dimensions and the formulas above. The Hagey Hall poses, points and rays were traced against the room's walls and built-in geometry, but not against loose furniture. The other camera positions were checked only as noted. If a view is blocked, move only the camera, by at most 1 m, and record the new pose.

Use the existing capture harness (`tools/things/capture-harness/run.mjs`) on Ralph with headless Chrome and Metal, a 960 by 540 viewport, seed 17, normal motion, empty storage and the default avatar. The harness sets locale en-CA and time zone America/Toronto itself, and it does not set reduced motion. Each case has one `when`, one `sky`, one player `pose` of [east, south, yaw, pitch] and one `level`, so every date and time in a check is its own case. `when` includes the true Toronto offset, for example `2026-10-26T13:00:00-04:00`. The player `pose` must stand on open floor inside the building before `level` can load a room. The numbered views below are `fixed` cameras with a 56° vertical field. Yaw and pitch are radians, and the forward direction is (−sin yaw × cos pitch, −sin pitch, −cos yaw × cos pitch), so positive pitch looks down.

Set `sky` to Clear, which gives cloud 0, unless a check says otherwise. For cloud .5 add the fixture `"environment-state":{"global":{"cloud":0.5}}` and wait for `environment-state/published`. The harness pins the clock, so the time does not advance. To let it run at normal speed, the test adapter calls `walk.clockQA.unpin()`. Hide the avatar unless it is named. Run a check with `node tools/things/interior-daylight/check.mjs --case N --out DIR`, a new tool that milestone 1 delivers.

The item registers a test adapter with `registerCapture('interior-daylight', …)`. It provides these controls, delivered in milestone 1 unless noted:

- `settled()` waits until the service is ready, no redraw is due and the 2 s blend has ended, with a 30 s limit. A case names it as the wait gate `interior-daylight/settled`
- `run()` unpins the clock, from milestone 2
- `testRoom()` builds the closed 12 by 8 by 3.5 m room that holds only W, without mullions, an opaque door and no bulb, and shows it in place of the level. It is never part of the normal game
- `records()` draws opening outlines and normals
- `probe(point, normal)` returns the service sample
- `door(id, angle)` and `transmission(id, value)` set live openings
- `fault(kind)` makes the item's own loader treat the next file as missing, damaged, late or rejected. It must not cause a real failed request, because the harness stops on any status of 400 or above
- `layer(name)` shows `sun`, `sky`, `ground`, `bounce`, `lamps` or `total` as linear light on white, from milestone 2 for `sun` and milestone 3 for the rest
- `full(true)` disables every reduction, from milestone 2

Fixture W is the south window on Hagey Hall level 2. Its centre is (24.117, 267.335) m, its ends are (26.035, 266.389) and (22.200, 268.282), its width is 4.277 m, its sill and head are .493 and 3.433 m above the floor at 10.118 m, and its outward normal is (.4428, .8966) east and south. Its area is 4.277 × 2.940 = 12.574 m². View V is the camera at (22, 11.818, 257.6), yaw −2.987, pitch .227. Point A is (23.129, 10.118, 264.859), and point B is (23.013, 10.118, 261.043). In V, A falls at pixel (480, 270) and B at (418, 383). For cases at V, the player `pose` is [22, 257.6, −2.987, .227] and `level` is 2.

1. Milestone 1, normal view. At V on 26 October 2026 at 13:00 EDT, call `settled()` and `records()`. Expect the outline of W with its sill centre at pixel (450, 216) and head centre at (448, 56), each within 2 pixels. Its record must match the numbers above within .01 m, with transmission .8. Hide the overlay and compare with the build before this item. The largest channel difference must be 0, because milestone 1 does not change shading.

2. Milestone 1, wide view. Put the camera at (23, 12.9, 254.8), yaw −3.05, pitch .20, at the same time, and show the records. This is .8 m south of the full-height plaster wall that crosses the building at south 254.0, so W is in view with its sill centre near pixel (481, 260) and head centre near (481, 139). Every visible outer window has one outline and an outward arrow, and no solid wall has one. In the record file, compare the list with the level's current drawn glass. This level has 99 large panes, so each must map to a record or to a written reason such as internal glass. Print openings by kind for the four fixture levels. E7 level 1 must list eight roof lights totalling 8 × 25.953 = 207.62 m².

3. Milestone 1, edge case. In the test room, close and open its opaque door through `door`. Its transmission must read 0 closed and 1 in the clear part at full opening. Then take the first Hagey Hall door in `audit(ctx.city)` from `door-handling`, record its key, and confirm the service reports the same leaf angle as `read(key)`. Set W to .25 from one owner and .4 from another. Expect .25, then .4 after the first release, then .8 after both. Probe an unloaded address and expect `unknown`. Use `fault` for missing, damaged, late and rejected files. Each gives one log entry, a failed or building state, the old shader for the complete level and no uncaught error. At a synthetic opening with horizon 20°, sun heights of 19.5°, 20° and 20.5° must give visibility 0, .5 and 1.

4. Milestone 2, normal view. At V, 26 October, 13:00, the direction to the sun is (.0260, .5578, .8295) east, up and south. The ray from A to the window plane is 3.519 m long, so A is 3.519 × .7553 = 2.658 m from the plane. The ray crosses at 3.519 × .5578 = 1.963 m above the floor and 1.000 m along from centre. That is inside W, so A is lit. It is clear of the centre mullion, and the trace found no built-in geometry on the ray except the pane. The ray from B reaches 8.117 × .5578 = 4.528 m, above the 3.433 m head, so B is dark. In `layer('sun')`, A must read 3.0601 × .5578 × .8 / π = .4347 times the sun colour within 3%, and B exactly 0. If loose furniture shades A, read the nearest fully lit pixel within .15 m. Mullion shadows must join their own bars.

5. Milestone 2, normal view through the year. From V, repeat at the times below, with `settled()` after each. The far edge is the shadow of the head bar's lower edge, measured on the floor. That edge is 3.433 − .041 = 3.392 m above the floor. Follow it from the point of the window 1.000 m along from the centre at (23.220, 267.778), because the centre line itself lies in the mullion's shadow. Allow .05 m plus the penumbra. If furniture stands on the place, read the edge on the nearest clear floor along the same line.

   | Time | Window cosine | Head shadow, east and south | Depth from window | Patch area without frames |
   |---|---:|---|---:|---:|
   | 21 June 13:24 EDT | .3073 | (23.220, 266.541) | 1.109 m | 4.11 m² |
   | 26 October 13:00 EDT | .7553 | (23.062, 262.733) | 4.593 m | 17.03 m² |
   | 21 December 12:20 EST | .8254 | (23.209, 259.823) | 7.137 m | 26.46 m² |

   In V these edges fall near pixels (489, 249), (456, 314) and (320, 480). Then run a case at 14:00 on 26 October. The same head shadow must be at (24.653, 262.665), which is 1.59 m from its 13:00 place. Next start a case at 13:00:00, call `run()`, advance 60 s at normal speed and save a frame every .5 s. Static redraws must number 4 to 6, since 60/12 = 5. No edge may jump more than 1 pixel between saved frames.

6. Milestone 2, wide view. Stand outside Nuri Village at (344.996, −251.681), eye 9.929 m high, yaw .462, pitch .09, on 21 December at 12:20 EST. The clear front reaches 3.021 m above the floor, so the patch reaches 3.021 × 2.1008 = 6.346 m inside. The floor point (341.492, 8.340, −254.517) is 3 m inside and falls near pixel (255, 416). Its ray crosses the front at 3/2.1008 = 1.428 m, so it is lit where goods and frames do not block it, at 3.0000 × .3923 × .8 / π = .2997 times the sun colour. On 21 June at 13:24 its ray crosses at 3/.3265 = 9.188 m, so it is dark. The patch must be visible through the clear glass from outside in December.

7. Milestone 2, edge cases. At V, use `sky` Overcast, which gives cloud 1. The whole sun layer must be 0. In a second case use the cloud .5 fixture. A reads 2.2951 × .5578 × .8 / π = .3260 within 3%. On 21 June at 19:00 the cosine at W is −.6034, so W gives no light. Return to 13:00 on 26 October and stand a detached avatar at A facing the window. A point 1.0 m high on its centre line casts to A plus (−.0466, −1.4872), which is (23.082, 263.372). That floor point is lit without the avatar and at least 80% dark with it. The shadow blur there is .0093 × 1/.5578 = .017 m. Walk the avatar out and confirm the light returns on the next frame. Put a camera against a windowless inside wall of the level. The sun layer must be 0 along its whole base except where a ray from a recorded opening reaches it.

8. Milestone 2, reduced and full. Hold the clock and capture the finished frame with normal reduced drawing and with `full(true)` at V, at the wide view of check 2 and at Nuri in check 6, for the three dates of check 5. Use the same sun step and region position. The largest difference is 1/255 in each channel. Repeat for each while moving the camera 4.1 m sideways, which forces one region shift. The still patch on the floor must keep its edge within 1 pixel. Report the skipped casters. A test with no skipped caster does not prove the reduction.

9. Milestone 3, normal view. At V on 26 October at 13:00, use `probe` at .85 m above A and B with an upward normal. For W alone, numerical integration of the clear polygon gives F = .0767 at A and .0111 at B. In the closed test room holding only W without mullions, the baked values must match those two within .004. Then S is .6053 and .1810 and the sky layer is S × 1.3800 / π = .2659 and .0795 times the sky colour, within 5%. In the real level other windows add light and mullions remove some, so probe F at both points and require the drawn sky layer to equal the formula within 5%. A closed 12 by 8 by 3.5 m test room with W has a surface area of 332 m². Its B is .6 × (.8 × .7553 × 12.574) / 332 = .01373. The bounce light is B × D = .01373 × 3.0601 = .0420, which is .0134 times the sun colour after dividing by π.

10. Milestone 3, wide view. Stand in Dana Porter level 2 at (−22.71, 39.35), feet 6.788 m, yaw 1.54, pitch .14, on 26 October at 13:00, Clear then Overcast. K changes from 1.3800 to 1.9320, so a floor with F = .25 changes from .3661 to .5125 in the sky layer. Under Overcast the sun and bounce layers are 0. No straight edge may appear on the floor in the sky layer except at furniture contact. Light must fall smoothly away from the outer glass of the curtain wall, which shows that the exterior skin openings were included. At Nuri the old blue shop strip must be gone.

11. Milestone 3, edge cases. The test room with W removed and a `none` record must have F, H, sun and bounce equal to 0 and show its unbound lamp term plus the .012 floor. S must return 0, .2857, .5, .8333 and .9524 at F of 0, .02, .05, .25 and 1. Move a chair and the avatar from A to the far wall. Their sky light must match a floor probe at their feet within 5% for the same normal. Walk the avatar through the door of Nuri in 20 equal steps. No step may change its average brightness by more than 10% of the total difference between outside and inside. Compare a lamp map before and after removal of false daylight and list the changed lights. For resident sight, stand the player inside Nuri at (341.492, −254.517) and call the light function of `liveScene` there. It must equal clamp(red + S(F) × clamp((altitude + 6)/16)) within .01, using the new red value and the probe's F. At 13:00 the altitude part is 1. At 23:00 on 21 June it is 0, so the result is the red value alone. Record the old red value beside both results.

12. Milestone 4, normal view. At V on 21 June 2026, capture one case each at 20:30, 21:01, 21:27, 21:43 and 23:00 EDT. Hagey Hall is a bound room, so its lamp layer must be the same in all five within 1/255, while its sky layer falls in the ratio of K: .9246, .6800, .4703, .3799 and .1800. Then repeat in the unbound test room, at a floor patch where the adapter forces F = .25 and pool .4. The sky layer must be .2453, .1804, .1248, .1008 and .0477 times the sky colour, and the lamp layer .4262, .4778, .5220, .5411 and .5832 times the lamp tint, all within 3%. Sun is 0 at 21:27 and later. Start a case at 21:00, call `run()` and advance 120 s at normal speed. No frame may change the room's mean value by more than 1/255.

13. Milestone 4, wide view. In the E7 atrium put a fixed camera at (182.075, 7.695, −321.145), yaw .496, pitch −1.10, looking up at the roof lights. The player stands at (182.075, −321.145) with `level` 1 and pitch 0, because a player pose cannot look up beyond −.38. That point is on open floor inside `PSE` level 1, whose floor is at 6.045 m. The night light audit must list no bulb on a roof pane. On 21 June at 13:24 no direct sun may pass their north-facing panes. At 20:30 the direction to the sun is (−.8799, .0848, −.4676). With the outward direction (−.4762, −.8793) the cosine is .8302, so each pane passes 1.3591 × .8 × .8302 × 25.953 = 23.43 units before the horizon and neighbouring roof reduce it. Any resulting patch must be on an upper wall or roof face, not the atrium floor, because the sun is only 4.86° high. The pane factor is .92 at 13:24, .6301 at 20:30 and .1227 at 23:00.

14. Milestone 4, edge cases. No room lamp switch exists, so test lamps off in the test room at 23:00 on 21 June with the adapter forcing its lamp term to 0. The sky layer must be unchanged and the room still at or above the .012 floor. At V, which is bound, the lamp layer must be identical with this item on and off. Then, on a plain `?qa` page at V, call `walk.clockQA.pin` with 23:00 on 21 June, wait for `settled()`, and pin 13:00 on 26 October. A skip has no cloud cover. The first frame drawn after it must already show the final patch of check 4, with no old light blending out. Record that frame's time. Pin 21:43 on 21 June and compare with check 12. The difference must be at most 1/255.

15. Milestone 5, normal views and coverage. Run the coverage tool. It must print 346 public levels, 346 checked records, 346 daylight maps, 0 unknown and 0 stale checksums, then the count of `openings` and `none`. OPT 2 and CCGG 1 must be included. Every map has at most 62,000 pixels. Every `none` names its evidence. Every named roof candidate in Coverage has a decision. Capture one normal eye-level view in each of the 211 layouts at 13:00 on 26 October and list any view with sun on a surface that no recorded opening can reach. That list must be empty.

16. Milestone 5, wide view and performance. Use V, the check 10 view, the check 13 view and the check 6 view, which earlier work measured at up to 604 calls and 4,545,105 triangles for the whole frame. After `settled()`, measure 300 frames with the item on and 300 with it off, then a set that includes a static redraw, a region shift, 12 moving casters and an opening door. Added time must be at most 1 ms on the laptop and 2 ms on the phone at the 95th percentile. Item limits are 32 calls, 100,000 static triangles and 40 MiB on the laptop, and 16 calls, 50,000 and 16 MiB on the phone. The single uncapped frame after a clock skip is outside the triangle limit. Report its time and triangles separately. "Phone" here means the mobile profile run on Ralph, as no phone is available. Record the bound fragment samplers of the room material, which must be 16 or fewer. The whole-frame limits in Reduced detail and budget must also hold. If Nuri exceeds its phone triangle limit with this item off, report that as an existing failure and still require this item to stay inside its own share.

17. Milestone 5, edge cases. Enter and leave Hagey Hall 20 times while making every third file late, by moving the player beyond 55 m (its 42 m load distance plus 13 m) and back with `walk.go`. Then call `walk.things.stop()` and `walk.things.restart()`, which stop and restart every feature, since one feature cannot be restarted alone. Texture bytes must return to the first settled value, each late result is disposed of once, and no listener of this item remains after stop. Make this item's setup fail once with `fault('rejected')` and confirm the game still starts, with every level `failed` and the old shader in use. Run the context loss on a plain `?qa` page, because the capture harness stops with an error when the context is lost. Force the loss and restore at V, and require the check 4 values again after `settled()`. If the interior runtime is present, open the house at footprint 219956329, viewed from (435.05, −735.60), yaw −1.12, pitch .10. Its daylight must come from that item's openings and be ready before its room shows. If the runtime is absent, report this part as not available, never as passed. Compare reduced and full drawing again at the four views of check 16, with at most 1/255 difference in each channel.

## Out of scope

- The sun, moon, sky colours, cloud and outdoor shadows. Their own items supply them.
- Lamp fixtures, lamp switching schedules and light seen in windows from the street at night.
- New windows, new skylights or changes to building shape. Missing glass is reported to the building's owner.
- Blinds, curtains and their controls. This item only accepts their transmission.
- Exposure, bloom, visible light shafts, dust, caustics and rainbow effects.
- Mirror-like reflections of the sun from floors or neighbouring glass.
- Heat, plant growth, fading of materials and resident seat choice. They may read the service.
- Moonlight patches indoors.
