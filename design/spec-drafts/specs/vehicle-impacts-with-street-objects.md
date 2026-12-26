# Vehicles hitting poles, hydrants, fences and buildings

## Summary

This is the rule that decides what happens when a car meets something fixed or standing in the street. Signs snap, street lights and hydrants shear at their bases, bins and boxes are flattened, fences and hedges open up, and trees, utility poles and buildings stop the car dead. Each strike makes one paired result, so the car and the object are damaged by the same speed and masses. Resident drivers who hit something stop and wait, speed away or carry on, and the same person does the same thing in the same circumstances. The player gets no message and keeps full control of the car.

## References

I read or queried these on 24 December 2026. "Counted" timings were measured frame by frame by the dependency specs named beside them, not by me. "In Node" means I ran the formula, or a read-only script over the real map, traffic and solver code, with no drawing, streaming, people or other features. I did not run the game, a browser or any video.

How GTA V looks:

* [Car into a light pole](https://media1.tenor.com/m/IXtp6WukrUwAAAAC/crash-into-light-pole-trick.gif), 20 fps, counted in [breakable street props](breakable-street-props.md): the nose reaches the base at 0 s, the car overlaps the shaft at 0.20 s, the arm crosses above the car at 0.75 s and the lamp head is down at 0.95 s. Take the car driving on through the pole with no bounce.
* [Truck at a fence](https://media.tenor.com/aDiC0-xDCMkAAAAM/grand-theft-auto-grand-theft-auto-v.gif), file dated 28 February 2024, 10 fps, counted in the same spec: the fence is straight at 0 s, split at 0.10 s, in loose pieces at 0.50 s and spread out at 0.70 s, while the next fence section stays up. Take the local opening.
* [Car over a curb and into a pole](https://media1.tenor.com/m/o28g2M7quH8AAAAC/gta-accident.gif), 50/3 fps, counted there: contact at 1.200 s and the car clear at 1.380 s. Take the short contact.
* [GTA Wiki, Street Accessories](https://gta.wiki/w/Street_Accessories), edited 2 November 2026: some lights yield and utility supports do not, and hydrants leave water. Take the split between things that yield and things that do not. [Grand Theft Wiki, Vehicle Damage](https://www.grandtheftwiki.com/Vehicle_Damage), 2015: bumpers fall off and engines cut out.

How real street hardware behaves:

* US highway administration material on breakaway supports: [media 23316](https://highways.dot.gov/media/23316), [report DOT 983](https://rosap.ntl.bts.gov/view/dot/983/dot_983_DS1.pdf) and [Dinitz, Safer Roads Conference 2014](https://saferroadsconference.com/wp-content/uploads/2016/05/Tuesday-am-MA-6-Dinitz_Arthur_139_V1_2014228-Safety-Hardware-and-Materials-for-Safer-Forgiving-Roadways.pdf). I could read only the search extracts because the sites refused my request. They give a low-speed test at about 32 to 35 km/h with a small car, a second at 100 km/h, and a stub no taller than 100 mm. Take the low-speed test as the speed at which a small car must break a street light.
* [Chain Link Fence Manufacturers Institute, Tested and Proven Performance](https://chainlinkinfo.org/wp-content/uploads/2019/07/CLF-TP0211_Tested_and_Proven_Performance-2014-new.pdf), 2014: security mesh stopped a 4,000 lb vehicle at 20 mph within 4 to 7.5 ft. Security fence therefore keeps its own stronger profile.
* [Thunder Bay hydrant crash](https://tbnewswatch.com/local-news/suv-crash-knocks-off-hydrant-blocks-traffic-on-balsam-street-13167332): a car knocked off an Ontario hydrant. Real ones normally do not gush when sheared. This game keeps the GTA water column because the wishlist asks for it.

What real drivers do:

* City of Chicago, [Traffic Crashes](https://data.cityofchicago.org/Transportation/Traffic-Crashes-Crashes/85ca-t3if), updated to 23 December 2026. For crashes in 2025 whose first event was hitting a fixed object there were 4,493 reports, and 721 drivers left (16.0%). By hour the share was 221 of 1,088 from midnight to 05:00 (20.3%), 53 of 284 from 05:00 to 07:00 (18.7%), 315 of 2,327 from 07:00 to 19:00 (13.5%) and 132 of 794 from 19:00 (16.6%). By damage it was 32 of 305 at $500 or less (10.5%), 66 of 511 from $501 to $1,500 (12.9%) and 623 of 3,677 above that (16.9%). Take these shares. They count only reported crashes.
* Ontario [Highway Traffic Act](https://www.ontario.ca/laws/statute/90h08), section 201, read through [this copy](https://legalreference.ca/law/ontario-highway-traffic-act/201-notification-of-damage-to-trees-fences-etc): anyone who damages a shrub, tree, pole, light, sign or fence on the highway must "forthwith report the damage to a police officer". There is no minimum value. Take the duty to stay and report.

Project contracts used here are [breakable street props](breakable-street-props.md), [physics](physics-and-ragdoll.md), [damage model](damage-model.md), [sign posts](sign-posts-and-hardware.md), [traffic signals](traffic-signals.md), [vehicle handling](vehicle-handling-physics.md), [vehicle framework](vehicle-framework.md), [building layers](building-destruction-layers.md) and [perception](perception.md). Vehicle damage and struck-by-vehicle have only wishlist entries.

Built on 24 December 2026: physics, the damage model, perception, the resident model, the game clock, save-state and the capture harness. Only specs: breakable street props, sign posts, traffic signals, street lights, vehicle handling, vehicle framework, building layers and personality traits. There is no `registerProp`, no `commitImpact`, no breakable pole, sign, hydrant, fence, hedge or tree in the game today, and a car that hits one stops while only the car takes damage. The queue holds this item until its four dependencies are finished: physics, breakable street props, vehicle damage and struck-by-vehicle.

## Player experience

I clip a parking sign at 30 km/h while turning. It snaps at the ground and goes over the hood. The car barely slows, and the bumper has a scrape. I keep driving. An hour later the sign is still lying on the grass.

At 50 km/h I run wide into a street light. The base lets go, the car carries on underneath, and the pole comes down behind me. The front of my car is dented. I hit the next pole, a wooden utility pole, at the same speed and the car stops where it is. The pole is scuffed and still standing. I press reverse and the car backs off normally.

If I creep into the same street light at 20 km/h it holds. It leans a little, my car stops, and if I hit it again it comes down. Heavy vehicles break things sooner, small cars later, and scraping along a wall does less than driving into it.

Driving through the park fence tears out one section. A hedge goes flat where the car went through and stays up on both sides. A hydrant shears off and a water column stands in its place.

A resident gets shunted into a pole across the street. He sits still for a second, backs off it, puts his hazard lights on and waits there. The next morning somebody else hits a sign, reverses, and is gone before anyone reaches the curb. Nothing on the screen scores it.

## Behaviour and numbers

All values without a source are **chosen**, with the reason beside them. Units are metres, kilograms, seconds and metres per second. The solver step is 1/120 s. "Dose" and "condition" are the damage-model terms: a dose is an integer from 0 to 200, and a part's condition runs from 100 (sound) to 0 (broken).

### What counts as a strike

A strike is one physics contact episode between a vehicle body and a street object, wall or terrain-fixed solid whose closing speed is at least 0.75 m/s. That is the damage model's own floor. Closing speed is measured along the contact normal, so scraping along a wall at 14 m/s with 2 m/s of sideways motion is a 2 m/s strike. Catching a post with one corner of the nose is not a scrape: the normal still points along the car, so it counts at full speed.

These are never strikes: a wheel or the car's underside on terrain or a curb, a parked car resting against something, separating contacts, and vehicle against person, animal or vehicle. Today the underside of every car body is 0.16 m above the road and it does catch real curbs. The rule in vehicle handling that ignores terrain below 0.30 m is not built, and it will cover terrain only. Anything else lower than 0.30 m still hits the body, so this item must remove its own low leftovers from car collision.

One episode gives one result for each distinct object. It ends when physics ends the episode, after two steps with a gap above 2 mm. A car that stays pressed against a pole with the throttle down does no further damage. A car that bounces clear and is driven back in makes a second, weaker strike. In Node a sedan that hit a block at 16.3 m/s with the throttle held came back 1.3 s later at 2.5 m/s, a dose of 12, then stayed put. Backing off and hitting it again is a new episode.

Everything below uses the vehicle's real mass, m, with m capped at 4,000 kg in the dose formulas because the damage model caps it there. Real mass still governs motion. The current cars are 1,480 kg (sedan), 1,980 kg (utility), 1,150 kg (hatch) and 1,380 kg (sport). Parked and player cars vary by up to 6%, and electric ones weigh 16% more.

### Three kinds of object

**Rigid.** Trees, utility poles, bollards, concrete blocks, locked dumpsters, masonry, retaining walls, bridge rails and buildings do not move or break loose here. The solver stops the car. Forward speed after a square contact is zero or slightly backward, never more than 0.14 of the closing speed, which is the vehicle contact's existing rebound. At 13.89 m/s (50 km/h) that is at most 1.94 m/s, and in Node it was 1.66. Off-centre hits turn the car around the object as they do now.

**Yielding.** Signs, street lights, hydrants, signal poles, fence bays, hedge sections and bolted boxes hold below a release speed and let go at or above it. They then join the car's motion with their own mass.

**Loose.** Cones, bins and unbolted boxes have no support to break. They are pushed from first contact, and a hard enough hit flattens them. Today's bins are fixed 0.297 m circles, so they count as loose only after their owner registers them as moving bodies.

The family table is the same for both cities. The release speed is stated for a 1,500 kg vehicle.

| Object | Release speed | Mass set free | Reason for the speed |
|---|---|---|---|
| Sign on a post | 4.0 m/s | From the sign ledger, 12 kg used in examples | A thin post should fall to any real driving hit. |
| Hedge, per metre of run | 3.0 m/s | 60 kg per metre, bent rather than thrown | A car should push through, and creeping should not. |
| Fence bay | 5.0 m/s | 30 kg | Breaks from about 18 km/h, faster than parking. |
| Fence post struck directly | 6.5 m/s | 25 kg plus the bays it held, 55 kg with one bay | Stronger than the bay beside it. |
| Mailbox, cabinet or news box on a fixed shoe | 6.0 m/s | 35 kg cabinet, 18 kg news case plus its papers | Heavier bolts than a sign post. |
| Street light, breakaway foot | 8.0 m/s | 100 kg single, 110 kg twin | A 1,150 kg hatch then needs 9.14 m/s, or 32.9 km/h, inside the real low-speed test range. |
| Hydrant | 10.0 m/s | 65 kg | A short iron body should need a proper crash. |
| Traffic signal pole on its base link | 10.0 m/s | From the signal owner, 150 kg used in examples | It is larger than a street light. |

Masses come from the object's own owner whenever it supplies one. The table masses match the breakable-props fallbacks. A security fence, a guide rail, a steel bollard or a shelter frame uses no row here. It keeps its owner's profile, and if the owner gives none it is rigid. A family name that is not in this table and has no profile is refused when it registers, with the name in the log, and that object is rigid.

### The release rule

The support's dose is

`supportDose = min(200, floor(100 × v / R × sqrt(min(m, 4000) / 1500) + 0.000001))`

where v is the closing speed capped at 40 m/s and R is the release speed above. The tiny addition only stops an exact threshold rounding down. A support made of sheet metal has 50 condition and divides the dose by 2, and a plastic insert or timber post has 100 and divides by 1, so in both cases a dose of 100 breaks a sound support and 99 leaves it with 1. Damage adds up, so two hits of 50 also break it.

| Object | Sedan | Utility | Hatch | 4,000 kg or more |
|---|---|---|---|---|
| Hedge | 3.03 | 2.62 | 3.43 | 1.84 |
| Sign | 4.03 | 3.49 | 4.57 | 2.45 |
| Fence bay | 5.04 | 4.36 | 5.72 | 3.07 |
| Box | 6.05 | 5.23 | 6.86 | 3.68 |
| Fence post | 6.55 | 5.66 | 7.43 | 3.99 |
| Street light | 8.06 | 6.97 | 9.14 | 4.90 |
| Hydrant, signal | 10.07 | 8.71 | 11.43 | 6.13 |

These are the lowest speeds, to 0.01 m/s, at which one hit breaks a sound support.

**This replaces one number in the breakable-props contract, only for vehicle strikes and only on the support.** Under the general impact rule a sedan would need 20.14 m/s (72 km/h) to break any support in one hit, which would leave hydrants and signs standing after ordinary city crashes. The damage model already accepts a whole-number `dose` from 0 to 200 on an impact in place of its own formula, and this item uses that. People, tools, thrown objects, loose vehicle parts and falling debris still use the general rule. The breakable-props checks that expect a 20 m/s threshold must run with this item's producer turned off.

Below release the object shows its owner's stages. A street light with 25 to 74 condition leans 4 degrees and with 1 to 24 leans 12. Signs, fences and boxes use their own stages. The car is stopped as by a rigid object.

At release the object must not first act as a wall. Before the contact is solved, this item works out the dose, and if the support will break it asks physics to solve the contact against the freed mass M instead of a fixed body, with no rebound. Physics cannot do this today. The addition is listed under Interfaces. In a square hit the common speed afterwards is `v × m / (m + M)`. For the sedan at 13.89 m/s that is 13.78 m/s after a 12 kg sign, 13.61 after a fence bay, 13.31 after a hydrant and 13.01 after a single street light. For the lightest car at the light's threshold, 9.14 m/s becomes 8.41. These match the solver in Node when the pair's rebound is 0. With the usual 0.14 the car leaves slower and the piece flies ahead of it, so the zero must be part of the request. Off-centre hits and spin come from the solver. The freed piece gets no extra push.

Owners leave stubs of 75 mm (sign stem), 152.4 mm (splice) and 200 mm (signal pole). The tallest would catch the body at 0.16 m. So every stub registers with car bodies left out of the groups it accepts, and cars pass over all of them. People and loose pieces still touch it.

If a car hits several supports in the same step, each is decided on its own from the speed before contact, and all that break are solved together with their summed mass. Physics reports one episode for each, so this item gathers the car's strikes of that step and sends one batch with one entry for the car. If one of them holds, the car is stopped by that one and the others still take their doses.

### Crushing loose and boxed objects

A cabinet, bin or news case is also flattened, going straight to its owner's broken stage, when

`shellDose = min(200, floor(100 × v / C × sqrt(min(m, 4000) / 1500) + 0.000001))`

reaches 100 for a sound shell. C is 8.0 m/s for a light plastic or wire bin and 12.0 m/s for a sheet metal mailbox, news case, barrel or cabinet, chosen so bins collapse in a city crash and steel boxes need a faster one. The sedan crushes a bin from 8.06 m/s and a mailbox from 12.09. Below that the shell takes the smaller dose and shows its dent stage. A box can therefore be knocked off its shoe without being crushed. Contents spill only through the box owner, and mail never becomes free loot here.

A mobile dumpster is pushed with its real mass and the ordinary 0.14 rebound, because nothing is being released. An unlocked 900 kg empty one hit squarely by the sedan at 13.89 m/s leaves at 9.85 m/s with the car at 7.90, before friction.

### What the car takes

The car's dose is the smaller of two numbers, so breaking through is never worse than being stopped.

* Stopped dose: `floor(v × sqrt(min(m, 4000) / 60))`, the general rule for hitting something fixed. It is used in full for rigid objects and for supports that hold.
* Broke-through dose: the larger of `floor(5 × R)` and `floor(v × sqrt(M / 60))`, with M the total freed mass. The first part is the cost of breaking the support. It equals the stopped dose at the release speed for any vehicle, so there is no jump at the threshold. The second is the cost of throwing the piece.

When several supports break together use the largest breaking cost and the summed mass. Loose objects use only the throwing part, again capped by the stopped dose.

| Strike by the sedan | 8.33 m/s (30 km/h) | 13.89 m/s (50 km/h) | 27.78 m/s (100 km/h) |
|---|---|---|---|
| Sign, 12 kg | 20 | 20 | 20 |
| Fence bay | 25 | 25 | 25 |
| Hedge, three metres | 15 | 24 | 48 |
| Street light | 40 | 40 | 40 |
| Hydrant | 41, it holds | 50 | 50 |
| Rigid object | 41 | 68 | 137 |

A sheet metal panel loses half the dose, rounded down, so the rigid hit at 100 km/h takes 68 of a sound bumper's 100 and the sign takes 10. At 40 m/s, the cap, a rigid object gives the sedan 198 and a single light gives 51.

Damage goes to one vehicle part. This item sends that part, the point, the normal, the closing speed, the dose and the struck shape (post with its radius, bar, flat face or soft) so vehicle-damage-and-deformation can wrap a hood around a pole and push it flat against a wall. Until that item exists, the current damage-model car parts take the dose: bumper, panel, windshield, side glass and engine.

This item picks the part itself. Today the damage model uses the single contact point with the most impulse. Against a tall post that point can be either the lowest or the highest of several equal ones. In Node, sedans meeting eight different stop signs head on were billed twice on the bumper and six times on the windshield, where laminated glass turns 63 into 157 and breaks. The chosen rule is steady: if the normal lies within 45 degrees of the car's long axis the part is the bumper, front or rear, and otherwise it is the panel. Glass takes it only when the struck solid starts more than 0.15 m above the middle of the body, like a low beam.

No front hit reaches the engine part today, so nothing here breaks an engine until vehicle-damage-and-deformation passes damage inward. A broken engine already stops the player from driving, through `drive.operable`. Resident traffic never reads it, so milestone 4 adds that.

### What a rigid object takes

A utility pole takes the stopped dose divided by 4 once breakable-street-props has registered it as steel, and stays up and wired even at zero condition. Today it has no condition. A building takes the hit on the first intact layer only and always stops the car, even if that layer breaks. The next layer needs another hit. Building layers are only a spec. Today shell walls are damage-model parts that never open, and shell glass is a part that does. A tree takes no condition loss here. Every trunk stops the car until destructible-vegetation supplies a rule for small ones. All 16,190 current trunk circles are at least 0.085 m in radius.

### Fences and hedges

The current map builds each fence as spans of at most 9 m with one collision line. One span is one bay until the fence owner supplies real bays and posts. Breakable-street-props adopts the 545 built spans as its bays and leaves hedges out, so it owns broken fences and this item owns broken hedges.

Breaking a span has to open it in three places. The barrier's `breached` flag opens it to walkers, `Physics.blocked` and the camera. Physics does not read that flag, so `replaceWorld(id)` must also hide the solver's copy, under the `outdoor/…` id that `faceId` returns. Sight does not read it either: `src/things/perception/scene.ts` still counts a breached barrier as solid, so milestone 3 makes it skip them. The spans on either side stay.

The current map builds 14 hedge spans, each one barrier 0.27 m in radius and one drawn box 0.669 m wide. The hedges of the arts quad are separate barriers. Divide a span of length L into `max(1, round(L))` equal sections, so 8.01 m gives 8 sections of 1.001 m and the shortest span, 1.47 m, gives one. `streetSpan` in `src/site.ts` is changed to register one barrier and draw one box for each section along the same line, so an unbroken hedge looks and blocks as before. A section takes part when the car's swept body overlaps it.

A broken section is drawn 0.15 m high, just under the car's 0.16 m underside, and has no collision for cars, people or thrown things. It stays flat until a groundskeeping or vegetation owner restores it. When destructible-vegetation or a hedge item is installed it takes over the hedge and this fallback is removed.

### Order of rules when two could apply

1. If a person and an object are touched in the same step, each contact goes to its own owner, the earlier contact time first. struck-by-vehicle decides everything about the person and about the driver's response to hitting them.
2. An object's own declared vehicle profile beats the family table. The family table beats the general impact rule. An unknown solid is rigid.
3. A support that has already broken cannot break again. A second car hitting the stub or the loose pole makes an ordinary loose or low-object contact.
4. The physics solve owns all motion. This item never sets a speed, except by asking for the freed mass before the solve.
5. Exactly one producer submits a strike. The claim is made inside the solve, before physics publishes the step's events, because the damage model's own listener was added first and hears each event before this item does. It skips a claimed pair. This item binds its own producer name, since `physics-and-ragdoll` is already taken and a second binding throws.

### Resident drivers

The timeline starts at contact, 0 s.

**0 s, stunned.** The driver brakes and does nothing for `min(1.6, 0.12 × v)` seconds, the existing rule. That is 0.36 s at 3 m/s, 1.0 s at 8.33 and 1.6 s from 13.34 up. The same line in `Cars.impact` runs for any contact above 0.75 m/s, including a person or a scraped curb. Only a strike as defined above goes on to a decision.

**End of the stun, decide.** The severity is the car's dose in this strike, D.

* If D is below 10 and nothing was released or broken, it was a tap. The driver pauses 1.5 s, chosen as a look in the mirrors, backs clear and drives on. For the sedan this is below 2.02 m/s.
* Otherwise work out the chance that this driver leaves: `leave = clamp(hour + damage + temper, 0.02, 0.60)`.
  * `hour` is 0.203 from 00:00, 0.187 from 05:00, 0.135 from 07:00 and 0.166 from 19:00, from the Chicago table.
  * `damage` is −0.055 for D from 10 to 24, −0.031 from 25 to 59 and +0.009 from 60, which are the three Chicago damage shares minus the overall 0.160. The dose limits are chosen to match a scrape, a dented front and a wrecked front.
  * `temper` is 0 today. When personality-traits, now only a spec, exists, add +0.10 for sneaky, +0.06 for selfish, −0.06 for honest and −0.04 for kind, and clamp the sum to ±0.15. These are chosen.
* Compare with the person's own fixed number, `character(id).resolve` in `src/encounters.ts`, where a driver's person number is 800000 plus the traffic driver's `id`. It runs from 0 to 1 and never changes. If it is below `leave`, the driver leaves. Low resolve already means someone who runs rather than fights. Of the 100,000 person numbers from 800000, 14,463 fall below 0.144, so the shares hold.

A driver with 0.045 leaves every time it is more than a tap, one with 0.128 leaves a bad crash at noon but stays after a noon scrape, and one with 0.296 always stays, because the largest total without traits is 0.212.

* A leaver with D below 25 **drives on** as if nothing happened. A leaver with D of 25 or more **flees**.
* A driver who was hit by another vehicle within the last 2.0 s was pushed. That driver always stops. The blame goes to whoever hit them.
* A caller such as resident-crash-rates-and-causes may say that the driver must stay or must leave, for example a stolen car. That beats the calculation.
* A car that cannot drive always stops, whatever the person wanted. It cannot back off either.

**Clear the object.** Every outcome begins the same way if something solid is within 0.5 m ahead. The car reverses until the gap is 1.5 m or 4.0 s have passed, at up to 1.5 m/s when stopping or driving on and up to 3.0 m/s when fleeing. It first checks the swept space behind it. If a person, car or solid is in the way it waits and retries every 0.5 s. After three failed tries it stops where it is with its hazard lights on. Today a resident drives back into the pole when the stun ends. In Node a driver who hit a block at 13.9 m/s hit it again 2.8 s later at 1.9 m/s and then sat against it for good.

**Stop.** Hazard lights start at the decision. If the car can roll, it moves up to 1.0 m toward the curb side of its lane within the next 15 m. It then holds for 60 s, chosen as long enough for the player to walk over. Traffic behind passes only where the road has a second lane in the same direction, as with a parked car today. On other streets it queues for those 60 s. During this time driver-reactions-after-crashes may take the driver over to get out, inspect, argue or call. If nobody takes over, the hazards go off and the car drives away normally at 60 s. A car that cannot drive stays with its hazards on for 1,800 s of play, then stays dark until a tow or repair owner removes it, or it leaves the streamed area. On a street with no second lane that would jam traffic, so there it is taken away after 120 s, at the first moment it is out of the camera's view and more than 40 m from the player. Both numbers are chosen.

**Flee.** After reversing, the driver goes around the object and drives at up to 1.25 times the lane's limit for 20 s or 250 m, whichever comes first, and takes the first available turn. Following distance, people and signals still apply.

**Drive on.** After reversing, the driver goes around and continues at the normal speed.

If the car ends more than 4.0 m from its lane or turned more than 60 degrees away from it, the lane steering cannot recover it. It gets the same three attempts to back and turn toward the lane, then counts as stopped.

### The player

The player keeps throttle, brake and steering throughout, including reverse. There is no stun, prompt, camera takeover or automatic stop.

Each strike by the player that releases or breaks something opens a small case with the object, place, time and direct witnesses. If the player's body stays within 50 m for 60 s, or a later phone or police owner calls `reportCase(id)`, the case closes as "stayed". Nothing calls `reportCase` today. If the player goes beyond 50 m first, it closes as "left". Both numbers are chosen to match the resident hold. Collision-handling, crime-vandalism and insurance judge the case later. Until one of those exists, a break seen by at least one direct witness calls the current `city.state.incident` once, as "Property damage" with a $30 fine, chosen between the existing $25 assault and $45 vehicle collision fines. That call also adds a report, lowers each witness's trust to −1 or less and adds a line to the wallet history, as every incident does. With no witness it is not called at all, because it writes a history line even when nobody saw. Rigid objects that merely lose condition open no case.

Direct witnesses come from a question of this item's own. The existing crash question needs the player's torso and face, and a seated player's are hidden by the solid copy of the car around him, so it can never name a witness for this. Ask `Perception.prepare` about two `motion` points, both required: `vehicle`, 0.25 m above the middle of the roof, and `contact`, at that height and 0.5 m back from the struck object toward the car. The action is `vehicleImpact` and the actor is `player`. For a resident's strike the actor is that resident's id, or none if the registry has no record. A witness is anyone whose returned facts name that action, which needs a clear line, the usual 55 degree half view and no more than 4 m in darkness to 40 m in clear daylight. `incident` needs numbers, which come from `prepared.numbers`. A person it has no number for cannot be fined for.

### Sound, water, sparks and light

This item draws and plays nothing. Water columns, lamp failures, sparks, loose pieces and their sounds follow the breakable-props timings. Perception receives one `vehicleImpact` sound at the `contact` point with that item's default range of 64 m, in the same prepared question.

## States and edge cases

A strike moves through these states.

| State | Leaves when | Next |
|---|---|---|
| Predicted | Doses and the claim are worked out in the hook before the response | Solved, or dropped if physics publishes no impact |
| Solved | The contact response is accepted | Committed |
| Committed | Both sides return one receipt | Closed when the episode ends |
| Refused | An owner rejects the batch | Revisions are read again and it is sent once more. A second refusal damages neither side, puts the object and its collision back at the next step and is logged. The car keeps its solved motion |

A resident driver moves from driving to stunned, clearing, then holding, fleeing or driving on, and back to driving.

* **A person in the way.** The car's stopping or release does not move people. The loose piece and the water have their own contacts with them. A reversing resident waits for people.
* **Walls and floors.** Contact is with the first solid along the swept body on the same level. A car cannot damage a hydrant behind a wall or a sign on a bridge above it. An open gate or door is not hit. A shut one is, through its own owner.
* **Very slow and very fast.** Physics still reports a contact at 0.74 m/s, and this item drops it. At 0.75 m/s the sedan takes 3. At 40 m/s and above speed is capped for doses and the solver still uses the true speed. Fast movement uses the existing swept test, so a thin post is never skipped.
* **Tiny and huge vehicles.** Anything with no mass or a non-finite mass is refused and treated as rigid contact with no damage. A 12,000 kg bus uses 4,000 kg in the dose and 12,000 kg in the motion, so it loses 0.8% of its speed to a street light.
* **Two cars, one pole.** The first contact time wins. If both touch in the same step, sum their support doses once and share the release. Both cars take their own dose.
* **Parked cars.** A parked car shoved into a sign follows the same rule using its real closing speed. It has no driver, so there is no decision.
* **A second hit during the response.** A driver hit again while holding, clearing or fleeing starts again at the stun. The later decision uses the larger of the two doses, so a wrecked car is not judged by its last tap.
* **The driver is pulled out, dies or leaves.** The response ends at once and the cabin owner has the car. A driver who returns to a car that was holding resumes ordinary driving.
* **The player takes a resident's car.** The response ends. The case for the earlier strike keeps the resident as its driver.
* **Player pushes a resident into something.** The resident stops and the player's vehicle is recorded as the cause.
* **Stuck against several things.** Three attempts, then hold. A car never passes through a solid to escape.
* **Upside down or in water.** The driver cannot drive, so the car holds with hazards, and other owners handle the occupants.
* **Missing owners.** If a street object has no registered breakable part it is rigid, exactly as today, and is logged once by family. If physics refuses the freed-mass request, that contact is solved as rigid, the support dose is held to 99 so it cannot break behind a stopped car, and it is logged. If hazards cannot be drawn, the car holds without them.
* **Leaving and coming back.** Broken objects and car condition are saved by their owners when they change. Flat hedge sections are saved here by span position and section number, so they survive the span being streamed out and rebuilt. If a saved record fails this item's `accepts`, the item starts empty and the host leaves the old record alone, so nothing new is saved over it that session. The case list is saved and holds at most 64 open entries, chosen as far more than one session needs. At the limit the oldest closes as "left". A resident's response is not saved. After a reload that driver is ordinary traffic, and the damage remains.
* **Streaming.** If the player goes far enough for a resident's car to be released, the response ends there. For drivers simulated far away, resident-crash-rates-and-causes can ask for the same outcome from speed, mass and object without any physics.
* **Start, stop and failure.** Every feature starts together. If this one, or any of its `requires`, throws in setup, the host stops them all and the map does not open. So setup only registers and subscribes, and it never throws for a missing optional owner. A throw in its `update` later removes this item and whatever requires it for the session. Starting commits nothing for contacts already touching. Stopping drops predictions, returns held episodes to the damage model's own listener, releases any driver to normal traffic and removes its listeners. A late answer from an older run is ignored by its generation number.
* **The body lab.** Opening it swaps in a second physics service. The damage model reconnects in its next update and this item must do the same. The map's masks stay on the first service, so broken map objects are tested in ordinary play, not in the lab.
* **Pause and time skip.** Holds and cases use active simulation time. A pause freezes them. A time skip ends resident responses and closes open player cases by where the player is afterward.

## Interfaces

Item code goes in `src/things/vehicle-impacts-with-street-objects/`, with tools in `tools/things/vehicle-impacts-with-street-objects/`. There are no exports in `public/assets`.

### What it offers

* `outcome({mass, speed, target})` returns the support, shell and vehicle doses, whether it releases, the freed mass and the square-hit speed. It is pure and needs no scene, so every caller agrees.
* `profile(objectId, {release, crush, freedMass, shape})` lets a family owner declare a vehicle profile. It returns a function that removes it. Non-finite, negative or zero speeds and unknown families are refused. An optional owner lists this item in its own `requires`. This item cannot list an owner that may be absent, because a missing name stops the game from starting.
* `decideDriver({personId, dose, minute, pushed, drivable, force})` returns `tap`, `stop`, `flee` or `driveOn`, also pure.
* `observe(fn)` delivers `strike`, `driver` and `case` events after both sides have committed, from a queue emptied in this item's `update`, so a slow listener never runs inside a solver step. A strike carries the receipt, episode, time, point, normal, closing speed, both identities and parts, both doses, released groups, driver identity and cause. A driver event carries the person, car, outcome and phase. A case event carries `open`, `stayed` or `left`.
* `takeDriver(personId, owner)` lets another item take over a holding driver and `finish()` returns them.
* `openCases()` returns an immutable list and `reportCase(id)` closes one as "stayed".

Under `?qa` only, `walk.vehicleStrikes` has these controls. None exists today. The first group comes with milestone 1 and the driver group with milestone 4.

* `place({id, family, position, condition})` puts a registered copy of a table family in the body lab. Damage records stay in the saved damage model through a lab reset and cannot be deleted, so every trial uses a new car and object `id`, on a throwaway browser profile.
* `drive({x, z, yaw, speed, family})` works in ordinary play. It removes resident cars within 80 m, seats the player in a keyed test car with that forward speed, and sends no throttle or brake until `input(forward, right, brake)`. `walk.bodyLab.cars.input` does the last part in the lab only.
* `producer(on)`, `trace()` and `clear()`. `trace()` lists strikes, doses, parts, batches and claims.
* `person(carId, personId)`, because a lab traffic car is always driver 0, person 800000. `minute(value)` changes only the decision's hour. `witness({x, z, yaw})` stands one numbered city resident there through `Perception.track` and makes strikes ignore every other resident until `clear()`.

### What it needs from others

* **physics-and-ragdoll.** Subscribe to `impact`, `contactEnd` and `removed`, and use `read` and `replaceWorld`. One addition is needed, made by the physics owner. `solver.contact` in `solver.ts` already runs before a response with the pair and its material, but only when one side is a person, and falls owns its single slot. It must also run for the `car` group and allow a second reader. The reader answers with a mass, a centre, an inertia and a rebound of 0. For a map object physics must then hide the world face, make the piece a registered moving body at the same pose, and solve that contact in the same substep. It refuses a stale handle or a bad mass with a reason.
* **damage-model.** Bind a producer, take its serial from `next(producer)`, read each part's revision just before sending, and send one `applyBatch` for a car and everything it struck in that step. It writes a save checkpoint for each accepted batch, so one batch matters. One addition is needed in `src/things/damage-model/impacts.ts`: a claim check that skips car against world, and car against registered prop, for episodes this item holds. Animals, people and car against car stay as they are.
* **breakable-street-props.** Call `commitImpact(episode, parts)`, as its spec describes it, with one added optional field, the explicit dose for each part. Without that field it keeps its own rule. It owns lean stages, pieces, water, outages and repair, and registers its stubs without the `car` group.
* **sign-posts-and-hardware, traffic-signals, fire-hydrants, mailboxes-and-parcel-lockers, waste-bins, bollards, guide-rails-and-median-barriers and the fence and hedge items.** They may each supply a profile. Bollards and rails stay with their owners' rules.
* **vehicle-damage-and-deformation and vehicle-framework.** Pass the vehicle-side record to whichever is installed, using stable part keys. They own dents, detached parts and how the damaged car drives.
* **src/things/physics-and-ragdoll/cars.ts and lane.ts.** The stun line in `Cars.impact` stays as the first phase. Backing up needs a new field on the driver, such as `clearing: {speed, steer}`, read first in `request`, because `route` cuts the goal to zero or more, `after` cuts the velocity and `steer` gives 0 below 0.05 m/s. `progress` already accepts a backward move along the lane and brings the car back to it. A driver whose engine part reads `driveDisabled` asks for no throttle.
* **src/traffic.ts.** Add a `holding` set of drivers. Do not put them in `obstacles`: that set is shared with `Driving`, and `avoid` would find the driver's own car in it. `avoid` reads both and skips the driver himself. `follow` must skip the car being passed, since today every driver queues behind the car ahead in his own lane and would never start the pass.
* **Hazard lights.** `destination` sets `blinker` to 0 in every planning slice, and both `src/motors.ts` and `src/things/night-light-rendering/vehicles.ts` treat it as one side, −1 or 1. Add a separate `hazard` flag that lights both sides on the present 0.846 s cycle in the lamp shader, the beams and the night light list.
* **perception.** Ask the question described above through `prepare` and `commit`. Each notice becomes an `observation` in that resident's memory by itself. Gossip today carries only the station shove, so news of a strike does not spread. `scene.ts` skips breached barriers.
* **src/city-state.ts.** The `incident` fallback above, removed when a justice item takes over.
* **src/site.ts.** Hedge sections in `streetSpan`, and one redraw of the 56 m cell that holds them before the next image.
* **save-state.** The case list and flattened hedge sections, under this item's ID, as version 1 with `accepts`.

No wishlist item lists this one as a dependency.

### Existing behaviour that must survive

`src/driving.ts` still owns the fallback when no solver is present, with its small wall rebound. These stay green: tests/free-roam.test.mjs, especially reversing out of a head-on contact and traffic passing a parked car, tests/driver-return.test.mjs, tests/traffic.test.mjs, tests/city-life.test.mjs, src/things/physics-and-ragdoll/cars.test.mjs and the damage-model tests of one bill per episode.

## Coverage

One rule and one table cover both cities, indoors and out. The live campus extract dated 13 December 2026 has 366 power poles, 125 other utility poles, 62 single and 16 twin street lights, 174 built hydrants, 545 fence spans and 14 hedge spans, and 16,190 trunk circles. The wider city sources list 2,617 hydrants in Waterloo, 4,860 in Kitchener and 880 Kitchener bins. This item's code lists none of them. Any object that gains a breakable registration and a family is covered as soon as it loads. The rest are rigid.

The same path serves the player's car, parked cars, pushed cars and resident traffic, in any vehicle that physics registers with a mass. Bicycles and scooters are left to their own crash items.

## Art direction

Zero new models, textures, materials, screens or words on screen, and 0 MB of downloads. The look comes from the object owners, except for the temporary hedge sections. Reuse the existing hedge box and its bark-type material in its present green, 0x4f7031. A flat section is 0.15 m high and 1.15 times as wide, with no new colour. A span becomes at most 9 boxes, or 108 triangles, in the same material batch. At any distance the standing sections must keep the same height, colour and shadow as before. Hazard lights use the car's existing amber indicators.

What would look wrong: a pole that vanishes, a car that bounces off a sign or sinks into a trunk, a whole fence falling for one bay, or a gap you cannot drive through.

## Milestones

```json
[
  {
    "title": "Trees, poles and walls stop a car dead with one paired result",
    "goal": "A car that hits a rigid object stops against it and both sides take damage once, in proportion to speed and mass, using the shared outcome rule and its lab controls."
  },
  {
    "title": "Signs, lights, hydrants and boxes break away when hit",
    "goal": "Yielding and loose street objects hold, lean, snap or flatten at their stated speeds and the car drives through with the right loss of speed and damage."
  },
  {
    "title": "Cars break through fences and hedges",
    "goal": "A car tears out only the fence bay or hedge sections it hits, the opening is really open to cars and people, and the rest stands."
  },
  {
    "title": "Resident drivers stop, flee or drive on after a strike",
    "goal": "Resident drivers back off what they hit and then wait with hazards, speed away or carry on, decided by who they are, the hour and the damage."
  },
  {
    "title": "Player cases, witnesses, saving and crash pile-ups hold together",
    "goal": "The player's strikes leave facts for witnesses and later systems, survive reload and travel, and many strikes at once stay inside the frame budget."
  }
]
```

## Acceptance checks

None of these has been run in the game. The expected numbers come from the formulas, code and map data.

**Shared setup.** The capture-harness case sets the date and the seed: `when` 2026-06-16T12:00:00-04:00, `sky` Clear, `viewport` 960 × 600, `seed` 138. The body lab's own reset sets noon and Clear but not the date.

*Lab, marked F.* `walk.bodyLab`, start F at (588.2, 172.3), yaw 0, on the soccer pitch. Positions are (east, up, south) metres from the start. "Free sedan" is the lab's 1,480 kg gravity-free car with exact speed, chassis centre 1 m up, heading north from (0, 1, −2), so its nose starts at south −4.368 and its underside is 0.33 m up. After a hit it drifts sideways and upward because nothing holds it, so check only its first solved step. Objects are centred at south −12 unless stated. The fixed block and the cars exist today. Copies of street objects need this item's `place`. "Normal" is the 55 degree view and "wide" is the lab's wide view from (10, 9, 9).

*Real places.* Ordinary play with this item's `drive` control and a seated sedan, not the lab, because the lab stops the city and cannot open map objects. The car coasts, so 13.89 m/s at the start is 12.7 to 12.9 at contact. Read mass and closing speed from the strike event and compute the expected result with `outcome`. Every approach below was driven in Node over the real ground: it reaches its object with no earlier contact, and with a breakable object hidden it ran on clear for at least 8 m.

In every check that has something to see, capture normal and wide after each stated event. Wait for the event instead of a frame count. Use new ids for every trial.

1. Milestone 1, F, rigid stop. Place a fixed 0.5 × 2 × 0.5 m lab block. Run the free sedan at 8.33, 13.89 and 27.78 m/s. The gap is 12 − 0.25 − 4.368 = 7.382 m, so contact at 13.89 m/s comes at 0.531 s, within one step. Require vehicle doses 41, 68 and 137 on the bumper and its condition at 80, 66 and 32. Require the block to be unmoved, backward speed no more than 0.14 of closing speed (1.17, 1.94 and 3.89 m/s; Node gave 1.00, 1.66 and 3.32), and one receipt per episode.
2. Milestone 1, F, small and extreme values. Repeat check 1 at 0.74, 0.75 and 40 m/s, allowing 10 s for the slow ones. Require 0, 3 and 198. Repeat 13.89 with the utility, hatch and sport cars and require 79, 60 and 66. Then seat a lab `player` sedan at rest with its nose 0.01 m from the block and hold full throttle for 5 s. Node gave one contact at 0.36 m/s. Require no receipt. Start it with a 7.38 m gap at 13.89 and the throttle held. Require one receipt for each episode at 0.75 m/s or more, each slower than the one before, and none in the last 5 s of 8. Back off 2 m, drive in again and require one more.
3. Milestone 1, real tree. Drive from (−721.96, −861.46), yaw 0, at 13.89 m/s toward the trunk at (−721.96, −873.46), radius 0.244 m, 12 m ahead. Brake after contact. Require the car to stop at the trunk with no part of it inside, the trunk unmoved, and the dose from `outcome` on the bumper, not the windshield. Then hold reverse for 2 s and require at least 2 m of clear movement. Repeat at the utility pole at (185.58, −928.28) from (193.29, −937.47), yaw 2.4435. The pole has no condition until breakable-street-props registers it. With that installed, require it to lose one quarter of the dose, stay upright and keep its wires.
4. Milestone 1, F, corner and both producers. Shift the block 1.0 m east, so the sedan's 0.907 m half width overlaps it by 0.157 m, and run at 13.89 m/s. Require the nose to turn toward the block side, right of travel. The normal still points straight back, so require the full closing speed and a dose of 68. Turn the producer off and repeat check 1 at 13.89. Require the damage model's own listener to give the same 68 once, as it does today. Turn it on during contact and require no second dose.
5. Milestone 2, F, thresholds. For each family place a sound copy and run the sedan just below and at release: sign 4.02 and 4.03, box 6.04 and 6.05, street light 8.05 and 8.06, hydrant and signal 10.06 and 10.07 m/s. Require a support dose of 99 and a standing object, then 100 and a release. Repeat the light with the hatch at 9.13 and 9.14 and the utility at 6.96 and 6.97. Then hit one light twice at 4.03 m/s, giving 50 each, with a fresh car each time. Require the 4 degree lean after the first hit and release on the second.
6. Milestone 2, F, driving through. Run the sedan squarely at 13.89 m/s into a 12 kg sign, a 65 kg hydrant and a 100 kg single light. Immediately after the solve require 13.78, 13.31 and 13.01 m/s within 0.02, vehicle doses 20, 50 and 40, and the freed group at the same forward speed. Require no step in which the car's speed is reversed. A result of 13.76, 13.22 or 12.89 means the zero rebound was lost. For the light, record normal and wide at contact and at 0.20, 0.75 and 0.95 s, and compare the order of events with the light-pole reference. The exact fall time may differ.
7. Milestone 2, real street. Drive at 13.89 m/s from (979.23, −202.56), yaw 0, at the STOP sign at (979.23, −214.56). Require the sign to snap, the car to keep at least 95% of its closing speed and drive on over the stub with no second contact. Repeat from (−157.15, 1254.56), yaw 0.5236, at the hydrant (−163.15, 1244.17) and require the water column on the stub. Set the clock to 22:30 and repeat from (−59.78, −638.62), yaw 0.2618, at the single street light (−62.89, −650.21). Require its lamp to go dark while its neighbours 39 and 43 m away stay lit.
8. Milestone 2, F, loose and crushed. Hit a loose 12 kg bin at 8.05 and 8.06 m/s, and an unbolted sheet mailbox at 12.08 and 12.09 m/s. Require a dented shell at a dose of 99, then a flattened one at 100. The bin moves in both cases and never stops the car. Put two signs side by side 1.0 m apart and hit both at 13.89 m/s. Require two releases, a freed mass of 24 kg, 13.67 m/s and one vehicle dose of 20, not 40. Replace one sign with a rigid block and require the car to stop.
9. Milestone 3, real fence. Drive from (−1236.01, −389.94), yaw 0.1745, at 13.89 m/s toward the 7.44 m fence span centred at (−1238.09, −401.76). Require that span alone to break, both neighbours to stay, and a vehicle dose of 25. Loose pieces must appear by the first image after contact. After the pieces settle, drive back through the gap at 5 m/s without touching a hidden line, then walk through it, and probe perception through it and require a clear line. On a fresh profile start 1 m short of the fence at (−1237.50, −398.40) at 4 m/s, which meets it at about 3.7. From 12 m away the car would coast to a stop first. Require a bowed fence and a stopped car.
10. Milestone 3, real hedge. Drive from (−1033.64, 934.46), yaw 0.4467, at 8.33 m/s toward the 8.01 m hedge span centred at (−1037.10, 927.24), meeting it at about 7.5. It has 8 sections of 1.001 m. The 1.814 m wide car, centred on the span, meets the middle two. Require those two flattened to 0.15 m, six standing, and a speed of m / (m + 120) of closing speed, which is 0.925 for 1,480 kg. From above, no standing section changes. Drive back over the flat part and require no contact. Repeat in F on a copy at 3.02 and 3.03 m/s and require it to hold, then flatten. Walk over the flat part and be blocked by the standing part. Compare near and wide views from the same stopped state and require the same number of standing sections.
11. Milestone 4, F, who does what. Use the lab's traffic car and a rigid block centred 12 m ahead of it, 9.38 m from its nose. Its lane runs 40 m. Use `person` to make the driver 800000 (resolve 0.2963), 800006 (0.1283) and 800007 (0.0452) in turn. At noon with a closing speed of 12.2 m/s the dose is 60 and the chance is 0.135 + 0.009 = 0.144. Require stop, flee, flee. At 3.0 m/s the dose is 14 and the chance is 0.080. Require stop, stop, drive on. With `minute(120)`, 02:00, and 12.2 m/s the chance is 0.212 and the answers match the first set. At 1.9 m/s the dose is 9 and all three pause 1.5 s and go on.
12. Milestone 4, F, stop timeline. Driver 800000 hits the block at 13.9 m/s. Require no throttle until 1.6 s, hazards on at the decision, a reverse of no more than 1.5 m/s ending at a gap of 1.5 m or after 4.0 s, then a still car until 60 s of hold. The lab lane has no way around, so remove the block at 60 s and require normal driving. Repeat with driver 800007, removing the block at the decision to give it a way out, and require up to 3.0 m/s in reverse, no hazards, and a speed never above 1.25 times the lane's limit. Capture normal and wide at the decision, at the end of reversing and 5 s later. No car may push back into the block. Then hold a resident on Westmount Road North near (−756.51, 98.63), which has two lanes each way there, and on Father David Bauer Drive near (675.79, 559.76), which has one. Neither point has a turn or stop within 50 m. Require the next car to pass on the first and to queue on the second.
13. Milestone 4, F, edges. Place a person 1 m behind the car during clearing. Require it to wait and, after three tries, hold with hazards. Push driver 800007's car into the block with the player's car and require a stop, with the player recorded as the cause. Break the engine part first, with two explicit damage-model doses of 200 (steel loses a quarter of each), and require a stop with no reversing. Hit a holding car again and require a new stun. Take the driver out of a holding car and require the response to end with no leftover hazard, holding entry or timer.
14. Milestone 4, both cities by data. Run `decideDriver` for persons 800000 to 899999 without a scene. Require 14,463 leavers at 0.144, 8,084 at 0.080 and 21,313 at 0.212, and the same person giving the same answer on every call. The counts were computed in Node.
15. Milestone 5, cases and witnesses. Stand one resident with `witness` at (987.23, −214.56), yaw 1.5708, 8 m from the STOP sign in check 7 and facing it, and break the sign. Require one incident naming that number and one 64 m impact sound. Stay within 50 m for 60 s and require "stayed". Repeat on a fresh profile, drive beyond 50 m at 20 s and require "left". Repeat with the witness turned round to yaw −1.5708, then at (997.23, −183.38), yaw 0.5236, where the map's building walls cross the line. In both require no incident, no history line and no fine. Nothing may appear on the screen beyond the existing incident record.
16. Milestone 5, reload and travel. Break the sign, the fence bay and the two hedge sections, dent the car and hold one resident. Save, reload and return to each place. Require the same broken objects, the same car condition, the same open case, no replayed impact and that resident as ordinary traffic. Travel 1 km away and back and require the same. Make setup see a damaged saved record and require the game to start with an empty case list. Fill the case list with 65 entries and require 64, with the oldest closed as "left".
17. Milestone 5, performance on the builder's Apple silicon Mac mini. Before building, measure `walk.update(1/60)` in the same F scene. Nothing here has been timed. Place eight signs and four free sedans that hit two signs each in the same step at 13.89 m/s. Require eight releases, four vehicle results and no lost or repeated receipt. This item's own work must stay within 0.30 ms at the 95th percentile per frame over the 2 s around contact, chosen as under 2% of a 60 fps frame. Report the save checkpoint and the hedge cell redraw separately, because their cost is unknown. Then drive for 60 s with no strikes and require no per-frame scan of street objects. Compare draw calls and triangles with the item on and off in the same settled scene. Require no difference except hedge sections. Enter and leave the scene 20 times and require no growth in listeners, cases or bodies.

## Out of scope

* Dents, broken glass, detached parts and changed handling (vehicle-damage-and-deformation, tyres-wheels-and-mechanical-damage).
* Car against car, and hitting people or animals (physics, struck-by-vehicle and the crash items).
* The look and motion of broken props, water, outages, debris and repairs (breakable-street-props, breakage-and-debris, damage-repair-crews and the object owners).
* Small trees that snap, hedges that spring back, and damage to building interiors or structure.
* Getting out, arguing, insurance, calling police, towing and chases after a crash (driver-reactions-after-crashes, collision-handling, insurance and incident-scenes).
* How often residents crash by themselves, and why (resident-crash-rates-and-causes).
* Injury to people inside the car, vehicle fires, sounds, smoke and camera shake.
* Fines, charges and police response beyond the one temporary incident call.
