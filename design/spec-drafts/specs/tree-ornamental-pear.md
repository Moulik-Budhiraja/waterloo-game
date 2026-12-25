# Ornamental pear

## Summary

Pear trees in Waterloo and Kitchener look like pears, at the size and form recorded for each one. Most are Callery pears: a neat upright egg of glossy leaves on a short trunk that splits early into steep, heavy leaders. Chanticleer is narrower, Capital is a slim column, and the common pears of southern Kitchener are wider trees with blocky bark and real pears in September. All turn white in early May and wine-red in November, after most other trees are bare. In a severe windstorm a few Callery pears split at the fork, and the torn leader lies on the lawn or hangs in the crown for two days. All 2,433 clear standing records share one species profile.

**What exists today.** Seasonal-phenology, environment-state, wind-field, audio-system, save-state, game-clock, asset-pipeline, material-library, level-of-detail, world-streaming and capture-harness are in `src/things/`. Tree-framework, city-tree-inventory, fall-colour, spring-bloom-sequence and tree-silver-maple are written specs with no code. The game now draws every tree through `Woods` in `src/trees.ts`, which knows only three kinds and gives a random 4.8 percent of broadleaf trees orange leaves in every month. Every framework or inventory function named below is a promise. Build all three framework milestones and the inventory's catalogue and physical binding first.

## References

### Where the trees are

- [Waterloo Street Trees, layer 0](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last data edit 16 September 2026, queried 24 December 2026. It holds 1,003 rows with STATUS Existing and a Latin name beginning Pyrus. Take species, position and DBH_CM. Of 354 removed pears, 10 give Storm as the reason.
- [Kitchener Trees, layer 0](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last data edit 9 December 2026, queried 24 December 2026. It holds 1,430 ACTIVE pear rows and names their cultivars. Take cultivar, position, MAP_DBH_CM and LOCATION.
- `public/assets/campus.json`, read 24 December 2026. It supplies the root and height of each of the 48 pears that already stand in the walkable world.

### Size and shape

- [USDA Urban Tree Database](https://www.fs.usda.gov/rds/archive/catalog/RDS-2016-0005), 2016, with its [report PSW-GTR-253](https://www.fs.usda.gov/psw/publications/documents/psw_gtr253/psw_gtr_253.pdf). Take the 106 Callery pears with a height in Indianapolis, Queens and Boise. 39 are the wide cultivar Bradford.
- [Gerhold, Callery Pear Cultivars Tested as Street Trees: Final Report on a 12-Year Study](https://auf.isa-arbor.com/content/33/2/153), 2007. By year 12 three cultivars passed 8 m, with crowns 5.6 to 7 m wide. No tree broke, so young pears must survive ordinary wind.
- [J. Frank Schmidt, Chanticleer pear](https://jfschmidt.com/all-trees/trees/chanticleer-pear/), read December 2026, undated. An upright, narrow pyramid 40 feet tall and 15 feet wide, much less prone to wind breakage than Bradford.
- [Purdue Arboretum, Capital pear](https://www.arboretum.purdue.edu/explorer/plants/533), read December 2026, undated. A narrow column 25 to 35 feet tall and 8 to 12 feet wide.
- [Growth habits of Callery pear cultivars](https://auf.isa-arbor.com/content/9/6/160), 1983. Narrow V-shaped forks are common.

### Why they split

- [Branch Strength of Bradford Pear](https://auf.isa-arbor.com/content/33/4/283), 2007. In pull tests on 26 branches, a branch's size relative to its trunk predicted strength weakly and fork angle did not. Take heavy leaders as the weak point, not the steepest one.
- [University of Maryland Extension, Callery pear](https://extension.umd.edu/resource/callery-bradford-pear), read December 2026, undated. Severe storm breakage is common.
- [Boulevard Tree Failures During Wind Loading Events](https://auf.isa-arbor.com/content/45/6/259), 2019, as read by the silver maple spec. Damage can begin at 25 mph, or 11.18 m/s.

### Bark, leaves, flowers and fruit

- [NC State Extension, Pyrus calleryana](https://plants.ces.ncsu.edu/plants/pyrus-calleryana/), read December 2026, undated. Glossy 1 to 3 inch leaves with wavy, finely toothed edges, reddish-purple to bronze-red in autumn. Bark is smooth with horizontal lenticels, then ridged and blocky. Flowers are 0.75 to 1 inch wide.
- [Virginia Tech Dendrology, Callery pear](https://dendro.cnre.vt.edu/dendrology/syllabus/factsheet.cfm?ID=132), read December 2026, undated. Flower clusters are 2 to 4 inches wide, fruit is brown and half an inch wide, buds are woolly and 1/4 to 1/2 inch long.
- [Penn State Extension, Callery pear](https://extension.psu.edu/callery-pear), read December 2026, undated. Fruit is half an inch wide with pale dots and stays woody until frost softens it.
- [Canadian Tree Tours, common pear](https://canadiantreetours.org/species-pages/Common_pear.html), read December 2026, undated. To 15 m, broad crown, bark in small rectangular scales, leaves 4 to 7.5 cm, flowers 2.5 to 3.5 cm and pink in bud, fruit 2 to 12 cm, smooth 8 mm buds.
- `src/things/seasonal-phenology/`, read 24 December 2026. It holds dates for `ornamental-pear`, `unspecified-pear`, `common-pear`, `redspire`, `chanticleer` and `capital`.

No reference game footage was timed, because the player gets no new action.

## Player experience

The player walks down Central Street in July. Beside the walk stand pears three to four times the player's height, each a tidy egg of dark leaves. At chest height the short trunk breaks into three or four steep stems pressed close together, with a dark seam of trapped bark in each fork. The small, shiny leaves catch the light in points.

In the second week of May the whole tree is white, with a little pale green showing through. In October the maples drop their leaves while the pears stay green. Around the first of November they turn deep wine-red along streets that are already bare. In December small brown fruits hang from some of the twigs.

One night a windstorm passes. The player hears a sharp crack, and one side of a tree sinks, swings outwards and thuds onto the lawn. In the morning it is still there, and the trunk shows a long pale wound. Elsewhere an older pear has a grey one.

These results are bad:

- A central trunk with a maple's wide-spread limbs.
- A crown that looks wet or plastic.
- Pears that turn red in early October.
- Pink blossom or large yellow pears on a Callery tree.
- Split trees on every street after an ordinary thunderstorm.
- A limb that vanishes, floats, blocks a road or lands on a person.
- Any visible change when a tree becomes distant or the camera rises.

There is no prompt, button or score.

## Behaviour and numbers

Lengths are in metres unless stated. d is the diameter at breast height in centimetres. Bearings are clockwise from north. Values without a named source are chosen. `hash(a, b, …)` means unsigned 32-bit FNV-1a over the UTF-8 texts joined by null bytes, divided by 4294967296.

### Forms

Register one species group, `ornamental-pear`, with four forms. Keep one table in `profile.ts` from the inventory's species key and cultivar to a form and a phenology key.

- **Oval** (`redspire`, `ornamental-pear`, `unspecified-pear`): upright egg, heavy fork.
- **Chanticleer** (`chanticleer`): narrow pointed egg, heavy fork.
- **Capital** (`capital`): slim column, heavy fork.
- **Common** (`common-pear`): single trunk, wider irregular crown.

Waterloo names no cultivar, and 877 of its rows say only Pyrus var. Draw those as oval Callery pears and mark the form `inferred`. An unlisted cultivar also uses the oval form and appears in `coverage` as unresolved. Kitchener spells one cultivar "Chantilcleer", so the table must accept that spelling.

### Growth

The cold-winter Callery pears in the Urban Tree Database fall into seven size groups of 8, 8, 33, 20, 19, 16 and 2 trees. Their medians are:

- d: 2.8, 6.9, 14.2, 22.9, 34.0, 45.7 and 56.1 cm
- height: 3.0, 4.0, 7.0, 8.5, 10.0, 12.5 and 11.5
- crown radius: 0.50, 1.00, 2.15, 3.70, 4.80, 6.05 and 5.05
- crown base: 1.0, 1.5, 2.0, 1.5, 2.0, 2.5 and 1.0

Supply the knots below to the framework, which interpolates between them. The oval curve follows the medians, with a radius about 5 percent smaller from 23 to 46 cm because many measured trees are the wider Bradford. The common pear curve is chosen and ends at the sourced 15 m.

Each knot gives height, crown radius and crown base, first for oval and then for common.

- 3 cm: 3.0, 0.50, 1.0; 3.0, 0.55, 1.0
- 7 cm: 4.3, 1.00, 1.5; 4.2, 1.15, 1.4
- 14 cm: 6.8, 2.15, 1.8; 6.3, 2.20, 1.6
- 23 cm: 8.5, 3.50, 1.9; 8.2, 3.10, 1.7
- 34 cm: 10.3, 4.50, 2.0; 10.2, 4.10, 1.8
- 46 cm: 12.2, 5.70, 2.3; 12.0, 4.90, 2.0
- 66 cm: 13.5, 6.20, 2.5; 14.0, 5.70, 2.2
- 90 cm: same as 66; 15.0, 6.00, 2.3

Chanticleer and Capital use the oval heights up to a ceiling, a fixed share of height for radius, and the oval crown base at every d.

- Chanticleer stops at 12.192 m (40 feet), reached at 34 + 12 × 1.892/1.9 = 45.949 cm. Its radius is 0.225 of height. This width of 0.45 is chosen between Schmidt's 0.375 and the 12-year study's 0.66.
- Capital stops at 10.668 m (35 feet), reached at 34 + 12 × 0.368/1.9 = 36.324 cm. Its radius is one sixth of height, from Purdue's middle figures.

Below 3 and above the last knot use the end row for the crown and the true diameter for the stem.

### Which size a tree gets

1. A usable inventory diameter wins. Usable means above 0 and at most 120 cm, a limit chosen just above the largest record. Use it unchanged.
2. With a legacy height and no usable diameter, invert the form's own height curve, clamped to its first and last knots. On a flat ceiling use the diameter where the ceiling starts.
3. With neither, draw u = hash(ID, `pear-diameter`) and interpolate between the measured quantiles below.

If the tree has a legacy height H, keep H. Multiply the curve's crown radius and crown base by H divided by the curve height, so the outline keeps its proportions.

For the 29 bound legacy trees without a diameter, rule 2 gives 9.27 to 33.94 cm. On the 19 with both readings its mean error is 0.09 cm and its mean absolute error 5.18 cm. Mark every inferred size `inferred`.

The quantiles are in cm at u = 0, 0.05, 0.10, 0.25, 0.50, 0.75, 0.90, 0.95, 0.99 and 1, with the number of measured trees in brackets.

- Waterloo type Street (104): 3, 5, 5, 5, 5, 8, 15, 17, 18, 21
- Waterloo other types (79): 3, 5, 6, 8, 15, 17, 28, 35, 45, 51
- Kitchener oval (824): 1, 4, 5, 8, 13, 19, 27, 32, 46, 66
- Kitchener Chanticleer (235): 1, 5, 6, 10, 15, 18, 24, 26, 28, 30
- Kitchener Capital (19): 4, 4, 4, 5, 6, 16, 17, 17, 30, 30
- Kitchener common (139): 2, 7, 8, 12, 17, 22, 30, 34, 50, 114

For example, `w-10106761` has u = 0.699300, so without a diameter or height it draws 5 + 3 × 0.199300/0.25 = 7.39 cm.

### Trunk, leaders and limbs

Use the framework's stem ring at 1.3 m, foot flare, taper, collision, wood density of 600 kg/m³ and wind weights without change.

**Oval, Chanticleer and Capital.** Three heavy leaders leave the short trunk near the crown base and the stem continues between them.

- Leader k, for k = 0, 1 and 2, leaves the stem at height h = base + 0.04 k (H − base). It is straight in plan, and its length is L = 0.80 (H − h).
- Its base radius is 0.55, 0.50 and 0.45 of the stem radius just below the lowest fork. The continuing stem is 0.50. The four areas add to 1.005 of the trunk's.
- Its angle from vertical is 22 degrees on the oval form, 14 on Chanticleer and 9 on Capital. These keep each tip inside its outline.
- Its bearing is 360 × hash(ID, `pear-bearing`) + 137.5k degrees.
- Each heavy fork has a dark V-shaped seam of trapped bark, 0.25 m long and at most 15 mm deep.
- Name the leaders `leader-1`, `leader-2` and `leader-3`. Each leader and the stem carries three limbs at 30, 55 and 78 percent of its length, turned 137.5 degrees from each other. The limbs leave at 40, 34 and 28 degrees from their parent. The parent's removal takes them with it.

**Common pear.** One trunk carries twelve limbs. Limb i, from 0 to 11, sits at live crown fraction 0.02 + 0.74 (i/11)^1.1, is turned 137.5 degrees from the one below and leaves at 50 − 25i/11 degrees from vertical. It has no heavy fork and no named leader. Add short blunt spurs 20 to 40 mm long on wood older than two years.

**Both.** Twelve limbs carry three laterals each, two shoots per lateral and four leaf sprays per shoot. This is 288 sprays, the framework's broadleaf count, so autumn ordering works unchanged. Each leader therefore holds 3 × 3 × 2 × 4 = 72 sprays, a quarter of the crown. End limbs at the crown profile. Its multipliers at live crown fractions 0, 0.25, 0.50, 0.75 and 1 are 0.70, 1, 0.95, 0.65 and 0 for oval, 0.65, 0.95, 1, 0.70 and 0 for Chanticleer, 0.75, 1, 1, 0.85 and 0 for Capital, and 0.60, 0.95, 1, 0.80 and 0 for common.

Variants A and B of each form use other limb offsets of up to 10 degrees, hashed from the variant name and limb index.

### Bark

Bark depends on the local thickness t in centimetres. The sources give the order of the stages but no diameters, so the limits are chosen.

    Callery ridges = clamp((t − 10) / 25, 0, 1)
    common blocks  = clamp((t − 12) / 25, 0, 1)

- **Callery forms.** Young bark is #8a7768 and smooth, with pale horizontal lenticels 5 to 12 mm long. Mature bark has ridges of #7d746a and valleys of #4c443d up to 12 mm deep, broken into blocks above ridges = 0.7. Twigs are #6f5a4a and 3 to 5 mm thick. Winter buds are #a59a86, woolly, pointed and 6 to 12 mm.
- **Common pear.** Young bark is #7a6a5c and smooth. Mature bark is #5f554b, in rectangular scales 15 to 30 mm wide and up to 8 mm deep. Twigs are #6a5848 and 3 to 5 mm, with spurs. Winter buds are #6b5238, smooth, pointed and 8 mm.

### Leaves

- **Callery blade.** 0.065 by 0.050 m, broad oval with a short point and a wavy, finely toothed edge. Top roughness 0.35, summer colour #4f6b35.
- **Common pear blade.** 0.060 by 0.040 m, often folded along the midrib, with a flat, finely toothed edge. Top roughness 0.40, summer colour #56733a.

Both have 35 mm stalks, an opening colour of #a8b866 and a roughness of 0.60 underneath. Blade size never changes with d. A spray covers a radius of 0.18 of the crown radius, with a minimum of 0.12 m. Tile a repeating 0.40 m leaf patch across it in physical units with explicit gradients so the repeat leaves no line. Remove any blade cut by the spray edge. In a side projection of an oval tree of 14 cm or more, 5 to 15 percent of the leafed outline is sky, a chosen range. If it falls outside, adjust spray extent between 0.14 and 0.20 of crown radius.

### Fruit calendars

The shared pear profiles release fruit from 8 to 22 October, but Callery fruit lasts past frost. Register two records through seasonal-phenology's `register`, with owner `tree-ornamental-pear`, and leave the shared profiles unchanged. The dates are chosen.

- `callery-fruit`, base `ornamental-pear`: release window 15 October, 15 November, 20 December.
- `common-pear-fruit`, base `common-pear`: release window 20 August, 10 September, 5 October.

The records become `tree-ornamental-pear/callery-fruit` and `tree-ornamental-pear/common-pear-fruit` and inherit every other date. Give each its own name and no alias. Supply all five `provenance` strings, because a new `provenance` replaces the base record's whole.

Read these from `plant(key, snapshot, condition)`. s is `seeds[0]`, which is 0 until the window's peak and 1 from its end. r is `release` + s, which rises from 0 at the window's start to 1 at its peak and then stays 1 until the year ends. r drives ripening and s drives falling.

### Through the year

Knots fall at noon. With no annual shift, for all four forms, leaves open (G from 0 to 1) from 25 April to 4 June, flowers last from 2 to 16 May and peak on 9 May, leaves turn (K from 0 to 1) from 15 October to 1 November, and leaves fall (D from 0 to 1) from 1 to 24 November.

- **Opening leaves.** Draw floor(cover × 288) full sprays and grow the next one. Mix the opening colour to the summer colour by G in linear light.
- **Blossom.** Trees of 4 cm and more flower. Show floor(flower intensity × 288) flower cards. Callery cards hold flat clusters 75 mm wide of 19 mm flowers, #fbfaf4, with dark anthers and green centres. Common pear flowers are 30 mm wide, and their unopened buds are tinted #f0c9cc. When spring-bloom-sequence is built, it draws the flowers and petals and this item draws none.
- **Autumn.** When fall-colour is built and publishes for a tree, its pear colours replace this item's: 65 percent of trees go to #7e2430 outside and #a04430 inside, and 35 percent to #b04a28 and #c67e34. The framework makes that choice. Otherwise go from summer to #7a5a38 by 2K for K below 0.5, then from #7a5a38 to #903730 by 2K − 1. Then draw floor((1 − D) × 288) sprays.
- **Which trees fruit.** A Callery tree bears when d is at least 8 and hash(ID, `pear-fruit`) is below 0.5. A common pear bears when d is at least 10 and the hash is below 0.7.
- **Callery fruit.** A bearing tree has 48 fruit sprays of four round fruits 12 mm wide with pale dots. Size grows from 0 at noon on 16 May to full at noon on 15 August. Colour runs #7f8a4a to #7a5c3a by r. From 15 August to 31 December show floor(48 × (1 − 0.8s)) sprays. From 1 January to 28 February show floor(48 × 0.2 × (1 − w)), where w runs from 0 at noon on 1 January to 1 at noon on 28 February. Hold r at 1 and size at full in that period, or the fruit would turn green at new year.
- **Common pears.** A bearing tree has 60 sprays of one pear, 60 mm long and 45 mm wide, on a 30 mm stalk. Size grows from 0 at noon on 16 May to full at noon on 20 August. Colour runs #8fa04e to #b7a552 by r. Show floor(60 × (1 − s)) sprays.
- **Shift.** Move the size dates by the snapshot's `spring` shift. The records carry their own `autumn` shift.
- **Damaged trees.** After losing one or two leaders, use 216 or 144 in place of 288, and keep only the cards on the remaining sprays.
- **Winter.** Show twigs and buds on the same small cards. Fruit takes priority over flowers, and flowers over buds.

### Old scars

A Callery tree of 18 cm or more has a scar when hash(ID, `pear-scar`) is below 0.05 on the oval form, or below 0.025 on Chanticleer and Capital. The lost leader is 1 + floor(3 × hash(ID, `pear-scar-leader`)). Remove it when the tree is staged and show a weathered grey wound, #8f877b, with a rolled lip of new bark. The shares are chosen. Of 415 Callery trees that reach 18 cm, 17 have one.

### Split limbs after storms

Storms follow the silver maple spec's rules. Whichever item is built first writes the shared storm module.

- Storm speed v comes from wind-field's `current()`. Use the frame's number `m`, because its `mean` is a vector. v is m while `still` is true, which includes any pinned wind, and otherwise min(25, m + `headroom`). Headroom is the smaller of 25 − m and 17m/18, so an unpinned storm starts once m passes 5.75 m/s.
- A storm starts when v first exceeds 11.18 m/s and ends after 3 game hours at or below it. Its ID is its start instant in whole seconds. Keep its peak v.
- Hours skipped by a wait or by sleep are not searched. After a skip, read the clock again and end a storm whose 3 hours have passed.

Each of the three leaders on an oval, Chanticleer or Capital tree makes one draw per storm.

    g = clamp((v − 11.18) / 13.82, 0, 1)
    c = clamp((d − 10) / 20, 0, 1)
    P = 0.04 × w × c × g³
    draw = hash(ID, leader, stormID, "split")

w is 1 on the oval form, 0.5 on Chanticleer and Capital, and 0 on common pear. Keep the last text, because FNV-1a barely mixes its final byte. Without it, all 144 draws of the 48 mapped trees moved less than 0.05 between storm IDs one second apart. With it, 4.9 percent did.

A leader fails when its draw is below P. If several qualify, only the one with the lowest draw fails, so a tree loses at most one leader per storm. A tree never loses more than two, counting an old scar. The 0.04, weights and size range are chosen.

P for an oval tree of 30 cm, and expected split trees in both cities:

- 11.18 m/s, the threshold: P = 0, no trees.
- 14.45 m/s, a simulated July thunderstorm: P = 0.0005, 0.61 trees.
- 19.444 m/s, or 70 km/h: P = 0.0086, 9.88 trees.
- 25 m/s, the game limit: P = 0.04, 45.4 trees.

The tree counts add 1 − (1 − P)³ over all trees and ignore old scars, which lower them slightly. At 25 m/s they are 8.96 in Waterloo and 32.05 oval, 4.22 Chanticleer and 0.15 Capital in Kitchener.

**Where the leader goes.** It turns outwards about its torn base, along its own bearing, and stays attached by a strip of wood.

- **Down.** The tip comes to rest 0.10 m above the ground. The angle from vertical is acos(−(h − 0.1)/L), and the reach is L times its sine. Allow this only when a strip 1.6 m wide, from the edge of the tree's own collision circle to the reach plus 0.5 m, is all lawn or soil and is clear. Test points every 0.25 m. A point is soft when `lawnAt` in `src/grass.ts` is true, or when there is no lawn and `terrain.surface` gives code 2 or 7. Reject it if `Physics.blocked` finds a wall, another trunk or a parked vehicle, if `Physics.wet` is true, or if `Physics.roof` is below the leader's height. `lawnAt` and `blocked` both see this tree's own circle, so points inside that circle plus 0.18 m are skipped. Fold the piece's own limbs inside the strip.
- **Leaning.** Otherwise the leader stops at 45 degrees from vertical, held in the crown and by its torn base. It has no collision. If a wall is within its reach at that angle, the leader does not fail, and the save lists it as lapsed.

**Timeline.** The times are chosen.

1. At 0 s the crack plays at the fork, and the leader sags 8 degrees by 0.40 s. It is still attached.
2. At 0.40 s the framework's `updateTree` removes the leader. The pale tear, #cdb48a, appears on the stem and the piece in the same frame, and `onSplit` fires.
3. The piece swings from its sagged angle to its rest angle. With τ from 0 to 1 the turned share is τ². The swing takes 1.10 s down or 0.70 s leaning.
4. A piece going down lands at 1.50 s with a thud, then settles for 0.30 s. Its collision turns on at 1.80 s. A leaning piece stops at 1.10 s without a thud.

A piece that would come down waits while a person, animal or moving vehicle is within 1 m of the strip, and lapses when the storm ends. The shared storm module holds the occupancy readers that silver maple specifies as `registerOccupancy(owner, reader)`. Its first readers are the player, `crowd.selected` and `traffic.visible`. Animals join when an item supplies a reader. Residents and traffic do not test the outdoor collision grid, so a landed piece does not stop them. If someone enters during the swing, the piece passes without contact and its collision stays off until the space is clear. At most four pieces move at once, and later ones wait in ID order.

**Afterwards.** A landed piece is a fixed solid that stops the player and the camera. Its leaves follow the tree's season for 48 game hours. Then it is removed while nobody is within 30 m or looking at it, and the tear is cut back clean. The wound fades from #cdb48a to #8f877b over 365 days.

## States and edge cases

**Seasons are computed, never accumulated.** The states are phenology's own `state` names: dormant, expanding, full, turning and shedding. A jump, sleep, reload or fast travel sets the right state in one frame.

**Split states.** A leader is whole, sagging, swinging, resting or gone. One stopped before 0.40 s is whole after a restart, and the same draw decides it again. One stopped later resumes at rest.

**Unloaded areas.** When a page loads, evaluate its trees against the five saved storms. Splits less than 48 hours old appear at rest, with no sound. Older ones show only the wound.

**Large diameters.** Kitchener lists a common pear of 114 cm at 1133 Doon Village Road, `k-fea8c7ae-f776-4555-ac2b-187748923cb5`. Draw the recorded stem with the 90 cm crown, and list the record in `coverage`. A value above 120 cm is kept as a raw value, listed, and drawn by rule 3.

**Contradictory records.** Two Waterloo maples, one Acer platanoides (10112271) and one Acer campestre, have pear common names, and five Pyrus calleryana rows are called "Alder, speckled". City-tree-inventory decides them. Draw this item's art only when it resolves them to a pear.

**Tight sites.** The framework's fitted crown limits win over this item's curve. Keep the stem.

**Pruning and removal.** Use the framework's cut, repair and removal rules. A leader that has been cut cannot split. A dead standing tree shows bark and bare wood only and makes no storm draw.

**Changed inventory.** A new diameter keeps the ID and saved splits. A removed tree loses them.

**Loading failure.** An error that escapes `setup` stops every feature and the map, because `src/main.ts` waits for the host in `src/things/feature-modules/index.ts`. An error that escapes `update` releases this item and everything that requires it until the next restart. So load and check this item's files inside `setup`, before registering, and catch each error there and in `update`. Start all loads together. Allow each file 15 seconds, a chosen limit, then treat it as failed. A failed file can delay the whole start that long.

- If a form's mesh fails, register that form with the framework's upright template and this item's sizes and colours. That template has no named leaders, so the form makes no storm draw and shows no scar. Report the form once with `console.error` and try again on the next page load.
- If the texture set fails, use the framework's leaf and bark cells with this item's colours.
- If `register` refuses the fruit records, catch the error, use the fruit dates above with no shift and report once.
- If a sound is missing or refused, the split goes on in silence.
- If a call to `plant` throws while the game runs, use the table dates with no shift and report once.

**Stop, restart and late results.** The host starts and stops all features together. Register every disposer with `ctx.onCleanup`, including sounds, colliders and occupancy readers. Pass `ctx.signal` to every load and release any result that arrives after it aborts.

**Saving.** Save version 1 through `ctx.saved` and `ctx.checkpoint`. It holds the current storm and the last four, each with its ID and peak speed, the leaders that lapsed in them, and each split as tree ID, leader, instant, outcome and storm ID. Common pears never split, so with two splits per tree there are at most 2 × (2,433 − 144) = 4,578 split entries. The size of such a save has not been measured. Call `ctx.checkpoint` at 0.40 s, once the host is ready, because it saves nothing before that. If `accepts` refuses a damaged or newer record, the host keeps its bytes and refuses later writes. This item then starts with no splits, and new ones last only until the page closes. The framework saves nothing, so pass saved removals to it before a tree is first published. Everything else follows from the ID, record and date.

## Interfaces

Put TypeScript in `src/things/tree-ornamental-pear/`, with `profile.ts` for tables, `season.ts` for the yearly rules, `split.ts` for storm draws and pieces, `index.ts` for the service and `thing.ts` for the entry. The Blender recipe, checks and census go in `tools/things/tree-ornamental-pear/`, and exports in `public/assets/things/tree-ornamental-pear/`.

### What it uses

List `feature-modules`, `game-clock`, `environment-state`, `wind-field`, `audio-system`, `save-state`, `seasonal-phenology`, `tree-framework`, `city-tree-inventory`, `asset-pipeline`, `material-library` and `capture-harness` in the item's `requires`. `ctx.get` refuses a service that is not listed.

- **[tree-framework](tree-framework.md), not built.** Its spec promises `registerSpecies`, `stageTree`, `updateTree` with named removed subtrees and a change receipt, `setSeason`, `tree`, `within`, `sockets`, `raycast` and `walk.treeQA`. Both `updateTree(id, revision, patch)` and `setSeason(id, revision, channels)` refuse a revision equal to or older than the last one. Read `tree(id)` just before each `updateTree` and pass the next number up. Keep this item's own rising number for each tree for `setSeason`, because the framework counts those by owner.
- **[city-tree-inventory](city-tree-inventory.md), not built.** Its spec promises `standing(rect, signal)`, whose handles must be released, and `resolveSpecies`, with stable IDs `w-<ASSET_ID>` and `k-<GLOBALID_1>` and the confidence of each dimension. `byMunicipalId` is offline only, so use it in the census and never in the game.
- **[seasonal-phenology](seasonal-phenology.md), built.** Subscribing makes no first call, so read `current()` once before it.
- **environment-state and wind-field, built.** Read the storm speed whenever the environment publishes a new revision.
- **audio-system, built.** `register(owner, key, source)` starts the load and returns a handle with `ready`, `start`, `move` and `dispose`. `start` returns false for a one-shot sound that has not loaded, before the player has unlocked sound, or while the page is away. So register the crack and thud when a storm starts. Share both with silver maple.
- **asset-pipeline and material-library, built.** Use `readAsset` and `loadLevel(asset, variant, level, signal)`, with the recipe budget `section`. It allows 32,000, 8,000 and 2,000 triangles and 2,048 pixel textures. The `prop` budget stops at 8,000 triangles and 1,024 pixels, so this tree would be refused there. Use `registerFinish(id, 'vegetation', overrides)`, which returns a disposer and throws for an ID already in use.

Three needs go beyond the framework spec. The hackberry and Norway maple specs share them, so build each once.

1. **Species size rule, milestone 1.** An optional `infer(record)` function in the species profile, which the inventory calls before it stages a tree. It may replace a general estimate and may reject a supplied diameter above 120 cm. It never changes any other supplied or reviewed value. This item requires the inventory, so the host sets the inventory up first and trees may already be staged. The inventory must therefore stage pears again when a profile with `infer` is registered or removed.
2. **Spring tint, milestone 3.** A per-tree linear multiplier named `leafTint`, equal to the opening mix divided by the summer colour. It is 1 from 4 June until 1 January, so it never touches autumn.
3. **Small spray cards, milestone 3.** A per-tree `spray` channel with counts, one size and one colour for flowers, fruit and buds.

### What it provides

`ctx.get('tree-ornamental-pear')` returns:

- `form(id)`: form, recorded name, raw and drawn diameter, and the evidence for each.
- `state(id, instant?)`: G, K, D, r, s, leaf sprays, flower cards, fruit sprays, mean leaf and fruit colour, scar and split leaders.
- `sizeFor(form, d)`: height, crown radius and crown base from the curves.
- `splitRisk(id, leader, load)`: c, w, g and P for a wind in m/s or a radial ice thickness in mm. Changes nothing.
- `split(id, leader, cause)`: starts a split and returns down, leaning or lapsed.
- `claimSplits(owner)`: stops this item's own storm draws and returns a release function. Only one owner may hold it.
- `onSplit(listener)`: tree ID, leader, instant, outcome, fork height, mass, rest pose and storm ID, once per split at 0.40 s.
- `clear(id, leader)`: removes a resting piece and reports whether it existed.
- `fruitFall(id, from, through)`: fruit sprays shed between two instants, including January and February.
- `coverage()`: counts by city, form, size rule, scar and unresolved record.

With ice, g is the larger of the wind value and clamp(ice/25, 0, 1), as on silver maple. An unknown ID, form or leader throws a `RangeError`. The service also holds `ready`, a promise that resolves once the loaded trees are bound. Do not wait for it inside `setup`, because that could hold up the start that binds the trees.

These users have no code today, and no check here depends on them.

- **windstorm-damage** and **ice-storm-glaze**: `claimSplits` and `splitRisk`. **Destructible-vegetation**: `split`.
- **damage-repair-crews** and **job-arborist**: `clear`. **Fallen-branches-and-tree-litter**: `onSplit`.
- **fall-colour**: 288 ordered sprays.
- **spring-bloom-sequence** checks its petals at row 2670, `w-10352337`, with a fallback crown radius of 2.458 m, and must repeat its formula with the 2.0419 m published here.
- **fallen-leaves** and **airborne-seeds-and-petals**: `fruitFall`. **Winter-trees**: small cards and limb geometry.
- **young-planted-trees**: `sizeFor`. **Private-and-woodlot-trees**: the same species keys.

### Existing code

Add one line to `src/main.ts`: a `pearQA` getter in the `walk` object, beside `phenologyQA`. Export the function it calls from `thing.ts`, reading a `WeakMap` keyed by the city as phenology does. The framework replaces the old tree meshes and random orange crowns.

### Test control

Extend loopback QA with `walk.pearQA`. A page reload or feature restart clears its overrides, except that `fail` and `hold` survive a restart. A restart also clears the clock pin, the environment fixture and the phenology departures, so set them again.

- `form(id, key, d)` replaces one tree at the same root, with no legacy height or fit. `restore(id)` undoes it.
- `fruit(id, value)` and `scar(id, leader)` force those draws. Leader 0 means no scar.
- `storm(stormID, peak)` opens a storm at that peak speed, runs the real draws for loaded trees and saves it like a real one. It returns a function that ends the storm. While it is open, waiting pieces keep waiting and wind-field is not read. It resolves the sounds' `ready` promises before 0 s.
- `riskDraws(id, leader, stormID)` returns the draw without a storm.
- `split(id, leader)` starts one split at once with the real outcome rules. `block(id, value)` makes the strip count as blocked.
- `body(x, z)` places a stand-in body for the occupancy rule and returns a function that removes it.
- `fail(stage)` makes the next `mesh`, `texture` or `sound` load fail, or the next `calendar` registration throw. `hold(stage)` pauses the next load and returns a function that releases it. `fail` throws inside this item's loader and sends no bad request, because the harness ends a run on a failed request or a status of 400 or more. `hold` waits outside `fetch`, because the harness waits for every open `fetch`. Under the harness the 15 second limit passes only as `__take.advance` moves time.
- `enable(on)` disposes or renews the species registration without a restart.
- `observe(id)` returns `form` and `state` plus the size before the site fit, ring radius, bark values at 1.3 m, leader bearings, angles and lengths, piece state, submitted level and triangles.
- `census()` returns `coverage`.

Register the capture adapter with `registerCapture('tree-ornamental-pear', adapter)`. Its `prepare` takes lists of the same `form`, `fruit` and `scar` settings, `ready('ready')` returns the service's promise, `observe` returns the staged trees and `dispose` undoes every override. An unknown setting, stage or ID throws.

A harness case accepts only keys, look, wheel, mouse and touch as input. It cannot call `walk.pearQA` at a given second, stop the features or reload the page. So milestone 1 also delivers `tools/things/tree-ornamental-pear/probe.mjs`, written like the tree framework's probe on the harness's `prime`, `settle`, `boundary` and `draw`. It makes the timed calls, stops, restarts and reloads in the checks, and sets reduced motion, which the harness does not do. Each later milestone adds its own controls: milestone 3 `fruit`, `fail('calendar')` and the seasonal part of `observe`, and milestone 4 `scar`, `storm`, `riskDraws`, `split`, `block`, `body` and `fail('sound')`.

## Coverage

These counts come from the two services as queried on 24 December 2026.

- **Waterloo, 1,003.** All oval: 877 Pyrus var and 126 Pyrus calleryana. The two maple rows are not counted. Size rule 1 covers 183, rule 2 29 and rule 3 791.
- **Kitchener, 1,430.** 1,008 oval (804 Callery with no cultivar and 204 Redspire), 259 Chanticleer, 19 Capital and 144 common. Size rule 1 covers 1,217, rule 2 none and rule 3 213.
- **Both, 2,433.** 2,011 oval, 259 Chanticleer, 19 Capital and 144 common.

The largest groups are Laurelwood Drive (39) and Zeller Drive (48).

Expect 17 old scars: 2 in Waterloo, and 14 oval and 1 Chanticleer in Kitchener. The inventory decides whether any pear listed as stumped or to be removed still stands.

In the present world 48 Waterloo rows share a root with a tree already on the map, all of them oval, 19 with a diameter. 122 Existing rows fall inside the 3,584 m square of the ground-cover map, so the inventory could place up to 74 more where walkable ground exists. No Kitchener tree is inside yet, so the other three forms can be shown only with the `form` test control.

Milestone 1 adds `node tools/things/tree-ornamental-pear/census.mjs OUT`. It reads the inventory's pinned releases, which the inventory item must build first, and prints these counts, the size rule used by each row and every unresolved record. If the city data has changed, explain each difference by ID.

## Art direction

**Outline.** At 14 cm an oval pear is 4.3/6.8 = 0.63 as wide as it is tall, Chanticleer 0.45, Capital 0.33 and a common pear 0.70. The four must be recognisable as black silhouettes.

**Surfaces.** Register bark and leaves as overrides of the material library's `vegetation` recipe. Use roughness 0.70 for young bark, 0.85 for mature bark, 0.90 for torn wood and 0.55 for fruit. Use zero metalness.

**Textures.** Use two 2,048 square maps, one for colour value with alpha and one for normal with a height mask. In BC7 or ASTC 4×4 with full mips they use 2 × 5.592432 = 11.184864 MB. In uncompressed RGBA8 they use 44.739240 MB. Divide each into sixteen 512 pixel cells with 504 usable pixels, all used: two leaf patches, one flower card, three fruit (green and brown Callery, common pear), two bud and twig, five bark (Callery smooth, ridged and blocky, common smooth and scaled), two torn wood (fresh and weathered) and one bark seam. The two flower kinds share a card. A 0.40 m leaf patch gives 0.79 mm per pixel.

**Variants.** Export four forms in A and B at three levels, 4 × 2 × 3 = 24 level files. Colour, bark stage, fruit and wounds are values on each tree. A split piece is one more instance with only that leader visible, so it adds no draw.

**Triangles per instance per pass.** At L0 the wood is stem 160, foot 144, three leaders 144, twelve limbs 432, 36 laterals 576 and 72 shoots 864.

- L0: wood 2,320, leaf sprays 288 × 16 = 4,608, small cards 288 × 4 = 1,152 and torn faces 96, or 8,176 in all.
- L1: wood 600, leaf sprays 72 × 16 = 1,152, small cards 72 × 4 = 288 and torn faces 8, or 2,048 in all.

No model has been exported, so these counts are a design. The framework spec's ceilings are 8,192, 2,048 and 8. The common form has no leaders and uses those 144 triangles for spurs. L2 is four crossed planes with depth, 8 triangles, or the framework's impostor. It must show a missing leader. The most draws are 8 variants × 3 levels × 2 surfaces = 48 per pass. The 4 MB limit for mesh buffers is chosen, so measure the first export and correct it if needed.

**Worst case.** All 48 bound trees at L0 draw 392,448 triangles in one pass.

**Reference.** Render the tree beside the approved Arts Quad bench. If it is absent, use `campus-bench.glb` and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Grow the Callery pears on Central Street",
    "goal": "Export the oval variants with heavy steep leaders, bark seams and glossy wavy leaves, register the species with the finished tree framework, add the size rule hook and growth curve, handle failed files, and show the mapped street trees with collision and test controls in the running game. Until milestone 2 the other forms use the framework's upright shape."
  },
  {
    "title": "Add Chanticleer, Capital and common pear",
    "goal": "Export the two narrow Callery forms and the wider common pear with its scaled bark and single trunk, bind every recorded cultivar name to its form, and show all four from sapling to full size with the correct outline and fallback."
  },
  {
    "title": "Carry the pears through the year",
    "goal": "Register the fruit calendars and drive opening leaves, white May blossom, two kinds of fruit, late wine-red autumn colour, leaf drop and winter fruit, including jumps, new year, failure and restart."
  },
  {
    "title": "Split heavy leaders in severe storms",
    "goal": "Decide splits from fixed storm draws, swing the leader down onto open ground or leave it leaning, with sound, collision and saving, show old scars, clear pieces after two days and publish the hooks for the damage items."
  },
  {
    "title": "Cover both cities at every distance",
    "goal": "Bind every standing record in both inventories, deliver the reduced levels and flight view with matching images for whole and split trees, and prove the counts, streaming and cost."
  }
]
```

## Acceptance checks

None of these checks has been run, and none can be before tree-framework, city-tree-inventory and this item's own milestone are built. Numbers, positions and framing were computed from the rules, map files and present code. Nobody has looked at the views.

### Shared setup

Use the tree framework's capture setup: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, seed 17, empty storage, an idle player, no held keys and reduced motion on. Start from the harness's `quad` case and replace its `pose`, `when`, `sky`, `cameras` and `fixtures`. Unless a check says otherwise, use `when` 2026-07-16T13:00:00-04:00, sky Clear and these fixtures: `game-clock` with `instant` as the same moment in milliseconds, a number (here 1784221200000), `environment-state` with `global: {sky, wind: [0,0]}`, and `seasonal-phenology` with `march: 0, september: 0`, which removes the annual shift. Add `environment-state/published`, `tree-framework/ready` and `tree-ornamental-pear/ready` to the `wait` list. Plain captures run as harness cases. Every check with a timed call, stop, restart or reload runs through `probe.mjs` with the same settings. After each change wait for the next publication and one draw. Times are seconds after that. Compare surface colours before lighting, within 3 sRGB codes per channel. Sizes read from `observe` are before the site fit and must agree within 0.001 m.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Yaw 0 faces north. Fixed cameras have a 56 degree vertical field and never follow the player.

- **Central.** The player stands on paving north of Central Street at (1242.5, −22), ground 1.933, yaw −2.9321 facing south-south-east to row 669, pitch 0.12.
- **Central Wide.** The camera is at (1245, 12, −42), yaw 3.1416, pitch 0.15. Rows 715, 669, 2479 and 216 are in frame. Rows 795 and 37 are outside it.
- **Trunk.** The camera is at (1243.72, 3.643, −11.56), yaw −1.5708, pitch 0. It is 1 m from the axis of row 669 and 0.9 m above that tree's ground of 2.743.
- **Fork.** The same camera at height 4.45, pitch 0, level with the forks.
- **Lawn.** The player stands on grass at (670.47, 535.65), ground −3.928, yaw 0.7854 facing north-west to row 1491, pitch 0.12.
- **Lawn Wide.** The camera is at (667.31, 8, 540.56), yaw 0.4520, pitch 0.628. It looks north-west over row 1817 to row 1491 and the ground where its leader lands.
- **Scar.** The player stands on grass at (−669.99, 1177.32), ground 8.312, yaw −0.7854 facing north-east to row 171, pitch 0.12.

From Central the following camera is about 15.5 m from row 669, whose top is about 4 degrees inside the picture. Rows 2479 and 216 are also in frame, with 216 partly hidden, and 715 is outside it. No mapped tree or building crosses the lines to row 669 from Central, Trunk or Central Wide, or to row 1491 from Lawn Wide. From Lawn, row 1817 may cover one edge of row 1491. These sight lines used simple egg-shaped crowns, so the builder must look at each view first and record any camera that has to move.

Each row below gives its ID, position, height, d, crown radius and crown base.

- 715: w-10106715, (1231.59, −14.15), 6.37, 17, 2.2482, 1.5853
- 669: w-10106761, (1244.72, −11.56), 6.09, 18, 2.2166, 1.4867
- 2479: w-10314450, (1254.57, −9.86), 7.30, 18, 2.6570, 1.7821
- 216: w-10106763, (1261.70, −8.67), 5.36, 15, 1.7639, 1.3890
- 1491: w-10305321, (662.69, 527.87), 5.84, 17, 2.0612, 1.4534
- 171: w-10120234, (−660.80, 1168.13), 8.55, 23.306 inferred, 3.5278, 1.9028

Rows 795 (`w-10106713`) and 37 (`w-10107821`) complete the Central Street row.

### Checks

1. **Milestone 1, player view.** At Central capture the player view, Trunk and Fork at 0 s. Row 669 reports the oval form, marked inferred, a supplied d of 18 cm and a ring radius of 0.090 m. Its curve height is 6.8 + 1.7 × 4/9 = 7.5556 m, so its scale is 6.09/7.5556 = 0.8060. Its crown radius and base match the list. Its first leader has bearing 88.6 degrees, fork height 1.4867 m, angle 22 degrees and length 3.6827 m, and the others have bearings 226.1 and 3.6 degrees. Trunk shows brown bark with horizontal lenticels and shallow first ridges, reporting ridges = 8/25 = 0.32. Fork shows heavy stems with dark seams. The leaf colour is #4f6b35, with small bright points and no sheet of glare. No leaf card has a visible edge.

2. **Milestone 1, wide view and growth.** Capture Central Wide at 0 s. The four rows stand beside the road as separate dark eggs. At 1, 2, 3, 4 and 5 s call `walk.pearQA.form` on `w-10106761` with `redspire` and 3, 7, 14, 23 and 46 cm, capturing Trunk and Central Wide each time. Expect heights 3.0, 4.3, 6.8, 8.5 and 12.2 m, radii 0.50, 1.00, 2.15, 3.50 and 5.70 m, and ridges 0, 0, 0.16, 0.52 and 1. Blades stay 0.065 by 0.050 m each time. In the exported model at 14 cm, a side projection shows 5 to 15 percent sky. At 6 s restore the tree and expect the image from 0 s.

3. **Milestone 1, edge case.** Pass records straight to the profile's `infer` function. `w-10120234` has no diameter and a height of 8.55 m, and gives 23 + 11 × 0.05/1.8 = 23.306 cm. A copy of `w-10106761` with its diameter and height removed draws 7.39 cm. A supplied 114 cm stays 114 cm and is listed. A supplied 130 cm is rejected, listed and drawn by rule 3. Then test the live collider of row 669. The present rule gives 0.346 × 6.09 × 0.1 × 0.669 = 0.14097 m. With a 0.05 m probe 1 m above ground on the east side, expect contact at 0.18997 m and clearance at 0.19197 m from the axis. At Central call `fail('mesh')`, then `walk.things.stop()` and `walk.things.restart()`, and wait for `ready`. The restart must succeed with every other feature running, the pears on the framework's upright template at this item's sizes, and one report. Reload the page and expect the real trees.

4. **Milestone 2, player view.** At Central set row 669 at 14 cm to `chanticleer`, `capital`, `common-pear` and `redspire` at 1, 2, 3 and 4 s, capturing the player view and Trunk. The heights are 6.8, 6.8, 6.3 and 6.8 m and the radii 1.5300, 1.1333, 2.20 and 2.15 m. The Callery forms show steep heavy leaders at 14, 9 and 22 degrees. The common pear shows one trunk with single limbs, leaves of #56733a and blocks = 2/25 = 0.08. At 46 cm its whole trunk has small rectangular scales.

5. **Milestone 2, wide view.** From Central Wide set rows 715, 669, 2479 and 216 to `redspire`, `chanticleer`, `capital` and `common-pear`, all at 14, then 23, then 46 cm, at 1, 2 and 3 s. At 46 cm the heights are 12.2, 12.192, 10.668 and 12.0 m and the radii 5.70, 2.7432, 1.7780 and 4.90 m. Hide the leaves with the framework's mask, then draw the crowns in solid black. The four forms can be told apart at 23 and 46 cm.

6. **Milestone 2, edge case.** Pass every distinct Latin, common and cultivar name for the 2,433 rows and the two maple rows to the inventory's resolver, then to this item's table. Every row gets one form. "Chantilcleer" gives Chanticleer, Pyrus var gives oval marked inferred, and the two maple rows follow the inventory's decision. An invented cultivar gives oval and one unresolved entry. `sizeFor` at 90 cm gives 13.5 m oval, 12.192 m Chanticleer, 10.668 m Capital and 15.0 m common. At 114 cm the common pear keeps a stem ring of 0.570 m under the 15.0 m crown. Capture the player view and Central Wide with row 669 as that 114 cm tree, and expect no gap at the foot and no limb through a wall.

7. **Milestone 3, player view through the year.** At Central set row 715 to `redspire` at 23 cm and row 669 to `redspire` at 14 cm, both with fruit forced on, in the `tree-ornamental-pear` fixture. Use a separate case at 12:00 on each date and capture the player view, Fork and Central Wide. If fall-colour or spring-bloom-sequence is built, its values decide colour, cover and flowers.

   Expect on row 669 in 2026:

   - 16 January: no leaves, floor(9.6 × 43/58) = 7 brown fruit sprays, woolly buds
   - 9 May: G = 0.35, 100 leaf sprays, colour #91a259, 288 flower cards
   - 14 May: G = 0.475, 136 leaf sprays, 82 flower cards
   - 16 July: 288 leaf sprays, 48 green fruit sprays at 61/91 = 0.670 of full size
   - 15 October: 288 leaf sprays, still #4f6b35
   - 24 October: K = 0.5294, leaves #7b5838
   - 1 November: K = 1, 288 leaf sprays, wine-red #903730
   - 12 November: D = 0.4783, 150 leaf sprays
   - 24 November: no leaves, 38 fruit sprays of #7a5c3a
   - 20 December: no leaves, 9 fruit sprays

8. **Milestone 3, wide view.** Use new cases without the `tree-ornamental-pear` fixture. From Central Wide capture 9 May, 16 July, 15 October, 1 November and 24 November at 12:00. The row is white, green, green, wine-red and bare. Of its six trees only 715 (hash 0.250251) and 216 (0.249783) bear fruit. Rows 795 (0.557054), 669 (0.749689), 2479 (0.859568) and 37 (0.736208) do not. Then set row 669 to `common-pear` at 23 cm with fruit on. On 9 May its flowers are 30 mm wide with pink buds. On 31 August expect r = 11/21 = 0.524, 60 pears of #a6a350, on 10 September 60 of #b7a552, on 20 September 36 and on 5 October none.

9. **Milestone 3, edge case.** At Central set row 669 to `redspire` at 23 cm with fruit on, and move between dates with `walk.clockQA.pin(t, 'Clear')`, where t is the instant in milliseconds. Call `walk.phenologyQA.setDepartures(0, 2)`, which shifts autumn by +4 days. At noon on 1 November K = 13/17 = 0.765, and at noon on 24 December s = 1. With (0, −2) expect r = 1 at noon on 11 November. With (0, 0), jump from 31 December 2026 at 23:59 to 1 January 2027 at 00:01 and expect 9 brown, full-size fruit sprays on both sides and no leaves. At noon on 28 February 2027 expect none. The sum of `fruitFall` from 1 October 2026 to that instant is 48 sprays. Then call `hold('texture')`, `walk.things.stop()` and `walk.things.restart()`. While that start waits, call `walk.things.stop()` again, which rejects it with an `AbortError`. Release the held load, restart and wait for `ready`. Expect one set of trees, one collider each, two registered fruit records and no late change. Finally call `fail('calendar')`, stop and restart, set row 669 as before and pin 15 November at 12:00. Expect r = 1 from the table dates and one report. Capture the player view and Central Wide after each part.

10. **Milestone 4, player view.** At Lawn, with sound enabled and both sounds loaded, call `storm('test-59', 25)` and keep it open until the end. Read the crack and thud from the audio system's `observe`. Row 1491 has c = 0.35 and P = 0.04 × 0.35 = 0.014. Its leader-1 draw is 0.003778, so that leader fails. No other bound tree has a draw below its P. The fork is 1.4534 m high, the leader is 3.5093 m long and its bearing is 230.8 degrees, to the player's left. The strip is all lawn, so the outcome is down, at acos(−1.3534/3.5093) = 112.68 degrees with a reach of 3.238 m. Record the player view and Lawn Wide from 0 to 2.5 s. Expect the crack at 0 s, 30 degrees at 0.40 s with one `onSplit` event, 30 + 82.68 × 0.25 = 50.67 degrees at 0.95 s, contact and thud at 1.50 s and collision on at 1.80 s, each within one simulation step. The tree keeps 216 sprays and a pale wound. The leader lies on grass with 72 sprays, clear of the walk, and its torn end meets the stem.

11. **Milestone 4, wide view and leaning.** From Lawn Wide capture the scene of check 10 at 0, 0.95 and 3 s. In a new case at Central call `block('w-10106761', true)` and then `split('w-10106761', 'leader-1')`. Paving only just touches its strip, so the check blocks it outright. It leans at 45 degrees with its tip 1.4867 + 3.6827 × 0.7071 = 4.091 m above ground. It stops at 1.10 s with no thud and no collision, and the player can walk past. Capture the player view, Fork and Central Wide. At Scar capture the player view and a fixed copy of it from 6 m higher. Row 171 has scar hash 0.023217 at 23.306 cm, so leader-1, at bearing 197.9 degrees, is missing. Its wound is grey and faces the camera, and it shows 216 sprays. Row 52 has scar hash 0.018812 but is only 11.62 cm, so it has no scar.

12. **Milestone 4, edge cases.** Each part starts at Lawn in a fresh page. With `storm('test-59', 19.444)` P is 0.00299 and nothing falls. At 11.18 P is 0. With `body` on the strip and the 25 m/s storm still open, the leader stays up for 5 s, and falls once the body is removed. In a second page end the storm while the body is there, and expect the leader whole and saved as lapsed. With `block('w-10305321', true)` it leans. A common pear never splits. For row 225, `w-10121538`, and storm `test-254` at 25 m/s, `riskDraws` gives leader-2 at 0.014513 and leader-3 at 0.008145, both below P = 0.01732, and only leader-3 is chosen. After check 10 reload the page. The piece is in the same place within 0.001 m and no sound plays. Skip 47 game hours with `walk.clockQA.live().skip({owner: 'pear-check', id: '1', reason: 'check', durationMs: 169200000})` and it is still there. A skip clears the clock pin and can come back `interrupted` by another feature, so compare `reached` with `requested` and repeat with a new `id` for the time left. Move the player 40 m away facing away, skip 2 more hours the same way, and it is gone while the wound remains. Stop and restart the features at 0.20 s of a split, and expect one split and one saved record. Hold `claimSplits` and repeat the storm, and expect no split. Stop, write a record that `accepts` refuses, and restart. Expect whole trees, unchanged stored bytes and no error. With `fail('sound')` the split goes on in silence. Capture the player view and Lawn Wide after each part.

13. **Milestone 4, risk over both cities.** Outside the game, take P from `splitRisk` for wind alone and add 1 − (1 − P)³ over every tree, ignoring scars. At 11.18, 14.45, 19.444 and 25 m/s the sums are 0, 0.61, 9.88 and 45.4, within 1 percent. For the 48 bound trees, P added over all 144 leaders at 25 m/s is 1.7893. Repeat the draws for storm IDs 1784221200 and 1784221201. No more than 10 percent of the 144 bound draws may stay within 0.05 of each other.

14. **Milestone 5, wide view and full coverage.** Run the census against the inventory's pinned releases. With the 24 December data expect 1,003 in Waterloo, 1,430 in Kitchener and 2,433 in all, with the forms, size rules and 17 scars listed under Coverage. In the present world expect 48 bound legacy rows, all oval, 19 supplied and 29 inferred by rule 2. Load every page in key order and in reverse, and expect the same ID set with no duplicate. Then return to Central Wide and expect the image from check 2 at 0 s. List Kitchener pages without walkable ground and check their records in a detached reader.

15. **Milestone 5, reduced against full detail.** From Central, Central Wide, Lawn Wide and the recorded travel flight from Central to Lawn, capture the automatic image and the forced full-detail image from the same frozen state. The trip is sqrt(572.03² + 557.65²) = 798.9 m, and the present flight formula in `src/aerial.ts` gives 370 + 0.16 × 798.9 = 497.8 m. For the flight alone, turn reduced motion off and restore the native timers that the harness replaced, as the framework's probe does. Repeat on 9 May, 16 July, 1 November and 16 January, with row 1491 whole and split and with row 669 in each of the four forms at 23 cm. Require identical coverage and alpha at every pixel and no more than 1 of 255 difference in any sRGB channel, including shadows. A split tree stays split. At least one pear must use L1 and at least one L2 in the flight, or the check fails. Reject any reduced level that misses the limit and keep the finer one.

16. **Milestone 5, performance.** At Central, 16 July, with the unchanged map trees, time the player render the way the framework's probe does: `walk.render` through a one-pixel `readPixels`, five warm draws skipped and the next 30 sorted. Use the `performance.now` saved before the harness replaces it. Alternate three runs after `enable(false)` and three after `enable(true)`, in the same build, and take the middle result of each set. The median (sample 15) and 95th percentile (sample 29) may each rise by at most 10 percent. Repeat at Lawn from 0 to 2.5 s of a split. Pears use at most 8,176, 2,048 and 8 triangles per instance at L0, L1 and L2, and at most 48 draws per pass. Compressed textures use at most 11.184864 MB and mesh buffers at most 4 MB. There are no WebGL errors.

## Out of scope

- **tree-framework**: wind sway, trunk collision, detail choice, cuts, flight drawing and removing the old meshes.
- **city-tree-inventory**: positions, status, contradictory names and new trees.
- **seasonal-phenology**: shared dates. Once built, **fall-colour** and **spring-bloom-sequence** own autumn colour and flowers.
- **windstorm-damage** and **ice-storm-glaze**: uprooted trees, blocked roads, injuries and property damage.
- **damage-repair-crews**, **job-arborist** and **fallen-branches-and-tree-litter**: crews, tools and small debris.
- **fallen-leaves** and **airborne-seeds-and-petals**: leaves and fruit after they fall. Picking and eating pears is excluded.
- **young-planted-trees**, **tree-stumps-and-removals**, **tree-pruning-and-utility-clearance** and **private-and-woodlot-trees**: stakes, stumps, wire cuts and garden pears.
