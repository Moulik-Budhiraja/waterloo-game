# Telecom pedestals and utility cabinets

## Summary

Short plastic and steel pedestals stand along Waterloo's residential streets, between the curb and the walk or just inside the front yards. Bell, Rogers and fibre boxes can be told apart by shape and colour before their names can be read. Larger telecom cabinets stand on concrete pads beside busier roads, small electrical boxes feed groups of lamps, and one gas regulator kiosk stands behind yellow posts on Erb Street West. A car can knock over everything except the kiosk, and an energised electrical box throws sparks when it goes. A knocked-down box stays down, gets a temporary orange cover, and is replaced after three business days. Stickers and tags gather near campus and stay rare in the subdivisions.

## References

All pages were read on 24 December 2026. A source marked "search extract" was read only as a search result, so check it before relying on it further.

### Where they stand

- [City of Waterloo Standard Drawings](https://www.waterloo.ca/media/qgfjradf/standard-drawings.pdf), page 6, drawing CW-201 "Typical Road Cross Section", revision 1, May 2023. It draws a pedestal on both boulevards above the shared hydro, Bell and cable trench. One is 2.8 m from the property line, on the side with the hydro vault. The other is 2.25 m from it, 0.15 m past a 1.8 m sidewalk. A boulevard with vaults is at least 4.5 m wide.
- [Kitchener Development Manual](https://www.kitchener.ca/media/i3fma4r4/dsd_eng_development_manual_2021.pdf), 2021, pages 23, 167 and 168. Subdivision plans must show telecom pedestals. It publishes no positions.
- [Ottawa Road Corridor guidelines](https://documents.ottawa.ca/sites/default/files/documents/con040685.pdf), page 24, items 13 and 14. Pedestals stay away from driveways, intersections and sight triangles. Another city's rule, used here as normal practice.
- [Bell cabinet, OpenStreetMap node 9810307051](https://www.openstreetmap.org/node/9810307051), 11 June 2022: a brown Northern Telecom street cabinet. The survey holds 13 street cabinets in the two cities, all marked `unresolved`.
- OpenStreetMap gas stations: [Union Gas 19S-601](https://www.openstreetmap.org/way/881844057) (7 December 2020) and [19S-603](https://www.openstreetmap.org/way/929951222) (27 March 2026) in Waterloo, both behind chain link, and [Graber Regulator Station](https://www.openstreetmap.org/way/861242284) (21 October 2020) in Kitchener.
- `public/assets/campus.json`, dated 13 December 2026, supplies homes, streets, posts, trees and the playable circle.

### How they look

- [Rogers equipment help page](https://www.rogers.com/support/billing-accounts/report-an-issue-or-damage-to-equipment-outside-your-home), undated. Rogers pedestals are usually green with rows of raised ridges. Smooth or dotted green ones may be Bell's, and brown ones most likely are. A company name may be on the top or side. Rogers replies in three business days, restores service before the permanent repair, and names weather, construction and snow removal as causes of damage.
- [Charles CPLM pedestal sheet](https://www.charlesindustries.com/wp-content/uploads/2021/04/CPLM-Datasheet.pdf), May 2024. The largest size has a round PVC dome 11.7 in wide and 27.2 in tall, with its top 34.2 in above ground. An orange high-visibility cap is an option. A search extract of the product page gives 21 lb.
- [Charles BDO fibre pedestal sheet](https://www.charlesindustries.com/wp-content/uploads/2025/06/BDO%E2%80%88Series-Fiber-Interconnect-Pedestals-for-SC-Connectorized-Drops.pdf), July 2025. The middle size has a 9.1 in dome, 34.2 in above ground, a label window and a hex lock.
- [Corning fibre cabinet procedure 003-718](https://www.corning.com/catalog/coc/documents/standard-recommended-procedures/003-718.pdf), search extract: 18.5 by 13.6 by 39.3 in and about 75 lb.
- Vertiv pad-mounted cross-connect manual, search extract: 44 in wide, 20 in deep, 53 in tall and about 460 lb.
- [Alpha power enclosure manual](https://www.enersys.com/495e08/globalassets/documents/product-documentation2/alpha/enclosures/broadband/pwe/amer/pwe_pme_tech_manual.pdf), February 2025, search extract: 24.25 by 14 by 36.75 in and about 594 lb with six batteries.

### How they behave

- [Street Accessories, GTA Wiki](https://gta.wiki/w/Street_Accessories), edited 2 November 2026. In GTA V a car can knock over small electrical boxes, sparks appear, and they cannot electrocute the player. Large electrical stations stay standing. The page gives no timings and no footage was timed for this spec, so every timing here is marked chosen.
- [Breakable street props](breakable-street-props.md) sets the 40 kg sheet cabinet, the damage stages and the rule that only an evidenced powered cabinet emits electricity.
- [Street furniture survey](street-furniture-survey.md) sets the `inferred` label and holds the 13 candidates.
- The knock-down numbers marked "in Node" come from running the game's own physics solver outside the browser on 24 December 2026. The test car was the game's own player car, with its wheels and tyres, on a flat test road. Nobody has seen any of this in the running game.

## Player experience

I turn onto Old Post Road and a short green post stands on the grass between two houses. It is round and smooth, with BELL pressed into its lid. Two doors along there is a squarer one with rows of ridges, and that one is Rogers. A thinner grey-green one has a little window with a number in it. By the third I can tell them apart from across the street.

They are easy to walk past and annoying to walk into. I stop dead against one, and it does not budge when I run at it.

On Westmount Road a big beige cabinet sits on a concrete slab with a smaller one beside it. Somebody has tagged the door. On Erb Street a white gas kiosk stands behind yellow posts with a no smoking sign on its door.

I cut a corner too fast. The bumper hits a pedestal with a hollow crack, the cover pops off its base and tumbles ahead of me, and a stub of torn cable stays in the ground. The next box is not a phone box. It goes over in a spray of white sparks that bounce along the pavement, then two weaker spits, then a thread of smoke. I sit there with my heart going. I am fine.

The big cabinet is different. It takes real speed, and it takes a good part of mine.

The next day an orange bag is taped over the stub. A few days later a clean new pedestal stands there, brighter than its neighbours.

## Behaviour and numbers

Units are metres, kilograms, seconds and degrees unless stated. Positions are east, south, with up between them where three numbers are given. Yaw is in radians. Values marked chosen have no source.

### The families

| Kind | Width × depth × height | Cover or body mass | Support | Holds at | Goes at |
|---|---|---:|---|---:|---:|
| `bell-pedestal` | 0.297 round, 0.869 tall | 5.0 | Buried stake | 4.0 m/s | 4.5 m/s |
| `rogers-pedestal` | 0.267 × 0.267 × 0.831 | 7.5 | Buried stake | 3.0 m/s | 4.0 m/s |
| `fibre-pedestal` | 0.231 round, 0.869 tall | 4.2 | Buried stake | 3.5 m/s | 4.5 m/s |
| `fibre-hub` | 0.470 × 0.345 × 0.998 | 34 | Bolted to pad | 3.0 m/s | 3.5 m/s |
| `lighting-supply` | 0.300 × 0.250 × 1.100 | 40 | Bolted shoe | 2.5 m/s | 3.0 m/s |
| `cable-power-supply` | 0.616 × 0.356 × 0.933 | 269 | Bolted to pad | 4.0 m/s | 5.5 m/s |
| `telecom-cross-connect` | 1.118 × 0.508 × 1.346 | 209 | Bolted to pad | 3.5 m/s | 4.5 m/s |
| `gas-regulator-kiosk` | 2.400 × 1.200 × 2.100 | fixed | Concrete slab | always | never |

The last two columns come from Node. Each speed was run 36 times: four car bodies, offsets of 0, 0.45 and 0.80 m from the centre, and the driver braking, coasting or accelerating. A device holds in all 36 runs at the first speed and goes in all 36 at the second. Between them it can do either. They are results of the release impulses below, not separate rules.

- The Bell size is the largest CPLM dome: 11.7 in is 0.297 m, 34.2 in is 0.869 m, and the 27.2 in dome is 0.691 m. The fibre size is the middle BDO dome at 9.1 in. The hub, power supply and cross-connect sizes and masses are the Corning, Alpha and Vertiv figures converted to metres and kilograms.
- The Rogers body is chosen: a 10.5 in square steel cover 0.711 m tall that starts 0.120 m above the ground.
- The Bell and fibre covers start at 0.869 − 0.691 = 0.178 m above the ground.
- Cover masses are chosen as about half of the published pedestal weight, because the stake, flange and splice frame stay in the ground.
- The `lighting-supply` size is chosen for a small feeder pedestal. Its 40 kg is the sheet cabinet mass in the breakable props spec.
- The kiosk size is chosen to fit well inside a 3 m square site. No published drawing with dimensions was found.

### Standing

A standing device has two collision records with the same shape. The solver uses only one of them at a time.

1. **Barrier.** An outdoor barrier made with `physics.outdoor.circle` or `physics.outdoor.box`, the same calls that hydrants use. Residents and route planning read barriers and never read bodies. Pass `camera` as false, so the camera arm ignores these short, thin things. A barrier cannot be removed, so turn one off by setting `breached`. The solver already treats it as a solid face, and that is all Milestones 1 and 2 need.
2. **Body.** From Milestone 3, within 120 m of the player, a `static` body in group `solid` with the same shape. It lets damage and events name the device. Its `accepts` list names every group in use except `world`, so it may stand on a slope.

Hide the barrier's faces before registering the body, or registration fails with a deep overlap. Use `replaceWorld('outdoor/' + …)` with the ID format of `faceId` in the damage catalogue. A circle has one face and a box has four. The call throws if a face is already hidden and returns the function that shows it again, so keep that function and call it once. Each call clears the solver's cache and wakes every sleeping body. Change one device per update, nearest first. That cost has not been timed.

**Arming.** A static body can never be knocked loose, so swap it just before a hit. Once per update read the physics service's `states()`. Arm a device when a body owned by `cars` is closing on it at 2.0 m/s or more, will reach it within 0.50 s, and will pass within 2.6 m of its centre. Remove the static body and register a movable one at the same pose in group `fixture`. Hold it with one `fixed` joint, `collide: false`, to a small buried static body in group `anchor` that accepts nothing. The joint sits at the bottom centre. If nothing has hit it 1.0 s after the car has left that range, swap back. The three limits are chosen.

Do not keep movable bodies standing by. The solver spends as long on a sleeping body as on a moving one. In Node, 21 jointed pedestals took 0.9 to 1.1 ms per physics step on the drafting Mac, asleep or awake. That is about 2 ms per update, twice this item's whole allowance. Twenty-one static bodies added 0.02 to 0.08 ms per step. The most devices within 120 m of any point on a 20 m grid over the playable circle is 21. The 120 m is chosen.

Group `fixture` matters while a device is armed. The walker pushes any movable body in group `solid`, which would strain the joint. In Node the player's sweep still stops at a `fixture` body, and `moving.ts` offers a push only to `solid` ones.

**Slopes.** The ground under a 0.30 m square varies by more than 0.02 m at 90 of the 202 pedestal spots, and by up to 0.093 m. The solver refuses a movable body that starts more than 0.02 m inside the ground. Pedestal covers start at least 0.120 m up, so they are clear. Set a lighting box on the highest ground under its footprint. Set each other cabinet 0.10 m above the highest ground under its own footprint, on its own pad, and draw the pad 0.30 m down. That covers the largest variation of 0.158 m. A pad is 0.08 m wider than its cabinet on every side and has no collision, because the car floor is only 0.16 m up.

The kiosk stays static and is never armed. Its four posts are barriers of 0.06 m radius that never move.

### Knocked over

The joint's `breakImpulse` decides when an armed device goes. The solver applies it per step of 1/120 s, so it acts as a strength and not as a total. One number limits both the push in N·s and the twist in N·m·s, and the twist usually breaks first.

| Kind | Release impulse | Topple spin |
|---|---:|---:|
| `bell-pedestal`, `rogers-pedestal` | 80 | 6.0 rad/s |
| `fibre-pedestal` | 60 | 6.0 rad/s |
| `fibre-hub`, `lighting-supply` | 300 | 6.0 rad/s |
| `cable-power-supply`, `telecom-cross-connect` | 2,500 | 1.5 rad/s |

All are chosen from Node runs so that a parking bump holds, a slow drive over the curb knocks small boxes down, and the heaviest cabinet needs about 20 km/h.

People cannot do it. Only cars arm a device, so a walker, a thrown object or a falling body meets a static one.

The release signal is a `jointBreak` event whose `reason` is `limit`. The same event also fires with `removed` when the body is taken away, and that must not count. After it, do this in the Thing's next `update`:

1. Mark the barrier `breached`, so walkers and residents ignore it.
2. Give the freed body the topple spin about the axis across the hit direction, top away from the car, as one `torque` step. A flat car front otherwise pushes an upright box along without tipping it.
3. Leave the stump. For a pedestal it is the flange, a bent splice frame and torn cable, 0.14 m tall with no collision. That is below the car's 0.16 m floor and the walker's 0.20 m step limit. For a bolted device it is a shoe or four bolts, 0.05 m tall. The heights are chosen.
4. Start sparks if the device is energised.

The freed body falls and slides by ordinary physics. When it sleeps, replace it with a static `solid` body at the same pose. When the player comes within 2 m, make it movable in group `solid`, so a walker can shove a loose cover aside. When a car would arm it, make it movable without a joint. Allow eight movable bodies from this item at once. Past eight, the one that has lain on the ground longest becomes static. The 2 m and the eight are chosen.

**Run over.** A driver who does not brake would push a loose box for ever. So a freed body of 40 kg or less, never a large cabinet, takes its crushed shape when a chassis moving at 3 m/s or more has stayed within 0.35 m of it for 0.30 s, unless that chassis slowed by more than 7 m/s² over that time. All three limits are chosen. A player on the brake slows at about 10.6 m/s², so the cover leaves ahead of the car. A stunned resident driver slows at no more than 5.12 m/s², so theirs is crushed.

The crushed shape is a box 0.42 m wide, 0.14 m thick and as long as the standing cover. It lies flat with its length along the direction of travel. Remove the old body and register the crushed one just ahead of the bumper, resting on the ground, at half the old speed. It accepts every group except `car`, and the tyres ignore it too. At 0.14 m it fits below the 0.16 m floor. A tyre that crosses it dips into it for a few frames, and that is accepted. If the new pose overlaps anything but the ground, keep the old body and try again after 0.10 s. A crushed device stays crushed.

Expected results in Node on a flat road from 13.9 m/s (50 km/h). Each range covers 16 runs, four car bodies at four offsets. The last column is the sedan, hitting centrally.

| Kind | Player brakes hard: comes to rest | Car coasts: comes to rest | Speed just after contact |
|---|---:|---:|---:|
| Bell | 11 to 27 m | 5 to 9 m, crushed | 13.79 m/s |
| Rogers | 12 to 27 m | 5 to 8 m, crushed | 13.76 m/s |
| Fibre | 18 to 30 m | 5 to 6 m, crushed | 13.81 m/s |
| Lighting supply | 11 to 21 m | 5 to 8 m, crushed | 13.31 m/s |
| Fibre hub | 11 to 18 m | 5 to 8 m, crushed | 13.43 m/s |
| Power supply | 7 to 13 m | 6 to 28 m | 10.62 m/s |
| Cross-connect | 10 to 17 m | 15 to 27 m | 11.83 m/s |

A pedestal costs a driver almost nothing. A large cabinet takes 13.9 − 11.83 = 2.07 to 13.9 − 10.62 = 3.28 m/s at once, and pushing it takes more. One second later the coasting car is down to 4.8 to 9.6 m/s.

A resident driver who hits anything at more than 0.75 m/s is stunned for the smaller of 1.6 s and 0.12 × the closing speed, and brakes while stunned. At 13.9 m/s that is 1.6 s.

### Damage

Bind each device's body to the [damage model](../../src/things/damage-model/model.ts) with `registerPart`, kind `prop`, and pass the physics handle and part in the binding. Impacts then become damage without any extra call. Never submit damage from the `impact` event as well. A new body has a new handle, so release the binding and register the same definition again at every swap. That keeps the condition. Do it from `update`, because `registerPart` throws while events are being delivered. Use profile `plastic` for Bell and fibre, `metal` for the other movable kinds and `steel` for the kiosk. Do not set `placement` on the barrier, or the damage model binds it a second time as wooden furniture.

A 1,480 kg car deals floor(v × sqrt(1,480 / 60)) damage points. Traffic and test sedans weigh that. A player's own car varies with its coat and key, which moves the result by up to a tenth. The values are for the first contact only. A loose body that then hits the ground or a wall at 0.75 m/s or more loses further points.

| Speed | Damage | Plastic left | Metal left | Kiosk left |
|---:|---:|---:|---:|---:|
| 0.74 m/s | 0 | 100 | 100 | 100 |
| 5 m/s | 24 | 76 | 88 | 94 |
| 13.9 m/s | 69 | 31 | 66 | 83 |
| 20 m/s | 99 | 1 | 51 | 76 |

A device that is damaged but still standing shows it. From 25 to 74 points it leans 4°, and from 1 to 24 points 12°, which are the breakable props spec's angles for a yielding cabinet. At 0 points a device comes loose even without a car. A punch deals 20, which costs plastic 20 points and metal 10. The punch sweeps from 1.3 m above the feet to the hand, so it passes over everything except the cross-connect and the kiosk. Ten punches bring down a cross-connect, since 10 × 10 = 100. The game has no player kick.

### Sparks

Only `lighting-supply` and `cable-power-supply` can be energised, and only while their record says `live: true`. Telecom pedestals, hubs and cross-connects never spark. The gas kiosk never sparks, leaks or explodes through this item.

| Burst | Starts after release | Sparks |
|---|---:|---:|
| First | 0.00 s | 12 |
| Second | 0.20 s | 8 |
| Third | 0.45 s | 4 |

That is 24 sparks over 0.45 s. Each leaves the stump at 2 to 5 m/s within 60° of straight up, falls at 9.81 m/s², bounces once at 30% of its speed and fades over 0.35 to 0.70 s. The last is gone by 0.45 + 0.70 = 1.15 s. A flash 0.30 m wide sits at the stump for 0.12 s with each burst. A thin grey smoke thread rises for 4.0 s. All these numbers are chosen.

Seed the spark directions from the device ID and its knock count, so a repeated run matches. At most 48 sparks exist at once. A third box in the same instant shows its flash and smoke only.

After release the record becomes `live: false`. Sparks cannot repeat until it is repaired. They hurt nobody and start no fire, as in GTA V.

### After the crash

Crash time is the game clock's instant at the release.

1. **Down.** The device and its stump stay exactly as they settled.
2. **Made safe.** At the first 08:00 on a business day at least 12 h after the crash, an orange bag 0.45 m tall covers the stump. The loose cover or body is removed. The 12 h is chosen, and the orange comes from the optional high-visibility cap.
3. **Replaced.** At 08:00 three business days after the crash, a new device stands on the same spot, with wear bucket 0 and no stickers or tags. Three days is Rogers' reply time. A cross-connect or power supply takes ten business days, chosen because it needs a new pad and splicing.

Business days are Monday to Friday with no entry in the game clock's `holidays` list for that day. Do not use its `closed` field, which also covers the Civic Holiday and university closures. Find each 08:00 with `resolve(date, 480)`. Each change waits until the player is more than 60 m away or the spot has been outside the camera for 10 s, both chosen. A player who stands and stares sees no change.

Each repair is one damage-model job made as this item's own owner, registered once with `bindOwner`. Book it at the crash, move it to `covered` at made safe and to `working` and `finished` at replacement. Every phase needs its own receipt, because a used receipt is refused. The last phase passes `replacement: true` and `clear: true`, which a part at 0 points needs. New damage cancels an open job, and a cancelled job ID cannot be booked again. So a second hit books a new job but keeps the first crash time. A part still at 100 points has nothing to repair, so only this item's own state changes. Once the cover is gone, register the part without a handle. When `damage-repair-crews` ships, it does the work and these timers stop.

A large cabinet that settles on a driving lane is moved to the nearest clear ground behind the curb after 120 s, chosen, under the same out-of-sight rule. Resident drivers avoid vehicles and barriers, not loose bodies, so car after car would hit it.

### Wear, stickers and tags

Take every draw from the material library's `hash(id, word) % 100`. The device ID is its kind, then its east and south in whole centimetres, joined by colons, such as `bell-pedestal:-81954:17124`.

- **Wear** uses the word `wear` and the shared bands: 0 to 19 clean, 20 to 84 used, 85 to 99 worn.
- **Colour** uses `brown` on Bell pedestals. Below 40 is the older brown finish, and the rest are green. The share is chosen.
- **Lean** uses `lean` on pedestals. Below 8 the pedestal starts tilted 3 to 9° away from the road, as if a plough had pushed it. The share is chosen.
- **Stickers** use `sticker` and **tags** use `tag`. A device within 150 m of the middle of a university, college, dormitory or retail building is dense: 70% carry stickers and 45% a tag. Elsewhere it is 15% and 6%. All five numbers are chosen to match the graffiti item's rule of heavy near campus and light in subdivisions.

A sticker set is one to three pieces from twelve designs. A tag is one of eight designs. Both are printed into the device's own surface through a second texture lookup in its material, so they follow ridges and corners. They are never floating cards.

## States and edge cases

- **States.** A device is `standing`, `falling`, `down`, `crushed`, `made-safe` or `replaced`. `replaced` becomes `standing` at once. Lean and wear are separate from state.
- **Hit twice.** A second hit on a loose body is ordinary physics. It never restarts the repair time or the sparks, but it does need a new repair job.
- **Slow push.** Below 2.0 m/s a car meets a static body and stops. An armed device below its release speed also stops the car, and may flex by up to 0.05 m.
- **Walls and trees.** A loose body collides with walls, trees, glass and parked cars. Hitting a window deals the damage model's own damage to it. Residents walk through a loose cover, because their paths read barriers only.
- **Doors.** No device is placed on a path, driveway or door approach, so a standing one never blocks a door.
- **Two people.** A device has no use action. Two cars that hit it in one step cause one release.
- **Water.** No standing position is in water. A loose body that enters water is removed and its record becomes `down` with no loose part.
- **Player on top.** `Bounds.box` gives a ledge to boxes at least 0.65 m wide and deep and 0.48 to 2.4 m tall. Only the kiosk qualifies. The existing jump-and-grab reaches 1.84 m above the feet, so a jumping student can already climb its 2.1 m top.
- **Tile unloads.** The solver suspends bodies outside loaded tiles. When a device passes 120 m its body is removed, its faces are shown again if it stands, and its pose is kept. It returns in the same pose. A loose body still moving at that point is saved as `down` on the ground below it.
- **Fast travel, sleep or a skipped day.** Repairs whose times have passed are applied in order before the place is shown.
- **Restart.** The physics service saves joints only for bodies with a `persistenceOwner`. Do not set one, because this item restores its own. Save only devices that differ from home: state, pose, live flag, crash time, job and last receipt. The damage model saves the condition. After a failed save the last committed state returns, with one body and one joint for each device.
- **Crash during a restart.** A device saved as `falling` loads as `down` at its last pose, at rest on the ground.
- **Repair blocked.** If a person, car or thing stands on the spot, wait and test again every 10 s of play.
- **Late result.** A repair whose receipt does not match the current crash is ignored.
- **Release fails.** If the crushed body or the `solid` body cannot be registered, the old body stays. If the joint cannot be made, remove its bodies, show its faces again so it acts like a fixed post, and log its ID once.
- **Model missing.** Draw a plain box of the right size and colour with the right collision, log the file name and try again at the next page load. No other device is affected.
- **Placement file missing or invalid.** Place nothing, log it once and leave every other feature running. Never throw from `setup`, because one failing feature stops all of them and the map. A throw in `update` removes this feature until the next start, so catch errors for each device.
- **New observation.** If the survey later resolves a real device within 8 m of an inferred one, the real one wins. An inferred device that is down or damaged is swapped only after its repair.
- **Snow, rain and night.** The surface weather layer owns wet film and snow caps. No device has a lamp. The orange bag is not reflective.
- **Seasons.** Devices stay all year.

## Interfaces

### Files and startup

Code goes in `src/things/utility-cabinets-and-pedestals/`. The placement tool, Blender scripts and `check.mjs` go in `tools/things/utility-cabinets-and-pedestals/`. Models and `homes.json` go in `public/assets/things/utility-cabinets-and-pedestals/`. Tests go in `tests/utility-cabinets-and-pedestals.test.mjs`. Follow the [feature module rules](feature-modules.md). The default export in `thing.ts` has the ID `utility-cabinets-and-pedestals`, `version` 1, `scope` `world`, `accepts` and `save()`.

`ctx.get` works only for IDs in `requires`, and a listed ID that does not exist stops every feature. Milestone 1 requires `material-library`, `placement-data`, `street-furniture-survey` and `world-streaming`. Milestone 3 adds `physics-and-ragdoll`, `damage-model` and `audio-system`. Milestone 4 adds `game-clock`. Never list an item that has not shipped. Import the asset pipeline's `readAsset` and `loadLevel` directly.

Call `ctx.get('physics-and-ragdoll')` in every update instead of keeping the service. The test laboratory swaps in another one. When it changes, drop all handles and register nearby devices again.

### Service

Publish `UtilityFixtures`:

- `read(id)` and `near(point, radius)` return frozen records: ID, kind, home pose, current pose, state, condition points, live flag, evidence label, source and the lamps it feeds.
- `create(source, revision, records)` registers homes and returns a removal function. An unknown kind, a repeated ID or an older revision returns a named refusal and registers nothing. These homes are not saved, so the caller registers them at every start. Saved state then rejoins them by ID.
- `repair(id, receipt)` advances one step of the repair above. A repeated receipt returns the first result.
- `setLive(id, live, owner)` lets a power owner switch a box off or on. Any kind other than the two powered ones is refused.
- `faces(id)` returns the flat areas that can take paint: device face, size and transform. The kiosk returns its four sides.
- `observe(fn)` reports `struck`, `released`, `sparked`, `settled`, `crushed`, `made-safe`, `replaced`, `gas-cabinet-struck` and `failed`. Each has the ID, a revision, the cause, the position and the time. Events go out from a queue at the end of `update`, never inside a physics or damage listener. A listener that throws is logged and skipped.

`released` also carries `severed`: `telephone`, `cable`, `fibre` or `lighting`, with the served lamp positions for `lighting`. No outage or phone item uses this yet, so lamps stay lit until one does.

### What it uses

- **Breakable street props.** Specified but not built. Until it ships, use the joint, damage and repair rules here. When it ships, register each device through `registerProp`: pedestals as buried with a plastic insert, bolted kinds as breakaway or bolted, and the kiosk as rigid. Remove this item's joints and part bindings in the same step. Never run both.
- **Street prop instancing.** Specified but not built. Until it ships, this item draws its own instanced meshes.
- **Survey.** `layersFor('utility-cabinets-and-pedestals')` returns two layers. Their public files hold no rows today, and unresolved candidates are never published. Load them through `placement-data` and show resolved rows when they appear. Ignore any row tagged as a transformer, switchgear, traffic control or waste.
- **Physics.** Use `registerBody`, `joint`, `replaceWorld`, `torque`, `remove`, `states` and `on` from the [physics service](../../src/things/physics-and-ragdoll/service.ts). Calls made inside a listener are queued, so make changes from `update`.
- **Sound.** The game has no recorded impact sounds. Milestone 3 adds four licensed recordings: a hollow plastic crack, a sheet-metal crash, a heavy cabinet fall and an electrical crackle. Register them on the `effects` bus with reference radius 2 m and outer radius 32 m, the audio service defaults, and at most four at once. `material-impact-sounds` takes them over when it ships.

### Code that changes

A search of the street, site and city code finds no existing outdoor cabinet or pedestal, so nothing is deleted. Punch and sight tests in `src/connections.ts` accept `solid` but not `fixture`, which is why a standing device is `solid`. `src/streets.ts`, `src/physics.ts` and the survey files stay as they are. Keep `tests/world-streaming.test.mjs`, `tests/racks.test.mjs` and the tests beside the physics, damage and player controller code passing.

### Who takes over what

- `pad-mounted-transformers` owns green transformers and switchgear, including OpenStreetMap nodes 9042278052 and 9042278053.
- `traffic-signal-cabinets-and-detectors` owns signal cabinets, including nodes 12331561640 and 12331632345.
- `murals-and-wrapped-boxes` and `graffiti-stickers-and-wear` paint through `faces`.
- `power-outages` and `downed-wires-and-outages` listen for `released` and call `setLive`.
- `explosions-and-blasts` listens for `gas-cabinet-struck` and decides whether gas matters.
- `damage-repair-crews` and `utility-company-trucks` take over repair visits. Trucks keep their fictional liveries.
- `bollards` takes over the kiosk's four posts when it ships.
- `utility-markers-and-valve-boxes` and `utility-locate-paint` own ground markers and paint.

## Coverage

No published map gives the position of any pedestal in either city. OpenStreetMap has 13 street cabinets, and none that belongs to this item lies inside the playable circle, which is 1,300 m around (−21.24, 30.51). Everything on the current map is therefore inferred by rule and labelled `inferred: true`. Never describe one as surveyed.

`node tools/things/utility-cabinets-and-pedestals/place.mjs` writes `homes.json` from the map data. A trial of these rules on the 13 December 2026 map gave the counts below. The tool must reproduce them.

| What | Count |
|---|---:|
| Bell pedestals | 87 |
| Rogers pedestals | 79 |
| Fibre pedestals | 36 |
| Lighting supply boxes | 13 |
| Cross-connect cabinets | 6 |
| Fibre hubs | 3 |
| Cable power supplies | 3 |
| Gas regulator kiosk | 1 |
| **Total** | **228** |

### Pedestal rule

1. Take the 1,471 buildings with city style `home` and a front point. Attach each to the nearest named road, not a bridge, within 25 m. That leaves out 126.
2. Sort homes along each side of each road. Between neighbours whose fronts are 6 to 40 m apart along the road, the midpoint stands for the shared lot line. Use every second one. Work through the road sides in the text order of their key, `road index/side`. That gives 395 candidate spots.
3. Along each run, repeat Bell, Rogers, fibre, Rogers.
4. Try distances from the curb of 2.25, 1.70, 2.80, 3.40, 4.00, 4.60 and 5.20 m, in that order. The curb is half the mapped road width from the centre line. The first two come from CW-201: 4.5 − 2.25 and 4.5 − 2.8. The later ones reach the front yard.
5. For each distance first try the exact midpoint, then shifts of 0.5, 1.0, 1.5 and 2.0 m along the road, each way. The shift is the outer loop.
6. Refuse a spot that is outside the playable circle, within 15 m of a cross street's edge, 0.6 m of any roadway, 1.2 m of a driveway, 0.35 m of another path, 1.5 m of a building or hydrant, 1.0 m of a tree or post, 8 m of another pedestal, or 12 m of an overhead power span. Also refuse parking, water, paved and pitch areas, and anything the live collision map says is solid within 0.5 m.

The clearances are chosen. Of the 395 spots, 202 are used. The rest are refused: 149 outside the circle, 23 near overhead lines, 9 near junctions, 8 near driveways and 4 on paths. By distance, 134 stand at 2.25 m, 14 at 1.70, 7 at 2.80, 14 at 3.40, 16 at 4.00, 12 at 4.60 and 5 at 5.20.

### Other rules

- **Lighting supply.** Join the 349 mapped lamps inside the circle into groups, linking lamps up to 45 m apart and stopping at 24. Each group of eight or more gets a box beside the lamp nearest its middle. Try 16 directions starting from east, each at 1.3, 1.7 and 2.2 m, under the pedestal clearances. Take lamps in order of east, then south, and always join the nearest one left. Fifteen groups qualify, two have no clear spot, and 13 boxes result. The limits are chosen.
- **Cabinet pads.** Test points every 5 m along both sides of the 15 driven roads, trying 2.25, 2.80, 3.40, 4.00 and 4.60 m from the curb. The pedestal clearances must hold at five points 0.8 m apart along the road, with 0.70 m clear of solids and 4 m of buildings. Overhead lines and pedestals nearby are allowed. Pick the one with the most unserved homes within 400 m, up to 300, at least 250 m from other pads, until none has 60. The limits are chosen as a plausible size for one cabinet area. Six pads serve 243, 179, 130, 103, 84 and 81 homes, 820 of the 944 inside the circle. Each has a cross-connect and, 1.60 m to one side, a fibre hub or a power supply in turn.
- **Kiosk.** The nearest mapped gas station is outside the circle, 1,972 m from its centre. One inferred kiosk stands 7 m behind the curb of Erb Street West at (797.23, 975.18), the clear roadside spot nearest the centre of an industrial or commercial building. It needs 2.4 m clear of solids, 4 m of buildings and 2.2 m of paths.

The draws above then give 31 brown Bell pedestals, 17 leaning ones, 45 devices with stickers and 25 with tags.

### Growing the map

When the map grows, the tool runs on every home in the new tiles. The three real gas stations each get one kiosk at their mapped place. The survey must first resolve its 13 cabinets. Then the Bell cabinet at (−1741.34, 609.43) appears in brown on its own spot. The six Waterloo and two Kitchener cabinets with no kind given appear as an unmarked cross-connect with no company name, labelled `inferred kind`. The survey has no gas layer, so the tool keeps the three stations in its own source file. Kitchener kiosks read Kitchener Utilities and Waterloo ones Enbridge. The header of `homes.json` lists each tile as complete, partial or empty.

## Art direction

Match the finish of the approved blue-capped hydrant. These are cheap, tough outdoor objects: moulded plastic gone chalky, powder-coated steel with dents and rust at the bottom edge.

- **Bell.** A smooth round dome with a slightly domed lid and a fine field of raised dots on the lower half. A seam runs round it where it meets the grey-green base. Green `#4d6b4f` or brown `#6b5138`.
- **Rogers.** A square body with rounded corners and nine horizontal ridges, each 12 mm proud. Green `#3f6146`. A hasp and lock sit on the street side.
- **Fibre.** A slimmer dome on a wider split base, with a clear label window 60 by 90 mm. Grey-green `#6d7a6c`.
- **Cross-connect.** Two tall doors with visible hinges, a three-point handle, louvres under a rain lip and a 0.10 m concrete pad. Warm beige `#b9b199`.
- **Hub.** One door, a sloped lid and a small vent. Light green-grey `#8f9a8c`.
- **Power supply.** A lift-up lid, side louvres, a meter window and a grey conduit. Light grey `#a8aaa6`.
- **Lighting supply.** A plain steel post box with a sloped cap, a padlock and a yellow warning label. Galvanised grey `#8b9092`.
- **Kiosk.** White steel panels, double louvred doors, two vent pipes with rain caps, a concrete slab and four yellow posts 1.10 m tall. Off-white `#d9d8d0`.

Colours are chosen. Check them beside real photographs in Clear and Overcast.

**Names.** Press BELL or ROGERS into the lid in plain capitals 18 mm high. Copy no company logo, wordmark or colour mark. The game already uses real local business names, and the wishlist asks for these two. Keep the word in one data field so it can change without a new model.

**Labels.** Each device has an equipment plate with its own number, taken from its ID. Telecom devices carry BURIED CABLE and CALL BEFORE YOU DIG. Powered boxes carry DANGER and ELECTRICAL HAZARD with a bolt. The kiosk carries NATURAL GAS and NO SMOKING. Letters are at least 12 mm high and part of the surface.

**Wear.** Used devices have grass stain to 0.10 m, faded tops and trimmer scars low down. Worn ones add rust runs, a cracked corner and a missing screw. The replacement is visibly cleaner than its neighbours.

**Broken.** The stump shows a cracked flange, a bent steel frame and a spray of coloured pairs, black cable or orange fibre tube, 0.06 to 0.12 m long. Show copper on phone and power devices and thin glass strands on fibre. The crushed cover is folded, with white stress lines on plastic and bright creases on steel.

| Kind | Full, middle, low triangles |
|---|---|
| Each pedestal with stump | 1,600 / 400 / 100 |
| Lighting supply, hub, power supply | 2,000 / 500 / 100 |
| Cross-connect | 4,000 / 1,000 / 100 |
| Kiosk with posts | 6,000 / 1,500 / 100 |

Full detail is used within 12 m, middle to 40 m and low beyond, but only where the reduced model passes the pixel check in the acceptance checks. Low models of all kinds share one mesh and one material, with size and texture cell stored per copy. At 40 m a pedestal is about 0.869 × 677 / 40 = 14.7 pixels tall in the standard capture. Devices are not cut off by distance on loaded tiles.

**Budget.** The first shares for a new item are 32 draws, 100,000 triangles and 32 MiB on desktop, and 16 draws, 50,000 triangles and 16 MiB on touch.

- **Triangles.** At most six devices stand within 40 m of any one device, counting itself. Take two cross-connects and four pedestals at full detail, 2 × 4,000 + 4 × 1,600 = 14,400. Add the other 222 at low detail, 22,200, and 1,200 for shadows. That is 37,800.
- **Draws.** Six near models, one low batch, one shadow batch, one spark batch and one smoke batch make 10.
- **Textures.** Build three `prop` assets, whose limits are 8,000, 2,000 and 500 triangles by level, with each kind a separate part: the three pedestals; the cross-connect, hub and power supply; and the kiosk with the lighting supply. The largest is 4,000 + 2,000 + 2,000 = 8,000. The asset pipeline accepts only PNG maps embedded in each file, which stay uncompressed on the graphics card. Every file carries its own copy, so point all of them at one copy and dispose the rest. Pedestals share three 512 px maps, and cabinets another three. Each is 4 × (4 × 512² − 1) / 3 = 1,398,100 bytes with mipmaps, so six take 8,388,600. One 1,024 px map of labels, stickers and tags takes 5,592,404. The total is 13,981,004 bytes, or 13.33 MiB. Keep geometry under 1.5 MiB.

These are calculated, not measured. The solver's time is counted under the physics item, so compare whole frames with this item switched off.

## Milestones

```json
[
  {
    "title": "Bell, Rogers and fibre pedestals stand on real streets",
    "goal": "Build the three pedestal models and the placement tool, and place all 202 pedestals solid to walkers and cars."
  },
  {
    "title": "Roadside cabinets, lighting boxes and the gas kiosk",
    "goal": "Add the four cabinet kinds, the kiosk with its posts, their labels and their 26 placements."
  },
  {
    "title": "Cars knock them over and powered boxes spark",
    "goal": "Arm, release, topple, crush and damage every movable device under its own limits, with stumps, sounds and sparks."
  },
  {
    "title": "Stickers, tags, wear, leaning posts and repairs",
    "goal": "Give each device its wear and marks by place, and carry a crash through made safe, replaced and restart."
  },
  {
    "title": "Whole map, growth and performance",
    "goal": "Finish coverage and evidence labels for every tile, show surveyed devices in place of inferred ones and meet the budgets."
  }
]
```

## Acceptance checks

### Setup for every check

None of the item exists today. The game already has the capture harness, the physics laboratory (`labs.get(ctx.physics)`) and its test cars. Milestone 1 supplies `node tools/things/utility-cabinets-and-pedestals/check.mjs --through N --out DIR` for N from 1 to 5, and calls `registerCapture('utility-cabinets-and-pedestals', adapter)` with prepare, ready, target, observe and dispose. On loopback only, provide `utilityQA` with `reset`, `advance`, `spawn`, `car`, `mass`, `release`, `punch`, `clock`, `live`, `bucket`, `failAsset`, `failSave`, `restart` and `trace`. Add each call in the milestone that first needs it. Fixtures use production code and an isolated store.

- `car` places the laboratory's own `player` or `traffic` car and steers it with the laboratory's `input`. A test sedan weighs 1,480 kg. Resetting the laboratory sets Clear and 12:00 and hides other traffic and residents, so crash pictures are at noon.
- `clock` replaces the instant this item reads, because the harness holds the game minute still.
- `release` frees a device with no car.

Use a fresh desktop run at 1280 × 720, pixel ratio 1, seed 17, Clear, on 6 October 2026 at 13:00 Toronto time, a Tuesday. Put them in the case fields `when` (`2026-10-06T13:00:00-04:00`), `sky` and `seed`. Put `game`, `fonts`, `terrain`, `pose` and `utility-cabinets-and-pedestals/ready` in `wait`. The adapter's `ready` waits for this item's pages and models. The harness runs 60 updates a second, each with two physics steps.

Poses give east, south, yaw and pitch in radians. Forward is (−sin yaw, −cos yaw). The camera sits straight behind the student and would hide a device dead ahead, so each pose stands to the left and the device appears right of the student. Wide and side views are `fixed` cameras, given as position, then `angles` of yaw and downward pitch. Floors, clear standing room and clear sight lines were traced in the map data, not seen.

- **O**, Old Post Road, is (−819.316, 174.364, 0.363, 0.18), floor 3.211 m. The Bell pedestal is at (−819.54, 171.24), floor 3.322 m, 3.00 m ahead and 0.90 m right. Wide: (−810.74, 6.5, 177.52), angles 0.951 and 0.253.
- **C**, Westmount Road North, is (−386.920, 381.571, 2.304, 0.12), floor 9.188 m. The cross-connect is at (−391.84, 383.58), floor 9.627 m, 5.00 m ahead and 1.80 m right, with its fibre hub beyond it at (−392.91, 382.39). Wide: (−389.17, 13.0, 373.10), angles 2.835 and 0.263.
- **G**, Erb Street West, is (796.556, 969.757, −2.604, 0.08), floor 0.169 m. The kiosk is at (797.23, 975.18), floor 0.308 m, 5.00 m ahead and 2.20 m right. Wide: (787.47, 4.2, 970.52), angles −2.016 and 0.262.
- **L**, campus, is (195.600, 180.289, 1.571, 0.18), floor 0.270 m. The lighting box is at (192.60, 179.39), floor −0.061 m, 3.00 m ahead and 0.90 m right. Wide: (192.60, 3.6, 188.39), angles 0 and 0.332.
- **T**, Frank Tompa Drive, is (−777.22, −676.47, −1.1254, 0.18), floor 15.106 m. The road is straight for 111.674 m. Station s runs from (−781.30, −675.74) along (0.902445, −0.430806). Offset o is positive along (0.430806, 0.902445). Wide: (−783.37, 25.4, −684.72), angles −1.317 and 0.185. Side: (−739.19, 18.17, −703.60), angles −2.696 and 0.322, which looks across the road at station 50 from 7 m.

In every crash test, spawn a copy at T, station 45, offset 0, which is (−740.690, −695.126) with floor 15.389 m. Its front faces the start of the road. The car starts so its bumper meets the device 0.30 s after the clock starts.

### Checks

1. **Milestone 1 at O**, with no input, shows one round pedestal right of the student, standing on grass between the curb and the house, with BELL readable on its lid in a fixed crop from 1.0 m. The wide camera shows it upright and on the ground, not floating or sunk by more than 0.01 m. Place all three kinds 1 m apart beside the approved hydrant at T, and capture front, side and top. Heights are 0.869, 0.831 and 0.869 m and widths are 0.297, 0.267 and 0.231 m, each within 0.005 m. In a grey, unlit crop from 12 m, a reviewer who has read the family table names all three by outline alone.

2. **Milestone 1** runs `place.mjs` twice on the 13 December 2026 map. Both files are identical. They hold 87 Bell, 79 Rogers and 36 fibre pedestals, 202 in all, from 395 spots, with refusals of 149, 23, 9, 8 and 4. Every record says `inferred: true`. A test then confirms each clearance in the pedestal rule for all 202. In a copy, move one home's front by 0.5 m along the road, choosing one whose gaps stay between 6 and 40 m. Only spots on its side of its road, or within 8 m of one that moved, may change.

3. **Milestone 1** starts the student directly in front of the O pedestal, at (−818.475, 174.045, 0.363, 0.18), floor 3.186 m. Press W at 0 s and hold it for 3.0 s. The student's 0.29 m capsule meets the 0.149 m cover after 3.000 − 0.290 − 0.149 = 2.561 m. Walking reaches 1.93 m/s evenly over 0.3 s, so contact is at 2.561 / 1.93 + 0.15 = 1.477 s, within 0.05 s. The student stops and the pedestal does not move. Repeat with Shift held. Then start 0.60 m to either side and walk past without contact. Milestone 3 repeats this against the static body with the same result.

4. **Milestone 1 edge cases.** Reject the Bell model once: a plain green box of the right size and collision appears, the failure names the file, and the next page load replaces it. Give the Thing an invalid placement file: no pedestals appear, one message is logged, and walking and every other feature still work. Stand a copy at T, station 108. Compare automatic detail with this item's own forced full detail at 3, 11, 13, 39, 41 and 100 m along the road. Outlines are identical and colour channels differ by at most 1 of 255. If not, move that change of detail farther out.

5. **Milestone 2 at C** shows a beige two-door cabinet with a smaller hub 1.60 m from it, centre to centre within 0.02 m, both on concrete, with no gap under either pad. The wide camera shows both clear of the road and any walk. **At G** a white kiosk stands on a slab inside four yellow posts, with NATURAL GAS readable. **At L** a grey box stands 1.30 m from its lamp. Take the wide view at each. Sizes match the family table within 0.005 m. The file holds 13 boxes, 6 cross-connects, 3 hubs, 3 power supplies and 1 kiosk, 26 in all.

6. **Milestone 2** drives the car straight at a kiosk copy at T, without its posts, at 5 m/s. The kiosk does not move, and the car stops or rebounds without entering it by more than 0.02 m. At G, walk round the kiosk and between two posts. The gap between posts is at least 0.90 m, and the 0.58 m wide student passes. Run and jump at the kiosk: the student may climb onto its top and can step off again. No other device can be climbed.

7. **Milestone 3 at T** finds each limit with central hits by the player's sedan, coasting. At the "holds at" speed in the family table the joint is unbroken after 2 s and the device is within 0.05 m of home. At the "goes at" speed it breaks within two physics steps of first contact. Test all seven movable kinds. At 1.5 m/s no device is armed and none moves. A car at offset 2 passing a copy at offset −2 at 13.9 m/s arms nothing. Then hit a pedestal with a 7 kg mass at 8 m/s and a 75 kg mass at 3 and 6.4 m/s: it holds every time. With 21 standing devices in range and no car near, exactly 21 static bodies and no movable ones belong to this item.

8. **Milestone 3 at T** hits a Bell pedestal at 13.9 m/s and holds the brake from contact. The cover leaves its base, tips over, is not crushed, and sleeps on its side 11 to 27 m from home, within 9 s. The car loses at most 0.40 m/s to the contact itself. The stump stays, 0.14 m tall. Capture the side view at contact and 0.10, 0.30 and 1.0 s later, and the wide view at rest. Then get out and walk into the cover: it moves. Repeat with the cross-connect: it sleeps 10 to 17 m away.

9. **Milestone 3 at T** repeats at 13.9 m/s, coasting. The Bell cover is crushed 0.30 s after the release, within 0.05 s, passes under the car and sleeps 5 to 9 m from home. No part of it shows above the bonnet or through the floor in the side view. Just after contact the car keeps at least 13.5 m/s. Repeat with the lighting box: 5 to 8 m, and at least 12.9 m/s. A resident's car, which brakes while its driver is stunned, crushes the cover too. The cross-connect is never crushed, and the car moves at 6.0 to 10.0 m/s one second after contact. Put a fixed plate where the crushed cover would go: the old shape remains until the plate is removed.

10. **Milestone 3 at T** reads condition after the first contact, within 2 points, using the 1,480 kg sedan. At 5 m/s Rogers has 88 points and the kiosk 94. At 13.9 m/s Bell has 31, Rogers and the cross-connect 66, and the kiosk 83. At 0.74 m/s nothing loses any. Call `punch` on a fresh Bell five times, at 20 points each. After two it has 60 points and leans 4°, after four it has 20 and leans 12°, and the fifth opens it. Then play it by hand. Fists pass over a pedestal, and ten punches bring down a cross-connect. Swap a damaged device between static and armed ten times: its condition does not change.

11. **Milestone 3 at T** releases a live lighting box with a resident's car at 13.9 m/s, with the student standing 2.5 m to the side. Sparks start in the same update as the release, with 12, 8 and 4 at 0.00, 0.20 and 0.45 s, and none remains after 1.15 s. Smoke ends at 4.0 s. The sparks and smoke cost no health. A second hit makes no sparks. Repeat with `live` false, and with a Bell pedestal: no sparks at all. Call `release` on three live boxes in one update: at most 48 sparks exist, and the third shows its flash and smoke. Repeat with the same seed and require identical spark positions at 0.30 s. Capture the L pose with `when` at 21:00 and the box freed by `release`.

12. **Milestone 4 at O** shows a sticker and no tag on the Bell pedestal, because its draws there are inside 15 and outside 6. At C the cross-connect has both. Over all 228 devices the counts are 45 with stickers, 25 with tags, 31 brown Bell and 17 leaning, and 55 clean, 136 used and 37 worn. Capture used, clean and worn copies from 2 m at T. View one tag from 20° off the surface: it follows the ridges and has no edge standing clear of the box. The leaning Rogers at (−1066.60, 177.97) on Academy Crescent tilts between 3 and 9° away from the road.

13. **Milestone 4 at O** calls `release` on the Bell pedestal with `clock` at Tuesday 6 October 2026, 13:00, and lets it settle. Move the student 100 m away and set `clock` to each time in turn, capturing O as a separate case with the same saved state. At 07:59 on Wednesday 7 October nothing has changed. At 08:00, 19 h after the crash, the cover is gone and an orange bag 0.45 m tall covers the stump. At 07:59 on Friday 9 October it is still there. At 08:00 a clean pedestal stands on the same spot within 0.005 m, with no sticker. Repeat from Friday 9 October at 13:00. Monday 12 October is Thanksgiving, so the bag comes on Tuesday 13 October at 08:00 and the new one on Thursday 15 October at 08:00. Then stand 5 m away looking at the spot and step `clock` past 08:00: nothing changes until the camera has looked away for 10 s of play. A Node test covers the Civic Holiday, which still counts as a business day here.

14. **Milestone 4 at T** restarts at each stage: falling, down, crushed and made safe. Each returns once, with one body, in the same pose within 0.005 m and 0.5°, and a falling device returns at rest on the ground. Fail one save and restart: the previous committed state returns. Send a repair with an old receipt: nothing changes. Hit a down device again, then let its repair finish: it is replaced at the first crash's time. Park a car on the spot at replacement time: the bag stays until the car leaves, then the device returns within 10 s. Travel 300 m away and back with a pedestal down: it is still down in the same place.

15. **Milestone 5** captures the O and C poses and their wide views again, then one player view of a pedestal on every street that has one. Each stands clear on the ground, and `homes.json` gives every loaded tile a coverage state. Add a test survey row 5 m from an inferred Bell pedestal: only the surveyed one shows. Break the inferred one first and add the row again: it is swapped only after its repair. Add rows tagged transformer, switchgear, traffic control and waste: none appears. Run the tool, not the game, on a test tile that contains a resolved row for the Bell cabinet at (−1741.34, 609.43) and one gas station outline: each appears once, with its own evidence label.

16. **Milestone 5** registers its cost with `registerCost` and follows the performance budget procedure at the busiest spot, (−1160, 240) by Academy Crescent, where 21 devices stand within 120 m. Do three runs with a control and no observer in the timed run, on desktop and on a touch profile at 844 × 390. This item adds at most 32 draws, 100,000 triangles, 32 MiB and 1 ms at the 95th percentile on desktop, and 16 draws, 50,000 triangles, 16 MiB and 2 ms on touch, with its share of solver time included. The scene limits are 20 ms at the 95th percentile and 50 ms at worst on desktop, and 35 and 70 ms on touch. Uptown already reached 30.6 ms in the street prop instancing record, so also time an unchanged build and report its overrun separately. In a second run at T, release 20 pedestals and two live boxes in one pass with no braking. At most eight movable bodies exist at once and the same limits hold. Time one `replaceWorld` call and one arming on the way. Travel away and back ten times: bodies, joints, active barriers, hidden faces and listeners return to their first counts, and memory is within 1 MiB.

At every milestone run `npm test`, which covers only `tests/`. Then run `node --test` on the tests beside the physics, damage and player controller code.

## Out of scope

- Green transformers, switchgear and their outages belong to `pad-mounted-transformers`. Traffic signal cabinets belong to `traffic-signal-cabinets-and-detectors`.
- Meters and cable boxes on houses belong to `house-exterior-services`, and wall equipment on shops to `commercial-building-services`.
- Dark lamps, dead phones and lost internet belong to `power-outages` and `downed-wires-and-outages`. This item only reports what was cut.
- Gas leaks, fire and blasts belong to `explosions-and-blasts`. Substations belong to `electrical-substations`, where touching live equipment can hurt.
- New graffiti, murals and wrapped boxes belong to their own items. Yellow posts elsewhere belong to `bollards`.
- Opening a cabinet, splicing cable and utility jobs belong to the job items. No device has a use action here.
- Overhead lines and pole-mounted boxes belong to `utility-poles-and-wires`.
- Repair workers and trucks belong to `damage-repair-crews` and `utility-company-trucks`.
