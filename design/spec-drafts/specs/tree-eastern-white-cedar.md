# Eastern white cedar as a tree

## Summary

This item gives the eastern white cedar its own tree in place of the map's general conifer. It is a narrow, soft-topped evergreen with flat fans of scale leaves, upswept branches and bark that peels in long strips. The city inventories hold 1,340 standing cedars, 558 in Waterloo and 782 in Kitchener, with 101 of Kitchener's in Victoria Park. A tree in the open is green to the ground, and one in a close group has a bare trunk with thin dead branches. The tree dulls to bronze in winter, sheds some old brown sprays in autumn and carries small cones near the top. It is never a clipped hedge, which belongs to cedar-hedges.

## References

All pages, photographs and data were read on 24 December 2026. Where only a search extract could be read, the entry says so.

- **City counts.** [Waterloo Street Tree Inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last edited 16 September 2026, and [Kitchener Tree Inventory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0), last edited 9 December 2026. Take the counts, names, diameters, places and spacing under Coverage from these rows.
- **A cedar grove in Kitchener.** [Photograph, 8 October 2018](https://commons.wikimedia.org/wiki/File:Eastern_White_Cedar_(Thuja_occidentalis)_-_Kitchener,_Ontario.jpg). Take the bare grey-brown trunks, some leaning, the many thin dead branches that curve upwards, the dark flared feet and the orange-brown sprays lying on the ground.
- **An open cedar in Guelph.** [Photograph, 8 April 2020](https://commons.wikimedia.org/wiki/File:Eastern_White-cedar_(Thuja_occidentalis)_-_Guelph,_Ontario_2020-04-08.jpg). Take the loose cone shape with leaves to the ground, the olive and yellow-green colour in early spring, the drooping spray tips and the brown cones still held near the top in April.
- **Old bark in Guelph.** [Photograph, 19 November 2023](https://commons.wikimedia.org/wiki/File:Thuja_occidentalis,_Guelph,_Ontario_4041.jpg). Take the long, narrow vertical strips, grey with reddish wood-brown where a strip has come away, and the heavy branches that leave the trunk and turn up.
- **A leaf spray in Guelph.** [Photograph, 16 June 2017](https://commons.wikimedia.org/wiki/File:Eastern_Whitecedar_(Thuja_occidentalis)_-_Guelph,_Ontario_01.jpg). Take the flat branching spray, the overlapping scales in pairs and the bright yellow-green of new growth.
- **Growth and cones.** [US Forest Service silvics](https://research.fs.usda.gov/silvics/northern-white-cedar) gives 10–20 m when mature, trunks to 60–90 cm, forks that persist, pollen from late April to early June, cones that ripen in August and September and open from mid-September to late October, most seed gone by November, and whole small branches shed. Take the size range and the cone dates.
- **Shape.** [NC State Extension](https://plants.ces.ncsu.edu/plants/thuja-occidentalis/common-name/eastern-white-cedar/) gives 40–60 ft by 10–15 ft (12.2–18.3 by 3.0–4.6 m), a dense pyramid, paler undersides, bronze winter colour and stems that break under snow and ice. [Wikipedia](https://en.wikipedia.org/wiki/Thuja_occidentalis) gives 15 m with a 0.9 m trunk, scale leaves of 3–5 mm and cones of 9–14 by 4–5 mm with 6–8 scales.
- **Ontario bark.** The [Raisin Region arboretum page](https://rrca.on.ca/page.php?id=124) gives thin reddish-brown young bark that turns grey and splits into flat narrow strips.
- **Autumn browning.** A search extract of the [New York Botanical Garden guide](https://libguides.nybg.org/arborvitae) and similar pages says the oldest inner sprays brown in autumn, can hang on for months and then drop as small branches. Take the pattern. No page gave a share, so the share here is chosen.
- **Project rules.** [tree-framework](tree-framework.md), [city-tree-inventory](city-tree-inventory.md), [seasonal-phenology](seasonal-phenology.md), [winter-trees](winter-trees.md) and the sibling [tree-mountain-ash](tree-mountain-ash.md).

## Player experience

I walk through Waterloo Park in July and pass a loose clump of narrow, dark green trees. Each comes to a soft point. Close up the leaves are flat sprays, like pressed ferns, and all the sprays turn up a little at the ends. The outer trees are green to the grass. When I look in between them the trunks are bare, grey and stringy, with thin dead twigs that catch the light.

In October a few brown sprays show inside the green. By January the whole clump has gone a dull bronze, and clusters of small open brown cones sit near the tops. In May it is bright yellow-green at the tips.

On a side street a clipped cedar hedge is flat-topped and solid. Nobody could take it for these trees.

It fails if the cedar looks like a spruce with needles in tiers, if a group merges into one green wall, if every tree in a group is the same, if the trunk is a smooth brown pole, or if the tree goes bare in winter.

There are no new controls, prompts, scores or sounds.

## Behaviour and numbers

Lengths are in metres, diameters at breast height (d) in centimetres, and north is negative z. "Hash" means the framework's unsigned material hash of the permanent tree ID and a literal, divided by 4,294,967,296, which gives u from 0 up to but not including 1. Values without a named source are chosen, with the reason beside them.

### Which rows are this tree

- Kitchener's `thuja-occidentalis` rows use this model as a named species.
- Waterloo writes only "Thuja var" and "Cedar". Its species key is the genus, `thuja`. Those rows use this model and are marked inferred, because this is the only Thuja native here and the one the wishlist counts. The displayed name stays "Cedar".
- Never match on the word "cedar" alone. Eastern red cedar is a juniper, with 74 standing rows in Waterloo and 36 in Kitchener, and belongs to tree-firs-junipers-and-specialty-conifers.

### Size

The framework interpolates each dimension between columns.

| | d = 3 | d = 10 | d = 25 | d = 45 | d = 90 |
|---|---|---|---|---|---|
| Height | 2.0 | 5.0 | 10.0 | 14.0 | 18.0 |
| Crown radius | 0.4 | 0.9 | 1.6 | 2.1 | 2.4 |
| Crown base, open tree | 0.1 | 0.2 | 0.3 | 0.6 | 1.2 |

The sources give mature sizes but few diameters, so the columns are chosen to pass through them. The last column is 18 m by 4.8 m, near the top of the published 18.3 m by 4.6 m. Victoria Park's mean cedar of 27.72 cm comes to 10 + 4 × 2.72/20 = 10.54 m. Waterloo's median of 8 cm comes to 2 + 3 × 5/7 = 4.14 m. Below 3 cm and above 90 cm the end columns apply. The largest listed cedar is 65 cm.

The framework's order of evidence still applies. A measured height, or the kept height of a legacy tree, wins over the table and scales the crown base in proportion. The crown radius stays at the table value and is clipped by the legacy ellipse. Example: legacy row 1364 is 15.94 m tall and the city lists d = 20. The table gives 8.333 m, a radius of 1.367 m and a base of 0.267 m. The tree is drawn 15.94 m tall with a radius of 1.367 m and a base of 0.267 × 15.94/8.333 = 0.510 m.

### Four forms

Pick the first form that fits, in this order.

| Form | When | Stems | Leafy crown |
|---|---|---|---|
| Ravine | the row's location is NATURAL AREA or OTHER UN-MAINTAINED, or the placing item asks for it | one, leaning 12–20° at the ground and curving upright by 0.3 of the height | from 0.35 of the height |
| Grove | three or more touching neighbours | one, up to 6° off vertical | from 0.45 of the height |
| Twin | a tree with no legacy row and a hash of `twin` below 0.3 | two from the ground | to the ground |
| Single | everything else | one, up to 3° off vertical | to the ground |

Two cedars touch when the distance between their stems is less than the sum of their table radii. A row without a diameter uses the framework's 13.976 cm, which gives a radius of 1.086 m. Lean, share and crown bases are chosen from the two photographs of cedar groups. The ravine lean points downhill where the ground slopes more than 0.1 metres per metre, and otherwise in a hashed direction.

A twin's stems have diameters 0.8d and 0.6d, since 0.64 + 0.36 = 1 keeps the listed diameter as the root of the sum of squares. The second is 0.85 of the height, each leans 4° away from the other, and their feet just touch. The feet have radii 1.3 × 0.8d/200 and 1.3 × 0.6d/200, so the axes are 0.0091d apart, which is 0.2275 m at d = 25. Legacy rows never become twins because the framework keeps their one collision circle.

Work out touching once, from all standing Thuja rows, when the inventory is bound. Do not work it out from the trees that happen to be loaded. When a neighbour is later cut, the form stays and the bared side stays bare, because this tree does not resprout from brown wood.

### Trees that stand together

Half the cedars in Waterloo stand within 2.81 m of another cedar, and half in Kitchener within 2.51 m. Keep every stem where the city has it. Never merge or move one.

For each touching neighbour, up to the nearest eight, cut the crown at an upright plane. The plane stands at s × r1/(r1 + r2) × 1.15 from this stem, where s is the distance and r1 and r2 are this radius and the neighbour's. Shorten branches to the plane and drop fans beyond it. The two crowns then overlap by 0.15s, chosen so they lace together without filling each other. Rows 1747 and 2399 stand 2.524 m apart with radii 1.553 and 1.507 m. Their planes are at 1.474 and 1.429 m, an overlap of 0.379 m. The plane must not look cut: vary the end of each branch by up to 0.10 m inwards with a hash of its path.

### Branches and leaves

Use the framework's counts for an evergreen but not its tiers: 32 main branches, 3 side branches on each, 2 shoots on each and 4 fans on each, which is 768 fans. Space the main branches evenly up the live crown and turn each 137.5° from the one below, the common spiral angle, ±10° by hash. They leave the trunk 30° above horizontal and curve to 55° at the tip. Spray tips droop 10° from there. These angles are chosen from the photographs and replace the 60° in winter-trees, as its spec allows. The leading shoot is soft and tilts 5–15°, never a stiff spike.

The outline radius at 0, 0.25, 0.5, 0.75 and 1 of the live crown is 0.85, 1, 0.80, 0.45 and 0 of the crown radius. Each branch varies between 0.85 and 1.00 of that.

A grove or ravine tree keeps the same 32 main branches. Its lowest 8 are bare and dead, spread over the upper two thirds of the trunk below the live crown, and the other 24 carry 576 fans.

A fan is one flat, slightly folded spray of length L = 0.32 × √(H × r/16) and width 0.75L. H = 10 with r = 1.6 gives 0.32 m. This keeps the leaf area at 1.17 times the side of the cone at every size, so small and large trees look equally full. L runs from 0.072 m at d = 3 to 0.526 m at d = 90. The scales in the picture must stay 2–6 mm long, so use a spray picture drawn for 0.14 m below L = 0.20 and one drawn for 0.35 m from there up. The first spans 0.072–0.20 m, and 4 mm scales then read as 2.1–5.7 mm. The second spans 0.20–0.526 m and reads as 2.3–6.0 mm. Hold every fan of a tree within 25° of the plane of its shoot, so the sprays read as flat layers and not as a ball.

### The year

Register one record with seasonal-phenology under the owner `tree-eastern-white-cedar`, with the local key `white-cedar`, the base `eastern-white-cedar`, the name "eastern white cedar tree model", no aliases, and seed release on 15 September, 5 October and 31 October. The built-in cedar releases from 26 October to 5 December, later than the Forest Service dates. Change only this record. Write `release` as a list holding one window of three month and day pairs, `[[[9,15],[10,5],[10,31]]]`. Supply all five `provenance` strings, `growth`, `colour`, `shedding`, `flowers` and `release`. A record's own fields replace the inherited ones whole, so an entry with only `release` loses the other four and `register` throws a `RangeError`. Copy the four from the built-in record and name the Forest Service page in the fifth. I ran this record through the project's own code. It was accepted with all five strings and refused with one, and all 1,074 built-in names and aliases were identified exactly as before.

The record is evergreen, with cover and green always 1. This item adds the parts below. Dates start at 00:00 local time unless a noon is given, and use whole local dates plus the fraction of the day.

| Part | Dates | What changes |
|---|---|---|
| New growth | the record's bud break to full leaf, 25 April to 4 June at noon, then fades by noon on 15 July | outer third of each fan blends to #9ab04a |
| Old sprays | turn from 5 September to 5 October, fall evenly from 5 October to 15 November | one fan in ten turns #a5713a, then drops |
| Regrowth | 25 April to 4 June at noon | the dropped fans grow back in the same places |
| Winter colour | in from 15 October to 15 December, full until 20 March, out by 1 May | see below |

- **Old sprays.** They are floor(fans/10), 76 of 768 or 57 of 576. Choose them in hash order of the path and shed year from the fans nearest the trunk on each shoot, one in four, so the brown sits inside the green. The shed year is the year of the latest 5 September, so the gaps seen in January to June belong to the autumn before. Using the calendar year would move every gap on 1 January. One in ten is chosen to be plain on a close look and not make the tree look ill. The most a healthy tree loses is 76/768 = 9.9% of its leaves.
- **Winter colour.** Blend from the summer colour to bronze by w × q, where w runs from 0 to 1 on the dates above and q = 0.5 + 0.5u from the hash of `bronze`. Neighbours therefore differ. Nothing changes at New Year.
- **The yearly shift.** The first and third rows use the record's bud break and full leaf, so those dates move with the service's spring shift of up to 4 days. The end of the fade, 15 July, stays fixed. Cone opening uses the start and end of the record's release window, so it moves with the autumn shift of up to 4 days. The other dates stay fixed.
- **How often to update.** The service calls its listeners on every change of the game clock, which can be every frame. Recompute a tree only when the local time passes into another ten-minute step, or when the date jumps, the record's dates change or an owner sends a patch. Ten minutes moves the fastest colour change by 0.0002. The step is chosen, and its cost is not timed.

| Colour | Upper face | Lower face |
|---|---|---|
| Summer | #4f7040 | #7d9460 |
| Winter bronze | #6b673a | #817c50 |

Colours are chosen from the photographs and the sources' words. Leaves have a roughness of 0.6.

### Cones

The top third of the crown has 32 cone sockets at shoot tips. Each socket holds a cluster 0.10 m wide with 12 upright cones of 11 by 4.5 mm, the middle of the published range.

- **How many.** N = floor(32 × a × y), with a = (d − 5)/10 limited to 0–1 and y = 0.3 + 0.7u from the hash of `cones-` and the crop year. A tree of 5 cm or less has none. The spread is chosen so neighbours differ.
- **Growing.** From 1 June to 15 July they grow evenly to full size, in yellow-green #a3a85a.
- **Ripening.** From 10 August to 10 September they turn brown, #8a6238.
- **Opening.** The number of open clusters is floor(N × o), where o runs evenly from 0 at the start of the record's release window to 1 at its end. With no autumn shift those are noon on 15 September and noon on 31 October. Work out o here, because the service's own `seeds` value starts to rise only at the peak. An open cone shows its spread scales.
- **Holding.** Open cones stay through winter, as in the April photograph. From 1 April to 31 May they fall evenly, and floor(N × h) are left, where h runs from 1 to 0. The next crop starts on 1 June, so two crops never overlap. Before 1 June use the year before as the crop year.

### Wind

Use the framework's default weights. The fans are stiff and flat, so give them 0.6 of the framework's leaf flutter. That factor is chosen so a cedar moves in whole sprays and not leaf by leaf.

## States and edge cases

- **Missing or strange diameters.** Null and zero are missing. Waterloo has 22 null, and Kitchener has 52 null and 2 zero. A row with no size and no legacy tree becomes 7 m tall with d = 13.976 cm. −1 is refused.
- **Other statuses.** Stumped, To Be Stumped, To Be Removed, REMOVED and PLANNED PLANTING rows get no tree here. Four Waterloo rows are marked Existing but carry a removal date. The inventory owner decides those.
- **Oversized collision on old rows.** A legacy row keeps its circle. Row 1364 keeps 15.94 × 0.1098 × 0.274 = 0.480 m, although its stem is now 0.100 m in radius and its foot 0.130 m. The player stops 0.35 m short of the bark. Report this to the framework owner and do not change it here.
- **Very close stems.** Eighty Kitchener rows and 32 Waterloo rows have another cedar within 1 m. Each keeps its own stem and circle. The gap between two may be too small to walk through, which is correct.
- **Dead trees.** A tree marked dead keeps its wood, has no green fans and no cones, and holds brown fans for the caller's `browned` share described under Interfaces.
- **Cut or broken branches.** A cut takes the branch with its shoots, fans and cones. A cut main branch removes 3 side branches, 6 shoots and 24 fans. Nothing grows back on it.
- **A lifted crown.** When pruning-owned data lifts the crown, remove whole main branches below the line. Do not slice fans.
- **A neighbour of another species.** The planes apply only between cedars. Other trees may interlock freely.
- **A date jump, pause or reload.** The date, the tree ID and the owners' patches decide everything, so a jump shows the same tree as waiting would. Nothing here is saved.
- **Snow and ice.** winter-trees owns the load and the 14° of extra sag. Sprays must sag as one piece and return. Breakage belongs to its own items.
- **A failed model or profile.** An error thrown from this feature's `setup` stops every feature and the map. Catch model and registration errors inside `setup`, dispose what was registered, and report the failed form by name. Do not register a form whose file failed, because the framework treats a known corrupt asset as not ready. If one form fails, use Single. If Single fails, register no profile, and these trees take the framework's inferred evergreen fallback. A late result from a cancelled load is discarded.
- **Contact.** Trunks never move. The player stops at the circle, slides round and loses no health. Fans, bare branches and cones do not push the player. The camera may pass through fans, as with other trees.
- **Residents.** Nobody notices, remembers or talks about these trees. This item adds no perception target, observation or gossip.

## Interfaces

Put TypeScript in `src/things/tree-eastern-white-cedar/`, Blender scripts and tests in `tools/things/tree-eastern-white-cedar/`, and exports in `public/assets/things/tree-eastern-white-cedar/`.

Add `thing.ts` there with the ID `tree-eastern-white-cedar` and `requires` of `feature-modules`, `game-clock`, `seasonal-phenology`, `tree-framework` and `city-tree-inventory`. The last two are specified but not built, so nothing here can start today. The build finds features by looking for `src/things/<id>/thing.ts`, so there is no list to edit and the file is live as soon as it exists. A missing required feature stops the whole map, so do not merge `thing.ts` until both are merged.

**Order at startup.** The host sets this item up after everything it requires, so both services are running before the cedar profile is registered. The framework gives a tree with no matching profile its inferred evergreen fallback. Neither spec says what happens to such a tree when its profile arrives later, at startup or after a restart. Agree with the framework owner that `registerSpecies` stages again every published tree whose key now matches, and that `tree-framework/ready` waits for it. Milestone 1 cannot pass without this.

| This item | Needs first |
|---|---|
| Milestone 1 | tree-framework 1 for shape and collision, 2 for wind, and city-tree-inventory 1 for species keys |
| Milestone 2 | tree-framework 2 for `setSeason` |
| Milestone 3 | tree-framework 2 for `updateTree` |
| Milestone 4 | tree-framework 3 and city-tree-inventory 2 |

**Uses**

- `tree-framework`: call `registerSpecies(profile)` for `thuja-occidentalis` with `thuja` as an alias, and keep the disposer. Set colour, cover and fallen fans through `setSeason`. Its spec names only `fall-colour`, `spring-bloom-sequence` and `winter-trees` as season owners, so agree there that a species owner supplies the base layer under those three. Draw cones at `sockets(id,'fruit')` and leave the framework's own fruit track at 0. Neighbour planes must be in place before a tree first appears, but the inventory stages the city trees and this item does not. The framework lets a species replace clipped volumes, so ask its owner for one addition to the profile, a pure function that receives the record and returns its clipped volumes. This item answers from the touching table it built from `planes`. Until that addition exists, only the test control and placing items can pass planes, through `stageTree` constraints, and city trees show uncut crowns.
- `city-tree-inventory`: read species keys, diameters, locations and flags through `species(key)`, `sites` and `standing(rect, signal)`. Never stage a city tree here.
- `seasonal-phenology`, which is built: call `register('tree-eastern-white-cedar', records)`, then `plant('tree-eastern-white-cedar/white-cedar', snapshot, condition)`, and update through `subscribe('tree-eastern-white-cedar', fn)`. Subscribing does not call the listener, so apply `current()` once first. A second listener with the same owner name is refused. The service swallows an error thrown in a listener, so catch and report errors there.
- `winter-trees`: its snow, sag and `shake` work unchanged on this form. If it is absent, the tree shows without snow.

**Offers**

- `cedar(id)` returns the form, inferred flag, table values, touching neighbour IDs, plane distances, live crown base, fan count, brown and fallen fan counts, w × q, N, and the open and held cone counts. It returns `undefined` for a tree that is not this species.
- `planes(records)` returns the touching pairs and planes for any set of cedar records. It is pure, sorted by ID, and rejects nonfinite positions or radii with a `RangeError`.
- A placing item may pass `form` as `single`, `twin`, `grove` or `ravine`, and `browned` from 0 to 1, the share of fans that are dead. Reject other values. `browned` turns floor(fans × share) fans #8f6a42 from the bottom up and is 0 for every city row.

**Expected callers.** None is built yet, so test records stand in for them.

| Item | What it uses |
|---|---|
| `homer-watson-park-forest`, `grand-river-valley-woodlands`, `woodlots-and-understory` | `form: ravine` or `grove`, and `planes` for thickets |
| `victoria-park-plantings`, `waterloo-park-plantings` | the bound city rows, with no second placement |
| `private-and-woodlot-trees` | the profile for yard and ravine trees, which are on no inventory |
| `cedar-hedges` | the fan and bark finishes only, never the tree model |
| `tree-pruning-and-utility-clearance`, `ice-storm-glaze` | `updateTree` through the framework |
| `fallen-branches-and-tree-litter` | the framework's receipt for each fallen fan |
| `songbirds`, `squirrels-and-chipmunks` | the framework's perch sockets, and cone counts from `cedar(id)` |
| `winter-plant-protection` | `cedar(id)` for size, to fit burlap |

**A hedge or a tree.** Every municipal row is a tree, even in a close line. A hedge is a clipped outline that cedar-hedges places from its own evidence. If a hedge outline ever contains a city row, the hedge owner reports it, and the city tree stays until the inventory owner decides.

**Collision.** A legacy row keeps its circle. A new row follows the framework rule, 1.3 times the stem radius with a minimum of 0.085 m. At d = 25 that is 0.1625 m. A twin gets one circle per stem, 0.130 and 0.0975 m at d = 25. A leaning stem's circle is at the ground.

**Existing callers.** This item edits none of `src/trees.ts`, `src/canopy.ts`, `src/physics.ts` or `src/aerial.ts`. The one edit to existing code is in `src/main.ts`: import `cedarQA` from this item's `thing.ts` and add `get cedarQA(){return cedarQA(city)}` beside `phenologyQA`. Import `registerFinish(id, parent, overrides)` from `src/things/material-library/index.ts`, with `vegetation` as the parent. It throws on a repeated ID, so prefix each with `tree-eastern-white-cedar/` and call the returned function on cleanup.

## Coverage

These are standing rows, Existing in Waterloo and ACTIVE in Kitchener.

| | Waterloo | Kitchener | Victoria Park |
|---|---|---|---|
| Standing cedars | 558 | 782 | 101 |
| With a diameter | 536 | 728 | 93 |
| Mean / median d | 10.0 / 8 cm | 16.9 / 14 cm | 27.7 / 25 cm |
| Ravine form | 0 | 18 | 0 |
| Grove form | 45 | 50 | 13 |
| Single or twin | 513 | 714 | 88 |

The wishlist's figures of about 560, 780 and 100 agree. Of the 1,340 rows, 1,264 have a diameter and 76 do not. I worked out the grove count from the rows and the size table with a script. In Waterloo 494 are park trees, 29 street trees, 27 in cemeteries and 8 at facilities. In Kitchener 554 are in city parks, 152 on lawns, 26 on boulevards and centre medians, and 50 elsewhere or unstated.

Today's walkable area holds 64 rows, all in Waterloo: 45 listed at Waterloo Park, 16 at 90 Westmount Road North and 3 on streets. Of these, 51 stand on a legacy tree, within 0.02 m, and the other 13 are new. The map holds 1,692 trees of the conifer kind, and the rest of them have no species. Do not turn those into cedars.

Yard and ravine cedars are on no inventory. Their owners place them with this profile. The rows outside today's ground are tested on staged records until that ground exists.

## Art direction

Build every model from one reproducible Blender script: 3 single, 2 twin, 3 grove and 1 ravine form, 9 in all. With three detail levels that is 27 level files.

**Bark.** Under 8 cm it is thin, nearly smooth and reddish brown, #7d5a48. From 8 to 25 cm it blends to #857466 and begins to shred. From 25 cm it is grey-brown, #8b8680, in flat strips 10–25 mm wide and 0.2–0.8 m long, with grooves 2–6 mm deep. Show #8a5a4c where a strip has lifted, on about a tenth of the surface. A few strip ends stand 5–10 mm off the trunk. The strips run up the stem and twist slightly. The foot flares and is darkest. Sizes and colours are chosen from the photographs.

**Bare branches.** They are pale grey, #9a9288, 5–15 mm thick, thin and curved upwards. They must join the trunk at a small collar.

**Leaves.** The fans must read as flat, branching sprays with visible scales at 1 m. Sky must show between sprays at the edge. Do not use needles, crossed cards that read as an X from above, or a smooth shell.

**Triangle budget** for one tree at full detail:

| Part | Triangles |
|---|---|
| Stem | 72 |
| Main branches | 32 × 20 = 640 |
| Side branches | 96 × 8 = 768 |
| Shoots | 192 × 4 = 768 |
| Fans | 768 × 4 = 3,072 |
| Cones | 32 × 8 = 256 |
| Foot and roots | 200 |
| Single tree | 5,776 |
| Second stem of a twin | 72 |
| Largest form | 5,848 |

winter-trees may add 96 × 24 = 2,304, which gives 8,152, under the framework's 8,192. Limit the middle level to 1,450, so its 576 of snow gives 2,026, under 2,048. The far level has 8. A far tree must keep its colour, its height and the gaps between it and its neighbours.

| Case | Trees | Most triangles per pass at full detail |
|---|---|---|
| Walkable area today | 64 | 374,272 |
| Densest 440 m circle, off University Avenue East in Waterloo | 162 | 947,376 |
| Every listed cedar | 1,340 | 7,836,320 |

Double each for one shadow pass. The framework batches by form, level and surface, so with all three levels in view the worst case is 9 × 3 × 2 = 54 draws per pass. Cones add two draws. Draw all of them as one shared batch at the full level and one at the middle, and build them into the far model. The limit is then 56. These are chosen limits, and nothing has been timed.

**Textures.** Use one shared set of three 2,048 maps with 16 cells: 3 small sprays, 3 large sprays, 2 brown sprays, 3 bark ages, 1 bare twig, and green, ripe and open cones with one spare. That is 3 + 3 + 2 + 3 + 1 + 4 = 16. A 512-pixel cell over a 0.35 m spray gives 1,463 pixels per metre, finer than the 508 of the close view below. In BC7 or ASTC 4×4 with mips the set is 3 × 5.592432 = 16.777296 MB however many trees are drawn. Until compression is proven to work here, count it uncompressed at 67.108860 MB, as the framework does.

Compare close-up quality with the approved Arts Quad bench, `campus-bench.glb`. There must be no floating fans, no open joints and no identical neighbours in one group.

## Milestones

```json
[
  {
    "title": "Cedar trees in summer, open and in groups",
    "goal": "Register the cedar profile with its sizes, four forms, bark, flat leaf sprays and collision, and show the lone tree and the two groups in Waterloo Park with laced crowns and separate stems."
  },
  {
    "title": "Spring tips, autumn browning, winter bronze and cones",
    "goal": "Show each cedar brightening in May, shedding a few inner brown sprays in autumn, dulling to bronze in winter and growing, opening and dropping its cones on their own dates."
  },
  {
    "title": "Cedars that other places and jobs can use",
    "goal": "Let ravine, yard, hedge, pruning and animal items request forms, read a cedar and cut or brown it, with the same result after a date jump or a restart."
  },
  {
    "title": "Every listed cedar in both cities at a steady cost",
    "goal": "Match all 1,340 inventory rows to the right form, and prove that reduced detail looks identical and that the frame cost stays within budget."
  }
]
```

## Acceptance checks

### Shared setup

Nothing in this section has been run, and none of it can be until the framework and inventory milestones listed under Interfaces are merged. Expected values were worked out from the project's code, map and terrain files and the city rows.

Use the framework's capture setup: Ralph, headless Chrome, 960 × 540 pixels, seed 17 and no player input unless stated. Set the date and time through the capture case field `when`, for example `2026-07-16T13:00:00-04:00`. It accepts only whole minutes. Unless a check says otherwise, the time is 13:00, `sky` is Clear, and these fixtures apply:

- `seasonal-phenology: {march: 0, september: 0}`
- `environment-state: {global: {wind: [0, 0]}}`, in metres a second towards the east and south

Wait for `game`, `fonts`, `terrain`, `pose`, `environment-state/published`, `tree-framework/ready` and this item's new `tree-eastern-white-cedar/ready`. Checks with several steps run in a script that uses the harness functions `prime`, `settle`, `boundary` and `draw`. Move the clock with `walk.clockQA.pin(instant, sky)`. A pinned clock does not run, so step across a midnight with two pins.

To restart, that script calls `walk.things.stop()` and then awaits `walk.things.restart()`. The stop also removes the pinned time, the wind and phenology fixtures, every capture adapter and all staged trees. The script must then, in this order, call `capture.prepare(fixtures, 17)`, pin the clock again, stage the same records, and await `capture.ready(wait)` and `__take.drain()` before it compares anything.

`draw` returns a picture only for a fixed camera. For the player view the harness takes a screenshot of the page, which includes the HUD. Where a check compares player pixels, the script must read the canvas itself straight after `draw`.

Milestone 1 calls `registerCapture('tree-eastern-white-cedar', adapter)` and adds a test control, `walk.cedarQA`, available only on this computer's own address with `?qa`. It has `stage(records)`, `observe(id)` and `restore()`. A record holds `id`, `x`, `z`, `d` and optionally `height`, `form` and `browned`. Staged trees disappear on a restart, so stage them again before comparing. Milestone 2 adds `draws(id, {bronze, cones})`, which forces those u values. "Full crop" forces y = 1, which only this control can do. Milestone 3 adds `fault(form)`, which makes this item's own loader reject that form on the next restart. Milestone 4 adds `withdraw()`, which removes the profile so the framework's fallback draws, and `restore()` undoes both. The fault is kept outside the features, so it survives the restart that uses it.

Until the inventory is bound in Milestone 4, give the legacy rows below their city diameters through the framework's fixture, and stage the city trees that have no legacy row.

| Group | Legacy row and d in cm | City trees to stage: x, z, d |
|---|---|---|
| Lake | 1364, 20 | none |
| Clump | 1169, 17; 1477, 15; 1747, 24; 1937, 20; 2399, 23; 2410, 19 | (898.62, 319.49, 23), (901.04, 318.80, 23), (906.75, 327.69, 19), (908.66, 326.31, 20), (900.35, 321.91, 20), (907.53, 324.58, 14) |
| Hill | 1197, 32; 1255, 39; 1462, 33; 1553, 36; 1782, 35; 2316, 40 | none |

In the next table "up" is a negative pitch in the case file and "down" a positive one. Yaw 0 looks north and a positive yaw turns west. The player's y is the raw terrain height.

| Place | Player feet, yaw and pitch | Wide camera, yaw and pitch |
|---|---|---|
| Lake | (760.92, −1.887, 225.04), 5.7596, up 0.34 | (755.90, 13.53, 233.70), 5.7596, down 0.20 |
| Clump | (892.00, −0.710, 323.00), 4.7124, up 0.15 | (879.00, 13.39, 323.00), 4.7124, down 0.35 |
| Hill | (994.00, 5.522, 272.62), 5.7596, up 0.20 | (988.00, 23.25, 283.00), 5.7596, down 0.35 |
| Field, open grass, staged trees at z = −610, ground 15.66 at x = −707 | (−707, 15.610, −600), 0, up 0.15 | (−707, 33.69, −584), 0, down 0.45 |

No mapped building or other tree stands on the line from these cameras to the middle of the group. The Clump is seen from the west because the crown of broadleaf row 2108 would hide three of its trees from the east. At Hill, broadleaf row 1244 stands 1.66 m from cedar row 1782, so their crowns mix.

The Lake tree has no touching cedar, but it is not alone. Conifers of no known species, rows 2227 and 1762, stand 3.02 m and 4.33 m to its north-east and south-east. With the framework's fallback their crowns reach 3.01 m and 3.83 m, so they overlap its far side. Judge its outline on the south-west side, which faces both cameras.

Two fixed cameras show detail. **Near** stands 1 m outside the crown: at Lake (767.74, 2.48, 213.23) with yaw 5.7596 and pitch 0, and at Field (−707, 19.06, −610 + crown radius + 1) for a tree staged alone at x = −707. It shows about 508 pixels per metre at 1 m, so a 4 mm scale is about 2 pixels and a cone about 5. **Inside** looks into the clump from (909.00, 0.87, 321.80) with yaw 1.5708 and up 0.10.

### Checks

1. **Milestone 1, player and wide views, an open tree.** At Lake on 16 July 2026 expect a Single tree 15.94 m tall with a crown radius of 1.367 m and a base of 0.510 m, each within 0.01 m, 768 fans and at most 5,776 triangles. The fans are 0.32 × √(15.94 × 1.367/16) = 0.373 m long. In the Near view they read as flat branching sprays and not as needles. In the player view its south-west side is a narrow cone, green to the ground, with a soft tip. The wide view shows the same outline on that side. Check the whole outline on the Single tree in check 3, which stands against open sky and grass.

2. **Milestone 1, player, wide and Inside views, a group.** At Clump on 16 July expect 12 separate stems at the city positions. Rows 1477, 1747, 1937 and 2399 are Grove, with 4, 3, 4 and 3 touching neighbours. The other two legacy rows are Single, and the six staged trees are Single or Twin by hash. Row 2399 has a live crown base of 0.45 × 10 = 4.50 m and row 1747 of 0.45 × 7.1 = 3.195 m. The plane between them is 1.429 m from row 2399 and 1.474 m from row 1747, within 0.01 m. The legacy rows get their planes through the profile addition described under Interfaces, so this check also proves that addition. In the Inside view bare trunks with thin upswept branches are visible. In the wide view the crowns lace together, every tip is separate and no flat plane or hedge top shows.

3. **Milestone 1, player and wide views, sizes and forms.** At Field stage trees with d = 3, 10, 25, 45 and 90 at x = −721, −714, −707, −700 and −693, all with `form: single`. Expect heights of 2, 5, 10, 14 and 18 m and radii of 0.4, 0.9, 1.6, 2.1 and 2.4 m within 0.01 m. Fan length on the smallest is 0.072 m and on the largest 0.526 m. Then stage d = 25 alone in each of the four forms and take the Near and player views. A viewer who has not seen the labels must match all four pictures to the form table, and must tell the Single tree from the framework's fallback evergreen. Repeat Single in a second take with the wind fixture at [10, 0], advance it for 120 ticks and see whole sprays move with the trunk foot still. This step needs the framework's milestone 2.

4. **Milestone 1, edge case, collision.** At Field stage a twin with d = 25 and expect circles of 0.130 and 0.0975 m whose centres are 0.2275 m apart, each within 0.001 m. Stage a single with d = 25 and expect 0.1625 m. Stage one with d = 3 and expect the minimum of 0.085 m. At Lake keep the legacy circle of 0.4796 m. Start the player 2 m south of that trunk at (768.92, 213.18), yaw 0, and hold KeyW for 180 ticks, which is 3 s. The player stops with its centre 0.7796 m from the stem within 0.01 m, since its own radius is 0.3 m. The tree does not move and health is unchanged.

5. **Milestone 1, edge case, names and sizes.** Submit these on detached records. `thuja-occidentalis` gives this model as named, `thuja` gives it marked inferred, and `juniperus-virginiana` with the common name "Cedar, eastern red" does not give it. Null and zero diameters give d = 13.976 cm and 7 m, 2 cm gives the 3 cm column, 95 cm gives the 90 cm column, and −1 is refused. Two trees with d = 25 touch at 3.19 m and do not at 3.21 m, since 1.6 + 1.6 = 3.2. After registration `identify` still returns `eastern-white-cedar` for Thuja occidentalis, `cedar` for Thuja var and `eastern-red-cedar` for Juniperus virginiana.

6. **Milestone 2, player and wide views, the year at Lake.** Force bronze u = 1 as the limit value, so q = 1, and a full crop on row 1364, so N = 32. Values are within 0.001 and counts are exact.

   | Date in 2026, 13:00 | Winter colour | Old fans brown / fallen | Fans on the tree | Cones |
   |---|---|---|---|---|
   | 16 January | 1 | 0 / 76 | 692 | 32 open, 2025 crop |
   | 15 April | 1 − 26.5417/42 = 0.368 | 0 / 76 | 692 | floor(32 × 0.7576) = 24 left |
   | 15 May | 0 | 38 regrown, 38 missing | 730 | floor(32 × 0.2576) = 8 left |
   | 16 July | 0 | 0 / 0 | 768 | 32 green, full size |
   | 16 October | 1.5417/61 = 0.025 | 55 / 21 | 747 | floor(32 × 0.6748) = 21 open, 11 closed |
   | 8 November | 24.5417/61 = 0.402 | 12 / 64 | 704 | 32 open |

   The regrown count is floor(76 × 20.0417/40) = 38. The fallen counts are floor(76 × 11.5417/41) = 21 and floor(76 × 34.5417/41) = 64. In the player view the tree is clearly duller in January than in July and never bare. In the Near view of 16 October brown sprays sit inside the green. In the wide view no date shows a brown or thin tree.

7. **Milestone 2, player and wide views, a group in winter.** At Clump on 16 January, sky Overcast, use the natural draws. The trees must show at least two different bronzes, with q between 0.5 and 1 on each, and different numbers of cones. In the Near view of a lone d = 25 tree at Field with a full crop, open brown cones must read as small separate cones in the top third and never as berries.

8. **Milestone 2, edge case, dates.** At Field use a single tree with d = 25 and a full crop. For the first time below use the fixture `game-clock: {date: "2025-12-31", minute: 1439, second: 59}`. Then pin 00:00 on 1 January. Nothing changes: winter colour 1, 692 fans with the same 76 paths missing, and 32 open cones. At 00:00 on 31 May no cones are left, and at 00:00 on 1 June the new crop starts at size 0. A tree with d = 5 has no cones, and d = 7 with a full crop has floor(32 × 0.2) = 6. Pin the clock to 16 July 2025, then to 16 January 2026, and compare with a run started on that date. Counts and pictures must be identical.

9. **Milestone 3, player and wide views, a ravine thicket and a yard tree.** At Field on 16 July stage five trees with d = 25 at (−711, −610), (−709, −611), (−707, −610), (−705, −611) and (−703, −610), all with `form: ravine`. Expect five leaning stems, 12–20° at the ground, that are upright by 3 m, live crowns from 3.5 m and 576 fans before the planes remove any. `planes` returns the same pairs as `observe`. Stage one with `browned: 0.5` and expect floor(768 × 0.5) = 384 brown fans from the bottom up on a Single tree. In both views the thicket looks wild and no two stems match.

10. **Milestone 3, edge case, cuts and restarts.** At Field stage a single with d = 25 and no neighbours. Remove one main branch through `updateTree` and expect 768 − 24 = 744 fans and the branch's cones gone in the same update. Lift the crown to 2 m and expect no fan attached to a main branch that starts below 2 m, and no sliced fan. Stage a pair 2 m apart, remove one, and expect the other's plane to stay at 1.15 m, since 2 × 0.5 × 1.15 = 1.15. Restart in the order given in the setup, apply the same patches again, and expect the same counts and pictures. Reject `form: "hedge"`, `browned: 1.1` and a NaN position without changing anything. Call `fault('twin')`, restart, stage a twin, and expect a report that names it, a Single tree in its place and a running map. Do not block or delete the file, because the harness ends a take on any failed request.

11. **Milestone 4, coverage.** Run the matching offline over both pinned inventory releases. Expect 558 rows in Waterloo and 782 in Kitchener, 1,340 in all, with 101 at Victoria Park. Expect 0 and 18 Ravine, 45 and 50 Grove, and 513 and 714 Single or Twin. No juniper row and no unnamed map conifer may become a cedar. Of the 64 rows in the walkable area, 51 replace a legacy tree and none is drawn twice. If a newer city release is pinned, explain every difference by ID. Stage the densest part of Victoria Park at Field, the 22 rows inside one 60 m circle, at their real spacing, and take the player and wide views.

12. **Milestone 4, player and wide views, full against reduced detail.** At Lake, Clump, Hill and Field on 16 July, 16 October and 16 January, capture the same frozen frame at full and automatic detail, using the framework's milestone 3 controls. Read the canvas and not the page, so the HUD is left out. Cover all 9 forms by staging them at Field. The limit is 1 of 255 in each colour channel at every pixel, with identical leaf, cone, shadow and sky coverage. Record the map flight from Lake to Hill with the framework's flight recording and compare each frame in the same way. The two are 238 m apart, over the 100 m limit for the short trip, so the full flight plays. The browser must not ask for reduced motion, which skips it. The run fails if the reduced levels were never used.

13. **Milestone 4, performance.** Nothing has been timed for this item. First record the scene with the framework and with this item's profile removed by `withdraw()`, which is what "without this item" means below. `prime` replaces `performance.now`, so keep the browser's own function before calling it and time with that. At Clump, player view, on 16 July and again on 16 January, time 30 settled frames after 5 warm ones, as the framework's probe does. Alternate three runs without this item and three with it on the same build. Take the middle median and the middle 95th percentile. Neither may rise by more than 10%, the framework's own allowance. Repeat with the densest real case in a separate test scene that this milestone builds: flat ground at height 0, the 162 records at their real spacing, the same renderer, lens and light, and a camera 1.7 m above the edge of the 440 m circle looking at its centre. For the run without this item, draw the same trees with the framework's fallback. Expect at most 56 draws per pass from this item, at most 947,376 triangles per pass, at most 16.777296 MB of new textures, or 67.108860 MB if they are not compressed, and no WebGL errors.

## Out of scope

- City rows, removal dates, conflicts and positions belong to city-tree-inventory.
- Clipped hedges, their gaps and their winter burlap belong to cedar-hedges and winter-plant-protection.
- Dwarf globe cedars and other shrubs belong to foundation-shrubs.
- Eastern red cedar and other junipers belong to tree-firs-junipers-and-specialty-conifers.
- Placing yard, ravine and river-bluff cedars belongs to private-and-woodlot-trees, woodlots-and-understory and the named forest items.
- Snow, ice glaze, storm damage, pruning, climbing and stumps belong to their own items.
- Fallen sprays and cones on the ground belong to fallen-branches-and-tree-litter.
- Deer browsing is not drawn. No city row records it, and a woodland owner can lift the crown with `updateTree`.
- Pollen, scent and cedar wood products are not covered.
