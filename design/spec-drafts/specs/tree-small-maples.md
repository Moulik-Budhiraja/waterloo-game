# Small maples and Manitoba maple

## Summary

This item gives seven maples their own shape, bark, leaves, seasons and keys. They are hedge, Amur, tatarian, paperbark, State Street, Japanese and Manitoba maple. The city inventories place 1,565 of them, 512 in Waterloo and 1,053 in Kitchener. It also adds self-seeded Manitoba maples along lanes, fences and rail edges, which no city list records. The tree framework draws and collides every tree, the inventory places the city trees, and this item supplies the profiles, the models and the rule for self-seeded trees. A player should be able to tell an Amur maple from a hedge maple across a street in any season.

## References

All pages and data were retrieved between 19 and 24 December 2026. Where only a search summary could be read, the entry says so.

- **City counts.** [Waterloo Street Tree Inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last edited 16 September 2026, and [Kitchener Tree Inventory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0), last edited 9 December 2026. The counts and diameters under Coverage come from these rows. Kitchener's [field dictionary](https://app2.kitchener.ca/appdocs/GISImages/GIS_Web_External/GIS_Metadata_Open_Data/Tree_Inventory.html) says diameter is a mapping value taken at 1.3 m or just below a lower fork.
- **Hedge maple.** The [Morton Arboretum](https://mortonarb.org/plant-and-protect/trees-and-plants/hedge-maple/) and [NC State](https://plants.ces.ncsu.edu/plants/acer-campestre/) give 25–35 ft (7.6–10.7 m) in height and width, leaves of 2–4 in with 3–5 rounded lobes, dark grey ridged bark, corky older twigs, keys spread at 180° and late yellow to yellow-green colour. The Morton Arboretum advises against planting it under power lines, although 135 of Kitchener's 262 stand under a recorded single-phase or three-phase wire.
- **Amur maple.** [Oregon State](https://landscapeplants.oregonstate.edu/plants/acer-tataricum-subsp-ginnala) gives 3–6 m, several stems, an open rounded crown, leaves of 2.5–7.5 cm with a long centre lobe, fragrant yellowish-white flowers, and red to brown keys of 2–2.5 cm with nearly parallel wings that hang late into fall. The [Minnesota DNR](https://www.dnr.state.mn.us/invasives/terrestrialplants/woody/amurmaple.html) adds smooth grey bark turning grey-brown and brilliant red autumn colour.
- **Tatarian maple.** [NC State](https://plants.ces.ncsu.edu/plants/acer-tataricum/) gives 15–30 ft (4.6–9.1 m) by 15–26 ft, leaves of 1–3 in that are mostly unlobed, upright greenish-white flower clusters of 2–3 in, reddish keys, thin light brown bark and gold or red autumn colour.
- **Paperbark maple.** [Wikipedia](https://en.wikipedia.org/wiki/Acer_griseum) gives 6–9 m by 5–6 m, orange-red bark peeling in thin layers from the third or fourth year, and three leaflets of 3–10 cm with blue-green undersides. A search summary of the [Missouri Botanical Garden](https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderDetails.aspx?kempercode=q110) and related pages describes it as one of the last maples to colour, with leaves that partly persist into winter.
- **State Street maple.** [J. Frank Schmidt](https://jfschmidt.com/all-trees/state-street-maple/) gives 50 ft by 35 ft (15.2 by 10.7 m), an upright oval, rough corky bark and yellow autumn colour. The [Chicago Botanic Garden](https://www.chicagobotanic.org/plant-information/plant-finder/acer-miyabei-morton-miyabe-maple) agrees on size and describes low sweeping branches. A search summary gives leaves of 3–5 in with five lobes.
- **Japanese maple.** [NC State](https://plants.ces.ncsu.edu/plants/acer-palmatum/) gives 15–25 ft (4.6–7.6 m) by 10–25 ft, green to reddish young stems, grey older bark and leaves with 5–9 deep lobes. [Wikipedia](https://en.wikipedia.org/wiki/Acer_palmatum) gives leaves of 4–12 cm and a dome-shaped crown, sometimes on several trunks.
- **Manitoba maple.** [Wikipedia](https://en.wikipedia.org/wiki/Acer_negundo) gives 10–25 m, trunks of 30–50 cm, 3–7 leaflets of 5–10 by 3–7 cm, green shoots with a whitish to violet waxy coat, separate male and female trees, and yellow autumn leaves. The [Guelph Arboretum](https://arboretum.uoguelph.ca/thingstosee/trees/manitobamaple) describes a sprawling form with low branches, ridged mature bark, weak limbs, and keys that feed animals in winter. The [Ontario best management guide](https://www.ontarioinvasiveplants.ca/wp-content/uploads/2024/10/OIPC_BMP_ManitobaMaple_Oct282024_D6_FINAL_WEB.pdf) of October 2024 was found but could not be read here. Search summaries of Ontario pages place volunteers along fence lines, alleys, garage walls and pavement cracks.
- **Project rules.** [tree-framework](tree-framework.md), [city-tree-inventory](city-tree-inventory.md), [seasonal-phenology](seasonal-phenology.md), [private-and-woodlot-trees](private-and-woodlot-trees.md) and [winter-trees](winter-trees.md).

## Player experience

I walk past Silver Lake in July and see a low clump at the edge of the grass. Several thin grey trunks rise together and the crown starts at my knees. In the last week of September it is already turning red while everything around it is green. By early November it is bare, with brown keys still hanging, and the hedge maple by the road has only just gone yellow.

Behind a row of shops a Manitoba maple leans over a fence. Nobody planted it. It has two trunks, bright green shoots and leaves like an ash. In January I can still pick it out from the far end of the lane because pale bunches of keys hang all through the bare crown.

It fails if these trees look like shrunken sugar maples, if every clump has the same outline, if a Manitoba maple has simple maple leaves, or if volunteers stand in a neat row like a planting.

There are no new controls, prompts, scores or sounds.

## Behaviour and numbers

Lengths are in metres, diameters at breast height (d) in centimetres, and north is negative z. "Hash" means the framework's unsigned material hash of the permanent tree ID and a literal, divided by 4,294,967,296, which gives u from 0 up to but not including 1. Values without a named source are chosen.

### Size

Each cell gives height / crown radius / crown base. The framework interpolates each dimension between columns.

| Species key | d = 3 | d = 10 | d = 25 | d = 45 | d = 90 |
|---|---|---|---|---|---|
| `acer-campestre` | 2.8 / 0.8 / 1.1 | 4.8 / 1.9 / 1.3 | 7.6 / 3.7 / 1.5 | 10.0 / 5.0 / 1.7 | 12.0 / 6.0 / 1.9 |
| `acer-ginnala` | 2.2 / 0.8 / 0.4 | 4.0 / 1.8 / 0.5 | 5.6 / 2.9 / 0.7 | 6.5 / 3.5 / 0.8 | 7.0 / 3.8 / 0.9 |
| `acer-tataricum` | 2.4 / 0.7 / 0.9 | 4.4 / 1.6 / 1.1 | 6.5 / 2.7 / 1.3 | 8.0 / 3.4 / 1.5 | 9.0 / 3.9 / 1.6 |
| `acer-griseum` | 2.2 / 0.6 / 0.8 | 4.2 / 1.4 / 1.1 | 7.0 / 2.5 / 1.4 | 8.5 / 3.0 / 1.6 | 9.0 / 3.2 / 1.7 |
| `acer-miyabei` | 3.0 / 0.6 / 1.2 | 5.6 / 1.6 / 1.5 | 9.5 / 3.2 / 1.8 | 13.0 / 4.6 / 2.1 | 15.2 / 5.35 / 2.4 |
| `acer-palmatum` | 1.5 / 0.7 / 0.4 | 2.8 / 1.5 / 0.6 | 4.6 / 2.6 / 0.8 | 6.0 / 3.4 / 1.0 | 7.6 / 4.0 / 1.2 |
| `acer-negundo` | 3.0 / 0.9 / 0.8 | 6.0 / 2.2 / 1.2 | 10.0 / 4.2 / 1.6 | 13.5 / 6.0 / 2.0 | 18.0 / 8.5 / 2.5 |

Mature heights sit inside the published ranges, with two exceptions. A 90 cm hedge or Amur maple goes 1.3 m or 1.0 m past its range because no source covers a trunk that large. The 90 cm radii for paperbark (3.2 m) and Japanese maple (4.0 m) slightly exceed half the published spreads (3.0 and 3.81 m). The largest listed hedge and Amur maples are 61 cm and 40 cm. The young values are chosen to join them smoothly.

At d = 5 the fraction between the first two columns is (5 − 3)/7 = 0.285714. An Amur maple is then 2.2 + 0.285714 × 1.8 = 2.714 m tall with a radius of 0.8 + 0.285714 = 1.086 m. Below 3 cm and above 90 cm the framework uses the end columns.

The framework's order of evidence still applies. A measured height, or the kept height of a legacy tree, wins over this table and scales the crown base in proportion. The radius stays at the table value and is then clipped by the legacy crown ellipse. For example, the 77 cm Manitoba maple in Waterloo Park keeps its height of 14.44 m. Its radius is 6.0 + (32/45) × 2.5 = 7.778 m, inside the ellipse radius of 8.15 × 1.2953 = 10.56 m.

### Stems

Draw u from the literal `stems` and read the form from this table. These shares are chosen, because neither city records how many stems a tree has.

| Profile | One stem | Two | Three | Four |
|---|---|---|---|---|
| Hedge | u < 0.85 | the rest | none | none |
| Amur | u < 0.25 | u < 0.50 | u < 0.85 | the rest |
| Tatarian, and Amur on a boulevard | u < 0.60 | u < 0.85 | the rest | none |
| Paperbark | u < 0.80 | none | the rest | none |
| State Street, 'Rugged Charm' | all | none | none | none |
| Japanese, Manitoba | u < 0.50 | u < 0.80 | the rest | none |

A boulevard Amur is one with Kitchener LOCATION `BOULEVARD` or Waterloo TREE_TYPE `Street`. Nurseries usually train street stock to one trunk. When a dated photograph or field note shows the real stem count, it replaces the draw.

The city's single diameter is never read as a list of stems. An inferred clump shares it so that the squares still add up. The multipliers are 0.8 and 0.6 for two stems, 2/3, 2/3 and 1/3 for three, and 0.5 each for four. Check: 0.64 + 0.36 = 1, 4/9 + 4/9 + 1/9 = 1 and 4 × 0.25 = 1. Mark the split as inferred in the record.

Place the stem feet evenly round a circle of radius b = max(0.06, 1.2 × d/200). The first foot stands at a bearing of 360° times the hash of `bearing`. Each stem leans outward 6° up to 1.6 m, then follows the species angle from vertical: hedge 14°, Amur 20°, tatarian 15°, paperbark 15°, Japanese 25° and Manitoba 25°. A single trunk stays within 3° of vertical, except Manitoba maple, which leans 8° in the direction given by the hash of `lean`.

On a tree bound to a legacy row, the feet must stay inside the existing collision circle of radius Rc. Use the smaller of b and Rc − 1.3 × r, where r is the largest stem radius at 1.3 m. If that result is below zero, use the one-stem form. If a clump would touch a path, wall, road or wire clearance, use the one-stem form too. Never move the tree.

### Branches

All seven use the same ordered graph, with opposite pairs as in every maple.

- Ten main branches form five pairs. Pair i, from 0 to 4, starts at (i + 0.5)/5 of the live crown height, turned 90° from the pair below. In a clump, pair i belongs to stem i mod n.
- Each main branch has two opposite pairs of side branches, at 45% and 80% of its length.
- Each side branch ends in one opposite pair of shoots.
- Each shoot carries four leaf clusters. The total is 10 × 4 × 2 × 4 = 320 clusters.

Main branches leave the stem at these angles from vertical: hedge 55°, Amur 50°, tatarian 40°, paperbark 35°, State Street 40°, Japanese 65° and Manitoba 60°. Branch lengths fill the crown radius by the framework's rule. Turn each main branch by up to ±8° and scale its length by 0.85 to 1.0, using hashes of its path, so two trees of the same form differ. Manitoba maple uses ±16° and 0.65 to 1.0, which makes it ragged. Wind weights are the framework's defaults.

### Leaves

| Profile | Shape | Length × width | Summer front / back | Autumn |
|---|---|---|---|---|
| Hedge | five rounded lobes | 0.07 × 0.07 | #4f7038 / #7f9463 | #d8bf4a |
| Amur | three lobes, long centre | 0.07 × 0.045 | #557a3a / #83a066 | #c23a24 |
| Amur 'Flame' | as Amur | 0.07 × 0.045 | #557a3a / #83a066 | #b3261e |
| Tatarian | oval, toothed, unlobed | 0.07 × 0.055 | #5f8242 / #8aa36c | #d9a93c or #b5402c |
| Paperbark | three separate leaflets | leaflet 0.06 × 0.035 | #48683c / #93aa9a | #c8442c |
| State Street | five lobes, deep gaps | 0.10 × 0.10 | #44652f / #7a9160 | #dfb84a |
| Japanese | seven narrow lobes | 0.07 × 0.07 | #5d8440 / #8aa56c | #a8281f |
| Manitoba | five leaflets on a stalk | leaflet 0.08 × 0.04, leaf 0.20 long | #6f9347 / #9ab07c | #cdbb55 |

Sizes come from inside the published ranges and colours are chosen from the descriptions. A tatarian maple is gold when the hash of `autumn` is below 0.5 and red otherwise. Neither city names a purple or cut-leaf Japanese form, so all of them are green in summer. Do not invent a cultivar.

### Dates

Register these with seasonal-phenology under the owner `tree-small-maples`. The columns are bud break, full leaf, first colour, peak colour and bare, then the start, peak and end of flowering and of key release. The order comes from the sources and the exact days are chosen. The service applies its own yearly shift.

| Local key | B | F | C | P | E | Flowers | Key release |
|---|---|---|---|---|---|---|---|
| `hedge-maple` | 28 Apr | 4 Jun | 18 Oct | 3 Nov | 20 Nov | 8, 15, 22 May | 1 Oct, 20 Oct, 15 Nov |
| `amur-maple` | 22 Apr | 28 May | 22 Sep | 6 Oct | 25 Oct | 13, 20, 27 May | 1 Oct, 1 Nov, 10 Dec |
| `tatarian-maple` | 24 Apr | 30 May | 28 Sep | 12 Oct | 2 Nov | 13, 20, 27 May | 10 Sep, 5 Oct, 10 Nov |
| `paperbark-maple` | 1 May | 8 Jun | 20 Oct | 5 Nov | 25 Nov | 5, 12, 19 May | 10, 30 Oct, 20 Nov |
| `state-street-maple` | 28 Apr | 4 Jun | 15 Oct | 28 Oct | 12 Nov | 28 Apr, 5, 12 May | 25 Sep, 15 Oct, 5 Nov |
| `japanese-maple` | 28 Apr | 2 Jun | 10 Oct | 26 Oct | 14 Nov | 5, 12, 19 May | 25 Sep, 15 Oct, 5 Nov |
| `manitoba-maple` | 20 Apr | 28 May | 25 Sep | 8 Oct | 24 Oct | 12, 20, 28 Apr | 10 Oct, 15 Nov, 27 Dec |

Paperbark maple also has h = 0.1, so a tenth of its leaves stay on dry through winter. Every other h is 0. Set `showy` to true on Amur and tatarian maple only. The local keys `flame` and `rugged-charm` inherit from `amur-maple` and `tatarian-maple`.

Every other record must use the base `deciduous`. The registry reads a base name inside the owner first, so a local `hedge-maple` based on `hedge-maple` refers to itself and is rejected.

The service already has built-in records with all nine of these keys, using general deciduous dates. They stay as they are, and the local ones sit beside them under `tree-small-maples/`. Give each local record its own `name`, such as "small amur maple", and no aliases. Without a name, all seven inherit the same one from `deciduous`. This table with those names was passed through the project's `resolveRecords` function outside the game. All nine records were accepted, and `identify` still returned the built-in keys.

### Flowers and keys

Each model has 48 bunch sockets at shoot tips, spread evenly through the crown. A bunch holds flowers in spring and keys later.

- **Flowers.** Amur and tatarian bunches are cream #efe9c8, 0.05 m and 0.06 m long. The others are yellow-green #b9c46a and 0.03 m long. Manitoba flowers hang 0.06 m and appear on bare shoots. Show floor(48 × flower intensity) bunches.
- **Keys.** After flowering, keys grow from nothing to full size over 30 days. Pairs are 0.025 m long on Amur and tatarian, 0.05 m on State Street and 0.035 m on the others. The wings are nearly parallel on Amur and tatarian, flat at 180° on hedge and State Street, and 45° apart on Manitoba.
- **Colour.** Summer keys are #b4453a on tatarian, #a8574a on Amur and #8fa35a on the rest. From the start of release they fade over 21 days to #a5835a, or to pale #c2a878 on Manitoba.
- **Fall.** Let s be `seeds[0]` in the service's sample, which runs from 0 to 1. From the end of this year's flowering to 31 December, the share still hanging is 1 − s for six species and 1 − 0.6s for Manitoba maple, so 0.4 remains there on 27 December. The service resets s to 0 on 1 January, because it only knows the current year. So from 1 January until flowering ends, do not read s. The six species then show no keys. Manitoba maple shows a share of 0.4 until 1 March at 00:00, which falls evenly to zero at 15 April at 00:00. Even the latest yearly shift ends release by noon on 31 December, so the two rules meet at the new year. Show floor(48 × share) bunches. A summer bunch counts as share 1.
- **Shared sockets.** Manitoba flowers open from 12 April, or 8 April in the earliest year, while the last old keys still hang. Order the 48 sockets by hash. Keys take them from the first, flowers from the last, and flowers never use more than 48 minus the key bunches.
- **Who bears keys.** A Manitoba maple is female when the hash of `sex` is below 0.5. Pass that sex to `plant`. Males flower and never have keys. The other species bear both. No tree under 8 cm has flowers or keys, a chosen age limit. The service's `juvenile` condition stops only seeds, so this item hides the flowers itself.

After flowering, s = 0 gives 48 bunches everywhere, and s = 1 gives 0, or floor(19.2) = 19 on Manitoba maple. At 00:00 on 15 March, 14 of 45 days have passed, so the share is 0.4 × 31/45 = 0.2756 and 13 bunches hang.

### Self-seeded Manitoba maples

These trees are inferred. Build them offline into a list, and mark every row `generated`.

1. Take each map line of type `fence`, `rail` and `service` inside the walkable area. Use both edges of a service lane, but count its length once. Later fences from their own owner join the same way.
2. Split each line into cells of at most 5 m. Find the distance from the cell centre to the nearest inventoried Manitoba maple.
3. Accept the cell when the hash of the line ID, the cell number and `volunteer` is below L/60 up to 100 m away, L/150 up to 300 m, and L/400 beyond, where L is the cell length. Both limits are inclusive. A 5 m cell gives 0.0833, 0.0333 and 0.0125. Seeds travel by wind, so volunteers gather near parents.
4. Set the foot 0.4 to 1.2 m outside the edge, using a hash. A second hash picks the side. On a service lane the edge is half the line's `w` from its centre. On a fence it is the line itself, because a fence line's `w` is its height. On a rail line it is a chosen 4.0 m from the outermost track's centre, because the drawn netting stands 3.50 to 3.61 m out and `w` of 3.5 would put trees inside it. Skip spans marked as bridge or sky.
5. Draw u from `size`. Below 0.6, d = 1 + 2u/0.6. Below 0.9, d = 3 + 12(u − 0.6)/0.3. Otherwise d = 15 + 25(u − 0.9)/0.1. This gives 1, 3, 15 and 40 cm at the joints, so most are saplings.
6. Below 3 cm supply the height as 1.5 + 0.75(d − 1), which runs from 1.5 m to 3.0 m and meets the table. Scale the crown radius by height/3.
7. Paving means surface codes 2 to 5 in `cover.bin`, as `tests/walkways.test.mjs` reads them, and a maintained lawn means a named `grass` area. Reject a foot on paving, water, a rail bed, a planting bed or a maintained park or cemetery lawn. Also reject one within 1.2 m of a building, within 2 m of another tree, or whose stem or crown blocks a route, door or window. Allow one volunteer per house lot. Do not try a second position.

Before step 7 the expected number is the length divided by the rate. A script measured today's map, including 31 m of service lane on bridges that step 4 now skips:

| Line | Up to 100 m | 100–300 m | Beyond | Expected |
|---|---|---|---|---|
| Fence | 53 m | 791 m | 2,340 m | 0.9 + 5.3 + 5.9 = 12.0 |
| Rail | 0 m | 1,515 m | 4,074 m | 0 + 10.1 + 10.2 = 20.3 |
| Service lane | 1,078 m | 7,277 m | 27,358 m | 18.0 + 48.5 + 68.4 = 134.9 |

The total is about 167 before rejection. The build must print the accepted number, every rejection reason and the seed. If more than 200 pass, stop and report an error.

## States and edge cases

- **Unclear names.** Waterloo has 25 Existing rows with the Latin name Acer campestre and a different common name, such as Kentucky Coffeetree, Osage Orange or Oakleaf Mountain Ash. The inventory owner resolves them. Until a row carries the key `acer-campestre`, it keeps the generic tree.
- **Missing or strange diameters.** Null and zero are missing, and the framework's fallback applies. Only 2 of Kitchener's 48 paperbark maples have a diameter. The Waterloo record of 1 cm at (382.4, 534.08) keeps its legacy height of 4.22 m.
- **Other statuses.** Stumped, removed and planned rows get no tree.
- **A failed profile or model.** If one species fails to load, the framework keeps the previous tree or uses its spreading fallback. The other six still work, but only because this item catches each species' error itself. An error that escapes `setup` stops every feature and the map. Report the species by name.
- **Pruning and cuts.** Wire notches, lifted crowns and storm damage come from their owners. A cut main branch takes its 4 side branches, 8 shoots and 32 clusters, with the bunches on them. Cutting one stem of a clump leaves the others standing.
- **Seasonal jumps, pause and reload.** The date alone decides leaves, flowers and keys. A reload or a jump from July to January shows the same tree as waiting would. Pausing holds motion and changes nothing else.
- **Dead trees and stumps.** A tree marked dead has bare wood with no leaves, flowers or keys.
- **Contact.** A stem never moves. The player stops at its circle, slides round it and loses no health. Leaves and thin branches do not push the player. Vehicles use the existing tree contact. A detached limb becomes a moving body under the physics owner. Solid walls, glass, closed doors and floors block reach to a tree as the framework says.
- **Handover of volunteers.** When private-and-woodlot-trees publishes a real tree at a volunteer's place, the real tree wins. Placement-data is read-only while the game runs, so this happens in an offline build. The volunteer's row becomes `retired`, the real row lists its ID as an alias, and both lists ship together. At load the framework stages only the real tree. An abandoned or cancelled build leaves the previous list in use.
- **Saves.** This item writes no save data.

## Interfaces

Put TypeScript in `src/things/tree-small-maples/`, Blender scripts, the volunteer builder and tests in `tools/things/tree-small-maples/`, and exports in `public/assets/things/tree-small-maples/`.

**Uses**

- `tree-framework`: call `registerSpecies(profile)` seven times, with 'Flame', 'Rugged Charm' and 'Morton' as cultivar overrides, and keep each disposer for cleanup. Use `stageTree` for volunteers, `setSeason` for leaves, flowers and keys, and `sockets(id,'flower')` and `sockets(id,'fruit')` for the bunches. This dependency is specified but not built, so this item cannot start until its services exist.
- `city-tree-inventory`: profiles match its species keys. Read `TREE_TYPE`, `LOCATION` and hydro fields from its rows. Never stage a municipal tree here.
- `seasonal-phenology`: call `register('tree-small-maples', records)`. Read with `plant('tree-small-maples/amur-maple', snapshot, condition)` and the other local keys, and update through `subscribe`. The profile names its own key directly, since the service's `identify` keeps returning its built-in keys.
- `placement-data`, which is built: `register('tree-small-maples','volunteer-manitoba')` reads the compiled volunteer list, and `query(layer, rect, signal)` returns a handle to release after use. It cannot add or retire rows while the game runs.
- `private-and-woodlot-trees`: specified but not built, and optional. Once it exists, offer the volunteer list to its review ledger as generated observations, with IDs kept as aliases.
- `winter-trees`: specified but not built, and optional. Its general maple angles give way to the angles here, as its spec says. It measures angles above horizontal, so pass 90° minus the angles in this spec. These trees have 320 sprays, not its general maple's 288, and 10 × 3 + 40 + 10 = 80 snow patches, not 84. The h of 0.1 here, not its formula, sets the paperbark's dry leaves.

A feature that names a missing one in `requires` stops the whole game at startup. For the two optional items, add the ID only when `installed(id)` is true, as `src/things/seasonal-phenology/thing.ts` does.

**Offers**

- `smallMaple(id)` returns the profile key, form, stem list with its inferred flag, sex, autumn choice and bunches shown.
- `volunteers(rect, signal)` returns the generated trees in an area, sorted by ID.
- `fallen-branches-and-tree-litter` and `airborne-seeds-and-petals` can read the framework's release receipts for keys and leaves. If they are absent, a released bunch disappears.
- `tree-pruning-and-utility-clearance` can find these trees through the framework and cut them by branch path.

**Collision.** Each stem of a clump gets its own circle, centred on the stem at 0.9 m above grade, with radius max(0.085, stem radius). A legacy tree also keeps its current circle, unchanged. A single stem on a new row follows the framework rule.

**Existing callers.** This item edits none of `src/trees.ts`, `src/canopy.ts`, `src/physics.ts` or `src/aerial.ts`. The framework replaces the legacy drawing for bound rows and keeps its own list of callers. There is no feature list to edit: `tools/things/feature-modules/catalog.mjs` finds every `src/things/<id>/thing.ts`. So do not merge this item's `thing.ts` before tree-framework and city-tree-inventory exist. Add its bunch colours to material-library through `registerFinish(id, parent, overrides)`, and keep the disposers it returns. The one edit outside this item's folders is a `smallMapleQA` getter beside the other test controls in `src/main.ts`.

**Tests.** `npm test` runs only `tests/*.test.mjs`. Run this item's own tests with `node --test` and their path under `tools/things/tree-small-maples/`.

## Coverage

These are standing rows, Existing in Waterloo and ACTIVE in Kitchener.

| Species | Waterloo | Kitchener | Rows with a diameter | Median d, Waterloo / Kitchener | Largest |
|---|---|---|---|---|---|
| Hedge | 195 | 262 | 39 / 219 | 5 / 16 cm | 61 cm |
| Amur, with 3 'Flame' | 114 | 348 | 56 / 313 | 8 / 13 cm | 40 cm |
| Tatarian, with 11 'Rugged Charm' | 122 | 29 | 16 / 29 | 15 / 7 cm | 50 cm |
| Paperbark | 0 | 48 | 0 / 2 | none / 25 cm | 33 cm |
| State Street | 0 | 14 | 0 / 2 | none / 5 cm | 6 cm |
| Japanese | 3 | 43 | 3 / 38 | 15 / 5 cm | 45 cm |
| Manitoba | 78 | 309 | 44 / 284 | 29 / 28 cm | 110 cm |
| Total | 512 | 1,053 | | | |

The small maples alone come to 434 and 744, close to the wishlist's 430 and 750. Of Kitchener's 309 Manitoba maples, 136 are recorded at 30 cm or more, so "large" describes fewer than half.

Today's walkable area holds 22 of the 512 Waterloo rows: 10 Manitoba, 9 Amur and 3 hedge. Two more are unclear campestre rows. It holds no Kitchener rows. Of the 22, 15 lie exactly on a legacy tree, one 22 cm Manitoba maple lies 1.47 m from one, and six 3 cm Amur maples have none nearby. The inventory owner decides those matches. Kitchener trees appear when its ground does. Until then, test them on staged records.

Kitchener also lists 81 Pacific Sunset, Norwegian Sunset and Crimson Sunset maples. They are crosses with Norway maple and are not in this item's request, so they keep the generic maple.

## Art direction

Build all models from one reproducible Blender script. The 18 forms are hedge 2, Amur 4, tatarian 3, paperbark 2, State Street 1, Japanese 3 and Manitoba 3. With three detail levels each, that is 54 level files.

**Bark**

| Species | Young | Mature | Surface |
|---|---|---|---|
| Hedge | #8c8274 | #5b554d | shallow ridges 8 mm apart, corky fins on shoots over two years old |
| Amur | #98938a | #7d756b | smooth, faint darker vertical streaks |
| Tatarian | #a08f78 | #85735f | thin and smooth, shallow cracks when mature |
| Paperbark | #a9572f | #8a4527 | curls 20–80 mm wide lifting up to 15 mm, inner bark #c98a5c |
| State Street | #857a6c | #665b50 | rough, corky, orange-brown #8f6a4a in the cracks |
| Japanese | #7f8a5c | #8b857b | smooth, green to red shoots |
| Manitoba | #a39a8a | #6e6455 | narrow crossing ridges, shoots #6f8f4a with a violet-white bloom |

Blend from young to mature between 3 and 45 cm, because these trees rarely grow larger. Paperbark curls appear from 4 cm. Use the framework's roughness, cutout and lighting values. Leaves must cast separate shadows, and sky must show through the crown.

**Triangle budget** for one tree at full detail: stems 4 × 72 = 288, main branches 10 × 36 = 360, side branches 40 × 16 = 640, shoots 80 × 6 = 480, clusters 320 × 8 = 2,560, bunches 48 × 4 = 192, and foot and roots 200. The total is 4,720, under the framework's 8,192. Limit the middle level to 1,600 and the far level to 8.

| Case | Trees | Triangles per pass at full detail |
|---|---|---|
| Walkable area today, city rows only | 22 | 103,840 |
| The same with 200 volunteers, the build's limit | 222 | 1,047,840 |
| Densest 440 m circle in the inventories | 57 | 269,040 |
| Every listed tree at once | 1,565 | 7,386,800 |

Double each for one shadow pass. With instancing, each detail level needs at most 18 forms × 2 surfaces = 36 draws per pass, so all three levels in view need at most 108. The two surfaces are bark and leaves. Bunches must share the leaf surface to keep to two.

**Textures.** Use one shared set of three 2,048 maps divided into 16 cells: seven leaf, seven bark, one flower and one key. In BC7 or ASTC 4×4 with mips that is 3 × 5.592432 = 16.777296 MB however many trees are drawn.

Compare close-up quality with the approved Arts Quad bench, `campus-bench.glb`, as the framework does. There must be no floating leaves, open joints between stem and branch, or identical neighbours of the same size and form.

## Milestones

```json
[
  {
    "title": "Seven small maples in summer",
    "goal": "Register the seven species with their sizes, stem forms, branches, bark and summer leaves, and show single and clumped trees with correct collision at the park test sites."
  },
  {
    "title": "Flowers, autumn colour and winter keys",
    "goal": "Register the dates and show each species leafing, flowering, colouring and dropping keys on its own schedule, with Manitoba maple keys held through winter."
  },
  {
    "title": "Self-seeded Manitoba maples along lanes and fences",
    "goal": "Build and place the inferred volunteers beside fences, rail edges and service lanes without blocking any route, and let the offline build retire one when a real tree is recorded in its place."
  },
  {
    "title": "Every listed tree in both cities at a steady cost",
    "goal": "Match all inventory rows in both cities to the right profile, and prove that reduced detail looks identical and that the frame cost stays within budget."
  }
]
```

## Acceptance checks

### Shared setup

No check here has been run in the game. Expected values were worked out outside it, from the project's code, map and terrain files.

**What must exist first.** Today the game has seasonal-phenology, placement-data, capture-harness, game-clock and environment-state. It has no tree-framework or city-tree-inventory. Milestone 1 needs the framework's profiles, staging and collision. Milestone 2 needs its seasons and sockets. Checks 11 and 12 need its full and automatic detail and its flight.

**Capture case.** Use the framework's capture setup: Ralph, headless Chrome, 960 × 540 pixels, seed 17 and no player input. Set the date with the case's `when`, never by replacing `Date.now`. Unless a check says otherwise it is 13:00 Toronto on 16 July 2026. Each case has one `when`, so each date below is its own case. `walk.clockQA.pin(instant, sky)` changes the date inside a running game. Player pitch is −0.15. Two built features take these fixtures, for a Clear sky, calm wind and no yearly shift:

```json
{
  "environment-state": {"global": {"sky": "Clear", "wind": [0, 0], "celsius": 15, "humidityPct": 60, "precipitation": "none", "rateMmH": 0, "cloud": 0, "storm": false}},
  "seasonal-phenology": {"march": 0, "september": 0}
}
```

**This item's fixture.** Milestone 1 calls `registerCapture('tree-small-maples', …)`, because a fixture without an adapter fails with "Missing fixture". Its `prepare` takes lists named `stage`, `volunteer` and `sex`, `ready('staged')` is true once they are drawn, `observe` reports the counts, and `dispose` restores the trees. Cases wait for `game`, `fonts`, `terrain`, `pose`, `environment-state/published`, `tree-framework/ready` and `tree-small-maples/staged`. Do not wait on seasonal-phenology, whose adapter has no `ready`. Staged trees and a forced sex vanish on reload, so every fresh load must list them again.

**Test control.** Milestone 1 also adds `walk.smallMapleQA`, with `stage(row, species, d, form)`, `sex(id, value)`, `observe(id)`, `enabled(on)` and `restore()`. Milestone 3 adds `volunteer(x, z, d, form)`. `stage` replaces one tree at its own root with no measured height, so the size table applies. It leaves every other tree alone. `enabled(false)` hides this item's trees and restores the drawing they replaced.

Yaw 0 faces north. It applies to every pose except the player at Fence, who faces south with yaw −π.

| Place | Tree | Player feet | Wide camera |
|---|---|---|---|
| Lake | rows 2434 (977.34, 384.44), ground −3.941, and 2435 (972.76, 388.54) | (977.34, −4.751, 390.44) | (977.34, 8, 402), pitch down 0.515 |
| Lawn | row 2204 (285.26, 552.61), ground −0.277 | (285.26, 0.380, 564.61) | (285.26, 18, 571), pitch down 0.49 |
| Gate | row 1067 (−661.33, 207.87), ground 4.522 | (−661.33, 4.729, 213.87) | (−661.33, 20, 227.87), pitch down 0.54 |
| Fence | volunteer foot (460.754, −9.349), ground 2.238, 0.60 m south of a 1.35 m railing | (460.754, 3.904, −16.291), yaw −π | (461.125, 14, 12), pitch down 0.43 |

### Checks

1. **Milestone 1, player and wide views, Amur clump.** At Lake stage rows 2434 and 2435 as Amur maples with d = 5 and forms of three and four stems. Expect a height of 2.714 m, a crown radius of 1.086 m and a crown base of 0.4 + 0.285714 × 0.1 = 0.429 m on both. The three stems measure 3.333, 3.333 and 1.667 cm at 1.3 m, and the four measure 2.5 cm each. In the player view the separate stems and low crown must be plain. In the wide view the two outlines must differ. Each tree has 320 clusters and at most 4,720 triangles.

2. **Milestone 1, player and wide views, species side by side.** At Gate stage row 1067 as each of the seven species in table order with d = 25 and one stem. Expect heights of 7.6, 5.6, 6.5, 7.0, 9.5, 4.6 and 10.0 m within 0.01 m, and the matching radii from the size table. A viewer who has not seen the labels must match all seven player pictures to the leaf and bark descriptions. Paperbark shows curls and Manitoba shows leaves with five leaflets.

3. **Milestone 1, edge case, collision.** At Lake keep row 2434 as the three-stem clump. Expect the old circle of 0.326 × 0.402 × 0.669 = 0.0877 m and three stem circles of 0.085 m. Each stem circle is centred 0.06 + 0.9 × tan 6° = 0.1546 m from the root. With only one stem circle enabled, move a probe of 0.05 m radius in along that stem's bearing. At 0.2886 m from the root it touches, and at 0.2906 m it is clear, 0.001 m each side of 0.1546 + 0.085 + 0.05 = 0.2896. This probe is an offline test against `src/physics.ts`. Then, in the game, walk the player north from the Lake pose for 5 s. The clump is 6 m away and walking speed is 1.93 m/s, so contact comes after about 3 s. The game pushes the player straight out from a circle, so they may slide round it. Their centre must never come closer than 0.3 + 0.085 = 0.385 m to a stem circle's centre. The tree does not move and health is unchanged.

4. **Milestone 1, edge case, limits.** On a detached record with a legacy circle of Rc = 0.643 m, request a two-stem Manitoba maple with d = 110. The larger stem has r = 0.8 × 110/200 = 0.44 m, and 0.643 − 1.3 × 0.44 = 0.071 m, so the feet move in to 0.071 m. With d = 125, r = 0.5 m and 0.643 − 0.65 = −0.007 m, so one stem is used. Register a second profile with the alias Acer negundo and expect a rejection that leaves both views at Lake unchanged. Null and zero diameters give the framework fallback, and a negative one is refused.

5. **Milestone 2, player and wide views, autumn order.** At Gate stage row 1067 as Amur, hedge and then Manitoba (female) with d = 25. Read the values below at 13:00. I obtained them by running the project's curve code on the date table.

   | Date in 2026 | Amur | Hedge | Manitoba |
   |---|---|---|---|
   | 29 September | colour 0.503, cover 1 | colour 0, cover 1 | colour 0.311, cover 1 |
   | 10 October | cover 0.787, 251 full clusters | cover 1, green | cover 0.872, 279 |
   | 6 November | bare, 41 bunches | cover 0.821, 262, yellow | bare, 48 bunches |

   The service puts every table date at noon, so 13:00 is 1/24 of a day past a date's own point. Colour is the service's `K`. Cluster counts are floor(320 × cover), the framework's rule. Amur bunches are floor(48 × (1 − 0.1293)) = 41. Tolerance is 0.001 on values and none on counts.

6. **Milestone 2, player view, spring.** At Gate on 20 April 2026 at 13:00, a Manitoba maple with d = 25 has a flower intensity of 0.995, so floor(47.75) = 47 bunches hang on bare shoots, with cover 0.001 and no full cluster. On 20 May an Amur maple has 0.994, so floor(47.71) = 47 cream bunches show among leaves at cover 0.779, which is 249 full clusters. An Amur maple with d = 7 has no flowers on 20 May and no keys on 16 July.

7. **Milestone 2, wide view and edge case, winter keys.** At Lawn on 16 January 2026 at 13:00, set row 2204 female without changing its size. Expect 0 leaf clusters and 19 pale bunches, visible from the wide camera against the bare crown. Set it male and expect 0 bunches. As female, expect 13 bunches at 00:00 on 15 March and 0 old key bunches at 00:00 on 15 April, in two more cases. For the new year, stage row 1067 at Gate with d = 25 as each species, Manitoba female, at 13:00 on 31 December 2026 and 1 January 2027. Manitoba shows 19 bunches on both days and the other six show 0 on both. For the jump, load 16 July 2026, pin the clock to 13:00 on 16 January 2026, and compare with a fresh load at that instant that lists the same sex. The counts and pictures must be identical. A paperbark maple with d = 25 at Gate on 16 January keeps 32 dry clusters.

8. **Milestone 3, player and wide views, volunteer at a fence.** At Fence use `volunteer(460.754, -9.349, 12, 2)`. The player looks south at it over the railing, and the wide camera looks north with the tree in front of the railing. The control applies the same rejection rules as the build. Expect a two-stem Manitoba maple with a height of 6.0 + (2/15) × 4.0 = 6.533 m and stems of 9.6 and 7.2 cm. It must stand beside the fence without crossing it, and look like it seeded itself. Repeat with d = 2 and one stem and expect a height of 1.5 + 0.75 = 2.25 m.

9. **Milestone 3, edge case, builder.** Run the volunteer builder twice and expect identical bytes. Its line lengths, printed before bridge and sky spans are skipped, must match the table under Behaviour within 1 m. On fixture lines, cells at exactly 100 m and 300 m use the nearer rate, and those at 100.01 m and 300.01 m use the farther one. Feet placed on a path, in water, 1.19 m from a wall and 1.99 m from a tree are all rejected with the right reason, and 1.20 m and 2.00 m pass. A foot in a named lawn is rejected too. On fixture lines, fence feet stand 0.4 to 1.2 m from the line on either side, whatever its `w`, and rail feet stand 4.4 to 5.2 m from the outer track's centre. A fixture with 201 accepted trees fails, and 200 passes. With the accepted feet added as obstacles, no result changes in `tests/walkways.test.mjs`, `tests/door-distance.test.mjs` or `tools/things/navigation/check.mjs`. The private tree service is not built, so give the builder a fixture record of a real tree at one volunteer's place. Expect that volunteer to be `retired`, its ID to be an alias of the real tree, and one tree to be staged there.

10. **Milestone 4, coverage.** Run the matching offline over both pinned inventory releases. Expect 195, 114, 122, 0, 0, 3 and 78 in Waterloo and 262, 348, 29, 48, 14, 43 and 309 in Kitchener, in size-table order. The sum is 512 + 1,053 = 1,565. Include 3 'Flame', 11 'Rugged Charm' and 14 'Morton'. The 25 unclear rows and 81 sunset maples must not match unless the inventory has resolved them. Stage one Kitchener record of each species at Gate and compare its size with the table. If a newer city release is pinned, explain every difference by ID.

11. **Milestone 4, player and wide views, full against reduced detail.** At Lake, Lawn and Gate on 16 July, 6 November and 16 January, capture the same frozen frame at full and automatic detail before the HUD is drawn. Cover all 18 forms by staging them at Gate. The limit is 1 of 255 in each colour channel at every pixel, with identical leaf, shadow and sky coverage. Full and automatic detail and the recorded flight come from tree-framework's third milestone, so this check waits for it. Record the flight from Lake to Gate and compare each frame in the same way. The run fails if the reduced levels were never used.

12. **Milestone 4, performance.** At Lake, player view, on 16 July, stage rows 2434 and 2435 as in check 1. Time 30 settled frames after 5 warm ones, as the framework's probe is specified to do. Alternate three runs with `enabled(false)` and three with `enabled(true)` on the same build. Take the middle median and the middle 95th percentile. Neither may rise by more than 10%, the framework's own allowance. No frame time has been measured yet, so record the `enabled(false)` figures first. Expect at most 36 draws per pass from this item for each detail level in view and 108 in all, at most 16.777296 MB of new textures and no WebGL errors. Any stricter project budget applies.

## Out of scope

- City rows, name conflicts and their positions belong to city-tree-inventory.
- Garden and woodlot trees known from aerial photographs belong to private-and-woodlot-trees.
- Wire notches, lifted crowns and pruning cycles belong to tree-pruning-and-utility-clearance.
- Keys and leaves on the ground or in the air belong to fallen-branches-and-tree-litter and airborne-seeds-and-petals.
- Newly planted trees with stakes and watering bags belong to young-planted-trees.
- Animals that eat the keys, limbs breaking in storms and climbing belong to their own items.
- Norway maple, its crosses and other large maples are not covered here.
