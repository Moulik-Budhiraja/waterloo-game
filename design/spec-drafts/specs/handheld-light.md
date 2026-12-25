# Phone torch and flashlights at night

## Summary

The player can turn on the light on the back of the phone, or carry a flashlight, and the light falls where they aim. The phone gives a wide, weak pool that shows about 5 m of path. The flashlight gives a narrow beam that reaches 30 m, costs money and runs on two AA cells. Both work on unlit paths such as the Laurel Trail and the stone-dust path in Waterloo Park, and in a dark building, because neither uses building power. A lit lamp also shows where the player is: people in line with it notice it from up to 200 m away at night, and a beam in the face at close range makes them shield their eyes. The lamps draw through the built light system in `src/things/night-light-rendering/`, so walls, floors, doors and window panes stop or pass the beam by its existing rules. That system has no entry for a hand lamp today; Milestone 1 adds one.

## References

Web pages were read on 24 December 2026. An entry marked "search extract" was seen only as the text a search returned, because the page itself refused the request or was not opened. No video was played or timed for this spec.

| Source | What it shows | What to take |
|---|---|---|
| [Dead by Daylight flashlight clip](https://tenor.com/view/dead-by-daylight-dbd-flashlight-save-meg-gif-1547139331596948209), 22 June 2023, 111 frames at 10 fps | Counts recorded in `held-item-use`: arm goes back at frame 21 (2.10 s), light appears at frame 23 (2.30 s), cone is trained at frame 25 (2.50 s), last lit wall is frame 37 (3.70 s), dark at frame 38 (3.80 s), camera is back behind the body at frame 40 (4.00 s) | Light 0.20 s after the arm starts and trained at 0.40 s. These counts are quoted from that spec and were not repeated here |
| [Cfx forum on GTA V's weapon flashlight](https://forum.cfx.re/t/free-persistent-weapon-flashlight/5190032), 3 December 2023 | By default the light "only stays on while aiming" | Do the opposite: a lamp switched on stays on while walking |
| [GTAForums, flashlight controls](https://gtaforums.com/topic/785896-turn-on-flashlight-on/), undated, search extract | The GTA V light is a toggle used while aiming | One press toggles; no hold is needed |
| [GameFAQs, The Last of Us Part II](https://gamefaqs.gamespot.com/boards/202466-the-last-of-us-part-ii/78811379), undated, search extract | Players report that human enemies notice the flashlight | A lamp gives the player away to people |
| [PwrDown, Red Dead Redemption 2 lantern](https://www.pwrdown.com/gaming/red-dead-redemption-2-how-to-use-the-lantern/), undated, search extract | The lantern is a hand item chosen from the item wheel | The flashlight is an ordinary held item |
| [Safariland guide to ANSI/PLATO FL 1](https://inside.safariland.com/blog/ansi-plato-fl%E2%80%911-standard-guide-to-flashlight-performance/), 2026 | Beam distance is where light falls to 0.25 lux; run time ends at 10% output | Peak candela and distance are linked by distance = 2√cd |
| [Mini Maglite LED 2AA](https://maglite.com/products/mini-maglite-led-2aa-flashlight), undated product page | 127 lm, 6,093 cd, 156 m, 11 h on high, 167.8 mm long, 18 mm barrel, 25.4 mm head, 117.75 g with cells, knurled aluminium | Proportions, finish and the reference photograph for the model |
| [Olight, phone and flashlight compared](https://www.olight.com/blog/phone-flashlight-vs-real-flashlight), undated, search extract | Phone lights are about 30 to 60 lm, wide and unfocused | The phone has a wide pool and short reach |
| [Moses Springer Park lighting, Engage WR](https://www.engagewr.ca/moses-springer-park-lighting), 2026 project | The city is adding poles along one part of the Laurel Trail in fall 2026 | Other parts of the trail are treated as unlit; this is inferred |
| [CBC on Waterloo Park trails](https://www.cbc.ca/news/canada/kitchener-waterloo/waterloo-park-glowing-trail-destination-diane-freeman-1.4008846), about 2017, search extract | Trails in the park were unlit then | Keep the side paths dark |
| [BEGA, Waterloo Park](https://www.bega-us.com/projects/waterloo-park), project reopened 2023, search extract | The central promenade now has lights | Do not test on the promenade |
| [Laurel Creek Conservation Area](https://www.grandriver.ca/outdoor-recreation/conservation-areas/laurel-creek/), undated, search extract | Closed after sunset | Tests use the public trail |
| [Illuminance, Wikipedia](https://en.wikipedia.org/wiki/Illuminance), undated | A magnitude 0 star gives 2.54×10⁻⁶ lux | Venus at magnitude −4.6 gives about 1.76×10⁻⁴ lux, a scale for the sighting threshold |
| [Home Hardware flashlights](https://www.homehardware.ca/en/flashlights/c/7674) and [Home Depot Canada flashlights](https://www.homedepot.ca/en/home/categories/tools/hand-tools/flashlights.html), undated, search extracts | A twist-focus light at $29.99 and a Mini Maglite 2AA at $34.76 | Comparable prices; the game sells a plainer light for less |

**Intervals still to count.** Someone who can play video should count two things at 30 fps or more: arm start to light in a third-person game with a hand-carried flashlight, and how far the beam trails a fast turn. Until then the first uses the recorded counts above and the second is chosen.

## Player experience

It is 23:00 and the player turns off the street onto the Laurel Trail. The path ahead is dark. With the phone in hand, they click once. The arm comes up, and 0.20 seconds later a soft white pool opens on the path. Moving the mouse moves the pool, with a slight lag that gives the arm weight. They can walk, run and turn as usual, and a second click puts the light out.

A flashlight bought at the hardware store feels different. Its switch clicks. Its centre is much brighter and picks out a tree or a sign 25 m away, with a faint wide spill that keeps the near ground visible. After more than six hours of game time it dims, which is the cue to change its cells.

The lamp has a cost. Someone 150 m along the trail turns their head towards the light. Someone 5 m away who gets the beam in the eyes raises a forearm and looks aside, and for a moment cannot make out the face behind it. Switching off, or pointing the lamp away from them, stops both effects.

Indoors, in a building with no power, the lamp shows desks, doors and stairs one pool at a time. Through a window pane the beam carries on at reduced strength. It never comes through a wall or a closed door.

No meter appears on screen. The player reads everything from the light, the click, the dimming and the way people react.

## Behaviour and numbers

### The two lamps

Each lamp is one main spot and one wide, weak spill spot, both sent as moving rows to `night-light-rendering`. Angles are half-angles from the beam axis.

| Lamp and row | Peak | Inner / outer | Range | Colour | Source |
|---|---:|---:|---:|---:|---|
| Phone main | 40 cd | 10.31° / 18.33° | 8 m | 5,000 K | `held-item-use`, 0.18 and 0.32 rad |
| Phone spill | 8 cd | 25° / 60° | 5 m | 5,000 K | Chosen: a phone light has no lens, so the feet and nearby walls should show |
| Flashlight main | 700 cd | 8° / 14° | 30 m | 5,000 K | `electronics-bench` |
| Flashlight spill | 20 cd | 20° / 45° | 10 m | 5,000 K | Chosen: a reflector lamp throws light around its hot spot |

The real reference light peaks at 6,093 cd. The game keeps 700 cd because the crafted flashlight and the security guard's lamp already use it, and because the night exposure is set for street lamps of similar strength. All three must match.

Illuminance on a surface follows the built rule: `cd × taper × max(0, 1 − (d/range)^4) / max(d², 0.25)`, times the cosine of the angle of incidence. The taper is `t²(3 − 2t)` with `t = (outer − angle)/(outer − inner)` held between 0 and 1. At the extremes, a surface 0.10 m away is treated as 0.50 m, so the flashlight gives at most 2,800 lux from its main row. At 30 m it gives 0.

| Distance on axis | Flashlight, both rows | Phone, both rows |
|---:|---:|---:|
| 3 m | 79.97 lux | 5.13 lux |
| 4 m | 44.95 lux | 2.64 lux |
| 8 m | 11.07 lux | 0 lux |
| 13 m | 4.00 lux | 0 lux |
| 30 m | 0 lux | 0 lux |

Only the flashlight main row and the phone main row draw a halo. The spill rows have `halo: false`, so one lamp never shows two halos. The built halo of a spot is 3 to 48 pixels wide and is drawn from every side, even from behind the lamp.

### Switching

A lamp is worked by primary use: left click, or the touch `#primary` button. `held-item-use` owns the button; this item supplies the `flashlight` family and the lamp behaviour behind its phone torch.

| Moment | Dark to lit | Lit to dark |
|---|---|---|
| Press | The action starts and the arm moves towards the aiming pose | The arm starts to lower |
| Contact | Light on at 0.20 s | Light off at 0.10 s |
| Settled | 0.40 s | 0.30 s |
| Hold | Nothing more happens; there is no hold action | The same |
| Release | Allows the next press; it does not switch the light | The same |
| Press during the action | Ignored; zero uses are buffered | The same |
| Cancel before contact (stow, fall, car entry) | The lamp stays dark and the arm returns in 0.20 s | The lamp takes the off state that the cause requires |
| Cancel after contact | The lamp keeps its new state unless the cause turns it off | The same |
| Failure (flat, unavailable or no cells) | The arm rises and returns by 0.40 s, and the lamp stays dark | Turning off cannot fail |

These times come from `held-item-use`. The switch, aim, sighting and dazzle timers all count play time, the frame's `dt`, which `src/main.ts` caps at 0.084 s. Only battery and cell charge use the game clock, because a pinned test clock stands still. The 0.20 s cancel return is chosen, to match the shortest action half. There is no contact or miss with a target, because switching a lamp has none.

The phone torch is silent. The flashlight clicks at contact in both directions, once each, at 0.25 gain from the lamp's position, audible to 6 m. Gain and distance are chosen so the click is clear to the player and lost in a street. The click is reported as a sound to `noise-and-visibility-profile` when that exists.

A phone look and a lit phone torch cannot run together. While the torch is lit, `phone-in-hand` suppresses its look requests, and P only keeps the handset in hand. That item is not built, so until it is, opening the phone's screen turns the torch off (chosen; the carrier itself allows both modes at once).

### Aim

The beam goes from the lens to the point the player is looking at.

1. Cast a ray from the camera through the centre of the screen, at most 30 m, and take the first hit, ignoring the player and passing through clear window panes, as `aim-mode` does for a torch. With no hit, take the point at 30 m. Do this inside `read()` (see Interfaces), which runs after the camera has moved. A feature's own `update` can see the camera of the frame before.
2. If that point is under 2 m from the lens, use the point 2 m along the camera ray instead. This is chosen, to stop the beam swinging sideways when something crosses close to the camera.
3. Point the wanted axis from the lens to that point.
4. Move the real axis towards the wanted axis with a time constant of 0.06 s, never faster than 6 rad/s. Both are chosen for a slight feeling of weight. Use `1 − exp(−dt/0.06)`, so frame rate does not change the path.

After a 0.35 rad turn the remaining error is 0.0474 rad at 0.12 s and 0.0024 rad at 0.30 s. The speed limit binds only above 0.36 rad of error, since 0.36/0.06 = 6 rad/s.

The arm reaches 70° to either side of the body's heading, a chosen shoulder limit. Past that the lamp stays at 70°. If the player stands still and the view stays past 70° for 0.25 s, the body turns at 3.5 rad/s until the view is within 35°. Both numbers are chosen so that small looks do not shuffle the feet. The body is not turned while seated, while another action owns it, or while walking, because walking already turns it.

The lens rests 1.15 m above the feet, 0.395 m ahead and 0.24 m to the holding side. This chosen position is 0.462 m from the body's axis, outside the 0.21 m cylinder that the light system uses for a person's shadow. At the 70° limit the beam passes 0.453 m from the axis, so the player never blocks their own lamp. A left-handed hold mirrors the side.

Hand sway is 0.8° while walking and 2.0° while running, following the step cycle, and 0° when standing or with reduced motion on. These are chosen to be visible on a wall 5 m away, 0.07 m and 0.17 m, without causing discomfort.

`aim-mode` has a spec but no code. When it is built, holding the right mouse button uses its torch camera (2.20 m back, 0.48 m to the side, a 50° view outdoors and 56° indoors) and its body turning, and rule 3 takes its aim point. Its check wants the beam within 0.01 rad 15 ticks after a 90° turn made over 60 ticks; this lag leaves 1.57 × 0.06 × e^(−4.17) = 0.0015 rad. Until then the ordinary chase camera is the aim. A lit lamp never needs the right button.

### Walls, glass and bodies

Each update, sweep a sphere of 0.04 m radius from the middle of the chest to the lens. If it hits, pull the lamp back to 0.03 m before the hit, but no closer than 0.23 m to the body's axis. If it is still blocked there, disable the lamp's rows for that frame and keep the lamp's state as on. Light therefore never starts on the far side of a wall. The 0.04 m radius is chosen to cover the 17 mm lamp radius and the fingers.

Past the lens the built rules apply, and they are not the same for the picture and for a calculated value.

| In the way | Picture (GPU) | `service.at` and `trace` (CPU) |
|---|---|---|
| Clear window pane | 0.8 for each pane crossed | The same |
| Wall, floor, closed door | 0 | 0 |
| Closed glass door | 0 | 0 |
| Open door | Passes through the opening | The same |
| Furniture | Does not block | Blocks |
| Hill or bank | Does not block | Blocks |
| Person | Blocks | Blocks, for the player and `ctx.people.selected` only |

`photometry.ts` also lists 0.5 for tinted glass and 0.6 for leaves, but nothing in the live scene produces either, so trees do not dim the beam. A closed glass door blocks because `occlusion.ts` treats every closed door as solid. This item keeps that rule. Because the picture ignores furniture and hills, a pool can show on a wall behind a desk where the calculated value is 0. Judge pictures only at the first surface the beam meets.

### Power

**Phone.** The torch calls `activity('torch', true)` in `src/things/phone-network-and-numbers/carrier.ts`. That call returns nothing, and when the phone is flat, stopped or busy it does nothing without saying so. So ask first with `can({actor: 'player', device: status().id, channel: 'local', event: 'torch'})`. Only `'ok'` may light the lamp; `'flat'` and any other answer are the refusal reasons. "Busy" is true only while the phone is notifying its listeners, so never switch the torch from inside a phone listener. Ask again at contact, and light the rows only then.

A phone with the torch or the screen on draws 4 units per game millisecond against 1 on standby, from 172,800,000 units. The torch and screen together also draw 4, not 8. A full phone therefore lasts 12 h lit and 48 h on standby. On a power source it gains 48 units per millisecond and a lit torch costs nothing. Subscribe to the phone and turn the light off in the same update as the flat event, a shutdown or a change of device. The carrier clears its modes in all three cases and never saves them.

**Flashlight.** It takes two AA cells of 2,000 mAh each and draws 300 mA, so full cells last 2,000/300 × 3,600 = 24,000 s of game-clock time. Output is `min(1, c/0.10)`, where c is the charge fraction. This is `electronics-bench`'s rule.

| Lit time | Charge | Main row |
|---:|---:|---:|
| 0 s | 1.00 | 700 cd |
| 21,600 s | 0.10 | 700 cd |
| 22,800 s | 0.05 | 350 cd |
| 24,000 s | 0 | 0 cd |

The spill dims by the same factor. Charge is worked out from elapsed game time, so waiting, sleeping or leaving the area gives the same result as watching it. Cells are ordinary units moved with Inventory `move` into the `cells` slot. A flashlight with one cell, no cells or flat cells clicks and stays dark. The switch still moves, so a lamp left "on" lights when good cells go in.

**Buildings.** Neither lamp reads the building's supply. When `power-outages` turns off the lights, a lit lamp does not change.

### Being seen

**Close by.** Perception shows a `motion` point at up to `4 + 36 × W` m, where W is its weather factor: 40 m in clear air, 31 m in rain or snow and 22 m in fog. When `noise-and-visibility-profile` is built, register one `beacon` with it while a lamp is lit: detail `motion`, V 1, L 1, at the lens. It shows that a light is there. It does not make the player's face or clothes any easier to recognise.

Until that item is built, do not submit the point with perception's `begin` or `emit`. Both write an account into each resident's memory, and this item must leave none. Instead, the light sighting below starts at 0 m and covers the near range too. No change to perception's `Point` is needed.

**Far away.** Nothing in perception reaches past 40 m, so this item runs its own light sighting out to 200 m. It starts at 0 m today, and at `4 + 36 × W` m once the beacon exists, so that no gap opens in bad weather. The light reaching an observer's eye is `E = I(θ) × W × T / d²`.

- `I(θ)` is the main and spill peak after their tapers, times the lamp's level, plus 2 cd for the visible lens. It is 0 more than 90° from the axis. The 2 cd is chosen because a lit lens can be seen from the side. The game range limit is not applied, since real light carries on beyond the distance at which it is useful.
- `W` is perception's weather factor: 0.5 in fog, 0.75 in rain or snow, 1 otherwise.
- `T` is the transmission along the line from the lens to the eye, from the night-light `trace`. That function is private today; see Interfaces.
- The observer sees the lamp when E is at least `0.002 × (1 + A/0.05)` lux. A is the ambient light at their eye in lux, without this item's own rows. It is 20 × the 0 to 1 light value, so it never exceeds 20 lux, however bright the place is. Do not use `environment.at(p).light` for it directly: that value already contains the lamp, so a beam in the eyes would raise its own threshold. The 0.002 lux is chosen: it is about 11 times Venus at its brightest, so it is obvious to someone not looking for it.

The 200 m cap is chosen to bound the cost, and because the lens glow is only a few pixels wide there.

| Case, all in clear air unless stated | I | Range by formula | Range used |
|---|---:|---:|---:|
| Flashlight, on axis, dark | 722 cd | 601 m | 200 m |
| Flashlight, 20° off axis, dark | 22 cd | 104.9 m | 104.9 m |
| Either, 70° off axis, dark | 2 cd | 31.6 m | 31.6 m, or 40 m with the beacon |
| Phone, on axis, dark | 50 cd | 158.1 m | 158.1 m |
| Phone, 20° off axis, dark | 10 cd | 70.7 m | 70.7 m |
| Phone, on axis, dark, fog | 50 cd | 111.8 m | 111.8 m |
| Flashlight, on axis, 5 lux street | 722 cd | 59.8 m | 59.8 m |
| Phone, on axis, 5 lux street | 50 cd | 15.7 m | 15.7 m, or 40 m with the beacon |
| Flashlight, on axis, 20 lux | 722 cd | 30.0 m | 30.0 m, or 40 m with the beacon |

When A at the player is 20 lux, its highest possible value, the pass is skipped once the beacon exists. Without the beacon it still runs, but only out to 30.0 m.

The pass runs 4 times a second. It takes the 24 nearest people in its range who are awake, not blind and have the lens within perception's 55° horizontal and 45° vertical half-view. It spends at most 8 traces a frame and carries the rest over.

**Who can be found.** Perception's population reader is private (`setPopulation`), and `probe` with a string ID rebuilds the whole population for each call. `noise-and-visibility-profile` asks for a read-only `poses(sample, time)` around perception's private `capture`. Whichever item is built first adds it, and there must be only one. `capture` gathers people in a square of at least 40 m on each side of each sample point, so give it a 5 × 5 grid of points 80 m apart, centred on the lens, to cover 200 m in every direction. Refresh this list once a second and test only the poses in it. The cost of that call over a whole district has never been measured. The builder must time it at LAUREL and on King Street before anything else in Milestone 3. If it takes more than 2 ms (chosen, an eighth of a 16.7 ms frame), refresh every 3 s instead and spread the points over 25 frames.

People are drawn only to about 107 m on desktop and 78 m at touch settings, and at most 43 or 26 at once. Someone farther away can sight the lamp, and the event is sent, but there is no body whose head can turn. An observer who has seen the lamp for 1.0 s in total has sighted it, and loses it after 3 s without a view. A drawn, standing person who is free then turns their head to the lamp for 1.2 s, once per sighting. Use `playLayer` with the head mask and kind `gaze` from `src/things/character-animation/layers.ts`. If it answers `occupied`, skip the glance. These counts and times are chosen: a glance should look deliberate, and repeated staring would look mechanical.

A sighting publishes the lamp's place and time and nothing about who holds it. This item makes nobody walk over, call the police or remember the player.

### Dazzle

A person is dazzled when the lamp's direct light at their eye is at least `5 + A` lux and the lens is within 60° of where they face. A is the same own-lamp-free ambient light as above, 0 to 20 lux. In the dark that means within 11.69 m of a flashlight or 3.04 m of a phone, on axis. In any place at 20 lux or brighter the threshold is 25 lux, so the distances are 5.36 m and 1.38 m. When this item's row is the only light, the threshold stays 5 lux however strong the beam is. The 5 lux is chosen, so that a phone dazzles across a table and a flashlight across a road.

| Time | What the dazzled person does |
|---:|---|
| 0 s | The light passes the threshold |
| 0.15 s | The forearm starts up and the head starts to turn 35° away |
| 0.45 s | The forearm shields the eyes |
| 1.0 s after the light ends | The arm comes down and the head returns |
| 2.0 s after the light ends | Their eyes have recovered |

From 0 s until recovery they cannot read faces, printing or licence plates within 25° of the lamp. They still notice movement. In perception, recognising a person means seeing a point whose role is `face`, which needs light on that face and a distance under 10 m. In full darkness the holder's face has no light on it, so nobody could recognise it even before the dazzle. Nobody is pushed, hurt or stopped, on either side. The arm and head use `playLayer` with the arm and head masks and kind `gesture`. If both hands are full or another action owns the arms, only the head turns, and if the body is `controlled` neither moves. The times and angles are chosen from how a person ordinarily flinches, and need checking in the game.

## States and edge cases

| Event | Phone torch | Flashlight |
|---|---|---|
| Put away, after the stow finishes | Off | Off, with a click |
| Refused stow | Unchanged | Unchanged |
| Change to another held item | Off when the stow part finishes | The same |
| Dropped by a fall or knock | Off, as the phone's owner drops it | Stays lit where it lands |
| Set down with the ordinary put-down | Off | Stays lit; E switches it, holding E for 0.40 s picks it up |
| Enter or leave a building on foot | Unchanged | Unchanged |
| Sit down | Unchanged; the 70° limit still applies | The same |
| Enter a vehicle, swim or climb | Off | Off |
| Map travel | Off | In hand: off. Placed: stays where it is |
| Save and reload | Off | Returns with its switch, cells, charge and place. In hand it returns off |
| Phone shut down or swapped | Off | Not affected |
| Game paused | Frozen, with no drain | The same |
| Rain or snow | Works | Works; the reference light is rated for splashes |

**Many lamps.** One lamp in hand uses 2 rows. At most 3 dropped or placed lamps are lit, and these use the main row only, so the most this item sends is 2 + 3 = 5 rows. Lighting a fourth placed lamp hides the light of the one farthest from the player. That lamp keeps its switch and its drain, and lights again when a slot is free.

**Late answers.** If `can` stops answering `ok` between the press and contact, the light never comes on. If a stow finishes in the same frame as contact, the stow wins and the lamp is off.

**A bad row.** One invalid row currently ends `refresh` early, before `host.motion`. Every moving light in the city then stays frozen at its last position until the bad row goes away. The new entry checks each owner's rows alone and drops only that owner's, with one console warning per owner. A `read()` that throws is treated the same way.

**Startup and stopping.** A feature that fails in `setup` stops every feature and the map, so this item must not throw there. Without a renderer, `night-light-rendering` starts without providing a service. In that case, and while the graphics context is lost, keep the switch, charge and events working and send no rows. On stop, release `beams`, turn the phone torch off, remove listeners, readers and poses, and leave placed flashlights in the save. The host can only stop all features together (`walk.things.stop()`).

**Unloaded people.** Sightings and dazzle are not saved. A person removed from the scene loses both.

**Two observers in line.** A drawn person blocks the beam, so someone directly behind another does not see it. The nearer one does. A simulated person who is not drawn blocks nothing, because the light trace knows only the player and `ctx.people.selected`. Perception itself lets people see past each other.

**Daylight.** Both lamps switch and drain by day. The pool is faint in shade and invisible in sun, with no special rule.

**Accessibility.** Reduced motion removes sway. Dazzle never whitens the player's own screen. A lamp never flickers or strobes, and fast clicking is limited by the 0.40 s and 0.30 s actions to at most 1/0.70 = 1.43 cycles a second.

## Interfaces

### What exists and what does not

`night-light-rendering`, `perception`, `inventory-and-ownership`, `held-props-and-grips`, `character-animation`, `economy` and the phone's battery are built. `held-item-use`, `aim-mode`, `noise-and-visibility-profile`, `electronics-bench`, `night-and-shift-workers`, `place-and-drop`, `pick-up-and-hold` and `shop-stock-and-assortment` are specs only. `power-outages` and `phone-settings-and-quick-controls` have only wishlist entries, so their use here follows those entries. No hardware or variety store counter exists in the code. None of the unbuilt items may be listed in `requires`, because a missing ID stops the map from loading.

| Item | Used for | Fallback until it is built |
|---|---|---|
| `held-item-use` | Button, equip, stow, families, events | Build this item after it. If it is missing, only `walk.torchQA.equip` can put a lamp in hand; do not add a player key |
| `aim-mode` | Right-button camera, body turning, aim point | The aim rules above |
| `noise-and-visibility-profile` | `beacon`, `poses(sample, time)` | The light sighting starts at 0 m; this item adds `poses` |
| `place-and-drop`, `pick-up-and-hold` | Putting down and picking up | Built loose items cover only the phone, the pack and dropped food (`held-props-and-grips/loose.ts`). Milestone 2 adds the flashlight there: E picks up or switches, and `torchQA.place()` and a fall put it down |
| `shop-stock-and-assortment` and the store interiors | Shelves and counters | A test seller through Economy; no counter in the world |
| `phone-settings-and-quick-controls` | A torch button | None; `toggle('phone')` waits for it |
| `electronics-bench` | The crafted flashlight, cell rules, up to 8 gadget lamps | Implement the same cell rules here for the shop flashlight |
| `night-and-shift-workers` | Guard lamps through `beams` | Nothing is needed |
| `power-outages` | Dark buildings | Checks darken a room with `torchQA.dark` |

### Changes to existing code

- **`src/things/night-light-rendering/live.ts`.** Add `beams(owner, read)`, which returns a release function. `read()` returns that owner's rows for this frame. Append them before `const unique = new Map(...)` and check each owner separately. `night-and-shift-workers` asks for the same function; whichever is built first adds it, and there must be only one. `electronics-bench`'s `motion` should wrap it. Keep `source`, `blockers`, `host.motion` and the existing row makers unchanged. Never use the static `patch` call for a moving lamp. Rows are merged by `key` and the last one wins, so refuse a key that another owner is using.
- **`src/things/night-light-rendering/index.ts` and `thing.ts`.** The result of `collect` in `live.ts` is private to `thing.ts`, and the public `NightLights` service is a frozen object with only `register`, `current`, `at`, `query` and `subscribe`. Add three functions to it: `beams(owner, read)`, `trace(a, b)`, which returns the layers between two points, and `ambient(p, owner)`, which returns the 0 to 1 light value without that owner's rows. `at` returns one sum for all lights, so it cannot answer the last question. `ambient` must give the same result as `environment.at(p).light` in every other way, including daylight, the room lightmap and a pinned test value, and must not leave its answer in the environment's cache. Stored moving rows all have the owner `motion`, so tell them apart by `key`.
- **`src/things/perception/senses.ts`.** Add an optional field to `Pose`, `glare: {x, y, z, angle}`. In `resolve`, a point with role `face`, or with a role for printing or a plate if one exists by then, is not visible when it lies within that angle of the direction from the eye to the lamp.
- **`src/things/perception/index.ts` and `actions.ts`.** Add a `dazzled(id)` reader that supplies `glare`. Apply it in `capture`, in `probe` for a string ID, which reads poses without `capture`, and in the private `pose(r)` of `actions.ts`, so passive senses and action witnesses agree. `pose(r)` has a numeric city ID, so turn it into a resident ID with `residents.resolve('city', id)`. Without a registered reader the result is identical to today's. Add `poses` as described above if it does not exist.
- **`src/things/phone-network-and-numbers/thing.ts`.** Add `charge(units)` to the `?qa` controls. There is no way to set the battery today.
- **`src/main.ts`.** Add the `torchQA` getter to the `walk` object. Do not change existing getters.

Moving rows are compared as objects, and any new object publishes a change and invalidates the environment. Return the same row objects from `read()` while nothing has moved. A lamp that does move does this every frame. Nobody has measured that cost, so measure it first in Milestone 1.

Nothing is deleted. Rerun `tests/night-light-rendering.test.mjs`, `tests/environment-state.test.mjs`, `tests/inventory-and-ownership.test.mjs`, `src/things/phone-network-and-numbers/carrier.test.mjs`, `src/things/economy/commerce.test.mjs`, `tools/things/night-light-rendering/check.mjs` and `tools/things/perception/check.mjs`. `npm test` runs only the files in `tests/`. With no lamp lit their results must not change.

Every row carries `inferred: true`, `gate: 'owner'`, a stable `key` such as `handheld-light/player/main`, the building level as an integer, and an evidence entry naming this spec.

### What this item provides

- `state()`: which lamp is in hand, whether it is lit, its level from 0 to 1 and any reason it cannot light.
- `toggle('phone')`: for `phone-settings-and-quick-controls`. It gives the same result as a click and is refused for the same reasons. Any other kind throws a `RangeError`. If the phone is not in hand, the refusal is `not-held`.
- `lamps()`: each lit lamp's position, axis, level and kind, including placed lamps.
- `subscribe(fn)`: events `lit`, `dark`, `refused`, `flat`, `sighted`, `lost`, `dazzled` and `recovered`. `police-response`, `gaze-and-attention` and relationship items may react to these. This item does not. A listener that throws is reported once and does not stop the others.
- The shared flashlight definition, model and switch action, for guards and for the crafted flashlight. When this is ready, `night-and-shift-workers` drops its interim model.
- `registerCapture('handheld-light', …)` with the ready name `ready`, delivered by Milestone 1, and `registerCost`, which needs at least one case and a whole-number peak of 1 or more.

### The item and where it comes from

The flashlight is an Inventory definition 160 × 34 × 34 mm and 152 g with cells (106 g plus 46 g). It uses one hand, has a `cells` bin for two AA units, and fits a pocket of 170 × 100 × 35 mm and 500 g. A pocket holds two units at most, and the phone already takes a place in the second one. The flashlight needs its own profile and hold pose in `held-props-and-grips`, because the built `camera` pose belongs to the phone's profiles only. Size and mass come from `night-and-shift-workers` and `electronics-bench`.

| Source | Price | Basis |
|---|---:|---|
| Hardware store | 1,499 cents | `shop-stock-and-assortment`, line 122 |
| Variety store | 599 cents | `shop-stock-and-assortment`, line 168 |
| Four AA cells, where flashlights are sold | 399 cents | `shop-stock-and-assortment`, line 168 |
| Crafted at a bench | Parts only | `electronics-bench` |

Enter the prices through Economy `registerPrices`. In its rows (`src/things/economy/prices.ts`), `comparable` and `basis` are both text: `comparable` names the retail product compared, and `basis` explains the difference and names the two retail pages in References. Quotes from such rows are marked `estimated`. With 13% tax the totals are 1,499 + 195 = 1,694, 599 + 78 = 677 and 399 + 52 = 451 cents. A shop flashlight comes with two full cells. This is chosen, so that it works when bought. The phone torch needs no purchase, so the player always has a light if the phone has charge.

### Test controls

None of these controls exists today. The milestone that first needs each one delivers it. `walk.torchQA` provides `equip(kind)`, `press()`, `release()`, `aim(point | null)`, `charge(fraction)`, `place()`, `observer(id, feet, yaw, body)`, `dark(room, on)`, `cast(point, normal)`, `state()`, `sightings()`, `rows()` and `cost()`.

- `aim(point)` replaces only the camera hit in rule 1; lag, limits and obstacles still apply.
- `observer` registers a pose with perception's `track(id, reader)`, which replaces any population row with the same ID. With `body` true it also makes a visible standing body the way `held-props-and-grips/qa.ts` does, with `crowd.createBody`, and adds it to the people that the light trace and the picture treat as blockers. `residentQA.pin` cannot do this: it only freezes the game. Observers are not saved.
- `cast` returns the calculated light from this item's rows only, the distance, the angle and the layers crossed.
- `dark(room, on)` has two cases. A room with converted fixtures gets explicit rows from a separate test owner, with the same keys and `enabled: false`, which override the inferred ones. Any other room is lit by a baked lightmap that no night-light control can switch, so swap that room's `ctx.gfx.lights.maps` sampler for a black texture and restore it after. The existing `switches` field reaches only outdoor fixtures, and `isolate` would remove the torch as well.

Controls exist only on localhost with `?qa` and the `__take` test flag, as for the other QA objects.

## Coverage

The lamps are not tied to places. They work wherever the player can hold an item and wherever `night-light-rendering` lights a surface: streets, paths, yards, forest and every enterable room.

| Kind of place | What it tests | Test place |
|---|---|---|
| Unlit park path | Beam on sloping ground, dark surroundings | TRAIL, the stone-dust path in Waterloo Park. The nearest recorded lamp is about 216 m away |
| Unlit long trail | Clear sight lines to 220 m | LAUREL, on the Laurel Trail. The nearest recorded lamp is about 365 m away and no building is within 421 m |
| Dark public room | Walls, furniture, windows | ROOM, Dana Porter Library level 2 |
| Dark small room | Close walls and doors | Generated houses picked by the final sweep |
| Lit street | The lamp adds little | King Street in the final sweep |

"Unlit" is worked out from the game's own lamp data. It is inferred, not surveyed. The Laurel Creek Conservation Area uses the same rules, but it closes at sunset, so checks stay on the public trail.

The final milestone sweeps 60 outdoor points and 40 rooms, chosen with seed 12345. The outdoor points are 20 on unlit paths, 20 on streets and 20 under trees. The rooms are 20 public and 20 in homes. This count is chosen so that each group has 20 members.

## Art direction

**Flashlight.** A plain two-cell metal light, 160 mm long, with a 34 mm head, a slimmer knurled barrel and a tail switch. Match the proportions and finish of the Mini Maglite product photograph, without its name or logo. The body is matte black, with bare metal showing at the head's edge and around the switch. The front has a clear lens over a small silver reflector. The lens glows when lit, and the reflector shows when it is dark. The two cells are plain alkaline cells with an invented label.

| Asset | Triangles, full / simple | Draw calls per lamp | Texture |
|---|---:|---:|---|
| Flashlight | 600 / 60 | 1 | One 512 × 512 set of three KTX2 maps, 1.05 MB in total with mipmaps at 8 bits per pixel |
| AA cell | 80 / 16 | 1, drawn only when loose | Shares the flashlight set |
| Phone light | 2 | 0, part of the phone's draw | None |

The worst case is 4 guard lamps, 1 in hand and 3 placed: 8 × 600 = 4,800 triangles and 8 draw calls, or 1 when instanced. The texture is loaded once.

Change to the simple model only when its outline error is under 0.25 rendered pixels. An eight-sided barrel of 17 mm radius is wrong by at most 17 × (1 − cos 22.5°) = 1.29 mm. With the 56° camera that is 0.25 px at 2.63 m on an image 540 pixels high, and at 5.26 m on one 1,080 pixels high. Use the real render height, not a fixed distance.

**Light.** The pool is close to neutral white with a soft edge. There is no visible cone in clear air, and this item adds none in fog.

**Poses.** The phone uses Grips' existing `camera` pose. The flashlight is held between waist and chest height, thumb on the switch, elbow bent. The shielding pose raises one forearm across the brow. The poses must work for every body shape, with the hand within 5 mm of the grip and no fingers through the barrel.

Blender scripts go in `tools/things/handheld-light/`, exported GLB and KTX2 files in `public/assets/things/handheld-light/`, and code in `src/things/handheld-light/`. Ralph builds the assets by script. Every model and texture is original.

## Milestones

```json
[
  {"title":"Light the way with the phone torch","goal":"Add the beams entry to night-light-rendering, the phone's two rows, the switch times, aim with lag, arm limits and wall handling, battery drain and the torchQA controls, so a click lights an unlit path or a dark room where the player looks."},
  {"title":"Carry, switch and run down a flashlight","goal":"Add the flashlight and cell models, the inventory definition, its two rows, click, drain, dimming and cell changes, and dropping, setting down, picking up and saving a lit flashlight, with at most three placed lamps lit."},
  {"title":"Be seen from far away and dazzle people nearby","goal":"Measure and add the list of nearby people, then the light sighting to 200 m with weather, walls and ambient light (and the beacon if its item is built), the glance towards the lamp, and dazzle with its shielding pose and its effect on what people can recognise."},
  {"title":"Buy a flashlight and share it with other items","goal":"Add the hardware and variety store prices and stock entries with test sellers, cells for sale, the toggle for phone settings, events, the shared model and switch for guards and crafted flashlights, and the hooks for aim-mode and power cuts."},
  {"title":"Cover every path and room within budget","goal":"Add the simple model and its switch rule, run the sweep of 60 outdoor points and 40 rooms, fix the faults it finds, and meet the time and picture limits on desktop and phone."}
]
```

## Acceptance checks

All checks use Chrome with Metal on Ralph at 960 × 540, scale 1, with `?qa` and seed 12345, unless a check says otherwise. The game time is 23:00 on 21 June 2026 and the weather is Clear. In a capture case this is `when: "2026-06-21T23:00:00-04:00"`, `sky: "Clear"` and `seed: 12345`; in a script it is `walk.clockQA.pin(t, 'Clear')`. Replacing `Date.now` alone does neither. The sun is then about 15.5° below the horizon, so outdoor sky light is 0.

A pinned clock stands still, so a lamp does not drain. Checks 7 and 11 therefore use `clock.skip`, or `walk.phoneQA.advanceTo`, which releases the pin. They read only charge and rows after that, not the sky.

The camera is the normal chase camera with a 56° field of view, 4.85 m behind the player outdoors and at most 3.35 m indoors, less where a wall is close. A capture case lists `wait: ["game", "fonts", "terrain", "pose", "night-light-rendering/applied", "handheld-light/ready"]`. The last name exists once Milestone 1 registers it. Capture cases have no field-of-view setting, so the wide view at ROOM is taken by a script that sets `walk.chase.camera`, as `tools/things/crafting-system/check.mjs` does. The harness replaces `performance.now`, so checks 8, 13, 18, 21 and 24 must time frames in a script outside it.

The numbers below were calculated from the map data and the light rule. The heights at TRAIL and LAUREL were recomputed from `ground.bin`, where the ground stays at least 0.8 m below every sight line. None has been measured in a running game. "Lux" is the light from this item's rows only.

| Name | Feet | Yaw |
|---|---|---:|
| TRAIL | (366.90, 1.906, 496.11) | 2.842961 |
| LAUREL | (−1240.88, 6.185, −1060.94) | −0.023803 |
| ROOM | `walk.go(-22.71,39.35,1.54,.14)`, feet height 6.788 m | 1.54 |

ROOM is the place that `tools/things/crafting-system/check.mjs` already uses, and that script expects building `LIB`, level 2, and a clear standing point there. Its normal view is the chase camera. Its wide camera is at (−19.7, 9.2, 37.9), looks at (−24.45, 8.15, 38.69) and has a 76° field of view. Whether ROOM has converted fixtures or a baked lightmap is not known from the code alone; `dark` handles both, and check 4 records which it found.

Check 14 uses these observer positions at LAUREL. The angle off axis arises because the beam points down at the path, below the observer's eyes, which perception puts 1.58 m above the feet. The sighting threshold is 0.002 lux. The observers at +60 m and beyond stand on open ground beside the trail, which bends away.

| Observer feet | Lens to eye | Off axis | Flashlight | Phone | Expected |
|---|---:|---:|---:|---:|---|
| +60 m (−1239.45, 6.795, −1120.92) | 59.61 m | 11.28° | 0.0910 lux | 0.0136 lux | Both sighted |
| +141 m (−1237.52, 7.346, −1201.90) | 140.61 m | 10.96° | 0.0192 lux | 0.00249 lux | Both sighted |
| +200 m (−1236.12, 8.870, −1260.88) | 199.63 m | 11.21° | 0.00843 lux | 0.00122 lux | Flashlight only |
| +220 m (−1235.64, 9.916, −1280.88) | 219.65 m | 11.39° | Past the cap | Past the cap | Neither |
| −45 m (−1241.95, 5.853, −1015.95) | 45.40 m | 169.71° | 0 lux | 0 lux | Neither |

1. **Milestone 1, normal view.** At TRAIL with camera pitch 0.48, call `equip('phone')`, press at 0 s and release at 0.05 s. The rows are absent at 0.18 s and present at 0.22 s. At 1.0 s the lit point is near (366.185, 2.020, 498.433), 2.296 m (± 0.05 m) from the lens. Light facing the lens is 7.54 + 1.45 = 8.99 lux (± 5%), and on the ground it is 8.99 × 0.493 = 4.43 lux (± 8%). The picture shows one soft pool on the path, not crossed by the player's own shadow.
2. **Milestone 1, switch off.** Continue from check 1 and press again at 2.00 s. The rows are present at 2.08 s and gone at 2.12 s. Presses at 3.00 s and 3.10 s, each released after 0.05 s, make one change only, because the second falls inside the action.
3. **Milestone 1, wide view.** At LAUREL with pitch 0.48, place a free camera 12 m behind and 6 m above the player, looking at the lit point. The pool is centred within 0.10 m of (−1240.818, 6.208, −1063.547). The ground 20 m ahead gets 0 lux, since both rows end by 8 m.
4. **Milestone 1, dark room.** At ROOM call `dark(room, true)` and light the phone. Record whether `dark` used rows or a black lightmap. The room's own light then reads 0 from `ambient`. Read distance d, the angle of incidence and the layers from `cast` at the centre of the screen. With no layer crossed, the result equals the two-row formula at that d within 5%. If d is over 5 m or furniture is in the way, use `aim` on the nearest clear wall and repeat. With the phone dark the item adds 0 lux.
5. **Milestone 1, edge case at a wall.** At ROOM walk straight into the nearest wall with no window or door within 2 m until the player stops, and face it with the phone lit. The lens stays on the player's side, or the rows are disabled. Fifty `cast` points on the far side, spread over 2 m × 2 m, all read exactly 0 lux. Turn away, and the light returns within 0.30 s.
6. **Milestone 1, aim.** At LAUREL with the phone lit, step the aim by 0.35 rad in one frame. The error is 0.35 × e⁻² = 0.047 rad at 0.12 s and 0.35 × e⁻⁵ = 0.0024 rad at 0.30 s, each ± 0.010 rad. At fixed rates of 30 and 120 frames per second, the two paths differ by less than 0.010 rad at each time. Then turn the view 100° while standing. The lamp stops at 70°, the body starts to turn 0.25 s later (± 0.05 s), and it stops with the view within 35°.
7. **Milestone 1, battery.** With the phone off any power source, set 40,000 units with `phoneQA.charge`, which this milestone adds, and light the torch. Skip the game clock 9,000 ms: the light is on with 40,000 − 36,000 = 4,000 units left. Skip 1,000 ms more: it is out, at 40,000/4 = 10,000 ms in total (± one update, whose play time also drains 4 units per millisecond). The next press is refused with the reason `flat`, the arm returns by 0.40 s and the lamp stays dark. Then reload with a charged phone whose torch was lit; it returns dark.
8. **Milestone 1, cost and regression.** At LAUREL record 1,200 frames with the torch lit and 1,200 dark, in alternating blocks of 300. The 95th percentile frame time rises by at most 1.0 ms on desktop and 2.0 ms at touch settings. Only the difference is judged, because the light system already misses its own absolute targets. Also report how long the environment invalidation takes with the lamp moving. With the torch dark, `rows()` is empty and the picture is identical to one from the build before this item, since one feature cannot be stopped alone. Submit one row with a range of 0 m through `beams` under a second owner, `torch-test`; the torch stays lit and keeps moving, and one warning appears.
9. **Milestone 2, normal view.** At TRAIL with pitch 0.20, equip a flashlight with full cells and switch it on. At 1.0 s the lit point is 5.185 m (± 0.10 m) from the lens. Light facing the lens is 26.02 + 0.69 = 26.71 lux (± 5%), and on the ground it is 26.71 × 0.222 = 5.93 lux (± 8%). One click sounds, at 0.20 s ± 0.02 s.
10. **Milestone 2, wide view.** At LAUREL with pitch 0.20, use check 3's camera. The lit point is within 0.15 m of (−1240.725, 6.241, −1067.470), with 17.95 + 0.44 = 18.39 lux (± 5%) facing the lens. The picture shows a bright centre and a fainter spill, with no second halo.
11. **Milestone 2, running down.** Advance the game clock with the lamp lit from full cells. The main row is 700 cd at 21,600 s, 350 cd at 22,800 s (± 1%) and gone at 24,000 s (± one update). One jump and 60 s steps give the same values. Replace the flat cells while the switch is on; the lamp lights at 700 cd.
12. **Milestone 2, edge case with placed lamps.** At LAUREL set down four lit flashlights 3 m apart with `torchQA.place()` and hold a fifth. `rows()` has 2 + 3 = 5 entries, and the farthest placed lamp is the dark one. Pick up a lit one and stow it; the dark one lights within 0.5 s. Save and reload. The placed lamps keep their switch, their charge within 0.001 and their place within 0.01 m, and the lamp in hand is off.
13. **Milestone 2, model and cost.** At LAUREL photograph the flashlight in the hand from 0.6 m and from the normal camera, on the smallest and largest player bodies. No finger enters the barrel, and the hand is within 5 mm of it. With check 12's five rows lit, the 95th percentile frame time is at most 1.0 ms on desktop, and 2.0 ms at touch settings, above the same scene dark.
14. **Milestone 3, far sighting.** At LAUREL with pitch 0.20, place one observer at a time in the positions of the table above, facing the player: yaw 3.117790 for the four ahead, −0.023803 for the one behind. Light each lamp for 5 s. The results match the table, and `sightings()` gives each light value within 5%. A sighting comes 1.0 to 1.5 s after the light, since views are counted in steps of 0.25 s.
15. **Milestone 3, normal and wide views.** With the observer at +60 m and `body` true, which is inside the 107 m at which desktop draws people, photograph from the normal camera, then from a camera 3 m beside the observer at eye height. The first shows the beam along the trail. The second shows the lamp as one bright point, and the observer's head turned to it for 1.2 s ± 0.2 s. The observer's feet do not move.
16. **Milestone 3, blocking and weather.** Repeat the phone at +141 m in Fog: 0.00249 × 0.5 = 0.00125 lux, so there is no sighting. Repeat the flashlight at +60 m in Clear with a second observer, `body` true, on the line 5 m ahead of the player; the far observer has no sighting. Then place one observer 30 m ahead on the trail in Fog, beyond perception's 22 m there; it has a sighting. Switch off after a sighting, and `lost` comes at 3.0 s ± 0.3 s.
17. **Milestone 3, edge case for dazzle.** At LAUREL use `aim` on the eyes of an observer with `body` true, with the lens at the given distance. In the dark `ambient` reads 0, so the threshold is 5 lux. The flashlight gives 5.68 lux at 11 m, which dazzles, and 4.74 lux at 12 m, which does not. The phone gives 5.13 lux at 3 m, which dazzles, and 2.64 lux at 4 m, which does not. The forearm starts to move at 0.15 s ± 0.05 s. For recognition, pin the light value to 1 with `walk.environmentQA.capture({light: 1})`, since a face in the dark is never recognised. A is then 20 lux and the threshold 25. The flashlight at 5 m gives 28.73 lux, which dazzles, and at 6 m it gives 19.90 lux, which does not. At 5 m, `perception.probe` with the observer's ID and a `face` and a `motion` point on the player sees both before the lamp is lit. While dazzled it sees only `motion`. The face returns 2.0 s ± 0.1 s after the light ends. An observer facing 90° away is not dazzled.
18. **Milestone 3, cost.** At LAUREL place 24 observers between 45 and 195 m, in a fan so that none blocks another. The far pass never exceeds 8 traces in a frame, each observer is tested at least 3 times a second, and the item's own processing, without the once-a-second `poses` call, is at most 0.35 ms at the 95th percentile. Report the `poses` call separately; it is at most 2 ms, or the slower refresh is in use. At noon the pass makes 0 traces, because it then reaches 30 m at most and every observer is farther away.
19. **Milestone 4, buying.** No hardware or variety store can sell anything today, so this milestone delivers two test sellers, one of each kind, registered with Economy under `?qa`. With 2,000 cents in cash, buy one flashlight from the hardware seller through the ordinary Economy quote and payment. The price is 1,499 cents plus 195 tax, 1,694 in all, leaving 306, and the flashlight lights at 700 cd without further steps. The variety seller quotes 599 + 78 = 677 cents, and four cells cost 399 + 52 = 451 cents. With 100 cents the sale is refused and no item is added. If the store items are built by then, repeat the first purchase at a real counter; if not, report that it was not possible.
20. **Milestone 4, normal, wide and edge views in a dark building.** At ROOM call `dark(room, true)` and light the bought flashlight. In the normal view the centre of the screen matches the two-row formula at the distance given by `cast`, within 5%. In the wide view the player's pool is the only bright area. For the edge case, `aim` through the nearest window whose `cast` lists exactly one `clear` layer: the light on a point 1 m beyond the glass is 0.8 times the two-row formula there (± 3%). Record the window's position. If ROOM has no such window, use the nearest one on that floor and say so. Through a closed door, glass or solid, the light is 0. Turning the room's lights on and off with `dark` does not change the lamp.
21. **Milestone 4, shared parts and cost.** Call `toggle('phone')` with the phone in hand and then without it. The first behaves as a click and the second is refused with `not-held`. An observer body holding the shared flashlight, standing in for a guard, shows the same model, main beam and click times. With one guard lamp and the player's lamp lit, the frame time stays within check 13's limits.
22. **Milestone 5, coverage.** Run the 60 outdoor points and 40 rooms with both lamps, aimed at four headings. Every `cast` with no layer in the way agrees with the formula within 5%, no light lands behind a solid wall, and no lamp starts inside an obstacle while its rows are on. List each failure with its place. The pass needs 100 of 100.
23. **Milestone 5, reduced against full detail.** At LAUREL photograph the flashlight with the full and simple models at the switch distance of 2.63 m and at 5 m, in the normal and wide views. At most 0.1% of pixels differ by more than 8 of 255 in any channel, and none differs by more than 24. As an edge case, repeat at 1,080 pixels high and 5.26 m. Moving the camera across the switch distance shows no visible change.
24. **Milestone 5, final cost.** At TRAIL, LAUREL and ROOM, walk for 60 s with the flashlight lit, 3 placed lamps lit and 24 people present. Against the same walk with this item dark, the 95th percentile frame time rises by at most 1.0 ms on desktop and 2.0 ms at touch settings. Repeat check 1 on a 390 × 844 touch screen using `#primary`; the times are the same.

The time limits, picture limits and tolerances are chosen. The 1.0 ms and 2.0 ms limits are about 6% of a 16.7 ms frame and of a 33.3 ms frame. The tolerances cover small differences in the arm pose and terrain height.

## Out of scope

- The equip, stow and item wheel controls: `held-item-use` and `held-item-wheel`.
- The right-button camera and its body turning: `aim-mode`.
- Light on surfaces, shadows, halos and exposure: `night-light-rendering`.
- Turning off the power to a building or street: `power-outages`.
- What people do after noticing a light, beyond a glance or a flinch: `gaze-and-attention`, `police-response` and `job-security-guard`.
- Guards' routes and shifts: `night-and-shift-workers`. Crafting, repair and gadgets: `electronics-bench`.
- The phone model, its screen and its camera flash: `phone-in-hand` and the phone's own items.
- Closing hours and trespassing: `building-access-hours`.
- Bicycle and car lights, headlamps, lanterns, lasers, coloured or strobe modes, and visible beams in fog.
