# Campus lawns, park fields and sports turf

## Summary

The big open lawns and natural-grass sports fields of Waterloo and Kitchener look cared for in the way their real owners care for them. Campus lawns are cut weekly, city sports fields are cut one to three times a week by class, and Kitchener's general park grass grows shaggy between cuts three to four weeks apart. Fields carry the lines that were really painted on them, in the dated position and layout seen from the air, and fields that have no paint in reality have none in the game. Goalmouths, referee runs and bench areas thin out through the season, and the busiest goalmouths go down to bare soil. Tall no-mow ground beside Columbia Lake, in Waterloo Park and on Kitchener's park edges meets the mown grass at a crisp cut edge. All of it is supplied as site records and layers to the volumetric grass of `lawn-grass-system`, which will draw every blade. That item is specified but not built.

## References

All sources were checked on 24 December 2026. Distances read from imagery were measured by eye on still images at the stated scale, and the reading error is about 2 pixels.

- [City of Waterloo imagery archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer). Layer 43 is summer 2025 at 10 cm, layer 44 is spring 2026 at 10 cm and layer 8 is August 2023 at 7 cm. The summer 2025 layer is the base for painted lines, wear and no-mow edges. It shows full soccer lines on Playing Field 2 and Playing Field 7, a flag football grid on the ground mapped as Playing Field 4, junior lines and bare goalmouths on Waterloo Park Soccer Fields 1 and 2, no lines at all on Soccer Field 3 or Village Green, and tall ground beside Fields 1 and 2 and around Columbia Lake. The spring 2026 layer shows Playing Field 7 without any lines before the season.
- [City of Waterloo active sports fields and diamonds](https://gis.waterloo.ca/maps/rest/services/Public/Public_Operations/MapServer/22), rows updated to 22 June 2026. It holds 154 records with class, mowing type and mowing frequency. The 102 rows marked "Sports Mow" give class A "3 days", class B "2 days" and class C "1 day". Take class and frequency from it.
- [City of Waterloo parks](https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/23), rows updated to 18 December 2026. It holds 254 park polygons. Its mowing frequency and type columns are empty in every row, so it supplies boundaries but no schedule for general park grass.
- [Kitchener soccer fields](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Soccer_Fields/FeatureServer/0), edited 14 December 2026. It holds 119 active polygons with material, service level, irrigation and booking status.
- [Kitchener baseball diamonds](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Baseball_Diamonds/FeatureServer/0), edited 9 December 2026. It holds 95 diamonds, of which 92 are active and 3 are temporarily closed.
- [Kitchener parks](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Parks/FeatureServer/0), edited 7 April 2026. It holds 541 active park boundaries.
- [Kitchener ecological land classification in parks](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Park_Natural_Area_Ecological_Land_Classification/FeatureServer/0), edited 9 December 2026. Of its 625 polygons, 72 are dry or moist meadow types once every marsh type is excluded.
- [Kitchener grass management](https://www.kitchener.ca/parks-and-trails/grass-management/), undated. It says "Between May and September, we try to cut all grass once every three to four weeks", that the first cycle finishes in late May or early June, that sports fields may be cut more often and that ground beside some trails is cut less often.
- [Kitchener sport rental allocation guidelines](https://www.kitchener.ca/recreation-and-sports/sports-and-fitness/sport-rental-allocation-guidelines/), undated. Natural grass is generally available from mid-May to late November, depending on weather.
- [Victoria Park, Kitchener](https://www.kitchener.ca/parks-and-trails/parks/victoria-park), current page that mentions September 2026. It gives the lake loop and beds but no mowing details.
- [University of Waterloo grounds](https://uwaterloo.ca/sustainability/operations/grounds), undated. It describes the reserve with sports fields, meadows and Columbia Lake.
- [University of Waterloo sustainability initiatives](https://uwaterloo.ca/plant-operations/about/sustainability-initiatives), undated. It says areas of campus green space, including the banks of Laurel Creek, have been allowed to naturalize, and that turf is aerated, irrigated and fertilized. It gives no outline.
- [University of Waterloo grounds services](https://uwaterloo.ca/plant-operations/services/campus-services/grounds-services), undated. The university's own crew lays out and paints its fields.
- [IFAB Law 1](https://www.theifab.com/laws/latest/the-field-of-play/), current edition. It gives every full-size soccer marking used below and limits line width to 12 cm.
- [City of Waterloo corporate climate action plan 2024 to 2029](https://media-002-ca.cdn.govstack.com/waterloo-013-ca/media/3k4pnkfw/corporate-climate-action-plan.pdf), known only from a search summary. It describes a meadow and rain garden seed mix at Sunview Park and Hemlock Park in 2024 and 2025.
- [CBC on McLennan Park](https://www.cbc.ca/news/canada/kitchener-waterloo/mclennan-park-hill-grass-cutting-parks-1.5229054), 2019. Known only from a search summary. The hill was left long while the rest of the park was mown.

## Player experience

At noon in July the player walks north from Columbia Street West onto Playing Field 2. The grass underfoot is short, dense and slightly darker than the lawn beyond the trees. White lines run dead straight, about as wide as a hand, and the paint sits on the blades, so it breaks up into painted tips at the player's feet and closes into a clean line ten metres away. Pale and dark mowing bands run the length of the field and swap brightness when the player turns around. At the goalmouth the grass is thinner and flatter. The goals themselves arrive with `north-campus-playing-fields`, because the game has none on Playing Fields 1 to 7 today.

In Waterloo Park the two junior fields by Laurel Creek look different. The lines are fainter, the middle of the field is tired and there is a scoop of bare soil in front of each net. Ten metres north, the mown grass stops along one clean curve and shin-high, seedy grass stands up behind it. On Village Green there are no lines, only open lawn and the faded oval of an old ball diamond.
In Kitchener's Victoria Park the lawns between the lake and the paths are looser. A few days after the crew has been through they are even. Three weeks later they are ragged, with taller tufts around the posts.

A good version reads as real grounds work. Bands follow how a mower would drive, wear appears only where feet go, paint has a date, and each owner's grass has its own height. A bad version has one height and one green everywhere, fresh lines on every field, strips that float over the blades, wear drawn as a neat brown ellipse, a no-mow zone that fades into lawn, or a lawn that visibly drops while the player looks at it.

The player takes no new action in this item. Walking, running, driving and playing on the grass keep their ordinary controls, and no height, wear or mud value here slows the player.

## Behaviour and numbers

Unless a source is named, every number here is chosen, and the reason follows it. Dimensions are metres unless marked, directions are east and south, dates and clock times are Toronto local, and S(u) is the clamped smoothstep 3u² − 2u³ used by `lawn-grass-system`.

### Site records

One reproducible script, `tools/things/campus-and-park-turf/build.mjs`, writes the input for two placement families from the sources above: `sites` for mown lawns and no-mow zones and `fields` for sports fields. Each has `tools/things/campus-and-park-turf/placements/<family>/family.json` and its input rows. `node tools/things/placement-data/cli.mjs build campus-and-park-turf <family>` compiles it to `public/assets/things/campus-and-park-turf/placements/<family>/manifest.json` and cell files on a 256 m grid. A row is repeated in every cell it touches, so join rows by ID.

Every record has a stable ID, city, owner, source link, source date, rings in game metres and an evidence label of `measured`, `published` or `inferred`. The compiler accepts only `observed`, `interpreted` or `inferred` as confidence. Send `measured` as `interpreted` and `published` as `observed`, and keep this item's label in `attributes`. IDs are lowercase words joined by hyphens, at most 60 characters. Two active rows on one anchor and support need a `distinct` decision, and a removed row needs a `retired` one.

Campus records take their outlines from `public/assets/campus.json`. City records use the city's polygon where one exists. Convert UTM coordinates with `project` in `tools/things/placement-data/geometry.mjs`, which returns game centimetres.

When sources disagree about a field, decide each part separately. The newest city record decides existence, class and booking status. The newest image taken between 15 May and 24 November decides whether lines are painted, which lines and where. An image from outside those dates proves nothing about paint.

### Cutting classes

| Class | Cut height | Cut days, at 07:00 | Used for |
| --- | ---: | --- | --- |
| Field A | 32 mm | Monday, Wednesday, Friday | City class A fields, Kitchener service level A1 |
| Field B | 35 mm | Monday, Thursday | City class B, Kitchener B1, all natural university fields |
| Field C | 45 mm | Tuesday | City class C, school fields, Kitchener S2 or blank |
| Campus lawn | 70 mm | One weekday per site | University, Laurier and college lawns |
| Waterloo park lawn | 70 mm | Every 10 days | City of Waterloo park grass |
| Kitchener park grass | 75 mm | Every 25 days | Kitchener park grass, including Victoria Park |

The city's "3 days", "2 days" and "1 day" are read as cutting days per week. A cut every so many days would cut the worst fields most often. Heights are chosen around the `lawn-grass-system` Sport mean of 35 mm and Lawn mean of 80 mm, because no owner publishes a height. The link from Kitchener's service levels to these classes is inferred from their names. The 25 days is the middle of Kitchener's published three to four weeks, rounded up from 24.5. The 10 days is chosen between the campus and Kitchener rates because Waterloo's own column is empty.

A campus lawn's weekday is Monday plus h modulo 5, and a Waterloo park lawn's first cut is 27 April plus h modulo 10 days, where h is the material library's FNV-1a hash of the site ID. A Kitchener park's first cut is 22 May plus h modulo 15 days, giving 22 May to 5 June and matching the published first cycle. All other sites have their first cut on their first cutting day on or after 27 April. The last field, campus and Waterloo cut is on or before 2 November and the last Kitchener park cut is on or before 30 September.

### Height between cuts

Undisturbed height is the cut height plus the growth since that cut. Growth per day is chosen by season because spring growth is fastest.

| Dates | Growth |
| --- | ---: |
| 10 to 30 April | 2 mm per day |
| 1 May to 30 June | 4 mm per day |
| 1 July to 31 August | 2.5 mm per day |
| 1 September to 20 October | 3 mm per day |
| 21 October to 10 November | 1 mm per day |
| Any other date | 0 |

Growth is continuous through the day, counted from the local clock. Before the first cut of the year, growth starts on 10 April from the cut height. After 10 November the standing height falls in a straight line to the cut height by 10 April, as snow and frost flatten it. This removes any jump at the new year.

These rules stay inside the 300 mm limit of `lawn-grass-system`. The tallest Kitchener park grass before a first cut on 5 June is 75 + 21 × 2 + 35 × 4 = 257 mm. Between cuts in May and June it reaches 75 + 25 × 4 = 175 mm. A Kitchener site last cut on 6 September ends near 75 + 44 × 3 + 21 × 1 = 228 mm. A campus lawn peaks at 70 + 7 × 4 = 98 mm, a Waterloo park lawn at 70 + 10 × 4 = 110 mm, field A at 32 + 3 × 4 = 44 mm, field B at 35 + 4 × 4 = 51 mm and field C at 45 + 7 × 4 = 73 mm.

Pass this height to `stageTurf` as the profile height. `lawn-grass-system` then applies its own vigour, drought and blade variation, so do not apply season or drought twice. Use the Sport profile for field classes, Lawn for lawns and Rough for no-mow zones. Colour comes from those profiles.

### When a cut appears

A cut must never pop while someone watches. At a due time, commit the new height only when the site has been outside every contributing view, including reflections and the flight view, for 2 s of update time. If the site stays in view, keep the old height and growth and commit at the first allowed moment. If a landscaping job or a city mower is working there, its swept cut replaces the calendar cut strip by strip and may appear in view, because the mower explains it. A time skip or a load applies all missed cuts before the first image.

### Mowing pattern

Stripes come from alternating lay direction and a small brightness mask. Bands are 1.83 m wide on campus and on all field classes, the width of a common 72 inch deck, and 3.35 m on city park grass, for a wide-area mower. The first two passes follow the site edge and the rest run parallel to the longest straight edge, or to the long axis on a field. Where a tree or a post stands inside a site, one full pass circles it at a 0.6 m offset, as the 2025 image shows by the Columbia fields.

Neighbouring bands differ in linear brightness by plus and minus a contrast c about the unstriped mean. Fresh c is 0.08 for field A, 0.05 for field B, 0.03 for field C, campus lawn and Waterloo park lawn, and 0 for Kitchener park grass and no-mow. It falls in a straight line to 0 at 7 days after the cut. The 10 cm images show bands only weakly. Reverse the sign with the side the camera sees through the lay vector, never with a fixed light and dark texture. Shift the band origin sideways between cuts by the hash of site ID and cut date, modulo the band width, so that bands do not stay in one place.

The ground shader in `src/graphics.ts` already draws fixed bands on every pitch, `.902+.098*smoothstep(.38,.61,fract(p.x*.084))`. They are 11.9 m apart, run north to south and ignore the field, date and view. Switch that term off wherever a site's turf is ready, and keep it elsewhere.

On campus and Waterloo grass, trim around posts and signs to the lawn's own height. On Kitchener park grass leave a ring 0.12 m wide around them that is 60 mm taller than its surroundings, capped at 300 mm, to show grass that a mower deck cannot reach.

### Painted lines

Lines are 0.10 m wide, inside IFAB's 0.12 m limit and close to the 0.094 m the game already uses. The outer edge of a boundary line is the edge of the field. The colour is #eceadd. Paint tints the upper 70 percent of each blade inside a line and the ground between blades. It adds no height and no geometry.

Opacity is 0.90 just after painting and falls in a straight line to 0.45 at the next painting. Fields A are repainted every 7 days, fields B every 14 days and fields C every 28 days, counted from 15 May at 06:00. These intervals are chosen to follow the cutting classes. No paint exists before 15 May. After 24 November stop repainting and multiply opacity by 1 − S(days/28), which gives 1, 0.5 and 0 at 0, 14 and 28 days, so lines are gone by 22 December. On worn ground multiply opacity by 1 − 0.5B, where B is the bare fraction below.

Use the following layouts.

1. A full soccer layout applies when the painted length is at least 60 m and an image or booking record supports lines. Use the boundary, halfway line, 9.15 m centre circle, centre mark, goal areas 5.5 m deep and 18.32 m wide, penalty areas 16.5 m deep and 40.32 m wide, penalty marks at 11 m with 9.15 m arcs outside the area, and 1 m corner arcs. For a length L from 60 to 100 m multiply all of these by L/100, and clamp each area's width to the field width minus 2 m. At 60 m the factor is 0.6 and the circle is 5.49 m. At 100 m and above the factor is 1.
2. A junior layout applies below 60 m. Use the boundary, a halfway line, a build-out line on each side of it at 0.167L and one box at each end that is 0.183L deep and 0.411W wide. For the 44.9 m by 29.9 m Waterloo Park fields these give 7.50, 8.22 and 12.29 m, matching the 7.5, 8.2 and 12.2 m read from the 2025 image. Draw no circle and no painted penalty mark, since neither is visible there.
3. A flag football layout applies to the ground mapped as Playing Field 4. It is a boundary of 85.2 m by 36.4 m with cross lines at 8.4, 25.5, 42.7, 59.9 and 76.6 m from the north end, as measured.
4. Diamonds have two foul lines only, from home plate to the end of the outfield line in the record. The dirt infield and its chalk belong to the diamond's owner. The four Waterloo Park diamonds already have foul lines from `src/park-ballparks.ts` and, from the air, `src/aerial-park.ts`. Leave those alone and paint none there, so no line is doubled.
5. Rugby, cricket and any other sport use only lines seen in a dated image. If no in-season image shows lines, paint none.

When no in-season image covers a Kitchener natural field, a bookable field gets layout 1 or 2 by length and a field that cannot be booked gets no lines. Label both choices `inferred`.

### Measured fields

These are readings from the summer 2025 image, in game metres east and south. Corners run around the boundary.

| Field | Painted corners | Size |
| --- | --- | --- |
| Playing Field 2, full soccer | (−770.14, −491.31), (−827.33, −462.80), (−778.63, −365.29), (−721.25, −393.40) | 109.2 × 63.9 |
| Playing Field 7, full soccer | East goal line (−666.19, −708.28) to (−637.99, −649.94), halfway line (−715.35, −683.37) to (−687.31, −625.02) | 110.4 × 64.8 |
| Playing Field 4, flag football | (−915.52, −546.32), (−882.82, −562.35), (−845.81, −485.51), (−878.52, −469.68) | 85.2 × 36.4 |
| Waterloo Park Field 1, junior | (221.28, 476.37), (262.26, 458.02), (274.40, 485.24), (233.56, 503.74) | 44.9 × 29.9 |
| Waterloo Park Field 2, junior | (237.24, 510.90), (277.93, 492.55), (290.07, 519.77), (249.24, 538.27) | 44.7 × 29.8 |

Playing Field 7 also has a painted line from goal to goal down its long axis in 2025. Paint it. The map's own outline of Playing Field 7 is 120.3 m by 62.0 m, and that of Playing Field 2 is 100.4 m by 67.1 m. Neither matches the paint, so the outline stays as the extent of sports turf and the lines use the measured corners. Where measured paint falls outside the map outline, extend the sports turf to 3 m beyond the paint, stopping at any hard edge. Between August 2023 and summer 2025 the paint on Playing Field 7 moved by about 7 m, so keep the image date with every layout.

The junior corners agree with the frames in `src/park-plan.ts`, whose centres (247.765, 480.829) and (263.506, 515.465) are within 0.15 m of the measured centres (247.875, 480.843) and (263.620, 515.373). Keep those frames.

Soccer Field 3 in Waterloo Park shows two goals 91.9 m apart and no lines in 2025. The city's record of February 2026 divides that ground into two class B fields of 60.5 m by 40.7 m. Remove the painted lines the game has there now, keep the ground as class B turf, and keep both existing goals until their owner moves them.

### Wear

Wear is a bare fraction B from 0 to 1 passed to `stageTurf`. It builds through the season. Let k be 0.35 on 15 May, rise in a straight line to 1 on 31 October, hold until 15 April, then fall in a straight line to 0.35 on 15 May as crews overseed. It changes once a day at 06:00. On 16 July, 62 of 169 days have passed and k is 0.35 + 0.65 × 62/169 = 0.5885.

| Wear class | Halo maximum H | Core soil maximum C | Used for |
| --- | ---: | ---: | --- |
| Kept | 0.35 | 0 | University fields, city class A, Kitchener A1 |
| Used | 0.55 | 1 | City class B, Kitchener B1 |
| Tired | 0.70 | 1 | City class C, school fields, Kitchener S2 or blank |

The classes are set from the 2025 image. Playing Fields 2 and 7 show no bare soil at their goals. All four junior goalmouths and one goalmouth of Soccer Field 3 do.

For a goalmouth, measure a inward from the goal line and b along it from the goal's centre, and let G be the goal's width. Each goal has a factor f of 0.55 + 0.45r with r drawn once from its field ID and end.

- The halo is ρ = √(((a − 1.5)/4)² + (b/(G/2 + 1))²) with weight 1 − S((ρ − 0.4)/0.6). The weight is 1 inside 0.4 and 0 from 1 outward.
- The core is ρ = √(((a − f)/f)² + (b/(0.35Gf))²) with weight 1 − S((ρ − 0.7)/0.3). At f = 1 and G = 5.734 m it is 2 m deep and 4.0 m wide, and at 0.55 it is 1.1 m deep and 2.2 m wide. The image shows junior patches from 1.1 by 2.0 m to 2.0 by 4.0 m.
- B is the larger of H·k·f times the halo weight and min(1, 1.7k)·C times the core weight.

At the lowest k of 0.35 a core is 0.595 bare, so overseeded goals look patchy in May. From about 16 July, where 1.7 × 0.5885 = 1.0004, the core reaches 1.

Store these observed factors instead of a draw: Field 1 east 1.0 and west 0.55, Field 2 east 1.0 and west 0.60, and Soccer Field 3 south-east 0.55. Soccer Field 3 north-west shows no patch, so set its core to 0.

Add these smaller patches, taking the larger B wherever two overlap. Each one's peak is its share times H·k, and its edge fades over its outer 40 percent.

| Patch | Shape | Share |
| --- | --- | ---: |
| Centre mark | Circle of radius 2.5 m | 0.4 |
| Penalty mark | Circle of radius 0.7 m | 0.5 |
| Corner | Quarter circle of radius 1.0 m | 0.3 |
| Assistant referee's run | Strip 0.8 m wide, centred 0.6 m outside each touchline, on opposite halves | 0.35 |
| Team bench | Two strips 10 m by 2 m, 3 m outside one touchline and 5 m either side of halfway | 0.5 |
| Junior centre band | Ellipse covering 0.35L by 0.4W | 0.4 |
| Outfielders | Three circles of radius 1.2 m at left, centre and right field | 0.4 |
| Cricket run-up | Two strips 10 m by 1.5 m beyond the ends of the pitch | 0.5 |

Break every outline with value noise that moves ρ by up to ±0.12 at a 0.6 m wavelength, seeded by field ID, so no patch reads as a drawn ellipse. Where B is above 0.5, blend the ground between blades toward the library's soil finish by S((B − 0.5)/0.4), which gives 0, 0.5 and 1 at 0.5, 0.7 and 0.9. Dry soil has a midtone of #a58e72, chosen to match the pinkish tan in the image. Wetness, puddles and snow come from the shared weather layer.

Village Green keeps the outline of an old ball diamond as a site patch. It is an ellipse of 25 m by 21 m centred at (−471.76, −90.81), with B of 0.45 all year and no core, because the 2025 image shows thin tan grass there and not clean soil.

### Irrigation

Supply an irrigation layer for city class A fields, for Kitchener fields whose record says irrigated and for the natural university fields, because the university says it irrigates turf. It is 10 mm at 05:00 every Monday and Thursday from 1 June to 15 September. Four waterings fall in any 14 days, so the 336 hour total in `lawn-grass-system` is at least 40 mm, above the 20 mm at which its drought value is 0. The amount is chosen for that result. Every other lawn and field depends on rain and browns in a dry spell.

### No-mow zones

A no-mow zone uses the Rough profile at 128 blades per m². Its height is 80 mm on 10 April, grows 2.5 mm per day to 260 mm on 21 June and holds there until 10 November. That is 180/2.5 = 72 days. It then falls in a straight line to 80 mm by 10 April. The blade variation of 0.85 to 1.15 gives 221 to 299 mm, just inside the 300 mm limit. Some real stands grow well above that. `naturalized-meadows` adds the tall stems and flowers, and this item supplies the outline.

The edge between mown and tall grass is a clean cut. Height changes within 0.10 m, the width of a mower's ragged edge, and there is no colour or height gradient beyond that. The first mown band follows the edge. The line itself has lateral noise of up to ±0.15 m at a 3 m wavelength so it reads as driven by hand.

Decide that ground is no-mow in this order:

1. A published outline, such as Kitchener's 72 meadow polygons.
2. A dated summer image where the ground has a coarse, clumped texture, no mowing bands and a visible step at its edge. Trace it at 1:500 or closer.
3. The owner's written policy together with a map outline beside water, labelled `inferred`.

Never turn a lawn into no-mow from a policy alone. A policy without a place goes in the survey list.

## States and edge cases

**One owner for each point.** A point of ground can fall inside several outlines. Use this order: hard surface or planting exclusion, a field owned by another item, sports field, no-mow zone, named lawn, then general park grass. Clip the lower record by the higher one. A field wins over no-mow because a painted field is known to be cut. Report any overlap above 25 m² between a field and a no-mow zone in the survey list instead of hiding it.

**Overlapping fields.** Where a junior field lies across a full-size field, only layouts seen together in one image are painted together. Otherwise paint the layout with the newer image. Wear from both fields still applies, taking the larger B.

**Trees, posts and buildings.** Existing exclusions remove turf under trunks, beds, paths and buildings. Lines are also cut there. A line never crosses onto a path, a dirt infield or another support level.

**Uneven ground.** Lines and stripes are laid out in the horizontal plane and follow the ground height. They add no surface of their own.

**Contact.** Paint, wear, stripes and tall grass have no collision body. A person, a ball or a car passes over them as it does today. Goals keep the collision they have now. Pressed grass, footprints and tyre tracks come from `lawn-grass-system` on every class here, including no-mow.

**Time.** Height, paint, wear and stripes are functions of the date, the record and the saved cut overrides. Read the date from `ctx.clock.current()`, which also follows the time menu and test pins. Game-clock `now()` does not. A time skip evaluates them once at the arrival time and does not replay missed days. Moving time backwards for a preview evaluates them the same way and saves nothing. At a daylight saving change use the local clock time, so a 07:00 cut still happens once.

**Rain and snow.** Rain does not delay a cut in this version. Snow covers blades, paint and wear through the shared weather layer. Do not cut while snow cover is above 0.08. Commit the missed cut once it falls below that. Paint is also hidden by snow and is never drawn on top of it.

**Saved state.** Save only cut overrides, each holding a site ID, swept polygon, time and height. Declare `version` and `accepts`, return `save` from `setup` and call `ctx.checkpoint()` after each accepted cut. Merge overlapping sweeps that have the same time and height. Each one expires at the site's next calendar cut, judged by game-clock `now()` and never by a previewed time. Keep at most 256, chosen to hold a long working day, and drop the oldest first. A saved override whose site no longer exists is ignored and removed on the next save. Nothing else is stored.

**Partial failure.** Turf commits per site as one transaction. An error that escapes any `setup` stops every feature, so load the records inside a caught task and never let the failure leave `setup`. An error that escapes `update` releases this item and everything that depends on it. If the records fail to load, `lawn-grass-system` shows its default Lawn, Sport and Rough profiles, and Waterloo Park keeps the painted geometry it has today. If one record is invalid, reject that record, name it in the log and load the rest. If a wear mask fails, the field appears with lines and stripes and no wear, and one retry follows after 2 s. Never show a half-painted field.

**Restart and late results.** Every request carries the site's revision and a cancel signal. A wear mask that finishes after its field was unloaded or replaced is discarded and its memory freed. The feature host can only start or stop the whole session, so this item needs its own internal stop and start. Stopping it twice is safe. Starting it again gives the same image for the same date and saves. After a lost graphics context, rebuild the masks from the records.

**Streaming.** Stage a site's layers with its ground tile, before the tile is shown, so a line or a goalmouth never appears late. A field that crosses a tile edge uses one frame for its whole layout, so its lines and bands join exactly.

## Interfaces

Code and tests go in `src/things/campus-and-park-turf/`, the builder, family files and check tool in `tools/things/campus-and-park-turf/` and the two compiled families in `public/assets/things/campus-and-park-turf/placements/`. The entry is one `thing.ts` with `setup(ctx)`, using `ctx.signal` and `ctx.onCleanup`.

### What this item uses

- `lawn-grass-system` draws all grass. Neither it nor `vegetation-placement-rules` is built, so there is no `stageTurf`, `grassReady` or `walk.grassQA` today. Pitches are now flat shader ground with no blades, because `lawnAt` in `src/grass.ts` accepts only surface code 1. Its milestone 2 covers Field 7 contacts and its milestone 3 covers all turf and the flight view, so every milestone here needs its milestone 3. Send each site through `stageTurf(owner, revision, patches)` with profile, height, lay vector, stripe mask, marking, wear, tint, irrigation and evidence. Its contract names a marking layer without giving the payload, so send `{frame, primitives, colour, opacity, topFraction}`, where each primitive is a segment, an arc, a disc or a rectangle outline in field coordinates with a width. If the installed version cannot accept primitives, keep the current stripe geometry in Waterloo Park, leave other fields unpainted, report the missing hook and do not pass milestone 1.
- `campus-building-registry` gives place IDs for named outdoor areas through `lookup`, which is asynchronous, and entrances through `entrances`, which answers `unavailable` until its data has loaded. Use those IDs as site IDs where they exist. Where a lawn has no place ID, use the city, source layer and source record ID. Never use a row number in `campus.json` as an ID.
- `ground-surfaces` gives `groundAt`, `groundRegion` and `groundReady`. This item changes no ground shape.
- `placement-data` gives `register`, and asynchronous `query` and `coverage`. Release the handle `query` returns. Register one family for lawns and no-mow zones and one for fields, so tiles outside today's map bind when they arrive.
- `vegetation-placement-rules` gives planted exclusions. `material-library` is to give the soil finish. No finish with soil or earth in its name was found there, so register one first. The seasonal calendar and weather come from their own owners through `lawn-grass-system`.

### What this item offers

- `siteAt(x, z)` returns the site ID, owner, class, height, last cut, next cut and whether it is no-mow, or nothing off managed turf.
- `fields(rect)` and `field(id)` return the frame, painted layout, line list, goal positions, class, bare fraction sampler, booking status, paint opacity and evidence.
- `openLawns(rect, minWidth)` returns clear lawn polygons at least that wide, with trees, paths, fields and no-mow removed.
- `noMow(rect)` returns tall-grass outlines.
- `cut(siteId, polygon, height, time)` records a swept cut. It rejects a height above the present one, a polygon outside the site and a repeated sweep.
- `registerSite(owner, record)` lets another item add a mown site with one of the classes above. It throws on an unknown class or a repeated ID, and returns a function that removes the site.
- `turfChanged`, `turfReady` and `turfFailed` report site IDs, bounds, revision and reason. They are sent after a commit finishes. A listener that throws is logged and skipped, and cannot undo or delay the commit.

### Items that build on this one

| Item | What it takes |
| --- | --- |
| `sport-soccer`, `sport-ultimate-frisbee`, `ball-and-court-sports-actions` | `field(id)` for frame, lines and goals |
| `job-sports-referee`, `sport-rec-leagues`, `comp-rec-league-playoffs`, `sport-watch-kids-games` | `fields(rect)`, booking status and line list |
| `event-canada-day`, `park-recreation-actions` | `openLawns` |
| `canada-geese` | Height, class and nearby no-mow outlines |
| `job-landscaping` | `siteAt`, `cut` and `turfChanged` |
| `cemetery-trees-and-grounds` | `registerSite` |
| `naturalized-meadows` | `noMow`. It may claim an outline, after which this item removes its own tall turf there in the same step |
| `worn-grass-and-desire-lines` | The site's bare fraction. The larger of the two values wins |

None of these is built yet, so today each method has no caller.

### Existing code this changes

- `src/park-sports.ts` builds goals and stripe geometry together in `football`. Keep `goal`, nets, posts and benches. All of a field's `mark` stripes and penalty quads are drawn by one `site.add` call into a 56 m cell mesh that it shares with other objects, so they cannot be hidden on their own. Change that one call to `site.addOwned`, which returns a remover. Call the remover once `turfReady` names the site, and add the drawing again if this item stops. The remover also drops the whole cell mesh, goals included, so rebuild the cell before the next image is drawn. Goals, nets, their collision and the bleachers use other calls and stay.
- `src/graphics.ts` stops its fixed pitch bands where a site is ready, as described under Mowing pattern.
- `src/park-plan.ts` keeps `soccer`, `court`, `penaltyMark` and `diamonds` as they are. `src/park-games.ts` and `src/aerial-park.ts` read several of them and `src/park-ballparks.ts` reads `diamonds`. `src/park-club-plan.ts` reads only `court`, `seagram`, `seagramRing` and `servery`. The penalty spot remains a place to kick from even though none is painted on the junior fields.
- `src/aerial-park.ts` draws soccer lines 0.22 m wide with its own box size in `paintPark`, called from `src/aerial.ts`. One loop draws `[...soccer,basketball]`. Take only `soccer` out of it, keep `basketball`, and stroke this item's layouts, opacity, wear and date on the same canvas. Until milestone 5 the old soccer lines stay there and the playing fields show none. Area colours come from the `paintPlans` table, with #728d50 for grass (code 1) and #77915b for pitches (code 7). Replace them for managed turf with the same profile means as the ground view.
- `src/grass.ts` belongs to `lawn-grass-system` and is not edited.
- Keep `ground.surface` at 7 on pitches, because the footsteps in `src/sound.ts` and several tests read it. Keep `tests/park.test.mjs` and `tests/aerial-park.test.mjs` passing, including the junior frame error below 0.3 from `tools/park-audit.mjs`, the six football kicks and the solid goalposts. Also run the sound, park-cricket, park-clubs, aerial-trees, creek-deck, dog-walk, park-dogs, park-lights, park-stadium, playing, sun-moon-ephemeris and west-icefield tests. Change an assertion only if it counts the retired stripe meshes, and replace it with one that counts painted lines.

## Coverage

This item covers natural turf on campuses, in municipal parks and on natural sports fields in both cities. Existence is never random. Each site exists because a record or an image shows it.

**University of Waterloo and other campuses.** `public/assets/campus.json` holds 288 grass records with ring areas adding to 1,677,489 m², counted before removing overlaps and including private yards. Take the ones on university, Laurier and Conestoga land. Named lawns include Village Green at 19,137 m², the Science Quad, Mathematics 3 Green, B.C. Matthews Green, Graduate House Green, Veterans' Green and the Laurier quad. The north campus and the Columbia fields are the large unnamed areas around Playing Fields 1 to 7 and Columbia Lake.

**City of Waterloo.** Of 154 facility records, 102 have sports mowing. The two RIM Park fields with artificial-field IDs are left out, by inference from those IDs, which leaves 100. General park grass uses the 254 park polygons with every exclusion removed. Waterloo Park's main area is 523,296 m² before trees, paths and buildings are taken out.

**City of Kitchener.** Of 119 soccer polygons, 110 are grass, 4 have no material and 5 are artificial. Cover the 114 that are grass or blank and label the 4 inferred. Of 95 diamonds cover the outfields of all, and give the 3 closed ones no foul lines. General grass uses the 541 park polygons. The six named parks are McLennan, Kiwanis, Budd, Lions, RBJ Schlegel and Victoria Park. No-mow uses the 72 meadow polygons. The 7 rows typed "Parkland" are mown and are not no-mow.

**The map today.** The six named Kitchener parks lie outside the present map. Nothing today can show them, so milestone 6 supplies a detached test page with level ground. Their records are built and checked there, then bind to real ground when a tile covering them loads. Report the number of records bound and the number waiting, and never count a waiting record as covered.

**Campus no-mow.** The first zones are the fringe of Columbia Lake, its island, the rough ground north of the playing fields and the meadow beside Laurel Creek in Waterloo Park. Map records 191, 625, 631, 641, 643 and 716 are the candidates. Each has at least one point read as tall grass in the 2025 image. Trace their edges from the image, because the map outline of the Waterloo Park meadow differs from the real mown edge by a few metres.

**Survey list.** The builder writes a list to its log, and never into the game, of places it cannot settle. It starts with Sunview Park and Hemlock Park, where a meadow mix is reported with no outline, the McLennan hill, which had long grass in 2019, map records 836 and 1003 to 1010, whose size or sport is uncertain, map record 214, an unnamed soccer pitch of 2,753 m² beside Village Green at about (−419, −139), and each Kitchener field whose lines are inferred. Until a survey settles them, Sunview, Hemlock and the hill stay mown.

## Art direction

Blade shape, blade colour, wind and the ground beneath come from `lawn-grass-system` and the material library. This item adds no blade model and no grass texture.

A field should look like one piece of turf that has been worked on. Paint is matte and slightly translucent, and bends and breaks with the blades close up. Bare soil is rougher than the grass around it, has short broken tufts at its rim and carries the last traces of the goal line. The best single comparison is Waterloo Park Field 1, where paint, soil, lawn and tall meadow sit within 40 m. Compare it with the summer 2025 image from above.

**Lines.** Evaluate each line as a formula in field coordinates, not as a texture, because a 0.10 m line would need texels far finer than a field can afford. Folding the field about its two axes leaves at most 12 primitives for a full soccer layout, 5 for a junior one and 6 for flag football. Allow 24 for a layout traced from an image. Filter each edge by the pixel's footprint on the ground, so a line that is thinner than a pixel gets fainter and never breaks into dashes. Blades sample the same formula at their root, so paint on the blades and on the ground always coincides. The fitted rectangle may differ from a measured corner by at most 0.25 m.

**Wear.** Each field has one mask with two 8-bit channels, halo and core weight, at 0.25 m per texel. The daily season value k is applied when drawing, so the mask is never rebuilt as the season moves. The largest mask is 640 by 384 texels and covers 160 by 96 m, enough for the 138.4 m Playing Field 1. Build it in a worker from the record. Nothing is downloaded for it.

**Memory.** A largest mask with its smaller levels takes 640 × 384 × 2 × 4/3 = 655,360 bytes. A mask without its finest level takes a quarter of that, 163,840 bytes. Keep at most 12 complete masks and 24 reduced ones, which is 7,864,320 + 3,932,160 = 11,796,480 bytes, or 11.8 MB. Drop the finest level only when no view's sampler requests it. Without anisotropic filtering, on a 540 row view with a 56° field, that cannot happen nearer than about 254 m, where one pixel covers 0.5 m. The two compiled families together should stay below 2.5 MB compressed. That limit is chosen and has not been measured, so build the Waterloo rows first and report their size.

**Draw cost.** This item adds no triangles and no draw calls. In a frozen view it may add at most 1.0 ms to the median and 2.0 ms to the 95th percentile compared with the same view with this item off. These limits are chosen at half of the allowance `lawn-grass-system` takes for itself. Neither item has been timed, so record a baseline with `lawn-grass-system` alone before adding anything. Bands, lines and wear are evaluated only inside a site's bounds.

**Flight view.** From above, bands are faint, lines fade out as they shrink below a pixel, and goalmouths and no-mow zones remain readable as tan and darker olive areas. The overview is a canvas of at most 5 pixels per metre, so a 0.10 m line covers at most half a texel. Stroke it 0.10 m wide at its opacity and let the canvas thin it. `flightBlend` keeps the on-foot ground up to 160 m and finishes the change to the overview between 180 and 315 m, depending on the screen's shape. The two must agree on every edge to within one canvas texel plus one screen pixel.

**Sound.** This item makes no sound. Footsteps use the surface codes as they do now, and mower sound belongs to the mower's owner.

## Milestones

```json
[
  {
    "title": "Paint the real lines on Playing Fields 2, 7 and 4",
    "goal": "Build the field records, layouts and analytic paint, send them through stageTurf, fade them by date and add the check tool with its test controls."
  },
  {
    "title": "Mow the north campus on its own calendar",
    "goal": "Add site records, cutting classes, growth, unseen cut commits, lay direction, bands, tree loops and saved cut overrides for the north campus lawns and fields."
  },
  {
    "title": "Wear the goalmouths of the Waterloo Park fields",
    "goal": "Add seasonal wear masks with halos, bare cores and smaller patches, and replace the old stripe geometry on the Waterloo Park fields."
  },
  {
    "title": "Let the no-mow zones grow beside mown grass",
    "goal": "Trace the Columbia Lake and Waterloo Park tall grass, cut a clean edge against the lawn and hand an outline over to another owner without a gap."
  },
  {
    "title": "Finish Waterloo's lawns and fields on foot and from the air",
    "goal": "Bind every campus and City of Waterloo record in the map, make the flight view use the same lines and wear, and serve the lawn and field queries."
  },
  {
    "title": "Add Kitchener's sports parks and Victoria Park",
    "goal": "Build all Kitchener park, field, diamond and meadow records, bind each one as its tile loads and audit the coverage of both cities."
  }
]
```

## Acceptance checks

### Setup for every check

Milestone 1 supplies `node tools/things/campus-and-park-turf/check.mjs --case N --out DIR`. None of these checks can run today, because they need milestone 3 of `lawn-grass-system` and its `walk.grassQA`. The tool runs on Ralph. The harness's `run.mjs` takes no page scripts and stops on a reload, so `check.mjs` opens its own page and uses the exported `prime`, `settle`, `boundary` and `draw`. The page must be on localhost with `?qa`. It adds `walk.turfQA` with these controls, which production code must not need.

- `sample(x, z)` returns site, class, height, line opacity before wear, final opacity, bare fraction, blades per m², band sign, contrast and soil blend.
- `date(iso)` moves the calendar by calling the existing `walk.clockQA.pin(epochMs, sky)`. A pinned clock stands still, so a check that lets time pass must pin again in steps. `phase(siteId, n)` forces a site's hash remainder, `factor(fieldId, end, f)` forces a goal factor and `noise(on)` turns outline and edge noise on or off.
- `cut`, `fail(stage)`, `delay(stage, seconds)`, `stop`, `start`, `records` and `counters` drive the fault and coverage checks.

Milestone 1 delivers the paint fields of `sample`, with `date`, `fail`, `delay`, `stop`, `start` and `counters`. Milestone 2 adds height, bands, `phase` and `cut`. Milestone 3 adds bare fraction, `factor` and the wear use of `noise`. Milestone 4 adds no-mow and its edge noise. Milestone 5 adds `records`.

Use an empty Chrome headless context with Metal, 960 by 540 pixels at scale 1, seed 17, 16 July 2026 at noon Toronto (16:00 UTC), Clear, wind [5, 0], snow 0, 20 mm of recent water and no saved cuts. That day is a Thursday. In case fields this is `when` "2026-07-16T12:00:00-04:00", `seed` 17, `sky` "Clear" and the fixtures `environment-state` {global: {wind: [5, 0], snowDepthM: 0}} and `seasonal-phenology` {march: 0, september: 0, liquidMm: 20}. Winter is "2026-01-16T12:00:00-05:00", Snow, with `snowDepthM` 0.05, which `src/atmosphere.ts` turns into snow cover 1. Freeze residents and traffic, wait for `turfReady` and `grassReady`, and leave the controls alone. Wide cameras use a 56° vertical field. Positions are east and south in game metres, with height from `groundAt`. Aim is yaw and downward pitch in radians, where yaw 0 looks north. Numbers must match within 0.5 mm of height, 0.002 of any fraction and 0.5 blades per m², unless a check says otherwise.

| Name | Player stands at | Aim | Wide camera |
| --- | --- | --- | --- |
| Field 2 goal | (−793.82, −467.21) | (0.463, 0.42) | (−774.34, −378.2), 60 m up, aim (0, 0.876) |
| Park goal | (260.85, 474.98) | (−1.150, 0.42) | (255.7, 543), 45 m up, aim (0, 0.785) |
| Meadow edge | (240.81, 459.33) | (−0.191, 0.42) | Same as Park goal |
| Village | (−450, −105) | (−0.626, 0.42) | (−455, −50), 50 m up, aim (0, 0.785) |

The wide pitch at Field 2 is atan(60/50) = 0.876, which centres the view 50 m north of the camera. The Village yaw is −atan(9.26/12.80) = −0.626, toward (−440.74, −117.80). That is only an aim point, where the 2025 image shows a portable goal that the game does not have. The positions were checked against `campus.json` for the map edge, buildings, water and trees. Ground height and what each view shows still need the running game.

### Checks

1. **Milestone 1, lines where they are.** At Field 2 goal, capture the player and wide views. The player view shows the goal line, made of painted blades close by. There is no goal or net on it until `north-campus-playing-fields` adds one. The wide view shows a full soccer layout. With wear off, `sample(−792.23, −419.27)`, on the halfway line 20 m from the centre, gives opacity 0.90 − 0.45 × 6.25/14 = 0.699, because 62.25 days since the first painting is 4 repaints and 6.25 days. `sample(−792.10, −419.00)`, 0.30 m away along the field, gives 0. The fitted rectangle is 109.2 by 63.9 m, and every measured corner in the table lies within 0.25 m of its corner. In a copy of the wide view 20 m up over the penalty area, the line edges are straight to within one pixel.

2. **Milestone 1, other layouts and dates.** Repeat the wide view over Playing Field 7 from (−701.33, −604.2) and over Playing Field 4 from (−880.7, −466), both 60 m up with aim (0, 0.876). Field 7 has its long axis line. Field 4 has a flag football grid with five cross lines and no soccer lines. At the same halfway line sample, 14 May gives 0. At 06:00 on 8 December the age is past one interval, so the opacity is 0.45 × (1 − S(14/28)) = 0.225 before snow. On 22 December it is 0. The Winter view shows no paint above the snow.

3. **Milestone 1, failure and restart.** Fail the record load. The default grass and today's Waterloo Park stripes remain, `turfFailed` fires once, `walk.things.ready` is still true, other features keep running and the player can still walk. Restore and start again. Delay one commit by 3 s, stop the item after 1 s and let the late result arrive. It must be discarded with no change in the image. Stop twice, start once and compare with the first image. All pixels match, and `counters` shows one live copy of each site and no leftover listeners.

4. **Milestone 2, heights.** At noon on 16 July, Playing Field 2 was cut 5 hours earlier, so its height is 35 + 2.5 × 5/24 = 35.52 mm. Detached samples give field A, cut on Wednesday, 32 + 2.5 × 29/24 = 35.02 mm and field C, cut on Tuesday, 45 + 2.5 × 53/24 = 50.52 mm. A campus lawn forced to Monday gives 70 + 2.5 × 77/24 = 78.02 mm. Waterloo Park forced to phase 0 is cut every 10 days from 27 April. The 80th day is 16 July, so it gives 70 + 2.5 × 5/24 = 70.52 mm. On 10 April every class equals its cut height, and heights at 23:59 on 31 December and 00:01 on 1 January differ by less than 0.1 mm.

5. **Milestone 2, no visible cut.** Stand at Field 2 goal with the independent wide camera off. Set 06:59:30 on 16 July, when the height is close to 35 + 2.5 × 3 = 42.5 mm. Look at the field and pin the clock forward one second at a time to 07:01:00, with a 1 s update after each. The height stays at 42.5 mm. Turn away until no view contains any of the field. The cut commits after 2 s of updates, giving 35.0 mm. Then submit a swept cut over a visible strip 1.83 m wide. Only the strip changes. Wait for the checkpoint, then reload in the same browser context with `when` at "2026-07-16T07:02:00-04:00" and find the same strip. Preview 20 July at 07:01 and return, and the saved strip is still there. Reload with `when` at "2026-07-20T07:01:00-04:00", just after the Monday cut, and it is gone. A repeated sweep and a sweep outside the site are both rejected.

6. **Milestone 2, bands.** From the Field 2 wide camera the bands run the length of the field at 1.83 m spacing, measured across ten bands as 18.3 ± 0.2 m. Contrast in `sample` is 0.05 × (1 − (5/24)/7) = 0.0485. Repeat from the opposite side, at (−774.34, −478.2) with aim (3.142, 0.876). The band that was lighter is now darker. None of the shader's old 11.9 m bands remains on the field. The normal view north of Columbia Lake at (−1005, −653), aim (0, 0.42), shows a mown lawn with weaker bands. From the same point with aim (1.986, 0.2), a clean loop goes round the trees near (−1019.3, −646.7), as in the 2025 image. No band crosses a path or trunk.

7. **Milestone 3, bare goalmouths.** At Park goal the player looks at a scoop of bare soil in front of the net, and the goal line fades across it. With noise off, `sample(267.42, 472.04)`, 1 m in from the middle of the goal line, has a core of min(1, 1.7 × 0.5885) = 1, so 0 blades per m². Playing Field 2, sampled 1 m in from the middle of its north goal line at (−798.29, −476.16) with f forced to 1, has B = 0.35 × 0.5885 = 0.206, so 192 × (1 − 0.206) = 152.5 blades per m² and no soil. The goal line beside it is dimmed by the factor 1 − 0.5 × 0.206 = 0.897. With noise on, no outline is a smooth ellipse.

8. **Milestone 3, seasons and old paint.** At the Park goal sample with noise off, 15 May gives 1.7 × 0.35 = 0.595 bare, and 31 October gives 1. The wide view shows junior lines on Fields 1 and 2, wear at all four goals and no lines on Soccer Field 3. Its two goals still stand and still block a ball. No stripe geometry from `park-sports.ts` is drawn, every goal and net is drawn in the first image after the stripes go, and the four diamonds keep one set of foul lines. Run `tests/park.test.mjs` and the other tests named in Interfaces. The six football kicks and the junior frame error below 0.3 must still pass. Fail a wear mask once. The field appears without wear, then gains it after the 2 s retry.

9. **Milestone 4, the tall edge.** At Meadow edge the player sees mown grass, one clean curved line and tall grass behind it. With noise off, `sample(254.26, 444.51)`, 0.5 m north of the traced edge, is no-mow with a site height of 260 mm and 128 blades per m². `sample(254.68, 445.42)`, 0.5 m south, is Waterloo Park lawn at 70.52 mm in phase 0. Samples every 0.02 m between them change height only within a 0.10 m width. With noise on, the edge moves by no more than 0.15 m. On 21 June the height is 80 + 2.5 × 72 = 260 mm, and on 16 May, 36 days after 10 April, it is 80 + 2.5 × 36 = 170 mm.

10. **Milestone 4, lake edge and handover.** Samples at (−1142.25, −619.96), (−927.81, −493.76) and (−1006.02, −369.12) are no-mow, and (−1005, −653) is mown. Walk from the lawn into the Waterloo Park meadow and back. Nothing blocks or slows the player, and pressed grass appears on both sides. Let a test owner claim that meadow. This item's tall turf leaves in the same step, with no bare or doubled ground in any frame. Release it and the first image returns.

11. **Milestone 5, Waterloo is complete.** At Village the player sees open lawn and no lines. `sample(−471.76, −90.81)` gives B = 0.45. The audit lists every campus grass and pitch record and every City of Waterloo field as bound, waiting, excluded with a reason or on the survey list. The counts add up to 288, 85 and 154 records. No artificial field has a natural turf site. `openLawns` around Village Green returns only points that `siteAt` calls lawn, and `fields` returns Playing Fields 2, 4 and 7 near the Columbia fields. Start a map trip from the Field 2 player view, the only way to rise to the flight view. Lines, goalmouth tone and tall edges stay in the same place to within one overview texel plus one screen pixel. None of the old 0.22 m soccer lines is drawn, and the basketball lines still are.

12. **Milestone 6, Kitchener.** Use the detached test page that this milestone supplies. It has level ground and its own camera, because harness poses reject points outside today's map. Build Budd Park Field 1, whose record corners are (7116.13, 7721.24), (7184.94, 7704.79), (7222.57, 7816.24) and (7153.71, 7839.58). Stand at its centre, (7169.34, 7770.51), aim (0, 0.42), and use a wide camera 60 m up and 50 m south with aim (0, 0.876). The painted rectangle lies wholly inside the record and is labelled `inferred`. Do the same on a lawn in Victoria Park. With its first cut forced to 22 May, cuts fall on 16 June and 11 July, so its height is 75 + 2.5 × 125/24 = 88.02 mm and it has no bands. A post there has a ring 0.12 m wide and 60 mm taller. The audit reports 114 natural soccer fields, 95 diamonds, 541 parks and 72 meadows, with the 7 "Parkland" rows mown. Load one test tile that covers a Kitchener record, supplied by the page because no Kitchener tile exists yet. That record moves from waiting to bound, and the sums do not change. Milestone 6 finishes when every record on loaded ground is bound and every other record is listed as waiting.

13. **Every milestone, full against reduced detail.** Run at milestone 1, milestone 2, milestone 3, milestone 4, milestone 5 and milestone 6, on every pose available by then. Render each frozen view twice, once with automatic detail and once with full detail forced for blades and wear masks. Coverage masks must be identical, and no pixel may differ by more than 1/255 in any sRGB channel. Repeat along a 2 s camera move from the player view to the wide view, 121 frames. The change in difference between neighbouring frames must also stay within 1/255. The change to the flight view swaps a mesh for a canvas and cannot meet 1/255, so at milestone 5 check it by the edge rule in check 11.

14. **Every milestone, cost.** Run as in check 13, on the player and wide views available at milestone 1, 2, 3, 4, 5 and 6. Draw 5 frames to warm up, then time 30 frames, each from just before `walk.render` to the end of a one-pixel `gl.readPixels` at (480, 270). `prime` replaces `performance.now`, so time with `Performance.prototype.now.bind(performance)`, as `tools/things/ambient-light-and-occlusion/budget.mjs` does. Sort them and take samples 15 and 29. Compare with the same view with this item stopped. The increase is at most 1.0 ms at the median and 2.0 ms at the 95th percentile. Draw calls and triangles do not rise. From milestone 3, at most 12 complete and 24 reduced masks are held, or 11,796,480 bytes. After stopping, all of it is freed. The frozen `walk.info().ms` cannot be used for this.

## Out of scope

- Blade geometry, wind, footprints and turf colour belong to `lawn-grass-system`.
- Goals, nets, backstops, benches, dugouts, infields and chalk belong to `park-sports-fixtures`, `waterloo-park-sports-fields`, `north-campus-playing-fields` and `kitchener-sports-fields`.
- Artificial turf, including Warrior Field and the stadium, belongs to `warrior-field` and its neighbours. Floodlights belong to `sports-field-floodlights`.
- Tall species, flowers and seed heads belong to `naturalized-meadows`. Shortcut paths belong to `worn-grass-and-desire-lines`.
- Home lawns, road verges, golf courses and empty lots belong to `residential-lawns`, `boulevards-and-verges`, `golf-course-turf` and `vacant-lots-and-fields`.
- Mowers, crews, clippings, tools and pay belong to `job-landscaping`. This item only reacts to a cut.
- Rules, teams, referees, bookings and scores belong to the sport items. Beds and monuments in Victoria Park belong to `victoria-park-kitchener`.
- Rain delays, field closures and frost damage are left out of this version.
