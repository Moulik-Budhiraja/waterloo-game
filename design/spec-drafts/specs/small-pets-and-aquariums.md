# Small pets, birds, reptiles and fish tanks

## Summary

About one home in six keeps a rabbit, guinea pig, hamster, ferret, budgie, cockatiel, conure, grey parrot, bearded dragon, leopard gecko, corn snake, ball python or an aquarium of fish. Each animal has a fixed owner, coat, name, enclosure and routine, and each enclosure visibly runs low on food, water and cleanliness until a resident or the player looks after it. Doors and lids open, so animals escape, hide, get caught and are carried off. Glass cracks, leaks and bursts, water runs over the floor, and stranded fish can be saved. Everything taken or broken belongs to somebody, and the change survives a reload.

## References

This item's basis is place. No gameplay footage was timed, so timings come from other specs or are chosen.

- [Made in CA, pet ownership in Canada](https://madeinca.ca/pet-ownership-statistics-canada/), updated 22 January 2026, names no survey. Household shares: 7% fish, 4% birds, 3% rabbits or hamsters, 1% all others. 8.51 million fish (2024).
- [American Pet Products Association, birds and small animals](https://americanpetproducts.org/news/appa-releases-comprehensive-2025-report-on-bird-small-animal-horse-ownership), 3 December 2025, United States. Small animal owners: 37% rabbits, 23% guinea pigs, 18% hamsters. Bird owners: 28% parakeets, 19% cockatiels. Take the ratios.
- [APPA fish and reptile report](https://www.digitaljournal.com/pr/news/access-newswire/beyond-dogs-cats-new-appa-1763305237.html), 16 December 2026. Of reptile owners 34% have lizards and 24% snakes, and Gen Z makes up 41% of snake owners.
- [City of Waterloo animal control bylaw 2009-047](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/animal-control-bylaw/), last amended 12 June 2023. Every rabbit, ferret, rat or mouse needs its own escape-proof cage with 0.6 square metres, and none may run at large. Venomous snakes are banned.
- [Kitchener Chapter 408 as copied for West Lincoln](https://pub-westlincoln.escribemeetings.com/filestream.ashx?DocumentId=6462), undated, read only as a search summary. It allows non-venomous snakes under 3 m and lizards under 2 m.
- University of Waterloo residence contracts: [undergraduate 2025 to 2026](https://uwaterloo.ca/campus-housing/sites/default/files/uploads/documents/2025-2026-campus-housing-undergraduate-tc-remediated-1.pdf), [graduate 2026 to 2027](https://uwaterloo.ca/campus-housing/sites/default/files/uploads/documents/2026-2027-grad-single-term-tc-remediated.pdf) and [family 2026 to 2027](https://uwaterloo.ca/campus-housing/sites/default/files/uploads/documents/2026-2027-family-housing-remediated.pdf). Section 11.6 bans every non-service animal, even fish, from single residences. Only designated Columbia Lake Village North family units allow pets.
- [HabitatCalc, filled aquarium weights](https://habitatcalc.com/guides/how-much-does-a-filled-aquarium-weigh/), reviewed 14 September 2026, copying Aqueon's chart.
- [Merck Veterinary Manual, a home for a ferret](https://www.merckvetmanual.com/all-other-pets/ferrets/providing-a-home-for-a-ferret), September 2024. A cage of at least 3×3×2 feet, and up to 18 hours of sleep a day.
- [Reptiles and Research, bearded dragon care](https://reptilesandresearch.org/care-sheets/bearded-dragon-care-sheet), 24 November, year not shown. Take the 48×24×24 inch enclosure, basking heat, 12 hours of light and feeding intervals.
- [White Python, corn snake care](https://whitepython.com/reptile-care/corn-snake/), 20 June 2012. Take the 90×45×45 cm enclosure, 1.2 m night-active adult and two-week meal interval.
- Read only as search summaries: [Hamster Welfare](https://www.hamsterwelfare.com/cage-advice-and-evidence/) (a 100 by 50 cm cage), [Zoolory cage chart](https://zoolory.com/birds/bird-cage-size-bar-spacing-chart/) (bar spacing), [Mosbirds loudness chart](https://mosbirds.com/parrot-noise-levels/) (budgies 40 to 70 dB, greys 65 to 85 dB), [Zubair Khalid on water changes](https://www.zubairkhalid.com/knowledge/veterinary-medicine/aquarium-fish-care/aquarium-water-changes-how-much-and-how-often) (25% each week) and [NC State on power cuts](https://news.cvm.ncsu.edu/dealing-with-aquariums-and-ponds-during-power-outages/) (tanks losing filtration and heat).
- The game's own `public/assets/population.json`, 1,000 households and 2,493 people, read on 24 December 2026.

## Player experience

In a student house in the evening, a tank throws moving light on the living room wall. Tetras drift to the glass as you stand close, expecting food. The filter hums. In the bedroom a hamster runs in its wheel, stops when you step closer, and restarts ten seconds later.

A well kept rabbit pen has full hay and a dry floor. In a neglected house the water bottle is nearly empty, the bedding dark and the aquarium green. No meter, icon or prompt says "Hungry".

You open a cage with E. The ferret is out within minutes, while the guinea pig stays put. If you were calm, the hamster lets you lift it. If you came running, it dodges and hides. You can carry its cage out of the front door, and the owner notices at the next feeding.

A full aquarium will not move. You can empty it with a bucket, net the fish and carry a small tank away, or hit it. A small tank bursts at one punch. A big one cracks and sprays, then bursts at the second. Water pours out for seconds and spreads over the floor with fish flapping in it. A pot of water saves them.

**A good version** has animals that rest, move and react differently, dug bedding, round bars with shadows, a water surface visible from below, and a level that falls as fast as water leaves the hole.

**A bad version** has one hop for every mammal, fish that pass through glass or turn on the spot, a blue box for water, clean cages everywhere, or a tank that vanishes when broken.

## Behaviour and numbers

C marks a chosen value, with its reason in the same paragraph or table note. One game second equals one effective second of play, as [game-clock](game-clock.md) defines. Hours and minutes below are game time.

### Who has a pet

The pet record alone decides which household has which animal. A keyed draw computes it, so load order cannot change it.

For `u(household, channel)`, take the UTF-8 bytes of the compact JSON `["small-pets",342,worldSeed,household,channel]`, with `worldSeed` 12345 by default. Hash them with 32-bit FNV-1a. Then apply `h ^= h>>>16; h = h*0x85ebca6b; h ^= h>>>13; h = h*0xc2b2ae35; h ^= h>>>16` in unsigned 32-bit arithmetic and divide by 2^32. The salt 342 is chosen because, of 1 to 400, it gives counts closest to the expected ones with every species present.

A household is class `child` if any member is under 18, else `student` if any member's `duty` equals `student`, else `other`. It has a species when `u(household, species)` is below the rate. The draws are independent, so a home can have several. Never use names, languages or income.

|Species (channel)|child|student|other|Expected in 1,000|Drawn|
|---|---|---|---|---|---|
|`fish`|0.095|0.090|0.053|70.1|78|
|`budgie`|0.026|0.012|0.018|20.3|18|
|`cockatiel`|0.012|0.008|0.011|11.1|11|
|`conure`|0.005|0.008|0.006|5.8|6|
|`grey`|0.002|0.001|0.004|3.1|5|
|`rabbit`|0.034|0.024|0.011|19.8|19|
|`guinea-pig`|0.026|0.010|0.004|12.0|14|
|`hamster`|0.020|0.014|0.003|9.6|9|
|`ferret`|0.003|0.006|0.003|3.2|4|
|`bearded-dragon`|0.008|0.008|0.003|5.1|5|
|`leopard-gecko`|0.003|0.004|0.001|1.9|2|
|`corn-snake`|0.003|0.005|0.002|2.6|3|
|`ball-python`|0.002|0.006|0.002|2.3|3|

The class rates are chosen to meet the sources: fish 70 in 1,000 (source 7%), birds 40.3 (4%), and rabbits with hamsters 29.5 (3%). Children and students have higher rates because small pets are often kept for children and snake owners are young. The source's 1% for all others disagrees with its own counts, so guinea pigs follow the APPA ratio to rabbits: 19.8×23÷37 = 12.3, against 12.0. Lizards (7.0) and snakes (4.9) are near the 34 to 24 split. With class sizes 342, 75 and 583, fish give 342×0.095+75×0.090+583×0.053 = 70.14.

The draw gives 177 records in 164 households, 13 with more than one species. The two households with a linked home today, h0001 and h0002, have none, so the acceptance checks assign them.

**How many animals.** The chance of two is 45% for rabbits, 75% for guinea pigs, 60% for budgies and 40% for ferrets (C, because social species are usually sold in pairs). Otherwise there is one. Two rabbits or ferrets are bonded and share at least 1.2 m² of floor, twice the bylaw's 0.6 m².

**Owner.** The owner is the member with the lowest `u(household, "owner:"+species+":"+person)`. The value is halved for children aged 6 to 17 for mammals and budgies (C, because many of these pets are a child's). Members under 6 never own one. Channel `name` picks from 120 original pet names.

**Residences.** No record is placed in a University of Waterloo single residence. Columbia Lake Village North family units use the ordinary draw. A unit with no household has no pets.

### Animals

|Species|Mass (kg)|Length (m)|Walk/sprint (m/s)/acceleration (m/s²)|Base flight distance (m)|Active|Leaves an open door, per active minute|Hand `s`|Value (cents)|
|---|---|---|---|---|---|---|---|---|
|rabbit|2.0|0.40|0.5/5.0/10|2.5|twilight|0.10|0|8,000|
|guinea-pig|1.0|0.25|0.3/3.0/7|2.5|day|0.02|0|5,000|
|hamster|0.15 (dwarf 0.04)|0.16 (0.09)|0.25/1.5/6|1.5|night|0.10|−0.05|2,500|
|ferret|1.5|0.38 and 0.10 tail|0.6/4.0/9|0.8|twilight|0.30|+0.10|25,000|
|budgie|0.03|0.18|0.15, flies 6.0|1.8|day|0.05|−0.15|4,000|
|cockatiel|0.09|0.32|0.15, flies 7.0|1.6|day|0.05|−0.15|18,000|
|conure|0.10|0.27|0.20, flies 7.0|1.2|day|0.08|−0.15|60,000|
|grey|0.45|0.33|0.20, flies 7.0|1.6|day|0.05|−0.15|250,000|
|bearded-dragon|0.45|0.50|0.20/2.0/5|0.8|day|0.03|+0.10|15,000|
|leopard-gecko|0.06|0.21|0.15/1.0/5|1.0|night|0.05|−0.05|9,000|
|corn-snake|0.60|1.20|0.10/0.4/1|0.8|night|0.10|0|12,000|
|ball-python|1.60|1.20|0.05/0.2/0.5|0.6|night|0.05|+0.10|15,000|

The ferret's mass is between Merck's 1.2 kg for females and 2 kg for males, and the corn snake's length comes from its care page. Other values are C, set to normal pet sizes and to indoor speeds a person can follow. Scale each animal by 0.90 to 1.10 in length and by the cube of that in mass.

Register each row with the framework's `registerSpecies`. The rabbit's id is `pet-rabbit`, so it never replaces the framework's wild `Rabbit`. Sound sensitivity, freeze and reaction times stay as the framework sets them, and it clamps the flight distance to 0.5 to 40 m. A hamster approached at 1.4 m/s by someone it is not facing gives 1.5×(0.6+0.3×1.4)×0.45 = 0.69 m. Someone at rest gives 0.41 m, clamped to 0.5 m, and the player's 5.8 m/s run gives 1.58 m.

An enclosed animal flees to its shelter, or else to the corner farthest from the threat. It cannot pass bars, glass or a closed lid.

**What each one does.** Pick a new action when the last ends, with these weights and durations (C, to separate the species at a glance).

- Rabbit: sits (40%, 20 to 90 s), eats hay (30%), washes (15%), stretches flat (12%), jumps with a twist (3%). A frightened rabbit thumps a hind foot once.
- Guinea pig: sits under its shelter (45%), eats (35%), follows its partner (15%), hops on the spot (5%). It squeals for 1.5 s when someone it trusts comes within 2.0 m or a food packet is opened within 6.0 m.
- Hamster: sleeps under the bedding by day with only a moving mound showing. At night it runs in the wheel (45%, 30 to 180 s at 0.8 m/s), forages (30%), digs (15%) and fills its cheeks (10%).
- Ferret: sleeps in a hammock for 18 of 24 hours (Merck). Awake, it searches (50%), plays with an arched back (30%) and carries off an object of at most 60 g and 80 mm (20%) to a stash under the nearest sofa or bed. The object keeps its real owner.
- Birds: perch (45%), climb (15%), preen (20%), eat (10%), chatter (10%). They sleep on one foot from 21:00 to 07:00, and a lamp switched on wakes them for 10 minutes. The grey repeats a household sound it has heard, such as the phone ring, at most once per 5 minutes.
- Bearded dragon: basks under the lamp (70%), waves one arm (5%), walks (15%), sits in the cool end (10%).
- Leopard gecko: hides by day. At night it walks (60%) and sits (40%).
- Snakes: coiled in the hide (75%), along a branch (15%) or moving (10%). Awake, they flick the tongue every 2 to 6 s.

No animal holds one pose for more than 90 s without blinking or shifting, and a sleeping animal still breathes.

### Fish

A tank holds one shoal, updated by `FishShoal`, which `specialty-retail-interiors` can also use. Fish wander at 0.05 m/s and turn at no more than 120 degrees per second (C, so the body bends through the turn). They keep 1.5 body lengths from each other and 15 mm from glass, gravel and surface. A person within 0.80 m of the glass for 1.0 s draws up to three fish to 60 mm behind it at 0.12 m/s. An impact that does not break the glass sends all fish to the far side at 0.40 m/s for 4 s. Both times match the shop tanks. With the light off, speed falls to 0.02 m/s and the fish stay in the lower half.

|Tank|Outer size (mm)|Glass (mm)|Water (L)|Gravel (kg)|Total (kg)|Empty (kg)|Share|Fish|Cooling τ (h)|Burst (s)|Value (cents)|
|---|---|---|---|---|---|---|---|---|---|---|---|
|nano|406×203×254|4|14.8|5.0|23.7|3.9|25%|1|6.5|1.80|3,000|
|10|514×267×319|4|33.5|8.4|46.9|5.0|25%|6|8.7|2.47|4,000|
|20 high|616×318×425|5|67.4|11.9|90.7|11.3|20%|10|11.0|3.04|9,000|
|29|768×318×476|6|95.1|14.8|128.0|18.1|15%|12|12.0|3.05|14,000|
|55|1,226×324×533|8|173.7|23.9|232.9|35.4|10%|16|13.6|3.11|25,000|
|75|1,232×470×537|10|255.2|34.9|334.6|44.5|5%|18|17.0|4.54|32,000|

Sizes and empty weights of the five larger tanks are from Aqueon's chart. The nano size, glass thicknesses and shares are C. The water stands 35 mm below the rim. Gravel is 40 mm deep at 1,600 kg/m³ and displaces 60% of its volume. The 10 is 0.506×0.259 m inside with 0.280 m of water, so 0.13105×(0.280−0.040×0.6) = 0.0335 m³.

The shares give a mean of 8.05 fish. The sources give 8.1 (8.51 million in 7% of about 15 million households).

There are 12 kinds of fish, with lengths in mm: betta (60, always alone, nano only), goldfish (80), guppy (35), neon tetra (30), zebra danio (35), platy (45), cherry barb (40), corydoras (50), dwarf gourami (60), molly (55), angelfish (90 tall) and bristlenose pleco (90). A community tank draws one or two kinds, limited to 1 cm of fish per 1.5 L of water (C, from the common rule of one inch per gallon). If they exceed the limit, take the next smaller kind until they fit. Goldfish and angelfish need at least the 20 high.

### Enclosures

Each entry lists the outer size as width×depth×height, the mass with dressing, and the fixed parts.

|Id|For|Size (mm)|Mass (kg)|Parts|
|---|---|---|---|---|
|`pen`|rabbit (90%)|1,500×1,200×760|14|16 wire panels, hay rack, litter tray, shelter|
|`rabbit-cage`|one rabbit (10%)|1,200×600×600|11|wire top, plastic base, door|
|`cavy-cage`|guinea pig|1,500×600×380|9|open wire rim, plastic base, shelter, bottle|
|`hamster-large`|hamster (35%)|1,000×500×500|16|glass front, mesh lid, 280 mm wheel, 150 mm bedding|
|`hamster-small`|hamster (65%)|750×400×400|8|wire top, plastic base, 200 mm wheel|
|`ferret-cage`|ferret|914×914×610|17|wire, two decks, hammock, door|
|`bird-small`|budgie|900×450×600|6|12 mm bar gap, 3 perches, two cups|
|`bird-medium`|cockatiel|800×500×800|12|12 mm bar gap, 3 perches|
|`bird-large`|conure|914×610×1,219|28|19 mm bar gap, wheeled stand|
|`bird-grey`|grey|1,016×762×1,524|48|19 mm bar gap, wheeled stand|
|`viv-large`|dragon, ball python|1,219×610×610|32|glass sliding doors, lamp, hide|
|`viv-medium`|corn snake|900×450×450|18|glass sliding doors, branch, hide|
|`viv-small`|gecko|610×457×457|14|glass front door, hide, heat mat|

Ferret, budgie, conure, grey, dragon and corn snake sizes come from the care sources. The rest are C, as sold for the species. Pairs share one enclosure. The floor is 1.8 m² in the pen, 1.67 m² on the two ferret decks and 0.72 m² in `rabbit-cage`. Tanks from the 20 high up stand on a cabinet 750 mm high and 20 mm wider than the tank, smaller ones on a desk, dresser or shelf that can carry them.

**Rooms.** Use the first room that Furnishings accepts. Tanks and birds try the living room, owner's bedroom, then dining room. Rabbits, ferrets and guinea pigs try the living room, basement room, then owner's bedroom. Hamsters and reptiles try the owner's bedroom, then living room. In a `nonFamilyShared` household try the owner's bedroom first for every species, which puts pets in student rooms. Never place an enclosure in a bathroom, hall or doorway, within 1.0 m of a stove, or with glass facing a south window closer than 1.5 m.

**Lights and heat.** Aquarium lights run from 12:00 to 21:00 (9 hours, within the usual 8 to 12) at 6,500 K. Basking lamps run from 08:00 to 20:00 at 3,000 K, 38 to 42 °C at the basking spot for the dragon and 31 °C for snakes. Each owner shifts both times by the same draw of −60 to +60 minutes.

### Care

Every store runs from 1 (full) to 0 (empty), falling linearly.

|Group (all in hours)|Food lasts|Water lasts|Clean every|Ill after food ends|Ill after water ends|
|---|---|---|---|---|---|
|rabbit, guinea pig|24|36|72|48|30|
|hamster|48|72|168|72|48|
|ferret|24|36|48|36|30|
|birds|24|24|72|36|30|
|dragon, gecko|72|96|168|336|120|
|snakes|336|96|336|1,440|120|
|fish|24|no store|168 (25% water change)|240|see below|

Dragon and snake intervals follow their care pages, and the water change the 25% weekly rule. The rest are C at husbandry scale.

Condition runs from 100 to 0 and starts at 90 to 100. While a store is empty, condition falls by 100÷(its "ill after" hours) per hour. Losses add up, to at most 12 per hour. Soil is the time since the last clean divided by the interval, from 0 to 2. Above 1.5 it costs 0.5 per hour. When nothing is empty and soil is below 1.0, condition rises by 2 per hour to 100. Compute long gaps in closed form between the moments a store empties, so that one step of 10 hours equals 600 of 1 minute within 0.01.

- 100 to 60: normal.
- Below 60: dull. The animal does half as many active actions, the coat loses 20% saturation and lies flatter, birds fluff up, and fish hang near the surface.
- Below 25: ill. It lies in the shelter and does not eat when alone.
- At 0: a fish dies and floats. Any other animal stays ill, and after 72 further hours its owner gives it to the humane society and the record becomes `surrendered`. No mammal, bird or reptile dies of neglect (C, because a rescue leaves more to play than a body in a cage).

**What you see.** Food level, bottle water line and hay height equal the store value to within 5% of their height. Bedding darkens from the litter corner outward, covering 35% of the floor at soil 1 and 70% at 2. Glass algae reaches 20% opacity at soil 1 and 40% at 2, and water turns green-grey by the same amount. Residents within 1.5 m remark on the smell above soil 1.5.

**Aquarium power.** The filter, heater and light plug into a real outlet.

- With the filter off, nothing happens for 12 hours. Then condition falls by 4 per hour, to 0 after 12+100÷4 = 37 hours, within the sources' 24 to 72.
- With the heater off, the water cools by `T = room+(T0−room)×e^(−t/τ)` from T0 = 25 °C. The table's τ comes from the water's heat capacity and a loss of 8 W per m² per kelvin through glass and surface (C).
- Below 21 °C condition falls by 4 per hour and below 18 °C by 10 per hour. Goldfish ignore both. A 21 °C room costs nothing. In a 10 °C room the 10 gallon tank passes 21 °C after 8.7×ln(15÷11) = 2.70 h and 18 °C after 8.7×ln(15÷8) = 5.47 h.

**Residents' care.** The owner feeds and waters when first home and awake after 07:30 and again after 18:00, taking 60 to 120 s per enclosure. Another member over 12 does it when the owner is away over 24 hours. Cleaning happens on Saturday or Sunday between 10:00 and 17:00 when soil is 0.7 or more, and takes 10 minutes. A person skips one service with chance `clamp(0.10−0.002×tidiness, 0.02, 0.20)` (C), where tidiness is 50 for the `tidy` trait (0.02), −50 for `messy` (0.20) and otherwise 0 (0.10). The traits are not built, so it is 0 today.

Nothing today walks a resident to a cage. Only h0001 and h0002's four members have bodies tied to a home, and `src/neighbours.ts` moves them outdoors. Until enterable-interior-runtime supplies rooms, `complete` applies each service as data at its due minute, reading home and awake from resident-model's `current(id)`. Milestone 4 shows the motion with a test actor. Each service leaves a door or lid unlatched with chance 1 in 300 (C). For the 99 records other than fish that is 99×2÷300 = 0.66 doors a day.

### What the player does

Actions use the shared `interact` (E) and `primary` (left click) channels. The hint names the physical thing ("Open lid"), never an outcome. Every spatial offer has `reach` 0.94 m, as in [pick-up-and-hold](pick-up-and-hold.md), `allowance` 0.30 m (C) and `directOnly`. Arbitration measures reach horizontally from the feet to `base`, and allowance as their height difference. So `base` is the floor point below the grip, and `aim` and `contact` are the grip. Every barrier blocks the clear line, including the enclosure's own collision, so pass the touched face as `terminal`. An open door or lid removes the barrier from its opening only. One press gives one action, and a press during an action is refused, not stored.

**Left click.** A `primary` offer with a `space` never wins alone, and today only the punch and eating a held product have an offer. This item registers non-spatial `primary` offers (`self`, `item` equal to the held item, priority 10, `eligible` only while the aim ray meets a suitable part within reach) for pouring, scooping, netting, bedding, releasing a fish and striking a pane.

**Things in the hand.** The game has a 500 mL drink bottle but no pet food, bedding, pot, bucket, aquarium net or tape. Milestone 4 issues the first five as this item's inventory units, and milestone 6 the tape, sealant and carrier.

**Door or lid.** E at 0 s starts the reach. The hand touches the latch at 0.30 s, and the open state is final and visible to other items at 0.36 s. The door swings 90 degrees, or the lid lifts 70, by 0.71 s. The hand is free at 0.90 s. Holding or releasing E changes nothing. Moving away or being hit before 0.30 s cancels with no change. If the latch is out of reach at 0.30 s, the action misses and recovers by 0.70 s. E again closes it in the same way. A door that meets an animal in the opening swings back to 30 degrees and neither moves nor hurts it. These times are C, below a pickup's because nothing is lifted.

**Feeding and watering.** Left click with suitable food in hand while aiming at the bowl, hay rack or water surface pours one portion. Food leaves the hand at 0.45 s, the store rises to 1 between 0.45 and 0.85 s, and the action ends at 1.00 s. Suitable food is hay, vegetables or pellets for rabbits and guinea pigs, seed or pellets for hamsters and birds, meat or kibble for ferrets, insects or greens for dragons, insects for geckos, thawed mice for snakes and flakes for fish. Other food lands in the bowl and is ignored. A water bottle or cup fills from any held container with at least 0.2 L.

**Overfeeding fish.** Each portion beyond two in 24 hours adds 0.15 to soil, up to 2.

**Cleaning.** E on the litter tray or base lifts the dirty bedding as a bag of 1 to 3 kg for any bin. Left click with bedding in hand puts in new bedding, and soil becomes 0. For a tank, left click with an open container scoops water or pours clean water back. Soil falls by four times the fraction replaced: 25% gives −1.0, 10% −0.4 and 50% −2.0.

**Scooping.** The container enters the water at 0.40 s, is as full as it can be by 0.70 s, and lifts clear at 1.00 s. A cooking pot holds 3 L and a bucket 8 L. A fish within 0.10 m of the opening goes with the water if 0.5 L per fish fits. An aquarium net catches one fish within 0.12 m at 0.40 s, and a miss ends at 0.90 s.

**Picking up an animal.** E while aiming at an animal through an open door, or at a loose one, uses the pickup timing: contact at 0.58 s, lifted clear at 0.64 s, finished at 1.12 s. At the press, decide with `P = clamp(0.35+0.50×trust−0.30×hurry+s, 0.05, 0.95)`.

- `trust`, 0 to 1, is kept per animal and person. Owners start at 0.8, other members at 0.5 and strangers at 0.2.
- `hurry` is 1 if the person moved faster than 2.2 m/s in the last 3 s or the animal was startled in the last 10 s, otherwise 0.
- `s` is in the species table.

A calm stranger lifts a hamster with 0.35+0.10−0.05 = 0.40, the owner with 0.70, and a hurried stranger with 0.10. The lowest value, for a bird, is −0.10, raised to 0.05, and the highest, for a ferret, is 0.95. The constants are C. A refusing animal crouches at 0.10 to 0.20 s and moves away, and the hand closes on nothing at 0.58 s and recovers at 1.12 s.

A held hamster, gecko or small bird uses one hand. Rabbits, ferrets, guinea pigs, greys, dragons and snakes use two. The hand supports its body, and it presses at most 5 mm into clothing. It struggles free after 60 s at trust below 0.3, or at once if the holder is struck or sprints for 3 s. T sets it down from 0.60 m or less above a surface. From higher it is lowered first, never thrown. Today T in `src/connections.ts` drops a carried person or calls `throwItem()`. Milestone 5 first sends this item's objects to its own set-down. If the holder falls, the animal lands beside them and flees.

Trust rises by 0.04 for each feeding and 0.02 for each calm hold of 10 s, at most 0.10 per day. It falls by 0.15 for a hurried grab and to 0 when that person hurts the animal.

**Bites.** A refusal by a hamster, ferret, conure, grey or corn snake becomes a bite with chance 0.25 (C) when the hand is within 0.05 m at contact. The person drops what that hand holds and flinches for 0.4 s, without movement input. The framework gives 0 damage below 1 kg and 5 from 1 kg, so only the ferret's bite hurts. Pass `dose` 5, because damage-model's own `bite` is 20, and send no contact at 0. The animal is not hurt.

### Escape and return

With the door open, check once per game minute while the animal is awake and nobody is within 1.5 m, using the species table's chance. Over 10 minutes the ferret leaves with 1−0.70^10 = 0.97 and the guinea pig with 1−0.98^10 = 0.18. A cage opened over a drop of more than 0.4 m holds rabbits, guinea pigs and dragons. Hamsters, geckos and snakes climb down, and birds fly.

A loose animal keeps to its unit until an outside door is open. It explores along walls, then hides at the nearest framework refuge: under a sofa, behind a refrigerator or in an open cupboard. It needs a gap at least 15% of its body length high, or 3% for snakes (C: 24 mm for a hamster, 36 mm for a corn snake), so an interior door's 10 mm bottom gap lets nothing through. An open cage with food brings a hungry animal back within 12 hours with chance 0.5 (C).

Outside the building the record becomes `at-large`. Budgies, cockatiels and conures fly to the nearest tree within 60 m. In outdoor air below 5 °C a loose pet loses 4 condition per hour. Residents who find a loose or ill pet call animal control. An owner searches the unit for 20 minutes, then the block, then posts a lost pet.

### Theft

Every animal, enclosure and accessory is an inventory object owned by the pet's owner. Only the producer that issued a unit may commit its `take`, so this item does, with `case`, `location` and `place`. The owner stays the same and the contents are marked stolen too. A caged animal is a child unit in a bin that fits it. Water, gravel and fish mass enter the tank's definition through `update` before the `take`. The journal is replayed at every load, so issue units only for loaded rooms.

Inventory limits the actor's whole load to 20,000 g and any side of a held object to 1,200 mm. Over 5,000 g or 600 mm needs both hands. The player normally carries a 600 g pack, a 180 g phone, a 1,000 g helmet, a 1,000 g spare and a 3,000 g bag, in all 5,780 g, which leaves 14,220 g. Read the present load, never assume it.

- With the normal load, `hamster-small` (8.2 kg), `bird-small` (6.1), `bird-medium` (12.1), `rabbit-cage` (13.0) and `viv-small` (14.1) can be carried with the animal inside.
- With no other load, so can `hamster-large` (16.2 kg), `viv-medium` (18.6) and `ferret-cage` with one ferret (18.5). A pair makes 20.0 kg, refused if above average size.
- `cavy-cage`, `viv-large`, `bird-large`, `bird-grey` and `pen` are too long or heavy. Their animals can be taken in the hand or in a carrier. The empty pen folds into a 760×620×120 mm bundle.
- A tank is lifted only if its present mass fits the free load. With 14.22 kg free, a nano must lose 9.5 L, the 10 (13.4 kg with gravel) can keep 0.8 L, and the 20 high must have no gravel. With 20 kg free, those become 3.7 L and 6.6 L, and the bare 29 also passes. The 55 and 75 never do.
- A carried tank spills 0.3 L per second while the carrier sprints, until it is half full.
- A carrier of 480×330×300 mm and 1.5 kg holds one animal of up to 3 kg. Half the households with a mammal own one.

The tables give base values (C, local retail prices). A fish is 400 to 2,000 cents and a cage 6,000 to 45,000, rising with its mass.

The owner notices at the next service, or on seeing the empty place. They look for 5 minutes, then report a theft if a stranger was seen or an enclosure is missing, or else treat the animal as lost. A stolen animal still needs care.

**Who knows.** Inventory's `take` tells nobody, gossip carries only the station shove story, and perception's own memories name no thief or object. So at the take, call perception's `probe(observer, sample)`, which writes nothing, for each member with a pose. Sample the thief's hands 0.05 m in front of the enclosure's outer face, because its own collision hides any point inside. Without an active light map the light reads 0, and only motion within 4 m is seen. If the hands are visible, commit a resident-model `fact` for that member, with producer and provider `small-pets-and-aquariums`, the pet id and the thief. An observation cannot serve, because its `objects` accepts only wallets, fleet and `books`. "A stranger was seen" means this fact exists. Until police or animal services exist, a report only marks the record `reported`.

### Breaking

Register enclosures through [damage-model](damage-model.md) with part kind `fixture` at 100 condition points. A fist gives 20, a shove 10, a kick 30 and a tool 50. The player has only the fist today, and the test control applies the others as doses.

**Punching a tank.** Today's punch follows yaw only and sweeps 1.17 to 1.48 m above the feet. On a 0.75 m stand the 10 ends at 1.07 m and the 55 at 1.28 m, so it misses one and at best meets the other's rim. Milestone 6 delivers a `primary` offer with `item` `fists` for a pane under the crosshair within reach. The hand meets the aimed point at 0.20 s and the action ends at 0.48 s (C, inside today's 0.133 to 0.32 s contact window and equal to its length). Contact calls `model.contact(target, 'player', 'fist', …)` with that point. A person in the way makes the offer ineligible and takes the ordinary punch.

|Part|Loss profile|Fist|Kick|Tool|
|---|---|---|---|---|
|Glass up to 5 mm (nano, 10, 20 high, vivaria, large hamster cage)|`glass`, 5 to 1|breaks|breaks|breaks|
|Glass 6 mm and thicker (29, 55, 75)|`laminated`, 5 to 2, for strength only|100 to 50, then breaks|100 to 25, then breaks|breaks|
|Wire panel|`metal`, 1 to 2|10 per hit|15|25|
|Plastic base, latch|`plastic`, 1 to 1|20|30|50|

Thick panes break into loose annealed shards. The laminated ratio only stops one punch from breaking them. A shove takes a thin pane to 50 and a thick one to 75. Glass at 75 to 99 is marked and dry, at 1 to 74 cracked and leaking, and at 0 broken.

**Crack.** A crack starts at the point of contact and leaks through 5 mm² (C). The flow is `0.6×area×√(2×9.81×head)`, with the head from the water surface to the hole. At 0.280 m the 10 gallon tank loses 0.0070 L per second, about 0.42 L per minute. The flow stops when the surface reaches the hole. Packing tape or sealant stops it and leaves the pane cracked.

**Burst.** The pane falls and the water pours out. The depth follows `dh/dt = −1.7×h^1.5÷W`, where W is the inside front-to-back depth in metres. The tank table gives the time from full to 10 mm. The last 10 mm stays.

**Puddle.** Water spreads to 10 mm deep on a hard floor at up to 0.8 m/s, stops at walls, and runs under a closed door's 10 mm gap at one tenth of that speed. The 10 gallon tank covers 33.5 L÷10 mm = 3.35 m². In a room smaller than that it is deeper. Carpet absorbs it at 5 mm, with twice the area and a darkened surface. It dries in 30 minutes. This item draws the puddle. `at(unit)` reports its outline with friction 0.4 on a hard floor, but nobody slips yet, because player-controller accepts footing requests only from `ice-and-snow-footing` and `wading-and-mud`.

**Stranded fish.** Fish land within the puddle and flap for 0.3 s every 1 to 3 s. Each has 10 minutes to live (C, long enough to find a pot), and water at least 30 mm deep stops the timer. E picks up a fish with the ordinary pickup. Left click over a container releases it. A rescued fish has condition 40.

**A fall.** A tank or glass cage that drops 0.30 m or more onto a hard floor breaks. This item sends the glass a dose of 20, because the general formula gives a 23.7 kg nano falling 0.75 m only floor(3.84×√(23.7÷60)) = 2. An occupied wire cage falling 0.75 m bursts its latch with chance 0.5, and the animal is startled but unhurt. Enclosures up to 25 kg slide 0.10 m when shoved, and fall if their centre passes the edge. A heavier one stops the hands.

**The hitter.** The fist stops at the glass. If a bare fist breaks the pane, damage-model itself takes 5 points from the hitter once, so never send that cut again. Kicks, shoves and tools cause none. A blow does not reach an animal behind the pane, but a bullet can. The model refuses new damage while it delivers events, so damage after a burst waits for the next update.

**Repair.** A broken household tank stays broken, dry and empty. With chance 0.7 the owner replaces it after 3 to 10 days, and otherwise it goes out with the garbage (C). `economy` has no household accounts, so no money moves. Shards are swept at the next clean.

### Sound

Levels in dB at 1 m, birds from the loudness chart and the rest C, are budgie chatter 55, cockatiel whistle 72, conure call 90, grey 75, guinea pig squeal 65, rabbit thump 60, ferret chuckle 50, hamster wheel 42, filter hum 38 and air pump 40. Birds call in bouts of 5 to 40 s, at most 6 per hour by day. Conures call at most 4 times a day, audible through a closed door. A burst plays the breakage-and-debris glass sound, then pouring water for the burst time.

Perception does not read dB, and every event it accepts writes a memory for each witness into a journal that is never trimmed. So send only a breaking pane, as sound kind `glass` (32 m), and conure calls, as `quiet` with an explicit range `R` of 12 m (C). Each event needs this item's owner name, a serial one above its last and a time not before the service's own.

## States and edge cases

**Record states.** `home` leads to `loose`, `held`, `stolen`, `at-large`, `ill`, `surrendered` or `dead`. Any of the first five returns to `home` when the animal is put into its own enclosure, except that an ill animal stays ill until its condition reaches 25. `surrendered` and `dead` are final. After 30 to 90 days the owner may get a new animal with a new id.

**Enclosure states.** Closed, open, soiled, cracked, broken, moved and missing. A tank also has filter, heater and light on or off, water volume and temperature.

- **Interrupted action.** A blow, a fall or loss of the held item before contact cancels with no change. After contact the change stands.
- **Two people at once.** The first to touch the latch or animal wins. The other's action misses.
- **Cage carried with a door open.** The animal checks its leaving chance once at pickup and once per minute.
- **Loading.** The enclosure appears with the room, only when its model, materials and animal are ready. If the animal model fails, retry after 2, 8 and 30 s, then show the enclosure with its shelter closed and report `failed`.
- **Room released.** Keep the record and stop drawing. A late model with an old generation number is thrown away. On return, advance stores, soil, temperature, leaks and stranded timers in closed form. A tank that was bursting is found empty with its puddle.
- **Room destroyed.** If the support breaks, the enclosure falls by the rule above. If the room is missing, the record waits as `unplaced`.
- **No place found.** If Furnishings refuses every room, try the species' next smaller enclosure, then mark the record `unplaced`, list it in the audit and draw nothing.
- **Time and season.** Activity follows the sun, through the framework. Lights follow the clock. Sleeping and waiting pass through the clock's `skip`, so register `participate('small-pets-and-aquariums', …)` with `snapshot`, `nextBoundary`, `advance`, `reduce`, `validate`, `commit` and `restore`. It advances care for every record, loaded or not.
- **Reload.** Saved rows hold only differences from the drawn record: state, condition, stores, soil, water volume, temperature, leak position, trust and pending replacement. damage-model already saves pane condition, and Inventory saves place, owner and theft marks, so read those back and never save them twice. The limit is 500 rows of 220 bytes, 110 kB (C, not measured against the browser storage all features share). At the limit, drop the oldest rows that hold only stores and soil, never theft, death or damage. If those alone fill it, let the rows grow and report it.
- **Damaged save.** `accepts` checks only for an object with a `rows` array, because a refused record becomes `protected` and is never written again. `setup` drops each bad row alone. If a save is `pending` or `conflict`, play goes on and the audit reports it.
- **Restart.** `ctx.onCleanup` releases framework handles, damage registrations, offers, sounds and meshes once. Setting up again gives the same records and saved state.
- **Failure of this item.** An error in `setup` stops every feature and the map, so load models and rows inside guarded tasks that end in `failed` or `unplaced`. An error in `update` releases this item and everything that requires it, so catch errors per enclosure and freeze only that one.

## Interfaces

### Provided

Code lives in `src/things/small-pets-and-aquariums/`, with records, care, water and decisions as pure functions. The service is `SmallPets`.

- `records(household)` returns frozen `{id,species,count,owner,names,coat,enclosure,rooms,mass,footprint,state}`. `record(id)` and `at(unit)` read one record or one home.
- `requirements(household)` returns the programme rows for Furnishings: enclosure size, loaded mass, service side, outlet, allowed rooms and avoided sun.
- `care(id)` returns stores, soil, condition and water. `tasks(unit)` lists `{enclosure,kind,due,duration,point}` with kinds `feed`, `water`, `clean`, `water-change` and `close`. `complete(task, actor)` applies one once.
- `take(id,actor)`, `place(id,enclosure,actor)`, `open(enclosure,actor)` and `spill(enclosure,litres,point)` are the validated operations behind the actions.
- `shoal(options)` creates a `FishShoal` for another item's tank.
- `variants(kind)` returns enclosure sizes and dressing.
- `subscribe(listener)` sends `fed`, `watered`, `cleaned`, `opened`, `closed`, `escaped`, `hidden`, `found`, `taken`, `returned`, `bitten`, `cracked`, `burst`, `spilled`, `stranded`, `rescued`, `ill`, `died`, `surrendered` and `replaced`, each with id, actor, position, cause and game time. Each is sent once, after the state is committed.

A listener that throws is caught and logged. An unknown kind passed to `variants`, `complete` or `shoal` throws. A burst sends `burst`, then `spilled`, then one `stranded` for each fish, in the same update as the contact. A theft commits the inventory `take` first and sends `taken` after it.

### Used

`requires` names only built features: `game-clock`, `save-state`, `damage-model`, `inventory-and-ownership`, `interaction-arbitration`, `resident-model`, `perception`, `held-props-and-grips`, `temperature-and-comfort`, `material-library`, `performance-budget`, `audio-system` and `sound-asset-pipeline`. An unknown name stops every feature at startup, `ctx.get` refuses a name missing from `requires`, and nothing announces a new provider. So `index.ts` exports `connect(provider)`, which a later item's `setup` calls and which returns a release function. The four wishlist dependencies and all other rows below are unbuilt, except temperature-and-comfort.

|Provider|Used for|If it is absent|
|---|---|---|
|animal-behaviour-framework|`registerSpecies`, `spawn`, `adopt` for one shoal, `refuge`, `food`, `feed`, `claim`, `command`, `subscribe`|A dependency. The animal plays its weighted actions but never flees or leaves. Checks 7 and 16 wait.|
|room-furnishing-generator|`registerFamily`, `registerProgramme`, `object`, `on`|A dependency. Records stay `unplaced`.|
|interior-layout-generator|`roomAt`, `validate`, clearances, reachable floor|The same.|
|enterable-interior-runtime|`anchors`, `object`, `apply`, `on`, `at`|The same.|
|animal-rigs-and-locomotion|`bind`, `move`, `look`, `play`|This item's own rigs and clips, driven from framework poses.|
|pick-up-and-hold|Pickup, carry and drop|The same timings through interaction-arbitration and held-props-and-grips.|
|breakage-and-debris|Shards and glass residue|12 shards of this item's own per pane, removed after 10 minutes.|
|household-chore-actions|Residents' care motion|The existing reach at the service point. Out of sight, `complete` runs without motion.|
|personality-traits|`tidy` and `messy`|0|
|home-utilities-and-hvac|Outlet power and room temperature|Power on and 21 °C.|
|temperature-and-comfort|Outdoor air only, from `current`|Built|
|building-occupancy-registry|`home(person)` and units|`home` on the household record.|
|injured-and-dead-animals|Bodies, vet and bill|A dead fish floats. Other hurt animals become `ill`.|
|animal-services|Strays and surrendered pets|The record waits in its state.|
|animal-vocal-sounds|Calls|Own recordings through sound-asset-pipeline.|

### Hooks for later items

- `pet-items` owns dog and cat equipment, spare gear and further cage styles. This item owns every occupied enclosure.
- `container-contents` and `window-life` read `records`, to stock a pet cupboard and show the enclosure in the window.
- `cats` hunt through the framework. Bars, glass and lids stop a strike. A loose hamster or bird is prey.
- `classifieds-and-marketplace`, `stolen-goods-and-pawn` and `animal-services` read `taken`, `escaped` and `surrendered`.
- `specialty-retail-interiors` keeps shop tanks and stock. A small pet the player keeps follows this item's rules.

### Who decides

The framework decides fleeing, damage-model health and pane state, Inventory ownership, and Furnishings where an enclosure stands. This item decides whether an animal accepts a hand, leaves or falls ill, and everything about leaks, water and fish.

### Existing code

`src/` has no small pet, cage or home aquarium, so nothing is replaced or deleted. The dogs Fern and Moss in `src/care.ts` and `src/pet-walk.ts`, saved as `oak.care.1`, stay. The feature id is `small-pets-and-aquariums` with `version` 1, `scope` `world` and `accepts`. It saves through `ctx.checkpoint()`, and the host writes the key `waterloo.thing.1.small-pets-and-aquariums`.

The build finds the item's `thing.ts` by itself. Two shared files change: the `walk` object in `src/main.ts`, for the `smallPets` getter, and the T branch in `src/connections.ts`.

## Coverage

Pets follow households across Waterloo and Kitchener, never a hand-placed list. Today's 1,000 households give 177 records: 78 tanks and 99 cages or vivaria in 164 homes (78 of class child, 15 student, 71 other). Two households have a linked home today, and the occupancy registry links more. At its 99,812+47,040 = 146,852 occupied homes the expected rates give about 24,500 records, with only nearby rooms loaded.

`tools/things/small-pets-and-aquariums/audit.mjs` prints class sizes, records per species, enclosures, and placed, unplaced and unlinked records. It fails if any count differs from the table above for the same population file and seed.

**Looks.** Coats: rabbit 40 (4 builds, 10 patterns), guinea pig 24 (3 hair types, 8 patterns), hamster 12 (Syrian and dwarf, 6 each), ferret 6, budgie 8, cockatiel 5, conure 4, grey 2, dragon 6, gecko 5, corn snake 7 and ball python 6. With 12 fish in three colourings that is 125+36 = 161. Coats of a species are equally likely, except `albino` and `lutino` at 3% each. Three hamsters in four are Syrian. Each enclosure has 3 frame colours, 3 dressing sets and 3 levels of wear, so 27 looks per size.

## Art direction

**Shape.** Each species must be known from its outline at 5 m: the rabbit's ears and loaf shape, the neckless guinea pig, the ferret's long arch, the budgie's tail, the dragon's triangular head. Fur is short shell layers. Snakes are one skinned tube that never pinches.

**Materials.** Use the material library's `metals`, `plastics`, `glass`, `wood`, `fabric` and `vegetation` families through `resolve`. Wire is modelled as round bars, never a flat card up close. Bedding is a displaced surface with loose flakes at the edge. Glass has green edges, silicone seams 4 mm wide and lime at the water line. Water is a closed volume with a moving surface, refractive index 1.33 and a mirror underside.

**Text.** Food tubs, heater scales and tank labels carry invented brands in their own texture.

**Detail with distance.** Reduce only when the largest projected outline error is below 0.5 pixel, never at a fixed distance. Bars become a normal and coverage texture only when under 0.7 pixel wide. Lamps, tank glow and moving shapes stay visible through street windows.

|Budget|Full|Reduced|
|---|---|---|
|One mammal, bird or reptile|9,000 triangles, 1 call|1,500, 1 call|
|One fish|420 triangles, one call per shoal|60|
|One enclosure with dressing|14,000 triangles, 5 calls|1,800, 1 call|

The worst case is three full enclosures, four animals and one shoal of 18 in a room, with ten reduced enclosures and animals behind other windows. Triangles: 3×14,000+4×9,000+18×420+10×(1,800+1,500) = 118,560, limit 120,000. Calls: 3×5+4+1+10×2 = 40, plus one puddle, limit 44. Shadow passes count separately and may repeat only the full enclosures and their animals.

**Textures.** Use KTX2 with UASTC, decoded to BC7 or ASTC 4×4 at 1 byte per texel, plus one third for mip levels.

- Two 2048×2048 coat pattern atlases, 11.2 MB, hold 32 tiles of 512: rabbit 10, guinea pig 8, two each for hamster, budgie, gecko and python, and one each for the other six. Palettes are uniforms.
- One 2048×2048 normal atlas, 5.6 MB, holds 16 body tiles: rabbit 2, guinea pig 3, hamster 2 and one for each of the other nine.
- One 1024×1024 fish atlas, 1.4 MB, has 4×16 = 64 tiles of 256×64 for 36 fish.
- One 2048×2048 enclosure colour atlas and one normal atlas take 11.2 MB.

The total is 29.4 MB, limit 30 MB. The download limit is 8 MB (C). CPU cost in the worst case is at most 0.35 ms per frame on average and 0.80 ms at the 99th percentile (C, about 2% and 5% of a 16.7 ms frame, not timed).

Render every enclosure beside the built `public/assets/things/held-props-and-grips/pack-student.glb` under the same light. Blender scripts go in `tools/things/small-pets-and-aquariums/` and exports in `public/assets/things/small-pets-and-aquariums/`.

## Milestones

```json
[
  {"title":"Pet records and a hamster at home","goal":"Every household gets its fixed pet record, the audit prints the counts, and one hamster lives in its cage in the test room by day and night."},
  {"title":"All cages, birds, small mammals and reptiles","goal":"All thirteen enclosures and twelve land and air species exist with their coats, sizes, routines and calls, and none passes through bars or glass."},
  {"title":"Aquariums and fish","goal":"All six tanks run with water, plants, light and filter, and twelve kinds of fish shoal, follow a person at the glass and scatter from a knock."},
  {"title":"Care that shows","goal":"Food, water, soil, power, temperature and condition visibly change over time, and residents and the player can feed, water and clean."},
  {"title":"Opening, handling and escape","goal":"Doors and lids open, and animals accept or refuse a hand, bite, are carried, escape, hide and return."},
  {"title":"Theft, cracks, bursts and rescue","goal":"Pets and enclosures can be carried off within weight limits, glass cracks and bursts, water spreads, stranded fish can be saved, and owners react."},
  {"title":"Pets in every home, at full quality from any distance","goal":"Every household with a home shows its pets in suitable rooms and through its windows, reduced views match full ones, and the budgets hold."}
]
```

## Acceptance checks

No check has been run. The setups were traced through the code and map data only.

**Test control.** Milestone 1 delivers `walk.smallPets`, present only with `?qa`. It has `room(on)`, `bench(id,{coat,seed,count})`, `assign(household,record)`, `actor(name,{trust,hurry})`, `set(id,values)`, `draw(name,value)`, `place(id,pose)`, `dose(part,points)`, `load(grams)`, `elapse(hours)`, `minute(value)`, `power(id,part,on)`, `temperature(celsius)`, `detail(level)`, `camera(eye,target)`, `await(event)`, `read(id)`, `cost()` and `reset()`. Each later milestone extends it. `draw` forces a named random result. `elapse` advances only this item. `load` sets the player's other load. `minute` pins the game clock through `walk.clockQA.pin`, which then stands still during `walk.step`, so timers in game minutes need `elapse`. `actor` creates a posed test person outside the crowd's numbered residents, so nobody can talk to it.

**Shared setup.** Use the capture harness with `?qa` in desktop Chrome, 960×540 at scale 1, with empty storage. Set the case's `when` to `2026-12-19T12:00:00-05:00`, a Saturday, and `seed` to 12345, because replacing `Date.now` alone does not set the date. Weather is Clear. Wait for `body.ready` and `walk.things.ready`, call `walk.freeze()` and await `walk.streaming.drain()`. Set `walk.chase.distance` to 2.7, then call `walk.chase.place(yaw, pitch)`, `walk.update(0,true)` and `walk.render()`. Set an independent camera between that update and render.

**Setup B, the test room.** Await `walk.go(434, -740, 0, 0.14)`, then call `room(true)`. This builds a closed room with its floor at 60.0 m elevation, about 49 m above the driveway of house 318, and teleports the player into it. It needs real colliders in the physics `world` and `furniture` groups. It is not a `Room`, so perception treats it as outdoors: light at noon and dark at 23:00. Inside it runs from east 431 to 437 m and south −742.5 to −737.5 m, and is 2.60 m high. It has a 0.90 m door in the south wall onto a railed 2.0×2.0 m landing, a 1.2×1.2 m window in the east wall and one 3,000 K lamp of 800 lm. The bench puts the enclosure at east 434 with its back 0.05 m from the north wall, on a stand 0.75 m high, or on the floor for `pen`, `cavy-cage`, `ferret-cage` and the wheeled bird cages. It puts the player at east 434, 0.70 m south of the enclosure's front, yaw 0, pitch 0.14, facing north. Wait for the event `ready`. The close recording camera is at (435.4, 61.5, −740.3), yaw 0.661, pitch 0.216. The wide camera is at (436.6, 62.2, −737.9), yaw 0.626, pitch 0.305. Positions are metres east, up and south. Advance with `walk.step(1/60)`.

**Setup H, the house.** Await `walk.go(435.05, -735.6, -1.12, 0.10)`, on open ground 8.0 m outside footprint 219956329, home of h0001, whose ground is at 10.91 m. The wide camera is at (434, 15, −740) looking at the front at (442.25, 13, −739.09), yaw −1.681, pitch 0.236. A tree stands at (438, −734). Today this house has no interior, windows into rooms or usable door, so Milestone 7 starts only when the four wishlist dependencies are built and connected.

1. **Milestone 1, data.** Run the audit. Expect classes 342, 75 and 583, 177 records in 164 households, the "Drawn" column exactly, and none for h0001 or h0002. Load the households in reverse order and expect the same records.
2. **Milestone 1, player view.** At B call `bench("hamster-small", {coat:0,seed:7})` at 12:00. From the player camera expect a cage 750×400×400 mm, within 5 mm, and a breathing mound with no hamster in the open. Call `minute(1380)`, 23:00, and force `action` to `wheel`. Expect the hamster in the 200 mm wheel at 0.8÷(π×0.20) = 1.27 turns per second, within 0.05.
3. **Milestone 1, wide view.** From the wide camera in the same state, expect the cage on the stand with a gap of at most 1 mm, a contact shadow and no floating part.
4. **Milestone 1, edge case.** Call `reset()` while the model is loading, then bench again. Expect one cage, one hamster, at most one framework handle and no error. Force `asset` to fail and expect a closed shelter and `failed` after the attempts at 2, 8 and 30 s.
5. **Milestone 2, player view.** At B bench each of the thirteen enclosures, seed 7, for 60 s in its species' active hours. Expect sizes within 5 mm, the forced first action, and no body point over 2 mm through bars, glass or floor on any update.
6. **Milestone 2, wide view.** From the wide camera capture every enclosure beside `pack-student.glb`. Expect round bars with shadows, and the species recognisable from its outline.
7. **Milestone 2, edge case.** With the framework connected, place an exposed guinea pig in `cavy-cage` at (434, −742.15) and the player at (434, −737.9), 4.25 m away and facing it. Hold run and forward, 5.8 m/s. With path, gaze, place, wariness and memory forced to 0.45, 1, 1, 1 and 1, the flight distance is 2.5×(0.6+0.3×5.8)×0.45 = 2.63 m and the alert distance 1.284×2.63 = 3.38 m. Once the player is inside the alert distance, one check (up to 0.10 s), the reaction (0.10 to 0.20 s), the freeze (0.24 s, then up to 0.10 s to the next check) and the crouch (0.06 s) follow. Expect it to start moving 0.40 to 0.70 s after that moment, go under its shelter and stay inside the rim. The player stops against the cage.
8. **Milestone 3, player view.** Call `bench("tank-10", {seed: 7, count: 6})` at 15:00. Stand still 0.70 m from the glass. The longest path is √(0.506²+0.20²) = 0.54 m, 4.5 s at 0.12 m/s after the 1.0 s wait. Expect one to three fish 60 mm behind the glass by 5.5 s. Step 0.5 m sideways and expect objects behind the tank to shift.
9. **Milestone 3, wide view.** Bench each of the six tanks. Expect water of 14.8, 33.5, 67.4, 95.1, 173.7 and 255.2 L within 1%. With owner shift 0 call `minute(1259)`, then `minute(1260)`. Expect the light off and, after 60 s of steps, the fish in the lower half.
10. **Milestone 3, edge case.** Apply `dose` 1 to the front of `tank-10`. It falls to 95 and stays dry. Expect every fish on the far side for 4 s. Run 10 minutes at the longest allowed step of 0.084 s and expect no fish outside the water.
11. **Milestone 4, player view.** At B set a rabbit cage's food and water to 1, soil 0 and condition 100, with residents off. Call `elapse(48)`. Food ends at 24 h and costs 24×100÷48 = 50. Water ends at 36 h and costs 12×100÷30 = 40. Soil is 48÷72 = 0.67 and costs nothing. Expect condition 10 within 0.1, an ill rabbit in its shelter, an empty bowl and a dry bottle. Repeat as 2,880 one-minute steps and expect the same within 0.01.
12. **Milestone 4, wide view.** Capture `tank-10` at soil 0 and 2. Expect algae at 0 and 40% opacity. Replace 25% of the water with a bucket and expect soil 2−4×0.25 = 1.0.
13. **Milestone 4, edge case.** Set the room to 10 °C and the heater off on `tank-10` at 25 °C. Expect 21.0 °C after 2.70 h and 18.0 °C after 5.47 h, each within 0.1. In a 21 °C room expect no loss after 24 h. With only the filter off, and food kept full, expect condition 100 at 12 h and 0 at 37 h.
14. **Milestone 4, resident.** The real p0001 stays outdoors with `src/neighbours.ts`, so use `actor("owner")` with tidiness 0, home and awake, at the door. Bench its guinea pig pair with both stores at 0.5, and call `minute(449)`, 07:29. Force `skip` to 0.10, which is not below the 0.10 chance. Call `minute(450)`, step for 150 s and expect the walk, the reach and both stores at 1. Reset, force 0.099 and expect no service.
15. **Milestone 5, player view.** At B with `hamster-small` at 23:00, press E on the door for 0.05 s. Expect contact at 0.30 s, `opened` at 0.36 s, the door at 90 degrees at 0.71 s and control at 0.90 s, each within 0.02 s. At trust 0.2 and hurry 0 the chance is 0.40. Force `accept` to 0.39, press E on the hamster and expect it lifted clear at 0.64 s. Reset, force 0.40 and expect a dodge by 0.20 s and an empty hand.
16. **Milestone 5, wide view.** Add a sofa as a refuge. Open `ferret-cage` with the ferret forced awake and the player 3 m away. Force `leave` to 0.29, call `elapse(1/60)` and expect the ferret out, then at the refuge it reports, with no wall crossed. Reset, force 0.30 and expect it to stay.
17. **Milestone 5, edge cases.** Call `dose("player", 5)` 0.25 s into a door press and expect no change to the door. Force a refusal and `bite` 0.24 with a 1.5 kg ferret. Expect 5 health points lost, the hand emptied, and movement input accepted again 0.4 s later. Close a door on an animal in the opening and expect the door at 30 degrees and the animal unhurt.
18. **Milestone 6, player view.** Bench `tank-10` with 6 fish. Aim at the middle of the front pane, 0.91 m above the floor, and left click once with empty hands. This milestone's pane offer lands the fist. Expect 100−20×5 = 0, 5 health points lost by the player once, then `burst`, `spilled` and six `stranded` in that order, 10 mm of water left after 2.47 s within 0.1 s, and a puddle of 3.35 m² within 5%, which fits the 30 m² floor. Release three fish into this item's pot with 3 L, then call `elapse(10/60)`. Expect them alive with condition 40 and the others dead.
19. **Milestone 6, wide view.** Bench `tank-55`. Strike it once through the pane offer, aimed 0.245 m below the surface, which is 0.75+0.533−0.035−0.245 = 1.00 m above the floor. Expect 100−20×2.5 = 50, a crack and a jet from the point of contact. The flow is 0.6×0.000005×√(2×9.81×0.245) = 0.0000066 m³ per second. Expect 0.39 L lost after 60 s, within 5%. Punch again and expect a burst.
20. **Milestone 6, theft and weight.** Call `load(0)` and set `tank-10` to 6.0 L with no fish. It is 13.4+6.0 = 19.4 kg and lifts. At 7.0 L it is 20.4 kg and is refused as too heavy. Call `load(5780)`, the normal load. At 0.5 L the total is 19.68 kg and it lifts. At 1.0 L the total is 20.18 kg and it is refused. Then `assign` h0001 a hamster in `hamster-small` and carry it onto the landing. Expect one `take`, one `taken`, the hamster inside and the owner unchanged. Await `walk.things.flush()`, reload with the same storage and call `room(true)`. The bench itself is not saved. Expect `read(id)` to give the same owner, theft mark and contents.
21. **Milestone 6, edge cases.** Drop a nano tank 0.75 m, then another 0.29 m, and expect the first broken and the second whole. Call `room(false)` during a burst, `elapse(1/60)`, then `room(true)`, and expect an empty tank, the same puddle and fish timers 60 s further on.
22. **Milestone 7, player view.** At H use `assign` to give h0001 a `tank-29` and a budgie pair, and wait for the room event `ready`. Expect both supported in an allowed room with 0.90 m of free passage, and a listed reason if it is not the living room. Walk in through the front door and reach both service sides.
23. **Milestone 7, wide view and reduced detail.** From the wide camera at H at 18:00, capture `detail("full")` and `detail("auto")` at the same frozen time. Repeat at B from the wide camera and from 40 m east of the window. Expect no pixel to differ by more than 6 of 255 in any channel, a mean difference of at most 1 of 255 over the enclosure's box, and the tank's glow visible in both from 40 m.
24. **Milestone 7, edge case.** Run the audit over all linked homes. Expect every record placed or listed as `unplaced` with a reason, and none in a single residence or a unit without a household. Assign h0001 a grey, force its living room to refuse `bird-grey` and expect the next room to be tried.
25. **Milestone 7, performance.** At B bench three full enclosures, four animals and a shoal of 18, with ten reduced sets on stands beyond the window. Warm up for 300 updates, then record 1,800 updates of 1/60 s. Expect from `cost()` at most 44 calls, 120,000 triangles, 30 MB of textures, 0.35 ms on average and 0.80 ms at the 99th percentile. Run the timing in ordinary Chrome with `?qa`, not in the capture harness, whose `performance.now` stands still. `cost()` opens its own `recordCosts` session, because `performance-budget` scopes measure nothing without one, and counts this item's own meshes, triangles and texture bytes, because scopes count only CPU time. The browser clock steps by about 0.1 ms, so average over the whole run and take the percentile over batches of 10 updates, divided by 10.

## Out of scope

- Dogs and cats: `dog-breeds`, `dog-behaviour`, `cats` and `player-pet-ownership`. Their beds, litter boxes and leashes: `pet-items`.
- Pet shops, shop tanks, stock and sales: `specialty-retail-interiors`.
- Wild fish: `fish`. Wild rabbits: `wildlife-population-and-habitat`.
- Vets, injuries and bodies: `injured-and-dead-animals`. The shelter: `animal-services`. Resale: `stolen-goods-and-pawn` and `classifieds-and-marketplace`.
- Mopping and cleaning motions: `household-chore-actions`. Power and heating faults: `home-utilities-and-hvac`.
