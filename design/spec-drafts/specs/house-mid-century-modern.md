# Mid-century modern houses

## Summary

This item builds six real architect-designed or modern ranch houses from the 1950s and 1960s, each at its own address and each with its own design. The lead example is the Marr House at 222 Stanley Drive, Waterloo, with its low roof, long grey brick, thin metal canopy poles and yellow-green door. Two of the six, 348 Browning Place and 42 Central Street, already stand in the loaded map as plain generated houses, so work starts there. The other four are finished in a labelled test area until the map reaches them. The item supplies massing, roof planes, carports, canopies, exposed concrete and opening layouts. The five dependency kits supply shells, roofs, windows, doors and shared wall finishes. No house of this kind is ever invented.

## References

All pages were opened in December 2026 unless a line says otherwise. Sizes taken from photographs are estimates and are labelled.

1. [Waterloo Museum, The hidden gems of Waterloo](https://waterlooheritage.com/2018/09/28/the-hidden-gems-of-waterloo-our-residential-architecture/), 28 September 2018. It describes these houses through "reinforced concrete forms", "sloping roof and carport; mass-produced building materials", "large picture windows; and simple door and window designs". Take the list of features.
2. [CBC on 222 Stanley Drive](https://www.cbc.ca/news/canada/kitchener-waterloo/why-this-modernist-waterloo-home-is-a-heritage-property-1.1314767), 18 June 2013, with a photograph. It dates the house to 1956, names Carl Graffunder of Minnesota and lists the "spare front facade, the low roofline, elongated grey bricks, the cantilevered garage roof and the six metal poles supporting it". This is the main visual reference.
3. [Waterloo Museum on the same house](https://waterlooheritage.com/2013/11/07/mid-century-modern-era-home-receives-recognition/), 7 November 2013, with two photographs. Take the canopy, door and strip windows. A summary of this page gave a Westmount Road South location. The photographs match the CBC one, which shows the number 222, so use Stanley Drive.
4. [Waterloo heritage register](https://www.waterloo.ca/media/v13nmqwg/waterloo-heritage-register.pdf). It lists 222 Stanley Drive as "Graffunder House", 1956, designated, and 42 Central Street as "A Ranch style house in Modern white brick". The Marr House and the Graffunder House are the same building. A search summary, which I could not check against the by-law, says by-law 2013-90 protects the front and the roofline.
5. [Listing for 348 Browning Place](https://wrxpropertygroup.com/listing/348-browning-place-waterloo-40872509/), 10 December 2026, with six photographs viewed. It credits Peggy Wiebe, 1969. Take board and batten walls, the central court with glass walls and skylights, the sunken living room and two wood fireplaces.
6. [Kaufman Estate](https://retrorenovation.com/2017/01/12/spectacular-1959-time-capsule-kaufman-estate-kitchener-ontario-designed-famed-architect-eberhard-zeidler/), 12 January 2017, by Eberhard Zeidler, 1959. Take the long two-storey front, the drive-through opening, the brown upper band and the pale long stone.
7. [Listing for 454 Manchester Road](https://www.zolo.ca/kitchener-real-estate/454-manchester-road). It says "20 Homes Desined In 1957 By Lingwood", with that spelling. Take the flat roof, open carport and high window strips. [Dwight Storring's page](https://dwightstorring.com/2019/01/01/mystery-house-found/), 1 January 2019, describes the Manchester houses as "carved into the hillside with tall front windows".
8. [440 Manchester Road](https://searchnewproperties.ca/listings/440-manchester-road-3/). Its photograph shows a split-level house with a front gable. It proves that the Lingwood row is not one style.
9. [The Shantz House](https://caughtinguelph.com/what-happened-to-the-shantz-house-kws-hidden-architectural-landmark/), 2219 Ottawa Street South, by John Lingwood, commissioned 1967. Take the stacked flat roofs, stepped wood fascias, fieldstone and balconies. The city's own [statement of significance](https://pub-kitchener.escribemeetings.com/filestream.ashx?DocumentId=28593) is behind a browser check and was not read.
10. [Kitchener building outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0), queried 24 December 2026. The records carry the addresses 165 Claremont Avenue (1959, two storeys), 454 Manchester Road (1957, one storey) and 2219 Ottawa Street South (1968, two storeys). Take addresses, years and roof outlines.
11. [Waterloo building outlines](https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3) and [spring 2026 aerial imagery](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44) at 0.10 m per pixel. Take roof outlines, ridge positions, chimneys and the skylight.

The dependency specs are [building-shell-generator](building-shell-generator.md), [roof-kit](roof-kit.md), [residential-window-family](residential-window-family.md), [exterior-door-family](exterior-door-family.md) and [facade-material-palettes](facade-material-palettes.md).

## Player experience

A player walking up Browning Place passes ordinary houses, then sees one that is clearly different. A low garage with a deep pale roof edge sits in front. Dark board walls step up the slope behind it, one flat roof above another. Around the west side the player finds a small court with a wood deck, a plain dark door and a full-height pane beside it, and can see through the glass into a lit room.

On Stanley Drive, once the map reaches it, a thin roof reaches past the garage on six slender poles. The player walks beneath it on large concrete slabs, past long grey bricks, to a bright door with five small square lights. Each house is remembered for one such thing.

A bad version is the ordinary generated house with its gable flattened, a thick roof edge, small even windows and a panelled door. Another repeats one house along a street, or adds poles and coloured doors where none existed. A third has a roof slab with no soffit, a carport the player cannot enter, or black glass.

## Behaviour and numbers

### Coordinates and shared rules

World positions are metres east (x) and south (z), and heights are the map's absolute heights. Each house has a local frame. Seen from its main front, `right` runs left to right and `back` runs into the lot. A local point (a, b) lies at `origin + a × right + b × back`.

City outlines trace roof edges. Walls are therefore set in from the outline by the overhang given for each house. Where a house gives no overhang, use 0.60, chosen to match the deep eaves in the photographs. Never place a wall on the outline itself.

| Value | Size | Source |
|---|---|---|
| Main floor above highest entry grade | 0.15 m | Shell spec |
| Exterior wall thickness | 0.24 m | Shell spec |
| Minimum roof deck thickness | 0.16 m | Shell and roof specs |
| Flat roof fall | 0.02 m per metre | Roof spec |
| Top of membrane below fascia cap at the high edge | 0.04 m | Chosen, so the membrane edge is hidden from the ground |
| Soffit board thickness | 0.02 m | Roof spec |
| Carport or canopy clear height, minimum | 2.10 m | Chosen, 0.36 m above the 1.74 m walker |
| Step rise and tread | 0.17 m and 0.30 m | Chosen, comfortable for the walker |

A flat roof here has no parapet. It is a thin overhanging deck with a fascia whose top is level all round, and the membrane falls inside it. Membrane height at distance d from the high edge is `cap − 0.04 − 0.02d`. The high edge is the left edge and the low edge is the right edge, chosen so that water leaves by one drain at a side wall. Pass these planes to the roof kit as measured data, because its default flat roof has a parapet 0.45 m high.

Use no default roof vent on a carport or canopy. Give each flat main roof one plumbing pipe 0.10 m wide and 0.30 m high, placed at least 2.0 m from every edge. This is chosen so that it is out of sight from the road.

### Six designs

| Address | Built | Roof | One thing to remember | Building ID | Position |
|---|---|---|---|---|---|
| 222 Stanley Drive, Waterloo | 1956 | Low gable, flat canopy | Six poles and lime door | City 12602 | (721.2, 1736.6) |
| 348 Browning Place, Waterloo | 1969 | Six stepped flat roofs | Entry court and dark boards | Map 760113231, city 18144 | (−874, 632) |
| 42 Central Street, Waterloo | Unknown | Low gable | White brick ranch | Map 193324875, city 25508 | (1190.8, −45) |
| 165 Claremont Avenue, Kitchener | 1959 | Low cross gables, flat wing | House bridges its driveway | 2014679 | (1550.6, 2097.9) |
| 454 Manchester Road, Kitchener | 1957 | Flat | Carport under the living floor | 2007992 | (7015.5, 1308.4) |
| 2219 Ottawa Street South, Kitchener | 1968 | Stacked flat roofs | Fieldstone and long balconies | 2049441 | (447.2, 7739.2) |

The outline record gives 1968 for Ottawa Street and the film page gives a 1967 commission. Both can be true, so store both.

### 348 Browning Place

Origin (−875.48, 647.94), right (0.9479, −0.3184), back (−0.3184, −0.9479). The garage faces the street to the south. By the height data the ground is 7.60 at the garage front, 7.97 at the garage rear, 7.8 to 8.9 under M, 9.09 to 9.15 at the entry, up to 9.21 in the court and up to 9.27 under N.

| Roof | Local x | Local back | Cap height |
|---|---|---|---|
| G, garage | 0 to 7.64 | 0 to 6.45 | 10.73 |
| M, middle | 0 to 10.66 | 6.45 to 13.66 | 12.40 |
| L, entry link | 2.37 to 5.74 | 13.66 to 19.48 | 12.70 |
| K, kitchen | 5.74 to 10.20 | 14.59 to 18.24 | 12.40 |
| K, terrace roof | 10.20 to 11.70 | 16.28 to 18.24 | 12.40 |
| N, north | 0.04 to 13.05, narrowing to 5.74 to 13.05 south of back 19.48 | 18.24 to 27.45 | 12.40 |
| U, upper storey | 2.80 to 12.10 | 19.70 to 27.45 | 15.20 |

The plan sizes come from the city outline, except that U is read from the aerial image. The garage cap is 7.60 + 3.13, measured in a photograph against an assumed 2.13 m door. The main floor is 9.30, which is grade 9.15 + 0.15. The main caps are 9.30 + 3.10 = 12.40 and the upper cap is 9.30 + 5.90 = 15.20, both chosen. The upper cap agrees with the map record, which gives 8.75 + 6.46 = 15.21. The floor clears the highest ground under it by only 9.30 − 9.27 = 0.03, so never lower it.

The game does not cut terrain under a house. `excavate` in `src/excavation.ts` handles only a fixed list of pits. The garage slab at 7.60 would therefore show up to 0.37 of ground inside. Keep the garage door locked, which is the door family's default, until the ground owner supplies a cut under G.

All overhangs are 0.40 and all fascias 0.50 deep, both photo estimates. The fascia has an upper band 0.30 high and a lower band 0.20 high set back 0.05, in pale taupe #B9AD9C. The main soffit is therefore at 12.40 − 0.50 = 11.90, which is 2.60 above the floor. The upper floor is at 12.10 and its soffit at 14.70, again 2.60 apart.

Walls are vertical boards in dark green-grey #3F4642, using the `batten` profile at 250 mm centres. The entry link has horizontal lapped boards of the same colour, 0.15 exposed, a photo estimate. Colours are read by eye from listing photographs.

| Opening | Place | Size and form |
|---|---|---|
| Garage door | Centre of G's south wall | Sectional, 4.88 × 2.1336, 4 rows of 8 panels, dark green-grey, no glass. Space above it is 10.23 − 7.60 − 2.1336 = 0.496, over the family's 0.45 minimum |
| Entry | West wall of L, near (−878.14, 631.32) | Flush dark leaf 0.9144 × 2.032 in a 0.9204 × 2.044 opening, beside a separate fixed light of the same size, 0.10 post between |
| Tall entry window | Right of the entry | 0.60 × 2.20, sill 0.05 above the floor, two panes split at 0.60 |
| Court walls | South wall of N and north wall of M, facing the notch | One window-wall module each, 1.50 × 2.30, since two would need 3.00 and the walls are 2.33 wide |
| Living picture window | East wall of M | Picture assembly, 2.40 × 1.35, sill 0.80 |
| Kitchen corner | South-east corner of K | Two 1.20 × 1.20 windows that meet at a 0.10 corner post, sill 0.95 |
| Terrace door | South wall of N, centred at local x 11.45, beside the terrace roof | Sliding patio frame, 1.80975 × 2.0193 |
| Upper windows | One slider on each side of U | 1.80 × 1.20, sill 0.85 |
| Link skylights | Two on L, centred at back 15.50 and 17.60 | 0.80 × 1.20 clear |
| Upper skylight | Centre of U | 0.80 × 1.20 clear |

The entry, garage door, tall window, corner windows, terrace and upper skylight are visible in the listing or aerial. The remaining positions and all sizes other than the garage door are chosen from the listing text and family defaults, so confirm them from photographs when more are available.

The entry court is the notch between M and N, 19.48 − 13.66 = 5.82 deep along the lot and 2.33 wide between roof edges. Fill it with a wood deck at 9.23, which is 0.02 above the highest court ground and 0.07 below the floor. Its open west edge is one step of about 0.15. One dark square post, 0.14 × 0.14, stands at local (11.20, 16.78) under the terrace roof. A red brick garden wall 1.80 high and 0.20 thick, with an opening 1.20 wide, stands 3.0 east of the kitchen wall, at local x 12.80 to 13.00 and back 14.60 to 17.80. Its size and place are chosen, and the lot line was not checked.

Two chimneys of 0.80 × 0.60 serve the two listed wood fireplaces, one on M and one on N. Their positions, local (8.80, 11.00) and (11.50, 21.00), are chosen. The second passes through U's east side, so its cap foot is 15.20 + 0.90 = 16.10. The first cap foot is 12.40 + 0.90 = 13.30. The living room floor behind the picture window is 0.45 lower, at 8.85, chosen for the listed sunken room. Limit it to back 6.85 to 11.50, where the ground stays below about 8.75, because farther back the ground reaches 8.88 and would show through. Pass that level to the interior kit.

### 42 Central Street

Origin (1184.60, −37.59), right (0.9714, −0.2376), back (−0.2376, −0.9714). The front faces south. The main block spans x 0 to 12.01 and back 0 to 10.94. The garage spans x 12.01 to 15.89 and back 2.15 to 10.95.

The height data gives 4.00 at the front door and at most 4.06 under the main block, so the floor is 4.00 + 0.15 = 4.15. The front eave cap is 4.15 + 2.74 = 6.89. The ridge runs side to side at back 6.10, read from the aerial, and rises at the chosen slope of 1 in 3 to 6.89 + 6.10 ÷ 3 = 8.92. The rear eave is also 6.89, so the rear slope is 2.03 ÷ 4.84 = 0.42. The map record gives a top of 4.02 + 5.34 = 9.36, which may include the chimney. The garage has a lower gable, with eaves at 6.80 and a ridge at 6.80 + 4.40 ÷ 3 = 8.27. Its slab is at 4.02, 0.02 above the highest ground under it. The eave underside is 6.80 − 0.16 = 6.64, which leaves 6.64 − 4.02 − 2.1336 = 0.486 above the door. The door family refuses less than 0.45.

Overhangs are 0.60 at the front and rear and 0.30 at the ends, with a fascia 0.16 deep. The roof has mid-grey shingles #77777A. Walls are ordinary-format brick painted or fired white, #E4E1D8. The register supports the white brick and the aerial supports the grey roof.

From left to right, the front has a slider 1.80 × 1.20 centred at x 2.20, a flush front door centred at x 5.40, a picture window 2.40 × 1.35 centred at x 8.90, and a plain garage door 2.7432 × 2.1336 centred at x 13.95. A chimney 0.80 × 0.60 stands at (1194.3, −48.0) with its cap foot at 8.92 + 0.90 = 9.82. No street photograph of the front was found. This opening layout is inferred from the ranch style, so publish the house with status `inferred front` until a dated photograph replaces it.

### 222 Stanley Drive

Origin (716.96, 1746.24), right (0.8907, −0.4547), back (−0.4547, −0.8907). The canopy roof covers x 0 to 9.72 and back 0 to 9.08. The main roof covers x 3.01 to 19.13 and back 5.86 to 15.26. Heights below are relative to the door sill.

- **Canopy.** The soffit is at 2.30, which is 2.35 above a walk set 0.05 below the sill. The front cap is 2.30 + 0.02 + 0.345 = 2.665. The deck tapers to the rear at 0.02 per metre, so the rear cap is 2.665 − 0.182 = 2.483 and the deck there is still 0.163 thick. This canopy falls to the rear and is the one exception to the left-to-right rule. The soffit has ribs at 0.10 centres and white cylinder lights 0.12 wide and 0.22 high.
- **Main roof.** The eave cap is 2.85 and the ridge is 0.30 × 4.70 = 1.41 higher, at 4.26. The slope is a photo estimate of 0.31 with an error of 0.05. The underside of the main eave is at 2.60. The canopy cap where they cross is 2.665 − 0.117 = 2.548, so the two roofs clear by 0.05.
- **Poles.** There are six white steel tubes, each 0.06 across, in three pairs. Centres within a pair are 0.11 apart. Pairs are 1.95 apart along the depth, so their span is 3.90. The first pair is 0.98 behind the front roof edge, at local x 9.40. The count is documented and the sizes are photo estimates.
- **Walk.** Concrete slabs 1.20 × 0.60 and 0.05 thick, with 10 mm joints, run from the front edge to the door.
- **Walls.** Long brick, 290 × 57 mm face, in grey #99958C, below a pale stone sill course 0.08 high. Brown ribbed panels #5E4A3C fill between the strip windows and flank the door.
- **Windows.** The front strip has its sill at 1.32 and head at 2.04, so each light is 0.72 high. Use four lights, each 1.50 wide, chosen from the photograph's rhythm. The rear has three picture assemblies of 2.40 × 1.35, since the page describes large rear windows without giving a count.
- **Door.** A flush leaf 0.9144 × 2.032 in yellow-green #A9B83A has five square lights of 0.18. Their centres are 0.36, 0.71, 1.07, 1.43 and 1.78 above the sill, at 0.74 of the leaf width from its left edge. The door is centred at x 7.90 in the main front wall at back 6.46, both chosen to put it at the end of the walk between the garage and the poles.
- **Garage.** Its walls span x 0.40 to 6.20 and back 1.20 to 8.70, both chosen, and the main house walls stop against them. It has one plain flat door, 2.7432 × 2.1336. With the slab at −0.05, the 2.30 soffit leaves only 2.35 − 2.1336 = 0.216 above it, so the door family's sectional door is refused. Build a closed, fixed flat leaf in this item, and report that it does not open, until the family adds a low-headroom type. Metal figures "222", 0.15 high, are fixed to the brick pier beside it.

### 454 Manchester Road

Origin (7023.97, 1316.11), right (0.1948, −0.9808), back (−0.9808, −0.1948). The front faces east, so the viewer's left is south. In this frame the roof covers x 0 to 14.75. Its front edge is at back 0 for x 3.45 to 14.75 and at back 2.87 for x 0 to 3.45, and its deepest edge is at back 17.39.

Heights are relative to the carport slab. The upper floor is at 2.60, its ceiling at 5.10 and the roof cap at 5.10 + 0.02 + 0.24 = 5.36. The rear garden grade is 2.45. The roof overhangs 0.75 with a brown fascia 0.24 deep. These heights are chosen from normal storey sizes, and the photograph supports only their order.

The carport occupies the left front corner, 5.50 wide and 5.50 deep, below the upper floor. Its clear height is 2.60 − 0.18 − 0.02 = 2.40. One brown post, 0.14 square, stands on a cast footing 0.40 × 0.40 × 0.30 with "454" on a wood plaque. Inside it are double storage doors and one side door. Above it is a strip of four lights, followed to the right by groups of three, two and two. Each light is 0.75 wide and 1.20 high with its sill 0.95 above the upper floor. The group counts come from the photograph and the sizes are chosen. Walls have brown vertical boards #6A4E3B. Wood steps rise at the left beside a timber retaining wall.

### 165 Claremont Avenue

Origin (1568.17, 2083.04), right (−0.9562, 0.2926), back (0.2926, 0.9562). The front faces north, so the viewer's left is east.

| Part | Local x | Local back | Height above ground floor |
|---|---|---|---|
| Flat garage wing | 0 to 9.40 | 1.30 to 22.77 | Cap 3.10 |
| Main block | 9.40 to 25.87 | 1.30 to 10.20 | Eave 5.55, ridge 6.66 |
| Cross gable | 25.87 to 36.43 | 0 to 13.40 | Eave 5.55, ridge 6.87 |
| Rear wing | 22.70 to 34.10 | 13.40 to 20.33 | Eave 2.90, ridge 4.33 |
| West wing | 36.43 to 47.21 | 4.00 to 16.40 | Eave 2.90, ridge 4.45 |

The slopes are 1 in 4, chosen as low and matching the photograph. The main ridge is 5.55 + 4.45 × 0.25 = 6.66 and the cross ridge is 5.55 + 5.28 × 0.25 = 6.87. The rear ridge is 2.90 + 5.70 × 0.25 = 4.33, with the ridge running back. The west ridge is 2.90 + 6.20 × 0.25 = 4.45. All heights need a site photograph or survey. The city outline also encloses a paved court between the garage wing and the main block. The spring 2026 aerial shows that court open, so do not roof it.

A drive-through opening 5.00 wide and 2.60 high passes under the upper floor from x 10.00 to 15.00. Its rear end opens to the court and three garage doors open from the court side of the flat wing. Lower walls are pale buff long stone #B9A88C. Upper walls are brown boards #4F382E, horizontal on the main block and vertical in the cross gable. The cross gable has five tall panes below, 0.90 × 1.80 each, and one 1.80 × 1.50 window above. The remaining front has three upper sliders and two narrow lower windows. Build the later pool building, outline 2162641, as a plain 11.58 × 11.52 low volume with a cap of 3.00.

### 2219 Ottawa Street South

Origin (424.85, 7733.15), right (0.7355, 0.6775), back (0.6775, −0.7355). This is the balcony side, seen from the south-west.

| Roof | Local x | Local back | Cap above main floor |
|---|---|---|---|
| Garage, turned 23 degrees | 0 to 10.9 | 0 to 9.1 | 2.90 |
| Low link | 5.7 to 14.5 | 9.1 to 15.4 | 2.70 |
| Main lower roof | 18.3 to 33.1 | 0 to 8.9 | 3.10 |
| Upper west roof | 14.5 to 23.4 | 7.0 to 15.2 | 5.80 |
| Upper east roof | 22.1 to 30.2 | 8.9 to 18.7 | 4.40 |
| East terrace roof | 30.2 to 39.0 | 6.7 to 18.9 | 2.40 |

Plan sizes come from the outline and aerial, within about 0.3 m. Heights are chosen to keep the order of the roofs seen in photographs. The garage's exact four corners in world metres are (437.16, 7732.16), (434.85, 7738.35), (427.38, 7735.67) and (430.44, 7727.08).

Each fascia is 0.60 deep in three wood steps of 0.20, each set back 0.06. The chimney is fieldstone at local (20.4, 5.1), 2.20 wide at its base, narrowing to 1.60 at its cap 6.70 above the floor. A balcony 1.50 deep runs along the south-west side with solid wood guards 1.07 high. Picture assemblies fill the wall behind it at 2.60 centres. The house is vacant, so its rooms stay dark. Show no boarding or broken glass, because no dated photograph of its present openings was reviewed.

### Concrete finish

This item owns exposed cast concrete, because the facade kit leaves it to the building. The base colour is #A7A39A and the roughness is 0.82. Form panels are 1.20 wide with fins 2 to 3 mm high at the joints. Tie holes are 25 mm wide and 12 mm deep at 0.60 centres. All are chosen from ordinary plywood formwork. Use it for foundation bands, steps, walk slabs and post footings, and never across a whole invented wall. Visible foundation is at most 0.45 high on level ground and follows the terrain on a slope.

### Doors and glass

The door family's entry stock is wood or steel with 2, 4 or 6 panels, in five fixed paints. None is flush, lime or dark green-grey. Its flat `service` leaf is a commercial door of another size. Request a flush face and these paints from the family, in its normal entry opening of 0.9204 × 2.044 around a 0.9144 × 2.032 leaf. Its sidelights are 0.30 wide, so this item supplies the full-size clear light at Browning Place as a fixed frame. Until the flush face exists, bind the family's steel entry, cover its panels with a flat skin made by this item that moves with the leaf, and report the fallback. If the leaf offers no attachment point, keep the panelled door in test cases only.

Every record passed to `bind` needs text for city, building, unit, opening, source, confidence, route and floor, a true `ready`, and an opening that matches the family's size within 0.001 m. Windows use 4 mm single glass and 50 mm frames in anodised grey #777B7B, or pale #C9C2B4 at Browning Place. An oversized window may split only at a listed post.

## States and edge cases

- **Intact.** Revision 0 is the whole house. Wetness, snow and wear are finish data and never change the shape.
- **Breaking.** Each roof section, fascia run, post, pole, slab, footing, board panel of about 1 m², skylight and garden-wall section has a stable part ID, its own transform and a convex shape or box set.
- **Canopy support.** Report which roof bay each pole pair carries. Removing one pole leaves its partner carrying the bay. Removing both poles of a pair reports that bay as unsupported to the destruction owner, which decides how it falls. This kit never animates a fall.
- **Contacts.** Intact parts are fixed. The player, a ball or a car is stopped or deflected and the part does not move. Once a part is freed, physics moves both bodies using its mass. A steel tube 0.06 wide with a 3 mm wall and 2.35 long holds 0.001262 m³, which at 7,850 kg/m³ is 9.9 kg. A slab of 1.20 × 0.60 × 0.05 holds 0.036 m³, which at 2,400 kg/m³ is 86.4 kg. Use 450 kg/m³ for wood.
- **Carport use.** A parked car may occupy the carport or canopy. The kit reports the clear box and never moves a car. If a car already overlaps a new post at publication, cancel that publication and retry when the space is clear.
- **Player in the way.** If the player's capsule overlaps any new solid at publication, delay it. Retry each second and keep the old house until it succeeds.
- **Loading failure.** Decode every required part before publishing. If one fails, keep the previous house drawn and solid, and report the address and the missing file.
- **Cancelled or late work.** A cancelled request frees its buffers and sends one cancelled event. A result with an older generation is discarded.
- **Reload.** Recreate the design from its address and recipe version, then apply the saved damage once. `accepts(data)` judges the whole record. If it returns false, save-state marks the record corrupt, `setup` gets nothing and later writes are refused. So `accepts` checks only the shape, and `setup` drops an unknown address or part, keeps the rest and logs it.
- **Changed evidence.** A new survey or photograph raises the recipe version. If a saved part no longer exists, drop that part from the damage list, keep the rest and log the change.
- **Steep ground.** Foundations follow terrain, with their underside 0.30 below grade. If a door sill is more than 0.60 above the ground outside, require steps or a deck, and send the house to review when neither fits.
- **Wrong classification.** The building-classification data infers brick for Browning Place, but photographs show wood. This item's evidence wins for its own six addresses, and the classification file stays unchanged.
- **Access.** The mapped approach at Browning Place ends at (−884.34, 655.57) and starts at the garage, so it misses the west entry. Its short driveway is also absent. Request both corrections from `residential-lot-layout` and `residential-driveways`. Until then show the deck and its edge step, and do not draw a path across the lawn.
- **Snow and rain.** Flat roofs hold the depth given by snow cover. Water leaves by the low edge drain. Nothing drips through a canopy soffit.
- **Interiors.** No room exists behind either loaded house today, because `src/interiors.ts` builds rooms only for blocks marked `visit`. Glass shows prepared rooms once the interior generator exists. Until then this item draws a plain floor, back wall and ceiling 3 m deep behind each window, a chosen depth, and never opaque paint.

## Interfaces

### Files and functions

Put runtime code and tests in `src/things/house-mid-century-modern/`, Blender scripts and commands in `tools/things/house-mid-century-modern/`, and GLB exports in `public/assets/things/house-mid-century-modern/`. The six designs are data files, one for each address, read by one shared builder.

1. `planModernHouse(record, terrain)` returns an immutable plan or a list of field errors. Every field carries its source, date and a status of measured, photo, chosen or inferred.
2. `modernKit(plan)` returns the kit input for `planShell(record, terrain, kit)`, the measured planes for `planRoof(record, volume, options)`, the requests for `planWindow(request)`, and the records for `ExteriorDoors.bind(owner, revision, records, options)`.
3. `stageModernHouse(manifest, instance, state, signal)` returns a batch with publish, rollback, snapshot and dispose. It joins the shell's transaction so that the house changes in one frame.
4. `modernHouse(id)` returns the committed snapshot or null. `applyModernState(id, revision, patch)` accepts only the next revision. `onModernHouse(listener)` returns an unsubscribe function and sends ready, changed, failed, cancelled and removed. Deliver after the commit, one listener at a time, and catch and log a listener that throws. An unknown address, part or patch kind returns an error and never silently succeeds.
5. `carportBay(id)` returns the clear box, its open sides and its support IDs, or null. Parking, residents and vehicle damage may read it.
6. `node tools/things/house-mid-century-modern/house.mjs` has the commands `select --out DIR`, `build --input FILE --out DIR` and `check --case N --out DIR`.

Add a `thing.ts` whose `id` is `house-mid-century-modern`, with a whole-number `version` of 1, and add it to the feature catalogue. List only built items in `requires`, because the host refuses to start when a required ID is absent, and `ctx.get` works only for listed IDs. Its `setup` must catch its own errors, since one failed setup stops every feature and the map.

`save()` returns plain JSON with the address ID, recipe version, revision and sorted absent part IDs of each damaged house. The damage model already saves the condition of every part registered with it. This item's list is therefore only for whole parts removed through `applyModernState`, and restoring joins the two lists by part ID so nothing is removed twice. Call `ctx.checkpoint()` after each committed patch. It does nothing until the host is ready.

### Dependencies and fallbacks

On 24 December 2026 the door family is built in `src/things/`. The shell, roof, window and facade items exist only as specs, so check again before building. The `planShell` exported by `src/things/interior-shell-kit` makes rooms and must not be used here.

- With no shell or roof service, Milestone 1 uses a small local adapter with the same inputs. It is a labelled preview, active only in test cases, and never replaces a house in normal play.
- With no window service, draw a labelled plain frame and glass in test cases only.
- With no facade service, use the listed colours on standard materials in test cases only.
- `ExteriorDoors.bind` throws for a bad record, an opening of the wrong size, or a revision that is not above the last one used. Its revisions start at 1, so pass this item's revision plus 1. It returns `ready` and `release`, and `ready` rejects when a model fails. Handle both errors, call `release` and keep the old house.
- Read models with the asset pipeline's `readAsset`, `loadLevel`, `partsFor` and `shapesFor`. It has three levels, 0 to 2. Use its `section` budget class, whose limits are 32,000, 8,000 and 2,000 triangles, 16, 8 and 4 draws, and 2,048 pixel textures.
- `registerFinish(id, parent, overrides)` only adjusts an existing material family and cannot add new texture maps. Use it with the `concrete` family for colour and roughness, unregister it on disposal, and load the three form-panel maps as this item's own material.
- Register breakable parts with the damage model's `registerPart(record, binding)`. An unknown `profile` silently becomes masonry, so check each profile name first.
- Add straight new walls and posts to the `walls` grid as barriers. The player, the camera and the solver all read that grid. Use `PhysicsService.registerBody` for roofs, slabs and other shapes a barrier cannot describe, and never register one part both ways. When a wall part breaks, remove its barrier. The player's floor and headroom come from `Physics.height` and `Physics.roof`, which know nothing of these houses. Milestone 2 adds one shared hook to each for decks, slabs, steps, balconies and canopies. If it uses the existing `patioHeight` hook, it must call the function already there first.

### Existing code

Keep `city-homes.ts`, `city-skin.ts`, `city-roofs.ts`, `buildings.ts`, `city-skyline.ts`, `aerial.ts` and `city-windows.ts` in `src/`, with all their callers and tests. Delete nothing. Plans of buildings outside this item must stay byte-identical.

The game cannot hide one old building today. The [Berlin house spec](house-berlin-vernacular-attic-gable.md) asks for a shared set of adopted building IDs. Use that set if it exists, and otherwise add it in Milestone 1 under a neutral name so both items share it. Keep it on the shared `Plan` object, not on one `Architecture`, because the capture harness builds a second `Architecture` for distant cameras.

- `Architecture.update` in `src/buildings.ts` builds layouts within 440 m and releases them beyond 485 m. Skip adopted IDs and release any live copy, with its night-light anchors, sound panes and door mounts. It spends about 3 ms a call on new buildings and runs every 0.133 s, so the swap must be made explicitly and not left to `update`.
- Marking wall barriers `breached` is not enough. The player ignores a breached barrier, but the solver's `liveWorld` in `src/things/physics-and-ragdoll/world.ts` does not check that flag, so balls and cars would still hit the old house. Page streaming also calls `Physics.shells` again and makes new, unbreached barriers. Instead, take the owner's barriers out of the `walls`, `headers` and `outdoor` grids, and make `Physics.shells` skip adopted IDs. `liveWorld` reads those grids on every query, so this clears the solver too. Wake loose bodies that rest on the house. Rollback puts back the same barriers with the `breached` values they had.
- `CitySkyline` leaves out city buildings lower than 12 m. The two loaded houses are 6.46 and 5.34 m high, so they have no copy there. Still add the skip.
- `Aerial` draws every block, and its flight copy comes from the streamed `view` pages through `Aerial.stream`. Skip adopted IDs on both paths, with the painted ground shadow, and draw this item's smallest detail level in flight.
- Four other systems read the old layout. They are the light over every mapped door in `src/atmosphere.ts`, sound blocking in `audio-system/geometry.ts`, door mounts in `door-handling/district.ts` and window panes in `damage-model/world.ts`. Each must skip adopted IDs too.

Other users of the old drawing to search are `graphics.ts`, `main.ts`, `city-facades.ts`, `city-portico.ts`, `city-residence.ts` and `city-store-walls.ts` in `src/`, `flight.ts` in `sky-and-atmosphere` and `time-of-day-lighting`, and `rig.ts` in `surface-weather-layer`. The tools `city-map`, `city-profiles`, `city-verify` and `city-access` also work on these houses. The data files `city-driveways.json`, `city-laser.json`, `city-offsets.json` and `city-survey.json` in `tools/` name at least one of the two map IDs. `src/city-skin.ts` is the only game code that imports `city-homes.ts`.

## Coverage

The published set has exactly six addresses, the ones in the table above. Two of them, map blocks 760113231 and 193324875, are loaded today, about 1,044 m and 1,214 m from the world centre. `insideWorld` in `src/geo.ts` is a circle of 1,300 m around (−21.24, 30.51), with up to 220 m more near Silver Lake and a few small local bulges. The other four lie outside all of it. Stanley Drive is about 1,860 m from the centre. The item that widens the map must extend its boundary, terrain and walls together before they can be published.

A house joins the list only when a dated photograph shows the style and a second source confirms its address. Accept a low or flat roof together with at least two of these: a carport or cantilevered canopy, large undivided glass, exposed structure or concrete, and a plain flush entrance. An era, a storey count or a flat roof on the aerial is never enough by itself. No two houses may share a design, and nothing is placed by a random draw.

**Review queue.** Kitchener's records hold exactly 20 even-numbered houses from 364 to 464 Manchester Road, including number 454. That matches the listing's "20 Homes", but the link is inferred. Their recorded years run from 1955 to 1959, except 430 at 2002 and 450 at 1992. Queue the other 19, which are 364, 370, 374, 380, 384, 390, 394, 400, 404, 410, 414, 420, 424, 430, 434, 440, 444, 450 and 464. Mark 440 as a likely `house-split-level-raised-ranch`. Number 450 has a flat pale roof on the aerial, so photograph it first. The Monica Place entries that the Waterloo register calls Modern also wait there, because it is not clear that they are houses.

A queued house keeps its present drawing. Each candidate ends as published, other style or review, with a source. Search both cities' registers once more in the last milestone, and add any newly proven house as its own data file.

## Art direction

**Silhouette.** Everything is long and low. The roof edge is the strongest line, with a deep shadow beneath it. Canopy poles look almost too thin. Chimneys are plain blocks. Avoid dormers, shutters, brackets and arches.

**Materials.** Use at most three wall materials on one house. Long brick has raked joints that throw thin horizontal shadows. Boards vary in tone by up to 4 percent, chosen to look like real stained wood. Concrete shows board edges and small air holes at close range, with darker marks below drains.

**Wear.** These houses are well kept, apart from the vacant one on its open hill, which has faded wood and long grass. Put slight rust at the feet of poles, leaf stains on flat roofs and worn stain at the bottom of boards. The listing says Browning's roof was replaced in 1997, so its membrane may look older than its paint.

**Text.** The only text is the house number on Stanley's pier, on Manchester's plaque and wherever `house-numbers-and-mailboxes` puts it. Never show the owner names.

**Light.** At night the soffit lights at Stanley Drive are warm white at 2,700 K, chosen for a period look. Interior light spreads across the soffit and the deck. Ottawa Street stays dark.

### Budgets

These limits are chosen and none has been measured. Before Milestone 1, a builder must record the frame time, triangles and draws of the old houses at BP and CP. The limits cover this item's own parts in the main pass. Shells, roofs, windows, doors and shared finishes keep their own budgets.

| Level | Triangles per house | Draws per house | Two houses, main pass | With one shadow pass |
|---|---|---|---|---|
| L0 | 24,000 | 6 | 48,000 and 12 | 96,000 and 24 |
| L1 | 6,000 | 3 | 12,000 and 6 | 24,000 and 12 |
| L2 | 1,200 | 2 | 2,400 and 4 | 4,800 and 8 |

The worst case is two houses in one view. No two published addresses are close enough to be seen together at full detail, so this leaves a margin. Concrete adds three maps of 1,024 square. At one byte per pixel with smaller mip levels they take 3 × 1,048,576 × 4 ÷ 3 = 4.19 MB, or 16.78 MB uncompressed. All six houses share them.

Reduced levels may merge boards, tie holes and hidden soffit ribs, but keep every pole, fascia step, opening and gap under a canopy. A level is used only at sizes where it passes the pixel check.

Compare material quality with the approved bay from `referenceFor(item, 'bay')` in the art reference set. If none is approved, use the asset pipeline's calibration bench and report the comparison as pending. The main likeness targets are the CBC photograph for Stanley Drive and the listing photographs for Browning Place.

## Milestones

```json
[
  {"title":"Stepped flat roofs and massing at 348 Browning Place","goal":"Build the shared planner, thin overhanging flat roofs and walls for 348 Browning Place from scripted Blender assets at its real site. Add the capture probe, the check command and the adopted-building set that hides the old house everywhere it is drawn or solid."},
  {"title":"Two complete houses in the loaded map","goal":"Finish 348 Browning Place and 42 Central Street with glass, simple doors, decks, concrete, chimneys, breakable parts, saving, atomic loading and matching detail levels."},
  {"title":"Canopy and carport houses","goal":"Finish 222 Stanley Drive and 454 Manchester Road in the labelled test area, including the six poles, long grey brick, lime door, strip windows, and an open carport the player can walk through."},
  {"title":"Claremont Avenue and Ottawa Street houses","goal":"Finish 165 Claremont Avenue with its drive-through opening and 2219 Ottawa Street South with its stacked roofs, fieldstone and balconies in the labelled test area."},
  {"title":"Real addresses, review queue and final cost","goal":"Publish the two loaded houses in normal play, prepare the other four for their real sites, finish the evidence and review lists, protect every other building and meet the performance limits. Stanley Drive and the Kitchener sites wait for the item that widens the map."}
]
```

## Acceptance checks

### Common setup

None of these checks has been run, and none can run until its milestone builds the probe operations it uses. Their numbers were worked out from map data and this spec's arithmetic.

Milestone 1 registers a probe with `registerCapture('house-mid-century-modern', adapter)` from `src/things/capture-harness/thing.ts`. The adapter has `prepare(params, seed)`, `ready(name)`, `target(name)`, `observe(tick)` and `dispose()`. Its operations are stage, snapshot, ray, sweep, restore and hide actors, which hides residents and vehicles because the harness cannot. Milestone 2 adds patch, throw, fault, hold, release, force level and isolate, which hides everything else that blocks the house.

Cases run on Ralph through `tools/things/capture-harness/run.mjs`. Unless a check says otherwise, use `device` `desktop`, `viewport` [1440, 900], `when` `2026-10-06T13:00:00-04:00`, `sky` `Clear`, `seed` 37 and `video` false. Wait for `game`, `fonts`, `terrain`, `pose` and `house-mid-century-modern/ready`. The time of day is then minute 780. There are 60 ticks in a second. `fixtures` is an object keyed by adapter, so pass `{"house-mid-century-modern":{"operations":[...]}}`. All waits finish before tick 0, so `ready` means the parts are decoded, not that the house is staged. `tools/things/capture-harness/compare.mjs` tests only exact equality, so this item's `check` command applies the 2 of 255 and outline limits. Capture the old scene at tick 0, stage at tick 60 (1 s) and capture at tick 120 (2 s). Run later operations from tick 300 (5 s), one every 60 ticks, and capture each 30 ticks afterwards.

Player poses are [x, z, yaw, pitch] and use the game's 55 degree view. A case holds one player pose, so each player view below needs its own case. The view is the chase camera, 4.85 m behind the player and tilted up about 11 degrees at pitch −0.08, so the player hides a strip in the middle. Fixed cameras are (east, height, south), have a 56 degree view, and look down when pitch is positive. The harness rejects a pitch above π ÷ 2, so overheads use 1.570796. Hide actors in every frame. The map data and collision code show these player poses clear and no building across the Browning and Central sight lines. A tree at (1194, −24) may cover the left of Central from CP. Parked cars were not checked.

- **BP, Browning player view:** [−868.5, 664.5, 0.1887, −0.08]. It stands on the road, 18.12 m from the garage front.
- **BW, Browning wide view:** (−852, 26, 662), yaw 0.6327, pitch 0.4060.
- **BO, Browning overhead:** (−874, 60, 632), yaw 0, pitch 1.570796, with north up.
- **BK, kitchen player view:** [−867.23, 633.57, 0.5841, −0.08].
- **BF, kitchen fixed view:** (−867.23, 10.6, 633.56), yaw 0.5858, pitch 0, 5.80 m from the terrace post.
- **CP, Central player view:** [1202, −17, 0.4415, −0.08], 24.1 m from the front roof edge.
- **CF, Central front view:** (1194.01, 5.5, −28.57), yaw 0.2399, pitch 0, showing the whole front.
- **CW, Central wide view:** (1212, 24, −10), yaw 0.5509, pitch 0.4332.

The test area for the other four houses is Warrior Field, where `warrior.y` in `src/grounds.ts` sets the ground level at 16.27. Place the middle of the house front at (−626, −460), with the front facing south, local right pointing east and back pointing north. Hide the field's goalposts and benches and mark the area as a fixture on screen. Local (a, b) then lies at x = −626 + a − W ÷ 2 and z = −460 − b, where W is the house's full width.

- **FP, fixture player view:** [−626, −436, 0, −0.08], 24 m from the front. For the two widest houses use FP30 at [−626, −430, 0, −0.08], 30 m from the front.
- **FW, fixture wide view:** (−600, 40, −426), yaw 0.5337, pitch 0.4065.

### Checks

1. **Milestone 1. Stepped roofs.** Set the player at BP and record BP, BW and BO. Stage Browning at 1 s and capture at 2 s. BP must show the low garage in front of a higher middle roof. BW must show the upper storey above them, and BO the open notch on the west. Cast rays straight down. At (−872.88, 643.69), the middle of G, the membrane must be at 10.73 − 0.04 − 0.02 × 3.82 = 10.614. At (−873.63, 636.72), the middle of M, it must be 12.40 − 0.04 − 0.02 × 5.33 = 12.253. At (−875.93, 623.20) aim 1.0 m to either side of the skylight along local back, and require 15.20 − 0.04 − 0.02 × 4.65 = 15.067. Each may differ by 0.01 m, and no ray may meet a chimney or pipe. Require no parapet, open edge or overlapping coplanar face.

2. **Milestone 1. One house only.** Repeat check 1's cameras. After staging, the old block 760113231 must be absent from the close drawing, wall barriers, solver and aerial copy in the same frame that the new house appears. Restore at 5 s and capture at 5.5 s. BP, BW and BO must match a control take that staged nothing within 2 of 255 in each sRGB channel, and the same barriers must be back with their first values. As the edge case, use a separate case with the player at [−869.82, 632.96, −1.2468, −0.08]. That is open ground outside the old house but inside M's new east wall. Stage at 1 s and hold `KeyW` from tick 240 to 300 to walk east. The old house must stay until the probe logs the player clear of the new solids, and the new one must appear within 66 ticks (1.1 s) of that.

3. **Milestone 1. Solid walls and open court.** With Browning staged, sweep a capsule 1.74 high and 0.29 in radius at 2 m/s for 3 s. Start 3 m outside the garage front and move toward it. It must stop outside the wall with at most 0.005 m of overlap, and the wall must not move. Then sweep east into the court at local back 16.50, from x −2.00, with the capsule's base at 9.25. That clears the ground at 9.21 now and the Milestone 2 deck at 9.23 later. It must travel past x 0 and stop at the link wall at local x 2.37 + 0.40 = 2.77, less its 0.29 radius, which is 2.48 within 0.02. Record BP, BW and a player view at [−895, 640, −1.0954, −0.08].

4. **Milestone 2. Browning in full.** Stage at 1 s. Capture BP, BW, the player view [−885.5, 633.8, −1.2458, −0.08], which is 7.77 m from the entry, BK and BF. The entry must be one flush dark leaf beside one clear pane, with no raised panels. Until the door family has a flush face, accept only the reported skin fallback. The garage door must show 4 rows of 8 panels. A ray through the centre of every window must meet glass and then a room or this item's 3 m fallback room, with no wall face between them. Rays 0.15 m outside each frame must hit wall. The corner windows must meet at one post. Compare entry, fascia and garage with the six listing photographs and list every difference.

5. **Milestone 2. Central Street.** Stage at 1 s with the player at CP. Capture CP, CF, CW and a fixed overhead at (1190.5, 50, −45), yaw 0, pitch 1.570796. A ray down at (1188.98, −44.94) must hit the ridge at 6.89 + 6.10 ÷ 3 = 8.92 within 0.02. The front must be white brick with one slider, one flush door, one picture window and one garage door, in that order from the left. The status must read `inferred front`. As the edge case, use the terrain corner at 3.69 and require the foundation to reach at least 0.30 below it, at 3.39 or lower.

6. **Milestone 2. Breaking and saving.** Stage Browning at revision 0. At 5 s remove G's front fascia run, at 6 s one 1 m² board patch on K's east wall and at 7 s the terrace post. BP, BW and BF must show only those parts gone. A 0.10 m sphere thrown at 5 m/s at 4 s must bounce from the intact post without moving it, and one thrown at 8 s must pass through the same space. The terrace roof must report itself unsupported once. Send revision 5 after revision 3 and require rejection. Then repeat the patches in the check command's own Playwright page, take `save()` and reload. The staged house vanishes on reload, so stage it again from the saved data and require the same three absent IDs once each at revision 3. An unknown part in the record must be dropped and logged while the rest is kept. A record of the wrong shape must be refused by `accepts`.

7. **Milestone 2. Loading, cancelling and failure.** Use the check command's own page, because the harness stops on a failed request. Set BP and BW. Hold one part file, cancel, stage again and release the first file after the second is ready. Require one cancelled event, one ready event and one house. Then fail the item and door files in turn, and the window file once a window service exists. Each time, both views, ray hits and draw counts must equal the last good house. Raise an error inside this item's own `setup` guard and require the map to start with the old houses. Dispose twice and require one removed event and no geometry or texture owned by this item left in memory.

8. **Milestone 2. Matching detail levels.** Take one set of frames with L0 forced and one with each lower level. Use 12 fixed cameras, each 1.7 m above its ground, split into two cases of six. At 30 m they stand at (−845.0, 660.1), (−862.3, 675.2) and (−885.2, 673.6). At 74 m they are (−805.6, 679.7), (−848.3, 716.9) and (−904.8, 713.0). At 160 m they are (−728.6, 717.9), (−820.9, 798.4) and (−943.1, 790.0). At 250 m they are (−648.0, 758.0), (−792.3, 883.7) and (−983.1, 870.6). Aim all of them at (−871.86, 11.0, 646.72). By map data none is inside a building, but others block the view from (−848.3, 716.9), (−820.9, 798.4), (−648.0, 758.0) and (−792.3, 883.7). Use isolate in both sets. Add BP and BW. In separate cases, repeat at `2026-10-06T22:00:00-04:00`, minute 1,320, and for Central from CP, CF and CW. No pixel may differ by more than 2 of 255 in any sRGB channel, and the outline masks must be identical. Set each level's largest allowed size to the largest that passed. Own costs must stay within 24,000, 6,000 and 1,200 triangles and 6, 3 and 2 draws.

9. **Milestone 3. Stanley Drive design.** Stage it at the test area with W = 19.13 and the door sill at 16.27 + 0.15 = 16.42. Capture FP, FW and a fixed camera at (−627.67, 17.6, −462.46), yaw 0, pitch 0, which is 4.0 m in front of the door. Count exactly six poles in three pairs. From exported transforms, centres in a pair must be 0.11 apart and pairs 1.95 apart, within 0.005. The canopy soffit must be at 16.42 + 2.30 = 18.72 and the ridge at 16.42 + 4.26 = 20.68, within 0.01. The two roofs must clear by 0.05 within 0.01. The door must have five square lights with the listed centres. Brick courses must use the 290 mm face. Compare FP with the CBC photograph for roofline, pole rhythm, wall bands and door colour. In a separate case at minute 1,320 the soffit lights must light the walk without a visible gap or leak through the roof.

10. **Milestone 3. Carports.** Stage Manchester with W = 14.75 and its carport slab at 16.32, 0.05 above the turf so that the faces do not overlap. The level field cannot show the rear garden at 2.45, so the probe adds a labelled earth block there. Capture FP, FW and a player view inside the carport at [−629.9, −466, 0, −0.08]. Sweep the capsule from 2 m in front of the carport to 4 m inside it at 1.4 m/s, which takes 6 ÷ 1.4 = 4.29 s. It must not touch a post or ceiling on the centre line. Require a clear height of 2.60 − 0.20 = 2.40 within 0.01 and window groups of four, three, two and two. `carportBay` must return a box 5.50 wide and deep, less the space taken by its post. On Stanley, remove one pole and require no unsupported report, then remove its partner and require exactly one. As the edge case, have the probe register a car-sized box overlapping the post before staging, since no car is parked there, and require the old scene to remain until the box is removed.

11. **Milestone 4. Claremont Avenue design.** Stage it with W = 47.21 and the floor at 16.42. Capture FP30, FW and a fixed overhead at (−626, 76, −470), yaw 0, pitch 1.570796. The cross-gable ridge must be at 16.42 + 6.87 = 23.29 and the main ridge at 16.42 + 6.66 = 23.08, within 0.02. A box 2.0 wide, 2.0 high and 5.0 long must pass straight through the drive-through opening without contact. The court must be open to the sky from above. Compare the stone base, brown upper band and tall panes with the estate photograph.

12. **Milestone 4. Ottawa Street design.** Stage it with W = 39.0 and the floor at 16.42. Capture FP30, FW and the overhead from check 11. The highest three caps must be at 22.22, 20.82 and 19.52, which are 16.42 plus 5.80, 4.40 and 3.10, within 0.01. The chimney must be 2.20 wide at its base and 1.60 at its cap. Walk the capsule along the balcony and require its guard to stop a sideways move at 2 m/s. At minute 1,320 no room may be lit. For both Milestone 4 houses, compare L0 with each lower level in FP30 and FW under check 8's 2 of 255 limit.

13. **Milestone 5. Evidence and protection.** Run `select` twice from clean folders and require identical bytes. It must list exactly 6 published designs with 6 different signatures, and 19 Manchester addresses in review. Two published rows must be `loaded` and four `outside the map`. Remove one source from a scratch copy and require that house to move to review without changing another design. Compare the plans of every other building before and after, and require no change. Load normal play at BP and CP and capture BP, BW, CP and CW. Each must show the new house once, with no old copy. In the check command's own page with `?qa`, use `walk.go` to leave Browning beyond its 485 m release distance and return three times. Require the same part IDs and one ready event for each return.

14. **Milestone 5. Real sites outside the map.** This check is blocked today and cannot pass from the test area. Once the map reaches an address, stage it at its table position. Stand on the nearest public pavement or road 18 to 30 m from the front, facing it at pitch −0.08, and save that pose. Capture it at 1 s, and at 2 s capture a wide view from 60 m back and 30 m up. Require the roof outline to lie within 0.30 m of the city outline, except for Claremont's open court, and every door sill to have ground, a step or a deck. A missing area blocks only the houses in it.

15. **Milestone 5. Cost.** On Ralph use the same browser and size with `?qa`, outside the capture harness. Put Stanley centred at (−640, −460) and Manchester at (−612, −460), both at L0, with the player at FP30. Their edges are 28 − 9.565 − 7.375 = 11.06 m apart. Require at most 48,000 own triangles and 12 draws, or 96,000 and 24 with one shadow pass. Compare with the same scene with only this item's parts hidden. Call `walk.render()` for 300 warm-up frames and 1,200 measured frames per scene, alternating three times, and finish graphics work before stopping `performance.now()`. The item may add at most 1.5 ms to the median and 2.5 ms to the 95th percentile. Both are chosen with no measured baseline, so record the old scene's times first. Concrete textures may use at most 4.20 MB compressed or 16.78 MB uncompressed. Then walk past Browning for 60 s at the game's 1.93 m/s in normal play, record BP and BW, and list any frame over 33.3 ms with its cause.

## Out of scope

- Ordinary bungalows belong to `house-postwar-bungalow`, split-level houses to `house-split-level-raised-ranch`, and recent box-shaped houses to `house-modern-infill`.
- Separate garages belong to `detached-garages`. Meters, vents and wires belong to `house-exterior-services`.
- Driveways, paths, hedges and Browning's Japanese maples belong to the lot, driveway and planting items.
- Furniture on decks belongs to `patio-and-outdoor-furniture`.
- Room layouts and fireplaces belong to the interior generators. This item passes them floors, openings and the sunken level.
- Falling, fire and debris motion belong to destruction and physics.
- Widening the map to Stanley Drive or Kitchener belongs to the world items.
- Real residents, owner names and property sale details are never shown.
