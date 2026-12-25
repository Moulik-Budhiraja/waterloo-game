# Rugs, curtains, blinds, bedding and cushions

## Summary

When this item is finished, homes across the map have real window coverings, rugs, cushions, throws and printed bedding instead of plain cloth and simulated blinds. The player can open and close curtains, raise, lower and tilt blinds, roll up a rug, and pick up a cushion or throw. A passer-by sees the same coverings from the street. Older homes often have lace, new condominiums roller shades and vertical blinds, and student houses flags, foil and bedsheets among mini blinds. Houses with painted shader windows get the same mix in the shader until their real windows are built.

## References

Web pages were read by 23 December 2026, which is the only date available for undated pages. No Waterloo source was found that counts flags, foil or lace in windows, so their frequencies are inferred.

- [Effect of Window Blind Use in Residential Buildings, eSim 2014](https://publications.ibpsa.org/proceedings/esim/2014/papers/esim2014_3A_3.pdf). It photographs an Ottawa condominium of 102 units every two hours from 7:00 to 19:00. Mean covered share on sunny days was 62.9% on the north-west side, 74.1% on the south-east and 85.3% on the south-west. South-east ground-floor units were 33 points above the second floor. Of opening actions, 48.6% fell between 7:00 and 9:00, and of closing actions, 27% between 17:00 and 19:00.
- [IKEA Canada BERGNEJLIKA lace curtains](https://www.ikea.com/ca/en/p/bergnejlika-lace-curtains-1-pair-white-with-heading-tape-60598138/), undated. A pair of 145×250 cm panels weighs 0.65 kg.
- [Corded Window Coverings Regulations, Canada Gazette, 1 May 2019](https://gazette.gc.ca/rp-pr/p2/2019/2019-05-01/html/sor-dors97-eng.html), read as a search extract. From 1 May 2021 a reachable cord may be at most 22 cm long.
- [Vertical blind specification, A and I Manufacturing](https://www.a-imanufacturing.net/3half-vertical-blinds-specs), undated. Vanes are 89 mm wide and overlap by at least 9.5 mm.
- [Faux wood blind sheet, H. T. Barnes, January 2026](https://www.htbarnes.com/uploads/6/3/1/3/63138507/jan_2026_faux_wood_blinds.pdf). Slats are 2 inches wide and 1/8 inch thick.
- [Catalina 1 inch mini blind guide](https://docest.com/doc/695201/base-specification-guide-signature-series-catalina-6-and-catalina-8-horizontal-1-mini-blinds), undated. Slat pitch is at most 21.5 mm.
- [Lutron roller shade guide](https://www.lutron.com/TechnicalDocumentLibrary/048598.pdf), undated. The side light gap is about 19 mm.
- [IKEA Canada ÄNGSLILJA duvet cover](https://www.ikea.com/ca/en/p/aengslilja-duvet-cover-and-pillowcase-s-white-00318541/), undated. A full or queen cover is 218×218 cm and pillowcases are 51×76 cm.
- [Canadian bedding size chart, Mattress Miracle, 2026](https://mattressmiracle.ca/blogs/mattress-miracle-blog/bedding-measurements-canada-2026-complete-size-chart-in-inches-and-centimetres). Flat sheets are 66×96, 81×96 and 90×102 inches for twin, double and queen.
- [IKEA Canada LOKALTÅG rug](https://www.ikea.com/ca/en/p/lokaltag-rug-low-pile-beige-gray-10623220/), undated. This low-pile rug weighs 920 g/m². Common sizes are 80×150, 160×230 and 200×300 cm.
- [Knitted polyester flag, AZ Flag](https://www.az-flag.com/uk/canada-flag-3x5-ft-knitted-polyester-grommets.html), undated. Consumer flags are 90×150 cm.
- [The flag of Canada](https://www.canada.ca/en/canadian-heritage/services/flag-canada-description.html) and [flag etiquette](https://www.canada.ca/en/canadian-heritage/services/flag-canada-etiquette.html), undated. The red is #FF0000. The etiquette page advises against flag curtains.
- [Alcan heavy duty foil](https://alcan.ca/en/product/alcanr-heavy-duty-non-stick-foil), undated. The roll is 45 cm wide.
- In the project, [the furniture contract](furniture-asset-contract.md), [the material library](material-library.md), [beds and bedroom furniture](beds-and-bedroom-furniture.md), [residential windows](residential-window-family.md) and [living rooms](living-and-family-rooms-generator.md) set the interfaces used below.

This asset has basis place. No game footage was timed.

## Player experience

From the pavement in daylight, a row of houses looks lived in by different people. One window has lace, the next a blind stopped at a quarter. A student house has bent mini blinds, a crooked flag and one window of crumpled foil. As the player walks past, slats open and close with the angle of view.

At night, lace glows and shows moving people as soft shapes. A tilted blind shows bright lines, and foil shows only the gaps between its strips.

Inside, the player looks at a curtain or blind and presses E once. A hand reaches the cloth, cord or wand, and the covering moves from there. Pressing E again reverses it. Looking at the wand or tilt cord offers Tilt instead. The room light follows the covering. Rings, slats, chain and cloth each have their own sound.

A rug has thickness and a pile that catches low light, and it quietens footsteps. The player can roll up a clear rug and carry it. Cushions compress under a person and recover slowly.

A bad version stretches a flat picture, repeats one covering along a street or lets rugs flicker.

## Behaviour and numbers

Every value here without a named source is chosen. Lengths are in metres unless another unit is given.

### Common covering state

Each window opening has one covering record. `kind` is one of `lace`, `sheer`, `drape`, `mini` (25 mm aluminium venetian), `faux` (50 mm venetian), `vertical`, `roller`, `flag`, `foil`, `sheet` or `bare`. `cover` runs from 0, fully open, to 1, fully closed. `tilt` runs from 0 to 75 degrees for `mini`, `faux` and `vertical`. Zero is fully open and 75 is closed. `condition` belongs to DamageModel.

### Cloth on rods

- The rod is 0.025 in diameter, extends 0.10 past each jamb, sits 0.09 from the wall and 0.06 above the opening head. If the ceiling is less than 0.06 above the head, use a flat track 0.01 below the ceiling.
- Finished cloth width is the rod span times 1.5 for drapes and 2.0 for lace and sheer.- A fold uses 0.24 of flat cloth. A panel has n = ceil(half span × fullness / 0.24) folds, each λ = half span / n wide closed and 0.05 open.
- Estimate fold depth as d = √(0.12² − (λ/2)²) and round the crests with a radius of 0.012. Depth is greatest at the open wavelength, 0.1174. Half of it lies either side of the rod, which leaves 0.0313 to the wall. Scale the mesh so that its arc length per fold stays 0.24 within 1%.
- For a partial cover, panel width is stack + cover × (half span − stack), with equal folds.
- Drapes reach 0.015 above the floor when `fit` finds no radiator, desk, bed or sofa within 0.15 of the wall below the window. Otherwise they end 0.10 below the sill. If that also fails they end 0.01 above the sill.
- Lace and sheer end 0.10 below the sill, or 0.01 above it if blocked. One lace window in four in a kitchen is a café curtain. Its rod is halfway up the opening and it covers only the lower half.
- Panels weigh 90 g/m² for lace, 137 for sheer, 317 for unlined drape and 450 for lined drape. The first three come from IKEA Canada pair weights over 7.25 m².
- Half of drape windows are lined, by draw. Bedrooms always use lined drapes.

### Fit on the nine window types

W and H are the cut sizes in `residential-window-family`. A hopper takes no curtain, because its sash swings inward. Bay and bow windows use one straight rod for cloth. For blinds and shades they use one unit per facet, three on a bay and five on a bow. Their table row gives the total across the opening.

|Window, W × H|Drape: n, λ, stack, travel, time in s|Lace: n, λ, stack, travel, time in s|Mini slats, raised stack|Faux slats, raised stack|Vanes|Roll diameter|
|---|---|---|---|---|---|---|
|Arched 1.0×1.5|4, .1500, .20, .400, .500|5, .1200, .25, .350, .500|66, .192|32, .172|16|.0503|
|Colonial 1.2×1.5|5, .1400, .25, .450, .500|6, .1167, .30, .400, .500|66, .192|32, .172|18|.0503|
|Picture 2.4×1.35|9, .1444, .45, .850, .944|11, .1182, .55, .750, .833|60, .180|29, .162|33|.0493|
|Slider 1.8×1.2|7, .1429, .35, .650, .722|9, .1111, .45, .550, .611|53, .166|25, .148|26|.0483|
|Casement 0.8×1.35|4, .1250, .20, .300, .500|5, .1000, .25, .250, .500|60, .180|29, .162|13|.0493|
|Bay and bow 2.4×1.5|9, .1444, .45, .850, .944|11, .1182, .55, .750, .833|66, .192|32, .172|33|.0503|
|Hopper 1.0×0.6|none|none|25, .110|12, .102|16|.0442|
|Apartment module 1.5×2.3|6, .1417, .30, .550, .611|8, .1062, .40, .450, .500|104, .268|50, .235|22|.0551|

Curtain time is clamp(travel / 0.9 m/s, 0.5, 2.0) s. Position follows 3u² − 2u³, as in the furniture interaction spec.

### Blinds and shades

- Mini slats are 25 mm wide on a 21.5 mm pitch. Faux wood slats are 50 mm on a 44 mm pitch and 3.2 mm thick. Slat count is floor((H − 0.06) / pitch). The raised stack is count × 0.002 for mini or × 0.0035 for faux, plus 0.06 for the rails.
- Vertical vanes are 89 mm wide on a 79 mm pitch, which leaves 10 mm of overlap against the 9.5 mm minimum. Vane count is ceil((W + 0.20) / 0.079). The vanes hang from a 0.045 deep track 0.06 above the head and clear the floor or sill by 0.015. They stack to one side in 0.10 per metre of track. Three in four stack beside the wall that has more free width.
- A roller tube is 38 mm in diameter and the cloth is 0.5 mm thick. Rolled diameter is √(0.038² + 4(H + 0.2) × 0.0005/π). All fit the 0.065 lining. Each side has a 19 mm light gap.
- Mini blinds and rollers mount inside the 0.065 lining. A faux wood headrail is 0.057 deep. It mounts outside on a casement, whose folded crank leaves 0.065−0.020=0.045, and inside elsewhere. An outside mount overlaps each jamb by 0.05.
- Raising or lowering takes clamp(travel / 1.0 m/s, 0.5, 2.5) s, where travel is the change in `cover` times H. Vertical vanes traverse at the curtain speed. Tilt takes 0.5 s.
- The share of open area seen through slats is f = max(0, 1 − w|sin(θ − e)| / (p cos e)), where θ is tilt, e is the signed elevation of the sight line across the slat, w is width and p is pitch. Limit |e| to 80 degrees.

|Tilt θ in degrees|0|30|45|60|75|
|---|---|---|---|---|---|
|Mini, e = 0|1|.419|.178|0|0|
|Faux, e = 0|1|.432|.196|.016|0|
|Mini, e = 20|.577|.785|.477|.205|0|
|Mini, e = 40|.024|.736|.868|.481|.129|

- The install year of a covering is 2026 − floor(20 × draw), giving 2007 to 2026. A blind installed through 2020 has a long pull cord with probability 0.70. All others have a wand or a cordless rail, and no reachable cord over 0.22 m.

### Makeshift coverings

- A flag is 1.50×0.90. It hangs in landscape or portrait, whichever covers more of the opening, with ties going to landscape. The covered share is min(1, flag width/W) × min(1, flag height/H). Portrait wins on arched, colonial and casement. Its top edge is 0.03 above the head. It is fixed at the two top corners, with a tilt drawn evenly from −2 to 2 degrees and a sag of 0.02.
- Foil is taped to the inner glass or its frame in horizontal strips 0.45 wide with 0.03 overlap. The strip count is ceil((H − 0.03) / 0.42). Foil weighs 67.5 g/m² at 25 micrometres. The heaviest window, 291.6 g, is below the 350 g allowed on glass. One foil window in three has a gap 0.01 to 0.03 high.
- A sheet is a twin flat sheet of 1.68×2.44. It is pinned at five points along the top with 0.05 of sag between them. A wider opening uses a double of 2.06 or a queen of 2.29.
- To open a flag or sheet, the player tucks a lower corner over the opposite top corner in 0.8 s, and `cover` goes to 0.35. Foil only offers Take down, 1.5 s after contact, which leaves 1 crumpled ball that cannot be put back.

### Light through a covering

Transmission through the closed material is τ. The values are chosen, and the 5% screen matches the eSim paper.

|Material|lace|sheer|unlined drape|lined drape|vertical closed|screen roller|translucent roller|blackout|flag|foil|sheet|
|---|---|---|---|---|---|---|---|---|---|---|---|
|τ|.65|.45|.12|.02|.10|.05|.30|0|.35|0|.30|

For slatted blinds τ is f at the viewing elevation. A lamp or room without a viewer uses e = 0. Window transmission is T = 1 − a(1 − τ), where a is `cover` times the geometric share of the glass that the closed covering spans. T is 1 for a bare window. Diffuse materials glow with the room light.

A person within 0.5 m of lace, sheer, a translucent roller or a sheet casts a silhouette. Edge blur is 0.10 m per metre between person and cloth, with a minimum of 0.01. Other coverings show none.

### Player and resident timeline

1. The provider offers Open, Close or Tilt when the covering is aimed at, is within 1.77 m measured horizontally from the feet, and nothing solid lies between. Glass, walls and closed doors block it.
2. E is pressed at 0 ms. If the covering is at least half closed the target is open, otherwise it is closed.
3. The hand touches at 450 ms. This is the approach and reach time in the furniture interaction spec, which is not built, so this item runs the timeline itself until it connects. The covering starts to move and `contact` is published.
4. The covering arrives after its own travel time and `settled` is published once. The hand releases after at most 0.60 m and the covering continues to the target.
5. The arm is down 300 ms after `settled`.
6. A second E before 450 ms cancels with no change. A second E after contact reverses at once from the current position. The new move takes max(0.15 s, full time × remaining share of travel) and publishes one `changed` event with the new target.
7. If the actor is pushed beyond 1.77 m, struck or stopped, the covering stays where it is and publishes `settled` with cause `cancelled`.
8. An aim that misses the covering makes no offer. Input is never buffered.

The Tilt offer appears when the aim point is within 0.15 m of the wand or tilt cord. It goes to 75 degrees if tilt is below 37.5 and to 0 otherwise. No resident routine moves coverings today. When `window-life` connects, residents use the same timeline. This item adds no perception, conversation, gossip or resident memory.

### Rugs

- Sizes are mat 0.45×0.75, small 0.80×1.50, runner 0.80×2.50, medium 1.60×2.30 and large 2.00×3.00. A caller may request any rectangle from 0.45 to 4.00 on a side. Borders keep their printed width in metres and the field pattern extends.
- Construction and pile are flatweave 5 mm, low pile 10 mm, braided 12 mm, jute 8 mm and shag 30 mm. Areal mass is 900, 920, 1,500, 2,000 and 2,200 g/m². Only low pile is sourced. Braided rugs are ovals.
- The rug lies on the highest floor point below it and may bridge at most 0.005 of floor unevenness. Over 0.005, or across a threshold, stair or floor edge, placement is refused. It has no collider and makes no step. Feet and legs sink through the pile, and legs leave a flattened ring 0.02 wide.
- A rug is refused where a door sweeps with less clearance than the pile height. A normal 0.012 door gap refuses only shag.
- Take is offered at a rug edge if no person, furniture or loose object stands on it. After contact at 450 ms, folding and rolling takes 2,000 ms. Custody changes once at 2,450 ms. A cancel before then lays the rug back in 300 ms.
- The rug is folded once across its width and rolled. A medium low pile rug weighs 1.6×2.3×920=3,386 g and becomes 0.80 long and √(4×2.3×0.02/π) = 0.242 in diameter. A large one weighs 5,520 g and is 1.00 long and 0.276 in diameter. Both need two hands. Inventory refuses a longest side above 1,200 mm, so a rug wider than 2.40 cannot be taken, and no two-person carry exists. The Inventory definition holds the rolled size.
- Laying a rug uses the same time in reverse. Footsteps drop by 3 dB on flatweave and jute, 5 on low pile and braided, and 8 on shag.

### Cushions, throws and bedding

- Cushions are 0.50×0.50×0.15 at 700 g, 0.40×0.40×0.13 at 450 g, 0.30×0.50×0.12 at 450 g, floor cushions 0.60×0.60×0.12 at 2,500 g, and tied seat pads 0.40×0.40×0.04 at 350 g.
- Under a seated or leaning person a cushion loses 40% of thickness in 200 ms and recovers in 600 ms after release. A loose cushion is a dynamic body with friction 0.6 and restitution 0.05. It moves when walked into and never pushes or slows a person.
- A sofa has 0, 1, 2, 3 or 4 cushions with weights 15, 15, 35, 20 and 15. They lean 15 degrees back and rotate up to 8 degrees at random.
- A throw is 1.30×1.70 and weighs 600 g. It has folded, draped and crumpled shapes. Draped cloth follows its support with 0.003 to 0.015 of clearance and hangs at most 0.55 down. Tidiness T from 0 to 1 gives crumpled with probability 0.8×(1 − T), and the remainder splits equally between folded and draped.
- Beds keep their quilt, mattress sheet and pillow meshes from `beds-and-bedroom-furniture`. This item supplies the print, colours and pillow count through that item's `provideBedding`. The quilt print includes a turned-down sheet band over the top 0.25. A twin has 1 pillow with probability 0.70 and otherwise 2. A double or larger has 2 with probability 0.65 and otherwise 4, of which two are shams. A crib gets none.
- Set sizes are twin 1.73×2.18, double and queen 2.18×2.18, and king 2.64×2.29 covers. Folded spares are 0.40×0.30×0.08 for a sheet set and 0.60×0.45×0.25 for a duvet.
- Every bedroom except a student bedroom uses a matched set with probability 0.80. In a student bedroom it is 0.35 and the quilt, sheet and pillowcases otherwise draw separately.
- A cushion or throw is taken with one hand. Custody changes on contact at 450 ms, and the arm settles by 750. Placing uses the same times.

### Patterns and colours

The 24 grammars are solid, slub, pinstripe, ticking stripe, awning stripe, bayadere, gingham, windowpane, tartan, houndstooth, herringbone, chevron, polka dot, scattered dot, trellis, ogee, diamond, small floral, large floral, leafy vine, paisley-like teardrop, brush stroke, terrazzo chip and block geometric. The build script draws each and copies no commercial design. Each has a printed repeat of 0.16, 0.32 or 0.64. With 32 colourways this gives 24×3×32=2,304 looks.

A colourway is one of eight grounds with one of four ink sets. Grounds are `#F2EEE4`, `#D9D2C3`, `#A9A59B`, `#4B4F54`, `#2F4358`, `#5F7359`, `#8C3F3A` and `#C79A4B`. Ink sets have three colours each and are quiet `#8E8A80 #C4BCAA #6F7478`, blue `#2F5D8A #8FB3CF #1E2F42`, warm `#B4533C #E0A15C #6A3328` and green `#4F7A5B #A9BE8C #2E4637`. If ink and ground differ by less than 12 in CIELAB lightness, the script moves the ink 20 away from the ground. Lace is always `#F4F0E6`, aged toward `#E6DBC0` by up to 60% over 20 years.

Lace designs are rose sprig, fern, scallop lattice, dotted net, tulip border and geometric star. Rug designs are bordered plain, medallion, runner lozenge, wide stripe, broken stripe, grid, arch, abstract patches, tile, moon curve, braided rings and heathered plain. Flags are Canada 30%, an original two-colour mountain banner 20%, and Ukraine, Italy, Germany, Ireland, Jamaica and a six-stripe rainbow at 50/6=8.33% each.

Folds, stains, pile and weave use position noise with a period above 8 m.

### Which covering a window gets

The decision uses `u(name, key, index) = (FNV1a32("soft-furnishings/" + name + "/" + key + "/" + index) mod 1,000,000) / 1,000,000`. Choose the first kind in table order whose cumulative share exceeds u. Shares are chosen percentages.

|Class|lace|drape|mini|faux|vertical|roller|makeshift|bare|
|---|---|---|---|---|---|---|---|---|
|Built through 1964 (eras A to C)|35|25|12|10|0|10|0|8|
|1965 to 1989 (D and E)|12|34|18|14|4|12|0|6|
|From 1990 (F to H)|2|26|12|28|2|26|0|4|
|Apartment|1|14|14|4|28|34|1|4|
|Student bedroom|1|8|48|3|4|12|18|6|

Makeshift splits into flag 40%, foil 20% and sheet 40%. A household draws once per home and uses that kind in all rooms, with three exceptions. A bedroom that draws bare gets a translucent roller. A kitchen that draws drape gets a faux blind. A hopper that draws lace or drape gets a translucent roller. A student bedroom draws for itself. Lace windows also get a translucent roller behind them with probability 0.50. Rollers are 40% screen, 40% translucent and 20% blackout. Drape windows add sheer behind them with probability 0.20. Layers have separate `cover` values, and T is the product of their transmissions.

### Position through the day

Daytime `cover` has a mean m. Fully closed has probability m − 0.10, fully open 0.90 − m, and 0.25, 0.50 and 0.75 share 0.20 equally. Bound m to 0.10 to 0.90.

- Apartments use the measured sunny means by facade azimuth clockwise from north. South-east, 90 to under 180 degrees, is 0.741. South-west, 180 to under 270, is 0.853. North-west is 0.629, and north-east, which the paper lacks, uses the same. The ground floor adds 0.33 before the bound.
- House living rooms, kitchens and other rooms use 0.45. Bedrooms use 0.60 and student bedrooms 0.80, all chosen.
- At night a window closes with probability 0.85 in bedrooms, 0.90 in student bedrooms, 0.65 in living rooms, 0.40 in kitchens and 0.50 elsewhere. Any other window keeps its day value.
- The daily opening time for draw q is 7:00+2 h × q/0.486 when q is below 0.486, and otherwise 9:00+4 h × (q − 0.486)/0.514.
- The closing time is 17:00+2 h × q/0.27 when q is below 0.27, and otherwise 19:00+4 h × (q − 0.27)/0.73.

Until `window-life` connects, this schedule moves coverings by itself. If the player or any resident is in the room, the change waits until it is empty. Bare, foil, flag and sheet windows do not follow the schedule.

### Sun, wear, wind and damage

- Drape, lace, flag and sheet on south-east and south-west windows lose saturation by clamp(0.02×(age − 5), 0, 0.20).
- Wear uses the material library's 0, 12 and 36% levels, most on hems and rug walking lines.
- When a sash is open, cloth moves inward by 0.30 m × S(v/8) × open fraction × lightness, where S(x) is 3x² − 2x³ clamped to 0 to 1 and v is wind speed toward the opening in m/s. Lightness is 1.0 lace, 0.9 sheer, 0.8 flag and sheet, 0.5 unlined drape and vertical, 0.3 lined drape and 0.1 roller. Slats and foil do not swing. Flutter has a 1.5 s period and an amplitude of 20% of that displacement, and the sum is limited to 0.30.
- Cloth is a DamageModel part with 100 CP and the upholstery rule, 2 CP lost per DP. A 20 DP hit leaves 60 CP and a 50 DP hit leaves 0. Fire doubles the dose first, giving 4 CP per DP. This item's own looks, which differ from DamageModel's stages at 75 and 25, are local holes from 99 to 60 CP and cloth torn from part of its rings from 59 to 1. At 0 it falls, in 0.69 s from a colonial rod, and becomes a crumpled object. The rod stays.
- A blind at condition C has round((1 − C/100) × 0.3 × N) bent slats. Below 40, half of them are missing instead. A new student mini blind draws condition evenly from 50 to 90.
- Rain through an open or broken window wets cloth within 0.5 m through the covering's own wet value. Soaked cloth is 30% darker and dries in 2 game hours.

## States and edge cases

Covering motion has the states `idle`, `reaching`, `moving` and `fallen`. `idle` goes to `reaching` on press, to `moving` on contact and back to `idle` on `settled`. DamageModel can move any state to `fallen`. A fallen covering offers Take only. A repair or new purchase returns it to `idle` with `cover` 0.

- **Two actors.** The first `reserve` holds the covering. A second actor gets no offer until release.
- **A body in the cloth.** Cloth moves up to 0.10 away from a person and returns in 400 ms. A blind or roller that meets a person or fixed object stops 0.01 above it and publishes `settled` with cause `obstructed`. Neither ever pushes or slows a person.
- **Window sash.** An inward sash decides first. A closed blind, roller, flag or sheet on a hopper must be raised first, and the window's action reports `Raise the blind first`. Foil blocks the sash until taken down. Other cloth never blocks it.
- **Broken glass.** Cloth moves with the wind as though the leaf were fully open. Foil taped to a broken pane falls with it. The hole in the glass alone decides whether a person can climb through, and cloth is pushed aside undamaged.
- **Doors, walls and floors.** Nothing here acts through a wall or closed door. A thrown cushion bounces from intact glass. A rug never shows on the ceiling below.
- **Room unload.** A moving covering finishes at its target and is saved. During `reaching` nothing changes.
- **Failed or late asset.** If the texture fails, show the solid ground colour on the same mesh. If the mesh fails, leave the window bare. Either reports one error. A load from an older dressing revision is released and never attached. Cancelling a dress call removes everything it made.
- **Unknown window type.** Use the numeric W and H with the same formulas. If the clear width is below 0.30 or height below 0.40, return `refused:size` and leave it bare.
- **Missing neighbours.** The map cannot start without the required features. An unbuilt item that has not connected removes only its own response. Without a graphics bridge `ctx.get('material-library')` throws, so catch that and use plain materials.
- **Time.** A jump of the game clock applies the state for the new minute without playing missed motion.
- **Persistence.** Save only differences from the seeded default, in version 1 records of window key, kind, design, colourway, cover for each layer, tilt and revision. A player's change of position holds until that window's next scheduled time. Kind changes and removed foil are permanent. A rug, cushion or throw becomes an Inventory record at its first take or move, and that key is never seeded again. Condition is a DamageModel record. Save through the host's `version`, `scope: 'world'`, `accepts`, `save` and `ctx.checkpoint()`. The host drops the whole record if `accepts` returns false, so `accepts` checks only the version and the list, and this item checks each row. An invalid row is reported once, uses the default and is written back unchanged.
- **Fire.** Heat uses the DamageModel upholstery rule. Flames belong to the fire owner.

## Interfaces

Put runtime code in `src/things/soft-furnishings/`, build scripts in `tools/things/soft-furnishings/` and exports in `public/assets/things/soft-furnishings/`. Add the feature `soft-furnishings` to `src/things/feature-modules/catalog.ts`. It requires only features that exist today: `material-library`, `damage-model`, `inventory-and-ownership`, `save-state`, `wind-field`, `game-clock`, `interaction-arbitration`, `level-of-detail` and `night-light-rendering`. In the host, one missing or cyclic ID, or one error thrown by `setup`, stops every feature and the map. `ctx.get` also throws for an ID that is not required. So never require an unbuilt item, and never throw from `setup` or `update`.

Unbuilt items join later through `connect(owner, provider)`. The owners are `furniture-asset-contract`, `furniture-interactions`, `residential-window-family`, `window-life`, `student-rental-dressing` and the room generators. It throws on an unknown or duplicate owner and returns a remover. The later item makes the call, so no cycle forms.

### Provided by `ctx.get('soft-furnishings')`

- `catalogue(filter)` returns immutable definitions in the furniture contract's `define` shape. Every call throws on an unknown kind, owner or event name.
- `dress(request)` takes a window key, type, W, H, sill and head height, wall depth, lining depth, wall frame, facet list, facade azimuth, floor, room use, dwelling class, build year, household key and dressing revision. It returns `{key, ready, dispose}`.
- `place(request)` places a rug, cushion, throw or folded spare with a pose, support key, household key and tidiness. It returns the placement or a reason of `size`, `floor`, `door`, `occupied` or `support`.
- `read(key)` returns kind, design, colourway, layers, cover, tilt, motion, condition, target and revision.
- `setCovering(key, state, actor, revision)` starts the shared timeline, or applies at once when `actor` is null. It returns false for a stale revision.
- `provideDressing(provider)` lets one provider choose the covering for a window. It returns a choice, or `null` for the default draw.
- `transmission(key, elevation)` returns T, and `silhouettePlane(key)` returns the cloth plane, blur rule and T.
- `clearForSash(key)` returns true or the message above. `legacyCovering(block, edge, bay)` returns the kind, cover and colourway a shader bay shows.
- `pattern(request)` returns a material-library descriptor for a grammar, repeat, colourway, frame and wear. `bedding(household, bed)` returns the prints and pillow count.
- `setSoil(id, amount)` accepts 0 to 1 dirt for washable pieces.
- `subscribe(filter, listener)` sends `ready`, `contact`, `changed`, `settled`, `fallen`, `placed`, `taken` and `removed`, each with key, revision, cause and world position. Listeners run after the change from a queue, at most 32 calls a frame (chosen), and a listener that throws is reported and skipped.

### Used from other items

- `furniture-asset-contract` is only a spec. Until it connects, this item keeps its own definitions, `fit` and `reserve`. Then it uses `define`, `fit`, `bind`, `read`, `reserve`, `contact`, `release` and `subscribe`. Coverings are wall mounts, and flags and foil state the permission for a mount on glass. A cushion states `lean` and a rug `floor-cover`.
- `material-library`: use `bind(mesh, descriptor, materials)`, `describe` and `registerFinish`. Base fabric is `#556474` with roughness 0.89, tinted by the pattern. A descriptor has no pattern slot, so add the pattern, wind and wet code in this item's own `onBeforeCompile` before `bind`, which chains it. The library's wetness covers the whole map, so each covering keeps its own wet value from 0 to 1.
- `asset-pipeline` exposes no service. Import `readAsset`, `loadLevel`, `partsFor` and `costFor` from `src/things/asset-pipeline/index.ts`. Every asset has exactly three GLB levels in class `prop`, 8,000, 2,000 and 500 triangles. `loadLevel` checks bounds within 1 mm, so stretch the instance and not the source. The pattern array is not a GLB and exceeds the class limit of 16.78 MB, so this item loads and releases it itself.
- `interaction-arbitration`: use `register`. Its aim test is a screen radius, so give each covering its own aim points. A provider whose `query` throws is removed. When `furniture-interactions` connects, withdraw the direct offer first, so E never has two owners.
- `residential-window-family` is only a spec. Once connected, use `onWindow`, `windowState` and `paneSurfaces`, and dress each window on `ready`.
- `damage-model`: register coverings as kind `furniture` with profile `upholstery`, because an unknown profile silently becomes masonry. `registerPart` throws on a duplicate key and during event delivery, so queue dressing outside listeners. A seeded condition goes in `initial` and must be equal on every load.
- `inventory-and-ownership`: sizes are whole millimetres and masses whole grams. Every commit needs `expected` from a fresh `preview`. Entries stay in the save forever, so register a seeded rug or cushion only at its first take or move.
- `wind-field`: call `sample` just outside the opening and take the part of `wind` that points inward. An indoor point is sheltered. `game-clock`: read `ctx.clock.current().minute` and use `subscribe` for jumps.
- `level-of-detail`: call `registerPart` with one `batch` key for each window, because a batch with mixed levels falls back to L0. `apply` moves the window between this item's instance groups. A level's `limit` is a projected size in pixels, and its `proof` applies the distances below. Only `Court.present` calls `select` today, and it returns early without the Arts furniture, so milestone 8 must call it everywhere. The item that registers an opening sets its `transmission` and reads T from here.

### Hooks for later items

- `student-rental-dressing` decides which student windows get flags, foil or posters through `provideDressing`, and its choice wins.
- `window-life` decides when residents move coverings through `setCovering`. When it claims a home, the fallback schedule stops for that home.
- `window-light-at-night` and `home-lighting-fixtures` read `transmission` and `silhouettePlane`. The lighting spec plans 0 for any closed curtain, and it must use T instead. `night-light-rendering` has no transmission or silhouette input today. Milestone 9 adds the shader bays' T to its `surfaces.ts`.
- `beds-and-bedroom-furniture` accepts `bedding` through its `provideBedding`.
- `living-and-family-rooms-generator`, `dining-rooms-generator`, `entries-halls-and-laundry` and `room-furnishing-generator` choose poses, and this item validates fit.
- `laundry-and-cleaning-items` calls `setSoil`. `home-furnishing-by-player` uses `catalogue`, `place` and `setCovering`. `sofas-and-armchairs` supplies cushion support points.

Chosen prices in Canadian cents are lace pair 1999, sheer pair 1799, drape pair 4999, mini blind 1499, faux blind 4499, vertical blind 6999, roller 3499, flag 1299, foil roll 599, sheet 1499, cushion 1499, floor cushion 2999, seat pad 899, throw 2499 and duvet set 4999. Rugs cost 3000 per square metre.

### Existing code

- Keep these pieces, which have their own owners: `rug` in `src/student-rooms.ts`, roller blinds in `src/biology-flex.ts`, `carvedCurtain` in `src/foodrow.ts`, `drapes` in `src/park-tennis.ts`, flagpole cloth in `src/things/wind-field/cloth.ts`, `CARPET` floors as in `src/city-rev-room.ts`, and seat cushions in `src/venues.ts`, `src/city-bistro.ts` and `src/west-office-lobby.ts`.
- `floorType` in `src/sound.ts` returns `carpet` only in the library and `tile` in every other room, whatever lies on the floor. Milestone 4 adds a lookup by position there for rugs.
- Keep the curtain wall blinds in `src/graphics.ts` materials 3 and 12, which draw offices.
- Replace, only for residential bays, the `blind` and `curtain` lines in `src/city-windows.ts`. Coverage gives the rule.
- No file, save key or test is deleted. Milestone 9 changes these users of the bay codes together, through one helper that returns the base code. `src/city-homes.ts` also sizes its panes by code, and `src/city-facades.ts` chooses the codes. `src/graphics.ts` line 920 accepts only 90 to 98. In `src/things/night-light-rendering/`, `panel()` in `anchors.ts` (called by `src/mesh.ts`) and `opening[kind-90]` in `surfaces.ts` need the base code, and `tests/night-light-rendering.test.mjs` needs new cases.
- `src/city-albert-towers.ts`, `src/city-lester-front.ts`, `src/city-icon.ts`, `src/city-residence.ts`, `src/city-portico.ts` and `src/city-store-walls.ts` also draw bays. Check each for the towers below.

## Coverage

On 23 December 2026 a node script grouped `public/assets/campus.json` blocks by `city.style` and printed `{"terrace":96,"midrise":18,"home":1474,"apartments":104,"courtyards":32} 1724`. Leave out two hotels, 150152669 in `apartments` and 301721523 in `midrise`. Another 55 private apartment blocks have their own tower styles: hub 11, co-op 8, old 7, lester, cooperage and phillip 4 each, suites 3, onyx 2, and one each of beechmount, keats, myrez, red, sage, sage6, icon, fenwick, yellow, society, corner and albert. The total is 1,724−2+55=1,777 blocks, and all receive coverings. University residences (`rev`, `minota`, `campus`, `uwp`, `village`, `court`, `king`, `link`, `courtyard` and `nrb`) keep their present windows until an item owns their rooms.

**Real windows.** No owner publishes real windows or generated home rooms today, so until milestone 9 this item is seen only in the test room. Later, every opening that a window owner publishes is dressed when ready, and the audit requires published = dressed + bare + refused. Rugs, cushions, throws and bedding appear in every room that a generator furnishes.

**Shader windows.** A shader wall keeps its bays and gains the residential draw. The surface attribute in `src/mesh.ts` is an unsigned 8-bit value, and codes 200 to 228 are unused today. To the base codes 90 to 98, add 110 for houses, 120 for apartments and 130 for licensed student houses. In the shader, class is floor((m − 200)/10) and base is 90 + mod(m − 200, 10). Non-residential walls keep 90 to 98 and must render exactly as before. So do the ground-floor lobby that `facade` draws in residential blocks, and `PARKING_BAY`. Walls without bays stay plain.

- `home`, `terrace` and `courtyards` use the house range. Of those 1,602 blocks, the 168 licensed houses in `student-lodging-houses` use the student range, leaving 1,434. `apartments`, `midrise` and the 55 tower blocks use the apartment range, 103+17+55=175 blocks. The 168 block IDs come from the licence copy that `student-lodging-houses` will freeze, whose count may differ. Until it exists those houses use the house class. The audit reports any licensed block outside the house group, and it keeps its own class.
- House shader shares are lace 10, drape 29, mini 14, faux 21, vertical 2, roller 19, makeshift 0 and bare 5. They weight the three era rows by the build years in `interior-finish-palettes`: 154 blocks through 1964, 412 to 1989 and 612 from 1990. Apartments and student houses use their own rows.
- Draw from `noise21(bay + vec2(53, 17))` and position from `noise21(bay + vec2(91, 7))`. `surfaces.ts` can repeat both on the CPU. If that noise is not uniform over the real bays, move the kind cutoffs to the matching quantiles measured on the CPU copy, until each class meets the audit limit. Night position switches bay by bay as twilight rises from 0.2 to 0.8. The existing occupancy draw stays. For the new codes T replaces the glow factors `(1−.68*blind)*(1−.26*curtain)`, since both would dim it twice, and the distant average uses the class mean. `bay()` in `surfaces.ts` applies the same T to street light, always at the night position, because `live.ts` recalculates only when the nearby meshes or the 64 m cell change.
- When a real window replaces a bay, it uses `legacyCovering(block, edge, bay)` as its default, so nothing visibly changes. The era table applies only where no bay existed.

**Variants.** The catalogue has 15 covering definitions: lace full, lace café, sheer, unlined drape, lined drape, mini, faux, fabric vertical, PVC vertical, screen roller, translucent roller, blackout roller, flag, foil and sheet. It has 5×5=25 rugs, 5 cushions, 3 throws (woven, knit and fleece) and 5 bedding targets (quilt cover, sheet, pillowcase, sham and folded spare), 53 definitions in all.

**Student rooms.** The student spec has 133×4+70×5+19×6=996 bedrooms. At one window each, 18% makeshift is about 179.

**Loose pieces.** Living rooms with a hard floor have a rug with probability 0.70, bedrooms 0.45, student bedrooms 0.25 and halls a runner 0.40. Beds have a throw with probability 0.35 and sofas 0.30. A room generator's own rule wins.

## Art direction

**Silhouette.** Hems and edges are straight on drapes, slightly wavy on lace, and uneven on sheets and flags. Hems are 0.08 deep on drapes and 0.03 on lace.

**Materials.** Cloth uses the library fabric family with a printed mask. Lace uses the cutout mask with thread edges, never a grey blend. Mini blinds are painted sheet metal at roughness 0.45, colour `#E9E6DC` or `#F4F4F0`. Faux wood is `#EFECE4`, `#CFC5B2` or `#6B4A33` with an embossed grain. Vertical vanes are `#E4DDCF` or `#C9C7C1`. Rollers are `#F3F2EE`, `#B9B6AE` or `#4A4D50`. Foil is bare metal `#C2C5C7` at roughness 0.35, with creases 0.01 to 0.06 across. Rods are black, brushed steel or white in equal shares.

**Wear.** Bent slats sit near eye height and by the cord. Lace sags slightly between rings. Rugs have a paler walking line and, with probability 0.10, one corner curled up to 0.01. There are no logos or words.

**Meshes and distance.** One panel mesh of 96×12 cells is deformed in the vertex shader for all cloth on rods. Two panels are 2×96×12×2=4,608 triangles, and rod and rings bring L0 to at most 4,800. L1 has two panels of 48×4 cells, 768 triangles, and at most 900 in total. L2 has at most 120, with fold shading in a relief layer. Mini slats at L0 have 12 triangles each, so the module has 104×12=1,248 before cords.

At 800 pixels high and 55 degrees, one metre covers 768.4/D pixels at D metres. The worst L1 fold error, on a 1.3 m half span, is 0.0271² × 90.7/8=0.0083 m. That is a quarter pixel at 25.5 m, so L1 starts at 26 m. L2 loses half a fold, so it starts at 768.4×0.0546/0.25=168 m. Scale both for other lenses.

Slats become a single sheet when their pitch reaches two pixels. That is 0.0215×768.4/2=8.3 m for mini, 16.9 m for faux and 30.4 m for vanes. Its shader integrates slat coverage over each pixel. A quarter-pixel edge shift can change an edge pixel by a quarter of its contrast, so the level-of-detail rule of 1 in 255 cannot hold on cloth outlines. Use the chosen limits in check 23 instead. If a comparison exceeds them, raise that switch distance in 25% steps, within the budgets below.

**Budgets.** The densest place is block 837001102 at (−140.20, 784.59), which has 32 residential blocks within 60 m counting itself. The window counts below are a chosen upper limit for that street.

|Set|Number × triangles|Total|
|---|---|---|
|Windows L0|16×4,800|76,800|
|Windows L1|400×900|360,000|
|Windows L2|600×120|72,000|
|Loose pieces near|48×1,200|57,600|
|Loose pieces far|400×200|80,000|
|All||646,400|

With the shadow pass this doubles to 1,292,800, which is 25.9% of the laptop ceiling of 5,000,000. All limits in this part are chosen and none has been measured. Milestone 8 first measures a baseline as in check 24. Windows use 9 mesh groups × 3 levels × 2 passes = 54 draws and loose pieces 3×2×2=12. The total is 66 and the limit is 70, or 4.7% of 1,500.

**Textures.** One 512×512 array has 60 layers: 24 grammars, 6 lace, 2 weave, 12 rugs, 8 flags and 8 relief. Pattern layers store ink masks that serve all colourways. With BC7, or ASTC 4×4 where BC7 is missing, each layer with mipmaps is 349,552 bytes. The total is 60×349,552=20,973,120 bytes, or 20.97 MB. With meshes the limit is 24 MB.

**Reference.** Render each family beside `public/assets/campus-bench.glb` until `art-reference-set` supplies an approved bench. Cloth must show thread and hem wherever the bench shows its fasteners.

## Milestones

```json
[
  {"title": "Curtains that fit and open", "goal": "Deliver the test room, catalogue service and drapes, sheer and lace on rods, fitted to all nine window types, with the open, close, reverse and cancel timeline."},
  {"title": "Blinds and roller shades", "goal": "Add mini, faux wood and vertical blinds and three roller shades that raise, traverse and tilt, with openness that follows the view angle and correct mounts and cords."},
  {"title": "Patterns, lace and makeshift coverings", "goal": "Add the pattern array, lace designs, flags, foil and bedsheets, and transmission and silhouettes seen from outside by day and night."},
  {"title": "Rugs", "goal": "Add five rug constructions in five sizes and made to size, with fit rules, furniture and foot contact, rolling, carrying and laying."},
  {"title": "Cushions, throws and bedding prints", "goal": "Add cushions, throws in three shapes, folded spares and the bedding print and pillow count provider, with sitting, taking and placing."},
  {"title": "Wind, wear, damage and saved state", "goal": "Make coverings and loose pieces respond to wind, sunlight, age, water and damage, and keep changed state across unload and reload."},
  {"title": "Choice and daily position", "goal": "Choose coverings by dwelling class and household, set day and night positions and times, and accept dressing providers."},
  {"title": "Distance detail and budget", "goal": "Add the reduced levels and exact distant slat coverage, and hold the budgets with no visible change between levels."},
  {"title": "Coverings across the map", "goal": "Dress every residential opening that a window owner publishes and give all remaining residential shader bays the same mix, covering all 1,777 private residential blocks with an audited list."}
]
```

## Acceptance checks

### Setup

These checks have not been run. Nothing of this item exists today, so each check uses only what its own or an earlier milestone delivers, plus the capture harness. Windows, doors, sashes and people in checks 1 to 24 are fixtures made by `softQA`, not city residents or real windows.

Milestone 1 delivers `node tools/things/soft-furnishings/check.mjs <milestone> <output>` and `walk.softQA`, available only on localhost with `?qa`. Its controls are `reset`, `window`, `loose`, `place`, `camera`, `force`, `lamp`, `press`, `advanceTo`, `read`, `measure`, `trace`, `stats`, `renderPair`, `hold`, `fail` and `dispose`. Milestone 6 adds `wind`, `damage` and `age`, and Milestone 8 adds `spawn`. `force` replaces a named draw. `advanceTo` calls `__take.advance(tick)` at 60 ticks a second. `camera` runs after `walk.update` and before `walk.render`, because the harness's own cameras always use 56 degrees and so does the player's.

Unless a check says otherwise, run in the capture harness with a 1280×800 viewport, `seed` 1, `sky` Clear and `when` `2026-10-06T12:00:00-04:00`. `when` sets both the date and the clock, so a night check uses `T22:00`. Register the controls with `registerCapture('soft-furnishings', …)` when `__take` exists. The room stands on the east soccer field, on the fixture's own solid platform. Its top is at −1.900 m, above the field's −2.47 to −1.98 m, from 584 to 594 m east and 168 to 192 m south. `softQA.place` puts the player on it. The room interior spans 587.2 to 591.2 east and 170.6 to 174.6 south and is 2.60 high. The south wall is 0.230 thick with its outside face at 174.830. The window is centred at 589.200 east. The colonial cut spans 588.600 to 589.800 and heights −1.150 to 0.350. Its glass is at 174.740 and its rod at 174.510 south and 0.410 high.

Yaw 0 looks north and positive pitch looks down. All cameras are given as east, height and south.

- **P1** is the player at (589.20, 173.40), yaw 3.1416, pitch 0, with the normal following camera. The north wall shortens its 4.85 m arm to under 2.8 m, so the player's body covers part of the window. Read numbers with `measure` and add a picture from WI.
- **P2** is the player at (591.20, 182.00), yaw 0, pitch 0, outside, with the normal following camera 4.85 m behind. The sideways offset keeps the player clear of the window.
- **WI** is an independent camera at (590.90, 0.40, 170.90) looking at (589.20, −0.60, 174.60), 72 degrees vertical.
- **WO** is an independent camera at (589.20, −0.30, 182.00) looking due north and level, 55 degrees vertical. One metre on the facade is 107.2 pixels.

Every check starts with `reset` and waits for `ready` on each key it names. That event is 0 ms. Position tolerance is 0.002 m and event tolerance is one 60 Hz step, 16.7 ms, unless stated.

### Checks

1. **Milestone 1, open and reverse, normal view P1.** Dress colonial with closed unlined floor drapes. Press E at 0. Expect contact at 450 ms, `settled` at 950 and the arm down at 1,250. Expect each panel 0.700 wide closed and 5×0.05=0.250 open, leaving 0.900 clear. In a second run press at 0 and 700, when `cover` is 0.5. The return takes 250 ms, so expect `cover` 1 at 950 ms with one `contact`, one `changed` and one `settled`.

2. **Milestone 1, all fits, wide views WI and WO.** Dress all nine window types with drapes and with lace. Compare n, λ, stack and time with the table within 0.001 m and one step. For the hopper expect `refused` for both. For colonial expect the drape hem at −1.885 and the lace hem at −1.250. Expect at least 0.030 between any fold and the wall, and in WO no uncovered glass beside the closed panels.

3. **Milestone 1, cancel, block and late load, edge case at P1.** Press at 0 and 449 ms and expect no movement. Press at 0, then move the player to (589.20, 171.50) at 700, 3.01 m from the rod. Expect `cover` to stay at 0.5 with one `settled` of cause `cancelled`. Put a fixture desk with its top at −1.200 below the window. A hem at −1.250 would enter it, so expect the hem at −1.140, 0.01 above the sill. Hold the panel asset, dispose the window, dress it again and release the first load. Expect one covering and no leaked mesh.

4. **Milestone 2, raise and tilt, normal view P1.** Dress colonial with a closed translucent roller and press at 0. Travel takes 1.50 s, so expect `settled` at 1,950 ms. With a mini blind lowered at 0 degrees, aim within 0.15 m of the wand and press. Expect 75 degrees at 950 ms and no raise. Aim at the middle of the slats and press at 1,500. Expect it raised at 3,450 ms with a 0.192 stack.

5. **Milestone 2, see through slats, wide view WO.** Put a pure white board behind lowered matt black test slats without thickness or cords. Force tilts of 0, 30, 45, 60 and 75 degrees and render 64 accumulated samples. Average a band at camera height of 10 mini pitches (0.215 m) or 5 faux pitches (0.220 m). Expect the white share to match the e = 0 rows of the tilt table within 0.03. Count 66 mini slats, 32 faux slats and 18 vanes.

6. **Milestone 2, mounts, cords and obstruction, edge case with WI.** Dress a casement with faux wood and expect an outside mount, since 0.057 exceeds 0.045. Expect an inside mount on colonial. Force the cord draw to 0.69 and the install year draw to 0.30 and 0.25. Expect a long cord for 2020 and no reachable cord over 0.22 m for 2021. Close a colonial roller onto a fixed block 0.40 above the sill. Expect the hem to stop 0.41 above the sill with cause `obstructed` and the block not to move. On a hopper with a lowered roller expect `clearForSash` to return the message, and true after raising.

7. **Milestone 3, makeshift coverings, normal view P2.** On colonial show the Canadian flag, foil and a sheet in turn. Expect the flag in portrait, covering 0.75 of the opening width. Expect four strips of dull creased foil, 1.2×1.8×67.5=145.8 g, with no mirror image. Hang the original banner facing the room and expect it reversed from outside.

8. **Milestone 3, night privacy, wide view WO.** Set 22:00 and `lamp(80)` with the lamp at (589.20, −0.40, 172.60). Put a fixture person at (589.20, 174.20). Close each covering. Expect 80T of 52 cd for lace, 36 for sheer, 1.6 for lined drape, 24 for translucent roller, 4 for screen, 24 for sheet and 0 for gapless foil and blackout. Every one covers the whole 1.20 opening, so a = 1. Mask off the rollers' side gaps. Expect a soft person only through lace, sheer, translucent roller and sheet.

9. **Milestone 3, pattern build and texture failure, edge case with WI.** Build twice from clean output and expect identical hashes. Expect 60 layers, 2,304 valid descriptors and 20,973,120 bytes of texture data. Open and close a gingham drape and expect the same number of printed squares across the cloth. Make the array load fail and expect cloth in the ground colour and one error.

10. **Milestone 4, roll and carry, normal view.** Lay a medium low pile rug centred at (589.20, 172.40) with its long side north to south. Its south edge is at 173.55. Omit the south wall, which would block the following camera. Place the player at (589.20, 174.60) with yaw 0 and pitch atan(1.38/1.05)=0.92, and press E on the edge. Expect contact at 450 ms and custody at 2,450 ms of a roll of 3,386 g, 0.800 long and 0.242 in diameter, held in both hands. Press at 3,000 to lay it at the same pose and expect it flat at 5,450 ms.

11. **Milestone 4, sizes and surface, wide view WI.** Show the 25 rugs in turn, omitting walls where needed. Compare size and pile within 0.001 m. Stretch a bordered rug from 1.60 to 3.20 wide and expect the border to keep its width. Walk across each and expect the bare-floor eye height. Orbit once and expect no flicker.

12. **Milestone 4, refusals and cancel, edge case with WI.** Sweep a door with 0.012 clearance over all five constructions and expect only shag to be refused with `door`. Put a 0.006 floor step under the rug and expect `floor`, then 0.005 and expect acceptance. Put a fixture chair on the rug and expect no Take offer. Try to take a 2.41 wide rug and expect refusal at a folded length of 1.205. Cancel a roll at 2,449 ms and expect the rug flat by 2,749 with no custody change.

13. **Milestone 5, take and place, normal view.** Put a fixture seat 1.80×0.85×0.43 high at (589.20, 171.20) facing south, with four cushions. Place the player at (589.20, 172.20), yaw 0.17, pitch 0.50, which aims at the second cushion from the west. Press at 0 and expect custody at 450 ms and the arm settled at 750 ms. Place it on the floor at 1,500 and expect it there at 1,950 with the same ID.

14. **Milestone 5, sitting, throws and prints, wide view WI.** Seat a fixture person against a 0.15 thick cushion. Expect 0.090 at 200 ms after contact and 0.150 again 600 ms after rising. Show folded, draped and crumpled throws on the seat arm, the draped one with 0.003 to 0.015 of clearance. Bind a print to a 1.40×2.00 fixture quilt sheet with a turned-down band and expect the band to end 0.250 from its top edge.

15. **Milestone 5, draws and exclusions, edge case.** Force sofa draws of 0.149, 0.150, 0.649 and 0.850 and expect 0, 1, 2 and 4 cushions. At tidiness 0 force throw draws 0.799 and 0.800 and expect crumpled then folded. At tidiness 1 expect folded for 0.499 and draped for 0.500. Ask for crib bedding and expect no pillow and no quilt. For a double bed force 0.649 and 0.650 and expect 2 pillows and then 4.

16. **Milestone 6, damage and rain, normal view P1.** Apply 20 DP to a closed colonial floor drape, then 30 DP more, through DamageModel's `contact` with cause `explicit`. Expect 60 CP with local holes, then 0 and a fall that ends 0.69 s later within 0.05 s. Expect the rod in place and one `fallen` event. On a new lace panel set its own wet value to 1 and expect it 30% darker, then dry after two game hours.

17. **Milestone 6, wind and fading, wide view WI.** Dress colonial with closed lace, open the fixture sash fully, force steady wind toward the room and force flutter to zero. At 0, 4, 8 and 20 m/s expect an inward displacement of 0, 0.150, 0.300 and 0.300 m. Restore flutter and expect a peak never above 0.300. Close the sash and expect stillness within 1 s. Set the azimuth to 180 degrees and ages 5, 10, 15 and 30 years. Expect saturation losses of 0, 10, 20 and 20%.

18. **Milestone 6, bent slats, save and reload, edge case with WI.** Set a 66 slat mini blind to 50 CP and expect round(0.5×0.3×66)=10 slats, all bent. Take down a foil window, put a drape at `cover` 0.5, tilt a blind to 75 and move a rug by 0.50 m. Unload, reload the page in the same browser context, and rebuild the fixtures with the same keys, since fixtures are not saved. Expect the same four changes, no duplicate and no record for an unchanged window. Load a row with kind `xyz` beside a good row. Expect the default, one error and the bad row written back unchanged.

19. **Milestone 7, covering draw, normal view P2.** The hash of `soft-furnishings/kind/softQA/1` is 3,965,582,300, so u = 0.582300. Expect drape for a home built through 1964 (.35 to .60), mini for 1965 to 1989 (.46 to .64), faux from 1990 (.40 to .68), vertical in an apartment (.33 to .61) and faux in a student bedroom (.57 to .60). Show each on colonial.

20. **Milestone 7, a student street, wide view.** Lay 40 colonial windows as a flat 10×4 grid 1.6 m apart horizontally and 1.9 m vertically on a fixture panel centred at (589.20, 1.80, 174.83), with the test room hidden. The grid is 15.6 wide and 7.2 high and clears the platform. Put the camera at (589.20, 1.80, 191.00), 55 degrees. Use keys `softQA-student/1` to `/40`. Then draw keys 1 to 996 and expect lace 6, drape 79, mini 479, faux 27, vertical 38, roller 122, makeshift 186 and bare 59, and 72 flags, 38 foil and 76 sheets.

21. **Milestone 7, positions, times and providers, edge case.** For a house living room, with m = 0.45, force 0.349, 0.350, 0.799 and 0.800 and expect `cover` 1, 0, 0 and 0.25. For a ground-floor south-west apartment expect m = 0.90. Force opening draw 0.243 and closing draw 0.135, and expect 8:00 and 18:00. Force both to 0.999999 and expect times within one second of 13:00 and 23:00. Put the player in the room at 18:00 and expect no movement until the player leaves. Bind a provider that returns foil and expect foil, then remove it and expect the default. Send a stale revision and expect no change.

22. **Milestone 8, walking past, normal view.** Dress colonial with each covering in turn. Move the player backwards by script from (591.20, 176.00) to (591.20, 191.00) at 1.4 m/s, facing north, and record the following camera. Expect no visible switch, shimmer or moiré. Expect the mini blind to become its sheet 8.3 m from the camera, within 0.2 m.

23. **Milestone 8, equal detail, wide view.** Use `renderPair` with forced levels for each covering at the exact switch distances. These are 26 m and 168 m for cloth, 8.3 m for mini, 16.9 m for faux and 30.4 m for vanes. Put the camera due south at the window's centre height, hide all other objects and render both at 64 accumulated samples. In each colour channel expect a difference of at most 64 of 255 within one pixel of any L0 outline, at most 4 elsewhere, and a mean of at most 1 over the covering. Test by day and with `lamp(80)` at 22:00.

24. **Milestone 8, worst case budget, edge case.** On Ralph run `spawn` with 16 windows at 5 to 20 m, 400 at 30 to 160 m, 600 at 170 to 600 m, 48 near loose pieces and 400 far ones, all in view of an independent camera at (589.20, 20, 191.00) facing north. Hide the rest of the world. Expect at most 1,292,800 triangles and 70 draws over the eye and shadow passes, and 24 MB of owned graphics memory. Run outside the capture harness, which replaces `performance.now`. After 10 s of warm-up record a 60 s baseline without the set, then 60 s with it. Expect the 95th percentile frame time to rise by at most 1.0 ms and stay within 20 ms. If the baseline exceeds 19 ms, judge only the rise. Dispose and repeat ten times, and expect object and texture counts to return to their first values.

25. **Milestone 9, a real house, normal view.** Use `walk.go(-243.36,556.05,-0.6246,-0.08)` at house 222365343 at 12:00 and at 22:00. The camera sees about 19 m of the 22.4 m front wall, so judge only the bays in view. Expect a house kind on each, with folds or slats aligned to its opening. At 22:00 expect lit bays to use T. No real windows exist today, so replace one bay with a `softQA` window that asks `legacyCovering` for its default, and expect the same kind and cover before and after.

26. **Milestone 9, dense street and flight, wide view.** Place an independent camera at (−140.20, 60, 860.00) looking at (−140.20, 15, 784.59), 55 degrees, on block 837001102, whose ground is 11.61 m high. `softQA.camera` first loads the city around the camera, as the harness's `region` does. Expect at least five covering kinds in view. Raise the camera from 60 to 200 m in 5 s and expect no sparkle or sudden change.

27. **Milestone 9, whole map audit, edge case.** Run `node tools/things/soft-furnishings/audit.mjs`. Expect 1,777 blocks, with the counts by style given in Coverage. With an empty licence list expect 1,602 house and 175 apartment. With a 168 house test list expect 1,434 house, 175 apartment and 168 student. Expect published = dressed + bare + refused for the `softQA` openings, and for real ones once a window owner exists, with a reason for each refusal. Expect no wall of these blocks on codes 90 to 98 except listed lobbies and parking. Compare 1,000 listed bays between shader and CPU copy and expect the same kinds. In each class expect every kind's share over all bays within 3 percentage points of the table. Render an office wall that uses codes 90 to 98 before and after and expect zero changed pixels. Make the licence list unreadable and expect all houses in the house class, one error and no failed load.

## Out of scope

- Beds, quilt and pillow shapes and making the bed: `beds-and-bedroom-furniture`.
- Shower curtains, towels and bath mats: `bathrooms-generator`.
- Sofas and built-in upholstery: `sofas-and-armchairs`.
- Window frames, glass, sashes and screens: `residential-window-family`.
- Student posters and which student houses hang flags and foil: `student-rental-dressing`. Wall art: `wall-decor-and-personal-items`, whose spec gives tapestries to this item. A tapestry is a `sheet` hung on a wall, and that item places it.
- Residents' reasons for moving curtains: `window-life`. Lamp brightness: `window-light-at-night` and `night-light-rendering`.
- Washing and dirt: `laundry-and-cleaning-items`. Buying: `home-furnishing-by-player`.
- Office, shop, campus and sports hall coverings, and flags on poles, stay with their current owners.
