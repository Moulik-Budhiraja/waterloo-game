# Houses converted to offices, clinics and shops

## Summary

Some older houses in Waterloo and Kitchener now hold lawyers, dentists, estate agents, salons and therapists. They still look like houses. The changes are at the edges: a sign on the lawn, paving where a garden was, a ramp to a door, and a reception desk in the old front room. This item records which houses were converted, and builds the ground sign, ramp, small parking area and business room plan for each one. It keeps the house itself, its porch and its original trim. The player can park there, walk or roll up the ramp, open the front door and stand in a room with a tall baseboard, a mantel and a desk.

## References

Pages, photographs and map data were read on 24 December 2026. Take facts, sizes and arrangements only. Copy no logo, business name or photograph into the game's art.

**Houses**

- [50 Albert Street, Historic Waterloo](https://www.historicwaterloo.ca/buildings/50albertstreet), undated photograph: a pale concrete house of 1905, a clinic since 1990. It has a wide white columned porch, covered front steps, a white post-mounted sign left of the walk and no ramp at the front. Take the untouched front with one small sign.
- [54 Albert Street](https://www.historicwaterloo.ca/buildings/54albertstreet), undated photograph: white-painted brick of 1891, a double front door and steps between clipped hedges. No sign or ramp is visible. Take the conversion that hardly shows.
- [41 Erb Street East](https://www.historicwaterloo.ca/buildings/41erbstreeteast), undated photograph: red brick of 1918, an enclosed white porch, a side drive, front paving and a black and white sign on two short legs. The sign gives the firm, the number and "entrance at rear". Take the sign type and the rear door message. This house is off the present map.
- [Waterloo aerial photographs](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, 2026, 10 cm per pixel. Take the front paving at 57 Albert, the sign and walk at 50 Albert, the marked side lot at 177 Albert, and the rear lots at 117 and 187 Erb West, 54 Albert and 208 King South. Coordinates read from them are good to about 0.3 m.
- [Kitchener aerial photographs](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer), 2026, 10 cm per pixel. Take the side-street stalls at 429 Queen South, the paved side yard at 74 Queen North and the single side drive at 149 Queen South.
- [MacGregor/Albert heritage plan](https://www.waterloo.ca/media/3o0pxs5e/macgregor-albert-heritage-district-plan.pdf), policy 3.2.1, printed page 27: existing houses at 49, 50 and 57 Albert may be used for commercial purposes. Policy 3.1.9 puts new driveways to one side of the house. Take the permission as a clue to use, never as proof of a tenant.
- `public/assets/things/kitchener-heritage-districts/`, files `0.json` to `2.json`, 1,359 rows. I counted rows whose address contains KING, QUEEN, FREDERICK, DUKE, VICTORIA or WEBER and whose `raw.PRESENT_USE` contains COMMERC, OFFICE or RETAIL: 98. Only six of those have a residential word in `raw.PREVIOUS_USE`. An empty past use proves nothing either way.

**Rules that shape real sites**

- [Waterloo Sign By-law 2016-050](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/sign-bylaw/): a ground sign is at most 1.5 m high and stands 1.5 m from a lot line. The limit is 3 m² per face, or 1 m² per face in the Schedule 2 area. A directory sign beside the door is at most 0.2 m². Lighting is shielded and points down.
- [Kitchener Chapter 680, Signs](https://www.kitchener.ca/media/x13jdqxp/chapter-680-signs.pdf), September 2024: in residential and institutional zones a ground sign is at most 3.0 m high and 3.0 m², set back 3.0 m. It carries a civic number at least 150 mm high.
- [Waterloo Zoning By-law, section 6](https://www.waterloo.ca/en/government/resources/Documents/Zoning-bylaw/Web-PDFs/2018-050/2018-050_Parking_Driveways_Loading.pdf), my reading of badly extracted tables: a space is 2.8 × 5.5 m, a Type A accessible space is 3.7 × 5.5 m with a 1.5 m aisle, and a small driveway is 3.0 to 7.0 m wide.
- [Ontario Building Code, section 3.8](https://www.buildcodes.ca/part-3/3-8-barrier-free-design/), read through a page summary: a ramp is at most 1 in 12, at least 1.0 m between handrails, with 1.70 m square level areas at most 9 m apart. Handrails are 0.865 to 0.965 m high. A door has 0.850 m clear.

No local photograph of a converted interior was found. Interior values below are therefore chosen, except where they repeat another spec.

## Player experience

I walk down Albert Street. Every building in the row is a house. At one of them the front garden is asphalt and two cars are parked there. A low concrete ramp runs along the brick, starts at a level pad and meets the door. At another there is still a lawn, with a white sign beside the walk. I go in. The hall has its old stair and newel post. To one side, where a sofa would have been, an oak reception desk stands in a room with a mantelpiece.

A good version reads as a house first and a business second. The ramp starts on real ground and ends flush with the door. The trim runs behind the desk without a cut. A bad version looks like a shop unit in a house skin: a wide glass front, a ramp that floats or ends at a step, stalls painted across a lawn, a sign facing the wrong way, or a dropped office ceiling across a window head.

## Behaviour and numbers

### Which houses change

Today none of this exists. The six houses below are drawn by `homeFacade` in `src/city-homes.ts`, called from `src/city-skin.ts`, with the door sill at ground level. Their front doors do not open, because no game code binds a home's front door to `ExteriorDoors`, and they have no rooms behind them.

A house changes only when a dated record says so. The catalogue has one row per block ID with `use`, `conversionYear`, `front`, `parking`, `sign`, `ramp`, `publicDoor`, `rooms` and evidence for each field. Each field has one of four states:

| State | Meaning | What is built |
|---|---|---|
| `seen` | A dated photograph, survey or aerial shows it | That thing, at that place |
| `inferred` | Two weaker facts agree, such as an accessible space and a listing | A fitted version, marked for later survey |
| `absent` | A photograph shows it is not there | Nothing |
| `unknown` | No evidence | Nothing |

Zoning permission, a brass plaque or a nearby business is never enough. The tenant comes from the `commercial-unit-tenancy` service, which is a spec and not yet code. When its record is unknown or the service is not built, the house keeps its parking and ramp and shows no name. The catalogue also stores the civic number, because the map block for 50 Albert has none. The map blocks for 50, 54, 57 and 177 Albert carry the names of real organisations in `name`. Those names support the evidence, but sign text comes only from a tenancy record.

The present map gives these starting rows. Grades come from `ground.bin`. In local coordinates `u` runs along the front wall from the mapped door and `v` points away from it.

| House | Block | Parking | Sign | Ramp |
|---|---|---|---|---|
| 50 Albert | 216497210 | `unknown` | `seen`, at u 2.95, v 9.36 | `absent` at the front |
| 54 Albert | 216497208 | `seen`, rear lot by a side path | `unknown` | `absent` at the front |
| 57 Albert | 228625827 | `seen`, front paving, two cars | `unknown` | `inferred`, listing says wheelchair accessible |
| 177 Albert | 428784300 | `seen`, side lot, one accessible space | `unknown` | `inferred`, from that space. The walk along the rear wall is `seen` |
| 117 Erb West | 222401108 | `seen`, rear lot, drive on the east | `unknown` | `unknown`, a raised structure on the east wall may be stairs |
| 187 Erb West | 227730718 | `seen`, unmarked rear lot off Dietz Avenue | `unknown` | `unknown` |

The door of 50 Albert is 7.5 m outside the player's world edge. Its sign is 3.0 m inside and P50 is 8.1 m inside. The player can look at that house but cannot reach its door, so nothing in this item may depend on entering it.

57 Albert is the front-paved example. Most real conversions seen from the air park at the side or rear, so front paving is never a default.

### Ramps

Build a ramp only for `seen` or `inferred`. A seen ramp keeps its surveyed line. For an inferred ramp:

1. Choose the public door. Prefer a door named by evidence, then the one with the shortest walk from the accessible space, then the front door.
2. Set the landing height `R` to the finished floor, less a threshold of at most 13 mm. When no floor height is known, use the ground at the door plus 0.38 m (chosen, two or three ordinary steps). The landing is 1.70 × 1.70 m, from the code, and is centred on the door.
3. Try both directions along the wall, then straight out. Ground that rises along the wall shortens the ramp. In each direction find the first length `L` where `R − L / 12.5` meets the ground. The slope 1 in 12.5 is chosen, slightly gentler than the 1 in 12 limit.
4. If `L` is over 9.0 m, split it into equal runs with a 1.70 m level landing between them. Solve again, because the landing moves the foot.
5. Leave a level pad of 1.70 m at the foot, then a walk at least 1.10 m wide and no steeper than 1 in 20 to the parking or sidewalk.
6. Reject a line that crosses a door swing, window well, gas meter, drive, tree trunk or lot line. Prefer the shortest total route. If none fits, build no ramp and list the house for survey.

The clear width is 1.10 m between handrails (chosen, over the 1.0 m limit). The slab is 1.30 m wide. Edge curbs are 50 mm high. Handrails are 38 mm tubes with tops at 0.900 m, on posts at most 1.50 m apart (spacing chosen). Both rails extend 0.30 m past each end (chosen). Add an infill guard 1.07 m high (chosen) where the drop beside a slab is over 0.60 m.

Forms are concrete with steel rails, treated wood with wood guards, and galvanised steel grating. With no evidence use concrete for a rise up to 0.60 m and wood above it (chosen, because small poured ramps suit short rises).

**Worked fit, 57 Albert.** The ground at the door is 4.18 m, so `R` = 4.18 + 0.38 = 4.56 m. The porch spec does not supply this height. Its own rules reject every covered or raised porch here, because the mapped 5.6 m service lane is too close, and end in a flush pad. This item therefore builds the landing, from u −0.85 to 0.85 and v 0 to 1.70, and raises the drawn door and its opening by the same 0.38 m. It also builds steps on the negative `u` edge of the landing: 1.20 m wide from v 0 to 1.20, with three risers of about 0.163 m and two treads of 0.292 m, ending at u −1.43 (chosen, clear of the lane). The ramp slab lies between v 0.20 and 1.50.

Towards positive `u` the ground rises. The ramp starts at u 0.85 and reaches 4.22 m at u 5.14. Its length is 4.29 m, and (4.56 − 4.22) / 4.29 = 0.079, or 1 in 12.6 after rounding. The pad runs from u 5.14 to 6.84, inside the wall end at 7.95. A walk from (6.0, 1.7) to the paving at (3.0, 3.6) is 3.55 m long and falls from 4.18 to 4.05, about 1 in 26.

**Worked fit, 177 Albert.** Here `u` runs along the rear wall, and u 4.0 is the rear door at (948.06, −229.12). A point (u, v) is at (948.06, −229.12) + (u − 4.0) × (−0.744, 0.668) + v × (−0.668, −0.744). The ground at that door is 9.16 m. The landing is set at 9.50 m, 0.34 m above it. The door place and the landing height are chosen until the house is surveyed. Towards the lot the ground falls almost as fast as the ramp, so that ramp would need about 19 m. Towards negative `u` the ground is higher, and the ramp needs only 2.92 m, meeting 9.27 m at u 0.23. The pad runs from u 0.23 to −1.47. The walk leaves its outer edge and passes back outside the ramp, through (950.58, −233.67), (950.22, −234.08), (941.72, −226.45) and (936.99, −225.20) at the edge of the lot. It is 16.86 m long and falls evenly from 9.27 to 8.48 m, so (9.267 − 8.484) / 16.86 = 0.046, or 1 in 21.5. A concrete walk is visible on this line in the 2026 aerial from about (937.6, −224.6) to (942.2, −227.0), before it goes into shadow. The natural slope is uneven, so cut the walk into the lawn by up to 0.15 m and grade its sides at 1 in 4. No fill is needed.

**Two-run fixture.** On flat test ground a rise of 1.20 m needs 15.00 m. That is two runs of 7.50 m and one landing, 16.70 m in all.

### Parking

Use existing evidence in this order: seen stalls, mapped pavement, then a drive leading to the side or rear. Never pave a lawn from a rule.

- **57 Albert.** The map has a 5.6 m service lane across this paving, and no lot. That lane covers the landing, and `park()` in `src/stalls.ts` rejects any car whose centre lies inside it, so today no car can stand there. Make three data changes together.
  1. Split the lane and give its part in front of the house a width of 3.0 m (chosen, the smallest drive in the by-law), through (1386.35, 329.17), (1383.00, 330.80), (1380.30, 332.45), (1378.02, 333.10), (1370.10, 332.40), (1363.70, 329.20), (1359.00, 328.70) and (1343.70, 336.60). The rest keeps its present points and width. The landing corner is then 2.12 m from the centreline, the step corner 2.30 m and the end of the walk 2.97 m, all more than the 1.50 m half width.
  2. Add an area of type `parking` with a new `lot` number around the front paving.
  3. Add one bank with that lot: `p` (1366.25, 326.75), `a` 3.0648, `n` 2, `w` 6.52, `d` 2.6, `parallel` true, `color` `'none'` and `occupancy` 1. It gives two cars parked end to end along the north edge, about where the aerial shows them, with centres 2.61 and 3.55 m from the lane centreline.
- **177 Albert.** Lot 1022934109 has a row of five starting at (937.26, −220.02), 2.67 m apart. The place before that row, marked with the accessible symbol in the aerial, is missing from the map. The aerial shows no hatched aisle beside it, and only 2.2 to 3.5 m of asphalt before the lawn. Add one bank to the same lot: `p` (935.30, −222.55), `a` −0.910793, `n` 1, `w` 3.2, `d` 5.4 and `access` [0]. Its centre is about (936.28, −221.28).
- **117 and 187 Erb West.** Neither lot is in the map, and the ground there is lawn today. Trace both outlines from the 2026 aerial. The lot at 187 opens from Dietz Avenue South near (677.5, 1069.2) and fills roughly (676, 1068) to (691, 1060). The drive at 117 starts at the sidewalk between about (1047.8, 823.7) and (1051.4, 822.1), passes the east wall and widens behind the house to about (1064, 839). The trace is good to about 0.5 m.
- **54 Albert.** The rear lot, about (1414, 302) to (1436, 318) in the aerial, is lawn in the map. It lies 10 to 35 m outside the player's world edge, so it is paved only to be seen from inside. Trace it the same way.
- **Other lots.** Seen rear lots stay unmarked unless paint is visible. Fitted spaces are 2.8 × 5.5 m. A fitted accessible space with no visible layout is 3.7 m wide with a 1.5 m aisle.

Append every new bank after all existing banks. The banks of one lot share one random stream in `src/stalls.ts`, and `src/aerial.ts` uses one stream for every bank on the map, so a bank inserted earlier changes unrelated parked cars.

Paint is about 100 mm wide and white. `src/stalls.ts` already draws lines 103 mm wide and draws accessible dividers in blue, so keep its colours, although the paint at 177 Albert looks off-white from the air. Rubber wheel stops are 1.8 m long and 0.10 m high (chosen), and are placed only where a stall faces a wall, walk or ramp within 1.0 m. A reserved-space sign, seen or fitted, stands on a post at the head of the accessible space.

Today a bank fills by a fixed `occupancy` and a seeded draw. Nothing empties a lot at closing time or links a car to a visitor. This item keeps that behaviour and publishes `places(id)`, so a later parking item can seat staff first at the rear and clients nearest the door during opening hours (chosen).

### Ground signs

A seen sign keeps its place, size and bearing. An unknown sign is not built. An inferred sign needs a tenant with a public front and a yard at least 3 m deep.

| Type | Board, width × height | Top above ground | Use |
|---|---|---|---|
| `legs` | 1.50 × 0.66 m, 60 mm thick | 1.20 m | Default for lawyers, clinics and offices |
| `hanging` | 0.90 × 0.70 m on one arm | 1.50 m | Salons, therapists and agents |
| `masonry` | 1.80 × 0.55 m on a 0.45 m brick base | 1.00 m | Larger clinics outside the Schedule 2 area |

These sizes are chosen inside the Waterloo limits. 1.50 × 0.66 = 0.99 m², under the 1 m² limit. In Kitchener keep the same boards and the 3.0 m setback, with a civic number 150 mm high.

Boards stand at right angles to the street with a face on both sides, as the 50 Albert sign appears to. The name has capitals 110 mm high, services 55 mm and the number 150 mm (chosen). Add the line "Entrance at rear" or "Entrance at side" only when `publicDoor` differs from the front door. Text comes from the tenancy record, up to two tenants per board. The existing `describeFace` in `src/things/sign-face-generator/` only looks up faces compiled into its offline catalogue. It cannot make new text while the game runs. Compile a number-only face for each house, a blank face, and one face for every tenant record known at build time. A record without a compiled face shows the number-only face and writes one audit line. A house with more than two tenants uses a directory beside the door from `business-signage-family` once that item is built.

Light a sign only when evidence shows a fixture. An unlit sign is legible at night by street light alone.

### Inside

The house's outer walls stay. No converted house has rooms today, and the layout service in the `interior-layout-generator` spec is not built. When it is, this item passes a business programme to `LayoutService.prepare` and then calls `publish` with the ticket. Until then milestone 4 builds one authored plan, for 57 Albert only, from the rules below.

**Authored plan, 57 Albert.** The mapped footprint is 12.97 m along the front and 11.42 m deep. The floor is at 4.56 m, above the highest ground under the house at 4.37 m. Outer walls are 0.25 m and partitions 0.12 m thick, and the ceiling is 2.70 m high. The hall runs from u −1.00 to 1.00 and from v −0.25 to −11.10, with the stair on its negative `u` side starting at v −5.00. Reception is the front room from u 1.12 to 7.70 and v −0.25 to −4.75, which is 6.58 × 4.50 = 29.6 m². Its door from the hall is centred at v −1.50. The mantel is at the middle of the end wall at u 7.70, and the desk stands on the rear wall with its centre at u 4.40. The work room lies behind it, from v −4.87 to −11.10, with a hall door at v −6.50. The room across the hall, from u −4.80 to −1.12, stays shut. All of this plan is chosen, because no plan of the house was found. The existing `openShell` builds one wall section with its trim. It does not build a whole room, so this item places several sections and adds the floor and ceiling.

The programme rules are:

- **Reception** takes the front room beside the hall. Its door from the hall is held open during hours.
- **Waiting** shares that room, or takes the second front room when reception has under 12 m² (chosen).
- **Work rooms** take the dining room, rear parlour and bedrooms: offices for lawyers and agents, treatment rooms for therapists and clinics, chairs and basins for salons.
- **Staff** keep the kitchen with its cabinets. The original bathroom upstairs is for staff. One ground-floor washroom has a 1.50 m turning circle where the plan has room.
- **Upstairs home.** If occupancy records a dwelling above, its stair door is locked to clients and no business room goes upstairs.

Keep every original door casing, window casing, baseboard, picture rail, newel, baluster and mantel. Once `interior-finish-palettes` is built, ask it for the room at `conversionYear` with the `strip` layer marked `original`. Until then use library `wood` and `plaster` finishes and the `openShell` trim era nearest the building year. New layers are floor, paint, lights and hardware. Remove trim only where evidence shows it gone or where a door was widened. A widened door has 0.86 m clear and copies the old casing profile.

Request the desk from `OfficeFurniture.offer` with role `reception` once `office-furniture` is built. Until then milestone 4 places a plain oak desk of the same model size. Choose by the longest clear wall, after leaving 0.90 m for staff at one end:

| Clear wall | Desk |
|---|---|
| 3.30 m or more | `reception-ledge`, 2.40 m, with its low section towards the door |
| 2.70 to 3.29 m | `reception-l`, 1.80 m |
| 1.80 to 2.69 m | `service-low`, 0.90 m |
| under 1.80 m | No desk. A `clinic-desk` faces the door in the next room |

Desks stand 0.10 m off casings and 0.30 m off a mantel (chosen), so old trim shows behind them. A route 1.10 m wide joins the entrance, the desk's low section and one work room. Place wires under the desk and down one surface channel, never through a baseboard. A fireplace is closed with a fitted panel in converted rooms unless a gas insert is recorded.

### How people use it

Clients arrive for appointments supplied by the business's own item. No resident in the game uses a wheelchair, walker or stroller today, and navigation has no rule for one person at a time on a path. Milestone 3 delivers `enter(run, body)` and `leave(run, body)`, a gate that lets one body onto a run and tells a second to wait on the pad. The gate drops a body that has been removed. Its first users are test bodies of the capture adapter. A later item that adds wheelchair users calls the same gate and sends them by the ramp. Others would take whichever route is shorter by at least 2 m (chosen), and otherwise the steps.

E opens the front door through the shared exterior door. Milestone 4 also adds one offer at the desk's low section, through `controls.sources` in `src/main.ts`. The offer shows one line from the desk, such as the opening hours or "Please take a seat", as a subtitle. It works without a person at the desk. It is not a conversation: the player can only talk to somebody in `crowd.selected` with a numeric city ID, and the game has no receptionist. When the tenancy and staff items supply a real resident there, that resident's own conversation replaces the offer.

There is no prompt for the ramp, sign or parking. The player can step over the curb, sit on a rail, roll down the slope or drive into the sign, using the shared movement and damage rules.

## States and edge cases

- **Closed.** The door follows the business's open state. Until `commercial-unit-tenancy` is built, use fixed hours of 09:00 to 17:00, Monday to Friday, by the game clock (chosen). Parking, ramp and sign stay. The reception lights are on from 30 minutes before opening to 30 minutes after closing (chosen) until an occupancy service exists. A player inside at closing time can always open the door from inside.
- **Tenant leaves.** The branch record changes. Old lettering goes on the date of the change, and the board stays blank until a new record. Reception furniture stays unless the unit's own record removes it.
- **Return to a home.** A new `house` record removes the sign, paint and programme. The ramp stays unless a dated removal exists.
- **Snow and rain.** The existing `surface-weather-layer` covers ramp, walk and lot once their surfaces are bound to it. No resident clears snow today. Until a snow clearing item exists, a business that opens that day has its ramp and walk cleared in one step 30 minutes before opening (chosen), by calling that service's `correct` with `snowDepthM` 0 for its own surfaces. `correct` rejects a surface that has never been sampled with a known exposure, so sample each one first. Footing on an uncleared ramp belongs to `ice-and-snow-footing`.
- **Blocked ramp.** Navigation has no ramp to close today. The gate of milestone 3 also refuses a run while a body is recorded on it, such as a bicycle, bin or snow pile. How a wheelchair user then reacts belongs to the item that adds them. Nobody passes through the object.
- **Damage.** Register posts, boards and rails with the `registerPart` function of `damage-model`. The callback it calls on a break hides the whole part and drops its barrier, so a broken rail leaves a gap. Milestone 2 does this for rails. Milestone 1 does it for the sign: a broken post drops the board as one body with its text. Bending is left to a later damage item. A cracked slab stays walkable unless a section is gone.
- **Both bodies.** The player's capsule and the driven car meet the same slab, curbs and rails. Slopes are smooth surfaces. No collision step on the ramp or at a joint is higher than 13 mm. The car's test in `src/driving.ts` starts 0.16 m above the car's base, so a 50 mm curb never stops it. A slab side or rail that rises above 0.16 m does, through its barrier.
- **Missing dependency.** This is decided when the item is built, not while the game runs. `ctx.get` throws for any ID that is not in `requires`, and an ID in `requires` that has no feature stops startup. List each service only after its feature exists. Until then: attach to today's block and its mapped door; show no wall signs; use this item's three boards; show a board with only the civic number; and use the authored room at 57 Albert, with every other converted house's door shut. Capture fixtures can also withhold a service from this item's own code, to test each fallback.
- **Failure.** The feature host has no protection for one house. An error that escapes `setup` stops every feature and the map, and one that escapes `update` releases this whole feature and the features that depend on it. Catch errors per house in `setup`, in `update` and in every service callback. A failed house keeps its previous published state and writes one audit line with its ID.
- **Cancel and late results.** Each build carries an abort signal and revision. A result whose revision is old is dropped. Entering a house during a rebuild delays publication until nobody is on the ramp or in the room.
- **Reload and restart.** This item saves nothing of its own. `damage-model` saves broken parts by part key, and `environment-state` saves the snow corrections. Register the same keys after a reload, or the saved break has nothing to attach to. Moved furniture is saved by the furniture item. Rebuild all shape from the catalogue. Repeating a setup or release has no second effect.
- **Changed evidence.** Moving a ramp keeps the damage of parts whose keys and lengths still match, and drops the rest.

## Interfaces

Code goes in `src/things/houses-converted-to-business/`, the survey tool in `tools/things/houses-converted-to-business/` and assets in `public/assets/things/houses-converted-to-business/`.

```ts
type Evidence = { state: 'seen'|'inferred'|'absent'|'unknown'; date?: string; source?: string; note?: string }
type Conversion = {
  id: string; revision: number; use: 'office'|'clinic'|'shop'|'salon'|'institution'|'unknown'
  conversionYear?: number; publicDoor: string; dwellingAbove: boolean
  parking: Evidence; sign: Evidence; ramp: Evidence; rooms: Evidence
}
interface ConvertedHouses {
  conversion(id: string): Conversion | undefined
  ramp(id: string): RampPlan | undefined      // runs, landings, pad, walk, rails, door
  places(id: string): ParkingPlace[]          // centre, yaw, width, depth, kind
  signSite(id: string): SignSite | undefined  // post frame, faces, limits, text key
  programme(id: string): RoomProgramme | undefined
  enter(run: string, body: string): 'go' | 'wait'   // milestone 3; an unknown run throws
  leave(run: string, body: string): void
  claims(): string[]                          // house IDs whose entry this item builds
  onChange(fn: (id: string, revision: number) => void): () => void
  audit(): AuditRow[]
}
```

Listeners of `onChange` run after publication, in the order they registered. An error in one is caught and logged and does not stop the others. A query for an unknown house returns `undefined` or an empty list.

Part keys are `conversion/ID/KIND/INDEX`, with kinds `run`, `landing`, `step`, `rail`, `curb`, `walk`, `sign`, `paint` and `stop`. No item in the wishlist depends on this one yet.

**Ownership**

None of the items below has code yet. Their function names come from their specs.

- **House items** own walls, doors, porch, floor height and house uses. `victorianHouse` and `houseUses` will cover 54 Albert, and `edwardian` will cover 50 Albert and 117 Erb West. No house spec names 57 Albert, 177 Albert or 187 Erb West, so those three keep today's block. This item changes a front in one way only: it lifts the door and opening where it builds a raised landing.
- **`porches-steps-and-stoops`** owns the deck, steps and its own house ramps, and plans `deckRise(id, door)` and `porchFloor`. It has no way to skip a house. This item needs one from it: a claim by house ID that makes it build no entry there and return this item's landing height from `deckRise`. If porches is built first without the claim, milestone 2 adds the claim. If this item is built first, it exports `claims()`, the list of house IDs, and porches reads it. By its present rules none of the six houses gets a porch ramp.
- **`accessible-ramps`** has no spec yet. When it exists it should build the geometry from `RampPlan`. Until then this item builds it.
- **`pylon-and-monument-signs`** has no spec yet. When it exists it should take `SignSite` records. Until then this item builds the three boards, with posts from `SignHardware` when present.
- **`business-signage-family`** owns wall, window, hours and door signs. Call `bindFrontage(owner, revision, records)` with porch, trim and stonework exclusions.
- **`commercial-unit-tenancy`** owns names, hours and staff. Use `building(key, instant)`, `branch(key, instant)`, `hours(branch, channel, instant)`, `publicView(observer, branch, instant)` and `subscribe(filter, listener)`. An unknown key returns undefined, and `publicView` leaves out staff.
- **`residential-driveways`** owns drives and curb cuts. Read `drivewayRuns(bounds, level, revision)` and reserve space before placing a pad.
- **`waiting-room-furniture`, `clinic-and-dental-office-interiors`, `professional-office-suites`, `salon-and-spa-fixtures`** own the contents of the rooms this item assigns.

**Existing code**

- Parking rows are `ParkingBank` entries in `public/assets/campus.json`, read in `src/stalls.ts`. Add banks through the map tool's data, and give new paving an area with a matching `lot`. A bank without a lot area is skipped. The only other reader of the banks is `src/aerial.ts`, for the flight view. `src/connections.ts`, `src/driving.ts`, `src/road-contact.ts`, `src/main.ts` and the damage, physics and streaming features read `car.parking`, the key of a parked car, so test driving a parked car away after adding a bank. `site.parking` holds the cycle racks and is unrelated.
- A map change passes through several tools. `tools/map.mjs` writes `ground.bin`, the surface data through `tools/cover.mjs`, the ground plans and `campus.json`. `tools/streets.mjs` supplies its parking. It reads `tools/streets-parking.json`, which a survey script regenerates in lot order, and then adds more banks in `forecourtParking`. Push this item's banks after that call, so they stay last and survive a new survey. Add the new areas and the split lane in `tools/map.mjs` before the parking step. The normal build then runs `tools/things/world-streaming/pack.mjs`. Add front paving to the surface data as well, or the narrower lane at 57 Albert leaves lawn where asphalt is now.
- Walking height comes from `phys.height(x, z)` in `src/physics.ts`. Add one query for this item's slabs, landings, steps and room floor just before `patioHeight`, and leave `patioHeight` to its owner, `src/vietnam.ts`. The player steps up at most 0.20 m and walks slopes up to 40 degrees. `static` bodies through `registerBody` are only for loose objects that land on the slab. Rails, slab sides and curbs use the `outdoor` barriers.
- Cut and fill use a `Grade` of `box`, `at` and `fine` from `src/height.ts`, added to the one list passed to `terrain.grade` in `src/layout.ts`. `grade` replaces the whole list, so never call it a second time. `Plan` applies the list at startup, so a grade cannot change while the game runs. Rerun `tools/things/ground-surfaces/borders.mjs`, which compiles from the graded ground. `stageGround` is not a cut and fill service: it only changes curb blends and throws `Unknown run` for any other ID.
- No home front door opens today. Milestone 4 cuts the opening from the drawn wall and from its collision, then calls `ExteriorDoors.bind(owner, revision, cuts, options)` in `src/things/exterior-door-family/`. The revision must rise with each call, and two owners of one opening throw. Milestone 2 only lifts the drawn door, through a new optional height argument to `homeDoor` in `src/city-homes.ts`. Every other house passes none and stays the same.
- Interiors use sections from `openShell` and its trim eras in `src/things/interior-shell-kit/`.
- Damage goes through `registerPart` in `src/things/damage-model/`, and snow through `src/things/surface-weather-layer/`. Both exist and belong in `requires`.

## Coverage

The present map has 147 blocks of style `home` with a front within 30 m of a named corridor: 57 on Erb, 85 on Albert and 5 on Bridgeport. King Street has none within that distance. Weber Street is not in the map data. Every one of the 147 receives an audit row, and most should say `house`.

- **Surveyed from the air, build now:** the six houses in the table above.
- **Needs a survey before changing:** 16 Bridgeport West (200879004), 148 Albert (638265196), 165 Albert (638265188) and 251 Albert (219962470). The last three appear to be institutions, not shops.
- **Owned elsewhere:** 47 Albert (239779692) and 172 King South by `uptown-heritage-houses`. 157 Albert and 79 Seagram by `laurier-house-offices-and-northdale`. They may call this item's ramp, sign and parking kits.
- **Waterloo, off the map:** 41 Erb East, 188, 192, 205 and 208 King South, and 74 Regina North.
- **Kitchener, off the map:** 62, 68, 74, 80 and 86 Queen North, 149, 429 and 561 Queen South, 97, 385 and 450 Frederick, 106, 111, 127 and 141 Duke East, 286 Duke West, and 83, 151 and 171 to 173 Victoria North.
- **Weber leads, unchecked:** 420 Weber North in Waterloo and 85 Weber West in Kitchener.
- **Rejected:** 279 Queen South is a flat-roofed block and 400 Queen South is a very large institution. They stay in the catalogue as `absent`, so nobody adds them again.

Off-map rows hold evidence and wait. When the map grows, a row becomes active only if a block matches its address and its aerial position within 5 m.

## Art direction

**Shape.** The house keeps its outline. New work is low and plain: thin slabs, simple rails, one board. Nothing new rises above the porch floor by more than a rail, except the sign and the parking post.

**Materials.** Use library `concrete`, `wood`, `metals`, `brick` and asphalt. Ramp concrete is broom-finished across the slope and paler than the old walk. Rust stains sit below rail sockets. Treated wood goes from green-brown to grey. Front asphalt is older than its patches, with a ragged edge where it meets lawn. Sign boards are painted wood or aluminium with 2 mm edge wear and dirt at the lowest 0.15 m.

**Colour.** Sign grounds are white, black, dark green, navy or burgundy, matched to the house trim. Use at most two colours and one plain typeface family per board. No glossy plastic and no gradients.

**Inside.** The contrast matters: dark or many-times-painted trim against new grey flooring, flat ceiling panels and an oak or laminate desk. Paint is built up in the casing corners. Pale patches show where pictures of an earlier tenant hung.

**Detail levels.** At 1,080 lines and a 55 degree view, one metre is 1080 / (2 × tan 27.5°) = 1,037 pixels at 1 m, and 26 pixels at 40 m.

| Added by this item, per house | Under 40 m | 40 to 130 m | Beyond 130 m |
|---|---:|---:|---:|
| Ramp and walk, triangles / draws | 2,400 / 3 | 500 / 1 | 60 / shared |
| Ground sign | 1,200 / 2 | 250 / 1 | 40 / shared |
| Parking kit | 900 / 2 | 150 / 1 | 20 / shared |
| Total | 4,500 / 7 | 900 / 3 | 120 / 1 |

At most three catalogued houses on this map lie within 60 m of one another: 50, 54 and 57 Albert. The catalogue has ten possible sites on the map, the six above and the four awaiting survey. The worst case counts three near and the other seven in the middle band: 3 × 4,500 + 7 × 900 = 19,800 triangles and 3 × 7 + 7 × 3 = 42 draws. A 38 mm rail is about one pixel at 40 m, so the middle level keeps rails as thin boxes with coverage, never drops them. The authored room at 57 Albert may add 12,000 triangles and 12 draws while its door is open or the player is within 40 m (chosen). Later interiors belong to the room and furniture items. Shared textures only, with one GLB of at most 0.5 MB. All limits are chosen and none has been timed. The builder records the frame time at P57 before milestone 2 as the baseline.

## Milestones

```json
[
  {"title":"Conversion catalogue and the lawn sign at 50 Albert","goal":"Players see a white two-sided board beside the walk at 50 Albert, while the house front is unchanged. The catalogue, evidence states, audit, compiled number-only and blank faces, breakable sign and capture adapter work."},
  {"title":"Front parking and ramp at 57 Albert","goal":"Players see two cars on the front paving at 57 Albert, can drive past on the narrowed lane, and can walk up steps or a ramp that begins on real ground and ends flush with the raised front door, with rails, curbs and matching height and collision. The door stays shut until milestone 4."},
  {"title":"Side lot, accessible space and rear ramp at 177 Albert","goal":"Players see the missing accessible space painted in the side lot and can follow a gentle walk and ramp from it to the closed rear door. The walk is cut into the lawn, two-run ramps work, and the gate lets one body at a time onto a run."},
  {"title":"Reception rooms that keep the old trim","goal":"Players can open the front door of 57 Albert in business hours and find a hall, a reception desk with one spoken line, waiting seats and a work room among casings, baseboards, a stair and a mantel. The opening, door binding, floor, walls and authored plan are part of this step."},
  {"title":"All converted houses on the map","goal":"Every home block along the mapped corridors has an audit row, every evidenced conversion shows its own parking, sign and ramp, the rear lots at 54 Albert and 117 and 187 Erb West are paved, and distant versions and measured costs meet the limits."}
]
```

## Acceptance checks

No check has been run and no pose has been seen. Positions and heights were computed from `campus.json` and `ground.bin`. A straight line from each camera to its target was tested against mapped blocks and tree trunks, not against tree crowns, cars or porches.

Use `tools/things/capture-harness/run.mjs` on a local `?qa` build at 1920 × 1080, with `sky` `Clear` and `seed` 37. The harness exists, but the adapter `houses-converted-to-business` does not: milestone 1 delivers it through `registerCapture`, and later milestones extend it. Each case passes `fixtures: {'houses-converted-to-business': {quiet: true, ...}}`. A fixture key without a registered adapter fails the case. `quiet` hides residents and moving cars within 60 m of the target. Fixtures are prepared once, at the start, so the adapter itself runs any later change at a stated tick. The harness fails a player pose that is blocked or moved by more than 0.1 m. `when` and `seed` set the game's date and random draws. Unless stated, `when` is `2027-06-21T10:00:00-04:00`. Player poses are [x, z, yaw, pitch 0]. Yaw `h` faces −(sin h, cos h). Wide cameras are fixed, 56 degrees, with positive pitch looking down. `walk.info().blocked` must be false in every player view.

| Name | Pose | Height |
|---|---|---|
| P50 | 1402.96, 345.33, −2.012 | feet 3.26 |
| W50 | 1396.72, 356.91, −1.010, pitch 0.208 | camera 10.10 |
| P57 | 1378.10, 330.58, 2.194 | feet 3.76 |
| R57 | 1370.79, 339.53, 0.624 | feet 4.23 |
| W57 | 1385.05, 323.11, 2.148, pitch 0.228 | camera 10.74 |
| P177 | 937.95, −226.91, −1.205 | feet 8.63 |
| W177 | 927.74, −227.83, −1.473, pitch 0.278 | camera 15.43 |

1. **Milestone 1, player camera.** Capture P50. The sign centre is 5.84 m from the player, at (1408.24, 347.83), and its top is 3.28 + 1.20 = 4.48 m. Both posts enter the lawn with no gap. One face is readable and shows only the number 50, because no tenancy service exists yet. If that service exists when the milestone runs, the face shows its record's text.
2. **Milestone 1, wide view.** Capture W50. The board stands across the line of the street, clear of the walk, and the porch, steps and windows match a capture made before the change. Mask the sign and its shadow. At least 99.5 percent of other pixels differ by at most 2 of 255, and none by more than 8 (chosen limits).
3. **Milestone 1, edge case.** Run three adapter fixtures at P50. The first withholds the tenancy service: expect the number-only board. The second supplies a test tenant with a compiled test face, and the adapter removes the tenant at tick 60: expect the test text before tick 60 and a blank board after it. The third adds a catalogue row that throws during `setup`: expect the game to start, one audit line for that row and the 50 Albert sign unchanged. 54 Albert must have no sign and no ramp.
4. **Milestone 2, player camera.** From R57 hold W for 3.5 s. The 6.0 m to the door line take 6.0 / 1.93 = 3.11 s before acceleration. Feet rise from 4.23 to 4.56 m with no jump, no tick rising over 13 mm and no contact with a rail. The pad, slab, landing and raised door sill meet without a visible gap. Then start at (1365.34, 332.36), yaw −2.518, which is u −3.00, v 0.60. Hold W for 2 s: 1.93 × (2 − 0.083) = 3.70 m, so the player ends near u 0.70 on the landing at 4.56 m, after climbing three risers. Today both routes stay at ground level.
5. **Milestone 2, wide view.** Capture P57 and W57. The ramp runs along the wall from the door to u 5.14, its pad ends before the house corner, and the walk joins the paving. Two parked cars stand end to end in the unmarked places on the north edge. No stall paint appears, no asphalt has turned to lawn beside the narrowed lane, and no lawn outside the walk was paved. Compare the parked cars elsewhere on the map with a list from before the change: none has moved or changed.
6. **Milestone 2, edge case.** Drive the car along the centreline of the narrowed 3.0 m lane past the house in both directions, then turn it towards the landing and the middle of the ramp at 2 m/s. The lane is clear of cars, steps, walk and ramp. The car stops at the landing side or rail and never enters the slab. Repeat after a reload. `audit()` shows exactly one entry and one ramp at 228625827, and `claims()` contains that ID. If the porches item is built by then, it draws nothing there.
7. **Milestone 2, ground callers.** With the rebuilt map loaded, compare `phys.height` at 100 evenly spaced points along the ramp, landing and walk with a downward ray onto the drawn surface. Every difference is at most 10 mm (chosen). Compare `ground.at` with values recorded before the change at 100 points 2 m outside the work: all are equal. The grades already in the list of `src/layout.ts` still give their old heights at the centre of each `box`. Repeat this check for the cut walk at 177 Albert in milestone 3.
8. **Milestone 3, player camera.** Set `when` to `2027-06-21T18:30:00-04:00` and capture P177, when the sun is in the west and can reach the rear wall. The ramp foot is near (950.30, −232.26) and the door near (948.06, −229.12). The ramp descends away from the lot, and the walk returns past it.
9. **Milestone 3, wide view.** Capture W177 at the same time. One new space, 3.2 m wide, sits before the row of five with its centre near (936.28, −221.28) and its accessible divider in the game's blue. It lies inside the asphalt and has no hatched aisle. The other five spaces and their cars have not moved. The walk leaves the lot at (936.99, −225.20).
10. **Milestone 3, edge case.** Print the plan for 177 Albert. Expect one run of 2.92 m, a 1 in 12.5 slope and a walk of 16.86 m at 1 in 21.5, never steeper than 1 in 20. Print the flat fixture with a 1.20 m rise. Expect two runs of 7.50 m, one 1.70 m landing and 16.70 m in total. The adapter then moves two test bodies, each 0.70 m wide, from opposite ends of the 177 Albert ramp at 1.0 m/s, with the lower one asking first. `enter` answers `go` to the first and `wait` to the second until `leave` is called. The bodies never overlap. Removing the first body part way also frees the run. No wheelchair resident is needed.
11. **Milestone 4, player camera.** At 10:00 on Monday 21 June 2027, walk up the ramp of 57 Albert, press E at the front door and go in. Feet stay at 4.56 m across the sill. Then stand at (1366.62, 337.75), yaw 2.896, feet 4.56, which is 1 m inside the reception doorway and faces the desk. Casings and baseboard continue behind the desk, and it stands at least 0.10 m from each casing. Press E at the low section: one subtitle line appears, with no person needed. Repeat at 20:00: the front door does not open from outside.
12. **Milestone 4, wide view.** From W57 at `2027-01-12T17:15:00-05:00`, look through the front windows. That is a Tuesday, 15 minutes after closing, when the reception lights are still on. Milestone 4 puts clear glass in the reception windows. The lit reception room, its desk and old window casings appear in the correct positions behind the glass. No ceiling panel crosses a window head.
13. **Milestone 4, edge case.** Use four adapter fixtures of the authored plan, with clear walls of 3.40, 3.00, 2.00 and 1.50 m. Expect `reception-ledge`, `reception-l`, `service-low` and no desk in `programme(id)` and in the room. In each, a 1.10 m route reaches a work room. With `dwellingAbove` true, the stair door is locked and no work room is upstairs. With the furniture service withheld, the plain desk of the same size appears. With the authored plan withheld as well, the entrance stays shut.
14. **Milestone 5, coverage.** Run `audit()`. It returns 147 corridor rows, with 57 on Erb, 85 on Albert and 5 on Bridgeport. No parking, sign or ramp field marked `unknown` or `absent` has built parts. IDs owned by other items have no parts from this one.
15. **Milestone 5, wide view and reduced detail.** Use fixed cameras 40 m and 130 m from the ramp at 57 Albert: (1396.78, 308.22), height 14.61, yaw 2.356, pitch 0.245, and (1460.42, 244.58), height 42.74, yaw 2.356, pitch 0.285. No mapped building blocks either line. From each, capture full and reduced detail, forced by the adapter. Within a mask of the house and its yard, at least 99.5 percent of pixels differ by at most 2 of 255 and none by more than 8.
16. **Milestone 5, player camera.** Capture 187 Erb West from its lot at [678.30, 1069.60, −0.632, 0], feet 3.87, and 117 Erb West from its east drive at [1051.50, 824.50, −2.678, 0], feet −2.18. Both points are lawn today and must be asphalt now. The lots are unmarked, no ramp is present, and the drive at 117 is on the side shown by the 2026 aerial.
17. **Milestone 5, performance.** On Ralph use a real-clock script, because the capture harness replaces the clock. Stand at P57, discard warm-up, record 600 frames, then turn once in 10 s. With this item on, the 95th percentile frame time rises by at most 0.5 ms (chosen). This item adds at most 19,800 triangles and 42 draws outdoors, plus 12,000 and 12 for the room, or 31,800 and 54 in all. Publishing one house takes at most 2 ms of any frame.
18. **Milestone 5, edge case.** With the player on the ramp of 57 Albert, the adapter starts a rebuild at tick 30 and sends a newer revision at tick 60. The old result is dropped, the slab stays under the player, and the new one appears after they leave. In a normal `?qa` session outside the capture harness, break one rail through `damage-model`, save and reload. That rail is still broken, its barrier is still absent and nothing is duplicated.

## Out of scope

- House walls, porches, windows, roofs and heritage plaques.
- Wall signs, window lettering, hours decals, open signs and sidewalk boards.
- Tenants, opening hours, appointments, prices and staff behaviour.
- Dental, medical, salon and office equipment, and waiting seats.
- Shops built as shops, houses replaced by newer blocks, and storefronts added to the front of a house.
- Large lots, driveway curb cuts, lot lighting and snow piles.
- Home businesses with no change to the house.
- Extending the map to King Street South, Weber Street or Kitchener.
