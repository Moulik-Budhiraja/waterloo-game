# Roadway street lights

## Summary

Every roadway light in Waterloo and Kitchener stands where the city's records, OpenStreetMap or a street-level survey put it, on the support that street really uses. That means bracket arms on Enova wood distribution poles on older streets, round tapered spun-concrete poles with davit arms on most city streets, round steel poles on some arterials, and twin-arm poles in wide medians. The heads are 3000 K LED cobra heads from the 2016 to 2018 regional conversion. About one head in a hundred is a surviving high-pressure sodium head that glows orange, warms up slowly and sometimes cycles. Lights switch on and off with their own photocells at dusk and dawn. A car that hits a pole hard enough snaps it at the ground: sparks burst from the base, the pole falls with its head flickering, and that stretch of road stays dark until a replacement pole goes up 14 in-game days later. The broken state survives a reload.

## References

- [City of Kitchener open data, Hydro_Poles feature service](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Hydro_Poles/FeatureServer/0), last edited 29 October 2026, read 19 December 2026. Despite its name, all 12,121 points are city-owned streetlight poles in service: 11,383 concrete, 555 metal or steel and 145 wood. Lengths in feet: 3,295 at 25, 2,806 at 27.5, 2,591 at 32.5, 230 at 35, 2,500 at 15 or less and 544 blank. 582 are in ornamental classes. Take positions, material, length and rotation for every Kitchener roadway pole from here.
- [OpenStreetMap through Overpass](https://overpass-api.de/), queried 19 December 2026. Inside the City of Waterloo boundary there are 2,273 nodes tagged `highway=street_lamp`, of which 635 are also `power=pole` and 587 are `material=wood`. Kitchener has 1,154 lamp nodes, 100 of them tagged `street_lamp=high_mast`. Waterloo has 1,226 `power=pole` nodes. Take Waterloo lamp positions and supports from here. The wishlist's 2,707 is for a wider box.
- [City of Waterloo ArcGIS organisation](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services), read 19 December 2026. It has no street light layer. Its `Roads` layer carries `MEDIAN`, `NUMBER_LANES` and `SPEED_ZONE`. [Public_Imagery_Current](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Current/MapServer) is the aerial that the existing pole survey uses.
- [LEDinside, "City of Waterloo in Canada Evaluates Smart LED Streetlight Upgrade"](https://ledinside.com/node/25420), 19 May 2016. Waterloo, Ontario planned a CA$3.5 million project to replace 8,000 high-pressure sodium lights with LEDs, and a total upgrade of 8,300 lights. Use 8,300 as the Waterloo city-owned count.
- [Observer, "Changeover to LED streetlights set to get underway in townships, region"](https://www.observerxtra.com/changeover-led-streetlights-set-get-underway-townships-region/), 29 December 2016. 43,000 LED lights region-wide, about 8,000 of them on regional roads. Heads are 3,000 K and dark-sky friendly, Kitchener and the Region chose smart controls, and the contract ended December 2017. Take the colour, the smart node and the date.
- [LEDinside, "Canadian Municipalities to Spend CA$13 M on LED Streetlight Retrofits"](https://www.ledinside.com/node/24661), 1 February 2016. Kitchener owns 18,000 streetlights, the existing lamps are high-pressure sodium, and everything is to be converted by 2018.
- [City of Kitchener report on the LED conversion](https://lf.kitchener.ca/WebLinkExt/0/doc/1610311/Page1.aspx), 2018. Read only through search excerpts, since the archive refuses automated readers: about 15,000 lights converted in 2017 with adaptive controls on a narrowband network.
- [Énergère, "New Street Lighting in Waterloo"](https://energere.com/street-lighting-waterloo/), 19 November 2015. **This page is about Waterloo, Quebec**, not Ontario: 672 fixtures, 467 cobra heads. The wishlist cites it, but do not use any number from it.
- [Cree XSP2 specification sheet](https://alconlighting.com/specsheets/Cree/StreetLights/XSP2Type3.pdf), 2017. Double module 0.665 × 0.368 × 0.117 m, 11 to 13.2 kg; single module XSP1 0.602 × 0.236 × 0.130 m. Take the proportions of a flat LED cobra head in two sizes, not the brand or housing.
- [GE M-250R2 specification sheet](https://manualmachine.com/ge/m250r2/1936109-specification-sheet), undated HPS-era catalogue. 0.667 × 0.337 × 0.270 m with the drop refractor, 9 to 14 kg, mounted 6 to 12 m high. Take the proportions of the sodium head and its glass bowl.
- [YouTube, "GTA Evolution (light poles) 2001-2020"](https://www.youtube.com/watch?v=yDI2sde9RIQ), 29.97 fps, GTA V "test 3, hit by car" at 6:35.6 to 6:38.0, timed by me. Counting from 6:35.6, a flame and spark burst lies on the ground at the pole base from frame 33 to frame 43 (0.33 s). Scattered sparks continue to about frame 50 (0.57 s from the start of the burst), and then the base is dark. The clip is edited and dark, so contact and the pool going out could not be counted. Take only the spark duration; other knock-down timings are chosen.

## Player experience

At 22:00 on University Avenue West the player sees warm white heads 30 to 40 m apart on davit arms over the curb lane, and twin-arm steel poles in the median. Each head is a flat grey housing with a glowing frosted lens underneath and a small dark dome on top. On older streets the same heads hang from tubular brackets on brown wood hydro poles, under the crossarms and wires. Now and then one head is a deeper sodium head with a glass bowl, glowing amber-orange among the white ones. Residential side streets have poles on one side only, with darker gaps between pools.

At dusk the lights do not all come on at once. Over about two minutes of game time, heads come on one at a time as each photocell sees the sky darken. Kitchener's and the Region's smart-controlled heads all switch together within 2 s. A sodium head comes on dim and pinkish and takes four minutes to reach full orange. At dawn they go off in the same staggered way. By day the heads are plain grey metal, except a rare day burner.

When a car hits a concrete pole at speed there is a crack and a thud. Sparks and a short flame spit from the base for half a second, and the pole tips away from the car and falls in about 1.5 s, its head flickering. When it lands, the head shatters with a second shower of sparks, the light goes out and its pool fades over 0.4 s. The pole lies in the road beside a 0.3 m jagged stump, and both survive a reload. A slower hit leaves the pole leaning a few degrees, still lit. Punches, bicycles and thrown objects do nothing.

A good version keeps every pole on its real curb line or median, arms over the road, heads level and pools under the heads. A bad version puts poles in driveways or trees, turns heads toward houses, lights everything the current orange, repeats one pole everywhere, switches all lights at once, resets broken poles on reload, and lights the city uniformly from the fast-travel flight with no dark residential gaps.

## Behaviour and numbers

**Supports.** Kitchener's pole lengths are overall lengths in feet. The buried depth is 10 % of length plus 0.61 m (the usual direct-burial rule for spun concrete and wood poles; chosen). That gives these exposed heights above grade:

| Support | Length | Exposed height | Arm | Head height above grade | Used for |
|---|---|---|---|---|---|
| concrete-25 | 7.62 m | 6.25 m | davit 1.8 m | 6.95 m | local residential |
| concrete-27 | 8.38 m | 6.93 m | davit 2.4 m | 7.63 m | collector, wider residential |
| concrete-32 | 9.91 m | 8.31 m | davit 3.0 m | 9.01 m | arterial |
| concrete-35 | 10.67 m | 9.00 m | davit 3.7 m | 9.69 m | regional arterial |
| steel-round | 10.0 m | 9.87 m on a 0.46 m footing | davit 2.9 m | 9.72 m | arterial, as surveyed on University Avenue |
| median-twin | 10.0 m | 9.87 m | two davits 2.9 m | 9.72 m | median at least 1.5 m wide |
| wood-bracket | from utility-poles-and-wires | from its record | bracket 1.8, 2.4 or 3.7 m | 9.45 m (existing arm height 8.483 m plus 0.97 m rise) | older streets with overhead distribution |

The steel and median rows keep the existing surveyed values in `src/streets.ts` (post height 9.87 m, arm height 8.704 m, reach 2.916 m). The concrete arms rise 0.70 m over their reach and point 5 degrees above horizontal at the head (chosen, because a level head over the lane is the visible norm). Concrete poles taper from 0.15 m at the top at 15 mm per metre, so concrete-25 is 0.244 m across at grade and concrete-35 is 0.285 m (chosen to bracket the existing 0.272 m in-game pole base). Steel poles are 0.11 m at the top and 0.25 m at the base. Wood-bracket lengths occur in 25 %, 60 % and 15 % of cases for 1.8, 2.4 and 3.7 m (chosen from the 2026 photographs of Columbia and Hickory behind the current survey).

**Heads.** These are our own designs at the proportions of the referenced data sheets.

- led-small: 0.60 × 0.24 × 0.13 m, 9 kg. For concrete-25, concrete-27 and wood brackets up to 2.4 m.
- led-large: 0.665 × 0.37 × 0.12 m, 12 kg. For concrete-32, concrete-35, steel-round, median-twin and 3.7 m brackets.
- hps: 0.667 × 0.337 × 0.27 m including the 0.11 m glass bowl, 12 kg.
- Top cap: a 0.085 m diameter, 0.065 m tall dark grey smart node on every head in Kitchener and on regional roads, from the reports above. City of Waterloo heads have a 0.07 m diameter, 0.05 m tall photocell instead (chosen, since Waterloo council did not approve the smart option).

**Light colour and output.**

- LED: 3000 K, which is linear sRGB (1.00, 0.71, 0.42) in the halo shader and a nominal 4,500 lm on led-small and 11,000 lm on led-large (chosen as typical replacements for 100 W and 250 W sodium).
- HPS: 2100 K, sRGB (1.00, 0.60, 0.20), 27,500 lm.
- Pools: until street-light-pools takes over, use the existing ground-pool call with reach 19.6 m and strength 0.89 for led-large and HPS, and reach 15.0 m and strength 0.72 for led-small (chosen so residential gaps read darker).
- Lens: emissive luminance 1.0 for LED (scaled by the renderer's exposure) and 0.85 for HPS.
- Halo: per-source colour, using the values above.

**Switching.** Each photocell head turns on when the sun's altitude falls below −3.5° and off when it rises above −2.0° (chosen. About 16 lux at turn-on is the usual photocontrol setting, and the higher morning threshold is the standard hysteresis). Each head adds its own offset, drawn uniformly from −0.6° to +0.6° and seeded by its id, so a street lights over about 2 minutes. Smart heads use the shared threshold with no offset and a per-head delay of 0 to 2 s. LED reaches full output in 0.15 s. HPS starts at 15 % output in colour (1.00, 0.45, 0.45) and ramps linearly to full output and colour over 240 s.

**Faults** (chosen rates, seeded per id, rolled once per in-game day at 12:00):

- 0.8 % of heads are dark.
- 0.15 % of photocell heads are day burners, lit at all hours.
- 20 % of HPS heads cycle: lit for 420 s, out for 75 s, then restruck through the 240 s warm-up.

**Sodium survivors.** 1.2 % of heads are HPS (chosen as "the odd one"). The draw is seeded by id and weighted three times higher on wood brackets than on concrete. Median-twin poles are never HPS.

**Spacing.** These are measured on Kitchener's layer, as nearest-neighbour distance in metres (p25 / p50 / p75):

- 25 ft poles: 29.3 / 33.9 / 38.1
- 27.5 ft poles: 25.8 / 33.2 / 38.4
- 32.5 ft poles: 25.3 / 31.5 / 35.8
- 35 ft poles: 24.7 / 31.2 / 39.6

The generator for streets with no record starts from these values (chosen, then calibrated):

- Local residential: one side, 37 m apart.
- Collector: one side, 34 m.
- Arterial: both sides staggered, 48 m on each side.
- Median arterial: median-twin poles at 40 m.

Every intersection of two public roads gets a pole within 6 m of the far-right corner of the busier approach. Calibration hides Kitchener's real poles on 40 random 1 km² blocks (seed 20261219), runs the generator and compares the result with the real nearest-neighbour distribution. Adjust each class's spacing until the p25, p50 and p75 match within ±3 m.

**Support rules for generated poles.**

1. Where utility-poles-and-wires has a distribution line along that side within 3 m of the curb, mount wood-bracket heads on its poles. Choose the subset of poles whose spacing is closest to the class spacing, and never more than 55 m apart.
2. Otherwise, on a regional road (OSM `ref` beginning "Regional Road", or a Region-owned road) with a median at least 1.5 m wide, use median-twin.
3. Otherwise, on a regional road with no median, use steel-round with probability 0.6 and concrete-35 otherwise.
4. Otherwise, use the concrete length by class: 25 for local, 27 for collector, 32 for arterial.

Place poles on the boulevard 0.75 m behind the curb face, the same offset the current builder uses. Never place a pole on a sidewalk, a driveway apron, within 1.5 m of a hydrant or tree trunk, or within 9 m of a signal mast (the mast's own luminaire covers that corner).

**Breaking.** Damage is declared through breakable-street-props. The impact energy is E = ½·m·v², where m is the striking vehicle's mass in kg and v is the closing speed along the contact normal in m/s.

- **Concrete:** below 15 kJ, nothing happens. From 15 to 60 kJ the pole cracks: it leans away from the impact by (E − 15) / 45 × 8°, from 0° to 8°, and stays lit. At 60 kJ or more it snaps 0.30 m above grade.
- **Steel-round and median-twin:** these stand on frangible couplings. Below 6 kJ nothing happens. From 6 to 20 kJ the pole bends to (E − 6) / 14 × 12°, at most 12°, and stays lit. At 20 kJ or more it breaks away at the footing.
- **Wood:** the pole belongs to utility-poles-and-wires. A bracket head on it falls only when that pole falls.

Boundary checks: a 1,000 kg car at 30 km/h gives 34.7 kJ, so a concrete pole leans 3.5° and a steel pole breaks away. A 1,500 kg sedan at 32 km/h gives 59.3 kJ, just below the snap, and at 33 km/h gives 63.0 kJ and snaps. A 12,000 kg bus at 12 km/h gives 66.7 kJ and snaps. A punch (under 0.2 kJ) and a bicycle with rider at 25 km/h (100 kg, 2.4 kJ) do nothing. Thresholds in kJ do not change when another item rescales masses or speeds, and leans are clamped to their maxima.

Masses (chosen from spun concrete at about 80 kg per metre): concrete-25, -27, -32 and -35 weigh 610, 670, 790 and 850 kg, a steel pole 140 kg and each arm 15 kg.

**Circuits.** Underground-fed poles form circuits of up to 12 consecutive poles along one side of one street, numbered from the street's lower OSM node id. Downstream means higher in that order. Bracket heads take the line id of the utility pole they hang on (chosen, since no circuit data is public).

**Knock-down timeline**, from the contact at t = 0:

1. t = 0: the break is decided and final. Emit `street-lights:struck` with the energy and outcome. A spark burst at the base lasts 0.50 s, from the GTA V count above (60 sparks, 0.6 s life, 2 to 6 m/s). If the outcome is a snap, the pole becomes a rigid physics body through breakable-street-props, pivoting about the break with an initial angular speed of min(1.2, 0.35·v / h) rad/s toward the impact direction, where h is the exposed height. A concrete-25 hit at 9 m/s gets 0.50 rad/s.
2. From t = 0 until ground contact, the head flickers 80 ms off and 120 ms on (chosen). The pool stays as it was.
3. The head touches the ground, expected 1.2 to 2.2 s after a snap. Emit `street-lights:down`. A spark burst of 0.30 s (25 sparks) plays at the head. The head's glass breaks into debris through breakage-and-debris. Emission goes to 0 and the pool fades from full to 0 over 0.40 s.
4. Separately, with probability 0.15 (seeded by the struck id), the next one to three poles downstream on the same circuit go dark 0.5 s after contact. This is a torn feed cable (chosen).

**Repair.** Debris clearing belongs to breakage-and-debris and its crews. The stump and the darkness stay. 14 in-game days after `down` (chosen, typical for ordering and setting a concrete pole), the pole is replaced. It respawns upright, unbroken, as an LED head even if it was HPS, and lights at the next dusk. A cracked or leaning pole is straightened at the same 14-day mark. When damage-repair-crews exists, it sends `street-lights:repair` to replace this timer.

**Sounds** (4 clips, under 1.2 s each, through the shared audio system):

- concrete snap
- steel breakaway
- arc crackle, played with each spark burst
- glass and metal head impact

HPS heads hum at 120 Hz at −42 dBFS within 4 m (chosen). LED heads are silent.

## States and edge cases

Each head is in one of these states: `off-day`, `warming` (HPS only), `lit`, `dark-fault`, `day-burner`, `cycling-out` (HPS) or `no-power`. Each pole is in one of these states: `standing`, `cracked` (with a lean angle and direction), `falling` or `down`.

`standing` goes to `cracked` or `falling` on `struck`, `falling` to `down` on ground contact, and `down` or `cracked` to `standing` on repair. Hits on one pole add to a running energy total kept for 60 s, so two 40 kJ hits snap it. A `down` pole collides only as its stump, 0.30 m tall with a 0.15 m radius.

**Reload during a fall.** On load, a pole saved as `falling` is set to `down` at the resting pose that breakage-and-debris stored. If no pose was stored, it lies flat along the saved fall direction from the stump. Its light is off. A save never stores `falling`.

**Late assets.** If a variant's GLB arrives after its pole was broken, build it straight into the broken state. A `struck` that arrives for an instance unloaded by streaming is applied to the record, and its mesh shows the result when it streams back in. If the head model fails to load, draw the 12-triangle LOD2 box with the lens emission, and log one warning per variant.

**Power.** `setCircuitPower(circuit, false)` from power-outages puts every head on that circuit into `no-power`. Restoring power returns each head to the state its photocell gives, and HPS heads go through `warming` again. A pole that is down stays dark whatever the power state.

**Time and weather.** Switching follows the sun's altitude and so the season: on 21 June lights come on near 21:25, and on 21 December near 17:07. Overcast never switches heads on by day (chosen, since storm cloud rarely drops below 16 lux). Rain, snow and fog belong to the shared renderers. Only physics contacts near the player strike poles; off-screen traffic never does.

**Saved state** goes through breakable-street-props' persistent broken state, which uses save-state:

```
{v:1, poles:{[id]:{s:'cracked'|'down', lean, dir, at, energy}}, faults:{day, seed}}
```

Here `at` is the in-game minute since the save epoch. Ids are stable:

- `K` plus Kitchener's `G3E_FID`
- `O` plus the OSM node id
- `S` plus a 32-bit hash of the surveyed post's position rounded to 0.5 m
- `G` plus a 32-bit hash of the generating way id and the station along it, rounded to 0.5 m

Rebuilding the layer must keep the existing `S` and `G` ids for unchanged inputs.

## Interfaces

Provided, in `src/things/street-lights/`:

- `streetLights.layer`: records `{id, x, z, yaw, support, length, arm, heads:[{side, kind, cap}], circuit, source, sourceDate, road}` from `public/assets/things/street-lights/lights.json`, tiled by street-prop-instancing.
- `lightsNear(x, z, r)` returns ids, `isLit(id)` a boolean and `headPose(id)` each lit head's position and colour. `sources(bounds)` returns head positions, colours and lumens for night-light-rendering, street-light-pools, noise-and-visibility-profile and bats.
- `setCircuitPower(circuit, on)` for power-outages and downed-wires-and-outages.
- `strike(id, {energy, dir})`, the entry breakable-street-props calls on a vehicle contact, also exposed as `walk.streetLights.strike` under `?qa`, with `force(id, {hps?, fault?})` and `walk.streetLights.group` for checks.
- Events, batched per frame: `street-lights:ready {tile}` once every GLB a streamed tile needs has loaded, `street-lights:struck {id, energy, outcome}`, `street-lights:down {id}`, `street-lights:dark {ids, cause}`, `street-lights:repaired {id}` and `street-lights:switch {ids, lit}`. The item accepts `street-lights:repair {id}` from damage-repair-crews. city-service-requests reads `down` and `dark-fault` poles as reportable.

Used:

- street-furniture-survey: its placement-layer format, with `source`, `sourceDate` and a `guessed` flag on generated records. **Assumption:** that spec is not written, so its want line is the contract. Until it lands, this item writes its own layer with those fields and the survey adopts it.
- street-prop-instancing: instanced draws per variant and LOD, per-instance wear, lean and head kind, and the hand-off from instance to physics body. **Fallback:** one `InstancedMesh` per variant and LOD in 256 m tiles, and a separate mesh for a struck pole.
- breakable-street-props: the declaration (anchor, mass, response per hit kind, debris, persistent state). **Fallback:** call this item's `strike` where motors resolves a static collider hit, and store state under `city.state.data.streetLights`.
- utility-poles-and-wires: wood pole records, crossarm heights and line ids. The wood pole, crossarms and wires stay theirs.
- art-reference-set: the approved street light.
- A shared hook in `src/horizon.ts`. Ground pools are baked into one 2048² texture by `Air.add`, which can only add. Add `Air.remove(x, z, r)`, which clears the texels within r, re-adds every remaining overlapping source from a source list kept beside the texture, and re-uploads only that region. Also add a per-source colour in `Air.sources`, defaulting to 3000 K. night-light-rendering takes the hook over later.

**Existing code this item replaces:**

- `tools/streets-detail.mjs` turns OSM lamps near major streets into `single` and `double` posts and marks lamp-carrying utility poles `power`, some `paired`. `tools/streets-power.mjs` (`streetPoles`) adds surveyed `single` and `double` stations on Columbia and University. Keep both as the source of the `S` records and the wire layout. The importer reads `streetPlan.posts` from `public/assets/campus.json` after `npm run build`.
- In `src/streets.ts`, delete `lightArm()`, the luminaire boxes, the `pool()` calls and `lamp()`'s drawing of `single` and `double` poles. This item draws those. `lamp()` keeps drawing the wood pole, crossarms and tag for `power` and `utility` until utility-poles-and-wires replaces it. `armHeight()` stays for the brackets. The 0.174 m by 7.4 m collider for `single` and `double` moves to this item's breakable collider. Keep the rules that skip posts on buildings, entrances and water, because the street test asserts them.
- `src/streets-power.ts` reads only `power` and `utility` posts and does not change.
- Existing `Air.add` callers (campus lamps, park lights, gallery plaza, bus interior) keep working, and their halos turn from orange to 3000 K warm white. That is intended, since those fixtures are LED. `Air.illumination`, `Air.person` and crowd ambient lighting read the re-baked texture.
- The wire-span test in `tests/streets.test.mjs` counts post kinds and at least 30 `paired`. It still passes, because the plan's posts do not change. Add `tests/street-lights.test.mjs` for importer counts, id stability across two builds, the energy thresholds at their boundaries and save round-trips.
- No cache or one-time guard touches the old lamps. Saves from before this item have no `streetLights` key and load with every pole standing.

## Coverage

All of Waterloo and Kitchener, from each city's own data.

- **Kitchener, city-owned:** the open-data layer. Keep poles 20 ft and longer, plus poles with a blank length that stand within 4 m of a road. That is about 9,300. Poles of 15 ft or less and the ornamental classes, 2,500 in all, go to pedestrian-scale-lights. Kitchener's 15,000 to 18,000 heads exceed its city poles, so the rest are bracket heads on Enova wood poles and twin heads. Find them from OSM lamp nodes on power poles, from utility-poles-and-wires, and from the generator. Accept 13,500 to 17,500 Kitchener heads in total.
- **Waterloo:** the existing surveyed posts inside the current map (62 single, 16 double, and 366 power, of which 36 are paired), keeping their positions. Add the 2,273 OSM lamp nodes, deduplicated within 2.5 m. Fill the rest with the generator to 7,800 to 9,000 city heads, against the 8,300 reported.
- **Regional roads in both cities:** steel-round, concrete-35 or median-twin as the rules give, tagged `road: 'regional'`.

Every record carries `source`, one of `kitchener-2026-10-29`, `osm-2026-12-19`, `survey-2018-laser-2026-photo` or `generated`, along with its date. `tools/things/street-lights/stats.mjs` prints counts by city, source, support and head. Expected mix of heads overall (chosen, from the material shares above):

- concrete: 68 % of poles
- wood bracket: 18 % of poles
- steel-round: 6 % of poles
- median-twin: 4 % of poles, with two heads each
- HPS: 1.2 % of heads

Out of the generated poles, those on streets where street-level photos show none (private roads, rural edges, laneways) are removed through `tools/things/street-lights/exclusions.json`, which lists OSM way ids with a photo date.

## Art direction

- **Concrete poles:** the material library's cast concrete as grey exposed-aggregate spun concrete, with a faint form seam, a 0.4 m darker splash band at the base and grime under the arm clamp. A riveted 0.10 × 0.04 m aluminium plate at 1.6 m on the road side carries the record's five-digit number embossed in its geometry. It is the only text; no brands or badges.
- **Arms and steel poles:** galvanised steel. Davits are one smooth upswept tapered tube. Wood brackets are tubular with a diagonal brace and two through-bolts. Steel poles have dull spangle and a square cast base cover.
- **Heads:** light grey powder-coated aluminium at 0.4 roughness, with a flat frosted lens and a darker gasket line. The HPS head has a clear prismatic glass bowl and a yellowed, chalky housing.
- **Wear:** seeded per instance from 0 to 1, adding rust bloom on bracket bolts, chalking on heads and moss on north faces of concrete bases.

Silhouette from 100 m: a thin pole, a clean upward curve and a flat head, never a box on a stick.

Budgets per instance:

- LOD0 (under 40 m): 2,400 triangles at most for a pole with arm and head.
- LOD1 (40 to 150 m): 600.
- LOD2 (150 to 400 m): 80, as a 6-sided pole and a box head.
- Beyond 400 m: no mesh. At night, only the halo point.

One 1024² atlas with base colour, normal and roughness/metal maps is shared by all variants, under 1.5 MB as compressed WebP. All street lights in a view take at most 10 draw calls (3 LODs × 3 material groups, plus the struck pole). Author each support and head in Blender from `tools/things/street-lights/*.py`. Export to `public/assets/things/street-lights/`.

Render every asset beside art-reference-set's approved street light. If that reference is a roadway LED cobra head, its head becomes `led-large` here instead of being modelled again. Until it is approved, render beside `public/assets/stop.glb` with a 1.75 m scale figure. Do not finish milestone 3 until the comparison render beside the approved reference exists.

## Milestones

```json
[
  {"title":"LED and sodium heads","goal":"Blender script and GLB for led-small, led-large and hps heads with the smart node and photocell caps, three LODs each, rendered beside the reference."},
  {"title":"Concrete poles and davit arms","goal":"Parametric spun-concrete poles for 25, 27.5, 32.5 and 35 ft with 1.8, 2.4, 3.0 and 3.7 m davits, number plate and wear, three LODs, in one atlas."},
  {"title":"Steel, median twin and wood brackets","goal":"Steel-round pole, median twin, and 1.8, 2.4 and 3.7 m wood-pole brackets that attach at the utility pole's arm height, three LODs, rendered beside the reference."},
  {"title":"Runtime swap in the current map","goal":"Load the layer for the existing surveyed posts, draw them instanced, remove the old arm and head drawing from streets.ts, keep pools and halos with per-source 3000 K colour."},
  {"title":"Dusk, dawn, sodium warm-up and faults","goal":"Per-head photocell switching with seeded offsets, smart groups, HPS warm-up and cycling, dark heads and day burners, and switch events."},
  {"title":"Kitchener and OSM importers","goal":"Import Kitchener's open-data poles and Waterloo's OSM lamp nodes into lights.json with stable ids, sources, support classes and deduplication against utility poles."},
  {"title":"Generator and calibration","goal":"Fill unsurveyed streets by class with intersection poles, support rules and exclusions, and calibrate spacing against hidden Kitchener poles within 3 m."},
  {"title":"Strike, crack, snap and fall","goal":"Energy thresholds, lean, snap with sparks, flicker, fall, head shatter, pool removal through Air.remove, downstream draw and sounds."},
  {"title":"Persistence, repair and power","goal":"Save and restore broken state, 14-day replacement, repair request, setCircuitPower, and the public query functions."},
  {"title":"City-wide coverage and budgets","goal":"Build lights.json for all of Waterloo and Kitchener, print the stats, hold the draw-call and triangle budgets, and check the fast-travel view."}
]
```

## Acceptance checks

Common setup: `npm run build && npm start`, then open `http://localhost:4173/?qa` in Chrome at 1280 × 720. Set the scene with `walk.freeze(); walk.waterloo.set({minute:M, sky:'Clear'}); await walk.go(X, Z, YAW, PITCH)`. For a fixed recording camera, run `walk.chase.distance=D; walk.chase.place(YAW, PITCH); walk.update(0, true); walk.render()`. Wait for the event `street-lights:ready` (fired when every variant GLB in view has loaded) before capturing. Seeds are as stated. X is metres east and Z is metres south of the map origin.

1. Milestone 1, normal view: open `tools/things/street-lights/render.py` output. All three heads, beside the reference, show the stated dimensions within 1 cm. HPS is visibly deeper (0.27 m against 0.12 m).
2. Milestone 1, wide view: a contact sheet shows LOD0, LOD1 and LOD2 of each head at 10, 80 and 250 m. Triangle counts are printed and each is under its budget.
3. Milestone 1, edge case: load the GLB with its texture missing. The head renders in flat grey with its lens emission and one warning is logged.
4. Milestone 2, normal view: render concrete-25 with a 1.8 m davit and concrete-35 with a 3.7 m davit beside the 1.75 m figure. The heads stand 6.95 m and 9.69 m above grade, within 5 cm.
5. Milestone 2, wide view: a row of all 16 pole and arm combinations at 30 m spacing, viewed from 60 m. Each has a distinct height and reach. No two instances with different wear seeds look identical.
6. Milestone 2, edge case: the number plate on seed 7 reads its five digits as geometry and stays legible at 1 m in the render.
7. Milestone 3, normal view: a wood-bracket head on a 12.4 m utility pole record. The bracket clamp sits at 8.483 m and the head at 9.45 m, within 5 cm.
8. Milestone 3, wide view: a median-twin and a steel-round pole at 60 m. Both arms are level and opposite, within 1°.
9. Milestone 3, edge case: a bracket requested on a utility pole lower than 9.0 m is clamped to 0.6 m below that pole's lowest crossarm and logged.
10. Milestone 4, normal view: minute 1320, pose (265, 90), yaw 0, pitch 0.1. The median twin-arm poles ahead on University Avenue West show 3000 K white lenses and white halos. None are orange.
11. Milestone 4, wide view: minute 1320, pose (430, −200), yaw 0, pitch 0.1, with a recording camera at distance 30 and pitch 0.45. The wood poles north of the road carry bracket heads, and each pool centre is within 1.0 m of the point below its head.
12. Milestone 4, edge case: run `npm test`. The street test that counts single, double, power and utility posts and at least 30 paired posts passes. No pole stands on a walkway, an entrance or water.
13. Milestone 4, performance: minute 1320, pose (430, −200), yaw 1.57. Compare `walk.info()` with `walk.streetLights.group.visible` true and false. The extra calls are at most 10, the extra triangles at most 150,000, and the extra frame time at most 0.5 ms over a 300-frame average.
14. Milestone 5, normal view: pose (265, 90), yaw 0. Find the minute at which `asin(walk.atmosphere.air.toSun.value.y)` first falls below −3.5° on the build's date. Step from 30 minutes before it to 15 minutes after it, in 1-minute steps. The number of photocell heads lit rises from 0 to all over at least 60 s of game time. The smart heads switch together within 2 s.
15. Milestone 5, wide view: run `force` with hps:true on the head nearest (430, −200) at minute 1320 and switch it on. Its output reads 15 % at t = 0, 57 % at t = 120 s and 100 % at t = 240 s, within 3 %.
16. Milestone 5, edge case: minute 780, with fault seed 3 forced to day-burner on one Waterloo head. That head is lit at noon and every other head is off.
17. Milestone 6, normal view: run `node tools/things/street-lights/kitchener.mjs`. 12,121 input records are read. The roadway output falls between 9,000 and 9,700 and every record has a source and date.
18. Milestone 6, wide view: `plot.mjs` renders a 600 m square centred on (4,370, 2,111) at Frederick and King in Kitchener. The poles lie on boulevards along the roads, none more than 4 m from a curb line.
19. Milestone 6, edge case: an OSM lamp within 2.5 m of a Kitchener pole is merged into one record that keeps the `K` id.
20. Milestone 7, normal view: calibration with seed 20261219 prints p25, p50 and p75 for each class, each within 3 m of Kitchener's measured values.
21. Milestone 7, wide view: `plot.mjs` on a 1 km square of generated Waterloo residential streets shows one-sided poles with poles at intersections, and none on driveways or within 1.5 m of a hydrant.
22. Milestone 7, edge case: a way listed in `exclusions.json` receives no generated poles.
23. Milestone 8, normal view: minute 1320, pose (430, −200), yaw 0, with a recording camera at distance 25 and pitch 0.3. Run `strike` with 70 kJ toward the north on the nearest concrete or steel pole. Sparks show for 0.50 s, `down` fires 1.2 to 2.2 s later, and `walk.atmosphere.air.illumination` at the old head position drops below 0.05 within 0.5 s of `down`.
24. Milestone 8, wide view: the same strike seen from distance 60 and pitch 0.6. Exactly one pool is gone and the neighbouring pools are unchanged, with the downstream draw forced off.
25. Milestone 8, edge case: strike a concrete pole at 40 kJ, wait 30 s, then strike it at 25 kJ. The first hit leans it 4.4° and leaves it lit. The second snaps it.
26. Milestone 9, normal view: after check 23, reload the page. The pole lies down at the same pose within 5 cm, the stump stands and the stretch is dark.
27. Milestone 9, wide view: advance 14 in-game days. The pole is upright with an LED head and lights at the next dusk.
28. Milestone 9, edge case: reload during the fall, at t = 0.8 s after strike. After the load the pole is `down`, never `falling`. Then `setCircuitPower` false on its neighbours' circuit darkens only that circuit.
29. Milestone 10, normal view: `stats.mjs` prints Waterloo city heads between 7,800 and 9,000, Kitchener heads between 13,500 and 17,500, and an HPS share between 1.0 % and 1.4 %.
30. Milestone 10, wide view: from the fast-travel flight over the map at minute 1320, residential streets show gaps of 15 m or more between pools, and arterials read as continuous lines.
31. Milestone 10, performance: at pose (430, −200) at night, the street lights use 10 draw calls or fewer and 150,000 triangles or fewer, with all LOD changes beyond 40 m.

## Out of scope

- Decorative and pedestrian lights, including Kitchener's 14 and 15 ft poles and the ornamental classes: pedestrian-scale-lights.
- Pool shape and colour tuning, snow and wet-road response: street-light-pools and wet-reflections-at-night.
- Rendering many lights and distant glow: night-light-rendering.
- Wood poles, crossarms, wires, and live downed wires: utility-poles-and-wires and downed-wires-and-outages.
- Grid-wide outages: power-outages.
- Signal-mast luminaires and high masts at interchanges: traffic signals and highway items.
- Parking-lot lights: parking-lot-lights.
- Banners: pole-banners-and-seasonal-decor.
- Repair crews and bucket trucks: damage-repair-crews and municipal-service-fleet.
- Reporting broken lights: city-service-requests.
