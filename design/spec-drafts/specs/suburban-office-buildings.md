# Low-rise suburban and tech-park office buildings

## Summary

The game gains a building family for the one- to four-storey offices that house technology, engineering and service companies across Waterloo and Kitchener. It has three ribbon-window office types and one low flex type with offices in front and a workshop or lab behind. Each building has a real glass entry and lobby space, exact places for tenant signs and directories, a finished roof edge, and a parking plan joined to its doors. Eighteen buildings in the current map change from a repeated window picture to separate wall, glass and frame parts. Waterloo's north end and Kitchener's Huron Business Park use the same generator when their map areas load. Landmark campuses keep their own items, and unknown tenants are never given invented names.

## References

All sources were read on 24 December 2026.

| Source and date | What it shows and what to take from it |
|---|---|
| [Cora Group brochure for the innoTECH Building, 300 Hagey Boulevard](https://coragroup.com/wp-content/uploads/2026/08/2026-08-18-300H-Suite-200-300-Building-Brochure.pdf), filename dated 18 August 2026 | The main reference. Photographs show three storeys, two bands of clear glass between pale green spandrel glass, a dark glass ground floor set back under the upper floors, a concrete plinth where the ground falls, metal sunshades on one side, vertical fins on the next side, two tenant signs at the top corner, a separate three-panel ground sign, and three round screens around roof equipment. The second floor is listed at 34,454 square feet and parking at 4 spaces per 1,000 square feet. |
| The same brochure, aerial photograph | Neighbouring offices show the range of the family: a low building with pale solid panels and tall blue glass bays, a dark panel building with ribbon windows, a green roof, rectangular roof screens, and parking lots with planted islands. Take the variety. The brochure does not label these neighbours. |
| [Cora Group, The Cora Building](https://coragroup.com/properties/the-cora-building/), undated | Three storeys, 100,000 square feet, a loading dock, an outdoor patio and several tenants. An office in this family can need a dock. |
| [David Johnston Research + Technology Park, spaces](https://rtpark.uwaterloo.ca/spaces/), undated | 445 Wes Graham Way has three storeys and 110,000 square feet. Take the common three-storey size. |
| [Avison Young, 35 Trillium Drive](https://www.avisonyoung.ca/properties/35-trillium-drive), undated | A 4,630 square foot flex property at Huron Road and Trillium Drive in Kitchener, zoned EMP-4, with private offices, a boardroom, 16 foot clear height and two 10 × 10 foot drive-in doors. |
| [Realty Hub, 221 McIntyre Drive, unit 1](https://www.realtyhubbrokerage.com/real-estate/221-mcintyre-drive-1-kitchener-on-n2r-1g1/40554795/149699591), undated | The search summary, not the page, gave 4,412 square feet of office and flex space with one 10 × 8 foot drive-in door. Other listing text gave two storeys. Confirm on the page before treating it as a survey of that address. |
| [Search New Properties, 222 McIntyre Drive](https://searchnewproperties.ca/listings/222-mcintyre-drive/), undated | A freestanding building of about 7,700 square feet on one acre in Huron Business Park. This is the small end of the family. |
| [Kitchener Zoning By-law 2019-051, section 5](https://app2.kitchener.ca/appdocs/Zonebylaw2019/publishedcurrenttext/section%205%20-%20parking,%20loading,%20and%20stacking//Section%205.pdf), office row amended 18 March 2024 | Stall size, aisle width, lot setbacks and office parking rates, used in section 8. Text extraction separated the office rates from their labels, so the builder must view page 22 once to confirm the pairing. |
| [Kitchener Zoning By-law 2019-051, section 10](https://app2.kitchener.ca/appdocs/Zonebylaw2019/PublishedCurrentText/SECTION%2010%20-%20Employment%20(EMP)%20Zones//Section%2010.pdf), current text | Some business uses in the EMP-4 and EMP-5 zones must be in a multi-unit building, with units of at most 1,500 m². Take that as the largest inferred flex unit. |
| [Kawneer 1600UT System 2 curtain wall](https://www.kawneer.com/products/curtain-wall/1600ut-system2-curtain-wall/), undated | A 63.5 mm visible frame, 152.4 mm minimum depth and 25.4 mm double glass for low and middle-rise buildings. Take the frame size. |
| `public/assets/campus.json`, map dated 13 December 2026 | Footprints, heights, levels, civic numbers and parking rows. |

The brochure's second floor is `34,454 × 0.09290304 = 3,200.9 m²`. The mapped footprint is 3,202 m², so the two sources agree within 0.04 percent. No measured facade drawing was found. Dimensions described below as scaled were read from perspective photographs and have a tolerance of 15 percent.

## Player experience

The player walks up from a parking lot or sidewalk to a wide, low building. Long lines of glass run around it, with a clear difference between windows and the solid or frosted bands. The entry is easy to find without a marker because it has taller glass, a canopy, a path and a lit lobby behind it.

Up close, the wall has depth. Frames stand in front of glass, sunshades cast moving shadows, and the ground floor is recessed under the floor above. The player can see rooms through the glass. At night the lobby stays lit while tenant floors follow their occupants, so the building is neither fully dark nor a glowing block.

Behind a flex building the player finds a different side: plain panels, one drive-in door per unit, staff doors and a service lane. From the fast-travel flight, each roof has an edge, a screen and equipment instead of a blank lid.

A good group of offices looks as if each building was designed in its own decade. Watch for these faults:

- one window picture repeated across all four sides
- a ribbon that stops short of a corner, or a floor slab crossing clear glass
- a front door with no path to parking
- two squeezed storeys in a building tall enough for one
- a company name on a building whose tenant is unknown
- sunshades on a north wall

The item adds no prompt, input, score or movement rule.

## Behaviour and numbers

All dimensions are metres unless stated. "Scaled" means read from the brochure photographs. "Chosen" means set by this spec for the reason given.

### 1. Which buildings qualify

Use each field from the first source that has it: a landmark owner's record, a measured survey, a dated photograph or listing, `campus.json`, observed classification evidence, then the generated rule. Record the winning source for each field.

A footprint qualifies when it passes all four tests:

1. Its main use is office, research, laboratory or flex office.
2. It has one to four storeys above ground. Five or more belong to `mid-rise-office-buildings`.
3. No landmark item owns it.
4. It is a separate commercial building, not a floor above shops or part of an institution.

A low industrial building qualifies as flex only when an observed office, laboratory or software tenant holds at least half its floor area, or when a survey calls it flex office. Half is chosen because it makes office the main use. Otherwise it belongs to `light-industrial-units`.

Do not trust the present classification for form. Its 33 office records all say two storeys, 1961–1980 and concrete. Every storey count is an inferred "Enclosure fallback". innoTECH shows the error, since the photographs and map both give three storeys.

### 2. Storeys and heights

The roof edge stands above the roof by 0.90 on buildings of two or more storeys and 0.60 on one-storey buildings. These are chosen to hide low roof equipment without making a small building look top-heavy.

For a mapped height `h` and `n` storeys, the height left for floors is `F = h − edge`. Use 4.50 for the ground floor and 3.60 above, scaled to fit. The 3.60 is the shell generator's office default. Its 4.50 is for ground-floor shops, and is chosen here to give the lobby taller glass. Pass both to `planShell` as explicit floor heights:

`k = F / (4.50 + 3.60 × (n − 1))`, `ground = 4.50k`, `upper = 3.60k`

If `upper` is below 2.80, use equal floors of `F / n`. If equal floors are also below 2.80, reduce the storey count to `max(1, floor((h − 0.90) / 2.80))`, record `storey-height-conflict` and keep the source count in the record. The 2.80 limit is chosen as the lowest floor spacing that can hold a 2.30 ceiling and a thin floor. If an upper floor exceeds 5.00, record `tall-storey` for review and keep the measured height.

| Building | Height | Mapped storeys | Built storeys | Ground floor | Upper floors |
|---|---:|---:|---:|---:|---:|
| innoTECH | 14.95 | 3 | 3 | 5.404 | 4.323 |
| RIM 21, 140 Columbia West | 17.56 | 4 | 4 | 4.900 | 3.920 |
| 440 Phillip | 6.82 | 2 | 2 | 2.960 | 2.960 |
| Lakes Software | 4.59 | 1 | 1 | 3.990 | none |
| WIW, 156 Columbia West | 5.60 | 2 | 1, conflict | 5.000 | none |

For innoTECH, `F = 14.95 − 0.90 = 14.05` and `k = 14.05 / 11.70 = 1.2009`. WIW allows `floor(4.70 / 2.80) = 1` storey, because two equal floors would be only 2.35 each.

With no measured height, use 4.50 and 3.60 directly. One to four storeys then give total heights of `4.50 + 0.60 = 5.10`, 9.00, 12.60 and 16.20.

### 3. Four building types

| Field | `glass-ribbon` | `panel-ribbon` | `masonry-ribbon` | `flex` |
|---|---|---|---|---|
| Storeys | 2–4 | 2–4 | 2–4 | 1–2 |
| Bands between windows | Frosted green-grey glass | Flat metal panel | Brick or precast concrete | Precast panel with glazed bays |
| Window glass | Clear green-grey | Clear grey | Bronze-grey | Blue-grey |
| Ground floor | Glass, set back 0.60 | Same plane | Same plane, tall lobby glass | Office glass at the front |
| Sun control | Shades or fins | Fins on one short wall | 0.15 window recess | 0.10 window recess |
| Roof screen | Round or rectangular | Rectangular | Rectangular | None or low rectangular |

An observed facade always decides the type. Without one, a one-storey building is `flex`. For two or more storeys, a known construction year before 2000 gives `masonry-ribbon`. From 2000 onward use a stable draw, with 0.50 `glass-ribbon` and 0.50 `panel-ribbon`. If the year is unknown, use 0.40 `masonry-ribbon`, 0.30 `glass-ribbon` and 0.30 `panel-ribbon`. These shares are chosen because the photographed research park shows both newer types and no source gives a citywide count. A two-storey building is `flex` only from observed evidence.

Key the draw with footprint ID, field name and recipe version, so loading order cannot change it. A landmark or survey patch may replace any field.

The `masonry-ribbon` type has no dated local photograph in this research. Before approving its art, the builder must match one named local building from a dated photograph and record that source.

### 4. Bays and ribbon windows

Divide every straight wall at least 4.00 long:

`bays = max(1, round(L / 8.00))`, `bay = L / bays`, `panes = ceil(bay / 1.60)`, `pane = bay / panes`

Round halves up. The 8.00 bay comes from innoTECH, where the photograph shows ten bays on a 79.97 wall, or 7.997 each. The nearest bay has five panes, or 1.599 each.

| Wall | Bays | Bay width | Panes in a bay | Pane spacing |
|---:|---:|---:|---:|---:|
| 4.00 | 1 | 4.000 | 3 | 1.333 |
| 11.99 | 1 | 11.990 | 8 | 1.499 |
| 12.00 | 2 | 6.000 | 4 | 1.500 |
| 53.18 | 7 | 7.597 | 5 | 1.519 |
| 79.97 | 10 | 7.997 | 5 | 1.599 |

A wall shorter than 4.00 gets a solid panel in the band material, unless the survey shows glass. This keeps small jogs from receiving slivers of window.

Each window is a real opening in the shell. Heights below start at that storey's finished floor. `H` is the floor spacing.

| Type | Frosted strip | Clear glass starts | Clear glass ends |
|---|---|---:|---|
| `glass-ribbon` | 0.26 to 0.76 | 0.76 | `min(H − 0.50, 2.90)` |
| `panel-ribbon` | None | 0.76 | `min(H − 0.60, 2.70)` |
| `masonry-ribbon` | None | 0.90 | `min(H − 0.60, 2.70)` |

At innoTECH's 4.323 spacing, the clear glass is `2.90 − 0.76 = 2.14` high. With its strip, the window band is 2.64, or 61 percent of the floor. The photograph scales to about 60 percent. At the 2.80 minimum, the three clear heights are 1.54, 1.44 and 1.30.

Frames are 0.0635 wide and 0.1524 deep, from the Kawneer system. Glass is 0.0254 thick. Clear pane width is the spacing minus 0.0635, so a 1.599 pane shows 1.536 of glass. Use the storefront kit's glass opacity of 0.18 for clear panes and 0.72 for frosted panes. The frosted value is chosen to hide the floor edge while still catching light.

Ribbon ends use the shell generator's shared corner frame. They do not use its 0.20 solid end strip. At an outside corner, one frame serves both walls. `masonry-ribbon` keeps a 0.60 solid pier at each corner, chosen to show how the masonry is supported.

### 5. Shades, fins and the set-back base

Use the wall's outward direction. A shade is allowed when it points within 45° of south. innoTECH's shaded wall points 25.9° away from south, and its finned wall points 26.2° away from west. North walls get neither. The 45° boundary belongs to the shade group.

- **Shade:** 0.90 deep, 0.08 thick, 0.10 above the clear glass, with one sloping rod at each pane line where the photograph shows it. Depth is scaled.
- **Fin:** 0.20 deep and 0.05 wide, spaced at half a pane, from the lowest upper floor to the roof edge. Spacing is chosen to match the photographed density.
- **Set-back base:** 0.60 behind the upper wall on `glass-ribbon`. Depth is scaled. The upper floor keeps a solid 0.30 soffit over it.

The mapped footprint is the upper wall. The base moves inward, never the upper wall outward. If a door or room cannot fit after the setback, reduce it to zero and record `base-flush`.

Sample ground every 2.00 along each wall. Where ground lies more than 0.15 below the ground floor, draw a concrete plinth from 0.30 below ground to the floor. A plinth taller than 0.60 has 0.02 grooves at bay lines. This follows innoTECH's falling side. Do not tilt or stretch windows to follow the ground.

### 6. Entries and lobby space

Choose the main entry from an observed door first, then the published address side, then the wall with the shortest clear route to its parking lot. innoTECH's map front is its long parking side, but the brochure shows a door on the short Hagey Boulevard side. Publish both sides as entry places and mark the parking-side door inferred until surveyed.

| Part | Ribbon types | `flex` unit |
|---|---|---|
| Glazed entry width | 6.00, or the full bay when narrower | 3.00 |
| Glass height | `min(ground floor − 0.50, 4.00)` | `min(ground floor − 0.60, 3.00)` |
| Door opening | One pair, 2.00 × 2.284 | One single, 1.00 × 2.284 |
| Vestibule depth | 2.40 | None |
| Canopy depth and underside | 1.80, 3.00 above floor | 1.20, 2.70 above floor |

Doors come from `exterior-door-family`, which already exists in code. It accepts lobby pairs 1.80 to 2.40 wide and singles 0.80 to 1.20 wide, always 2.284 high. The other sizes are chosen to let two people pass and to distinguish a shared lobby from a small tenant door. At a 2.96 ground floor, ribbon entry glass is 2.46 high, which still clears the 2.284 door opening. Its canopy underside becomes 2.46.

Reserve a lobby behind each shared entry: one bay wide, 8.00 deep and one storey high. Limit its depth to one third of the building depth. Publish connected places for a directory, reception, stairs and an elevator in buildings of two or more storeys. `office-interiors-generator` fills those places. Do not paint a lobby onto the glass.

None of the 26 office blocks has a working door, room or lobby today. `src/layout.ts` plans doors, and `src/interiors.ts` loads rooms, only for blocks marked `visit`, and none of these is marked. Players see a painted vestibule, canopy and address plate from `src/city-entries.ts`. The door does not open.

Milestone 2 therefore adds an adopted-office path to `src/layout.ts` and `src/interiors.ts`. For an adopted ID it supplies the published entries, one plain lobby room and the matching gap in the wall solids. The lobby has a floor, walls, ceiling and light, and is marked provisional. Upper floors and tenant suites stay closed. Do not set `visit` on the block, because that also changes its map colour in `src/hud.ts`, its district rules in `src/districts.ts` and several map build tools. Hide the painted entry only while the new entry is shown, and carry its address onto the new entry.

Every building gets at least two exits on different walls when it has more than one wall long enough for a door. This is a game-planning rule, not a building-code calculation.

### 7. Flex units, laboratories and service sides

Use surveyed unit lines first. Otherwise, a flex building with several confirmed tenants is divided at bay lines, with one unit per tenant. Without confirmed tenants, plan units of 410 m². This matches `4,412 × 0.09290304 = 409.9 m²` at 221 McIntyre. Use `max(1, round(area / 410))` units, and no more than the number of front bays. A generated unit cannot exceed 1,500 m². If too few bays are available, record `unit-size-needs-survey`.

For example, 715 m², the approximate size of 222 McIntyre, gives `round(1.74) = 2` planned units. Its listing calls it freestanding, so the observed one-tenant record wins and gives one unit.

The front 40 percent of each unit's depth is office and the rest is workshop or laboratory. The share is chosen so the office reads through the front glass while leaving useful clear space behind. An observed plan replaces it.

The front alternates one precast panel 2.40 wide with glazed bays between panel lines. Glass runs from 0.10 above floor to `min(ground floor − 0.60, 3.60)`. The rear has one staff door per unit. A drive-in door appears only when a listing, survey or confirmed workshop use supports it:

- `10 × 8 ft = 3.048 × 2.438` by default, from 221 McIntyre.
- `10 × 10 ft = 3.048 × 3.048` when the clear height is at least 4.00.

The present `exterior-door-family` refuses both. `commercial.ts` accepts a powered door only at 2.1336 high, 1.72 to 5.05 wide, with at least 0.45 clear above it. `light-industrial-units` needs the same two taller sizes. Whichever item is built first adds 2.4384 and 3.048 to the allowed heights, with matching panels, tracks and solids. Until then, draw a fixed closed door of the right size, with no use prompt and a full solid. Never shrink a surveyed opening to 2.1336. Rear staff doors use the family's service size, 1.00 × 2.144.

The 16 foot clear height at 35 Trillium is 4.877. Lakes Software has only 3.99 from floor to roof and must never be given that clear height.

A laboratory unit publishes places for roof exhaust, a gas cage and a service door. It does not invent dangerous materials. `commercial-building-services` owns the equipment, and the tenant's own item must supply any stock.

### 8. Parking around the building

Parking is part of the building's plan, not decoration. Join every building to its lots through a clear route from entry to walk, crossing and stall.

Mapped parking wins. Keep each `campus.json` stall row at its position and count. Never add a row over a mapped row, tree, building, road, trail or planted island. `surface-parking-lots` owns paint, paving, curbs, cars and prices. This item supplies the building link, demand and any missing row plan.

New rows are made when the map is built, not while the game runs. Row data starts in `tools/streets-parking.json`. `tools/streets.mjs` copies it into `campus.json`, and `populate` in `src/stalls.ts` turns it into cars and markings. The streamed game skips `populate` in `src/site.ts` and loads baked results from world-streaming pages. So the Milestone 4 tool adds rows to `tools/streets-parking.json`, rebuilds the map data, then rebuilds the pages with `tools/things/world-streaming/pack.mjs`.

Baked cars and markings are numbered in the order they are made, as `parked:<number>` and `marking:<number>`. Append new rows to the end of the file. Cars made after the rows, such as those on the parking deck, still get new numbers. The tool compares old and new numbers by position and writes a conversion list, because `src/household.ts` and `src/things/inventory-and-ownership/index.ts` also use `parked:` IDs. Saves made before the change must use that list.

A row is `{p,a,n,w,d,lot}`, with optional `paired`, `access`, `hatch`, `skip`, `skew`, `color`, `occupancy` and `parallel`. `p` is the first divider line, not the row centre. `paired` gives two facing stalls for each `n`. `populate` also drops stalls that leave the lot or meet a building, water or path. It returns parked cars, not stalls, so Milestone 4 moves those drop tests into a shared function that the audit can also call.

Plan rows only when a mapped parking area has no surveyed rows. The map has 370 parking areas, and 112 of those with a lot number have no rows. Use Kitchener's dimensions as the regional default:

- stalls are 2.60 × 5.50 and two-way aisles are at least 6.00
- parking starts at least 3.00 from a street line and 1.50 from other lot lines
- a double row needs `5.50 + 6.00 + 5.50 = 17.00` of depth, and a single row needs 11.50
- the first row stays 3.00 from the building, chosen to hold a 2.00 walk and 1.00 planted strip
- an island 2.60 wide replaces one stall after every 15, chosen to break up long rows

A row of usable length `L` has `s = floor(L / 2.60)` spaces before islands. It loses `floor(s / 16)` to islands. At 41.60, `s = 16`, giving 15 stalls and one island. At 41.59, `s = 15`, giving 15 stalls and none.

Use these rates only to plan or audit an unsurveyed lot:

| Rate | Stalls for innoTECH's 9,606 m² |
|---|---:|
| Kitchener minimum outside mixed zones, one per 33 m² | 292 |
| Kitchener maximum outside mixed zones, one per 25 m² | 384 |
| Brochure, four per 1,000 square feet | 414 |

Total floor area is `3,202 × 3 = 9,606 m²`. The first count rounds up and the second rounds down. The brochure count is `9,606 × 10.7639 / 1,000 × 4 = 413.6`. The current map has 20 rows whose first divider is within 80 m of the innoTECH footprint. Their `n` values add up to 302. Counting both sides of paired rows and removing skipped places gives 463 planned stalls, before `populate` drops any. Some belong to neighbouring lots, so this shows nearby supply and is not a private total. Kitchener's rates do not set the law for a Waterloo site.

If the lot is smaller than its demand, publish the shortage. Never enlarge the lot or remove landscaping. Bicycle places are requested at one per 500 m² for long stay and one per 750 m² for visitors, both rounded up. innoTECH gives 20 and 13. The bicycle and parking owners decide their final positions.

### 9. Tenant signs and unknown companies

`CommercialTenancy` alone decides who is inside. `BusinessSigns` draws names. This item supplies physical places in this order:

1. One top-corner band per main street wall, up to 4.80 × 0.72, fixed to a solid panel.
2. One field above each separate flex entrance.
3. One lobby directory for a shared entrance.
4. One site for a ground sign, passed to `pylon-and-monument-signs`.

The band must stay 0.30 from a corner frame and must not cover clear glass. If it does not fit, use the sign family's next approved size. The innoTECH photograph shows Stantec at two top corners. Use the name only if current tenancy evidence confirms it.

An unknown suite has blinds, a suite number and no company name. A vacant suite follows `vacant-units-and-turnover`. Never infer vacancy from dark glass. A shared lobby receives no invented tenant sign.

### 10. Roof

Use a pale flat membrane, a 0.30 wide roof cap and drains at low points. Add a green roof only from observed evidence. Reserve equipment zones at least 3.00 from the edge, chosen to keep units hidden from nearby ground views.

innoTECH gets three round screens, each about 17 across from the aerial photograph and 1.80 high, chosen to hide common roof units. Other buildings with at least two storeys use a rectangular screen covering 30 percent of roof length and 25 percent of width. Omit it when either side would be less than 4.00. `commercial-building-services` places the units inside. If it is absent, keep the screen and add no substitute machines.

### 11. Light and damage

Publish one light circuit for each lobby, tenant and service side. Tenant circuits follow hours and occupancy from their owners. The shared lobby stays on from dusk to dawn. Until `commercial-night-lighting` exists, light only the lobby and confirmed occupied rooms. Do not light random windows.

Each pane, frosted panel, solid panel, shade, fin, frame, door, canopy and screen has a stable ID, material and matching solid shape. An attached part does not move when a person or car touches it. The person or car stops, slides or takes the response chosen by its own system. Once detached, both bodies respond through `physics-and-ragdoll`.

Use these masses until measured parts replace them:

- Double glass weighs 30 kg/m², based on two 6 mm sheets at 2,500 kg/m³. innoTECH's largest upper pane is `1.536 × 2.077 × 30 = 95.7 kg`.
- A shade weighs 12 kg per metre, chosen for light aluminum. One 7.997 bay weighs 96.0 kg.
- A precast panel weighs 360 kg/m², based on 0.15 of concrete at 2,400 kg/m³.

A broken pane leaves its frame and opening. A broken frame releases only panes it holds. A released shade does not remove the window. Interior visibility, weather and access change through the same opening record.

## States and edge cases

- **Loading:** States are `planned`, `loading`, `ready`, `changing`, `failed` and `removed`. Prepare shell, facade, openings, roof and collision out of sight. Show them together, and suppress the old facade, painted entry, distant building and wall barriers in the same frame.
- **Streaming:** The old model is dropped beyond 485 m and its walls leave with their page. When either comes back, apply the replacement again before it is shown. A plan stays valid while its page is unloaded.
- **Failure:** Each attempt has 8 s. Retry once after 2 s. At `8 + 2 + 8 = 18 s`, publish one `failed` event and keep or restore the old building, including its painted entry. The facade, entry, walls and distant building change as one set. Never keep some new and some old.
- **Feature start:** An error in `setup` stops the whole map, and an error in `update` removes the feature. So `setup` only registers. Loading starts afterwards and catches its own errors.
- **Late result:** A result with an old generation number is discarded. The newest request wins.
- **Player inside:** Delay a rebuild while a person overlaps a changed room, door or solid part. Do not move that person.
- **Curved walls:** Keep mapped segments in order. SAP and OpenText have many short edges. Join neighbouring edges for bay counting only when each turn is at most 12° and all would otherwise be under 8.00. Their glass still follows every mapped edge.
- **Courtyards:** Treat a hole as walls with their direction reversed. Do not place a main entry there without evidence.
- **Several height parts:** Each part gets its own roof and floors. Shared faces have no window or duplicate wall.
- **No parking area:** Publish no parking, one reason and a pedestrian route. Do not make a lot from grass.
- **Shared lot:** Record all linked buildings and share its stalls once in audits.
- **No street-facing wall long enough:** Put the entry on the best clear wall and record `entry-side-inferred`.
- **Unknown height:** Use the unscaled defaults and mark height inferred.
- **Five storeys:** Reject with `mid-rise-owner`. OpenText Building 2 has five and must remain unchanged.
- **Save and reload:** Save only broken parts, owner patches and changed openings. Rebuild the rest from the same recipe version. The feature declares `version` and `accepts`, and calls `ctx.checkpoint()` after each saved change. A saved part ID missing from the current recipe is skipped and listed in the audit. Test fixtures are never saved.
- **Removed building:** Restore nothing if the map removed it. Release its doors, rooms, lights, signs and links once.

## Interfaces

Put runtime code in `src/things/suburban-office-buildings/`, planning and Blender sources in `tools/things/suburban-office-buildings/`, and exports in `public/assets/things/suburban-office-buildings/`.

```ts
interface SuburbanOffices {
  plan(id: string): Promise<Readonly<OfficePlan>>;
  building(id: string): Readonly<OfficePlan> | null;
  forUnit(unit: string): { building: string; suite: OfficeSuite } | null;
  entries(id: string): readonly OfficeEntry[];
  zones(id: string, kind?: OfficeZone): readonly Zone[];
  parking(id: string): Readonly<ParkingLink>;
  override(id: string, owner: string, expected: number, patch: OfficePatch): ChangeResult;
  on(listener: (event: OfficeEvent) => void): () => void;
  audit(city?: 'Waterloo' | 'Kitchener'): Promise<OfficeAudit>;
}
```

An ID is `office:<footprint ID>`. A plan holds sources, conflicts, storeys, type, walls, bays, openings, entries, suites, sign places, roof zones, parking link and revision. `building` returns null when unloaded. `plan` rejects an unknown footprint. `plan` and `audit` read a manifest made at build time, because `building-classification` answers only for loaded map areas.

`override` applies the whole patch or nothing. An old revision returns `stale`. A second owner returns `owned`. An unknown patch field, zone kind or part name returns `invalid` with that name, and changes nothing. `zones` throws on an unknown kind instead of returning an empty list. A patch takes effect at the next safe change, following the "Player inside" rule.

Events are `ready`, `changed`, `failed` and `removed`, sent after the change. Listeners run in registration order. One listener's error is logged and does not stop the others. Listeners must only queue work, never build or load inside the call.

### Providers

| Provider | Use and fallback |
|---|---|
| `building-classification` | In code. `get(id)` and `inArea(key)` for identity and observed fields. Both return undefined outside loaded map areas, so the planner reads its footprint files at build time. Never use its default office storeys, era or concrete as survey evidence |
| `building-shell-generator` | `planShell`, `stageShell`, `applyShellState` and `onShell`. Until present, build the same solids in this item's Blender recipe |
| `storefront-kit` | `StorefrontKit.bind`, `parts` and `subscribe` for entries and flex fronts. Upper ribbons use its glass material with this item's frames. Until present, use fixed plain frames around `exterior-door-family` doors |
| `business-signage-family` | `BusinessSigns.bindFrontage`, `forUnit` and `directory`. Until present, retain existing confirmed signs and leave new places blank |
| `commercial-unit-tenancy` | `CommercialTenancy.building`, `unit`, `branch`, `hours` and `subscribe`. Until present, every new suite is unknown |
| `exterior-door-family` | In code. Call `bind(owner, revision, records, options)` with a rising whole-number revision for lobby, staff and drive-in doors. Only its own test page calls `bind` today, so this item is an early user. It has its own 8 s attempts and 18 s limit. If `bind` fails, the whole office change fails and the old building stays. The taller drive-in doors need the height change in section 7 |
| `surface-parking-lots` | Reads `parking(id)` and returns final rows. Until present, keep existing rows and add new rows to `tools/streets-parking.json`, as section 8 describes. `src/streets-lots.ts` draws lot fixtures, not stalls |
| `landmark-register` | In code. `get`, `forItem`, `bySource` and `near` give landmark owners. Use with the exclusion table in Coverage |
| `commercial-building-services` | Reads roof, dock, exhaust and service zones. Until present, leave zones empty |
| `world-streaming`, `level-of-detail`, `damage-model`, `physics-and-ragdoll`, `night-light-rendering`, `save-state`, `performance-budget`, `capture-harness` | All in code. Loading, detail, contact, damage, light, saving, cost and test capture |

The shell generator, storefront kit, signs, tenancy, building services and art reference set are specs with no code yet. `surface-parking-lots`, `office-interiors-generator`, `vacant-units-and-turnover`, `commercial-night-lighting`, `pylon-and-monument-signs` and `mid-rise-office-buildings` have neither.

The feature host stops the game when `requires` names a missing feature, and `get` works only for listed names. List only features that exist. When a later provider is built, its milestone adds it to `requires` here and removes the matching fallback. If a listed feature fails, the host also releases this one, so a fallback covers an unbuilt provider, not a broken one.

- `damage-model` treats an unknown profile as masonry and only warns. Check every profile name when the plan is built, and refuse an unknown one.
- `level-of-detail` does not guard its listeners, so this item's listeners must not throw.
- `night-light-rendering` can start without a service. Then lamps stay visible but give no light, and the audit says so.
- `PhysicsService.replaceWorld` hides one body from loose objects only. It does not change where people can walk, and it throws when a body is already replaced.

### Items that depend on this one

- `medical-office-buildings` calls `plan` and `override`. It uses the two- to four-storey shell, lobby directory place and entry route. It adds waiting rooms and replaces the entry approach with a drop-off loop.
- `research-technology-park` reads `entries`, `parking` and `building` to connect its roads, paths and landscaping. It overrides Accelerator Building details without drawing a second shell. Its Research Advancement Centre buildings stay with it.
- `independent-professionals` lists this item as a dependency. It reads `forUnit`, `entries` and suite places for small practices, and supplies its own tenants.

`office-interiors-generator`, `office-workers-routines` and `tech-workers-and-startups` may read suites, entries and rooms. They do not infer companies from the facade.

### Existing code

`facade(f)` in `src/city-facades.ts` currently draws `office` walls through `plain`, `fins` and `fascia`. It is called by `src/city-skin.ts`, `src/city-mkv-shell.ts`, `src/city-portico.ts` and `src/city-store-walls.ts`. Keep the function. Suppress its office result only for a ready, adopted footprint. Mid-rise offices, landmarks and failed loads still need it.

There is no way to replace one building today. Milestone 1 adds these hooks, each keyed by footprint ID and each reversible:

- **`src/buildings.ts`:** `Architecture.update` makes a model within 440 m and drops it beyond 485 m. Add a check that shows the adopted model instead, for near and middle detail. This hides the whole `citySkin` result, including `roofPlant` and `roofEdge`, which are private functions in `src/city-skin.ts`.
- **`src/city-skyline.ts`:** The skyline is one mesh, built once, for blocks at least 12 m high. Add a call that hides one ID's range. Only 28196791, 170097693, 299688727, 39277289, 117549202, 133938872, 133938873 and 170098021 have a range. For the other ten the call does nothing.
- **`src/things/world-streaming/local.ts`:** `LocalScene.attach` adds each block's walls from `Physics.shells`. Add a call that removes or restores the walls, door heads and outdoor areas of one layout, and runs again whenever its page loads.
- **`src/city-entries.ts`:** Hide the painted entry for one ID. In Milestone 1, draw a fixed closed entry with the same address plate, so innoTECH never loses its door or address between milestones.

Preserve the layout ID, map label and existing address. These map tools also name or read these blocks and must still pass: `tools/city-landmarks.mjs`, `tools/city-access.mjs`, `tools/city-address.mjs`, `tools/signage.mjs`, `tools/build.mjs` and `tools/things/campus-building-registry/inventory.mjs`. `src/aerial.ts` and `src/things/sky-and-atmosphere/geometry.ts` also use the building and skyline objects. Keep the custom tower in `src/west-office-*.ts` and `src/west-perimeter.ts`. Do not remove `parking` rows or `src/streets-lots.ts` fixtures.

## Coverage

I ran Node scripts on the 13 December map. They selected city blocks with style `office`, removed owned buildings and applied the storey limit:

```text
office style 26 own 7 over4 306589249 eligible 18
bays 489
```

The arithmetic is `26 − 7 − 1 = 18`. The seven exclusions are Equitable Life, RideCo, Marsland Centre, CIGI, The Atrium, 50 Westmount North and block 150152312. The last one is 15 King Street North, the Ajisen Ramen building. The landmark register gives it to `uptown-king-street-frontages`, and its classification is retail. OpenText Building 2 is the five-storey exclusion.

A register lookup cannot produce this list alone. The register links only four of the 26 blocks: 43352672, 89585912, 149976269 and 150152312. CIGI has a record without a block, and RideCo (67691611) and 50 Westmount North (67691661) have none. Milestone 1 therefore checks in an exclusion table of footprint ID, owner item and evidence. The planner refuses an ID found in that table or in the register.

| Group | Eligible map IDs |
|---|---|
| Research park | 28196791, 170097693, 299688727, 39277289, 117549202 |
| Columbia and Phillip area | 43325855, 43325860, 133938872, 133938873, 170098021, 69013092, 133940318 |
| Uptown and west side | 67691524, 148357967, 150152320, 216493262, 216493493, 228625828 |

This is `5 + 7 + 6 = 18`. They keep mapped height, base and position. WIW and Sandvine have storey-height conflicts, and 440 Phillip and 148357967 use equal floors. The builder must review those four before release.

The University's East Campus buildings, BlackBerry campus, Waterloo Corporate Campus, Sun Life and other landmark campuses keep their owners. A landmark item can still request this family as a base through `override`.

The present map does not contain Huron Business Park, Northfield Drive or the Weber Street North office area. A map query service refused the citywide office count during this research, so this spec gives no total for them. Create `tools/things/suburban-office-buildings/census.mjs` to:

1. store a dated extract of both cities' footprints, addresses and office or research businesses
2. join it to city business records without copying private contact details
3. apply section 1 and give every candidate one accepted, rejected or `needs-survey` result
4. list results separately for Huron Business Park and Waterloo's north end
5. report buildings outside loaded map cells as `waiting-for-map`

Huron and north-end buildings use observed form first. The audit must include 35 Trillium, 221 McIntyre and 222 McIntyre in Kitchener, plus 216 Bathurst and 564 Weber North in Waterloo. Inclusion in the audit does not mean acceptance. A warehouse with a small office may belong to another item.

## Art direction

The main shape is long, level and calm. The eye should first read the ribbons, then the entry, then the smaller differences between sides. Do not decorate every bay.

Use material-library glass, aluminum, precast concrete, brick, metal panel and roof membrane at real scale. Chosen base colours are aluminum `#A9AFB0`, dark panel `#3B4044`, precast `#C9C5BA`, brown brick `#765246` and frosted glass `#AFC2B8`. An observed facade replaces them. One building uses one main solid material and at most one accent.

Metal panels have 0.012 joints and folded edges. Brick courses continue around piers. Precast has shallow panel joints and water marks below roof drains. Frosted glass has an opaque backing with depth, not a flat green stripe. Clear glass reflects the current sky and reveals the real room behind it.

Wear follows water and use: light stains below shades, dirt on the lowest 0.30 of rear panels, scuffs by drive-in doors and clean glass at the main entry. Do not make a well-kept tech office look abandoned.

Review each type beside the approved brick house window, `bay`, from `art-reference-set`. Compare `glass-ribbon` with the innoTECH photographs. Company logos stay with the sign owner and are not exported here.

### Cost limits

These limits cover the office shell and facade for one bay across all its storeys. They exclude rooms, signs, services and cars, which use their owners' budgets. They are chosen because repeated panes and frames can share data. None has been measured. Before building the facade, Milestone 1 measures the old innoTECH and the three check 19 views, and records the result. If a limit proves wrong, change it here with that evidence, and never by removing visible parts.

| Detail | Triangles per bay | Worst-view bays | Total |
|---|---:|---:|---:|
| Full | 9,000 | 30 | 270,000 |
| Middle | 2,000 | 60 | 120,000 |
| Distant | 300 | 200 | 60,000 |
| All | | 290 | 450,000 |

Thirty bays covers all of innoTECH. Use at most 36 colour draw calls and 12 shadow draw calls for this view. Use no private texture images, so private texture memory is `290 × 0 = 0 MB`. The shared 20-layer material set uses 6.991040 MB as KTX2 with BC7 or ASTC 4 × 4. Limit this item's geometry buffers to 24 MB, chosen to hold old and new copies during a change. `walk.info()` gives total calls, triangles and object counts, not bytes or shadow calls. This item must report its own bytes, colour calls and shadow calls.

Distant versions keep window bands, roof steps, the set-back base, entry light and roof screens. If a reduction visibly differs, keep more detail.

## Milestones

```json
[
  {"title":"Ribbon office shell on innoTECH","goal":"Plan storeys and bays, and replace innoTECH with a glass-ribbon building that has real openings, shades, fins, a set-back base, plinth, fixed closed entry, replacement hooks, test stage and safe rollback."},
  {"title":"Entries, lobby space and tenant sign places","goal":"Add the layout and room hooks that give innoTECH working entries and a plain lobby, plus suite records, directory and sign places, light circuits and honest unknown-tenant states."},
  {"title":"Flex, laboratory, panel and masonry types","goal":"Deliver low flex buildings with service sides, plus panel-ribbon and masonry-ribbon offices from one to four storeys."},
  {"title":"Parking links and unsurveyed lot rows","goal":"Connect entries to mapped lots, preserve every surveyed row, plan missing rows inside mapped parking areas without overlaps, and rebuild the map pages with converted car numbers."},
  {"title":"Roofs, breakage and saved changes","goal":"Add roof screens and service zones, separate breakable parts, stable saves, and correct loading failure and late-result behaviour."},
  {"title":"Both cities, reduced detail and performance","goal":"Release the eighteen current buildings and a complete two-city census, with matching reduced detail and measured cost within the limits."}
]
```

## Acceptance checks

### Shared setup

These checks were worked out from code, map data and photographs. None has been run in the game. Milestone 1 supplies `node tools/things/suburban-office-buildings/check.mjs MILESTONE OUTPUT_DIR` and registers `suburban-office-buildings` with `registerCapture`. That adapter has only `prepare(params, seed)`, `ready(name)`, `target(name)`, `observe(tick)` and `dispose`. Pass test choices through `prepare`: building type, evidence sources, forced detail, stalled loads, timed changes and parts to break. A `suburbanOfficeQA` object on `walk`, present only with `?qa`, offers the same actions and a `report` for ordinary pages. An unknown choice throws.

Milestone 1 also supplies a flat test stage, because the harness has none. It is a level pad with no map buildings, centred at zero, used by checks 8 and 20. Each check uses only the parts its milestone has delivered.

Use Ralph, desktop Chrome, `?qa`, an empty save, seed 12345, a 960 × 540 image at scale 1 and Clear weather. Freeze people, cars, animation and exposure. D is `when: 2026-09-17T17:03:00-04:00`. N is `when: 2026-09-17T23:00:00-04:00`. The harness runs 60 ticks per second on its own clock, so 1 s is tick 60.

| Player view | East, south | Yaw | Pitch | Subject |
|---|---|---:|---:|---|
| A | −436.49, −849.90 | 0.4513 | 0.05 | innoTECH shaded side, 18 m from wall |
| B | −505.24, −858.54 | −1.1136 | 0.05 | innoTECH finned side and entry, 18 m from wall |
| C | 5.28, −811.90 | 1.9146 | 0.00 | Lakes Software, 14 m from wall |
| E | 258.04, −821.39 | 0.4483 | 0.08 | RIM 21, 18 m from wall |

In an ordinary page, for each player view await `walk.go` and require `true`, set `chase.distance` to 2.7 m, call `chase.place` with the same angles, then `walk.update(0, true)` and `walk.render()`. In a harness case, give the same numbers as `pose`.

Recording cameras do not follow the player's aim. The harness always gives them a 56° vertical field. They take an eye position and `[yaw, pitch]`, where a positive pitch looks down:

| Camera | Eye: east, height, south | Yaw, pitch | Aimed at |
|---|---|---|---|
| W | −495.0, 33.5, −806.0 | −0.4924, 0.1290 | innoTECH south and west walls |
| F1, F2, F3 | −453.1, then 55, 105 or 215, −884.1 | 0, 1.5708 | innoTECH roof from above |
| Lot | −395, 75, −985 | 2.5919, 0.5690 | innoTECH parking side |
| Flat front | 25, 14, 35 | 0.6202, 0.2721 | Test stage front |
| Flat rear | 25, 14, −35 | 2.5214, 0.2721 | Test stage rear |

Projected from map coordinates, W, Lot and both flat views hold the whole subject. F1 shows 26 × 46 m of roof, and F2 shows 79 × 141 m.

I checked the player positions against map footprints and mapped trees only. None is inside a building or within 10 m of a mapped tree. Ground, collision and clear sight still need the running game. If a pose is blocked, move it along its aim by the smallest clear 1 m step, record the new value and use it for every comparison.

Wait for `game`, `terrain`, `fonts`, `pose` and `suburban-office-buildings/ready`. Start the clock after those events. Unless stated otherwise, capture the player view at 0 s, W at 1 s and the player view again at 2 s.

1. **Milestone 1, normal player view.** At A and D, the shaded wall has `round(79.97 / 8.00) = 10` bays and `10 × 5 = 50` pane positions on each upper floor. Pane spacing is 1.599 m within 0.01 m. Two clear bands appear above the dark base. At A, frames, shades and glass have visible depth.

2. **Milestone 1, wide view.** At W and D, one side has shades and the adjoining short side has fins. The short wall has 5 bays of 7.946 m. The base is 0.60 m behind the upper wall. No ribbon has a gap or doubled frame at the shared corner. Total height is `5.404 + 4.323 + 4.323 + 0.90 = 14.95 m`.

3. **Milestone 1, storey and wall edges.** Run the planner on every row in the height and bay tables. Require the listed values. Four- and five-storey fixtures are accepted and rejected with `mid-rise-owner`. A 3.99 m wall is solid and a 4.00 m wall has three panes. WIW gives one storey and `storey-height-conflict`. Reverse the input order and require byte-identical plans.

4. **Milestone 2, normal player view.** At B, capture D and N. The Hagey side has a double door in a 2.00 m opening, a canopy and a real lobby behind the glass. B is 18 m away, too far to use the door. Start a second D run 1 m outside the published door point, facing it, and hold `KeyE` from tick 180 to tick 192. `exterior-door-family` opens the door, and the player can walk 2 m into the lobby. No painted entry remains and the address is still shown. At N the lobby is lit, while unknown suites stay dark.

5. **Milestone 2, wide tenant states.** At W, supply a confirmed fixture tenant at 1 s, an unknown tenant at 3 s and a vacant suite at 5 s. The tenancy and sign items are not built, so the fixture supplies the tenant record and a plain test sign. The first may use one top-corner band of at most 4.80 × 0.72 m. Unknown and vacant states show no old name. No sign crosses clear glass or comes within 0.30 m of a corner frame.

6. **Milestone 2, small entry.** Install a 6.82 m, two-storey fixture. Its ground floor is `(6.82 − 0.90) / 2 = 2.96 m`. Entry glass is `2.96 − 0.50 = 2.46 m`, and the canopy underside is also 2.46 m. The 2.284 m door opening fits. Test a lobby in a building 18 m deep and expect a depth of `18 / 3 = 6 m`, not 8 m.

7. **Milestone 3, normal player views.** At C and D, Lakes Software is one storey, with a 3.99 m floor-to-roof height and pale panels between tall glass. At E and D, a `panel-ribbon` RIM 21 has four storeys of 4.900, 3.920, 3.920 and 3.920 m. Adding the 0.90 m edge gives 17.56 m. Repeat E with `masonry-ribbon` and require 0.60 m corner piers.

8. **Milestone 3, wide flex view.** On the flat test stage, place a 32 × 25.6 m flex building centred at zero, with its front facing south. Capture the flat front and flat rear cameras. Its 819.2 m² area gives `round(819.2 / 410) = 2` units. The front has two office entries. The rear has two staff doors and, only after workshop evidence is supplied, two 3.048 × 2.438 m drive-in doors. If `exterior-door-family` still allows only 2.1336 m, these are fixed closed doors with no prompt, and the audit prints `drive-in-fixed`. Otherwise they open.

9. **Milestone 3, unit edges.** Test areas of 409.9, 614.9 and 615.0 m². Expect 1, 1 and 2 units when enough bays exist. A single inferred unit above 1,500 m² gives `unit-size-needs-survey`. A 3.99 m clear height refuses the taller drive-in door in the plan, while 4.00 m accepts it. A laboratory flag adds zones but no hazardous stock.

10. **Milestone 4, normal player route.** In an ordinary `?qa` page at D, place the player at the published Hagey entry. Set the player's `pace` to 1.4, because normal walking is 1.93 m/s. Steer along the published route to its first linked stall, advancing with `walk.step`. The route is continuous, at least 1.50 m wide outside marked crossings, and never enters a tree, wall or parked-car solid. Finish within 0.50 m of the published stall end. The expected game time is the reported route length divided by 1.4, plus or minus 1 s.

11. **Milestone 4, wide lot view.** Capture the Lot camera from pages built before and after the new rows. All mapped rows remain. Rows have no IDs, so compare lot number, position, angle and count, and require every old row to be unchanged. Every old parked car and marking keeps its position, and any new number appears in the conversion list. The audit covers the 20 rows whose first divider is within 80 m of innoTECH. It prints an `n` total of `80 + 24 + 198 = 302` for lots 133946119, 133946121 and 270412007, and `120 + 24 + 319 = 463` planned stalls. It labels both as shared nearby supply.

12. **Milestone 4, row edges.** A 41.59 m row has 15 stalls and no island. A 41.60 m row has 16 positions, made of 15 stalls and one island. A depth of 11.49 m gives no row, 11.50 m gives one and 17.00 m gives two. A mapped area with any surveyed row receives zero generated rows. A site without a parking area creates no paving.

13. **Milestone 5, normal player damage view.** At A and D, break the centre pane on the second storey at 2 s. Its mass is 95.7 kg within 0.5 kg. Its frame, neighbours and room remain. Break the shade bay above it at 4 s. Exactly one 96.0 kg shade bay detaches. The harness cannot reload a page, so repeat both breaks in an ordinary `?qa` page through `suburbanOfficeQA`. Wait for the save to finish, reload in the same browser profile and return to A. Both changes remain, with no duplicate loose part. Test fixtures do not return.

14. **Milestone 5, wide roof view.** At F2, innoTECH shows three whole round roof screens. F1 is too low to show all three, so use it for the roof cap, membrane and screen edge. W shows the screens from the side. Each is 17.0 m across within 2.55 m, the 15 percent source tolerance, and clears the roof edge by at least 3.00 m. Run without `commercial-building-services`, which is not built. The screens remain and no substitute machine appears. A roof whose rectangular screen would be 3.99 m wide has no screen.

15. **Milestone 5, late and failed loads.** At A, stall both load attempts. Require one `failed` event at tick 1080, or 18.0 s, within 6 ticks. The old facade, painted entry and collision are still present, and so is the old skyline range when seen from beyond 485 m. In a second run, request type P at 1 s, cancel at 2 s, request type G at 3 s and deliver P at 4 s. Only G may appear. An old override revision returns `stale`.

16. **Milestone 6, normal player views and existing buildings.** Capture A, B, C and E at D and N. Then visit the entry of every one of the eighteen adopted IDs. No old wall, painted entry, old skyline model or duplicate collision remains. Walk more than 485 m away and return to one of them, and require the same result after its page reloads. The seven owned buildings and OpenText Building 2 match their before images within 2 of 255 in every channel.

17. **Milestone 6, wide city coverage.** Run the census twice with input order reversed. Results are byte-identical and every candidate has one result. The current-map section prints `26 − 7 − 1 = 18`, and 150152312 names `uptown-king-street-frontages` as its owner. Huron Business Park and Waterloo's north end each have a separate list and the five named audit addresses have a reason. If a district is absent from the map, report `waiting-for-map`, not complete in play.

18. **Milestone 6, reduced detail.** At A, B, W, F1, F2 and F3, at D and N, compare forced full detail with every accepted reduction. No channel of any pixel may differ by more than 2 of 255. Require fewer triangles in at least F2 or F3. Inject an error of 3 and require the comparison to fail. Repeat W with one missing pane so reduced detail also shows damage.

19. **Milestone 6, performance.** Use an ordinary `?qa` page, because the harness clock is not real time. At A and at the W and F3 cameras, set through `suburbanOfficeQA`, warm five frames, then record 20 pairs with this item off and on. Off shows the old buildings. Time `walk.render()` and a one-pixel read at (480, 270) with `performance.now`. Sort the increases. Rank 10 is at most 2 ms and rank 19 at most 4 ms. Read `walk.info()` immediately after render as a cross-check on total triangles. The item's own `report` figures stay within 450,000 triangles, 36 colour calls, 12 shadow calls, 0 MB of private textures and 24 MB of geometry.

20. **Milestone 6, worst-count stress.** On the flat test stage, install 30 full, 60 middle and 200 distant bays. Require `270,000 + 120,000 + 60,000 = 450,000` triangles or fewer. Load and remove the set 10 times. After the last removal, no office part, listener, light, room or solid remains, and the item's reported geometry bytes return within 1 MB of their starting value. The geometry count in `walk.info()` also returns to its starting value.

## Out of scope

- BlackBerry, Waterloo Corporate Campus, Sun Life, CIGI, Marsland Centre, insurance head offices and University East Campus buildings belong to their landmark items.
- Offices of five or more storeys belong to `mid-rise-office-buildings`.
- Roll-up-door industrial rows without mainly office use belong to `light-industrial-units`. Warehouses and factories belong to `warehouses-and-plants`.
- Medical rooms, patient services and drop-off loops belong to `medical-office-buildings`.
- Desks, meeting rooms, laboratories and final lobby furniture belong to `office-interiors-generator` and its furniture providers.
- Tenant identity and hours belong to `commercial-unit-tenancy`. Sign faces belong to `business-signage-family`, and freestanding signs to `pylon-and-monument-signs`.
- Final stalls, paint, curbs, lights, cars and prices belong to parking items. Planting belongs to landscape items.
- Roof units, exhaust fans, docks, meters and transformers belong to `commercial-building-services`.
- Worker schedules, deliveries, break-ins and company gameplay belong to their own systems.
