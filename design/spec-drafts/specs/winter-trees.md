# Bare winter trees and snow-laden branches

## Summary

In winter each broadleaf tree shows its own branching, down to fine twigs. Young oaks and beeches keep some dead leaves, mostly on low branches. After a storm, snow lies in thick caps on spruce, pine and cedar boughs and in thin ridges along bare limbs. The boughs bend under it. Wind, thaw and knocks bring it down in clumps with a puff of powder, and the bough springs back.

The state of every branch follows from the weather since 1 October and a fixed seed, so it is the same after a reload or a return visit. Today the game's broadleaf trees keep green leaves all winter and are tinted pale when it snows.

This item owns the winter look of crowns, the snow on branches and needles, and the shedding of that snow. [Tree-framework](tree-framework.md) owns the skeleton, wind bend and leaf clusters. [Seasonal-phenology](seasonal-phenology.md) owns the dates.

## References

No game was run and no video was played for this spec, so no motion was timed. Motion values are marked chosen and listed for confirmation in the acceptance checks.

- **Red Dead Redemption 2.** A player's [post of 4 April 2020](https://steamcommunity.com/app/1174180/discussions/0/2137462524945783978/?l=english) praises "the way it falls from trees in the wind, or when branches are knocked around". That is the feel to match. A [second thread](https://steamcommunity.com/app/1174180/discussions/0/3762230395565877137/) reports snow patches on trees "popping in and out while moving towards them", which the poster traced to an anti-aliasing setting. That is the main fault to avoid.
- **Unloading by wind and warmth.** [Lumbrazo and others, 2022](https://digital.lib.washington.edu/server/api/core/bitstreams/8ec45ed7-1583-4a37-9f30-081ddaa46cdc/content) and [Cebulski and Pomeroy, 2025](https://research-groups.usask.ca/hydrology/documents/pubs/papers/cebulski_pomeroy_2025_2.pdf), equations 31 and 32, give the Roesch scheme used below. Snow unloads at a rate of (T − 270.15 K)/1.87×10⁵ per second above −3 °C, plus wind speed/1.56×10⁵ per second above a threshold wind. Half the snow is gone in 6 h at 5 m/s. The first paper used 5 m/s as the threshold.
- **How much a bough holds.** The second paper, equation 15, gives the greatest load as S × (0.27 + 46/density), with S = 6.6 kg/m² for pine and 5.9 kg/m² for spruce from Schmidt and Gluns, 1991.
- **Dead leaves.** [Heberling and Muzika, 2023](https://par.nsf.gov/servlets/purl/10486461) surveyed 62 American beeches in January and February 2021. The text says retained leaves are found mostly on trees under 5 m and on lower branches, and that most stay until a short drop in spring. The averages of 33% for trees under 5 m and 3% for trees over 15 m come from a search extract of the same paper. I did not find those two numbers in the text I could read. [Owen Tree Service](https://www.owentree.com/marcescence/) says oaks and beeches do this "especially in young trees or on the lower branches of mature ones".
- **A conflicting source.** The [International Oak Society](https://www.internationaloaksociety.org/content/when-oak-leaves-fail-fall) reports that black oaks keep more leaves in the sunny upper crown. This spec follows the beech survey because it measured a population, and a species owner may reverse the order.
- **Branching.** The [ENVIROTHON winter key](https://assets.ctfassets.net/e09p19lzfrfe/27pYfmVGGTyI2Ymhg8uIVy/6948f08987a0d06a8b5d1c1b77e206a5/Appendix-C-Winter-Tree-ID.pdf) separates opposite ashes and maples from the alternate trees, and describes vase-shaped elms, slender zigzag beech twigs, whip-like yellow willow twigs, clustered oak end buds and cone-covered larch twigs. A [crown shape guide](https://treeidentifier.com/guides/identify-trees-by-shape) describes the three tiers of a pin oak and the rising, arching limbs of an elm. The [American elm article](https://en.wikipedia.org/wiki/Ulmus_americana) describes limbs that leave at a sharp angle and divide into fine twigs.
- **Things that stay on.** A [linden photo of 20 December 2009](https://commons.wikimedia.org/wiki/File:Winter_Linde,_Tilia_cordata_1.JPG) shows orange-brown bracts and grey nutlets hanging from bare twigs with red buds. [Honey locust](https://en.wikipedia.org/wiki/Honey_locust) pods are 7–35 cm long and 1.5–3 cm wide.
- **Photos to compare with.** Use this [white spruce north of Brampton, 11 January 2009](https://commons.wikimedia.org/wiki/File:White_Spruce,_Brampton,_Ontario_(5322599282).jpg) and this [row of snowy firs, 4 March 2011](https://commons.wikimedia.org/wiki/File:Snow_on_fir_trees.jpg). I read their pages but could not open the pictures, so nothing here is measured from them.

## Player experience

On a January morning I can see the sky through a maple and follow its paired twigs. The elm beside it rises like a vase. A young oak still rattles with brown leaves near the ground, while the big one behind it is almost bare.

After a storm the spruces are heavy and quiet, with green showing only under the boughs. Each bare limb carries a white line on top. When a gust comes through, one bough lets go, then another. A lump drops, breaks on the bough below and trails powder downwind. The bough bounces up.

I brush past a low bough and it empties beside my shoulder. I punch a young tree and a moment later the snow comes down on my head. It does not hurt me or slow me down. A big trunk does not care about my fist, but a car hitting it brings down a shower. Nothing on screen explains any of this.

The branches I emptied stay empty until it snows again. From across the park and from the air, the same trees are white and the same trees are bare.

## Behaviour and numbers

### Winter forms

Each tree uses one winter form, chosen by genus from its record. A form sets the main branch angle above horizontal, the twig arrangement, twig size and what stays on the tree. Angles, lengths and diameters in this table are chosen to give the shapes described in the references, because no source gives them for local trees.

| Form | Trees | Main branch angle | Twigs | Winter remains |
|---|---|---|---|---|
| maple | Acer | 45° | opposite pairs, 0.30 m long, 3 mm thick | none |
| ash | Fraxinus, Aesculus | 40° | opposite pairs, 0.30 m, 6 mm, upturned ends | none |
| linden | Tilia | 35° upper, −10° lowest third | alternate, dense, 0.30 m, 3 mm | bracts with nutlets on 30% of sprays |
| locust | Gleditsia | 30° | alternate, zigzag, open flat sprays, 0.35 m, 3 mm | pods 0.20 m long on 15% of sprays, for podded kinds only |
| oak | Quercus | 15° | alternate, clustered at the ends, 0.25 m, 4 mm | dead leaves |
| pin oak | Quercus palustris | 40° upper, 0° middle, −30° lower third | alternate, 0.25 m, 3 mm | dead leaves |
| beech | Fagus, Carpinus, Ostrya | 20° | alternate, slightly zigzag, 0.30 m, 2 mm | dead leaves on Fagus only |
| elm | Ulmus, Zelkova, Celtis | 65°, tips arching to −10° | alternate, very fine, 0.35 m, 2 mm | none |
| birch | Betula | 50°, tips drooping to −30° | alternate, 0.40 m, 2 mm | none |
| willow | Salix | 50° | hanging whips, 1.20 m, 2 mm, yellow | none |
| small | lilac, serviceberry, pear, crabapple, cherry, redbud, dogwood, hawthorn, mountain ash | 35°, low fork | dense, 0.20 m, 3 mm | none by default |
| sparse | Ginkgo, Gymnocladus, Juglans, Carya | 35° | few and stout, 0.20 m, 8 mm | none |
| larch | Larix, Metasequoia, Taxodium | 5° | alternate with short knobs, 0.30 m, 3 mm | cones on 25% of larch sprays |
| spruce | Picea, Abies, Tsuga, Pseudotsuga | 0° | needles | all needles |
| pine | Pinus | 15°, tips to 40° | needle tufts | all needles |
| cedar | Thuja, Juniperus, Taxus, Chamaecyparis | 60° | upright fans | all needles |
| other | every other name | the framework's angles for its kind | alternate, 0.30 m, 3 mm | none |

The shares for bracts, pods and cones are chosen so that some branches have them and most do not. Weeping kinds of any genus use the willow twigs. A columnar cultivar adds 20° to every main branch angle up to 75°, a chosen limit that keeps the crown narrow without making vertical bundles.

The skeleton is the same in July and January. A form changes the framework's default skeleton for that genus all year. When a tree species item publishes its own profile, that profile replaces the form's angles, and this item keeps only the fields the profile leaves out.

The 16,206 tree rows on the present map name no species, only a spreading, upright or evergreen kind. They use `other`, or `spruce` for evergreens, until [city-tree-inventory](city-tree-inventory.md) or [private-and-woodlot-trees](private-and-woodlot-trees.md) supplies a species. Do not guess one.

### Twigs

The framework stops at shoots and hangs its 288 leaf clusters on them. In winter those clusters are gone, which leaves poles. Put one twig spray at each broadleaf cluster point. A spray has five twigs, chosen because fewer reads as a stick and more fills in as a blob at this size. At opposite forms place twigs in pairs at the same node. At alternate forms step them by half the node spacing.

Within 8 m of the camera, draw the twigs as thin three-sided stems. Farther away use crossed cutout cards. The 8 m limit is chosen because a 3 mm twig there is about 0.25 pixel wide in a 720-pixel view: 720 / (2 × 8 × tan 28°) = 84.6 pixels per metre, times 0.003 m. Cards keep average coverage as twigs get thinner than a pixel, so crowns do not vanish or sparkle.

Sprays stay in summer but draw only where the leaf cluster is absent. A spray fades in over the same coverage step that removes its cluster. A tree with coverage 0 shows all 288, one with 0.5 shows 144.

As a target for tuning, wood and twigs should cover 20–45% of the pixels inside a mature broadleaf crown outline. This range is chosen so that sky shows through but the crown still reads as a mass. Willow, elm and small forms belong in the upper half and sparse in the lower half.

### Dead leaves

Take the dormant dry share h from seasonal-phenology. It is 0.2 for oaks and beeches through the winter and 0 for all other deciduous trees. It falls from 25 April to 4 June, and this item does not change that timing.

The share really depends on size. For a tree of height H metres use

m(H) = 0.33 − 0.30 × clamp((H − 5)/10, 0, 1)

This joins the survey's two averages with a straight line, which is chosen because no values between were found. Multiply by a personal factor f from 0.5 to 1.5, taken from the tree's seed, so that neighbours differ. Its average is 1. The share for a tree is

share = (h/0.2) × m(H) × f

At h = 0 the share is 0. At h = 0.2 and f = 1, heights of 5, 7.58, 9.74 and 15 m give 0.33, 0.2526, 0.1878 and 0.03, which is floor(share × 288) = 95, 72, 54 and 8 clusters. The largest possible value is 0.33 × 1.5 = 0.495. The formula gives the owner's 0.2 at 9.33 m, so typical trees agree with it. During autumn multiply the owner's whole dry share by m(H) × f/0.2, and never let green, coloured and dry leaves add to more than 1.

Choose which clusters stay by a score of height in the crown, 0 at the base to 1 at the top, plus 0.35 times a value from 0 to 1 made from the tree, branch path and cluster number. The lowest scores stay. The 0.35 is chosen to give a ragged upper edge instead of a level line. The order never changes during a winter, so leaves do not jump between branches.

Dead leaves are curled to 60% of their summer width, hang 50° below their summer angle and move at 1.3 times the summer leaf flutter. These are chosen to look dry and loose. They hold no snow caps. The shared surface snow may whiten them.

### Snow on a branch

Divide each branch into patches:

- Every evergreen main branch has three, at 25–50%, 50–75% and 75–100% of its length. The framework's evergreen has 32 main branches, so 96 patches.
- Every broadleaf main branch has the same three and every lateral has one. There is also one pad in each main fork. With 12 main branches and 36 laterals that is 36 + 36 + 12 = 84 patches.

A patch is either standing or bare. A standing patch has a thickness that grows with snowfall and shrinks in a thaw.

**Snowfall.** The weather gives 1 cm of new snow for 1 mm of water, or 100 kg/m³. The greatest cap on needles is S × (0.27 + 46/100)/100. That is 5.9 × 0.73/100 = 0.04307 m for spruce and cedar and 6.6 × 0.73/100 = 0.04818 m for pine. On a bare limb of diameter d it is min(0.05, 0.8 × d) m. The factor 0.8 and the 5 cm limit are chosen because a loose ridge cannot stand much taller than its base. With A metres of new snow since the patch began, and greatest cap c,

thickness = c × (1 − exp(−A/c)) × g × slope

- g = 0.6 + 0.4 × height in crown. Upper boughs shelter lower ones. Both numbers are chosen.
- slope is 1 on needles. On bare wood it is the square of the cosine of the limb's angle above horizontal, so 1 at 0°, 0.5 at 45° and 0 at 90°.

With g = 1 and slope = 1, 5 cm of snow gives 0.02958 m on spruce and 0.03106 m on a 6 cm limb. With 15 cm they give 0.04175 m and 0.04589 m. A 1 cm twig holds at most 0.008 m. At A = 0 every cap is 0. Do not draw a cap thinner than 0.002 m, which is chosen because the surface layer's dusting covers thinner snow.

**Unloading.** Let K be the total of this rate over time, per second:

rate = 1/345,600 + max(0, T + 3)/187,000 + (U/156,000 if U ≥ 5 m/s, otherwise 0)

T is air temperature in °C and U is the city wind in m/s. The last two terms are the published scheme. The first is chosen, with an average life of 4 days, so that old snow thins out in calm cold weather. At −3 °C and at exactly 0 m/s only the first term counts.

| T, U | Rate per second | Half of the patches gone in |
|---|---|---|
| −6.3 °C, 4.58 m/s | 2.89352×10⁻⁶ | 66.5 h |
| −6.3 °C, 5 m/s | 3.49448×10⁻⁵ | 5.5 h |
| −6.3 °C, 10 m/s | 6.69961×10⁻⁵ | 2.9 h |
| −6.3 °C, 25 m/s | 1.63150×10⁻⁴ | 1.2 h |
| 0 °C, calm | 1.89363×10⁻⁵ | 10.2 h |
| 2 °C, 10 m/s | 9.37341×10⁻⁵ | 2.1 h |

The simulated weather has no dry windy day today. `weather-system/climate.ts` gives dry hours a fixed monthly mean of at most 4.58 m/s, which is below the threshold. The wind passes 5 m/s only while snow or rain falls and in the one-hour blends beside it: 5.73 m/s in January flurries, 6.875 in steady snow and 13.75 in blowing snow. At −6.3 °C those three rates halve the standing patches in 4.9, 4.1 and 2.1 h. So wind clears boughs during a storm while new snow refills them, and what is left stays white for days until a thaw. If a later weather item adds dry wind, the same rule clears trees on a windy day.

**When a patch falls.** Give each patch a fixed number v between 0 and 1, made from the tree ID, branch path, patch number and the start time of its snow. It falls when K has grown by −ln(v) since that start. This makes the number of patches follow the published rate while each patch lets go whole. A bare patch starts again at the next 2-hour block of the clock that contains at least 0.1 mm of snow water. Both numbers are chosen, so that boughs refill during a long storm.

**Thaw.** Above 0 °C take 0.01 m of thickness per hour for each degree, chosen so that a full cap goes in about two hours at 2 °C. A patch at zero thickness is bare. The present surface layer clears 5 cm of ground snow in half an hour above 0 °C, so for now trees can stay white longer than the lawn. The snow-cover item must settle that.

**History.** Add up A, K and thaw in hourly steps from 00:00 on 1 October in Toronto to now, using exact snowfall totals and the temperature and wind at the middle of each hour. Interpolate inside the current hour. Stop at the end of 31 May. That is 243 days or 5,832 steps, and 244 days or 5,856 steps in a winter with 29 February. Keep a running table and rebuild it only when the clock goes backwards or the weather record changes. Any instant can then be worked out without having played through it.

While the sky is automatic, `environment-state` takes its snow, temperature and wind from the simulated weather, which replaces the live report, so the table applies. While the sky is set by hand, `environment-state` skips the simulated weather and there is no history to add up. Then use the current `snowDepthM` as A and set K and thaw to 0. Today that depth is 0.05 m while the hand-set sky is Snow and 0 for every other sky, so caps leave when the player changes the sky. This is a fallback and not a melt, so it makes no clumps. When the sky returns to automatic, use the table. Fade between the two results over 2 s of real time.

A worked storm is 6 h at 2.5 mm/h, −6.3 °C and 2 m/s, then 3 h of dry wind at 10 m/s. A = 0.15 m. K = 6 × 3,600 × 2.89352×10⁻⁶ + 3 × 3,600 × 6.69961×10⁻⁵ = 0.0625 + 0.72356 = 0.78606. I ran these rules on 200,000 random patches in a small script outside the game. After the snow 97.9% were standing, and after the wind 47.6%.

### Bending

A branch sags in proportion to its snow. With every patch full, the tip drops by 6° for spruce, 8° for pine, 14° for cedar and 2° for bare wood, measured at the trunk. These are chosen, with cedar largest because its upright fans splay open. On a 2.904 m spruce branch 6° moves the tip 0.304 m. Sag is added to the framework's wind bend. The trunk and collision never move.

When a patch falls, the branch moves to its new sag as

offset = old offset × exp(−4t) × cos(2πt/0.9)

with t in seconds. It passes its new position at 0.225 s, overshoots by 16.5% at 0.45 s and stops at 1.5 s. The spring is chosen to look light and quick for a bough of this size.

### Falling snow

Everything in this section is chosen, apart from gravity and the drag equation.

1. **Let go, 0 s.** The cap breaks into 3–7 clumps, 4–16 cm across, and up to 12 powder puffs. The cap is removed in the same frame that the clumps appear in its shape.
2. **Fall.** Clumps fall with air drag. With drag coefficient 1 and air at 1.3 kg/m³, a 10 cm clump has a top speed of 10.03 m/s. It reaches the ground from 2, 5 and 8 m in 0.66, 1.09 and 1.45 s. Powder sinks at 0.8 m/s, moves with the local wind and fades over 2.5 s.
3. **Hit a lower branch.** The clump splits once into two smaller ones. The patch it hits falls with it half of the time. One release can bring down at most eight more patches in this way.
4. **Land.** The clump breaks into a small mound on the ground or a splash of powder on anything else.

In wind, a patch that is due waits for the next local gust of at least 0.6 from the wind field, for at most 12 s, which is one gust cycle there. Without gusts it waits a part of those 12 s set by its own number. So shedding comes in bursts with the gusts.

Draw at most 24 releases, 240 clumps and 600 puffs at once, nearest first. A patch beyond 60 m, outside the view or over the limit shrinks away over 0.6 s without clumps. If the clock jumps by more than 10 game minutes in one frame, change to the new state behind the jump and draw no falls.

### Knocks

| Cause | Which patches | Strength a |
|---|---|---|
| Player, or a resident whose body is loaded near the player, moves into a branch at 0.5 m/s or more | all on that branch | 1 |
| Same knock, other branches in the same whorl | theirs | 0.25 |
| Punch on a trunk of radius r | all on the tree | min(1, (0.085/r)²) |
| Vehicle hitting a trunk with impulse J, in N·s | all on the tree | min(1, J/2,000 × min(1, (0.085/r)²)) |
| Thrown object crossing a branch, or a bullet once an item adds guns | patches within 0.5 m of the hit | 1 |
| Climber or animal on a branch | all on that branch | set by the caller, 0 to 1 |

A patch falls if its number for that knock is below a. Below a = 0.05 nothing happens. Here r is the framework's visible stem radius at 1.3 m, not the collision circle. On present map rows the circle is often wider: row 3784 has a 0.302 m circle around a 0.111 m stem, so the fist stops at the circle and the strength uses the stem. A stem of 0.085 m or less gives 1 for a punch. The 22.2 cm trunk by the Ring Road view has r = 0.111 m and gives 0.585. A trunk with r = 0.38 m gives 0.050, and anything thicker ignores a fist. A 1,500 kg car stopped from 5 m/s has J = 7,500 N·s and gives 1 on that 22.2 cm tree and 0.301 at r = 0.3 m. The values 2,000 N·s, 0.5 m/s, 0.5 m and 0.25 are chosen to make small trees lively and big ones calm.

Release after a trunk knock is delayed by path length/40 m/s plus up to 0.25 s, so the tree does not empty in a single frame. One branch can be knocked once in 0.6 s.

Branches are not solid, so a thrown object raises no `impact` event on one. Sweep its path each frame against the framework's branch triggers near it. The game has no guns today. That row is a rule for a future caller of `shake`.

### One timeline: punching a snowy tree

- **0 s:** left click starts the normal punch. There is no new control and no prompt.
- **0.133–0.32 s:** the existing contact window. If the fist meets the trunk, this item gets one knock. If it meets nothing, no snow moves.
- **Contact to about 0.5 s:** the first caps let go, nearest to the trunk first.
- **0.48 s:** the player can move on, as after any punch. Snow does not lengthen the recovery.
- **About 1–2 s after contact:** clumps land. They break on the player's head and shoulders with no damage, push, stagger or loss of speed.

Brushing a bough has no press. The snow falls in the frame the body enters the branch, and the player keeps full speed.

## States and edge cases

- **Bodies.** The tree does not move and takes no damage. Branches stay passable. A clump that touches a player, resident, animal or vehicle breaks there. It applies no force and starts no fight, crime or complaint.
- **Residents.** Only people whose bodies are loaded near the player can brush a bough. They do not notice, remember, talk about or gossip about falling snow, so this item adds no perception event, memory or line of speech.
- **Walls, roofs, glass and doors.** Stop each clump at the first solid surface along its path. The physics world holds walls, glass, doors and ground but no building roof tops, so milestone 4 adds a roof-height query (see Changes to existing code). Snow from a bough over a roof lands at that height. Until a roof's data has loaded, end the clump as powder at the wall top and never drop it through the building. Through a window the fall is seen but does not enter. An open door lets in only what falls through the opening. A branch cannot be brushed through a wall.
- **Floors.** Look for ground below the clump, not at the player's height. Trees beside bridges and ramps drop snow to the right level.
- **Partly loaded.** Until a tree's winter parts are ready, keep the last complete crown. Never show summer leaves or bare poles for a moment. If a load fails, catch the error inside this feature, log it once, keep that crown and leave other trees working. Setup must not throw because of its own files: one setup error stops every feature and the map.
- **Late results.** Each load and knock carries the start number of the service and the tree's revision. Ignore a result from an earlier start or for a tree that has been removed.
- **Restart.** Stop removes caps, clumps, sounds and listeners. Start works out the same trees again from the weather, the seed and the saved knocks.
- **Saved knocks.** Save the latest 256 knocked trees as tree ID, patch numbers and time. Drop an entry when its patches have refilled. The number is chosen to cover a long walk in a small save. Give the feature a save `version`, an `accepts` check and a `save()`, and call `ctx.checkpoint()` after a knock. If a save is damaged, `save-state` rejects it, logs one warning and keeps the damaged copy without overwriting it. Show the snow the weather gives. New knocks then last only until the page closes.
- **Pruned or broken trees.** Remove the patches of a missing branch first, then apply the season. A limb that breaks off passes its snow to its new owner as weight and drops the caps at once.
- **Freezing rain.** It adds no snow and removes none. The ice storm item owns the ice.
- **Snow in leaf.** A storm in October or May loads only wood that the leaves leave clear. This spec does not model leafy trees catching snow.
- **Pause.** Clumps, springs and sounds stop and continue. A pause creates no falls.
- **Reduced motion.** Remove the overshoot and powder drift. Clumps still fall.
- **Several knocks at once.** Each patch can fall only once. The first event to claim it wins.
- **Camera inside a crown.** `src/trees.ts` opens wood and leaves between the lens and the player with its `sitter` values. Sprays, caps, clumps and powder must use the same opening, or snow would hide the player where leaves do not.
- **Flight and travel.** The view from above uses the same standing patches. Nothing falls during fast travel.

## Interfaces

### Files and service

Put code in `src/things/winter-trees/`, Blender sources and checks in `tools/things/winter-trees/` and exports in `public/assets/things/winter-trees/`. Register once through `thing.ts` as described in [feature-modules](feature-modules.md). Serve other items through `ctx.get('winter-trees')`:

- `form(record)` returns the winter form. `registerForm(form)` adds one and returns a function that removes it. It throws for a repeated name or a missing field.
- `load(id)` returns snow mass in kg, the part of patches standing, mean thickness in m and a revision.
- `branchLoad(id, path)` returns mass in kg, length and diameter in m, sag in radians and standing patches.
- `addLoad(owner, id, path, kg)` lets another item bend a branch further. It returns a release function.
- `shake(id, {path, strength, cause, eventId})` returns the patches that will fall and their mass. A repeated `eventId` does nothing. `cause` is one of `brush`, `punch`, `vehicle`, `object`, `climber` or `animal`. It throws `RangeError` for a strength outside 0 to 1 and `TypeError` for an unknown cause, tree or path, so a caller's mistake is not silent.
- `subscribe(owner, fn)` reports `shed`, `landed` and `refilled` after the frame's own work. An error in one listener is caught, logged once with its owner and does not stop the others. Listeners must queue slow work. `landed` has position, mass in kg, radius in m and the surface hit.

A patch's mass is its thickness × 100 kg/m³ × its area. For needles the area is patch length × 0.5 m, a chosen bough width. For bare wood the width is the limb diameter.

### What this item uses

The host does not let a required feature be absent. `src/things/feature-modules/index.ts` throws when an ID in `requires` is not installed, when `ctx.get` asks for an ID outside `requires`, and when any `setup` throws. Each of these stops every feature and the map. So do not register this item until tree-framework is built and merged. Until then the game keeps today's trees.

List these in `requires`: `feature-modules`, `game-clock`, `environment-state`, `weather-system`, `wind-field`, `surface-weather-layer`, `seasonal-phenology`, `physics-and-ragdoll`, `audio-system`, `level-of-detail`, `save-state` and `tree-framework`. Add `snow-cover-accumulation` only when it is installed, using the `installed(id)` test in `src/things/seasonal-phenology/thing.ts`. If a required feature throws later in its `update`, the host releases it and this item together. The framework must then draw its own crown without help from here.

| Need | Provider | If it has no answer for a tree or time |
|---|---|---|
| Skeleton, seasons, branch frames, non-solid branch triggers | tree-framework: `registerSpecies`, `setSeason`, `branch`, `sockets`, `within`, `updateTree`. Specified, not built | Keep the last complete crown. Do not hide leaves on the old models, because their distant copies have no branches. |
| Dry share, dormancy, evergreen status | seasonal-phenology `plant` | Show the framework's default leaves. |
| Snowfall, temperature, wind history | weather-system `totals`, `at`, `current` | Use the current `snowDepthM`, as for a hand-set sky. |
| Gusts and local wind | wind-field `sample` | Gust is 0 when wind is pinned or calm. Spread falls over 12 s. |
| Snow colour and ground depth | surface-weather-layer `sample` | Use the global snow amount × 0.05 m. |
| Ground for fallen snow | snow-cover-accumulation. Not built, optional | See below. |
| Impacts and rays | physics-and-ragdoll `on('impact')`, `ray`, `sweep` | No vehicle or thrown-object knock. Brushing and punching still work. |
| Sound | audio-system `register` | Silent. |
| Detail choice | level-of-detail `registerPart`, `select` | Follow the framework's own fallback. |

Tree-framework describes `setSeason` channels for the whole tree. This item needs a sag for each main branch and an order for the kept clusters. Extend the channel to accept values by branch path and an optional score list. A single number must keep working.

**Snow-cover-accumulation has no spec.** From its wishlist entry it will track snow depth on the ground. This item needs two calls from it: `deposit(point, kg, radiusM)` for clumps that land, and a depth reading for the ground under a tree. Until it exists, draw a flat mound for each landed clump for 60 s, at most 64 at once, fading over the last 10 s. Never change a stored ground depth from here.

### Changes to existing code

- `resolveStrike` in `src/connections.ts` calls `solidStrike`, which returns early when the thing hit has no damage surface. Trees have none, so a punch on a tree is a miss today. When the first hit is a tree, make `solidStrike` return an effect that calls `shake`. `resolveStrike` commits that effect through the strike token, which also counts it as a contact, so call nothing directly and nothing when `isolated` is true. `solidStrike` also returns early when damage-model or the solver is absent, and a tree punch then stays a miss. It accepts a reach of 0.18–1.28 m. Results for people, walls and cars must not change.
- `src/physics.ts` and `src/things/world-streaming/local.ts` add tree circles with no tree ID. Their static bodies have owner `world`, material `wall` and an `outdoor/…` ID that holds the centre, radius, base and top. Posts and masts use the same form. Find candidates with `within(x, z, 0.5)`, then accept only a tree whose centre and collision radius both match the ID within 0.01 m, a chosen allowance for rounding. Ignore everything else, so a car hitting a lamp post beside a tree shakes nothing. Do not change the circles.
- `src/things/environment-state/geometry.ts` finds the highest roof triangle over a point in `roofs().sample`, but returns only exposure and clear sky. In milestone 4 add `top(point)` to that index, which returns the roof height or `null`, and expose it through the environment service.
- `src/main.ts` puts each feature's test controls on `window.walk`. Add a `winterTreesQA` getter there, beside `phenologyQA` and `windQA`.
- `src/trees.ts` tints leaves by `frost*.442`. The framework already replaces this for its trees. Where caps are drawn, reduce surface snow on the same needles to 15%, a chosen amount that keeps green visible between caps without whitening twice.
- `src/aerial.ts` draws every crown as a green shape. The framework replaces it. Give that replacement the winter form and the standing part.
- Keep `tests/trees.test.mjs`, `aerial-trees.test.mjs`, `hazel-trees.test.mjs`, `streets-trees.test.mjs` and `wind-field.test.mjs` passing.

### Items that use this one

None of these is built. Only `ice-storm-glaze` lists `winter-trees` as a dependency in the wishlist. The others are likely callers.

- `ice-storm-glaze` reads branch length and diameter, adds ice weight with `addLoad` and decides when limbs snap.
- `destructible-vegetation` and `fallen-branches-and-tree-litter` read `branchLoad` when a limb breaks.
- `tree-climbing`, `songbirds` and `squirrels-and-chipmunks` call `shake`.
- `snow-on-objects` draws snow on benches, cars and signs and may listen to `landed`.
- `blowing-snow-and-drifts` may listen to `shed`.
- `spring-melt` takes over the thaw rate when it exists.

### Test controls

On a local test page provide `walk.winterTreesQA` and `registerCapture('winter-trees', adapter)`. None of these exists yet, and milestone 1 delivers the page control, the adapter, `stage`, `fault`, `restart` and `counts`. `history` and `caps` come with milestone 3 and `shake` with milestone 4. Controls are `stage(records)` for one or more temporary trees, `history(rows)` for hourly rows of snow, temperature and wind, `personal(value)` to fix f, `patches(id)`, `shake`, `step(seconds)`, `detail('automatic' | 'full')`, `caps(on)`, `fault(stage)`, `restart()` and `counts()`. Publish `winter-trees/ready` after the visible trees are complete.

`stage` returns a function that removes its trees. A record has a fixed ID, seed, species, position, height, optional stem radius and optional yaw for its first main branch. A record that names a map row replaces that row and keeps its collision circle. Other records get the framework's circle for a new row. `history(null)` clears the rows. While rows are set they replace both the simulated table and the hand-set sky rule, because the harness always sets the sky by hand first. Staged trees and rows vanish on reload, so a check that reloads must apply the same ones again.

## Coverage

The two city tree lists hold 124,470 standing trees, 47,186 in Waterloo and 77,284 in Kitchener. I counted each form from the genus in the [phenology survey groups](../../tools/world/findings/spec-seasonal-phenology/groups.ndjson). Where the genus was missing or misspelled but the common name was plain, I used the common name. That moves 407 trees from `other` to small and 271 to elm in the two cities together.

| Form | Waterloo | Kitchener |
|---|---|---|
| maple | 15,118 | 28,352 |
| small | 7,700 | 10,535 |
| linden | 3,431 | 7,072 |
| locust | 3,590 | 4,190 |
| oak, with pin oak | 2,641 | 5,005 |
| elm | 2,959 | 4,297 |
| spruce | 1,616 | 3,852 |
| sparse | 2,231 | 2,311 |
| pine | 719 | 1,740 |
| beech | 1,584 | 425 |
| cedar | 647 | 989 |
| ash | 779 | 587 |
| larch | 314 | 150 |
| birch | 304 | 120 |
| willow | 43 | 231 |
| other | 3,510 | 7,428 |

The oak row includes 111 pin oaks, 10 in Waterloo and 101 in Kitchener. Only 326 of the beech row are true beeches with dead leaves, 213 and 113. The `other` row holds planes, tulip trees, poplars, unknown names and misspelled genera. Correct the misspellings through the inventory's species list and not here.

The present map draws 16,190 trees: 14,501 broadleaf and 1,689 evergreen. All of them must use this item once the framework binds them. The rules are the same on campus, streets, parks, private land and woodlots, in walking and flight views. Trees added later need only a species or a kind. This item adds no trees.

Each part of the request is covered: leafless crowns and real branching by milestone 1, dead leaves by milestone 2, snow on branches and conifers by milestone 3, and falling clumps in wind or when shaken by milestone 4.

## Art direction

**Wood and twigs.** Use the framework's bark. Twigs are darker and redder than limbs: maple #6b4a40, linden #5f4038 with red buds #8a3b35, beech #7b6a5c with 2 cm pointed buds, ash #7d766a, willow #b79a45, birch #4a3530 and others #63544a. These colours are chosen by eye from the descriptions and the linden photo. Avoid black, which turns crowns into cutouts against an overcast sky.

**Dead leaves.** Oak is dull leather brown, #7d5a3c with #9a7350 on the back. Beech is paler, #b8946a with #cbb088. Both are chosen. They are matt, with roughness 0.85, and let a little low sun through. They must not look like orange autumn leaves.

**Remains.** Linden bracts are #b5793c and nutlets #6e675a, after the photo. Locust pods are flat, twisted and dark brown, #43291f. Larch cones are 2 cm across and sit upright on the twig.

**Snow.** Use the surface layer's snow colour, linear (0.89, 0.92, 0.96), and roughness 0.86. Caps are soft, uneven pillows with a rounded lower lip. They cover the top of the bough, and 40% of the bough width stays green at the edges and underneath. On bare limbs the ridge is narrower than the limb. No cap has a hard outline or an icicle. Falling clumps are rough lumps, never spheres.

**Sound.** Make three takes each of a soft heavy drop and a light hiss of powder. The sound is dull, with most energy below 800 Hz and no crunch. It carries 12 m, at most three play at once and dead leaves add a faint dry rattle in wind above 5 m/s. These limits are chosen to keep a park quiet. Residents do not react to the sounds.

**Models.** Build in Blender one spray for each broadleaf form, three evergreen caps, two limb ridges, one fork pad and three clumps. Export them through [asset-pipeline](asset-pipeline.md).

**Budgets for each tree and pass.** These are chosen to fit inside the framework's limits of 8,192, 2,048 and 8 triangles while the leaf clusters are absent.

| Level | Broadleaf | Evergreen |
|---|---|---|
| L0 | 288 sprays × 8 + 84 patches × 24 = 4,320 | 96 × 24 = 2,304 |
| L1 | 288 × 2 + 84 × 6 = 1,080 | 96 × 6 = 576 |
| L2 | none added | none added |

The thin stems within 8 m replace cards for at most 16 sprays, at 5 × 6 = 30 triangles each. That adds 16 × (30 − 8) = 352 triangles. If wood and winter parts together exceed the framework's limit, simplify the hidden inner sprays.

At L2 the framework's distant image takes a bare crown and a snow mask from this item, mixed by the tree's own standing part. Use one 2,048 square map for twigs, caps and clumps and one for distant crowns. Each is 5.592432 MB in BC7 or ASTC 4×4, so 11.184864 MB in total. Add at most 10 draws in a view: sprays, broadleaf caps and evergreen caps at two levels, sprays in shadow at two levels, clumps and powder.

The draw, time and falling-snow limits in this spec are chosen. Nobody has timed this work. Before milestone 1 the builder must measure frame time, draws and triangles at the four original views with the framework on and this item absent, and record them as the baseline.

Work out the visible trees first. Update other trees in slices of at most 0.2 ms a frame. Until a distant tree has its own result, use the city average from the same hourly rules.

## Milestones

```json
[
  {"title":"Bare crowns with each tree's own branching","goal":"Add the winter forms, fine twigs and winter remains to framework trees, so leafless crowns read as real species near and far."},
  {"title":"Dead leaves held on oaks and beeches","goal":"Keep the right share of dry leaves by tree size, on the lower branches first, from autumn until the spring drop."},
  {"title":"Snow on branches and conifers after storms","goal":"Work out snow on every patch from the weather record and draw caps, limb ridges and sagging boughs that build, thin and thaw."},
  {"title":"Snow falling in clumps from wind and knocks","goal":"Release patches in gusts and from brushing, punches, vehicles and other callers, with clumps, powder, spring-back, sound and saved knocks."},
  {"title":"The whole map, all distances and recovery","goal":"Bind every tree in walking and flight views, prove that reduced detail matches full detail, meet the budgets and recover from failures."}
]
```

Tree-framework must be merged before milestone 1. Each milestone leaves a complete game. After 1, bound trees are bare in winter and the surface layer still whitens them. After 2, oaks and beeches keep dead leaves. After 3, caps follow the weather and shrink away over 0.6 s without clumps, and knocks do nothing. After 4, falls and knocks work on every bound tree near the player. Milestone 5 binds the rest.

## Acceptance checks

None of these checks has been run. Expected values come from the formulas above, the map data and the code. The builder writes `node tools/things/winter-trees/check.mjs --case N --out DIR` and records each result.

**Setup for all checks.** Use a fresh Chrome context on Ralph at 1280 × 720, pixel ratio 1, empty storage and `seed:17`. The harness has no field for reduced motion, so the check script sets `reducedMotion:'no-preference'` on its own browser context. Use the capture harness with `when:'2026-01-16T12:00:00-05:00'`, which is 1768582800000, `sky:'Overcast'`, and matching `game-clock` and `environment-state` fixtures. Unless a check says otherwise it is dry and −6.3 °C, the `wind-field` fixture has `base:[2,0]` m/s, and no keys are held. Do not pin wind through `environment-state`, because a pinned wind has no gusts. The harness always sets a manual sky. `history` replaces it for this item. Where a check needs simulated weather, add the existing fixture `weather-system:{automatic:true}` and wait for `weather-system/published`. Wait for terrain, fonts, `environment-state/published`, `wind-field/published`, `tree-framework/ready` and `winter-trees/ready`, in that order. The last two gates do not exist today: tree-framework and milestone 1 of this item deliver them, so none of these checks can run before then. Advance motion with `winterTreesQA.step` in steps of 1/60 s. Fixed cameras have a 56° vertical view. Coordinates are metres east and south, then height where given. Angles are yaw and pitch in radians.

**Views.**

- **Park:** player (−727,−688), ground 15.9, yaw 0, pitch −0.18. The tree is row 3784 at (−728.98,−692.6), 9.74 m tall.
- **Park Wide:** camera (−729,34,−664), yaw 0, pitch 0.43.
- **Street:** player (1072,−638), ground 1.65, yaw 0, pitch −0.15. It shows broadleaf row 11742 at (1074,−643.57), 7.58 m tall, and conifer row 7372 at (1066.89,−658.98), 13.83 m tall.
- **Street Wide:** camera (1074,26,−625), yaw 0, pitch 0.6.
- **Field:** player (−707,−592), yaw 0, pitch −0.1, on Playing Field 7. In the map data the 80 m square centred on (−707,−630) has no tree, building, road, water or parking. Street and Park have no such room. Nobody has stood here in the game.
- **Field Wide:** camera (−707,61,−570), yaw 0, pitch 0.76, about 45 m above the field if the ground is near Park's 15.9 m. The builder must read the ground height and correct the camera by the difference.

Fixed cameras look down with a positive pitch. A player looks up with a negative one.

**Storm** means `history` with 6 hourly rows of 2.5 mm, −6.3 °C and 2 m/s ending at the case time. **Windy storm** is Storm followed by 3 dry hours at 10 m/s, with the last hour ending at the case time.

1. **Milestone 1, player view.** At Park, use `stage` to replace row 3784 in turn with a sugar maple, white ash, linden, thornless honey locust, red oak, pin oak, American elm, birch and weeping willow at the same height. Coverage is 0 for all except the two oaks, whose dead leaves are hidden for this check. Expect 288 sprays on each. Read the branch frames and require opposite twig pairs only on maple and ash. Require the first main branches of oak and elm at 15° and 65° within 2°. A viewer given nine unlabelled pictures and the form table must match at least seven.

2. **Milestone 1, wide view.** At Park Wide in the same sequence, measure wood and twig pixels inside the crown outline. Expect 20–45%, with elm above sparse. Set the same maple to 15 July and overlay its wood on the January picture. Every main branch must agree within 1 pixel.

3. **Milestone 1, edge case.** At Street set coverage to 0, 0.5 and 1 on row 11742 and expect 288, 144 and 0 sprays. Stage a tree with an unknown species and expect the form `other`. Delay the winter parts by 3 s and require the earlier crown until they arrive, with no frame of bare poles. Then call `fault('parts')` and `restart()` and expect the framework's own complete crowns, one message, a started map and no uncaught error. Tree-framework cannot be removed on its own, because the host stops the whole map when a required feature is absent. Instead run the build from before this item was registered and expect today's trees.

4. **Milestone 2, player view.** At Street fix f at 1 and stage a red oak at the position of row 11742 with heights of 5, 7.58, 9.74 and 15 m. Expect 95, 72, 54 and 8 dry clusters. At 7.58 m the average crown height of the kept clusters must be at least 0.2 lower than that of all clusters. A sugar maple must have none. The leaves must look dry and brown and not like autumn colour.

5. **Milestone 2, wide view.** At Field Wide stage 24 beeches 12 m apart in six columns from x −737 to −677 and four rows from z −648 to −612. Alternate heights of 5 and 15 m, 12 of each. With f from their seeds, expect every small tree at 47–142 clusters and every large one at 4–12. The small trees must be clearly browner in the picture.

6. **Milestone 2, edge case.** At Street use the 7.58 m oak with f = 1 and the existing fixture `seasonal-phenology:{march:0,september:0}`, because the normal 2026 autumn runs one day late. Step the date from 16 January to 24 April and require the same 72 cluster IDs. On 4 June expect none. On 10 November at noon expect the owner's coloured share of 0.5, and a dry share of 0.1 × 0.2526/0.2 = 0.1263, with a sum below 1.

7. **Milestone 3, player view.** At Street apply Storm. Expect A = 0.15 m within 0.000001. On the conifer, a patch that has stood since the start with g = 1 must be 0.04175 m thick within 0.0001. A level 6 cm limb gives 0.04589 m. Conifer boughs must sag by 6° × their snow share. White caps, green undersides and thin limb ridges must all be visible from the player camera.

8. **Milestone 3, wide view.** At Field Wide stage 100 spruces of 6 m in a 10 × 10 grid with 8 m spacing, from x −743 to −671 and z −666 to −594, which gives 9,600 patches. After Storm expect 97.9% standing, and after Windy storm 47.6%, each within 2 percentage points. Reload the page, apply the same staged records and rows again, and require the same patch IDs. Then go to the instant directly and by stepping each hour, and require identical results.

9. **Milestone 3, edge case.** At Street test `history` limits. Zero snow gives zero caps. After Storm, one hour at 2 °C lowers a full spruce cap by 0.02 m, and three hours leave no cap. At 4.999 and 5 m/s expect rates of 2.89352×10⁻⁶ and 3.49448×10⁻⁵ per second. Clear the rows with `history(null)`, set the sky by hand to Snow, which gives `snowDepthM` 0.05 m, and expect 0.02958 m on a spruce patch with g = 1 and every patch standing. Set it to Overcast and expect bare boughs after a 2 s fade with no clumps. Return the sky to automatic and require a 2 s fade to the simulated table with no jump.

10. **Milestone 4, player view, brushing.** The conifer in Street cannot serve here, because its lowest boughs start 2.16 m up, above the player's head. On the field stage a 6 m spruce at (−707,−600) with its first main branch turned south, and apply Storm. Its lowest boughs start 0.94 m up with tips at 1.11 m before sag, and its crown radius is 0.21 × 6 = 1.26 m. Place the player at (−707,−597) at ground height, yaw 0, and hold W. The game walks at 1.93 m/s. The player's radius is 0.3 m, so contact should come after 3 − 1.26 − 0.3 = 1.44 m, about 0.83 s with the normal start-up. Require the touched branch to empty in the contact frame, the player's speed and health not to change, and the bough to overshoot by 16.5% within 2 points at 0.45 s. Keep W held until the trunk stops the player, then call `shake` on the whole tree at strength 1. Clumps must break on the player.

11. **Milestone 4, player and wide views, punch.** Apply Storm and place the player 0.8 m south of the trunk of row 3784, facing it with yaw 0. Stage it as a maple with the same diameter, so the stem has r = 0.111 m and the row keeps its 0.302 m circle. The player's nearest clear distance is 0.602 m. Click once at 0 s. Expect one knock between 0.133 and 0.32 s with strength 0.585, normal recovery at 0.48 s and falling snow visible from Park Wide. Over 200 forced event numbers the average part of standing patches that falls must be 58.5% within 3 points, without counting patches hit from above. Click again facing away and expect no knock. On the field stage a new maple with r = 0.45 m, whose foot circle is about 0.585 m, stand 1 m from its centre and punch. Expect a contact and no falling snow. Punch a resident who is in `crowd.selected`, a wall and a car and require the same results as before this item.

12. **Milestone 4, wind and limits.** At Street apply Windy storm and continue for 60 s with the `wind-field` fixture at `base:[10,0]`, adding a `pulse` where a gust must come at a known time. Do not pin wind in `environment-state`. Require each release with gust 0.6 or more, or at 12 s after it was due. Send an `impact` event of 7,500 N·s, with a car as one body and the static ID of a staged trunk with r = 0.3 m as the other, and expect strength 0.301. Send the same event for a lamp post beside a tree and expect nothing. At Field stage 40 spruces of 6 m in eight columns from x −735 to −679 and five rows from z −632 to −600, 8 m apart, so all are within 60 m of the player. Shake all 40 loaded trees in one frame and expect no more than 24 releases, 240 clumps and 600 puffs. Jump the clock by one hour and expect no clumps.

13. **Milestone 4, edge case, surfaces and saving.** Near Street stage a loaded 22 m spruce at (1084.5,−613.6), 2 m from the east wall of house 219957249, which is 6.62 m tall. The spruce's crown radius is 4.62 m, and about 3.5 m at roof height, so its boughs pass over the roof. In the map data the nearest path is 2.86 m away and no other tree is within 6 m. If something there blocks it in the game, move along the wall and record the point. Shake the tree and require no clump inside the wall, and powder at the roof height given by `top`. The builder must also choose an enterable building with a real window, record it, stage a spruce outside, watch through the glass and require no snow indoors. Empty the tree, reload, apply the same staged tree and rows again and require it still empty. Add one 2-hour block of 1 mm of snow and require it to refill. Use a damaged save and expect the weather's snow, one warning from `save-state`, the damaged copy unchanged and no crash.

14. **Milestone 5, matching detail.** At Park, Park Wide, Street and Street Wide, compare `automatic` with `full` in four states: bare, dead leaves, Storm and Windy storm. That is 4 × 4 = 16 pairs. Freeze motion. The largest difference allowed is 3 of 255 in any colour channel at any pixel. Then walk from (−727,−620) north to Park at (−727,−688) with caps on, 68 m at the game's 1.93 m/s, about 35 s. The map data shows no building or trunk within 1.5 m of that line. A straight walk to Street would pass through two houses. No patch may appear or vanish without a release.

15. **Milestone 5, whole map and flight.** Visit all 141 terrain tiles after Windy storm. Require 16,190 trees, each with one form, and no summer leaves on a deciduous tree. For ten trees read the standing patches while walking and then in the overhead flight view. They must match. Travel from Park to Arts Quad and require no falls and no summer trees on landing.

16. **Milestone 5, cost.** At the four views after Storm, take 600 warm frames with the item off and on, using native `performance.now` saved before the harness starts and a one-pixel readback. The chosen limits are 1.0 ms added at the median and 2.5 ms at the 95th percentile, including a 40-tree shake. Require at most 10 added draws, 11.184864 MB of maps and the triangle counts in Art direction. Measure the item-off baseline first and record it. If the framework alone already misses the frame target, report that before tuning this item. The 40-tree shake uses the grid from check 12 at Field. Building the full table of 5,856 hours, the leap-year length, must take at most 50 ms in total, split so that no frame loses more than 2 ms.

17. **Milestone 5, recovery.** At Street and Street Wide use `fault` to fail the parts, the maps, the weather table and the sound in turn, with `restart()` after each. Each fault is raised and caught inside this feature. An error that escaped `setup` would stop the map, and one that escaped `update` would stop this item and everything that requires it. Require the last complete crown or plain bare trees, one message each and every other feature running. Stop twice, restart and deliver a result from the earlier start. Require no duplicate caps, listeners or sounds.

A person with the running game must also judge the chosen motion and look: the fall, spring-back and powder, the sag angles, the number of falls in a windy park, the dead leaf colours, the sound, and whether crowns match photos of local trees.

## Out of scope

- Tree positions, species records and trunk sizes belong to the inventory, private tree and species items.
- Leaf fall, autumn colour and spring growth belong to fall-colour, spring-bloom-sequence and seasonal-phenology.
- Ice coating, bent birches and snapped limbs belong to ice-storm-glaze and destructible-vegetation.
- Snow on the ground, roofs, cars and benches belongs to snow-cover-accumulation and snow-on-objects.
- Falling snowflakes belong to snowfall-rendering.
- Climbing belongs to tree-climbing.
- Snow on clothing, cold and wetness belong to the weather body and temperature items.
- Leaves on hornbeam and ironwood stay off, because seasonal-phenology gives them no dry share. That owner may add one.
