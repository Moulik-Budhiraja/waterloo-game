# Eastern redbud

## Summary

Eastern redbuds stand in Waterloo's parks and on Kitchener's boulevards at the size recorded for each one. They are small, wide trees with a short trunk that forks low, dark zigzag twigs and round, heart-shaped leaves. In mid May, before any leaf opens, magenta-pink flowers cover the twigs and also sit directly on the bark of the thicker limbs. Flat pods follow on the older trees, turn dark brown in late summer and partly hang on through winter. All 687 standing records share one species profile, two exported habits and one small texture set. The tree framework draws them, moves them in the wind and hands them to the flight camera.

**What exists today.** Seasonal-phenology, asset-pipeline, material-library, level-of-detail, world-streaming, wind-field and capture-harness are in `src/things/`. Tree-framework, city-tree-inventory, fall-colour and spring-bloom-sequence are written specs with no code. The game now draws every tree through `Woods` in `src/trees.ts`, which knows only three kinds, gives a random 4.8 percent of broadleaf trees orange leaves in every month, and hides trees beyond 440 m. Every framework or inventory function named below is therefore a promise in its spec. Build all the framework milestones and the inventory's catalogue and physical binding before milestone 1 here.

## References

All web pages and data services were read on 24 December 2026. Where no page date is given, none was found.

### Where the trees are

- [Waterloo Street Trees, layer 0](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last data edit 16 September 2026. It shows 481 rows with STATUS Existing and LATIN_NAME "Cercis Canadensis", and 80 more marked Proposed. Take species, position, type and DBH_CM through city-tree-inventory.
- [Kitchener Trees, layer 0](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last data edit 9 December 2026. It shows 206 ACTIVE redbuds, 125 PLANNED PLANTING and 89 POTENTIAL PLANTING. Take position, LOCATION, MAP_DBH_CM and OVERHEAD_HYDRO.
- `public/assets/campus.json`, read 24 December 2026. It supplies the root and height of the 22 redbuds that already stand in the walkable world.

The wishlist's figures hold. Kitchener has 210 if the four rows marked REMOVED are counted, and 125 + 89 = 214 future sites. Neither city names a cultivar.

### Size and shape

- [Urban Tree Database, PSW-GTR-253](https://www.fs.usda.gov/psw/publications/documents/psw_gtr253/psw_gtr_253.pdf), USDA Forest Service, 2016. Its data set RDS-2016-0005 was read; the report itself was not opened. The data set holds 33 measured eastern redbuds in Indianapolis from 2.8 to 75.4 cm, and fitted equations for height, crown width, crown height and leaf area. Take the growth curve, the leaf area and the share of trees with more than one stem.
- [NC State Extension](https://plants.ces.ncsu.edu/plants/cercis-canadensis/). It gives 20 to 30 feet tall by 25 to 35 feet wide, a trunk usually divided near the ground, zigzag dark twigs, and smooth young bark that later splits into narrow plates over orange inner bark. Take the habit and bark.
- [USDA Fire Effects Information System](https://research.fs.usda.gov/feis/species-reviews/cercan). The trunk branches about 5 to 9 feet above the ground, the crown is flat to rounded, pods are 4 to 10 cm by 8 to 18 mm, and trees first reproduce at about 15 feet tall. Take the fork height of a single-stem tree and the size at which pods begin.
- [Oregon State Landscape Plants](https://landscapeplants.oregonstate.edu/plants/cercis-canadensis). It describes spreading, ascending branches and a flattish top, leaves 7.5 to 13 cm across, flowers of 13 mm, some of them on older limbs, and pods 5 to 7.5 cm long that persist through winter. Take these sizes.

### Flowers, leaves, pods and bark

- [Silvics of North America, Cercis canadensis](https://research.fs.usda.gov/download/treesearch/45508.pdf), J. G. Dickson, 1990. Flowers grow in clusters of two to eight from small buds on old twigs, branches and trunks. Young trees first flower before they are seven years old but bear no fruit in that first year. Pods reach full size by midsummer and stay until after leaf fall, some of them all winter. Take the flower positions and the pod calendar.
- [University of Connecticut Plant Database](https://plantdatabase.uconn.edu/detail.php?pid=103). New leaves are bright green tinged with red. The tree blooms heavily at a young age. Autumn is yellow-green, with bright yellow on some trees. Pods are often numerous. Take the opening tint and the strong bloom on small trees.
- [Morton Arboretum, redbud](https://mortonarb.org/plant-and-protect/trees-and-plants/redbud/). Flowers are rose-pink to magenta along branches and twigs, leaves are often wider than long, pods go from reddish-green to brown, and old bark sheds to show red inner bark. Take these colours.
- [Wikipedia, Cercis canadensis](https://en.wikipedia.org/wiki/Cercis_canadensis). Winter buds are 3 mm, rounded and chestnut brown. Take the bud.
- [Bark and blooms, Knoxville, 10 April 2020](https://commons.wikimedia.org/wiki/File:Eastern_Redbud_(Cercis_canadensis)_Bark_and_Blooms_-_Knoxville,_Tennessee_-_April_10,_2020.jpg). An old tree splits into four stems, with narrow grey-brown scales, red-brown lines between them and a few magenta tufts on the trunk. Take how sparse the flowers are on thick bark.
- [Bark 01, 20 September 2025](https://commons.wikimedia.org/wiki/File:Eastern_Redbud_Cercis_canadensis_bark_01.jpg). It shows wide limbs leaving a short trunk, and bunches of nearly black pods among leaves that are still green. Take the dark pod colour in September.
- [The spring bloom spec](spring-bloom-sequence.md). It records median flowering dates of 17 May for Ontario (200 observations) and 19 May for the Region (24), which agree with the 15 May peak in `src/things/seasonal-phenology/`.

This item adds no player action, so no reference game footage was timed.

## Player experience

The player walks through the young grove west of campus in the middle of May. Most trees are bare or only just green. Several small ones look as if someone had painted their branches pink. The colour follows every twig and limb, with sky between the lines. Close up, each patch is a tight tuft of small pea-shaped flowers sitting on the bark itself, with no leaf beside it.

A week later the flowers have dropped and small folded leaves with a red tint are opening. By June the tree is a low layered dome of heart-shaped leaves, each almost as wide as a hand. In October they turn yellow and fall. In winter the thin dark twigs bend at every bud, left and right.

On Kitchener streets such as Schneider Avenue some trees are older. Their short grey-brown trunks have narrow lifting scales, rust-red gaps and a few flower tufts. In August bunches of flat pods hang along the limbs, first green and reddish, then nearly black. Many outlast the leaves.

These results are bad:

- A round ball of pink with no branches showing, like a crabapple.
- Pink cards floating where leaves will later be, away from any wood.
- Flowers and full leaves on the tree together.
- A tall straight stem with a narrow crown.
- Pods on a new sapling.
- Leaves with teeth, lobes or a pointed oval shape.
- Orange or red autumn leaves.
- Any visible change when a tree becomes distant or the flight camera rises.

The item adds no prompt, button, wait or score.

## Behaviour and numbers

All lengths are in metres unless stated. d is the diameter at breast height in centimetres. Values without a named source are chosen, with the reason given beside them. H(ID, word) is the 32-bit FNV-1a hash of the instance ID, a zero byte and the word, divided by 4,294,967,296.

### Species and forms

Register one species, `cercis-canadensis`, which uses the phenology key `redbud`. Keep that mapping in `profile.ts`.

| Form | Shape | Used by |
|---|---|---|
| `single` | One trunk that forks above head height | Every tree not listed below |
| `multi` | Three stems from 0.3 m | One third of open-ground trees |

Open ground means Waterloo types Park and Cemetery, and Kitchener locations CITY PARK, LAWN, OTHER MAINTAINED LOCATION and OTHER UN-MAINTAINED LOCATION. There, use `multi` when H(ID, `redbud-form`) is below 1/3. The inventories do not record stem counts. In the Indianapolis sample 11 of 33 trees have more than one measured stem, which gives the one third. Street trees stay single because cities train them to clear walks and lanes.

The 22 trees already on the map always use `single`, because their existing collider is one circle. Four of them would otherwise be `multi`: rows 2667, 2853, 2868 and 3140.

### Growth

Interpolate linearly between these rows. Below 3 cm keep the first row's crown and the true stem.

| d | Height | Crown radius | Crown base |
|---|---|---|---|
| 3 | 2.4 | 0.8 | 0.8 |
| 5 | 3.25 | 1.2 | 1.05 |
| 8 | 4.15 | 1.7 | 1.25 |
| 12 | 4.95 | 2.3 | 1.4 |
| 18 | 5.75 | 3.0 | 1.55 |
| 25 | 6.5 | 3.6 | 1.7 |
| 34 | 7.2 | 4.1 | 1.8 |
| 90 | 9.2 | 4.2 | 1.85 |

The rows from 3 to 34 cm are the Urban Tree Database equations for redbud, rounded. Before rounding, with ln the natural logarithm, they are:

- Height = exp(0.49306 + 1.15202 × ln(ln(d + 1)) + 0.00436 × √d).
- Crown width = 0.39722 + 0.42905d − 0.0074d² + 0.00004d³.
- Crown height = exp(0.05906 + 1.26725 × ln(ln(d + 1)) + 0.00105d). Crown base is height minus this.

At 18 cm they give 5.79, 5.96 / 2 = 2.98 and 1.54, so the row is 5.75, 3.0 and 1.55. The equations stop at 75 cm with 9.20 m, a radius of 3.91 and a base of 1.85. The last row holds that height and base up to the 90 cm that the framework requires, with a radius chosen slightly wider so that the crown never shrinks. The largest recorded tree in either city is 34 cm. Against the 33 measured trees the table is on average 0.24 m low in height and 0.30 m narrow in width, with mean absolute errors of 1.27 m and 0.79 m.

### Which size a tree gets

Apply the first rule that fits.

1. **Recorded diameter.** Use a value above 0 and up to 250 cm. Keep a mapped height if there is one.
2. **Mapped height, no diameter.** Read the height curve backwards and limit the result to 3 to 22 cm. The upper limit is close to Kitchener's 95th percentile of 22.25.
3. **Neither.** Draw d from the measured trees of the same city, with u = H(ID, `redbud-diameter`), interpolating between these points.

| u | 0 | 0.05 | 0.10 | 0.25 | 0.50 | 0.75 | 0.90 | 0.95 | 0.99 | 1 |
|---|---|---|---|---|---|---|---|---|---|---|
| Waterloo, 464 trees | 1 | 3 | 3 | 3 | 3 | 3 | 3 | 5 | 5 | 20 |
| Kitchener, 56 trees | 1 | 2 | 3 | 3 | 7 | 13.25 | 18.5 | 22.25 | 32.9 | 34 |

The cities differ, so keep them apart. Nearly all of Waterloo's redbuds are recent plantings of 3 cm, while a quarter of Kitchener's measured ones are above 13 cm. Kitchener's points rest on only 56 trees, so its 150 drawn sizes are weak evidence. Replace them when the city publishes a diameter.

When a mapped height is kept, take the crown radius, crown base and leaf count from a shape diameter instead of d. It is the larger of d and the value rule 2 would give. This stops a tall mapped sapling from becoming a pole. The trunk ring, bark, flowers and pods always use the true d.

Mapped heights need review. Eleven of the 22 are 3.65 m, which is the lowest height the old general formula allows and not a measurement. Thirteen of the 21 with a diameter are more than 1.5 times the curve. The worst is row 2518, 7.67 m for a 5 cm stem, a ratio of 2.36, whose height probably belongs to another crown. Row 2667 is exactly 7 m with no diameter, which is the map builder's value for an unknown tree. Keep these heights, as the framework requires, and list them in `coverage` as height conflicts.

### Trunk and limbs

The stem ring at 1.3 m has radius d/200, and the foot flares to 1.3 times that, the framework's default.

In `single` the trunk is slightly bent and forks at 1.5 m, rising evenly to 1.9 m between 12 and 34 cm. This stays above the ring and inside the published 1.5 to 2 m on old trees. There it splits into four scaffold limbs, each with half the trunk's diameter so that the total wood area is kept. They leave at 40 degrees from vertical, chosen to reach the wide crown, and curve upward.

In `multi` three stems leave the ground together and part at 0.3 m. Each has diameter d/√3 and leans outward 16 degrees, so at 1.3 m its axis is 1.0 × tan 16° = 0.287 m from the centre. At d = 18 each stem is 10.39 cm thick with a ring of 0.052 m.

There are 12 arms. In `single` the two lowest leave the trunk between the crown base and the fork, and the other ten sit 3, 3, 2 and 2 on the scaffolds. In `multi` each stem has four. Angles from vertical fall from 75 degrees at the bottom to 40 at the top, chosen for the spreading, flat-topped outline. The framework's three laterals, two shoots and four sprays then give 12 × 3 × 2 × 4 = 288 sprays.

Twigs zigzag. Each shoot turns 20 degrees to alternate sides at each bud, with buds 45 mm apart. Both values are chosen by eye and only need to be visible at 3 m. Model two bends in the mesh and put the rest in the twig texture.

The crown outline multiplies the crown radius by 0.55, 1, 0.98, 0.75 and 0.2 at five equal steps from base to top. The last value is not zero, which makes the top flat. Clip any twig that would pass the outline.

Export habits `single` and `multi`, each in shapes A and B with different limb turns and lengths. These are four pipeline models, for the reason given under Interfaces. Choose the variant, the turn about the vertical axis and the small lean from the framework's instance hash.

### Bark

| Bark | Colour | Marks |
|---|---|---|
| Young | #5a4a42, roughness 0.60 | Smooth, with small pale dots #9a8778 |
| Mature | #7c6e64, roughness 0.85 | Narrow vertical scales 10 to 60 mm long, some lifting, with #8a4a30 in the gaps |

The colours are chosen from the two bark photographs. Blend from young to mature by clamp((d − 8)/14, 0, 1), so bark is fully mature at 22 cm. Each limb uses its own thickness in the same formula, so an old trunk still has smooth dark twigs. Marks keep their real size and never stretch with the stem. Lichen is not this item's.

### Leaves

A blade is 0.10 long and 0.105 wide. It is a smooth-edged heart with a short point and seven veins that spread from the stalk. Leaves alternate along the twig. The stalk is 50 mm, a chosen length, with a small swelling just under the blade, and the blade hangs about 35 degrees below level. Blade size never changes with d.

A heart of this size covers about 75 cm². The leaf area equation, exp(−1.02131 + 4.61102 × ln(ln(d + 1)) + 0.209), gives 2.0 m² at 3 cm and 34 m² at 12 cm. Dividing by 288 sprays gives the number of blades in each spray.

| d | 3 | 5 | 8 | 12 | 18 | 25 and above |
|---|---|---|---|---|---|---|
| Blades per spray | 1 | 3 | 8 | 16 | 30 | 48 |

Interpolate and round to the nearest whole number. A spray is made from up to seven sprigs of 7, 3 or 1 blades, largest first. If a number would need more than seven, leave out the last one-blade sprigs.

| Stage | Outer | Inner |
|---|---|---|
| Opening | #a3a052 | same |
| Summer | #5b7f48 | same |
| Turning | #aeb048 | same |
| Peak autumn | #ddb636 | #e1c658 |
| Aged | #92703e | same |

Opening is chosen as a bright green pulled toward red. Summer is chosen slightly darker than the framework's default, because every source calls it dark green. Turning, peak and aged are fall-colour's values for redbud. The underside is 1.18 times lighter, the framework's default. Mix all colours in linear light.

### Through the year

These are phenology's dates, at local noon, before its annual shift of up to 4 days. G is leaf opening, K is colour change, D is the share of leaves dropped and F is flowering.

| Value | Start | End |
|---|---|---|
| F, 0 to 1 to 0 | 8 May | 22 May, peak 15 May |
| G, 0 to 1 | 15 May | 4 June |
| K, 0 to 1 | 1 October | 15 October |
| D, 0 to 1 | 15 October | 20 November |

Draw floor(288 × G × (1 − D)) full leaf sprays, in the framework's fixed spray order. The framework also grows the next spray by the remainder, and counts here leave that one out. The colour runs from opening to summer by G. From K = 0 to 0.5 it runs from summer to turning, and from 0.5 to 1 from turning to peak. It then runs from peak to aged by D.

**Flowers.** Flowers grow on wood, not where leaves grow. Every tree has two sets of flower cards, and each card lies along the surface that carries it.

- 288 shoot cards, one beside each leaf spray but attached to the twig itself.
- 96 bark cards. The first 84 are spread over the arms and laterals. The last 12 are on the trunk and scaffold limbs, or on the stems of a `multi`, and appear only when d is 12 or more. A shoot card carries flowers for 0.25 m of twig. A bark card is a tuft 40 mm wide.

Flowers are 13 mm long, pea-shaped and held in clusters of four to eight. The open colour is #cf6fa3 and the bud colour is #a8326f, both from the spring bloom spec. That spec asks for 3,000 flowers per square metre of crown. At 12 cm the crown covers π × 2.3² = 16.6 m², so 49,860 flowers are shared by 384 cards, or about 130 on each. That is about 22 clusters of six on each shoot card. It is a density for the painter to aim at, not a number to count in the game.

The size factor is m = clamp((d + 1)/8, 0.25, 1). A 3 cm tree has m = 0.5 and a tree of 7 cm or more flowers fully. It is chosen because the species blooms heavily when young, but a new sapling has less old wood.

- Buds swell evenly on floor(288 × m) shoot cards and floor(84 × m) bark cards over the 5 days before 8 May.
- From 8 May to the peak, V = min(1, F/0.7). Then floor(floor(288 × m) × V) shoot cards and floor(floor(84 × m) × V) bark cards are open, and the rest are still in bud. The trunk's 12 cards use floor(12 × V).
- After the peak the same formula removes them, with no brown stage. All are gone on 22 May.

When spring-bloom-sequence is installed it owns these values. The rules above follow it except in two ways. It has no m, and it shifts each tree by −2 to 2 days, which this item does not. Its text puts flowers at leaf-cluster positions, but its redbud row says arms, laterals and shoots. Follow the row. Fall-colour likewise shifts each tree's autumn by up to 4 days.

**Pods.** Pods hang from the 84 limb positions. A tree has N = floor(84 × p × k) bunches.

- p = clamp((d − 5)/7, 0, 1). It is 0 up to 5 cm and 1 at 12 cm. The published first fruiting height of 15 feet, 4.57 m, falls at about 10 cm on the curve. Few Waterloo trees therefore have pods.
- k is 1 in a good year and 0.4 in a poor one, because good crops usually come in alternate years. With b = floor(2 × H(ID, `redbud-pod`)), a crop is good when its year plus b is even. The crop year is the year in which the pods grew, so it does not change on 1 January. The 0.4 is chosen.
- Bunches start on 22 May at 0.1 of full size and grow evenly to full size on 15 July. They are green #8fa25a with a reddish edge until 15 August and dark brown #4a342b by 1 October, mixed evenly between.
- The number shown is floor(N × A). A is 1 until 20 November, falls evenly to 0.4 on 1 March, then to 0 on 1 May. The first part takes 101 days, or 102 when the winter includes 29 February, and the second takes 61. The two values are chosen to fit pods that stay until after leaf fall and only partly last the winter.

The four to ten seeds leave inside falling pods or as pods split. Phenology has a generic release from 8 to 22 October for this key. Do not use it, because the silvics text puts dispersal through autumn and winter.

A bunch is three to six pods, each 75 mm long and 13 mm wide, flat, and pointed at both ends.

**Winter.** From 20 November to 3 May the floor(288 × m) flowering shoot cards show round buds of 3 mm, #5a3328, on the zigzag twig. Leaves hide the summer buds, so do not draw them.

The fixed dates above are also at local noon, like phenology's.

## States and edge cases

**Seasons are computed, never accumulated.** The states are phenology's own `state` names: dormant, expanding, full, turning and shedding. A jump, sleep, reload or fast travel sets the right state in one published frame and replays nothing.

**New year.** Pod bunches do not change at midnight on 31 December, because A is counted from the latest 20 November and k uses the crop year. Phenology's G, K and D return to 0 at that moment, and leaves stay at none because G is 0.

**Annual shift.** Phenology's spring shift moves flowers, buds, leaves and the pod start together. Its autumn shift moves colour and leaf drop. The dates 15 July, 15 August, 1 October, 20 November (for pods and winter buds), 1 March and 1 May stay fixed.

**Flowers and leaves together.** For the week after 15 May the tree carries falling flowers and the first small leaves. This is correct. On 15 May itself G is 0 with no annual shift, so the tree at its peak is bare wood and flowers.

**Very small and very large trees.** A 1 cm tree is a whip with the first row's crown. Above 34 cm the crown almost stops widening.

**Tight sites.** The framework's fitted crown limits, walls and lanes always win over this item's curve. Narrow the crown on that side and keep the stem.

**Overhead wires.** 106 Kitchener redbuds stand under single phase or three phase wires. Only 10 of those have a diameter, and none is above 25 cm, so none passes 6.5 m on the curve. Draw their natural shape. Tree-pruning-and-utility-clearance cuts any tree that reaches a line.

**Planned sites.** Waterloo's 80 Proposed rows and Kitchener's 214 planned and potential rows never become trees by themselves. When young-planted-trees fills one, it registers a normal tree with this key. Its size comes from `sizeFor`.

**Damage and removal.** Use the framework's cut, repair and removal rules. A cut limb takes its leaves, flowers, pods and buds with it. Cutting one stem of a `multi` leaves the other two standing. A dead standing tree shows bark and bare wood only.

**Collision.** Trunks are fixed and stop people and vehicles under the framework's rule. A tree already on the map keeps its present circle. A new single tree gets one circle at its largest exposed stem radius. A `multi` gets one circle for each stem, centred on that stem's axis at 1.3 m, because circles in the present code are upright and cannot lean. No circle is smaller than 0.085, the smallest that `trunkRadius` in `src/canopy.ts` returns. Leaves, flowers, pods and twigs touch nothing.

**Weather and light.** Frost, wetness, snow and night light come from the material library. They change no size, count or hash. Flowers are lit like any other surface and give no light of their own.

**Loading failure.** One feature cannot fail alone at startup. In `src/things/feature-modules/index.ts` an error thrown from `setup` stops every feature, and `src/main.ts` then stops the page from opening. So load and check this item's files inside `setup`, before registering, and catch each error there. Allow each file 15 seconds, a chosen limit, then treat it as failed. Use `AbortSignal.timeout(15000)` joined to `ctx.signal`, not `setTimeout`, because the capture harness replaces `setTimeout` with a timer that moves only when a test advances it. An image element or Three.js texture loader ignores that signal, so `fetch` each map with it and decode the result with `createImageBitmap`. If `ctx.signal` itself has aborted, rethrow instead of using a fallback.

- If either model of a habit fails, register that habit with the framework's spreading template and this item's sizes and colours. Report it once with `console.error` and try again on the next page load.
- If the texture set fails, use the framework's leaf and bark cells with this item's colours, and draw no flowers, pods or buds.
- Phenology, the framework and the inventory are required features. If one is missing, the game does not start. If a call to `plant` throws while the game is running, catch it, use the dates above with no shift and report it once. An error that escapes `update` makes the host release this item for the rest of the visit.

**Stop, restart and late results.** The host starts and stops all features together. Register every disposer with `ctx.onCleanup`: the species, the phenology subscription, meshes and textures. Pass `ctx.signal` to every load, and release any result that arrives after it aborts. If only this item is released after an update error, the framework returns its trees to the fallback in the same frame, with their trunks still solid.

**Saving.** Save nothing. The instance ID, record and date reproduce every tree.

## Interfaces

Put TypeScript in `src/things/tree-eastern-redbud/`, with `profile.ts` for tables, `season.ts` for the yearly rules, `index.ts` for the service and `thing.ts` for the entry. Put the Blender recipe, checks and census in `tools/things/tree-eastern-redbud/`, and exports in `public/assets/things/tree-eastern-redbud/<model>/`, the path the pipeline builds.

### What it uses

List `feature-modules`, `game-clock`, `seasonal-phenology`, `tree-framework`, `city-tree-inventory`, `asset-pipeline`, `material-library` and `capture-harness` in the item's `requires`. `ctx.get` refuses a service that is not listed, and it also throws for a listed feature that returns no service. `asset-pipeline` and `capture-harness` return none, so import their functions as named below.

- **[tree-framework](tree-framework.md), not built.** Its spec promises `registerSpecies`, `stageTree`, `updateTree`, `setSeason`, `tree`, `within`, `sockets`, `raycast` and `walk.treeQA`. It owns meshes at run time, wind, collision, detail choice, damage and flight. This item calls `registerSpecies`, sends each seasonal change through `setSeason(id, revision, channels)`, and reads `tree` and `within`. The inventory stages the trees.
- **[city-tree-inventory](city-tree-inventory.md), not built.** Its spec promises `standing(rect, signal)`, whose handles must be released, `sites(rect, signal)` for planned places, and `resolveSpecies`, with stable IDs `w-<ASSET_ID>` and `k-<GLOBALID_1>`.
- **[seasonal-phenology](seasonal-phenology.md), built.** Use `plant`, `at`, `current` and `subscribe(owner, listener)`. Subscribing makes no first call, so read `current()` once before it. A second subscription with the same owner is an error. Change nothing there. It has three habits to allow for:
  - It calls its listeners on every frame in which the clock moves, and usually not while the clock is pinned. A tree that binds or changes under a pinned clock gets no call, so compute its season at once from `current()`. Call `plant` once per key, not once per tree, and touch a tree only when a drawn count, size or 8-bit colour changes.
  - It swallows an error thrown by a listener without a report. Catch and report errors inside the listener.
  - It still publishes after a clock pin in a frozen capture. The host's `update` does not run there, because it is skipped when `dt` is 0. Do all seasonal work from the subscription and QA calls, never from `update`.
- **asset-pipeline, built.** Import `readAsset` and `loadLevel(asset, variant, level, signal)` from `src/things/asset-pipeline/index.ts`. Use the recipe budget `section`, which allows 2,048 pixel textures. One manifest gives all its variants the same part list and the same bounds, within 0.001 m. These shapes differ in both, so make four models, `single-a`, `single-b`, `multi-a` and `multi-b`, each with its own manifest and one variant, `base`. `loadLevel` has no KTX2 decoder and gives each level file its own textures. So export the level files without images and load the two shared maps separately.
- **material-library, built.** Its service has `registerFinish(id, 'vegetation', overrides)`, which returns a disposer and rejects an id already in use.
- **capture-harness, built.** Import `registerCapture` from `src/things/capture-harness/thing.ts`.
- **level-of-detail and wind-field, built**, through the framework.

Four small additions to the framework go beyond its spec. The first three are the same as in the [tree lilac spec](tree-tree-lilac.md) and others. Share one implementation, and add it here only if no other tree item has built it.

1. **Species size rule, milestone 1.** An optional `infer(record)` function on the species profile. The inventory calls it before passing dimensions, and only for values whose evidence says they came from the general formula. It never changes a supplied, mapped or reviewed value. The inventory must stage these trees again when a profile with `infer` is registered or removed.
2. **Spring tint, milestone 3.** A per-tree linear multiplier named `leafTint`, equal to the opening mix divided by the summer colour for each channel. The framework applies it after the leaf colour source and before the underside multiplier, then clamps the result to 1. The largest values, on 15 May, are 3.50 red, 1.66 green and 1.30 blue. It equals 1 from 4 June to 1 January.
3. **Small spray cards, milestone 3.** A per-tree `spray` channel with counts and one size. Here the counts are open flowers, flower buds and winter buds.
4. **Cards on bark, milestone 3.** A species may list up to 96 card positions on its wood, each with a part ID, a distance along that part, an angle around it and a normal. A `bark` channel sets how many show open flowers, buds, green pods and dry pods, and one size. The same position anchors a flower tuft in May and a pod bunch later, which is how the plant works. A cut part removes its cards. If the framework cannot accept this, attach the cards to limb sockets from `sockets(id, role)` and count the extra draws in the budget below.

### What it provides

`ctx.get('tree-eastern-redbud')` returns:

| Function | Result |
|---|---|
| `form(id)` | Form, diameter, shape diameter, and the evidence for each |
| `state(id, instant?)` | G, K, D, F, leaf sprays, blades per spray, flower and bud cards on shoots and bark, pod bunches with size and colour, and mean leaf colour |
| `sizeFor(form, d)` | Height, crown radius and crown base from the curves |
| `coverage()` | Counts by city, form and size rule, height conflicts and unresolved records |

An unknown ID, form or diameter that is not a positive number throws a `RangeError`. The service also holds `ready`, a promise that resolves once the loaded trees are bound. The capture adapter returns it for the wait name `tree-eastern-redbud/ready`. Do not wait for it inside `setup`, because that could hold up the start that binds the trees.

The items below have no code today. Each hook is an offer to them, and no check here depends on them.

- **spring-bloom-sequence** may drive the flower cards on shoots and bark, and then its values decide. It can use this item's flower model under its own key.
- **fall-colour** gets this summer colour and 288 ordered sprays. It decides colour and cover from 1 September to 1 January.
- **fallen-leaves** and **airborne-seeds-and-petals** read `state`. They own everything that has left the tree, including whole fallen flowers and pods.
- **winter-trees** gets the pod, bud and twig cards and full limb geometry for snow.
- **young-planted-trees** uses `sizeFor` and the framework's guard and tie sockets for the planned sites.
- **tree-pruning-and-utility-clearance** cuts through `updateTree`. **Tree-stumps-and-removals** takes over a removed tree with its species and diameter.
- **victoria-park-plantings**, **waterloo-park-plantings** and **private-and-woodlot-trees** can register trees with the same key.

### Existing code

Add one line to `src/main.ts`: a `redbudQA` getter in the `walk` object, beside `phenologyQA`. Export the function it calls from `thing.ts`, reading a `WeakMap` keyed by the city as phenology does. The build finds `thing.ts` by itself, so no feature list needs an entry.

Keep `src/data.ts`, `src/canopy.ts`, `src/trees.ts`, `src/aerial.ts` and the phenology modules unchanged. The framework owns the replacement of the old tree meshes, the random orange crowns and the flight's painted trees. This item deletes no file, export, test or saved value.

### Test control

Extend loopback QA with `walk.redbudQA`. Its overrides live in memory only. A page reload or a feature restart clears them, except that `fail` and `hold` survive a restart. File loads happen in `setup`, so a forced load failure needs `walk.things.stop()` and then `walk.things.restart()`. That also clears the clock pin, the environment fixture and the phenology departures, so call `capture.prepare` with the case again after a restart, before comparing.

- `form(id, key, d)` replaces one tree at the same root, with no mapped height or fit. `restore(id)` undoes it. Both, and `enable`, return a promise that resolves when the framework has published the change.
- `fail(stage)` makes the next `mesh` or `texture` load fail inside the loader, before any request, because `run.mjs` ends a take on a failed request. `fail('mesh', habit)` picks both models of one habit. `fail('calendar')` makes every read of `plant` throw until `fail('none')`.
- `hold(stage)` pauses the next `mesh` or `texture` load and returns a function that releases it. The 15 second limit does not run while a load is held, but an abort of `ctx.signal` still ends the wait.
- `enable(on)` disposes or renews the species registration without a restart, so the framework's fallback can be timed in the same build.
- `observe(id)` returns `form` and `state` plus the size before the site fit, the stem axes and ring radii, the bark blend, the submitted level and triangles, and the largest gap between a flower or pod card and the wood that carries it.
- `census()` returns `coverage`.

Register the capture adapter with `registerCapture('tree-eastern-redbud', adapter)`. Its `prepare` checks and stores a list of `form` settings from the case's `fixtures`. The harness prepares adapters in ID order, so this one runs before `tree-framework`. Apply the list in `ready('ready')`, after the service's promise. `observe` returns the staged trees, or null before `prepare`, and `dispose` undoes every override. The harness rejects a result that contains an undefined value, a function or a number that is not finite, so leave absent fields out. An unknown setting, stage or ID throws.

A harness case can send only keys, mouse and touch, so it cannot call `walk.redbudQA`. Milestone 1 therefore adds `node tools/things/tree-eastern-redbud/check.mjs OUT [check]`, modelled on the framework's `tools/world/findings/spec-tree-framework/baseline.mjs`. It loads each case, calls `prime`, `settle`, `boundary` and `draw` from `src/things/capture-harness/browser.mjs`, and makes the calls in the checks below with `page.evaluate`. Each later milestone adds its own checks.

## Coverage

These counts come from the two services as queried on 24 December 2026.

| Group | Waterloo | Kitchener | Total |
|---|---|---|---|
| All standing | 481 | 206 | 687 |
| `single` form | 342 | 181 | 523 |
| `multi` form | 139 | 25 | 164 |
| Rule 1, recorded diameter | 464 | 56 | 520 |
| Rule 2, mapped height | 1 | 0 | 1 |
| Rule 3, drawn | 16 | 150 | 166 |
| Planned sites, not drawn | 80 | 214 | 294 |

The Waterloo filter is STATUS Existing with LATIN_NAME "Cercis Canadensis". Its types are Park 427, Street 48 and Cemetery 6. The Kitchener filter is STATUS ACTIVE with a Cercis species name. Its locations are Boulevard 142, Lawn 32, City Park 22, Other maintained 3, Centre median 2, Raised planter 2, Other un-maintained 2 and one blank. Schneider Avenue has the most, with 10, and Victoria Park leads the communities, with 21.

The present walkable world contains 40 of the Waterloo rows and no Kitchener row. 22 share a root with a tree already on the map, and 21 of those have a diameter. The inventory places the other 18 and adds the rest as ground pages arrive. This item binds to every page and invents no tree.

Not drawn are six Waterloo rows marked To Be Removed, one stump and four Kitchener rows marked REMOVED. One Kitchener redbud with no status stays in the inventory's review.

Milestone 1 adds `node tools/things/tree-eastern-redbud/census.mjs OUT`. It reads the inventory's pinned releases and prints this table, the rule used by each row, height conflicts and every unresolved record. If the city data has changed, explain each difference by ID and use the new counts.

## Art direction

**Outline.** The crown is a low, wide dome with a flat top. At 18 cm it is 6.0 m wide on a 5.75 m tree, and at 34 cm 8.2 m wide on 7.2 m. Saplings are looser and more upright, 1.6 m wide on 2.4 m. Limbs spread in layers, with sky between them.

**Surfaces.** Register bark and leaves as overrides of the material library's `vegetation` recipe. Use the bark roughness values above, 0.45 for the upper leaf, which is described as lustrous, 0.80 for its underside, 0.75 for flowers and 0.65 for pods, with zero metalness. Let light pass through leaves as the framework does. There is no text or marking.

**Textures.** Use two 2,048 square maps, one for colour value with alpha and one for normal with a mask. In uncompressed RGBA8 with full mips they use 44.739240 MB, and this is the budget until compression is proven. In BC7 or ASTC 4×4 they would use 2 × 5.592432 = 11.184864 MB, which needs a loader that does not exist yet. Divide each into sixteen 512 pixel cells with 504 usable pixels. Fifteen are used: leaf sprigs of 1, 3 and 7 blades, two open flower strips, flower buds, a bark tuft, green pods, dry pods, the winter twig, young bark across two cells, mature bark across two cells, and the cut face. One is spare. Store leaves as neutral values and tint them.

**Variants.** Four models, two habits in shapes A and B, at three levels make 2 × 2 × 3 = 12 level files and four manifests. Colour, flowers and pods are values on each tree and create no extra draw.

**Triangles per tree per pass.**

| Part | Single L0 | Multi L0 | L1 |
|---|---|---|---|
| Trunk, 10 sides × 6 segments, or 3 stems × 8 × 8 | 120 | 384 | |
| Scaffolds, 4 × 8 sides × 4 segments | 256 | 0 | |
| Arms, 12 × 6 sides × 4 segments | 576 | 576 | |
| Laterals, 36 × 4 sides × 2 segments | 576 | 576 | |
| Shoots, 72 × 3 sides × 2 segments | 864 | 864 | |
| All wood | 2,392 | 2,400 | 600 |
| Leaf sprays, 288 × 14 or 72 × 14 | 4,032 | 4,032 | 1,008 |
| Shoot cards, 288 × 4 or 72 × 4 | 1,152 | 1,152 | 288 |
| Bark cards, 96 × 4 or 24 × 4 | 384 | 384 | 96 |
| Total | 7,960 | 7,968 | 1,992 |

These counts are a design, since no model has been exported. The framework's ceilings are 8,192, 2,048 and 8. L2 is four crossed planes with depth, 8 triangles, or the framework's impostor. The most draws are 4 models × 3 levels × 2 surfaces = 24 per pass. The mesh buffer limit of 2 MB is chosen, so measure the first export and correct it.

**Worst case.** If all 22 mapped trees were visible at one level, one pass would draw at most 22 × 7,968 = 175,296 triangles at L0, 43,824 at L1 or 176 at L2. With every record in both cities loaded, L2 costs 687 × 8 = 5,496 triangles.

**Distance.** Within 5 m the player sees single hearts, flower tufts on bark, pods and the zigzag. At 30 m the tree in May is a pink branching drawing. From the flight it is a small, soft pink dot. Merge detail only where the framework's image rule passes.

**Reference.** Render the tree beside the approved backed Arts Quad bench from the art reference set. If it is absent, use `campus-bench.glb` and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Grow the redbud in the west grove",
    "goal": "Export the single habit with young bark and heart-shaped leaves, register the species with the finished tree framework, add the size rule hook, apply the growth curve and leaf counts, handle failed files, and show the mapped trees with their collision, test controls and check script in the running game. Until later milestones, every tree uses the single habit and the framework's fallback calendar."
  },
  {
    "title": "Add many-stemmed trees and bark that ages",
    "goal": "Export the multi habit with one collider per stem, choose it for one third of open-ground trees, and blend smooth dark bark into scaly grey-brown bark with red gaps by the thickness of each stem and limb."
  },
  {
    "title": "Flower on bare wood and carry pods into winter",
    "goal": "Drive buds, magenta-pink flowers on twigs and bark, red-tinted opening leaves, yellow autumn, leaf drop, alternate pod crops and winter buds from the phenology dates, including jumps, new year, failure and restart."
  },
  {
    "title": "Cover both cities at every distance",
    "goal": "Bind every standing record in both inventories, keep planned sites empty, deliver the reduced levels and flight view with matching images, and prove the counts, streaming and cost."
  }
]
```

## Acceptance checks

None of these checks has been run, and none can be run today. Each needs tree-framework, city-tree-inventory and this item's own milestone. What works today is the capture harness, `walk.phenologyQA`, `walk.clockQA`, `walk.environmentQA`, travel and the old trees and colliders on the same rows. Expected numbers come from the rules above. Positions, ground heights and the camera arm were worked out from `campus.json`, `ground.bin` and the collision code. Nobody has yet looked at the views in the game.

### Shared setup

Use the tree framework's capture setup: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, seed 17, empty storage, an idle player, no held keys and reduced motion on. Run the checks with `check.mjs`. Start from the harness's `quad` case and replace its `pose`, `when`, `sky`, `cameras` and `fixtures`. Also set `level` to `ground`, `inputs` to `[]`, `ticks` to 1 and `stills` to `[0]`, because `quad` holds keys that walk the player away. A case holds one date, so every date below is a separate case unless the check jumps the clock with `walk.clockQA.pin(instant, sky)`. Every `instant` is a number of milliseconds, `Date.parse(when)`, not a date string.

Unless a check says otherwise, use `when` 2026-07-16T13:00:00-04:00, sky Clear and these fixtures: `game-clock` with the same `instant`, `environment-state` with `global: {sky, wind: [0,0]}`, and `seasonal-phenology` with `march: 0, september: 0`, which removes the annual shift. Add `environment-state/published`, `tree-framework/ready` and `tree-eastern-redbud/ready` to the case's `wait` list. The last two exist only once those items register their capture adapters.

After each change await the promise of the QA call, then make one draw. Do not wait for a phenology publication, because a pinned clock sends none after `form`. Times only give the order of the steps, since the world stays frozen. Compare surface colours before lighting, within 3 sRGB codes per channel. Sizes read from `observe` are before the site fit and must agree within 0.001 m.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Yaw 0 faces north and a positive yaw turns west. Fixed cameras have a 56 degree vertical field and never follow the player.

- **Grove.** The player stands on grass at (−1230, 456), ground 17.050, yaw 0.25, pitch 0.05. An 11.73 m conifer, row 8944 at (−1226, 460), stands about 3 m from the lens. Its low branches may reach the lens, where the present shader fades them.
- **Grove Wide.** The camera is at (−1208, 33, 452), yaw 1.5708, pitch 0.60, looking west and down.
- **Trunk.** The camera is at (−1232.24, 18.452, 451.98), yaw 0, pitch 0. It is 1.2 m south of row 3100 and 1.3 m above that tree's ground of 17.152.
- **Crown.** The camera is at (−1232.24, 19.3, 453), yaw 0, pitch 0, 2.22 m south of row 3100.

These rows are redbuds already on the map, each with a recorded 3 cm stem. The shape diameter is rule 2's value for the mapped height.

| Row | Asset ID | Position | Height | Shape d | Crown radius / base |
|---|---|---|---|---|---|
| 3100 | 10398429 | (−1232.24, 450.78) | 3.65 | 6.3333 | 1.4222 / 1.1389 |
| 3101 | 10398580 | (−1231.61, 443.42) | 3.50 | 5.8333 | 1.3389 / 1.1056 |
| 3129 | 10398455 | (−1227.03, 444.04) | 3.65 | 6.3333 | 1.4222 / 1.1389 |
| 3139 | 10398690 | (−1235.10, 446.38) | 3.65 | 6.3333 | 1.4222 / 1.1389 |
| 3143 | 10398636 | (−1238.10, 449.15) | 3.65 | 6.3333 | 1.4222 / 1.1389 |

Rows 3106 and 3140 are also redbuds and appear in Grove Wide. The grove is mixed, and more than twenty other young trees stand among these. They are not this item's, so do not judge them.

### Checks

1. **Milestone 1, player view.** At Grove capture the player view, Trunk and Crown at 0 s. Row 3100 stands 456 − 450.78 = 5.22 m ahead and 1232.24 − 1230 = 2.24 m to the left of north. It reports `single`, a supplied d of 3 and a ring radius of 0.015 m. Its shape diameter is 5 + 3 × (3.65 − 3.25)/0.90 = 6.3333 cm. Its crown radius is 1.2 + 0.4444 × 0.5 = 1.4222 m and its base is 1.05 + 0.4444 × 0.2 = 1.1389 m. It has round(3 + 0.4444 × 5) = 5 blades in each spray. Crown shows smooth-edged hearts of 0.10 by 0.105 m on alternate sides of a zigzag twig, in #5b7f48. Trunk shows smooth dark bark. No tree is orange and no leaf card has a visible edge.

2. **Milestone 1, wide view and growth.** Capture Grove Wide at 0 s. Every row in the table is a low, open dome of its listed height. At 1, 2, 3, 4 and 5 s call `walk.redbudQA.form` on `w-10398429` with `single` and 3, 8, 14, 25 and 34 cm, capturing Trunk and Grove Wide each time. Expect heights of 2.4, 4.15, 5.2167, 6.5 and 7.2 m, crown radii of 0.8, 1.7, 2.5333, 3.6 and 4.1 m, and ring radii of 0.015, 0.040, 0.070, 0.125 and 0.170 m. From 25 cm the crown is wider than the tree is tall. Blades measure 0.10 by 0.105 m each time. At 6 s restore the tree and expect the image from 0 s.

3. **Milestone 1, edge case.** At Grove, pass detached records to the profile's `infer` and size rules, so the map does not change.

   | Record | Expected |
   |---|---|
   | `w-10398429`, height 3.65, supplied 60 cm | Both kept, radius 4.1 + (26/56) × 0.1 = 4.1464 |
   | `w-10398429`, no height, no diameter | u = 0.563642, Waterloo points, d = 3 |
   | The same u with Kitchener's points | d = 7 + 6.25 × 0.063642/0.25 = 8.591 |
   | `w-10351983` (row 2667), height 7, no diameter | d = 22, the upper limit, because the curve alone gives 31.43. Radius 3.3429, base 1.6357, listed as a height conflict |
   | Row 2518, height 7.67, supplied 5 cm | Both kept, ring 0.025, listed as a height conflict because 7.67/3.25 = 2.36 |

   Then test the live collider of row 3100. Its present circle is the 0.085 m minimum. Call `walk.phys.blocked` with a radius of 0.05 m and a height of 0.1 m, 1 m above ground on the east side. Expect true at 0.134 m and false at 0.136 m from the axis. The foot flare, 1.3 × 0.015 = 0.0195 m, stays inside. In a second case with the environment fixture's wind at [5,0] m/s, sample 0, 0.5 and 1.35 s with the framework's `walk.treeQA.setTime`. Crown movement stays within the framework's own bound and the trunk does not move.

4. **Milestone 2, player view.** At Grove use `form` at 0 s to set `w-10398429` to `multi` at 18 cm. Capture the player view and Trunk. The tree is 5.75 m tall and parts at 0.3 m into three stems. Each is 18/√3 = 10.39 cm thick with a ring radius of 0.052 m, and its axis at 1.3 m is 1.0 × tan 16° = 0.287 m from the root. The bark blend is (10.39 − 8)/14 = 0.171 on those stems. At 1 s set the tree to `single` at 25 cm. The blend is 1, and Trunk shows narrow lifting scales with rust-red gaps, while the twigs stay smooth and dark. At 2 s set it to `single` at 15 cm. The blend is 0.5 and shows patches of both barks, not one flat average.

5. **Milestone 2, wide view.** At Grove Wide set `w-10398429` to `multi` at 34 cm and `w-10398455` to `single` at 25 cm. Capture at 0 s, then with leaves hidden by the framework's mask at 1 s, then with the crowns in solid black at 2 s. The sizes are 7.2 / 4.1 / 1.8 and 6.5 / 3.6 / 1.7 m for height, radius and base. With leaves hidden, three stems can be counted on the first, and one trunk with four main limbs on the second. In black, both are wide and flat-topped.

6. **Milestone 2, edge case.** Run the form rule over all 687 records. Expect 139 `multi` trees in Waterloo and 25 in Kitchener, 164 in all, and none among the 22 mapped trees. At Grove set `w-10398429` to `multi` at 18 cm. Expect three collision circles of 0.085 m, because the stem foot of 1.3 × 0.052 = 0.0676 m is under the minimum. Their centres are 0.287 × √3 = 0.497 m apart, which leaves gaps of 0.327 m. The walker's body is 0.6 m wide, so it cannot stand between the stems. Prove this with `walk.phys.blocked(x, ground + 0.14, z, 0.3, 1.56)`, the size that `move` uses in `src/physics.ts`. Expect true at the root and 0.42 m from it towards each gap, and false at 0.46 m, because contact ends at 0.4375 m. Call `fail('mesh', 'multi')`, then `walk.things.stop()` and `walk.things.restart()`, prepare the case again and wait for `ready`. The restart must succeed with every other feature running. Set the form again and expect the framework's spreading template at 5.75 m, one report, a solid trunk and unchanged neighbours. Reload the page, set it once more and expect the real model.

7. **Milestone 3, player view through the year.** Use a separate case at 12:00 on each date. Capture the player view, Crown and Grove Wide. The counts are for row 3100 as recorded, with d = 3, m = 0.5, 144 flowering shoot cards, 42 flowering bark cards and no pods.

   | Date in 2026 | Expected on row 3100 |
   |---|---|
   | 16 January | Bare zigzag twigs, 144 cards of round buds, no pods |
   | 11 May | F = 3/7, V = 0.612, 88 shoot and 25 bark cards open, 56 and 17 in bud, no leaves |
   | 15 May | F = 1, 144 and 42 cards open, G = 0 and no leaves |
   | 18 May | F = 4/7, V = 0.816, 117 and 34 cards open, G = 3/20, 43 leaf sprays |
   | 22 May | No flowers, G = 7/20, 100 leaf sprays |
   | 25 May | G = 0.5, 144 leaf sprays, colour #85914d |
   | 8 October | K = 0.5, 288 sprays of #aeb048 |
   | 15 October | K = 1, 288 sprays with mean colour #dfbe49 |
   | 2 November | D = 18/36 = 0.5, 144 leaf sprays, mean colour #be9d44 |
   | 20 November | No leaves, 144 cards of round buds |

   On 15 May every flower or bud card touches wood, and `observe` reports no gap above 0.005 m. In Crown, tufts sit on the limbs as well as the twigs. If spring-bloom-sequence or fall-colour is installed by then, its own values decide for flowers or autumn colour.

8. **Milestone 3, wide view.** From Grove Wide capture 15 May, 15 October and 16 January at 12:00. On 15 May the seven redbuds are the only pink trees in the grove, and each shows the lines of its branches with ground visible between them. On 15 October they are yellow, with no orange or red. On 16 January they are bare. In a separate case with `when` 2026-05-15T22:00:00-04:00, the flowers are no brighter than a matte pink surface in the same light.

9. **Milestone 3, edge case, pods and dates.** At Grove set `w-10398429` to `single` at 18 cm, so p = 1, and move between dates with `walk.clockQA.pin`. Its pod hash is 0.65805, so b = 1. The crop of 2025 is good, because 2025 + 1 is even, and N = 84. The crop of 2026 is poor, and N = floor(33.6) = 33.

   | Noon on | Expected |
   |---|---|
   | 16 January 2026 | A = 1 − 0.6 × 57/101 = 0.6614, floor(55.6) = 55 dry bunches |
   | 15 May 2026 | No pods, 288 shoot, 84 limb and 12 trunk cards open |
   | 18 June 2026 | 33 green bunches at 0.1 + 0.9 × 27/54 = 0.55 of full size |
   | 15 July 2026 | 33 green bunches at full size |
   | 1 October 2026 | 33 bunches of #4a342b |

   Jump from 31 December 2026 at 23:59 to 1 January 2027 at 00:01. A is 1 − 0.6 × 41.5/101 = 0.7535, so expect floor(24.9) = 24 bunches on both sides and no leaves. A tree that takes the crop from the calendar year jumps to 63 and fails. Set the tree to 5 cm on 15 July and expect no pods.

   Restore the tree. Call `walk.phenologyQA.setDepartures(2, 0)`, which moves spring 4 days earlier, and pin noon on 11 May. Expect F = 1 and 144 open shoot cards. Call `setDepartures(0, 2)`, which moves autumn 4 days later, and pin noon on 15 October. Expect K = 10/14 and D = 0. Set both back to 0.

   Then, in a new case on 16 July, call `hold('texture')`, `walk.things.stop()` and `walk.things.restart()`, keeping the promise and catching its error. While that start is waiting, call `walk.things.stop()` again, which rejects the promise with an `AbortError`. Release the held load, await `walk.things.restart()`, prepare the case again and wait for `ready`. Expect one set of trees, one collider each and no late change. Finally call `fail('calendar')`, pin noon on 25 May and expect G = 0.5 from the table dates and one report. Call `fail('none')`, pin noon on 26 May and expect phenology's G = 11/20 = 0.55.

10. **Milestone 4, wide view and full coverage.** Run the census against the inventory's pinned releases. With the 24 December data expect 481 in Waterloo, 206 in Kitchener and 687 in all. The size rules give 464 + 1 + 16 = 481 and 56 + 0 + 150 = 206. In the present world expect 22 bound mapped trees, 21 with supplied diameters, and report the other 18 rows as placed or still awaiting the inventory. None of the 294 planned sites has a tree. Load every page in key order and in reverse, and expect the same ID set with no duplicate. Then return to Grove Wide on 16 July and expect the image from check 2 at 0 s. List Kitchener pages without walkable ground and check their records in a detached reader.

11. **Milestone 4, reduced against full detail.** From Grove, Grove Wide and the recorded travel flight to (1072, −638), capture the automatic image and the forced full-detail image from the same frozen state. The trip is sqrt(2302² + 1094²) = 2,548.7 m, so the present flight rises to its 545 m limit. For the flight alone, turn reduced motion off and restore the native timers that the harness replaced, as the framework's probe does, then call `walk.travel(-1, {x: 1072, z: -638, yaw: 0, pitch: -0.15, label: 'Hazel'})`. Repeat on 15 May, 15 October and 16 January, and on 16 July with the forms of check 5. Require identical coverage and alpha at every pixel and no more than 1 of 255 difference in any sRGB channel, including shadows. No crown may change size, colour or position when its level changes. At least one tree must use L1 and at least one must use L2 in the flight, or the check fails. Reject any reduced level that misses the limit and keep the finer one.

12. **Milestone 4, performance.** At Grove, on 15 May at 13:00 with the unchanged map trees, time the player render the way the framework's probe does: `walk.render` through a one-pixel `readPixels`, five warm draws skipped and the next 30 sorted. Use the `performance.now` saved before the harness replaces it. Alternate three runs after `enable(false)` and three after `enable(true)`, in the same build. The first set is the baseline, because no timing exists yet for this view. Take the middle result of each set. The median (sample 15) and 95th percentile (sample 29) may each rise by at most 10 percent. Repeat on 16 July, when all leaves are drawn. Read `renderer.info.render` after the lens draw. These trees use at most 7,968, 1,992 and 8 triangles each at L0, L1 and L2, and at most 24 draws per pass. The two maps are loaded once and use at most 44.739240 MB uncompressed, or 11.184864 MB if a compressed loader has been added. Mesh buffers use at most 2 MB. There are no WebGL errors.

## Out of scope

- **tree-framework** owns wind, collision, detail choice, cuts, sockets, flight drawing and the removal of the old tree meshes.
- **city-tree-inventory** owns positions, status, height conflicts and new trees.
- **seasonal-phenology** owns the flowering, leaf and autumn dates. **Spring-bloom-sequence** owns flowers and **fall-colour** owns autumn colour when installed.
- **fallen-leaves** and **airborne-seeds-and-petals** own leaves, flowers and pods after they leave the tree.
- **young-planted-trees** owns the 294 planned sites, stakes, mulch and guards. **Tree-pruning-and-utility-clearance** and **tree-stumps-and-removals** own wire cuts and stumps.
- Purple-leaved, white-flowered and weeping garden cultivars are not in either inventory. Private specimens belong to **private-and-woodlot-trees**.
- Bees and birds in the tree, lichen on its bark and eating the flowers belong to other items.
