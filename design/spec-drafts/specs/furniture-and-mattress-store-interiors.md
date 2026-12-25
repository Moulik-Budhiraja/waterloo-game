# Furniture, mattress and home decor stores

## Summary

Furniture stores in Waterloo and Kitchener become places I can walk around, sit in and buy from. A large store has furnished corners of rooms, a mattress shop has rows of beds I can lie on, a rug gallery has piles whose corners I can turn back, and a decor shop has walls of small things in cubes. Everything on show uses the furniture of the city's homes and carries a printed price tag. It covers all 43 mapped furniture, bed and interior decoration records in the two cities, including the nine that are not ordinary showrooms.

## References

I observed every web page below on 24 December 2026. I found no interior photograph of a local mattress or rug shop, so distances inside those shops are chosen. I timed no footage. The body timings come from [furniture interactions](furniture-interactions.md).

* [The Brick, Waterloo store page](https://www.thebrick.com/pages/store-waterloo-brick), copyright 2004 to 2026, describes a large showroom with full-room settings. Take the mix of room sets, beds and small goods.
* [The Brick, Canadian bed sizes](https://www.thebrick.com/blogs/inspiration/bed-size-chart-canada-mattress-dimensions-guide-the-brick), 7 October 2026, gives a twin as 965 × 1905 mm, a double as 1372 × 1905 mm, a queen as 1524 × 2032 mm and a king as 1930 × 2032 mm. Take all four.
* [Costco, Sealy Madoc mattress](https://www.costco.ca/p/-/sealy-posturepedic-madoc-292-cm-115-in-medium-mattress/4201032766), undated, lists a queen 292 mm thick at 26.8 kg and a matching 127 mm box spring at 20.9 kg. Take both for the ordinary queen.
* [Sleep Savvy, a showroom visit](https://sleepsavvymagazine.com/sleep-savvy-feature-stories/retail-road-trip/rileys-furniture-mattress/), 22 July 2019, reports about 40 mattresses in about 3,500 square feet with premium beds along the outer walls. That is 325 / 40 = 8.1 m² per bed. Take the density and the outer wall rows.
* [ARS, mattress showroom layout](https://arsdisplay.com/mattress-showroom-layout/), labelled "01.10.26", asks for an arm's length of open floor around a test mattress, a clear first few metres and fewer models. Take the clear entrance and the open sides.
* [Know the ADA, furniture showrooms](https://know-the-ada.com/furniture-stores-and-showrooms-maintaining-accessible-routes-through-displays/), undated, says to plan the walking loop first and to count recliner travel in each footprint. Take both, with the wider routes of [the shop layout spec](shop-layout-generator.md).
* [Retail Insider, a Structube megastore](https://retail-insider.com/retail-insider/2018/4/structube-launches-national-megastore-expansion/), 19 April 2018. Take from its photographs of a Montreal store the wall of oak cubes about five tiers high, the clear upright price holder, painted walls with prints and lit lamps.
* [Kalaty, rug racks](https://kalaty.com/dealer-portal/rack-merchandising), undated, lists a swing-arm rack of 2 × 3 foot rugs that opens to 6 feet. Take both and the page-turning action.
* [IKEA, a low pile rug](https://www.ikea.com/ca/en/p/onsevig-rug-low-pile-multicolor-10525026), undated, lists 2.00 × 3.00 m, 15 mm thick, 3,307 g/m² and $199. Take all four.
* [Best Version Media, Smitty's in Kitchener](https://www.bestversionmedia.com/article/2026-06-a-canadian-furniture-story-that-lives-on-in-kitchener/), June 2026, describes a showroom of customizable furniture. Take the sale to order from a floor sample.
* [Bits & Pieces listing](https://www.poyst.com/business/bits-pieces-furniture-decor-consignment-store), undated, describes a Kitchener consignment shop. Take the one-of-a-kind mixed floor.
* [Ontario Regulation 218/01](https://www.ontario.ca/laws/regulation/010218), revoked 1 July 2019, and the [Competition Bureau's labelling guide](https://competition-bureau.canada.ca/en/node/469) show that a new mattress needs only the federal textile label. Sew one small white label to each.
* [OpenStreetMap shop tags](https://wiki.openstreetmap.org/wiki/Key:shop), with my extract stamped 24 December 2026, 16:48 UTC, and the [Kitchener business directory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Business_Directory/FeatureServer/0), last edited 29 January 2026, give the stores listed in Coverage.

## Player experience

I push open the door of a mattress shop on King Street. The counter faces me. Beds run down both side walls with their heads against dark panels, and a double row fills the middle. I look at a pillow and press E, sit on the edge, swing my legs up and lie back. The mattress sinks under my hips, and a softer one sinks further. Any movement gets me up again.

At a big store I follow a wide path past small rooms. A living room with a navy wall has a sofa, a rug and a lit lamp. I can sit on the sofa and look across the aisle. A clear holder on the side table carries a printed price. I press E to lean in and read it, and press E again to pull one paper slip, which I carry to the counter. When I pay, I am told how it will reach me. The sofa I sat on stays.

In the rug shop I lift the corner of the top rug and see the one beneath. I can turn back five corners and compare them side by side. On a rack, small rugs turn like pages.

In the decor shop I pick a vase out of a cube and see the empty place behind it. One knocked from a high shelf breaks, and from a low shelf only chips. An hour later the pieces are still there. At night I can see the sets through the window.

## Behaviour and numbers

Every value here is chosen unless a source is named. Distances are in clear metres.

### Choosing a programme

Read the branch's trade, status and unit from [commercial tenancy](commercial-unit-tenancy.md). Pick the programme from evidence of what the store sells, never from its size or name alone.

| Programme | What fills the floor |
| --- | --- |
| Showroom | Room sets on a walking loop, with a decor or bed zone where evidence shows one |
| Mattress | Rows of beds |
| Rug gallery | Flat piles, swing racks and wall rugs |
| Decor | Cube walls, tables and plinths |
| Consignment | Room sets made of unique used pieces |

A store whose evidence contradicts all five is held. Leave its unit to the general shop layout and list the reason in `audit`.

### Sharing the floor with the shop layout

Submit footprints, counts, clear zones and links to `ShopLayouts.prepare` before it solves the unit. The layout owner decides walls, back rooms, the till position and all routes. Use its 1.50 m arrival square, 1.80 × 0.75 m counter, 1.20 m front and 0.90 m rear counter clearances, 1.20 m main route, 0.90 m secondary route and 2.00 m headroom. This item fills only the sales zone that it returns, of clear width W and depth L.

Main aisles between beds, sets and shelves are at least 1.50 m wide, so people can pass someone reading a tag. Gaps between rug piles are at least 1.20 m. Compare all lengths in whole millimetres.

Pack the middle of the floor by one rule. Subtract the two wall strips from W and call the rest F. Try island depths from largest to smallest. Add an island while F minus all island depths, including the new one, is at least 1.50 × (number of islands + 1). Share the remaining width equally between the aisles.

Split every bed, set and decor island along the depth with 1.50 m cross aisles so that no unbroken run exceeds 18 m. Wall rows are not split. The number of blocks is ceil((L + 1.5) / 19.5) and each block is (L − 1.5 × (blocks − 1)) / blocks long. Here L is the depth given to islands. A depth of 18.000 gives one block of 18 m, 18.001 two of 8.2505 m, 23.5 two of 11 m and 49.6 three of (49.6 − 3) / 3 = 15.533 m.

### Mattress rows

A bed bay is 2.15 m deep from the wall. It holds a 0.05 m head panel, up to 2.032 m of mattress and 0.068 m spare. An island is two bays head to head on a 0.12 m partition 1.20 m high, below the standing eye. Its depth is 2 × (0.06 + 2.032 + 0.058) = 4.30 m. A one-sided island is 2.21 m deep and a pillow table is 0.80 m deep. Wall strips are 2.15 m each, so F = W − 4.30.

* Below W = 3.65 m, show pillows and one swing rack of cover samples.
* From 3.65 to below 5.80 m, use one wall row because 2.15 + 1.50 = 3.65.
* From 5.80 m, use both wall rows because 4.30 + 1.50 = 5.80.
* With two 1.50 m aisles the 0.80 m table first fits at 4.30 + 0.80 + 3.00 = 8.10 m, the one-sided island at 9.51 m and the double island at 11.60 m.

Leave a 0.75 m gap at each end of a row and between neighbours. This fits a 0.70 m wide body circle. Walk along the row and place sizes in the repeating order queen, queen, king, queen, queen, double, queen, twin. If the next size does not fit, try the others in cycle order and take the first that fits. Each placed bed moves the cycle on by exactly one, even after a substitute. Stop when none fits. Continue the cycle from row to row, in the order west wall, east wall, then each island block from the entrance, its west face before its east. A twin needs a run of 0.965 + 1.50 = 2.465 m and a queen 1.524 + 1.50 = 3.024 m.

Lab store M is 12.40 m wide with a 30 m deep sales floor. Each wall row holds 13 beds. The 23.5 m deep island is two 11 m blocks and each of its four faces holds 4. That is 13 + 13 + 4 × 4 = 42 beds, which a script of this rule sorts into 26 queens, 5 kings, 5 doubles and 6 twins. The two aisles are 1.90 m. The density is 12.4 × 30 / 42 = 8.86 m² per bed, near the reference's 8.1.

Each bed has a plain 0.10 m metal frame, a 0.127 m box and one of three mattresses. The firm one is 254 mm thick, the medium 292 mm and the plush 356 mm, so the tops are at 0.481, 0.519 and 0.583 m. Assign firm, medium, medium, plush in a repeating order. Under a lying adult's pelvis they sink 25, 40 and 60 mm. Under the back they sink half as much and at the edges of the body they return to zero over 0.20 m. The surface reaches its depth with the body and rises back over 400 ms after the load leaves.

A clear vinyl foot cover 0.60 m long protects the foot of every sample. One covered pillow lies on a twin or double and two lie on a queen or king.

### Room sets

A room set is 3.60 m deep, measured from its painted back panel to the aisle. The wall strips are 3.60 m each, so F = W − 7.20. A double island holds two sets back to back on a 0.12 m partition 2.10 m high and is 7.32 m deep. A single island is 3.72 m and a decor table island is 1.80 m.

* Below W = 5.10 m, show single pieces along one wall.
* From 5.10 to below 8.70 m, use one strip because 3.60 + 1.50 = 5.10.
* From 8.70 m, use both strips. The decor island first fits at 7.20 + 1.80 + 3.00 = 12.00 m, the single island at 13.92 m and the double island at 17.52 m.
* At W = 29.20 m two double islands fit, with three aisles of (22.00 − 14.64) / 3 = 2.453 m.

In the table the first range is the distance along the aisle from the left edge as I face the set. The second is the distance out from the back panel.

| Set, width | Pieces |
| --- | --- |
| Living, 4.80 | Sofa 1.40–3.40, 0.12–1.02. Side table 0.90–1.35, 0.20–0.65. Floor lamp 3.50–3.85, 0.20–0.55. Coffee table 1.85–2.95, 1.72–2.32. Armchair 3.75–4.60, 1.30–2.20. Rug 0.90–3.90, 0.70–2.70. One framed print, three cushions |
| Bedroom, 4.80 | Queen bed 1.60–3.20, 0.12–2.22. Nightstands 1.05–1.55 and 3.25–3.75, 0.12–0.57, each with a lamp. Dresser 4.20–4.70, 0.90–2.30, with a mirror. Bench 1.80–3.00, 2.35–2.75. Bedding |
| Dining, 3.60 | Table 0.65–2.25, 1.65–2.55. Four side chairs from 0.85 and 1.55, each 0.50 wide, at 1.10–1.60 and 2.60–3.10. End chairs 0.10–0.60 and 2.30–2.80, 1.85–2.35. Sideboard 0.65–2.25, 0.12–0.57. One pendant and one print |
| Sectional, 5.40 | Long side 0.90–3.70, 0.12–1.07. Return 2.75–3.70, 1.07–2.32. Coffee table 1.20–2.05, 1.77–2.37. Lamp 0.45–0.80, 0.20–0.55. Side table 3.80–4.25, 0.20–0.65. Recliner 4.40–5.30, 1.20–2.15, opening no more than 0.65 m. Rug |
| Media, 4.20 | Low bench 1.20–3.00, 0.12–0.52. Loveseat 1.275–2.925, 2.30–3.20, facing the back panel. Bookcase 0.20–1.00, 0.12–0.52. Lamp 3.30–3.65, 0.20–0.55. Rug |
| Study, 2.40 | Desk 0.60–1.80, 0.12–0.72, with a lamp. Chair 0.90–1.50, 0.85–1.45. Bookcase 2.05–2.35, 0.90–1.70 |
| Child's room, 3.60 | Twin bed 0.15–1.16, 0.12–2.07. Nightstand 1.25–1.70, 0.12–0.57. Low shelf 1.90–2.70, 0.12–0.52. Desk 3.00–3.55, 1.00–1.90. Chair 2.45–2.95, 1.20–1.70. Rug |

I checked these rectangles with a script. No standing pieces overlap, and a circle of 0.35 m radius can walk in from the aisle to touch or nearly touch every piece but two, without entering a neighbouring set. The living room lamp is 0.83 m from the nearest clear edge, within the 1.20 m reach. The left rear dining chair is 1.04 m away, so it offers no sit point.

Fill runs in the repeating order living, bedroom, dining, sectional, media, bedroom, living, study, dining, child's room. Skip a set that does not fit and take the next that does, moving the order on by one per placed set as for beds. Stop below the 2.40 m width of a study. Fill the west wall, the east wall, then each block of each island, the entrance end first and its west face before its east. Close a leftover with a plant and a painted panel. The starting place in the order is the unsigned layout seed modulo 10. Lab store S is 29.20 × 49.60 m with seed 0. The two walls take 12 sets each and the twelve island faces take 40. The 64 are 13 living, 12 bedroom, 13 dining, 6 sectional, 6 media, 8 study and 6 child's rooms.

Choose furniture through the home families' own catalogues to match the store's evidence. Within a set use one wood tone, one metal and at most three fabric colours. Adjacent sets never share a wall colour. A branch shows at most 24 models at once across the seating, bed, table and storage families.

In each set I can sit, lie on a sofa, open an empty drawer or switch a lamp. The media bench holds books and a vase, not a television.

### Price tags and order slips

Give each distinct model in a set one tag. Chairs share one, a bed frame and its mattress have one each, and cushions use the small shelf insert instead. That makes 7 living, 8 bedroom, 5 dining, 6 sectional, 5 media, 4 study and 6 child's room tags. Store S has 13 × 7 + 12 × 8 + 13 × 5 + 6 × 6 + 6 × 5 + 8 × 4 + 6 × 6 = 386 tags. Store M has one per bed, or 42.

A furniture tag is a clear acrylic holder 120 × 200 × 3 mm on a weighted foot, with a 116 × 150 mm ivory card, 108 mm clear inside its margins, and a pad pocket below. Digits are 22 mm high and advance 12 mm, so nine characters fit, enough for "$9,999.99". Ten use a 140 mm holder with 128 mm clear inside a 136 mm card. Each further character adds 12 mm. The model name and size use 8 mm type above the price. Stand tags on a table of the set within reach of the aisle side, or on a 1.00 m floor stand at the foot corner of a bed or beside a large seat. The card leans back 0.44 rad.

**Reading a price.** The indoor camera follows 3.35 m behind me, so a tag at my hand is about 4.1 m from a 70° lens. At 540 pixels a 22 mm digit is then 540 / (2 × 4.1 × tan 35°) × 0.022 = 2.1 pixels high and cannot be read. Use the existing close view. Give each tag an `ActionPoint` in `room.activity.points` with the label "Read price", radius 0.95 m and an `inspect` of the card's centre and yaw, width 0.116, height 0.150, pitch 0.44, 8 seconds and dismiss "Step back". `Life.execute` already passes it to `CloseView` in `src/close-view.ts`, which puts the lens 0.82 m from the card at 34°, where a digit is 540 / (2 × 0.82 × tan 17°) × 0.022 = 23.7 pixels and the 8 mm type is 8.6. The view fills in 0.34 s and ends after 8 s, on a camera turn, or once I move 0.105 m. Its built priority of 130 beats a seat's 120, so keep the radius small.

The price comes from the seller route under Interfaces. This item prints the card until [Merchandise](shop-merchandise-generator.md) exists and does so. A sale shows the old price crossed out. An expired price prints "Unavailable". Small decor uses the 60 × 28 mm shelf insert.

Each furniture tag holds a pad of twelve 100 × 45 mm slips, drawn 0.5 mm thick, so a full pad is 6 mm. A slip names the model, size, sample place and price at printing. It is an Inventory object of 1 g and 100 × 45 × 1 mm, because Inventory takes whole millimetres, with no value. The next staffed opening refills the pad.

Offer "Take a slip" only while the tag's close view is open, which the item tests as a lens within 0.90 m of the card and a field of view below 36°. In the ordinary view the card and pad are under 12 pixels apart, too close to choose between. Register it as a continuation at priority 250, above the close view's own "Step back" at 240. The approach after the press ends at A, which is 300 ms when I already stand there, as in furniture interactions. The fingers touch at A + 150 ms and the slip moves to my hand in that sample. The hand returns by A + 300 ms. Another slip needs a release and a new press. Movement before contact cancels and after contact keeps the slip. With full hands, an empty pad, a broken holder or a blocked reach there is no offer and E steps back.

### Rug piles, swing racks and wall rugs

A pile holds up to 30 rugs of one size on a 0.10 m timber plinth. At 15 mm each a full pile of 2.00 × 3.00 m rugs is 0.10 + 30 × 0.015 = 0.55 m high. One such rug weighs 6 × 3.307 = 19.842 kg, a 1.60 × 2.30 m rug 12.170 kg and a 0.60 × 0.90 m rug 1.786 kg. Edges are offset by up to 10 mm and no two neighbours in a pile share a pattern and colour.

In a zone W wide and Z deep, place floor((W − 1.20) / 3.20) piles across and floor((Z − 1.20) / 4.20) along. Each 2.00 × 3.00 m pile then has at least 1.20 m around it. At W = 4.399 none fits and at 4.400 one does. At W = 12.40 and Z = 12.00 there are 3 × 2 = 6 piles, with gaps of (12.4 − 6) / 4 = 1.60 m across and (12 − 6) / 3 = 2.00 m along. In a smaller zone use wall rugs and swing racks.

Aim at the near corner of the top rug and press E to turn it back. Corners, pages and shelf goods must accept assisted aim, never `directOnly`, because the follow camera puts them 30 to 90 pixels from the screen centre and a direct hit needs about 12. After the approach the hand grips at A + 150 ms and lifts through A + 550 ms with the eased motion 3u² − 2u³. The hand returns by A + 700 ms. The fold runs 0.70 m along each edge, so its point lands 0.70 × √2 = 0.990 m in from the corner. The next press turns the next rug, up to five. Each folded rug adds 15 mm at the fold, 75 mm for five. The sixth press lays all five flat together over 600 ms. The pile's tag gives slips for the uncovered rug, and a brass pointer on it shows the count. Turned corners stay until staff lay them flat at the next staffed opening. A body or object in the way stops the fold at contact and it returns over the same path. Release of E does not cancel. Movement cancels before the grip. After it, the corner falls back below half travel and falls over from half travel up.

A swing rack has 20 flat arms on a vertical post, 3° apart. Each carries one 0.60 × 0.90 m rug hung from 0.30 to 0.90 m from the post, and the arm tip is at 0.91 m. At 0.30 m from the post, 3° is 15.7 mm, just more than the rug's 15 mm. The packs rest from −85° to −28° and from 28° to 85°, so the opening is 113° + 3° = 116° at every page. Aim at the exposed edge and press E to turn one page through 113°. The hand grips at A + 150 ms and the arm stops at A + 1350 ms. Pages move in order only and refuse a turn past either end. Reserve 2.00 × 1.10 m of clear floor. A body in the sweep stops the arm at contact with no damage, and a new press continues to the stop.

Wall rugs hang from a clamp bar in one layer, at most 0.10 m off the wall and at least 0.30 m above the floor.

### Decor walls

A cube bay is four cubes wide and five high. With 0.36 m openings and 18 mm boards it is 4 × 0.36 + 5 × 0.018 = 1.530 m wide. With a 0.080 m plinth it is 0.080 + 5 × 0.36 + 6 × 0.018 = 1.988 m high and 0.38 m deep. The five decks are at 0.098, 0.476, 0.854, 1.232 and 1.610 m. A wall run of length L holds floor(L / 1.53) bays, so 28.5 m holds 18.

Fill a cube with one to six real units of one or two lines, four on average, in similar colours. Leave one cube in ten open, chosen by seed. Larger goods stand on plinths 0.45 m high. Lamps have real switches and bulbs. The bottom deck only takes goods whose grip is at least 0.235 m above it. From a stance 0.59 m out with the shoulder at 1.374 m, such a grip is at height 0.333 m and √(0.59² + 1.041²) = 1.197 m away, inside the 1.20 m reach. A grip at 0.10 m would be 1.316 m away and fail.

Decor on the shelves is real stock. A full lab D holds 18 × 20 × 0.9 × 4 = 1,296 goods, so register a bay's units in Inventory only on its first pick. Pick with the hand timing of a slip. The good nearest the screen centre wins, and the prompt names it. When Stock, Merchandise and [retail displays](retail-shelving-and-displays.md) exist, they own picking, refilling, bins and pegs.

### Buying

Separate three kinds of thing. A floor sample is not for sale. Its identity is its permanent placement key, and it becomes an Inventory unit only when something first moves or takes it, because Inventory keeps every registered batch in its saved journal. Boxed stock has its own Inventory units in the stock room, owned by the store. A made-to-order model has a published price and an accepted fulfilment provider. A consignment piece is both the sample and the only unit.

At the counter I hand over a slip. The clerk or purchase screen shows the model, price, tax, stock and the way it will reach me. One payment is taken and one receipt is issued. Reprice the slip from the current quote and show any change before I confirm.

Offer collection when a boxed unit fits the Inventory limit of 20,000 g and 1,200 mm in two hands. A clerk brings it to the counter. A rolled 0.60 × 0.90 m rug qualifies. A rolled 1.60 m rug is too long and a queen mattress is too heavy. Those need an attached delivery or carrying provider. If none can fulfil the order, refuse with "Floor sample only" before any payment. After payment the slip becomes the order copy. If the provider then fails, the paid order stays open and the seller can refund it through Economy.

Submit these lines, in CAD cents before tax. All are chosen except the sourced rug. Stock's spec demands a dated seller price before an estimate goes live, and that price replaces mine.

* Mattresses: twin 29,999, double 44,999, queen 54,999, king 79,999.
* Furniture: three-place sofa 89,999, sectional 149,999, armchair 44,999, dining table 49,999, queen bed frame 39,999, dresser 34,999.
* Rugs: 2.00 × 3.00 m 19,900, 1.60 × 2.30 m 12,900, 0.60 × 0.90 m 3,999.
* Decor: framed print 2,999, vase 1,999, cushion 2,499, basket 2,499, throw 3,999, candle 1,299, mirror 6,999.

Stock's spec already sets chair 6,999, desk 14,999, bookcase 9,999 and lamp 2,999. For a queen mattress the tax is 54,999 × 0.13 = 7,149.87, rounded to 7,150, so a card pays 62,149 and cash pays 62,150. For a vase the tax is 259.87, rounded to 260, so a card pays 2,259 and cash pays 2,260.

### Residents and staff

Publish browse, sit, lie, tag, rug and counter points with their capacity. The shopping, retail worker and population owners decide who comes. Suggest to them that one mattress shop visitor in four tries a bed for 60 to 180 seconds of simulation time. Until those owners attach the stores have no customers. A resident uses the same reservation, approach and timing as I do. This item adds no conversation, memory or gossip. I can talk only to a person in `crowd.selected`, so an activity's body on a bed cannot be spoken to.

## States and edge cases

* **Fitting.** A plan goes from requested to fitted to shown. Show nothing from a partial plan. If a prototype fails, keep the old room, report it in `audit` and retry only through the asset owner. Never throw from `setup`, because `createHost` then stops every feature and the map does not load. The layout's 45 second limit still applies. A late result with an old generation is released undrawn. Stopping twice releases once. A restart starts a new generation and refuses old claim tokens.
* **Beds and seats.** One claim owns a twin or double, and two claims fit a queen or king at its two pillows. A second person is refused and joins the ten second queue of furniture interactions. If a bed breaks or its place is removed, that owner gets the occupant up before the bed leaves. Offer no sleep on a sample until `lie-down-and-sleep` exists.
* **Closing time.** With no authorised staff there is no payment and no slip refill. The business hours owner locks up and asks people to go.
* **Low stock.** Out of stock keeps the sample and its tag and refuses the sale before payment. For the last unit the first accepted sale wins and nobody else pays. A sold consignment piece shows "Sold" and stays until collection.
* **Walls, glass and floors.** Aim, reach, picks and claims stop at partitions, closed doors, glass and other levels.
* **Contact.** A person walking into a sofa stops, and neither is moved or damaged. A person walking into a 1.5 kg floor stand at 0.75 m/s or more knocks it over and keeps walking. Below that it rocks. A thrown object gives its impulse to the struck part and loses the same amount.
* **Breaking.** Use 100 condition points (CP) per part and the damage points (DP) of the built [damage model](damage-model.md). The acrylic holder uses its `plastic` profile and cubes, plinths and swing arms `wood`, both with divisor 1. Glass, mirrors and glazed ceramic use `glass`, 0.2, because there is no ceramic profile and an unknown one falls back to masonry. Fabric, rugs and mattresses use `upholstery`, 0.5, and posts `steel`, 4. For a fragile piece that falls, this owner submits floor(40 × drop in metres) as `dose` in `applyBatch`, because the general formula ignores such light objects. Do not also bind that piece's physics handle to its part, or one fall is charged twice. The five cube decks give 3, 19, 34, 49 and 64 DP. A ceramic vase loses 15 CP from the first, 95 from the second and all 100 above. A fall from 0.50 m gives 20 DP and is the lowest that destroys it.
* **Dirt and marks.** Stains, cuts, burns and wet patches belong to the sample's own identity and persist. A broken seat or bed refuses use until repaired or restocked.
* **Power.** Room light and lamps follow their circuits. Loss of power stops only electronic payment.
* **Weather, season and fire.** Weather and season never change the floor. Fabric and foam publish their material for fire.
* **Unload and save.** Save the turned corner count, rack page, partial fold or swing, slip count, knocked stands, sample displacement and unfilled orders by permanent key, and only where they differ from the generated floor. Inventory, Economy and Damage save their own facts. If I leave during a fold, finish it by its rule before unloading. A failed save keeps the last complete record.
* **Tenant change.** A new tenant starts a new occupancy. Remove slips and claims, keep property with its recorded owner, and rebuild once the unit owner confirms and nobody is on an old sample.

## Interfaces

Put code in `src/things/furniture-and-mattress-store-interiors/`, Blender scripts and checks in `tools/things/furniture-and-mattress-store-interiors/`, and exports in `public/assets/things/furniture-and-mattress-store-interiors/`. Use a default `thing.ts` in the [feature host](feature-modules.md).

**What exists today.** Economy, Inventory, the damage model, save state, the game clock, interaction arbitration, held props, physics, level of detail, the material library, the shell kit, the performance budget and the capture harness are built in `src/things/`. Shop layouts, tenancy, furniture interactions and the furniture asset contract are not built, but they are in this item's dependency chain and will exist when it is built. The interior runtime, Stock, Merchandise, Checkouts, retail displays, business hours and the other home families are neither built nor in that chain, so they may still be missing. Put only the first two groups in `requires`, because `ctx.get` throws for anything else. The third attaches later through `attach(kind, provider)`, which throws on an unknown kind.

Expose `FurnitureShops` with these operations.

* `programme(branch)` returns the programme and evidence, or a held reason.
* `propose(zone, evidence, seed)` is a pure function that returns footprints, rows, sets, islands, tags and clear zones.
* `bind(plan, providers, signal)` returns one generation-bound handle with `release`.
* `read(id, observer)` returns a sample, tag, pile or rack with its state and revision.
* `points(id, actor)`, `begin(request)`, `contact(token, evidence)` and `cancel(token)` run slip, corner and page actions.
* `registerFulfilment(provider)` accepts `canFulfil(line, destination)`, `accept(order)` and `cancel(order)`.
* `subscribe(filter, listener)`, `stats()` and `audit(city)` report changes, live resources and the city ledger.

Requests carry actor, consecutive serial, generation, expected revision and key. Results are committed, refused with a reason, cancelled or stale. An identical repeat returns the first result. An unknown kind is refused, never ignored.

**Input.** Register one provider with `interaction-arbitration` and the owner `furniture-shops` with `player-activity-state`, with rules `use` 1 and `interact` 0. Add no key listener.

**Shop layout.** Call `prepare`, `validate`, `routeBatch`, `current`, `station`, `release` and `on` as its owner defines them. The unit's building owner publishes. The labs feed fixed rectangles to `propose`.

**Home furniture.** Use `Furniture.define`, `catalogue`, `fit`, `bind`, `points`, `reserve`, `contact` and `release`. Its interaction owner runs sit, lie, drawer and lamp actions. No furniture family has a spec yet. The two dependencies, `sofas-and-armchairs` and `beds-and-bedroom-furniture`, promise sit and lie points, single to king beds and bedding in the wishlist. The other families may come later. Until each arrives, register one plain local stand-in per role with the footprint above, real support and points, and at most 600 triangles. A bed's frame and mattress are two roles. When the family's model is ready, clear occupants, swap it under the same placement key and keep marks. The sofa builders at `src/furniture.ts` line 298 stay unchanged and are not showroom stock.

**Stock and sale.** The seller route is one adapter. Today it registers the lines above with Economy's `registerPrices`, gets a `quote`, and pays with `settle`, whose `delivery` carries an Inventory `sell` change for a boxed unit so that money and goods commit together. An order to be delivered has no `delivery` or objects, and this item saves the order against its receipt. Chosen prices carry Economy's `comparable` and `basis` fields, which mark them as estimates. The stock count is the boxed units the store still owns, less those promised to open orders. When Stock, Merchandise and [Checkouts](checkout-counters-and-tills.md) attach, the adapter instead uses `ShopStock.registerRange`, `Merchandise.registerFixture`, `quote`, `hold`, `pick` and `checkout`, and drops its own rows. Never infer a sale price from a furniture definition's base value.

**Tenancy, layout runtime and finishes.** Use `CommercialTenancy.building`, `branch`, `hours`, `find` and `subscribe`. When the [interior runtime](enterable-interior-runtime.md) exists, install through its `apply`. Until then use a `Room` in `Interiors`, as the labs do. Take walls and floors from the [shell kit](interior-shell-kit.md), and glazing from the storefront owner.

**Consumers.** No wishlist item lists this one as a dependency. `shopping-behaviour`, `retail-workers`, `job-retail-clerk` and `shop-service-flow` can later read the points, and `home-furnishing-by-player` the paid units. `mail-and-parcel-delivery` and `carry-heavy-objects` can register as fulfilment providers. None is built, and without them only small boxed units can be bought.

**Existing game.** I searched the code and all 126 shops in `public/assets/campus.json`. The closest, Home Garden and Michaels, are not among the 43 records, so there is no store to replace. Leave `src/interiors.ts`, `src/shops.ts`, `src/service.ts`, `src/life.ts`, `src/student-rooms.ts` and their tests unchanged. Delete nothing.

## Coverage

My extract within the two municipal boundaries has 43 records, 31 furniture, 7 bed and 5 interior decoration. The wishlist counted 18, 8 and 9 from an earlier extract. Waterloo has 9 + 3 + 2 = 14 and Kitchener has 22 + 4 + 3 = 29. The numbers in brackets are game metres east and south of the origin, from `tools/things/placement-data/geometry.mjs`. A leading n is a map node and w is a way.

| Programme | Waterloo | Kitchener |
| --- | --- | --- |
| Showroom, 21 | Snugglers w69013093 (2444, 21). Structube w836238383 (−1604, 3629) and n7773988937 (872, −3538). Crate Designs n6647114041 (1305, −3063). Magnussen n11599290942 (2210, −128). Hauser n12374681051 (1612, −1298) | Leon's w68282580 (8170, 5330). Surplus w68282671 (6910, 5644). Marten's w68309062 (8563, 4657). La-Z-Boy w195519166 (11699, 6750). The Brick w247364804 (−1542, 4067) and n4286143070 (11582, 6827). New Choice n613999287 (3800, 1758). Premium Superstore n1728156313 (3265, 7109). Home Style n3240553679 (11605, 6561). Urban Barn n7926436847 (−1382, 3867). Structube n9163207777 (12691, 7395). Ashley n10859130560 (7468, 5719). Yes Home n11688088213 (12675, 7126). Mona n12331572796 (8572, −344). Smitty's n12524342065 (12669, 7101) |
| Mattress, 7 | Sleep Ezzz n5648014859 (1315, −1258). Sleep Country n5650497229 (1303, −1356) and n13342965279 (−3019, 2853) | Dormio n8381927899 (11681, 6919). Sleep Country n9163265221 (7799, 5410) and n12381020962 (2127, 5938). Mattress 365 n11226014555 (6878, 449) |
| Decor, 4 | HomeSense w133561304 (921, −3418). Not Just for the Garden n12803264622 (1562, −1182) | HomeSense n1977345393 (7523, 5703). Dream by Day n12800315371 (4250, 2267) |
| Rug, 1 | None | Silk Road n13869860252 (1614, 2795) |
| Consignment, 1 | None | Bits & Pieces n13869860251 (1635, 2793) |
| Held, 9 | Donald Choi w133561455 (760, −4421), a wholesaler. Cosmic Homes w133940768 (1478, −1337), tagged disused. Alumni Educational Services w193320733 (1574, −588), use unclear | TA Appliance w67791793 (6282, 571) and w67791846 (6350, 540), appliances in two buildings. IKEA Plan and Order Point w186979691 (7535, 5592), planning only. easyhome n1616159741 (2181, 3921), rental. Solutions n1838325479 (−1644, 3920), use unclear. The Strippers! n13800194657 (1606, 2737), a refinishing workshop |

The total is 21 + 7 + 4 + 1 + 1 + 9 = 43. Real names are map keys only. The game shows tenancy's approved names.

Held means that the store keeps its unit and evidence but gets no showroom until a later record shows its real use. Give a rental store room sets only when Stock supports rental terms.

The Kitchener directory also lists Schreiter's Home Furnishings (record 1476, 27 Gaukel Street) and Stages Furniture (record 1580, 188 Joseph Street). They are pending candidates outside the 43 until tenancy confirms that they trade. New Choice's directory record 1198 and its map node are one store.

Map outlines guided the lab sizes. The King Street mattress unit at (1303, −1356) is 39.6 × 13.0 m and the Structube on The Boardwalk 69.9 × 29.8 m, with walls and back rooms.

The Boardwalk stores straddle the city boundary, so take the municipality from tenancy.

None of these stores can be entered today. The walkable city is a circle of 1,300 m around (−21, 31), and the nearest of the 43 points is 1,711 m from its centre. Stores become live one by one as the map grows and [building classification](building-classification.md), tenancy and the city builders supply their units.

## Art direction

A showroom looks brighter and tidier than a home. Give one cushion in twelve a dent, one chair in twenty a slight turn of up to 5° and each pile uneven edges. Do this by seed.

**Colour.** Use warm white `#F2F0EA` on outer walls. Rotate back panels through navy `#1F3450`, clay `#D9A79C`, sage `#8E9C84`, oat `#D8CBB4` and charcoal `#383B3D`. Mattress shops use charcoal head panels, pale grey floors and a muted blue `#5B7D94`. Decor cubes are pale oak. Rug galleries have dark wood floors and white walls.

**Materials.** Use the [material library](material-library.md) for oak, painted board, brushed steel, fabric and glass. The acrylic holder has a visible 3 mm edge slightly brighter than its face. Cards and slips are separate thin objects. Rugs show pile direction at the fold and a plain woven back. Mattresses have piped edges, a quilted top and side handles.

**Light.** Hang track heads at 2.70 m or 0.30 m below a lower ceiling, one per 6 m² of set, at 3000 K, and let sample lamps glow at 2700 K. Mattress shops use soft 3500 K panels. After closing, keep one head in eight and the exit lights on. Reflections must not hide the price in the close view.

**Original work.** Design all patterns, prints and fixtures ourselves. Copy no logo, chain colours or artwork. Invent model names of one or two words.

**Reference asset.** Render every new fixture beside the `bench` in the [art reference set](art-reference-set.md). Until that set exists use the yellow-backed Arts Quad bench. Bevels, seams and dirt must be equally fine.

**Detail by distance.** L0 is full detail. Each new fixture and decor shape has L1 and L2. Switch only where the paired test passes, starting at 96 projected pixels for L1 and 24 for L2. Beyond 14 m a full decor bay's goods become one merged piece of real geometry, not a picture. Pads, cards and folds keep their thickness in L1. Collision and use points ignore the level.

**Budget for this item.** Keep to the laptop's 1 ms, 32 calls, 100,000 triangles and 32 MiB, and the phone's 2 ms, 16 calls, 50,000 triangles and 16 MiB, from the [performance budget](performance-budget.md). Batch into seven groups: opaque decor, glass, fabric goods, tags, panels, rugs and light heads. I assume three passes on the laptop and two on the phone, which gives 21 and 14 calls. These are unmeasured, so milestone 1 must first count the real passes, calls and triangles in lab M.

Decor is the worst case. On a laptop it is 80 L0 goods at 480 triangles, 240 L1 at 120, 480 L2 at 24, 40 merged far bays at 240, 12 L0 cube frames at 400 and 48 L1 frames at 60, which is 38,400 + 28,800 + 11,520 + 9,600 + 4,800 + 2,880 = 96,000.

On a phone use 40 × 480 + 120 × 120 + 240 × 24 + 30 × 240 + 48 × 60 = 49,440. Turn tall bays across long views to hold those counts, and never drop goods in view. The build fails if any legal pose exceeds them.

Store S draws 24 tags at 240 triangles, 362 at 60, 64 panels at 96, 160 light heads at 40 and 26 prints at 24, which is 5,760 + 21,720 + 6,144 + 6,400 + 624 = 40,648. Store M draws 42 head panels at 60, foot covers at 80 and tags at 240, which is 15,960. With stand-in beds at 520 + 600 = 1,120 each, the total is 15,960 + 47,040 = 63,000. A rug gallery of 16 piles at 1,000 and four racks at 2,400 is 25,600.

Home furniture stays on its own families' ledgers. For one showroom, limit those families together to 96 calls and 1,200,000 triangles on a laptop and 48 calls and 600,000 on a phone. The busiest player views measured in the performance budget use 3,673,369 triangles on the laptop path and 3,315,163 on the phone path. Added to those views, the laptop case is 3,673,369 + 1,200,000 + 100,000 = 4,973,369, below the 5,000,000 scene limit, and the phone case is 3,315,163 + 600,000 + 50,000 = 3,965,163, below 4,000,000. No view inside such a store has been measured.

**Texture memory.** Use BC7 or ASTC 4 × 4 at one byte per texel with full mipmaps. A 2048² rug atlas takes 5,592,432 bytes and holds 15 tiles of 400 × 600 pixels with 4 pixel borders, 5 × 408 = 2,040 by 3 × 608 = 1,824. A 1024² print atlas takes 1,398,128 bytes and holds 12 prints of 240 × 320, 4 × 248 = 992 by 3 × 328 = 984. Three 1024² decor maps take 4,194,384 bytes and a 512² weave map 349,552. The total is 11,534,496 bytes, or 11.0 MiB. Keep geometry and instance buffers under 4 MiB, giving at most 15.0 MiB on either device.

## Milestones

```json
[
  {"title": "Mattress shop with rows of beds to lie on", "goal": "Fit rows of four bed sizes into a shop unit, with a clear entrance and counter, readable price tags, three mattress firmnesses, and lying down and getting up on any free bed."},
  {"title": "Showroom room sets with tags and order slips", "goal": "Fill a large store with seven kinds of furnished room set on a walking loop, built from the home furniture families or marked stand-ins, with one tag per model and paper order slips that can be pulled."},
  {"title": "Rug piles, swing racks and decor walls", "goal": "Add rug piles whose corners turn back, swing racks that page, wall rugs and cube shelves of real small goods that can be picked and leave gaps."},
  {"title": "Buying, breaking and lasting changes", "goal": "Sell boxed goods and orders with real money and stock, refuse what cannot be delivered, break and mark samples, and keep every change through unloading and reload."},
  {"title": "Every furniture, bed and decor store in both cities", "goal": "Assign and audit all 43 mapped records and the directory candidates in Waterloo and Kitchener, hold unsuitable ones with reasons, and meet the detail and speed budgets in the fullest stores."}
]
```

## Acceptance checks

### Shared setup

I did not run these checks, because this computer cannot run the game. The lab method and poses are traced in code and still need a first run.

Milestone 1 supplies `node tools/things/furniture-and-mattress-store-interiors/check.mjs --through N --out DIR` and registers `registerCapture('furniture-and-mattress-store-interiors', adapter)`, whose parameters name the lab, stock, prices and faults. Picture and input checks are cases for `node tools/things/capture-harness/run.mjs record SPEC --case ID --out DIR`, with `?qa` on localhost, 960 × 540 pixels, `when` `2026-10-06T13:00:00-04:00` (minute 780), `sky` Clear and `seed` 421. The harness aborts on a reload and replaces the clock, so for checks 14 and 17 `check.mjs` opens its own `?qa` page and calls the same lab functions. Use layout seed 0, set every variant draw, edge offset and dent to 0, and hide people and traffic not named in a check.

**Lab stores.** No part of today's game can open a room that is not on the map, so milestone 1 builds this first. A lab is a real `Room` on a test `Layout`, put in `Interiors.live` and opened with `Interiors.enter`, so the normal collision, camera and prompts apply. Give its block a true `visit`, a `holdInside` that returns true and a level other than the entrance level, or `Interiors.scan` closes it. Supply its light map at `public/assets/lights/ID_LEVEL.webp`, because a missing file fails the harness. Lab coordinates are metres east, up and south. Add the lab origin, game east −870 and south −320 on Playing Field 1, where `campus.json` has no building within 110 m and no tree or prop within 22 m. The lab floor is 40 m above the highest finished ground beneath it, clear of all outdoor collision. The harness lands the player on the grass at the case's east and south, then the adapter's `prepare` lifts them to the lab floor above. One lab is open at a time and `dispose` removes it. It lists every stand-in for a missing service. Yaw 0 looks north, which is decreasing south, and yaw 1.5708 looks west.

* M is 12.40 m wide, from the glass at south 0 to south −30, with a 3 m ceiling. The door centre is at east 6.20. The counter covers east 5.30 to 7.10 and south −3.20 to −3.95. The island blocks run from south −5.0 to −16.0 and −17.5 to −28.5.
* S covers east 0 to 29.20 and south 0 to −49.60 with a 4.5 m ceiling. Its entrance and counter are in a separate 5 m strip south of 0.
* R is 12.40 m wide and runs to south −16. The pile zone is south −4 to −16. Pile centres are east 2.60, 6.20 and 9.80 and south −7.50 and −12.50. A swing rack post is at (0.10, −2.40), opening east.
* D is M's empty room with 18 cube bays on the west wall from south −1.50.

**Views.** The normal view is the game's following camera. Every other camera is a harness `fixed` camera with a 56° lens that never changes the player's aim. Its case angles are yaw, then the negative of the X rotation below. The living set's side table is 0.55 m high and its card centre is at (0.425, 0.665, −1.125).

Players have feet, yaw and pitch. Cameras have a position and YXZ rotation.

* M aisle: feet (3.10, 0, −11.014), yaw 1.5708, pitch 0.25.
* M bedside: feet (1.00, 0, −12.151), yaw 2.4450, pitch 0.35.
* M wide: camera (11.90, 2.60, −0.60), rotation (−0.115, 0.474, 0).
* S aisle: feet (4.83, 0, −2.40), yaw 1.5708, pitch 0.20.
* S tag: feet (1.30, 0, −1.125), yaw 1.5708, pitch 0.30.
* S card: camera (1.330, 1.091, −1.125), rotation (−0.44, 1.5708, 0), 1.0 m from the card.
* S sofa: feet (2.02, 0, −1.40), yaw 1.2860, pitch 0.30.
* S wide: camera (28.60, 3.90, 4.00), rotation (−0.081, 0.572, 0).
* R corner: feet (3.75, 0, −5.55), yaw 0.7854, pitch 0.35.
* R rack: feet (1.45, 0, −2.40), yaw 1.5708, pitch 0.20.
* R wide: camera (11.80, 2.70, −0.50), rotation (−0.164, 0.596, 0).
* D shelf: feet (0.95, 0, −2.265), yaw 1.5708, pitch 0.20.

Wait for `game`, `fonts`, `terrain`, `pose` and this item's `fitted` gate before time zero. Send inputs at 1.00 s and release them at 1.10 s unless the check says otherwise. Fail on a page error, on an unlisted missing owner, or after 90 real seconds. A pixel comparison allows at most one 8-bit code of absolute difference in each channel.

**City control.** For each milestone also record Lazeez, with feet at (264.561834, 7.755, −260.781460), yaw 0.85 and pitch 0.15, and its independent camera at (267.663454, 10.25, −259.171350), rotation (−0.22, 1.35, 0). Compare with the same build with this feature off. No room, prompt, collision or pixel may differ.

1. Milestone 1 fits lab M and records M aisle and M wide. Expect 13 beds on each wall, 4 on each of four island faces, 26 queens, 5 kings, 5 doubles, 6 twins, 42 tags, two 1.90 m aisles and a 1.50 m cross aisle at south −16.0. The first five west beds are centred at south −1.512, −3.786, −6.263, −8.740 and −11.014. The normal view shows a queen with two pillows, a foot cover and a tag. The wide view shows both wall rows, the island and only the counter in the first 5 m between them.
2. Milestone 1 calls `propose` for single rows of 2.464, 2.465, 3.023 and 3.024 m, each from the start of the cycle. Expect none, a twin, a double and a queen. Repeat for widths 3.649, 3.650, 5.799, 5.800, 8.099, 8.100, 9.509, 9.510, 11.599 and 11.600 m. Expect no row, one row, one row, two rows, two rows, two rows with a table, the same, a one-sided island, the same and a double island. No aisle is below 1.50 m.
3. Milestone 1 starts at M bedside and presses E on the near pillow. With the fixed 300 ms approach, expect sitting settled at 300 + 450 = 750 ms, the lying commit at 300 + 1,590 = 1,890 ms after the press and a 25 mm sink, because the fifth bed is firm. Press E and expect to be standing 1,490 ms later at the original stance. Time does not jump and health is unchanged. The surface is flat 400 ms after the load leaves it. Repeat from feet (1.00, 0, −4.923) and (1.00, 0, −9.877) on the second and fourth west beds, medium and plush queens, for 40 and 60 mm. Record all from M wide.
4. Milestone 1 repeats check 3 with a test resident's claim already on that pillow, with a wall between player and pillow, with movement at 0.20 s after the press, and with the bed released during the recline. Expect an occupied refusal, a blocked refusal, a cancel with no sink, and a safe exit before removal. Fail one bed model, stop twice, restart and deliver the late model. Expect one live store, 42 beds, no duplicate draw and every other feature still running.
5. Milestone 2 fits lab S and records S aisle and S wide. Expect 12 sets on each side wall, 40 on the islands, 386 tags and three 2.453 m aisles with cross aisles of 1.50 m. The first west set is a living room centred at south −2.40 and the next a bedroom at −7.20. The counts by kind match Behaviour and neighbouring back panels differ. Walk a 0.35 m radius body down all three aisles and both cross aisles and back. It touches nothing.
6. Milestone 2 calls the set packer at widths 5.099, 5.100, 8.699, 8.700, 11.999, 12.000, 13.919, 13.920, 17.519 and 17.520 m. Expect no strip, one, one, two, two, a decor island, the same, a single island, a single and a decor island, and one double island. At depths 18.000 and 18.001 m expect one and two blocks. Then replace each stand-in with a differently shaped test family model of the same role. Expect the same placement keys, one visible copy and refusal of a model 1 mm over its rectangle.
7. Milestone 2 starts at S tag with empty hands. Expect the prompt "Read price". Press E at 1.00 s and expect the card to fill the close view with digits of 24 ± 1 pixels by 1.40 s and the prompt "Take a slip". Press E at 2.00 s. With the 300 ms approach, expect contact and transfer at 2.45 s and recovery at 2.60 s. The pad goes from 12 to 11, I hold one 1 g slip and no money moves. Holding E for two more seconds takes no second slip. In fresh copies move at 0.40 s after the second press, fill the hands, empty the pad and put a partition between hand and pad. Each keeps the pad unchanged. Waiting 8 s or walking 0.2 m closes the view. Then set prices of $9,999.99, $10,000.00 and "Unavailable". Expect a 120 mm holder, a 140 mm holder and the plain word, with no digit cut off. With the player at S aisle, capture S card and measure digits of 11 ± 1 pixels.
8. Milestone 2 at S sofa sits on the sofa, stands, then lies on it by aiming at the cushion at its end. The timing is that of furniture interactions with no bedcovers. From the stance each piece publishes, open an empty dresser drawer in the next set and switch a sample lamp off and on. Only the used piece changes. Walk into the sofa and it stays put. The lab drives a test body into a floor stand at 0.74 and 0.75 m/s. Expect one rock and one fall.
9. Milestone 3 records R corner and R wide. Expect six piles of 30, each 0.55 m high, with 1.60 m between piles across and 2.00 m along. Press E on the near corner. Expect the grip at 450 ms, a complete fold at 850 ms and the hand back at 1,000 ms. Four more presses, two seconds apart, give five folds and 75 mm of added height. The sixth lays all flat in 600 ms. In fresh copies cancel at one quarter and three quarters of travel and expect a return and a completed fold. A body held on the fold stops it.
10. Milestone 3 records R rack and turns pages. Expect 116° of opening, one arm through 113° in 1,200 ms from its grip and an unchanged count of 20. Turn all 20 and expect the twenty-first to be refused. Put a body in the sweep at half travel. The arm stops at contact with no damage and a new press finishes it.
11. Milestone 3 records D shelf and a wide view from M wide. Expect 18 bays of 1.530 × 1.988 m. The lab leaves the first two bays empty except for the named unit, because the follow camera's centre falls about 0.35 m to the right of the player. Pick a vase whose grip is at 0.95 m on the third deck. The shoulder is √(0.59² + 0.424²) = 0.727 m away and the pick succeeds. The cube shows a gap and the store owns one unit fewer. Test bottom deck grips 0.235 and 0.10 m above the deck and expect success at 1.197 m and refusal at 1.316 m. A pick through a closed window fails.
12. Milestone 4 stands me at M's counter, feet (6.20, 0, −2.75), yaw 0, with a queen slip. Set my cash to 100,000 cents with the existing test control `walk.city.state.money.adjust(100000)`. The lab gives the store a till account and two boxed queens in Inventory, and a test delivery provider accepts. A card quote totals 54,999 + 7,150 = 62,149 and is not paid. Confirm once in cash. Expect 62,150 paid, 100,000 − 62,150 = 37,850 left, one receipt, one order against one of the two queens and the sample unmoved. Repeat the same request and expect the same receipt with no second charge. Remove the provider and expect "Floor sample only" and no charge. Then buy a vase and expect 37,850 − 2,260 = 35,590 and the vase in my hands. In a fresh copy with one queen left, two buyers ask in consecutive calls before the next frame and only the first pays. Repeat through Stock and Checkouts if they are installed.
13. Milestone 4 at D shelf knocks single vases from each deck onto the hard floor. Expect DP of 3, 19, 34, 49 and 64 and remaining CP of 85, 5, 0, 0 and 0. Broken vases leave pieces. In a separate test drop from 0.49 and 0.50 m, which is 19 and 20 DP, and expect 5 and 0 CP. Each fall appears once in the damage record. Mark a mattress, cut a cushion and break an acrylic holder with 100 DP. Only the struck parts change. A broken bed refuses use.
14. Milestone 4 turns three rug corners, six rack pages, takes two slips, knocks over one stand and starts a seventh page. In `check.mjs`'s own page, with its browser date fixed as above, close the lab at half travel, call `walk.things.flush()`, reload, rebuild the same lab with the same keys and look again. Expect three corners, seven pages, ten slips, the same fallen stand within 1 mm, the broken goods and the paid order. Skip the built game clock to the lab's next opening, 10:00 on 7 October, supplied by a test hours provider. Corners are flat and the pad has twelve, while damage, money and the order do not change. Reject one of this item's writes and expect the previous complete state. Print the bytes this item, Inventory and Economy save for one full store.
15. Milestone 5 runs `audit('waterloo')` and `audit('kitchener')` against the stored 43 records. Expect 14 and 29, programme totals of 21, 7, 4, 1 and 1, and 9 held with reasons. Expect two pending candidates outside those totals and one New Choice. Change one unit's municipality, retire one branch and add one confirmed bed shop. Only the affected records change. For each store whose unit is registered inside the walkable city, open it, record the normal view from its first clear stance inside the door and a high rear corner view. List the rest. Today that is all 43, which still passes.
16. Milestone 5 compares forced full detail with ordinary detail at every view listed above, at 97, 96, 95, 25, 24 and 23 projected pixels for each new shape, and at 13.99 and 14.01 m for a full bay. Repeat with a turned corner, a half-swung page, an empty cube and a broken vase. Every pixel is within one code and collision and use points are identical. At 23:00 with the store closed, the sets stay visible through the glass and no price glows.
17. Milestone 5 measures the fullest legal decor store, stores S and M and a 16 pile gallery on Ralph, an Apple silicon Mac mini, after 300 warm frames. Outside the harness, read calls and triangles from `walk.info()` immediately after `walk.render()`, with this item's renderer on and off, and time its updates with the performance budget's `registerCost` and `scope`. The `ms` in `walk.info()` is only a frame average. Expect no more than 32 calls, 100,000 triangles, 32 MiB and 1 ms at the 95th percentile on the laptop profile. On the phone profile expect 16 calls, 50,000 triangles, 16 MiB and 2 ms. Families stay within 96 calls and 1,200,000 triangles, or 48 and 600,000. Whole frames stay within the scene limits. Load and unload each store twenty times and expect live handles, buffers and textures to return to their first counts.

## Out of scope

Furniture and its shared interactions belong to the furniture families. The shell, front, doors, signs and windows belong to the building and storefront owners. Tills, taxes, stock timing and theft belong to their own items.

It does not add home delivery, two-person carrying, furnishing my home, rental agreements, custom upholstery, assembly, haggling, warranties or sleep. Other shop types keep their own specs.
