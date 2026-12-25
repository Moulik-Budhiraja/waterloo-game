# Icicles

## Summary

In freezing weather, icicles hang from house gutters and eaves, bus shelter roofs, balcony slabs, shop signs and street sign plates across the whole map. They lengthen hour by hour while meltwater reaches a cold edge, so a house with a leaky attic grows a heavy fringe overnight and its well insulated neighbour stays bare. Sun or a thaw makes them drip, shorten, let go one by one and shatter on the ground. The player can break them with a punch, a jump, a thrown object or a car. A large icicle that lands on a person hurts them. What the player breaks stays broken until new ice grows, including after a reload.

## References

No footage was played or timed for this spec. Timings below are quoted from the current code, calculated from free fall, or marked chosen. Milestone 4 includes the footage count that should confirm the chosen ones.

- [Snow, ice and icicles on roofs, Anker Nielsen](http://www.ankernielsen.dk/faglig/pdf/icicles%20bf%202005.pdf), 2005 by its file name, read in full. There is no growth without meltwater, and none above 0 °C. Growth at −4 °C is about 3 cm per hour. At −10 °C it is 10 to 40 cm per hour in wind from 0 to 5 m/s. A 0.5 m icicle takes about 5 hours and a 1 m icicle about 10. The risk of falling is high at 0 °C and above, normal to −5 °C and low below that. It is worst on the afternoon after a cold night. Take the growth law and the shedding order.
- [A Model of Icicle Growth, L. Makkonen, Journal of Glaciology 34(116)](https://www.cambridge.org/core/journals/journal-of-glaciology/article/model-of-icicle-growth/E24F016F722BF87ECBE54C994EFCFF60), 1988, read. Lengthening stops when dripping stops. Take the 4.9 mm drop and the rule that a growing icicle drips.
- [Growth rates of icicles, Maeno and others, Journal of Glaciology 40(135)](https://cris.vtt.fi/en/publications/growth-rates-of-icicles/), 1994, seen only as a search summary. The ratio of length growth to diameter growth is 8 to 32. Take 16.
- [Experiments on the morphology of icicles, Chen and Morris](https://arxiv.org/pdf/1008.1922), 2010, read. Ripples appeared on 48 of 53 tap-water icicles. Take ripples on nearly every icicle and an occasional forked tip.
- [Ice dams on Kitchener homes](https://snowremovalkitchenerwaterloo.ca/blog/ice-dams-roof-snow-kitchener-homes/), 24 February 2026, read as a page summary. Small icicles after sunny days are normal, and thick clusters point to heat escaping through the roof. Take the difference between neighbouring houses.
- [Breaking off icicles](https://www.youtube.com/watch?v=KKst86xliNw), date not recorded, found but not watched. [A second](https://www.youtube.com/watch?v=RpmZsTkXUNo) and [a third](https://www.youtube.com/watch?v=DzBb-X5sgN8) were not watched either. All three are candidates for the footage count.
- `public/assets/campus.json`, dated 2026-12-13T05:11:09Z, supplies buildings, roof forms, shelters and sign posts.
- `src/city-roofs.ts`, `src/streets.ts`, `src/streets-data.ts` and `src/connections.ts`, read in December 2026, supply gutter, shelter and punch geometry and timing.

No reference game footage of icicles was found. GTA V is the benchmark for the punch, the throw and the reaction of a person who is hit. This item keeps the timing and damage of the existing punch and throw.

## Player experience

I walk down a residential street on a clear morning at −6 °C. One house has a ragged fringe of ice along its gutter, some spikes as long as my forearm and most no longer than a finger. The house next door has almost none. The spikes are clear and faintly blue at the tip and cloudy white at the gutter, with fine ribs that catch the low sun.

By early afternoon the sun is on the south side. A drop swells at each lit tip, falls and taps on the walk. On the north side nothing moves. Later an icicle lets go with a small crack, drops straight down and bursts into bright pieces that skitter and stop.

I throw a snack at the fringe. Each icicle it passes through snaps, the pieces fall and shatter, and the snack slows a little and carries on. At a bus shelter the ice hangs just above head height. I click, my fist goes up to the nearest spike and it breaks off. If I jump under it, my head knocks it down. If I back a car into the end of the shelter, the whole fringe comes down at once.

A long icicle that falls on someone hurts them. Small ones only patter.

**A good version** has uneven lengths, a clear reason for where ice is and is not, a drip that matches the light, and a quick, brittle, loud fall. **A bad version** has a comb of identical cones on every roof, ice that stays dry in the sun, icicles that vanish near the player, floating pieces, or glowing ice in shade.

There is no prompt and no meter. Knocking ice down is not an offence unless it hurts someone.

## Behaviour and numbers

Every value without a named source is chosen, and the reason is given beside the table or rule it belongs to.

### Lips, runs and sites

A **lip** is a straight, level lower edge from which water can hang. A **run** is one lip with an ID, two end points, an outward direction, a clear length and a host type. The ID is built from stable data, as listed under Coverage.

Divide a run of length `len` into `n = floor(len / 0.12)` **sites**, with the unused length split equally between the two ends. The 0.12 m spacing is chosen so that a full fringe has about five icicles per metre.

Every random value is a pure hash, so the same icicle always appears in the same place. `u(key)` is the 32-bit FNV-1a hash of the UTF-8 key, followed by these steps on unsigned 32-bit values, divided by 2^32: `h ^= h>>>16`, `h *= 0x85ebca6b`, `h ^= h>>>13`, `h *= 0xc2b2ae35`, `h ^= h>>>16`. For site `i` of run `R`:

|Value|Rule|Range|
|---|---|---|
|Occupied|`u(R/i/on) < 0.62`|Yes or no|
|Position along the run|`(len − 0.12n)/2 + (i + 0.5) × 0.12 + (u(R/i/x) − 0.5) × 0.06` m|±0.03 m around the site centre|
|Weight `w`|`0.15 + 0.85 × u(R/i/w)²`|0.15 to 1.00, mean 0.433|
|Shedding draw `v`|`u(R/i/fall)`|0 to 1|
|Lean|`(u(R/i/lean) − 0.5) × 6`° along the run|−3° to +3°|
|Forked tip|`u(R/i/fork) < 0.08`|A second tip 0.6 as long, joined over the top 30 percent|

The average fringe has 0.62 / 0.12 = 5.17 icicles per metre, mostly short.

### Length of one icicle

Each run holds a **growth** value `G` in metres, which is the length of an icicle of weight 1 that has never broken. An icicle's length is:

`L = min(cap, stub + w × max(0, G − Gb))`

`Gb` is the value of `G` when that site last broke, and 0 if it never has. `stub` is the length left hanging by a partial break, otherwise 0. Do not draw an icicle shorter than 0.02 m.

|Host|Cap on `G` and `L`|Reason|
|---|---|---|
|House or building eave|0.90 m|Chosen just under the 1 m that Nielsen gives for 10 hours, so windows below stay readable|
|Balcony slab|0.45 m|Chosen because a slab collects much less water than a roof|
|Bus shelter|0.25 m|Chosen so that a tip under the 2.1645 m beam underside stays at least 1.91 m above the floor and clears the 1.85 m player|
|Shop sign, awning or canopy|0.35 m|Chosen between shelter and balcony|
|Street sign plate|0.08 m|Chosen because a plate collects almost no water|

An icicle never reaches within 0.05 m of a surface below it. Shorten it there.

The root diameter is `D = clamp(L / 16, 0.008, 0.07)` m. The mass is `917 × π/12 × D² × L` kg, a cone of ice at 917 kg/m³. At `L` = 0.02 m that is 0.0003 kg, at 0.20 m 0.0075 kg, at 0.60 m 0.203 kg and at 0.90 m 0.684 kg.

### Water supply

Run the rules in steps of one game hour. Inputs are the air temperature `T` in °C, wind speed in m/s (the length of the environment's two-part `wind`), `clear` (1 minus `cloud`, which runs from 0 to 1, and 0 when the sun is below the horizon), the unit sun direction `s`, the roof snow in mm of water, and rain in mm per hour. The **hour table** under States supplies them, so all runs share one reading per hour.

1. **Leak.** Each heated building has a fixed leak from `u(leak:blockId)`: 0 below 0.35, 0.1 below 0.65, 0.3 below 0.90 and 1.0 from 0.90 upward. This is why neighbours differ. Garages, shelters, balconies, signs and plates have leak 0. Lit shop signs have 0.3.
2. **Melt reaching the edge**, in mm per hour:
   - `heat = 0.10 × leak × clamp((T + 15) / 10, 0, 1)`
   - `sun = 0.30 × clear × max(0, n · s) × clamp((T + 8) / 8, 0, 1)`, where `n` is the roof's upward normal, and `sun` is 0 while the lip is shaded
   - `thaw = 0.05 × max(0, T)`, the rate used by `snow-cover-accumulation`
   - `M = heat + sun + thaw` when the roof snow is at least 1 mm of water, otherwise 0. Add rain or freezing rain in every case.
3. **Flow to the lip**, in litres per hour per metre: `q = M × a`, where `a` is the roof length draining to the lip in metres. Use at least 0.5 m, because small hosts also catch blown snow.
4. **Water still on its way**: `qh = max(q, qh of the previous hour / 2)`. Set it to 0 below 0.01. This lets a sunny edge keep growing for a few hours after the sun leaves it.

At −30 °C with no sun, `heat` is 0 and nothing grows. This supply is a thin film for growing and dripping. It never removes roof snow. `snow-cover-accumulation` decides how much snow remains.

### Growth, melt and shedding

5. **Growth** in metres per hour is 0 when `T ≥ 0`. Otherwise it is `0.03 × (min(−T, 12) / 4)^1.5 × (1 + 0.15 × min(wind, 5)) × f(q) × (1 − G / cap)`, using `qh` as the flow.
   - `f` is 0 at 0.02 L/h/m or less, rises linearly to 1 at 0.10, stays 1 to 1.0, falls linearly to 0.4 at 4.0 and stays 0.4 above.
   - At −4 °C in still air the rate is 0.030 m per hour, Nielsen's value. At −10 °C it is 0.119 m per hour in still air and 0.208 at 5 m/s, both inside his 0.10 to 0.40. At −12 °C and colder it stays at 0.156 before the wind factor.
   - From `G` = 0 at −10 °C with full flow, five hours give 0.456 m and ten give 0.681 m. The cap makes the second shorter than Nielsen's 1 m.
6. **Ice temperature.** `Tc = T + 6 × clear × max(0, outward · s)`, where `outward` is the level direction the lip faces. Use 0 for the sun term when the lip is shaded. The 6 °C sun gain is chosen so that a south edge drips at −4 °C and a north edge does not.
7. **Melt** in metres per hour is `0.010 × max(0, Tc)`. The existing `film` rule in `temperature-and-comfort` thaws 0.25 mm per °C per hour. Taken off the 15 mm radius of a 0.60 m icicle, that shortens the cone by 0.010 m, so the two agree.
8. **Step.** `G = clamp(G + growth − melt, 0, cap)`, both evaluated with `G` from the start of the hour. Then set every stored `Gb` to `min(Gb, G)`, taking `w × (old Gb − new Gb)` off any stub. When `G` reaches 0, clear all breaks and shedding records of the run.
9. **Warmth.** `E` adds `max(0, Tc)` each hour, in °C·h. It returns to 0 after three hours in a row with `Tc ≤ −1`.
10. **Shedding.** A site lets go when `E` reaches `4 + 26 × v`. At `Tc` = 1 °C the first can fall after 4 hours. At 5 °C the first can fall after 0.8 hours and all are down after 6. At 0 °C or below none fall by themselves. This follows Nielsen's order of risk.

The run stores each warm spell as a record of the fraction shed, `min(1, max(0, E − 4) / 26)`, and `G` in the last hour that `Tc` was above −1. Shed sites use that `G` as `Gb`, so they stay bare until the next cold spell adds growth. A newer record wins over an older one for the sites it covers. An older record whose fraction is no larger than a newer one is deleted. Keep at most eight, and merge the two oldest using the larger `Gb` when a ninth is needed.

Until Milestone 4 delivers falling pieces, a shed icicle simply disappears.

Between hourly values, draw `G` and `E` by linear interpolation. Growth is at most 0.273 m per hour, so it never jumps in view.

### Shade

A lip is shaded when a ray from its midpoint toward the sun meets a building prism from `campus.json` within 80 m, ignoring its own block. A lip whose `outward · s` is 0 or less is on the shaded side of its own building. Use footprints and heights from the data, not loaded meshes. Beyond 160 m from the player, skip the ray and use only the own-side test. Recalculate the run with the ray when it first comes within 160 m, and dither from the old card to the new one. Trees are ignored because they are bare in winter.

### Drips

The drip strength is `d = min(4, flow + warmth)`. `flow` is `qh / 0.4`, multiplied by `clamp(1 + T / 10, 0, 1)` below 0 °C. `warmth` is `max(0, Tc) / 2`. An icicle drips when `L ≥ 0.05 m` and `d > 0`. The time between its drops is `max(0.5, 4 / (w × d))` real seconds, plus or minus 20 percent from a seeded draw. An icicle whose interval would be over 30 s does not drip.

A drop swells at the tip from 0 to 4.9 mm over the last 0.6 s of its interval, then falls from rest at 9.81 m/s² with no spin. On a hard surface it makes a ring that grows from 0.02 to 0.05 m in 0.12 s and fades. On snow it makes no ring. Drops pass through people without effect except the ring on the head or shoulder. At most 256 drops exist at once, for icicles within 25 m of the camera, nearest first.

### Falling

When a site sheds or breaks, remove the hanging part and create one falling piece in the same frame, with the same shape, position and lean. The crack sound plays at the root.

|Property|Value|
|---|---|
|Body|One capsule, with radius `D/4` and at least 0.004 m, and the length of the piece|
|Physics group|Owner `icicles`, group `thrown`, `accepts` `['world','car','home','solid']`. A new material `ice` with friction 0.05 and restitution 0.10, chosen as slippery and nearly dead. The solver mixes these with the other surface|
|Refused body|`registerBody` returns `{ok:false}` when a piece starts more than 0.02 m inside a collider. A wall's collider reaches 0.105 m out, so ice on an edge only 0.066 m out is refused. Use a drawn-only piece then|
|Start|At rest for a natural fall. With the velocity from the hit otherwise|
|Spin|A seeded −0.6 to +0.6 rad/s about a level axis|
|Real bodies at once|12. Extra pieces wait, still hanging, for up to 2 s, then fall as drawn-only pieces that follow the same arc and still test for people and ground|
|Natural falls per run|At most one every 0.5 s, in order of `v`|

Free fall at 9.81 m/s² sets the timing, as worked through in check 10.

Only icicles within 60 m of the player fall as pieces. Beyond that they vanish as they shed, because at 60 m a 0.04 m wide icicle is about half a pixel wide in the 800-pixel view.

The physics world has ground, walls, vehicles and room parts, but no roofs, balcony slabs, gutters, canopies or shelter roofs. Before a piece falls, this item casts straight down against its own **catch list**: the roof forms from `campus.json`, and the slab, canopy or shelter roof behind each registered lip. The piece shatters on the highest surface under it, even though the solver would let it pass.

### Shattering

A piece shatters at its first contact with the ground, a catch surface, a vehicle or a person when the closing speed is 2.0 m/s or more. Below that it comes to rest whole and is treated as one chip. A fall of 0.20 m reaches 1.98 m/s, so almost every real fall shatters.

- The number of chips is `clamp(round(6 + 24 × L), 6, 24)`. A 0.10 m piece gives 8, a 0.525 m piece 19 and a 0.90 m piece 24.
- Chips share the piece's volume. The largest takes 30 percent, and the rest split the remainder by seeded weights from 0.5 to 1.5.
- Each chip leaves within 65° of the surface normal at 0.15 to 0.45 times the closing speed, bounces once at restitution 0.15 and slides to rest with deceleration 0.5 m/s². It must rest within 1.6 s. Stop it there if it has not.
- Add a puff of 12 ice grains, 2 to 4 mm wide, lasting 0.35 s.
- On snow at least 0.10 m deep, a piece under 12 m/s breaks into three parts that lie half sunk, with no bounce and a dull sound.

Resting chips stay while `T ≤ 0`. Above 0 °C a chip shrinks by 0.5 mm of width per °C per hour, twice the `film` rate because it melts from both sides. Resting chips have no collision. At most 128 shatters are kept, and the oldest one out of view is removed first.

### Hits by objects

Test the swept path of every awake body in group `thrown`, except those owned by `icicles`, against icicles within 1 m of it, on each physics step through `beforeStep`. An icicle at least 0.05 m long breaks when the object's mass times its closing speed is 0.05 N·s or more. Thrown food is the only throwable today: a snack is 0.15 kg, a drink 0.35 kg and a meal 0.65 kg. A snack at 9 m/s carries 1.35 N·s and always breaks ice. A 3 g object at 5 m/s would carry 0.015 N·s and pass with no effect. Length does not change the limit.

- A contact in the upper 35 percent breaks the icicle at the root. A contact lower down breaks it at the contact point and leaves a stub.
- The broken part gets the object's velocity times `m_object / (m_object + m_part)`. The object keeps that same velocity, so total momentum is unchanged. It can go on to break more.
- Falling ice does not break other icicles.
- The older `projectile` in `src/connections.ts` is not a solver body. It passes through ice.

### The punch

This uses the existing fist action. It adds no button.

|Time after press|Event|
|---|---|
|0 s|Left click with fists starts the existing swing. `punch(aim)` still requires the player to be on the ground and free to fight. Look for an icicle target now and keep it for this swing|
|0 to 0.133 s|The hand of this swing moves to the target. Hands alternate: right when the swing's `style` is even, left when it is odd|
|0.133 to 0.32 s|Contact window, as in `resolveStrike`. Each frame tests a person first, as today, then the kept icicle, then `solidStrike`. The first frame in which the fist is within 0.08 m of the icicle breaks it, through the existing `commit` whose effect returns true. The outcome is final here|
|0.32 s|If there was no contact, the existing `miss` is reported and the ice stays|
|0.48 s|The swing finishes and the next press is accepted|

A target must be within 25° of the player's facing, at most 0.75 m away on the level, with its tip between 1.50 and 2.15 m above the feet, and in clear sight of the chest. Choose the nearest tip, then the lower site number. The fist aims 0.05 m above the tip, or at half the length if that is less. A press within 0.48 s is ignored, as today. If the player is knocked down or enters a vehicle before contact, the swing ends and the ice stays.

Today's fist poses reach about 1.17 to 1.48 m above the feet, so the raised reach is new work in Milestone 6. Call `fitContact` from `character-animation/hands.ts` with `socket: 'knuckle'`, the swing's `side`, the icicle as object and part, the run's revision, a `Matrix4` frame and a `sweep` callback. Without `sweep` it returns `missing`, and for a hand that is already controlled it returns `stale`. In either case play the normal swing and leave the ice.

A person in reach at contact always wins over ice. Ice wins over a wall or post, because it hangs in front of it. Knocking down ice costs no health.

### Jumping, vehicles and weapons

- **Jump.** While the player is off the ground, an upright capsule of radius 0.22 m from the feet to 1.85 m breaks any icicle it touches at the root, at any speed. Today's standing jump rises 5.55² / (2 × 15.8) = 0.975 m, so the head reaches 2.825 m. A jump at 4 m/s or faster leaves the ground at 6.32 m/s and rises 1.264 m, so the head reaches 3.114 m. The jump itself is unchanged, and no shelter roof stops the head because that roof has no collider. A standing player or resident cannot touch shelter ice, because of its cap. Where another host hangs lower, a walking person breaks what the head touches in the same way.
- **Vehicles.** An `impact` event of 400 N·s or more drops all the ice of a shelter or sign. At a building it takes 5,000 N·s and drops the ice within 6 m of the contact. World colliders carry no shelter or sign ID, so match the event's `point`: within 0.5 m of a shelter's end or back panels, or of a sign's post. A shelter's front posts have no collider. A 1,480 kg car reaches the limits at 0.27 and 3.38 m/s if it stops dead, and a 1,980 kg one at 0.20 and 2.53 m/s. Below the limit nothing falls.
- **Held weapons and tools.** No such item exists yet. Future items that swing call `strike` with the swept segment, radius, mass and speed. The rule for thrown objects then applies.

### Ice that hits a person

This item sweeps falling pieces against the player and residents itself, outside the solver.

The damage in health points is `min(40, floor(m × v² / 2 / 1.5))`, where `v` is the closing speed. The existing `impactDose` is built for heavy bodies. It would give 0 for every icicle from a house and at most 2 from 20 m up. The divisor is chosen so that a big icicle hurts from a house and is dangerous, but not deadly at full health, from a tower.

|Icicle|Drop to the head|Speed|Energy|Damage|
|---|---|---|---|---|
|0.20 m|2.5 m|7.00 m/s|0.18 J|0|
|0.456 m|2.5 m|7.00 m/s|2.18 J|1|
|0.60 m|2.5 m|7.00 m/s|4.96 J|3|
|0.90 m|2.5 m|7.00 m/s|16.77 J|11|
|0.60 m|20 m|19.81 m/s|39.74 J|26|
|0.90 m|20 m|19.81 m/s|134.1 J|40, the limit|

When the dose is 1 or more, send it by one of three routes. At dose 0 there is only the sound and chips.

- **The player is hit.** Call `model.contact('player', actor, 'impact', {dose, zone, point, normal})`. The dose must be a whole number.
- **A resident is hit by ice the player broke within the last 5 s.** Call `city.hit(resident, point, thrown)` in `src/connections.ts`. It applies the damage, makes the resident react, and records an assault with the existing `projectile` evidence. Its `ThrownContact` type has no dose today and would use `impactDose`. Milestone 6 adds an optional `dose` there, and `strike` in `src/encounters.ts` sends it in place of `impact`, because `contact` accepts only one of the two.
- **A resident is hit by any other ice.** Get the key from `encounters.register(id)` and call `model.contact(key, 'icicles', 'impact', {dose, zone, point, normal})`. This lowers health but starts no reaction, so Milestone 6 also adds a public call in `src/encounters.ts` that runs the existing private `respond`. It must not create an incident or blame the player.

Only residents with a numeric city ID can be hit this way. Bodies that an activity makes for itself are outside that list, and ice only shatters on them. The piece shatters on contact in every case. One piece can hurt one person once. Gossip has no story for icicles, and this item adds none.

### Sound

|Event|Sound|Level and reach|
|---|---|---|
|Drop on hard ground|A short tick, 5 variants|−30 dB, 1 to 12 m, at most 3 voices|
|Drop on snow|None||
|Snap at the root|A dry crack of 60 to 120 ms, 4 variants|−18 dB, 2 to 25 m|
|Shatter|A glassy burst of 0.4 to 0.9 s, 3 sizes with 3 variants|−24 dB under 0.02 kg, −14 dB to 0.2 kg, −8 dB above, 2 to 40 m|
|Landing in deep snow|A soft thud, 2 variants|−22 dB, 2 to 15 m|

At most four snap and shatter voices play at once. Levels are chosen to sit under speech and over wind. Use original or CC0 recordings through `sound-asset-pipeline`.

## States and edge cases

**A run** is `loading`, `ready` or `removed`. While loading it draws nothing. **An icicle** is absent, growing, dripping, falling, broken or shed, all derived from the rules above.

- **Hour table.** Keep one table of the last 336 hours for the whole city, built once in time order because the weather plan cache holds only 10 days. Precipitation, wind and cloud come from `weather-system.at(t)`, snowfall from `between`, and `T` from `temperature-and-comfort.curve(t)` with the limits of `constrain` in its `air.ts`. Do not use `effectiveAt`: with a manual choice or a live report it gives today's weather for every past hour. Hours seen in play under a live report replace the calculated row and are saved. Hours of manual weather are not.
- **History and reload.** The city clock follows real time, so ice grows while the game is closed. Calculate a run when it first comes within 600 m by stepping through the hour table from `G` = 0. Then keep stepping. The result depends only on the table, the run and the saved breaks, so a reload gives the same fringe. Spend at most 2 ms per frame on this, nearest runs first. That limit is chosen. A builder must time one run before Milestone 7.
- **Saved state.** The feature declares `version: 1`, `accepts` and `save`, and calls `ctx.checkpoint()` after a break. The save is plain JSON. Save each break as run, site, instant and stub, and each shatter as position, seed, length and instant. Keep the newest 4,096 breaks. Delete a break when its run's `G` reaches 0 or when it is older than 336 hours. A piece in the air when the game saves is stored as already shattered below its root.
- **Manual weather.** The weather panel changes the world at once, and ice follows. Choosing Clear (19 °C) or Rain (9 °C) sets every `G` to 0 with no falling pieces. Choosing Snow (−3 °C) keeps the present `G` or raises it to ten steps of rule 5 at −3 °C, whichever is larger. Manual weather has no history to replay, so also save `G`, `E`, `qh` and records for up to 256 runs nearest the player. Going back to natural weather replays the 336 hours.
- **Waiting or sleeping.** Step through every hour that passed. Ice that sheds during the skip is gone, with chips under it for the last 6 hours only.
- **Temperature exactly 0 °C.** Nothing grows, melts or sheds. Water already on its way still drips.
- **No snow, or summer.** There is no supply. Ready runs with `G` = 0 cost no per-frame work.
- **Roofed and indoor lips.** A lip with solid cover within 3 m above it, such as an arcade sign, never grows ice. No icicle forms indoors. Walls, closed doors and glass stop the player's punch, thrown objects and falling pieces.
- **Floors.** A piece from an upper balcony lands on the first surface in the catch list.
- **Host changes.** When a host is damaged, moved or removed, its hanging ice falls at once if it is within 60 m and is otherwise removed. A repaired lip starts with `Gb` equal to the present `G`. A lip that moves by less than 0.05 m keeps its ice.
- **Failed asset.** If the model, texture or sound fails to load, retry after 5 s and then after 30 s. Until the model arrives draw no ice and create no pieces. A missing sound is skipped.
- **Stop and restart.** On stop, remove bodies, instances, voices, subscriptions and the physics material. Cancel pending history work through `ctx.signal`. Discard a late load or history result whose generation number is old.
- **Startup errors.** The host stops every feature and the map if one `setup` throws or a required feature is missing. Catch asset, sound and saved-data errors inside this item, and draw no ice instead. An exception in `update` releases this item and all that require it.
- **No weather report.** The status becomes `offline` and the simulated weather continues, so ice behaves normally.
- **Paused game.** The host skips `update` when `dt` is 0, so drops, pieces and chips freeze. On return they continue from the same point.

## Interfaces

### What this item provides

Nothing here is built today. The feature module will be `src/things/icicles/thing.ts`, with ID `icicles` and version 1. Its service has these calls.

|Call|Result|
|---|---|
|`registerLips(owner, revision, lips)`|Adds or replaces an owner's lips. Each has `id`, `a`, `b`, `outward`, `host`, `drain` in m, `normal`, `heated` and `clear` in m. An old revision is refused, and an unknown `host` throws. Returns a release function|
|`run(id)`|`G`, `E`, `Tc`, `qh`, drip strength and state, or null|
|`site(runId, i)`|Position, length, diameter, mass and state, or null|
|`near(point, radius)`|Icicles within the radius, nearest first, at most 64|
|`strike({from, to, radius, massKg, speed, actor})`|Applies a swept hit and returns the broken sites|
|`shake(hostId, impulseNs, point, actor)`|Applies the vehicle rule|
|`water(bounds)`|Drip flow in L/h for each run segment, with the ground point under it|
|`on(event, listener)`|`broken`, `shattered`, `hitPerson` and `ready`, with a serial number, run, site, actor and point|

The order for one break is `broken`, then `hitPerson` if there is one, then `shattered`. Each is sent once, after the state has changed. Queue events and send them from `update`, with each listener's error caught, so a slow listener cannot hold up a break or a physics step.

`walk.iciclesQA` exists only with `?qa`, through a getter added beside `weatherQA` in `src/main.ts`. It provides `ready(runId)`, `setRun(id, {G, E, qh, leak})`, `step(id, hours, {T, clear, sun, windMs, snowMm, rainMmH})`, `freezeHistory(on)`, `release(runId, site, actor)`, `level(0..3 | 'auto')`, `seed(n)`, `advance(seconds)` for drops, pieces, chips and physics together, `failNext(kind)`, `audit()` and `stats()`. Every call that changes state also refreshes the instance buffers, because `walk.update(0, true)` does not reach a feature's `update`. `advance` repeats `walk.step(1/120)`, so the solver runs once per step. `failNext` accepts `model`, `texture` and `sound`, drops the held copy and makes its next load fail. It throws on any other kind. `stats` gives the triangles, calls, texture bytes, instances per level, bodies, drops and voices of this item.

### Who will use it

No wishlist entry names `icicles` as a dependency. None of these items has code. They need the following hooks.

- **ice-and-black-ice** can read `water` to place refrozen patches, but its spec does not name that call yet.
- **runoff-and-drips** owns drips from bare eaves, awnings and trees, and skips each 0.12 m site where an icicle hangs.
- **snow-on-objects** calls `strike` along a lip when a snow slab slides over it.
- **ice-storm-glaze** owns glaze on trees, wires and cars. It may call `registerLips` for its own hosts.
- **breakage-and-debris** may take over the resting chips.
- **bus-shelters-and-stop-amenities**, balcony, awning and sign items register their lips when they replace today's models.

### What it uses

|Owner|Hook|Until it exists|
|---|---|---|
|roof-kit (spec, no code)|`roofSurface` ordered edge polylines, upstream area, pitch and trough intervals, and `onRoof` for `ready`, `changed` and `removed`. `drain` is the upstream area divided by lip length|`eaveLips` over the map data, below. When roof-kit adopts a block it releases that block's old lips first|
|ice-and-black-ice (spec, no code)|Nothing is required|Nobody reads `water`, and no ground ice forms|
|snow-cover-accumulation (spec, no code)|Roof snow in mm through `sample(hit).waterMm`|A roof column in this item. Add snowfall from `weather-system.between`. Subtract `0.05 × max(0, T)` mm per hour. A pinned `snowDepthM` counts as 100 mm of water per metre|
|environment-state (built)|`current`, `at(point)`, `subscribe`, one listener per owner name|None needed|
|weather-system (built)|`at(instant)` for past hours, and `between`, a generator whose `segment` rows carry `newSnowCm`, equal in number to mm of water|None needed|
|temperature-and-comfort (built)|`curve(instant)` for past temperature|None needed|
|sun-moon-ephemeris (built)|Sun direction through `at(point, instant)`|None needed|
|physics-and-ragdoll (built)|`registerBody`, `remove`, `sweep`, `impulseAt`, `material`, `beforeStep`, `on('impact')`|None needed|
|damage-model (built)|`contact` with `dose`|The two additions under Ice that hits a person|
|character-animation (built)|`fitContact`|The raised reach|
|material-library, level-of-detail, audio-system, capture-harness (built)|`openMaterials`, `registerPart`, `register`, `registerCapture`|None needed|
|balconies-and-balcony-life (spec, no code)|Slab edges from `get`|A call in `balconies()` in `src/city-facades.ts` that queues the slab's lower front edge|

Name every built feature in this table in `requires`, because `ctx.get` throws for any other ID.

`src/things/damage-model/impacts.ts` bills people for solver contacts. Falling ice leaves `actor` out of `accepts`, so only the rule above decides harm.

**Changes to existing code.** Each is an added call, field or export, and nothing is deleted or moved. Builders can run before this feature is ready, and again at another detail level. They therefore write lips to a small queue module, `src/things/icicles/lips.ts`, keyed by lip ID. The feature reads the queue at `setup` and in every `update`, and the same ID never adds a second lip.

- `src/main.ts` adds the `iciclesQA` getter. No feature list needs editing, because the build finds each `thing.ts` by folder.
- `src/city-roofs.ts` exports its gutter test as a pure function, `eaveLips(block, plan)`, used by `pitchedRoof` and by this item. It needs `plan` to find party walls. Do not publish from `pitchedRoof` itself: it draws gutters only at near detail, so distant roofs would have no lips.
- `shelter` in `src/streets.ts` and the terminal roofs in `src/terminal.ts` queue their front and back roof edges. `src/west-jerome-site.ts` builds its own shelter and queues that.
- `balconies` in `src/city-facades.ts` queues its slab edge. `west-luther-facade.ts`, `park-mill.ts`, `park-tennis.ts` and `west-heights-tower.ts` build balconies without it and each need the same call.
- `fascia` in `src/shops-arcade.ts` queues the bottom edge of its box. It serves only two kinds of `universityFront`. Other shop fronts call `signs.sign` directly, so each of those callers needs a call too.
- The post builder in `src/streets.ts` queues the bottom edge of each plate. Its `sign` returns early for stop signs, so `site.stopFaces` queues those 131.
- `resolveStrike` in `src/connections.ts` asks this item for a target after people and before `solidStrike`.
- `ThrownContact`, `strike` and a public reaction call in `src/encounters.ts` change as described under Ice that hits a person.

The city's existing geometry checks must give the same triangle hashes before and after.

## Coverage

The counts below come from node scripts run on `campus.json` dated 2026-12-13. The eave script repeats the gutter test in `pitchedRoof`, which is length over 1.3 m and roof height under 0.084 m at both ends and the middle. It printed:

```
{ city: 2106, form: 1733, edges: 5314, len: 55235.6, homes: 1729 }
```

|Host|Instances today|Run ID|Lip position|
|---|---|---|---|
|Eaves of fitted roofs, main and wing|5,314 edges on 1,729 roof forms, 55,235.6 m, about 285,000 occupied sites|`eave:blockId:edge`, with `w` added for a wing|Underside of the gutter box, which is 0.2155 m below the wall eave and 0.326 m out. Where there is no soffit it is 0.145 m below and 0.066 m out|
|Bus shelters|23 in the data: 11 long, 5 standard, 2 double, 2 davis, 1 each of standing, south and club. Front and back lips total 261.6 m|`shelter:x:z:front` or `back`|Roof edge, 2.268 m above the shelter base and `d + 0.119` m from its centre line|
|Street sign plates|318 posts: 131 stop, 62 bus, 61 street, 53 keep and 11 speed|`plate:x:z:kind`|Bottom edge of the plate|
|Shop signs|126 shops. Only signs open to the sky count|`sign:shopId`|Bottom edge of the fascia box|
|Balconies|6,179 on 53 buildings plus 288 recessed ones on Erb Street West, as counted by the `balconies-and-balcony-life` spec and not recounted here|`balcony:` plus that spec's ID, `b{block}.{X}.{Z}.{V}`|Lower front edge of the slab, 0.0905 m below its placing height|
|Terminal shelter roofs|Reported by the audit. These roofs drain inward, so give their lips the 0.5 m minimum `drain`|`terminal:n`|Fascia bottom, 0.0235 m above the roof's placing height|
|West Jerome shelter|1, built in its own file|`shelter:west-jerome:front` or `back`|Its own roof edge|

Skip an eave where another building stands within 0.35 m outside it, because a party wall's gutter can sit inside the neighbour. Shelter and plate IDs use the coordinates in the data, to 0.01 m, since the builder moves some posts. Count shelters after the builder's own skips for wet, blocked and indoor posts. `audit()` must print the number of lips and metres by host, and every host it skipped with the reason.

Edge numbers follow `segments(ring, true)`, starting at 0. `drain` is half the roof depth on edges along the ridge and half the hip length on hip ends. Flat roofs with parapets have no lip.

Of the 1,686 main fitted buildings, 172 are garages with no leak. The other 1,514 heated buildings come out as 503 with none, 444 at 0.1, 402 at 0.3 and 165 at 1.0. In a cold spell without sun about one house in three therefore has no icicles.

January is coldest, with normal lows of −10.3 °C and highs of −2.3 °C in `temperature-and-comfort`. There is no calendar rule.

## Art direction

**Silhouette.** A long, slightly uneven cone with a blunt 4 mm tip. The root spreads over the last 0.02 m to meet the lip. Overlapping roots join in a low sheet of ice up to 0.03 m tall. Model four unit shapes and pick one with `floor(4 × u(R/i/shape))`. Scale them by length and diameter.

**Surface.** Horizontal ribs 9 mm apart and 0.4 mm deep, chosen to stay just visible at arm's length. The shader keeps the spacing constant at any length.

|Part|Value|
|---|---|
|Clear ice|#DCE8EC, opacity 0.55 at the tip rising to 0.85 at the root, index 1.31|
|Cloudy core at the root|#EEF2F3 over the top 25 percent|
|Roughness|0.08 when `Tc` is above −1 °C, rising to 0.35 at −8 °C and below|
|Lit from behind|Adds at most 35 percent of the sunlight behind it. It emits no light of its own|
|Chips|The same material at opacity 0.75|

Draw with depth writes on, so near icicles hide far ones without sorting. Ice takes the scene's light and exposure like other materials, so at night it shows only where a lamp or the moon lights it.

**Detail with distance.** The distances are chosen for the game's 56° view at 800 pixels tall. One pixel covers 0.0160 m at 12 m, 0.053 m at 40 m and 0.146 m at 110 m.

|Level|Distance|Shape|Triangles each|
|---|---|---|---|
|L0|0 to 12 m|8 sides, 9 rings, tip and collar|150|
|L1|12 to 40 m|5 sides, 4 bands|40|
|L2|40 to 110 m|3 sides, 2 bands, never narrower than one pixel, with opacity lowered to match|12|
|L3|110 to 600 m|One card per run. At depth `z` below the lip its opacity is the share of the run covered by ice, from the actual sites|2 per run|

Beyond 600 m a fringe changes a pixel by under 2/255, so draw nothing. Cross-fade levels with a dither over 10 percent of the distance.

**Budgets.** These limits are chosen and nothing has been timed. The same script sums the eaves of all roof forms whose centres lie within a radius. The densest places gave 138.8 m within 12 m, 481 m within 40 m, 2,425.3 m within 110 m and 704 forms within 600 m. Those maxima come from different places, so adding them overstates the load.

|Level|Icicles at 5.17 per metre|Triangles|
|---|---|---|
|L0|718|107,700|
|L1|2,487|99,480|
|L2|12,539|150,468|
|L3|704 forms × 3.07 edges = 2,161 runs|4,322|
|Falling pieces|12 × 150|1,800|
|Resting chips|128 shatters × 24 × 12 triangles|36,864|
|Drops, rings and grains|256 × 8, 64 × 2 and 144 × 2|2,464|
|Total||403,098|

The budget is 410,000 triangles, 8 colour draw calls and 1 shadow call. Each level, falling pieces, chips, drops with grains, and rings take one call. Only L0 casts a shadow. Draw all near runs from one instance buffer of 16,384 entries at 32 bytes, which is 0.52 MB. If more are needed, extend the buffer and report it. Never drop icicles.

Use two 512 × 512 KTX2 textures, one for cloudiness and opacity and one for normals and roughness. In BC7 or ASTC 4×4 with mipmaps they take 0.70 MB. The four shapes at all levels share one GLB of at most 0.3 MB.

Build the model by script in `tools/things/icicles/` and export it to `public/assets/things/icicles/`. Render it beside the gutter of house 193322962 at noon and beside the material library's `glass` sample. It must look colder and cloudier than the glass, not like plastic.

## Milestones

```json
[
  {"title":"Icicles hang from one real house","goal":"Build the lip, site, hash and length rules, the module and its QA control, the scripted ice model and material at full detail, and draw a fringe on every gutter of house 193322962 from a set growth value."},
  {"title":"Icicles grow, melt and drip with the weather","goal":"Run the supply, growth, melt, warmth and shade rules from live and past weather, with drops, rings and drip sound, so sunny and shaded sides of the house behave differently."},
  {"title":"Full detail range at any distance","goal":"Add levels L1 to L3, the shared instance buffer and the cross-fades, with matched captures and measured costs."},
  {"title":"Icicles fall and shatter","goal":"Shed icicles in order of their draws, drop them as physics pieces, shatter them into chips with sound, handle deep snow, and confirm the chosen timings against counted footage."},
  {"title":"Shelters, balconies and signs carry ice","goal":"Publish lips from shelters, terminal roofs, balconies, shop signs and street plates with their own caps and cover rules."},
  {"title":"The player and vehicles can break them","goal":"Add thrown objects, the punch, the jump, vehicle impacts and the weapon hook, and harm to people under falling ice."},
  {"title":"Ice across the whole map that lasts","goal":"Cover every fitted roof, save breaks and chips, replay weather after a reload, adopt roof-kit lips, handle host changes and failures, and meet the budget in the densest street."}
]
```

## Acceptance checks

None of these checks has been run. The expected numbers were worked out from the rules above, the map data and the code.

**Common setup.** Use a capture harness case at 1280 × 800 and device scale 1, with `when` `2026-12-19T13:00:00-05:00`, `seed` 37 and `sky` Clear. The harness reads the local hour from the text of `when`, so a UTC string fails. It exists today and replaces the clock, timers and random numbers. Milestone 1 registers this item with `registerCapture('icicles', …)` and delivers `iciclesQA`. Once settled, `await walk.go(1237, −256, −2.57, −0.22)`. Call `iciclesQA.freezeHistory(true)`, which also stops live weather from changing any run, `iciclesQA.seed(37)` and `await iciclesQA.ready(id)` for each run named. After each change call `walk.render()`. Give the test exactly the air temperature it names through `step`, because manual Clear weather is 19 °C.

Coordinates are metres east, up and south. H is house 193322962. Its north run is `eave:193322962:1` and its south run is `eave:193322962:3`. Each is 17.85 m long and has floor(17.85 / 0.12) = 148 sites. The gutter underside is at 1.23 + 5.17 − 1.80 − 0.2155 = 4.3845 m.

|Camera|Position|Looks at|
|---|---|---|
|C, player camera, north side|The chase camera left by the setup, at (1234.44, 1.38, −259.98)|H|
|S, player height, south side|(1251.5, 2.2, −230.5)|(1247.3, 4.2, −239.6)|
|W, wide, south side|(1263.36, 22.40, −222.75)|(1245.36, 4.40, −243.75)|
|B, player height, shelter|(933.87, 11.80, −473.58)|(929.89, 12.40, −477.03)|
|BW, wide, shelter|(938.82, 15.00, −468.23)|(929.45, 11.50, −477.89)|

All are fixed cameras with the harness's 56° vertical field of view and do not follow the player's aim. Views were chosen from data and not seen. If something blocks one, move it along its line of sight and record the new position. The 0.550 m and 10.352 m ground heights below come from the draft's reading of the terrain data. Read them again with `walk.info()` first and use the reported values. Tolerances are 0.002 m for lengths, 0.0005 m for `G` and exact for counts, unless a check says otherwise.

1. **Milestone 1, player camera.** From C, call `setRun` on the north run with `G` = 0.60. Exactly 86 icicles are drawn, because 86 of the 148 sites are occupied and the shortest is 0.151 × 0.60 = 0.09 m. The longest is site 20, at 0.942 × 0.60 = 0.565 m, with its tip at 4.3845 − 0.565 = 3.819 m. Every root touches the gutter underside with no gap. The ice is lit like the gutter beside it.
2. **Milestone 1, wide view.** From W, set the south run to `G` = 0.60. Exactly 98 icicles are drawn. The longest is site 5, at 0.962 × 0.60 = 0.577 m, with its tip at 3.807 m. No icicle hangs from a gable, a wall or the air.
3. **Milestone 1, edge case.** Set both runs to `G` = 0.10. The north run draws 67 and the south run 79, because sites with weight under 0.02 / 0.10 = 0.20 are too short to draw. At `G` = 0 none is drawn. At `G` = 5 the run reports 0.90. Reload the page and repeat `G` = 0.60. The list of positions and lengths is identical to the first.
4. **Milestone 2, cold night.** From C, set both runs to `G` = 0, `E` = 0, `qh` = 0 and leak 1. Step 5 hours with T −10, clear 0, wind 0 and 50 mm of snow. `M` is 0.10 × 1 × 0.5 = 0.05 mm/h and `q` is 0.05 × 4.6 = 0.23, so `f` is 1. The rate is 0.03 × 2.5^1.5 = 0.1186 m/h. `G` is 0.9 × (1 − 0.8682^5) = 0.4559 m on both runs. After five more hours it is 0.6809 m.
5. **Milestone 2, sun and shade from player height.** Set both runs to 0 with leak 0. Step 6 hours with T −4, clear 1, sun (0, 0.392, 0.920), wind 0 and 50 mm of snow.
   - On the south run `n · s` is 0.392 × 0.9313 + 0.920 × 0.3644 × 0.906 = 0.6688, `M` is 0.30 × 0.6688 × 0.5 = 0.1003 and `q` is 0.461. `Tc` is −4 + 6 × 0.920 × 0.906 = 1.00 °C, so melt is 0.0100 m/h. `G` is 0.0200 after one hour and 0.1104 after six.
   - On the north run `n · s` is 0.0614, `q` is 0.0424 and `f` is 0.280. `Tc` stays at −4. `G` is 0.049 after six hours, within 0.001.
   - From S, call `advance(30)`. Site 5 is 0.106 m long, with `d` = 0.461 / 0.4 × 0.6 + 1.00 / 2 = 1.19. Its drops are 4 / (0.962 × 1.19) = 3.49 s apart, within 20 percent. From C, no icicle on the north run drips.
6. **Milestone 2, thaw and freezing point, wide view.** From W, set both runs to `G` = 0.6809 and `E` = 0. Step 1 hour with T 5, clear 0 and no snow. `G` falls by 0.05 to 0.6309 and `E` is 5. The shed limit is (5 − 4) / 26 = 0.0385, so south sites 6 and 25 and north sites 13, 89 and 117 are bare and no others are. Then step 10 hours at T 0. `G`, `E` and all lengths are unchanged. Step 4 hours at T −10 with leak 1 and 50 mm of snow. `E` is 0 after the third hour, and the five bare sites have grown again from nothing.
7. **Milestone 3, matched captures.** Set the north run to `G` = 0.60. Aim at (1243.4, 4.2, −247.9). Capture L0 and L1 from (1238.3, 4.2, −258.8), 12 m away. Capture L1 and L2 from (1227.8, 19.8, −281.2), 40 m away. Capture L2 and L3 from (1199.3, 39.8, −342.2), 110 m away. Force each level with `level`. In each pair no pixel differs by more than 8/255 in any sRGB channel, and the mean difference over pixels that contain ice is at most 0.5/255. If fewer than 50 pixels contain ice, the capture is void. Move the camera to a clear view at the same distance and record it. If a pair fails, move that switch farther away and keep within the triangle budget.
8. **Milestone 3, moving player camera.** With automatic levels, move a camera from 6 m to 130 m along the line used in check 7 in steps of 0.5 m, rendering each. No icicle appears, disappears or changes width by more than one pixel between two steps.
9. **Milestone 3, wide view and cost.** Render C with the ice hidden and then shown at `G` = 0.60 on every loaded run. Compare your own two renders, not older figures. The ice adds at most 90,000 triangles and 9 calls including its shadow. Repeat from W with the same limits.
10. **Milestone 4, one fall from player height.** From S, set the south run to `G` = 0.6309. Call `release` for site 6 and advance in steps of 1/120 s. The icicle is 0.832 × 0.6309 = 0.525 m long and its tip starts at 3.860 m. The ground below, at (1240.12, −235.87), is at 0.550 m in the terrain data. It hits after √(2 × 3.309 / 9.81) = 0.821 s, within 0.03 s, at 8.06 m/s, within 0.3. It makes round(6 + 24 × 0.525) = 19 chips. All rest within 1.6 s. The events are one `broken` and then one `shattered`. The site is bare and its neighbours are not.
11. **Milestone 4, many falls, wide view.** From W, set the south run to `G` = 0.60 and `E` = 0 and set the warmth to `E` = 30 with `setRun`. Advance 60 s. All 98 icicles come down, never closer than 0.5 s apart, so the last starts at least 97 × 0.5 = 48.5 s after the first. The order follows the shedding draw, starting with site 6. There are never more than 12 bodies.
12. **Milestone 4, edge cases.** Pin the snow depth to 0.15 m and release south site 5 at `G` = 0.60. It breaks into 3 parts, half sunk, with the soft sound. Remove the snow and register a test icicle whose tip is 0.10 m above the ground. It lands at 1.40 m/s, under the 2.0 limit, and rests whole. Register a test lip above the roof of H and release from it. The piece shatters on the roof, through the catch list, and not on the ground. Call `failNext('model')`. Nothing is drawn and nothing falls until the retry succeeds after 5 s, and the game keeps running. `failNext('door')` throws.
13. **Milestone 4, footage count.** Before fixing the chip speed, rest time and snap length, step through at least three real clips of icicles falling, starting with those under References. For each, report the link, timestamp, frame rate, and the frames of release, first contact and last visible chip movement. If the median time from contact to rest differs from 1.6 s by more than 30 percent, change the limit to the median.
14. **Milestone 5, shelter from player height.** Stand at (930.60, −476.72) and use B. Set the runs `shelter:929.45:-477.89:front` and `back` to `G` = 0.25. Each is 3.988 m long with 33 sites. The front draws 17 icicles and the back 23. The longest front icicle is site 20, at 0.805 × 0.25 = 0.201 m. The lip is at 10.418 + 2.268 = 12.686 m, so its tip is at 12.485 m. No tip is below 12.43 m.
15. **Milestone 5, wide view.** From BW, both edges carry ice, and none hangs from the posts, glass or bench. Run `audit()`. It lists 23 shelter posts, each with two lips or a skip reason, and the total before skips is 261.6 m. It lists the West Jerome shelter separately, 318 street plates including 131 stop signs, 126 shops with a lip or a skip reason, and the number of balconies and terminal lips found. Compare the balconies with 6,179 plus 288, and explain any difference in the milestone report.
16. **Milestone 5, edge cases.** Request `G` = 0.90 on the shelter front. The run reports its cap of 0.25. Register a test lip with a solid roof 2 m above it and step ten hours at T −10 with snow. It stays at `G` = 0. Step the plate at the nearest stop sign for 48 hours with T −4 and freezing rain at 2 mm/h. No icicle on it is longer than 0.08 m.
17. **Milestone 6, thrown object.** Set the south run to `G` = 0.60. Register a 0.18 kg sphere of radius 0.04 m in group `thrown`, 0.30 m out from site 5 and level with the point 0.346 m below its root, moving at 9 m/s toward it. Turn its gravity off. The hit is at 60 percent of the length, so a 0.346 m stub stays and a 0.231 m tip falls. The tip's mass is 0.180 × 0.4³ = 0.0115 kg. The sphere's speed becomes 9 × 0.18 / 0.1915 = 8.46 m/s, within 0.1. Repeat with 0.003 kg at 5 m/s. That is 0.015 N·s, and nothing breaks.
18. **Milestone 6, punch from player height.** Use B with the front shelter run at `G` = 0.25. Stand the player at (930.60, −476.72) with yaw 0.468, facing the shelter, with no person within 5 m. The ground there is 10.352 m, so the tip of site 20 is 2.13 m above the feet and within reach. Click once at 0 s. The icicle breaks between 0.133 and 0.32 s, and the swing ends at 0.48 s. Repeat with `G` = 0.20. The longest is then 0.161 m, the tip is 2.17 m up, and the swing misses with the ice unchanged. Reset the run and do each case twice, because the hands alternate. Repeat the first case with a resident from `crowd.selected`, who has a numeric city ID, standing within 1.28 m in front. The resident is hit and the ice stays.
19. **Milestone 6, jump and vehicle, wide view.** From BW with `G` = 0.20, move the player directly under site 20 at (930.33, −477.25) and jump once. The head breaks the icicles it touches. Reset the run and call `shake` for this shelter with 399 N·s. Nothing falls. Call it with 400 N·s. All ice on both edges falls. Then drive a 1,480 kg car into the shelter's end panel at 3 m/s, which carries up to 4,440 N·s. The result is the same as the second call.
20. **Milestone 6, falling on a person.** Place the player at (1240.03, −235.72), facing south, set `G` = 0.90 and release south site 5. The site is at (1239.99, −235.81), 0.326 m from the wall. The player's 0.29 m radius and the wall's 0.105 m collider keep the player at least 0.395 m out. This point is 0.426 m out, and the ice still meets the head. The icicle is 0.866 m long and 0.609 kg, with its tip at 3.519 m. The head is at 0.550 + 1.85 = 2.40 m. The drop is 1.12 m, the speed 4.69 m/s and the energy 6.69 J, so the player loses exactly 4 health points, once. The order is `broken`, `hitPerson`, `shattered`. Put a solid board between them, as a static test body in group `solid`, and repeat. The ice shatters on the board and the player loses nothing. Then stand a resident with a numeric city ID at the same point. Ice the player broke costs 4 points, starts a reaction and records one assault. Ice released with actor `icicles` costs 4 points and starts a reaction, with no assault.
21. **Milestone 7, reload from the player camera.** Use natural weather through the case's `fixtures`: `{'weather-system': {seed: 37, automatic: true}}`. It clears the manual sky, which would otherwise keep every run at 0. Call `freezeHistory(false)`, which rebuilds the hour table. Go to C, record the north run, break the three longest icicles and call `walk.things.flush()`. Reload with the same clock, seed and browser storage. The weather fixture does not survive a reload, so apply it again before `freezeHistory(false)`. `G`, `E` and all lengths match to 0.0005 m, the three breaks remain, and the chips lie in the same places. If this weather gives `G` under 0.10, use the first later day at 13:00 that gives more and report the date.
22. **Milestone 7, every roof, wide view.** Run `audit()` for the whole map without rendering. Before party-wall skips, which it lists, it reports 5,314 eave lips on 1,729 roof forms and 55,235.6 m, within 0.1 m, for the map file dated 2026-12-13. For a newer file, rerun the script in Coverage and compare with that. View (−389.58, 1287.38) from 60 m above, looking 45° down to the south, with every run at `G` = 0.60. Every gutter in view has ice and no other edge does.
23. **Milestone 7, performance.** Stand the player at (−389.58, 1287.38), wait for the area to load, set every run to `G` = 0.60 and turn on dripping. On Ralph, unfreeze and record 600 frames with the ice hidden and 600 with it shown. The 95th percentile frame time rises by at most 1.5 ms, chosen as under a tenth of a 60 Hz frame. `stats` reports at most 410,000 triangles, 9 calls and 0.70 MB of textures. Computing 336 hours of history for all runs in range uses at most 2 ms in any frame.
24. **Milestone 7, edge cases.** Remove the south lip of H while it carries ice at `G` = 0.60. All its ice falls at once, limited to 12 bodies, with the rest as drawn pieces, and no anchor remains. If roof-kit is installed, let it adopt H. The ice returns on the new lip with no duplicate. If it is not, register a replacement lip under a new revision instead. Stop and restart the feature while a history job and two pieces are active. No body, voice or subscription of the old session is left, and the late result is ignored. Turn history on, choose Snow in the weather panel and then Clear. All ice is gone at the next update without falling. Register a lip with an unknown host kind. The call throws and the game keeps running.

## Out of scope

- Ground ice, slipping and pavement glaze: `ice-and-black-ice`.
- Glaze on trees, wires and parked cars: `ice-storm-glaze`. No icicles form on vehicles, trees, wires or bridges here.
- Roof snow depth and melting: `snow-cover-accumulation`. Snow sliding off objects: `snow-on-objects`.
- Water in gutters and downspouts, and drips from edges with no ice: `runoff-and-drips`.
- Roof and gutter shapes, and gutters that break under load: `roof-kit`.
- New shelter, balcony, awning and sign models: their own items.
- Ice dam damage inside a house, and people who clear ice from a roof. No wishlist entry owns these, so they do not happen.
- Swinging a held weapon: the weapon and tool items, which call `strike`.
