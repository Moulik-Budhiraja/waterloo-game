# Interior finishes by era and wealth

## Summary

Every home in Waterloo and Kitchener gets a matched set of interior finishes that fits when it was built, when each room was last redone and how much its owner spent. An untouched 1890s house has plaster, radiators, 184 mm baseboards and pine boards. A 1970s house has panelling, shag and gold appliances, a 1990s house has honey oak and beige carpet, and a 2015 condo has grey plank and white quartz. Each room carries its own renovation history, so a 1976 kitchen can sit beside an 1895 living room and a bathroom finished this year. This item supplies the history, the finish choices, 17 new shell finishes, 25 fitting finishes and a small family of cabinet fronts. The shell kit still builds the walls and floors. The room generators, which are built after this item, will place cabinets, appliances and radiators. Until then the finished rooms appear only in this item's QA bay.

## References

I read these on 23 December 2026 unless a line says otherwise. Listing pages are evidence about types of houses only. Never copy a private home's interior onto its real address.

- [Kitchen & Bath World, before and after kitchens in Kitchener-Waterloo](https://www.kitchenbathworld.ca/blog/kitchen-renovations-kitchener-waterloo-before-after), 21 September 2026. A 1970s Kitchener bungalow goes from dark panelling and brown cabinets to grey shaker doors, white quartz and vinyl plank. A Waterloo condo from the early 2000s goes from honey oak and laminate to white shaker and quartz. Take both the original sets and the replacement sets from here.
- [429 Gatestone Boulevard, Waterloo](https://www.thehomeman.net/listings/429-gatestone-boulevard-waterloo-ontario-40362186/), built 1992, listed 25 January 2023. It has quartz counters in the kitchen and broadloom in the family room. Take the lesson that one local house mixes eras room by room.
- [The Cooperage at the Barrel Yards, Waterloo](https://www.barrelyards.com/residential/barrel-yards-the-cooperage), undated page. It lists luxury vinyl plank, quartz counters, espresso maple cabinets and stainless appliances. Use it for the 2010s tower set, including the dark cabinet variant.
- [Barrie house built in 1971](https://www.orilliamatters.com/local-news/time-warp-very-retro-home-could-have-been-set-for-that-70s-show-3821513), Village Media. The agent describes a house left as built, with panelling, a basement bar, wallpaper, "shag-style carpet" and its original counters and vanities. It is the nearest documented untouched 1970s interior I found. Barrie is outside the two cities, so use it for the combination and not for a placement.
- [Caliber Contracting, century home renovation guide](https://calibercontracting.ca/century-home-renovation-guide-ontario), 12 March 2026. This Kitchener-Waterloo firm says sound plaster is worth keeping, but that rewiring, plumbing or insulation work usually ends with plaster replaced by drywall. Take the rule that opening the walls changes the wall material and trim together.
- [Heritage impact assessment, 1198 Fischer-Hallman Road, Kitchener](https://app2.kitchener.ca/AppDocs/OpenData/AMANDADataSets/687795_Heritage%20Impact%20Assessment.pdf), 12 December 2022. The original lath and plaster of a mid-19th century house had been replaced with gypsum board. It confirms locally that an old shell does not prove an old interior.
- [CIBC renovation poll](https://cibc.mediaroom.com/2024-11-28-Nearly-half-of-Canadians-are-engaged-in-home-renovations,-with-average-expenditures-doubling-since-2019), 1,500 Canadians, 18 to 25 September 2024. Of the listed work, small upgrades were 46 percent, bathrooms 39, flooring 32, kitchens 27 and basements 26. Use only the ratios between them.
- [Kitchener](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530013.1..1?format=csv) and [Waterloo](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530016.1..1?format=csv) census profiles, construction periods released 21 September 2022. I took the counts from [building classification](building-classification.md), which queried them on 19 December 2026.
- [Retro Renovation on appliance colours](https://retrorenovation.com/2020/12/26/when-was-avocado-introduced-as-a-color-on-kitchen-appliances/), 26 December 2020. Coppertone arrived in 1964, avocado in 1966 and harvest gold in 1968. Use these as earliest years.
- [Shag carpet](https://en.wikipedia.org/wiki/Shag_carpet), undated. Cut pile runs from 1½ to 3 inches, which is 38.1 to 76.2 mm. Take the low end so furniture feet still read as resting on the floor.
- [Rococo two-column radiator](https://www.theoldradiatorcompany.co.uk/product/rococo-2-column-ornamental-38in/), undated. The American Radiator Company made it from the 1890s to the 1920s. It is 965 mm high with legs and up to 216 mm deep. Use these for the clearance tag.
- [1970s panelling sizes](https://engineerfix.com/where-to-buy-70s-wood-paneling-vintage-new/) and [Caesarstone slabs](https://www.caesarstone.ca/countertops/4030-stone-grey/). I read search extracts only. They give 4 by 8 foot sheets about a quarter inch thick with V-grooves, and quartz in 20 and 30 mm.
- The game's own [interior shell kit](interior-shell-kit.md), [room furnishing generator](room-furnishing-generator.md), [layout generator](interior-layout-generator.md) read on 23 December 2026. Only the shell kit has code today. The furnishing and layout generators are specs.

I found no dated local photograph of an untouched 1890s interior with pine floors. The pine width and stain below are chosen. If a dated local photograph turns up, change the finish record and leave the rules alone.

## Player experience

You step into a narrow brick house off King Street. The front room has a tall dark baseboard, a cream radiator under the window and worn pine boards that run toward the hall. You push into the kitchen and it is 1976, with walnut laminate doors and a gold fridge. Upstairs the bathroom is bright, grey and new. Nobody explains it, but you can tell the owners had money twice.

Three streets over, a split-level still has its first carpet. The basement is brown panelling from corner to corner. In a tower by the tracks every unit on a floor has the same grey plank, except the one whose owner tore it out.

A good version lets a player guess the decade from one doorway and be right about that room, then wrong about the next. In a bad version every house is a museum of its birth year, or each cabinet, counter and floor was picked separately and nothing goes together. It is also bad when a finish changes after you reload, when gold appliances turn up in half the city, or when the baseboard changes colour halfway along a wall.

## Behaviour and numbers

### Construction year

Take the first available source in this order.

1. An exact original year with confidence `observed` or `interpreted` in building classification.
2. A year in an accepted layout or shell plan for the same building, passed by the caller as `planYear`. For a converted part use its recorded conversion year. No layout service exists yet, so this is absent today.
3. A band with confidence `observed` or `interpreted`. Draw a year inside it.
4. A drawn band from the city's census counts.

An `inferred` classification era is not evidence about one building. All 1,178 domestic campus buildings currently carry the inferred band 1961 to 1980, because it is Waterloo's most common one. Following it would make every home in the game a 1970s house. Classification has no exact-year field. It holds the band as text such as `1961-1980` in `attributes.era` and the confidence in `attributes.basis.era.confidence`. Its `get` returns a record only while that area is loaded. The caller parses the text into `Premises.era` and waits for the area, because a missing record is not the same as missing evidence. Mark any drawn year `basis: 'drawn'`, never display it as a fact and never write it back to classification.

For source 4 use the eight census counts from through 1960 up to 2016 to 2021. Waterloo is 4530, 10955, 8310, 7715, 4830, 2410, 3065, 5215, which sum to 47,030. Kitchener is 19090, 29425, 12795, 10355, 7510, 6865, 6025, 7755, which sum to 99,820. Set the first count to 0 for a building of five or more storeys, a chosen limit because the towers here came later. Split the first band into 1870 to 1899, 1900 to 1919, 1920 to 1944 and 1945 to 1960 with shares 10, 15, 20 and 55 percent. These shares are chosen to favour the postwar growth years, since the census gives no finer split. A year from 2022 on needs evidence.

### Draws

Use `hash` from the material library with this text tuple, joined in this order: `'ifp1', building, unit, room, layer, seed`. Leave out the unit, room and layer for building draws and put the draw name in their place.

- Band is `hash('ifp1', building, 'band', seed)` modulo the city's total, walked through the counts in order.
- Early split is `hash('ifp1', building, 'early', seed) % 100`.
- Year is the band's first year plus `hash('ifp1', building, 'year', seed)` modulo the band's width in years.
- Grade is `hash('ifp1', building, unit, 'grade', seed) % 100`.
- An event bucket is `hash('ifp1', building, unit, room, layer, seed) % 10000`.
- A scheme bucket is `hash('ifp1', building, unit, room, 'scheme', year, seed) % 100`, where year is that room's fitting year.
- A floor, cover or trim paint bucket uses the same form with the word `floorPick`, `coverPick` or `trimPick` and that layer's year.

The `year` in the last two forms means a new renovation draws a new look, while everything else in the home stays the same.

For Waterloo house 219956329 with seed 37 the band and year draws give 1983. For apartment building 565144326, which has six storeys, they give 2005. I computed both with the shipped hash in a separate script, not with the game.

### Wealth

Grades are 0 basic, 1 standard and 2 premium. An owner-occupied home whose fictional household in `population.json` is linked to the building uses that household's income band and the furnishing generator's cuts. Bands 0 and 1 give 65, 30 and 5 percent, bands 2 and 3 give 25, 60 and 15, and bands 4 and 5 give 10, 45 and 45. A rented or unlinked home uses 35, 46 and 19 percent. Those are the same cuts weighted by the town's 1,000 households, of which 341, 393 and 266 fall in the three pairs. Basic is 0.341 × 65 + 0.393 × 25 + 0.266 × 10 = 34.65, standard is 45.78 and premium is 19.57. Round these to 35, 46 and 19 so they total 100. Only two of the 1,000 households have a `home` today. h0001 at 219956329 is an owner in band 2, and h0002 at 565144326 is a tenant, so exactly one home uses its own band.

Take the band from the starting `population.json` row and never from the live resident service. That file does not change in play, so a later tenant or a pay rise never changes the walls. The resident model gives a generated family band 0 and tenure `tenant` as placeholders, and those must not count as evidence. No function here accepts a real address and returns an income, and the result exposes the grade only to generators.

### Renovation history

Each room has up to five layers.

| Layer | What it replaces | Rooms | Chance per year at standard grade |
|---|---|---|---|
| gut | fittings, walls, trim, floor, paint | kitchen | 0.0400 |
| gut | the same | bathrooms, shared between them | 0.0578 ÷ bathroom count |
| gut | the same | finished basement room | 0.0385 |
| strip | wall material, trim, doors, ceiling, paint | every room | 0.00593 |
| floor | floor covering | every room | 0.0237 |
| floor on boards from before 1945 | floor covering | living rooms, bedrooms, halls | 0.00593 |
| paint | wall colour or paper | every room | 0.0681 |
| appliance | fridge, stove, dishwasher | kitchen | 0.0200 |

The kitchen rate means one refit about every 25 years, which is chosen. The others scale from it by the CIBC ratios. Bathrooms are 0.04 × 39 ÷ 27 = 0.0578, basements 0.04 × 26 ÷ 27 = 0.0385 and paint 0.04 × 46 ÷ 27 = 0.0681. Flooring is 0.04 × 32 ÷ 27 = 0.0474, halved to 0.0237 because one job is chosen to cover half the dry rooms. Strip is a quarter of the floor rate, chosen because most people never open their walls. Old boards get the same quarter rate because they are usually sanded, not covered. Appliances really fail sooner than every 50 years. Their slow rate is chosen so gold and almond ones survive often enough to be seen. Use the unrounded products in code.

Multiply every rate by 0.6 for basic, 1.0 for standard and 1.5 for premium, then by 0.7 if rented. These factors are chosen so owners with money redo rooms more often and landlords less.

Find the newest event directly. Let k be the event bucket, u = (k + 0.5) ÷ 10,000 and r the final rate. The age is floor(−ln(u) ÷ r) years and the event year is the start year minus the age. The start year is 2026, fixed at world creation. If the event year is less than the construction year plus 10, the layer is original. Ten years is chosen because few people replace a new room.

At kitchen rate 0.04, bucket 9999 gives an age of 0 and the year 2026. Bucket 0 gives 9.903 ÷ 0.04 = 247.6 years, so the room is original in every building here. A 1974 kitchen is still original with probability e^(−0.04 × 43) = 0.179, because events from 1984 to 2026 cover 43 years. For a 2015 kitchen the window is 2025 and 2026, so it is 0.923. For an 1895 kitchen it is 0.008, but its living room keeps its boards with probability 0.485. A building from 2017 or later has no possible event.

A layer's year is the newest of its own event, its parent events and the construction year. Gut is parent to all others. Strip is parent to paint. Only a kitchen has an appliance layer. A gut layer in a room without one stays at the construction year. Role IDs in the draws and in every count below are `living`, `kitchen`, `bath`, `bed1`, `bed2`, `hall` and `basement`, and extra bathrooms are `bath2` and so on.

### The eight sets

A layer uses the set for its own year. Boundaries are inclusive and the trim eras match the kit, so 1944 is set B and 1945 is set C.

| Set | Years | Living floor, percent | Bedroom floor, percent | Wall cover, percent | Heating tag |
|---|---|---|---|---|---|
| A | through 1919 | pine 60, hardwood 40 | pine 100 | neutral 40, paper 35, sage 15, clay 10 | radiator |
| B | 1920–44 | hardwood 100 | hardwood 70, pine 30 | cream 45, paper 30, sage 15, neutral 10 | radiator |
| C | 1945–64 | hardwood 85, carpet 15 | hardwood 90, linoleum 10 | cream 50, sage 25, paper 15, neutral 10 | floor register |
| D | 1965–79 | shag gold 35, shag green 20, shag rust 15, hardwood 30 | shag gold 30, shag green 20, shag rust 10, carpet 40 | cream 40, paper 35, clay 25 | floor register |
| E | 1980–89 | carpet 80, hardwood 20 | carpet 100 | cream 50, beige 30, paper 20 | floor register |
| F | 1990–2004 | beige carpet 75, hardwood 25 | beige carpet 100 | beige 60, neutral 25, sage 15 | floor register |
| G | 2005–09 | hardwood 60, beige carpet 40 | beige carpet 100 | beige 60, clay 20, neutral 20 | floor register |
| H | from 2010 | grey plank 65, oak plank 20, hardwood 15 | grey plank 50, beige carpet 50 | grey 50, white 50 | floor register |

All shares are chosen. They follow the references for sets D, F and H and the kit's era fallbacks elsewhere. In set D every finished basement room has walnut panelling. Living rooms whose strip year is in set D have it when the `coverPick` for the strip year is 0 to 34. If such a room is not panelled and its paint year equals its strip year, buckets 35 to 60 give cream, 61 to 83 paper and 84 to 99 clay, which are 26 + 23 + 16 = 65 buckets. In every other case use the paint year's row of the table. In set E basement rooms use honey panelling. Panelling belongs to the strip layer, so new paint does not remove it. When paint is newer than panelling, a `coverPick` of 0 to 49 leaves the wood and 50 to 99 gives white-painted panelling.

Trim, crown, doors and ceiling use the kit's own shares at the strip year. Trim installed before 1945 is stained brown. If the paint year is 1980 or later, a `trimPick` of 50 to 99 paints it white. Walls are plaster or drywall by the kit's draw at the strip year. For set A and B rooms that were never stripped, force plaster. Panelling always forces drywall. Painted old trim uses the kit's shipped `trim3` finish on the old profile.

Heating follows the building and not the room. Use the set of the construction year. An apartment building from 1965 to 1989 gets `baseboard-electric` and one from 1990 on gets `fan-coil`, both chosen. A radiator tag reserves 965 × 216 mm by 64 mm per section, with 25 mm behind it. The section width is chosen from a search extract.

### Kitchens and bathrooms

One scheme draw selects a whole row. Buckets 0 to 59 take row 1, 60 to 84 row 2 and 85 to 99 row 3. These shares are chosen so the best-known look leads. If a kitchen or bathroom floor is newer than its gut, take only the floor from the table for the floor year's set, choosing the row with that year's `floorPick` and the same cuts.

| Set | Row 1: fronts, counter, floor, appliances | Row 2 | Row 3 |
|---|---|---|---|
| A | cream beadboard, maple, pine, white enamel | green beadboard, maple, pine, black enamel | fir beadboard, soapstone, hardwood, black enamel |
| B | cream slab, linoleum with steel edge, linoleum, white enamel | green slab, linoleum, linoleum, white enamel | fir beadboard, maple, hardwood, white enamel |
| C | birch slab, red laminate, linoleum, white enamel | white slab, grey laminate, linoleum, white enamel | birch slab, grey laminate, linoleum, white enamel |
| D | walnut slab, gold laminate, gold sheet, harvest gold | dark oak raised, almond laminate, gold sheet, avocado | walnut slab, almond laminate, linoleum, coppertone |
| E | almond slab with oak edge, almond laminate, linoleum, almond | honey oak raised, almond laminate, linoleum, almond | dark oak raised, almond laminate, ceramic, white |
| F | honey oak cathedral, beige laminate, linoleum, white | honey oak raised, beige laminate, ceramic, white | white raised, beige laminate, ceramic, almond |
| G | maple raised, beige laminate, ceramic, stainless | espresso shaker, dark granite, large grey tile, stainless | honey oak raised, dark granite, ceramic, black |
| H | white shaker, white quartz, grey plank, stainless | espresso shaker, white quartz, grey plank, stainless | grey shaker, white quartz, oak plank, stainless |

For appliances use the fitting year at first, and the appliance year if it is newer. A newer appliance takes the first-row colour of its own set. If the colour did not exist yet, use white enamel. Harvest gold starts in 1968, avocado in 1966 and coppertone in 1964, so a 1967 row 1 kitchen has a white fridge and a 1968 one is gold.

| Set | Bathroom row 1, buckets 0 to 59 | Bathroom row 2, buckets 60 to 99 |
|---|---|---|
| A | white hex tile, white fixtures, no vanity | pine, white fixtures, no vanity |
| B | white hex tile, white fixtures, no vanity | linoleum, white fixtures, cream vanity |
| C | ceramic, white fixtures, birch vanity | ceramic, pale green fixtures, birch vanity |
| D | gold sheet, harvest gold fixtures, walnut vanity | linoleum, avocado fixtures, walnut vanity |
| E | linoleum, almond fixtures, almond vanity | ceramic, white fixtures, honey oak vanity |
| F | linoleum, white fixtures, honey oak vanity | ceramic, almond fixtures, honey oak vanity |
| G | ceramic, white fixtures, maple vanity | large grey tile, white fixtures, espresso vanity |
| H | large grey tile, white fixtures, white shaker vanity | grey plank, white fixtures, grey shaker vanity |

Handles, taps and hinges use one metal for the fitting year's set. Sets A, E and F use brass, sets B, C, G and H nickel and set D bronze, all chosen. Rooms without fittings use the strip year.

Grade then makes these swaps and no others. Basic turns granite into beige laminate and quartz into white laminate. Premium turns laminate into dark granite in set F, living carpet into hardwood in sets E, F and G, and grey plank in dry rooms into oak hardwood in set H. All are chosen. Apply the swaps after the draw so one unit's finishes stay matched.

There are 8 × 3 = 24 kitchen rows and 8 × 2 = 16 bathroom rows. Counting the seven rooms and their separate years, whole homes rarely repeat. Direct repetition is measured in check 10.

### Buildings with many units

A building of five or more units was finished by one builder. All its original finishes use the building ID in place of the unit, plus one of two builder packages. Package `light` is kitchen row 1 and package `dark` is row 2. Choose with `hash('ifp1', building, unit, 'package', seed) % 100`, below 50 for light. Renovation events still use the unit. Rented towers use one grade for the whole building. Condo units draw their own grade for renovations, while original finishes use the building's grade. In an apartment built from 2010 on, bedrooms copy the living floor.

### Open rooms and shared walls

Rooms that the layout joins into one open zone share floor and paint events, keyed by the zone ID in place of the room. A kitchen gut in such a zone changes fittings only. Where two different floors meet at a door or a cased opening, pass the kit's `transition` region. Use the kit's own threshold and no new one.

Each side of a shared partition uses its own room's cover, wall material and trim. The kit builds one plan per partition and copies the front finish to the back when the back is not given, so the caller must pass both rooms to `partition`. The front is the plan's `room` and the back is its `neighbour`. The door leaf, jambs, head and stops follow the older strip year of the two rooms. If the years are equal use the lexicographically smaller room ID. Each side keeps its own casing, base and crown.

### Wear

Choose the kit's wear from each layer's age. Ages 0 to 4 years are clean, 5 to 29 are used and 30 or more are worn. These bounds are chosen. Use the paint year for walls and ceilings, strip for trim and doors, and floor for floors. Pass them as `wearByRun`. The kit has one trim run for both sides of a partition, so trim there takes the front room's wear. A `property-condition-and-wear` record for that room replaces this rule.

### New finishes

These extend the kit's lists. Colours are sRGB and all colour and roughness values are chosen to sit beside the kit's shipped ones. None is measured from a real sample.

| Key | Slot | Family | Colour | Roughness | Thickness, mm | Mass, kg/m² | Pattern |
|---|---|---|---|---|---|---|---|
| pine | floor | wood | #B8874F | 0.50 | 19 | 8.2 | boards 127 mm wide |
| shag-gold | floor | fabric | #B08A3E | 0.95 | 38.1 | 3.5 | shag |
| shag-green | floor | fabric | #7A7A40 | 0.95 | 38.1 | 3.5 | shag |
| shag-rust | floor | fabric | #9A5230 | 0.95 | 38.1 | 3.5 | shag |
| carpet-beige | floor | fabric | #C8B89B | 0.90 | 12 | 2.2 | kit carpet |
| plank-grey | floor | plastics | #9B9A96 | 0.40 | 5 | 8 | kit vinyl |
| plank-oak | floor | plastics | #C2A47E | 0.40 | 5 | 8 | kit vinyl |
| sheet-gold | floor | plastics | #B5984F | 0.36 | 2.5 | 3 | 228.6 mm printed squares |
| hex-white | floor | concrete | #E9E7E0 | 0.26 | 6 | 14 | 25.4 mm hexagons |
| tile-grey | floor | concrete | #A9A8A4 | 0.30 | 10 | 20 | kit ceramic |
| panel-walnut | cover | wood | #6E4729 | 0.42 | 0 | 0 | grooves |
| panel-honey | cover | wood | #A87443 | 0.42 | 0 | 0 | grooves |
| panel-white | cover | wood | #EAE7DE | 0.50 | 0 | 0 | grooves |
| cream | cover | concrete | #EDE3CB | 0.66 | 0 | 0 | paint |
| beige | cover | concrete | #D9CBB2 | 0.66 | 0 | 0 | paint |
| grey | cover | concrete | #C6C9CA | 0.64 | 0 | 0 | paint |
| white | cover | concrete | #F1F0EB | 0.64 | 0 | 0 | paint |

Pine mass is 0.019 m × 430 kg/m³ = 8.17, rounded to 8.2, with a chosen density. Other masses are chosen near the kit's equivalents. Thickness grows downward from the finished floor, as in the kit, so no walking height, furniture or door clearance changes. Panelling is a surface pattern on 12.7 mm drywall. Its own 6.35 mm sheet is not modelled as a separate layer. Grooves are 3 mm wide and 1.5 mm deep in the normal pattern. They stand at 0, 102, 305, 406, 610, 711, 914 and 1,118 mm across each 1,219.2 mm sheet. That spacing is chosen to look irregular while staying near the 12 to 16 inch rhythm.

The kit's floor cell is a solid whose opaque top is at height 0, and its coverage test requires that top. Strands placed inside it would be hidden. Keep the solid unchanged for collision, coverage and mass. At full detail draw its top 38.1 mm lower as the backing, and add four strand layers at 9.5, 19, 28.6 and 38.1 mm above the backing, so the last is at 0. Build strands from the same 406.4 mm cells, so that a broken cell loses its strands. Give the strand mesh the floor's finish name and `userData.ids`, because the kit's `surfaceAt` and `ray` read the drawn meshes. Middle and distant detail use one flat surface at 0 with a matching normal pattern. Strands do not move when walked on. The kit has no shoe contact rule. Its carpet has a fixed worn strip 300 mm either side of the plan's `traffic` line, and shag and beige carpet use that same strip. Beige carpet at 12 mm gives the same tuft edge as the kit's 10 mm carpet.

Fitting finishes are registered with the material library under `finish-` and the names in the kitchen and bathroom tables.

- Eleven front finishes: cream #E8DFC6, green #A9B79A, fir #9A6236, birch #D2AC76, white #F0EFEB, walnut laminate #6B482D, dark oak #6A4324, almond #E6DAC0, honey oak #B97C3C, maple #C99A62 and espresso #3A261C. Grey shaker uses #8B8E8F as a tint of white and is not a separate finish.
- Eight counters: maple block #C08F55, soapstone #4A4E4C, linoleum #7C3B34, laminate #D8CDB4 with tints for red #A63A32, grey #B4B8B7, gold #C9A24E, almond #E4D8BD, beige #CDBEA2 and white #EFEDE7, dark granite #3E3A37, white quartz #F2F1ED with grey veins covering 3 percent, steel edge #B8BABB and oak edge #B97C3C.
- Six appliance and fixture finishes: enamel #F3F1EA with tints for harvest gold #C8963E, avocado #6B7138, coppertone #7C4A2C, almond #E8DCC4, pale green #BFCDB4 and black #1E1E1E, stainless #B9BBBC, cast iron #C9C4B5, nickel #B6B1A6, brass #B08D4F and bronze #5A4632. The metals use the library's metals family.

That is 11 + 8 + 6 = 25 fitting finishes. Counters are 38.1 mm thick for laminate and wood and 30 mm for granite and quartz.

### Cabinet fronts

This item makes the visible front stock because its shape dates a room as much as its colour. `kitchens-generator` and `bathrooms-generator` make the boxes, toe kicks, counters and layout. The six profiles are slab, beadboard, raised, cathedral, shaker and glazed. Each is 19.05 mm thick. Frames are 57.15 mm wide, shaker panels sit 6.35 mm back and the cathedral arch rises 50.8 mm. Cathedral fronts apply to upper doors only, and the matching base doors are raised. All dimensions are chosen from common cabinet stock. Stretch only the middle of a front between 228.6 and 914.4 mm wide and 127 and 1,066.8 mm high, so frame widths never distort. Do this in the vertex shader from a per-instance width and height, so fronts of different sizes share one draw. No table row uses glazed. It is there for a caller that asks for it on upper doors, in place of cathedral and never together with it. A kitchen therefore needs at most three front meshes.

## States and edge cases

- A palette is `absent`, `ready`, `degraded` or `failed`. It is synchronous and pure, so there is no loading state. Meshes load through the kit.
- One feature that throws in setup stops every feature and the map, so nothing in setup may throw. Catch each registration by itself, log it and mark that key unavailable. A palette that wants the key is then `degraded` and uses the nearest shipped finish. Pine and shag map to hardwood and carpet, beige carpet to carpet, planks to vinyl, gold sheet to linoleum, hex and grey tile to ceramic, panelling to clay, and beige, cream, grey and white to neutral. Record the wanted key so a later load corrects itself. A missing hook cannot happen in a finished build, because the hook ships in the same source. `finishQA.fail('hook')` makes registration report failure so this path can be tested.
- An unknown room role uses the bedroom floor column. Utility and unfinished rooms pass no finishes, and the kit keeps its concrete.
- Halls and entries use the living column and their own events. A dining room uses the living column and shares the living floor event if the layout gives both rooms one floor zone.
- Reject a nonfinite year, a construction year after the start year, a seed outside unsigned 32 bits, a duplicate room ID or an unknown layer before changing anything.
- A construction year equal to the start year is valid and gives no events. A year before 1870 is valid with evidence and uses set A.
- Dated evidence beats every draw for its own layer. An undated photograph sets the finish and leaves the year unknown. Unknown years use the construction set for later matching.
- During `renovation-and-construction-states`, keep the old palette until that owner reports completion. An abandoned job leaves whichever layers it completed.
- A renovation in play sets the layer to the current game year. If the same layer is renovated twice, the higher revision wins. Retrying a serial returns the first receipt.
- Broken or burned parts keep their damage under paint. The kit does not do this today. Its `stockGeneration` includes every finish, so `retry` with a changed finish starts a fresh record, and every hole, burn and door position is lost. Before a finish change, build a new record from `initialChanges(newBill)` in `changes.ts`. Copy the revision, the receipts, and each condition, removed part and door pose whose part still exists and was not replaced. Pass it as the second argument of `retry`. New paint replaces nothing. A floor change drops the `floor/` cells. A strip drops wall faces, lath, trim and the whole door group. Copy or drop a door group as a whole, because `assembly` rejects a leaf without its hinges. Repair restores the room's current finish, not the original one.
- If the player is standing in the room, wait until the kit's swap can publish. The kit registers the new group before it releases the old one. That leaves no gap, but a shared `PhysicsService` refuses a second body with the same owner, and the kit's QA avoids this only by making a new service for each group. In production the `register` provider must keep one body per shell owner, call `replaceParts` on it with a rising revision, and make the old group's release do nothing once the new group owns the body. The caller passes `obstacles` in the kit's `Obstacle` form for objects standing on the floor. If one meets the 50 mm above the replaced floor, a chosen height, reject the change with `occupied`.
- `ctx.checkpoint()` returns nothing and hides errors. After calling it, read `snapshot('interior-finish-palettes').status` from save-state. `durable` gives a saved receipt. `pending` or `unavailable` keeps the new finish visible for the session and reports `pending`. `conflict` means another tab saved first and is reported by that name. The host saves again when the page closes, so a pending change can still become durable. If that also fails, a reload returns to the last durable state.
- Unloading a room discards the result. Loading it again computes the same one. The game clock, weather and season never enter a draw.
- When a new edition changes a share or a table, use a new prefix after `ifp1` for new worlds. Existing worlds keep their edition, so no visited home changes. This needs the edition to be saved, as described under Interfaces.

## Interfaces

Put TypeScript in `src/things/interior-finish-palettes/`, Blender sources and checks in `tools/things/interior-finish-palettes/` and exports in `public/assets/things/interior-finish-palettes/`. The default Thing is `thing.ts` and requires `interior-shell-kit`, `material-library`, `asset-pipeline` for the front models and `save-state`. Register finishes in setup and unregister them through `ctx.onCleanup`.

```ts
type Layer='gut'|'strip'|'floor'|'paint'|'appliance'
type Premises={city:'Waterloo'|'Kitchener',building:string,unit:string,units:number,levels:number,
 kind:'house'|'apartment',seed:number,rented:boolean,band?:0|1|2|3|4|5,start:number,
 era?:{year?:number,band?:[number,number],confidence:'observed'|'interpreted'|'inferred'},
 planYear?:number,grade?:0|1|2,evidence?:{room:string,layer:Layer,year?:number,finish?:string}[],
 rooms:{id:string,role:string,zone?:string,finished:boolean}[]}
type RoomHistory={room:string,years:Record<Layer,number>,original:Record<Layer,boolean>}
type FrontTag={profile:'slab'|'beadboard'|'raised'|'cathedral'|'shaker'|'glazed',finish:string,tint?:string,
 part:'base'|'upper'|'drawer',edge?:string}
type FrontPart={mesh:string,level:0|1|2,size:[number,number],finish:string,tint?:string,release():void}
type Receipt={serial:string,revision:number,state:'saved'|'pending'|'rejected',
 reason?:'occupied'|'stale'|'invalid'|'conflict'}
type RoomPalette={state:'ready'|'degraded',shell:Overrides,tread:'soft'|'wood'|'vinyl'|'hard',fronts?:FrontTag,counter?:string,
 appliance?:string,fixture?:string,vanity?:string,metal:string,heating:string,wanted:string[]}
interface InteriorFinishPalettes{
 buildYear(p:Premises):{year:number,basis:'evidence'|'plan'|'drawn'}
 history(p:Premises):RoomHistory[]
 palette(p:Premises,room:string):RoomPalette
 partition(p:Premises,front:string,back:string):Overrides
 renovate(c:{serial:string,premises:Premises,room:string,layer:Layer,year:number,scheme?:number,
  obstacles?:Obstacle[]}):Promise<Receipt>
 front(tag:FrontTag,width:number,height:number,level:0|1|2):FrontPart
 subscribe(f:(e:{building:string,unit:string,room:string,revision:number})=>void):()=>void
}
```

`buildYear`, `history` and `palette` read no scene, clock or network. After a change commits, saved or pending, call each `subscribe` listener once in its own `try`, so one bad listener cannot block another. This item calls that event `finishChanged`. `front` throws on an unknown profile or finish and on a size outside the limits.

### Changes to the shell kit

The kit's spec promises that this item can register pine or panelling, but its shipped code has closed lists. Add the registration hook in milestone 1. The two-era fields can wait until milestone 2.

- Add `stock-finishes.ts`, which must not import three, with `registerShellFinish({key,slot,family,colour,roughness,pattern,pitch,thickness,mass,profile})`. It returns an unregister function. `plan.ts`, `finishes.ts` and `changes.ts` read it. Throw on a duplicate or on any shipped key or recipe. A cover registers both its plaster and drywall forms. Panelling registers drywall only. Unregistering refuses new plans but leaves live shells intact until release.
- `profile()` in `changes.ts` returns `wood` for every key it does not know, which gives wrong damage and sound. Use the registered `profile`, which is `upholstery` for carpets, `plastic` for planks and sheet and `masonry` for tile.
- `acquire()` in `finishes.ts` registers recipes only when the first shell opens. A finish added later must also be registered with the material library if shells are already open. Test the new patterns before the shipped ones in `pattern()`, because its plaster and drywall rule would treat panelling as paint.
- In `plan.ts` replace the two literal membership checks and the thickness and mass arrays with a lookup that starts with the six shipped floors and four covers, and widen both types to `string`. Keep `floors` exported, in order and unchanged, because `check.mjs` imports it.
- Add optional `backEra`, `backCrown`, `trimFinish`, `backTrimFinish` and `leafSide` to `Plan` and `Overrides`. When absent, use the values in use today. `finishes()` in `selection.ts` and `assignment()` in `inventory.ts` return fixed field lists, so add the fields there too or they are dropped. Add them to `stockGeneration` only when set, so old records stay valid.
- A two-era partition is the largest change. `plan.ts` lines 133 and 219 and `fit.ts` lines 91 and 105 use one `era`. `stage` in `index.ts` loads one era's rings, `fit` takes one section map, and `prepareLevel` and `compact` in `detail.ts` read one set. Each needs the side's own era. `rail()` in `fit.ts` uses one casing, and the jambs, head and stops use one wood.
- `planShell` is called from `index.ts`, `inventory.ts`, `qa.ts`, `thing.ts`, `audit.mjs` and the tests. Their calls stay valid without edits. Keep every existing key, share, draw and test result.

Reuse the kit's vinyl, carpet, ceramic and paint shader branches. The new branches are boards, shag, sheet, hex and grooves, plus the strand cut-out. The kit keys a program by finish name, contact and damage state, so 17 finishes would add at least 17 programs. Key registered finishes by pattern instead. That should add six programs in an undamaged bay at full detail. Damage and reduced detail add more, so the builder must measure `renderer.info.programs.length` first. Pass pitch and colour as values. Compile them with the kit's existing `compileAsync` before publication.

Pass the result to the kit through `Request.palette`, dated evidence through `evidence` and accepted renovations through `saved`. In `selection.ts` an explicit request field beats `palette`, so callers must leave out floor, cover, substrate, era, crown, wear, `finishYear` and `wearByRun`, and `leaf` and `painted` on openings. A field present as `undefined` still wins. Always pass `era` as the kit's number, 0 through 1944, 1 through 1979, 2 through 2009 and 3 after.

### Consumers

None of these has code today. All are wishlist items, and the seven room generators are built after this one. This list is the contract they must follow.

- `kitchens-generator` reads fronts, counter, appliance and metal, then calls `front`. `bathrooms-generator` reads fixture, vanity and floor.
- `bedrooms-generator`, `living-and-family-rooms-generator`, `dining-rooms-generator` and `entries-halls-and-laundry` read `shell`, `heating` and the years, so furniture can match the room. `basements-generator` also reads whether panelling is present for its bar and rec room.
- `room-furnishing-generator` takes the tags as its finish preference for built-ins. Loose furniture keeps its own rules.
- `kitchen-appliances` owns the machines and `home-utilities-and-hvac` owns radiators, registers and baseboard heaters. Each accepts the colour tag. Until they exist, use the plain test carriers in this item's QA folder.
- `renovation-and-construction-states`, `job-house-painter` and `job-tradesperson-calls` call `renovate` when work completes. The painter uses layer `paint`.
- `interior-layout-generator`, `building-shell-generator` and `facade-material-palettes` can call `buildYear` for an undated building, so the plan, brick and trim agree. If a layout has already used another era, keep its plan and this item's finishes. It reads as an altered house.

Save version 1 under world scope through save-state. Store only accepted renovations as building, unit, room, layer, year, scheme, serial and revision. Untouched homes add no rows. The record is `{edition:'ifp1',start:2026,renovations:[]}`. Request the first save from the first `update`, because `checkpoint` does nothing during setup.

For QA expose `walk.finishQA` with `mount({premises,room,force,view,carriers,partition,copies})`, `settled()`, `palette()`, `history()`, `renovate()`, `stats()`, `fail(name)`, `fade(value)` and `reset()`. Attach it as `shellQA` is attached, only on localhost with `?qa`. `force` accepts any bucket or event year by room and layer. `carriers` is `base`, `wall`, `radiator` or `none`. Mounted rooms are not saved, so mount them again with the same arguments after a reload. `reset()` removes only renovations of buildings whose ID starts with `fx-`. Supply `node tools/things/interior-finish-palettes/check.mjs --case N --out DIR`. No part of this exists yet. Milestone 1 delivers it, and milestone 2 adds `renovate`, `history` and `partition`.

## Coverage

This item covers every dwelling that receives an interior in either city. It changes no building until that building's rooms are generated, and no generator exists yet. The current domestic inventory is the kit's 1,178 blocks. I ran this from the source folder on 23 December 2026.

```sh
node -e "const f=require('fs'),r='public/assets/',d=r+'things/building-classification/placements/footprints/',k=new Set(['house','apartments','residential','dormitory','terrace','detached','semidetached_house']),s=new Set(JSON.parse(f.readFileSync(r+'campus.json')).blocks.filter(b=>k.has(b.kind)).map(b=>String(b.id))),o={},z=new Set();for(const c of JSON.parse(f.readFileSync(d+'manifest.json')).cells)for(const x of JSON.parse(f.readFileSync(d+c.file)).rows)for(const a of x.aliases)if(a.source=='campus'&&s.has(a.feature)&&!z.has(a.feature)){z.add(a.feature);const q=x.attributes.era+' '+x.attributes.basis.era.confidence;o[q]=(o[q]||0)+1}console.log(s.size,o)"
```

It printed `1178 { '1961-1980 inferred': 1178 }`. No domestic building in the current export has a dated interior or construction year.

I then applied the rules above in a separate script with seed 37, city Waterloo, unit `1`, one bathroom, owner-occupied and no linked household. It used the shipped hash and the map's storey counts, of which 100 are five or more. These are draft calculations and not game output.

| Set | A | B | C | D | E | F | G | H | Total |
|---|---|---|---|---|---|---|---|---|---|
| Buildings by construction | 24 | 16 | 114 | 216 | 196 | 306 | 70 | 236 | 1,178 |
| Kitchens by last gut | 0 | 1 | 11 | 53 | 72 | 256 | 121 | 664 | 1,178 |
| Living floors by year | 12 | 13 | 36 | 98 | 130 | 283 | 103 | 503 | 1,178 |

Of the 53 kitchens from set D, 35 drew row 1. So 1970s kitchens are 53 ÷ 1,178 = 4.5 percent, rare enough to be a find and common enough to meet. Take the kitchen and bathroom gut years and the floor years of the living room, two bedrooms, kitchen and bathroom. In 267 buildings all of them stay in one set, and in the other 911 at least two sets mix.

Private homes in the citywide stream use the same functions and the census counts of their own city. At census scale there are 99,812 + 47,040 = 146,852 occupied dwellings. They are computed on request and never stored. Shops and commercial units keep the kit's shares, because their owners choose fit-outs. The two linked homes, h0001 at 219956329 and h0002 at 565144326, have no authored interior today and follow the ordinary rules. If one gets an authored room later, that room counts as evidence.

## Art direction

A player should read the decade from the baseboard, the floor and the cabinet doors, in that order. Keep each set to one wood tone, one metal and two quiet colours. Old rooms are warm and uneven, 1970s rooms are brown and low, 1990s rooms are pink-beige and orange oak, and 2015 rooms are cool and flat. Do not push the 1970s toward a joke. The gold is dusty enamel and the panelling is dull print, with highlights only at grazing angles.

Render every finish beside the kit's approved `bay` reference and its shipped oak floor, in the same light. Match that bay's edge wear, texel scale and trim shadows. Pine should show wide boards and small dark knots, no more than two per square metre. Shag needs a ragged edge at the baseboard and visible direction changes, not a flat noise. Grey plank must repeat no board within 3 m. White quartz should be distinguishable from white laminate by its thicker edge and sharper reflection.

Build the fronts in Blender with a reproducible script and export GLB files. Six profiles at three detail levels make 18 meshes. Limits are 240, 80 and 12 triangles. Use one instanced draw for doors, one for drawers and one for glazed fronts. A full kitchen has at most 24 fronts, so eight full-detail kitchens use 8 × 24 × 240 = 46,080 triangles and 8 × 3 = 24 colour draws. The QA bay's floor is 9 × 6 = 54 cells, or 108 triangles, so four strand layers add 432 triangles and one draw. Eight such rooms add 3,456 triangles and 8 draws. The total worst case beyond the kit is 49,536 triangles and 32 draws. A larger room adds eight triangles per floor cell. The kit also reports a full-detail bay above 16 draws as over budget, so count the strand draw there. All other finishes replace a kit finish one for one and add none.

Add no textures. Everything reads the material library's shared arrays, 6,991,040 bytes as BC7 or ASTC, which is 6.99 MB, or 27.96 MB as uncompressed RGBA8. This item's own texture memory is 0 MB. The 18 front meshes together stay within 150 kB compressed.

Reduced detail follows the kit's projected-size choice. A reduced level is used only after the kit's `qualify` proof passes, and it has no fixed switch distance. Shag has its own distance value for the strands. Between 5 and 6 m the cut-out of the top layer fills until it is a solid surface at height 0, so beyond 6 m it matches the reduced floor. This is a chosen range where 38.1 mm covers about 6 pixels at 900 pixels high and 55 degrees. At 6 m the view height is 2 × 6 × tan(27.5°) = 6.25 m, and 0.0381 ÷ 6.25 × 900 = 5.5 pixels.

Sounds come from existing owners. Tag shag and beige carpet as soft, pine and hardwood as wood, planks and sheet as vinyl, and tile as hard, in `tread`. Today `floorType` in `src/sound.ts` returns tile for every room outside the library, so shag will not sound soft until `surface-footstep-foley` reads the tag. Interactions, music and prompts are unchanged.

## Milestones

```json
[
  {
    "title": "Four matched reference rooms on the real shell kit",
    "goal": "Add the shell finish hook, 17 shell finishes, 25 fitting finishes, six cabinet front profiles and the palette for explicitly given years. Show the 1895, 1974, 1995 and 2015 rooms with their exact sets while every existing kit result stays unchanged."
  },
  {
    "title": "Renovation history that mixes eras room by room",
    "goal": "Add construction years, grades, layered events, shared walls, open zones and saved renovations. Prove the mixed 1895 house, original homes, reload, failure and repeated requests."
  },
  {
    "title": "Every home in both cities",
    "goal": "Prove the seven room contracts with fixtures, connect every room generator and building owner that exists and list the ones that do not, audit the full domestic inventory and both census counts, and meet the performance and reduced-detail limits in the worst case."
  }
]
```

## Acceptance checks

Use the kit's verified setup for every rendered check. That is Chrome on Metal at 1,440 × 900 and scale 1, a 55 degree view, browser clock 2026-10-06T17:00Z, a null weather report and random seed 37. Wait for `window.walk`, a ready body and loading opacity 0. Call `walk.freeze()`, then `walk.waterloo.set({sky:'Clear',minute:780})`, `await walk.go(57.8,58.1,0,0.15)`, `walk.update(0,true)` and `walk.render()`. The ground is 5.207 m and dry. The bay's wall is centred at 57.8 m east and 55.1 m south with its finished floor at 5.407 m.

View C is the resulting player camera near (57.8, 7.312, 62.896). View W is at (63, 10.5, 62) looking at (57.8, 6.5, 55.7). View R is C at minute 1260 in Rain. View E is chosen for close edges, at (57.2, 6.1, 57.0) looking at (56.6, 5.45, 55.2). View G is for grooves, at (56.18, 6.4, 55.7) looking at (56.18, 6.4, 55.1), where one pixel is about 0.7 mm. The kit's poses `door`, at (57.92, 6.55, 57.71) looking at (58.57, 6.45, 55.1), and `back`, at (57.8, 6.52, 52.3) looking at (57.8, 6.52, 55.1), show each side of the partition. These poses were worked out from coordinates and not seen. Await `finishQA.settled()` and render one frame before each image. The bay is 3.6576 m wide, 2.4384 m deep and 2.4384 m high.

The QA carriers stand against the free wall left of the door. They are two 609.6 mm base units and one 762 mm appliance block, 609.6 × 2 + 762 = 1,981.2 mm. The free wall runs from −1,828.8 mm to the door frame at 384.4 mm, which is 2,213.2 mm. The casing is at most 89 mm wide and overlaps the opening by 16 mm, so 73 mm is lost and 2,140.2 mm remains. They fit. Wall carriers of the same widths hang above them for upper doors. Carriers hide the baseboard, so edge checks use `carriers:'none'`. The radiator test replaces them with a block 965 mm high, 216 mm deep and 5 × 64 = 320 mm wide.

1. Milestone 1 runs `node --test src/things/interior-shell-kit/*.test.mjs`, which `npm test` does not include, before and after the hook. Also compare the digests from `tools/things/interior-shell-kit/audit.mjs`. Expect the same results and byte-identical bills for the kit's fixture and 1,319 inventory selections. Register a test key `qa-pine`, then again, then `oak`. Expect the first to succeed, the other two to throw and the list to gain only `qa-pine`. Unregister everything and expect the shipped lists again.
2. Milestone 1 mounts eight rooms in views C and W: living rooms from 1895, 1974, 1995 and 2015, kitchens from 1974, 1995 and 2015, and a 2015 bedroom. Pass every layer year explicitly as the construction year, with scheme 0, floor pick 0, cover pick 0 and grade 1. For 1895 living expect pine, plaster, neutral paint, a 184 mm base and the radiator tag. For 1974 living expect gold shag and walnut panelling, and for its kitchen walnut slab fronts, gold laminate, gold sheet and harvest gold. For 1995 living expect beige carpet and an 89 mm base, and for its kitchen cathedral uppers, raised base fronts, beige laminate and white appliances. For a 2015 condo expect grey plank in living, bedroom and kitchen, white shaker, white quartz, stainless and a 114 mm base. Give the condo the `light` builder package. Show the cathedral doors on the wall carriers. In each image a reviewer who has not seen the labels must name the right decade for at least seven of the eight rooms.
3. Milestone 1 inspects edges with no carriers. In view E the shag must meet the baseboard without a gap or a layer passing through it, and its top must sit at 5.407 ± 0.001 m. Its backing is 38.1 mm lower, at 5.3689 m. In view G measure the panelling grooves at 102, 305 and 406 mm from the sheet edge within 2 mm. The first sheet starts at the bay's left edge, x = 55.9712. Apply the front stretch to the vertex positions in Node, and expect 57.15 ± 0.5 mm frames on both a 228.6 mm and a 914.4 mm shaker front. Reject widths of 228.5 and 914.5 mm.
4. Milestone 1 compares levels 0 and 2 of every new finish with the kit's own `qualify` rule. The masks must be equal and no channel may differ by more than 2 of 255. Use poses where the shipped hardwood bay passes in the same run, as a control, and repeat in R. For shag use a pose beyond 6 m. At 6 m also compare `finishQA.fade(1)` with the reduced floor under the same limits. Walk the camera from 7 to 4 m from the shag at 1.4 m/s for (7 − 4) ÷ 1.4 = 2.14 seconds and expect no visible switch.
5. Milestone 1 sets `finishQA.fail('hook')` and mounts the 1895 and 1974 living rooms. Expect state `degraded`, hardwood in place of pine, carpet in place of shag, clay in place of panelling and the wanted keys listed. Clear the fault, remount and expect `ready`.
6. Milestone 2 evaluates the age rule without rendering. At rate 0.04 bucket 9999 gives 2026. Bucket 5100 has u = 0.51005, and −ln(u) ÷ 0.04 = 16.83, so the year is 2026 − 16 = 2010. Force a 1974 kitchen's event to 1983 and expect original, since 1974 + 10 = 1984. Force 1984 and expect 1984. Bucket 9998 has age 0, so its event year is 2026. A 2017 building needs at least 2017 + 10 = 2027, so expect it to stay original. A 2016 building needs 2026, so expect it to change in 2026. Test years 1919, 1920, 1944, 1945, 1964, 1965, 1979, 1980, 1989, 1990, 2004, 2005, 2009 and 2010 and expect sets A, B, B, C, C, D, D, E, E, F, F, G, G and H.
7. Milestone 2 mounts building `fx-mix-2723`, unit `1`, year 1895, seed 37, grade 1, owner-occupied, one bathroom, with no forced events. Expect these years: living strip and floor 1895 and paint 2017, kitchen gut 1976, floor 1993, paint 2024 and appliances 1976, bathroom 2026, first bedroom strip 1962 and floor 1996, second bedroom strip and floor 1895. The kitchen event hash is 1816821328, so its bucket is 1328 and its age is floor(−ln(0.13285) ÷ 0.04) = 50 years, which gives 1976. The living room has hardwood, white paint and white-painted trim. The kitchen has walnut slab fronts, gold laminate, a ceramic floor, grey paint, harvest gold appliances and bronze metal. The bathroom has large grey tile and a white shaker vanity. Show each room in C. Mount the partition with living in front and the kitchen behind, and show it in `door` and `back`. The living side must keep its 184 mm base and the kitchen side its 70 mm base, with no trim crossing the door casing.
8. Milestone 2 checks spread. For 10,000 buildings named `spread-0` to `spread-9999`, built in 1974, grade 1, seed 37, the original kitchen share must be 0.179 ± 0.015. The standard error is √(0.179 × 0.821 ÷ 10,000) = 0.0038, so this allows almost four. At grade 0 expect 0.356 ± 0.02 and at grade 2 expect 0.076 ± 0.012. Reverse the room order and repeat with four workers. Results must be identical. A Node prototype using the shipped hash gave 0.1744, 0.3490 and 0.0719.
9. Milestone 2 renovates check 7's kitchen to layer gut, year 2026, scheme 0 while the player stands at the living room side. Expect white shaker, white quartz, grey plank and stainless after one `finishChanged`, and no change in any other room. Retry the serial and expect the same receipt and no second event. Reload, mount the same room again and expect the same finishes. Next make `Storage.prototype.setItem` throw for the key `waterloo.thing.1.interior-finish-palettes` and change the living room paint. Expect `pending`. Keep the fault until the page has unloaded, because the host saves again then. Reload, mount and expect the older paint. Pass a test cabinet in `obstacles` on a floor being replaced and expect `occupied`, with the floor and its collider intact. Last, break one wall face, open the door to 45 degrees and repaint. Expect the hole and the door angle to stay.
10. Milestone 3 repeats the inventory with the Coverage settings. Expect construction counts 24, 16, 114, 216, 196, 306, 70 and 236, which sum to 1,178, and kitchen counts 0, 1, 11, 53, 72, 256, 121 and 664. Expect 0 invalid palettes. Buildings 219956329 and 565144326 must give 1983 and 2005. For each of the 866 `house` blocks take the nine nearest others by `city.front`, with ties by ID. Block 145890265 has no front, so use its first outline point. No more than four of the ten may share the same living floor, living cover, kitchen row and bathroom row together. In the prototype the largest matching group was 1 at 716 houses, 2 at 141, 3 at 7 and 4 at 2.
11. Milestone 3 draws 47,030 Waterloo and 99,820 Kitchener two-storey test buildings, named from `census-0` in each city. Every census band's count must be within 5 percent of its source count or within 200 buildings, whichever is larger. Give a building an observed year of 2019 and expect 2019 and set H despite an inferred 1961 to 1980 band. Give the inferred band alone and expect a drawn year.
12. Milestone 3 mounts one contract fixture for each of the seven consumers in C, W and R, plus a tower floor of ten units built in 2015. Each fixture reads only the fields listed under Consumers. Force every event bucket to 0, because a 2015 room can otherwise change in 2025 or 2026. The ten kitchens must show only rows 1 and 2, with one shared floor. Force one unit's renovation to 2026 and expect only that unit to change. Repeat with each real generator that exists. List the missing ones in the result, and fail if a fixture is missing.
13. Milestone 3 measures cost in C, W and R. Render the kit's bay with shipped finishes first, then the same bay with shag, panelling and 24 fronts. Warm 5 renders, time 20 with `performance.now()` around `walk.render()` and a one-pixel read at (720, 450), and take sorted samples 10 and 19. The added cost may be at most 1 ms at the median and 2 ms at the 95th percentile. The baseline bay already holds the plain carriers, so these limits cover only this item's fronts and shag. Colour draws may rise by at most 1 + 3 = 4 and triangles by at most 24 × 240 + 432 = 6,192. `walk.info().calls` also counts shadow and reflection passes, so count colour submissions as the kit's `stress.ts` does. Repeat with eight full-detail rooms placed by the same method, 3.7 m apart, and allow 32 draws and 49,536 triangles. Texture bytes must not rise. Computing 1,178 homes of seven rooms must take at most 500 ms after one warm run. That limit is chosen. A Node prototype took about 180 to 220 ms on a different computer, so measure it in the game first. Mount and dispose 100 times and expect listeners, geometries and programs to return to their starting counts.

The baseline from the kit's spec for view C is 11 ms median, 13 ms at the 95th percentile, 546 calls and 2,395,347 triangles. Measure a fresh baseline in the same session before judging the difference. The added 1 ms and 2 ms are chosen and not timed. For each milestone also run `npm run check` and look at the images at full size.

## Out of scope

- `interior-shell-kit` owns wall, floor, ceiling, door and trim geometry, damage and levels of detail. This item adds only the hook described above.
- The seven room generators own cabinets, vanities, counters, bars, tile layouts on walls and room arrangement.
- `kitchen-appliances` and `home-utilities-and-hvac` own the working fridges, stoves, radiators, registers and heaters.
- `renovation-and-construction-states` owns jobs in progress, dumpsters and timing. `property-condition-and-wear` owns neglect and stains.
- `facade-material-palettes` owns exterior finishes. `building-classification` owns construction evidence.
- Shops, offices, campus buildings and hotels are not covered.
- The player choosing finishes for an owned home belongs to `home-furnishing-by-player`, which can call `renovate`.
