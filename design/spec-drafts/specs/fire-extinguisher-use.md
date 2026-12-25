# Taking and spraying fire extinguishers

## Summary

Fire extinguishers hang in glass-fronted wall cabinets and on brackets in every enterable corridor and shop, on the walkable parking deck, at the two fuel sites and behind the driver on buses. The player takes one with E, holds left click to spray it, and swings it with left click once it is empty. The spray makes a cloud that stops at walls, puts out small fires, blocks sight for the player and residents alike, coats people and surfaces, and pushes the player backward in an office chair. Residents cough and leave the cloud, then laugh, get angry, thank or report the player, according to who they are and whether they saw a fire. An empty bracket stays empty, across reloads, until a new unit is hung.

## References

All pages were read on 23 December 2026. No footage was timed, so every hand and body timing below is chosen.

| Source | Date | What it shows | What to take |
|---|---|---|---|
| [SYDE Health and Safety Manual](https://uwaterloo.ca/systems-design-engineering/sites/default/files/uploads/documents/syde_safety_manual.pdf), section 5.4 | 6 July 2022 | Units in hose cabinets in E2, CPH and E5, there near rooms 6131 and 6007 | Cabinets in E5, E2 and CPH, and the E5 level 6 row |
| [UW extinguisher training](https://uwaterloo.ca/safety-office/training/fire-extinguisher-training) | Undated | Wardens, lab staff, Housing, Food Services and Plant Operations are trained | Who objects to misuse |
| [UW Campus Housing processes](https://uwaterloo.ca/campus-housing/residence-life-processes) | Undated | Tampering with fire safety equipment is an offence | Spraying for fun is reportable |
| [Ottawa Fire Services guide to the Ontario Fire Code](https://ottawa.ca/en/health-and-public-safety/ottawa-fire-services/fire-prevention-inspection-enforcement/ontario-fire-code-pre-inspection-guide) | 1 January 2015 | Top at most 1.5 m above the floor, 25 m maximum travel, yearly tag | Height, spacing and tags |
| [Centurion fire code summary](http://www.centurionfire.ca/resources/fire_code_and_nfpa_10_.pdf) | Undated | Corridors and aisles, wet chemical at commercial cooking, dwelling units excluded | Placement by room type |
| [O. Reg. 418/21](https://www.canlii.org/en/on/laws/regu/o-reg-418-21/latest/o-reg-418-21.html), search summary only | 2021 | Passenger vehicles carry a fastened unit in the driver's reach | One behind each bus driver, inferred because no GRT source was found |
| [Amerex B456](https://www.firesupplydepot.com/amerex-b456-10-lb-abc-fire-extinguisher.html) and its [rating](https://www.firesafetyproducts.us/products/amerex-b456-abc-dry-chemical-fire-extinguisher-10-lb) | Current | 10 lb ABC powder, 18.5 lb shipping, 20 s, 4.57 to 6.40 m, 4A:80B:C | Variant A |
| [Amerex B402](https://shopamerex.com/products/amerex-b402-abc-dry-chemical-fire-extinguisher-5-lb) | Current | 5 lb ABC powder, 14 s, 3.66 to 5.49 m, 3A:40B:C, vehicle bracket | Variant B |
| [Amerex 322](https://www.webstaurantstore.com/amerex-322-5-lb-carbon-dioxide-bc-fire-extinguisher-with-tube-and-horn-1712-ul-rating-5b-c/62B1712.html) | Current | 5 lb CO2, 13.1 lb shipping, 9 s, 0.91 to 2.44 m, 5B:C | Variant C |
| [Amerex B260](https://addinstock.com/products/amerex-b260-class-k-wet-chemical-fire-extinguisher-with-12-68-lb-capacity-and-53-sec-discharge-time), search summary only | Current | 12.68 lb wet chemical, 22.5 lb shipping, 53 s, 10 to 12 ft, 2A:K | Variant D |
| [Larsen's 2409 cabinet](https://www.larsensmfg.com/products/cabinets/abc-fire-extinguisher-cabinet-2409-6r), search summary only | Current | Inside 0.610 × 0.241 × 0.152 m, 2.5 in trim | Cabinet proportions |
| [Vanderbilt rocket cart](https://www.vanderbilt.edu/physicsdemonstration/davesdemos/demonstrations/demo015.htm) | 2013 | A modified 10 lb CO2 unit gives 89 to 133 N | Scale of the chair push |
| [Poison Control](https://www.poison.org/articles/fire-extinguisher-safety-184) | Undated | Dry chemical causes mild coughing | A cough with no injury |
| [Siege X](https://siege.gg/news/rainbow-six-siege-x-allow-players-to-use-fire-extinguishers-gas-pipes-and-more), search summary only | 2025 | A shot unit makes a smoke screen | Cloud, no blast |
| [GTA V extinguisher](https://gtaintel.com/games/gta-5/weapons/fire-extinguisher-v), search summary only | Undated | A thick white cone that blinds pedestrians | Hold to spray |

## Player experience

A red cylinder shows behind glass or on a bracket, under a sign that reads from both directions. E takes it: the door swings, both hands lift the unit and a thumb pulls the pin.

Holding left click sends a hard pale jet forward with a loud hiss. After five seconds a pale bank fills the corridor from wall to wall, and the player can be lost in it. The gauge falls, the hiss drops in pitch, and the jet sputters and stops. The empty cylinder can then be swung.

A small fire shrinks and goes out. A person is left coughing and pale from the front only.

**A good version** fills the actual room, stops at walls, lingers, and hides the player from residents. **A bad version** is a short white cone of sprites that passes through walls, vanishes on release, gives everyone the same reaction, or refills the bracket when the player looks away.

## Behaviour and numbers

### Conventions

Positions are metres east, metres up and metres south. A `walk.go` or chase camera yaw ψ looks toward (−sin ψ, −cos ψ), and positive pitch looks down. A placement-data yaw faces (sin yaw, cos yaw), so 0 faces south and π/2 faces east. Seconds are real seconds unless a rule says "game minutes".

### Variants

| | A, powder | B, small powder | C, CO2 | D, kitchen wet chemical |
|---|---:|---:|---:|---:|
| Size, m | 0.222 × 0.127 × 0.521 | 0.184 × 0.108 × 0.387 | 0.210 × 0.133 × 0.451 | 0.229 × 0.178 × 0.483 |
| Agent when full, g | 4,536 | 2,268 | 2,268 | 5,752 |
| Mass when full, g | 8,000 | 4,196 | 5,700 | 9,600 |
| Mass when empty, g | 3,464 | 1,928 | 3,432 | 3,848 |
| Flow time, s | 20 | 14 | 9 | 53 |
| Flow, g/s | 226.8 | 162 | 252 | 108.5 |
| Range `R`, m | 5.5 | 4.6 | 1.7 | 3.35 |
| Push `F0`, N | 90 | 80 | 110 | 0 |

Sizes, agent, flow time and range come from the data sheets, with ranges near the middle of the published pair. Full masses for A, C and D are chosen slightly below shipping mass. Flow is agent divided by time, for example `4,536 / 20 = 226.8 g/s`.

Only B fits the inventory's 400 × 260 × 150 mm pack bin, at 387 × 184 × 108 mm. The inventory asks for both hands above 5,000 g or 600 mm, or when `def.hands` is 2. Empty units are lighter, so every variant sets `hands: 2`. **Spraying and swinging always use both hands.**

### Hanging height and housings

- On a wall bracket, the top of every variant is at 1.40 m, below the 1.5 m limit. The bus bracket is lower.
- A cabinet is 0.292 m wide, 0.660 m high and 0.165 m deep outside, on the wall surface from 0.84 to 1.50 m, because this item cannot cut existing walls. It holds an A with its top at 1.42 m.
- E5 level 6 has 2.54 m clear. A cabinet leaves `2.54 − 0.165 = 2.375 m`.
- A cabinet door opens 100° in 0.35 s, hinged on the side away from the nearest doorway. It has no lock. After a take it swings back to rest at 12° ajar.
- A sign 0.20 × 0.20 m projects 0.20 m from the wall with its centre at 2.20 m (chosen).
- Each unit has a gauge, a pin with a chain, a yellow yearly tag and an instruction label.

The hose cabinet in `academic-corridor-kit` is 0.680 m wide inside, too narrow for its hose and a unit: `0.510 + 0.222 = 0.732 m`. The extinguisher gets its own cabinet, 0.10 m beside a hose cabinet where one exists.

### Taking and returning

E is an `interact` offer through the built `interaction-arbitration`, which owns reach, sight and choice. The hands use the built `held-props-and-grips` until `pick-up-and-hold`, only a spec, takes over. All times are chosen.

| Step | Bracket | Cabinet |
|---|---:|---:|
| E accepted | 0 s | 0 s |
| Cabinet door clear | Not used | 0.40 s |
| Both hands on the unit | 0.30 s | 0.70 s |
| Unit leaves its hook. Ownership of the place changes here | 0.45 s | 0.85 s |
| Pin out, hose in hand | 0.80 s | 1.20 s |
| Free to act | 0.90 s | 1.30 s |

- **Press.** One press starts the take. The prompt is "Take extinguisher". Hold and release have no effect.
- **Cancel.** Movement of more than 0.60 m, a hit or a fall before the unit leaves its hook cancels it. The unit stays and the door is left ajar. After that point a fall drops the unit.
- **Buffered input.** Left click pressed in the last 0.20 s of the take, and still held, starts spraying at its end. An earlier press is dropped.
- **Miss.** If another person took the unit first, the hands stop at the empty hook and return in 0.30 s.
- **Full hands.** The held item is first put away by an inventory `stow`. If that is refused, the player sees the refusal and nothing moves.

E at an empty place while holding a unit of the same variant hangs it back in 0.90 s, or 1.30 s in a cabinet, and the contact is at 0.45 s or 0.85 s. The prompt is "Put back". The place accepts a used unit, which staff replace later.

**Inventory.** The journal keeps every request for ever, so an untouched unit is only a placement row. At the hook time the first take commits one `issue` straight into the player's hands, with ID `itemId('fire-extinguisher-use', placeId, n)`, where `n` counts the units this place has had. The building is the owner. Hanging it back is a `settle` at the hook's pose, and later takes use `hold`. Every request carries this item's next serial and the current revisions of all units and holders it touches. If it is refused, the hands play the miss. Permission is never refused.

### Spraying

Until `held-item-use` is built, this item registers one `primary` offer with `interaction-arbitration` while a unit is held. It chooses spray or swing by the grams left. Later that choice becomes one family in `held-item-use`, with two exceptions to its rules: the press buffers and the 1.4 m/s walk. All hand times are chosen.

| Moment | Time |
|---|---:|
| Left click down | 0 s |
| Nozzle on aim | 0.10 s |
| Agent leaves the nozzle and the first gram is spent | 0.12 s |
| Shortest burst, even for a tap | 0.20 s of flow |
| Flow stops after release | 0.08 s |
| Nozzle lowers | 0.60 s after flow stops |
| A new press during lowering restarts flow | 0.12 s after that press |

- **Hold.** Flow is constant. A hold of `T` seconds gives `T − 0.12 + 0.08 = T − 0.04 s` of flow, and at least 0.20 s.
- **Aim.** The nozzle follows the camera aim and the body turns to face it on foot. The jet begins at the nozzle, or at the chest if a wall is closer than the nozzle tip.
- **Cancel.** A fall, item change, map opening, entering a driving seat or lost focus stops flow within one step.
- **Movement.** The player moves at 1.4 m/s at most until flow stops. There is no push on foot.
- **Commit.** Spent agent becomes final in this item's own state in slices of 0.10 s of simulation time, or a shorter last slice, so frame rate does not matter. The inventory gets **one** `update` of `def.mass`, rounded to a whole gram, when flow stops for any reason, because its journal is permanent. If a save happens during flow, the saved grams here win and the mass is updated after loading.

**What shows how much is left.** Let `f` be the share of agent left. The gauge needle turns through 180° in proportion to `f`. Below `f = 0.10`, the range and the pitch of the hiss fall by the factor `0.5 + 5f`, from 1 to 0.5. The carry pose drops by up to 0.06 m in proportion to `f`.

**Running out.** The slice that empties the unit ends flow, makes a 0.25 s sputter and emits `empty`. **The press that empties the unit never becomes a swing.** A new press within 0.35 s of `empty` gives one dry click. After that, left click swings.

### The cloud

Drawing, sight, coughs, fire and coating all read one set of cells.

**Grid.** Cells are 0.5 m cubes in chunks of 8 × 8 × 8, which are 4 m cubes. At most 64 chunks exist, which is 32,768 cells or, at 9 bytes each, 0.29 MB. The grid updates every 0.10 s. It follows the long axis of the room it starts in, because E5's corridor lies about 28° off the map axes, the bus in a bus, and the map axes outdoors.

**Edges.** Two neighbouring cells exchange agent only if the line between their centres is clear of solids, glass and closed doors. Test an edge with `physics-and-ragdoll`'s `ray` when a cell first exceeds 0.05 g/m³, at most 512 per frame, and treat an untested edge as closed. The 512 is chosen and not timed, so milestone 3 must measure it. A `door-handling` `subscribe` notice retests the edges within 1.5 m of that door.

**Jet.** Each 0.10 s slice is one parcel. After `t` seconds it has travelled `x = R(1 − e^(−t / 0.45))`. Its radius is `0.06 + 0.17x`, limited to 1.0 m. A parcel loses mass evenly for each metre of `R`, one fifth each to the cells at its centre and at four points half a radius up, down, left and right. At 1.35 s it drops the rest where it is and ends. Each of the five points is swept against solids. A point that hits a surface leaves 30% there as residue and 70% in the last open cell. The 0.45 s, the spread and the 30% are chosen.

**Spreading.** Agent spreads between open neighbours at 0.15 m²/s until 10 s after the last slice, then at 0.05 m²/s. Outdoors it uses 0.40 m²/s and moves with the wind, limited to 4 m/s or 0.40 m per update. The largest step factor is `0.40 × 0.10 / 0.25 = 0.16`, below the 1/6 limit for a stable result.

**Clearing.** Powder falls at 0.034 m/s, the speed of a 25 µm grain, and becomes residue on the first surface below. Rain doubles this outdoors. Indoor air removes `0.00167` of the remainder per second, or six air changes per hour. CO2 fog fades by 0.35 per second without falling. Wet chemical fades by 0.50 per second and wets surfaces.

**Sight.** For a straight line, optical depth is `τ = k × Σ(concentration × length)`. For powder, `k = 0.033 m²/g`, from `3 / (2 × 1,800,000 g/m³ × 0.000025 m)`. For CO2 fog `k = 0.020` and for wet mist `k = 0.002`, both chosen. The share of light that gets through is `e^(−τ)`. **At τ of 3 or more, less than 5% gets through and the person is hidden**, for the player's screen and for residents. Perception sees motion through any transmission above 0, so the value it gets is `e^(−τ)` below 3 and exactly 0 from 3. A face is seen to 10 m times light times transmission, so at 6 m in full light a face returns only when τ is below 0.51.

These results come from running the rules in Node, outside the game, in a sealed box of 82 × 8 × 5 cells (41 × 4.0 × 2.5 m). The nozzle was 8.0 m from one end, 1.20 m high. Sight ran the full length at 1.58 m.

| Case | Hidden from | Hidden until | τ at 5 s | τ at 30 s | τ at 60 s | In the air at 30 s |
|---|---:|---:|---:|---:|---:|---:|
| A, 2 s of flow | 1.6 s | 3.4 s | 2.05 | 1.10 | 0.72 | 302 g |
| A, 5 s of flow | 1.6 s | 25.1 s | 7.38 | 2.81 | 1.87 | 775 g |
| A, 10 s of flow | 1.6 s | 79.4 s | 7.38 | 5.84 | 3.91 | 1,614 g |
| A, 20 s of flow | 1.6 s | 137.0 s | 7.38 | 12.33 | 8.53 | 3,476 g |
| B, 5 s of flow | 2.2 s | 8.9 s | 5.33 | 2.01 | 1.33 | 554 g |
| B, 14 s of flow | 2.2 s | 82.2 s | 5.33 | 5.99 | 4.05 | 1,665 g |
| C, 9 s of flow | 4.0 s | 9.5 s | 3.17 | 0.00 | 0.00 | 0 g |

CO2 hides only while it flows. Between two people 6.0 m apart, the same A run of 5 s hides them from 1.6 s to 12.2 s, with τ of 5.16 at 3 s, 7.00 at 5 s and 1.21 at 60 s.

**When the grid is full**, mass that would enter a missing chunk becomes residue on the nearest surface. All agent, in the unit, in flight, in the air, on surfaces and people, and removed by air, must sum to the starting amount within 1%.

### Fires

The fire owner gives each burning base a point, area, material and heat. A parcel that crosses a burning base delivers `mass of the parcel at that distance × min(1, base area / jet area)`. Agent that crosses flame above the base delivers 25% of that, chosen to reward aiming low. A landed dose counts for 20 s, the full flow time of A.

| Agent | Dose needed, g/m² | Largest fire that can go out, m² | Reason |
|---|---:|---:|---|
| Powder | 300 | A 7.43, B 3.72 | Rated 80 and 40 square feet. At 2.75 m, half of A's agent arrives and covers `2,268 / 300 = 7.56 m²` |
| CO2 | 1,900 | 0.465 | Rated 5 square feet. At 1 m, `252 × (1 − 1/1.7) = 103.8 g/s`, and `883.5 / 103.8 = 8.5 s`, inside its 9 s |
| Wet chemical | 500 | 2.0 | Chosen, because its K rating gives no area |

- **Worked case.** A at 2.0 m on a 0.50 m² base. The parcel keeps `1 − 2/5.5 = 0.636` of its mass, so 144.3 g/s arrives. The jet area is 0.503 m², so 0.995 of it lands, or 287 g/m² per second. The dose takes `300 / 287 = 1.05 s`. With 0.12 s to start and `−0.45 × ln(0.636) = 0.20 s` of flight, the fire is out 1.37 s after the press.
- **Partly put out.** Heat is multiplied by `max(0.35, 1 − dose / needed)` until the dose is reached. Then `out` is sent.
- **Too large.** A base above the table's limit never goes out from that unit alone.
- **Cooking oil.** Powder and CO2 put it out, but `out` carries `reignite: 8 s` if the burner is still on. Wet chemical carries none.
- **Cloud alone.** Powder of 50 g/m³ or more for 3 s puts out a base of 0.25 m² or less. Both limits are chosen.

The only fire in the game today is the scripted kitchen fire at Manna's Food Express. **`src/repairs.ts` alone decides its phases.** Spray there makes a cloud, residue and reactions, and does not change the phase.

### Coating

A person in the jet receives the mass crossing at their distance, times the share they cover, times 0.30. The share is `min(0.9, 0.7 / jet area)`, with 0.7 m² for a standing body. A person inside a cloud also receives `concentration × 0.034 m/s × 0.30 m²` each second on the head and shoulders. The same rules coat the player.

Coat is `1 − e^(−dose / 60 g)`, with the 60 g chosen. It is **light** from 0.15, which is 9.8 g, and **heavy** from 0.60, which is 55.0 g. With A:

| Distance | Mass crossing | Share | Received | Light after | Heavy after |
|---|---:|---:|---:|---:|---:|
| 1.5 m | 164.9 g/s | 0.90 | 44.5 g/s | 0.22 s | 1.24 s |
| 3.0 m | 103.1 g/s | 0.686 | 21.2 g/s | 0.46 s | 2.59 s |

- Powder is pale yellow `#E8DFA6` (chosen). It lies on the side that faced the jet and on head, shoulders and shoes.
- The coat falls evenly to 0.10 over 120 game minutes, then stays until the person washes, changes clothes or the day changes at 05:00. More than light rain removes it in 10 game minutes.
- CO2 leaves white frost for 8 s and no coat. Wet chemical wets clothes for 30 game minutes.
- No agent costs health.

**Residue on surfaces** is stored in grams per square metre with opacity `1 − e^(−g / 40)`. It is cleaned when the unit is replaced, and rain washes it off outdoors in 30 game minutes.

### In an office chair

`office-chair-riding` is a spec and not code, so this part waits for it. The player may then spray from any caster chair. The push goes through `CasterChairs.push`, opposite to the level part of the nozzle direction, at the combined centre height of 0.65 m. It is recomputed every 1/120 s step as `max(0, F0 − 18 × v)`, where `v` is the chair's speed along the push in m/s and 18 N s/m is chosen. When aim is `p` above or below level, the push is multiplied by `cos p`.

That item owns mass (89 kg occupied, without the unit), rolling, tipping and spills. Its starting resistance is 30.6 N on tile and 76.4 N on carpet, below all three pushes. Integrated at 1/120 s in Node with its values:

| Unit and floor | Speed after 5 s | Distance after 5 s | Then coasts | At the end of the unit |
|---|---:|---:|---:|---|
| A, tile | 2.41 m/s | 7.04 m | 11.85 m | 3.72 m/s and 57.4 m at 20 s |
| A, carpet | 1.25 m/s | 3.66 m | 1.28 m | 1.93 m/s and 29.8 m |
| B, tile | 2.06 m/s | 6.00 m | 8.63 m | 3.04 m/s and 30.2 m at 14 s |
| B, carpet | 0.90 m/s | 2.63 m | 0.66 m | 1.33 m/s and 13.2 m |
| C, tile | 3.12 m/s | 9.10 m | 19.82 m | 4.11 m/s and 23.8 m at 9 s |
| C, carpet | 1.96 m/s | 5.72 m | 3.13 m | 2.58 m/s and 15.0 m |

A full A or C on tile can pass 3.2 m/s, where a wall hit becomes a spill. The nozzle turns up to 75° each side of the seat (chosen). The push adds no spin.

### Swinging the empty unit

Times and reach are chosen for a unit of 1.9 to 3.8 kg.

| Moment | Time |
|---|---:|
| Left click down. The swing is committed | 0 s |
| Wind-up ends. Contact may begin | 0.28 s |
| Contact window ends | 0.46 s |
| Follow-through ends | 0.62 s |
| Free to act | 0.95 s |

- **Shape.** A 110° arc from right to left at chest height, 1.35 m from the player's centre. The unit's real collision shape is swept between frames.
- **Input.** Holding neither charges nor repeats. One press after 0.70 s starts the next swing at 0.95 s.
- **Cancel.** A hit taken before 0.28 s cancels the swing.
- **Hit on a person.** The damage cause is `tool`, 50 points in `damage-model`, once per swing for the first person met. Any dose of 30 or more puts a resident down for 2.4 s. Residents have 60, 80 or 100 points. **A second hit takes any of them to 0, which `tool` makes critical: without treatment they die 10 game minutes later.** The unit stops at the contact and recovery starts at once.
- **The hit uses the game's assault path.** Send it through `Connections.hit` in `src/connections.ts`, which gathers witnesses, records the "Assault" incident and handles the fall. `Encounters.strike` knows only `fist` and `impact`, so milestone 5 adds an optional cause to `hit` and `strike` that leaves present callers unchanged. Only a resident in `crowd.selected` can be hit.
- **Hit on an object or wall.** One `tool` contact goes to the part hit. The unit rebounds 0.15 m, rings hollow and gains one dent, up to three visible.
- **Miss.** The full arc plays. Walls, closed doors and glass stop the sweep.

When `improvised-melee-weapons` is installed it registers the empty unit and this swing is withdrawn. A unit with agent left always sprays.

### A unit that is broken

A unit is a `registerPart` of kind `prop` with profile `metal`, which has 100 condition points and halves each dose. One `tool` hit costs 25, so the fourth splits it. Cabinet glass uses profile `glass`, which one hit breaks. An unknown profile silently becomes masonry, so a test must check both names. When the unit splits, 60% of its remaining agent leaves over 1.0 s in all directions and the rest is lost. It does no blast damage and pushes nothing. A full A releases `0.60 × 4,536 = 2,722 g`.

### What residents do

**How a resident is moved.** Residents in rooms have fixed poses. They move only through `crowd.guidance`, a map from numeric resident ID to a pose, which `navigation` fills through `plan` and `guide`. This item deletes its own entry at the end. It never takes a resident who already has guidance, an active encounter, a seat or `crowd.flee`. Only people in `crowd.selected`, at most 43 on desktop and 26 on a phone, have a body that can cough or speak.

**Coughing.** A resident coughs when powder at the head is 5 g/m³ or more for 0.5 s, and again every 1.6 s. They shield the face and walk to the nearest reachable place below 1 g/m³, or stay if no route exists. They stop 6 s after leaving. CO2 and wet mist cause only a step back. Animals only leave. The player coughs by the same rule, without losing control. These numbers are chosen.

**Was anything burning?** Yes for a resident who perceived a fire within the last 60 s, if the spray passed within 3 m of it.

**Yes.** Nobody reports the player. Up to three of the nearest show relief, and one thanks the player if the fire went out.

**No.** Each resident who was coated, coughed or saw the spray makes one draw per incident. `personality-traits` is not built. Its `modifiers(personId)` gives `warmth` and `courage` in hundredths from −40 to 40, so let `w = warmth / 100` and `c = courage / 100`. **Until it ships, `w`, `c`, `call` and the named traits count as 0 or absent** except on test actors. Let `k` be their coat, and let `y` be 1 for a friend in `relationships` or anyone aged 16 to 25 by `resident-model`, and 0 otherwise.

- `laugh = clamp(0.30 + 0.5w + 0.25y − 0.45k)`
- `anger = clamp(0.25 − 0.5w + 0.55k + 0.2c)`
- `clamp` limits to 0 and 1. If the two add to more than 1, divide both by their sum. Otherwise the rest is annoyance.

All weights are chosen. `goofy` or `playful` residents add 0.15 to laugh and `serious` or `grumpy` ones add 0.15 to anger, before the limits.

**Reporting.** Each angry or annoyed resident, never a laughing one, makes a second draw: `report = 0.25 + 0.35 if heavily coated + call / 1,000`, limited from 0.05 to 0.80. `call` is the personality value from −200 to 200. On-duty staff always say stop when nothing was burning, and start a report 6 s after the last spray they perceived. No staff roster exists today, so until `campus-operations-staff` ships only a test actor can be on duty.

**What a report is and says.** It is one `reported` event from this item that marks the place known empty. It does not reach the police or become gossip, because neither system has an act for it. If the witness's probe never returned the player's `face` point, the report says "someone". The public does not report a pulled unit that was not sprayed. Staff ask for it back.

**What a witness remembers.** Commit one `resident-model` observation per witness and incident, because observations about the player are kept for ever. Use channel `sight` or `hearing`. Put the unit's ID in `outcome` and leave `objects` empty, because it accepts only that model's own items. Read revisions just before the commit and retry once if the result is `stale`.

**A fight.** An angry resident says one line and steps forward 0.8 m. The private `Encounters.respond` decides whether they fight or leave. Milestone 6 adds one public method, `provoke(resident, time)`, that calls it without a blow.

| Situation | English | French |
|---|---|---|
| Laugh | "You absolute menace!" | "T'es pas possible!" |
| Laugh, coated | "I look like a doughnut." | "J'ai l'air d'un beigne." |
| Anger | "What is wrong with you?" | "C'est quoi, ton problème?" |
| Annoyed | "Seriously? I have class." | "Sérieux? J'ai un cours." |
| Fire out | "Oh, thank you. Good thinking." | "Oh, merci. Bon réflexe." |
| Staff | "Put that back. It's for fires." | "Remettez ça. C'est pour les incendies." |
| Report | "Someone's spraying an extinguisher in here." | "Quelqu'un vide un extincteur ici." |

Lines show through `city.show` and sound through `voice.turn`. At most one line plays every 2.5 s per incident, nearest speaker first. An incident is all spraying in one building with gaps below 60 s.

### Staff replace it

A place is **known empty** at the first of these:

1. A report that names the building's extinguisher, at the time the report ends.
2. On-duty staff of that building who see the empty place or a unit with its pin out, once staff exist.
3. The custodian round at 22:00 on campus, or the opening time of a shop. This is a `game-clock` rule, and nobody walks the round today.
4. The end of service at 02:00 for a bus.

The replacement time is **the first 10:00 from Monday to Friday that is at least 4 game hours later**, holidays included. A bus gets its unit at the same 02:00. These times are chosen.

| Taken | Known | Replaced |
|---|---|---|
| Tuesday 12:00, nobody reports | Tuesday 22:00 | Wednesday 10:00 |
| Wednesday 05:30, reported at 05:45 | 05:45 | Wednesday 10:00, because `05:45 + 4 h = 09:45` |
| Wednesday 06:30, reported at 06:45 | 06:45 | Thursday 10:00, because `06:45 + 4 h = 10:45` |
| Friday 22:30, seen at 23:00 | Friday 23:00 | Monday 10:00 |

**It never appears in view.** At the due time, if the place is on the player's screen within 30 m or the player stands within 3 m, try again every 5 game minutes. Once `campus-operations-staff` exists, its staff hang the new unit in 4 s and may be watched. The new unit has a new ID and tag date. A used unit on the hook or loose in the same building is taken away at the same time. One in the player's hands or pack stays.

### Sound

The hiss starts at agent out and lasts as long as the flow. It is audible to residents for 20 m, chosen between a voice at 12 m and a shout at 32 m. Perception rejects an unknown sound kind unless the event carries `R`, so send `R: 20`. A wall costs 16 m of that and a closed door 8 m. Other sounds are the cabinet latch, hook, pin, sputter, dry click, hollow ring, dent, cough and settling powder. Inside a cloud with τ over 3 all round, outside sounds lose 3 dB above 2 kHz. Use at most six voices, nearest first.

## States and edge cases

A **place** is `hung`, `taken`, `returned-used`, `known-empty` or `due`. A **unit** is `hung`, `held`, `stowed`, `loose`, `empty` or `split`, with grams left. A **spray** is `idle`, `raising`, `flowing` or `lowering`.

| Case | Result |
|---|---|
| Two people reach for one unit | The first to lift it at the hook time has it. The other plays the miss |
| Setup of this item throws | `feature-modules` stops every feature and the map. So setup only registers, and models and rows load later with their own error handling |
| An error leaves this item's `update` | The host ends this item and all that need it until reload. So `update` catches model, row and grid errors itself |
| Model for the unit fails to load | E is not offered, the cabinet still draws, and loading is tried again after 10 s |
| Load finishes after the player has left | The result is dropped by revision number and its memory released |
| Cloud grid fails | Flow stops and spent agent stays spent. A new press starts a new grid |
| Spray is restarted within 0.10 s | Slices keep their serial numbers, so no gram counts twice |
| Player falls while spraying | Flow stops within one step and the unit drops with its remaining grams |
| Unit falls down stairs or into water | It stays a loose body. In the lake it is lost, and its place follows the staff rule |
| Player is a passenger | They may spray. The cloud fills the cabin and leaves by open windows |
| Player drives | The unit goes on the passenger floor and spraying is refused |
| Spray inside an elevator | Its closed doors hold the cloud until they open |
| Door opens or closes in the cloud | Edges within 1.5 m are retested on that update |
| Travel, map or save load while spraying | Flow stops. The unit stays where the inventory has it |
| Pause | Everything stops, including the cloud. No press is stored |
| Player leaves the area | Chunks over 60 m away settle at once into residue |
| Reload during a cloud | The cloud becomes residue. Grams, places, coats and residue are saved |
| Rain, snow or wind | They change only outdoor cells and residue |
| Fire alarm is ringing | Leaving beats any reaction except the cough |
| Smoke detector in the cloud | This item reports the concentration. `alarm-and-security-hardware` decides if it trips |
| An interior is later replaced | Places are rebuilt from placement data. State for an ID that is gone is dropped |

**Saved state, version 1.** For each changed place: ID, state, times taken, known and due, and unit ID. For each moved unit: ID, variant, grams, dents and pose or holder. For each person: coat and its time. Residue: at most 4,096 cells of 0.5 m, dropping the thinnest first. The 4,096 is chosen, and milestone 4 must measure its size and write time. The host writes JSON to `localStorage` under `waterloo.thing.1.fire-extinguisher-use`. A failed `accepts` refuses the whole record, so it checks only the outer shape and this item then drops bad entries one at a time. If the clock is past the due time on load, the unit is replaced before the first draw. The player's position is not restored.

**Nothing is replaced or deleted.** The game has no extinguisher today.

## Interfaces

Put code in `src/things/fire-extinguisher-use/`, Blender sources in `tools/things/fire-extinguisher-use/` and exports in `public/assets/things/fire-extinguisher-use/`. Register through `feature-modules` and list only built services in `requires`.

### Provided

```ts
interface Extinguishers {
 place(id: string): { state: PlaceState, unit?: string, due?: number }
 unit(id: string): { variant: 'A'|'B'|'C'|'D', grams: number, dents: number }
 attach(vehicleId: string, socket: string, variant: 'B'): Release
 registerFire(fire: FireTarget): Release
 concentration(point: Vec3): { powder: number, co2: number, wet: number }
 depth(a: Vec3, b: Vec3): number          // optical depth τ
 coat(personId: string): number
 wash(personId: string): void
 clean(area: Bounds): void
 rackEmpty(id: string, cause: 'report'|'seen'|'round'): void
 on(event: ExtinguisherEvent, reader: Listener): Release
}
interface FireTarget {
 id: string; point: Vec3; area: number; material: string
 heat(multiplier: number): void
 out(agent: 'powder'|'co2'|'wet', reignite?: number): void
}
```

Events are `taken`, `returned`, `spray-start`, `spray`, `spray-stop`, `empty`, `split`, `swing`, `coated`, `cough`, `judged`, `reported`, `known-empty` and `replaced`. Each has a time, an actor and a serial number. `on` throws for any other name, and `attach` and `registerFire` throw for an unknown vehicle, socket or duplicate ID. Listeners run after the step, each with its own error handling.

The order for each outcome is:

- **Use:** `taken`, `spray-start`, `spray` for each slice, `empty` if it runs out, `spray-stop`.
- **Fire put out:** the deciding `spray`, then `FireTarget.out`, then `judged` for each resident.
- **Swing:** `swing`, then the damage receipt if it hits.
- **Replacement:** `known-empty`, then `replaced`.

### Used from built items

| Item | Use |
|---|---|
| `interaction-arbitration` | One provider for the `interact` and `primary` slots |
| `held-props-and-grips` | `register` a grip profile, then `begin`, `confirm`, `release` and `interrupt` |
| `placement-data` | Families `racks` and `vehicle-racks`. Call `register(owner, family)` before `query`, then use `supportY` and `release`. Indoor rows need `absolute` support |
| `asset-pipeline` | Six models built and checked with `asset.mjs`. Sockets are `grip-left`, `grip-right`, `nozzle`, `hang` and `tag` |
| `inventory-and-ownership` | `execute` with `issue`, `hold`, `stow`, `settle`, `drop`, `update` and `retire` |
| `physics-and-ragdoll` | Loose units with `registerBody`, `sweep` and `ray` |
| `damage-model` | Cause `tool`, and `registerPart` for a unit and for cabinet glass |
| `perception` | `begin`, `change` and `end` for the act and the hiss, not one `emit` per slice, and `probe` for what a witness saw |
| `navigation`, `door-handling`, `game-clock` | Resident routes, door notices, and due times with `nextOccurrence` |
| `localized-text-system` | All lines and prompts in English and French |

### Used from items that are only specs

| Item | Use | Until it is built |
|---|---|---|
| `held-item-use` | `HeldUse.register` with one family that chooses spray or swing | This item's own `primary` offer |
| `office-chair-riding` | `CasterChairs.push(handle, point, force, 1)` in each step. That item marks such a race not clean | No push. **It must ship before the chair part of milestone 5** |
| `personality-traits` | `modifiers(personId)` and named traits | All 0 or absent |

**Addition to perception.** Add an optional `veil?: (a: Vec, b: Vec) => number` to `Scene` in `src/things/perception/senses.ts`. Function `path` multiplies its transmission by it and leaves sound loss unchanged. When absent it is 1, so present callers see no change. Perception cannot `get` this item, so it also gets a `setVeil(fn)` method returning a release. This item sets the function, which follows the sight rule above, and `liveScene` in `scene.ts` reads it. `light` also uses `path`, so a thick cloud blocks lamps too. The veil must be a field of the object that `liveScene` returns, because `night-light-rendering` copies that object into the scene perception uses.

**Additions to encounters.** The optional cause and `provoke`.

**Addition to bus interiors.** The partition behind the driver in `src/bus-interior.ts` is only about 0.91 m high above the aisle. Add a named socket `extinguisher` on its cabin face at u = `w − 1.21`, v = −0.72, with the unit's top 0.87 m above the aisle. The collision block there reaches 0.42 m behind the visible partition and covers this point, so shorten it to the partition's rear face, or the reach test fails.

**Addition to the QA page.** `src/main.ts` builds `window.walk`, so `extinguisherQA` needs a getter there.

### Needed from items that have no spec yet

| Item | Hook needed | Until it exists |
|---|---|---|
| `fire-ignition-and-spread` | Calls `registerFire` for each burning base and obeys `heat` and `out` | A test fire in the QA control: one base, chosen area, visible flame, heat regrows by 0.10 per second |
| `alarm-and-security-hardware` | Reads `concentration` at its detectors. Its cabinets and pull stations keep 0.30 m from a rack | Nothing reads it |
| `reactions-to-player` | Accepts a reaction with priority, pose and line for a resident, and says when it is refused | This item moves the resident as described above |

If `reactions-to-player` refuses, the cough still plays on top, and the judgement is kept for 60 s and then dropped.

### Hooks for later items

- `building-fire-alarms` reads `reported` and `spray`, and decides about alarms.
- `wetness-dirt-and-washing` and `clothing-wear-dirt-and-wetness` take over `coat` and `wash`. Until then this item draws the coat with one mask per person.
- `campus-operations-staff` replaces units and calls `clean`. Until then the timed rule works alone.
- `improvised-melee-weapons` and `throw-objects` use the empty unit.
- `footprints-and-tracks` reads residue above 10 g/m².
- `grt-bus-fleet` calls `attach` for each vehicle through its `extinguisher` socket.
- `auto-repair-and-tire-shops`, `garage-and-workshop-interiors`, `underground-residential-garages` and `transit-depots-and-layovers` run the placement commands.

## Coverage

### Rules that place units

1. **Travel.** Every reachable point on an enterable floor has a unit within 25 m of walking distance.
2. **Snap.** Move each point to the nearest flat wall within 0.9 m with 0.66 m of clear width and 0.30 m to any door edge or fixture. Otherwise slide along the wall up to 3.0 m. If that fails, mark the row `unresolved`. Then test the 25 m rule again and add a unit where it fails.
3. **Variant.** Corridors and shops of 200 m² or more get A. Smaller shops get B.
4. **Labs.** Each floor of the 17 lab and computing buildings listed below also gets one C, beside an A where possible.
5. **Kitchens.** Each venue that fries, grills or uses a wok also gets one D, within 9 m of the cooking line.
6. **Housing.** Shops, decks, fuel sites and buses use brackets. For other buildings `hash('fire-extinguisher-use', 'mount', buildingId)` from `material-library` chooses a cabinet when odd and a bracket when even. E5, E2 and CPH always use cabinets, as in the SYDE manual. C and D always use brackets.
7. **Excluded.** Private dwelling units have none. Shared residence corridors have them.

### Counts in the present map

On 23 December 2026 a script outside the source tree loaded the plan and interiors through `tests/world.mjs`: 211 venues and 346 floors. On each floor's largest walkable area it chose wall points greedily on a 0.3 m grid until 99.5% was covered. It gave 132 units on 124 shop floors and 1,265 on 222 other floors.

The hash alone gives 632 cabinets and 633 brackets. Rule 6 moves the 72 units of E5, E2 and CPH from brackets, giving `632 + 72 = 704` cabinets and `633 − 72 = 561` brackets.

| Group | Units | Variant and housing |
|---|---:|---|
| Campus and other public floors | 1,265 | A, 704 in cabinets and 561 on brackets |
| E5 level 6 main corridor | 1 | A in a cabinet. An added row for the manual's corridor near rooms 6131 and 6007 |
| Shops of 200 m² or more | 14 | A, bracket |
| Smaller shops | 118 | B, bracket |
| Lab and computing floors | 69 | C, bracket |
| Kitchens | 68 | D, bracket |
| OpenText parking deck | 6 | A, bracket |
| Fuel sites | 5 | A, bracket |
| **Fixed total** | **1,546** | A 1,291, B 118, C 69, D 68 |

After snapping, the fixed total may be from 1,546 to 1,700, a chosen limit of 10% more.

- **Lab floors, 69:** MC, E5, QNC and EIT 6 each; E6 5; E2, E3, PHY, C2, CPH and DC 4 each; RCH, B2, ESC, B1 and DWE 3 each; ECH 1.
- **Kitchens:** 59 shops, chosen by name and menu and listed by building ID in a new `kitchens.json`, without pizza, tea, bakery and sandwich shops. The other nine are Brubakers Food Court, The Market, REVelation, South Side Marketplace, Mudie's, Grebel Dining Hall, Renison Cafeteria, the Graduate House and The Bomber. All 68 are labelled inferred.
- **Deck:** building 306589233, one at each of three stair cores on two levels. The cores are at (−794.58, −865.13), (−811.21, −785.31) and (−723.66, −789.96).
- **Fuel:** one per pump row. Site 133938882 at (192.72, −818.15) has three rows and site 143670688 at (207.16, −773.81) has two. Each hangs on a canopy column.
- **Buses:** one B per bus. Buses 21002, 2706, 2207 and 8373 are parked scenery at the campus terminal, though 2207 is missing on a page opened for the bus shift. Buses in traffic get theirs with `attach` when `grt-bus-fleet` gives them cabins.
- Of 47 blocks tagged as garages, one is the OpenText deck above. The others get units when they get interiors.

Every generated row has the rule version, the seed and `inferred` confidence. The E5, E2 and CPH housings cite the manual, but their points are inferred. An observed position found later replaces the row and keeps its ID.

**The placement tool only compiles rows**, and its `check` only compares built files with their input. Milestone 1 therefore writes a new `racks.mjs`, which applies the seven rules and writes the input rows. Its `check` tests travel, wall, height and doors and lists unresolved rows. Milestone 1 runs it for E5 level 6 and milestone 7 for the whole map. Rows store positions to 0.01 m, so at load each housing is moved along its own normal by a `ray` until it touches the wall.

```
node tools/things/fire-extinguisher-use/racks.mjs build
node tools/things/placement-data/cli.mjs build fire-extinguisher-use racks
node tools/things/fire-extinguisher-use/racks.mjs check
node tools/things/placement-data/cli.mjs check fire-extinguisher-use racks
```

## Art direction

**Silhouette.** A has a rounded shoulder, a black handle and a hose looped down its right side. B is shorter with half the hose. C has no gauge and a wide black horn. D is bare steel with a long curved wand. Each must be recognisable in outline at 8 m.

**Materials.** Use the `metals`, `plastics` and `glass` families. A, B and C are red enamel `#B3151B` at roughness 0.35. D is brushed steel at 0.30. Cabinets are white painted steel `#E9E8E3` with a clear front. Mounts are zinc. All colours are chosen.

**Wear.** By place ID, 60% are clean, 30% chipped and 10% scratched with a faded label. Swing dents are three fixed shapes on the lower third.

**Text.** The maker is the fictional "Tallgrass Fire Equipment". Labels read "FIRE EXTINGUISHER / EXTINCTEUR". The sign is a white extinguisher on red. Tags show a month within the last 12 game months. No real maker or certification mark appears.

**The cloud.** It is dense and matte and never glows. Draw it with camera-facing soft sprites placed from the cells, in the style of `src/vapour.ts` but lit by the scene. When the camera is inside, a full-screen veil uses the same τ. Sprites fade by depth before they meet a wall. The coat and residue are masks over existing materials.

| Model | Triangles at full, middle and far detail | Draws | Texture |
|---|---|---:|---|
| Extinguisher, any variant | 4,000 / 1,000 / 250 | 3 / 2 / 1 | One shared 1,024 px sheet |
| Cabinet | 1,200 / 400 / 120 | 2 / 2 / 1 | One shared 512 px sheet with bracket and sign |
| Bracket and sign | 400 / 150 / 40 | 1 / 1 / 1 | The same 512 px sheet |

The asset-pipeline limits for a prop are 8,000, 2,000 and 500. Each variant has a 512 px quarter of the 1,024 px sheet.

**Worst view.** DC level 3 has the most units on one floor, 34. Use 40 with housings as the limit: 6 at full detail, 14 middle and 20 far. That is `6 × 5,600 + 14 × 1,550 + 20 × 410 = 33,600 + 21,700 + 8,200 = 63,500` triangles. Identical models are instanced by variant and detail level, with at most 24 draws.

**Texture memory** in BC7, or ASTC 4×4 on phones: 4.19 MB for the unit sheet, 1.05 MB for the housing sheet, 1.40 MB for one 1,024 px cloud sheet of sixteen 256 px frames, and 0.35 MB for one 512 px powder mask. The total is 6.99 MB, however many units exist.

**Cloud cost.** At most 384 sprites, or 240 on a phone, in one draw, plus one veil draw. Skip sprites behind 0.02 transmission. Limit overlap to 12 full-screen layers. The grid update takes at most 1.5 ms every 0.10 s, and drawing at most 2.5 ms of GPU time at 960 × 540 on Ralph. All these limits are chosen and not timed. Milestone 3 measures them first and lowers the sprite count if they fail.

**Distance.** Change detail only when the largest shift is 0.5 px or less. A far cloud uses fewer, larger sprites with the same τ per pixel.

**Reference.** `art-reference-set` is only a spec, so the review runs as "Calibration only" until it ships an approved rigid metal prop.

## Milestones

```json
[
 {"title":"Hang modelled extinguishers in E5 level 6","goal":"Build the units, housings and sign, the rules script, the E5 level 6 rows and the QA control."},
 {"title":"Take, carry, put back and remember a unit","goal":"Take a unit from a cabinet or bracket with E, carry it, hang it back, drop it, and keep the empty place across a reload."},
 {"title":"Spray until empty and fill the corridor","goal":"Hold to spray with a falling gauge, and make a cloud that stops at walls and doors, hides people and settles."},
 {"title":"Put out fires and coat people and surfaces","goal":"Put out small test fires by dose, coat people on the side that was hit, and leave saved residue on floors and walls."},
 {"title":"Swing the empty unit and ride the push","goal":"Swing an empty unit with real contact through the assault path, split a damaged one, and push an occupied caster chair once chair riding exists."},
 {"title":"Residents react and staff replace the unit","goal":"Cough, laugh, anger, thanks and reports by knowledge, then discovery and replacement out of view."},
 {"title":"Cover every corridor, shop, garage and bus","goal":"Build and check all rows across the map, attach units to buses, and pass the detail, performance and coverage checks."}
]
```

Replacement arrives with milestone 6, so until then used units stay used and empty places stay empty. `reset(seed)` restores both for testing. Chair riding blocks only the chair part of milestone 5.

## Acceptance checks

None of these checks has been run. Places and arithmetic come from the code, the map data and the Node runs above.

**Common setup.** Use the capture harness in Chrome with Metal on Ralph at 960 × 540 CSS px, device scale 1. The case fields are `seed: 421`, `when: '2026-10-06T12:00:00-04:00'` (a Tuesday), `sky: 'Clear'` and `level: '6'`. Replacing `Date.now` does not set the game clock. Wait up to 90 s each for `body.ready`, `walk.things.ready` and this item's rows and models. Freeze with `walk.freeze()` and advance with `walk.step(1/60)`, because `walk.update(1/60, true)` skips every feature.

None of this item's controls exist today. Milestone 1 delivers `window.walk.extinguisherQA` on the local `?qa` page, with `reset(seed)`, `approach(rowId)`, which stands the player 0.90 m in front of a row on its own floor, `camera({eye, yaw, pitch, fov})`, which leaves the player's aim alone, `rows()` and `trace()`. Later milestones add what their checks name: `give(variant, grams)`, `press(down, at)`, `actor(id, pose, values)`, `door(point, yaw, open)`, `fire(id, point, area)`, `draw(name, value)`, `clock(date, minute)`, `box()` and `cloud()`. Register it with `registerCapture('fire-extinguisher-use', …)`. All presses use the real input path.

- `actor` places a numeric city resident ID through `crowd.guidance`, with chosen age, traits, coat and duty. Advance 0.25 s and require the ID in `crowd.selected`.
- `door` is a test leaf that blocks solids, sight, sound and the cloud. **E5 level 6 has no door that opens today**, and its corridor walls have no opening from t = −16 to 0.
- `clock` moves time forward with `game-clock`'s `skip`.
- Test actors, doors and fires are gone after a reload. Saved units, places, coats and residue must not be.

**The E5 corridor.** Call `walk.go(x, z, yaw, pitch)` and then `capture.level('6')`. The floor is at y 28.245 m. The centre line is `P(t) = (159.342 + 0.47623t, −315.517 + 0.87933t)` and is clear for a standing body from t = −41 to 0. Yaw 0.4964 looks from t = 0 toward t = −41. The added row `e5-l6-corridor` is on the wall at (154.268, −327.553), placement yaw −1.0744, at t = −13. Empty the corridor of other residents with `reset`.

1. **Milestone 1, player camera.** Stand at P(−6) = (156.485, −320.793), yaw 0.4964, pitch 0.10. Expect, 7.0 m ahead and 1.27 m to one side, a red unit behind glass with the sign above it. `rows()` gives the unit top at `28.245 + 1.42 = 29.665 m` and the cabinet from 29.085 to 29.745 m.
2. **Milestone 1, wide view.** Camera eye P(0) at y 30.4, yaw 0.4964, pitch 0.08, field of view 60°. Expect no gap over 2 mm between cabinet and wall, no overlap with a door frame, and 2.375 m of clear width in the trace.
3. **Milestone 1, edge case.** Stage A, B, C and D side by side on a stand at P(−12), with the camera 8.0 m away at P(−4), y 29.8 and yaw 0.4964. A reviewer names all four from black outlines. Then make A's model fail to load. The cabinet draws, E is not offered, and after 10 s the retry succeeds.
4. **Milestone 2, player camera.** Call `approach('e5-l6-corridor')`, which stands at (153.477, −327.124), yaw −1.0744. Press E at 0 s. Expect the door clear at 0.40 s, `taken` at 0.85 s and free at 1.30 s, each within one 1/60 s frame. The mass in hand is 8,000 g. Press E again at 2.0 s. The unit is back at 2.85 s.
5. **Milestone 2, wide view and reload.** Take the unit, walk to P(−20), call `walk.things.flush()` and reload. The game starts at its first place, so go back to P(−20) and level 6. From camera eye P(−6) at y 30.0, yaw 0.4964, the cabinet is empty with its door 12° ajar, and the player holds the same unit ID.
6. **Milestone 2, edge case.** Press E at 0 s and knock the player down at 0.60 s. The unit is still hung. Repeat with the knockdown at 1.00 s, after the lift at 0.85 s. The place is empty and one loose unit lies within 1.5 m. Stowing in the pack succeeds with B and is refused with A.
7. **Milestone 3, amount.** At P(−2), `give('A', 4536)`, yaw 0.4964, pitch 0. Hold left click from 0 to 5.04 s. Flow is 5.00 s. Expect `4,536 − 5 × 226.8 = 3,402 g`, a needle at 75% and, once flow stops, an inventory mass of 6,866 g, each within 1 g or 1%. The inventory journal grows by one `update`. Steps of 1/30 and 1/120 s give the same result.
8. **Milestone 3, the box.** Call `box()`, which runs the cloud module in the sealed 82 × 8 × 5 box. For A with 5 s of flow, expect hidden from 1.6 s to 25.1 s, each within 0.3 s, τ of 2.81 at 30 s within 3%, and mass balance within 1%. Repeat for each row of the table.
9. **Milestone 3, player camera and hiding.** Stand at P(−2) and place a resident observer at P(−8), 6.0 m away and facing the player. First read the light at the player's face. It must be 0.6 or more, or move the observer to `9 × light` metres and record it. Spray as in check 7. At 0 s the observer's probe returns the player's face. From 3.0 s to at least 8 s it returns no visible point. The box gives 1.6 to 12.2 s, which leaves a margin for the real corridor. By 60 s the player's `motion` point returns, but the face may not, because the box still has τ 1.21. While τ is 3 or more, the player sees the observer at less than 5% contrast.
10. **Milestone 3, wide view and walls.** Put a closed test `door` across the corridor at P(−7) and an observer behind it at P(−9). Use the same spray. From a camera at P(0), y 30.4, yaw 0.4964, the cloud fills the width up to the door. At 10 s `cloud()` shows 0 g/m³ in every cell behind the door, and the observer has not seen the player. Open the door. By 20 s a cell behind it is above 0.05 g/m³.
11. **Milestone 3, running out.** Give an A with 226.8 g. Hold from 0 to 3.0 s. `empty` comes at `0.12 + 1.00 = 1.12 s` and no swing begins. In a second run release at 1.20 s and press at 1.30 s. This gives one dry click, because it is before `1.12 + 0.35 = 1.47 s`.
12. **Milestone 4, fire.** At P(−2) with A and a test fire of 0.50 m² on the floor at P(−4), aim at its base. `out` arrives 1.2 to 1.7 s after the press. The worked case gives 1.37 s at exactly 2 m.
13. **Milestone 4, edge case.** Repeat with an area of 8.0 m². It is above 7.43, so `out` never arrives in a full 20 s. Heat never falls below 0.35, and grows again at 0.10 per second afterward. Then put a closed test door at P(−3), in front of a 0.50 m² fire at P(−4). Its dose stays 0.
14. **Milestone 4, player camera, coat.** Stand a resident on the centre line ahead of the player with their chest 3.0 m from the nozzle, near P(−5), facing the player. Spray for 2.59 s of flow. Expect a coat of 0.60 within 0.06, and from behind a clean back apart from head and shoulders. Repeat at 1.5 m for 1.24 s with the same result.
15. **Milestone 4, wide view and reload.** After check 14, wait until the air holds less than 1 g. From eye P(0) at y 30.4, yaw 0.4964, pitch 0.35, residue shows on floor and walls. Call `walk.things.flush()`, reload and go back to P(0) on level 6. The residue there and the coat read by the same resident ID match within 1%.
16. **Milestone 5, swing.** `give('A', 0)` at P(−4) with a resident of 80 or 100 points at 1.2 m in front. Press at 0 s. Contact falls between 0.28 and 0.46 s, damage is 50 once, the resident goes `down`, and one "Assault" incident is recorded. The player is free by 0.95 s. A second hit after they stand leaves them at 0 and `critical`. At 2.5 m it is a miss. With a closed test door between them, the one contact is on the door.
17. **Milestone 5, player camera, chair.** This check cannot run until `office-chair-riding` delivers `walk.chairLab` and the fallback chair. With `chairLab`, reset, place that chair at P(−2), set the finish to tile and sit. Aim at yaw 3.6380, pitch 0, with a full A. Hold for 5.04 s. The chair moves toward t = −41. At the end of flow expect 7.04 m and 2.41 m/s within 5%, near P(−9.04). It then coasts 11.85 m within 10%, to about P(−20.9), without a touch.
18. **Milestone 5, wide view and edge case.** Film check 17 from eye P(−30) at y 30.4, yaw 3.6380. Repeat on carpet for 3.66 m within 5%. The rest needs no chair. Spraying on foot does not move the player. Four `tool` hits of 25 split a full A at P(−20). It releases 2,722 g within 1% over 1.0 s and moves nobody.
19. **Milestone 6, player camera, laugh and anger.** Use test actors, because real residents have no traits yet. Stand at P(−30), aim at yaw 3.6380 and spray 0.5 s. An actor aged 20 with warmth 20, courage 0, no named traits and no coat stands behind the player at P(−35) and perceives the act. Laugh is `0.30 + 0.10 + 0.25 = 0.65` and anger is `0.25 − 0.10 = 0.15`, so draws of 0.64, 0.79 and 0.81 give laugh, anger and annoyance. Then use age 50, warmth −30, courage 20, call 0 and coat 0.70. Laugh is 0, anger is `0.25 + 0.15 + 0.385 + 0.04 = 0.825` and report is `0.25 + 0.35 = 0.60`. A draw of 0.59 reports and 0.61 does not.
20. **Milestone 6, something was burning.** Stand at P(−2) with a resident at P(−7) and a 0.50 m² test fire at P(−4), which the resident's probe returned 5 s earlier. Spray at the fire until it is out. Even a draw of 0 makes no report, and one thanks line plays. A resident who arrives after the fire is out uses the ordinary draw.
21. **Milestone 6, wide view, cough and report.** Stand at P(−10), yaw 0.4964. Put three residents at P(−13), P(−14) and P(−15) and one test custodian on duty at P(−3), 7.0 m behind the player in clear air. Spray 5 s toward the three. Each coughs 0.5 s after the powder at their head reaches 5 g/m³ and leaves for clean air. The custodian says stop and starts a report 6 s after the last spray they perceived. It says "someone", because the player never turned. Repeat, but face the custodian for 1.0 s before spraying, with the light check from check 9 for 7.0 m. The report now names the player. Neither run records a police incident. Film from P(−30), y 30.4, yaw 3.6380.
22. **Milestone 6, replacement edge case.** Take the corridor unit on Tuesday at 12:00 with no witness and move the time with `clock`. It is known empty at 22:00 and still empty on Wednesday at 09:59. At 10:00, with the player at P(−30) facing away, it is hung with a new ID. Repeat with the player at P(−6) looking at it. It appears only at the first 5-minute try after the player turns away. Then take a unit on Friday 16 October at 22:30, after the round, and call `rackEmpty(id, 'seen')` at 23:00. It is hung on Monday 19 October at 10:00.
23. **Milestone 7, coverage.** Run the four commands under Coverage in order. Expect 346 floors read without error, at least 99.5% of each floor within 25 m, and a fixed total from 1,546 to 1,700 with C 69 and D 68. `racks.mjs check` lists unresolved rows by ID. Every other unit has its top at or below 1.5 m and overlaps no door.
24. **Milestone 7, player camera, shop, garage and bus.** Use `approach` for the B in Lazeez Shawarma, building 39606058, near (259.21, −260.24). Then use it for the upper deck row near (−791.706, −859.279), y 19.061, because `walk.go` lands on the lower level. Then stand in bus 2706 at (89.276, −445.584), floor y 6.688, yaw 2.8655, facing the bracket at (89.004, −444.624), with the unit's top at 7.56 m. Its bottom clears the aisle by 0.48 m. In each place one press of E takes the visible unit.
25. **Milestone 7, wide view and buses.** From a camera at (56, −400), 3.0 m above the ground, yaw 0 and pitch 0.05, view bus 21002, which stands 27.9 m ahead at (56.03, −427.92). `rows()` reports one B on each of the four parked buses. Take the unit from bus 21002, walk away until its rows unload, and return. Its hook stays empty until 02:00. These buses never move, so also `attach` a unit to a test vehicle. After it travels 20 m and turns 90°, the unit is within 5 mm of its socket, and `release` removes the row.
26. **Milestone 7, detail.** For each model and a 1,134 g cloud, capture both details from one pose at the distance of each change. No pixel differs by more than 2/255 in any channel.
27. **Milestone 7, performance.** At P(−2) with eight residents in the corridor, record 20 s without spray as the baseline and then 20 s of A flowing. In the performance-budget report, the laptop preset stays within 20 ms at the 95th percentile, 50 ms at most, 1,500 calls, 5,000,000 triangles and 2,048 MiB. Spraying adds at most 4 calls, 1.5 ms per grid update and 2.5 ms of GPU time. On DC level 3 at (−43.91, −325.21), this item adds at most 24 calls and 63,500 triangles.

## Out of scope

- Starting and spreading fires, smoke and charring: `fire-ignition-and-spread` and `fire-light-and-smoke`.
- Pull stations, detectors and sprinklers: `alarm-and-security-hardware`. Evacuation: `building-fire-alarms`.
- Fire hoses: `academic-corridor-kit`. Working as a firefighter: `job-firefighter`.
- Chair movement and races: `office-chair-riding`. Other wheeled things: `push-wheeled-things`.
- Swings with other objects: `improvised-melee-weapons`. Throwing: `throw-objects`.
- Washing: `wetness-dirt-and-washing`.
- Whether an angry resident fights: `src/encounters.ts` now, `fight-or-flight-response` later. Fines, bans and arrest: `trespass-and-bans` and the police items.
- Units in private homes and in interiors that do not exist yet.
