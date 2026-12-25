# Glass condo and rental towers on podiums

## Summary

This item gives Waterloo and Kitchener their glass towers. Each building has a real podium, one or more point towers standing on it, window walls with vision glass and opaque spandrel panels, glass balcony guards, a visible stepback where the real building has one, and a paved amenity terrace on the podium roof. In Waterloo it rebuilds 18 mapped buildings of 13 to 25 storeys, including Icon, Society 145 and 203 Albert, without changing their measured outlines or heights. In Kitchener it produces 25 built towers of 15 to 45 storeys from the city's outline data, ready to be placed when Kitchener enters the game. City tall building rules shape a building only where its real massing is unknown. Every storey, pane, guard and terrace edge is a separate addressable part for later items to use.

## References

Every web source below was read in the week ending 24 December 2026.

* [City of Waterloo Zoning By-law 2018-050](https://media-002-ca.cdn.govstack.com/waterloo-013-ca/media/ybpnbhdm/zoning-bylaw.pdf), consolidated 23 March 2026. Tables 7P, 8D and 8I set the 81 m and 25-storey high-density limit, a 40 m maximum horizontal tower dimension, a 1,000 m² maximum tower footprint, a 3 m tower stepback including balconies, 22 m between towers on a lot and 11 m to an interior lot line. Table 7S sets 35 m and 800 m² for Northdale's RN-12 zone. Take the limits for inferred massing.
* [Waterloo Built Form Review Study](https://www.waterloo.ca/media/iipp44nq/city-of-waterloo-built-form-review-report.pdf), SvN, October 2023. It describes high buildings as typically 13 to 25 storeys and 40 to 81 m. It recommends, but does not enact, two- to six-storey podiums. Take the podium range.
* [Northdale urban design and built form guidelines](https://www.waterloo.ca/media/i0vhabzf/2012-urban-design-and-built-form-guidelines.pdf), June 2012. It shows the rules behind most existing Northdale towers: a 35 m maximum length, an 800 m² plate and a 3 m stepback. The current by-law governs new inference.
* [City of Kitchener Zoning By-law 2019-051, Section 6](https://app2.kitchener.ca/appdocs/Zonebylaw2019/PublishedCurrentText/SECTION%206%20-%20Strategic%20Growth%20Area%20(SGA)%20Zones//Section%206.pdf), amended to 2 March 2026. Table 6-5 sets a three- to six-storey base, a 4.5 m street-line ground floor and tower length, plate and separation limits by storey count. Take the table under Behaviour and numbers.
* [Kitchener Urban Design Manual, Tall Buildings](https://www.kitchener.ca/media/rx2ffxvm/dsd_plan_urban_design_manual.pdf), undated copy. It defines a compact tower as under 850 m², a point tower as length divided by width under 1.6, and physical separation as height times length divided by 200. It asks for a 3 m stepback on street elevations.
* [864–872 King Street West design brief](https://app2.kitchener.ca/AppDocs/OpenData/AMANDADataSets/723432_Urban%20Design%20Brief.pdf), June 2024. It shows a 44-storey tower with an 856 m² plate on a six-storey podium, projecting balconies, opaque-coated spandrel panels, black window frames, clear anodised balcony dividers and an amenity terrace on the podium roof. Take the materials.
* [50 Borden Avenue South design brief](https://app2.kitchener.ca/AppDocs/OpenData/AMANDADataSets/680772_Urban%20Design%20Brief.pdf), undated copy. It proposes two towers with plates of about 756 m². Take the plate size only, since the towers are not built.
* [Ontario SB-13, Glass in Guards](https://www.ontario.ca/document/2024-building-code-compendium/sb-13-glass-guards), 2024 Building Code Compendium. It requires heat-strengthened laminated glass at or beyond the floor edge, and laminated glass must not dislodge when it fails. Take the guard failure behaviour.
* [Guard height summary](https://tyconrailings.ca/ontario-building-code-railing-height/), undated. This secondary source gives a 1,070 mm guard for drops above 1,800 mm and a 100 mm opening limit.
* [Tallest buildings in Waterloo Region](https://en.wikipedia.org/wiki/List_of_tallest_buildings_in_the_Waterloo_Regional_Municipality), edited 30 October 2026. Use it as secondary height evidence for Kitchener, since the city outlines carry no height.
* [Kitchener Building_Outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0), last edited 8 December 2026. It supplies the outline, storey count, year, status and unit count of every Kitchener tower.
* [Union Towers database page](https://urbantoronto.ca/database/projects/station-park-union-towers-kitchener.51416), undated. It gives 28 and 18 storeys at 93.60 and 63.35 m. It shows that one city outline can hold two different towers.
* [Station Park article](https://urbantoronto.ca/news/2023/09/50-storey-station-park-tower-part-kitcheners-emerging-transit-hub.53891), September 2023. It reports three above-ground parking levels. Take parking behind podium walls.
* The game's [campus map](../../public/assets/campus.json), dated 13 December 2026, supplies outlines, base elevations, levels, podiums and tower parts for Waterloo. The current drawing is in [city-skin](../../src/city-skin.ts), [city-facades](../../src/city-facades.ts) and [city-skyline](../../src/city-skyline.ts).

## Player experience

From the sidewalk the player first meets the podium. It has a tall ground floor with shops, a lobby and a garage door, and its upper storeys keep to the street wall. The tower rises behind or above that edge. Looking up, the player sees floors of narrow glazed modules, a darker opaque band at every slab, thin mullions and rows of glass-fronted balconies. The camera can see into a lit unit through the vision glass, but never through the spandrel.

From two blocks away the player can still see the balconies, count the storeys and see where the podium ends. From the fast-travel flight the podium roof shows paving, planters, a guard set back from the edge and a door from the tower. A mechanical penthouse closes the top.

A player who hits a guard with a bat sees the pane craze and stay in its frame. A player on a terrace cannot walk through an intact or crazed guard. If the guard is destroyed, the gap is real and the player can go over the edge.

A good version has depth. Mullions, slab edges, balconies and guards cast separate shadows, and the podium is visibly a different part from the tower. A bad version is a blue box with a window picture on it, a tower that floats above its podium, balconies with no floor, spandrels that glow at night, a building that changes shape as the player approaches, or a 3 m stepback forced onto a real tower that has none.

This item adds no button prompt, score or graded action.

## Behaviour and numbers

### Which buildings qualify

Apply these rules in order and stop at the first match.

1. A record owned by a named landmark item goes to that item.
2. A record whose status is approved, proposed or under construction is not drawn. Kitchener records must have status `ACTIVE`.
3. A residential or mixed-use building built in 2000 or later with 15 or more storeys qualifies. The year 2000 is chosen because window walls and glass guards dominate local towers after it.
4. A building of 13 or 14 storeys built in 2000 or later qualifies only when it is listed under Coverage. This is chosen because `mid-rise-apartments` stops at 12.
5. Every other record stays with its present owner and appears in the audit with a reason.

The storey count includes the podium. Never clip a real building at 25 storeys. The Waterloo limit describes a zone, and Kitchener has mapped towers of 31, 36, 39 and 45 storeys.

### Which source decides the massing

Use this order for each field separately: owner measurement or permit drawing, mapped `podium` and `parts`, city outline and storey count, dated secondary height, then the inference rules here. Record the winning source and every disagreement. A lower source never moves a higher one.

Measured outlines never move to satisfy a by-law. Measured from the midpoint of each tower edge to the nearest podium edge, Icon's tower walls stand 0.06 to 0.36 m back on three sides and 9.82 to 9.91 m on the fourth. Society 145 has 0 m on three sides and 6.06 or 7.23 m on the fourth. 203 Albert has 0.43, 0.59, 2.92 and 8.99 m, but its edges are not parallel to the podium, so the smallest distances along those edges are 0.19, 0.19, 0.80 and 1.25 m. All of these stay as mapped, and the audit reports them without an error.

### Measured Waterloo towers

These values were computed from the campus map with a Node script. Heights are above the record's base elevation.

| Value | Icon | Society 145 | 203 Albert |
|---|---:|---:|---:|
| Map ID | 553423731 | 957225261 | 1086329663 |
| Base elevation, m | 8.19 | 9.28 | 9.89 |
| Podium storeys and top, m | 6, 19.65 | 6, 19.98 | 4, 14.82 |
| Tower plates, m | 33.5 × 22.6 and 31.5 × 22.7 | 28.8 × 23.6 and 29.9 × 26.0 | 24.9 × 21.7 |
| Tower plate areas, m² | 757 and 715 | 680 and 777 | 539 |
| Storeys above podium | 19 and 19 | 14 and 17 | 21 |
| Roof height, m | 76.92 and 76.92 | 61.94 and 70.97 | 77.79 |
| Tower storey height, m | 3.0142 | 2.9971 and 2.9994 | 2.9986 |
| Distance between towers, m | 82.86 | 56.36 | one tower |

Tower storey height is roof height minus podium top, divided by storeys above the podium. For 203 Albert this is (77.79 − 14.82) / 21 = 2.9986 m. The secondary list gives 88.4 m and 24 storeys for 203 Albert and 79.6 m for Icon. Keep the map values and report both conflicts. The permit report cited in [city-landmarks](../../tools/city-landmarks.mjs) supports 25 storeys at 203 Albert.

A mapped building without a podium record comes straight to the ground. Do not invent a podium for it. Its first storey takes the height of its existing bespoke ground floor, or 4.50 m if it has none, and the remaining height is divided equally among the other storeys.

### Inferred massing

Use this only where a tower plate or podium is unknown. That currently means every Kitchener record.

1. The outline is the podium outline. Let `n` be the storey count.
2. The base has 6 storeys when `n` is 19 or more and 4 storeys when `n` is 13 to 18. Both lie inside Kitchener's three- to six-storey limit.
3. The ground storey is 4.50 m, from the Kitchener by-law. Other base storeys are 3.00 m, from the shell generator's apartment default. The base is therefore 4.50 + 5 × 3.00 = 19.50 m or 4.50 + 3 × 3.00 = 13.50 m. Both fit Waterloo's 10.5 to 21 m range.
4. Take the outline's minimum rotated rectangle. Inset it 3.00 m on every side. This applies the street stepback on every face, since the street face is not always known.
5. Let `w` be the shorter inset side, limited to 29.155 m. Let `l` be the smallest of the longer inset side, 1.6 × `w` and 850 / `w`. The 850 m² target is Kitchener's compact tower limit and 1.6 is its point tower limit.
6. Place the tower rectangle centred on the primary street edge's length, with its street face 3.00 m behind that edge. Without a known street edge, centre it in the inset rectangle. Test the whole tower edge against the outline. If it does not fit, search the inset rectangle on a 0.5 m grid and take the nearest fitting position. If none fits, shrink both sides by 5 percent of their original length and search again, down to 70 percent. Report the record if 70 percent does not fit.
7. Tower storeys are 3.00 m unless a dated overall height `H` exists. With `H`, allow 5.00 m for the penthouse and use `(H − 5.00 − base height) / (n − base storeys)`. Accept 2.80 to 3.50 m. Outside that range use 3.00 m and report the conflict. The range is chosen to admit ordinary concrete residential storeys.

At `w` = 15.811 m the plate is 15.811 × 25.30 = 400 m². At `w` = 23.049 m both length limits are 36.88 m, the longest possible inferred tower. At `w` = 29.155 m the plate is a square of 850 m². An inferred tower therefore satisfies every plate and length limit below except Northdale's 35 m and 800 m². In Northdale replace 850 with 800 and cap `l` at 35 m. If `w` is under 15.811 m, reject the inference and request evidence. An outline longer than three times its width is a slab. Give a slab no podium and use the outline as its plate. Three is chosen to separate the mapped slabs, at 3.43 and 3.50, from the next longest outline, at 2.52.

| Zone and storeys | Longest tower side | Largest plate | Separation |
|---|---:|---:|---:|
| Waterloo high density, up to 25 | 40 m | 1,000 m² | 22 m between towers, 11 m to interior lot line |
| Waterloo Northdale RN-12 | 35 m | 800 m² | 22 m between towers, 11 m to interior lot line |
| Kitchener 13–18 | 54 m | 1,200 m² | 9 m physical separation |
| Kitchener 19–36 | 48 m | 1,000 m² | 12 m physical separation |
| Kitchener 37 and above | 42 m | 900 m² | 15 m physical separation |

Balconies do not count toward Waterloo's horizontal tower dimension. They do count toward its stepback and separation. An inferred Waterloo tower with projecting balconies on a street face therefore stands 3.00 + 1.50 = 4.50 m back on that face.

When one outline is known to contain two towers, share one base and place the towers at opposite ends of the inset rectangle's long axis. Limit each tower's side along that axis to half of the axis length minus 22 m. Union Towers has a 92.2 × 45.9 m outline box. The long axis is 86.2 m, so the side limit is (86.2 − 22) / 2 = 32.1 m. The width limit gives 29.155 m squares, leaving 86.2 − 2 × 29.155 = 27.89 m between them. The two towers share the six-storey base that the taller one requires. Their listed heights of 93.60 and 63.35 m then give tower storeys of (93.60 − 24.50) / 22 = 3.141 m and (63.35 − 24.50) / 12 = 3.238 m. Assign 28 storeys to the western tower and 18 to the eastern one until a dated site plan shows otherwise. Label the assignment as inferred.

Two examples fix the arithmetic. 900 King Street West has 24 storeys and a 54.0 × 33.3 m box. Its inset is 48.0 × 27.3 m, `w` is 27.3 m and `l` is 850 / 27.3 = 31.136 m. The list height is 79.7 m, so tower storeys are (79.7 − 5.0 − 19.5) / 18 = 3.0667 m and the roof is 74.70 m. A 15-storey tower without a height has a roof at 13.50 + 11 × 3.00 = 46.50 m. A 45-storey tower without a height has a roof at 19.50 + 39 × 3.00 = 136.50 m.

### Window wall

Use residential-window-family type 9 for every tower face, except where a retained bespoke style is named under Art direction. The module is 1.50 m wide. For a face of length `e`, the module count is `floor((e − 0.40) / 1.50)`. Centre the run and fill the ends with solid corner panels. Each corner panel is at least 0.20 m and less than 0.95 m wide. A face shorter than 1.90 m gets no module and is one solid panel.

Above each finished floor there is a 0.10 m curb, a 0.40 m opaque band, 1.30 m of vision glass and a 0.60 m upper light. The module is 2.30 m high. The remaining height, including the curb, is the insulated slab bypass, at storey height minus 2.30 m. It is 0.50 m at a 2.80 m storey, 0.70 m at 3.00 m and 1.20 m at 3.50 m. It always covers the 0.18 m slab. Every second module has the family's 15° outward awning in the upper light, starting with the second module from the left when seen outside. The others are fixed. The alternation is chosen.

Student towers use a punched bay: one 1.50 m type 9 module and a solid pier. The pitch rounds the main upper-floor bay in the current façade code: 2.20 m for `hub` and `myrez`, 2.50 m for `phillip`, 3.00 m for `suites`, 3.30 m for `lester` and 3.50 m for the `midrise` record at 131 University. The pier is the pitch minus 1.50 m, so it is 0.70 m at the hub towers and 2.00 m at 131 University. The pitches and piers are chosen. Count bays as `floor((e − 0.40) / pitch)` and use the same storey layers.

These counts follow from the measured edges.

| Building | Modules per typical floor | Total tower modules |
|---|---:|---:|
| Icon | 72 and 68 | 19 × 72 + 19 × 68 = 2,660 |
| Society 145 | 66 and 72 | 14 × 66 + 17 × 72 = 2,148 |
| 203 Albert | 60 | 21 × 60 = 1,260 |

### Balconies and guards

Use mapped or photographed balcony positions first. The tower faces of Icon and Society 145 have no balconies in the current game, so they stay without them until dated evidence shows otherwise. Icon's podium does have them: `iconFront` draws four rows of white slabs, 1.389 m deep, where each tower meets the Phillip Street front. Keep those rows.

203 Albert is drawn by `albertElevation`, which gives every tower face one continuous balcony per floor, or 4 × 21 = 84 slabs. On the 24.9 m faces the slab spans 89.3 percent of the face, about 22.2 m, and is 1.337 m deep. On the 21.7 m faces it spans 29.9 percent, about 6.5 m, and is 1.122 m deep. Keep one slab per face per floor and those depths, and move the ends to module lines. Each long face gets a centred 14-module slab, 21.0 m long, split by two dividers into dwelling balconies of 5, 4 and 5 modules, or 7.5, 6.0 and 7.5 m. Each short face gets one centred 4-module balcony, 6.0 m long. The division between dwellings is chosen. The tower therefore has 84 slabs and (3 + 3 + 1 + 1) × 21 = 168 dwelling balconies. Its podium balconies, 1.36 m deep on podium edges 3 and 7 and 1.051 m deep on the other edges longer than 11 m except edge 4, keep their present spans and are counted separately.

131 University, 1173519103, the `hub` towers and the `suites` towers keep the balcony centres, widths and depths they have now. The `phillip` towers, 181 Lester and 203 Lester have none now and get none.

For other window wall towers, divide each face into `floor(modules / 5)` dwelling bays and distribute leftover modules from the centre outward. Give each bay one balcony two modules wide, or 3.00 m, centred in the bay and projecting 1.50 m. These dimensions are chosen to fit a chair and a clear door swing. A face with fewer than five modules gets none. Omit a balcony if it would cross a retained street opening or come within 2.82 m of the ground.

Each balcony has a 0.18 m concrete slab with a 0.02 m drip groove 0.05 m behind its front edge, and a finished surface 0.02 m below the interior floor. Behind it, a patio slider from exterior-door-family replaces one module and part of the next. The door family's `patio` stock accepts only a frame 1.80975 m wide and 2.0193 m high, within 0.001 m, so cut exactly that opening, centred on the shared mullion, and close the rest with solid panel. A neighbour divider is 1.80 m high, 0.04 m thick and made of frosted laminated glass in an anodised frame. The height is chosen.

The guard is 1.07 m high above the finished surface. Its laminated glass is 0.012 m thick, chosen as two 6 mm plies. Set the glass face 0.06 m inside the slab edge, hold it in a 0.10 m high bottom shoe on resilient pads and cap it with a 0.05 × 0.03 m rail. Panels are at most 1.50 m wide with a 0.02 m gap. No gap anywhere may pass a 0.10 m sphere.
### Podium, terrace and roof

Keep the mapped podium outline and every bespoke ground floor, tenant, door and sign. New podiums need one lobby door, a street-facing retail run and, when the building has parking, one overhead garage door on the least important frontage. Use a 4.50 m retail storey, storefront-kit for shops and residential-window-family for dwellings. Above-ground parking levels use opaque panels with louvres. Never show empty apartments behind parking windows.

The qualifying roof is the union of all 4.0 m squares, aligned with the tower, that fit between the podium outline and the tower outline. Four metres is chosen to leave a 1.5 m route beside seating. Use its largest connected part, and build no terrace if that part is under 60 m². The terrace area is 60 percent of that part, limited to 60 to 600 m², so 60, 300 and 1,000 m² yield 60, 180 and 600 m². At 203 Albert a 0.1 m grid script found about 372 m² of free roof and 268 m² that qualifies, so its terrace is about 161 m². Start at the tower's terrace door and grow the area along the free edge with the longest summer sun, computed for 21 June from 10:00 to 16:00. The rest stays roof membrane from roof-kit.

The terrace has 0.60 × 0.60 × 0.05 m pavers, a 1.07 m glass guard 0.30 m inside the podium parapet and planters 0.60 m high and 0.80 m wide. Planters cover 12 percent of the terrace and stay at least 1.20 m from the guard so nobody can use them as a step. All of these values are chosen. At 203 Albert the new guard replaces the 1.026 m glass panes that `albertElevation` already draws on the podium roof edge, so there is one guard. One 1.00 m wide glazed door from the tower opens onto the paving. The finished paving is flush with the door sill within 0.013 m, chosen for wheelchair access. If the mapped floor level makes this impossible, use a ramp no steeper than 1:12.

The main roof has the roof-kit parapet and a mechanical penthouse. For the mapped Waterloo towers, keep the plan size and height of the box that `roofPlant` draws now, so the silhouette does not change. For inferred towers, inset the penthouse 3.0 m from the tower edge and make it 5.0 m high. Both are chosen. Clad it in louvred panel and add no invented sign or antenna.

Besides its 14-storey tower part, 203 Lester has a one-storey `office` part to 15.152 m and a one-storey `plant` part to 12.979 m on its podium. Keep both as they are, and do not count them as towers.

### Dwellings and hooks for occupancy

If a dated unit count exists, spread it across residential storeys by floor area and place the remainders from the lowest tower floor up. Otherwise plan one dwelling per 75 m² of gross plate, a chosen value, rounded to the nearest whole number with a minimum of two. An 850 m² plate gives 11 and a 400 m² plate gives 5. These are façade bays and occupancy slots, not room layouts.

## States and edge cases

A building moves through `planned`, `staged`, `ready`, `active` and `released`. The old drawing remains visible until the new shell, finishes, windows, guards, roof, collision and skyline range are all ready. One commit then swaps all of them. If any part fails, the building returns to its last complete version. There is never a frame with two towers or no tower. Milestones 1 and 2 show the new tower only in a private preview, and milestone 3 delivers the swap.

* `setup` must not throw or wait for a file, because a throw there stops every feature and the map. Load assets after setup, and turn every load error into a `failed` event. A throw from `update` releases this item and every feature that requires it.
* If the player leaves before staging ends, abort through the supplied signal. Discard a result from an earlier generation and release its handles.
* If a file is missing or corrupt, keep the current building, emit one `failed` event with the part name and retry on the next page entry. Retry at most three times per session, a chosen limit.
* If a finish fails, use the palette's last valid finish. A tower may not appear in an error colour.
* If new map data moves an outline, rebuild under a new revision. Keep damage only for parts whose stable ID and dimensions both still match, and report the rest.

A guard pane has three states. `intact` is clear and solid. `cracked` is crazed laminated glass at 0.55 opacity, chosen to remain readable against the sky, and it stays solid. `missing` has no pane and no collision. Damage-model gives a laminated part 100 points and ignores further hits once they reach 0, so one part cannot hold both failures. Register two laminated parts for each guard, a `pane` and an `interlayer`, both `removable`. Bind the guard's collision shape to the pane first. When the pane breaks, the guard is `cracked`. In this item's next update, bind the same shape to the interlayer, because damage-model refuses registration while it is delivering events. When the interlayer breaks, or the bottom shoe is lost, the guard is `missing`, its collision is removed and one released-panel record is sent out. The first hit therefore always leaves the glass in place, however strong it is. One tool hit breaks one part, since a dose of 50 removes floor(50 × 5 / 2) = 125 points. After both parts are repaired, bind the shape to the pane again. Register only guards that are damaged or within 30 m of the player, a chosen distance. Window panes follow the window family's states.

Nobody can walk up to a terrace or balcony today. No stair or elevator reaches them, `Physics.height` gives no floor there, and `shells` in physics puts a wall on the block outline up to 1.7 m above the full tower height. This item replaces those walls with the podium and tower faces and supplies floors from the shell's walkable polygons. Until building-elevators supplies a route, checks place the player there through the test control.

A person stops at an intact or cracked guard and the guard does not move. A thrown prop bounces according to its material while the pane receives the impulse. Physics stops or deflects a vehicle at a podium column while the column receives damage. The core and columns always stay standing until building-destruction-layers takes ownership. Breakage-and-debris owns any contact between a falling pane and a person.

Intact glass passes sight but blocks bodies and projectiles. Spandrels, slabs and privacy dividers block both bodies and sight, except that the frosted divider passes light. A missing pane passes all three.

At night only vision glass may transmit unit light. Until window-light-at-night exists, keep the current building light state without making every unit bright. Rain wets slabs, terrace paving and glass through environment-state. Snow collects on terraces, slab tops and planters, but not on vertical glass. The awnings close in rain or when wind reaches 10 m/s, a chosen limit. Planters follow the season service and show bare stems and soil in winter.

Damage-model saves guard damage by part ID, and the window family saves awning positions. This item saves no second copy. Selected detail, staging state and generated geometry do not persist. A reload rebuilds the plan and reads both owners before the first visible publication.

## Interfaces

### What this item provides

Put the runtime service in `src/things/podium-condo-towers/`, offline tools in `tools/things/podium-condo-towers/` and exports in `public/assets/things/podium-condo-towers/`. Register the service as `podium-condo-towers` with the feature host.

* `planTower(record, evidence)` returns a deterministic plan with source, confidence, podium, plates, storeys, module runs, balconies, terraces, dwelling bays and conflicts. It performs no loading.
* `stageTower(plan, state, signal)` returns one ticket with `ready`, `publish`, `rollback`, `snapshot` and `dispose`, the names the shell generator uses.
* `tower(id)` returns the active revision and stable part ranges.
* `dwellings(id)` returns dwelling slot ID, floor, polygon, window IDs, balcony ID and confidence. `purpose-built-student-towers`, building-occupancy-registry, window-light-at-night and window-life use it.
* `podiumUnits(id)` returns shop, lobby, amenity and garage frontages with their floor levels. The student tower item uses these.
* `terraces(id)` returns polygons, floor height, door, clear routes, planter areas and guard IDs. Apartment-amenity-spaces and balconies-and-balcony-life place objects there.
* `applyTowerState(id, revision, patch)` passes a guard change to damage-model or an awning change to the window family, idempotently. A stale revision returns a named conflict, and an unknown patch kind or part ID returns a named error.
* `onTower(listener)` returns an unsubscribe function and delivers `staged`, `ready`, `changed`, `failed` and `released`. Deliver them from a queue in `update`, after publication, and catch each listener's error separately, so a slow or broken listener cannot delay a swap.
* A capture adapter with test controls: `placePlayer(partId, offset)`, `hit(partId, dose)`, `failAsset(name)`, `holdAsset(name)` and `lightSlots(ids)`. They work only on localhost with `?qa`.

Part IDs use building ID, structure, storey, face, module and part name. Reversing input ring order must not change them.

`purpose-built-student-towers` may set a style, bedroom bay pattern, lobby and occupancy for a plan. It may not change measured plates or height.

### What this item uses

The shell generator, facade palettes and window family are declared dependencies and are not in the code yet, so they must be built first. Roof-kit, storefront-kit, breakage-and-debris, building-destruction-layers, building-occupancy-registry, window-light-at-night and window-life are not in the code either. The other services named here exist today.

* building-shell-generator supplies `planShell`, `stageShell`, `shell`, `applyShellState` and `onShell`. This item gives it stacked plates, slab edges, balcony supports, core voids and terrace openings. The shell owns structural solids. Its spec makes the adopting family, which is this item, suppress the old drawing, skyline range and wall barriers together at publication and restore all three on rollback.
* facade-material-palettes supplies `openFacades`, `resolveFacade` and `bindFacade`. A bespoke or dated finish wins over its weighted palette.
* residential-window-family supplies `planWindow`, `stageWindow`, `windowState`, `operate`, `applyWindow`, `onWindow` and `paneSurfaces` for type 9 and podium windows.
* exterior-door-family supplies `ExteriorDoors.bind`, `read`, `parts`, `sweep`, `aperture`, `subscribe`, `request`, `apply` and `audit` for patio, lobby, terrace and garage doors.
* roof-kit supplies `planRoof`, `stageRoof` and `roofSurface`. Storefront-kit supplies `StorefrontKit.bind`, `frontage` and `mounts`.
* level-of-detail supplies `registerPart`, `registerOpening`, `visibleRooms`, `prepareViews`, `select` and `selection`. `visibleRooms(view)` returns floor numbers across every registered opening, not for one building, so match them to this item's own openings.
* damage-model supplies `registerPart`, `bindOwner`, its hit and repair commands and its events. Hit serials must be sequential and each command must carry the part's current revision.
* physics-and-ragdoll supplies the contacts, environment-state the rain, snow and wind, and seasonal-phenology the planting state.
* capture-harness supplies `registerCapture`, and performance-budget supplies `registerCost`.

The feature host's `ctx.get` works only for an ID listed in `requires`, and a missing required ID stops the host. Do not list roof-kit, storefront-kit or breakage-and-debris until they are installed. Until then, use the existing roof and shop drawing, remove a released guard panel at once and write its record to a list that the test adapter reads. If the shell generator or window family is not installed, this item cannot publish and the current building stays.

### Existing code

Keep `CityPart`, `podium`, `parts`, `stores`, `ground` and `retail` in [city-data](../../src/city-data.ts). Keep [city-icon](../../src/city-icon.ts), its courtyard and signs, the [Albert Street plan](../../src/city-albert-plan.ts), the [Albert tower ground floors](../../src/city-albert-towers.ts), and Icon's food and service tenants. Their mounts move to stable shell anchors at the same positions.

Replace the generic upper façade that `build` and `volume` in city-skin draw for adopted records. For those records, stop calling these functions:

* `highrise`, `phillip`, `apartments` and `balconies` in city-facades;
* the upper storeys of `albertElevation`, which draws 131 University, 203 Albert and 1173519103;
* the upper storeys of `iconFront` for Icon, and of `aboveShops` in [city-store-walls](../../src/city-store-walls.ts) for Blair and Elora;
* `roofEdge` and `roofPlant` in city-skin.

Keep `storeLevel`, `squareSupports` and `depotColumns`, which serve the ground floors. Keep 203 Albert's red ribs, belts and portal on podium edge 3 and its brown podium edge 4, and 131 University's orange band at its fourth upper storey and its undercroft columns. Delete none of these functions, since unadopted buildings still use them.

Three existing classes need a new hook each, delivered by milestone 3:

* `CitySkyline` in [city-skyline](../../src/city-skyline.ts) keeps its ranges private in one shared mesh and hides one only while its building is in `Architecture.live`. Add a call that suppresses and restores one building's range, and draw this item's qualified reduced version in its place.
* `Architecture` in [buildings](../../src/buildings.ts) builds near detail within 114 m and models to 440 m. Add an adopted set that skips the old drawing but keeps the building's entry in `live`, because the audio system reads `live` for its sound geometry.
* `Physics` in [physics](../../src/physics.ts) needs calls that replace and restore one building's wall barriers and add its walkable floors. Perception builds its sight geometry from these bounds, so mark glass as passing sight.

The data tools `city-landmarks.mjs`, `city-passages.mjs`, `city-phillip.mjs` and `city-linden.mjs` continue to write the same fields. Keep the tower part, unsupported tower, Icon entrance, covered route and skyline assertions in [city tests](../../tests/city.test.mjs), and keep the `albert-*` tests. Point their geometry reads to `tower(id)` only for adopted records. No old saved state needs migrating.

Building-classification lists all 18 accepted Waterloo towers as two-storey apartments, an inferred value. The campus map's storey counts decide, and the accepted list comes from that map. If a landmark item also claims an ID, this item stages nothing.

## Coverage

Parsing the campus map on 24 December 2026 printed 2,391 blocks and 20 records with 15 or more levels. This item accepts 13 of them.

* Podium towers: 553423731 Icon, 957225261 Society 145, 1086329663 at 203 Albert and 204016365 at 203 Lester. Count: 4.
* Towers mapped to the ground: 675914969 at 131 University, 693974816, 693974817 and 693974818 in the hub group, 718222610 Fergus, 760268547 Hespeler, 466403500 Blair, 1061535234 Elora and 421343149 at 181 Lester. Count: 9.
* Accepted 13- and 14-storey siblings: 741764664, 741764665, 1173519103, 693974820 and 693974821. Count: 5. The first three have podium records.

The Waterloo total is 4 + 9 + 5 = 18 buildings, of which seven have podium records. Icon, Society 145 and 1173519103 each have two towers, so there are 21 tower structures.

The other seven records with 15 or more levels are excluded. `barrel-yards-towers` owns 740014902, 740014903, 740014905, 308512469, 990647552 and 1289437892. Beacon Tower, 43352674, is an older slab for `rental-slab-towers-1970s`. The sum is 13 + 6 + 1 = 20.

The map has no named record for 308 King North, Sage II, 155 Caroline or 20 University East. List these in the audit as missing data and do not guess an outline.

The Kitchener query `STORIES>=15` returned 60 records, of which 45 were `ACTIVE` and 15 were `APPROVED SITE PLAN`. Of the active records, 26 are dated or sourced from 2000 or later and 19 are older. This item accepts 25 of those 26. It holds 2164182 at 40 Palace, because the record claims 24 storeys and only 3 units on a 564 m² outline.

| Kitchener group | Building IDs | Count |
|---|---|---:|
| Downtown, Midtown and King corridor | 2166902, 2149892, 2172062, 2158838, 2158814, 2159097, 2166901, 2155773, 2145771, 2134131, 2054495, 2159278, 2161501, 2132273, 2148911, 2076924 | 16 |
| Elsewhere in the city | 2166903, 2168024, 2187303, 2053358, 2143458, 2148912, 2148913, 2130940, 2164146 | 9 |

Use these storey counts from the city layer: 45, 39, 36, 31, 26, 25, 24, 21, 21, 20, 18, 18, 18, 17, 15 and 15 for the first group in the listed order. Record 2159278 then receives the two-tower correction. Record 2053358 is a slab, with a ratio of 98.4 / 28.1 = 3.50.

A Node script ran the plate rule against all 25 outlines on 24 December 2026, with one tower per outline and no street preference. Fifteen outlines hold the full-size plate. Nine hold it only after shrinking: 2143458, 2148912 and 2148913 at 95 percent, 2130940 at 90, 2132273 at 80, 2161501, 2076924 and 2164146 at 75, and 2187303 at 70. The smallest result is 416 m². The remaining record is the slab 2053358, which uses its outline. The script did not test the two-tower layout at 2159278 on its real outline.

Convert longitude and latitude with the constants in [elevation](../../tools/elevation.mjs): east is `(longitude + 80.542) × 80,920` and south is `(43.47 − latitude) × 111,110`. 60 Frederick is then centred near 4,442 m east and 2,137 m south.

Use these dated heights after matching the address and storey count: 30 Francis 147.5 m, 60 Frederick 130.7 m, 24 Gaukel 106.3 m, 108 Garment 92.4 m, 55 Duke 83.2 m and 900 King West 79.7 m. The name-to-address matches are inferred and labelled. The list gives 27 storeys for Garment Street while the city gives 26. Keep 26 and report it.

The current game has no Kitchener blocks or terrain in the campus map. Until that feed exists, build the 25 plans and assets, test them in private previews on level ground, and list them as `awaiting map`. Activate each one automatically when a page supplies its outline, terrain and classification.
When finish evidence is missing, choose from three recipes by a stable hash of the building ID. Use black frames with grey spandrel for 40 percent, clear anodised frames with grey spandrel for 35 percent and black frames with off-white panel for 25 percent. The shares are chosen. Two towers on one site share a recipe. Adjacent sites within 60 m may not repeat an inferred recipe unless all three are already present there.

## Art direction

The podium is broad and heavy. The tower is lighter, narrower and more regular. Show the joint between them with a roof edge and shadow, even when the walls align.

Use library concrete for slab edges, metal for mullions, laminated glass for guards, and the palette's brick or panel on podiums. Black frames are #282b2c, anodised frames are #777b7b, spandrel is #56626b and off-white panel is #ecebe3. Vision glass is #c2d8db at 0.18 opacity and 0.11 roughness. These values come from residential-window-family. Spandrel is opaque glass over a back pan, so it reflects like glass but never shows a room.

Keep Icon's ivory vertical fins, Society 145's brown brick tone, 203 Albert's red frame, the pale precast bays of the Phillip Street towers and the coloured lines of the hub towers. Move each retained fin to the nearest new mullion, at most 0.75 m. Add rain streaks below slab ends, dust along guard shoes and slight waviness in reflected sky. Limit lightness variation between neighbouring spandrels to 2 percent, chosen to avoid a checkerboard. Add no lettering except mapped signs and address numbers.

Compare a podium bay and a tower bay with the approved reference asset `bay` in the pipeline rig. If it is not approved yet, use the marked bench calibration and say so.

### Detail

The game camera has a 55° vertical field. At 900 pixels high, one metre covers 864.5 divided by distance in metres. At 720 pixels high the numerator is 691.6, and at 390 pixels it is 374.6. A 0.05 m mullion depth falls below half a pixel at 86.5, 69.2 and 37.5 m respectively. Start testing at these distances.

* L0 has solid mullions, rails, awning reveals, slab edges, shoes, caps and separate guards. A module has at most 52 triangles and a balcony at most 96.
* L1 keeps every slab, balcony, spandrel band, opening and guard silhouette. It draws mullion lines from metre coordinates in the shared material with pixel-width filtering. It uses at most 6 triangles per visible floor face and 10 per balcony.
* L2 keeps balcony stacks, slab gaps, plate corners, terrace and penthouse. It uses at most 1,600 triangles for a whole tower.

Choose detail for each three-storey section of each face, not for the whole tower. Give each section its own level-of-detail `batch`, because parts that share a batch and choose different levels all return to L0. A batch is not a draw call. The service keeps L0 wherever a reduced version has not passed its comparison. Visible rooms behind vision glass follow `visibleRooms`. Never replace them with a window picture to meet the budget.

### Budget

The new-item caps in performance-budget are 100,000 triangles, 32 draws, 1 ms and 32 MiB on the laptop profile, and 50,000 triangles, 16 draws, 2 ms and 16 MiB on the phone profile. Shadows count toward these totals. Every triangle, draw and memory figure below is a plan. None has been measured, and check 14 measures them.

The largest inferred plate is 36.88 × 23.05 m. Its two visible faces have 24 + 15 = 39 modules and 4 + 3 = 7 balconies per floor. A player 5 m away on the laptop profile can have L0 sections up to √(69.2² − 5²) = 69.0 m high. With a 19.5 m podium that covers (69.0 − 19.5) / 3 = 16.5 tower floors, rounded up to 18 by three-storey sections. A 45-storey tower then has 21 floors at L1. The phone height is √(37.5² − 5²) = 37.2 m, or 5.9 floors, rounded to 6, with 33 at L1. One L1 floor costs 2 × 6 + 7 × 10 = 82 triangles.

| Worst street view | Laptop triangles | Phone triangles |
|---|---:|---:|
| Close modules | 18 × 39 × 52 = 36,504 | 6 × 39 × 52 = 12,168 |
| Close balconies | 18 × 7 × 96 = 12,096 | 6 × 7 × 96 = 4,032 |
| Upper floors | 21 × 82 = 1,722 | 33 × 82 = 2,706 |
| Podium and terrace | 10,000 | 6,000 |
| Operating, open or broken window assemblies | 4,000 | 2,000 |
| Three more towers at L1, 3,000 each | 9,000 | 9,000 |
| Five more towers at L2, 1,600 each | 8,000 | 8,000 |
| All shadow submissions | 12,000 | 6,000 |
| Total | 93,322 | 49,906 |

The hub group is the densest Waterloo case. Its towers have about 18 punched bays on the two visible faces of each floor. A hub face of 20.7 m or more has two balconies per floor, so allow four for the two faces. Three complete 16-storey towers at L0 cost 3 × 16 × (18 × 52 + 4 × 96) = 63,360 triangles. Two more at L1 (6,000), five at L2 (8,000), 4,000 for windows and 12,000 for shadows bring the laptop view to 93,360.

In the wide view, all 21 Waterloo tower structures at L1 cost 21 × 3,000 = 63,000 triangles, plus 12,000 for shadows, or 75,000 on the laptop. On the phone all 21 at L2 cost 33,600 plus 6,000, or 39,600.

Laptop draws are at most 6 for the close building, 4 for operating windows, 4 for all other towers and 12 for shadows, or 26. Phone draws are at most 5, 2, 2 and 4, or 13. Merge visible sections by material into reusable index buffers.

Use no private texture. The shared façade library uses two ten-layer 512-pixel KTX2 arrays in BC7 or ASTC 4×4, 6.991040 MB in total, charged once to its owner. Resident geometry and state for this item are at most 8 MB on the laptop and 6 MB on the phone, chosen by reusing one typical-floor mesh per plate. A staged replacement may double one building's share until commit. If a view exceeds a cap, reduce hidden geometry only.

## Milestones

```json
[
  {
    "title": "Build one accurate tower and podium",
    "goal": "Deliver the planner, evidence order, module layout, export tool, capture adapter and private localhost preview for 203 Albert, with its podium, 1,260 tower modules, roof, retained ground floor and collision."
  },
  {
    "title": "Make balconies, guards and terraces work",
    "goal": "Add balcony slabs, doors, laminated guards, podium terraces, stable dwelling slots, damage states, saved patches, cancellation and rollback, shown on 203 Albert."
  },
  {
    "title": "Replace every accepted Waterloo tower",
    "goal": "Adopt all 18 accepted Waterloo buildings through one atomic handoff, retain their tenants and styles, and add reduced versions that match full detail from streets and the flight."
  },
  {
    "title": "Finish both cities and prove the cost",
    "goal": "Save a dated copy of the Kitchener query, generate the 25 accepted buildings from it, activate or list every one, audit all exclusions and conflicts, and meet the laptop and phone budgets across the map."
  }
]
```

## Acceptance checks

### Common setup

The places and numbers below were worked out from the map, code and city data without running the game. Milestone 1 must first confirm each pose.

Milestone 1 provides `node tools/things/podium-condo-towers/towers.mjs check --case N --out DIR`. Run it on Ralph from localhost at 1,440 × 900 pixels, scale 1, with `?qa`, empty saves and default avatar. It writes capture-harness cases and registers this item's adapter with `registerCapture`. Unless a check says otherwise, each case uses `when: "2026-10-06T13:00:00-04:00"`, `seed: 37` and sky Clear. The harness sets the game date, clock and random draws from those fields. Replacing `Date.now` alone does not.

In milestones 1 and 2 the preview is the town page with only the old 203 Albert group in `Architecture.live` hidden. Its collision checks use a separate test world that holds only the new building. The Kitchener previews in checks 11, 12 and 14 use an empty scene with level ground and local coordinates, because real campus buildings stand at the world origin.

Wait for `body.ready`, zero loading opacity and the named tower event. Then call `walk.freeze()` and `walk.controls.clear()`, await `walk.go(east, south, yaw, pitch)`, and call `walk.update(0, true)` and `walk.render()`. If a listed player point is wet or blocked, test points every 0.25 m away from the target along the same line, up to 10 m. Save the point used and reuse it for every image in that check. More than 10 m is a failure.

Recording cameras move independently of the player, have the harness's fixed 56° vertical field and use coordinates in the order east, height, south. The harness takes angles, not a target point. Yaw is `atan2(camera east − target east, camera south − target south)` and pitch is `atan2(camera height − target height, horizontal distance)`, so positive pitch looks down and straight down is π/2. Add 1.60 m to `walk.phys.height` where the height says eye level. Every sequence uses a script clock that pauses for named events: normal view at 0 s, wide view at 1 s, edge view at 2 s, first test input at 3 s, and one later input each second. Keep lossless images.

These are the shared views.

* **A, normal player view of 203 Albert.** Use `walk.go(815.91, -296.65, -0.2488, -0.08)` and the ordinary chase camera. The tower centre is 70.6 m away.
* **B, wide view of 203 Albert.** Put the recording camera at (920.72, eye level, −458.70), looking at (833.30, 48.80, −365.10). The horizontal distance is √(87.42² + 93.60²) = 128.1 m, the yaw is 2.3903 and the pitch is about −0.283.
* **C, flight view of 203 Albert.** Put the recording camera at (900, 200, −300), looking at (833.30, 50, −365.10), with yaw 0.7975 and pitch 1.0148.
* **D, normal player view of Icon.** Use `walk.go(264.27, -595.21, -0.4232, -0.08)` and the ordinary chase camera.
* **E, wide view of Icon.** Put the recording camera at (364.92, eye level, −337.62), looking at (282.10, 46.65, −634.80), with yaw 0.2718 and pitch about −0.118.

### Checks

1. Milestone 1 uses views A, B and C. Build 203 Albert twice, once with its outline rings reversed. Require identical sorted plans and part IDs. Require a base at 9.89 m, podium top at 9.89 + 14.82 = 24.71 m and roof at 9.89 + 77.79 = 87.68 m, each within 0.001 m. Require 4 podium storeys, 21 tower storeys and a tower storey of 2.9986 m within 0.0001 m. In A the retained ground floor and the podium are visible. In B the tower reads as separate from its podium. In C the penthouse closes the roof and there is no hole at the tower base.

2. Milestone 1 starts from views A and B and reads the module plan. The long faces have floor((24.9 − 0.4) / 1.5) = 16 modules and the short faces floor((21.7 − 0.4) / 1.5) = 14. Require 2 × (16 + 14) = 60 per floor and 60 × 21 = 1,260 in total. Cast one ray through a vision pane centre and one through the opaque band below it. The first reaches the interior test plane and the second stops at the spandrel. Test face lengths of 1.899, 1.900, 3.399 and 3.400 m and require 0, 1, 1 and 2 modules.

3. Milestone 1 uses views A, B and C with the old and new tower captured in separate exposures. Require the new tower plate corners to match the map within 0.001 m. The distances from each tower edge's midpoint to the nearest podium edge, 0.43, 0.59, 2.92 and 8.99 m, must remain within 0.01 m. The audit must report the existing stepback without moving it. Give the planner a copy with a list height of 88.4 m and require the map's 77.79 m to win with one recorded conflict.

4. Milestone 2 uses views A, B and C. Require 4 × 21 = 84 tower slabs and (3 + 3 + 1 + 1) × 21 = 168 dwelling balconies, with podium balconies listed separately. Require projections of 1.337 m on the long faces and 1.122 m on the short faces. For the first tower floor's middle long-face balcony, require a 0.18 m slab and a guard top 1.07 m above its finished surface, each within 0.002 m. A 0.099 m sphere may touch a gap, but a 0.100 m sphere may not pass any gap in the guard or at its ends. A blocked-door sweep and a clear-door sweep must return the patio slider's named results without moving the slab.

5. Milestone 2 first captures A and B, then places the edge camera 15 m above the largest terrace centroid returned by `terraces(1086329663)`, looking straight down. Require the terrace polygon to lie inside the podium roof and outside the tower. Its area must equal 60 percent of the largest connected qualifying part, within 0.1 m², which is about 161 m² here. Require the paver, planter, door and guard to be visible. Every planter must be at least 1.20 m from the guard. Run synthetic rectangular roofs of 59, 60, 300, 1,000 and 3,000 m², all at least 4 m wide and with no tower, and require 0, 60, 180, 600 and 600 m².

6. Milestone 2 uses A and B, then a camera 3 m outside the first tower floor's middle long-face balcony, level with the guard centre and looking at it. Sweep a capsule of 0.29 m radius and 1.74 m height from 1 m inside to 1 m outside. The intact guard stops it. At 4 s call `hit` with a tool dose of 50. Require the pane part at 0 points, the interlayer still at 100, the state `cracked`, the glass still in place and another stop. At 5 s hit again with 50. Require `missing`, one released-panel record in the adapter's list and a clear sweep. Use `placePlayer` on the balcony in the test world, walk through the gap and require a fall. Reload and require the same missing guard before the first visible frame. Then run damage-model's repair through booked, working and finished for both parts, with an amount of 100, `replacement` true and `authorizedBy` equal to the bound owner. This item sets `clear` from its own overlap test. With a capsule in the gap require `occupied`. With the gap empty require the original collision, bound to the pane again, and the original image.

7. Milestone 2 uses A, B and C while testing failure in the preview, through `holdAsset` and `failAsset`, which milestone 2 delivers. Hold one replacement before its last file, cancel it, start a second and then release the first result. Require one visible tower throughout, one cancellation and no parts from the first result. Fail one guard file in a third attempt. The page's other features must keep running. Require one `failed` event, no `ready` event for that attempt and an unchanged building. Restore the file and require one `ready` event. Call `dispose` twice and require one removal.

8. Milestone 3 uses D, E and an edge camera at (257, 180, −560) looking at (257, 45, −681). Adopt Icon. Require two towers with roof elevation 8.19 + 76.92 = 85.11 m, 19 storeys each above the podium and 19 × 72 + 19 × 68 = 2,660 modules. The courtyard, shops, signs and entrance at 8.27 m within the existing 0.31 m test tolerance must remain, and so must the four rows of podium balconies. At the swap require one drawing, one skyline range, one set of barriers and an entry for Icon in `Architecture.live`. Roll back and require the old drawing, range and barriers to return together.

9. Milestone 3 first captures D and E, then runs the full Waterloo audit with a wide edge camera at (560, 420, −250) looking at (560, 30, −600). Require 18 accepted buildings: 4 podium towers, 9 towers to the ground and 5 siblings. Require 21 tower structures, with 203 Lester's office and plant parts present but not counted. For each student tower, require the bay count to equal `floor((e − 0.40) / pitch)` on every face. Of the 20 records with 15 or more levels, require 13 accepted, 6 owned by Barrel Yards and 1 older slab. Every accepted ID must be active once. Require the four missing Waterloo names in the gap list. Run the existing city and Albert Street tests and require them to pass.

10. Milestone 3 compares automatic detail with L0, forced by level-of-detail's `full` flag, in views A, B, C, D and E. Freeze the same scene state for both images. Every pixel must differ by no more than 1 of 255 in each sRGB channel, and building silhouette, opening, transmission and shadow masks must be identical. Repeat B and E at 844 × 390. Then move the recording camera from C to B in a straight line at 40 m/s and compare both versions every 0.25 s. The distance is √(20.72² + 187² + 158.7²), using an eye height near 13 m, or about 246 m, so expect about 25 pairs over 6.2 s.

11. Milestone 4 uses view A as the current game baseline, then a private level preview of 900 King Street West centred at the origin. Its normal camera is at (0, 1.60, 45) looking at (0, 12, 0), its wide camera at (120, 25, 150) looking at (0, 38, 0), and its edge camera at (45, 125, 55) looking at (0, 35, 0). Require 6 base storeys, an `l` of 31.136 m, a `w` of 27.300 m and an 850 m² plate within 0.1 m². With the 79.7 m listed height require tower storeys of 3.0667 m and a roof at 74.70 m. Require 20 + 17 modules on two faces, 74 per floor and 74 × 18 = 1,332 in total. Require floor(20 / 5) + floor(17 / 5) = 7 balconies on two faces, 14 per floor and 14 × 18 = 252 in total.

12. Milestone 4 repeats the three preview cameras in check 11 with Union Towers, moving each camera twice as far from the origin. Require one six-storey base, towers of 28 and 18 storeys and a gap of 27.89 m within 0.05 m on the rectangular 92.2 × 45.9 m test outline. Run inset widths of 15.810, 15.812, 23.049 and 29.155 m with a 60 m long side. Require rejection, a 25.30 m length, a 36.88 m length and a 29.155 m length, with the last three within 0.01 m. No accepted plate may exceed 850.1 m². Then plan the 25 outlines from the copy that milestone 4 saves. Report any outline that has changed since 24 December 2026. For the rest require the results under Coverage: 15 full-size plates, 9 reduced plates at the listed percentages and 1 slab. For the pair at 2159278, count it as full size only if both towers fit unreduced, and otherwise report its percentage. Every tower corner and edge must lie inside its outline.

13. Milestone 4 uses A, B and the wide edge camera from check 9 as the unchanged Waterloo views, then audits the Kitchener query. No copy of the 24 December 2026 answer is in the project, so test the fixed counts on a fixture built from the Coverage section: the 25 accepted IDs, 2164182, 19 older active rows and 15 approved rows. Require 60 records, 45 active, 15 approved, 26 active modern, 25 accepted and 1 held. Require 16 accepted in the corridor group and 9 elsewhere. No approved site may be drawn. Without a Kitchener page, require 25 unique `awaiting map` IDs. Supply one synthetic flat page for 2149892 and require it to become active at 39 storeys while the other 24 remain listed. Milestone 4 also fetches the live query, saves it with its date and reports its counts separately, without changing the fixture.

14. Milestone 4 measures performance in A, D and E, and in a private view 5 m from a 45-storey tower with a 36.88 × 23.05 m plate. The private camera is 1.60 m above ground, looks at the tower corner 20 m above ground and has three L1 and five L2 towers in view. The harness replaces the clocks, so time frames outside it. Performance-budget's own commands measure only its built-in cases. Register this owner with `registerCost`, and have this item's tool pass these views to `paired` in `tools/things/performance-budget/pairs.mjs` for three paired runs with the owner on and off. Phone results on Ralph are emulated and labelled so. At 1,280 × 720 require at most 100,000 triangles, 32 draws, 1 ms and 32 MiB. At 844 × 390 on the phone profile require at most 50,000 triangles, 16 draws, 2 ms and 16 MiB. Count shadows and replacement memory. The planned private totals are 93,322 and 49,906 triangles. A hidden tower, balcony or visible room fails even when the count passes.

15. Milestone 4 uses A, B and C at 13:00 clear, 13:00 with 10 mm/h rain, 13:00 with 0.10 m of snow, and 22:00 clear. Set rain, snow depth and wind with `walk.environmentQA.replacePins(owner, value)` and clear them afterwards. The season follows the date, so the snow case uses `when: "2026-01-15T13:00:00-05:00"` and the night case uses 22:00 on 6 October. Require no light through spandrels, snow only on upward surfaces, closed awnings in rain and bare planters in the snow case. In the 22:00 case mark dwelling slots 1, 4 and 7 on one floor lit through `lightSlots`, since no lighting service exists yet. Only vision glass belonging to those slots may brighten. Set wind to 9.9 m/s and then 10.0 m/s in dry weather and require open awnings to stay open in the first case and close in the second.

## Out of scope

* `purpose-built-student-towers` owns student suites, leases, seasonal occupancy, gyms, games rooms and card-access lobby behaviour.
* `mid-rise-apartments` owns buildings up to 12 storeys. `rental-slab-towers-1970s` owns older slab and point towers.
* `barrel-yards-towers`, `bauer-lofts-and-vincenzos`, `laurier-king-street-residences` and `marsland-centre` own their named buildings.
* `balconies-and-balcony-life` owns other balcony types, belongings and resident activity. `apartment-amenity-spaces` owns terrace furniture, pools, courts and use.
* `apartment-lobbies-and-mailrooms`, `apartment-corridors-and-cores` and `building-elevators` own rooms and routes inside. `underground-residential-garages` owns parking below grade.
* `rooftop-equipment-and-solar` and `telecom-towers` own detailed equipment and antennas. `tower-cranes` owns unfinished construction sites.
* `window-light-at-night` and `window-life` decide who is home, which windows are lit and what appears inside.
* `damage-model`, `breakage-and-debris` and `building-destruction-layers` own damage, fragments and structural destruction.
* The map and classification owners supply missing Waterloo outlines, Kitchener terrain and source corrections.
