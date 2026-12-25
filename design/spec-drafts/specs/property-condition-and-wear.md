# How well each property is kept

## Summary

Every property in Waterloo and Kitchener has an upkeep level from 0 to 100, worked out from who owns it, who lives there, how long it has stood empty and when each part of it was last renewed. The level drives eight visible things: exterior paint, roof wear, roof moss, eavestroughs, driveways, lawns, windows and recent renovations. Each part ages by date, so a house left alone looks a little worse every month, and a house that gets a new roof keeps that new roof through travel, sleep and reload. Real building permits from both cities date the houses they describe, and seeded histories labelled as inferred fill in the rest. This item stores and calculates the condition. The facade, roof, driveway, lawn and window items draw it.

## References

- [City of Kitchener Building Permits](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Building_Permits/FeatureServer/0), data edited 14 December 2026, queried 23 December 2026. It holds 77,013 permits from 4 January 1999 to 11 December 2026, with address, point, type, work type, description, issue date and often a final date. Take construction and re-roofing dates from it. Never copy its `OWNERS`, `APPLICANT`, `CONTRACTOR` or `CONTRACTOR_CONTACT` fields, which can name real people.
- [City of Waterloo Building Permits](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/City_of_Waterloo_Building_Permits/FeatureServer/0), data edited 23 December 2026, queried the same day. It holds 33,717 permits issued from 24 October 1997 to 23 December 2026 with the same kind of fields but no completion date. Its work type "New" also covers decks and sheds, so the description decides what was built.
- [Statistics Canada 2021 Census Profile](https://www12.statcan.gc.ca/census-recensement/2021/dp-pd/prof/index.cfm?Lang=E), read through the agency's [data service](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530013.1.1437.1) on 23 December 2026 with labels from its own code list. Kitchener has 99,815 occupied private dwellings, of which 4,720 need major repairs, or 4,720 / 99,815 = 4.73 percent. Waterloo has 47,040, of which 1,735 need major repairs, or 3.69 percent. Use these as the target for how rare a badly kept house is.
- The same profile gives dwellings by construction period. Use them only in the audit, to show which periods the permits can date.
- [InterNACHI's Standard Estimated Life Expectancy Chart for Homes](https://www.nachi.org/life-expectancy.htm), modified 8 January 2025. Exterior paint lasts 7 to 10 years, three-tab asphalt shingles 20, architectural shingles 30, aluminium gutters 20 to 40 or more, an asphalt driveway 15 to 20, concrete walks 40 to 50, wood windows 30 or more and vinyl windows 20 to 40. Take the part lives from it.
- [City of Waterloo Property Standards Bylaw 2011-122](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/property-standards-bylaw/), passed 7 November 2011, checked 23 December 2026. Painted surfaces must be renewed when damaged, metal eavestroughs kept free from rust and windows kept free of broken glass. Heritage buildings vacant for 90 days or more must be boarded from the outside. Take the 90 day boarding delay from it.
- [City of Waterloo Lot Maintenance Bylaw 2011-123](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/lot-maintenance-bylaw/), amended 4 December 2023, checked 23 December 2026. Vegetation must not exceed 20 centimetres. The bylaw sets no standard notice period.
- [City of Kitchener property standards](https://www.kitchener.ca/building-and-renovating/your-home-and-property/property-standards/), undated, checked 23 December 2026. Exterior walls and roofs must be free of leaks and painted, treated or waterproofed. The search summary of a [council document of 25 May 2022](https://pub-kitchener.escribemeetings.com/filestream.ashx?DocumentId=18140), which could not be opened, gives a 20 centimetre limit for turf grass.
- [Universal Roofs on moss](https://universalroofs.ca/shingle-solutions/what-causes-moss-to-grow-on-shingles/), undated, checked 23 December 2026. Moss needs moisture, shade and rough granules, favours north slopes and takes one to three seasons to show. A search summary of similar trade pages puts a neglected north slope at 30 percent cover after 3 to 5 years.
- [Almanac guide to Kentucky bluegrass](https://www.almanac.com/plant/kentucky-bluegrass), checked 23 December 2026 through its search summary, gives a mowing height of about 2 to 3 inches, or 5 to 7.6 cm, and an uncut height of 1 to 2 feet.
- The dependency specs are [building-occupancy-registry](building-occupancy-registry.md), [facade-material-palettes](facade-material-palettes.md) and [residential-lot-layout](residential-lot-layout.md). The presenting specs are [roof-kit](roof-kit.md), [residential-driveways](residential-driveways.md), [lawn-grass-system](lawn-grass-system.md) and [residential-window-family](residential-window-family.md).

## Player experience

Walking down a street, I can tell the houses apart by how they are kept. Most look lived in: slight fading on the trim, a hairline crack in the drive. One has a crisp new coat and dark, even shingles. A few doors down, the paint has flaked along the sills, moss sits on the north slope, one stretch of eavestrough dips in the middle and the lawn is up to my shins. If I ask why, the game has an answer: that house is rented, its landlord does as little as possible on all four of his properties, and the roof is 26 years old.

When I sleep for a night, nothing jumps. The game's calendar moves only through play, waits and the choice of live time. When three months have passed on it, the empty house at the corner has gone from tired to shabby, and its ground floor windows are boarded. If somebody buys it, the boards come off on the day they move in, and over the next year it may get a roof and paint. If I break a neighbour's window, there is plywood over it the next morning. A careful owner replaces the glass within days. A careless one leaves the plywood for months.

Neighbourhoods differ for reasons I can discover. A subdivision built in 2005 has roofs that start to go in the same few years. A rented street has longer grass and more cracked drives.

A good version is quiet, and several small signs agree with each other. A bad version sprinkles dirt at random, ages every house together, changes a wall while I watch it, forgets a repair after a reload or makes every rental a ruin. Badly kept houses are rare in both cities.

There is no button, meter or menu for this item.

## Behaviour and numbers

### What counts as a property

A residential property is one site record from `LotService`. It holds the main building, any garage or shed, the driveway and the yard, and all of them share one owner history. The lot spec leaves out purely institutional and other non-residential land, so a shop, office, school or factory without a lot record is one property for each main building. Its key is `block/ID`, and it has no lawn, driveway or eavestrough part until an owning item supplies one. A shed or shelter outside every lot is listed by name in the audit. A condo or apartment building is one property for its exterior. A row or semi-detached house whose lot is separate is its own property, so two halves of a pair can differ.

Use a permanent seed key for every random draw. The key is `block/ID` for the lowest numbered campus block that is a main building on the site, and the site's own key when it has no block. A split or merge follows the succession records of residential-lot-layout. A successor inherits the state of the predecessor that contributed the most ground area, with ties going to the lowest key.

All draws use `hash(...)` from `src/things/material-library/catalog.ts`, with `property-condition-and-wear` as the first argument. The existing function joins its arguments with a zero character and returns an unsigned 32-bit number.

### Care

Care is a whole number from 0 to 100 that says how much the present owner looks after things. It is a property of the owner and the situation, so it changes only when one of those changes.

`care = clamp(round(temper + tenure + new owner + hardship + vacancy), 0, 100)`

| Term | Value | Basis |
| --- | --- | --- |
| Temper | 30 + 0.6 × (hash(ID, `temper`, owner key) mod 100), from 30.0 to 89.4 | Chosen so that no owner is perfect or hopeless by nature |
| Tenure, owner's household lives there | +5 | Chosen because owners see the house every day |
| Tenure, let to tenants | −10 | Chosen to make rented streets look slightly worse |
| Tenure, licensed lodging house or let by the room | −15 | Chosen because rooms turn over most often |
| New owner, first 730 days after a sale during play | +10 | Chosen because people fix things after buying |
| Hardship reported by the owner's money record | −10 | Chosen as the size of the tenancy effect |
| Vacancy, whole building empty | −5 × min(8, max(0, m − 3)), where m is whole months empty | Chosen to give three months of grace |

A month in this formula is 365.25 / 12 = 30.4375 days, and m is the whole part of the days empty divided by that. At m = 3 the vacancy term is 0, at 4 it is −5, and from 11 onward it is −40. Tenure is 0 while a building is empty. When several tenure rows apply, use the lowest value. Licences belong to the unbuilt housing-registry, so until it exists the lodging row applies only when the occupancy registry shows a room or bed lease. A building where at least one unit is occupied is not empty.

The smallest possible sum is 30 − 15 − 10 = 5 for an occupied house and 30 − 10 − 40 = −20, clamped to 0, for an empty one. The largest is 89.4 + 5 + 10 = 104.4, clamped to 100.

A landlord has the same temper everywhere, so his properties resemble each other. Registered institutions such as universities, schools and cities use a fixed care of 85, chosen because they have maintenance staff. For the player's own property, use care 50 for the rate of ageing and never schedule work. The player decides what gets fixed.

`why(site)` returns every nonzero term with its value and the oldest worn part, so that other items can explain a house in words.

### Ageing

Five parts age by wear: `paint`, `roof`, `eaves`, `drive` and `windows`. Wear is 0 on the day a part is renewed and 1 at the end of its nominal life under ordinary care. It has no unit.

| Part | Nominal life in years | Basis |
| --- | --- | --- |
| Paint and factory coatings on trim and siding | 8.5 | Middle of 7 to 10 |
| Asphalt shingle roof | 25 | Middle of 20 and 30 for the two shingle types |
| Metal, membrane or gravel roof | 40 | Chosen, longer than shingles |
| Eavestroughs | 30 | Middle of 20 to 40 |
| Asphalt driveway | 17.5 | Middle of 15 to 20 |
| Concrete or interlocking driveway | 45 | Middle of 40 to 50 for concrete walks |
| Windows | 30 | Middle of 20 to 40, and the wood figure |

A gravel driveway has no `drive` part. A building with no eavestrough has no `eaves` part. Brick and stone do not wear. Only their painted trim, painted masonry and metal parts do.

Each part on each property has its own life, so neighbours drift apart:

`life = nominal × (0.85 + 0.30 × (hash(ID, 'life', part, site) mod 10000) / 10000)`

The spread of 15 percent either way is chosen. Care then sets the pace:

`wear per year = 1 / (life × (0.8 + 0.004 × care))`

The multiplier runs from 0.8 at care 0 to 1.2 at care 100, chosen so that good maintenance stretches a life by half. The fastest possible wear is paint at care 0 with the shortest life: 1 / (8.5 × 0.85 × 0.8) = 0.173 per year, or 0.0144 per month, too slow for a player to catch happening.

### Renewal

An owner renews a part when its wear reaches a limit:

`limit = 2.0 − 0.012 × care`

The time from one renewal to the next is the limit times the life times the pace multiplier. For paint with nominal life that is 0.8 × 1.2 × 8.5 = 8.2 years at care 100, 11.9 at care 50 and 13.6 at care 0. A better owner always renews sooner.

The due day is the first local day on which wear is at or above the limit. The work day is the due day plus a lag of hash(ID, `lag`, part, site, renewal number) mod 61 days, from 0 to 60. Renewal number 0 is the first renewal after opening. If the work day falls from 1 November to 30 April, move it to the next 1 May plus the lag mod 31 days. Exterior work in both cities stops for winter, and these exact dates are chosen. If a change of owner raises care so that wear is already past the new limit, the due day is the day of the change.

Wear keeps rising until the work is done, but never past 2.0. Finished work sets that part's wear to 0 and records the date.

A sale during play brings a whole renovation when hash(ID, `renovate`, site, sale sequence) mod 100 is below 20, a chosen one in five. All parts with wear of 0.7 or more are renewed together on one work day, 60 + (hash(ID, `renovate-day`, site, sale sequence) mod 181) days after the sale, moved out of winter by the same rule.

### What each part looks like at a given wear

Join these points with straight lines. Below 0.25 use the first column and at 2.0 use the last.

| Value passed to the item that draws it | 0.25 | 0.7 | 1.2 | 2.0 |
| --- | --- | --- | --- | --- |
| Surface wear mask, percent | 0 | 12 | 36 | 36 |
| Paint or coating missing, percent | 0 | 3 | 9 | 20 |
| Shingle granules lost, percent of roof area | 0 | 3 | 12 | 30 |
| Eavestrough sag at mid-section, metres | 0 | 0 | 0.06 | 0.12 |
| Driveway area with cracks, percent | 0 | 2 | 8 | 12 |

The masks of 0, 12 and 36 percent and the exposed paint of 0, 3 and 9 percent are those of facade-material-palettes. Its three words carry only those amounts. Send every value between them, and the 20 percent, as an explicit coverage and damage mask. The cracks of 2 and 8 percent and the sag of 0.06 m match the fallback of student-lodging-houses, so that house does not change its look when this item arrives. The other values are chosen.

At a wear of 1.2 or more, an asphalt drive also has one pothole at most 0.40 m across and 0.04 m deep, placed at least 0.30 m from its edges. The driveway spec treats a crack as finish only, but a confirmed hole as a change of solid, support and drainage. So this pothole is requested as finish and shallow relief only, and the walking surface stays flat across it. A real hole needs evidence and belongs to residential-driveways. A sagging eavestrough affects one section per building, picked by hash(ID, `sag`, site) mod the number of sections. Neither removes a surface the player can stand on.

For any reader that wants the library's three words, a part is `clean` below a wear of 0.25, `used` from 0.25 to below 1.1, and `worn` at 1.1 or more. A worn part also counts as `failed` at 1.5 or more. A part within 365 days of its renewal is `fresh`.

### Opening state

The opening day is the committed local day on which a world first runs this item, and it is saved. If save-state holds this item's record as corrupt, newer or otherwise protected, `ctx.saved` is undefined. Use the current committed day for that session only and show the protected status in the audit. A dated part starts from its real date. Run the ageing and renewal rules from that date to the opening day, using the opening owner's care throughout.

A part with no date starts at a seeded point in its own cycle:

`opening wear = limit × (hash(ID, 'phase', part, site) mod 10000) / 10000`

So an undated street already looks settled. Label it `inferred`.

I ran these formulas in a script over 146,852 made-up homes, using the occupancy registry spec's owner and tenant totals and one landlord for each four rented homes. Care was 80 or more for 15.1 percent and below 30 for 6.3 percent. For paint, 20.0 percent were clean, 65.1 used, 13.5 worn but not failed and 1.3 failed, with the other parts within 0.2 of a point. This matches the material library's 20, 65 and 15 percent. Homes with a failed roof, eavestrough or set of windows came to 3.71 percent in Kitchener and 3.51 percent in Waterloo, against 4.73 and 3.69 percent needing major repairs in the census. The definitions differ, so this only checks rarity.

### Permits as evidence

The offline tool turns permits into dates by these rules. A row must also match the property's address number and street name, and its point must lie inside the lot. If no lot polygon exists yet, the point must lie within 12 m of the building's outline, a distance chosen because city permit points sit on the parcel and not on the house.

| Finding | Rule | Sets |
| --- | --- | --- |
| New Kitchener home | Type is Residential Building (House), Residential Building (Multi), zzRepeat Residential Building or Residential Building Permit, and work type is New Construction | All parts |
| New Waterloo home | Type begins with Residential Building, New - Residential Building or Repeat Residential Building, work type is New, and the description opens by naming a dwelling or apartment building | All parts |
| Whole new roof | The description says re-roof, re-shingle or replace roof | Roof |
| New cladding | The work type is Reclad Wall, or the description says replace siding | Paint |
| Demolished | Work type names a full demolition | Ends the old building's history |

For the first three rules, drop a row whose description names a deck, shed, pool, garage, porch, gazebo, canopy or carport within its first 40 characters, before any comma or period. For a roof, also drop one that mentions a truss, an addition or a portion. Drop rows that are cancelled, void or revoked. No match does not prove that nothing was done, because ordinary re-shingling needs no permit.

The date is the final date when Kitchener gives one, and otherwise the issue date plus 365 days, a chosen allowance for building a house. The latest date for a part wins.

On 23 December 2026 my script found 20,043 usable new-home rows at 19,708 addresses in Kitchener, 17,942 with a final date, and 808 rows at 771 addresses in Waterloo. It found only 8 whole-roof rows in Kitchener and 10 in Waterloo.

For the present map, 632 of the 1,216 detached, row and semi-detached buildings have a house number, 294 of those match at least one permit, and 8 match a new-home rule. The script compared house numbers only. The tool must compare street names as well, so its count may be lower.

The 2002 permit for 295 Longfellow Drive is typed NewRoofStructure, but its description is "Replacing 2 roof trusses damaged by fallen trees". It must not date that roof.

Building-classification cannot date houses either. Of its 2,392 rows, 2,391 have the era 1961 to 1980, and 2,390 of those are inferred. Use an era only when its confidence is observed, as it is for one apartment building.

### Moss

Moss grows on asphalt and wood shingles pitched at 2 degrees or more, and on no other roof. Each roof plane has a shade factor:

`shade = 0.55 + 0.45 × cos(angle between the plane's downhill direction and north)`

This gives 1.0 facing north, 0.55 facing east or west and 0.1 facing south. Add 0.3, up to a maximum of 1.0, when tree crowns cover at least half the plane in plan. The factors are chosen to follow the source's description.

Cover is 0 for the first 5 years of a roof, a chosen delay for the granules to roughen. After that it grows by 7.5 percentage points of area per year times the shade factor, up to 40 percent. The rate is 30 percent in 4 years, the middle of the 3 to 5 years reported. The limit is chosen.

An owner has the roof cleaned when any plane reaches 5 + 0.4 × (100 − care) percent. At care 12 that is 40.2 percent, above the maximum, so the roof is never cleaned. Cleaning uses the same work day rule with the part name `moss`, sets every plane to 0 and holds off new growth for 1.5 years, the middle of one to three seasons read as years. A new roof also resets it.

### Lawns

Grass height in centimetres is the height after the last cut plus daily growth. A cut leaves 6.5 cm, inside the 5 to 7.6 cm in the source. Growth per day depends on the month.

| Month | Growth in cm per day |
| --- | --- |
| April | 0.20 |
| May and June | 0.50 |
| July | 0.25 |
| August | 0.20 |
| September | 0.30 |
| October | 0.15 |
| November to March | 0 |

The peak rate is chosen so that a lawn cut weekly reaches 10 cm. The other months follow the spring and autumn peaks of cool-season grass. Height stops at 30 cm, the largest value lawn-grass-system accepts.

The owner cuts every `round(7 + 0.35 × (100 − care))` days, with halves rounded up. That is 7 days at care 100, 25 at care 50 and 42 at care 0. In June the grass at care 50 peaks at 6.5 + 25 × 0.5 = 19.0 cm, inside the 20 cm bylaw limit. At care 41 it peaks at 20.5 cm after 28 days, outside it. A cut that falls from November to March moves to 15 April plus hash(ID, `spring`, site) mod 14 days.

An undated lawn's last cut is hash(ID, `cut`, site) mod the interval, in days before the opening day. From November to March use the last cut in October.

Nobody mows an empty property once care is below 30. When any lawn has been above 20 cm for 28 days in a row, the city sends a contractor who cuts it. The 28 days are chosen because neither city publishes a fixed period. Weed cover on lawn and pavement edges is 0 percent at an upkeep level of 70 or more, 10 percent from 45 to 69 and 50 percent below 45. The last two are the student-lodging-houses values.

### Windows

Window frames wear like paint. Glass never breaks from age.

`damage-model` already owns broken glass and saves it. `src/things/damage-model/world.ts` registers each glazed face of a loaded building as `shell:<block ID>/0/pane/<index>`, owned by `shell`. At 0 condition points its `partChanged` event has `broken` true. Nothing redraws the pane today, so an exterior break changes collision and saved state but not the picture. This item must not keep a second broken flag. It saves only the timetable of the board and the new glass.

The index follows the order in which the building mesh was made, and may change with its detail level or a new mesh. Store the pane's middle point with the key and match by position within 0.05 m, a chosen distance. If nothing matches, keep the row and list it in the audit.

To replace glass, bind this item as a producer once with `bindOwner`. On the work day call `beginRepair`, `advanceRepair` with phase `working`, then `finishRepair` with `replacement` true, `clear` true and an amount of 100. `authorizedBy` must equal the part's owner, `shell`. Each call needs the producer's `next` serial, the part's current revision and its own new receipt string. The model rejects calls made inside its own event delivery, so queue the event and act in `update`. It answers `occupied` while somebody stands in the opening, so try again on a later frame.

A broken pane gets a plywood sheet at 04:00 the next morning. New glass goes in after `round(3 + 0.87 × (100 − care))` days: 3 at care 100, 47 at care 50 and 90 at care 0. The two ends are chosen as a prompt repair and a season of neglect.

An empty building is boarded when it has been wholly empty for at least 90 days and its care is below 30. At 04:00 the next morning, every ground floor window and any glazed door light within 2.5 m of the ground gets a board. Doors still open, and a board never covers a door leaf, a vent or a required exit. The boards come off when a unit in the building is occupied, or at 04:00 after care returns to 30 or more. Broken glass behind a board stays broken until its own repair.

Boards are unpainted plywood, 0.012 m thick, overlapping the opening by 0.05 m on each side. These dimensions are chosen. The heritage rule asks for painted boards, so a designated heritage building gets boards in its window frame colour. `kitchener-heritage-districts` answers `forBuilding(id)` for Kitchener's districts, or `{available:false}` before it loads. Waterloo has no such service in the build, so its buildings get plain boards until one supplies the designation.

### The upkeep level

The level that other items read combines care with what can be seen:

`upkeep = round(0.4 × care + 60 × (1 − mean wear / 2)) − (20 if boarded)`, not below 0

Mean wear is the average over the parts the property has. The level runs from 100 at care 100 with new parts to 0 at care 0 with every part at 2.0.

A property is `tidy` at 70 or more, `used` from 45 to 69 and `neglected` below 45. In the script above, 35.6 percent were tidy, 58.6 used and 5.8 neglected: 1.5 percent of owner-occupied homes and 12.1 percent of rented ones.

### When changes appear

Paint, roof, eavestrough, driveway, window and moss values are published once a month, at 04:00 local time on the first day. Lawns are published every Monday at 04:00, and at each cut. Damage, boards and finished work are published at once.

When a property within 150 m of the player is in view, hold the finished result until it is out of view for 5 seconds, farther than 150 m or past a time skip. In view means that the bounds of its main building meet the frustum of the player's own camera, `ctx.camera`. Walls and trees in between are not tested, so the hold can only last too long. The 5 seconds are summed from the `dt` of feature updates, which do not run while the game is paused or `dt` is 0. The date recorded is still the true work day. These distances are chosen. When renovation-and-construction-states is in the build, it shows the job and publishes the finish itself.

## States and edge cases

**Each part** is ageing, due, scheduled or renewed. Due and scheduled parts continue to age. A renewed part is ageing again from a wear of 0. A part removed by demolition is retired.

**The glass** in one opening is intact, broken, boarded or replaced. Vacancy boards and a repair board on the same opening are drawn once. Removing one leaves the other.

**Time skips.** State is worked out from dates, so one skip of a year gives the same result as 365 days of play. The evaluation steps from event to event and never loops over days. Days are local Toronto calendar days, so a daylight saving change never adds or loses ageing.

**Backward display time.** Only the committed game clock changes condition, never a preview or a photograph's time. Read the day from `ctx.get('game-clock').now().dayKey`, never from `ctx.clock.current()`, which also shows previews and pinned times.

**A change of owner** keeps every wear value and recalculates care. If care falls, renewals simply come later. If it rises, overdue work follows within the lag and the building season.

**A change of tenant** changes care only through the tenure term. Damage stays with the building.

**Death or an estate.** While an estate is pending, keep the last owner's temper, and count the building as empty when nobody lives there.

**Seasons and weather.** Snow, rain, leaves and frost lie over the condition and never change it. Grass under snow keeps its height. Dry or dormant colour belongs to seasonal-phenology and the lawn items.

**Conflicts.** For each part, the newest dated fact wins: a change saved in play, then a permit or an observed date, then the seeded history. When two changes share a day, apply damage first, then work, then ageing. A facade photograph that shows a face directly decides how that face looks at opening, as facade-material-palettes says. This item then ages it from the photograph's date.

**Late and failed work.** A job has one serial number. A second report of the same serial does nothing. A cancelled job leaves the part as it was. A job stopped half way reports the parts it finished, and only those are renewed.

**A bad evidence file.** `query` refreshes the manifest once and tries again, then rejects the whole query when any page in the area is missing or fails its digest. Query one 256 m cell at a time, so that one bad page affects one cell. A rejected `setup` stops every feature and the map, so catch the error, use seeded histories for that cell and record the failure once. Until a cell's read has settled, `get` returns null for its properties. If the next session loads the page, its dates apply then, never during a session.

**A new evidence release** applies on the next start. Parts with saved changes keep them.

**Save.** The payload is version 1 and holds the opening day, the evidence digest and one row per property that something has touched. A row holds only what the rules cannot work out: finished work, the timetable of each broken pane, cuts by the player or by a visible worker, and forced pins from story items. Test pins are not saved, so a reload clears them. Owner history comes from the registry and is not copied. One row holds at most one entry for each part and is limited to 160 bytes, with up to 80 more for each pane that is waiting for glass. The budget without pane bytes is 2,000 touched properties × 160 bytes = 320,000 bytes. All these sizes are chosen. Save-state checks, copies and writes the whole payload at every checkpoint, and nobody has timed that at this size. The builder must time it first, and call `ctx.checkpoint()` at most once per publication. Past the budget, keep saving every row and report the size in the audit. Never drop a repair to save space.

**A damaged save** is kept as it is by save-state, and the world runs on opening state until it is resolved. A version newer than the build is not overwritten.

**Stop and restart.** On teardown, stop publishing, drop waiting results and release every subscription. A result from an earlier start carries the old generation number and is ignored. Catch each presenter's error at its own call, detach and report that presenter, and let the others carry on. An error that escapes `update` would release this item and every feature that requires it.

**Physical contact.** This item has no colliders. A sagging trough, a crack, a pothole or a board never blocks a route, opens a hole in a wall, breaks a lock or removes a guard.

## Interfaces

### What this item provides

Put runtime code in `src/things/property-condition-and-wear/` and the offline tool in `tools/things/property-condition-and-wear/`. Placement pages go in `public/assets/things/property-condition-and-wear/placements/permits/`, as one `manifest.json` and one `x_z_<sha256>.json` for each 256 m cell. `placement-data` reads only that layout, through `register('property-condition-and-wear','permits')`, and each row needs its evidence, source, support and alias fields.

None of the three dependencies, the four other presenting items or housing-registry is in the build on 23 December 2026. Their calls below come from their specs. Milestone 1 cannot start until the three dependencies exist.

- `get(site)` returns a detached record with care, upkeep, the tidy, used or neglected word, each part's wear, word, date, source and confidence, moss by plane, lawn height, boards, broken panes, scheduled work and a revision number. It returns null for an unknown property.
- `at(site, day)` returns the same record for another day. It is read only and is used by tests and by plans that need a forecast.
- `siteOf(block)` finds the property for a building.
- `why(site)` returns the terms behind care and the oldest worn part.
- `attach(name, presenter)` registers a presenter with `apply(site, record, previous)` and `parts`. On success the result also holds an idempotent `remove`, and current records for loaded properties are replayed.
- `report({serial, site, kind, key, day})` records damage. The kinds are `pane-broken` and `pane-replaced`. This item's own `damage-model` listener is the only caller today. A serial is a string that starts with its producer's feature ID.
- `report`, `complete`, `cancel` and `attach` return `{ok:true}` or `{ok:false, reason}`. The reasons are `unknown-site`, `unknown-kind`, `unknown-part`, `stale-day`, `duplicate` and `old-generation`. A rejected call changes nothing.
- `complete({serial, site, parts, day, by})` records finished work. The parts are the five ageing parts, `moss`, `lawn` and `boards`.
- `cancel(serial)` drops a scheduled job.
- `hardship(owner, on)` sets or clears the hardship term. It is off until an item calls it.
- `onChange(listener)` sends the site, old and new revision, changed parts, cause and day once per published change, after presenters have been told. `onDue(listener)` sends a scheduled job with its serial, parts and work day.
- `audit(city)` returns counts by care band, word, part and evidence source, unmatched permits, properties without an owner, saved size and presenters that are missing.
- `readCondition()` in the tools folder gives offline scripts the opening records.

### What this item uses

- From **residential-lot-layout**: `lotsIn(rect, signal)`, which promises a handle with `get(id)` and `release()`, `lotChanged`, and `readLots()` in offline tools. Hold one handle for each loaded area and release it when the area unloads. They supply site keys, buildings, driveway networks, yards and succession.
- From **building-occupancy-registry**: `units(building)`, `unit(id, minute)`, `owned(owner)`, `atSequence` and `subscribe`, for owners, tenures, vacancy and sales. Hold a subscription for loaded properties only and read history for the rest. A listener there may not write back, so it only marks the property as changed.
- From **facade-material-palettes**: `resolveFacade` requests with condition, masks and revision, `bindFacade(...).update` and `facadeChanged`. Only the holder of a facade handle can call its `update`, and each call must send a complete request with the next revision. So the shell that called `bindFacade` reads `get(site)` and sends it when `onChange` fires. This item's record replaces that item's owner bucket for every run on the property.
- From **game-clock**: `now().dayKey` and `now().minuteOfDay`, and its receipts through `subscribe(owner, listener)`. The clock calls every listener inside each commit, including a `tick` receipt on every running frame. The listener must only set a flag when `dayKey` or the 04:00 boundary has changed, and `update` does the work. No clock participant is needed, because nothing here can interrupt a skip.
- From **damage-model**: `subscribe`, `readPart`, `bindOwner`, `next` and the repair calls listed under Windows.
- From **placement-data**: `register` and `query`. From **save-state**: the version 1 payload, through `version`, `accepts` and `save` on the feature. From **material-library**: `hash`, imported from `catalog.ts`. From **capture-harness**: `registerCapture`, imported from `src/things/capture-harness/thing.ts`, because it is not a service.

A feature named in `requires` but missing from the build stops the whole host. List only `game-clock`, `save-state`, `placement-data`, `material-library`, `building-classification`, `damage-model`, `kitchener-heritage-districts`, `capture-harness` and the three dependencies in `requires`, and add each presenter below in the same change that finds its module in `src/things/`. A unit test compares the list with the folders that exist.

| Drawn by | Call | Until it is in the build |
| --- | --- | --- |
| facade-material-palettes | Surface wear, missing paint, repaint date | It is a dependency and is always present |
| roof-kit | `applyRoofState(id, revision, patch)` with wear, granule loss, moss by plane, and sag for one trough section | The audit lists roofs as not presented and the roof keeps its present look |
| residential-driveways | `stageDrivewayEdit(base, parts)` with crack cover, pothole and wear mask | Listed as not presented |
| lawn-grass-system | `stageTurf(owner, revision, patches)` with height, cut ceiling and weed cover | Listed as not presented |
| residential-window-family | `applyWindow(key, revision, patch)` with frame wear, boards and new glass | Listed as not presented |

Several fields do not exist in those specs yet. The roof patch needs `granules`, `moss` and `sag`, the window patch needs `frameWear` and `board`, the driveway parts need `cracks` and a finish-only `pothole`, and the turf patch needs `weeds`. Each is owned by its presenting item and must be added there first. Lawn-grass-system takes height and cut ceiling in millimetres from 0 to 300, so multiply this item's centimetres by 10. It scales height for the season before it applies the cut ceiling, so grass drawn outside the growing season can be shorter than the height sent here.

Every presenter call takes a revision and accepts only the next one, or a base that is still current. The adapter reads the presenter's current revision just before each call. When a call is refused as stale, it reads again and retries once on the next frame, then reports the refusal in the audit. Never send a batch built from revisions read earlier. If a presenter rejects a field, the adapter sends the rest of the patch and reports the rejected field. Do not draw a substitute.

### Who decides when two items could

- **student-lodging-houses** gives up its fallback bucket and uses this record. Its own test override still wins in its tests.
- **residential-lawns** decides when each household mows and calls `complete` with `lawn`. Once it is in the build, this item's mowing timetable stops and only the care value and the height since the last cut remain. The same applies to visible mowing by **yard-and-driveway-work** and **job-landscaping**.
- The existing four mowing yards in `src/yard-life.ts` keep their timing and animation. That code has no finished pass: the mower repeats a 17.1 second loop, 2 × (3 + 1.25π) / 0.81, while the 40 minute chore window is open and the player is within 65 m. Milestone 4 adds an optional callback `mowed(home)` to `YardLife`. It fires once for each yard and local day, after one whole loop, a chosen amount, and this item records a cut. When nobody is near, the ordinary mowing timetable decides. The fifth yard washes a car and reports nothing.
- **bylaw-enforcement** takes over the 28 day contractor rule by registering as its owner. It gets `onChange`, the lawn height and the failed parts.
- **renovation-and-construction-states** listens to `onDue`, runs the job and calls `complete`. While it holds a serial, this item does not finish the job itself. It also supplies additions, teardowns, infill and gutted kitchens.
- **student-rental-dressing** and **rooming-houses** read `get`, `onChange` and the tidy, used or neglected word. Rooming-houses are found through the tenure term.
- **interior-finish-palettes** keeps ageing rooms by their own dates. This item passes only the date of a whole renovation, and the renovation item decides which rooms were redone.
- **job-house-painter** calls `complete` with `paint` for the faces covered. Missed patches stay in the facade item's coverage map.
- **residential-window-family**, **crime-vandalism** and **building-destruction-layers** break glass through `damage-model`, which this item already hears. **offscreen-city-simulation** is in the build but repairs no glass today. An adapter that adds this may report a finished repair, with the string `id` of its receipt as the serial. A receipt ends the timed repair, so the pane is not replaced twice.
- **real-estate-and-rental-states** can read upkeep to set a price. **reputation-and-gossip** carries only the station shove story today, so no resident can repeat `why` until that item, or a conversation item, adds a kind for it. This item changes no resident's memory or speech.
- **sign-face-generator** keeps sign wear and **damage-model** keeps condition points. Neither reads the upkeep level.

No existing file moves or is deleted. `src/city-homes.ts` and `src/city-windows.ts` have no condition input today and stay unchanged. Milestone 4 changes `src/yard-life.ts` and `tests/yard-life.test.mjs`, and one line in `src/main.ts` that hands the `YardLife` object to this item, as the `links` map of game-clock does for its owners.

## Coverage

Every property in both cities gets a record, whether or not a permit describes it. The occupancy registry plans 99,812 occupied homes in Kitchener and 47,040 in Waterloo, 146,852 in total. Other buildings use the same rules with their own owners.

The present map has 2,392 classified buildings: 1,068 detached, 126 row, 22 semi-detached, 212 apartment, 101 student residence, 201 shed, 160 garage, 17 shelter and 485 non-residential or other. The 201 + 160 + 17 = 378 sheds, garages and shelters take their property's record, which leaves 2,392 − 378 = 2,014 main buildings. Two rows are marked as under construction, and they stay without wear until they are finished.

A property is dated by a permit, dated by an observation, or seeded. The audit prints the number in each group for each city and lists every permit that matched no property. Every neighbourhood uses the same formula.

Map cells add their properties when they load. Unloaded cells hold no records in memory.

## Art direction

This item owns no mesh, texture, material, sound or text, so its own budget is 0 triangles, 0 draw calls and 0 MB of texture memory.

Signs of neglect sit where water and use would put them. Paint fails first at sills, drips and lower edges. Moss starts in the lower courses of a north slope. A trough dips between its brackets. Cracks start at the edges of a drive. Even at the worst level a house keeps its straight walls and roofline. The approved reference is the brick house at 256 Shakespeare Drive, block 220675423, shown at wear 0, 0.7, 1.2 and 2.0 side by side.

Each drawing item must show the same condition at every level of detail (check 11).

## Milestones

```json
[
  {
    "title": "Dated opening condition for every property",
    "goal": "Build the permit evidence and give every loaded property a repeatable care value, part wear, upkeep level and explanation, with no change to the picture yet."
  },
  {
    "title": "Condition that ages, gets repaired and is saved",
    "goal": "Age every part by date, schedule and record renewals, follow owners and vacancy, and return the same state after skips, reloads and faults."
  },
  {
    "title": "Walls, roofs, eavestroughs and driveways show it",
    "goal": "Send each property's record to the facade item and to the roof and driveway items that are in the build, with quiet monthly changes and no visible jump on renewal."
  },
  {
    "title": "Lawns, boarded windows and renovations",
    "goal": "Drive grass height, broken and boarded windows, city cuts and whole renovations, and hand scheduled jobs to the items that carry them out."
  },
  {
    "title": "Both cities covered within budget",
    "goal": "Give every property on the full map a record, account for every permit and presenter in the audit, and meet the time, memory and save budgets."
  }
]
```

## Acceptance checks

Milestone 1 delivers `walk.propertyQA` on loopback pages with `?qa`, also registered through `registerCapture('property-condition-and-wear', ...)`. It has `reset`, `pin(site, values)` for care, temper, lives, wears, lags, last cut and vacancy start, `record(site, day)`, `advance(day)`, `audit`, `present(on)`, `fault(name)`, `stats`, `settled` and `dispose`. None of this exists today. Each later milestone adds the pins its own checks use. Pins use the production rules after the pinned values are set, and may be given a start day. They last until `reset` or a reload, so a check that reloads must pin again. `advance` moves a separate test day that replaces the committed day inside this item only. It never moves the player's game, and no other feature sees it.

Unless a check says otherwise, use this setup. Run a capture-harness case on Ralph at 1440 × 900 with empty storage, `when` `2026-10-06T13:00:00-04:00`, `sky` `Clear`, `seed` 713, and `wait` holding `game`, `fonts`, `terrain`, `pose` and `property-condition-and-wear/settled`. That time is 17:00 UTC and minute 780. The harness sets the clock that the game reads. Replacing `Date.now` alone does not. The pose is (−537, 731) with yaw −0.0758 and pitch 0.065, in front of 256 Shakespeare Drive, block 220675423. Hold all input neutral. The harness drives frames of 1/60 second. A frame with `dt` 0 runs no feature update, so allow at least two ticks after each pin or change.

A harness case cannot run code half way or reload, and each case starts with empty storage. So Milestone 1 also gives the capture adapter a fixture of the form `{pins, steps}`, where each step is a tick, the name of a `propertyQA` action and its arguments. Use one case for each pinned state unless a check names steps. A check marked **plain page** needs reloads or real timing. It opens `localhost` with `?qa` in one browser context, replaces the whole `Date` object from an init script before the game loads, awaits `walk.things.ready`, then calls `walk.freeze()` and `walk.go(-537,731,-0.0758,0.065)`. It steps with `walk.step(1/60)`. For a picture it sets `walk.chase.camera` to the named view, calls `walk.render()` and takes the shot.

Positions are metres east, elevation and metres south. The camera views come from the facade spec. **Near** is the normal player camera at (−537.367, 7.840, 735.826) with yaw −0.0758 and pitch 0.065. **Wide** is at (−534, 18, 750) looking at (−534, 10, 726), with yaw 0 and pitch atan(8 / 24) = 0.322. **Flight** is at (−534, 88, 810) looking at the same point, with pitch atan(78 / 84) = 0.748. Fixed harness cameras always use a vertical field of view of 56 degrees, so the pictures frame slightly more than the facade spec's 55. All three are fixed cameras, because the harness saves stills only from those. The player's own camera stays at the Near position, and it alone decides what is in view. Nobody has seen these views in the running game for this spec. "Pin nominal lives" means the life of every part is its nominal value.

1. Milestone 1, permit evidence. Run `node tools/things/property-condition-and-wear/check.mjs evidence` on the snapshot saved with the milestone. Expect block 222365335, 303 Algonquin Drive, to match the Waterloo permit issued 27 November 2018 for a single detached dwelling. Its completion day is 27 November 2018 + 365 days = 27 November 2019, and all its parts take that date. Expect 295 Longfellow Drive, block 225744930, to have no roof date from its 2002 truss permit and none from its 2009 sunroom. Expect the output to hold none of the four personal fields. The tool prints its own counts for the snapshot, with every difference from the counts under Permits explained by a changed row or by the street name test.

2. Milestone 1, opening numbers. In a test host without a registry, use the seed key as the owner key and treat the house as owner-occupied. On 6 October 2026, block 222365335 has a temper hash of 76, so temper is 30 + 0.6 × 76 = 75.6 and care is round(75.6 + 5) = 81. The pace multiplier is 0.8 + 0.004 × 81 = 1.124. From 27 November 2019 there are 2,505 days, or 2,505 / 365.25 = 6.858 years. Expect a paint life of 9.0526 years and a paint wear of 6.858 / (9.0526 × 1.124) = 0.674. Expect wears of 0.233 for the roof, 0.205 for eaves, 0.388 for the drive and 0.190 for windows, each within 0.001. Upkeep is round(0.4 × 81 + 60 × (1 − 0.3378 / 2)) = 82, which is tidy. For undated block 220675423, expect care 63 and wears of 0.207, 0.195, 0.051, 0.692 and 0.248 in the same order. These figures assume an asphalt shingle roof and an asphalt driveway.

3. Milestone 1, shares across the city. Run the check tool's `shares` case with 146,852 homes, the first 59,588 of 99,812 in Kitchener and the first 28,836 of 47,040 in Waterloo owned by their households, and one landlord for each four consecutive homes. Expect 20 ± 1 percent of each part clean, 65 ± 1 used and 15 ± 1 worn including failed. Expect 2 to 6 percent of homes in each city with a failed roof, eavestrough or set of windows. Run it twice, the second time in reverse order, and expect identical records.

4. Milestone 1, normal and wide views. Capture Near and Wide in two harness cases, one with the feature on and one with `present(false)`. Expect identical pixels in both pairs, since nothing is drawn yet. In Near, `siteOf(220675423)` returns one property that includes the attached garage, and `why` lists the owner-occupied +5 when the registry reports the owner living there.

5. Milestone 1, edge case, plain page. Use the cell of block 222365335, which has the 2018 permit. Block 220675423 has no new-home permit, so it could not show the difference. Go to that house. Serve its evidence page with one byte changed, both times it is asked for, then reload. Expect one named failure, seeded records labelled inferred for every property in the cell, `walk.things.ready` true and the player able to walk. Restore the page and reload. Expect the dated records back, with the paint of block 222365335 dated 27 November 2019. During the failed session no record changes source.

6. Milestone 2, ageing and renewal. Pin care 50, nominal lives, a paint wear of 1.3 and a lag of 10 days on 6 October 2026. The limit is 2.0 − 0.012 × 50 = 1.4 and the yearly wear is 1 / 8.5. On 6 May 2027, after 212 days, expect 1.3 + 212 / 365.25 / 8.5 = 1.368. The limit is reached after 0.1 × 8.5 × 365.25 = 310.5 days, so the due day is day 311, 13 August 2027. Ten days later, on 23 August, expect wear 0 and the word clean. Reset with a wear of 1.375 and a lag of 4. It is due after 0.025 × 8.5 × 365.25 = 77.6 days, on day 78, 23 December 2026. Adding 4 days still falls in winter, so expect the work on 1 May + 4 days = 5 May 2027. Run each case once by single days and once as one skip. Expect identical records.

7. Milestone 2, vacancy and a sale. Pin temper 47 and make the whole building empty from 6 October 2026. After 213 days, 213 / 30.4375 = 6.998 gives 6 whole months, so care is 47 − 15 = 32. After 214 days, on 8 May 2027, 7.03 gives 7 months and care is 47 − 20 = 27. Commit a sale that day to an owner with a pinned temper of 60 who moves in at once. Expect care of 60 + 5 + 10 = 75, and unchanged wear values at that instant. On the 730th day after the sale, expect care of 65.

8. Milestone 2, save, views and faults, plain page. Use no pins, because a reload clears them. Complete a roof job with serial `qa/1`, send `qa/1` again, then complete paint with serial `qa/2`. Expect `duplicate` for the repeat, and two entries in one row of at most 160 bytes under the key `waterloo.thing.1.property-condition-and-wear`. Call `walk.things.flush()`, reload and expect the same record. Block storage writes, complete a drive job, and expect it to hold for the session with the earlier saved bytes intact. Separately, load a record with version 2. Expect its bytes to be left unchanged, the status `newer` in the audit, and the world running on opening state. Capture Near and Wide before and after the first reload. Expect at most 1 code value of difference in any 8-bit colour channel.

9. Milestone 3, the four stages in the normal view. In Near, pin all five wears to 0, 0.7, 1.2 and 2.0 in four cases. Expect the facade request to carry surface masks of 0, 12, 36 and 36 percent and missing paint of 0, 3, 9 and 20 percent. On the painted trim, damage grows with each step and starts at sills and lower edges. The brick colour and joints stay the same. If roof-kit is in the build, the requested sag is 0, 0, 0.06 and 0.12 m on one section only. If residential-driveways is in the build, crack cover is 0, 2, 8 and 12 percent, with one pothole at 1.2 and 2.0. If either is missing, `audit` names it as not presented and the check passes for that part.

10. Milestone 3, wide view and quiet changes. In Wide, pin care 50, nominal lives and a paint wear of 0.95 on 1 October 2026, then publish each month to 1 April 2027. Expect missing paint to rise from 6.0 percent by no more than 0.2 of a percentage point each month, because the slope is 12 points per unit of wear and one month adds at most 31 / 365.25 / 8.5 = 0.010. Then, as a step, complete a repaint while the player's own camera shows the house. Expect no change in Wide over the next 300 ticks. Send a harness `look` input that turns the player's camera until the house's bounds are outside its frustum, wait 290 ticks, and expect the old coat. After 310 ticks turn back and expect the new coat, dated to the day the job finished. Five seconds is 300 ticks.

11. Milestone 3, edge case at a distance. Pin all wears to 1.2 and capture Near, Wide and Flight with normal detail and with every drawing item forced to full detail. Expect at most 1 code value of difference in any 8-bit channel at every pixel. Repeat with `when` `2026-10-06T21:00:00-04:00`, minute 1260, and `sky` `Rain`. Expect the condition masks to be unchanged under the wet surface.

12. Milestone 4, a lawn over the limit. Pin a last cut on 1 June 2027. At care 40 the interval is 7 + 0.35 × 60 = 28 days. On 28 June, after 27 days, expect 6.5 + 13.5 = 20.0 cm, which is not over the limit. On 29 June the lawn reaches 20.5 cm and is cut to 6.5 cm that day. At care 0 the interval is 42 days. On 13 July expect 6.5 + 30 × 0.5 + 12 × 0.25 = 24.5 cm just before the cut. For an empty property with care below 30, expect no cut by an owner. It is first over the limit on 29 June, so the city cuts it 28 days later, on 27 July, at 6.5 + 15 + 26 × 0.25 = 28.0 cm. In Near, if lawn-grass-system is in the build, capture 6.5 cm and 28.0 cm and expect visibly taller grass beside the same drive. The turf patches carry 65 and 280 mm. Then run the mower case at the yard of block 219955608, (630.84, −543.13), in a chore window found with `choreTime`. Expect one cut after 17.1 seconds of mowing, 1,026 ticks, and no second cut that day.

13. Milestone 4, boards. Repeat the vacancy of check 7 without the sale. On 8 May 2027 the building has been empty for more than 90 days and care falls to 27, so expect boards at 04:00 on 9 May. In Near and Wide, if residential-window-family accepts boards, every ground floor window has one sheet, the front door still opens and no upper window changes. Then move a household in. Expect the boards gone at the start of its tenancy. Separately, at care 50, break one ground floor pane on 6 October 2026. `propertyQA` does this by sending `damage-model` one contact on that pane's `shell:220675423/0/pane/<index>` key, strong enough to remove all 100 points. The break itself shows no picture change today. On the work day `readPart` for the key returns 100 points, and while the player stands in the opening the repair waits. Expect a board at 04:00 on 7 October and new glass after round(3 + 43.5) = 47 days, on 22 November 2026.

14. Milestone 4, renovations and interruptions. Force the sale draw to 19 and then to 20. Expect a whole renovation for 19 and none for 20. With parts at wears of 0.69, 0.70, 1.2, 1.2 and 0.1, expect exactly three to be renewed on the work day. Let a test owner claim the job, finish one part and stop. Expect one part renewed and the other two still ageing. Send its late completion after a restart of the feature. Expect it to be ignored as belonging to the old generation.

15. Milestone 5, full coverage. Run `node tools/things/property-condition-and-wear/check.mjs coverage` over both cities. Every property from `readLots()` has exactly one record, and every main building in the registry belongs to exactly one record, through its lot or through its own building key. On the 13 December 2026 map that is 2,014 main buildings, with 378 sheds, garages and shelters attached to a property or listed by name with the reason. Expect zero duplicate keys, zero properties without a source label and zero permits unaccounted for. Print the evidence groups for each city and any presenter not in the build. Then, in a plain page, capture Near and Wide, call `walk.go(0,0)`, return to the setup pose and capture Near and Wide again. Expect at most 1 code value of difference in any 8-bit channel.

16. Milestone 5, budget, plain page. Do not use the harness, which replaces `performance.now()` with a counted time. The init script here replaces only `Date`. `stats` measures this item's own work with `performance.now()`, because `walk.info().ms` is a rounded average of the whole frame. That clock has 0.1 ms steps, so time whole batches. Evaluate 10,000 records with dates 30 years after opening, five times. Expect a mean of at most 0.05 ms for each record. In Near, publish a month's change to every loaded property. Expect at most 1 ms of this item's own work in any frame, publishing at most 16 properties in a frame (chosen). With no change pending, call this item's own update 1,000 times inside one timing and repeat that five times. Expect a mean of at most 0.02 ms for each call. Time one checkpoint of a 320,000 byte payload and print it. No limit is set for that until the first measurement. Expect at most 4 MB of live records, 1.5 MB of evidence pages for both cities, and 320,000 bytes for 2,000 touched properties. The number of draw calls and triangles with `present(false)` equals the number with this item absent. All time and size limits are chosen. None has been timed or measured.

## Out of scope

- Drawing any surface belongs to facade-material-palettes, roof-kit, residential-driveways, lawn-grass-system and residential-window-family.
- Jobs in progress, scaffolds, dumpsters, additions, teardowns and infill belong to renovation-and-construction-states.
- Household mowing habits, stripes, dandelions and gardens belong to residential-lawns. Plant species in cracks belong to weeds-and-volunteer-plants. This item gives them only the cover percentage.
- Complaints, orders, officers and fines belong to bylaw-enforcement.
- Student clutter belongs to student-rental-dressing, garbage to garbage-collection, snow clearing to shovelled-walks-and-driveways, graffiti to graffiti-stickers-and-wear, and breaking things to crime-vandalism and building-destruction-layers.
- Mess and wear inside rooms belong to home-state-follows-life and interior-finish-palettes.
- Prices, rents, sales and repair bills belong to real-estate-and-rental-states and economy.
- One neglected house does not lower the care of its neighbours. That effect has no source.
