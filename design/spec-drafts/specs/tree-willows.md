# Willows

## Summary

This item gives the willows of Waterloo and Kitchener their shapes, bark, leaves, movement and seasons. It covers weeping willows that lean over lakes and ponds, big crack, black and white willows of the creeks and the Grand River, and shrubby willows of wet ground. The city inventories list 274 standing willows: 43 in Waterloo and 231 in Kitchener. Many are old and very thick. The tree framework draws and collides every tree, the inventory places the municipal ones, and this item supplies the profiles, the models, the lean toward water and the hanging shoots. A player should know a weeping willow from across a lake, and should see willows turn green before any other tree in spring.

## References

All pages and data were retrieved on 24 December 2026. Where only a search summary could be read, the entry says so.

- **City counts.** [Waterloo Street Tree Inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0) and [Kitchener Tree Inventory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0). All counts, diameters and locations under Coverage come from these rows.
- **Silver Lake and Laurel Creek.** The [Natural Heritage Overview](https://www.waterloo.ca/media/li2nbuz0/appendix-a3.pdf), Appendix A3 of the city's Silver Lake study, dated 20 February 2018. A band of trees 5 to 15 m wide on the sloped banks round Silver Lake is dominated by black and crack willow, over a shrub layer of willow, red-osier dogwood and buckthorn. A thicket swamp beside the boardwalk is mostly willow and dogwood. The north and northwest shore is mown grass with little cover, while the northeast and south sides have willow and dogwood shrubs. Its plant list includes white, weeping, black, peach-leaved, cottony and sandbar willow. Take the species, the band width and the side of the lake.
- **Weeping willow.** [Salix 'Chrysocoma'](https://en.wikipedia.org/wiki/Salix_%27Chrysocoma%27), revision of 28 April 2026, gives about 22 m, very slender golden young shoots, deeply fissured grey-brown bark, and catkins in April with the leaves. [Weeping willow](https://en.wikipedia.org/wiki/Weeping_willow), revision of 13 September 2026, gives 20–25 m, leaves of 4–16 by 0.5–2 cm and gold-yellow autumn colour. A search summary of nursery pages gives 12–15 m tall by 8–12 m wide in gardens.
- **Crack willow.** [Salix × fragilis](https://en.wikipedia.org/wiki/Salix_%C3%97_fragilis), revision of 17 November 2026: 10–20 m, trunk to 1 m, an irregular and often leaning crown, coarse dark grey-brown bark, leaves of 9–15 by 1.5–3 cm, catkins of 4–6 cm, and twigs that snap with an audible crack.
- **Black willow.** [Salix nigra](https://en.wikipedia.org/wiki/Salix_nigra), revision of 18 February 2026: 10–30 m, trunk 50–80 cm, dark brown to blackish bark, leaves of 5–15 by 0.5–2 cm, lemon-yellow autumn and downy seed.
- **White willow.** [Salix alba](https://en.wikipedia.org/wiki/Salix_alba), revision of 30 November 2026: 10–30 m, trunk to 1 m, an often leaning crown, and leaves of 5–10 by 0.5–1.5 cm that are silky white below.
- **Shrub willows.** [Pussy willow](https://en.wikipedia.org/wiki/Salix_discolor), revision of 20 January 2026: up to 6 m, leaves of 3–14 by 1–3.5 cm with pale backs, and catkins before the leaves. [Sandbar willow](https://en.wikipedia.org/wiki/Salix_interior), which opened the page for the close relative Salix exigua, revision of 31 August 2026: 4–7 m, spreading colonies, leaves of 4–12 by 0.2–1 cm, and catkins after the leaves.
- **Victoria Park.** A search summary of a [visitor photo page](https://www.tripadvisor.com/LocationPhotoDirectLink-g181747-d2310288-i132857494-Victoria_Park-Kitchener_Region_of_Waterloo_Ontario.html) describes large weeping willows leaning over Victoria Park Lake, whose shores are finished in concrete blocks. The photo itself was not seen. Take the lean toward the water.
- **Project rules.** [tree-framework](tree-framework.md), [city-tree-inventory](city-tree-inventory.md), [seasonal-phenology](seasonal-phenology.md), [winter-trees](winter-trees.md) and the finished sibling [tree-elms](tree-elms.md).

## Player experience

I walk toward Silver Lake in July. A weeping willow stands on the bank and leans out over the water. Its limbs arch up and over, and from their ends long green shoots hang almost straight down. When the wind rises the whole curtain swings to one side, and after a gust it swings back slowly. I walk through the curtain and stand inside, beside a thick grey trunk with deep ridges.

By the creek the willows are different. They are tall, uneven and rough, with dark bark, a low fork and a broken stub or two. A white willow flashes silver when the wind turns its leaves. In wet ground I pass a thicket of thin stems that rise straight out of the mud.

In the middle of April the park is still bare. The willows are already hazy with yellow-green. In November, when most trees have dropped their leaves, the weeping willow still holds some gold ones. In January its bare yellow shoots hang like strings.

It fails if the weeping willow looks like a round tree with drooping edges, if the shoots stay stiff in wind, if they pass through the boardwalk, if every willow weeps, or if a shrub looks like a tiny tree on one trunk.

There are no new controls, prompts, scores or sounds.

## Behaviour and numbers

Lengths are in metres, diameters at breast height (d) in centimetres, and north is negative z. "Hash" means the framework's unsigned material hash of the permanent tree ID and a literal, divided by 4,294,967,296, which gives u from 0 up to but not including 1. Values without a named source are chosen, and the reason follows the table or rule.

### Which profile a tree gets

| Profile | City name it matches | Rows today |
|---|---|---|
| `weeping` | Kitchener "Salix species weeping", Weeping Willow | 83 |
| `crack` | Salix fragilis, Crack Willow | 4 |
| `black` | Salix nigra, Black Willow | 3 |
| `unnamed` | Waterloo "Salix var", Willow, var; Kitchener "Salix species", Willow | 184 |
| `white` | Salix alba, White Willow | 0 |
| `thicket` | Salix discolor, Salix eriocephala | 0 |
| `sandbar` | Salix interior, Salix exigua | 0 |

The inventory owner decides the final spelling of each species key. Use its spelling as the alias, and match a weeping row by its full Latin and common names or by the inventory's `habit`, never by finding "weeping" inside a longer name. Weeping forms of other trees are not willows.

A plain "Willow" row does not say which willow it is. Kitchener lists weeping willows separately, so its 141 plain rows are probably not weeping. Waterloo has one name for all 43. Do not guess. Every plain row uses the `unnamed` profile, an upright willow between crack and white, and `willow(id)` reports `inferred: true`. If a later survey names a tree, the inventory changes its key and this item follows.

No city row names a white or shrubby willow. Those profiles are for the items that place wild trees, listed under Interfaces.

### Size

Each cell gives height / crown radius / crown base. The framework interpolates each dimension between columns.

| Profile | d = 3 | d = 10 | d = 25 | d = 45 | d = 90 |
|---|---|---|---|---|---|
| Weeping | 2.8 / 0.8 / 1.4 | 5.6 / 2.2 / 1.8 | 9.5 / 4.3 / 2.4 | 13.5 / 6.3 / 3.2 | 18.5 / 8.5 / 4.2 |
| Unnamed | 3.1 / 0.7 / 1.4 | 6.3 / 1.8 / 1.7 | 11.0 / 3.8 / 2.2 | 15.5 / 5.8 / 2.9 | 20.5 / 8.5 / 3.8 |
| Crack | 3.2 / 0.7 / 1.4 | 6.4 / 1.9 / 1.7 | 11.5 / 4.0 / 2.2 | 16.0 / 6.2 / 2.8 | 20.0 / 9.0 / 3.6 |
| Black | 3.0 / 0.7 / 1.4 | 6.2 / 1.8 / 1.7 | 11.0 / 3.6 / 2.3 | 16.0 / 5.6 / 3.1 | 22.0 / 8.0 / 4.2 |
| White | 3.4 / 0.6 / 1.5 | 7.0 / 1.7 / 1.9 | 13.0 / 3.5 / 2.6 | 18.5 / 5.5 / 3.6 | 25.0 / 8.5 / 4.8 |
| Thicket | 2.0 / 0.9 / 0.10 | 4.0 / 1.8 / 0.15 | 5.5 / 2.6 / 0.20 | 6.0 / 3.0 / 0.20 | 6.0 / 3.0 / 0.20 |
| Sandbar | 2.0 / 0.5 / 0.10 | 4.0 / 0.9 / 0.15 | 5.5 / 1.3 / 0.20 | 6.0 / 1.5 / 0.20 | 6.0 / 1.5 / 0.20 |

The mature columns lie inside the published ranges, and the younger ones are chosen to join them smoothly. The two shrubs stop growing at 6 m, the published limit for pussy willow and inside the range for sandbar willow. For a shrub, d is the square root of the sum of its squared stem diameters, as the framework defines for trees that split below the measuring ring.

At d = 5 a weeping willow is 2.8 + (2/7) × 2.8 = 3.6 m tall, with a radius of 0.8 + (2/7) × 1.4 = 1.2 m.

**Very thick trees.** Of the 220 Kitchener willows with a diameter, 46 are over 90 cm, and so are 4 in Waterloo. The largest is 180 cm. The framework uses the 90 cm column for the crown and the recorded diameter for the trunk. A 180 cm willow therefore has a trunk 0.9 m in radius under a crown no larger than that of a 90 cm tree. This is right for old willows, which keep thickening after their crowns break up.

**Legacy trees.** A tree already on the map keeps its height, which scales the crown base, and its crown stays inside its old ellipse. Its drawn trunk and foot must also stay inside its existing collision circle, so limit the flare first and then the drawn radius. The recorded diameter stays in the data.

- Row 1342 in Waterloo Park is Waterloo 10304364, with d = 102 and a kept height of 16.16 m. The table gives 20.5, 8.5 and 3.8 m, so the crown base is 3.8 × 16.16/20.5 = 2.9955 m. The crown radius of 8.5 m is inside the ellipse radius of 11.814 m. The recorded radius is 0.51 m but the old circle is only 0.326 × 16.16 × 0.0897 = 0.4726 m. The trunk is drawn at 0.4726 m from the ground to the ring. Without this limit the player's body would sink 4 cm into the bark, and more at the foot.
- Row 1319 is Waterloo 10305011, with d = 35 and a kept height of only 6.3 m. The table radius of 4.8 m is clipped to the ellipse radius of 4.606 m. The scaled base is 1.2125 m, so the fork moves up to 1.5 m. This is a short, stout willow, and that is what the two records say.

### Trunk, limbs and lean

The tree willows have one trunk that forks at the crown base, never below 1.5 m, so that one recorded diameter always describes one trunk. Draw u from the literal `limbs`.

| Profile | n = 1 | n = 2 | n = 3 | n = 4 | Lean of limbs from vertical |
|---|---|---|---|---|---|
| Weeping | none | none | u < 0.40 | the rest | 40°, then arching over |
| Unnamed | none | u < 0.40 | the rest | none | 35° |
| Crack | none | u < 0.40 | the rest | none | 40° |
| Black | none | u < 0.60 | the rest | none | 30° |
| White | u < 0.50 | the rest | none | none | 25° |

The shares and angles are chosen, since neither city records them. White is the tallest and most upright, and crack the most spreading. The 40° of the weeping form equals the 50° above horizontal in winter-trees. Space limbs evenly, turn each by up to ±15° with a hash, and start each with the trunk's radius at the fork divided by √n. The trunk of row 1342 is 0.4726 × (1 − 0.94 × (2.9955 − 1.3)/(16.16 − 1.3)) = 0.4219 m in radius at the fork. With n = 1 the trunk continues as a single leader.

**Lean toward water.** Let q be the distance from the root to the nearest water edge, and let age be (d − 10)/35, held between 0 and 1. When q is under 12 m, the tree leans toward the nearest point of that edge by

L = M × (1 − q/12) × age

M is 18° for crack, 15° for weeping and black, and 12° for white and unnamed. The 12 m reach is chosen from the 5 to 15 m bank of the Silver Lake study. The angles are chosen to be visible but still stable. Beyond 12 m a tree leans in a hashed direction by u × N × age, where N is 8° for crack, 6° for white, 5° for black, 4° for unnamed and 3° for weeping. A lean or direction recorded by a surveyor replaces both rules.

The root and the trunk up to the 1.3 m ring never move. With t = tan L, the trunk's centre at height y above grade is displaced as follows:

- from 1.3 to 3 m, by t × (y − 1.3)²/3.4;
- from 3 m to the fork, by t × (y − 2.15);
- above the fork, by half as much for each metre, because the limbs turn back toward the light.

The three pieces join without a kink at 3 m, where both give 0.85t. If the fork is below 3 m, start the half rate at the fork from the value reached there. The crown's centre is the displacement at the middle of the live crown. The gentle start matters for collision. At 2.0 m the trunk has moved only 0.144t, which is 0.047 m at the greatest lean of 18°, so the leaning trunk stays inside its circle at body height. I checked this on paper for weeping and crack willows from 3 to 200 cm, using the full 18° for both. The smallest margin was 0.020 m, at 13 cm.

*Worked case.* Row 5768 stands 5.09 m from the mapped edge of Silver Lake. Staged as a weeping willow with d = 90, it leans L = 15 × (1 − 5.09/12) = 8.64°, so t = 0.1519. The fork at 4.2 m moves 0.1519 × 2.05 = 0.311 m. The crown centre moves 0.311 + 0.5 × 0.1519 × 7.15 = 0.854 m. The crown reaches 0.854 + 8.5 = 9.354 m from the root, which is 4.26 m past the shoreline.

Water edges come from the map's water areas and from creek lines less half their width. If a water owner later moves a shoreline, recompute the lean when that page of the map is next loaded, never while the player watches.

### Hanging shoots of the weeping form

The framework's normal graph has 12 main branches, 36 side branches, 72 shoots and 288 leaf clusters. The weeping form keeps those counts. Its main branches arch up and out to the crown surface and end pointing 20° below horizontal. Each cluster becomes a *strand*, a thin hanging shoot with leaves along it, made of four jointed pieces.

For a strand attached at height y, let s be the height of the surface below it and c the clearance from this table:

| Surface below | Clearance c | Reason, all chosen |
|---|---|---|
| Open water | 0.3 | close enough to touch the reflection, never under the surface |
| Grass and planted ground | 0.5 | reads as a curtain that reaches the ground |
| Path, boardwalk or bridge deck | 2.4 | a person can pass without a face full of leaves |
| Road or parking lot | 4.5 | clears a bus |

If tree-pruning-and-utility-clearance gives a larger clearance, use the larger one. Measure water from its normal level, −6.267 m at Silver Lake, so that a freeze, a flood or a drawdown does not change the tree. Then:

- room = y − s − c;
- length = min(8, 0.55 × H, room) × (0.75 + 0.25u), with u from the strand's own hash;
- a strand with less than 0.4 m of room is not drawn, and `observe` counts it as trimmed.

The surface is sampled along the whole strand's footprint of 0.5 m, and the highest clearance found wins, so a strand at a deck edge does not dip beside the railing.

Strands have no collision. The player walks through them. The framework keeps the existing hiding of leaves near the player's head, and strands must obey it like any other leaves.

### Movement in wind

The framework multiplies sway by the square of height, so the low ends of a hanging curtain would hardly move. Strands need their own rule, added to the movement of the branch that holds them. W is the local wind speed in m/s that the framework already reads.

- Mean angle downwind: θ = 50° × (1 − e^(−(W/8)²)).
- Swing: ±0.3θ, as a sine with the period of a hanging rod, T = 2π√(2 × length/(3 × 9.81)), and a hashed phase.

| W | 0 | 2 | 5 | 10 | 15 | 25 |
|---|---|---|---|---|---|---|
| θ | 0° | 3.0° | 16.2° | 39.5° | 48.5° | 50.0° |

The period is 2.32 s for a 2 m strand, 3.28 s for 4 m and 4.63 s for 8 m, so long strands swing more slowly. The angle never exceeds 65°. The four pieces take 0.7, 0.9, 1.1 and 1.3 times the strand's angle, held to 80°, which gives the curve of a trailing shoot. The formula is chosen: it is flat in calm air, clear at a breeze and limited in a storm. Swinging only raises the end of a strand. If the ground rises, or a deck lies beside the strand, stop the strand at that surface's clearance. The framework's limit at the crown ellipse still applies to legacy trees.

The upright willows and shrubs use the framework's wind. White willow leaves show their pale backs when they move, using the framework's back colour.

### Shrubs

Shrubby willows have many stems from one root.

| | Thicket | Sandbar |
|---|---|---|
| Stems | 7 | 3 |
| Lean outward | 15° to 30° | 0° to 10° |
| Diameter of each | d/√7 | d/√3 |
| Look | rounded clump, almost as wide as it is tall | narrow, upright, many plants together |

At d = 10 a thicket stem is 3.78 cm thick and a sandbar stem 5.77 cm. Set the stems round a circle of radius 0.12 + 0.008d, as tree-serviceberry does. Each shrub has 12 branches, 3 side shoots each and 4 clusters on each shoot, which is 144 clusters, half of a tree. A thicket has many plants, so each must cost less.

The items that place wild plants choose the positions. These are starting values, chosen from the descriptions, not rules this item enforces: thicket plants 1.5 to 3 m apart in wet ground, sandbar plants 0.6 to 1.2 m apart on bars and low banks, and either in up to 0.3 m of standing water. Stems and trunks that stand in water continue down to the bed.

### Age

- **Broken stubs.** Crack, black, white and unnamed willows show min(2, floor((d − 30)/30)) stubs, 0.4 m long, on their limbs. That is none at 59 cm, one at 60 and two at 90. Weeping willows show none, because parks trim them.
- **Roots.** From 45 cm, low root ridges up to 0.15 m high run within 0.8 m of the trunk. They are not solid.
- **Brittleness.** `willow(id)` reports 1.0 for crack, 0.9 for black, 0.8 for weeping and unnamed, 0.7 for white and 0.2 for shrubs. Only the order is meaningful, and it is chosen from the crack willow source. This item breaks nothing by itself.
- **Young trees.** Trees below 10 cm and shrubs below 3 cm bear no catkins or seeds. Passing `juvenile: true` to the phenology service stops only the seeds. It still returns a flower intensity, so this item must set the catkin count of a young plant to 0 itself.

### Leaves

| Profile | Shape | Length × width | Summer front / back | Autumn |
|---|---|---|---|---|
| Weeping | long, narrow | 0.10 × 0.012 | #86a04c / #a3b47c | #dcc04a |
| Unnamed | narrow | 0.09 × 0.015 | #6f8d4a / #9aae86 | #cdb950 |
| Crack | long, glossy | 0.12 × 0.022 | #5c8040 / #92a87c | #c9b648 |
| Black | very narrow, same both sides | 0.10 × 0.012 | #64863f / #7b9857 | #dccb4c |
| White | narrow, silky | 0.075 × 0.011 | #7f9670 / #c3cdb9 | #cfc168 |
| Thicket | oval, pale back | 0.07 × 0.022 | #5f7f47 / #b0bca4 | #c4b054 |
| Sandbar | thin as grass | 0.09 × 0.006 | #7d9a5a / #97ab7b | #cbbd5a |

Sizes lie inside the published ranges. Colours are chosen from the descriptions. New leaves start at #c3cc5a on every profile and reach the summer colour as growth reaches 1. That yellow-green is what makes willows visible in April. Leaves are the same size on young and old trees.

### Dates

Register these with seasonal-phenology under the owner `tree-willows`. Its built-in willow records already open on 12 April, but they inherit a general flowering peak of 20 May and a seed date of 15 October. Willows flower in early spring and shed downy seed in late spring. The columns are bud break, full leaf, first colour, peak colour and bare, then the start, peak and end of catkins and of seed fall. The order comes from the sources, and the exact days are chosen for this region. The service applies its own yearly shift.

| Local key | B | F | C | P | E | Catkins | Seed fall |
|---|---|---|---|---|---|---|---|
| `weeping` | 8 Apr | 18 May | 10 Oct | 1 Nov | 25 Nov | 12, 20, 30 Apr | none |
| `unnamed` | 12 Apr | 22 May | 5 Oct | 22 Oct | 14 Nov | 14, 24 Apr, 6 May | 14, 24 May, 6 Jun |
| `crack` | 12 Apr | 20 May | 8 Oct | 25 Oct | 16 Nov | 14, 24 Apr, 6 May | 14, 24 May, 6 Jun |
| `white` | 14 Apr | 22 May | 8 Oct | 25 Oct | 16 Nov | 16, 26 Apr, 8 May | 16, 26 May, 8 Jun |
| `black` | 24 Apr | 28 May | 25 Sep | 10 Oct | 1 Nov | 28 Apr, 8, 18 May | 1, 10, 22 Jun |
| `thicket` | 22 Apr | 27 May | 25 Sep | 10 Oct | 1 Nov | 25 Mar, 4, 20 Apr | 5, 14, 25 May |
| `sandbar` | 25 Apr | 30 May | 28 Sep | 14 Oct | 5 Nov | 12, 22 May, 5 Jun | 10, 20 Jun, 2 Jul |

**First to green.** In the service's own catalogue the earliest deciduous records after the willows are silver maple on 20 April and serviceberry on 23 April. Weeping, crack, unnamed and white willows all open before both. Black willow and the shrubs open later, but the thicket's silver catkins show in late March, before any leaf.

Every record uses the base `deciduous`, h = 0 and `showy` false. A record inherits every field it leaves out, so:

- give `weeping` an empty `release` list as well as `nonfruiting`, and never read its first seed counter;
- give each record its own `name`, such as "Tree willows crack", and never a city name, because the service indexes names and a name held by two keys identifies neither;
- fill every field of `provenance`.

I passed this exact table through the project's `resolveRecords` function, and all seven records were accepted.

### Catkins and down

A willow tree is either male or female, and neither city records which. Use the hash of `sex`: below 0.5 is female. Weeping willows bear only male catkins here. This is chosen, because one garden clone makes up most planted trees.

Each model has 48 catkin sockets along its shoots.

- **Catkins.** Show floor(48 × flower intensity). They are 0.045 m long on trees and 0.03 m on shrubs. Male ones are yellow #d8cf6a and female ones green #a9b86a. On the thicket they begin silver-grey #c9c9c0.
- **Down.** On a female tree, let r be the service's first seed counter, `seeds[0]`. From the end of flowering to the start of seed fall, green capsules grow in a straight line from nothing to full size. From the start of seed fall show floor(48 × (1 − r)) bunches, turning white #eeeee6 by the peak.
- **When r means anything.** The counter is 0 before seed fall and again after 1 January, which would hang 48 bunches on a bare January tree. Use it only after the end of this year's flowering, and only when `seedAvailable` is true.

## States and edge cases

- **Statuses.** Waterloo has 12 stumped willows and one each marked to be removed and to be stumped. Kitchener has 53 removed ones. None of these is drawn as a standing tree. If an owner marks a willow dead, it keeps wood and bare strands but has no leaves, catkins or down.
- **No diameter.** Six Waterloo and eleven Kitchener rows have none. The framework's fallback applies. Rows 291 and 842 are 12.62 m tall, which gives (12.62 − 2.36)/0.332 = 30.90 cm, marked inferred.
- **Odd small values.** Kitchener records willows of 1 and 2 cm, and Waterloo one of 2 cm. The crown uses the 3 cm column and the trunk uses the recorded value.
- **Water on several sides.** On an island or between two ponds, lean toward the nearest edge. If two edges are within 0.01 m, use the one whose nearest point has the smaller x, then the smaller z.
- **Walls and buildings.** If the lean would push the crown into a building, a covered walk or a lane, the framework's existing fitting clips the crown. Reduce L to the largest whole degree that needs no clipping, down to zero.
- **Under a low deck or wire.** Strands above a deck stop 2.4 m over it. Wires belong to the pruning item, whose cuts also remove the strands on a cut branch.
- **Cuts.** A cut main branch takes its 3 side branches, 6 shoots, 24 strands or clusters and 4 catkin sockets. The rest do not move or renumber.
- **Sudden wind change, pause and reload.** Strand motion depends only on the animation time and the local wind, so the same time and wind always give the same pose. Pausing holds it. A reload gives the same tree.
- **Seasonal jumps.** The date alone decides leaves, catkins and down.
- **Ice and snow.** Strands hang above frozen water exactly as above open water. Snow and ice on the shoots belong to the weather items.
- **Failure.** If one model fails to load, the framework keeps the previous tree or its fallback, and the other profiles still work. Catch the error for each profile and report it by name. An error that escapes `setup`, or a missing required item, stops every feature and the map, so there is no state in which only the willows are absent. If the strand rule fails, draw the strands still and hanging straight.
- **Contact.** A trunk never moves. The player stops at its circle, slides round it and loses no health. Strands, leaves, thin branches and root ridges push nobody.
- **Saves.** This item writes no save data.

## Interfaces

Put TypeScript in `src/things/tree-willows/`, Blender scripts and tests in `tools/things/tree-willows/`, and exports in `public/assets/things/tree-willows/`.

**Uses**

- `tree-framework`: call `registerSpecies(profile)` once for each of the seven profiles and keep each disposer. Use `setSeason` for leaves, catkins and down, `sockets(id,'flower')` and `sockets(id,'fruit')` for bunches, and its list of stem axes for shrubs. It is specified but not built. It allows "pendulous tips" but gives them no wind rule of their own. If the finished framework still has none, add one narrow hook there: a per-cluster angle and period, applied equally in the picture, shadow, depth and reflection passes. Agree this with that item's owner first.
- `city-tree-inventory`: profiles match its species keys. This item never stages, moves or removes a municipal tree. It is specified but not built.
- `seasonal-phenology`: call `register('tree-willows', records)`, read with `plant('tree-willows/weeping', snapshot, condition)` and the other local keys, and update through `subscribe('tree-willows', fn)`. Pass `sex`, `juvenile` and `dead` in the condition. The callback runs inside the clock's own update each time the instant changes, and the service swallows any error it throws. So do nothing unless a count or colour has changed, and catch and report errors here. A second subscription under the same owner throws. Keep the disposers of `register` and `subscribe` for `ctx.onCleanup`. Each profile names its own key directly, because `identify` keeps returning the built-in keys `willow`, `crack-willow`, `black-willow`, `weeping-willow`, `white-willow` and `shrub-willow`. Leave those in place: `tools/things/seasonal-phenology/readers.mjs` tests `willow` and `crack-willow`. This service is built.
- `wind-field`: built, and read by the framework, not by this item.
- Water: read the `water` areas and `stream` lines of the map plan, and `silverLevel` from `src/park-lake-plan.ts`. When stormwater-ponds, victoria-park-lake, creeks-and-streams or grand-river-edge exist, read their shorelines and normal levels instead.
- `winter-trees`: specified, not built, and optional. The `installed(id)` test in `src/things/seasonal-phenology/thing.ts` is private to that file, so copy it: list `winter-trees` in the `requires` getter only when it is installed, because `ctx.get` refuses an ID that is not listed. Its general willow angles and 1.20 m whips give way to the limbs and strands here. Its twig colour #b79a45 is kept for the bare strands.
- `material-library`: built. Add the catkin and down colours with `registerFinish(id, parent, overrides)`, imported from `src/things/material-library/index.ts`. Its `colour` is three linear RGB numbers, so convert the sRGB hex values here first. A repeated ID throws, so pass each disposer to `ctx.onCleanup`.

`requires` always lists `feature-modules`, `tree-framework`, `city-tree-inventory`, `seasonal-phenology` and `material-library`.

**Offers**

- `willow(id)` returns the profile, whether it was inferred, sex, limb count, fork height, lean angle and direction, distance to water, strand count and lowest strand end, stub count and brittleness.
- `profiles` lists the seven keys, so that a placing item can pass one to the framework's `stageTree`.

| Item | What it can use |
|---|---|
| waterloo-park-plantings, victoria-park-plantings, stormwater-ponds | `weeping` at the water's edge, with lean and strands worked out for them |
| riparian-creek-vegetation, grand-river-valley-woodlands, woodlots-and-understory | `crack`, `black` and `white` on banks |
| wetland-vegetation, riparian-creek-vegetation | `thicket` and `sandbar` |
| windstorm-damage, fallen-branches-and-tree-litter | brittleness and branch paths |
| airborne-seeds-and-petals | the framework's release receipts for down and leaves |
| tree-climbing | the low fork and the framework's climb sockets, never a strand |

**Collision.** A legacy tree keeps its one existing circle, unchanged. A new tree uses the framework rule, max(0.085, 1.3 × d/200) m, which is 0.585 m at 90 cm. A new shrub has one circle for each stem with a minimum of 0.085 m, as tree-dogwoods does.

**Existing callers.** This item edits none of `src/trees.ts`, `src/canopy.ts`, `src/physics.ts`, `src/aerial.ts` or `src/park-water.ts`. The one shared file it edits is `src/main.ts`, which gains a `willowQA` getter beside `phenologyQA`. The build finds `thing.ts` by itself through `tools/things/feature-modules/catalog.mjs`. Do not merge it before tree-framework and city-tree-inventory exist, because a missing required feature stops the game.

## Coverage

These are standing rows, Existing in Waterloo and ACTIVE in Kitchener.

| City and name | Rows | With a diameter | Median d | Range | Over 90 cm |
|---|---|---|---|---|---|
| Waterloo, Willow, var | 43 | 37 | 25 | 2–155 | 4 |
| Kitchener, Willow | 141 | 133 | 40 | 1–180 | 22 |
| Kitchener, Weeping Willow | 83 | 80 | 65.5 | 2–166 | 21 |
| Kitchener, Crack Willow | 4 | 4 | 99 | 87–105 | 3 |
| Kitchener, Black Willow | 3 | 3 | 84 | 46–86 | 0 |

Kitchener totals 141 + 83 + 4 + 3 = 231, one more than the wishlist's 230, because the city's table has changed since. The mean of its 220 recorded diameters is 61.4 cm, against the wishlist's 60. The whole is 43 + 231 = 274.

**Where they stand.** In Kitchener 202 of 231 are in city parks. Kiwanis Park has 34, Victoria Park 22 with diameters of 11 to 160 cm, Lions Park 22, and Shoemaker Greenway 11 with a median of 94 cm. A few stand at named stormwater ponds. In Waterloo 32 of 43 are park trees, 7 street trees and 4 cemetery trees.

**What the inventory leaves out.** No inventory willow stands on the shore of Silver Lake, although the 2018 study describes a willow bank there. The cities list planted and maintained trees, not wild banks. Each part of the wishlist sentence therefore has an owner:

| Part | Who places it | What this item gives |
|---|---|---|
| Weeping willows at Silver Lake | waterloo-park-plantings | weeping profile, lean, strands |
| At Victoria Park Lake | the inventory's 22 rows, then victoria-park-plantings | the same |
| At stormwater ponds | the inventory where listed, then stormwater-ponds | the same |
| Crack, black and white willows on Laurel Creek | riparian-creek-vegetation | three upright profiles |
| On the Grand River | grand-river-valley-woodlands | the same |
| Shrubby willows in wet ground | wetland-vegetation and riparian-creek-vegetation | two shrub profiles |

**Today's walkable area** holds 11 standing inventory willows, all from Waterloo and all plain "Willow, var". Six lie exactly on legacy rows: 291, 842, 1199, 1319, 1342 and 1368. The others are 10121739, 10305129, 10305301, 10304876 and 10304374, and the inventory owner places them. All 11 are more than 12 m from water, the nearest being 53.9 m away, so none shows the water lean. No Kitchener ground is walkable yet. Until the placing items exist, test the weeping form, the lean and the shrubs on staged trees.

## Art direction

Build all models from one reproducible Blender script. The 15 forms are weeping 3, and 2 each of unnamed, crack, black, white, thicket and sandbar. With three detail levels each, that is 45 level files.

**Bark**

| Profile | Young | Mature | Surface |
|---|---|---|---|
| Weeping | #b5a252 | #7c7263 | grey-brown, deep long ridges, 30 mm at 90 cm |
| Unnamed, white | #8f8a6c | #756c5e | grey-brown, deep criss-cross ridges |
| Crack | #857d62 | #5f564a | dark, coarse, widely spaced furrows |
| Black | #6e6048 | #3f3730 | blackish, rough, flaking plates |
| Thicket, sandbar | #7d7350 | #6d6450 | smooth, no ridges |

Blend from young to mature between 5 and 45 cm. Colours and depths are chosen from the descriptions.

**Weeping outline.** Multiply the crown radius at live-crown fractions 0, 0.25, 0.5, 0.75, 0.9 and 1 by 0.90, 1.00, 0.95, 0.75, 0.45 and 0. This is the dome of wood. The strands hang from it and complete the shape, so the finished tree looks like a fountain. From inside, the trunk and limbs must be open to view, with light coming through the curtain. Strands group in loose locks of three to five, with gaps between, and never form an even fringe at one height. The hashed lengths are there for that.

**Upright outlines.** Use 0.45, 0.85, 1.00, 0.80, 0.50 and 0 for unnamed, 0.55, 0.95, 1.00, 0.75, 0.45 and 0 for crack, 0.35, 0.75, 1.00, 0.90, 0.60 and 0 for black, and 0.40, 0.80, 1.00, 0.85, 0.55 and 0 for white. Scale each main branch by a hashed 0.7 to 1.0 so that the edge is uneven. Shrubs use 0.50, 0.85, 1.00, 0.85, 0.55 and 0.

**Triangle budget** for one plant at full detail:

| Part | Weeping | Upright | Shrub |
|---|---|---|---|
| Trunk or stems | 144 | 144 | 280 |
| Limbs | 192 | 144 | none |
| Main branches | 432 | 432 | 288 |
| Side branches | 576 | 576 | 432 |
| Shoots | 432 | 432 | 216 |
| Strands or clusters | 288 × 16 = 4,608 | 288 × 8 = 2,304 | 144 × 8 = 1,152 |
| Catkins | 192 | 192 | 192 |
| Foot, roots, stubs | 100 | 100 | none |
| Total | 6,676 | 4,324 | 2,560 |

All are under the framework's 8,192. Limit the middle level to 2,048 and the far level to 8. The middle weeping level uses one ribbon of two pieces for each strand, 288 × 4 = 1,152 triangles, and must still swing.

The densest cluster is Kiwanis Park, with 34 willows within 440 m. If all were weeping that is 34 × 6,676 = 226,984 triangles per pass. The 11 in today's walkable area need 11 × 4,324 = 47,564. All 274 at once, as if all wept, would be 1,829,224. Double each for one shadow pass, and add one more pass wherever the lake reflects them. With instancing, the worst case is 15 forms × 2 surfaces = 30 draws per pass at one level, and 90 if all three are in view. These are limits worked out on paper. Nothing has been timed, and today's frame time and memory at these places have not been measured. The builder must measure them, with this item off, before milestone 1 is merged.

**Textures.** Use one shared set of three 2,048 maps divided into 16 cells: six leaf, five bark, two catkin, one down and two spare. In BC7 or ASTC 4×4 with mips that is 16.777296 MB however many trees are drawn. The leaf cells are weeping, narrow, silky, very narrow, oval and grass-thin. Unnamed and crack share the narrow cell.

Compare close-up quality with the approved Arts Quad bench, `campus-bench.glb`, as the framework does. There must be no floating leaves, open joints, or visible kinks between the four pieces of a strand.

## Milestones

Milestones 1 to 3 need the framework's first milestone and the inventory's species keys. Milestone 4 also needs the framework's second, for wind, seasons and cuts. Milestone 5 needs its third, for reduced detail and flight, and both city adapters.

```json
[
  {
    "title": "A weeping willow leaning over Silver Lake",
    "goal": "Register the weeping willow with its arching limbs, hanging strands, clearances and lean toward water, and show it at the lake shore in summer with unchanged collision."
  },
  {
    "title": "Crack, black, white and unnamed willows",
    "goal": "Add the four upright willows with low forks, rough bark and broken stubs, and show the real 102 cm willow and a young one in Waterloo Park."
  },
  {
    "title": "Shrubby willows for wet ground",
    "goal": "Add the many-stemmed thicket and sandbar willows so that wetland and creek items can place them, standing correctly on banks and in shallow water."
  },
  {
    "title": "Swinging strands, first green and catkins",
    "goal": "Make the hanging strands swing with the local wind, and register the dates so willows green first in April, bear catkins and down, and turn gold late."
  },
  {
    "title": "Every listed willow in both cities at a steady cost",
    "goal": "Match all 274 inventory rows to the right profile, and prove that reduced detail looks identical and that the frame cost stays within budget."
  }
]
```

## Acceptance checks

### Shared setup

Nothing in this section has been run in the game. Expected values were worked out from the project's code, map and terrain files. Today the capture harness, `walk.clockQA`, `walk.phenologyQA` and the two fixtures below exist. `tree-framework/ready` and `walk.treeQA` come from the framework, and `walk.willowQA` from this item.

**Capture case.** Use the framework's capture setup: Ralph, headless Chrome, 960 × 540 pixels and seed 17. Set the date with the case's `when`, never by replacing `Date.now`. Unless a check says otherwise it is 13:00 Toronto on 16 July 2026. Each date is its own case. Player pitch is −0.15, which looks slightly up. The harness counts a positive pitch as down, so the pitches in the table below are written as the case takes them. Keep `inputs` empty except in checks 3 and 6, whose cases hold the W key with rows such as `[0,"down","KeyW"]` and `[660,"up","KeyW"]`, at 60 ticks a second. Every held key must be released before the case ends. These fixtures give a Clear sky, calm wind and no yearly shift:

```json
{
  "environment-state": {"global": {"sky": "Clear", "wind": [0, 0], "celsius": 15, "humidityPct": 60, "precipitation": "none", "rateMmH": 0, "cloud": 0, "storm": false}},
  "seasonal-phenology": {"march": 0, "september": 0}
}
```

**This item's fixture.** Milestone 1 calls `registerCapture('tree-willows', …)`. Its `prepare` takes a `stage` list, `ready('staged')` resolves once the trees are drawn, `observe` reports the counts, and `dispose` restores the trees. Cases wait for `game`, `fonts`, `terrain`, `pose`, `environment-state/published`, `tree-framework/ready` and `tree-willows/staged`. Do not wait on seasonal-phenology, whose adapter has no `ready`.

**Lake reflection.** `src/park-water.ts` draws the mirror image on desktop only, and fades it in from nothing over about 0.8 s of drawn frames. The harness draws only on ticks that take a still or a video frame, so a still at tick 0 shows almost no reflection. Every case at Shore therefore uses `video: true`, at least 120 ticks, and takes its still on the last tick.

**Test control.** Milestone 1 also adds `walk.willowQA`, with `stage(row, profile, d, {limbs, sex})`, `observe(id)`, `enabled(on)` and `restore()`. `stage` replaces one tree at its own root with no measured height, so the size table applies. An unknown profile or row throws. `enabled(false)` hides this item's trees and restores the drawing they replaced. Milestone 2 adds `blockModel(profile)`, which makes that model's next load fail. Milestone 3 adds `pond(profile, d, depth)`, which builds one new plant through `stageTree` in a small test scene of its own, on a flat bed with still water of the given depth, and returns its stems, circles and lowest wood. No such scene exists today. Milestone 4 adds `dead(id, on)`. Staged trees live in memory only, so a page reload removes them and a test must stage them again.

| Place | Tree | Player feet | Wide camera |
|---|---|---|---|
| Shore | row 5768 (1170, 460), ground −5.080 | (1164.53, −3.380, 475.04), yaw −0.3491, 16 m away, looking over the tree to the lake | (1149.43, 2.92, 435.49), over the lake, yaw 3.8397, pitch down 0.12, 32 m away |
| Old Willow | row 1342 (855.24, 325.32), ground −2.063 | (871.61, −0.415, 317.83), yaw 2.0000, 18 m away | (882.95, 17.94, 309.32), yaw 2.0944, pitch down 0.357, 32 m away |
| Young Willow | row 1319 (617.63, 505.18), ground −2.585 | (620.74, −2.932, 516.77), yaw 0.2618, 12 m away | (625.91, 5.42, 536.09), yaw 0.2618, pitch down 0.150, 32 m away |
| Albert | row 676 (900.65, −316.56), ground 10.446 | (916.21, 10.764, −332.12), yaw 2.3562, 22 m away | (931.76, 26, −347.67), yaw 2.3562, pitch down 0.207 |

The player camera trails about 4.8 m behind the feet, and its position was included. I tested each line against the mapped buildings and against every nearby crown, treated as an upright cylinder.

- **Shore.** No building or crown crosses either view. Row 5768 is a tree from the map, not a city willow, so it is only a stage. In the wide view the boardwalk, 1.72 m above the water about 20 m from the camera, hides the water beyond it. The reflection shows in the nearer water, and the downward pitch is needed to see it. The treetop is 18.2° above the camera and the frame ends at 21.1°.
- **Old Willow.** The player's line is clear of every crown by 1.5 m. The camera stands 2.6 m from the 3 m butterfly sculpture at (876.92, 318.21) in `src/park-play.ts`, which is beside it and not in front. A yaw of 1.92 would put the camera 0.7 m from that post. In the wide view the crowns of rows 1869 and 1960 may touch the sides or the foot of the picture, but not the line to the root.
- **Young Willow.** No mapped building or crown crosses either view. The playground beside it was checked only for its outline.
- **Albert.** These poses come from tree-elms. Traffic can cross, so take the picture when the road is clear.

Foot heights come from the raw terrain grid, so a path may add a little. A running game must confirm the framing and that each position is free to stand on.

### Checks

1. **Milestone 1, player and wide views, a leaning weeping willow.** At Shore stage row 5768 as weeping with d = 90. Expect a height of 18.5 m, a crown radius of 8.5 m, a fork at 4.2 m and a lean of 8.64° ± 0.05°, toward the nearest shore point (1170.41, 454.93), almost due north. The trunk centre is displaced 0.311 m at the fork, and the crown centre 0.854 m, each within 0.01 m. In the player view the dome and hanging curtain must be plain, with lake visible past it. In the wide view the crown hangs over the water and appears in the lake's reflection. Shown without labels, a viewer must call it a weeping willow.

2. **Milestone 1, player and wide views, young and grown.** At Albert stage row 676 as weeping with d = 5, 25 and 45 in turn. Expect heights of 3.6, 9.5 and 13.5 m and radii of 1.2, 4.3 and 6.3 m, within 0.01 m. No strand is longer than 1.98, 5.225 and 7.425 m, which is 0.55 of the height. This tree is 518 m from water, so its lean is at most 3° at d = 45. Leaves are 0.10 m long at all three sizes.

3. **Milestone 1, edge case, clearances and collision.** At Shore with d = 90, read every strand's lowest end. Over water none is below −6.267 + 0.3 = −5.967. The crown reaches 9.354 m toward the lake, and the near edge of the boardwalk is 9.27 − 1.05 = 8.22 m from the root, so some strands lie over the deck. None there is below −4.549 + 2.4 = −2.149. Over grass none is closer than 0.5 m to the ground. Check 9 repeats these limits in wind. The only collision is the old circle of 0.346 × 17.34 × 0.0897 = 0.5382 m, and no drawn wood below 2.0 m leaves it. Hold W from the player position for 10 s. Contact comes after about (16 − 0.5382 − 0.3)/1.93 = 7.9 s. Nothing in the curtain stops the player before the circle, and `city.state.health`, the game's record of an injury, stays unset.

4. **Milestone 2, player and wide views, the real old willow.** At Old Willow, with nothing staged, expect Waterloo 10304364 as `unnamed`, `inferred: true` and d = 102. Its height is 16.16 m, its crown radius 8.5 m, and its fork is at 2.9955 m, within 0.01 m. The trunk radius is 0.4726 m at the ring and 0.4219 m at the fork, and there are two stubs. The nearest water is 90.6 m away, so its lean is at most 4°. It must not weep. The player view shows a massive trunk, a low fork and deep bark.

5. **Milestone 2, player and wide views, a young willow and the kinds.** At Young Willow, with nothing staged, expect a height of 6.3 m, a radius no more than 4.606 m, a fork at 1.5 m and no stubs. At Albert stage unnamed, crack, black and white with d = 25. Expect heights of 11.0, 11.5, 11.0 and 13.0 m and radii of 3.8, 4.0, 3.6 and 3.5 m. Then stage black and crack with d = 60, and expect one stub each. Black bark must be clearly the darkest, and white willow leaves clearly the palest.

6. **Milestone 2, edge case, contact, names and failure.** At Old Willow a probe of 0.05 m radius at 0.9 m above grade touches at 0.5216 m from the root and is clear at 0.5236 m, 0.001 m each side of 0.5226. Hold W from the player position for 11 s, which is 660 ticks. At 1.93 m/s contact comes after about (18 − 0.4726 − 0.3)/1.93 = 8.9 s. The player's centre never comes closer than 0.7726 m, less 0.001 m for rounding. On detached records, "Salix species weeping" gives `weeping`, "Salix species" gives `unnamed`, and a weeping mulberry or birch gives no willow. Call `blockModel('crack')` before crack is first loaded, stage it, and expect the framework's fallback for crack only, with one error naming it.

7. **Milestone 3, player and wide views, shrubs.** At Shore stage a thicket with d = 10, then a sandbar with d = 10. Expect a height of 4.0 m for both, radii of 1.8 and 0.9 m, and 7 and 3 stems of 3.78 and 5.77 cm. Each has 144 clusters. No single trunk may show. In the player view the thicket is a rounded clump and the sandbar a narrow upright one. In the wide view neither can be mistaken for a young tree.

8. **Milestone 3, edge case, water and stems.** Call `walk.willowQA.pond('thicket', 10, 0.3)`, which this milestone delivers. Every stem reaches the bed with no gap at the surface. As a new plant it has seven circles of 0.085 m, because 1.3 × 3.78/200 = 0.0246 m is under the minimum. At Shore, the staged thicket on a legacy row keeps the one old circle instead. Remove the pond plant and expect its scene, circles and models to be gone. Check 12 covers the catkins of small shrubs.

9. **Milestone 4, player and wide views, wind.** At Shore with weeping d = 90, set the fixture wind to [0, 0], [5, 0] and [15, 0] m/s as three cases. Pinned wind has no gusts and no shelter in `src/things/wind-field/field.ts`, so the local speed W that the tree received must equal the fixture. Expect every strand's mean angle to equal 50° × (1 − e^(−(W/8)²)) within 0.1°, which is 0°, 16.2° and 48.5°. No strand's angle exceeds 65°, and no piece exceeds 80°. For the whole of the 15 m/s case, the clearances of check 3 hold. For gusts, add a fourth case that leaves `wind` out of the environment fixture, gives the `wind-field` fixture a `pulse`, and also waits for `wind-field/published`. There the angle must match the W read on the same drawn frame. In still air the strands do not move at all. A strand 4 m long completes a swing in 3.28 s ± 0.05 s. The picture, shadow and reflection must show the same pose. Record 10 s from each view, and expect a smooth sway with no two neighbouring locks moving as one stiff sheet.

10. **Milestone 4, player and wide views, spring.** At Albert use d = 25, female where the kind has a choice, at 13:00. I obtained the service values by running the project's curve code on the date table.

    | Date in 2026 | Weeping | Crack | Black | Thicket, of 144 |
    |---|---|---|---|---|
    | 4 April | bare | bare | bare | bare, 47 catkins |
    | 16 April | 57 strands in leaf, 24 catkins | 30 clusters, 9 catkins | bare | 11 catkins |
    | 24 April | 115, 28 catkins | 91, 47 catkins | 0 | 8 clusters |
    | 8 May | 216 | 197 | 118, 47 catkins | 66 clusters |
    | 30 May | 288 | 288, 25 down bunches | 288 | 144 |

    Counts are floor(total × cover), with no tolerance. On 16 April the built-in silver maple, serviceberry and general deciduous records are all still at zero, so in the wide view the weeping willow is the only green deciduous tree among those kinds.

11. **Milestone 4, player and wide views, autumn and winter.** At Albert with d = 25, expect these counts.

    | Date in 2026 | Weeping | Unnamed | Black |
    |---|---|---|---|
    | 14 October | 288, colour 0.184 | 288, colour 0.532 | 235, yellow |
    | 1 November | 287, gold | 162 | bare |
    | 10 November | 179 | 49 | bare |
    | 20 November | 59 | bare | bare |

    On 16 January 2026 all are bare. The weeping willow still shows its yellow strands, #b79a45, and its first limbs start at 40° ± 2° from the trunk's own axis, which is 50° above horizontal on an upright trunk.

12. **Milestone 4, edge case, seeds, sex and jumps.** On 30 May a male crack willow has no down and a female one has 25 bunches. A weeping willow has none on any date, and reading it raises no error. On 16 January every female has 0 bunches, although the seed counter reads 0. A crack willow with d = 9.9 has no catkins on 24 April, and one with d = 10 has 47. A thicket with d = 2.9 has none on 4 April, and one with d = 3 has 47. Call `dead(id, true)` on 8 May and expect no leaves or catkins, with wood and bare strands still there. In a case for 16 July, call `walk.clockQA.pin(t, 'Clear')`, where t is 13:00 Toronto on 16 January 2026 in epoch milliseconds, then `unpin()` at the end. Compare the counts with a fresh case of that date: they must be identical, and so must the willows in the picture. With `walk.treeQA`'s `cut`, cut one main branch of the weeping willow and expect 24 strands to go and 264 to remain.

13. **Milestone 5, coverage.** Run the matching offline over the inventory's pinned releases. Expect 43 unnamed rows in Waterloo, and 141 unnamed, 83 weeping, 4 crack and 3 black in Kitchener, 274 in all. No row may match white, thicket or sandbar. In the walkable area expect 11 standing rows, six of them on the legacy rows listed under Coverage. If a newer release is pinned, explain every difference by ID.

14. **Milestone 5, player and wide views, full against reduced detail.** At Shore, Old Willow, Young Willow and Albert on 16 July, 16 April, 10 November and 16 January, and at Shore again with a wind of 10 m/s, capture the same frozen frame at full and automatic detail before the HUD is drawn. Cover all 15 forms by staging them at Albert. The limit is 1 of 255 in each colour channel at every pixel, with identical leaf, shadow, reflection and sky coverage. Record a flight from Shore to Albert and compare each frame in the same way. The run fails if the reduced levels were never used.

15. **Milestone 5, edge case and performance.** At Shore, player view, with a weeping willow of d = 90 and the lake reflecting, time 30 settled frames after 5 warm ones. Alternate three runs with `walk.willowQA.enabled(false)` and three with it true on the same build. The off runs are the baseline, which nobody has measured yet. Take the middle median and the middle 95th percentile. Neither may rise by more than 10%, the framework's own allowance. Repeat at Old Willow. Expect at most 30 willow draws per pass at one level and 90 across all three, at most 16.777296 MB of new textures and no WebGL errors. Then use `delay` on `walk.treeQA` to hold a willow's load, leave the area while it waits, and return. Expect one tree at each root and no leftover resources.

## Out of scope

- City rows, statuses, name conflicts and positions belong to city-tree-inventory.
- Choosing where wild and unlisted willows stand belongs to waterloo-park-plantings, victoria-park-plantings, stormwater-ponds, riparian-creek-vegetation, grand-river-valley-woodlands, wetland-vegetation, woodlots-and-understory and private-and-woodlot-trees.
- Shorelines, water levels, reflections and ice belong to the lake, pond and creek items.
- Limbs that fail in storms belong to windstorm-damage, and leaves, twigs and down on the ground or in the air to fallen-branches-and-tree-litter and airborne-seeds-and-petals.
- Wire clearance and pruning cycles belong to tree-pruning-and-utility-clearance.
- Climbing, nesting, and wind and rustling sounds belong to their own items.
- Peach-leaved willow has no profile of its own. An item that places one uses the black willow form, the closest in shape, and marks it inferred.
