# Iron Horse Trail

## Summary

Build the Iron Horse Trail as one continuous path from Erb Street in Uptown Waterloo to Ottawa Street South in Kitchener. It is 5,638 m long, about 3 to 3.5 m wide, with a yellow centre line, 22 street crossings, two rail crossings, one railway underpass and one steel bridge. The player should be able to walk or ride it end to end and always know where they are.

This item owns the route, its measured shape and surface, the places where other things stand on it, and the landmarks found nowhere else: the vine-covered steel rings, the Waterloo punch press, the arched bridge over Henry Sturm Creek and the last piece of 1905 rail. It also says how many people use the trail each hour. Everything else along it keeps its own owner, who reads the rows given here.

The wishlist entry needs three corrections. The trail starts at Erb Street, not Park Street. The 1903 trestle was replaced in 2019. The "rail artifacts" are mostly factory machines, and the one piece of old rail lies on a side path.

Only the first 5.7 m lie inside today's playable edge. Build the whole trail, show the rest in a test scene, and publish each page when world streaming accepts it. This item does not enlarge the map.

## References

I read these on 24 December 2026 unless a line says otherwise.

- [City of Waterloo spring 2026 aerial image](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44), 0.10 m per pixel. Source for S0 to S1060.
- [Kitchener 2026 aerial image](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer). Source for S1060 to the end. Licence CC BY-NC-ND: measure from it, never ship it. It is overexposed, so do not match its colours.
- [Ontario lidar terrain](https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/Ontario_DTM_LidarDerived/ImageServer), 0.5 m cells. Source for all heights, read every 10 m at 13 offsets.
- [OpenStreetMap relation 9483390](https://www.openstreetmap.org/relation/9483390), data of 24 December 2026, ODbL. Source for the centre line, crossings, benches, bike stands and links.
- Kitchener open data, edited 8 and 9 December 2026: [paths](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Active_Transportation/FeatureServer/0), [bridges](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Bridge/FeatureServer/0), [bins](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Garbage_Cans/FeatureServer/0) and [public art and industrial artifacts](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Public_Art_and_Industrial_Artifacts/FeatureServer/0).
- City of Waterloo open data: [trails](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Trails_and_Pathways/FeatureServer/0), edited 15 June 2024, and the [trail counter table](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/City_of_Waterloo_Trail_Counter_Data/FeatureServer/0). Counter 2, at John Street West, has hourly counts from 17 July 2015 to 20 November 2019.
- [Kitchener's Iron Horse Trail page](https://www.kitchener.ca/parks-and-trails/trails/iron-horse-trail). More than 250,000 uses a year, and maintained all year.
- [Wikipedia, Iron Horse Trail](https://en.wikipedia.org/wiki/Iron_Horse_Trail,_Ontario). Opened 5 October 1997 on the former Grand River Railway. The Ottawa end is the quietest.
- [CTV, new bridge](https://www.ctvnews.ca/kitchener/article/new-pedestrian-bridge-installed-along-iron-horse-trail), 17 December 2019, replacing the 1903 trestle.
- [Commons, vine rings](https://commons.wikimedia.org/wiki/File:Iron_Horse_Trail_-_Waterloo,_Ontario_2025-09-14_(01).jpg) and [Waterloo trail sign](https://commons.wikimedia.org/wiki/File:Iron_Horse_Trail_-_Waterloo,_Ontario_2025-09-14_(02).jpg), both 14 September 2025. The sign says 2.6 km to Victoria Park, 30 minutes on foot and 10 by bike.
- [Commons, Kent Avenue](https://commons.wikimedia.org/wiki/File:Iron_Horse_Trail_at_Kent_Avenue,_Kitchener,_April_2022.jpg), 16 April 2022. Blue bollards and a blue blade sign on a timber post.
- [Commons, railway underpass](https://commons.wikimedia.org/wiki/File:Iron_Horse_Trail,_Kitchener_Gage_St.jpg), 30 September 2019, looking north along the trail from about S2111.
- [Commons, 1905 rail fragment](https://commons.wikimedia.org/wiki/File:Grand_River_Railway_1905_freight_bypass_fragment.webp), September 2020. I read its caption and position, but the picture would not download.
- [Waymarking, punch press](https://www.waymarking.com/waymarks/WMA46Z_Waterloo_Mechanical_Punch_Press), 14 November 2010: the blue frame and plaque.
- [Kitchener sign proposal, October 2016](https://web.archive.org/web/20200923071855/https://www.kitchener.ca/en/resourcesGeneral/Documents/INS_OPS_ES_Iron-Horse-Trail_Proposed-Signage.pdf). It gives a greatest trail slope of 5%. It proposed red signs, but the 2022 photos show blue ones. Follow the photos.
- [Kitchener, 2019 works](https://web.archive.org/web/20240215222519/https://www.kitchener.ca/en/news/iron-horse-trail-improvements-begin-june-24_-2019.aspx), for pavement age.

## Player experience

I leave Erb Street on pale concrete, with the ION tracks on my left and the end of a building close on my right. White squares and painted bicycles mark each street. After Allen Street the path turns to asphalt and slips between a parking garage and a brick building, and I walk through a great ring of black steel covered in vines.

Past Union Street the city goes quiet. Trees close in on both sides, a lamp stands every 17 m, and every few hundred metres there is a black bench with a two-bike stand beside it. A black railway deck crosses above me.

At Victoria Street I wait on a small island for a gap in traffic. Then the woods return, and an arched steel bridge carries me over the creek. I pass Victoria Park and cross a rusty rail line. South of Queen Street the creek runs in a deep concrete channel beside me, and by Kent Avenue I am between factories. The trail ends at the ION tracks on Ottawa Street.

At four on an October afternoon a walker or rider is usually in sight. At three in the morning I have it to myself, under the lamps.

## Behaviour and numbers

### How positions work

A station S is the distance in metres along the centre line from the kerb at Erb and Caroline streets. An offset v is the distance to the right when facing Ottawa Street. Left is negative. Positions are the game's east and south metres: x = (longitude + 80.542) × 80,920 and z = (43.47 − latitude) × 111,110. Heights are metres above the 330 m datum.

The line starts at (1358.6, 644.0) and ends at (5447.9, 3445.7). It is 5,638.5 m long. The player walks it at 1.93 m/s in 5,638.5 / 1.93 = 2,922 s and runs it at 5.8 m/s in 972 s.

The OpenStreetMap line lies within 1.0 m of the paved centre wherever I compared them. Shift it to the pavement's middle in the aerial strips, at least every 20 m, but keep S as the station of the unshifted line.

### Surface and width

|From|To|Surface|Width|Source|
|---:|---:|---|---:|---|
|S0|S741|Concrete, broom finish, joint every 1.5 m (chosen, to suit a 3 m slab)|3.2 m|Waterloo trails layer, aerial|
|S146|S160|Red paving stone across Father David Bauer Drive|4.0 m|Aerial|
|S741|S1060|Asphalt|3.0 m|Waterloo layer, trail sign|
|S1060|S5638.5|Asphalt|3.5 m|Kitchener path layer|
|S2856|S2880|Concrete beside the parking lot at West Avenue|3.0 m|Kitchener layer|
|S2880|S2894|Concrete approach and island at West Avenue|5.0 m|Kitchener layer|
|S3083.4|S3106.8|Bridge deck, pale concrete|4.0 m|Bridge row 1126, aerial|
|S4716|S4791|Concrete round the Stirling and Courtland corner|3.0 m|Kitchener layer|

At each street in Kitchener the last 2 to 5 m of the trail are concrete. Read each length from the strips.

- **Age.** The asphalt from S2784 to S3731 dates from 2018 and from S3731 to the end from 2019. The rest is older. Give the older asphalt one hairline cross crack every 12 m on average and the newer one every 40 m. Both are chosen.
- **Fall.** Beyond today's map the surface tips 1.5% to its lower side, chosen under the 2% limit printed on the Waterloo sign. Inside it the path keeps today's ground, which tips up to 3.4% at S200.
- **Edges.** Mown grass 1.0 m wide lies on each side, chosen from the 2019 photo. Beyond it the ground follows the survey to v ±12. A nearer building, wall or road wins.

### Heights

Use the lidar centre height, smoothed with the mean of three 10 m stations. Within 15 m of a street or rail crossing keep the survey height itself, so the path meets the road. Never average across the creek. The result then differs from the survey by at most 0.20 m. The table gives survey heights.

Today's pages are the exception. They run from S0 until the trail leaves page 6_3, and there the path must lie on `Ground`, a 2 m grid that a feature cannot regrade. Read in Node, its centre is −6.98 m at S0, −7.14 at S20, −7.18 at S40, −7.24 at S60, −7.22 at S100, −5.83 at S200 and −4.18 at S300, up to 0.36 m from the survey. Blend to the survey over the first 40 m beyond those pages, chosen so that a 0.36 m difference adds 0.9% of slope. Measure the real difference there first. The test scene uses the smoothed survey heights everywhere.

| S | Height | S | Height | S | Height |
|---:|---:|---:|---:|---:|---:|
| 0 | −7.14 | 1000 | −0.17 | 3000 | −3.42 |
| 100 | −6.86 | 1200 | −0.64 | 3300 | −3.76 |
| 200 | −5.81 | 1500 | −1.15 | 3700 | −3.99 |
| 300 | −4.12 | 1800 | −1.16 | 4000 | −6.78 |
| 400 | −2.35 | 2100 | −3.11 | 4300 | −8.88 |
| 500 | −0.68 | 2400 | −1.73 | 4700 | −10.26 |
| 700 | −2.85 | 2700 | −2.14 | 5200 | −11.75 |
| 800 | −0.92 | 2900 | −2.87 | 5600 | −12.20 |

The steepest 50 m in the survey is 2.7%, from S740 to S790. No 50 m length except across the bridge may exceed 3%, chosen as that maximum rounded up.

### Paint

- One solid yellow centre line, 0.10 m wide (chosen, a normal lane line), from S0 to the end. It stops at each street, on the bridge and in the red paving.
- Near each street end, 3 to 11 m back, a white set on the right side of travel: a walker, a bicycle and an arrow, 7 m long together. Both directions get one.
- A white stop bar 0.30 m wide across the right half before each street in Kitchener.
- At a mixed crossing, one row of white squares along each side of the trail. Each square is 0.40 m and the spacing is 0.85 m, measured at Alexandra Avenue, where 13 squares span 11 m.

### Crossings

The road, signal and crosswalk owners draw and run the 22 street crossings. This item gives each its station, trail edges and approach.

|S|Street|On the ground|Who waits|
|---:|---|---|---|
|154.2|Father David Bauer Drive|Red paving, white bars, squares both sides|Car, at its stop line|
|352.3|Alexandra Avenue|Squares both sides|Car, at its stop line|
|445.2|William Street West|Traffic lights, bars and squares|Lights|
|491.9|Fullerton Street|Squares|Car|
|531.7|Norman Street|Squares|Car|
|597.8|Freemont Street|Squares|Car|
|685.1|Allen Street West|Traffic lights|Lights|
|884.3|Park Street|No paint. The path jogs along the street, S877 to S891.|Trail user|
|958.8|John Street West|Squares, on a slant|Trail user|
|1209.7, 1222.1|Union Boulevard|Bars, island S1213.0–1218.4, flashing lights with buttons|Car, once pressed|
|1621.5|Glasgow Street|Raised table 4.0 m wide, built 2023|Car|
|2167.9|Gage Avenue|Crossover, 2021|Car|
|2781.9, 2788.4|Victoria Street South|No paint, concrete island S2784.2–2786.7|Trail user, twice|
|2883.7, 2890.0|West Avenue|Crossover with bars, island S2885.6–2887.8|Car|
|3731.3|Queen Street South|No paint, island S3729.5–3732.3 with yellow plates|Trail user, twice|
|4051.8|Mill Street|Raised crossover with flashing lights|Car, once pressed|
|4514.7|Madison Avenue South|Crossover with bars, 2021|Car|
|4758.8|Stirling Avenue South|Traffic lights, squares|Lights|
|4778.3|Courtland Avenue East|Traffic lights, squares, after the corner island S4765–4770|Lights|
|5048.8|Palmer Avenue|Squares|Car|
|5204.1|Kent Avenue|Crossover with bars, 2021|Car|
|5452.4|Borden Avenue South|No paint, concrete approaches|Trail user|

"Who waits" comes from the paint and signs. For Fullerton, Norman, Freemont and Palmer it is inferred from the squares.

Driveways cross at S71, S388, S735 and S2859. Drivers there wait for people on the trail. A resident who must wait stands 1.5 m behind the kerb (chosen).

Tracks cross at S3399, the CN Huron Park Spur, and at S5446.5, the southbound ION track. The Huron Park crossing has no gate or light. People stop 5 m from the nearest rail while a train is on it or within 30 s of it, both chosen. ION's own specification controls the second.

### The railway underpass

At S2034.2, (2272.84, 2349.64), the main line passes over the trail on a black steel deck 7.0 m wide between concrete walls. The clear height is 4.90 m, from the city's bridge row 874. [Underpasses and tunnels](underpasses-and-tunnels.md) builds it.

That spec uses a clear width of 2.60 m from the same row. The row also gives a span of 5.5 m, and the aerial strips show 3.5 m of asphalt running through. Ask its owner to set the walls 5.5 m apart.

### The bridge

The bridge over Henry Sturm Creek runs from S3083.4 to S3106.8, 3106.8 − 3083.4 = 23.4 m. The city records 4 m by 23 m.

- The deck meets the trail at −3.62 m in the west and −3.67 m in the east and rises in a smooth arch. The rise is 0.29 m, chosen so the slope at each end is 4 × 0.29 / 23.4 = 5.0%, the trail's stated greatest slope.
- The creek bed lies at −7.53 m. The deck's middle is −3.645 + 0.29 = −3.36 m, so it stands 4.17 m above the bed.
- Two dark steel trusses follow the arch, one on each side. They stand 1.40 m above the deck, with posts every 1.95 m, giving 12 bays of 23.4 / 12. The height is chosen, and the bay comes from the aerial shadow.
- Red-brown timber rails, 0.14 m deep, run along the inside of each truss at 0.60 and 1.30 m (heights chosen).
- Concrete seats 5.0 m wide and 0.60 m deep hold each end (chosen).

`footbridges` owns Kitchener's bridges in general. Build this one here, because the trail is broken without it, and hand it over when that item ships.

### The vine rings

At S833 to S840 three black steel rings stand on edge, overlapping in view, over the trail and the garden path beside it. Sizes come from one photo and one aerial image, ± 0.4 m.

| Ring | Centre | Radius | Turned from square across the trail |
|---|---|---:|---:|
| A, over the asphalt | S835.0, v 0.0 | 2.20 m | 10° |
| B, over the garden path | S833.5, v +3.9 | 2.20 m | −12° |
| C, behind B | S838.5, v +3.8 | 2.20 m | 5° |

Radii are to the outer face. Each ring is a tube 0.10 m thick with its centre 1.30 m above the path, so its top is at 1.30 + 2.20 = 3.50 m. It is cut off at the path and stands on two concrete blocks 0.35 m high. Inside the tube ring A is 2 × √(2.10² − 1.30²) = 3.30 m wide at the ground, so a 3.0 m path passes with 0.15 m on each side. Keep the blocks outside the pavement. Vines hang at most 0.25 m inside the tube, which leaves 3.50 − 0.10 − 0.25 = 3.15 m clear in the middle. The vines are thick on the outer half and thin low down. They follow the leaf dates of a Virginia creeper in [seasonal phenology](seasonal-phenology.md), and in winter only stems remain.

Beside the rings are clipped shrubs, limestone blocks and four black light bollards 1.0 m high, owned by `light-bollards-and-step-lights`.

### Artifacts and relics

|Object|Place|What it is|Owner|
|---|---|---|---|
|Punch press, blue frame|S979.4, v +3.3, (1819.42, 1402.15)|1930s press from Clemmer that once cut street signs. A blue frame about 2.6 × 1.1 m lies on two concrete sleepers with a bronze plaque.|This item|
|Second machine part|S975.0, v +3.3, (1818.27, 1397.90)|A grey part about 1.6 × 0.7 m on a white pad 2.4 × 2.2 m. Unidentified, so build a plain cast bed 0.8 m high (chosen).|This item|
|Bull gear|S2451, v −6.2, (2565.51, 2625.55)|Large gear from the Kaufman plant, placed 2000|`kitchener-industrial-artifacts`|
|Trueing fixture|S4034, v −2.7, (3997.61, 3113.96)|From Howden Fan, 2001. Pad 2.6 × 1.2 m.|`kitchener-industrial-artifacts`|
|Compression transfer press|S4110, v −3.4, (4056.46, 3136.11)|From Mitchell Plastics, 1998. Pad 2.6 × 2.4 m.|`kitchener-industrial-artifacts`|
|1905 rail fragment|C247, (5009.92, 3053.28)|A piece of the Grand River Railway's freight bypass|This item|

Build the three Kitchener pads and leave them empty until their owner fills them.

The fragment lies on a branch, called C, that leaves the trail at S4911.6, left, and follows the old right of way toward Charles Street. Build it as stone dust 3.0 m wide from C0 to C249.8. The two city path rows are 129.7 and 120.1 m long. It stays between −10.37 and −10.82 m and is not cleared in winter. I saw no picture of the fragment, so build one pair of worn, rusted rails 4 m long and 1.435 m apart, flush in the stone, with length and pose marked as chosen.

### Things that stand along the trail

The built `street-furniture-survey` already publishes many of these: about 30 benches, several bins and all four counters lie near the trail in its files. Match each row to it by OpenStreetMap node or city record, keep its ID as an alias and publish only what it lacks, so no bench is placed twice. It draws nothing itself. This item compiles the full list and gives it to the owners. Until an owner ships, draw a benches row with `public/assets/bench.glb`, and a bin row as a plain dark-green half-buried cylinder. Use a diameter of 1.3 m for a medium bin and 0.9 m for a mini one and a height of 1.1 m, all chosen. Leave out the rest and list it in `coverage()`.

**Rest areas.** Most Kitchener benches are black metal with arms on a white concrete pad 7.5 m long and 1.8 m deep that touches the trail. A black two-bike stand stands 2 to 3 m along the pad. Offsets are v.

- Benches left, near v −2.8: S1171, 1255, 1391, 1647, 1651, 1887, 2287, 2656, 2801, 3034, 3234, 3745, 3887, 4020, 4536, 4826, 5065, 5240, 5465. At v −5.9: S4066. In the park near v −10: S3412, 3421.
- Benches right, near v +2.9: S2156, 2496, 2763, 3049, 3717, 4212, 4350, 5189, 5334, 5433, 5624. Near v +3.7: S1592, 4493, 4703. At v +3.0: S4966. At v +6.6: S4633.
- The benches at S2156, 2287, 2496, 2656, 2763, 2801, 3412, 3421 and 3717 are wooden.
- Bike stands: S1174, 1256, 1392, 1589, 1649, 1889, 3238, 3747, 3890, 4024, 4066, 4210, 4346, 4489, 4539, 4701, 4828, 4963, 5067, 5186, 5238, 5332, 5431, 5468, 5621.

**Bins.** Medium: S1238, 1633, 3417. Mini: S2160, 2178, 2776, 2797, 2851, 2903, 3721, and pairs at S4060, 4531, 4824, 5063, 5192, 5463 and 5626. Steel barrels: S2449, 3544.

**Counters.** S971, S2417, S3697 and S5418. The first is Waterloo's Counter 2, at (1820.81, 1392.95). **Bike repair stand.** S282.3, v +4.7.

**Blue bollards.** Pairs of blue posts with two white bands stand beside the Waterloo sign and at the trail mouths at Madison and Kent avenues, where dated photos prove them. They are 1.1 m high and stand 0.3 m outside the asphalt, both read from the photos.

**Lamps.** The strips show 225 lamps, all in Kitchener, about 17 m apart. S1184–1256 and S4698–4825 are real gaps. S2234–2319 is too dark in the image to read, so leave it empty and report it. [Pedestrian-scale lights](pedestrian-scale-lights.md) assumed light only from Glasgow to Queen Street and asked for dated proof of more. This is that proof. Give its owner these stations, each ± 1 m. Left lamps stand at v −2.3 and right lamps at v +2.2.

- Left: 1065, 1082, 1099, 1116, 1133, 1150, 1167, 1184.
- Right: 1256, 1275, 1292, 1309, 1326, 1342, 1360, 1377, 1393, 1411, 1428, 1445, 1462, 1479, 1496, 1513, 1530, 1547, 1565, 1581, 1598, 1660, 1678, 1695, 1712, 1728, 1745, 1763, 1779, 1796, 1813, 1831, 1847, 1865, 1881, 1899, 1918, 1935, 1954, 1971, 1990, 2006, 2021, 2046, 2062, 2080, 2097, 2116, 2134, 2152.
- Left: 2189, 2200, 2217, 2234, 2319, 2336, 2388, 2404, 2422, 2439, 2453, 2470, 2487, 2504, 2521, 2538, 2555, 2572, 2589, 2606, 2623, 2641, 2657, 2674, 2691, 2708, 2725, 2742, 2759, 2903, 2988. Right: 3003, 3020, 3037. Left: 3053, 3070.
- Right: 3109, 3152, 3170, 3187, 3204, 3221, 3239, 3255, 3273, 3291, 3308, 3325, 3342, 3359, 3377, 3409, 3420. Left: 3429, 3441, 3457, 3474, 3491, 3508, 3525. Right: 3541.
- Left: 3574, 3591, 3608, 3625, 3641, 3658, 3675, 3693, 3709, 3751, 3768, 3785, 3801, 3819, 3835, 3852, 3870, 3887, 3904, 3921, 3938, 3955, 3973, 3990, 4007, 4026, 4037, 4069, 4083, 4114, 4134, 4151, 4168, 4185, 4202, 4219, 4236, 4253.
- Right: 4271, 4288, 4305, 4323, 4340, 4357, 4373, 4390, 4408, 4425, 4442, 4460, 4477, 4494, 4538, 4550, 4567, 4585, 4601, 4618, 4635, 4652, 4669, 4686, 4698.
- Left: 4825, 4842, 4859, 4876, 4892, 4907, 4924, 4941, 4958, 4975, 4992, 5008, 5025, 5063, 5078, 5098, 5115, 5133. Right: 5150, 5168, 5184. Left: 5229, 5257, 5277, 5292, 5309, 5327, 5344, 5361, 5377, 5394, 5411, 5428, 5471, 5486, 5504, 5521, 5538, 5555, 5572, 5589, 5606, 5623.

The lamps at S1082, 1411, 1445, 1496, 1513, 3152, 3221, 3273, 3342, 3359, 3641, 3658 and 5292 were hidden by shade. I inferred them from the spacing.

**Signs.** Waterloo's is a blue shaped panel with a round maroon top. It stands at S822, since its text says 2.6 km to Victoria Park and 3,422 − 2,600 = 822, on the left (chosen). Kitchener's is a timber post about 2.5 m high with a curved blue blade, at Madison and Kent. Other guide posts stand at S2444, 3082 and 3117. Print the place names from the photos. Compute every time as distance / 1.44 m/s on foot and distance / 4.33 m/s by bike, rounded to a minute. Those are the Waterloo sign's own: 2,600 m / 1,800 s and 2,600 m / 600 s. Draw our own simple engine in a circle as the emblem and no city logo.

### What lies beside the trail

|From|To|Left|Right|
|---:|---:|---|---|
|S0|S690|ION tracks behind a grass strip 1 to 2 m wide|Building to S55, parking, Barrel Warehouse Park, townhouses from S500|
|S690|S900|Parking garage|Brick lofts, rings, stone plaza with fountain at S868|
|S900|S1640|Woods and back gardens|Woods, Gildner Green from S1418|
|S1640|S2020|Open meadow and tall wooden power poles, Catalyst 137 behind|Shrubs|
|S2020|S2430|Railway bank, woods|Raddatz Park, condominiums from S2235|
|S2430|S2784|Woods|Woods|
|S2784|S2900|West Avenue parking lot|Street edge|
|S2900|S3550|Woods, then Victoria Park|Henry Sturm Greenway|
|S3550|S4290|Yards and fences, new walls S3740–3895|Yards and gardens, Mike Wagner Green from S4086|
|S4290|S4705|Schneider Creek's concrete channel, 6 to 9 m away|Cedar hedge S4390–4455, plaza parking from S4570|
|S4705|S5205|Houses, then factories from S5100|Schneider Creek greenway|
|S5205|S5638|Factories and chain-link fence|Creek channel, 9 m away|

These come from their own items. Keep every trunk at least 0.6 m from the pavement, unless a city tree row says otherwise, and leaves and wires 2.5 m above it, both chosen.

### Links

Give both sides of each link the same end frame: position, height, direction, width and surface. Draw its first 6 m, chosen so that no path stops in plain view of the trail.

|S|Side|Leads to|
|---:|---|---|
|0|End|Laurel Trail, across Erb and Caroline streets|
|877.5, 967|Left|Paths along Park and John streets|
|1069, 1258, 1406|Left, right, both|Gildner Green and Belmont Village|
|1713, 1848|Left|Loop in front of Catalyst 137|
|2183.3|Left|Transit Hub Trail, 3.0 m wide|
|2222, 2334|Right|Raddatz Park|
|2651, 5037.5, 5630|Left|Short paths to side streets|
|2446–2461|Both|Cherry Street and Patricia Avenue|
|3028, 3065, 3079.5|Right|Henry Sturm Greenway and its plaza|
|3111.3, 3422.1|Left|Victoria Park|
|3545|Left|David Street|
|4066.4, 4104, 4120|Both, left, right|Mike Wagner Green and the Peter Street footbridge|
|4911.6|Left|Branch C toward Charles Street|
|5638.5|End|Ottawa Street South and ION|

### How many people use it

In 2018 Waterloo's counter recorded 225,836 passes on 356 days, or 225,836 × 365 / 356 = 231,544 a year. Kitchener says more than 250,000. Multiply the 2018 table by 250,000 / 231,544 = 1.08, and trim that factor so the compiled year sums to exactly 250,000.

Mean passes an hour at John Street in 2018, on foot and by bike:

| Hour | May–Oct weekday | May–Oct weekend | Nov–Apr weekday | Nov–Apr weekend |
|---:|---:|---:|---:|---:|
| 0 | 2.0 / 1.4 | 3.4 / 1.6 | 1.4 / 0.5 | 2.3 / 0.6 |
| 3 | 0.6 / 0.7 | 1.1 / 0.8 | 0.5 / 0.3 | 0.9 / 0.2 |
| 6 | 16.8 / 4.0 | 4.5 / 2.1 | 7.4 / 1.3 | 1.8 / 0.7 |
| 8 | 49.0 / 12.7 | 27.0 / 7.1 | 25.6 / 2.4 | 17.8 / 1.2 |
| 12 | 51.3 / 10.1 | 38.1 / 16.8 | 32.3 / 2.1 | 29.1 / 4.1 |
| 16 | 63.8 / 27.9 | 42.4 / 15.7 | 34.4 / 7.6 | 29.9 / 4.1 |
| 20 | 26.2 / 12.3 | 21.3 / 8.0 | 8.6 / 1.8 | 7.4 / 1.1 |

Mean passes a day in 2018, by month from January to December:

- Weekday, on foot: 288, 325, 370, 466, 811, 711, 689, 657, 650, 507, 355, 357.
- Weekday, by bike: 30, 39, 62, 92, 196, 223, 287, 262, 262, 156, 68, 54.
- Weekend, on foot: 255, 298, 434, 412, 576, 477, 534, 610, 596, 357, 342, 322.
- Weekend, by bike: 19, 26, 60, 73, 168, 178, 236, 277, 224, 86, 45, 40.

Compile all 24 hours from the counter table. An hour's demand is the season's value for that hour, times that month's day mean over the mean of its six season months, times 1.08. For an October weekday on foot the month factor is 507 / 670.8 = 0.756, and by bike 156 / 231.0 = 0.675. Half of the passes go each way (chosen).

- **Section factor.** 1.0 from S0 to Queen Street at S3731 and 0.6 from there to the end. The 0.6 is chosen: the Ottawa end is quieter, but no public count exists.
- **Pace.** 1.44 m/s on foot and 4.33 m/s by bike, from the sign. Vary them with a standard deviation of 0.15 and 0.60 m/s, both chosen.
- **Trips.** People enter at either end and at the links. At each link 15% of those passing leave and as many enter (chosen). At Queen Street 40% of the southbound people leave, which gives the 0.6.
- **People in view.** Number on a length = passes per hour × length / speed. At 16:00 on an October weekday the demand on foot is 63.8 × 0.756 × 1.08 = 52.1 an hour and by bike 27.9 × 0.675 × 1.08 = 20.3. The weighted length is 3.731 + 0.6 × (5.638 − 3.731) = 4.875 km. Paces are 5.18 and 15.6 km/h. So 52.1 × 4.875 / 5.18 = 49.0 walkers and 20.3 × 4.875 / 15.6 = 6.3 bikes are on the trail. In 200 m north of Queen Street that is 52.1 × 0.2 / 5.18 = 2.0 walkers. At 03:00 the whole trail holds 0.6 × 0.756 × 1.08 × 4.875 / 5.18 = 0.46 walkers.

Use a fixed random seed made of the date, hour and direction, so the same moment always gives the same people. Everyone keeps right. These people are drawn from the clock. They have no city ID, so `crowd.selected` never picks them, and the player cannot talk to them or be remembered by them. Rain, cold and events change the numbers only through [ambient population density](ambient-population-density.md).

The trail never closes at night. Hand [the snow fleet](snow-clearing-fleet.md) the whole trail as a cleared route. Kitchener's record from S1059 to S1225 says no winter care, but its page promises care all year, so clear it too.

## States and edge cases

- **Leaving the map.** Past S5.7 today's boundary stops the player. The path must still run on in view.
- **A page loads late.** This item's own file for a page has 45 s to load. Until then the baked ground shows the plain path without joints, paint or objects. After 45 s send one `trailFailed` and keep that. A later `retry(key)` may succeed. Never show half a page.
- **An owner ships later.** When a benches, lamp, crossing or bridge owner registers, it adopts the row by its ID and this item removes its own stand-in in the same frame. There is never a moment with two or none.
- **The bridge page fails.** Mark S3083 to S3107 closed in navigation and put an invisible stop at each end, both from rows that load with the item and not with the page. Never leave a hole that the player falls into.
- **A street is closed for works.** Each crossing record can be closed. People turn at the last link before it. The path itself stays open to that link.
- **A train stands on the Huron Park crossing.** People wait up to 180 s, chosen, then turn back to the last link.
- **Snow.** The cleared width is 2.4 m, chosen as one pass of a small plow. Paint is hidden under more than 10 mm of snow, as in [surface weather](surface-weather-layer.md).
- **Flood.** The creek's owner decides whether water covers the trail.
- **Fast travel, save and reload.** Nothing here is saved. People are computed again from the clock, so a reload shows the same ones.

## Interfaces

Put code in `src/things/iron-horse-trail-north/`, tools in `tools/things/iron-horse-trail-north/` and exports in `public/assets/things/iron-horse-trail-north/`. Require `world-streaming`, `placement-data`, `ground-surfaces`, `material-library` and `level-of-detail` from milestone 1, `sign-face-generator` and `seasonal-phenology` from milestone 2, `navigation` from milestone 4 and `game-clock` from milestone 8. All are built. A missing entry in `requires`, or an error in `setup`, stops every feature and the game, so add another item only once its code folder exists.

### Provides

`ctx.get('iron-horse-trail-north')` offers:

- `trailInfo()`, the length, end frames, sections, sources and revision.
- `trailSection(s, revision)`, the centre, direction, height, width, surface, side fall and shoulder at one station. It returns null outside the trail or for an old revision. `branchSection(c, revision)` does the same for branch C.
- `trailAt(x, z)`, the nearest station and offset, and whether the point is on the pavement.
- `trailCrossings()`, every street, driveway and rail crossing with its ID, stations, control, islands and waiting points.
- `trailLinks()`, the end frames of the links.
- `trailPlaces(kind)`, rows for benches, bike stands, bins, lamps, counters, bollards, signs and artifact pads, each with ID, station, offset, position, source, date and error.
- `trailDemand(s, time)`, passes an hour on foot and by bike in each direction. `trailPeople(from, to, time)`, the people on a stretch, with mode, position, direction and pace.
- `trailSegments()`, the nine named stretches below, and `trailCell(x, z)`, the 10 m cell under a point. The trail has 5,638.5 / 10 = 564 cells.
- `closeCrossing(id, reason)`, which returns an undo, `adopt(id, owner)`, `retry(key)`, `coverage()` and `stats()`. All act at once, without waiting for a game frame. An unknown ID, kind or owner throws.
- `observe(filter, fn)` for `trailChanged`, `trailFailed`, `placeAdopted` and `crossingClosed`. Send each once, after the change, with every listener in its own `try`.

|Segment|From|To|Length|
|---|---:|---:|---:|
|Uptown, Erb to Allen|0|685|685 m|
|Allen to Union|685|1216|531 m|
|Union to Glasgow|1216|1621|405 m|
|Glasgow to Gage|1621|2168|547 m|
|Gage to Victoria|2168|2785|617 m|
|Victoria to Queen|2785|3731|946 m|
|Queen to Madison|3731|4515|784 m|
|Madison to Kent|4515|5204|689 m|
|Kent to Ottawa|5204|5638|434 m|

### Uses

- **Multi-use trails**, not built. It will own the general trail surface. Give it this item's sections as measured runs, and keep the landmarks here. Until it ships, draw in `path.ts` in this item's folder, and delete that file when it registers.
- **World streaming.** Register one provider, `iron-horse-trail-north`, in layer `props`. `stage` returns at once with `publish`, `rollback`, `snapshot` and `dispose`, and the page appears in one call when its own file arrives. Never throw from `stage` or `publish`: that rejects the whole area for every feature. Register once. `register` throws on a repeated ID or while an area is loading, so `enable(false)` drops this item's pages and files, `enable(true)` requests them again, and neither registers again. The service skips pages the map does not cover. Do not draw through `site.add`: `CampusProps` drops its cells beyond 211 m, so the path would end in view. Build one `Batch` mesh for each page. For collision use `railPage(site, key, build)` from `src/things/world-streaming/rail.ts`, which undoes a page cleanly and frees geometry but not materials. Read `site` from `ctx.physics.streetActivity`.
- **Placement data.** Register families `runs` and `places`. It gives no support height outside `insideWorld`, so keep heights in this item's own rows.
- **Ground.** On pages the map covers, the plain path is baked. Add parts with `add` in `tools/things/ground-surfaces/corrections.mjs`: code 5 for asphalt, 3 for concrete, 4 for red paving and 2 for stone dust, at priority 77. Under them lay code 1 at priority 76 over the old 3.3 m strip, clipped at kerbs and driveways, because the new path is narrower and shifted. That file stops at 75 today, and `record.mjs` keeps 80 and 100 for other parts. Then run `build.mjs public/assets` there, which needs Python with shapely, and `scan.mjs OUT --land` for the matching cover and land images. This cannot be switched at run time: `stageGround` only changes kerb blends. So the plain path stays when this item is off or fails, and the page mesh adds only joints, paint and objects, 3 mm above. In the test scene `path.ts` draws the whole surface. Code 2 sounds like grass, so make `floorType` in `src/sound.ts` return `paving` for branch C. When `city-terrain-elevation` ships, read `terrainAt` with kind `survey` and hand it the strip through `stageTerrain`. Never call `Ground.grade` from a feature, because it replaces every campus grade.
- **Materials.** Bind `asphalt`, `concrete`, `metals` and `wood` from the library. With `registerFinish` add painted steel in black and blue under `metals` and red-brown rail timber under `wood`.
- **Paint.** Send footprints to `stageMarkings` of [lane and road markings](lane-and-road-markings.md) once it is built. Until then draw them in the page mesh.
- **Crossings.** [Crosswalks](crosswalks.md), [crossover signs and beacons](crossover-signs-and-beacons.md), [curb ramps](curb-ramps-and-tactile.md) and `rail-level-crossings` own the bars, lights, yellow plates and rail panels. They read `trailCrossings()`. Until they ship, draw only the paint of this item's table on a flat strip of road in the test scene. The crossover spec holds back Queen Street's new crossovers, and the 2026 image shows none.
- **Navigation.** It already has edges for today's two Iron Horse rows, so register nothing on today's pages. A second network there would double them, and any registered network turns off the route cache for everyone. When a page beyond them streams, call `registerNetwork('iron-horse-trail-north', batch)` with edges cut at each crossing and link. The modes are only `walk` and `drive`, so a rider uses `walk` with a bicycle's `pace` and `radius`. `change` replaces this owner's whole earlier patch, and its undo works only while that patch is current. So keep one list of closed crossings and, on each close or undo, publish the full list with a higher revision.
- **Signs.** Use `describeFace` and `acquireFace`. The existing `iron-horse` panel is only a round 380 mm face reading IRON HORSE TRAIL, and `park-entry` and `destination` are test samples. Add `entry` rows for the Waterloo board and the Kitchener blade to `tools/things/sign-face-generator/panels.mjs` and rebuild the faces. `acquireFace` needs an `adoption` that names the panel's owner, `park-and-trail-signs`. That item and `bicycle-route-signs` adopt the posts later.
- **Level of detail.** Call `registerPart` for the rings, press, bridge and fragment, with level 0 always present and a `proof` for each lower level. The game picks levels for the player's camera only. For wide poses and the test scene make a separate `Detail`, as `src/things/sign-face-generator/qa.ts` does, and `select` with the camera in use.
- **Phenology.** Read the vines from `plant('virginia-creeper')`.

### Who decides

- The owner of a street decides what happens between its kerbs. This item decides up to the kerb.
- `underpasses-and-tunnels` decides the walls, deck, light and drain at S2034. This item decides the pavement.
- `kitchener-rail-lines` decides the Huron Park track. `rail-level-crossings` decides the panels. This item stops its asphalt 0.5 m from the outer rails, chosen as a usual panel edge.
- The [Waterloo Spur](waterloo-spur-line.md) and ION specs decide the tracks beside S0 to S690. If a grass strip and the path overlap, the path wins.
- `victoria-park-kitchener`, `belmont-village` and `ottawa-street-corridor` start at a link or end frame.

### Items that depend on this one

- **`sport-running`** and **`sport-cycling`** read `trailSegments()` and `trailSection` for gates and times. A gate is 6 m wide.
- **`hobby-hiking-trails`** and **`collect-trail-completion`** read `trailCell`. They own the log. A segment counts as done when 95% of its cells have been visited in any order, chosen to forgive one shortcut. The 564 cells fit in 564 / 8 = 71 bytes.
- **`cyclist-traffic-behaviour`** reads `trailPeople` and the crossings.
- **`trail-counters-and-markers`** reads the four counter rows and `trailDemand`.

### Today's code

- `public/assets/campus.json` already holds two Iron Horse ways, S0 to about S346, as concrete 3.3 m wide. Keep both rows, 1869 and 2115, because walkers, maps and tests read row numbers. The baked parts above replace their drawn surface.
- Add a `trailQA` getter to the `walk` object in `src/main.ts` beside `groundQA`, filled only with `?qa`.
- Keep the wire poles of `src/rail-bed.ts` beside the trail.
- Keep these tests passing: `transit`, `stations`, `ion-crossing`, `ion-shift`, `travel`, `walkways` and `world-streaming` in `tests`.

## Coverage

| Part | Count | Data |
|---|---:|---|
| Main path | 5,638.5 m on 28 pages of 256 m, and one more page for branch C | OpenStreetMap, moved to the 2026 images |
| Branch C | 249.8 m | Kitchener path rows |
| Street crossings | 22 | OpenStreetMap, images |
| Driveways and rail crossings | 4 and 2 | OpenStreetMap, images |
| Underpass and bridge | 1 and 1 | Kitchener bridge rows 874 and 1126 |
| Links | 27 mouths, not counting the two ends | OpenStreetMap, city paths |
| Benches | 38 beside the path | OpenStreetMap |
| Bike stands | 25 of two places | OpenStreetMap |
| Bins | 10 single, 7 pairs, 2 barrels | Kitchener bins |
| Lamps | 225, of which 13 inferred | 2026 image |
| Counters | 4 | Both cities' counters |
| Rings, press parts, artifact pads, rail fragment | 3, 2, 3, 1 | Images, photos, city art layer |

`tools/things/iron-horse-trail-north/audit.mjs` must list every row with its source, date and error, and name every inferred or chosen value.

## Art direction

**Silhouette.** A narrow pale ribbon with one yellow line between tall trees, with a lamp every 17 m.

**Colour.** Concrete #a39a8a, older asphalt #837a70 and newer asphalt #6d6963, chosen by eye from the Waterloo image and the 2019 photo. Yellow line #c9992f. Bollards and signs are a clear blue, #1f55a8. The press is a dull blue-green, #3f6f80. Bridge steel is near black, with red-brown rails, #7a4634.

**Materials and wear.** Broomed concrete with sawn joints, asphalt with a slightly polished middle, rust on the rails and chips on the press. Dirt and grass creep over the edges by up to 0.10 m.

**Reference.** Render the path beside today's Laurel Trail in Waterloo Park. It must not look cleaner, brighter or thicker.

**Detail with distance.** Only hidden faces, leaves under one pixel and duplicate points may go. The picture must match full detail within 1 of 255 in each colour channel.

| Budget | One page | Worst live window of 9 pages |
|---|---:|---:|
| Path and ground triangles | 4,000 | 14,000 |
| Paint triangles | 3,000 | 12,000 |
| Stand-in furniture triangles | 6,000 | 24,000 |
| Rings and press triangles | 27,000 | 27,000, since they stand together |
| Bridge triangles | 16,000 | 16,000 |
| Own draw calls | 4 | 36 |
| Own textures, compressed as BC7 or ASTC 4×4 | 3 MB | 3 MB, one leaf atlas |

The longest page holds 290.75 m of path. At 2 m stations and 13 offsets that is 146 × 12 × 2 = 3,504 triangles. The worst window holds 1,034 m, which is 517 × 24 = 12,408. A ring of 64 × 10 × 2 = 1,280 triangles three times is 3,840. With 12,000 for leaves and 9,000 for the press that makes 24,840. The rings and the bridge are 2,250 m apart along the trail and never share a window. The leaf atlas is one 1024 × 1024 colour and one normal image. Each takes 1,024² bytes × 4/3 = 1.4 MB with its smaller copies, 2.8 MB together. All limits are chosen and none has been measured.

## Milestones

```json
[
  {"title":"Lay the trail out of Uptown from Erb Street","goal":"From the map's edge at Erb Street the player sees a jointed concrete trail with a yellow line and painted bicycles run beside the ION tracks to Alexandra Avenue, with the whole trail's shape, heights, crossings and places compiled from the sources."},
  {"title":"Walk under the vine rings to John Street","goal":"In a new test scene for places outside today's map, show S300 to S1100 with its street crossings, the change to asphalt, the three vine-covered rings and the blue punch press."},
  {"title":"Cross Union Street into the trees","goal":"Add S1060 to S2184: the island at Union, the rest areas, the raised crossing at Glasgow, the path past Catalyst 137, the railway underpass and Gage Avenue."},
  {"title":"Pass Cherry Hill and Victoria Street","goal":"Add S2184 to S3060: the Transit Hub Trail link, Raddatz Park, Cherry Street with its artifact pad, the island on Victoria Street South and West Avenue."},
  {"title":"Cross the arched bridge to Victoria Park","goal":"Add S3060 to S3731: the steel bridge over Henry Sturm Creek, the greenway and park links, and the crossing of the Huron Park rail line."},
  {"title":"Follow Schneider Creek past Mill Street","goal":"Add S3731 to S4822: Queen and Mill streets, two artifact pads, the path beside the concrete creek channel, Madison Avenue and the Stirling and Courtland corner."},
  {"title":"Reach Ottawa Street and the last rail","goal":"Add S4822 to the end with Palmer, Kent and Borden avenues, the ION crossing, and the stone path to the surviving piece of 1905 rail."},
  {"title":"Fill the trail with its real hours","goal":"People walk the trail in the numbers of the Waterloo counter for the hour, day and month, wait at streets and tracks, and the route, segments and cells serve other items."},
  {"title":"Cover and audit the whole trail","goal":"Resolve every page, crossing, link and place with its source, and finish loading, failure recovery, handovers, reduced detail and performance."}
]
```

## Acceptance checks

### Common setup

No check here has been run. The numbers come from code, surveys and images.

Milestone 1 delivers `node tools/things/iron-horse-trail-north/check.mjs --check N --out DIR`. The script builds with `withViewBuild` from `tools/build.mjs`, serves with `tools/server.mjs` and opens `?qa` in headless Chrome with Metal on Ralph at 960 × 540, scale 1, with fresh storage. Like the capture harness's `run.mjs`, it adds `prime(case)` before loading, answers `**/conditions` with the case time and calls `settle(case)`. The case must pass `validate` in the harness's `schema.mjs`: `version` 1, `id` `iron-horse`, `device` `desktop`, `viewport` [960, 540], `pose` [1360.87, 645.91, -2.5495, 0.06], `when` `2026-10-06T13:00:00-04:00`, `sky` `Clear`, `seed` 713, `wait` `['game','fonts','terrain','pose']`, `ticks` 2, `stills` [0], `video` false and one camera, `{id:'player',type:'player'}`. A check that changes `when` opens a new page. Then wait for `walk.things.ready`, `await walk.trailQA.ready()` and `await walk.materialQA.settled()`. `settle` leaves the player at ERB and the game frozen, and both stay so. No check moves the live clock. `advance` moves this item's request clock and `step` the test scene's own time, which starts at `when`. After a call that loads a file, `await __take.drain()`.

`walk.trailQA` grows with the milestones:

- **Milestone 1:** `ready()`, `service()`, `enable(on)`, `probe(s, v)`, which returns height, code and sound, from the live ground or, while a stretch is open, from the test scene, `view(camera, yaw, pitch)`, which draws once from a fixed camera set as `bridge.camera` as in `src/things/ground-surfaces/thing.ts`, `hold(key)`, `release(key)`, `fail(key)`, `advance(seconds)`, which moves only this item's request clock, and `level(n)`.
- **Milestone 2:** `open(from, to)`, `go(x, z, yaw, pitch)`, `step(seconds, input)` and `close()`. `open` builds a separate test scene of up to 1,200 m, because `walk.go` refuses places outside the map. It makes its own `Ground`, `Plan`, `Physics`, `PhysicsService`, `Walker`, `PlayerController` and `Chase`, joined as in `src/things/player-controller/controller.test.mjs`, hides the live scene and draws through `bridge.camera`. Give `Plan` map data with today's ION ways, which `Physics` needs, and nothing else. `Plan` and `Physics` also hold campus grades, floors, roofs and canopies at fixed places. So after making them call `ground.grade([])`, empty `Physics.outdoor`, and override `Ground.at`, `Plan.floor` and `Physics.height` with this scene's ground and `Physics.roof` with infinity. The camera's one fixed canopy hangs at 5.7 m, above every chase view here. Physics samples `Plan.floor` every 2 m, so return the bridge deck's height out to v ±5 (chosen), or its edges would sag toward the creek. Take surface code and sound from the compiled rows and not from `floorType`. Give `railPage` a stand-in `site` with this scene's physics, a new group and empty `cells`, `points`, `stopFaces` and `tracks`. Physics stops a player outside its 1,300 m circle, so shift the stretch by whole 256 m pages until its middle is within 181 m of the circle's centre. All calls take the real positions below and apply the shift. The scene holds this item's work, flat grey strips for streets and plain boxes for buildings, unless their owners have shipped. Share the Waterloo Spur's scene loader if it exists.
- **Milestone 7:** `openBranch()`, which opens S4790 to the end with branch C.
- **Milestone 8:** `people(time)`, `occupy(crossing, on)` and `demand(seed, time)`. The test scene draws walkers as `Person` bodies from `src/people.ts`, built on `ctx.people.models`, and shows no bicycle until `bicycle-family` ships.
- **Milestone 9:** `adoptTest(id)`, which registers a plain test owner for one row.

Yaw 0 faces north and a positive pitch looks down. A walk pose uses the chase camera, a wide pose a fixed camera with a 56° vertical field. I tested each sight line against building outlines in Node, and none crosses a building. For ERB and ERB-WIDE I also tested today's ground and trees, from S20 to S100. ERB stands on dry, open ground 2.7 m inside the playable edge. Nobody has looked through these cameras. If a tree hides the target, move up to 10 m along the sight line and note it.

|Pose|Feet or camera (east, height, south)|Yaw|Pitch|Looks at|
|---|---|---:|---:|---|
|ERB|feet (1360.87, −7.00, 645.91)|−2.5495|0.06|S45|
|ERB-WIDE|camera (1364.32, 4.85, 637.07)|−2.6873|0.1730|S60|
|ALLEN|feet (1743.97, −2.32, 1143.43)|−2.1179|0.06|S685|
|RINGS|feet (1856.21, −0.88, 1249.61)|2.3973|0.06|S836|
|RINGS-WIDE|camera (1860.32, 8.10, 1243.94)|2.4293|0.2195|S840|
|PRESS|feet (1829.97, −0.16, 1420.46)|0.5225|0.06|S979|
|UNION|feet (1913.87, −0.59, 1590.19)|−2.5440|0.06|S1216|
|REST|feet (2112.84, −1.79, 2011.39)|0.3600|0.06|S1647|
|GLASGOW-WIDE|camera (2072.55, 10.91, 1947.56)|−2.4762|0.2927|S1621|
|UNDERPASS|feet (2260.37, −2.66, 2323.24)|−2.7006|0.06|S2034|
|CHERRY|feet (2539.79, −1.59, 2618.96)|−1.8214|0.06|S2451|
|CHERRY-WIDE|camera (2522.56, 11.44, 2619.75)|−1.7994|0.2728|S2451|
|VICTORIA|feet (2839.08, −2.39, 2769.45)|−1.9672|0.06|S2785|
|WEST-WIDE|camera (2906.18, 10.22, 2808.80)|−2.0320|0.3080|S2887|
|BRIDGE|feet (3097.93, −3.63, 2873.92)|−1.8088|0.06|S3095|
|BRIDGE-WIDE|camera (3111.93, 5.79, 2902.01)|−0.9272|0.3734|S3095|
|HURON|feet (3411.23, −3.63, 2935.02)|−1.2715|0.06|S3399|
|MILL|feet (3992.77, −7.20, 3115.91)|−1.4812|0.06|S4052|
|MILL-WIDE|camera (3977.87, 5.22, 3119.09)|−1.4301|0.3166|S4052|
|CREEK|feet (4342.59, −9.37, 3229.09)|−1.3421|0.06|S4460|
|CREEK-WIDE|camera (4322.27, 4.53, 3242.01)|−1.1410|0.2919|S4450|
|KENT|feet (5057.23, −10.86, 3232.39)|−1.7719|0.06|S5204|
|KENT-WIDE|camera (5040.35, 0.86, 3236.97)|−1.5757|0.2801|S5204|
|END|feet (5420.77, −12.20, 3419.20)|−2.3244|0.06|S5636|
|RAIL|feet (4993.01, −10.57, 3061.93)|−1.0980|0.06|C247|

Set the feet on the finished ground. Only ERB and ERB-WIDE show the live map. The rest need `open`.

### Checks

1. **Milestone 1, player view.** `await walk.go(1360.87, 645.91, -2.5495, 0.06)` and expect true. A pale concrete path with a yellow line runs ahead, 3.2 ± 0.1 m wide, with the ION tracks on the left. White walker, bicycle and arrow marks lie on its right half before S11. Only one path shows, with no strip of the old concrete beside it.

2. **Milestone 1, wide view.** Use ERB-WIDE with `view`. The path bends smoothly past the building and on beyond the playable edge at S5.7 without a cut or change of colour. Two rows of white squares cross the driveway at S66 to S74.

3. **Milestone 1, edge cases.** `probe(s, 0)` gives −7.14 m at S20, −7.18 at S40, −7.24 at S60 and −7.22 at S100, each within 0.05 m, with code 3 and sound `paving`. A Node test reads the compiled data and finds 5,638.5 ± 1 m, 28 pages, 22 streets, 4 driveways, 2 rail crossings and 225 lamps. Then call `enable(false)`, `hold('5_2')`, which covers S0 to S148, and `enable(true)`. After `advance(44.9)` there is no event, and that page shows the plain concrete path without joints or paint. After `advance(0.2)` there is one `trailFailed`. `release('5_2')` and `retry('5_2')` bring the paint and joints once, with no second `trailFailed`.

4. **Milestone 2, player view.** Call `await trailQA.open(300, 1100)` and `go` to ALLEN, RINGS and PRESS. At RINGS a vine-covered ring stands across the asphalt and the path runs through it. Walk through with `step` at 1.93 m/s from S826 to S844, 18 / 1.93 = 9.3 ± 0.3 s, without a touch. At PRESS a blue-green steel frame lies on two concrete sleepers on the left of the picture.

5. **Milestone 2, wide view.** Use RINGS-WIDE. Three rings overlap in the picture. Each top is 3.50 ± 0.05 m above the path. The feet stand on six blocks and none lies on the asphalt.

6. **Milestone 2, edge cases.** `probe` gives code 3 at S740 and 5 at S742. The height at S700 is −2.85 ± 0.15 m, and between S740 and S790 the mean slope is 2.6 ± 0.3%. Move a box 0.8 m wide and 2.5 m high along the centre from S826 to S844 in a Node test and expect no contact. Set `when` to `2026-01-15T13:00:00-05:00` and expect stems without leaves on the rings.

7. **Milestone 3, player view.** Call `open(1060, 2200)` and use UNION, REST and UNDERPASS. REST looks back toward Uptown, so a black bench on a white pad stands on the right, with trees behind. At UNDERPASS the path runs under a dark deck between concrete walls. If `underpasses-and-tunnels` has not shipped, expect the path alone, one `coverage()` line that names the deck as missing, and this pose repeated after it ships.

8. **Milestone 3, wide view.** Use GLASGOW-WIDE. The path crosses the street on a raised table 4.0 ± 0.1 m wide. The yellow line stops at both kerbs. `trailPlaces('lamps')` gives 21 rows from S1256 to S1598, a mean spacing of 342 / 20 = 17.1 ± 0.2 m.

9. **Milestone 3, edge cases.** `probe(1800, 0)` gives −1.16 m and `probe(1800, -12)` gives −0.07 m, each within 0.15 m, so the meadow lies about 1.1 m above the path. Run at 5.8 m/s from S1230 to S2150, 920 / 5.8 = 158.6 ± 2 s. No step exceeds 0.03 m. The pavement under the deck is 3.5 ± 0.05 m wide.

10. **Milestone 4, player view.** Call `open(2150, 3070)` and use CHERRY and VICTORIA. At CHERRY paths leave on both sides and an artifact pad lies ahead on the left, empty unless its owner has shipped. At VICTORIA the path stops at a wide unpainted street with a concrete island.

11. **Milestone 4, wide view.** Use CHERRY-WIDE and WEST-WIDE. At West Avenue the path turns to concrete 5.0 ± 0.1 m wide at S2880 and returns to asphalt at S2894. No link ends within 6 m of the trail.

12. **Milestone 4, edge case.** Read `trailCrossings()` at Victoria Street. It gives two stages, S2781.9 and S2788.4, and an island 2786.7 − 2784.2 = 2.5 ± 0.1 m deep with one waiting point. In a Node test, call `search` from `src/things/navigation/search.ts` with this stretch's edges and a `walk` request from S2451 to S2880, and expect a route. With Victoria Street's edges `closed` there is none. A second test registers the batch with a `Navigation` on the stub world of `tools/things/navigation/navigation.test.mjs`. Close Victoria Street, then West Avenue, and undo Victoria Street first: West Avenue stays closed until its own undo.

13. **Milestone 5, player view.** Call `open(3040, 3750)` and use BRIDGE and HURON. At BRIDGE a pale deck rises gently between two dark steel trusses with red-brown rails. Cross it with `step`, 23.4 / 1.93 = 12.1 ± 0.3 s. At HURON two rusty rails cross the path with no gate.

14. **Milestone 5, wide view.** Use BRIDGE-WIDE. The arch spans the creek with 12 equal bays on each side and both ends sit on concrete. The Henry Sturm paths join before the bridge and the park path after it.

15. **Milestone 5, edge cases.** `probe(3095.1, 0)` gives the deck at −3.36 ± 0.03 m. The survey ground below is −7.53 ± 0.15 m at S3100. The deck's slope is at most 5.1%. Walking into a truss stops the player. Call `fail` for the bridge's page, then `enable(false)` and `enable(true)`. The bridge is absent, its edge in this item's batch is closed, and the player stops at S3083 and does not fall.

16. **Milestone 6, player view.** Call `open(3710, 4830)` and use MILL and CREEK. At CREEK the ground on the left drops into a channel. `probe(4450, 0)` gives −9.53 m and `probe(4450, -9)` gives −13.70 m, each within 0.15 m, a drop of 4.17 m.

17. **Milestone 6, wide view.** Use MILL-WIDE and CREEK-WIDE. The path meets Mill Street at a raised crossing. The pads at S4034 and S4110 measure 2.6 × 1.2 and 2.6 × 2.4 m, within 0.1 m. The path keeps its distance from the channel.

18. **Milestone 6, edge case.** Walk with `step` from S4735 to S4800 round the corner of Stirling and Courtland. The path is unbroken concrete, 3.0 ± 0.1 m wide, except for the two streets, and the player can stand on the corner island. The path's side fall never exceeds 2.0% between S3731 and S4822.

19. **Milestone 7, player view.** Call `openBranch()` and use KENT, END and RAIL. At KENT the path meets a street with white bars, with factories beyond. At END it stops at Ottawa Street. At RAIL two rusty rails 4.0 ± 0.1 m long lie flush in the stone path ahead.

20. **Milestone 7, wide view.** Use KENT-WIDE. Blue bollards with two white bands stand at each side of the path, and the path continues in line beyond the street. The end frame at S5638.5 lies at (5447.9, 3445.7) within 0.5 m.

21. **Milestone 7, edge cases.** `probe(5500, 0)` gives −12.09 m and `probe(5500, 12)` gives −15.99 m, each within 0.15 m. Branch C is 249.8 ± 0.5 m long and its height stays between −10.9 and −10.3 m. Its sound is `paving`. No rail end stands more than 0.02 m above the stone, so a runner does not trip.

22. **Milestone 8, player view.** Set `when` to `2026-10-06T16:30:00-04:00`, call `open(1060, 2200)`, go to REST and step 60 s. Walkers pass on their right-hand sides at 1.44 m/s on average. The mean over 200 values of `demand(seed, time)` is 2.0 ± 0.3 walkers on S1600 to S1800.

23. **Milestone 8, wide view.** Use GLASGOW-WIDE at the same time and again at 03:30. In a Node test, 200 seeds at 16:30 give a mean of 49.0 ± 2.0 walkers and 6.3 ± 0.7 bikes on the whole trail. At 03:30 they give 0.46 ± 0.2 walkers. A year of `trailDemand(959, time)`, both directions together, sums to 250,000 ± 0.1%.

24. **Milestone 8, edge cases.** Call `open(3040, 3750)`, then `occupy` for the Huron Park track. Walkers stop at least 5.0 m from the rail and go on after it clears. After 180 s of a longer wait the first one turns back. Reload the page with the same case and expect the same people within 0.1 m. `open(2150, 3070)` and `occupy` Victoria Street's first stage. No walker enters it until it clears, then they stop again on the island if the second stage is taken. The nine segments sum to 5,638 m and `trailCell` returns 564 different cells along the centre.

25. **Milestone 9, the audit.** Run `audit.mjs`. It reports 28 + 1 pages, 5,638.5 ± 1 m and 249.8 ± 0.5 m of path, every count of the Coverage table and no row without a source, date and error. No row repeats one of `street-furniture-survey`. Finished centre heights differ from the survey by at most 0.20 m at every 20 m, leaving out S3080 to S3110, today's pages and the 40 m blend after them. On today's pages the path equals `Ground` within 0.01 m. No 50 m length exceeds 3% outside the bridge.

26. **Milestone 9, player and wide views.** Repeat all poses in table order and in reverse. No page edge shows a step, a gap in the yellow line, a colour change or a doubled object.

27. **Milestone 9, edge cases.** Let `page.route` abort this item's compiled data, which it loads with `fetch`, and start the game. Leave its models and images alone, because a failed one makes the harness's `drain` throw. The game opens with every other feature running and the plain baked path. Restore the data and call `retry`, and the joints and paint appear. Call `enable(false)` once and `enable(true)` twice and expect one of everything. Call `adoptTest` for the bench at S1647. The stand-in disappears in the frame in which the test bench appears, with one `placeAdopted`.

28. **Milestones 1, 2, 3, 4, 5, 6, 7, 8 and 9, reduced detail.** At each pose delivered so far, render `level(0)`, then the level that the separate `Detail` picks for this camera, then the lowest level whose `proof` accepts the view. No colour channel differs by more than 1 of 255. From milestone 2 on, also compare 21 even steps from RINGS to RINGS-WIDE, and from milestone 5 on, 21 from BRIDGE to BRIDGE-WIDE.

29. **Milestones 1, 2, 3, 4, 5, 6, 7, 8 and 9, performance.** Compare `enable(true)` with `enable(false)` at each pose, in a `?qa` page without `prime`, which replaces `performance.now`. That page has the real date, so call `walk.waterloo.set({sky: 'Clear', minute: 780})`. Freeze, warm up with 5 frames, then time 20 around `walk.render()` and a one-pixel synchronous read. The 10th in order is the median and the 19th the 95th percentile. Repeat three times, swap the order once and use the middle difference. Allow 1 ms more in the median and 2 ms in the 95th percentile, the limits already chosen for the Waterloo Spur. Triangles, draw calls and texture memory stay inside the budget table. The baked parts stay on in both runs, so compare their triangles between the old and new page files in Node. No baseline exists, so milestone 1 must record one.

30. **Milestones 1, 2, 3, 4, 5, 6, 7, 8 and 9, old behaviour.** The seven tests named under Interfaces pass, and `campus.json` has the same number of streets in the same order as before.

## Out of scope

- Models of lamps, benches, bins, bike stands, counters and light bollards.
- The three machines of `kitchener-industrial-artifacts`.
- The railway deck and walls at S2034, crosswalk bars, crossover lights, traffic lights, kerb ramps and rail panels.
- Trains, cars, bicycles, races and trail logs.
- Creeks, trees, fences and buildings beside the trail, and other paths beyond the first 6 m of each link.
- The railway as it was before 1997.
