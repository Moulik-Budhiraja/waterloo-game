# Waterloo Vernacular and Ontario Gothic cottages, 1850 to 1900

## Summary

The oldest streets of Waterloo and Kitchener gain their small storey-and-a-half houses. Most turn a gable to the street and have a door set to one side under a shallow brick arch. Others are long and low, with a small steep gable over a centred door. Sixteen houses named by Waterloo's heritage register replace the generic buildings now standing on Dorset, Fountain, Central, Albert and Young streets. The same kit plans the 1850s farmhouses at Erbsville, the board and batten house at 222 Mary Street, and up to 116 early cottages in Kitchener, including plain Georgian ones that stand at the street line on Cedar Hill. Houses outside the installed map are planned and tested offline, and appear when their area ships.

## References

- [What makes up the Waterloo Vernacular style](https://waterlooheritage.com/2018/10/22/what-makes-up-the-waterloo-vernacular-residential-architectural-style/), Waterloo's heritage planner, 22 October 2018. It defines the style as "1.5-storey dwellings with a front gable roof, asymmetrical front entrance, and segmentally arched (round topped) windows and doors". Some houses had "gingerbread" under the eaves and on porches. 65 Water (Dorset) Street was built in 1886 in buff brick by the mason John Letter. Richber House at 222 Mary Street is board and batten, with moulded battens that end in capitals joined by arches. Take the front, the buff brick and the Richber detail.
- [Waterloo Municipal Heritage Register](https://www.waterloo.ca/media/v13nmqwg/waterloo-heritage-register.pdf), 3 July 2025. It names the Waterloo houses in Coverage and gives their style and altered parts. Its columns shift when read as text, so uncertain matches go to review.
- [MacGregor/Albert Heritage Conservation District Plan](https://www.waterloo.ca/media/3o0pxs5e/macgregor-albert-heritage-district-plan.pdf), adopted 21 August 2006 and approved as amended 16 November 2007. Its photo list confirms the register's names. Nearly half of the district's houses have 1½ storeys, brick faces 85 per cent of buildings, most houses have a verandah, porch or stoop, and there is "almost always some setback". Most windows in the district are flat-headed, so the arched head is what marks this family.
- [Waterloo Cultural Heritage Landscapes inventory](https://www.waterloo.ca/media/ynzjjlqt/cultural-heritage-landscapes-inventory.pdf), read 24 December 2026. It dates 741 Erbsville Road to 1855, 720 Schnarr Street to 1850 and 728 Schnarr Street to 1854. It describes gable roofs, three bays, uneven two-over-two windows, short setbacks and a rural road edge.
- [Kitchener cultural heritage landscape data sheets, L-NBR-10 Cedar Hill](https://www.kitchener.ca/media/dvxhqmnm/dsd_plan_chl_study_appendix_6_chl_data_sheets.pdf), read 24 December 2026. It records "Georgian cottages" and "the earliest homes set very close to the street line in the manner of the late 1850's". Cedar Street measures 24 m from building face to building face. Take the narrow boulevards, retaining walls and front stairs as the setting.
- [Wilmot architectural style guide, draft](https://www.wilmot.ca/media/kiodaw0x/wilmot-architecture-master-document_final_june-6-2022.pdf), June 2022. It lists steep gables, bargeboard, finials, board and batten and verandahs for Ontario Gothic, one gable above a centred door for the Ontario cottage, and a medium roof with very small overhangs for Georgian houses.
- [Snedden House heritage evaluation, Almonte](https://www.mississippimills.ca/media/2mmj2ud2/evaluation-report-snedden-house.pdf), 25 March 2026. It is a comparison from elsewhere in Ontario, not local evidence. It shows a 1½ storey side-gabled house with a central gable, three bays, end chimneys and a narrow round-topped window in the gable.
- [Kitchener Building Outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0), queried 24 December 2026. It gives outlines, storeys and years for Kitchener. Almost every early year is marked "ESTIMATED SAP", so treat those years as estimates.
- Installed map data: `public/assets/campus.json` and `public/assets/ground.bin`, read 24 December 2026. All positions, widths and ground heights below come from these files. A block's ID is its OpenStreetMap way ID.

No video was watched or timed for this spec. The houses add no timed action of their own.

## Player experience

I walk up Fountain Street. A small buff brick house stands end-on to the sidewalk, with a steep roof and two arched windows tucked under it. The front door is near the right corner, not in the middle. Three steps lead to a stoop just big enough for two people. When I climb them my feet rise with the steps, and the door has a shallow brick arch and a light above it.

Around the corner on Albert Street the next house is wide and low. A little steep gable rises over its centred door. Cut wooden lace follows the gable's edge, and a wooden spike stands on the peak. The verandah roof shades the front wall. On Cedar Hill, once that part of the map exists, a plain cottage stands so close to the sidewalk that its door opens almost straight onto it.

A good version looks small beside a two-storey house. The upper windows sit partly within the roof slope, the arches are cut through real brick, and the lace has thickness and casts its own shadow. A bad version is a full two-storey box with a pointed roof, a door in the middle of every front, half-circle arches, lace on every house, or a texture of windows on a flat wall. Two identical neighbours also count as bad unless the record says they match.

I can open the door only when rooms exist behind it. Until then it is a locked door and the door family gives its normal refusal.

## Behaviour and numbers

All lengths are in metres. "Chosen" means no source gave the value, and the reason follows. **G** is the highest finished ground along the front wall. Every level below is measured up from G.

### Which form a house takes

An observed form always wins over a rule. The planner knows five forms.

| Form | Used for | Roof |
|---|---|---|
| `front-gable` | Waterloo Vernacular | One gable facing the street, slope 0.75 |
| `centre-gable` | Ontario Gothic | Side gable, slope 0.60, with one centred cross gable, slope 1.00 |
| `georgian` | Kitchener cottages dated 1865 or earlier | Side gable, slope 0.55 |
| `farmhouse` | The three named Erbsville houses | Side gable, slope 0.60 |
| `richber` | 222 Mary Street only | As `front-gable`, with its special battens |

Slope means rise divided by run. The four slopes are chosen: the sources say steep for Gothic and medium for Georgian, and these values fit under the heights measured on Dorset and Fountain streets.

For Kitchener, use rows dated 1850 to 1889 whose `STORIES` value is 1. A row dated 1865 or earlier is Georgian if its front is at least 6.00 m wide, otherwise it is front-gable. A later row is front-gable up to 9.00 m wide and centre-gable above that. The year 1865 is chosen to separate the Georgian cottages of the late 1850s from the Gothic houses after them. Houses with `STORIES` of 2 or more are not in this family. Houses dated 1890 to 1900 stay with `house-factory-worker-houses`, unless a dated document names one as a cottage.

### Levels

| Part | Height above G | Basis |
|---|---:|---|
| Porch or stoop floor | 0.41 | Chosen, 0.04 below the door sill to keep water out |
| Ground floor and door sill | 0.45 | Three of the shell's 0.15 entry steps |
| Upper floor | 3.191 | 0.45 plus the shell's 2.741 storey |
| Wall top E | 3.791 to 4.791 | Knee wall of 0.60 to 1.60, chosen from the measured houses |

For a mapped house, E = block base + block height − mapped roof rise − G. Limit the result to 3.791 to 4.791. Without a height use 4.091, which is a 0.90 knee wall, chosen near the lower end because these houses should look low. At the ends of the range, a raw 3.490 at 98 Albert Street becomes 3.791 and a raw 5.740 at 87 Fountain Street becomes 4.791.

The roof plane is the finished top of the roof deck. The deck is 0.16 thick measured vertically and lies below that plane. The highest structural point is therefore E + rise, not counting chimneys and finials. Compare every limit in this spec with a tolerance of 0.000001 m, so a value exactly on a limit passes.

### Body

- **Front.** The front is the outline edge facing the street named in the roster. Do not use `city.front` alone. At 77 Dorset Street and 78 Fountain Street it selects the long north side, although Dorset Street is to the east of the first and Fountain Street to the west of the second.
- **Front-gable size.** The width W is 5.10 to 9.00. The main block uses the whole depth if that is 14.10 or less. Otherwise it is 12.60 deep and the remainder becomes a rear wing. These depths are chosen so that no wing is shallower than 1.50.
- **Side-gabled size.** Centre-gable, Georgian and farmhouse fronts are 6.00 to 14.00 wide. The main block uses the whole depth from 6.20 to 9.30. A deeper outline gets a 7.80 main block and a rear wing. The 7.80 is chosen as a normal two-room depth.
- **Outside the limits.** A size outside these ranges is refused and listed for review. Nothing is stretched or shrunk to fit.
- **Wing.** A wing has one storey. Its wall top is E − 0.60 and its roof rise is the smaller of 0.60 × half its width and the main roof's rise. Its ridge is therefore always at least 0.60 below the main ridge. At the lowest E the wing wall is 3.191, exactly the upper floor level.
- **Shape.** Keep the mapped outline. Parts beside the front-most wall become lower side wings under the same wing rule.

### Roof

- The front-gable rise is W ÷ 2 × 0.75. It is 1.913 at W 5.10 and 3.375 at W 9.00. With the limits of E, the tops range from 5.704 to 8.166.
- The side-gabled rise is depth ÷ 2 × slope. At slope 0.60 it is 1.860 at a depth of 6.20 and 2.790 at 9.30.
- The cross gable's rise r is the larger of 1.500 and 5.751 − E. Its width is 2r and its face is flush with the front wall. At E 3.791 r is 1.960 and at E 4.251 or higher it is 1.500. It is built only when the host rise is at least r + 0.10. Otherwise the house becomes a plain side gable and the plan reports `cross-gable-too-high`.
- The value 5.751 keeps the window clear. Its crown is at 3.191 + 0.60 + 1.20 = 4.991. Adding a 0.20 solid strip, the 0.16 deck and the 0.40 lost at the window's edge gives 5.751.
- Eaves project 0.294, the roof kit's default. Georgian eaves project 0.10, chosen for the "minimal overhang" in the Wilmot guide.
- Front-gable and centre-gable houses have one brick chimney on the ridge, 60 per cent of the way back or across. Georgian houses have one at each end wall. Use the roof kit's 0.80 × 0.60 stack, rising 0.90 above its highest roof contact. The positions are chosen.
- Shingles are modern asphalt, because the district plan finds them nearly everywhere. Their color is the roof kit's draw.

### Doors and windows

The front-gable door is centred 1.05 from one front corner. A record or the `hand` draw decides which corner. Centre-gable and Georgian doors are centred. A farmhouse door is 0.80 to one side of the centre, chosen to give the uneven three bays in the inventory.

A door in an arched wall has a rough opening 1.10 wide and 2.51 high, including a 0.35 transom. The arch rises 0.11 and its radius is (0.55² + 0.11²) ÷ (2 × 0.11) = 1.43. The leaf stays a rectangle of 0.9144 × 2.032 with a fixed arched light above it. The head is at 0.45 + 2.51 = 2.96, below the upper floor's underside at 3.191 − 0.18 = 3.011. A house with flat windows, and every Georgian or farmhouse form, uses the same opening size with a flat head and a flat 0.35 transom.

| Window | Size, width × height | Sill above its floor | Where |
|---|---|---:|---|
| Arched two-over-two | 1.00 × 1.50 | 0.75 | Ordinary windows |
| Small arched two-over-two | 0.80 × 1.10 | 0.75 | Upper windows where the large one does not fit |
| Gable window, arched | 0.80 × 1.20 | 0.60 | Centre gable |
| Flat two-over-two | 1.00 × 1.50 | 0.75 | 83 and 85 Dorset Street, and farmhouses |
| Flat six-over-six | 1.20 × 1.50 | 0.75 | Georgian ground floor |

The arched windows use the window family's shape: the arch springs 0.10 below the crown with a 1.30 radius when the window is 1.00 wide. For a 0.80 window keep the 0.10 rise and use a radius of (0.40² + 0.10²) ÷ 0.20 = 0.85. Only a record can request a pointed head. 98 Albert Street has a "Regency Gothic window", and the window family has no pointed form, so it uses the arched gable window and the plan says `pointed-substituted`.

**Ground floor front, front-gable.** The free wall is W − 2.50 wide, starting 2.25 from the door-side corner. From W 5.70 it holds two windows at its quarter points. Below that it holds one in the middle. At W 5.70 the centres are 1.60 apart, leaving 0.60 of wall between windows.

**Ground floor front, side-gabled.** One window stands on each side, centred between the door's edge and the corner. At W 6.00 with a centred door the window centre is 1.775 from the middle, and a 1.20 window still leaves 0.625 beside the door.

**Upper windows in a main gable end.** Let H be half the gable's width and s its slope. Use the first row that fits.

| Result | Condition |
|---|---|
| Two large windows centred 0.85 each side of the middle, front-gable only | H ≥ 1.35 + (5.801 − E) ÷ s |
| One large window in the middle | H ≥ 0.50 + (5.801 − E) ÷ s |
| One small window in the middle | H ≥ 0.40 + (5.401 − E) ÷ s |
| No window, reported as `gable-window-does-not-fit` | None of the above |

The numbers 5.801 and 5.401 are the window head, the 0.20 solid strip and the 0.16 deck together. For example, 3.191 + 0.75 + 1.50 + 0.20 + 0.16 = 5.801. The smallest front-gable house, at W 5.10 and E 3.791, needs H of 0.40 + 1.610 ÷ 0.75 = 2.547 for the small window and has 2.550. Georgian upper windows are small six-over-six sashes of 0.80 × 1.10. The long side walls of any form never get upper windows, because the roof meets them at the knee wall.

Side walls have one ground-floor window for each full 3.50 of length, evenly spaced. Leave out a window that faces a neighbour less than 1.20 away. Both values are chosen for plain, mostly solid side walls.

### Stoops, verandahs and the street line

Let s be the distance from the front wall to the nearest mapped sidewalk, driveway or road edge in front of the door. Private approach paths do not count.

- The number of rises is the drop from porch floor to step foot divided by 0.18, rounded up. Each tread is 0.28 deep and the steps are 1.20 wide. The run is 0.28 × (rises − 1). A drop of 0.18 is one rise and 0.181 is two.
- A **stoop** is 1.50 wide and 1.20 deep.
- A **verandah** is 1.80 deep and spans the front of the main block. Its posts are 0.10 square and at most 2.40 apart. Its roof slopes 1 in 4, from 3.16 at the wall to 2.71 at the outer edge. The beam's underside is at 2.41, so 2.00 stays clear above the floor. The wall contact is above the door head at 2.96 and below the lowest upper sill at 3.941.
- A **side porch** is 2.40 wide and 1.20 deep. It serves a second door halfway along a side wall.

Apply the first line that fits.

1. An observed or drawn verandah stands in front of the wall if s ≥ 1.80 + run + 0.10.
2. An observed verandah that does not fit stands inside the outline, because the mapped outline probably includes it. The front wall moves back 1.80. The steps still project if s ≥ run + 0.10.
3. A stoop stands in front of the wall if s ≥ 1.20 + run + 0.10.
4. A landing 0.90 deep has steps running along the wall, if s ≥ 0.90. The steps go toward the side with fewer rises, and to the viewer's right if equal.
5. Below 0.90 the ground floor is only 0.15 above G and has one step at the door. Every other level also falls by 0.30.

With three rises the stoop needs 1.86. The tightest line gives Cedar Hill its street-line cottages: the door sill is 0.15 above the walk and nothing projects into it except the 0.15 stone step.

### Gingerbread

The bargeboard is 0.25 deep and 0.035 thick, with a pattern that repeats every 0.40 and mirrors at the peak. A turned finial rises 0.60 above the peak. Verandah posts carry 0.30 × 0.30 cut brackets. These sizes are chosen so the holes can be seen from the sidewalk. The holes are real openings, at least 0.04 across, and light passes through them. Whole repeats start at the peak, and the last one is cut at the eave. Houses without gingerbread have a plain 0.16 × 0.025 fascia.

### Walls and draws

The palette family owns the materials: buff brick `#C49C62`, red brick `#994F39`, `batten` `#B5AA92`, `clapboard` `#E3DAC5` and lime mortar. Brick stays common bond.

Richber's battens stand 0.018 proud on 0.250 centres and are 0.045 wide. Each ends in a capital 0.070 wide and 0.100 high. Half-round arches with an inner radius of (0.250 − 0.045) ÷ 2 = 0.1025 join neighbouring capitals just below the eave and gable trim. The capital size is chosen, because the source describes the shape without measurements.

Each draw is `hash(id, 'house-waterloo-vernacular-cottage', purpose)` from the material library, divided by 2³², multiplied by 100 and rounded down. The `id` is the full classification ID, `building-classification/footprints/campus-` followed by the block's number, such as `building-classification/footprints/campus-243698199`. The bare number gives different results. A house outside the installed map uses `kitchener-` or `waterloo-` followed by its city ID or address until it has a classification ID, which is chosen. Results run from 0 to 99. A recorded fact always replaces a draw.

| Purpose | Result |
|---|---|
| `hand` | 0–49 door on the viewer's left, 50–99 on the right |
| `porch` | Front-gable: 0–59 stoop, 60–99 verandah. Centre-gable: 0–29 stoop, 30–99 verandah. Farmhouse and Georgian: always a stoop. |
| `wood` | Gingerbread on front-gable at 0–24 and on centre-gable at 0–59. Never on Georgian or farmhouse forms. |
| `wall` | 0–84 brick, 85–99 timber |
| `cladding` | Timber only: 0–39 board and batten, 40–99 clapboard |
| `brick` | Brick only: 0–59 buff, 60–99 red |
| `trim` | 0–59 chalk `#e2dbca`, 60–74 green `#404d3c`, 75–84 red-brown `#733930`, 85–94 brown `#75503a`, 95–99 blue-grey `#384447` |

The 85 per cent brick share comes from the district plan, and the 60 to 40 brick mix from the palette. The other shares are chosen. The sources support only their order: Gothic houses have more ornament, and board and batten is rare.

After the draws, compare each house with the previous planned house on the same side of the street. If both share porch, brick and trim and stand no more than 30 m apart, move the second one's trim to the next color, wrapping at the end. Never move an observed trim. `neighbourhood-variety-control` takes over this rule when it ships.

## States and edge cases

- **Loading.** A house is `planned`, `staging`, `ready`, `failed` or `removed`. The old building stays until every new part is staged. One update then hides the old drawing, flight-view roof and wall barriers and shows the new house.
- **Failure.** If any stage throws, dispose of its parts, keep the old building, and report the ID, stage and reason once. Other houses continue. `setup` loads no house data, because an error there would stop every feature and the map. An `update` that throws removes this feature and those that need it, so catch each house's errors inside the update.
- **Late results and restart.** Every load has a generation number. A result from an older or cancelled load is released and never shown. Plans are repeatable, so only door and damage changes are saved, by their own services.
- **Missing rooms.** Bind the door as `ready: true, locked: true`. Windows show the window family's closed-room view.
- **Missing ground or street.** Do not publish. Report `ground-missing` or `street-missing`.
- **Player in the way.** If the player overlaps a new wall or porch, wait until the space is clear. Nothing pushes the player.
- **Player contact.** A player walking into a post, rail or closed door stops, and the part does not move. Feet follow steps and porch floors. A person cannot reach the door from below the porch, through a rail or through glass.
- **Vehicle contact.** The damage model lowers the struck part's condition, and the vehicle takes the opposite impulse through its own owner. At condition 0 a post becomes a loose body. A post with 2.00 m showing has a mass of 0.10 × 0.10 × 2.00 × 500 = 10 kg, using a chosen softwood density.
- **Lost support.** When two neighbouring verandah posts reach 0, this item breaks the roof span between them. The house wall stays. A broken step closes its walking route in the same update. Bargeboard breaks in 0.40 pieces and holds nothing up.
- **Weather and season.** Rain, snow and icicles come from their existing owners and use the published roof edges and porch shelter. Snow lies on roofs and steps but not on the thin edges of the lace.
- **Night.** This item adds no lamp. Window light comes from the rooms service. `src/atmosphere.ts` adds one door light at startup for each `layout.doors` entry, 3.1 m above the block's base, and has no call to remove it. The builder must first count those entries for the sixteen blocks. If there are any, skip excluded blocks in that loop, so no light hangs beside the new door.
- **Altered houses.** 29 Central Street has lost ornament and 87 Fountain Street has a later sunroom. Plan both without gingerbread. Record the sunroom as `not-modelled` and do not invent its size.
- **Bad rows.** A duplicate ID, crossed outline, missing year or unknown form is refused with a reason.

## Interfaces

Put runtime code and `thing.ts` in `src/things/house-waterloo-vernacular-cottage/`, tools and Blender sources in `tools/things/house-waterloo-vernacular-cottage/`, and exports in `public/assets/things/house-waterloo-vernacular-cottage/`.

### Provided

- `planHouse(record, ground, evidence)` returns a fixed plan or a named refusal. The plan holds the ID, form, levels, wings, roof request, openings, porch, finishes, draws and the basis of each field. The same input gives the same bytes in Node and in the game.
- `house(id)` returns the plan and state, or null for other buildings.
- `housesIn(rect, signal)` returns a releasable list in ID order. A cancelled call returns no partial list.
- `porchFor(id)` returns the form, floor height, door line, step feet, posts and walkable polygons.
- `onHouse(listener)` reports `ready`, `changed`, `failed` and `removed`, first replays the current state, and returns a remover. One failing listener cannot stop another.
- `audit(city)` counts planned, shown, unavailable, review and failed records and lists every draw.

No wishlist item depends on this one. `porches-steps-and-stoops`, `per-house-facade-fitting`, `house-exterior-services` and `house-numbers-and-mailboxes` can use these functions.

### Used

The host has no optional lookup, and `ctx.get` throws for an item that is missing from `requires`. List only built items there. The building shell, roof, window and palette services have specs but no code, so reach them through one local adapter file. When one ships, the same change adds it to `requires` and removes its adapter. The adapters may draw plain walls, roof planes and simple frames in the test build only. The **test build** is the ordinary build opened on localhost with `?qa`, where only the capture adapter's `houses` and `bench` controls turn replacements on. A check passed with an adapter must say so and be run again with the real service. The live map changes only when all four real services exist.

- [Building shell](building-shell-generator.md): use `planShell`, `stageShell`, `shell`, `applyShellState` and `onShell`. The `planShell` already in `src/things/interior-shell-kit` plans interior rooms and is a different function.
- [Roof kit](roof-kit.md): use `planRoof` and `stageRoof`. Its spec promises "a front gable and an optional centred cross gable", but its example projects 3 m. Ask for a projection of 0. If the kit refuses, publish the plain side gable with the reason `cross-gable-unavailable`, and do not draw a second roof.
- [Windows](residential-window-family.md): use `planWindow` and `stageWindow`. The 0.80 sizes above are requests beyond its standard sizes. If one is refused, leave a solid wall and report it. That family gives farmhouses arched windows by default, so ask for the flat ones explicitly.
- [Palettes](facade-material-palettes.md): call `openFacades(renderer, options)` first, then `resolveFacade` and `bindFacade`. Its spec gives the Richber capitals to this item.
- [Doors](exterior-door-family.md), built: use `ExteriorDoors.bind(owner, revision, records, options)` with a larger revision each time. It throws at once for a bad revision or cut. Otherwise it returns `{ready, release}` and allows 8 seconds per attempt and 18 seconds in total. The trimmed cut must be within 0.001 of 0.9204 × 2.044, with trim of at least 0.045. For an arched wall pass `head: false, storm: false`, and this item draws the arched light. For a flat head pass `head: true` with a cut 2.394 high, and the door family draws its own flat 0.35 transom. The family shows its model and adds its collision as soon as `ready` resolves, so bind the door last, complete the swap in the same update, and call `release` if the swap fails.
- **Outdoor floor hook.** `Physics.height` has no way to add a porch, and `src/vietnam.ts` already uses the single `patioHeight` slot. `house-factory-worker-houses` defines `registerFloor(owner, polygons)`, which returns the highest registered surface within 0.31 above the feet. Use it if it has shipped. Otherwise milestone 1 adds the same hook with the same name and rules, and makes navigation's `clear` read it too, because that reads `phys.plan.floor` today. The player's controller climbs at most 0.20 in one step, so every rise here, at most 0.18, can be climbed. Heights must not change when nothing is registered.
- [Classification](building-classification.md), built: read `get(id)`, which returns a record only while its page is loaded. It currently calls all sixteen houses two-storey brick buildings with hip roofs from 1961 to 1980. The dated roster wins over it for this family.
- `kitchener-heritage-districts`, built: use `forBuilding` as extra dated evidence. It returns `{available: false}` until its data loads and an array after that, so handle both.
- [World streaming](world-streaming.md), built: load houses after its `ready` event. Do not load them inside a provider, because a provider that throws makes the whole area fail, and `register` throws while a load is pending.
- [Damage model](damage-model.md), built: register each post, step and lace piece with `registerPart`, using a `fixture` with the `wood` profile. Listen through `subscribe` for `partChanged` with `after.cp === 0`. `registerPart` throws while events are being delivered, so queue loose bodies and roof breaks and apply them at the end of the same update.
- [Navigation](navigation.md), built: add the porch route with `registerNetwork(owner, {revision, edges})`. Close a broken step with `change(owner, higherRevision, [{id, closed: true}])`. The edge must already be registered.
- [Level of detail](level-of-detail.md), built: its `registerPart` needs a level 0 and a `proof` for each reduced level. It never selects a level without a passing proof.
- Placement data and the material library are built and keep their own rules.

### Existing code

Delete nothing. Keep `homeEntries`, `homeDoor`, `homeFacade`, `clearSpans`, `addressPlate`, `citySkin`, `cityOutline` and `pitchedRoof`, because other houses use them. When a house is adopted, add its ID to one exclusion set. Keep that set in a module shared by the whole page, not on one `Architecture`, because the harness's region capture can build a second one. Read it in these places:

- `make` in [buildings](../../src/buildings.ts), which already returns an empty group for terminals and cages. A swap must also clear the house's entry in `live`, or the old model stays until the player is 485 m away.
- The [flight view](../../src/aerial.ts), for the roof, the wall faces and the painted ground shadow. These sixteen roofs use no random draws, so skipping them changes no other roof.
- `Physics.shells`, for the wall barriers. The constructor and [world streaming](../../src/things/world-streaming/local.ts) both build barriers through it, so one test covers the first load and every reload. Remove the barriers already built when the swap happens, and restore them when the house is removed.

`src/main.ts` sets `phys.shellCast` to `arch.viewCast`, which stops the camera and sight lines at the old walls. An excluded house loses that, so this item must add its own walls and roof to the same cast. These files also read `arch.live` or `plan.blocks`, and the builder must check each one against an excluded house: `audio-system/geometry.ts`, `damage-model/world.ts`, `door-handling/district.ts`, `level-of-detail/street.ts`, `physics-and-ragdoll/world.ts`, `sky-and-atmosphere/geometry.ts` and `wind-field/thing.ts`, all in `src/things/`.

The [skyline](../../src/city-skyline.ts) starts at 12 m, and no house here is taller than 8.166 m plus its chimney, so it needs no change. Keep these tests passing: `city`, `city-survey`, `west-villas`, `world-view-build`, `yard-life`, `albert-392` and `exterior-signs`, each `tests/NAME.test.mjs`. `tests/home-life.test.mjs` covers other houses, and must also still pass. The tools `city-access.mjs`, `city-address.mjs` and `city-profiles.mjs` in `tools/`, and `band.mjs` and `restore-bays.mjs` in `tools/world/`, read the same buildings and must still run.

## Coverage

### Sixteen installed houses

These values came from a script run on `campus.json` and `ground.bin` on 24 December 2026. F is front-gable and C is centre-gable. "Top" is the highest structural point above G. The finish columns apply the draw table and the recorded facts.

| House | Block | Form | W | Main depth + wing | G | E | Top | Door | Porch | Wall and trim |
|---|---|---|---:|---|---:|---:|---:|---|---|---|
| 63 Dorset | 243698144 | F | 7.41 | 12.60 + 2.56 | 0.672 | 4.791 | 7.570 | left | stoop | red, green |
| 65 Dorset | 243698116 | F | 7.42 | 12.60 + 8.32 | 0.208 | 3.922 | 6.704 | left | stoop | buff (recorded), brown |
| 69 Dorset | 243698234 | F | 7.79 | 12.60 + 4.60 | −0.277 | 4.791 | 7.712 | right | stoop | red, chalk |
| 77 Dorset | 243698227 | F | 8.10 | 12.77 | −1.933 | 4.183 | 7.220 | right | stoop | red, chalk |
| 83 Dorset | 243698164 | F | 8.38 | 12.60 + 2.34 | −2.537 | 4.687 | 7.830 | left | verandah | clapboard, red-brown, flat windows |
| 85 Dorset | 243698147 | F | 7.83 | 12.60 + 1.80 | −2.027 | 4.727 | 7.663 | right | verandah | clapboard, chalk, flat windows |
| 78 Fountain | 243698202 | F | 6.77 | 12.60 + 1.62 | −0.405 | 3.791 | 6.330 | left | stoop and recorded side porch | buff, chalk |
| 80 Fountain | 243698199 | F | 8.02 | 12.60 + 2.77 | −0.333 | 4.543 | 7.550 | right | stoop | buff, blue-grey |
| 70 Fountain | 243698232 | C | 9.38 | 7.80 + 6.45 | 2.350 | 4.791 | 7.131 | centre | recorded verandah, inside the outline | buff, chalk, gingerbread |
| 87 Fountain | 243698220 | C | 11.39 | 7.80 + 13.25 | 1.340 | 4.791 | 7.131 | centre | landing | red, chalk |
| 17 Central | 243698230 | C | 10.43 | 7.80 + 4.67 | −0.457 | 4.791 | 7.131 | centre | verandah | buff, red-brown |
| 21 Central | 243698235 | C | 9.88 | 7.80 + 7.86 | 0.288 | 4.532 | 6.872 | centre | verandah | buff, chalk, gingerbread |
| 29 Central | 220798641 | C | 11.61 | 7.80 + 3.68 | 1.469 | 4.591 | 6.931 | centre | stoop | buff, red-brown, altered |
| 65 Albert | 228625934 | C | 11.44 | 7.80 + 4.44 | 4.288 | 4.791 | 7.131 | centre | verandah | buff, red-brown |
| 98 Albert | 243698113 | C | 12.65 | 7.80 + 10.14 | 3.410 | 3.791 | 6.131 | centre | verandah | red, chalk, gingerbread, recorded finial |
| 36 Young West | 243698168 | C | 10.21 | 7.80 + 8.40 | 3.451 | 4.791 | 7.131 | centre | landing | buff, chalk |

- The recorded wood wall at 83 Dorset Street does not say which kind of siding. Clapboard is chosen. 85 Dorset Street is recorded only as similar to 83.
- The upper-window rule gives one large window at 65 Dorset and 78 Fountain, and two at the other six front-gable houses.
- Three centre-gable houses change from the drawn verandah because of the walk or driveway in front. The mapped distances are 1.70 at 87 Fountain, 1.95 at 29 Central and 1.55 at 36 Young.
- 17 Central keeps its verandah by 0.04. The floor is at −0.457 + 0.41 = −0.047 and the step foot at −0.570, so the drop of 0.523 needs 3 rises and a run of 0.56. That needs 1.80 + 0.56 + 0.10 = 2.46, and s is 2.50.
- 70 Fountain has 1.40. Its verandah is recorded, so its front wall moves back 1.80 and the wing becomes 8.25 − 1.80 = 6.45 deep.
- The side porch at 78 Fountain goes on the viewer's right, where the ground is higher. The source does not name a side, so this is chosen.
- 29 Central is mapped as numbers 29 and 31. Keep one building and one front door until `duplex-triplex-conversions` changes it.

### Named houses outside the installed map

| House | What to plan |
|---|---|
| 222 Mary Street, near 2,082 east, 1,106 south | `richber`, with a designated heritage status |
| 720 Schnarr Street, −4,980 east, −1,095 south | `farmhouse`, 1850. The insulbrick siding is not in the palette, so use clapboard and report the substitution. |
| 728 Schnarr Street, −5,157 east, −942 south | `farmhouse`, 1854, stucco |
| 741 Erbsville Road | `farmhouse`, 1855, clapboard. No outline or coordinate was found, so it is `unavailable`. |
| 15 Central and 49 Albert streets | `centre-gable`, 49 Albert in buff brick. The installed map has no block for either, so both are `missing-building`. |

Off-map outlines are not in the project. Until their map area ships, test these forms with the bench sizes under Milestones and label their dimensions inferred.

Keep these on a review list, because the sources do not settle their form: 94, 95, 102, 144 and 157 Albert Street, 79 Dorset Street, 220 Herbert Street (1896), and 14 and 20 John Street East. The review list never changes the map.

### Kitchener

The query was `ACTIVE`, `RESIDENTIAL` and `SINGLE`, `SEMI` or `DUPLEX`, run on 24 December 2026.

| Rows | Count |
|---|---:|
| 1850 to 1889 | 265 |
| Of those, `STORIES` 1 | 139 |
| Dated 1865 or earlier, within the 139 | 37 |
| Dated 1866 to 1889, within the 139 | 102 |
| Shorter side over 12 m, sent to review | 23 |
| Greatest possible number of plans, 139 − 23 | 116 |

The 139 rows are on 72 streets. A shorter side over 12 m usually means joined additions, so those rows need a person to divide them. That limit is chosen. The remaining rows also need the facing width, which depends on street data that is not in the project. The final number of planned rows is therefore at most 116, and the audit must record it.

Eleven of the 139 are on Cedar Hill streets: 39, 50 and 59 Peter, 120, 130, 138, 139, 142 and 155 Church, 48 Cedar South and 53 St. George. 50 Peter (city ID 2019381, 7.66 × 13.97 m) and 39 Peter (2019411, 9.55 × 14.65 m) are dated 1850. None of the 139 is on the installed map. The nearest is 4 Esson Street, 2,431 m from the map origin.

## Art direction

The outline is small, steep and uneven. The eye should find the roof first, then the arches, then the door. Brick arches use real wedge-shaped joints one brick deep, not a curved texture. Sills are pale stone or painted wood, 0.08 thick. Old brick has slight color differences between bricks and darker marks below sills. Paint wears first on step edges, the lower 0.30 of posts and the upper edges of the lace. Buff brick must stay tan at sunset and never turn orange.

No text or number is part of the model. Build the lace, finial, brackets, capitals and porch parts in a repeatable Blender script and export GLB files in metres. Repeat whole parts and cut the last one. Never stretch brick, posts or lace.

Compare the arched window and brick with the approved `bay` in the [art reference set](art-reference-set.md), opened with `referenceFor('roof-kit', 'bay')`, at the same distance and light. Neither the set nor that function exists in code yet. Until both exist and the `bay` is approved, use the asset pipeline's bench calibration and report the comparison as pending.

| Parts this family owns, per house | Triangles |
|---|---:|
| Full: walls, trim, lace, porch and steps | 9,000 |
| Middle: same outline, merged trim, lace as cut geometry with fewer sides | 1,800 |
| Far: closed outer form with baked openings | 120 |

The worst case is all sixteen houses in one view. Their fronts are at most 260 m apart.

| Device | Full + middle | House triangles | Shadow triangles | Total | Calls |
|---|---|---:|---:|---:|---:|
| Laptop | 6 + 10 | 54,000 + 18,000 | 28,800 | 100,800 | 8 |
| Phone | 2 + 14 | 18,000 + 25,200 | 1,920 | 45,120 | 8 |

Laptop shadows use the middle form, 16 × 1,800. Phone shadows use the far form, 16 × 120. Join the family's own meshes into one opaque and one glass mesh per level. Three levels use 6 calls and shadows use at most 2. The far forms share one 1,024 × 1,024 atlas with two KTX2 maps and mipmaps, which takes 2 × 1,024² × 4 ÷ 3 = 2,796,203 bytes, or 2.80 MB. Sixteen cells of 256 × 256 fill that atlas exactly. Off-map houses use another page of the same size when their area ships.

These limits are chosen and nothing has been measured. Milestone 1 must first measure whether brick, timber and stone can share one opaque mesh and one call. If each material needs its own call, report the measured number and ask for a larger share before milestone 4. Doors, windows and roofs are counted by their own families. If a reduced house can be told apart, keep the fuller model and ask for a larger share. Never hide the change with fog or blur.

## Milestones

```json
[
  {
    "title": "Build one front-gable brick house a player can walk up to",
    "goal": "Replace 80 Fountain Street in the test build with its buff brick body, steep front gable, arched openings, off-centre door, stoop and three steps, add or reuse the outdoor floor hook, swap it in and out safely, and supply the capture adapter with its clear control."
  },
  {
    "title": "Add the centre-gable, Georgian and farmhouse forms",
    "goal": "Build 98 Albert Street with its verandah and small steep gable, place Georgian and farmhouse samples on the bench, and prove every size and window limit."
  },
  {
    "title": "Add gingerbread, board and batten and the street-line rules",
    "goal": "Deliver the lace, finials and brackets, the Richber battens and capitals, clapboard, side porch, recessed verandah, narrow landing and street-line door, with recorded facts always winning."
  },
  {
    "title": "Show all sixteen Waterloo houses together at full speed",
    "goal": "Publish the Dorset, Fountain, Central, Albert and Young group with matched detail levels, damage and its strikes control, late-load recovery and measured calls and triangles."
  },
  {
    "title": "Cover both cities and publish wherever the map exists",
    "goal": "Plan, review or explain every named Waterloo house and all 139 Kitchener rows, publish the houses on installed pages, and report the rest as unavailable."
  }
]
```

The bench is open grass near −800 m east, −470 m south, inside the player's boundary. No tree is within 32 m and no building within 40 m of that point. Each sample's front wall is centred on the given point and faces south. Only one sample loads at a time, except in the neighbour test in check 12.

| Sample | Front centre | W × depth | G | E |
|---|---|---|---:|---:|
| Georgian | −800, −470 | 9.60 × 7.20 | 9.818 | 4.091 |
| Richber | −820, −470 | 6.60 × 10.20 | 9.523 | 4.091 |
| Farmhouse | −780, −470 | 9.00 × 7.20 | 9.880 | 4.091 |

## Acceptance checks

### Common setup

These checks were worked out from the code and map data. None has been run. Milestone 1 supplies `node tools/things/house-waterloo-vernacular-cottage/check.mjs --case N --out DIR`, which runs [capture harness](capture-harness.md) cases into a new folder outside the project.

Unless a check says otherwise, use `device: desktop`, `viewport: [1440, 900]`, `when: 2026-10-06T13:00:00-04:00`, `sky: Clear`, `seed: 37` and the `clear` control below. `wait` holds `game`, `fonts`, `terrain`, `pose` and `house-waterloo-vernacular-cottage/settled`. A stage that makes no progress for 90 seconds fails. A `pose` is `[east, south, yaw, pitch]`. Yaw 0 faces north, positive yaw turns west, and positive pitch looks down. Normal views use pitch −0.10, slightly up, so the whole gable fits. Wide views use a separate camera `{id: wide, type: fixed, at: [east, height, south], angles: [yaw, pitch]}` with a 56 degree lens. Inputs start at tick 60, with 60 ticks per second. Walking speed is 1.93 m/s.

Milestone 1 registers a capture adapter with `registerCapture`. Cases pass its controls under `fixtures: {'house-waterloo-vernacular-cottage': {…}}`. The controls are `houses`, `bench`, `copies` (a second bench house and its distance), `force` (form, W, depth, E, s, step-foot drop, porch, hand, wood, wall, brick and trim), `clear`, `strikes`, `failAt`, `holdAt`, `removed` and `detail`. An unknown control or value is an error. `observe` returns states, plans, measured parts, this family's own calls and triangles, events and the player's position. The harness stops a capture on any uncaught page error, so failures made by `failAt` must be caught inside this feature.

- **`clear`** is needed because nothing in the game today removes people, cars or trees for a capture. It hides residents, pets, moving vehicles and every tree within 40 m of a loaded house, turns off their collision, and restores them all on `dispose`. The distance is chosen to include each camera in these checks except check 14's. The trees at 98 Albert, 80 Fountain and 78 Fountain would otherwise cover parts named below. Check 17 does not use it, because the performance budget must include everything in the scene.
- **`removed`** takes a list of house IDs or `all`. It puts those old buildings back and keeps the adapter running.
- **`strikes`** is a list of part, tick and strength. Milestone 4 delivers it, and it applies each contact through the damage model.
- **`waiting`** is a second gate beside `settled`. It opens when a planned house is held back because the player is in the way.

The player's boundary in `src/geo.ts` is about 1,300 m from the map centre. The front poses at 17 and 21 Central and all six Dorset houses lie 32 to 65 m outside it. Checks view those houses with fixed cameras while the player stands on Fountain Street. The height tolerance is 0.01 m. If any object still hides a named part, the setup fails and must be corrected. Several poses are in the middle of the road, so a case also fails if a car has moved the player.

1. Milestone 1, normal view. Load 80 Fountain Street. Stand at 1302.86 m east, 95.82 m south, yaw −1.3888, which is 11 m in front of the wall. See a small buff brick house with a steep front gable, a door near the right corner, two arched windows to its left and two more under the roof. With G −0.333, require the door sill at −0.333 + 0.45 = 0.117 m, upper floor at 2.858 m, wall top at −0.333 + 4.543 = 4.210 m and roof top at 4.210 + 8.02 ÷ 2 × 0.75 = 7.217 m.

2. Milestone 1, wide view. Keep the player from check 1. Put the camera at (1291.88, 15.67, 108.01), yaw −0.9941, pitch 0.4636. See one steep roof with its ridge running away from the street, one chimney and a lower rear wing. Require a main block 8.02 m wide and 12.60 m deep and a wing 2.77 m deep. The wing's wall top is 4.543 − 0.60 = 3.943 m above G and its ridge is 3.943 + 0.60 × 4.01 = 6.349 m above G, below the main ridge at 7.550 m.

3. Milestone 1, stoop walk. Stand at 1310.51 m east, 97.42 m south, yaw −1.3888, 2.00 m before the first step. Hold `KeyW` from tick 60 to 300. With 0.3 seconds to reach full speed, that is enough for about 7.4 m. The front wall is 2.00 + 0.56 + 1.20 = 3.76 m away, so a body of 0.29 m radius stops about 3.47 m from the start, plus the depth the closed door is set back in the wall. The feet rise in 3 equal steps of 0.173 m, from −0.442 to 0.077 m. No jump or fall is reported. Hold `KeyS` from tick 330 to 570 and require a return to the ground.

4. Milestone 1, edge cases. Give the planner porch drops of 0.18, 0.181, 0.36 and 0.54 m and require 1, 2, 2 and 3 rises. Force front-gable widths of 5.09, 5.10, 9.00 and 9.01 m and require refusal, a plan, a plan and refusal. In separate cases use `failAt` to throw at the shell, roof, window, door, finish and porch stages. For the door stage, also require `release` to have removed the door's own model and collision. Each case reports one `failed`, no `ready`, no new visible part, and the old building intact. Hold the window stage, cancel, load again, then release the old result. Only the newer house may appear.

5. Milestone 2, normal view. Load 98 Albert Street. Stand at 1229.85 m east, 96.51 m south, yaw −1.0101. See a wide, low red brick house with a centred door, one window on each side, a verandah and one small steep gable with an arched window. With G 3.410, require the wall top at 7.201 m, the main ridge at 3.410 + 3.791 + 2.340 = 9.541 m and the small gable's ridge at 3.410 + 3.791 + 1.960 = 9.161 m. The small gable is 3.92 m wide. The plan reports `pointed-substituted`.

6. Milestone 2, wide view. Keep the player from check 5. Put the camera at (1224.16, 19.41, 111.90), yaw −0.6153, pitch 0.4636. See the ridge parallel to Albert Street, the small gable joined to it without a gap, and a rear wing. Require a front 12.65 m wide, a main block 7.80 m deep and a wing 10.14 m deep.

7. Milestone 2, Georgian and farmhouse samples. Load the Georgian sample. Stand at −800 m east, −459 m south, yaw 0. See a plain cottage with a centred door, one flat six-over-six window on each side, a chimney at each end, very small eaves and no front gable. Its roof top is 9.818 + 4.091 + 7.20 ÷ 2 × 0.55 = 15.889 m. Then load the farmhouse and stand at −780 m east, −459 m south, yaw 0. Its door is 0.80 m off centre and its roof top is 9.880 + 4.091 + 3.60 × 0.60 = 16.131 m. For a wide view of the Georgian sample use the camera (−790, 25.82, −446), yaw 0.3948, pitch 0.4636.

8. Milestone 2, size limits. Force front-gable houses with E 4.091 and widths 5.10, 5.55, 5.56, 7.25, 7.26 and 9.00 m. The two limits are 2 × (0.50 + 1.71 ÷ 0.75) = 5.56 and 2 × (1.35 + 1.71 ÷ 0.75) = 7.26 m. Require small, small, one large, one large, two large and two large upper windows. Tops at 5.10, 7.26 and 9.00 m are 6.004, 6.814 and 7.466 m above G. No window corner may be closer than 0.20 m vertically to the deck's underside. Force a centre-gable house at E 3.791. The small gable needs a host rise of 2.060 m, so depth 6.86 m gives a plain side gable and 6.87 m gives the cross gable.

9. Milestone 3, normal view of ornament. Repeat check 5's pose with `force: {wood: 0}`. See lace on the small gable, a finial and brackets on the verandah posts. The sky or wall behind must be visible through the lace. The finial's tip is at 9.161 + 0.60 = 9.761 m. Force `wood: 60` and require a plain fascia while the recorded finial stays. Load the Richber sample and stand at −820 m east, −459 m south, yaw 0. Require battens at 0.250 m centres, a capital on each and an arch between each pair.

10. Milestone 3, wide view of the verandah and side porch. Stand at check 1's pose and load 70 and 78 Fountain Street. From (1304.79, 18.35, 185.16), yaw −0.9948, pitch 0.4636, see the verandah of number 70 inside the mapped outline. Its front wall is 1.80 m behind the outline and its five steps rise 0.149 m each. From (1299.92, 15.60, 137.48), yaw −0.9949, pitch 0.4636, see the stoop of number 78 on the front and a small side porch on the viewer's right.

11. Milestone 3, street-line limits. On the Georgian sample force the step foot 0.459 m below the stoop floor, which gives 3 rises and a run of 0.56 m. Force s to 1.86, 1.85, 0.90 and 0.89 m. Require a stoop with front steps, a landing with side steps, the same landing, and a street-line door. In the last case the sill is at 9.818 + 0.15 = 9.968 m and the roof top is 15.889 − 0.30 = 15.589 m. No part except the stone step stands in front of the wall. Stand at check 7's Georgian pose for the image.

12. Milestone 3, draws. Plan the sixteen houses in both forward and reverse order. Require identical bytes and the finish, door and porch columns in Coverage exactly. Accept forced draws of 0 and 99 and reject 100. Place two copies less than 30 m apart with the same porch, brick and chalk trim. The second becomes green. Mark its trim as recorded and require chalk.

13. Milestone 4, normal street walk. Load all sixteen houses. Stand on Fountain Street at 1315.36 m east, 150.00 m south, yaw 0.2122. Hold `KeyW` from tick 60 to 1860. With 0.3 seconds to reach full speed and 0.2 seconds to stop, that covers about 57.8 m and ends within 0.5 m of 1303.2 m east, 93.5 m south. Pass numbers 78 and 80 on the right. Require no missing or doubled house, no change of model that can be seen and no old roof left behind.

14. Milestone 4, wide view of the group. Keep the player at check 13's start. Put the camera at (1240, 130, 330), yaw −0.4412, pitch 0.5785. The centre of every one of the sixteen fronts falls inside this frame by calculation. The nearest to an edge is 65 Albert Street, at 72 per cent of the way to the bottom edge. The camera is to the south-west and the Dorset fronts face east, so those fronts cannot be read in the image. Take the forms from `observe`, and require sixteen `ready` houses, eight `front-gable` and eight `centre-gable`. In the image require a gabled roof on every house that is not hidden, and no hip roof.

15. Milestone 4, damage. At check 5's pose use `strikes` at tick 60 to bring two neighbouring verandah posts to condition 0. The roof span between them breaks by the end of that update and the house stays. Use `strikes` at tick 120 to bring the second step to 0, and require its floor polygon and walking route to close in the same update. In a new case place the player inside the planned verandah of 98 Albert Street, at 1238.42 m east, 91.14 m south, yaw 2.1347. This is 0.90 m in front of the wall and faces away from the house. Wait on `house-waterloo-vernacular-cottage/waiting` instead of `settled`. Require the old building and no part of the new one. Hold `KeyW` from tick 60 to 180, about 3.6 m, and require one `ready` event after the player is clear.

16. Milestone 4, detail comparison. At the views in checks 1, 5, 6 and 14, compare full detail with every reduced level at the distance where the game selects it. Freeze light, weather and exposure. Require the same outline mask and a difference of at most 1 out of 255 in each color channel at every pixel. Report a level that the game never selects there as unproven. If a level fails, keep the fuller model.

17. Milestone 4, performance. Use check 14's view on the builder's Apple silicon Mac mini, with the performance budget's laptop view of 1,280 × 720 and phone view of 844 × 390. This family's own parts, shadows included, use at most 8 calls and 100,800 triangles on the laptop setting, and 8 calls and 45,120 triangles on the phone setting. Read these counts from `observe`, because the harness reports calls and triangles only for the whole scene. Record doors, windows and roofs separately. The whole scene stays within 1,500 calls and 5,000,000 triangles, and 1,200 calls and 4,000,000 triangles. The harness runs on virtual time, so use the performance budget's own runner for frame time. The limits of 20 ms at the 95th percentile and 50 ms at most on the reference laptop, and 35 and 70 ms on the reference phone, stay unproven until those devices are used. Unload and require no remaining mesh, listener or floor polygon.

18. Milestone 5, audit. Require sixteen planned Waterloo houses, and six named rows that are not installed: three with coordinates, one without and two marked `missing-building`. Require nine Waterloo review rows. For Kitchener require 139 source rows with unique IDs, 37 dated 1865 or earlier and 102 later. At least 23 are in review, at most 116 are planned, and planned plus review equals 139. Every planned Kitchener row is `unavailable`, and none is counted as shown.

19. Milestone 5, normal and wide views in the live build. Run checks 1, 5 and 14 with only the `clear` control, and no `houses` or `bench`, so the game decides what to publish as it does for a player. Require the same sixteen houses if the real shell, roof, window and palette services exist. If any is missing, require the old buildings unchanged and one report naming the missing service.

20. Milestone 5, unchanged places. Stand at −800 m east, −459 m south, yaw 0, without the `bench` control, and require open grass with no sample house. Then stand at 246.28 m east, −244.24 m south, yaw −1.15. Capture it once normally and once with `removed: all`, both with `clear`. First capture the normal case twice to confirm that the harness repeats it exactly. Then require a maximum image difference of 0 and identical collision between the two cases.

## Out of scope

- Large farmhouses with kitchen wings belong to `house-farmhouse-and-estate`. Workers' houses from 1890 belong to `house-factory-worker-houses`.
- Triple gables belong to `house-berlin-vernacular-attic-gable`. Larger decorated houses belong to `house-victorian-italianate-queen-anne`. 47 Albert Street and 172 King Street South belong to `uptown-heritage-houses`.
- General porches belong to `porches-steps-and-stoops`, and matching each house to its own photo belongs to `per-house-facade-fitting`.
- Numbers and mailboxes belong to `house-numbers-and-mailboxes`, meters and pipes to `house-exterior-services`, and extra units to `duplex-triplex-conversions`.
- District boundaries and rules belong to `kitchener-heritage-districts`. Rooms and stairs belong to the interior layout generator.
- Retaining walls, fences, gardens and the Cedar Hill slopes belong to the lot and ground items. This item supplies only the steps attached to a house.
- Changing the player's boundary or shipping new map areas is not part of this item.
