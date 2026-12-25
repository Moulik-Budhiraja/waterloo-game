# Social, co-operative and supportive housing

## Summary

Kitchener and Waterloo contain more than a hundred complexes run by Waterloo Region Housing, non-profit providers and housing co-operatives. This spec puts them in the game as places people live. It covers providers, homes, rents, courts, play areas, shared rooms, laundries and signs.

The base roster is 83 sites from the Region's own housing layer. I correct one site from 106 to 125 homes, giving 4,104. Another 25 open sites from other public records add 1,162, for 5,266 homes on 108 open sites. One further site, Mooregate Crescent, has 55 empty homes. These numbers feed the occupancy and housing registries, which have specs but no code yet, so that lower-income households get real addresses, neighbours and rents.

The row houses, walk-ups and towers themselves come from the building family items. This item owns the site as a whole. It ships as `src/things/community-and-cooperative-housing/`.

## References

I read every web source on 24 December 2026. They are evidence for measurements and facts only. No photograph, logo or page text ships in the game.

### Rosters and homes

- [Region of Waterloo Housing Catalogue map layer](https://gis.regionofwaterloo.ca/wamap/rest/services/HousingCatalogue/MapServer/1), 147 site polygons edited between 8 April 2024 and 13 March 2026. Its fields give homes by bedroom count, accessibility, rent type, support and eligibility. 67 sites are in Kitchener and 16 in Waterloo.
- [Regional address points](https://gis.regionofwaterloo.ca/wamap/rest/services/HousingCatalogue/MapServer/0). Counting unit numbers gave the catalogue's exact total at six Kitchener sites, so I use that count where no total is published.
- [Region of Waterloo Housing Catalogue site pages](https://housingcatalogue.regionofwaterloo.ca/Property/Details/3). I read all 152 published pages, which give the build year, shared services, laundry and a photograph.
- [Waterloo Region Housing property details](https://www.regionofwaterloo.ca/media/f0chwav0/appendix-c-building-site-summaries.pdf), using 2018 costs, for construction years and building forms.
- [Building selection form for households without seniors](https://www.regionofwaterloo.ca/media/alppkulu/rowcas-form-f017-building-selection-form-non-senior-households.pdf) and [the seniors form](https://www.regionofwaterloo.ca/media/c3cnph4m/rowcas-form-f018-building-selection-form-senior-households.pdf), version 12, for the split between townhouses and apartments.
- [Central Ontario Co-operative Housing Federation directory](https://cochf.coop/resources/find-a-coop/), copyright 2026, listing 12 co-ops in Kitchener and 7 in Waterloo, with no vacancies.
- [Kitchener building outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0) and [Waterloo base map outlines](https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3). 390 outlines have their centre inside the 83 polygons.

### Grounds, signs and shared life

- City aerial photographs from spring 2026 for [Waterloo](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, and [Kitchener](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer). I inspected every site and zoomed in on each play area.
- [Regional affordable housing design guidelines](https://www.regionofwaterloo.ca/media/eh4apibh/wrh-affordable-housing-design-guidelines.pdf). They ask for a durable sign with the address at the main entrance, a light over every home's door, ground-level laundry, an accessible multipurpose room with a kitchen, and notice boards.
- [Bread & Roses](https://breadandroses.coop/about-us/), a co-op since 1990 in an 1879 button factory with 21 apartments and a six-storey addition with 45. Its [sign photograph](https://breadandroses.coop/wp-content/uploads/2022/08/Signage.jpg) shows the whole board.
- [Shalom](https://shalomcoop.org/), 40 homes since 1990. Its home page shows the metal sign.
- [Beechwood](https://beechwoodco-op.ca/), built in 1994, with a community centre, kitchen and coin laundry. Its playground is "closed until further notice".
- [Beaver Creek](https://beavercreek.coop/about/units-and-shared-spaces/outdoor-environment/), for its community centre, three sheds, garden plots, two work days and members clearing snow.
- [Brighton Yards](https://brightonyards.ca/), incorporated in 1985 with 45 homes, for its summer barbecue, holiday dinner, Halloween party and garage sales.
- [Ontario Regulation 316/19](https://www.ontario.ca/laws/regulation/190316) for geared-to-income rent, and [Toronto's 2026 minimum rent guideline](https://www.toronto.ca/wp-content/uploads/2026/03/956a-City-Guideline-2026-2-2026-Minimum-Rents.pdf), which works out $145 a month from 1 July 2026.
- [Mooregate Crescent redevelopment](https://engagewr.ca/wrh-mooregate-redevelopment), [Courtland and Shelley redevelopment](https://www.engagewr.ca/wrh-courtland-shelley-redevelopment), [CTV on the delay, the residents who moved out and the waiting list](https://vancouverisland.ctvnews.ca/kitchener/article/another-waterloo-region-affordable-housing-project-delayed-as-costs-rise/), [CBC on the paused projects](https://www.cbc.ca/news/canada/kitchener-waterloo/mooregate-redevelopment-project-pause-cost-of-construction-9.7155269), [420 Kingscourt Drive](https://www.engagewr.ca/affordable-housing-kingscourt) and [878 Frederick Street](https://www.regionofwaterloo.ca/news-public-notices-and-council-info/posts/new-affordable-housing-community-opens-to-residents-in-kitchener/) for building sites.

### Project sources

Read [direction](../direction.md), [shells](building-shell-generator.md) and the specs linked under Interfaces. Freehold row houses and low-rise walk-ups have only entries in the [building wishlist](../wishlist/buildings-generic.json).

No game footage was timed. I traced the code on 24 December 2026 and did not run the game, so no acceptance check has been run.

## Player experience

Walking west along Kingscourt Drive you reach a brick building curved around a drop-off circle. A two-post sign on the circle reads "Shamrock Co-operative Homes" with 446 underneath.

Round the back, seven raised vegetable beds ring a small lawn. A patio opens from the community room. There is half a basketball court, a shed with a red roof, a blue rubber play area and a second one at the far end. Rows of town homes face onto it. The children who play there live there, and the person pulling weeds has a front door you can find.

Other places look different because they are. Albert Street in Waterloo is a 1970 regional complex of 40 homes, seven rows of brick and pale siding around a court with worn board fences and a mulched play area. Bread & Roses is an old brick factory with an arched, carved sign. Maple Hill Creek on Erb Street West looks like any other apartment tower.

The signs help you find people. Someone who lives at Shalom, number 14, lives behind the sign on Elm Ridge Drive that says Shalom. The community room has a notice board with the next members' meeting.

You can apply to live here, but homes seldom come up. About 11,500 households are on the Region's waiting list. The game says so plainly and offers no shortcut for money. People who live here are never a joke, a crime type or a scenery class.

## Behaviour and numbers

All distances are metres unless stated. Game coordinates are metres east (x) and south (z), from `x = (longitude + 80.542) × 80920` and `z = (43.47 − latitude) × 111110`. A value called chosen is mine. Provisional means better evidence should replace it.

### The site record

Create one record per site with a permanent key, `housing-site/RMWID` where the Region has an ID and `housing-site/SLUG` otherwise. It holds the name, operator, operator kind, program, municipality, site polygon with holes, building keys, addresses, build year, homes by bedroom count and accessibility, counts by contract, eligibility, shared services, sign, grounds features, status, and for every field its source, date and confidence. Operator kind is one of `regional`, `nonprofit`, `cooperative` or `private-affordable`. Status is `open`, `vacant`, `building` or `retired`.

The layer has no polygon for the 25 added sites, Mooregate or 362 Erb Street West. Draw each boundary from its address points, outlines and aerial, and mark it inferred.

Join a building when its outline centre falls inside the site polygon. Then review each of the 390 outlines by hand and exclude sheds and garages from homes. A building can belong to only one site. Where two polygons claim one building, the one with a matching address wins. Log the other.

### The roster

| Group | Kitchener sites | Kitchener homes | Waterloo sites | Waterloo homes |
|---|---:|---:|---:|---:|
| Regional, in the layer | 30 | 1,303 | 6 | 250 |
| Other catalogue sites, as published | 37 | 1,892 | 10 | 640 |
| Correction for Pablo Neruda | 0 | 0 | 0 | 19 |
| Added from other records, open | 21 | 941 | 4 | 221 |
| **Open total** | **88** | **4,136** | **20** | **1,130** |

Pablo Neruda, 590 Kraus Drive, is published in the layer as 106 homes. Its own bedroom list adds to 6 + 13 + 60 + 46 = 125. The selection form's 36 townhouses + 89 apartments and the catalogue page agree. Use 125. The other 82 sites add up to their published totals.

Add these open sites, which the layer omits. Unit totals are address counts unless noted.

| Site | City | Homes | Kind | Note |
|---|---|---:|---|---|
| 416 Kingscourt Drive, Kingscourt Place | Waterloo | 53 | regional | 1988, 25 two-bedroom and 28 three-bedroom homes |
| 420 Kingscourt Drive | Waterloo | 73 | regional | New building, 24 homes at median market rent |
| Brighton Yards, 64 Peppler Street | Waterloo | 45 | co-operative | Own website, one extra address is not a home |
| Beaver Creek, 590 Bearinger Road | Waterloo | 50 | co-operative | Address count only |
| 140 Weber Street East | Kitchener | 35 | regional | 1969, 20 studios and 15 one-bedroom homes |
| 82 Wilson Avenue | Kitchener | 48 | regional | New six-storey building, provisional |
| 84 Wilson Avenue | Kitchener | 56 | regional | Six storeys, 1972 |
| 199 Elm Ridge Drive | Kitchener | 50 | regional | 1985 |
| 430 Connaught Street | Kitchener | 16 | nonprofit | 2017 |
| 108 Sydney Street | Kitchener | 22 | nonprofit | 2018, support services in the building |
| Asgard Green, 155 Cherry Street | Kitchener | 71 | co-operative | |
| Aventine, 225 Country Hill Drive | Kitchener | 49 | co-operative | |
| Bread & Roses, 307 Queen Street South | Kitchener | 66 | co-operative | 21 + 45 = 66 |
| Country Hills, 715 Doon Village Road | Kitchener | 56 | co-operative | |
| Emanuel, 35 Howe Drive | Kitchener | 54 | co-operative | Own website, 55 addresses |
| Shalom, 200 Elm Ridge Drive | Kitchener | 40 | co-operative | |
| Simon Bolivar, 10 The Country Way | Kitchener | 50 | co-operative | |
| Sprucewoods, 5 Benesfort Court | Kitchener | 43 | co-operative | |
| Village Lifestyles 1, 101 Tuerr Drive | Kitchener | 50 | nonprofit | |
| Villa Concordia, 507 Ottawa Street South | Kitchener | 52 | nonprofit | |
| St. Mark's, 825 King Street West | Kitchener | 43 | nonprofit | |
| 544 Bridgeport Road | Kitchener | 48 | nonprofit | 2021, 50 addresses |
| 1470 Block Line Road | Kitchener | 41 | nonprofit | Supportive homes for women, 2022 |
| 19 Gaukel Street | Kitchener | 33 | nonprofit | |
| 878 Frederick Street | Kitchener | 18 | nonprofit | Announced open 1 December 2026, 12 one-bedroom and 6 two-bedroom homes |

Waterloo adds 221. Kitchener adds 189 regional, 429 co-operative and 323 non-profit homes, which is 941.

Keep these four apart from the open total.

- Mooregate Crescent, 15–105, Kitchener. It has 55 homes and status `vacant`. CTV reports that residents were moved out about four years ago and the new building is postponed. Give it no households, no lights and no invented hoarding.
- Supportive Housing of Waterloo, 362 Erb Street West. Eighteen unit addresses exist, but I could not confirm its number of homes. Leave the count unresolved and create no households until a source settles it.
- Eby Village is in the base roster because the layer includes it, but its building belongs to `kitchener-downtown-social-services`. That item also owns Charles Village at 75 Charles Street East and 97 Victoria Street North. This item only stores a link and binds Eby's 56 homes when that owner has not.
- Waterloo Co-operative Residence Incorporated, 268 Phillip Street, houses over 1,300 student members in 11 buildings. The student housing items own its rooms and buildings. Nine blocks on today's map carry its names, including Hammar, Kershaw, Clayfield, Carver and Fenwick, so its name sign is this item's only sign the player can walk to now. This item provides that sign and the co-operative operator kind.

Courtland and Shelley hold 29 + 41 = 70 occupied homes. Their replacement is on hold and April 2026 aerial photographs still show the rows, so both stay `open`.

### Homes and rents

Register one Occupancy unit per home. The base roster's corrected bedroom counts are below. Give each home the count its published record supports, then match building by building. A match with no evidence gets the lowest confidence and a stable order by address.

| City | Studio | One | Two | Three | Four | Five | Homes | Bedrooms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Kitchener | 23 | 1,274 | 837 | 868 | 164 | 29 | 3,195 | 6,376 |
| Waterloo | 0 | 234 | 310 | 314 | 39 | 12 | 909 | 2,012 |

Count a studio as one bedroom. Occupancy's default of two people per bedroom gives limits, never targets, of 12,752 people in Kitchener and 4,024 in Waterloo. 142 homes are wheelchair accessible, 97 in Kitchener and 45 in Waterloo. 44 are supportive, 31 and 13.

Give every home one of four contracts.

| Contract | Base roster homes | Monthly amount |
|---|---:|---|
| `assisted` | 3,189 | Geared to income, below |
| `belowMarket` | 848 | 80% of Occupancy's city default |
| `unlabelled` | 67 | Same as `belowMarket`, flagged |
| `coopMarket` | 0 in base | Same as `belowMarket`, paid as a housing charge |

Assisted homes are 3,088 geared to income + 101 rent supplements = 3,189. The whole table is 3,189 + 848 + 67 = 4,104. The 67 are 48 that the layer leaves blank at four sites and the 19 added at Pablo Neruda.

An assisted household pays 30% of its adjusted yearly income divided by 12, rounded half up to a cent, and at least $145. It never pays more than the home's `belowMarket` amount, chosen so nobody pays more for being assisted. Economy has no way to read a household's income today, so use a chosen estimate of $20,000 for income band 0, which is under $30,000, and $40,000 for band 1, which is $30,000 to $49,999. Use a real income once Economy offers one. The estimates give $500 and $1,000 a month. The `belowMarket` amounts are 133,400 × 0.8 = 106,720 cents in Kitchener and 144,000 × 0.8 = 115,200 cents in Waterloo. I chose 80% because no page publishes each site's rate.

Only the tenant's share is a debt of the tenant. Record the gap as `providerShare` in this item's audit and charge it to nobody.

At a site with a mix, spread assisted homes over the bedroom sizes by largest remainder. Break a tie towards the smaller size, then by unit key. At Shamrock 72 of 90 homes are assisted. The sizes are 8, 39, 37 and 6, and 72 / 90 = 0.8 gives 6.4, 31.2, 29.6 and 4.8. The last two go to four-bedroom and three-bedroom homes, giving 6, 31, 30 and 5.

For the 25 added sites use a published assisted count where one exists. Treat the older regional sites as wholly assisted, like the Region's others. For 420 Kingscourt use 73 − 24 = 49, provisional. For co-ops outside the layer the count is unknown, so use `coopMarket` for all their homes and list them as unresolved.

For a co-op member store tenure `cooperative`, the co-op as title holder through a registered institution, a `housingCharge` as the monthly amount and a membership link for every adult who signed. Housing's spec has four states, owner occupancy, rented, institutional placement and vacant, and none is a co-op. Send it as `rented` with the co-op as landlord, and keep the membership here. The co-op's directors are residents of that co-op. Bread & Roses has a board of eight, and I use that figure where a co-op publishes none.

### Who can live where

The layer has 40 sites for households with dependents, 17 for seniors, 9 for households without dependents, 14 for all types, 1 marked other and 2 left blank. These pass to Housing as dated conditions of an offer. Treat blank and other as all types and flag them. A seniors' home needs one member aged at least 65. I chose 65, and an operator's own limit replaces it. An accessible home goes first to a household that has asked for one.

Income decides one thing, once. When Population makes its plan, this item publishes how many assisted contracts each city holds by household size. Population's spec has no input for this, so its owner must add one. Population then draws that many households from its two lowest income bands and marks each with a dated `assisted-housing` fact. From then on, matching uses the fact, household size, eligibility and the seeded order. It never looks at income again. [Neighbourhood profiles](neighbourhood-demographic-profiles.md) forbids income from picking an address. If the two bands hold too few households of a size, leave the homes open and report the shortage. Never lower somebody's income to fill a home.

Never use origin, language, appearance or status to place anyone. The resident model lets any caller read any fact, so its record can hold only an opaque contract key. The contract type, rent and support stay in this item's service. Only the household, its operator and the services that need them can read them. No label, prompt, map pin or remark reveals either.

At the start of a new world every open home is filled where eligible households exist. Publish no other vacancies. A home comes free only when a household really moves. Housing's spec has no waiting list, so this item keeps one. The player's application goes to the back. Show the position by city and home size.

### Signs

Give each open or vacant site at most two name signs, and none where the evidence shows none. Sizes below are inferred from doors, windows and posts in the photographs.

| Site | What the photograph shows | Size to build |
|---|---|---|
| Bread & Roses | Dark green board with an arched top, gold edge lines, cream centre with a carved plant, name on a cream ribbon, 307 in a cream oval, two black square posts with gold ball caps | Board 0.80 × 1.18, posts 0.10 square and 1.80 high |
| Shalom | Brushed silver metal panel screwed to two black posts, 200 and Elm Ridge Drive above a round emblem, the name in three lines | Panel 0.60 × 1.20 |
| Shamrock | Two light posts with a dark panel over a smaller number board, on the drop-off island | Panel 1.50 × 0.65, number board 0.90 × 0.35, 1.90 high |
| Izma Green | White board between white posts, name in capitals over the address | Board 1.20 × 0.60 |
| George Vanier Place | White vertical plate on the brick beside the corner entrance, five centred lines | Plate 0.75 × 1.40 |
| Cypriot Homes 1 | Raised letters near the top of the brick end wall | Letters 0.40 high |
| Eby Village | Raised letters low on the end wall | Letters 0.35 high, owned with the building |
| Connaught Place | Raised letters over the drive-through opening | Letters 0.30 high |

Build these eight layouts with their real words, proportions, materials and colours. Draw new emblems where a co-op has one, using the plant or house theme, because the direction page forbids copying logos.

Every other named site gets one plain sign that meets the regional guideline: name, street number and street on a 1.20 × 0.80 panel, chosen to fit two lines of 0.10 letters and one of 0.075. Letters are 0.10 high to read from 30 m, a chosen 1 to 300 ratio. The bottom edge is 0.60 above ground, chosen to clear normal snow. Mark it `standard, no photograph`.

Maple Hill Creek, Highland Apartments and My Owen Place have no name sign in their photographs. Give them their street number only.

Place a sign on site property beside the main entrance, at least 0.60 from the sidewalk edge, so it never narrows a walk. At a driveway keep it out of a clear triangle of 3.0 along the drive and 3.0 along the sidewalk, chosen to keep a child visible. If no position passes, mount the sign on the wall. None of the eight photographs shows a lamp, so signs are unlit and only reflect other light.

### Courts and grounds

Survey the grounds of every site from the 2026 aerials. Record each path, play area, garden bed, patio, ball court, shed, clothesline, bench, picnic table, gazebo and private yard fence as a placement with a source image and confidence. An amenity list on its own does not put an object in the world.

I found 25 play areas with visible equipment at 22 sites. One more, at Summerville Place, is provisional.

| Site | Centre x, z | Surface seen from above |
|---|---|---|
| Albert Street | 54.4, −2247.9 | Mulch, about 18 × 22 |
| Amos Avenue | −418.3, 1501.6 | Orange mulch |
| Erb Court | −2528.0, 1447.4 | Wood chips in a square |
| Needlewood Glen | −2232.3, 2519.5 | Mulch |
| Shamrock east | 1606.8, −2582.4 | Blue rubber, about 12.6 across |
| Shamrock west | 1439.0, −2585.9 | Dark rubber, about 9 × 7 |
| Changemakers | 9599.3, 4976.3 | Dark rubber beside a paved pad |
| Cypriot Homes 1 north | 8134.9, 2247.7 | Wood chips, timber edge |
| Cypriot Homes 1 east | 8162.5, 2253.9 | Wood chips, timber edge |
| Cypriot Homes 2 | 5321.6, 5937.8 | Wood chips |
| Greenfield Mews | 8072.3, 4855.8 | Wood chips, about 10 × 14 |
| The Charles | 5027.8, 2898.0 | Mulch |
| Overlea 10–24 | 2092.3, 4165.4 | Wood chips |
| Paulander 40 and 60 | 2008.7, 3350.0 | Dark rubber, about 9 × 13 |
| Sand Hills | 3269.8, 5282.2 | Wood chips |
| Slavonia Village | 1416.3, 2461.1 | Mulch in a square |
| Struewing Place | 6881.8, 4099.9 | Wood chips |
| Trinity Square | 1192.3, 3669.7 | Sand or fine gravel |
| Valleyview Road | 2575.1, 5578.0 | Wood chips, about 15 across |
| Village Lifestyles 2 | 2088.2, 3505.9 | Wood chips |
| Village Lifestyles 1 | 4900.3, 6654.2 | Wood chips, about 14 across |
| Elm Ridge 199 | 1111.3, 4869.8 | Grass and chips |
| Country Hills | 7788.2, 8438.5 | Mulch |
| Simon Bolivar north | 4900.1, 6499.6 | Mulch |
| Simon Bolivar south | 4897.9, 6530.0 | Mulch, two benches |
| Summerville Place | 8130.4, 5063.3 | Curbed pad, one spring toy, provisional |

These centres are read from the image to about 1 m. The catalogue lists a playground at 49 of the 83 sites. Equipment is visible at 18 of them, so 49 − 18 = 31 are unresolved. Beechwood says its own is closed. At an unresolved site draw the ground the 2026 image shows and keep the listing in the audit.

This item draws the surface and its edge. Use loose wood chips 0.30 deep, rubber 0.05 thick laid flush, or sand 0.30 deep. The timber edge is 0.15 × 0.15. These are chosen common construction sizes. `playground-equipment` owns posts, slides and swings and `playground-play` owns playing on them. Give them an anchor, a clear zone and the colours seen. Until they ship the area stays empty, with no stand-in slide.

At Shamrock build seven raised beds around a round lawn at 1560.6, −2566.7. Beds are 3.0 × 1.2 × 0.45, with the lawn 6.0 across and paths 2.0 wide. Add the half ball court at 1528.8, −2563.5, the red-roofed shed at 1554.2, −2558.6 and the patio at 1550.1, −2586.6. Bed length and width were read from the image and the height is chosen. Kitchener's garden layer confirms plots at Sand Hills and Village Lifestyles 2, and Beaver Creek describes plots and three sheds.

Family sites use worn board fences around small back yards. Use a height of 1.2 with boards 0.14 wide and gaps of 0.02, chosen from the Albert Street photograph. Fences go to `yard-fences-and-gates` when it ships. Until then this item draws them at its own sites.

Every home's entrance has a light above it and every court has pole lights where the image or a photograph shows them. Register each through `register` in night light rendering, which exists today, until a residential light owner ships. Snow lies in the court. Only the paths, entrances and patio are cleared, as strips in `features`. Nobody shovels them yet.

### Rooms and laundry

The catalogue lists these services at the 83 base sites.

| Service | Kitchener | Waterloo | Total |
|---|---:|---:|---:|
| Community room | 29 | 8 | 37 |
| Community kitchen | 12 | 3 | 15 |
| Shared laundry | 33 | 7 | 40 |

Seven Maples and Lancaster Maples list a community kitchen without a community room. Give each a kitchen with a table and no hall. For the 25 added sites use their own pages. 416 Kingscourt and Wilson Avenue have both a room and laundry, and 420 Kingscourt shares new rooms with 416.

Generate interiors by rule. A community room is 10.0 × 7.0 with a 2.7 ceiling where no plan exists. It has 30 stacking chairs, 6 folding tables of 1.83 × 0.76, a sofa, a cork notice board of 1.20 × 0.90, a coat rail and a window or glazed door onto the court. Seat limit is 30, giving 70 m² / 30 = 2.33 m² a person. These are chosen. A kitchen is 4.0 × 3.0 with a serving hatch. If the building outline cannot hold them, scale the room to fit in steps of 0.50, remove seats to keep 2.33 m² each, and fail the site under 25 m².

Beechwood, Country Hills and Sprucewoods have separate community buildings. Use their outlines. Put all other rooms on an apartment building's ground floor or at the end of a row.

A laundry has one washer and one dryer for every ten homes that lack their own hook-ups, rounded up, and at least two pairs. This ratio is chosen. Shamrock's 44 apartments need ceil(44 / 10) = 5 pairs. A wash is 30 minutes and a dry 45, both chosen. `entries-halls-and-laundry` owns the machines when it ships. Until then they stand still.

Notice boards show real facts only: the next meeting, the room bookings and garbage day. A board with nothing current is empty apart from the operator's contact card. Localized text supplies every string except names, which are literals.

### Life on the site

This item offers places and times, and never spawns people to fill them. The game clock only announces that an event starts and ends. Nothing makes a resident attend until `daily-routine-planner` ships. Until then events change the notice board and the room's hours, and no crowd appears.

Offer these anchors: one per bench seat, one per side of a garden bed, two per picnic bench, up to eight standing places at a play area for adults, and one per chair in a room. Residents and their guests get first claim. Beds go to the households that ask, in seeded order, until none are left.

Schedule these at co-operatives. A co-op's own calendar replaces them.

- Two work days a year, on the first Saturday in May and the third Saturday in October, 09:00 to 13:00. Beaver Creek holds one of each. The dates are chosen to miss the snow.
- A directors' meeting on the second Tuesday of each month except July and August, 19:00 to 20:30, chosen to follow supper.
- One members' meeting a year on the fourth Wednesday in November at 19:00, chosen to miss the December holidays.
- A summer barbecue on the third Saturday in June, 12:00 to 15:00, and a Halloween party on the last Saturday before 31 October, the 24th in 2026. Brighton Yards holds both.

A resident with a shift, an exam or a sick child does not come. Rain of 2 mm an hour or more at the start, a chosen limit, moves the barbecue into the community room, or cancels it where there is none.

The player can only talk to somebody the crowd has selected. This item adds no conversation, so a spoken home address waits for `resident-dialogue`.

## States and edge cases

| State | Enters when | Shows | Leaves when |
|---|---|---|---|
| `open` | Site record passes and homes register | Residents, lights, signs, rooms on schedule | A dated change |
| `vacant` | Evidence says residents left | Buildings and grounds, dark windows, locked homes, no households | Dated reopening or demolition |
| `building` | Permit or address without occupancy evidence | The construction owner's site, no households | Dated opening |
| `retired` | Demolition confirmed | Nothing from this item. Old keys stay in history | Never |

- **Site page not loaded.** Homes, people and contracts exist. Grounds, signs and rooms do not. Someone at home off screen is still at home.
- **Aerial and catalogue disagree.** The later image wins for the grounds. The catalogue wins for the number of homes. Keep both in the audit.
- **Unit totals disagree.** Prefer a published bedroom list that adds up in two sources, then the operator's own page, then address counts. Record the loser. Never average.
- **Two operators at one address.** Keep two sites, split by building.
- **Seniors and family homes on one drive.** At Holborn, 47 is for seniors and 45–53 for families. Apply eligibility by home.
- **Household outgrows its home.** Nobody is evicted because of a birth or a birthday. The household joins the transfer list ahead of new applicants, a chosen order.
- **Income rises.** Recalculate rent at the next yearly review on the contract's anniversary. If the result reaches the `belowMarket` amount the household pays that and stays.
- **Income falls or a job is lost.** Recalculate from the first day of the next month. Never go below $145.
- **Missing income record.** Use the band estimate and mark it. Never read wallet cash.
- **Missing or bad data at startup.** An error in one feature's setup stops every feature and the map. Catch it, publish an empty service with the reason in `audit` and draw nothing.
- **Edge of the walkable world.** The player cannot go past 1,300 m from (−21.24, 30.51), apart from a bulge at the park. Beyond it register facts and draw only in the inspection scene.
- **Member leaves a co-op.** Close the membership and the housing charge at the same exclusive minute. The board seat falls empty until the next members' meeting.
- **Player enters a community room uninvited.** Property access decides. By default an unlocked room during a public event is open, a members' meeting is not, and a locked door stays locked.
- **Player digs up a garden bed.** The plants belong to the household. Inventory records the owner. Perception can record who saw it. No gossip follows, because gossip carries only the station shove story today.
- **Sign struck by a car.** `breakable-street-props` owns the break and has no code yet, so until it ships the sign is solid and does not break. The site keeps its name, map entry and homes. The operator replaces the sign after 21 game days, a chosen time.
- **Snow over a play area.** Snow covers the surface and the edge shows as a ridge. Playing depends on `playground-play`.
- **Wet rubber and chips.** Rubber darkens and shows water within a minute of rain. Chips darken and hold no puddle. The surface weather layer has no rule for either material, so this item asks its owner for two.
- **Night.** Courts keep their pole and entrance lights. The community room is dark unless booked.
- **Rapid site load and unload.** Discard any stage whose generation is old. Release its rooms, meshes and listeners once.
- **Save made before this item.** Keep the 1,000 saved households where they are, match homes by building and unit alias, then add contracts. Never move a saved household to satisfy a quota.
- **Failed registration batch.** Keep the previous revision and report the first bad key. Partial sites never publish.
- **Phone, tablet and desktop.** Text stays part of the sign at every size. No touch control is added. Reading a notice board is an `interact` offer registered with interaction arbitration, and opens a panel that respects safe areas.

## Interfaces

### Files

Put the module in `src/things/community-and-cooperative-housing/`, with `thing.ts` and `index.ts`, the survey, checker, tests and Blender recipes in `tools/things/community-and-cooperative-housing/`, and placements, sign faces and models in `public/assets/things/community-and-cooperative-housing/`. Two shared places need a small addition, made with their owners. `src/things/sign-face-generator/owners.ts` lists the 23 items allowed to own a sign, and this one is not among them. It needs a `Content` entry there, a fixture in `fixtures.ts` and catalogue rows. `src/things/localized-text-system/messages.ts` needs this item's message list imported, as it does for crafting.

Save version 1 holds applications in order, dated contract changes, memberships, board seats, bookings and sign orders. Everything else is rebuilt from the survey. Validate it in `accepts`.

`survey.mjs refresh` fetches the sources above into dated raw files. `survey.mjs build` compiles them without a network. `survey.mjs check` rebuilds in isolation and fails on any difference.

### What it provides

Export `CommunityHousing` from `index.ts`. Every return value is frozen and sorted by key. An unknown key gives undefined or an empty list.

- `sites(filter)`, `site(key)`, `atBuilding(buildingKey)` and `atPoint(x,z)` return public site facts.
- `features(siteKey,kind)` returns grounds features with anchors and clear zones for the playground, garden, lighting, snow and routine owners.
- `rooms(siteKey)` returns shared rooms, opening rules, bookings and room anchors.
- `contract(unitKey,reader)` returns the private terms if the reader is entitled to them, otherwise the public fields.
- `openings(filter)` returns homes really available, by city and size. `position(application)` returns the place in line.
- `audit(city)` returns totals, sources, unresolved sites, missing amenities, replaced signs and unmatched outlines.
- `subscribe(listener)` reports `siteChanged`, `contractChanged`, `roomChanged` and `featureChanged` after commit and returns an unsubscribe function.

### What it uses

A feature named in `requires` must exist, or the whole game fails to start. Occupancy, Housing, Population, lot layout and property access are specs only. Reach each through an adapter with a recorded fixture, and add it to `requires` only in the change that installs it. Everything else listed here has code.

- [Placement data](placement-data.md) holds two families, `sites` and `features`. Register both during setup. Read them in the game with `query`, and offline with `readFamily` from `tools/things/placement-data/cli.mjs`.
- [Building classification](building-classification.md) supplies outlines, storeys and keys through `get` and `inArea`, for loaded pages only. The survey uses its offline `readBuildings`. It accepts no evidence at runtime, so write observed cladding, roof and year to a report for its owner.
- [Occupancy](building-occupancy-registry.md) takes units, entrances, owners and terms through `register(source,revision,batch)`.
- [Housing](housing-registry.md) takes operators, eligibility and accessible-home rules through `register`, and offers and moves through `preview` and `commit`.
- [Population](population-synthesis.md) should receive the assisted contract counts and return the marked households. Until its owner adds that input, keep the counts in `audit` and place households by size and eligibility alone.
- [Economy](economy.md) runs the monthly charge. A `schedule` holds fixed cents, cannot change, and ends on a date set when it is made. Its contract ID can never be used again. Submit one a year for each home, ending on the anniversary. When rent falls mid-year, `adjust` each later invoice with `reduce`. Every posting copies the whole ledger, and 5,266 bills on one day have never been timed. Milestone 2 times them before any real charge is connected.
- [Game clock](game-clock.md) runs events through `registerSchedule(ctx.id,id,rules)`. IDs may not contain a slash, so use `RHS136:work-day` and not the site key. `subscribe` reports each start and end.
- [Lot layout](residential-lot-layout.md) supplies yards, entries and fences through `lotsIn`. It takes no polygons from other items at runtime, so export this item's site polygons and shared paths as a file its survey can read.
- [Sign faces](sign-face-generator.md) compiles every panel offline with `compileFace` and serves it with `acquireFace`. Each face names this item as owner once the entry above exists. Build an arched board or raised letters it cannot express in this item's own Blender recipe and pass them through the [asset pipeline](asset-pipeline.md). Do the same for every sign if the entry is refused.
- [Property access](property-access-and-keys.md) takes room, court and laundry rules through `bind`. Until it ships a fixture answers for it and shared rooms stay locked in play.
- [Level of detail](level-of-detail.md) takes each part through `registerPart` and window views through `registerOpening`. [World streaming](world-streaming.md) owns loading.
- [Night lighting](night-light-rendering.md), [seasons](seasonal-phenology.md), [surface weather](surface-weather-layer.md), [audio](audio-system.md) and [localized text](localized-text-system.md) own their usual parts. `interior-shell-kit` builds room shells through `openShell`.

`freehold-row-townhouses` and `low-rise-walkup-apartments` have no spec yet. Ask each for a building by its classification key with this hint record: year, storeys, homes in order along the row, bedroom counts, entrance side, yard fence, cladding by storey, roof form and balcony. Until they ship, use whatever building the game already shows, register homes against its key, attach signs and grounds, and draw no replacement building. `mid-rise-apartments` and `seniors-residences` get the same hints for taller sites, and `factory-loft-conversions` for Bread & Roses.

### Who uses it

No wishlist item depends on this one today. Social services can read openings, the property manager job can read sites, and demographic profiles can compare assisted totals.

### Existing game

Only one roster site has buildings on the map that ships now: Maple Hill Creek at 274 Erb Street West, block 214495788, with its parking block 255727290. The player can see the tower but not reach it. Its nearest corner is 1,319 m from the middle of the map and the walkable world ends at 1,300 m. Only the parking block's north end is inside. The next nearest catalogue site, Amos Avenue, starts at 1,443 m. Keep both blocks, their colliders and colours. This item registers its 70 homes and draws nothing on the building. Its photograph seems to show more than the map's ten storeys, so report that to `mid-rise-apartments`. Nothing is replaced and no caller moves.

## Coverage

| Words in the wish | Delivered by |
|---|---|
| Regional community housing | 36 base regional sites, 6 added and Mooregate |
| Co-operative townhouse and apartment complexes | 9 co-ops from the layer and 10 added, with membership and housing charges |
| Supportive housing | 44 supportive homes in the layer, 1470 Block Line and 108 Sydney, with status kept private |
| Shared courtyards | Surveyed paths, fences, patios, garden beds and seats at every site |
| Playgrounds | 25 seen play areas, 1 provisional and 31 listed but unresolved |
| Community rooms | 37 rooms, 15 kitchens and 40 laundries at the base sites, and the added sites' own |
| Signs naming the co-op | Eight photographed layouts and a plain regional sign elsewhere |
| Lower-income households have real homes in the registry | 3,189 assisted contracts in the base roster, matched through Population, Housing and Occupancy |

Both cities are complete when `audit` lists 88 open Kitchener sites, 20 open Waterloo sites, 1 vacant site and 1 unresolved site. The layer's other 64 polygons are in Cambridge and the townships and are filtered out.

## Art direction

### Look

These places are ordinary, lived in and looked after with little money, neither a slum nor a sales brochure.

- Regional family rows from 1967 to 1974 have two storeys, long low roofs, buff or brown brick below and pale siding or a shingled false roof above, and metal doors with numbers. Yards have grey weathered boards.
- Regional walk-ups and seniors' buildings from 1967 to 1978 are plain brick, three to eight storeys, with concrete or steel balconies.
- Co-op and non-profit rows from 1985 to 1994 have gables, brick with vinyl siding, small porches, white trim and shingles in brown, grey or green. Beechwood has teal garage doors and bay windows, Changemakers blue metal porch roofs.
- Buildings after 2003 are brick and stucco or metal panel, four to twelve storeys.

Choose colours from each site's photographs. No operator has a house colour.

### Materials and wear

Take brick, siding, concrete, painted metal and board from the material library. This item adds three ground materials: wood chips, poured rubber and play sand, with 2.0 m repeats. Rubber fades and shows mended patches. Chips scatter 0.3 to 0.6 onto the path. Fence boards grey and split. Garden beds have string, canes and mixed tidiness. Bikes, strollers and barbecues come from inventory, never from this item.

Sign edges, posts, screws and carved depth are geometry. The Bread & Roses carving stands 12 mm proud, a chosen depth. Text comes from the sign generator and stays sharp at 0.5 m.

### Detail and distance

Reduced models must not be visibly different. Follow the level of detail contract: at the same pose allow a difference of at most 1 out of 255 in any colour channel. Do not switch by a fixed distance. If a reduced model fails, keep the full one.

| Part | Full triangles / draws | Middle | Far |
|---|---:|---:|---:|
| Name sign with posts | 3,500 / 2 | 600 / 1 | 60 / 1 |
| Play surface and edge | 900 / 2 | 300 / 1 | 60 / 1 |
| Garden bed without plants | 240 / shared | 80 / shared | 12 / shared |
| Bench or picnic table | 2,000 / shared | 400 / shared | 60 / shared |
| Shed or gazebo | 2,400 / 2 | 500 / 1 | 80 / 1 |
| Community room contents | 60,000 / 24 | 9,000 / 8 | 1,200 / 2 |

Set a ceiling for one nearby site's exterior at 30,000 triangles and 14 draws. Shamrock fits: sign 3,500 + two play areas 1,800 + seven beds 1,680 + eight seats 16,000 + shed 2,400 = 25,380 triangles. Its draws are 2 + 4 + 1 + 1 + 2 = 10. A site seen at middle detail gets 6,000 triangles and 6 draws.

The densest group is on Greenfield Avenue in Kitchener, with 512–524, 518, 560, 588 and 595 within 250 m. They hold 30 + 45 + 91 + 63 + 50 = 279 homes. The worst exterior view is one near site and four at middle detail, 30,000 + 4 × 6,000 = 54,000 triangles and 14 + 4 × 6 = 38 draws. One community room visible at once adds 60,000 and 24, for 114,000 triangles and 62 draws. During a page change allow double, 228,000 and 124. Shadows and reflections are extra. Every figure here is a chosen ceiling and none has been measured.

Textures use BC7 on desktop and ASTC 4 × 4 on phones, both 1 byte a pixel. The eight photographed signs and one spare sit in a 2048 × 2048 atlas as a 3 × 3 grid of 640 pixel cells with 32 pixel gutters. With smaller mip levels it takes 2048 × 2048 × 4 / 3 = 5.59 MB. It holds only faces this item builds. Each sign generator face brings its own mesh, draw and memory, which milestone 3 measures. The three grounds use colour and normal maps at 1024 × 1024, which is 6 × 1024 × 1024 × 4 / 3 = 8.39 MB. The total is 13.98 MB, loaded once however many sites are visible.

The worst view including the rest of the scene must stay under the project's 1,500 draws and 5,000,000 triangles on a laptop, and 1,200 and 4,000,000 on a phone.

### Reference and sound

Render a sign, play edge and bench beside [campus-bench.glb](../../public/assets/campus-bench.glb) in daylight, at the same scale.

This item adds no sound file. The audio system plays only a recording its caller supplies. Ask the sound asset pipeline for a room door, folding chair, washer, dryer, chips underfoot and rubber underfoot. Until a recording exists the action stays silent and the audit lists it.

## Milestones

```json
[
  {
    "title": "Survey every social and co-op site in both cities",
    "goal": "Compile the dated roster of 108 open sites, one vacant and one unresolved, with polygons, buildings, home sizes, services and sources, and build the inspection scene that shows sites beyond the walkable world."
  },
  {
    "title": "Give each home a household, contract and fair rent",
    "goal": "Work out every resolved home's contract, eligibility and geared-to-income rent, match assisted households without using income to choose an address, and prove it against recorded Occupancy, Housing and Population fixtures until those ship."
  },
  {
    "title": "Put the names on the complexes",
    "goal": "Build the eight photographed sign layouts and the plain regional sign, place them at site entrances with real words and numbers, and stand the student co-op's sign in the walkable world."
  },
  {
    "title": "Build the courts, play areas and gardens",
    "goal": "Draw surveyed play surfaces, edges, garden beds, sheds, patios, seats and paths at Shamrock, Albert Street and Paulander Drive in all weather and seasons."
  },
  {
    "title": "Open the community rooms and co-op calendar",
    "goal": "Generate community rooms, kitchens and laundries, set who may enter, and run meetings, work days and parties that real residents can attend once the routine planner ships."
  },
  {
    "title": "Finish all sites and prove the cost",
    "goal": "Extend grounds, signs and rooms to every resolved site in Kitchener and Waterloo and meet the drawing budget with no visible change in detail."
  }
]
```

## Acceptance checks

### Shared setup

Milestone 1 supplies `node tools/things/community-and-cooperative-housing/check.mjs N --out DIR`. It drives the [capture harness](capture-harness.md) in fresh desktop Chrome at 1,440 × 900, scale 1, with `?qa` and empty storage. Every case has `sky` Clear, `seed` 12345 and `when` 2026-10-06T16:00:00-04:00, a Tuesday, unless a check says otherwise. The harness replaces `Date`, `Math.random` and the timers together. Changing `Date.now` alone does not move the game's clock. Freeze the game, clear the controls and use no input.

Every pose except M and U is outside the walkable world. There `walk.go` and the harness refuse, and the map's ground stops at 1,792 m. Milestone 1 must therefore build an isolated inspection scene in the game's own renderer, since none exists. The harness puts the player at U, then the checker opens the scene through `communityHousingQA`, which exists only on localhost with `?qa`. Its calls are `open(site)`, `ready()`, `place(pose)`, `render(view)`, `info()`, `detail(mode)`, `fixture(name)` and `close()`. The scene holds the site's real polygon, outlines and surveyed ground heights with collision, the real player controller and this item's parts at real coordinates. Neighbouring buildings are plain grey blocks. When the walkable world covers a site, use the live world instead.

At M and U call `walk.go`, then `walk.update(0,true)`, await `walk.streaming.drain()` and call `walk.render()`. In the scene await `ready()`. A pose showing a boundary message or a player inside a wall fails the setup. Report it and do not count it as a pass.

Poses give x, z, yaw and pitch in metres and radians. The camera looks along (−sin yaw, −cos yaw).

| Name | Pose | Looks at |
|---|---|---|
| S | 1559.70, −2553.90, 0, 0.08 | Shamrock garden, patio and community room |
| A | 65.40, −2247.70, 1.5708, 0.08 | Albert Street central court |
| P | 2008.10, 3362.20, 0, 0.08 | Paulander Drive play area |
| M | 180.00, 1300.00, 2.486, 0.08 | Maple Hill Creek from beside University Avenue West, on today's map |
| U | 246.28, −244.24, −1.15, 0.06 | University Plaza, unchanged control |

At outline scale S, A and P are clear of every mapped building by at least 5 m. M is 15 m inside the edge, over 4 m from every mapped tree, wall and road, and 83 m from the tower. Trees hide part of it, so both views at M need only show some of the tower. Cars and slopes were not measured.

At each pose take the normal following view C at script time 0 s. Take the wide view W at 1 s. Set its camera after the update and before the render, 24 m behind the player and 30 m above the ground, aimed 21 m ahead of the player at 1 m above the ground, with a 55 degree vertical field. For S that is an eye at (1559.70, ground + 30, −2529.90) and a target at (1559.70, ground + 1, −2574.90). Run each operation from 2 s, one per second. Repeat C and W after the last. Save lossless images and look at them.

For a detail check draw the same frozen frame twice, first with full models forced and then with the chosen level. Subtract them. Allow no pixel to differ by more than 1 in any channel.

### Milestone 1

1. Milestone 1 runs `survey.mjs check` twice, the second time with input rows reversed. Expect identical files. Expect 88 open sites and 4,136 homes in Kitchener, 20 and 1,130 in Waterloo, 1 vacant site with 55 homes and 1 unresolved. Expect 4,104 + 1,162 = 5,266.
2. Milestone 1 reads `site('housing-site/RHS19')`. Expect 125 homes with 106 kept as a rejected value. Read RHS136 and expect 8 + 39 + 37 + 6 = 90 homes, 19 accessible and 13 supportive. Read RHS102 and expect 6 + 23 + 7 + 4 = 40.
3. Milestone 1 at S, A, P and M draws the site polygon, building keys and features as a coloured inspection layer. In C and W expect the centre of every joined outline inside its polygon, seven beds and one lawn at S, seven row buildings at A and block 214495788 at M. With the layer off, frames at M and U must match a build without this item exactly, with zero added draws, triangles and textures.
4. Milestone 1 edge case feeds a duplicate building claim, a polygon with a hole, a site whose total does not match its sizes, and a site in Cambridge. Expect one owner with the other logged, a point in the hole outside the site, a named error for the bad total with the last good revision still in use, and no Cambridge record. Capture C and W at S before and after and expect no change.

### Milestone 2

5. Milestone 2 at S registers Shamrock with a fixture of 90 eligible households, through recorded stand-ins for Occupancy and Housing until those ship. Expect 72 assisted homes split 6, 31, 30 and 5, and 18 others split 2, 8, 7 and 1. Expect a capacity of 2 × (8 + 78 + 111 + 24) = 442 people and no unit over its own limit. C and W show the same scene before and after, because contracts draw nothing.
6. Milestone 2 computes four assisted rents in Waterloo. Incomes of $20,000, $40,000, $3,000 and $60,000 give 50,000, 100,000, 14,500 and 115,200 cents. Raise and lower an income and expect the rise at the yearly review and the fall on the first of the next month, as a reduced invoice in the real Economy. Then post 5,266 monthly bills on one day in an isolated ledger and record the time, which is unknown today.
7. Milestone 2 runs the full base plan for both cities on 4,104 generated fixture households, and again on Population's when it ships. Expect 3,189 assisted + 848 below market + 67 unlabelled = 4,104 contracts. Shuffle every household's income inside the assisted group and expect the same addresses. Shuffle origin and language and expect the same addresses. Ask for a contract as a stranger, a neighbour, the tenant and the operator. Only the last two get the amount, and `facts` on the resident model shows only the opaque key.
8. Milestone 2 edge case starts from a fixture save with a household already at a base site, installs this item and reloads. Expect the same people, home key and belongings with a contract added. Offer a family home to a household with no dependents, a seniors' home to people of 64 and 65, and a home at Mooregate. Expect refusal, refusal, acceptance and refusal. Interrupt one batch halfway and expect the previous revision. Capture C and W at M each time and expect the building unchanged.

### Milestone 3

9. Milestone 3 stands all eight photographed signs and the plain sign on a level test plane, 3 m apart, in the listed order from x = −12 to x = 12, with their faces towards positive z. View each from 4 m away at eye height 1.6 m. Beside its photograph expect the same words, layout, colours, post form and proportions within 5%, with an original emblem. In a wide view from (0, 9, 18) aimed at (0, 1, 0) expect all nine whole and level beside the campus bench.
10. Milestone 3 at S turns to the drop-off circle, with a pose found by the survey and recorded in the case. Expect "Shamrock" and 446 readable in C and the sign on the island in W, clear of the drive and walk. Repeat for Shalom from Elm Ridge Drive. At M expect no name sign. In the live world, at a clear pose the survey records near (395, −499), expect the student co-op's sign at 268 Phillip Street and its buildings unchanged.
11. Milestone 3 edge case draws the Bread & Roses board at night, 2026-10-06T20:30:00-04:00, with one fixture street lamp only, then with a car's headlights through `setBeams`, then under wet snow. Expect no glow of its own, readable words under headlights, and snow resting on the arch and post caps. Give the plain sign its longest name and a French accent. Expect both to fit without overlap or missing letters. View it at 0.5 m and expect sharp edges.
12. Milestone 3 steps the camera back from each sign from 4 m to 200 m in 2 m steps, and returns. At every change of level run the detail check. Expect no failure and no repeated swapping at one distance.

### Milestone 4

13. Milestone 4 at S shows seven raised beds round a lawn, the shed, the ball court, the patio and the blue rubber area, matching the 2026 aerial within 1 m. In W expect both town house rows and the apartment building framing them. Without `playground-equipment` expect an empty blue surface and an audit line.
14. Milestone 4 at A shows a mulched oval of about 18 × 22 m inside a curving path, and seven rows around it with board fences. At P it shows a dark rubber rectangle of about 9 × 13 m between two walks. Walk the player from each pose across the play edge and back for 8 s at normal speed. Expect continuous ground contact, no step over 0.15 m at the timber edge and no snag. Compare C and W with the aerials from the same direction.
15. Milestone 4 edge case at S repeats C and W at 2026-02-10T12:00:00-05:00 with 0.20 m of snow, at 2026-07-14T13:00:00-04:00 in rain of 8 mm an hour, and at 2026-10-06T20:30:00-04:00. Set snow and rain through the `environment-state` harness fixture. Expect shovelled walks with an untouched lawn in winter, dark wet rubber and no puddle on chips in rain, and only real lamps at night. In winter expect empty beds. In July expect bare beds until the garden owner ships.
16. Milestone 4 at A, P and S renders the bench, play edge and garden bed beside the reference bench in daylight, then runs the detail check while moving 4 m to 150 m away in 2 m steps. Expect no failure.

### Milestone 5

17. Milestone 5 opens Shamrock's community room in the inspection scene. Stand the player 1.5 m inside the court door facing the room. Expect 30 chairs, 6 tables, a kitchen hatch, a notice board and a view to the garden through the glass. From the opposite upper corner expect the whole room with nobody and nothing overlapping. The laundry has 5 washers and 5 dryers. The room adds zero homes to the occupancy record.
18. Milestone 5 advances the scene to Saturday 17 October 2026, 09:00 to 13:00. Until `daily-routine-planner` ships, a fixture planner answers for 20 registered members, of whom 4 are on shift and 1 is away. This proves the offer, limits and clean-up. Repeat it with the real planner. Without either, expect the notice and an empty court. With one, expect no more than 20 − 5 = 15 taking part, each one a real resident who walks there and returns to a real home or next plan. Expect C and W at S to show them working at 10:00 and the court clear at 14:00. Run a directors' meeting on 13 October and expect eight directors from the co-op, or fewer with a reason.
19. Milestone 5 edge case tries the community room as a stranger during a members' meeting, as a guest of a member, and as a member after 23:00 with no booking. Property access, or its fixture until it ships, must refuse, accept and refuse with a reason. On 20 June 2026 at 12:00 set rain of 8 mm an hour and expect the barbecue indoors, then at a site with no room expect it cancelled and the notice changed. Close the page mid-event, reopen and expect no duplicate people or charges. Capture C and W inside after each.

### Milestone 6

20. Milestone 6 runs `audit` for both cities. Expect every open site to have a polygon marked published or inferred, a building, a home list, a sign decision and a grounds survey. Expect 25 confirmed play areas, plus Summerville and the 31 listed sites resolved or still named with their source image. Look at C and W of every site and list anything that floats, sinks, crosses a wall or blocks a walk.
21. Milestone 6 stands on Greenfield Avenue near (8000, 4960), in an inspection scene holding the five sites within 250 m, at a clear pose found by the survey. In C and W warm both cameras for 5 draws, then record `info()` straight after each `render()`. Compare with this item off. Expect at most 54,000 extra triangles and 38 extra draws, or 114,000 and 62 with a community room in view, before shadows and reflections. List those separately. `walk.info()` counts textures but not bytes, so `info()` must add up the bytes of each loaded mip level. Expect at most 13.98 MB, with generator faces listed apart. When the live world covers the street, the whole frame must stay under the laptop and phone limits in Art direction.
22. Milestone 6 repeats check 21 at S, and at M with `walk.info()`. Then time 120 frames with this item off and on in alternating blocks of 20 after warming. Expect the median to rise by at most 0.5 ms, chosen as 3% of a 60 frame per second budget. At U expect zero extra draws, triangles and changed pixels.
23. Milestone 6 edge case moves the scene's camera from (8000, 4700) to (8000, 5200) and back three times at 14 m/s. The scene loads the same 256 m areas as world streaming, and cancels every second load. Expect no missing sign or ground, no page change over double the stated budget, no growth in listeners, textures or rooms after the third return, and no failed detail check at any switch.

## Out of scope

- Building shells, their windows, doors, lobbies, corridors, lifts and unit interiors.
- Play equipment and playing on it, vegetable growing, basketball, vehicles, parking and private road rules.
- Emergency shelters, hospitality houses, the men's hostel and downtown social service buildings.
- Student co-operative rooms and leases, rooming houses and private rentals.
- Ontario Works, losing a home and the wider housing help system, which belong to social services.
- Work and pay for superintendents, cleaners and snow contractors.
- Cambridge and the townships.
- Future buildings at Mooregate, Courtland and Shelley until a dated opening exists.
