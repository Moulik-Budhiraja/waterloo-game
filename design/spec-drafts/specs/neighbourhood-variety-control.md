# Variety and repetition control across streets

## Summary

When this item is finished, every generic house, townhouse, apartment block and plaza on a street has been compared with its neighbours before it reaches the game. Two separate houses that stand next to each other never look like copies, unless evidence shows that the real street was built from one builder's plan. Where such evidence exists, the shared shape is kept and only the colour, trim and owner changes seen on the real houses vary, in the proportions seen on the real street. The choices are made offline, stored in a small table and never change while the game runs. A judge can run one command on any named street and receive a list of every neighbouring pair, its score and the reason for the score, with an optional sheet of images.

On the map as it stands, the rules find six cloned pairs among 2,428 and correct them with eight finish changes on six houses.

## References

All pages were read on 23 December 2026. The figures described as map measurements come from an offline script run over `public/assets/campus.json` (dated 13 December 2026, SHA-256 `d50ecf9f08decc5c77a0ddeab234850ead8b37afe7be1d9bd7eb2c1cf4390804`). They are not observations of the running game. The camera views were then looked at in the running game at revision d59661e5. Nothing named in this item has been built yet, so no acceptance check has been run.

- [Grand River Flats Stage 5 Neighbourhood Design Report](https://app2.kitchener.ca/AppDocs/OpenData/AMANDADataSets/587184_Neighbourhood%20Design%20Brief.pdf), Rockway Holdings, Kitchener, March 2020, section 5.2. It says: "Repeated front architectural elevations and colour schemes should only be used every 5th home and comprise a maximum of 20% per side of any given street within the development." Take from it that local builders control elevation and colour together, per side of the street. The [Stage 3 report](https://app2.kitchener.ca/AppDocs/OpenData/AMANDADataSets/586103_Urban%20Design%20Report.pdf) of the same month has similar wording.
- [Brampton Architectural Control Guidelines](https://www.brampton.ca/en/Business/planning-development/Documents/CD/UD/UDS/Brampton%20ACGGRRD%20080717%20final.pdf), John G. Williams Limited, August 2008, sections 2.3 and 3.8. Identical elevations side by side or directly opposite are strongly discouraged, they are separated by at least two different buildings, and no more than three appear in any row of ten. Adjacent and opposite houses should not share a main wall colour. Townhouse units may repeat within one block. Take the three relations (adjacent, one house between, opposite), the limit of three in ten and the exception for attached units.
- [Clarington General Architectural Design Guidelines](https://media-003-ca.cdn.govstack.com/clarington-018-ca/media/dp5d1yvs/architectural-guidelines-exempt.pdf), March 2011. It prohibits identical elevations side by side or directly opposite and repeats the two-house and three-in-ten limits. Brampton and Clarington are other Ontario municipalities. They show builder practice and are not rules for Waterloo.
- [St. Mary's Heritage Conservation District Plan](https://www.kitchener.ca/media/patjepvz/dsd_plan_heritage_plan_st_marys.pdf), City of Kitchener, August 2001, pages 1-2, 1-3, 3-1 and 3-12. It documents a real repeated neighbourhood: one subdivision with four principal designs and numerous subtypes, and another with two principal types. It also says: "The most common alterations include re-siding, window sash and front door replacement and changes to window openings, alterations to the original front porch and new front porches". White, green and dark brown were often used, with dark green common for trim. Take the list of owner changes and the fact that overall form was mostly retained.
- [InterNACHI Standard Estimated Life Expectancy Chart for Homes](https://www.nachi.org/life-expectancy.htm), undated. Garage doors last 20 to 25 years, vinyl windows 20 to 40, vinyl siding 60 and exterior paint 7 to 10. Brick lasts 100 years or more. Take the service lives used when no real houses have been observed.
- [CIEDE2000 implementation notes and test data](https://hajim.rochester.edu/ece/sites/gsharma/ciede2000/), Sharma, Wu and Dalal, February 2005. Take the colour difference formula and its published test pairs.
- [Building classification](building-classification.md), [building shell generator](building-shell-generator.md), [facade material palettes](facade-material-palettes.md) and [exterior door family](exterior-door-family.md) are the project specs whose interfaces are used here. Classification and the door family are built. The shell generator and the palettes are specs only.

## Player experience

The player walks along The Lions Gate and looks at three or four houses at once. A good street reads as one neighbourhood made of separate homes. The roofs and brick belong together, but the door is a different colour, one house has shutters, or the brick is visibly lighter. Nothing announces the variety. The player simply never stops because two houses look copied.

On a street built from one plan, the player should recognise the repetition. The gables line up, the windows sit in the same places and some houses are mirrored. The owners' work is what differs: a replaced door, newer windows, new siding on one house in several, or a garage door in another colour.

A bad version fails in one of four ways. Two neighbours are identical down to the door. Every house on a wartime street has a random shape, so the real pattern is lost. The colours are so different that the street looks like a paint chart. Or a house changes colour when the player walks away and returns.

The player does nothing to operate this item. It has no control, prompt, sound or display. The judge uses the command and image sheet described below.

## Behaviour and numbers

### What is compared

Each building receives a **signature** with two separate parts. The plan part describes shape. The finish part describes colour, trim and owner changes. Keeping them apart allows a street to repeat its plan without repeating its finish.

On present campus data the signature has these fields.

| Part | Field | Source |
|---|---|---|
| Plan | Style | `city.style`, either `home` or `terrace` |
| Plan | Storeys | `city.levels`, otherwise the block's `levels` |
| Plan | Roof class | Hipped when `city.form.hip` is above zero, gabled for any other `city.form`, flat when there is no `city.form` |
| Plan | Garage | Whether `city.garage` exists |
| Plan | Long and short sides | The larger and smaller of `city.form.w` and `city.form.d`, in metres. The 88 homes with no `city.form` use the rectangle around the ring, aligned with its longest edge |
| Plan | Area | Ring area in square metres, before holes |
| Finish | Wall | `city.wall` |
| Finish | Roof | `city.roof`, or `#544e48` when missing |
| Finish | Front door | The colour that `homeDoor` draws |
| Finish | Garage door | The colour that `garageDoor` draws, or null when there is no garage |
| Finish | Front trim | A code: 2 when front shutters are visible, plus 1 when brick window heads are visible |

Trim counts only what is drawn on the edge that contains `city.front`, although `windows()` draws the same trim on every wall of the house whose bays qualify. Shutters need a front edge longer than 5.7 m, and both kinds need at least one front window bay under the present rules in `windows()`. On the present map 1,423 of the 1,567 homes can show front shutters and 1,473 can show brick heads. The signer must use the functions in `src/city-homes.ts` instead of copying them. `homeEntries` and `clearSpans` are exported today, but `windows()` is private and holds the bay conditions. Milestone 1 extracts those conditions into an exported pure function that `windows()` also calls. Because `city-homes.ts` imports modules that need `three`, the command needs an installed `node_modules`, but no browser.

A campus wall is observed when its ID is in the `finishes` map of `tools/city-landmarks.mjs`, or when it differs from the default that `classify` in `tools/city-map.mjs` gives its style. The default is the `residential` ID formula for a `home` and the constant `#985d47` for a `terrace`. In the present file 15 walls differ from their default: thirteen terraces at `#b88969` (IDs 156064988 to 156065036) and the two hand-surveyed houses. A terrace at `#985d47` is inferred, unless its ID is in `finishes`. All five finish fields of the hand-surveyed houses 220675423 and 220675428 are observed. Every other campus door, garage door and trim value is inferred.

The colour of upper siding is not a field, and neither are the shutters that `windows()` draws on siding storeys with colours chosen by ID. A difference in siding is therefore never counted, so the check can be slightly too strict but never too lenient because of siding.

For a building made by the shell generator, the plan part also contains the kit ID, the opening layout and the handing (left or right). The finish part also contains the values listed under owner changes. These come from the shell manifest.

### When two plans are the same

Two buildings have the same plan when all of the following are true. The tolerances are chosen because digitised outlines of identical real houses differ by a few decimetres.

- The style, storeys, roof class and garage presence are equal.
- The long sides differ by at most 0.50 m, and so do the short sides.
- The areas differ by at most 5% of the larger area.
- When opening layouts are known for both, they have the same number of front openings and every opening centre matches within 0.30 m, either directly or after mirroring one facade.

When either opening layout is unknown, the last condition is skipped and the report says `openings unknown`. A difference of exactly 0.50 m, 5% or 0.30 m counts as the same.

### When two colours are the same

Convert each sRGB colour to CIELAB with the D65 white point and compute CIEDE2000 with all three weights at 1. Colours are the same when the result is below 5.0 and different at 5.0 or more. The threshold is chosen because smaller differences are hard to notice between two houses under changing light. On the present ten-swatch wall palette, 7 of the 45 swatch pairs fall below 5.0. No two of the five door colours do, but 2 of the 15 garage door pairs do (the closest at 4.01).

### Points

A pair earns points for visible differences.

| Difference | Points |
|---|---:|
| Different plan | 2 |
| Different wall colour | 1 |
| Different roof colour | 1 |
| Different front door colour | 1 |
| Different garage door colour, when both have a garage | 1 |
| Different front trim code | 1 |
| Mirrored handing of the same plan, when both handings are known | 1 |
| Each differing owner change, for shell-generated buildings | 1, to a maximum of 2 |

On campus data the minimum is 0 and the maximum is 7. For shell-generated buildings the maximum is 9, because handing counts only when the plan is the same. A missing value earns no point and is never guessed. The values are chosen so that a different shape alone is not enough next door: two different shapes in the same brick, roof, door and trim still look like the same generator made them.

### Which pairs are compared

1. Take every block with `city.style` of `home` or `terrace` and a `city.front`.
2. Take every `streets` entry with `type` of `road` and a name. Join ways with the same name wherever exactly two of their ends meet. Round end points to 0.1 m to test this. A way whose own two ends meet stays one chain.
3. Assign each front to a road. When the building has an address street and a chain of that name lies within 40 m, use the nearest such chain. Otherwise use the nearest named chain within 40 m. A building with neither is listed as `no street`.
4. Sort each side of a chain by distance along the road, then by building ID. The side is the sign of the cross product of the road direction and the vector to the front.
5. Start a new run wherever two consecutive fronts are more than 40 m apart. The 40 m values are chosen because a wider gap is a park, a crossing or a side street.
6. **Adjacent** pairs are consecutive in a run. **Next** pairs have one house between them. An **opposite** pair joins a house to the house across the road with the smallest difference in distance along the road, up to 10 m. Ties go to the lower ID, and a pair found from both sides counts once.

The present classification addresses hold only house numbers, such as "391", and no street name. `addresses` is an array of strings, filled in 878 of the 2,392 rows. Every present home therefore uses its nearest named road. A road entry has no city either. The city of a road is the `city` field shared by most classification rows of the homes assigned to it, and `unknown` when there is none. When a later snapshot adds street names, the address rule applies, and the report lists each building that moved to another street.

### Minimum points

| Relationship | Adjacent | Next | Opposite |
|---|---:|---:|---:|
| Separate buildings | 3 | 2 | 2 |
| Same inferred plan group | 2 | 1 | 1 |
| Attached units | 1 | 1 | 2 |
| Same documented plan group | 0 | 0 | 0 |

Two buildings are attached when at least two ring vertices, counted over both rings, lie within 0.30 m of the other building's ring. When several rows apply, documented comes first, then attached, then inferred, then separate. An attached pair that is also in a documented group therefore needs 0 points.

A further rule applies to every ten consecutive houses in a run. No house may share its plan, wall colour and roof colour with more than two others in those ten, so at most three look alike. Runs shorter than ten are not tested by this rule. Documented groups are exempt.

If both buildings in a failing pair have observed values for every field that could change, the pair passes with the label `observed match`. Real houses are sometimes identical, and evidence outranks this rule.

### Plan groups

A **documented** group exists only in the hand-kept file `tools/things/neighbourhood-variety-control/plans.json`. Accepted evidence is a dated builder plan, a heritage study that names the houses or type, or dated street photographs that show the repetition. Each entry records the member IDs, the plan ID of each member, the handing when known, source links, the photo dates, the number of houses observed and the count of each observed finish and owner change.

An **inferred** group is found from outlines. On one chain, repeatedly choose the building with the most unused same-plan buildings within 300 m along the road, and group it with them. Ties go to the lower ID. Stop when the largest result has fewer than three members. Each member matches the central building, so small tolerances cannot accumulate along a street. The 300 m value is chosen as roughly two short blocks.

There is support for inferring groups by street. On the present map, 174 of 21,690 pairs on one chain share a plan (0.80%), against 670 of 906,614 pairs more than 500 m apart on different chains (0.07%). Matching houses are about ten times as common on one street. This does not prove a common builder, so inferred groups are always labelled `inferred` and still need the points above. A matching classification family, era or cladding never creates a group, because 2,390 of the 2,392 classified rows have an inferred era.

### What may vary

For separate buildings, this item may change only values that were not observed. It chooses the door first, then the garage door, front trim and wall. It never changes the roof, storeys, footprint or window positions of a present campus building. It never changes a terrace wall, because units in one row were clad together.

In a documented or inferred group of shell-generated houses, the massing and original opening layout stay fixed. Only paint, wall cladding, front door, windows, garage door and porch alterations vary.

When at least five houses in a documented group have been observed, use their proportions. Multiply the group size by each observed share, round down, and give the remaining houses to the largest remainders. Ties go to the lower hexadecimal colour value or the alphabetically first name. Subtract the observed houses from their categories first, because they keep their real values. If a category has more observed houses than its share, keep them and reduce the largest other category. For example, a group of 12 has five observed doors: two white, two green and one brown. The shares are 4.8, 4.8 and 2.4, so the final counts are 5, 5 and 2.

When fewer than five have been observed, use the age of the houses for each owner change. Five is chosen because one house then changes a share by 20 points at most.

`share = min(0.95, 1 − exp(−age ÷ life))`, and `houses changed = floor(share × group size + 0.5)`.

| Owner change | Life in years | Source |
|---|---:|---|
| Front door | 40 | Chosen. Doors last longer, but owners replace them for insulation and appearance |
| Windows | 30 | Middle of 20 to 40 |
| Siding, only where the wall is not brick or stone | 60 | InterNACHI |
| Garage door | 22.5 | Middle of 20 to 25 |
| Exterior paint | 8.5 | Middle of 7 to 10 |

Age is the reference year 2026 minus the build year, or minus the middle year of an inferred era, and never less than 0. Brick is never replaced. For seven houses of age 56 the shares are 0.7534, 0.8454, 0.6068, 0.9170 and 0.95, so the counts are 5, 6, 4, 6 and 7. At age 0 every count is 0. At age 100 the door count is 6 of 7 (0.9179), windows 7 (0.95) and siding 6 (0.8111). The cap of 0.95 is chosen so that a large old group keeps some original parts.

The houses that receive a change are those with the lowest 32-bit FNV-1a hash of the UTF-8 text `id`, a zero byte and the field name. Ties go to the lower ID.

A porch alteration has no measured life. Give it only to houses where it was observed. The St. Mary's plan establishes that porch changes were common there but does not give a rate.

### How a failure is corrected

The resolver runs offline and always gives the same result.

1. List failing pairs in this order: all adjacent, then next, then opposite. Within each, use chain name, chain index, side and distance along the road.
2. Skip a pair that an earlier change has already fixed.
3. Choose the building with the larger ID that is not fully observed.
4. Try its fields in this order: front door, garage door, front trim, wall. Skip observed and unavailable fields.
5. For each field, order the palette values by the FNV-1a hash of the ID, a zero byte, the field name (`door`, `gar`, `trim` or `wall`), a zero byte and the value in decimal. Use the value that gives the lowest total shortfall over every pair containing this building. The first value in the order wins a tie. Keep it only when the total is strictly lower than before.
6. Stop when the pair passes. Otherwise continue to the next field.
7. Repeat the full list up to four times. Four is chosen because the present map needs one pass.
8. Then treat the ten-house rule. Sum, for every ten-house window and each house in it, the number of look-alikes above three, counting the house itself. Take breaching houses from the highest ID down. Change the wall to the first value in hash order that lowers this sum without raising any pair's shortfall. Repeat until the sum is zero or no change helps.
9. Report every remaining failure. Never hide one, change an observed value or widen a palette to remove one.

The values come only from the existing palettes. Door colours are `#75503a`, `#384447`, `#733930`, `#344b57` and `#404d3c`. Garage door colours are `#e0d8c7`, `#eae6db`, `#cec8b9`, `#4c4741`, `#b9a997` and `#765444`. Wall colours are the ten in the `residential` list of `tools/city-map.mjs`. Trim codes are 0 to 3, less those that the front cannot show.

The number of houses with each wall swatch may change by at most 1 percentage point of all homes. This limit is chosen so that variety does not shift the city's overall colour.

### Present result

| Street | Pair | Points before | Change | Points after |
|---|---|---:|---|---:|
| Albert Street | 228625934, 243698124 | 2 | 243698124 door `#404d3c` to `#384447` | 3 |
| Hazel Street | 219957277, 219957276 | 2 | 219957277 wall `#965b43` to `#ad9a7b` | 3 |
| State Street | 253517929, 253517944 | 2 | 253517944 door `#404d3c` to `#733930` | 3 |
| The Lions Gate | 1174907731, 1174907730 | 1 | 1174907731 garage door `#eae6db` to `#4c4741`, trim 0 to 1 | 3 |
| Dawson Street | 243701327, 243701384 | 1 | 243701384 trim 0 to 3, wall `#8b4e3a` to `#845d4d` | 3 |
| Karen Walk | 1176821744, 1176821743 | 2 | 1176821744 trim 0 to 1 | 3 |

All six are adjacent pairs of separate buildings that need 3 points. The Dawson Street and State Street pairs lie about 50 to 100 m outside the walking boundary (`insideWorld` in `src/geo.ts`), so a player sees them only from a distance or from the air. The other four pairs are inside it. No clear standing point was found on the map for the Hazel Street pair. In all, 1,066 of the 1,567 fronts are inside the boundary. After one pass no pair fails. The ten-house rule has 198 windows and no breach before or after.

## States and edge cases

**Offline states.** A street is `not run`, `checked` or `invalid`. The snapshot is `candidate` until every street has been checked, then `accepted`. The resolver writes to a temporary file, checks it, and renames it over `looks.json` only when it is complete. An interrupted or failed run leaves the previous table in place and deletes its temporary file on the next start. Two runs at once are prevented by a lock file containing the process ID. A lock whose process no longer exists is removed.

**Stale input.** `looks.json` stores the SHA-256 of the campus file and `plans.json`. Milestone 2 adds a check to `build()` in `tools/build.mjs` that throws with both hashes in the message when they differ from the current files. `promote` then leaves the previous `dist` in place. This prevents a late result for older data from being published.

**In the game.** The table is compiled into the program, so it cannot arrive late or fail separately. The drawing code reads it from a small module that does not depend on the feature host. The host is different: an error in this item's `setup` stops every feature and the map, so `setup` only registers test access and does nothing for a normal player. An ID that is not in the table uses the current formula. An entry with an unknown value fails the build. Restarting, streaming, fast travel and moving the camera never change a look.

**Saved state.** This item saves nothing. No live renovation or house painting exists today. When one is built, its owner saves it under the building ID and draws it on top of the look. If a new release changes the original look, the saved owner change still wins.

**One building or none.** A street with fewer than two generic buildings reports `not applicable`. A street without the needed data reports `not covered`. Neither counts as a pass.

**Corner lots.** A building belongs only to the street of its front. It is not compared with houses on the side street.

**Attached units and shared ownership.** Units in a row or semi-detached pair share the wall and roof and vary by door, trim and owner change. When `plans.json` lists the units under `sharedWork`, with a source showing that one body maintains the outside, an owner change applies to the whole group at once and the units may match. Do not use the classification field `collective` for this. It is true in 101 rows and means group quarters, such as a residence, not shared ownership. Units in one apartment building count as a single building outside. Plaza units differ by the tenant's real storefront and sign, which this check records and never invents.

**A changed neighbour.** When a real survey replaces an inferred house, rerun the snapshot. The surveyed house becomes fixed and its neighbours may be adjusted. This happens between releases and never in a session.

**Time, weather and season.** Snow, wetness, dirt, light, seasonal decorations and vehicles never earn points. They change or can be removed, and the houses must differ without them. The check gives the same result at every hour and in every season.

**Damage.** A burnt or broken house, once such states exist, is still compared by its undamaged look.

**Ralph without a browser.** The street and snapshot commands need no browser. If image capture fails, the command keeps the numerical report, labels the images `missing` and exits with code 2.

## Interfaces

### Files

None of these files exists today. Milestone 1 delivers `sign.mjs`, `check.mjs`, `check.test.mjs`, `fixtures.json` and an empty `plans.json`. Milestone 2 delivers the resolver, the table and the two source modules.

- `src/things/neighbourhood-variety-control/looks.ts` exports `lookBlock(block)`, `look(id)` and `setLooks(value)`. It imports nothing that needs the feature host, so `src/city-skin.ts`, `src/city-homes.ts` and `src/aerial.ts` can import it.
- `src/things/neighbourhood-variety-control/thing.ts` provides test access only. When the page is local and has `?qa`, it sets `window.variety`. When `'__take' in window`, it also registers the capture adapter. It removes both through `ctx.onCleanup` and has no per-frame work.
- `tools/things/neighbourhood-variety-control/sign.mjs` exports `signCampus(block)` and `signShell(manifest)`.
- `tools/things/neighbourhood-variety-control/check.mjs` holds the pairing, scoring and command line.
- `tools/things/neighbourhood-variety-control/resolve.mjs` holds the resolver and writes the table.
- `tools/things/neighbourhood-variety-control/plans.json` holds documented groups.
- `tools/things/neighbourhood-variety-control/fixtures.json` holds the test streets named in the acceptance checks. They are inputs to the commands and are never placed in the game world.
- `tools/things/neighbourhood-variety-control/check.test.mjs` holds the new tests. `npm test` runs only `tests/*.test.mjs`, so run this file with `node --test`.
- `public/assets/things/neighbourhood-variety-control/looks.json` holds the changed values only.

### Commands

`node tools/things/neighbourhood-variety-control/check.mjs street "Dawson Street" --city Waterloo [--looks none] [--images DIR] [--out DIR]` checks one street. `--images` arrives in milestone 3. Before then it exits with code 2 and the message `not available`. `--looks none` ignores the table and shows the original result. `check.mjs all` checks every street. `check.mjs fixture NAME` checks a fixture. `resolve.mjs` writes the table, and `resolve.mjs --dry` only prints it.

The report gives, for every pair, both IDs, both addresses when known, the relation, the group and its evidence level, the value of each field, the source of each value, the points, the minimum and the result. It starts with the totals for the street. The exit code is 0 when every pair passes, 1 when a pair or a ten-house window fails, and 2 for an unknown street, missing data, stale input or a missing image. A street name that exists in both cities requires `--city`. An unknown option, fixture or field name is an error with exit code 2 and is never ignored.

### The table

```json
{"version":1,"campus":"sha256","plans":"sha256","looks":{"243701384":{"trim":3,"wall":8674637}}}
```

Fields that did not change are omitted. Colours are 24-bit integers. The build passes `looks` to the program as `__LOOKS__` through the `define` object, as it already does for `__WIND_HEIGHTS__`. The build must test `existsSync` first, because `tests/world-view-build.test.mjs` builds a bare project without this file. `looks.ts` must test `typeof __LOOKS__` first and use an empty table when it is missing, because tools and tests import the source without this build. Do not edit `campus.json`, because the streaming and registry pack tools read and verify the committed copy.

### Changes to existing code

- `citySkin` and `cityOutline` in `src/city-skin.ts` pass `lookBlock(l.b)` instead of `l.b.city`. The whole block is needed because `CityBlock` in `src/city-data.ts` has no ID. This covers the walls, the shared wing wall and the gables drawn by `pitchedRoof`. `lookBlock` returns `block.city` itself when the ID has no wall entry, and otherwise a cached copy with the new `wall`.
- `src/aerial.ts` passes `lookBlock(b)` to its `pitchedRoof` call, so a gable keeps its colour in the aerial view. Aerial walls use one fixed colour and do not change.
- `homeDoor`, `garageDoor` and the brick branch of `windows` (the one used when `side` is false) in `src/city-homes.ts` read the look and fall back to the present ID formulas. The special colours of the surveyed houses 220675423 and 220675428 stay first in order. A trim entry replaces both ID tests on every wall of the house, as the ID tests do now. Shutters still need a wall longer than 5.7 m.
- Shutters and brick heads are drawn only at the nearest detail level now, because `windows()` returns early below detail 2. For houses with a `trim` entry, also draw them at the middle level, so that the difference does not vanish with distance.
- Upper siding and its shutters, which `windows()` calls `side`, do not change.
- `Architecture` in `src/buildings.ts` gains `redraw(ids)`, which clears the live models of those blocks and builds them again through `update(x,z,true)`. Today `update` rebuilds a model only when it is missing or its detail level changes, so a switched table would otherwise not appear. Only test access calls it.
- `tools/city-map.mjs` keeps its wall formula. It is the fallback and the starting value for the resolver.

No file is deleted, and the pack tools, the wind field and saved games need no change. Collision does not change either. `Batch.box` reports solids only through `onSolid`, which only `src/room.ts` sets, so trim on a house is never solid. Three houses gain brick heads.

These callers and tests use the changed files and must still work: `tests/city.test.mjs` and `tests/albert-392.test.mjs` (`citySkin`), `tests/city-survey.test.mjs` and `tests/west-villas.test.mjs` (`homeEntries`), `tests/world-view-build.test.mjs` (the build), and `tools/city-access.mjs`, `tools/city-address.mjs`, `tools/city-profiles.mjs`, `tools/world/band.mjs` and `tools/world/restore-bays.mjs`, which import from `src/city-homes.ts`. Also run `npm run check`.

### What this item uses

- From `building-classification`, built today: `readBuildings(root)` in `tools/things/building-classification/survey.mjs`, with `rows()`, `get(id)` and `query(rect)`. Read the `style` string (for example `detached/1961-1980/gable/brick`), the era and its confidence, `addresses` and `city`. The data has no group value, and `neighbourhood` is empty in every row. This item therefore builds groups from streets and `plans.json`. If a later release supplies an observed group, treat it as a documented group. An inferred one is only a hint.
- From `building-shell-generator`, not built: the signature of kit, massing, apertures and finishes that its spec promises before publication. If handing or openings are missing from the manifest, use null and report them. The settled look is passed to `planShell` as part of its kit input. A refused plan keeps the previous published building. Until the generator exists, `signShell` is tested only with fixture manifests.
- From `facade-material-palettes`, not built: `resolveFacade(request)` receives the settled swatch, installation year and seed as explicit values. Its rule against choosing again for a different neighbour or camera remains true, because all choices are made before publication.
- From `exterior-door-family`, built today: `paint` on a door cut, an index from 0 to 4 into `paints` in `fit.ts`, which holds the same five colours in the same order. Without a `paint` the family makes its own random draw, which need not match `homeDoor`. A house that adopts the family must therefore pass the settled index.
- From `capture-harness`, built today: `registerCapture('neighbourhood-variety-control', adapter)`, `record` and `replay`. A case that names a fixture without a registered adapter fails, so milestone 1 cases have no `fixtures` entry.

### What this item provides

Test access, delivered by milestone 2, is `window.variety` with three functions. `values(id)` returns the wall, door, garage door and trim in use. `set(value)` takes `built`, `none` or a table in the format above, throws on anything else, calls `setLooks` and then `window.walk.arch.redraw`. `mask(id, field)` returns the pixels that belong to one field. It draws the view twice, with the field in two different test colours, or for trim with trim on and off, and marks the pixels that differ. `ctx` gives a feature no access to the buildings, so these functions read `window.walk`, which exists only with `?qa`. The capture adapter accepts `{"looks":"built"}` or `{"looks":"none"}` and calls `set`. It switches street models, not the aerial view.

`settle(rows, options)`, delivered by milestone 3, is an offline function for every house, townhouse, apartment and plaza family. It takes signatures with an allowed list for each field, and returns one look per building with its group, evidence and reasons. A family calls it once for the complete map before writing its placements. The families `house-victory-wartime`, `house-postwar-bungalow`, `house-1980s-1990s-suburban`, `semi-detached-houses`, `freehold-row-townhouses`, `stacked-back-to-back-townhouses` and `strip-plaza-buildings` are the first expected callers. These are wishlist entries, and none has an accepted spec yet. No wishlist item lists this one as a dependency, so a family that does not call it yet appears in the report as `not integrated`.

One unaccepted trial spec, `design/evals/runs/2026-12-19-run1/specs/house-postwar-bungalow.md`, has its own rule for making neighbours within 25 m differ. If an accepted bungalow spec keeps such a rule, it stops when the family calls `settle`.

### Which rule decides

From strongest to weakest: a live renovation, paint or damage state; an observed value; a fitting made for one real house by `per-house-facade-fitting`; a documented plan group; this resolver; the family's own random choice; the present ID formula. The live states and `per-house-facade-fitting` do not exist yet, and their places in this order are reserved. Physical limits always apply, so a value that a kit cannot build is removed from its allowed list before `settle` runs.

## Coverage

The rule covers every generic residential building and every unit row on the whole map. University buildings, landmarks and individually modelled buildings are fixed. They can be compared with a generic neighbour but are never changed.

The scratch run over the present file gave the following counts.

- 1,567 homes and terraces. 84 have no named road within 40 m.
- 151 named road chains, of which 107 have at least one home. They hold 357 runs, and the longest has 26 homes. 84 street names have at least one home and 76 have at least one pair.
- 1,126 adjacent, 890 next and 412 opposite pairs, or 2,428 in total.
- Adjacent pairs are 1,103 separate, 12 in inferred groups and 11 attached. Next pairs are 876 separate and 14 inferred. Opposite pairs are 411 separate and 1 inferred.
- 19 inferred groups contain 77 buildings. The largest has 8, on Helene Crescent.

| Street | Homes | Adjacent | Next | Opposite | Pairs | Failures before |
|---|---:|---:|---:|---:|---:|---:|
| Dawson Street | 64 | 52 | 42 | 21 | 115 | 1 |
| Westmount Road North | 11 | 5 | 3 | 0 | 8 | 0 |
| Albert Street | 73 | 51 | 36 | 18 | 105 | 1 |
| Hazel Street | 25 | 21 | 17 | 6 | 44 | 1 |
| State Street | 14 | 12 | 10 | 5 | 27 | 1 |
| The Lions Gate | 32 | 28 | 25 | 7 | 60 | 1 |
| Karen Walk | 37 | 33 | 30 | 17 | 80 | 1 |

The classification snapshot has 2,392 rows, of which 2,391 are in Waterloo and one, an apartment building, is in Kitchener. Most Kitchener streets are therefore `not covered` today. The command must say so, and coverage grows whenever a new classification snapshot arrives, without a change to the rules. St. Mary's in Kitchener is the first documented group to enter once its houses have footprint IDs. Until then, its plan evidence is stored with the state `waiting for footprints` and matches nothing. The [heritage district spec](kitchener-heritage-districts.md) owns the St. Mary's register and its address links. Read the links from there and do not make a second set.

## Art direction

This item adds no object. It selects among the materials and parts that the houses already have.

- **Range.** Keep the muted brick, the dark and earthy doors and the pale garage doors already in the palettes. Do not add a brighter colour to separate two houses.
- **Visibility.** Every difference that earns a point must change at least 0.5% of the pixels of its facade in the front view. The facade is the wall edge that contains `city.front`, from floor to eave, or the edge with the garage for a garage door. This is chosen as the smallest patch likely to be noticed from the pavement. A door of 1.148 m by 2.332 m covers 2.68 m², or 6.4% of a 42 m² facade. The smallest case is the one front brick head of 1174907731, about 1.1 m by 0.131 m on a front edge 3.95 m long. By estimate that is about 1% of the edge, so the builder must measure it in milestone 2. If it is below 0.5%, that trim code earns no point and the pair is resolved again.
- **Detail with distance.** Wall, door, garage and changed trim values stay the same at the near and middle levels. House models load within 440 m and are removed beyond 485 m. The six changed houses have no outline beyond that, because `src/city-skyline.ts` draws only buildings at least 12 m high.
- **Budget.** The item adds no draw call, texture or material, so it adds 0 MB of texture memory in any compressed format. A changed house may gain at most 400 triangles. By code, box counts give upper limits of 180 for 1174907731 (15 bays with one 12-triangle head), 360 for 243701384 (10 bays with one head and two shutters) and 252 for 1176821744 (21 bays with one head). The total is at most 792 even if all three are visible. These are triangles in the models. A shadow pass that includes a house draws them again, so the count in `walk.info()` can rise by more. The compiled table must stay below 8 KB. The 400 triangle and 8 KB limits are chosen, and nothing has been measured in the game.
- **Reference.** Render beside the present houses 220675423 and 220675428, which were matched to photographs.

The image sheet shows each run in order at the same scale, 40 pixels per metre, from straight in front with a neutral overcast light. It prints the ID, address, group and points between neighbours. Plants, people and vehicles are hidden so that they cannot disguise a clone. The harness has only perspective cameras and cannot hide objects, so milestone 3 adds an orthographic sheet drawing and the hiding to the adapter. A run wider than 4,096 pixels (102.4 m) continues in further images, split between houses.

## Milestones

```json
[
  {"title":"Signatures and a check for any street","goal":"Sign every present home, pair neighbours, find inferred groups and report every street from the command line. The present map reports 2,428 pairs and exactly six failures, and the clone fixtures fail."},
  {"title":"Settled looks drawn in the game","goal":"Resolve the failures offline and draw the resulting eight finish changes on six houses at every detail level that shows them, with no failures left, no new draw calls and no change to any other house."},
  {"title":"Builder plans, units and both cities","goal":"Add documented plan groups, observed proportions, owner changes, unit rules, the settle function for all house families, image sheets for judges and a complete report for every street in Waterloo and Kitchener."}
]
```

## Acceptance checks

No check has been run, because nothing in this item is built. The commands, `window.variety` and the adapter arrive with the milestone named in each check. The harness, `walk.go`, `walk.info` and the houses exist today.

**Setup.** Unless a check says otherwise, record a capture harness case with device `desktop`, viewport `[1440,900]`, `when` `2026-10-06T13:00:00-04:00`, `sky` `Clear`, `seed` 37, `wait` `["game","fonts","terrain","pose"]`, `ticks` 2, `stills` `[2]` and no inputs or video. The harness sets the game's date, clock, weather and random numbers from these fields. Replacing `Date.now` in a page does not. Positions are metres east and south, and heights are metres in the world. Yaw 0 faces north, and a positive pitch looks down. A player pose is `[east, south, yaw, pitch]`. A fixed camera has `at` `[east, height, south]` and `angles` `[yaw, pitch]`. Both use a 56° vertical lens, which is 80.8° across.

**Views.** They were calculated from map data and seen in the game at revision d59661e5. Every named front is in the frame at the stated angle, and every named house is drawn at near detail.

- **G**, The Lions Gate: player `[-852,346.5,2.8998,0]` on the road. The camera is 25.9 m from the front of 1174907731 and 38.7 m from that of 1174907730. Both fronts and both garage doors are within 18° of the centre.
- **K**, Karen Walk: player `[-307.44,1291.25,-0.9048,0]` on the road. The fronts of 1176821744 and 1176821743 are 23.5 m and 23.4 m away, 15° to the right and left of the centre.
- **D**, Dawson Street: player `[507,1215,0,0]`, on a service lane inside the walking boundary and about 56 m from the houses, which keeps them at near detail (under 114 m). Fixed camera `at` `[544.95,13.8,1284.57]`, `angles` `[0.5264,0]`, near eye height above the road. The player cannot stand there, because the harness and `walk.go` reject positions outside the boundary.
- **DW**, Dawson Street from above: player as D, fixed camera `at` `[552.56,40,1297.67]`, `angles` `[0.5264,0.589]`.
- **W**, Westmount Road North: player `[158.5,700,2,0]` on the road, 37.8 m from the middle row.
- **WW**, Westmount from above: player as W, fixed camera `at` `[152.05,30.7,677.81]`, `angles` `[2.4006,0.528]`.

In G, K, D and DW nothing hides a named door, garage or front window. In K the student covers the gap between the two houses. In W street trees cover part of each row, and the doors that check 17 compares stay in view. In WW they cover the lower storeys of the two outer rows, while the roofs, the upper storeys and all of the middle row show. Passing cars can cross any street view. If a later map change blocks a named house, move the camera by up to 3 m along the road, aim it again and record the new pose in this spec.

1. Milestone 1. Whole map. Run `check.mjs all --looks none`. Expect 1,567 buildings, 84 without a street, 151 named chains of which 107 have homes, 357 runs and 1,126 + 890 + 412 = 2,428 pairs. Expect 19 inferred groups with 77 members, 198 ten-house windows with no breach, exactly the six failing pairs in the table under Present result with the stated points, and exit code 1.
2. Milestone 1. One street. Run `check.mjs street "Dawson Street" --city Waterloo --looks none`. Expect 64 homes and 52 + 42 + 21 = 115 pairs. Only 243701327 and 243701384 fail. They have the same plan (0 points), wall difference 4.65 (0), roof difference 0.0 (0), door difference 32.2 (1), no garages (0) and trim 0 on both (0), so they have 1 point of 3. Expect exit code 1. The city comes from the classification rows, because the road data has none. Run it for Westmount Road North and expect 5 + 3 + 0 = 8 pairs, no failure and exit code 0.
3. Milestone 1. Normal player view. Record view G. Both houses on The Lions Gate are in view. Their brick (`#9e6d55` and `#a3795d`), roofs and pale garage doors (`#eae6db` and `#e0d8c7`) look alike, and neither has a brick head on its front. Only the front doors differ, dark blue-grey and brown. This agrees with the report, which gives the pair 1 point of 3. The front doors are seen at an angle, so confirm their colours in a full-size crop.
4. Milestone 1. Wide view. Record views D and DW in one case with two fixed cameras. In D the two Dawson houses are 16° to either side of the centre. Their wall and trim look alike, and their doors are red-brown and dark green, as the report states. In DW both houses and their roofs are inside the frame, and every home visible on that side of the street appears in the report's run in the same order. The DW pitch is atan((40 − 14) ÷ 38.94).
5. Milestone 1. Edge cases. Run the fixture `ten-clones`: ten detached homes, IDs 1001 to 1010, 15 m apart, with the same plan, wall `#9b654f`, door `#75503a`, roof, trim 0 and no garage. They form one inferred group. Expect 9 adjacent and 8 next pairs, all 17 failing with 0 points, one breached window and exit code 1. The fixture states these finish values itself, because the ID formulas would give other doors and trim. Run the fixture `one-home` and expect `not applicable`. Run an unknown street name and expect exit code 2.
6. Milestone 1. Colour formula and boundaries. The 34 published CIEDE2000 pairs match to four decimal places. Fixture houses whose long sides differ by 0.50 m have the same plan, and those that differ by 0.51 m do not. Fronts 40.0 m apart share a run, and those 40.1 m apart do not. A terrace wall at `#985d47` reads `inferred`, and one at `#b88969` reads `observed`.
7. Milestone 1. Repeatability and speed. On Ralph, run `check.mjs all` twice, then once with the input order reversed. The three reports are byte-identical apart from the elapsed time. One street takes at most 10 s and the whole map at most 60 s. These limits are chosen and not timed. The builder records the measured times.
8. Milestone 2. Resolved map. Run `resolve.mjs`, then `check.mjs all`. Expect the eight changes on six houses listed under Present result, no failing pair, no breached window and exit code 0. Among wall swatches, `#8b4e3a` goes from 145 to 144, `#ad9a7b` from 147 to 148, `#845d4d` from 142 to 143 and `#965b43` from 142 to 141. One house is 1 ÷ 1,567 = 0.064 points, below the limit of 1. A second run writes an identical file.
9. Milestone 2. Normal player view. Record view G twice, with the adapter fixture `{"looks":"built"}` and with `{"looks":"none"}`. The second capture matches check 3. In the first, 1174907731 has a dark garage door (`#4c4741`) and a brick head over its front window, and 1174907730 still has a pale garage door. Pixels of 1174907730 differ between the captures by at most 2 of 255 in any channel, apart from those within 2 pixels of the changed house's outline or shadow. This limit is chosen. `variety.mask` shows that the garage door and the trim each change at least 0.5% of the pixels of their facade, measured from a fixed camera straight in front of each edge.
10. Milestone 2. Second player view and wide view. Record view K with the table on and off. House 1176821744 gains brick heads, and 1176821743 does not change. Record D and DW with the table on and off. House 243701384 now has a lighter wall (`#845d4d`), shutters and brick heads. Its wall and trim each pass the 0.5% rule. Among the homes in D and DW, only 243701384 changes.
11. Milestone 2. Edge case for loading and persistence. The harness stops when a page reloads, so use a separate browser script with `?qa` that waits for `body.ready` and `window.walk`. Go to view G with `walk.go(-852,346.5,2.8998,0)` and read `variety.values` for both houses. Go to (158.5, 700), more than 1,000 m away, wait for the area to be ready and confirm that `walk.arch.live` no longer holds either house. Return, read the values again, then reload the page and read them once more. All values are the same, and the rebuilt model of 1174907731 has the same triangle count. Build once with one character changed in the stored campus hash. The build stops and prints both hashes, and the previous `dist` is unchanged.
12. Milestone 2. Reduced detail. In view D, the adapter draws 243701384 with the model from `Architecture.make(layout, true)` and then with the one from `Architecture.make(layout, false)`. Over the pixels that `variety.mask` assigns to wall in both images, the median difference per colour channel is at most 3 of 255 and the 99th percentile is at most 8. These limits are chosen, and nothing has been measured yet. The same limits apply to the shutters and heads. If existing lighting or normal detail causes a larger difference on the unchanged house 243701327 as well, report it to `level-of-detail`. The changed house may then exceed the unchanged house by at most 1.
13. Milestone 2. Performance. In views G, K and D, compare the changed house's model with the table off and on. Its triangles rise by at most 180, 252 and 360, the limits computed above. Call `walk.render()` and read `walk.info()` straight afterwards. `calls` is equal with the table off and on. Record the rise in `triangles`, which can also count shadow passes. `looks.json` is smaller than 8,192 bytes. Do not use the frame time, because `ms` does not measure a frozen frame.
14. Milestone 2. Clone correction. Run `resolve.mjs --dry` on `ten-clones`. All 17 pairs pass, the ten-house rule has no breach, no roof or plan field changes, and every value belongs to the listed palettes. Mark every field of 1001 and 1002 as observed and repeat. Both keep their values, and their pair reads `observed match`.
15. Milestone 3. Documented plan. Run the fixture `one-builder`: twelve detached homes of one plan with five observed doors, two white, two green and one brown. The final counts are 5, 5 and 2, and the observed houses are unchanged. All footprints, storeys, roofs and original openings are identical apart from mirroring. The report shows `documented`, its sources and minimum 0. Remove the evidence entry and the same homes become `inferred`, with minimum 2, 1 and 1.
16. Milestone 3. Owner changes. For the fixture `seven-homes` with build year 1970 and no observations, expect 5 doors, 6 windows, 4 siding, 6 garage doors and 7 paint changes. With build year 2026 every count is 0. With brick walls the siding count is 0. With the seven listed under `sharedWork` in the fixture's plans, all seven receive the same change or none do. With only `collective` set to true, the counts do not change.
17. Milestone 3. Normal player view of units. Record view W. The front centres of the rows 155037266, 155037258 and 155037274 are about 28° to the left, 7° to the right and 26° to the right of the centre, inside the half-width of 40.4°. The outer end of the first row may be cut off. All three share the wall `#985d47`. The report gives both adjacent pairs 2 points, for door and trim, and at least one of the two differs visibly between each pair in a full-size crop. No value differs from a capture of the same view made before this milestone.
18. Milestone 3. Wide view of units. Record view WW, whose pitch is atan((30.7 − 3.7) ÷ 46.26). Street trees cover the lower storeys of the outer rows. The three rows read as one development with the same wall and massing.
19. Milestone 3. Judge images. Run the Dawson check with `--images DIR`. The sheet shows every run in report order at 40 pixels per metre, with IDs and points, and no house is missing or cut off. Stop the browser during a second run. The numerical report remains, the images are labelled `missing` and the exit code is 2.
20. Milestone 3. Final coverage. Run `check.mjs all`. Every named road in the campus file appears once as passed, failed, not applicable or not covered, with its city or `unknown`. The four counts add up to the number of distinct road names in the file. No covered street fails. Every generic family is listed as integrated or `not integrated`. A family that has not been built yet is reported and does not fail this check.

## Out of scope

- The type, era, storeys and address of a building belong to `building-classification`.
- Walls, roofs, openings and rooms belong to `building-shell-generator` and the individual house families.
- New swatches, brick and siding textures belong to `facade-material-palettes`.
- New door and window designs belong to `exterior-door-family` and `residential-window-family`.
- Matching one house to its photographs belongs to `per-house-facade-fitting`.
- Dirt, ageing and neglect belong to `property-condition-and-wear`. Work during the game belongs to `renovation-and-construction-states` and `job-house-painter`.
- Repeated interiors belong to the interior layout generator. Repetition among trees, cars, furniture and people belongs to those items.
- Doors missing from the far outline, and other existing differences between detail levels, belong to `level-of-detail`.
