# Edwardian classical and foursquare houses, 1890 to 1930

## Summary

Streets near Uptown Waterloo are lined with plain, square, solid brick houses from the years around 1910. Some have a hipped roof with one dormer in the centre. Others turn a broad attic gable to the street. Most have generous flat-headed windows, a tall chimney and a front porch as wide as the house. This item fits 55 real houses on the present map, from 44 Young Street West to 137 Albert Street, which closes the view along Ezra Street. It also gives a rule for Kitchener's Central Frederick neighbourhood. Shared kits build the parts. This item decides their proportions, joins them safely and adds the trim.

## References

Dates are publication dates unless a line says otherwise. All pages were read on 24 December 2026.

- [MacGregor/Albert Heritage Conservation District Plan](https://www.waterloo.ca/media/3o0pxs5e/macgregor-albert-heritage-district-plan.pdf), City of Waterloo, 15 June 2006, approved as amended 16 November 2007. It calls more than a quarter of the buildings Edwardian Classical, with flat-headed windows, a front porch, reddish brick and gable, hip or truncated hip roofs. The appendix has a photograph of each house, at the printed page plus 56. Take the form, porch and brick of the 33 district houses below. Policy 3.1.2 protects 137 Albert as the end of the view on Ezra Street.
- [Waterloo Municipal Heritage Register](https://media-002-ca.cdn.govstack.com/waterloo-013-ca/media/v13nmqwg/waterloo-heritage-register.pdf), updated 3 July 2025. Take the matching garage at 137 Albert, the parged concrete at 50 Albert, the buff rug brick at 127 Albert and the later dormers at 43 Central.
- [Historic Waterloo's Edwardian list](https://www.historicwaterloo.ca/architecture/edwardian), undated, with image files last changed on 22 February 2026. It lists 151 addresses, many with a year and a photograph. Take the 19 further houses that have a block on this map. The label gives the style, while the photograph decides the form.
- [137 Albert Street](https://www.historicwaterloo.ca/buildings/137albertstreet), undated. It gives the year 1915. Take the elevation from its photograph and the matching 2006 plan photograph on PDF page 81.
- [Waterloo's residential architecture](https://waterlooheritage.com/2018/09/28/the-hidden-gems-of-waterloo-our-residential-architecture/), 28 September 2018. Take the features that every unlisted house must show: symmetry, a hip or front gable, a centred dormer, tall balanced chimneys, generous windows and a classical front porch.
- [Kitchener landscape data sheets, L-NBR-11](https://www.kitchener.ca/media/dvxhqmnm/dsd_plan_chl_study_appendix_6_chl_data_sheets.pdf), December 2014. Central Frederick is bounded by Frederick Street, Lancaster Street East, Stirling Avenue North and East Avenue. It describes homes of the 1910s and 1920s with attic gables, brick and porches, and few replaced. Take the boundary, close spacing and unbroken rows.
- [Ontario Architecture, Edwardian](http://www.ontarioarchitecture.com/Edwardian.htm), undated, and [A Paper Homage, the Edwardian Four Square](https://spinnerdesign.ca/a-paper-homage-the-edwardian-four-square/), undated. Take the smooth columns, stone sills, plain lintels and one-over-one sashes.
- [Waterloo aerial photograph, spring 2026](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44), 10 cm pixels. Take roof plans. At 44 Young West the main roof measures about 9.8 by 12 m, with a porch about 9.6 by 2.0 m outside it. At 137 Albert the main roof is about 10.1 by 10 m, with a flat centre. Three more square hipped houses appear only here.
- [Waterloo address points](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Addresses/FeatureServer/0), edited 2 December 2026. They match addresses to blocks.
- The imported Kitchener heritage register, retrieved 19 December 2026. The style `4 square` has two rows, both brick: 194 Queen Street North, about 1922, and 32 Maynard Avenue, about 1930.
- Current data: [campus.json](../../public/assets/campus.json), dated 13 December 2026, with 2,391 blocks and 1,474 in the `home` style.

**The sources disagree about 137 Albert.** The wishlist and the porches spec give it an open porch with classical columns. Both photographs show an enclosed glazed porch, which this spec follows.

## Player experience

I walk up Albert Street and the house ahead is simply square. Its brick rises two full storeys to a deep pale eave. A dormer sits in the middle of the roof, the windows match on either side of the door, and white columns cross the front.

Next door has the same brick and porch, but its roof is a tall front gable with a pair of attic windows in pale shingles. The two houses are clearly from the same years and clearly not copies.

At the end of Ezra Street I reach number 137. One long low roof covers a glazed porch and a brick front room. The garage beside them has the same brick and its own small pediment. I climb five steps to the door.

From the sidewalk opposite, looking slightly up, the whole front fits in view. Up close, the sill, joint, column base and soffit each cast a shadow. From above, hips meet in clean lines and flat centres are dark.

A bad version has an off-centre dormer, a floating chimney, an old painted window beside a new one, or the same white porch on every house.

There is no new prompt, score or sound.

## Behaviour and numbers

Units are metres. Heights are above the map base of the block unless a line says world or above floor. `W` and `D` are the wall width and depth. Look at the house from the street: `x` runs from the left wall face, and depth runs back from the front wall.

### Outline and heights

The map outline is the roof edge, as the aerial shows at 44 Young West and 137 Albert. Move the wall inward by the eave overhang of 0.45, chosen for the deep shadow in the photographs. A dated measurement of one house replaces this rule. Split off a wing at an outline notch and give it a lower roof. Never stretch the main roof over a rear wing.

The default heights are:

- Ground floor 0.72, from the porch kit's 0.57 deck rise plus the shell's 0.15 house step.
- Upper floor 3.461 and upper ceiling 6.202, from two shell storeys of 2.741.
- Eave 6.652, from a chosen 0.45 of wall and frieze, which matches the photographed eave at 137 Albert.

If the highest ground at the wall is over 0.42 above base, raise the floor to stay a chosen 0.30 above that ground, and raise the other heights by the same amount.

The peak height comes from the map. Let `r` be the horizontal run from roof edge to ridge, and `s` the slope from the default eave to that peak.

1. Keep `s` from 0.45 to 1.10. These limits are chosen to span the photographed roofs.
2. If `s` is below 0.45, lower the eave until `s` is 0.45, but not below 6.15. That removes the frieze and at most 0.052 of floor height.
3. If the eave would pass below 6.15, the map height cannot hold the two photographed storeys. Keep the 6.652 eave, use a slope of 0.60 and report `height-conflict` with both peaks. The slope is chosen near the middle of the fitted houses.
4. If `s` is above 1.10, raise the eave until `s` is 1.10, but not above 7.25. A taller house goes to review.

On the full outlines of all 55 houses this gives 33 default eaves, 8 lowered, 14 conflicts and none raised. Splitting wings can change those counts, so the build tool must print them again.

### Four forms

| Form | Shape | Front door | Main examples |
|---|---|---|---|
| `hip` | Nearly square, four hips or a truncated hip | Centre | 44 Young West, 84 Albert, 39 Central |
| `front` | Ridge runs back from a broad front gable | One side | 74 Fountain, 153 Dawson, 24 Ezra |
| `cross` | Side gable with a large front gable | From evidence, otherwise one side | 88 and 89 Albert, 43 Central |
| `semi` | Two mirrored units under one hip | Outer ends | 120 Albert |

Accept a detached wall width from 5.50 to 14.50. Both limits are chosen. Each semi-detached unit needs at least 4.60 of clear width inside the party wall. A narrower house is rejected with its width.

A hip normally ends in a ridge or a point. Where the aerial shows a flat centre, use a truncated hip with that measured deck. With deck width `c`, the run is (roof width − c) / 2.

| House | Roof edge | Eave | Rise | Run | Slope | World peak |
|---|---|---:|---:|---:|---:|---:|
| 44 Young West | 9.575 × 12.31, deck 1.50 wide | 6.652 | 3.458 | 4.0375 | 0.856 | 12.49 |
| 84 Albert | 10.24 × 12.07 | 6.652 | 3.928 | 5.12 | 0.767 | 13.30 |
| 39 Central | 9.10 × 9.57 | 6.652 | 2.488 | 4.55 | 0.547 | 12.56 |
| 74 Fountain | 9.07 × 9.08 | 6.652 | 3.188 | 4.535 | 0.703 | 11.14 |
| 120 Albert, conflict | 10.62 × 13.14 | 6.652 | 3.186 | 5.31 | 0.600 | 14.178 |

At 44 Young West the deck is 12.31 − 2 × 4.0375 = 4.235 long. The map peak at 120 Albert is 12.03 in the world, so the conflict raises it by 2.148. The build report must show that difference beside the photograph.

### Dormers

Place a dormer on the centre line of the roof front, with its foot one quarter of the run uphill, as `roof-kit` does. There are two sizes.

| Size | Front width | Front wall | Window | Gable | Total | Rise needed |
|---|---:|---:|---|---:|---:|---:|
| `standard` | 1.80 | 1.60 | 1.00 × 1.10 | 0.45 | 2.05 | 2.05 / 0.75 = 2.733 |
| `low` | 1.80 | 1.10 | 0.90 × 0.65 | 0.30 | 1.40 | 1.40 / 0.75 = 1.867 |

The first is the roof kit's size. The second is chosen for shallow roofs such as 39 Central. Try `standard`, then `low`. Below 1.867 leave out an inferred dormer. A documented dormer that does not fit sends the house to review.

At 44 Young West the dormer foot is 0.865 above the eave and its peak is 0.865 + 2.05 = 2.915. It meets the main slope at 2.915 / 0.856 = 3.41, before the 4.0375 run ends. At 39 Central the low dormer ends at 0.622 + 1.40 = 2.022, below the 2.488 ridge.

At 84 Albert the photograph shows a wide low dormer. Ask for a 2.80 front and a 1.10 wall. The width is chosen from the photograph. A listed hip without a visible dormer gets none. An unlisted hip gets one.

### Attic gables

The front gable wall stands above the brick front. Clad it in pale painted wood shingle or clapboard, as in most photographs. Add a strip of roof across its base, 0.30 deep and 0.20 high, as at 100, 118 and 153 Dawson. Turn the main eave 0.60 around each front corner as a cornice return. These three sizes are chosen from photographs. If the strip or return would cross a window or a bay, shorten it to leave 0.20.

Choose the first attic window that fits. `R` is the gable rise and `s` its slope.

| Window | Size | Sill above eave | Condition |
|---|---|---:|---|
| `palladian`, only from evidence | Two 0.40 × 0.80 side lights and a 0.60 × 1.30 round-headed centre, joined by 0.10 posts | 0.50 | R ≥ 1.30 + 1.05s and R ≥ 1.80 + 0.55s |
| `pair` | Two 0.70 × 1.00 sashes with a 0.09 post | 0.50 | R ≥ 1.50 + 0.995s |
| `short` | Two 0.70 × 0.60 sashes with a 0.09 post | 0.50 | R ≥ 1.10 + 0.995s |
| `vent` | One 0.40 × 0.60 louvre | 0.50 | R ≥ 1.10 + 0.45s |

Each condition leaves 0.25 beside the top corners for casing and a bargeboard. All sizes are chosen. At 130 Erb West the default gable rises 1.678 with slope 0.467, so the pair needs 1.965 and fails. The short pair needs 1.565 and fits.

### Front openings

A photographed opening position always wins. Otherwise use these defaults. The openings come from `residential-window-family` and `exterior-door-family`.

| Case | Door centre | Ground window | Upper windows |
|---|---|---|---|
| `hip`, W at least 7.20 | 0.50W, 1.5204 wide with two sidelights | Pairs centred at 0.22W and 0.78W | Singles centred at 0.22W and 0.78W |
| `front` or `cross`, and narrower `hip` | 1.10 from the drawn side, 0.9204 wide | One pair centred at 0.68W from that side | Singles centred at 0.25W and 0.75W |
| `semi`, each unit | 0.80 from the outer wall | One pair centred at 0.68 of the unit width | Singles centred at 0.25 and 0.75 of the unit width |

A pair is two 1.00 × 1.50 flat-headed sashes with one 0.09 jamb, 2.09 in all. Its sill is 0.75 above the floor. This is the window kit's foursquare default. Add a third centre window over the door only from evidence. Use one-over-one glass where a photograph shows it, otherwise the kit default.

At W = 7.20 the left pair ends at 1.584 + 1.045 = 2.629, and the door with sidelights begins at 3.60 − 0.760 = 2.840. The 0.211 between them passes the shell's 0.20 minimum. At W = 5.50 the side door ends at 1.560 and the pair covers 2.695 to 4.785. At a unit width of 4.60 they are 1.260 and 2.083 to 4.173.

At 44 Young West, W is 9.575 − 0.90 = 8.675. The photograph shows three lights on each side of the door. Three 0.80 sashes with two 0.09 jambs are 2.58 wide. The left group covers 0.619 to 3.199 and the door begins at 3.577, so 0.378 remains. A central upper door opens onto the balcony.

Ask for a 0.10 plain stone lintel and a 0.07 stone sill, which are the window kit's sizes. Do not add shutters unless a photograph shows them. Put side and rear windows on the shell's default bays, and keep service rooms smaller than front rooms.

### Porches

`porches-steps-and-stoops` owns decks, stairs, rails, columns and porch roofs. This item sends one request for each front door.

- Ask for a full-width verandah. That kit stops 0.15 short of each wall end and at 9.00 in all. Its accepted depths are 2.4, 2.1 and 1.8. Its enclosed form is at most 4.80 wide, with depths of 2.1, 1.8 and 1.5.
- For a hip or front gable house with no photograph, ask for classical columns. That kit uses round columns, 0.23 at the base and 0.18 at the neck, on brick piers.
- Use an enclosed, small, brick-pier or missing porch where the table says so.
- At 44 Young West ask for a flat roof with a rail, because the photograph shows a balcony. The aerial porch is about 9.6 wide, so ask the owner to raise its limit for this house. Until then the kit gives 8.675 − 0.30 = 8.375 and has no flat roof.

With a depth of 2.4 and the kit's 1 in 4 slope, the porch roof reaches 0.57 + 2.42 + 0.10 + 2.70 × 0.25 = 3.765 above grade. That is 3.045 above the floor. The upper sill is 2.741 + 0.75 = 3.491 above the floor, which leaves 0.446.

### Chimneys

Two stacks are the default for an unlisted hip and one for a front gable. Use the count in a photograph for a listed house. A pair stands at one quarter and three quarters of the ridge width, on the rear slope. One stack stands on the side away from the door.

Use the roof kit's 0.80 × 0.60 brick stack. The cap is at least 0.90 above the highest roof contact and at least 0.60 above the main peak. The second limit is chosen so that the stack still reads as tall from the street. Run the brick down to the attic floor. Where a stack stands on an outside wall, run it to the foundation.

### 137 Albert Street

Use this local frame. The origin is at (1090.05, −74.45). `u` runs right along the front, in map direction (−0.4427, −0.8965). `v` runs into the house, in direction (−0.8965, 0.4427). Photograph positions are accurate to about 0.15.

- Main roof edge: u −1.08 to 9.06, v 2.64 to 12.16, or 10.14 × 9.52.
- Main wall: u −0.63 to 8.61, v 3.09 to 11.71, or 9.24 × 8.62.
- Front room and porch roof edge: u 0 to 9.06, from v = 0 back to the wall at 3.09.
- Attic gable: centre u 6.505, width 5.11, rise 2.248 at slope 0.88.
- Attic window: three lights, 1.60 × 0.95, sill 0.45 above the eave.
- Upper windows: pair 1.42 wide at u 1.67, triple 2.17 wide at u 6.47.
- Ground window: four lights, 2.66 wide at u 6.38.
- Front door: u 2.24.
- Porch pediment: 3.17 wide at u 2.45.
- North stack: 0.60 wide, centred at u 8.24 and v 7.40.

World heights are:

- The ground at the stair foot is about 4.79, and 4.807 one metre in front of the door.
- The threshold is 1.07 above that ground in the photograph, so the floor is 5.87.
- The porch deck is 0.15 lower at 5.72. The rise is 0.93, which needs five steps of 0.186. The photograph also shows five.
- The eave is 5.87 + 5.482 + 0.45 = 11.802, or 6.995 above the ground.
- The peak stays at the map height, 4.94 + 9.48 = 14.42. The rise is 2.618.

The flat centre is 2.70 deep, so the run is (9.52 − 2.70) / 2 = 3.41 and the slope is 0.768. The deck is then 10.14 − 6.82 = 3.32 wide, close to the 3.2 seen in the aerial. The attic gable ends 0.37 below the peak. The north stack rises 1.00 above the peak, to 15.42, as the photograph suggests. A second stack stands on the rear slope, 0.90 above its roof contact, because the aerial shows two.

This item builds the long low roof and the front room under it. The roof starts 2.55 above the floor at v = 0 and rises 0.75 to 3.30 at the wall. That passes 0.191 below the upper sill. The front room wall is at v = 0.30. The porch owner supplies the glazed screen, deck, door surround and steps at the left.

The brick is `red`, not the map's tan. The low wooden wing at the left has no measured outline, so leave it out and report `unfitted-annex`.

**Garage.** The garage roof edge is u 9.06 to 12.39 and v 0.68 to 8.25, so it is 3.33 wide. The door kit needs a clear inside width of 3.0472 for its 2.7432 leaf. Two ordinary 0.24 walls inside this outline would leave only 2.85. Use the house wall as the left side and one 0.11 brick wall at the right, with its outside face on the map line. The clear width is 3.33 − 0.11 = 3.22. That leaves 0.238 beside each edge of the leaf.

The slab is 0.05 above the ground at the leaf, at 4.88. The garage ceiling is 2.75 above the slab. The leaf and its track need 2.1336 + 0.45 = 2.5836, so 0.166 is spare. Give it a gable roof running back from the front, a low pediment and a white leaf with one row of lights. Use the same brick, mortar and wear as the house.

Matching garages that stand apart from their houses belong to `detached-garages`. Publish the house's brick, trim and roof recipe through `matchFor(id)` so that item can reuse them. Until that item exists, leave a separate garage unchanged. The other attached garages in the tables follow the rule above only when their clear width passes. Otherwise fit a closed panel in the same brick opening and report `garage-limited`.

### Materials and trim

An observed colour wins. Use `red` for a listed house whose row does not name another colour. For an unlisted house use the facade palette's foursquare shares, 40 buff and 60 red per 100. Common bond has five stretcher courses and one header course.

This item adds a 0.30 frieze board, a closed soffit, cornice returns, the gable base strip, the Palladian surround and simple window casing. Boards are 0.025 thick and follow each corner with a mitre. Trim is cream #E2DBCA, the window kit's colour, unless a photograph shows another. There are no rafter tails and no lace-like bargeboards.

### Which houses belong

Evidence for one address wins over every rule. Inside the MacGregor/Albert district take only the listed houses, because the plan described every house there.

Never change another current `home` block to reach a share.

For new map areas use this order.

1. Take a house that a dated register, plan or photograph calls Edwardian or foursquare. Refuse a house listed under another style.
2. Elsewhere require a source year from 1900 to 1930, a detached or semi-detached house, at least two storeys, an outline of 55 to 230 square metres and a width to depth ratio of 0.60 to 1.80. Accept each limit itself. The ratio is chosen to exclude long rows.
3. Call `chooseArts` first. In Kitchener, also let the Berlin vernacular family answer first for years up to 1915. Neither has code, so select no unlisted house until both have shipped. Take only a house that both decline.
4. Draw the `type` bucket. In the older Waterloo neighbourhoods named by Historic Waterloo's list, take buckets 0 to 24. In Central Frederick take 0 to 59. The first share follows the district plan. The second is chosen.
5. Draw the `form` bucket. Buckets 0 to 63 give `front` and 64 to 99 give `hip`. Of the 50 listed front and hip houses, 32 are `front`, which is 64 per cent.

Hash this item's ID, the purpose and the block ID, separated by null bytes, with the project's unsigned 32-bit FNV-1a. The bucket is the hash modulo 100. Purposes are `type`, `form`, `side` and `gable`. For `side`, 0 to 49 puts the door at the left. For `gable`, 0 to 59 gives shingle and 60 to 99 gives clapboard. These two shares are chosen. The facade kit draws the brick.

If two houses side by side would match in form, side, gable and brick, move the gable of the higher ID to the other cladding. Never change a documented field.

Do not use `era` from the building classification. It says 1961 to 1980 for 2,391 of 2,392 records, including these houses.

## States and edge cases

- **Staging.** Build the shell, roof, windows, doors, porch, facade and trim out of sight. Publish them together. The old house stays visible and solid until then.
- **Failure or cancellation.** Dispose of every new part and keep the old house. Report the block, revision, stage and reason once. A late result from an older revision is thrown away. A retry starts from the original plan.
- **Removal.** Remove the new house, then restore the old drawing, aerial rows, door mount, light anchors and collision in the same frame.
- **Missing kit.** If the shell or roof is missing, do not publish the house. If the porch kit is missing, keep the present canopy and steps when they still meet the door, otherwise do not publish. If the window or facade kit is missing, do not publish, because painted windows would show beside cut ones.
- **Missing photograph data.** An unknown value uses a default and is marked `inferred`.
- **Open porch at 137 Albert.** Until the porch kit accepts the enclosed request, use its own columned verandah and report `porch-evidence-conflict`. Do not build this item's low front roof over it.
- **Shared wall.** The two units at 120 Albert share one 0.20 wall and one roof. Damage or repainting in one unit must not change the other unit's parts.
- **Close neighbour.** If a wall is less than 0.75 from another building, reduce the overhang to the gap minus 0.30, with a minimum of zero.
- **Tree against the house.** Report a tree trunk within 0.35 of a new solid part. Do not move the tree. The 17 m tree in front of 44 Young West stays.
- **Altered houses.** Keep later changes shown in the photographs. This includes the sided front at 118 Erb West, the flat upper floor at 91 Fountain, the rear additions at 22 Ezra and 14 Menno, and the missing verandah at 16 Ezra.
- **16 Ezra Street.** The map style is `apartments`. Change only its appearance. Keep its use, residents and access data.
- **Contact.** The player stops at brick, columns, piers and stacks. A vehicle receives the impact through physics and the struck part receives one damage event. Steps, floors and the porch deck carry the player.
- **Broken support.** Removing a porch pier lets the porch owner decide what falls. Removing a wall region drops the frieze, casing and gable parts fixed to it. A stack falls when its roof region is removed.
- **Save and load.** `damage-model` saves part condition. This item saves only the recipe version, evidence revision and removed roof regions, so nothing is stored twice. Restore both before the house first appears. Ignore an unknown region ID and log it once.
- **Weather and night.** Rain, snow and lighting use the kits' surfaces.
- **Interrupted detail switch.** Keep the last complete level visible.

## Interfaces

New code goes in `src/things/house-edwardian-foursquare/`, tools and Blender scripts in `tools/things/house-edwardian-foursquare/` and exports in `public/assets/things/house-edwardian-foursquare/`.

```ts
planEdwardian(record, terrain, evidence): EdwardianPlan | {rejected: string, field?: string}
edwardianKit(plan): ShellKit
chooseEdwardian(record, zone): {selected: boolean, rule: 'evidence' | 'zone' | 'none', bucket?: number}
stageEdwardian(plan, state, signal): Promise<EdwardianStage>  // publish(), rollback(), snapshot(), dispose()
edwardian(id): EdwardianPlan | undefined
matchFor(id): {brick, mortar, trim, roof, wear} | undefined
applyEdwardianState(id, revision, patch): void
onEdwardian(listener): () => void  // published, removed, failed, partChanged
```

`node tools/things/house-edwardian-foursquare/house.mjs select|build|check` makes the plans offline, builds the shells and checks every number. The game loads the finished plans. Plans are sorted by block ID, so input order cannot change a byte.

A plan holds the ID, revision, form, wall runs, heights, slope, dormer, gable window, openings, stacks, porch request, garage, facade recipe and trim. Every value has a basis of `documented`, `observed`, `inferred` or `other style`, with its evidence ID.

**Uses.** `planShell` and `stageShell` from `building-shell-generator`; `planRoof` and `stageRoof` from `roof-kit`; `planWindow` and `stageWindow` from `residential-window-family`; `ExteriorDoors.bind` from `exterior-door-family`; `resolveFacade` and `bindFacade` from `facade-material-palettes`; `planPorch` from `porches-steps-and-stoops`; and `override` from `per-house-facade-fitting`. Only the door family has code today. Milestone 1 cannot start until the shell, roof, window and facade functions have shipped. Check their shipped names first. Join those kits and the porch to the shell's publish step, so that one failure rolls all of them back.

`ExteriorDoors.bind` has no separate publish step. It shows its doors when its `ready` promise resolves. So bind the doors last, when every other kit is staged, and publish the shell when `ready` resolves. If it rejects, call `release` and keep the old house. The old front door is mounted by `homeDoor` in `city-homes.ts` through `door-handling`. Remove that mount on publishing and restore it on rollback.

These features return a service now: `damage-model`, `physics-and-ragdoll`, `material-library`, `level-of-detail`, `building-classification`, `save-state`, `surface-weather-layer`, `exterior-door-family` and `night-light-rendering`. List each one used in `requires`. `capture-harness` and `performance-budget` return none, so import `registerCapture` and `registerCost`. An ID in `requires` that does not exist, or an error in this item's setup, stops every feature and the map. So add a kit to `requires` only once it exists, and catch the errors of each house inside this item.

`damage-model` already saves the condition of every registered part. Register stacks as `masonry` and trim as `wood` with `registerPart`, change them with `applyBatch` and read `partChanged` through `subscribe`. An unknown profile only warns and becomes masonry, so test each name. Pieces that fall need bodies registered by this item, because no debris feature has code. `save-state` is read-only. This item saves through its own `save()` and `ctx.checkpoint()`.

**Requests to owners.**

- `roof-kit`: truncated hip deck, 0.45 overhang, low dormer, 2.80 dormer width and raised stack cap. If refused, keep a small adapter in this item's folder.
- `building-shell-generator`: a 0.11 wall for one garage side. If refused, use a fixed closed garage panel and report it.
- `porches-steps-and-stoops`: enclosed screen at 137 Albert, flat balcony roof at 44 Young West, and new records for the listed porches. If refused, use that kit's nearest form and report the difference.
- `facade-material-palettes`: painted wood shingle and pale parged concrete. If refused, use clapboard, and the `stucco` recipe in a paler colour.
- `house-interwar-boulevard-suburbs`: call `chooseEdwardian` before its own step for years 1920 to 1930 in Central Frederick. If refused, stop this item's unlisted choices there at 1919.

The porches spec expects columns at 137 Albert, an enclosed porch at 39 Central and round columns at 89 Albert. The photographs show an enclosed porch, a part-width porch and brick piers. When its owner accepts these requests, each record and its check must change together.

**Current code affected.** Today [city-skin.ts](../../src/city-skin.ts), [city-homes.ts](../../src/city-homes.ts) and [city-roofs.ts](../../src/city-roofs.ts) draw these houses. [buildings.ts](../../src/buildings.ts) switches their detail, [aerial.ts](../../src/aerial.ts) draws the flight, and [physics.ts](../../src/physics.ts) adds wall barriers.

For a published ID, each old behaviour gets a new owner:

- Brick face and painted window bays: shell, facade and window kits.
- `pitchedRoof`, eave and downspout: roof kit.
- Flat canopy: porch kit.
- Wall barrier and the solver's copy of it: shell collision.
- Camera obstruction: this item's wall and roof shapes.
- Window light anchors on painted panels: one for each new window.
- Near and far switch, aerial walls and roof: this item's detail levels.
- Number plate, mailbox and lamp: kept until their own items replace them.
- Block ID, address, map position and saved ownership: unchanged.

`rebuildHouses` does not exist yet, and `per-house-facade-fitting` plans it for its own capture use only. Agree one shared hook on `Architecture` with that owner. It must rebuild a block with the adopted parts left out, in both the near and far groups. Reach `Architecture` through `ctx.sound.architecture`, as `damage-model/world.ts` does.

The old wall barriers stand on the map outline, 0.45 outside the new wall, and `Physics` cannot remove them. Set `breached` on each barrier whose `owner` is that block, and mask its solver face with `replaceWorld`, as `damage-model/world.ts` does. Undo both on rollback. `replaceWorld` throws if a face is already masked, so skip and report a house with a broken wall.

`viewCast` tests only the old wall and glass materials in the live group. Add the new solid shapes to it, or the camera passes through the house.

The flight builds a new `Aerial` for each sheet from `session.aerial`, so there is no lasting mesh to edit. Drop published IDs from the returned `blocks` and `roofOffsets` together, then add a far mesh to that sheet's scene. `Aerial.dispose` frees every geometry and material, so give it clones. Its ground shadows also come from `blocks`, so paint the new house's shadow. `CitySkyline` draws only blocks at least 12 high, and no listed block is that tall.

The stored front is `b.city.front`. `homeEntries` reads it for the drawn door, and `city-entries.ts`, `city-icon.ts` and the offline access and address tools also use it. At 137 Albert it is near u 6.51, while the photographed door is at u 2.24. That spec's planned `fittedFront` moves it only when `tools/city-map.mjs` rebuilds the map, and the inputs for that are not in the repository. Do not publish 137 Albert, and do not close milestone 3, until the stored front has moved.

In `tests/`, run `city`, `city-survey` and `west-villas`, which import `homeEntries`, `albert-392`, which uses `citySkin`, and `night-light-rendering`. Also run `city-access`, `city-address` and `city-profiles` in `tools/`, `band` and `restore-bays` in `tools/world/`, and the audits in `tools/world/findings/` that import `homeEntries`. Plans for blocks that this item does not adopt must stay identical to the byte. No existing asset or save cache is deleted.

**Hooks for later items.** `houses-converted-to-business` gets clear wall runs for signs, the porch side with room for a ramp, the lawn depth and trim that can stay inside. `interior-layout-generator` gets floors, openings, the hall position, the party wall and the garage boundary. House numbers use the front door frame. Exterior services avoid windows, stacks and the porch.

**Test control.** Milestone 1 delivers `walk.edwardianQA` in the local `?qa` build and registers it with the capture harness. It has `plan(id)`, `counts()`, `stage(id, patch)`, `camera(position, target)`, `detail(level)`, `parts(id)`, `events()`, `hold(stage)`, `fail(stage)`, `release()`, `zone(fixture)`, `single(id)`, `hideTrees(value)`, `quiet(value)` and `clear()`. `quiet` hides traffic and people, which the harness cannot do. `stage` resolves on `published` or `failed`. `single(id)` hides the city and puts one copy on flat ground at height 0, with the middle of its front at (0, 0), facing positive Z. `clear` restores the starting map. Milestone 5 adds `hit(partId, dose)`, `removeRoof(id, region)` and `car(speed, partId)`. The first calls `applyBatch`, the second the shell control, and the third follows `physics-and-ragdoll/car-lab.ts`.

## Coverage

There are 55 fitted houses. The 2006 plan gives 33, Historic Waterloo gives 19 more, and the aerial gives 3. By form there are 32 `front`, 18 `hip`, 4 `cross` and 1 `semi`.

"Red" means red or brown-red brick. A year is Historic Waterloo's. "Hidden" means that trees cover the part, so its default is inferred.

### From the 2006 district plan

| Address | Block | Form | What to keep, and year |
|---|---:|---|---|
| 50 Albert | 216497210 | hip | Pale parged concrete, centred Palladian dormer, two tall end stacks, columned portico with balcony, 1905 |
| 66 Albert | 738404060 | front, roof hidden | Orange-red, front bay, side porch, 1911 |
| 75 Albert | 243698157 | front | Older house with an Edwardian front, shingled gable, second dormer, recessed brick porch, 1905 and 1915 |
| 81 Albert | 243698208 | front | Red, full verandah, cream square columns on a brick parapet, small pediment, 1913 |
| 84 Albert | 243698141 | hip | Red, wide low centred dormer, right rear stack, pedimented portico at left, shutters, 1911 |
| 88 Albert | 243698162 | cross | Buff brick, front gable, right stack |
| 89 Albert | 243698176 | cross | Dark red, broad gabled verandah with arched fascia on brick piers, 1917 |
| 105 Albert | 243698216 | hip | Red, small arched dormer, tall left stack, round-arched door, flat garage at left, no verandah |
| 106 Albert | 220798645 | hip | Red, low roof, corner porch, 1907 |
| 108 Albert | 220798646 | front | Red, full verandah, white columns, balcony rail, 1910 |
| 120 Albert | 193324866 | semi | Red, half-timbered front gable, full brick-pier verandah |
| 127 Albert | 220798633 | front | Buff rug brick, arched verandah, cobblestone base |
| 128 Albert | 220798628 | front | Red, sided upper bay, brick-pier porch |
| 129 Albert | 220798632 | hip | Red, low dormer, small hood, later picture window |
| 133 Albert | 220798631 | front | Tan-brown, centred portico with round columns, garage at left, 1914 |
| 137 Albert | 220798630 | hip | Own section above, 1915 |
| 39 Central | 220798640 | hip | Dark red, centred dormer, part-width porch |
| 41 Central | 220798642 | hip | Red, low roof, pedimented portico on paired columns, wide stone heads |
| 43 Central | 220798643 | cross | Red, two oversized later dormers, centred portico |
| 54 Dorset | 243698137 | front | Red, enclosed pedimented porch at right |
| 58 Dorset | 243698192 | front | Red, open pedimented brick porch at left |
| 60 Dorset | 243698155 | hip | Red, centred dormer, arched brick porch |
| 73 Dorset | 243698185 | hip | Brown, front bay, left porch |
| 74 Fountain | 243698196 | front | Red, full verandah, pediment, white square columns on brick piers, 1914 |
| 91 Fountain | 243698213 | front | Brick ground floor, later sided flat upper floor |
| 26 Spring West | 243698126 | front | Red, small house, pedimented brick-pier porch |
| 34 Spring West | 243698225 | hip | Red, gabled round-headed doorway, faces Fountain, partly hidden |
| 47 Spring West | 738404055 | cross | As 89 Albert, flat garage at right, 1918 |
| 29 Young West | 239780411 | hip | Red, small columned portico, four-light window, wooden outside stair, faces Albert |
| 43 Young West | 243698226 | hip | Red, left turret, round-column portico, two oval windows, copper bay roof, 1908 |
| 44 Young West | 243698195 | hip | Red, symmetrical, centred dormer, full flat verandah on slender round columns, left stack, 1907 |
| 47 Young West | 243698151 | hip, roof hidden | Dark brown, square front, five-light window, brick-pier porch |
| 57 Young West | 228625935 | front | Red, grey gable siding, enclosed brick entry at left, 1907 |

The turret at 43 Young West comes from the Victorian house kit when it exists. Until then report `turret-pending` and leave that house out. The plan also lists 11 Central, 80 and 82 Dorset, 10 Spring West and 6 Young West. None has a block within 12 m, so report each as `missing-block`.

### From Historic Waterloo

| Address | Block | Year and what to keep |
|---|---:|---|
| 21 Avondale North | 243696986 | 1911. Green metal roof, enclosed sided porch with six windows, balcony above, left gable with round-headed window |
| 12 Avondale South | 243697094 | 1914. Glazed porch on blue painted piers, sided room above, garage at left |
| 21 Avondale South | 243697049 | 1914. Orange-red, full verandah on slim wood posts, blue pediment panel |
| 100 Dawson | 243697063 | 1914. Blue-grey gable, enclosed porch with brick piers and small pediment, rear stack |
| 118 Dawson | 243697022 | 1913. White gable with three lights, full verandah, white columns on brick piers, shutters |
| 153 Dawson | 243697075 | 1914. White gable with a pair, full verandah, tall square columns, left stack |
| 114 Erb West | 220492104 | 1913. Left gable, full verandah with solid balcony rail |
| 116 Erb West | 220492107 | 1910. Palladian window, left gable with round-headed window, brick-pier porch with white rail, tall left stack |
| 118 Erb West | 220492106 | 1913. Later beige siding across the front, no porch |
| 130 Erb West | 220492115 | 1914. White gable, green trim, enclosed porch on brick piers |
| 132 Erb West | 220492116 | 1914. Green roof, tall stack, front partly hidden |
| 177 Erb West | 227730722 | 1910. White gable without a window, enclosed brick porch with wide pediment, right bay, stack |
| 183 Erb West | 227730720 | 1913. Palladian window, red roof, full verandah on round columns and brick piers, right gable, stack |
| 29 Euclid | 740024350 | 1913. White upper siding, iron posts and balcony rail |
| 16 Ezra | 220798622 | 1910. White gable, right bay, rear stack, open deck with brick piers after the verandah was lost in 2015 |
| 22 Ezra | 220798618 | 1911. Part-width pedimented porch, tall sided rear addition |
| 24 Ezra | 220798619 | 1913. Verandah with square columns on brick piers, rear stack, low sided annex |
| 14 Menno | 243697083 | 1912. White shingled gable, full verandah on round columns, large rear dormers |
| 21 Menno | 243696989 | 1913. Full verandah, tapered white posts on brick piers, left gable and bay, stack |

All use `front` and are red brick unless the note says otherwise. Of the 151 listed addresses, 34 match a map block. Fifteen of those are already in the first table. Two addresses, 395 Lexington and 215 Woolwich, had no address point. The other 115 are not on a present block. Keep all 117 in the evidence file for later map areas.

### From the aerial only

All three use `hip`.

- 11 to 13 Avondale South, 243696995: square brown roof, small flat centre and full-width front porch.
- 117 Erb West, 222401108: square brown roof meeting almost at a point.
- 13 Dunbar South, 243696955: grey roof, front dormer and wide front porch.

Their style is inferred from the roof alone. Collect a dated street photograph before calling them documented.

### Kitchener

The present map has no Kitchener houses. Two houses join by evidence when their blocks arrive: 194 Queen Street North, outline 2008144, and 32 Maynard Avenue, outline 2010213. Both use `hip`. Central Frederick uses the data sheet's four boundary streets and the rule above. `districtsAt` has no district there, and returns `available: false` until its data loads, so store that polygon here. Keep every existing outline and never put a modern house in a gap in the evidence.

## Art direction

**Look.** Judge each house first as a grey shape. The hip should read as a calm square block and the front gable as one large triangle on it. The eave shadow is the strongest horizontal line and the porch the second. Ornament is sparse.

**Materials.** Use shared `brick`, `concrete`, `stone`, `wood`, `asphalt`, `metals` and `glass` surfaces. Brick is slightly uneven, with lime joints and darker drips under sill ends. Painted columns wear at the base. Shingles fade more on the south and west sides. The house and its garage weather together.

**Asset kit.** One reproducible Blender script makes the frieze, soffit, cornice return, gable strip, bargeboard, Palladian surround, casing corners and garage pediment. Extend straight boards only. Bevel near edges by 0.004. Export named parts, sockets and simple collision shapes in GLB.

**Reference.** Compare a finished red brick wall, stone sill and paired window with `referenceFor('house-edwardian-foursquare', 'bay')`. Match joint depth, roughness range and edge wear. `art-reference-set` will own that function, which has no code yet. Until its entry is approved, report the comparison as pending.

**Detail levels.** Use full detail within 40 m, the middle level to the present 114 to 137 m switch, and the far level beyond. At 40 m, with 1,080 lines and a 55 degree view, one metre is about 26 pixels, so the middle level may drop bevels and parts under 0.02. The far level keeps the eave shadow, dormer, stacks, porch opening, window groups and garage. The flight uses the same far mesh.

| Limit, triangles / colour draws | Full | Middle | Far |
|---|---:|---:|---:|
| Whole house, all kits together | 32,000 / 16 | 8,000 / 8 | 2,000 / 4 |
| Trim added by this item | 5,000 / 3 | 2,000 / 2 | 200 / 1 |

The heaviest sampled street point is (1309.94, 124.80). In all directions it has 4 houses within 40 m, 16 more within 137 m and 16 more within 440 m. The limit is 128,000 + 128,000 + 32,000 = 288,000 triangles and 64 + 128 + 64 = 256 draws. This item's trim is at most 20,000 + 32,000 + 3,200 = 55,200 triangles and 12 + 32 + 16 = 60 draws.

Merge fixed trim by material and keep part IDs. This item adds no private texture. Its GLB may be up to 0.6 MB, and publishing may use 2 ms of one frame on Ralph, the Mac mini that runs builds. Every limit here is chosen and nothing has been timed. Milestone 1 must measure the old houses at both points before its own.

## Milestones

```json
[
  {
    "title": "Symmetrical hipped foursquares",
    "goal": "Players can walk to 44 Young Street West, 84 Albert Street and 39 Central Street and see square brick houses with fitted hips, centred dormers, tall stacks and generous windows, with the old geometry replaced safely."
  },
  {
    "title": "Front gables and full-width classical porches",
    "goal": "Players can compare 74 Fountain Street, 81 Albert Street and the listed front-gabled houses, with attic windows, cornice returns and columned porches that meet the ground and door."
  },
  {
    "title": "137 Albert Street and its matching garage",
    "goal": "Players reach the end of Ezra Street and find the photographed attic gable, enclosed porch, five steps, long low roof and working brick garage at 137 Albert Street."
  },
  {
    "title": "All listed Waterloo houses",
    "goal": "Players find every listed house with a map block in its documented form, including the semi-detached pair and altered houses, with matching distant versions and measured budgets."
  },
  {
    "title": "Damage, repair and saved parts",
    "goal": "Players can break and repair separate stacks, trim, porch supports and roof regions, and each house keeps that state through travel, saving and loading."
  },
  {
    "title": "Central Frederick and later map areas",
    "goal": "Documented Kitchener houses and stable neighbourhood shares place the family in new Waterloo and Kitchener areas without taking houses from other styles, and the full coverage report passes."
  }
]
```

## Acceptance checks

None of these checks can be set up today. Each needs its milestone's `edwardianQA` methods and the kits named under Interfaces, which have no code yet. Run them on Ralph in the local `?qa` build at 1920 by 1080 with fixed resolution. Unless a check changes it, write each as a capture case with `when` `2027-06-21T10:00:00-04:00`, `sky` `Clear`, `seed` 37 and `fixtures.quiet` true. Sixty ticks are one second. A case holds one `when` and one `sky`, so each other time or weather is its own case. A case cannot call a method partway through, so timed calls go in `fixtures` and this item makes them in its `update`. The adapter's `ready` waits for the `published` event. Positions are metres east and south. Height limits are 0.01 m and counts are exact.

These values come from the map, terrain and tree files, the camera code and arithmetic. No check has been run and no pose has been seen in the game. Parked cars and later objects were not included in the sight tests. The player camera is about 4.85 m behind the player. A yaw of `h` faces −(sin h, cos h). Negative player pitch looks up. For fixed cameras, which have a 56 degree view, positive pitch looks down.

| Pose | House | Player x, z, yaw, pitch | Feet | Wide camera, yaw, pitch |
|---|---|---|---:|---|
| Y | 44 Young West | 1267.197, 227.909, 0.7403, −0.10 | 2.351 | (1271.71, 23.24, 205.00), 2.1315, 0.5430 |
| H | 84 Albert | 1315.914, 140.783, 2.1496, −0.10 | 0.140 | (1317.59, 12.06, 139.69), 2.1497, 0.2265 |
| C | 39 Central | 1248.523, 4.003, −3.1185, −0.10 | 3.037 | (1251.30, 11.61, −5.56), 2.9539, 0.4498 |
| F | 74 Fountain | 1313.942, 152.190, −1.3879, −0.10 | 0.755 | (1311.98, 12.92, 152.55), −1.3879, 0.3269 |
| A | 137 Albert | 1096.113, −82.495, 2.0295, −0.10 | 4.457 | (1109.56, 16.26, −89.14), 2.0297, 0.2220 |
| S | 120 Albert | 1147.853, −34.287, −0.9130, −0.10 | 3.792 | (1140.73, 15.91, −28.79), −0.9134, 0.3248 |

1. Milestone 1, player camera at Y. Stand still for 2 s, then hold W for 2 s. Expect one centred dormer, matching windows on both sides of the central door and one left stack. The tree in front may cover part of the house. `plan(243698195)` returns floor 3.10, eave 9.032, peak 12.49, slope 0.856 and deck 1.50 by 4.235. No old window or canopy shows.

2. Milestone 1, wide view at Y. Four slopes meet the flat deck with no gap. The dormer peak is at 9.032 + 2.915 = 11.947 m and joins the front slope before the deck. In plan, its centre line is within 0.01 m of the middle of the 9.575 m front.

3. Milestone 1, player and wide views at H. The top of the frame at the front edge is 1.04 + 20.83 × tan 0.692 = 18.31 m, so the 13.30 m peak is in view. Expect a low dormer 2.80 m wide and a stack at the right rear. The cap is at least 13.30 + 0.60 = 13.90 m high.

4. Milestone 1, shallow roof edge case. At C expect the low dormer, with its peak at 10.072 + 2.022 = 12.094 m, below the ridge at 12.56 m. In plan tests with a quarter-run foot, rises of 1.866, 1.867, 2.733 and 2.734 m give none, low, low and standard.

5. Milestone 1, height rule. Plan a 10.00 by 10.00 m roof edge with point hip and run 5.00 m. Peaks of 8.399, 8.40, 8.902 and 12.152 m give a conflict with peak 9.652, eave 6.15, eave 6.652 and slope 1.10. A 12.75 m peak gives eave 7.25. A 12.76 m peak goes to review.

6. Milestone 1, failed stage. At H call `hold('roof')`, stage 243698141, wait 2 s and call `fail('roof')`. The old house remains complete and solid in every frame. Then release and stage it again. Expect one `failed` and one `published` event. Cancel a third stage during `hold('trim')`, release it and expect no late change. Call `clear` and compare the old house's plan bytes with the starting copy.

7. Milestone 2, player camera at F. Stand still for 2 s, then hold W for 5 s or until 1 m from the porch. Expect a front gable with a pair of attic windows, a strip of roof below it, a return at each corner and a full porch with square columns on brick piers. The eave is 1.30 + 6.652 = 7.952 m and the peak is 11.14 m. Continue to the steps. No step is over 0.20 m, and the player stops at a column.

8. Milestone 2, wide view at F. The gable, porch pediment and columns are complete from above, and the porch roof clears the upper sills. For an ordinary 2.4 m deep verandah at grade, the clearance is 3.491 − 3.045 = 0.446 m. In the mesh it must be at least 0.20 m. Then stage 81 Albert and confirm its small pediment, square columns, side window and different porch base.

9. Milestone 2, gable window edge case. With slope 0.60, a pair needs 1.50 + 0.597 = 2.097 m and a short pair needs 1.10 + 0.597 = 1.697 m. A vent needs 1.10 + 0.27 = 1.37 m. Test 0.001 m below and above each limit. Expect the next smaller choice below, or a plain gable below the vent, and the named choice above. At 183 Erb West a Palladian window is chosen from evidence.

10. Milestone 2, opening limits. Plan a hip with W = 7.199 m and expect a side door. At 7.20 m expect a centre door with 0.211 m of wall beside it. A detached wall of 5.499 m is rejected and 5.50 m is accepted. Probe all openings and find no pair of cuts less than 0.20 m apart unless they share one window group.

11. Milestone 3, player camera at A. The top of the frame reaches about 5.35 + 13.83 × tan 0.692 = 16.82 m, so the 14.42 m peak is in view. Expect red brick, the attic gable at the right, a glazed porch at the left, a triple window above a four-light window and the garage at the right. Walk up the steps. Expect five risers of 0.93 / 5 = 0.186 m and a door that meets the deck.

12. Milestone 3, wide view at A. Use the wide camera, then a camera at (1092.56, 6.89, −87.43), yaw 2.6735, pitch 0.0450, for the garage. The low roof is one piece from u 0 to 9.06 m. House and garage share brick, mortar and wear. Both stacks are present, and the north cap is at 15.42 m. Compare opening centres with the photograph list. Each must agree within 0.15 m.

13. Milestone 3, garage edge case. At A open the garage from inside with its test control. The clear width is 3.22 m and the leaf is 2.7432 m. Expect (3.22 − 2.7432) / 2 = 0.238 m at each side. Open and close it once, then stop it halfway. Leaves and tracks touch no wall. In a plan test, a clear width of 3.047 m gives `garage-limited` and 3.048 m gives a working leaf. With the shell's thin wall request refused, expect a fixed panel and one report.

14. Milestone 3, porch fallback. At A stage the house with the enclosed porch request refused. Expect the porch kit's columned verandah, one `porch-evidence-conflict` report and no second low roof. Restore the request and confirm that both porch versions never show or collide together.

15. Milestone 4, player and wide views at S. Expect two mirrored units, doors at the outer ends, one half-timbered front gable and one roof. The report shows map peak 4.34 + 7.69 = 12.03 m and fitted peak 14.178 m. The player view reaches 4.69 + 13.83 × tan 0.692 = 16.16 m at the front edge, so the peak is in frame. Repaint one unit and confirm that the other keeps its colour. The shared wall is 0.20 m thick and appears once.

16. Milestone 4, coverage. `counts()` gives 55 selected: 32 front, 18 hip, 4 cross and 1 semi. With the Victorian turret and the moved front at 137 Albert, all 55 publish. Without the turret, 54 publish and 43 Young West reports `turret-pending`. Five plan addresses report `missing-block`. Capture each published house from the street and compare it with its row. Confirm the later siding at 118 Erb West, the open deck at 16 Ezra and the full classical porches at 118 Dawson, 183 Erb West and 14 Menno.

17. Milestone 4, altered and narrow edge cases. Stage 91 Fountain and 14 Menno and expect their later upper additions, not a restored original roof. In a plan fixture, neighbour gaps of 0.30, 0.60, 0.75 and 0.90 m give overhangs of 0, 0.30, 0.45 and 0.45 m. No roof enters a neighbouring block. Unlisted blocks have the same plan bytes as before.

18. Milestone 4, detail comparison. Put a fixed camera at (1336.00, 1.45, 127.66), yaw 2.1496, pitch −0.1433. It is 40.0 m from the front wall of 84 Albert. Capture `detail('full')` and `detail('middle')`. The harness reports only equal stills, the largest difference and a changed count, so milestone 4 adds a masked pixel comparison to `house.mjs check`. In the house mask at least 99.5 per cent of pixels may differ by no more than 2 of 255 per channel, and none by more than 8. These limits are chosen. For middle against far, call `single(243698141)` and repeat from (0, 2.00, 137.00), yaw 0, pitch −0.0292. Fix the model or the switch distance if either comparison fails.

19. Milestone 4, performance. Stand at (1203.90, 142.10), yaw 4.189, feet 1.964 m. From house centres, the view has 2 houses within 40 m, 8 more within 137 m and 7 more within 440 m. Their limit is 64,000 + 64,000 + 14,000 = 142,000 triangles and 32 + 64 + 28 = 124 draws. This item's trim must stay under 10,000 + 16,000 + 1,400 = 27,400 triangles and 6 + 16 + 7 = 29 draws. The harness replaces the page clock and cannot time frames. Use this item's own `frames.mjs`, delivered here, on the real clock. Time the old houses first, because no figure exists today. Then record 600 warm frames and turn once over 10 s. The 95th percentile frame time may rise by no more than 0.5 ms, a chosen limit, and private textures by 0 MB. Count this item's draws and triangles by hiding its groups and comparing two `walk.info()` readings. Repeat the turn at (1309.94, 124.80) against the larger limits in Art direction.

20. Milestone 4, night and rain at H. Use three cases at 21:30: `Clear`, `Rain` with 3,600 ticks, and `Clear` again. Today's window light uses anchors on the old painted panels, so this milestone adds one anchor for each new window. Light comes through separate panes and reaches the porch. The soffit is darker than the lit wall. Water leaves through the gutter and downspout, and no roof joint leaks onto the front wall. Both clear cases have the same recipe.

21. Milestone 5, player camera at H. At 1 s give the wooden cornice return one `hit` of 100, which breaks it. At 2 s and 3 s give the masonry stack hits of 200. Each removes 200 / 4 = 50, so the stack stands at 50 after the first and breaks at the second. Each part falls once and has weight and collision. The dormer, windows and other trim remain. Drive a 1,500 kg test car into one wooden portico support at 5 m/s. The dose is floor(5 × √(1500 / 60)) = 25. The car slows or turns, and the support takes one event, drops from 100 to 75 and stays up. After three more such hits it breaks, and the porch owner decides whether its roof falls.

22. Milestone 5, wide view and save edge case at H. Remove a 2.40 m square roof region at the stack with `removeRoof`. The hole shows roof thickness and rafters, not empty wall backs. Save, travel 600 m, return and load. Compare the broken part keys in `damage-model` and this item's removed regions before the house first appears. Repair the stack only after its roof support exists. Add one unknown region ID to a copy of this item's save and expect one log line and a complete load.

23. Milestone 6, player and wide views. Stage a `zone('central-frederick')` fixture with 100 eligible detached lots from 1922 and forced type buckets 0 to 99. Expect buckets 0 to 59, or 60 houses, before neighbour changes. With forced form buckets 0 to 99 on those 100 lots, buckets 0 to 63 are `front` and 64 to 99 are `hip`. View the row from a sidewalk camera and from a wide camera covering ten lots. Expect close, even spacing and different houses, with no side-by-side match in all four choices. Repeat on a real street when Kitchener blocks exist.

24. Milestone 6, selection edge cases. Test years 1899, 1900, 1930 and 1931, areas 54.9, 55, 230 and 230.1 square metres, and ratios 0.59, 0.60, 1.80 and 1.81. Expect no, yes, yes, no for each group with other fields valid and type bucket 0. Waterloo buckets 24 and 25 give yes and no. Until `chooseArts` ships, use a stand-in for it. A house it takes, a listed Victorian house and an unlisted house in the MacGregor/Albert district give no.

25. Milestone 6, full coverage. Run selection twice, with input order reversed the second time, and expect identical bytes. Synthetic records for 194 Queen Street North and 32 Maynard Avenue give documented hips. All 55 current IDs, five missing plan blocks and 117 unmatched list addresses have one result each. Run every test and tool named in Interfaces, then repeat check 19 at the densest new street.

26. Milestone 6, reference comparison. Put one finished red brick bay beside the approved reference under its standard light. Joint relief, sill thickness, paint wear and glass depth must agree at the same scale. Reject flat printed joints or a repeat visible across one wall. Until the reference is approved, report this check as pending.

## Out of scope

- Shell, roof, window, door, facade and porch kit internals.
- Interiors, residents, furniture and room lights.
- Garages that stand apart, which belong to `detached-garages`.
- Bungalows, Berlin vernacular houses, Queen Anne turrets and interwar Tudor houses.
- Business signs, ramps and front parking, which belong to `houses-converted-to-business`.
- New blocks for missing addresses or Kitchener, which belong to map expansion.
- Driveways, gardens, house numbers, meters and vents.
- New sounds, quests, prompts or police rules.
