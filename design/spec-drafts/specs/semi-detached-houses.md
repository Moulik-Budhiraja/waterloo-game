# Semi-detached houses and link homes

## Summary

Two homes share one building, and each half shows its owner through its roof, siding, windows and door. This kit builds six forms: the brick double, the back-split, the upright two-storey pair, the garage-forward pair, the home linked at its garage and the home linked only below ground. It finds real pairs from the cities' assessment codes. The shell, roof, window, door and facade kits do the building work, and this item supplies the pair layout, the party line, the trim and the placement. Today the game gives one front entrance to a pair drawn as one outline, and 21 of its 22 semi labels do not match the city's codes.

## References

### Counts and definitions

- [Municipal Property Assessment Corporation property codes](https://www.mpac.ca/en/PropertyTypes/FindYourPropertyType/Propertycodes), undated page read 24 December 2026. Code 311 is a semi with separate ownership, 322 is a pair under one owner, and 305 is a link home joined at the footing or foundation by a wall above or below grade. Code 309 is a townhouse in a row and never belongs here. - [Kitchener Building Outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0), queried 23 to 24 December 2026. Take the outline, `YEAR_BUILT`, `STORIES`, `MPAC_LAND_USE`, `OCCUPANCY_TYPE` and `MAIN_PROPERTYUNITID` of active outlines with a semi or link code or the label `RESIDENTIAL SEMI`.
- [Waterloo address points](https://gis.waterloo.ca/maps/rest/services/Public/Public_Operations/MapServer/5) and [Waterloo building footprints](https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3), queried on the same dates. Join the code on the address to the footprint. Request only `CIVIC_ADDR`, `CODE`, `STATUS`, `PARCEL_ID` and `DISTRICT`, and never store the owner and mailing fields.
- [Statistics Canada 2021 census profile](https://www12.statcan.gc.ca/census-recensement/2021/dp-pd/prof/index.cfm?Lang=E), 2021. It counts 5,420 semi-detached homes in Kitchener and 2,125 in Waterloo. Use these as a comparison only.

### Shape and appearance

- [Region of Waterloo orthophotos](https://gis.regionofwaterloo.ca/waimagery/rest/services), service `Imagery_2026`, inspected as still crops on 24 December 2026. Take roof form, party-line colour changes, garage position and driveways. Its photographs from 1945 on can bracket a building's age.
- [Waterloo imagery archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, spring 2026 at 10 cm. 46A and 46B Karen Walk have dark grey shingles north and brown south. At 29 and 31 Central Street one side-gable roof has a small centred front gable.
- [Civic Centre Heritage Conservation District Plan](https://www.kitchener.ca/media/5bojvng0/dsd_plan_heritage_plan_civic_centre.pdf), August 2007. PDF page 22 calls 67–69 Ahrens Street West "two semis cooperating style with slight variations". Page 37 protects the whole facade and roof.
- Kitchener's heritage register, already imported by [kitchener-heritage-districts](kitchener-heritage-districts.md). Rows 621 and 1812 describe 67 and 69 Ahrens as a double house of about 1905.
- Public listing summaries, read December 2026 as search results only. They call 98 Markwood a four-level back-split and say 112 Periwinkle joins at the garage wall only. Use them for form names only.
- Kitchener's Building Permits layer, queried December 2026. Its semis show 273 additions and 44 exterior alterations, so halves do change separately.

### Legal sizes

- [Kitchener Zoning By-law 2019-051, section 7](https://app2.kitchener.ca/appdocs/Zonebylaw2019/publishedcurrenttext/section%207%20-%20residential%20(res)%20zones//Section%207.pdf), current text. A semi may be 11.0 m and 3 storeys high, with a 1.2 m outer side yard and a garage up to 60 percent of the front width.
- [Waterloo Zoning By-law 2018-050](https://www.waterloo.ca/media/ybpnbhdm/zoning-bylaw.pdf), consolidated text. It defines a freehold semi by a continuous vertical wall "without opening from basement to roof".

Never move or shrink an older real house to satisfy a by-law.

## Player experience

I walk along Central Street and see two front doors under one small gable, where the old game drew one. The brick courses run straight through the middle. The left porch rail is white and the right one bare metal.

Farther out, a street of 1970s pairs repeats the same low front gable. One roof is brown on the left and grey on the right, with a clean line between. One half has fresh vinyl and the other its original sliders. A bad version blends the colours or mirrors one half.

At a newer pair, two garages push toward the street beside two middle doors. Elsewhere two houses stand a metre apart with nothing visible joining them.

Where interiors exist I can enter either half, and the rooms stop at the shared wall. If I break a window, only that household loses it. If I break through the shared wall, I see the other home's room.

## Behaviour and numbers

All lengths are metres. Pitch is rise over run. A number without a named source is chosen, and the reason follows it.

### Pair, half and party line

Seen from the street, the half on the left is `left` and the other is `right`. The party line runs back from the front. For each half, s is the distance along the front from the party line toward its outer corner, z is the distance back from the front and h is the height above its main floor. Heights "above grade" start at the front ground.

A pair has one stable ID and always two unit records. Each unit keeps its own address, dwelling ID, floor datum, finishes, openings, porch, driveway link, interior and revision number. The pair keeps the form, party line, original finish, brick starting point and shared parts. The pair ID is the outline ID, or the numerically smaller one when there are two. When one outline holds both homes, add `:left` or `:right` for the units.

Build the common wall 0.20 thick, centred on the party line, as the [shell generator](building-shell-generator.md) defines it. Exterior walls are 0.24, so a half of width w is w − 0.24 − 0.10 = w − 0.34 clear inside. Real halves run from 3.87 to 17.11, giving 3.53 to 16.77. One owner holds the wall, two finishes face the two homes, and it has no window, door or vent. It runs from the footing to the underside of the roof covering.

Split the wall at every floor level of either side. With equal floors, a basement and two storeys, there are four pieces: basement, ground, upper and attic. If the right floor stands 0.40 higher, the breaks are at −2.70, −2.30, 0, 0.40, 2.741, 3.141, 5.482 and 5.882, seven pieces between them and one above.

### Which form to build

Use direct evidence first, such as a dated photograph, a survey, a plan or a listing that names the form. Otherwise apply this rule in order. Let y be the earlier known year of the two halves, d the smaller depth and q the shared edge divided by d.

1. If the halves have a link code and a gap larger than 0.30, use `foundation-link`.
2. If q is less than 0.60, use `garage-link`.
3. If y is unknown, find a year as described below and continue.
4. If y is before 1946, use `double`.
5. If y is 1946 to 1989, or y is 1990 to 1999 and the larger storey count is 1, use `back-split` when d is at least 14.0 and `upright` when it is less.
6. Otherwise use `garage-forward`.

The garage link at 164 and 168 Periwinkle Street shares 6.30 of 15.8, or 0.40, and ordinary pairs share almost the whole depth, so 0.60 separates them. Markwood Drive back-splits are about 15.6 deep and upright pairs have a median of 10.75, so 14.0 lies between them.

For the 2,542 Kitchener pairs whose two outlines touch, this gives 34 garage links, 31 doubles, 730 back-splits, 933 uprights and 812 garage-forward pairs. Two more have no year. Each cell below gives the 5th percentile, median and 95th percentile of one half.

| Form | Width of a half | Depth |
| --- | --- | --- |
| double | 4.86 / 6.16 / 8.21 | 9.73 / 13.37 / 16.62 |
| back-split | 6.00 / 7.01 / 8.68 | 14.47 / 16.45 / 19.46 |
| upright | 5.26 / 6.30 / 8.15 | 8.95 / 10.75 / 13.62 |
| garage-forward | 5.52 / 6.37 / 8.37 | 10.18 / 14.32 / 17.54 |
| garage-link | 6.07 / 6.24 / 7.96 | 13.50 / 15.74 / 15.96 |

Always keep the real outline. Real halves differ in area by a median of 6 percent, so never mirror one onto the other.

For a missing year, find the Region's last photograph without the house and the first with it. Use the midpoint, rounded down. A house absent in 1967 and present in 1985 gets (1967 + 1985) / 2 = 1976. If no photograph can be read, use the median year of the five nearest dated pairs within 300 m, marked `inferred`, or send the pair to review if fewer exist.

### Heights

Use surveyed and laser heights first, through the shell generator's own rule. Only an unmeasured house uses these values. A storey is 2.741 from floor to floor and a basement 2.70.

| Form | Main floor above grade | Storeys above the main floor | Eave above grade |
| --- | --- | --- | --- |
| double | 0.60 | two full, one in the roof | 0.60 + 5.482 = 6.082 |
| back-split | 0.60 | one in front, one raised half a storey behind | 3.341 front, 4.7115 rear |
| upright | 0.45 | two full | 0.45 + 5.482 = 5.932 |
| garage-forward | 0.45 | two full | 5.932 |
| garage-link | 0.45 | two full | 5.932 |
| foundation-link | 0.45 | two full | 5.932 |

The floor heights of 0.45 and 0.60 are chosen because they make three and four risers of 0.15.

Every garage floor is 0.15 above grade, or h = −0.30, with two 0.15 risers up to the house. This is chosen because `select` in the door family's `fit.ts` throws when a sectional door has less than 0.45 overhead. The space above the 2.1336 door is 0.45 + 2.741 − 0.18 − 0.15 − 2.1336 = 0.7274. A garage floor level with the main floor would leave 0.4274 and fail. If a measured house leaves under 0.45, lower the garage floor to grade. If that still fails, omit the garage and review. A garage link's shared wall also breaks at the garage floor.

For a measured eave, subtract the 0.15 entry step and divide by two. If the result is at least 2.40, build two equal storeys. If it is less, keep the lower storey at 2.741 and put the rest in a low wall under the roof. The 2.40 limit is chosen because the 0.18 floor leaves 2.22, enough for a slider whose head is at 0.85 + 1.20 = 2.05. Karen Walk's block 1176821789 has an eave of 6.43 − 1.48 = 4.95, which gives (4.95 − 0.15) / 2 = 2.40, exactly two storeys. Central Street's block 220798641 has 7.48 − 2.76 = 4.72, which gives 2.285, so its upper wall is 4.72 − 0.15 − 2.741 = 1.829 high.

The eaves of a pair are continuous when the two main floors differ by 0.10 or less. Above 0.10, step the roof, wall and brick courses at the party line and show the taller side's end wall with a metal flashing. This is chosen because a 0.12 fascia hides 0.10.

### The six forms

**Double.** Use two brick storeys and a room in the roof. At 67–69 Ahrens, 2026 imagery shows one hipped roof cut off by a flat deck about 4.7 square, with two front dormers side by side and dark grey shingles across both halves. At 12.06 wide, the run to the deck is (12.06 − 4.7) / 2 = 3.68. A chosen pitch of 0.90 rises 3.312 and leaves standing room, so the deck is 6.082 + 3.312 = 9.394 above grade. If either plan dimension is 9.0 or less, omit the deck and close the hip normally. Put the dormers 1.60 wide with centres 1.90 each side of the party line, as read by eye from the image. The front doors sit nearest the party line under one shared porch. Other doubles have no dormers unless evidence shows them.

**Back-split.** Divide the depth in half. The front part has one storey at h = 0 to 2.741 over a basement. The rear part has a lower floor at h = −1.3705 and an upper floor at +1.3705, each half of 2.741. Seven risers of 1.3705 / 7 = 0.1958 connect each level. The rear lower rooms get hopper windows with sills 1.30 above their floor, or 1.30 − 1.3705 + 0.60 = 0.5295 above grade, so they need no window well.

Give the front part one low gable facing the street across both halves, with its ridge on the party line. Its rise is the wider half's width divided by four. The rear part has a ridge parallel to the street and slopes of one in four. At 96 and 98 Markwood the halves are 6.49 and 6.17 wide and 15.6 deep. The front ridge is 2.741 + 6.49 / 4 = 4.3635 above the main floor, and the narrower side slopes slightly more steeply, at 1.6225 / 6.17 = 0.263. The rear eave is 4.1115 and the rear ridge is 4.1115 + 3.9 / 4 = 5.0865. The front ridge runs back over the rear slope for (4.3635 − 4.1115) × 4 = 1.008 and ends in two valleys. This roof is inferred from vertical imagery, so replace it when a street photograph shows another.

Keep the front ridge at least 0.30 below the rear one. At d = 14.0 the rear ridge is 4.1115 + 3.5 / 4 = 4.9865, so the front may rise 4.6865 − 2.741 = 1.9455. That suits widths up to 7.78 at one in four. Lower the pitch for a wider half. If it would fall under one in six, which at this depth happens beyond 11.67, use a ridge parallel to the street on the front part too.

**Upright.** Use two storeys with ridges parallel to the street and a slope of one in three. For a depth of 9.555 the rise is 9.555 / 2 / 3 = 1.5925. The unmeasured ridge is 5.932 + 1.5925 = 7.5245 above grade. An observed centred gable over two adjacent doors, as at 29 and 31 Central, is an option called `centre-gable`.

**Garage-forward.** Put a one-car garage at each outer corner, 3.45 wide outside, projecting 1.50 from the front and reaching 5.50 of clear depth inside. Imagery of 177 and 179 Max Becker Drive shows this, with a central gable. Inside, 3.45 − 0.24 − 0.12 = 3.09 fits the door family's 2.7432 garage door with 0.152 reserved on each side, 3.0472 in all. Centre the door at s = w − 1.785. The central gable's half width is 0.55 times the narrower half. Give the main roof a slope of 5 in 12, chosen to look steeper than the 1970s forms. At 6.29 and 6.50 wide and 13.45 deep, the body behind the projection is 11.95 deep, the rise is 11.95 / 2 × 5 / 12 = 2.490 and the ridge is 8.422 above grade.

**Garage-link.** Turn the plan round so the two garages meet at the party line. They share a wall for the real shared length. Behind it, set each main body back 0.60 from the party line, which leaves a 1.20 gap. Each home has its own complete roof, brown and blue-grey at Periwinkle Street. A garage has 3.45 − 0.10 − 0.12 = 3.23 clear inside, and its door is centred at s = 1.715. The front door is centred at s = w − 1.10.

**Foundation-link.** Build two complete shells, two sets of outer walls and two roofs. Keep the real gap, which among the Westwood Drive links runs from 0.63 to 1.52. Join the foundations with one buried wall 0.20 thick and 3.0 long at mid-depth. Its top is 0.30 below the lower of the two grades at the gap. The length and cover are chosen, because the records do not describe the join. At 346 and 348 Westwood both homes have the garage on the right as seen from the street, so do not mirror this form. The garage projects 4.00 and has its own front gable.

If a half coded as a link shares the full depth, as on Activa Avenue, build the ordinary form chosen by the rule and keep `link` in the record.

### Fronts and openings

Use the catalogue sizes in [residential windows](residential-window-family.md) and the entry reservation of 0.9204 in the [door family](exterior-door-family.md). Unless a photograph says otherwise, fit the halves separately with these rules. Keep at least 0.20 of solid wall beside the party line and each corner, as the shell requires.

- **Ground floor, double, upright and garage-forward.** Centre the front door at s = 1.10. It fills s = 0.64 to 1.56. On an upright front, use a 2.400 picture window centred at w − 2.10 when w is at least 5.26. This leaves 0.40 beside the door at that limit. From 4.36 to 5.26 use a 1.800 slider at w − 1.50. Below 4.36 use a 0.800 casement at w − 0.90, which leaves 0.50 at the corner.
- **Double.** Use one 1.000 two-over-two window centred at w − 1.60 on the ground floor, and two upstairs at s = 1.10 and w − 1.60. If w is under 4.20, omit the inner upper window, since under 0.50 would remain between them.
- **Back-split.** Centre the door at w − 0.90 near the outer driveway. Centre a 2.400 picture window at s = 1.80, filling 0.60 to 3.00. The door begins at w − 1.36, so this needs w of at least 4.76 for a 0.40 pier. Use a 0.800 casement at s = 1.00 below that.
- **Garage-forward and garage-link.** Require w of at least 5.21. On the garage-forward front, w − 3.45 = 1.76 then leaves 0.20 beside the door. On the garage-link front the door begins at w − 1.56 = 3.65, which is 0.20 beyond the garage. A narrower half has no garage, takes the upright front and goes to review.
- **Foundation-link.** Put the garage in the right 3.45 of each front and centre the door 0.90 to the left of it. Put a 1.800 slider in the remaining wall if at least 2.60 is left, or a casement if at least 1.40 is left. A half narrower than 5.21 drops the garage.
- **Upper floor of two-storey forms.** Centre one 1.800 slider at w − 2.10. Add a second at s = 1.50 when w is at least 5.80. From 4.90 to 5.80 use a 0.800 casement at s = 1.10 instead. Below 4.90 use one slider in the middle of the half. The window family's own date rule sets the window type within these reservations.
- **Low upper wall.** Lower the slider's sill to 0.55. Its head is then 1.75, which fits under Central Street's 1.829 with 0.079 left. If less than 0.05 would remain, use a gable or dormer window only.

Resolve collisions between openings in the order door, garage, picture window, other windows. A window that does not fit moves inside its remaining strip, then takes the next smaller type, then disappears with a report. It never moves onto the neighbour's half.

Outer side walls get a side door only from evidence, plus one 0.800 window per storey at mid-depth where the gap to the next building is at least 1.20. Rear walls get a patio door on the main or rear upper level and one slider per other room. The inner faces of a link gap below 1.20 get no windows.

Hand porches and steps to [porches, steps and stoops](porches-steps-and-stoops.md). Doubles and centre-gable uprights want one shared porch with a rail on the party line and two finish ranges. Other forms want separate stoops. That spec's `planPorch(record, terrain)` has no field for a shared porch, a party-line rail or a finish per half. Until its owner adds them, use its porch, build only the rail as this item's trim, and list the difference in review.

### Original finish, then each owner's changes

First choose one original recipe for the pair from [facade material palettes](facade-material-palettes.md), using the pair ID and year. Follow its rule 6 by year: old masonry through 1949, postwar brick with aluminium above from 1950 to 1979, suburban brick and vinyl from 1980 to 1999, and the modern mix from 2000. Both halves share the first brick course and the horizontal starting point, so joints line up across the party line.

Then apply observed changes to each half. If nothing was observed, draw changes by construction year.

| Change to one half | Before 1980 | 1980 to 1999 | 2000 and later |
| --- | --- | --- | --- |
| New siding on the parts not built in brick | 0.30 | 0.10 | 0.02 |
| Painted brick | 0.08 | 0.03 | 0.01 |
| New windows | 0.70 | 0.45 | 0.05 |
| New front door | 0.65 | 0.45 | 0.10 |
| New porch rail, canopy or steps | 0.25 | 0.10 | 0.02 |

These rates are chosen, because windows and doors wear out sooner than cladding.

For the roof covering, make one draw for the pair. The halves of a joined roof differ with probability 0.20 if the house was built before 2007, and never after that. In the inspected crops, 2 of 10 joined roofs changed colour at the party line. Separate roofs on links differ with probability 0.60, chosen because both link pairs in the crops differed. Roof colours are charcoal 0.30, brown 0.30, grey 0.20, black 0.12 and red-brown 0.08. If a split pair draws the same colour twice, move the right half to the next colour in that order, returning from red-brown to charcoal.

Pairs coded 322 have one owner. Use the left half's draws for both halves unless evidence shows a difference. Protected heritage houses, such as 67 and 69 Ahrens, get only documented changes.

Make each draw from the UTF-8 text `semi|CITY|PAIR|SIDE|FIELD`. CITY is `Kitchener` or `Waterloo`. SIDE is `pair`, `left` or `right`. FIELD is `roof-split`, `roof`, `siding`, `paint`, `windows`, `door` or `porch`. Compute the 32-bit FNV-1a hash with offset 2,166,136,261 and prime 16,777,619. Then mix it with XOR shift right 16, multiply by 0x85EBCA6B, XOR shift right 13, multiply by 0xC2B2AE35 and XOR shift right 16, all unsigned 32-bit. Divide by 4,294,967,296. A change happens when the draw is less than its probability.

Installation year is y0 + floor(draw × (2021 − y0)), using field `year-CHANGE`. Here y0 is the larger of 1980 and construction year plus 10, but no more than 2020. A 1972 house gets a year from 1982 to 2020 and a 2015 house always 2020. Pass that year to the window and facade owners to choose material and colours. The draws never read the clock.

### The line between owners

Paint, siding, shingles, gutters and fascia stop at s = 0, and a real joint covers the change.

- Shingles meet in a straight cut line. Put a 0.10 metal strip under the joint and leave a 0.006 step where thicknesses differ. Never blend the colours.
- Painted brick stops in the nearest vertical mortar joint, so alternate courses may step by up to half a brick, always within 0.11 of the line. No other finish follows the bond.
- New siding ends in a channel 0.03 wide. If only one half was re-sided, its face stands 0.025 forward and the channel returns to the old face.
- Eavestrough is continuous on an unchanged joined eave. When either half gets a new roof, end both runs with caps 0.02 apart at the line, and give each half its own downspout at the outer corner.
- A shared porch rail belongs to the pair and may differ in paint on its two faces.

### Performance

These chosen limits cover only this item's joints, flashings, front-gable trim, brackets, fascia returns and shared rail. For one pair they are 12,000 triangles and 4 draws at full detail L0, 3,000 and 2 at L1, and 600 and 1 at L2.

The largest close group in the loaded map is nine pairs. Kitchener will show more, so use a chosen worst view of 40 pairs with 8 at L0, 12 at L1 and 20 at L2. That is 96,000 + 36,000 + 12,000 = 144,000 triangles and 32 + 24 + 20 = 76 draws. One shadow pass doubles this to 288,000 and 152. Trim textures may use at most 1.0 MB of compressed GPU memory, shared by all pairs. Facades and roofs use existing materials, so pairs add no other textures. Update no idle pair per frame.

## States and edge cases

- **Two homes in one outline.** Join the address points to the outline. Use the lot line as the party line when it crosses the outline from front to rear. Otherwise split halfway along the front and mark the position `inferred`. Address points identify the homes and do not locate the wall.
- **An address point outside its outline.** Match through the parcel first, then the nearest residential outline within 3.0. The points of 41A and 43A Karen Walk need this step. Two outlines at equal distance go to review.
- **Two outlines.** Join them when their edges lie within 0.30 for at least 1.5 of length and both have a semi or link code. Close a gap of up to 0.30 in the plan by moving both edges to the middle. Never move an outer wall.
- **Three outlines in a chain.** Ten Kitchener outlines coded 311 touch two others. Review the whole group.
- **One half without a partner.** Keep the current building and review it. Never invent the other half.
- **More than two addresses.** Review the 22 Waterloo footprints with three to seven semi-coded points.
- **Townhouse complexes.** Six blocks on State Court and State Street are tagged `terrace`, yet each is coded 311 and touches one other. Build them as pairs.
- **Conflicting years.** One hundred Kitchener pairs have years more than five apart, such as 1984 and 1972 at 96 and 98 Markwood. The massing uses the earlier year and each half draws with its own. A pair with only one half older than 1946 goes to review as a possible rebuild.
- **One half demolished, enlarged or rebuilt.** Remove or replace only that unit. The surviving half keeps the party wall, which becomes an outside wall with its finish and weather flashing. A mapped addition is an extra volume of its unit and never crosses the line.
- **Different heights or fronts.** Close the exposed side of a forward half with 0.24 exterior wall up to the party wall. Real depths differ by a median of 0.03 and a 95th percentile of 1.93.
- **Damage in one half.** A unit revision names only that unit's parts. The party wall, joint strip, buried link and shared porch use the pair's revision. If a party wall panel breaks, open it once and expose both finishes. If one half collapses, the other stands unless the structural service moves its load too.
- **Contact.** A player or vehicle that strikes a sound wall stops or deflects, and the wall does not move. A part that breaks takes momentum from the striking body once, through [physics](physics-and-ragdoll.md). The capsule radius is 0.29, but `Physics.move` uses 0.30, so a 0.63 link gap leaves 0.05 or 0.03 to spare and a 0.57 gap stops the player. Put collision faces exactly on the wall faces, because the 0.105 radius of today's wall barriers would close the 0.63 gap.
- **Renovation during play.** Prepare the new parts for the named half, then replace them in one frame. If one part fails, keep the old half. An open door or a person on the porch delays the porch until it is clear.
- **Loading and late results.** Publish both halves, the shared wall and collision in one frame, or publish nothing. A foundation-link may publish one home alone if the other home's page is not loaded. A late result from a cancelled or older generation is disposed without changing the scene.
- **Page edge.** Give the pair to the page of its smaller outline ID, and load and unload the halves of a joined pair together.
- **Restart.** Save only per-unit and pair revisions and player-made changes. The damage model saves broken parts and the door family saves its doors, so never store those states twice. Rebuild unchanged parts from the ID. The host refuses a whole record when `accepts` returns false, so `accepts` checks only the outer shape and this item refuses single rows with an unknown part. A reload during a renovation returns to the last published revision.
- **Bad input.** Reject an outline with crossing edges, a non-finite number, a half narrower than 3.60 or a unit below 20 m², both chosen just below the smallest real half. Report the field and keep the old building.
- **Unusual forms.** L-shaped plans and bent party lines keep their outline. Use a hip or flat roof if the normal roof does not close.
- **Weather, seasons and night.** Forward wetness, snow, dirt and lights by unit. One home can be dark while the other is lit. Snow crosses a joined roof without a gap.

## Interfaces

### Files and entry points

Put runtime code and tests in `src/things/semi-detached-houses/`, the Blender script, data selector and check command in `tools/things/semi-detached-houses/`, and exports in `public/assets/things/semi-detached-houses/`. Make every mesh from the script and export GLB on Ralph. Export a Thing with the ID `semi-detached-houses` from `thing.ts`. List only built items in `requires`, because the host refuses to start when a required ID is absent. A `setup` that throws or rejects stops every Thing and the map, so catch this item's own data and model failures and return a service that publishes nothing.

The shell, roof, window, facade, porch and housing registry items had only specs on 24 December 2026, so check again. The other Things named here exist in code. The `planShell` in `src/things/interior-shell-kit` makes rooms and is a different function.

1. `planSemi(pair, terrain, options)` returns an immutable plan or named errors. The plan has pair ID, form, party line, two units, shared parts, draws, finishes and a source with date for each value.
2. `semiKit(plan)` returns the records for `planShell(record, terrain, kit)`, `planRoof(record, volume, options)`, `planWindow(request)`, `resolveFacade(request)`, `ExteriorDoors.bind(owner, revision, records, options)` and `planPorch`. It returns one shell record for an ordinary pair or garage link and two for a foundation link.
3. `stageSemi(manifest, instance, state, signal)` returns a batch with publish, rollback, snapshot and dispose. It joins the shell transaction.
4. `semi(id)` returns the committed snapshot or null. A unit ID returns its pair and side. `applySemiUnit(unitId, revision, patch)` and `applySemiPair(pairId, revision, patch)` accept only the next revision. After a gap they reject the change and ask for a snapshot. They reject an unknown field, part or change kind by name.
5. `onSemi(listener)` returns an unsubscribe function, catches each listener's error after the commit and sends ready, changed, failed, cancelled and removed with pair ID, unit ID if any, generation and revision.
6. `semi.mjs select --out DIR` writes pairs, corrections, exclusions and the review queue. `semi.mjs build --input FILE --out DIR` and `semi.mjs check --case N --out DIR` build and verify.

Use the asset pipeline's `readAsset`, `loadLevel`, `partsFor`, `shapesFor`, `socketsFor` and `costFor`. Register colours once with `registerFinish(id, parent, overrides)` and unregister them at disposal. Use the pipeline's `section` budget class, the smallest that holds 12,000 / 3,000 / 600 triangles. Register breakable trim with the damage model's `registerPart(record, binding)`, using a known profile, because an unknown one becomes masonry with a warning. The detail-level Thing has a different `registerPart(record)`. `ExteriorDoors.bind` throws at once for bad records and rejects its `ready` promise when a model fails, so handle both.

Supply unit facades, roof ranges, attachment runs and the address side to painting, seasonal lights, property condition, civic numbers and parcel delivery, dwelling IDs to [housing registry](housing-registry.md), and garage and front door positions to [residential lots](residential-lot-layout.md) and [driveways](residential-driveways.md).

### Type evidence

Keep an input snapshot with its retrieval date and SHA-256 in `tools/things/semi-detached-houses/`. All counts here apply to the December 2026 data. Write type corrections for [building classification](building-classification.md) as evidence rows with city, address, code and date. Its service only reads (`get`, `inArea`) and cannot accept them today. Do not edit its export here. Until its owner imports them, this item's selected list takes precedence only for the IDs in it.

Rank the evidence as observed or surveyed, then assessment code, heritage register use and map tag, each with matching geometry. Geometry alone only creates a review candidate. A register row that says DUPLEX is not a semi.

### Existing code

Keep [city homes](../../src/city-homes.ts), [city skin](../../src/city-skin.ts), [city roofs](../../src/city-roofs.ts), [buildings](../../src/buildings.ts), [skyline](../../src/city-skyline.ts), [aerial](../../src/aerial.ts) and [city windows](../../src/city-windows.ts). Delete nothing. Buildings that are not adopted must keep byte-identical plans. `homeEntries` in `city-homes.ts` stays the fallback. It returns one entrance for both homes checked here, and several for garage homes and terraces over 12 m wide.

The [attic-gable house](house-berlin-vernacular-attic-gable.md) specifies a set of adopted building IDs. Use that set if it has been built, otherwise add it in Milestone 1. That spec hides barriers by setting `breached`, which the damage model resets, so move the set to the `adopted` flag below. On publication, suppress all old copies in one frame, for both outline IDs of a two-outline pair. Restore them on rollback.

- `Architecture.update(x, z, force)` in `src/buildings.ts` must skip adopted IDs and release live copies. The game calls it about every 0.133 s without `force`, and it then rebuilds only when the near list changes and within 3 ms. Publish and rollback must therefore call it themselves with `force`. A distant capture camera has its own `Architecture`, which reads the same set but updates before `observe`, so it shows a change one tick later. `viewCast` ignores a building that is not live, so the pair supplies its own camera obstruction.
- Wall barriers in `src/physics.ts` whose `owner.b.id` is adopted get a separate `adopted` flag. Do not use `breached`: the damage model writes it and resets it on release (`damage-model/world.ts`). Test the flag in `Bounds.blocked` and `Bounds.adjust` in `src/physics.ts`, `grid` in `physics-and-ragdoll/world.ts`, `wall` in `audio-system/geometry.ts`, `clear` in `interaction-arbitration/geometry.ts`, `navigation/rooms.ts` and `door-handling/residents.ts`. Also test it in `hits` in `perception/scene.ts`, or hidden walls still block residents' sight and sun, and in `night-light-rendering/field.ts` and `occlusion.ts`, or they still block lamps. World streaming makes new barriers with each page, so set the flags again each time.
- The lamp field and audio geometry cache walls. Call the lamp field's `clear()`. Audio's cache is private, so add a public clear. Audio also takes floors and roofs from `plan.blocks`, so skip adopted blocks there.
- `shell()` in `damage-model/catalogue.ts` makes every owned wall a breakable part. Skip adopted buildings, and make `damage-model/world.ts` synchronise on publish and rollback, because today it does so only when streaming changes.
- The physics service caches world shapes, and its `refresh()` is private. Add a public `refreshWorld()` that calls it, for use after the flags change. Do not hide the old walls with `solver.replaceWorld(id)`: it takes one barrier face ID, not a building ID, and throws if a door or damaged wall already masks that face.
- `CitySkyline` omits buildings under 12 m, which includes every loaded pair. Add the skip for taller ones.
- `Aerial` is built anew for each trip and leg. Its constructor and `paint` must skip an adopted block and its contact shadow and draw this pair's L2 volume. A trip under way keeps the set it started with. Keep every random draw the block uses today, or later blocks change.

Check these users before changing the old drawing. In `src/`: `graphics.ts`, `main.ts`, `sound.ts`, `venues.ts`, `city-facades.ts`, `city-portico.ts`, `city-residence.ts`, `city-store-walls.ts`, `city-lester-front.ts`, `city-albert-towers.ts`, `city-icon.ts`, `camera.ts`, `camera-mesh.ts`, `close-view.ts`, `districts.ts`, `interiors.ts`, `layout.ts` and `physics.ts`. In `src/things/` they are `world-streaming/local.ts`, `sky-and-atmosphere/{flight,geometry}.ts`, `time-of-day-lighting/flight.ts`, `surface-weather-layer/rig.ts`, `damage-model/world.ts`, `level-of-detail/street.ts`, `exterior-door-family/{bodies,qa,storefront}.ts`, `door-handling/{acoustics,district,mounts,telescope,world}.ts`, `audio-system/qa.ts`, `capture-harness/browser.mjs` and the barrier readers above. The tools are `city-map`, `city-profiles`, `city-verify`, `city-skyline-check`, `city-access`, `city-address`, `city-courts`, `city-pitch`, `signage`, `world/band`, `world/restore-bays`, `survey/grade`, `survey/occlusion`, `survey/roof-model`, `survey/soffit`, `things/damage-model/audit.mjs`, `things/door-handling/coverage.mjs` and the checks of the Things above. The tests are `city*.test.mjs`, `household-play.mjs` and every other test that builds `Architecture` or reads `plan.blocks`, such as `household`, `west-houses`, `west-villas`, `albert-392`, `perimeter`, `shops` and `door-distance`.

### Missing dependencies

- Without the shell, roof, window or porch kit, the private fixture uses labelled local adapters with the same records, plain frames and empty porch spaces. Real addresses keep the old building.
- Without facade materials, use chosen flat colours in the fixture. Use #994F39 brick, #C49C62 buff and #D8D6CC siding.
- If a door model fails, keep the last complete pair. In the fixture show a labelled closed panel.
- Without interiors, keep the doors locked. Do not open a door onto an empty shell.
- Without streamed Kitchener pages, write the placement data and stage nothing there.

## Coverage

### Kitchener

The query returned 5,017 outlines with code 311, 104 with 322, 71 with 305 and 27 with only the occupancy label, 5,219 in all. Give every outline one result.

- 2,542 mutual pairs with two touching outlines account for 5,084 outlines.
- 77 outlines coded 322 touch no other and hold both homes. Their median area is about 150 m². Split them.
- 15 link outlines touch no other. Match them as foundation links by address and the nearest coded neighbour within 1.60, just above the largest measured gap of 1.52.
- The other 5,219 − 5,084 − 77 − 15 = 43 go to review. They include outlines that touch two others and single halves.

The codes describe about 5,017 + 77 × 2 + 27 = 5,198 semi homes, and 71 links make 5,269, 151 below the census. Never create homes to match it.

The register adds 67 and 69 Ahrens, 78–80 Ahrens, 16 and 18 Miehm Place, 111–113 Joseph, 159–161 David, 277 Victoria North, 54 Mansion, 21 Oak, 17 Hilda, 24 and 26 Seneca and the 1947 semis near Lorne Crescent and St Clair Avenue.

### Waterloo

Active address records place code 311 on 1,982 parcels, 322 on 15 and 305 on 250, or 1,982 + 15 × 2 + 250 = 2,262 homes.

Of 2,277 coded address points, 2,010 fall inside 1,145 footprints larger than 35 m². Of those, 790 hold two points, 333 one and 22 three to seven. Split the 790 as whole pairs. Match the 333 to a touching coded neighbour, and use the parcel or nearest-outline step for the 267 points that miss. Review whatever remains.

Waterloo's footprint layer has no year or type. Date these pairs from the Region's photographs.

### The loaded map

Twenty-two loaded blocks are typed as semis. Only 1561473332 at 104 Dawson Street has a semi code. Eleven are coded detached, 5 student housing, 1 rooming house and student housing and 1 duplex, so correct those 18. Review the 3 without an address point.

Twenty-five loaded blocks carry semi codes. They make 19 pairs, or 38 homes, from 23 blocks. The other two go to review. Building classification types only 1561473332 of those 23 as `semi`. It types 10 as `education`, 6 as `row`, 5 as `detached` and 1 as `apartment`, so write 22 more corrections, 18 + 22 = 40 in all.

- **One outline, 15 pairs.** 362/364 and 358/360 Vogel Place are 1176821680 and 1176821679. 5/7 Menno Street is 243697039. 27 Euclid with 95 Dawson is 740024344. On Karen Walk, 46A/B, 44A/B, 42A/B, 40A/B and 38A/B are 1176821789 to 1176821793, and 45A/B, 43A/B and 41A/B are 1176821781 to 1176821783. 32A/B Helene Crescent is 763981783. 29/31 Central Street is 220798641. 55/57 Dorset Street is 239780410.
- **Two outlines, 4 pairs.** 102/104 Dawson are 243697004 and 1561473332. 2/3 State Court are 751196911 and 751196912. 10/11 State Court are 751196919 and 751196920. 242/244 State Street are 751196903 and 751196904.
- **Review.** 243697001 at 20 Avondale Avenue North has no known touching partner. 243698121 at 25 Spring Street West has code 322 but one address.

Only 5/7 Menno and 29/31 Central lie inside the walkable boundary of 1,300 m. The other 17 are scenery beyond it. Publish all 19, but do not open doors or test walking at the 17 until the boundary moves.

### Outside the loaded map

Kitchener and outer Waterloo are not loaded. `insideWorld` in `src/geo.ts` limits the player to about 1,300 m around (−21.24, 30.51), and `walk.go` throws outside it. 67–69 Ahrens is at about (4,208, 1,707), 96/98 Markwood at (970, 2,997), 177/179 Max Becker at (2,910, 7,387), 164/168 Periwinkle at (2,404, 7,571) and 346/348 Westwood at (319, 3,128). Finish their placement records now and publish them when the streaming, terrain and boundary owners supply those pages.

## Art direction

A pair must first read as one building and then as two homes. Keep the brick courses, eave line and window spacing common to both halves, and let later changes break that order.

Use ordinary materials with small signs of age. Do not raise a wall above the roof between the halves, because the inspected photographs show none.

A double is tall and hipped. A back-split is low in front and higher behind. An upright pair is a plain box with a shallow roof. A garage-forward pair has two outer garages. A garage link has two garages together and a dark slot behind.

From 60 m the player should still see two entrances and any roof split. From 250 m the changed roof colour, garages and gaps must remain at reduced detail. Compare brick, trim and wear, but not shape, with the `bay` house in [art-reference-set](art-reference-set.md).

## Milestones

```json
[
  {"title":"Six pair forms and the shared wall","goal":"Plan and show the double, back-split, upright, garage-forward, garage-link and foundation-link forms in a private fixture through the shell, roof, window and door kits or their labelled adapters. Add the selector for loaded pairs, the check command, the set that hides replaced buildings, and one real pair at 29 and 31 Central Street once the dependency kits exist."},
  {"title":"Two owners in one building","goal":"Give each half its own siding, paint, roof covering, windows, door, porch and saved state, with exact joints at the party line, separate damage, safe loading and detail levels that look identical."},
  {"title":"Semis and links across both cities","goal":"Publish all 19 coded pairs in the loaded map, write the 40 type corrections, and finish placement records, exclusions and review lists for every coded home in Kitchener and Waterloo. Real streets beyond the loaded map appear when their pages and boundary exist."}
]
```

## Acceptance checks

### Common setup

Milestone 1 provides `check --case N --out DIR` and a private probe with reset, stage, ready, snapshot, plan, ray, sweep, observe, restore and dispose. Milestone 2 adds unit state, codes, unit lights, fault, hold, release and forced detail. Milestone 3 adds address lookup and audit. Register the probe with `registerCapture('semi-detached-houses', adapter)` from `src/things/capture-harness/thing.ts`. None of these checks has been run.

Unless a check says otherwise, use the capture harness with `version` 1, an `id`, `device` `desktop`, `viewport` [1440, 900], `when` `2026-10-06T13:00:00-04:00`, `sky` `Clear`, `seed` 37, `inputs` empty, `video` false and `wait` with `game`, `fonts`, `terrain`, `pose` and `semi-detached-houses/ready`. Each case also needs an even `ticks` from 2 to 216,000, increasing `stills` and one to eight `cameras`. Positions are metres east and south, and angles are radians. A tick is 1/60 s. Pass timed operations in `fixtures` under the key `semi-detached-houses`, since a case cannot call the probe halfway through.

**Fixture lot.** Use lot 222365343 at 134 Iroquois Place and hide only that building. Its front has its midpoint at (−239.85, 551.18), outward normal (−0.585, 0.811) and rightward direction (0.811, 0.585). Put the party line at the midpoint, or the middle of the gap for a foundation link. The front edge is 22.436 long. By map data, every fixture footprint there, including garage projections, meets no other building. Use grade 4.87, the highest value along the front, as the datum.

- **P, player view.** Pose [−252.72, 569.02, −0.625, −0.08], 22 m in front, with the game's 55 degree view.
- **V, wide view.** A `fixed` camera at (−260, 27, 566) in east, height and south, yaw −0.8770, pitch 0.5285.
- **F, overhead view.** A `fixed` camera at (−236.34, 60, 546.31), yaw 0, pitch π/2.

**Central Street.** The front of block 220798641 is 11.61 wide with its midpoint at (1310.03, 16.00) and outward normal (0.1903, −0.9817). The depth is 11.48. Number 29 is `left`, on the east. For the player view use pose [1312.69, 2.26, 2.9501, −0.08], 14 m in front on the street. For the wide view use a `fixed` camera at (1290, 24, −8), yaw −2.5733, pitch 0.4884, aimed at the middle of the house at height 5.34. By map data both positions are inside the world, no building crosses either view, and the ground is 1.41 at the front and 1.23 at the player. Trees and parked cars were not checked.

The harness runs only on localhost with `?qa`. Fixed cameras use a 56 degree lens and absolute heights and may stand outside the world, but the player may not. The harness awaits the adapter's `prepare(params, seed)` and `ready(name)` before tick 0, then calls `observe(tick)` after each step and before the picture. `observe` cannot wait and must return plain JSON, so load every form and state in `prepare` and only publish it when its tick arrives. The harness hides nothing, so the adapter hides residents, vehicles, clouds and named buildings in every `Architecture` instance, and loads pairs near each camera as well as the player. `registerCapture` exposes nothing to a page, so also offer the probe as `window.semiProbe` under `?qa`.

For each operation, capture just before it and 30 ticks after it. After the last operation, restore the old building and require the frame to match a control take from the same tick. The harness stops on a page error, reload or failed request, so those checks drive their own Playwright page with `prime` and `settle` from `src/things/capture-harness/browser.mjs`.

1. **Milestone 1. Six silhouettes.** In the fixture, stage one form every 120 ticks from tick 60 in the order double, back-split, upright, garage-forward, garage-link and foundation-link. Use left and right widths of 6.28 and 5.78, 6.49 and 6.17, 6.90 and 6.90, 6.29 and 6.50, 6.16 and 6.16, and 7.50 and 7.50. Use depths of 14.25, 15.6, 9.555, 13.45, 15.8 and 10.0. The fifth shares 6.30 of wall and the sixth has a gap of 1.27. P and V must show six different shapes, each with two front doors, and F must show closed roofs. Within 0.002 m, the exported heights above the 4.87 grade must be 9.394 for the double's deck, 0.60 + 4.3635 = 4.9635 and 0.60 + 5.0865 = 5.6865 for the back-split's front and rear ridges, 7.5245 for the upright ridge and 8.422 for the garage-forward ridge. The last form's total width must be 7.50 + 1.27 + 7.50 = 16.27. No exported shell may have an open edge or a duplicated coplanar face.

2. **Milestone 1. Party wall.** Stage the upright pair with equal floors at 1 s and with the right floor raised 0.40 at 3 s. Require 4 and then 8 wall pieces with breaks at the heights listed in this spec. Each piece must have one physical owner and two finishes. At 5 s cast rays through the party line every 0.25 m from the basement floor to the roof. Every ray must hit exactly one wall 0.20 thick, within 0.001 m, with no opening. Sweep a capsule 1.74 high and 0.29 in radius from a left room toward the right at 2 m/s for 2 s. It must stop with no more than 0.005 m of overlap, and the wall must not move. P and V must show the roof level in the first state and a 0.40 step with flashing in the second.

3. **Milestone 1. Form rule and opening limits.** Plan without rendering at each boundary. With d = 10.0, a shared length of 5.99 must give `garage-link` and 6.00 an ordinary form. With y = 1972, depths of 13.99 and 14.00 must give `upright` and `back-split`. Years 1945, 1946, 1989 and 1990 with two storeys and d = 10.0 must give `double`, `upright`, `upright` and `garage-forward`. Fit upright halves at widths 3.87, 4.36, 5.26 and 17.11 and require casement, slider, picture and picture windows on the ground floor. Garage-forward at 5.20 must report a width failure and use no garage, and 5.21 must have one with 0.20 beside the door. Then stage the 3.87 pair and capture P and V. Every opening must have at least 0.20 m of wall at the party line and corner.

4. **Milestone 1. Links above and below ground.** Stage the foundation link with its 1.27 gap. P and V must show ground and sky between two complete houses, with no joining roof or wall. A ray along the middle of the gap from front to rear at 1.0 above grade must hit nothing. A vertical slice at mid-depth must find one buried wall 3.0 long, with its top 0.30 below the lower grade. The standing capsule must pass through gaps of 1.27 and 0.63 and stop at 0.57. Then stage the garage link. Its garage floors must be 0.15 above grade with 0.7274 clear over each 2.1336 door, within 0.002 m, and `select` in the door family's `fit.ts` must accept both. The slot behind the shared 6.30 must be 1.20 wide within 0.002 m, and each garage must have a door 2.7432 wide with at least 0.152 free on both sides, 3.0472 in all, inside its 3.23.

5. **Milestone 1. Central Street.** Wait until the shell, roof, window, door and facade kits have real exports. If one is missing this check is blocked. At tick 0 capture the old house in the player and wide views. At tick 60 publish block 220798641 with the centre gable. At tick 120 capture again. The old view must have one entrance and the new one two, 1.10 each side of the party line, below one gable. The outline must stay within 0.01 m, each half must be 5.805 wide and the upper wall must be 1.829 high. Walk the player into the front wall for 2 s and require a stop. Roll back. The old picture and collision must return in the same frame for the player and by the next tick in the wide view.

6. **Milestone 2. Two different halves.** Stage the back-split from check 1 with city `Kitchener`, pair ID 975 and year 1972, using no observed changes. Its roof-split draw is 0.1009, below 0.20. The left half must get a grey roof, new windows and a new door, and the right half a charcoal roof, new siding, original windows and a new door. P, V and F must show the roof colour change at the party line. Sample roof triangles 0.05 m each side and require only the correct colour, with no triangle crossing the line. Brick joints must line up across it within 0.001 m. The new siding channel must be 0.03 wide and the new face 0.025 forward. Apply a red door to the left unit at 3 s. Every right-half part ID, material and pixel mask must stay the same.

7. **Milestone 2. Variation counts.** Plan pair IDs 1 to 1,000 in `Kitchener`. For joined pairs built 1972, require 184 split roofs. Over the 2,000 halves require 580 new siding, 153 painted brick, 1,397 new windows, 1,317 new doors and 523 new porch parts. At least one listed change must differ within 931 pairs. For 1994 the same seven counts are 184, 191, 47, 912, 911, 230 and 889. For 2010 they are 0, 42, 15, 94, 194, 48 and 314. For links built 1972, 574 roofs must differ. A script of the rule gave these counts. Reverse the order and require identical plans. Give ID 975 code 322 and require both halves to match. Stage 1972 IDs 1, 30 and 45 at 1 s intervals and capture P and V. ID 1 must have one grey roof. IDs 30 and 45 must each be charcoal on the left and brown on the right, 45 because it draws charcoal twice.

8. **Milestone 2. Damage and saved state.** Stage check 6's pair. At 5 s break the left picture window. At 6 s remove one ground-floor party wall panel. At 7 s remove 1 m² of right siding. P and a camera 4 m from each part must show only the named change. A ray through the removed panel must enter the other room after passing two exposed finishes, and rays through neighbouring panels must still stop. Require revision 1 for the left unit, the right unit and the pair. Send left revision 3 and require rejection. Save and reload in a separate Playwright page. A reload removes the fixture, so stage the same pair again through the probe before restoring. Require the same three absences once each. A saved row with an unknown part must be refused while the other rows load.

9. **Milestone 2. Loading and failure.** Run this in a separate Playwright page, and let the probe log each frame's published parts. Hold the right half's window file and cancel at 1 s. Stage a replacement at 2 s, then release the late file at 4 s. Require one cancelled event, one ready event and one pair. At no frame may one half of an ordinary pair appear alone. Next, fail the shell, roof, window, door, porch and trim files one at a time during a left-half renovation. Wait for each failed event, since a door may retry for up to 18 s. Then P, V, collision rays and draw counts must match the last good pair. Make this item's data file fail at startup and require an empty service, its old buildings and a running map. Dispose twice and require one removed event and no geometry or texture owned by the pair.

10. **Milestone 2. Identical detail levels.** Use check 6's back-split and check 1's garage-forward pair and foundation link. For each, make one take with L0 forced and one with each reduced level forced through the probe, because the detail service can force only L0. Put cameras 30, 74, 160 and 250 m from the front midpoint, along the normal and 45 degrees to each side, 1.7 above local ground and aimed at height 8.87, 4 m above the datum. By ground data the absolute camera heights left, centre and right are 6.30, 7.45, 6.63 at 30 m, 8.34, 12.33, 8.09 at 74 m, 13.90, 19.27, 14.38 at 160 m and 18.67, 9.52, 14.55 at 250 m. Split the 12 cameras into two cases because one case holds eight. By map data, buildings block eight of these views, so hide every blocker in both frames. Repeat at 13:00 and at `2026-10-06T22:00:00-04:00` with only the left home lit. At the same tick every pixel must be within 2 of 255 in each sRGB channel, including shadows, and outline masks must be identical. A reduced level that fails at a projected size must not be selected at that size or larger. One pair must stay within 12,000, 3,000 and 600 triangles and 4, 2 and 1 draws.

11. **Milestone 3. Loaded pairs and labels.** Run `select` twice from clean folders on the December 2026 snapshot and require identical bytes. Require 19 pairs from 23 loaded blocks, 38 unit records with 38 different addresses, and two blocks in review. Of the 22 blocks labelled semi, require 1 kept, 18 corrected and 3 in review. Require 22 more correction rows that make the other pair blocks `semi`, from 10 `education`, 6 `row`, 5 `detached` and 1 `apartment`. Check this item's rows, not `building-classification`, which has no import yet. Then repeat check 5 at 5 and 7 Menno Street. Its front is 10.26 wide with its midpoint at (1085.30, 843.60) and normal (0.8661, −0.4998). Put the player 14 m out at [1097.43, 836.60, 2.0942, −0.08] and a `fixed` wide camera at (1111.28, 22.83, 828.61), yaw 2.0933, pitch 0.5092, 30 m out and 25 m above the front grade of −2.17. For the 17 pairs outside the walkable boundary use fixed cameras and leave the player at Menno Street. At 46A/46B Karen Walk place one at (−262, 30, 1391), yaw −1.1482, pitch 0.3855. It must show charcoal shingles on the left, north half and brown on the right, because these are observed colours. Each pair must have one owner and no old copy from the ground or the air.

12. **Milestone 3. City totals and protection.** From the snapshot require 5,219 Kitchener outlines, made of 5,084 in touching pairs, 77 whole pairs, 15 separate links and 43 for review. The touching pairs must divide into 34, 31, 730, 933 and 812 by form, plus 2 that need a year. In Waterloo require 2,277 coded points and give each one published, paired, excluded or review result. No code 309 record may be selected. No owner or mailing field may occur in any output. No home may be added or removed to match the census. Compare all unadopted building plans before and after and require zero changes. When a needed Kitchener page exists, visit the five addresses under "Outside the loaded map". Compare a player view from the opposite pavement and a wide view from 45 m away and 28 m high with a dated photograph. Cross the page edge three times and require both halves to return together. This last part is blocked today.

13. **Milestone 3. Performance.** On Ralph, outside the capture harness, use `window.semiProbe` to stage 40 copies of check 6's pair around (230, −1140). Put them in five rows of eight facing south, with party lines at x = 174 + 16k for k = 0 to 7 and fronts at z = −1090, −1115, −1140, −1165 and −1190, each at its own highest front grade. In that order the first 8 use L0, the next 12 L1 and the last 20 L2. By map and collision data no building, tree, water or barrier lies under the rows, and the ground runs from 9.57 to 13.70. After the freeze, the probe holds the game camera at (230, 50, −995), yaw 0, pitch 0.282, 55 degrees, which frames all five rows by projection. Compare with the same scene with this item's parts hidden. `renderer.info` counts every pass, so subtract the hidden counts, first with shadows off and then on. Require at most 144,000 triangles and 76 draws, then 288,000 and 152. Do not use `prime`, because it replaces `performance.now`. Call `walk.freeze(true)`. For each scene call `walk.render()` for 300 warm-up frames and 1,200 measured frames, and alternate the order three times. Finish graphics work before stopping each timer. Record the hidden scene as the baseline, since none has been measured. The item may then add at most 1.5 ms to the median and 2.5 ms to the 95th percentile, both chosen. Trim texture memory must be at most 1.0 MB. Then unfreeze and walk east from (170, −1082), yaw −π/2, for 60 s at the game's walking speed of 1.93 m/s, 115.8 m to x = 285.8, in the player view. By collision data that line is clear and dry. Record every frame longer than 33.3 ms and its cause.

## Out of scope

- Rows of three or more homes: `freehold-row-townhouses` and `stacked-back-to-back-townhouses`.
- Duplexes, student rentals and rooming houses: their own kits.
- Detached back-splits and suburban houses: `house-split-level-raised-ranch` and `house-2000s-2010s-suburban`.
- Lots, fences, driveways and planting: the residential lot and driveway items.
- Porch structure: `porches-steps-and-stoops`. Civic numbers: `house-numbers-and-mailboxes`.
- Rooms, residents and ownership: the interior and housing systems.
- Collapse, fire and debris motion: the destruction and physics systems.
- The world boundary and Kitchener terrain: the map and streaming items.
