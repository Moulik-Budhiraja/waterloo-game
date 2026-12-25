# Colonial Revival two-storeys and Dutch gambrels, 1960s to 1980s

## Summary

This kit builds the symmetrical two-storey houses that fill Colonial Acres and recur in Westmount, Beechwood and Kitchener's subdivisions of the 1960s to 1980s. It makes a side-gabled centre-hall house, a Dutch gambrel with dormers and a steep dormered side gable behind a full-width porch. It owns their massing, window rhythm, columns, pediments, surrounds, cornices, shutters, garage arrangement and address selection. Other kits, most not built yet, supply walls, roofs, windows, doors, porch decks and facade materials. It records how sure the game is of each address, and never relies on a street name alone.

## References

All pages were read by 23 December 2026. A page with no date of its own is marked undated.

1. [The Hidden Gems of Waterloo, our residential architecture](https://waterlooheritage.com/2018/09/28/the-hidden-gems-of-waterloo-our-residential-architecture/), 28 September 2018. It names Colonial Acres, Westmount, Beechwood and the designer Charlie Voelker. It lists Tuscan porch columns, simple eave cornices, pediments, dormers, snap-on glazing bars, attached garages and the gambrel of the Dutch subtype. Take the features.
2. [Colonial Acres photograph from that article](https://waterlooheritage.com/wp-content/uploads/2018/09/colonial-revival.jpg), published in 2018. This is the main reference for the Dutch form. It shows brick under a dark gambrel, two gabled dormers with cream siding, dark shutters, a white door with a transom and pilasters, a ridge chimney at the garage end and a side wing with two garage doors and a small white cupola.
3. [Upper Beechwood listing](https://elitere.ca/our-listing/upper-beechwood-sold/), 4 June 2026, and [its front photograph](https://elitere.ca/wp-content/uploads/2026/06/homes-sold-in-upper-beechwood-1.jpg). The page calls the house a colonial executive home. It has a steep brown side gable, three gabled dormers with white siding, a full-width porch on square white posts and a double garage under a projecting front gable. This is the main reference for the dormered form.
4. [Old Colonial Acres listing](https://elitere.ca/our-listing/old-colonial-acres-waterloo-sold-2/), 10 May 2025, and [its front photograph](https://elitere.ca/wp-content/uploads/2025/05/008-Image-30-copy-1-copy.jpg). It shows white siding over masonry and dark green raised-panel shutters on a lot of 115 by 150 feet. The house is asymmetrical, so take only materials, shutters and lot size.
5. [City of Waterloo inventory of residential neighbourhoods](https://www.waterloo.ca/media/ufkfyww4/2-residential-neighbourhoods.pdf), 2019. Printed pages 9 to 14 date Colonial Acres from 1957, with Voelker's plan in 1964 and growth through the 1980s. Pages 65 to 68 say western Westmount was filled in through the 1960s and 1970s. Take the boundaries and periods.
6. [Charlie Voelker exhibit, City of Waterloo Museum](https://www.waterloo.ca/museum/explore-our-virtual-exhibits/charlie-volker/), undated. It credits him with 40 homes in Colonial Acres and gives no address list.
7. [Beechwood guide](https://lovethathouse.com/beechwood.html), with statistics to November 2026, and [If Streets Could Talk: Beechwood](https://www.communityedition.ca/if-streets-could-talk-beechwood/), 2 August 2017. Take the guide's Beechwood boundary, listed under Coverage. It dates Old Beechwood to the 1970s and the rest to the 1980s and 1990s.
8. [Forest Heights guide](https://lovethathouse.com/forestheights.html), updated 5 December 2026, and [Country Hills guide](https://www.teampintoblog.com/post/country-hills-your-complete-waterloo-region-neighbourhood-guide), dated 18 August with no year. They describe mostly 1970s and 1980s two-storey houses with attached garages. I found no dated gambrel photograph in either area.
9. [Mid-America shutter catalogue](https://vinylshake.com/content/Download%20Center/mid-america.pdf), undated. Stock louvred shutters are 12 and 14.5 inches wide, or 0.305 and 0.368 m. Special lengths come in steps of a quarter inch from 18 to 144 inches. Shutters 48 inches or longer use 12 fasteners.
10. [Tuscan wood columns](https://www.pacificcolumns.com/products/columns/wood-columns/tuscan-wood-columns/), undated. The classical height is seven lower diameters including base and capital.
11. [2021 census profile](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530013.1..1?format=csv), Statistics Canada. It counts dwellings by period and says nothing about style.
12. The game's [current building data](../../public/assets/campus.json), dated 13 December 2026. Take outlines, storeys, fronts, roof directions and garages.

Two photographs were measured in pixels, to about 10 percent because of perspective. In the Dutch photograph the dormers sit at ±0.20 of the body width, the windows at ±0.19 and ±0.36, and the lower roof is 0.92 of the wall height. The body is about 10.9 m wide if a garage door is about 2.8 m. In the Beechwood photograph the dormers scale to 1.6 m wide at 3.3 m centres and the garage front to 6.2 m.

No video or reference game was used.

## Player experience

Along a curving street in Colonial Acres, the player sees broad, calm houses set well back behind lawns. Each has a central front door, equal windows on both sides and dark shutters. One has a small white portico on two round columns. The next is a Dutch house, with its upper storey inside a big folded roof with two dormers. A garage wing sits lower at one end.

Closer in, the columns taper, the pediment shades the brick and the shutters stand proud of the wall. They are clearly too narrow to cover the windows, as on the real houses. From a metre away the white window bars are a plastic grid clipped inside the glass. Some windows have lost their grids.

A good result keeps strict symmetry in the main body while the garage breaks it. A bad result puts the door off centre, stretches one house to every outline, paints flat shutters, turns the gambrel into a barn, repeats one portico or makes every Beechwood house Colonial.

The item adds no key, prompt, meter or wait. Doors, windows and garages work through their own kits, and a hit part breaks through the damage model.

## Behaviour and numbers

### Common frame

Seen from the street, x is centred on the main body and increases to the right. Heights y are above the finished ground floor, and z runs back from the main front wall. All values are metres unless stated. W is the outside width of the main body and D its depth. R is D/2. A `hand` of 1 puts the garage on the right and −1 on the left.

Put the ground floor 0.45 above the highest grade along the front wall. The entry deck is at y = −0.15, which is 0.30 above that grade and needs two risers of 0.15. Both are chosen. The shell kit's default puts a house floor only 0.15 above the threshold, so send this floor as an explicit kit value. Storeys are 2.741 from floor to floor, as the shell kit sets.

All these sizes are chosen.

| Value | Smallest | Default | Largest | Reason |
| --- | ---: | ---: | ---: | --- |
| W, all forms | 8.40 | 11.60 | 14.00 | Around the measured 10.9 m |
| D, centre hall | 7.20 | 8.40 | 12.00 | Two rooms deep, ridge below 7.50 |
| D, Dutch gambrel | 7.20 | 8.40 | 10.80 | Upper slope too flat beyond it |
| D, dormered gable | 7.20 | 8.40 | 9.60 | Roof too tall beyond it |

### Form A, centre hall

This form has two full storeys and a side gable of 1 in 3. The wall plate is at 2 × 2.741 = 5.482. The ridge is at 5.482 + R/3, which is 6.682 at D = 7.20, 6.882 at 8.40 and 7.482 at 12.00.

The roof kit's 0.294 overhang drops the eave edge by 0.294/3 = 0.098 to 5.384. Its 0.16 fascia puts the soffit at 5.224. Under it runs a plain frieze 0.12 high and 0.03 thick, whose top 0.05 is a curved bed moulding projecting 0.05. The frieze ends at 5.104 and the upper window head trim at 2.741 + 2.25 + 0.10 = 5.091, so 0.013 remains between them at every D. The frieze has no dentils or brackets. On each gable end, return the cornice 0.45 around the corner, a chosen length.

Form A has no dormers. The roof kit's dormer needs 2.05 of height, and the default roof rises only 1.40.

### Form B, Dutch gambrel

The second storey sits inside the roof. The plate is at 3.25, a knee wall of 0.509 above the second floor at 2.741. The plate height is chosen so that the steep overhang clears the ground-floor windows.

The fold is 2.45 above the plate at R/3 from the wall. The roof kit makes the fold three quarters of the total rise, so the total rise is 2.45 × 4/3 = 3.267 and the ridge is always at 6.517.

| D | R | Lower slope, 7.35/R | Eave edge, 3.25 − 2.1609/R | Soffit | Upper slope, 1.225/R |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 7.20 | 3.60 | 2.042 | 2.650 | 2.490 | 0.340 |
| 8.40 | 4.20 | 1.750 | 2.736 | 2.576 | 0.292 |
| 10.80 | 5.40 | 1.361 | 2.850 | 2.690 | 0.227 |

The frieze is 0.12 high, so its lowest bottom is 2.370. That clears the ground window head trim at 2.350. At the default size the lower roof is 2.964 high against a wall of about 3.03, a ratio of 0.98 where the photograph gives 0.92.

Dormers use the roof kit's shape. The front is 1.80 wide and 1.60 high with a gable of 0.45 above it. Its foot is 0.22 above the plate and its peak 0.22 + 2.05 = 2.27, which is 0.18 below the fold. Along the lower roof plane, of slope s, the gap is 0.18 × √(1 + 1/s²), or 0.200 at R = 3.60, 0.207 at 4.20 and 0.223 at 5.40. All meet the roof kit's 0.20 limit. The dormer window is 1.00 × 1.10 and its sill is 3.25 + 0.22 + 0.25 − 2.741 = 0.979 above the second floor.

Use two dormers at x = ±0.20W when W is below 12.00, and three at 0 and ±0.30W from 12.00 up. At W = 8.40 the two inner edges are 2 × 1.68 − 1.80 = 1.56 apart. At W = 12.00 three dormers leave 3.60 − 1.80 = 1.80 between them. Repeat the front dormers on the rear slope.

### Form C, dormered side gable

The plate is again at 3.25. The main roof is 1 in 1, so the ridge is at 3.25 + R, or 6.85 to 8.05. The eave edge is 3.25 − 0.294 = 2.956 and the soffit 2.796. Three dormers stand at x = 0 and ±0.30W on the front and rear. Each foot is 0.25 above the plate and each peak 2.30 above it, so the dormer closes 2.30 behind the wall, before the ridge at R = 3.60. The window sill is 3.25 + 0.25 + 0.25 − 2.741 = 1.009 above the second floor. At W = 8.40 the dormers are 2.52 apart, which leaves 0.72 between their fronts.

This form has a porch across the front. It is 1.80 deep and as wide as the smaller of W − 0.30 and 9.00, centred on the body. The 9.00 limit is the porch kit's own. Its roof must meet the wall at or below 2.74, and its ceiling is 2.42 above the deck, or 2.27. With the porch kit's 0.10 structure and 0.30 overhang the roof slope is (2.74 − 2.27 − 0.10)/2.10 = 0.176, just above that kit's 1 in 6 limit for shingles. Its normal 1 in 4 target would reach 2.895. The posts are square and white, because the photograph shows square posts.

### Window rhythm on the front

| W | Bays | Window | Shutter width | Spacing b |
| --- | ---: | --- | ---: | --- |
| 8.40 to below 9.60 | 3 | 1.20 × 1.50 at 0 and ±0.30W | 0.368 | 0.30W |
| 9.60 to below 11.30 | 5 | 0.90 × 1.50 at 0, ±b and ±2b | 0.305 | (W − 2.10)/4 |
| 11.30 to 14.00 | 5 | 1.20 × 1.50 at 0, ±b and ±2b | 0.368 | (W − 2.50)/4 |

The centre position holds the door on the ground floor and a window above it on form A. Every sill is 0.75 above its floor. Form B uses the same table on its ground floor and has only dormer windows above. Form C uses two 1.20 × 1.50 ground windows at ±0.30W at every W.

An opening with its shutters is 1.20 + 2 × (0.03 + 0.368) = 1.996 wide, or 1.570 with the narrow set. The least wall between neighbours is 0.204 at W = 11.30, where b is 2.20, and 0.305 at W = 9.60, where b is 1.875. The outer edge is always 0.252 from the corner with wide bays and 0.265 with narrow ones. With three bays it is at least 0.682.

Use the ±0.19W and ±0.36W spacing of the photographed Dutch house only where a house's own photograph shows it.

The rear uses three bays without shutters. Its centre ground opening is the door family's 1.80975 × 2.0193 patio door when the rear grade is at most 0.95 below the floor, the porch kit's highest deck. On a steeper lot it is an ordinary window, so no door opens onto a drop. Each side wall has one 0.90 × 1.50 window per full storey at mid-depth, or one in the gable at the second floor on forms B and C. The wall that carries the garage has none. A fitted opening from [per-house-facade-fitting](per-house-facade-fitting.md) always wins over these defaults.

### Shutters

This item owns shutters, because the window kit does not supply them. Each is 1.499 long, or 59 inches, and 0.025 thick, a chosen value. Its bottom lines up with the bottom of the opening. Its inner edge is 0.03 outside the jamb. It is fixed flat to the wall by 12 fasteners and does not open.

Louvred shutters have two panels of fixed slats at 0.045 pitch. Raised-panel shutters have two panels. The pitch is chosen. Two 0.368 shutters cover 61 percent of a 1.20 window, which is right for stock vinyl shutters.

Put shutters on the street front only. Dormers have none on form B, as in the photograph. On form C each dormer has a pair 0.20 wide and 1.10 long, chosen to fit 0.20 of its 0.40 side wall, but only when the house has shutters.

### Entrances

The door is always at x = 0. The door family supplies the leaf, frame, sidelights and transom. A single door is 0.9204 wide and 2.044 high. Two sidelights and a transom make it 1.5204 × 2.394.

**Surround.** Two flat pilasters 0.20 wide and 0.05 proud flank the door frame. With a transom and a 0.09 casing the top is at 2.484. On form B it stops there, below the lowest soffit of 2.490, and cuts the frieze. On form A add an entablature 0.20 high, to 2.684, and a pediment 2.12 wide. At 1 in 3 the pediment rises 1.06/3 = 0.353 to 3.037. The sill of the upper centre window has its underside at 2.741 + 0.75 − 0.07 = 3.421, which leaves 0.384.

**Portico.** Only form A uses it. The deck is 2.40 wide and 1.50 deep.

- Column centres are at x = ±1.00 and z = −1.30.
- Columns are 2.30 high, from y = −0.15 to 2.15, with diameters of 0.28 at the bottom and 0.224 at the neck.
- Each has a square plinth 0.392 wide and 0.07 high, a round moulding 0.07 high, a shaft 2.02 high and a capital 0.14 high with a plain square abacus.
- The entablature is 2.28 wide, from y = 2.15 to 2.45.
- The pediment is 2.60 wide and rises 1.30/3 = 0.433 to 2.883.

The lower third of the shaft is straight and the rest tapers in a smooth curve to the neck. The height is 2.30/0.28 = 8.2 lower diameters, chosen slimmer than the classical 7 to suit a 2.40 deck. The clear width is 2.00 − 0.28 = 1.72 between shafts and 1.608 between plinths. Put two flat pilasters of the neck width on the wall behind the columns. This entrance may have sidelights but no transom.

The entablature's half width is 1.14. The nearest shutter edge must be at least 1.16 from the centre. With three bays at W = 8.40 it is 1.522, and with wide bays at W = 11.30 it is 1.202. With narrow bays it is b − 0.785, so b must be at least 1.945 and W at least 9.88. From 9.60 to below 9.88 use the surround.

**Tall portico.** Allow this only on form A from a photograph. Its four columns stand at ±0.5b and ±1.5b on a 1.80 deck. They are 0.32 in diameter and 5.074 high, from −0.15 to 4.924, with a 0.30 beam under the 5.224 soffit. The pediment is 3b + 0.92 wide, or 7.745 at W = 11.60, and rises a sixth of that, 1.291, to a peak at 6.773. Its roof runs back into the main slope. Accept it only when the pediment is no wider than D − 0.30, so that its peak stays below the main ridge.

### Attached garage

Use the door family's 2.7432 × 2.1336 garage door, or one 4.877 wide. Its reserves are 0.152 at each side, 0.305 between doors and 0.45 overhead.

- A 6.60 garage has two single doors, which need 2 × 2.7432 + 0.305 + 0.304 = 6.095, or one double door, which needs 4.877 + 0.304 = 5.181.
- A 5.80 garage has one double door.
- A 3.70 garage has one single door, which needs 2.7432 + 0.304 = 3.047.

The garage is 6.40 deep and its floor is 0.05 above local grade at the door.

**Side garage, forms A and B.** The plate is at 2.45. The ridge runs parallel to the main ridge at 2.45 + 3.20/3 = 3.517. The front wall is 0.60 behind the main front. A link of 0, or of 2.40 to 4.00, joins it to the body, with the same plate, front wall and roof. A link carries one 0.90 × 1.50 window. The garage needs 0.60 + 6.40 = 7.00 of depth, which fits every D. With W, link and garage at their largest the front is 14.00 + 4.00 + 6.60 = 24.60.

A cupola 0.50 square and 0.60 high, with four louvred sides and a small hipped cap, may sit at the middle of the side garage's ridge.

**Front garage, form C.** The front wall projects 1.80 to line up with the porch edge. The garage has a front gable at 1 in 1 from the 3.25 plate. The ridge is at 3.25 + 3.30 = 6.55 for a 6.60 garage and 6.15 for 5.80, always below the main ridge of at least 6.85. A 3.70 garage peaks at 5.10. Garages 5.80 or wider have one 1.20 × 1.50 window in the gable with its sill at 3.491. Its head trim ends at 5.091, where the gable half width at 5.80 is still 6.15 − 5.091 = 1.059, more than the 0.66 the trim needs.

The inner garage eave has no overhang. A flashed gutter 0.15 wide runs along the main side wall and falls 1 in 48 to the rear.

A form A house with a front garage is allowed only from a photograph. It uses a 2.45 plate and a 1 in 3 gable.

### Chimney, rear wing and cladding

Put one brick stack at x = hand × (W/2 − 0.65), centred 0.60 behind the ridge. It is the roof kit's 0.80 × 0.60 stack with its cap foot 0.90 above the highest roof contact.

When a form A outline is deeper than 12.00, give the remainder to a one-storey rear wing up to 4.50 deep. Its roof falls 1 in 6 from 3.20 at the main wall, below the upper rear sill at 3.421. A remainder under 1.20 is left as open ground instead.

Form A cladding is brick on all walls for 35 of 100 houses, brick below with siding above for 45, brick front with siding sides for 10 and siding on all walls for 10. Forms B and C always have a brick ground storey with siding on the upper gable ends and dormers. All shares are chosen from the few photographs.

Brick is `blend` from [facade-material-palettes](facade-material-palettes.md). That kit mixes its four colours brick by brick within one wall, so houses differ only in using the standard or the long face. Siding is `aluminium` before 1980 and `vinyl` from 1980. An unknown year uses `aluminium`. The facade kit draws the siding colour. Trim, columns and pilasters are white #F0EEE6. Garage doors keep the door family's fixed off-white panel, #DBD7CB. Roof shingles use the roof kit's own colours.

### Seeded choices

Make every draw with 32-bit FNV-1a over the UTF-8 text `colonial|CITY|ID|1|FIELD`, divided by 4,294,967,296 and multiplied by 100. `CITY` is `waterloo` or `kitchener`, `ID` is the building ID and `1` is the recipe version. Walk each list in the printed order. Array order never takes part, so adding a house never changes another.

The `brick` weights come from the facade palette. All others are chosen.

| Field | Options and weights |
| --- | --- |
| `form` | A 70, B 15, C 15 |
| `hand` | 1 for 50, −1 for 50, used only when no garage side is mapped |
| `cladding` | all brick 35, brick below 45, brick front 10, all siding 10, form A only |
| `brick` | standard `blend` face 80, long face 20 |
| `shutters` | present for 80 on A, 75 on B, 40 on C |
| `louvre` | louvred 60, raised panel 40 |
| `shutter` | black #25282A 40, green #1F4A3A 25, burgundy #5B2028 15, navy #24364F 10, brown #4A3426 10 |
| `door` | white 45, shutter colour 35, red 20 |
| `entry` | surround 60, portico 40, form A only |
| `grids` | all present 75, all removed 10, some missing 15 |
| `garage` | two doors 60, one double 40, 6.60 garages only |
| `cupola` | present 20, absent 80, side garages only |

The door family accepts only an index into five paints in `fit.ts`, which are brown #75503A, charcoal #384447, red #733930, blue #344B57 and green #404D3C. Red is index 2. A shutter-coloured door uses 1 for black, 4 for green, 2 for burgundy, 3 for navy and 0 for brown. White needs a sixth paint, #F0EEE6, a hook owned by `exterior-door-family`. Until it exists, a white draw uses the shutter-colour index and the report says so.

The window kit has one snap-on grid per sash. When some are missing, take both sash grids out of one, two or three front windows. The count is 1 plus the whole part of the `gridcount` draw divided by 33.34. The first window is the whole part of the `gridfirst` draw times the number of front windows divided by 100, counted from the top left. The rest follow to the right, then down, then from the top again.

If two adjacent houses match in form, hand, cladding, brick and shutter colour, move the higher ID to the next shutter colour in the printed list. Work through pairs in ascending ID and change only undocumented fields. A house with no shutters switches to the other brick face instead.

### Fitting a mapped outline

F is the length of the outline along the street and G its depth. Apply these rules in order.

1. The street edge is the outline edge nearest `city.front`. The main ridge must run along it. The outline must cover at least 85 percent of its F by G rectangle, which is `city.form.w` by `city.form.d`.
2. F must be 8.40 to 24.60 and G must be 7.20 to 16.50.
3. A garage is needed when one is mapped or when F exceeds 14.00. It then needs F of at least 12.10, which is 8.40 + 3.70.
4. The garage is 6.60 wide when F is at least 15.00, 5.80 from 14.20 and 3.70 below that. W is F minus the garage. The mapped garage gives only the side, because its width often differs from these.
5. From F = 20.60 the link is 2.40 and W is F − 9.00. From F = 23.00 W is 14.00 and the link is F − 20.60, which reaches 4.00 at 24.60.
6. Form B needs G of 7.20 to 12.00. Form C needs G of 9.00 to 12.60, because its porch takes 1.80, and F below 20.60, because its front garage has no link. An undocumented house outside those limits becomes form A.
7. D is the smaller of G and the form's largest D. For form C subtract 1.80 from G first.

At F = 20.60 W is 11.60, and just below it W is almost 14.00 with no link. An outline that fails any rule keeps its current building and goes to the review list. Never stretch a window, column or dormer to make it fit.

### Detail and cost

These limits cover only the parts this item adds. Shell, roof, windows, doors and porch keep their own.

- L0: 24,000 triangles and 4 draws, with real slats, round shafts, mouldings and fastener heads.
- L1: 6,000 triangles and 3 draws, with slats merged into stepped panels and 16-sided shafts.
- L2: 800 triangles and 1 draw, with correct outline and depth and slats in the normal map.

The heaviest L0 case is a tall portico with 18 shutters. It uses 18 × 400 + 4 × 2,304 + 2,000 for the pediment + 1,500 for the cornice = 19,916 triangles.

## States and edge cases

- **Intact.** Revision 0 is the complete house as planned. Missing snap-on grids belong to the design and are not damage.
- **Damaged parts.** Each shutter, column, pilaster, pediment board, 1.20 m length of cornice and cupola has a stable ID and its own collision shape. Register each with `DamageModel.registerPart(r, binding)`, where `r` is `{key, owner, kind: 'fixture', profile, source, removable: true}`. Shutters, columns and pilasters use profile `plastic` and boards use `wood`. The model holds condition from 100 to 0, and `binding.project(broken)` hides or shows the part. A broken part leaves the wall behind it with fastener holes. A repair can bring it back.
- **Contact.** Attached parts are fixed. They stop the player or a vehicle, and they do not move until the damage model breaks them. When `project(true)` arrives, this kit hides the attached copy and registers a moving body with `PhysicsService.registerBody`. Shapes and masses belong to that body, because `registerPart` has no fields for them. A shutter weighs 2.5 kg and a hollow portico column 35 kg, both chosen for vinyl and thin fibreglass. Solid wood boards use 450 kg/m³. Export these parts with the `breakaway` anchor, because the asset pipeline requires zero mass on `rigid` and `bolted` parts.
- **Column removed.** `supports(id)` says that the portico roof needs both columns and the tall one needs any three of its four. When fewer remain, the kit sends `unsupported` with the entablature and pediment IDs. The damage model knows nothing about support and no structure owner exists in the code today, so those parts stay in place and the event is logged until one does.
- **Doors, windows and garages.** Their own kits hold their state, and this kit never copies it. Only a closed garage door blocks the player.
- **Partial loading.** Prepare every required part before publishing. If one fails, keep the earlier building drawn and solid, and report the building ID and missing part.
- **Cancelled and late results.** A cancelled request frees its buffers and sends `cancelled` once. A result with an old generation number is discarded.
- **Reload.** Rebuild the design from the ID and recipe version. The damage model already saves each part's condition and calls `project` when the part registers again, so this kit saves nothing. A saved part whose kind, profile, owner or source differs from the new registration makes `registerPart` throw. Keep those fields fixed for each key, and put the recipe version in the key as `colonial:<ID>/1/<part>`. Fixture keys start with `fixture:` and run only in an empty browser profile, because the model would save them too.
- **New evidence.** A photograph may change a house from inferred to observed or to another style. The new plan replaces the old one while the house is not loaded. Saved damage applies only to part keys that still exist. The model keeps the other rows unused.
- **Startup failure.** An error thrown by any `setup` stops every feature and `main.ts` then rethrows, so the game has no map. `setup` must therefore catch its own load errors and return a service with no houses. An error thrown by `update` releases this feature and every feature that requires it. Catch errors for each house in `update`, and make cleanup empty the adopted set so the old houses return.
- **Sloping lots.** Ground that falls to the side or rear exposes more foundation, which the shell kit carries down without a limit. The garage floor follows its own grade. A garage needs at least 2.1336 + 0.45 = 2.584 clear under its ceiling. If it has less, send the house to review.
- **Corner lots.** The front is the side with the mapped front point. The second street face gets the cornice return and side windows, with no second door surround.
- **Time, weather and season.** Rain, snow and dirt come from their owners as surface data. Snow may rest on the pediment, portico roof and cupola cap. At night a window is lit only when its room is.
- **Inside.** A dormer opens onto a real room. If the interior is not ready, use the shell kit's prepared-room fallback, never opaque paint.

## Interfaces

### Files and entry points

Put runtime code and tests in `src/things/house-colonial-revival/`, the Blender script and commands in `tools/things/house-colonial-revival/`, and exports in `public/assets/things/house-colonial-revival/`. Add a `thing.ts` whose `id` is `house-colonial-revival`. List only built items in `requires`, because a missing required ID stops every feature. `ctx.get(id)` also throws for an ID that is not listed there.

1. `planColonialHouse(record, front, options)` returns an immutable plan or a list of field errors. The plan holds form, hand, sizes, volumes, openings, trim, finishes, porch request and the source of each field.
2. `colonialKit(plan)` returns the inputs for `planShell`, `planRoof`, `planWindow`, `ExteriorDoors.bind` and `planPorch`.
3. `stageColonialHouse(manifest, instance, state, signal)` returns a batch with publish, rollback, snapshot and dispose. It joins the shell's transaction, so the house appears in one frame.
4. `colonialHouse(id)` returns the committed snapshot or null.
5. `applyColonialState(id, revision, patch)` is internal and called from the parts' `project` callbacks. It accepts only the next revision. Otherwise it refuses and rebuilds the state from `readPart(key)`. Revisions start at 0 each time a house loads and are not saved.
6. `onColonialHouse(listener)` returns an unsubscribe function and sends `ready`, `changed`, `failed`, `cancelled`, `unsupported` and `removed` with ID, generation and revision.
7. `evidence(id)` returns `{style, form, status, source, date}` for a documented or observed house, and null for an inferred one or any other.
8. `node tools/things/house-colonial-revival/house.mjs select --out DIR` writes the address list and the review list. `build --input FILE --out DIR` and `check --case N --out DIR` build and verify.

### What other items receive

- [Dining rooms](dining-rooms-generator.md) use `evidence(id)` to raise the chance of a china cabinet. That spec does not allow a street or neighbourhood name as evidence, so an inferred house must return null.
- Interior generators receive the floors, plate heights, dormer openings and the clear garage volume.
- The damage model and physics receive parts and bodies as described above. A later structure owner reads `supports(id)`.
- Holiday lights, painting and climbing receive attachment runs along cornices, porticos and dormers.
- `house-exterior-services` receives two lantern sockets, on the outer pilaster faces at y = 1.70, along with free wall areas for meters and address numbers.
- `residential-lot-layout` and `residential-driveways` receive the front door point, the garage door centres and widths, and the garage floor height.

### What this item uses

- [Building shell](building-shell-generator.md): `planShell(record, terrain, kit)`, and `stageShell`. Its spec makes the adopting family hide the old drawing, skyline range and wall barriers together and restore them on rollback. It does not offer an adopted set or mention the aerial copy, so this item adds both (see Existing code).
- [Roof kit](roof-kit.md): `planRoof(record, volume, options)` for gables, gambrels, dormers, stacks, fascia, soffits and gutters.
- [Windows](residential-window-family.md): `planWindow(request)` with the six-over-six pattern and the removable snap-on grids of 18 mm bars, one per sash, and `applyWindow` for a missing grid. This item only chooses which are absent.
- [Doors](exterior-door-family.md): `ExteriorDoors.bind(owner, revision, records)` returns `{ready, release}`. It can throw at once or reject `ready`, so handle both. It saves door state itself. Doors start locked unless the record says otherwise.
- [Porches](porches-steps-and-stoops.md): `planPorch(record, terrain)`, for the form C porch and the entry decks.
- [Facades](facade-material-palettes.md): `openFacades`, `resolveFacade` and `bindFacade`.
- Asset pipeline and material library: `readAsset`, `loadLevel`, `partsFor`, `shapesFor`, `socketsFor`, `costFor` and `registerFinish`. Give the exports the pipeline's `body` category. All variants of one asset must share its bounds, so export and place modular pieces such as a shutter, column, pediment and cornice length, never a whole house.

### Hooks and fallbacks

The porch kit's classical columns stand on brick piers. This item needs full-height Tuscan columns, so it owns the portico's columns, entablature, pediment and small roof. The porch kit owns the deck and steps. That needs a request option, `deckOnly`, that leaves out posts, beam and roof. It also needs `deckDrop: 0.15`, because that kit sets its deck flush with the door sill, and `roofLimit: 2.74` for form C. Its suburban verandahs already have square posts. The hooks belong to `porches-steps-and-stoops`. That kit also plans a porch for all 1,231 house front doors, so it must skip adopted IDs. The rear patio door uses the same deck and steps.

- Without `deckOnly` and `deckDrop`, this kit draws a plain concrete deck and two 0.15 steps with a physics body, inside the player's 0.200 step limit.
- Without `roofLimit`, that kit's 1 in 4 roof is too high at every form C house. Build form C with a surround and no porch at real addresses, and list the house in the report.
- The shell, roof, window, porch, facade and fitting kits have only specs today. The other services named here have code. Check again when building starts.
- With no shell, roof or window kit, build a labelled adapter in the private fixture only. Real addresses keep their current building until all three are ready.
- With no facade kit, use the hex values above on standard materials in the fixture only.

When rules conflict, a documented opening or size wins over this kit's default, the owning kit's structural limit over both, and the damage state over the design.

### Existing code

Delete nothing. [City homes](../../src/city-homes.ts), [city skin](../../src/city-skin.ts), [city roofs](../../src/city-roofs.ts), [buildings](../../src/buildings.ts), [skyline](../../src/city-skyline.ts), [aerial](../../src/aerial.ts) and [city windows](../../src/city-windows.ts) still draw every building that no kit has adopted. Garden Villas keeps its own treatment.

The narrow shutters, canopy and simulated windows of `homeFacade` disappear only for adopted houses. No adopted set exists in the code today. Milestone 1 adds one, `adopted: Set<number>`, to `Plan` in `src/layout.ts`. It cannot live on `Architecture`, because fixed and follow capture cameras build a second one. These places read it by block ID.

- `Architecture.update` in `src/buildings.ts` skips adopted IDs and releases any live copy. `viewCast`, which keeps the chase camera out of walls, reads only live copies, so it must also test the new house.
- `Bounds.blocked` and `Bounds.adjust` in `src/physics.ts` skip `walls` and `headers` barriers whose `owner` is adopted.
- `src/things/physics-and-ragdoll/world.ts` feeds the same barriers to the solver and does not read `breached`. Its `grid` step must skip adopted owners too, and publication must make the service collect its surfaces again. Do not mask faces with `replaceWorld` instead. It throws when a face is already masked, and the damage and door kits mask these faces.
- `src/things/damage-model/world.ts` registers every shell wall, header and old pane itself, as `shell:<ID>/0/…`. It must skip adopted IDs. Saved damage on the old wall stays unused.
- `CitySkyline` leaves out city buildings under 12 m already. `Aerial` draws every block and paints its shade, so it must skip the old roof for adopted IDs, draw this kit's L2 body and keep the shade.

World streaming builds new `Layout` objects and barriers each time an area loads. A set of IDs still applies to them, but a flag on a barrier would be lost.

Search these users before changing the old drawing.

- In `src/`: `graphics.ts`, `main.ts`, `sound.ts`, `venues.ts`, `city-facades.ts`, `city-portico.ts`, `city-residence.ts`, `city-icon.ts`, `city-albert-towers.ts`, `city-lester-front.ts`, `city-store-walls.ts` and `city-entries.ts`.
- Things: `sky-and-atmosphere`, `time-of-day-lighting`, `surface-weather-layer`, `level-of-detail`, `door-handling`, `exterior-door-family`, `damage-model` and `audio-system`.
- World tools: `band.mjs` and `city-profiles`, `city-verify`, `city-skyline-check`, `city-access`, `city-address`, `city-courts`, `city-map` and `city-pitch`.
- Tests: `city`, `city-survey`, `albert-392`, `west-villas`, `west-houses`, `household`, `yard-life`, `door-distance`, `door-surround`, `exterior-signs`, `shops` and `time-of-day-lighting`.

All keep working while the set is empty. The style value already in `building-classification`, such as `detached/1961-1980/gable/brick`, names no architectural style.

## Coverage

### Evidence levels

Give every candidate exactly one result.

- **Documented:** a dated heritage or city record names the style at that address.
- **Observed:** a dated photograph of that address shows two storeys, a centred door in a symmetrical body, and either a gambrel or at least two of shutters, pediment, columns, dormers and pilasters.
- **Inferred:** no photograph exists and the rules below chose this kit.
- **Other style:** evidence shows a different kind of house.
- **Review:** the outline does not fit or the sources disagree.

I found no address list for Voelker's 40 houses, and the photographs give no full address, so the documented list starts empty.

### Inferred houses

An unseen house becomes inferred only if all of these hold.

1. It lies inside one of the named areas.
2. It has two storeys and a side-gabled roof, and it fits the outline rules.
3. A recorded year, if there is one, is 1960 to 1989.
4. Its `select` draw is below the area's share.

| Area | Share in 100 fitting houses | Boundary |
| --- | ---: | --- |
| Colonial Acres | 35 | Inventory boundary: Lexington Road from Anndale Road to Bridge Street West, northwest of Anndale Park to Old Abbey Road, northeast to Deer Run Park |
| Beechwood | 20 | Westmount Road, Erbsville Road, Columbia Street West and Erb Street West |
| Westmount, west of Westmount Road South | 10 | Inventory boundary: Douglas and William Streets, Forsyth Drive and John Street West, Stanley Drive |
| Forest Heights | 8 | The City of Kitchener's published neighbourhood layer |
| Country Hills | 8 | The same layer |
| Anywhere else | 0 | Photograph or record only |

All shares are chosen, and low in Kitchener because no photograph supports them. If the Kitchener layer cannot be obtained, infer nothing there. Save the retrieval date of every boundary.

Do not use the era field of `building-classification`, because 2,391 of its 2,392 records say 1961 to 1980. Take years from city open data when an address has one.

The 1920s and 1930s houses of Westmount belong to `house-interwar-boulevard-suburbs`.

### Counts on the current map

Two separate scripts run on `campus.json`, which has 2,391 buildings, gave the same counts and IDs. They took the 685 two-storey homes that have a fitted roof form and a front point.

Inside the Beechwood boundary, west of Westmount Road North and south of Columbia Street West, there are 326. The loaded part of Erb Street West does not reach them, so it removes none. Of these, 130 have a plain gable roof. The rules then remove 33 whose ridge does not run along the street, 9 whose outline covers under 85 percent, 4 for depth and 5 whose needed garage does not fit. That leaves 79 fitting houses, of which 20 draw below 20.

The 20 IDs are 220675421, 220675429, 222365349, 225744936, 225744945, 225744949, 225744956, 654640288, 766794187, 799387293, 1174907764, 1174907766, 1174907820, 1174907842, 1180362736, 1180362747, 1182797280, 1183834388, 1183834447 and 1183834467.

The form draw gives 14 A, 3 B and 3 C. House 1180362747 draws B but is 13.47 deep, and 225744949 draws C but is 23.74 long, so both become A. The result is 16 A, 2 B and 2 C before photographs are reviewed. The gambrels are 225744936 and 766794187. The dormered gables are 220675429 and 225744956.

Colonial Acres and both Kitchener areas are outside the loaded map. `select` must print their counts by area, form and evidence level when their pages exist.

## Art direction

The Colonial Acres photograph is the main visual target, heavy at the top, with a dark roof, warm mixed brick and small bright trim. The Beechwood photograph is the target for form C.

Keep white trim slightly warm and matt. Columns have a fine seam between two halves and faint dirt at the plinth. Vinyl shutters on south fronts are faded by up to 8 percent in brightness, a chosen amount, and keep crisp 0.002 m edges. Avoid dentils, scrolls, Corinthian leaves, eagle plaques and flags.

Detail scales through the existing `level-of-detail` service. Call `Detail.registerPart` for each part with an L0, a projected-size `limit` and a `proof` for each lower level. No house registers with it today. Parts in one batch that choose different levels all return to L0. For cost planning only, assume L0 to 74 m, L1 to 160 m and L2 to 250 m. In loaded Beechwood a fitting house has at most 7 others within 74 m, 16 within 160 m and 28 within 250 m.

Colonial Acres can be denser. With lots of 1,603 m² (115 by 150 feet) and an assumed quarter of the land in streets, 8 lots lie within 74 m, 38 within 160 m and 92 within 250 m. Assume all 8 nearest and 55 percent of the wider counts are in this style, which gives 21 and 50 houses.

The envelope is therefore 8 houses at L0, 13 at L1 and 29 at L2. It costs 8 × 24,000 + 13 × 6,000 + 29 × 800 = 293,200 triangles and 8 × 4 + 13 × 3 + 29 = 100 draws. One shadow pass doubles these to 586,400 and 200. `select` must repeat the count with real data and print the new totals.

Geometry for that envelope may take at most 30 MB. Three unshared 32-byte vertices per triangle would need 28.1 MB. The kit adds one 1,024 square normal texture, which takes 1.398 MB with mipmaps in BC7 or ASTC 4×4, or 5.592 MB as RGBA8. These sizes are calculated, not measured.

Compare materials with the approved bay from `referenceFor(item, 'bay')`, which the art reference set specifies but no code provides yet. Until one is approved, use the asset pipeline's calibration bench and report the comparison as pending.

## Milestones

```json
[
  {"title":"Massing of the three forms with attached garages","goal":"Build the centre hall, Dutch gambrel and dormered gable bodies with their openings, dormers and garages from scripted Blender assets, and show each in a private fixture through the shell, roof and window kits or labelled adapters. Add the adopted set, the capture adapter, the check command and the outline fitting rules."},
  {"title":"Complete detailed house","goal":"Add Tuscan columns, pediments, door surrounds, plain cornices, shutters, snap-on grids, cupola, chimney, entry decks and finishes, so each form reads correctly from the street and from one metre away."},
  {"title":"Variation, damage, loading and detail levels","goal":"Add seeded choices, neighbour changes, removable parts, saved damage, atomic loading with rollback and reduced detail that looks identical to full detail."},
  {"title":"Colonial Revival houses across both cities","goal":"Publish reviewed and inferred houses at real addresses, starting with loaded Beechwood, provide the evidence hook, protect every other building and finish both cities within the stated cost as their map pages arrive."}
]
```

## Acceptance checks

### Common setup

None of these checks has been run. Their numbers come from the code, the map data and the rules above.

The capture harness exists. Its runner is `tools/things/capture-harness/run.mjs`, and it accepts adapters with only `prepare`, `ready`, `target`, `observe` and `dispose`. Milestone 1 registers one through `registerCapture('house-colonial-revival', …)` and provides `check --case N --out DIR`, which writes the harness cases and runs them. `prepare(params, seed)` stages the house and does all work that waits, because the harness does not wait for `observe(tick)`. `observe` runs instant operations at the ticks listed in the params and returns plan, ray, sweep and event data. Milestone 3 adds params for faults, held files and forced levels. Milestone 4 adds the audit. Every draw can be forced through the `options` of `planColonialHouse`.

Each case uses `version` 1, `device` desktop, `viewport` [1440, 900], `pose` [−252.72, 569.02, −0.625, −0.08], `when` 2026-10-06T13:00:00-04:00, `sky` Clear, `seed` 37, `ticks` 600, `video` false and `wait` with `game`, `fonts`, `terrain`, `pose` and `house-colonial-revival/house`. The harness sets the clock, the sky and `/conditions` from these fields. Do not replace `Date.now` separately. Ticks run at 60 per second. The harness calls `walk.update(0,true)`, which runs no feature `update`, so `prepare` must publish the house itself. Positions are metres east and south, and angles are radians.

Checks 1 to 10 use a labelled fixture on lot 222365343, at 134 Iroquois Place, with only that building hidden. Its front edge runs from (−248.95, 544.62) to (−230.75, 557.74). Its midpoint is (−239.85, 551.18), its outward normal is (−0.585, 0.811) and its rightward direction is (0.811, 0.585). The edge is 22.4 m long and the lot outline is 12.09 m deep.

The **default house** is form A with W = 11.60, D = 8.40, a 2.40 link, a 6.60 two-door garage and hand 1. Its total is 20.60, centred on the midpoint. The body centre is at (−243.50, 548.55) and the garage centre at (−234.17, 555.28). The highest front grade in `ground.bin` is about 4.87, so the floor is at 5.32, the plate at 10.80 and the ridge at 12.20. The rear grade falls to between 2.8 and 3.4 at the mapped rear edge, so the rear opening is a window. It has all brick walls, black louvred shutters, a white door (charcoal until the paint hook exists), the portico and all grids.

Use three views, all with the game's 56 degree vertical field. Fixed cameras take `at` in east, height and south, and `angles` as yaw and downward pitch.

- **P, the player view,** is a `player` camera at the pose above, 22 m from the front edge.
- **V, the wide view,** is `fixed` at [−260, 27, 566] with angles [−0.877, 0.529], aimed at (−236.3, 9, 546.29).
- **F, the overhead view,** is `fixed` at [−239.85, 202, 551.18] with angles [0, 1.5708], so north is up.

The ground at the pose is at 4.72. No mapped building or tree lies within 3 m of the lines of P and V, but nobody has seen these views. The harness stops if the pose is blocked or displaced by more than 0.1 m, and the checker must stop if the fixture is hidden.

First run each case with `stage: false` to keep frames of the original building. Then run it staged, with stills of all views at tick 120. Operations start at tick 300, 60 ticks apart, each followed by a still 30 ticks later. A step that waits for a file is a separate case and runs in `prepare`. Finally restore the original building and require its first frames again.

1. **Milestone 1. Centre hall.** Stage the default house without trim. P must show a central door in five equal bays, two storeys and a lower garage on the right. V must show one ridge along the street and a parallel lower one. F must show a closed roof. From the exported planes require, within 0.002 m, the plate at 5.482, ridge 6.882, eave edge 5.384, soffit 5.224, garage plate 2.45 and garage ridge 3.517. Window centres must be at x = ±2.275 and ±4.55, because b = (11.60 − 2.50)/4 = 2.275. Require no open edge and no coplanar duplicate face.

2. **Milestone 1. Dutch gambrel.** Stage form B with W = 11.00, D = 8.40, a 2.40 link and a 6.60 garage, 20.00 in total. P must show the second storey inside a folded roof with two dormers, and V must show vertical gable ends with one fold on each slope. Require the plate at 3.25, fold at 5.70, ridge at 6.517, eave edge 2.736 and soffit 2.576. Dormer centres must be at x = ±2.20 and their peaks at 3.25 + 2.27 = 5.52, each within 0.002 m. Repeat at D = 7.20 and 10.80. The gap from dormer peak to fold along the slope must be 0.200 and 0.223, within 0.002 m and never below 0.200 when rounded to three places. Repeat with W = 11.99 and 12.00 without a link and require two and then three dormers.

3. **Milestone 1. Dormered gable.** Stage form C with W = 10.00, D = 8.40 and a 6.60 front garage, 16.60 in total, with a plain labelled porch block if the porch kit is absent. P and V must show three dormers and a garage gable projecting 1.80. Require the main ridge at 3.25 + 4.20 = 7.45, the garage ridge at 6.55 and dormers at x = 0 and ±3.00, within 0.002 m. Switch to hand −1 and require mirrored vertices within 0.001 m.

4. **Milestone 1. Limits and collision.** Fit rectangles with F of 8.39, 8.40, 12.10 with a mapped garage, 14.20, 15.00, 20.60, 23.00, 24.60 and 24.61, all with G = 9.00. Expect a front error, then W of 8.40, 8.40, 8.40, 8.40, 11.60, 14.00 and 14.00, then a front error. The links must be 0 up to 15.00, then 2.40, 2.40 and 4.00. Fit G of 7.19 and 16.51 and require depth errors while the last valid house stays in P and V. On the default house send a ray through the centre of every opening. None may hit a wall face, and a ray 0.20 m outside each frame must hit the wall. Sweep a capsule 1.74 m high and 0.29 m in radius at the closed front at 2 m/s for 2 s. It must stop with at most 0.005 m of overlap, and the wall must not move.

5. **Milestone 2. Portico, cornice and shutters.** Stage the default house complete. In P the columns, pediment, cornice line and shutters must be readable. V must show the pediment standing in front of the wall. Add the door camera, `fixed` at [−247.01, 6.87, 553.42] with angles [−0.625, 0], which is 6 m in front of the door and 1.70 above the deck. Require column centres 2.00 apart, height 2.30, diameters 0.28 and 0.224, and a pediment peak at 2.883, within 0.002 m. Require 18 shutters, 1.499 × 0.368, each 0.03 from its jamb. The frieze must stay 0.013 above the upper head trim. Sweep a sphere of radius 0.10 at a column at 2 m/s. It must stop, and the column must not move.

6. **Milestone 2. Entrance limits.** Stage form A at W = 9.60, 9.87, 9.88, 11.30 and 14.00 with `entry` forced to portico and no garage. The first two must return a surround and the others a portico. At 9.88 the nearest shutter edge is (9.88 − 2.10)/4 − 0.785 = 1.160 from the centre. No entablature, shutter, casing or window may overlap. Request a tall portico at W = 11.60. At D = 8.40 the 7.745 pediment is below 8.10 and must be accepted, and at D = 8.00 it exceeds 7.70 and must be refused by name. Stage form B at D = 7.20 with a transom and require the surround top at 2.484 under the soffit at 2.490. Capture P and V of the accepted tall portico.

7. **Milestone 2. Snap-on grids.** On the default house remove both sash grids of the upper left window through the window kit. In P that window must show plain glass while the others keep their six-over-six bars. A `fixed` camera at [−245.93, 6.82, 548.03] with angles [−0.625, 0], 1 m from the ground-floor window at x = −2.275, must show 18 mm bars inside the glass with visible clips and depth. Then stage check 2's house with green raised-panel shutters, a surround, a chimney, a cupola and siding swatch 4, #DFD2B5. P and V must show a dark gambrel, brick below, cream dormers, garage-end chimney and cupola, as in the Colonial Acres photograph. The door must be white if the paint hook exists and green if not. If the window or facade kit is absent, this check is blocked and cannot pass from an adapter.

8. **Milestone 3. Variation.** Plan 1,000 synthetic houses in `waterloo`, with IDs 1 to 1,000 and no evidence, before the neighbour rule. The hash is fixed, so require these exact raw draws for every ID: form 694, 152 and 154; hand 506 and 494; brick 813 standard and 187 long; cladding 343, 454, 106 and 97; shutter colour 406, 238, 151, 112 and 93; entry 610 and 390; grids 756, 93 and 151; cupola 194 present. Reverse the input order and require identical plans for each ID. Plan two matching neighbours and require only the higher ID's shutter colour to change, from black to green. Stage the two one after the other and capture P and V.

9. **Milestone 3. Damage, loading and failure.** On the default house break three parts with `DamageModel.contact(key, 'player', 'impact', {dose: 200})`. One call breaks wood or plastic. At tick 300 break the left shutter of the upper centre window, at 360 one pediment board and at 420 the left column. Each must call `project(true)` once and give revisions 1, 2 and 3. `unsupported` must arrive once with the entablature and pediment IDs. P, V and the door camera must show only the named parts missing, apart from their loose bodies. Move the loose column away and require a sphere of radius 0.10 to pass through the empty space. Send revision 5 and require a refusal. For the reload, use a second page without the harness on `localhost` with `?qa`. Stage and break the same parts, call `ctx.checkpoint()`, reload the same profile and stage again. Require the same three parts broken. In a further case hold the trim file, cancel, stage a clean replacement and release the held file. Require one cancelled event, one ready event and one house. Then fail the trim, roof and window files one at a time. After each failure P, V, ray hits and draw counts must equal the last good house. Dispose twice and require one removed event and no geometry or texture left from this item.

10. **Milestone 3. Detail levels.** In paired cases force L0 and then the level that selection chooses, with fixed cameras at 30, 74, 160 and 250 m along the front normal and at 45 degrees to each side. Split them, because a case holds at most eight cameras. Repeat from the F view, for all three forms, at 13:00 and with `when` at 22:00 and lit rooms. Hide unrelated objects that block the house in both frames of a pair. Every pixel may differ by at most 2 of 255 in any sRGB channel, including shadows, and the house outline masks must be identical. This item's parts must stay within 24,000, 6,000 and 800 triangles and 4, 3 and 1 draws. A level that fails must not be selected at that distance.

11. **Milestone 4. Address selection.** Run `select` twice on the December 2026 `campus.json` with photographs disabled, and require identical bytes. Inside the Beechwood boundary require 326 two-storey homes, 130 with plain gables, 79 fitting and the 20 IDs listed under Coverage, with 16 A, 2 B and 2 C. `evidence(id)` must return null for all 20. Add a scratch photograph record for 1174907764 that says `other style`, and require 19 inferred houses with every other plan unchanged. Add an observed record for 1174907766 and require a non-null result with its source and date. If the building data is newer, print the new counts and quote the query output beside the old ones.

12. **Milestone 4. Real street.** Use 298 Old Post Road, ID 1174907820, whose front midpoint is (−1056.40, 356.37) and whose outward normal is (−0.389, 0.921). Force the inferred plan for the capture if a photograph has replaced it. Its outline is 13.39 × 11.85 with a mapped garage 4.75 wide on the right. The rules make the garage 3.70, so W is 13.39 − 3.70 = 9.69. It is form A with narrow bays at b = (9.69 − 2.10)/4 = 1.898, a surround because W is below 9.88, and D = 11.85. Its draws give a brick front with siding sides, the standard brick face, green raised-panel shutters, a red door and all grids. The highest front grade is 11.96, so the floor is at 12.41 and the ridge at 12.41 + 5.482 + 1.975 = 19.87. Use the pose [−1063.41, 372.95, −0.400, −0.08], 18 m from the front and 2.3 m from the street's centreline by map data. Capture the player view, a `fixed` camera at [−1079.74, 42.41, 411.63] with angles [−0.400, 0.329] and one at [−1054.09, 214, 350.91] with angles [0, 1.5708]. Require one house, no old copy, supported ground contact and an unblocked front door. Hold W in the harness `inputs` to walk to the door at the ordinary 1.93 m/s, and require no step over 0.200 m.

13. **Milestone 4. Coverage and protection.** Audit all candidates in every loaded and offline page of both cities. Each must have exactly one of the five results with its source, and the totals must equal the candidate count. Print counts for Colonial Acres, Beechwood, Westmount, Forest Heights, Country Hills and elsewhere by form. An area whose page is missing is reported as not loaded, and the milestone stays open for it. Compare the plans of all buildings outside the adopted set before and after, and require zero changes. Travel from check 12's position to (−252.72, 569.02) and back three times. Require one ready house at 298 Old Post Road with the same design each time, and capture the player and wide views after the third return.

14. **Milestone 4. Performance.** On Ralph, use the same browser size in a second page without the harness, because the harness replaces `performance.now` and `walk.info().ms` is only an average. Start Chrome with `--disable-frame-rate-limit` and `--disable-gpu-vsync`, leave the game unfrozen and record the time between animation frames. Read triangles and draws from `walk.renderer.info.render`. Stage the envelope of 8 L0, 13 L1 and 29 L2 houses beside an equal scene with this item's parts hidden. Require at most 293,200 item triangles and 100 item draws in the main pass, and at most 586,400 and 200 with one shadow pass. Render 300 warm-up frames and then 1,200 measured frames for each scene, alternating the order three times. The item may add at most 1.5 ms to the median frame time and 2.5 ms to the 95th percentile. Both limits are chosen and nothing has been measured, so record the baseline first. Its own texture memory must be at most 1.40 MB compressed or 5.60 MB as RGBA8, and its geometry at most 30 MB. Then walk along Old Post Road from (−1063.41, 372.95) at 1.93 m/s for 60 s in the player view and record every frame over 33.3 ms with its cause.

## Out of scope

- Other house styles belong to `house-interwar-boulevard-suburbs`, `house-split-level-raised-ranch`, `house-postwar-bungalow`, `house-victory-wartime` and `house-modern-infill`.
- Lots, lawns, trees and driveways belong to `residential-lot-layout`, `residential-driveways` and `private-and-woodlot-trees`.
- Porch decks, steps, posts and railings belong to `porches-steps-and-stoops`, windows and grids to `residential-window-family`, and door leaves and motion to `exterior-door-family`.
- Lanterns, meters, vents, wires and address numbers belong to `house-exterior-services`, and rooms and furniture to the interior generators.
- Collapse, fire and debris motion belong to the destruction and physics items, and style variety along a street to `neighbourhood-variety-control`.
