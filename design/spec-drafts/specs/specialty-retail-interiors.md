# Specialty shops: books, sports, bikes, pets, jewellery and gifts

## Summary

Every bookshop, sports shop, bicycle shop, pet shop, jeweller, optician, florist, gift, toy, craft, music, cosmetics, tea and chocolate shop in Waterloo and Kitchener gets an interior that shows its trade before the player reads the sign. The item adds 24 fixture families that the planned shared shelving kit does not have, such as spine-out bookcases, record browsers, a two-arm bicycle repair stand, fish tanks, a florist's bench and a tea wall. It gives each of 14 trades a fixture programme for `ShopLayouts`, a stock range for `ShopStock` and a set of physical actions. The player can leaf through records, clamp a bicycle, ask to see a ring, try on glasses and strum a guitar. Three rooms already in the game, University Vision Centre, Premier Optical and Michaels, keep their arrangement and gain real stock. The eye clinic's dispensary stays unchanged and supplies the try-on code. The OpenStreetMap extract gives 214 records to reconcile, 92 in Waterloo and 122 in Kitchener.

## References

I consulted these on 24 December 2026. I read the pages marked "read". For those marked "search summary" I saw only a search engine's summary, so open the page before treating its numbers as measured. I could not run the game, a browser or Blender, or play video. Claims about existing code were traced in the source, not seen running.

- [OpenStreetMap through Overpass](https://overpass-api.de/api/interpreter), base timestamp 2026-12-24T10:58:36Z, ODbL. I queried every `shop` object inside the two city boundaries and counted them by script. The counts are in Coverage. Take trades, names, addresses and positions.
- [Three bookshops in Uptown Waterloo, Toque](https://toquemagazine.com/hello/2026/05/21/built-on-books-three-foundational-shops-in-uptown-waterloo/), 21 May 2026, read. Old Goat Books at 8 William Street East has about 15,000 titles, shelves up the walls, narrow aisles, exposed brick, a glass-fronted rare book cupboard and a coffee station. Carry-On Comics at 32 King Street North has boxes of back issues, graphic novel shelves and sun-faded posters. Words Worth Books at 96 King Street South has orderly shelves, faced-out books, handwritten staff cards and a children's section. Take these three arrangements as the bookshop types.
- [Park Tool PRS-2.3-2](https://www.parktool.com/en-us/product/deluxe-double-arm-repair-stand-prs-2-3-2), undated, read. The clamp height is 128 to 158 cm, the limit is 54 kg, the jaw takes tubes of 23 to 76 mm and is 70 mm high, and the arms rotate through 360 degrees. The page says it is discontinued. [Base 135](https://www.parktool.com/en-us/product/repair-stand-base-135), undated, read, is 58 × 89 × 1.2 cm and 52 kg.
- [Casco four-level aquarium rack](https://cascopet.com/us/products-and-services/aquatic/freshwater-aquarium-racks/4-level-rack/), undated, read. It is 1,293 × 576 × 2,300 mm with four tanks of 1,233 × 500 mm, 385 or 330 mm high, about 135 L each, with four light bars.
- [Six-bin record browser](https://www.specialtystoreservices.com/product/Black-Laminate-6-Bin-LP-Record-Display-Browser-Can-Display-360-LPs), undated, read. It is 40.5 in wide, 24.5 in deep, 38 in high in front and 49 in behind, and holds 6 × 60 = 360 records. A search summary gives each bin as 13 × 11.25 × 11 in.
- [Procool two-door flower cooler](https://ironmountainrefrigeration.com/products/procool-2-door-flower-cooler-43-cu-ft), undated, read. It is 52.4 × 32.5 × 80 in outside and 48.5 × 27.4 × 61.5 in inside, with two self-closing double-pane doors and a 34 to 50 °F range.
- [Frameless jewellery counter](https://mobico.ca/us/full-vision-frameless-glass-display-48x20x38h.html), undated, read. It is 48 × 20 × 38 in of 6 mm tempered glass with two adjustable shelves and a push lock.- [String Swing CC01 hanger](https://www.sweetwater.com/store/detail/GtrHangerSS--string-swing-cc01-guitar-hanger-oak), undated, search summary. It projects 5.5 in, is 3.75 in wide and carries 15 lb.
- [Bookcase sizes](https://upgradedhome.com/standard-bookshelf-dimensions/), undated, search summary. Common cases are 36 in wide, 10 to 12 in deep and up to 84 in high.
- [Praline case](https://fri-ice-web.com/en/all-product/praline-chocolate-display-case/), undated, search summary. Comparable cases run 1,000 to 2,000 mm long, 850 mm deep and 1,150 mm high, at 14 to 18 °C.
- [Folkway Music](https://folkwaymusic.com/pages/our-story), read, has a guitar showroom and an in-house repair shop, in Waterloo since 2012. [All Things Tea](https://allthingstea.ca/), read, sells loose leaf tea at 681 Belmont Avenue West. A search summary gives it over 250 teas and 40 spices.
- [Waterloo Business Licensing By-law 2023-105](https://www.waterloo.ca/en/living/business-licensing-bylaw.aspx), in effect 1 July 2024, read. A pet shop may obtain animals only from a municipal shelter, a humane society, a registered shelter or a rescue group. A dog or cat must be at least eight weeks old and have a health certificate.
- The guitar, stick and home bicycle dimensions come from [hobby-and-sports-gear-home](hobby-and-sports-gear-home.md). Its FG800 guitar is 1,038 × 412 mm and its measured bicycles are up to 1.78 m long.
- [Merchandise](shop-merchandise-generator.md) counted a Fortnite chest opening at 20 fps, dated 17 September 2019, and found contents and a usable target one frame after contact. So stock is usable as soon as a contact commits. The leaf and clamp timings below are chosen, not timed.

## Player experience

I walk past a window and see bicycles in two staggered rows with one more held in a stand at the back. I wheel in my own bicycle, press E at the empty arm, and see my character lift the frame until the jaw closes on the seat post with a click. I press E at the rear wheel and the whole bicycle turns nose down.

In a record shop I stand at a waist-high bin with one sleeve facing me. I aim at its top edge and press E. My hand tips it forward and the next sleeve appears. I hold E and riffle through the bin with a soft slap for each sleeve. When I see one I want, I aim at its face and press E to pull it out. The gap closes behind it.

At the jeweller the glass is locked. I press E at the case and the clerk walks over, unlocks it, sets one velvet tray on the counter and watches me. I pick up a ring and look at it. If I put it back the tray goes away. If I run, the empty slot in the tray is what the clerk reports.

In a pet shop a wall of tanks lights the back of the room, and fish turn towards me when I come close. In a bookshop I can read every spine from the aisle, and one shelf has gaps where people have bought books. At the florist, the bench is covered in cut leaves and ribbon.

A good version differs by trade in silhouette, sound and light, and each action moves a real object. A bad version puts the same white gondola in every shop, paints books on a flat panel, opens a browsing menu, refills a shelf when the player looks away, or opens a locked case for anyone who presses E.

## Behaviour and numbers

All sizes are width × height × depth in millimetres. Every value without a source in this section is chosen, and the reason is given once for its group. The origin of a floor unit is the centre of its floor contact, Y is up and +Z faces the customer. A wall unit has its back at Z = 0.

### The 24 fixture families

These use sourced sizes where a source is named. The others are chosen to fit a person of 1.75 m, the 1.20 m main aisle and the 0.90 m shelf module of `ShopLayouts`.

|Key|Size|Contents and arithmetic|
|---|---|---|
|1 `book-wall`|914 × 2,134 × 305, from the bookcase sizes|Seven shelves on a 90 plinth with 20 boards and 270 clear. 90 + 7 × (20 + 270) = 2,120, plus a 14 cap = 2,134. Rated 30 kg per shelf.|
|2 `book-low`|914 × 1,219 × 610|Two-sided, three tiers of 343 clear. 110 + 3 × (20 + 343) = 1,199, plus a 20 top = 1,219. Low enough to see over.|
|3 `book-table`|1,200 × 760 × 800|A flat table with a loose 600 × 150 × 400 riser for face-up piles.|
|4 `record-browser`|1,029 × 1,245 behind and 965 in front × 622, from the browser|Two rows of three bins, each 330 × 286 × 279. 3 × 330 + 4 × 9.75 = 1,029.|
|5 `instrument-wall`|1,800 × 2,300 × 140|Two rows of four hangers at 450 pitch, pegs at 2,200 and 1,100. A 900 body length below the peg leaves 2,200 − 900 − 1,250 = 50 above the lower headstock. A 412 body leaves 38 at the side.|
|6 `bike-row`|1,800 × 500 × 1,850|Four wheel channels at 450 pitch with alternate channels raised 200 and set back 180, so 620 mm handlebars pass each other.|
|7 `repair-stand`|890 × 1,900 × 580 base, from Park Tool|One post, two opposed arms, clamp centre adjustable from 1,280 to 1,580.|
|8 `repair-bench`|1,800 × 900 × 700|Vise, truing stand, drawers and a 1,800 × 900 outlined tool board above.|
|9 `ball-cage`|1,200 × 1,800 × 600|Three wire tiers with 50 mesh and a 180 front lip.|
|10 `stick-rack`|1,200 × 1,100 × 500|Two rows of twelve sockets at 90 pitch. 12 × 90 = 1,080.|
|11 `tank-rack`|1,293 × 2,300 × 576, from Casco|Four tanks. 2 × 385 + 2 × 330 = 1,430, leaving 870 for a 300 sump bay and four gaps of 142.5.|
|12 `habitat`|1,200 × 1,800 × 600|Three tiers of two glazed homes for hamsters, budgies and similar small animals.|
|13 `adoption-pen`|1,200 × 1,000 × 1,200|Gate, bed, water and a notice frame for one rescue animal.|
|14 `groom-station`|2,200 × 900 × 750|A 900 table with a grooming arm and a 1,300 tub.|
|15 `tray-set`|Insert for the shared showcase|Trays of 240 × 20 × 200, busts of 180 × 260 × 120 and watch cushions of 80 × 60 × 90. A ring tray has 6 × 4 = 24 slots.|
|16 `frame-board`|900 × 2,100 × 150|Ten rows of six frames at 150 × 170 pitch. 6 × 150 = 900 and 400 + 10 × 170 = 2,100. It holds 60 frames.|
|17 `fitting-table`|1,200 × 750 × 700|A tilting 300 × 400 mirror, a frame tray and two chairs.|
|18 `florist-bench`|1,800 × 900 × 750|Ribbon and paper rolls, a stem bin, and a separate three-step stand for 4 × 3 = 12 buckets of 250 diameter at 300 pitch.|
|19 `card-wall`|900 × 1,700 × 300|Eight tiers of six pockets at 150 pitch, or 48 pockets.|
|20 `play-table`|1,200 × 600 × 900 or 1,800 × 760 × 900|A child's train table, or a game table with six chairs.|
|21 `yarn-wall`|1,200 × 2,100 × 400|Four by seven cubes of 300, or 28.|
|22 `cloth-station`|1,500 × 1,800 × 600 rack and 1,800 × 910 × 900 table|Twelve bolts at 120 pitch take 1,440. The table has a printed ruler and shears.|
|23 `tester-bar`|1,200 × 1,350 × 450|Two rows of twelve testers at 90 pitch, a lit mirror and a tissue slot.|
|24 `tea-and-praline`|Tin wall 1,800 × 2,200 × 300, scoop counter 1,500 × 900 × 650, praline case 1,500 × 1,150 × 850|The wall holds 6 × 12 = 72 tins of 130 × 180 at 150 pitch. The case holds two tiers of five 280-wide trays with 24 pieces each, or 240 pieces.|

Use the shared `RetailDisplays` families for gondolas, end caps, pegboard, slatwall, rounders, showcases, spinners, bins and mannequins. Use a `ColdCases` two-door upright for flowers at its 2 °C class, which lies inside the 1.1 to 3.3 °C florist range. If its catalogue has no unit within 100 mm of the referenced cooler, request its closest two-door upright and report the difference. Do not make a second cooler.

### The 14 trade programmes

Submit these to `ShopLayouts.prepare` before it solves. "First" fixtures are required and enter in that order. "Then" fixtures repeat. For each wall family use `floor(0.65 × free wall run / width)` bays in total, shared in the listed order one bay at a time. The 0.65 leaves room for doors, posters and the counter. For islands use `max(1, floor(A / 14))`, where A is the public sales area in square metres. At 13, 14, 30 and 320 m² this requests 1, 1, 2 and 22. `ShopLayouts` may place fewer and it alone decides aisles. A failed required fixture falls to the compact arrangement in States. Never shrink a fixture.

|Trade|First|Then|Sight and sound that identify it|
|---|---|---|---|
|Books|till, `book-wall`, `book-table`|`book-wall`, `book-low`; `record-browser` for comics|Coloured spines to the ceiling, a page rustle|
|Sports|till, `stick-rack`, `ball-cage`|slatwall, rounder, bench|Sticks in a row, a ball bounce at the cage|
|Bikes|till, `repair-stand`, `repair-bench`, `bike-row`|`bike-row`, pegboard|Raised bicycle at the back, a freewheel tick|
|Pets|till, gondola of food|`tank-rack`, `habitat`, pegboard; `adoption-pen` where allowed; `groom-station` for groomers|Blue tank light, pump hum|
|Jewellers|showcase with `tray-set` as till line|showcase, one wall case|Bright cases in a dim room|
|Opticians|till, `frame-board`, `fitting-table`|`frame-board`, shared spinner|Even rows of frames, mirrors|
|Florists|`florist-bench`, two-door cooler, bucket stand|bucket stand, `card-wall`|Mixed stems, wet floor mat|
|Gifts|till, `card-wall`|`book-table`, spinner, low shelves|Cards, candles and small boxed goods|
|Toys and games|till, `play-table`|gondola, pegboard, `record-browser` for card singles|A table in use, bright boxes|
|Crafts and cloth|till, `yarn-wall` or `cloth-station`|pegboard, gondola|Blocks of colour, shears|
|Music|till, `record-browser` or `instrument-wall`|the same family, listening chair|Sleeves or hanging guitars, a turntable|
|Cosmetics|till, `tester-bar`|gondola, showcase|Lit mirrors, small coloured testers|
|Tea|scoop counter, tin wall|tin wall, low table|Rows of matching tins, a scale|
|Chocolate|praline case as till line|`card-wall` for boxes, table|Glossy trays under warm light|

Choose arrangement from the 32-bit FNV-1a hash h of the canonical branch key. Finish is `h mod 6`, stock emphasis is `floor(h / 6) mod 3` and arrangement is `floor(h / 18) mod 4`. This gives 6 × 3 × 4 = 72 variants per trade and 14 × 72 = 1,008 altogether. If another branch of the same trade and the same variant lies within 1,000 m, add 1 to h, for at most 71 steps in canonical key order. A shop with photographs or a measured plan ignores the hash. The arrangements are one long axis, two parallel zones, a centre table with perimeter walls, and a front display with the specialist station behind. The finishes are pine, dark walnut, white laminate, black steel, grey laminate and painted green.

### Stock

The `ShopStock` spec, which is not built yet, already lists profiles for books, sports, bikes, opticians, crafts, florists, pets and beauty. Keep their lines and prices. Submit the following seven additional profiles through `registerRange`. All prices are CAD cents before tax, chosen as starting estimates by comparison with its paperback at 1,899 and bouquet at 3,500. They stay disabled for trade until `ShopStock`'s dated price evidence rule is met.

- Jewellery carries a silver ring at 7,999, a gold band at 39,999, a pendant at 12,999, ear studs at 5,999, a bracelet at 9,999 and a watch at 24,999.
- Gifts carries a card at 599, a candle at 2,499, a mug at 1,799 and a boxed ornament at 2,999.
- Toys carries a jigsaw at 2,499, a plush bear at 2,999, a model kit at 3,999, a board game at 4,999 and a card pack at 599.
- Records carries a new LP at 3,499, a used LP at 1,299, a CD at 1,499 and an inner sleeve pack at 999.
- Instruments carries an acoustic guitar at 34,999, a ukulele at 9,999, a string set at 1,499 and a capo at 1,999.
- Tea carries 50 g of black, green or herbal tea at 799, 100 g at 1,399, an infuser at 999 and a teapot at 3,999.
- Chocolate carries a single praline at 225, a box of 12 at 2,499, a 100 g bar at 799 and a gift tin at 3,499.

Extend the bike profile with a complete bicycle at 74,999, the cosmetics range with a lipstick at 2,499 and a fragrance at 8,999, and the pet profile with a 12 kg food bag at 6,999. Durable and used goods follow Stock's opening counts except for spines, sleeves, frames and rings, whose opening display count is the filled capacity of their fixture times 0.90, rounded down. The remaining tenth is visible gaps. A single 60-sleeve bin opens with 54, and a frame board opens with 60 × 0.90 = 54. Each used book or record has its own Inventory ID and does not restock. Every title, sleeve, label and brand is original to the game.

Pack spines with 1 mm between neighbours, because books touch on a real shelf. A bay is 914 − 2 × 18 = 878 wide inside. At a mean spine of 28 a shelf holds `floor(878 / 29)` = 30 books and a bay holds 7 × 30 = 210. This needs an explicit socket list, which `Merchandise.registerFixture` accepts, so supply one socket per book. If sockets are refused, its default 10 mm margin gives `floor(878 / 38)` = 23 per shelf and 161 per bay. Spine thicknesses are 12, 20, 28, 36 and 44, with weights 1, 2, 3, 2 and 1. Their mean is (12 + 40 + 84 + 72 + 44) / 9 = 28. Heights are 178, 210 or 240, so at least 270 − 240 = 30 remains for fingers. Books taller than 260 go on `book-low` or lie flat. At 210 per bay, Old Goat's 15,000 titles need 72 bays. Fill what the real wall holds and report the rest as reserve.

### Actions

E interacts and left click uses the held item, as the direction says. The resolver in `src/things/interaction-arbitration/index.ts` decides which target wins; `Life.offer` is only one of its sources. Register the new targets as one provider at `RetailDisplays`' priority of 150. The resolver sorts by directness of aim first, then priority, so a directly aimed point or door at 160 still beats a sleeve at 150: keep new targets clear of them. Its own reach test is horizontal from the feet, so put the 1.20 m shoulder limit of `Merchandise`, with equality accepted, in each offer's `eligible(view)`. Closed glass blocks the hand. Timings in this table are chosen so that each contact is visible at 60 fps and none delays the next choice by more than one second, except the staff service, which includes a person's work.

|Action|Press|Contact|End|What commits|
|---|---|---|---|---|
|Leaf one sleeve|0|0.12 s|0.32 s|One sleeve moves between the two stacks|
|Clamp a bicycle|0|0.45 s lift, 0.80 s jaw|0.95 s|Bicycle parent becomes the arm|
|Turn a clamped bicycle|0|0.08 s|0.68 s|Arm turns 90 degrees|
|Release a bicycle|0|0.25 s jaw|0.70 s|Bicycle returns to the actor's hands|
|Open a presentation|0|clerk arrives, then 1.40 s|2.40 s after arrival|One tray lies on the counter|
|Strum|0|0.08 s|0.30 s|One chord sounds|

**Leafing.** A bin holds at most 60 sleeves of 3.5 mm. They take 210 mm of the 279 mm depth and leave 69 mm. The two stacks form a V whose total angle is `min(12, atan(free depth / 315))` degrees. With 60 sleeves the formula gives 12.35, so the angle is 12. With an empty bin it is also 12. The 61st sleeve is refused. The front stack leans to the customer and the rear stack leans away. Aim at the top 60 mm of the rear stack's first sleeve and press E to tip it forward. Aim at the top edge of the front stack and press E to bring the last one back. Aim at any lower visible part and press E to take that sleeve through `Merchandise.contact`. Holding E from a tap start repeats contacts at 0.12 + 0.20k seconds, so sleeve 60 has contact at 0.12 + 0.20 × 59 = 11.92 s and settles at 12.12 s. A new press during recovery is kept for up to 0.20 s and starts at 0.32 s. Release before contact cancels. Release after contact lets that sleeve settle. One press gives one resolver handle that can commit once, and its `hold` calls stop after that. So use the policy `{duration: 0.12, on: 'crossing'}` without `tap`, commit the first sleeve at the crossing, and run the repeats in this item's `update` until release or the handle's signal aborts. Keep the offer's revision unchanged until contact. At the end of the stack E does nothing and plays no sound. Two people may use different bins. A second person at the same bin gets no leaf offer until the first recovers. Record sleeves, comics, prints and card singles share this rule with 315, 260, 420 and 89 mm heights.

**Clamping.** The actor must be holding or pushing a bicycle and stand within reach of the empty arm. The clamp accepts a round or aero tube from 23 to 76 mm and a mass of at most 54 kg, both inclusive. A 77 mm tube or 54.1 kg is refused before the lift, with the bicycle still in hand. The arm takes the bicycle's weight at the lift contact, 0.45 s, and the jaw closes on the tube at 0.80 s. A release before 0.45 s keeps it in hand. From 0.45 to 0.80 s a cancel lowers it for 0.35 s. After 0.80 s it stays clamped. The two arms point in opposite directions, so two bicycles clear each other by their 0.60 m plane separation. The stand needs a 2.40 × 2.40 m station and a 2.55 m ceiling. Its default clamp height is 1,400. Turning sweeps a 1.10 m radius, giving a lowest point of 0.30 m and a highest of 2.50 m. If the sweep would touch a person or an object, stop at the last clear angle and turn no further until E is pressed again. A person touched by the moving wheel is not pushed. A clamped bicycle struck by someone transfers the impulse through the clamp to the 52 kg base, which stays fixed below `RetailDisplays`' 40 N·s limit and tips at 40 N·s or more. The striker receives the equal opposite impulse.

**Presentation.** A customer may read a case through glass. E at a locked case asks the nearest free authorised clerk within the branch. The clerk walks by navigation, opens the shared showcase with `RetailDisplays.begin`, lifts one tray, closes the leaf and puts the tray on a 300 × 220 pad. Only one tray per customer and one per clerk can be out. The player takes one piece with E, looks at it in hand and presses E at the pad to return it. The clerk takes the tray back after 20 s without interaction, or when the customer is more than 3.0 m from the pad, if every piece is present. If a piece is missing the clerk leaves the tray, says so, and this item sends one `missing` event with that exact ID. A missing piece is not yet a theft, because the pickup was authorised. Only when that ID leaves the premises unpaid does this item call `Stock.take`, once. The report does not name the player unless perception says the clerk saw them. With no clerk present, E plays the locked-handle sound and nothing opens. Breaking the glass uses `RetailDisplays`' break impulses and leaves every piece where physics puts it.

Today a room's staff are fixed patrons who stand at one spot. They have numeric city IDs in `crowd.selected`, so a visible one within 2.95 m can be talked to. To walk, the clerk needs `navigation.plan` and then `guide(id, handle, heading)`, which hides the fixed patron and draws a walking body. A guided body has only the walk action, and releasing it returns the body to the patron's spot. So milestone 5 must add the unlock, lift and set-down poses, keep the guide until the clerk has walked back, and get duty and authority from `CommercialTenancy` or its double.

Perception reads indoor light from the red channel of the room's baked light map. A room without one, or one that is not active, reads 0, and then only motion within 4 m is seen. Every new jeweller therefore needs a light map before its clerk can recognise a face or a hand taking a ring. A face or action is recognised to at most 10 m times light, within 55 degrees to each side, and a face must be turned to the clerk. Register the taking hand and the ring as visible points clear of the tray rim. The gossip service carries only the station shove story, so a missing ring does not spread by talk.

**Trying glasses.** Keep `tryFrames`, `wearingFrames`, `removeFrames` and `opticalMirror` behaving as they do. Today only the mirror in the Waterloo Eye Institute dispensary uses them. Each E there moves on through round frames, blue frames, sunglasses and none. Add one export to `src/optical-frames.ts`, `wearFrames(person, kind)`, which sets the pair directly for kinds 0 to 2. E at a reachable frame on a new board calls it, and each new `fitting-table` mirror only shows the result. `opticalMirror` always adds its own cycling E action, so split out its reflecting surface as a second export without that action. Each mirror redraws the scene when the student is within 9 m, so run only the nearest fitting mirror, at a chosen 416 × 312.

The worn pair is kept only in memory and is lost on a page reload. Save the item ID and kind here and call `wearFrames` on restore. The game also offers "Take off glasses" anywhere when nothing else is aimed at. For a board frame, that action must put the item in the hand or, for a demo copy, back on its peg. It must never delete a sale frame. The frame returns to its own peg when the player presses E at the tray or walks out of the branch wearing an unpaid frame's demonstration copy. A sale frame walked out unpaid stays on the face and becomes a take. A board copy marked "demo" is the only one allowed to return itself.

**Instruments.** E takes a guitar from its hanger. Left click strums it. The resolver already has a `primary` slot for left click, used for eating and fighting, so register the strum there with `item` equal to the held guitar's ID. Move it to held-item-use when that is built. The chord has six plucks at 14 ms spacing, tuned to the standard pitches E2, A2, D3, G3, B3 and E4, which are 82.41, 110.00, 146.83, 196.00, 246.94 and 329.63 Hz. The last pluck starts 5 × 14 = 70 ms after contact. The top row's neck grip is at 2,050, so its vertical distance from the 1,374 shoulder is 0.676 m. At 0.45 m horizontally the reach is hypot(0.676, 0.45) = 0.812 m, within 1.20 m.

**Fish and small animals.** Each tank has 8 fish of one of six original general shapes, 30 to 70 mm long. They wander at 0.05 m/s. When a person stands within 0.80 m of the glass for 1.0 s, up to three swim to the nearest point 60 mm behind the glass at 0.12 m/s. They leave when the person goes. A light impact below the glass limit sends all of them to the far side for 4 s. A broken tank drops its glass, spills its 135 L and gives the fish to animal-behaviour-framework as stranded. At 10 mm deep, 135 L covers 13.5 m². Spread it to that limit, shared by any floor drain. The built surface-weather-layer has no spill call: it takes a wetness fraction from 0 to 1 from one writer, not litres. So place this item's own shallow puddle mesh of that area, which dries in 30 game minutes. If no animal owner is active, as today, staff net the fish into the sump, and nothing vanishes in view.

**Adoption pen.** Offer it only in a pet shop of at least 120 m² or where evidence shows adoptions. It holds at most one dog, cat or rabbit with a rescue source, age in weeks and health certificate. Apply the Waterloo rule in Kitchener too until municipal-bylaw-rulebooks supplies Kitchener's own. An animal aged 7 weeks or without a certificate is refused, and one aged 8 weeks with one is accepted. The pen stays empty, clean and labelled "Adoption days by appointment" until player-pet-ownership supplies the animal.

**Weighing tea.** The clerk takes the ordered tin, scoops for 1.2 s, and the scale counts to the exact 50 or 100 g on its physical display. The filled pouch becomes the sale unit. The tin's remaining mass falls by that amount and an order larger than the remainder is refused before scooping.

## States and edge cases

A shop moves through `absent`, `planning`, `staged`, `ready`, `closing` and `removed`. The current tenancy and its revision own the change. Load the assets, Stock range, shapes and print first, then publish them together with the plan. If anything fails, release the staged parts in reverse order and keep the previous room. A first-time failure leaves the authored or generic shop open, with a diagnostic. Retry uses a new generation. A late result from an older generation is released without being attached.

- **Small premises.** If the required set does not fit, use the compact set: one compact till, one wall bay of the first specialist family and one specialist surface no wider than 1,200. If that does not fit either, report the branch as unmet and use a kiosk. Never block the 1.50 m arrival square.
- **Closed shop.** Goods stay visible through the window. Tank lights dim to 10% from 22:00 to 07:00. The pumps stay audible. No action is offered outside. After forced entry physical actions work, while clerk actions do not.
- **Power loss.** Tanks, mirrors, cooler lights and scales go dark. Leafing, clamping and picking still work. Weighed sales stop. The flower cooler warms by the `ColdCases` rule.
- **Interrupted staff.** If the clerk is called away, attacked or leaves shift during a presentation, the tray stays where it is and the case stays in its actual state. The next clerk returns it.
- **Player leaves mid-action.** An uncommitted leaf, lift or strum ends. A clamped bicycle stays for its owner. The shop keeps it until collected.
- **Room unload and reload.** Save bin positions, arm angle and height, clamped bicycle ID, tray location, tried-on frame and tea mass. Inventory saves goods. Restore them without replaying sound or impulses. Idle fish need no save. A stranded one belongs to its animal owner.
- **Season.** Bike shops swap one `bike-row` for a `stick-rack` of skis and poles from 1 November to 31 March only if the actual branch sells winter gear. Other bike shops keep their rows. Florists and chocolate shops accept a dated demand multiplier from events, limited to 0.25 through 8, and show it as emptier shelves and more reserve deliveries.
- **Wet weather.** Entrance mats and surface wetness belong to their owners. Bikes and dogs bring in no invented dirt.
- **Closed or moved shop.** Tenancy history decides. Do not keep a shop dressed from its old tenant. The import must settle two conflicts: King Street Cycles is closed in one listing and open in another, and Old Goat Books appears at both 99 King Street North and 8 William Street East.
- **Walls, doors and floors.** No action passes through a wall, closed pane, closed door or floor. A person on another level can neither win nor block a target.

## Interfaces

Put code in `src/things/specialty-retail-interiors/`, Blender scripts in `tools/things/specialty-retail-interiors/` and exports in `public/assets/things/specialty-retail-interiors/`. Export `SpecialtyShops` from `index.ts` and use `thing.ts` with `setup(ctx)`, `requires`, `ctx.get`, `ctx.rooms`, `ctx.signal`, `ctx.saved` and `ctx.onCleanup`. Saving needs `version`, `scope`, `accepts` and `save` together. Call `ctx.checkpoint()` after each commit, and save plain JSON with finite numbers only.

**What exists.** Built today: feature-modules, interaction-arbitration, navigation, perception, inventory-and-ownership, held-props-and-grips, economy-core, save-state, surface-weather-layer, capture-harness and performance-budget. Not built, and only written as specs: `ShopLayouts`, `RetailDisplays`, `Merchandise`, `ShopStock`, `CommercialTenancy`, `ColdCases`, checkout counters, held-item-use, the hobby gear models, bicycle-family and animal-behaviour-framework. Every call to those below follows a written contract, not code.

**Startup.** The feature host refuses to start if `requires` names a module that is not in its catalogue, and an error thrown by any `setup` stops every feature and the map. So list only built modules in `requires`. Let each later provider register itself with this service. Catch asset failures inside this item and keep the old room. Test doubles load only from the QA control. An error in `update` stops this item and its dependents until a restart.

It provides:

- `programme(branch)` returns the trade, required and repeated fixtures, stations, variant and evidence label for `ShopLayouts.prepare`.
- `catalogue(filter)`, `sockets(key)` and `stockRange(trade)` return the 24 families, their exact sockets and their Stock rows.
- `begin(action, actor, target)`, `contact(token, evidence)` and `cancel(token)` run the actions above with one receipt per serial.
- `bin(key)`, `stand(key)`, `presentation(key)`, `tank(key)`, `pen(key)` and `scale(key)` return public state. `audit(city)` returns the Coverage report.
- `subscribe(filter, listener)` reports `ready`, `leafed`, `clamped`, `turned`, `released`, `presented`, `returned`, `missing`, `broken`, `adopted`, `weighed` and `removed`, with sequence, revision, actor and item IDs. Events are queued and delivered after the commit, so a slow or throwing listener cannot delay or undo it, and one failure does not stop the others.

An unknown trade, family, action or event kind is refused with a named error, never ignored.

It uses, once they are built:

- `ShopLayouts.prepare, publish, release, current, station, routeBatch, validate, on`. The building owner publishes.
- `RetailDisplays.catalogue, propose, fit, bind, zones, points, begin, contact, impact, subscribe` for every shared fixture and for locks, breakage and falling parts. Its `propose` receives the shared part of each programme.
- `Merchandise.registerFixture, ready, plan, view, fronts, grip, contact, subscribe` for every sale unit. It alone calls `Stock.pick`. A leaf changes only the pose of a unit. Publish both stacks as one new fixture revision at contact, with the same keys and occupancy.
- `ShopStock.registerRange, range, line, take, subscribe`, `CommercialTenancy.branch, hours, staff, publicView, subscribe` and [checkout counters](checkout-counters-and-tills.md) for payment.
- `ColdCases.propose, fit, bind` for the florist cooler.

It uses these built services today:

- `interaction-arbitration` `register(provider)`, which returns a remover and refuses a duplicate ID. A provider whose query throws is removed.
- `held-props-and-grips` for anything in hand and `inventory-and-ownership` for item IDs, custody and rights.
- `navigation` `plan` then `guide` for the clerk, and `perception` for what a clerk saw.

If a dependency has no implementation when a milestone runs, inject a contract double through the test control and label it in the report. A check passed on doubles proves this item's half only and must be repeated when the real provider lands. In the city, leave that shop unchanged.

When two rules could decide one outcome, Merchandise decides picks, RetailDisplays decides case locks, ShopLayouts decides position, and this item decides only the actions in its table.

Hooks for other items:

- `job-bike-mechanic` uses `stand(key)`, arm angle, wheel access, the truing stand socket and the bench. It owns the repair and its later failure. A clamped bicycle keeps its lock damage and ownership, so a ground-off lock remains visible.
- `hobby-vinyl-collecting` uses `bin(key)`, `leafed` and the sleeve's album ID. Before it exists, sleeves use 64 original covers and have no playable audio.
- `event-valentines-day` sends the dated multiplier for roses and pralines.
- `player-pet-ownership` fills and empties `pen(key)` and buys food and leads. `pet-service-workers` uses `groom-station` and its waiting point.
- `lens-mill-store` uses the crafts programme and `cloth-station` for 130 Moore Avenue South and owns that building's final arrangement. This item must not place a second interior there.
- `cats` may claim one `perch` socket per bookshop on `book-low`. It supplies the animal. The heist item uses showcases, tray contents and `missing`.
- `bicycle-family` supplies bicycles. Until it exists use the shop-ready bicycles from hobby-and-sports-gear-home. Its guitars and sticks also serve here. Neither is built today, and the game has no rideable or pushable bicycle: `src/cycles.ts` is a motorcycle, which the clamp must refuse, and the campus bicycles are scenery. So milestone 3 builds one plain hybrid of 1,740 mm length and 13.6 kg in this item's Blender script, in four frame colours, with an Inventory ID and a Grips profile for holding and pushing. Milestone 2 likewise builds one plain guitar if the hobby models are missing.

Existing code to keep:

- `vision()` in `src/shops-east.ts` keeps its four backlit boards, two cases, two tables, eye chart, seats and patron. It has no fitting mirror today. `eyewear()` in `src/city-icon-service.ts` keeps its three perimeter displays and the `Rotating eyewear stand`, 2.057 m radius, 0.664 s turn and two notes. `craftsStore()` in `src/west-crafts-store.ts` keeps 26 aisle runs, ten sample walls, two islands, the framing counter and the class tables. `eyeglassShop()` in `src/eye-clinic-shop.ts` keeps its frame cabinets, five fitting tables, sunglasses case and the one working mirror.
- Adoption suppresses only the drawn goods that receive real units, through the masks of RetailDisplays and Merchandise. Colliders and seats do not move. An unbound room draws exactly as it does now.
- The callers are `src/shops.ts` for `craftsStore` and, through `src/shops-east.ts`, for `vision`; `src/city-icon-service.ts` through `src/city-retail-rooms.ts` for `eyewear`; and `src/eye-clinic.ts` for `eyeglassShop`. The frame functions are used in `src/eye-clinic-shop.ts`, `src/life.ts`, `src/people.ts`, `src/main.ts` and `src/things/interaction-arbitration/live.ts`. Prompts are in `src/things/localized-text-system/messages.ts`. `src/city-linden.ts` and `src/city-linden-food.ts` share helpers with `city-icon-service.ts`, so keep its other exports.
- `tests/city-retail.test.mjs` covers the rotating stand, `tests/eye-clinic.test.mjs` the mirror cycle and removal, and `tests/west-crafts.test.mjs` the Michaels room. `tests/shops-east.test.mjs` covers signs, roofs and Campus Pizza seats, not `vision()`. Also run `tests/shops.test.mjs`, `tests/shops-seats.test.mjs`, `tests/shops-art.test.mjs`, `tests/rooms.test.mjs` and `tests/activities.test.mjs`. All must pass unchanged. No file is deleted.
- `public/assets/repair-stand.glb` is a striped road barricade, as its script shows. It is not a bicycle stand. Leave it alone and name the new model `bike-repair-stand`.

## Coverage

I ran a script over the Overpass result. It printed these Waterloo, Kitchener and total record counts.

|Trade and OSM `shop` values|W|K|Total|
|---|---|---|---|
|Books: books|4|6|10|
|Sports: sports, outdoor, fishing|8|15|23|
|Bikes: bicycle|3|8|11|
|Pets: pet, pet_grooming|13|14|27|
|Jewellers: jewelry, watches|11|13|24|
|Opticians: optician|14|17|31|
|Florists: florist|3|3|6|
|Gifts: gift, candles|5|8|13|
|Toys and games: toys, games, model, collector|4|13|17|
|Crafts: craft, fabric, wool, art|8|5|13|
|Music: music, musical_instrument|4|5|9|
|Cosmetics: cosmetics, perfumery|6|11|17|
|Tea: tea|1|2|3|
|Chocolate: chocolate, confectionery|8|2|10|
|Total|92|122|214|

The wishlist gives 18 bookshops, 26 sports, 18 bicycle shops, 26 pet stores, 31 jewellers and 38 opticians. The two-city query returns 10, 20, 11, 22, 22 and 31 for those single tags, so the wishlist's numbers must not be used as targets. The committed snapshot and the reconciliation below decide.

Commit the reduced snapshot with IDs, tags, positions and base timestamp. Then reconcile it with `CommercialTenancy`, which reads the Kitchener business directory and the Uptown Waterloo directory. Give every record one result: adopted, duplicate, other trade, closed, unresolved, or outside the built map. Start from these findings.

- Two Pandora records lie 15 m apart in Fairview Park. Treat them as one branch unless mall evidence shows two, leaving 213.
- The Beckett School is a music school, K91 Nails is a nail salon and Old Firehall Dessert Café is a café. Pass them to their owners, leaving 213 − 3 = 210 candidates.
- Cycle Electric is tagged `sports` and moves to bikes. The total does not change.
- Five records have no name: two sports shops and one each among bikes, jewellers and opticians. They need a directory match before they get a sign.
- OSM misses shops. King Street Cycles at 2 King Street South appears in business listings but not in the extract. Add such shops only from the tenancy import.

Trade subtype follows evidence first. Without evidence a music shop with `musical_instrument` gets instruments and one with `music` gets records. An `art` record gets supplies if its name contains "supplies", and otherwise a framing or gallery arrangement. Pet shops get tanks only with evidence or a floor of at least 250 m².

In the built map today, `public/assets/campus.json` of 13 December 2026 has 126 shops. The confirmed ones in scope are University Vision Centre (39606004), Premier Optical (2100330001) and Michaels (225058919). The Waterloo Eye Institute (133938874) is a university clinic, so its dispensary stays with its owner and this item places nothing in it. Growers Retail is a cannabis shop, Vivian Lee Boutique sells clothes, and Poketopia and Home Garden serve meals, so none belongs here. The W Store and gallery shop keep their campus owners. All other branches appear when their buildings are built. Until then `audit(city)` reports them as planned with a valid programme.

## Art direction

Each trade must read from its silhouette across the street at 20 m: book walls are tall and fine-grained, bicycles make overlapping circles, tanks are blue rectangles, jewellers have low bright boxes, and tea shops have a regular grid. Use materials at the same repeats and roughness as `RetailDisplays`. The chosen finishes are pine #C89B66, walnut #5A3B28, laminates #E2DDCF and #8A8C8B, steel #393838 and painted green #45614E. Model books with separate boards and page blocks, clamp jaws with rubber pads, tank glass with silicone seams, and trays with real slots. Wear goes on bin lips, the counter edge, bench vise, tub rim and the floor under the stand. Keep glass, frame, board, light and hardware as separate destructible parts.

Print text on the object: staff cards, genre dividers, tea names, tank species, bylaw notice and price tags. Every title, album, brand and label is original. Do not reproduce a real chain's logo inside the shop unless the signage owner supplies it as a permitted name.

Use four 2,048 × 2,048 colour atlases:

- Spines use 32 × 4 cells of 64 × 512, or 128 titles. With six cloth tints they give 768 appearances.
- Book covers use 8 × 5 cells of 256 × 384, or 40 covers, and occupy 2,048 × 1,920.
- Sleeves use 8 × 8 cells of 256, or 64 covers.
- Labels use 16 × 16 cells of 128, or 256 labels.

Keep 4 px of bleed inside every cell. One atlas in BC7 or ASTC 4×4 with mips is 2,048 × 2,048 × 4/3 = 5,592,405 bytes, or 5.33 MiB. Four use 21.33 MiB. Reuse the three shared 512 × 512 maps of `RetailDisplays`. If neither compressed format is available, load 1,024 versions in RGBA8, which use the same 21.33 MiB, and report the lower print resolution.

`performance-budget` gives a new item chosen caps of 1 ms, 32 calls, 100,000 triangles and 32 MiB. The figures below are arithmetic, not measurements. Milestone 1 must measure its bookshop first. Stay within the caps for fixtures, fish and moving parts. Merchandise counts the goods in its own share.

- **Triangles.** Each family may use 2,500, 800 and 250 triangles at L0, L1 and L2. The densest permitted view has 12, 40 and 120 of them: 30,000 + 32,000 + 30,000 = 92,000. Add 8,000 for moving parts and fish to reach 100,000. A near fish has 40 triangles and a far fish 12. The stress view has 36 tanks of 8 fish. The nearest 16 tanks use 128 × 40 = 5,120 and the other 20 use 160 × 12 = 1,920, for 7,040 in total. That leaves 960 for the arm and tray.
- **Calls.** Merge by five materials and three levels for 15, plus two for water and fish and five for moving parts. That makes 22 colour calls. Eight shadow calls bring it to 30.
- **Memory.** The library holds 24 × 3,550 = 85,200 triangles. At two vertices per triangle of 20 bytes and 12 index bytes it uses 85,200 × 52 = 4,430,400 bytes, or 4.23 MiB. The 100,000 visible triangles use 5,200,000 bytes, or 4.96 MiB. With textures that is 21.33 + 4.23 + 4.96 = 30.52 MiB. One fitting mirror of 416 × 312 with 4 bytes each of colour and depth adds 1,038,336 bytes, or 0.99 MiB, for 31.51 MiB. The existing 832 × 624 size would add 1.98 MiB for colour alone and exceed 32.
- **Mirror.** Its second scene pass is not in the calls or triangles above. Measure it in milestone 5 before a limit is set.
- **Books.** A book uses 44 triangles near and 12 farther away. Fifteen thousand at 12 use 180,000, inside Merchandise's L2 allowance of 4,096 × 96 = 393,216 triangles, although they exceed its count of 4,096. Ask Merchandise to accept that ceiling by triangles for spines, and draw each shelf as one indexed range with a removable span per book. If it keeps the count, cull books hidden behind other cases first and report any excess. Do not hide visible books.

Use L2 up to 20 projected pixels, L1 to 96 and L0 above, as RetailDisplays does. A level that differs visibly uses the finer mesh. Render each family beside the approved Arts Quad bench in [art-reference-set](art-reference-set.md) under the same light.

## Milestones

```json
[
  {
    "title": "Open a bookshop that is built from its own fixtures and books",
    "goal": "Deliver the programme, catalogue, stock range and test control, then plan, load, pick from and unload one complete bookshop with readable spines and real gaps."
  },
  {
    "title": "Leaf through records and play instruments",
    "goal": "Add record, comic and card bins with two physical stacks, the instrument wall and the strum, including hold, cancel, contention and reload."
  },
  {
    "title": "Fit out bicycle and sports shops with a working repair stand",
    "goal": "Add bicycle rows, the two-arm stand, bench, ball cage and stick rack, and clamp, turn, obstruct and release a real bicycle."
  },
  {
    "title": "Fill pet shops with tanks, habitats, food and grooming",
    "goal": "Add living tanks, small habitats, the regulated adoption pen and groom station, with breakage, spill and power loss."
  },
  {
    "title": "Serve customers at jewellers and opticians",
    "goal": "Add clerk presentations from locked cases, new frame boards and fitting tables, and adopt both existing optical rooms without moving them."
  },
  {
    "title": "Give the remaining seven trades their own rooms",
    "goal": "Complete florists, gifts, toys, crafts, cosmetics, tea and chocolate, including weighing, seasonal demand and adoption of the Michaels goods."
  },
  {
    "title": "Cover every specialty shop in Waterloo and Kitchener",
    "goal": "Reconcile every record and directory addition, give each branch a valid programme and variant, and prove appearance and cost across the built map."
  }
]
```

## Acceptance checks

### Shared setup

Milestone 1 delivers `node tools/things/specialty-retail-interiors/check.mjs --case N --out DIR`. Use the browser setup of [views.mjs](../../tools/world/findings/spec-retail-shelving-and-displays/views.mjs): Chrome Metal at 960 × 540, scale 1, en-CA, Toronto time, 6 October 2026 at 17:00 UTC, null weather report, Clear, minute (17 − 4) × 60 = 780, seed 421 and fresh storage. Wait for `walk`, `walk.things.ready`, the `ready` body class, a hidden loader and `document.fonts.ready`, then freeze. That script is its own Playwright setup, not the capture harness. For a harness case use `when: "2026-10-06T13:00:00-04:00"` and `seed: 421`: its clock and the game date must agree. Harness cameras have a fixed 56 degree view, so the wider ones below need this check's own camera code.

None of the following exists today. Milestone 1 delivers it, adding a getter to the `walk` object in `src/main.ts`. The loopback control is `walk.specialtyLab` with `reset, shop, stand, hour, supply, clerk, command, hit, restart, snapshot, capturePair, audit`. The game draws only its main scene, so `shop(trade, variant)` adds one temporary group there, with its own room record, barriers, physics and baked light map, hides the crowd, and removes it all on `reset`. It loads contract doubles for unbuilt providers. In the checks, "reload" means `restart`, which calls `walk.things.flush()`, `stop()` and `restart()` and restores from the save; refreshing the page would remove the lab. The shop uses fixture A from shop-layout-generator: 16 × 20 m inside, a 3 m ceiling, the public opening at 8 m across and floor height 0. Put its front left inside corner at the group's origin, on clear ground that milestone 1 chooses and records. Lab coordinates are local to it. Depth d is at −d metres south. Stand the student at (8, 0, −6) metres east, up and south, yaw 0, pitch 0.14, chase distance 4.5. This is the normal view. The independent wide camera is at (1.0, 2.6, −1.0), looks at (11.0, 0.9, −13.0) and has a 70 degree vertical field of view. It never follows the player's aim. `stand(family)` puts the student 0.45 m beyond that fixture's front edge, facing it, and aims at the named target.

Use these existing rooms too. Enter through the first door with `walk.go`, load level 1, await `r.ready`, then place room-local coordinates with `r.world(u, v)` and add the quarter turns q × π/2 to `r.yaw`.

- V, University Vision Centre 39606004: (−1.4, 5.5), q = 0, pitch 0.14. The wide camera is at local (2.6, 2.7, 6.2), looks at (−2.5, 1.0, 0) and has 71 degrees.
- P, Premier Optical 2100330001: (−3.429, 4.15), q = 0, pitch 0.14, facing the rotating stand at (−3.429, 2.913). The wide camera is at (3.2, 2.8, 5.4), looks at (−3.4, 1.1, −1.0) and has 71 degrees.
- C, Waterloo Eye Institute dispensary 133938874, reference WEI: (48.278, 7.589), q = −1, pitch 0.098, facing the fitting mirror at (49.224, 7.589). The position, yaw and pitch are those in `tests/eye-clinic.test.mjs`. The world yaw is 0.43186 − 1.570796 = −1.138936. The wide camera is at (41.5, 2.6, 4.2), looks at (49.2, 1.2, 8.2) and has 71 degrees.
- M, Michaels 225058919: (−12.552, 22.6), q = 0, pitch 0.14, facing the yarn end of the second aisle. The world position is (425.071313, −0.593, 1008.731598) and the yaw is −0.889217. The wide camera is at (−9.0, 3.3, 26.5), looks at (−12.5, 1.0, 17.0) and has 71 degrees.

These poses come from the room builders and were not run. At P the stand's collider ends at z 3.52, 0.63 m from the student. At M the chase camera falls near z 27.1, beside the checkouts, and may be pulled in. The first run must confirm that each pose is unblocked and shows the named object, and record a corrected pose if not.

Capture the normal and wide views at 0 s and after each result. Send the first input at 1 s. Hold other actors still, force extra random draws to 0, give the player empty hands and open the Economy purse account at 50,000 cents. Wait for the named event with a 120 s limit. Any page error fails.

1. Milestone 1 calls `shop('books', 0)`. In the normal view expect a table in front, spines on both sides and a till. The wide view shows at least three book walls and a clear path 1.20 m wide. Expect 0.90 × 210 = 189 books in a full test bay with every spine set to 28 mm. Use sockets at 29 mm pitch and check 30 × 29 = 870 ≤ 878. Expect 21 gaps. In a separate reset, fill one shelf and try a 31st book, which is refused because 31 × 29 = 899. Reset to 189 books. Aim at a named spine, press E, and expect the same ID in hand, 188 left and one new gap after a room reload.
2. Milestone 1 tests failure. Submit an unknown trade and expect a named refusal. Start the game with every unbuilt provider absent and expect the map to load. Ask for island counts at 13, 14, 30 and 320 m² and expect 1, 1, 2 and 22. Give the planner a 1 × 1 m unit and expect the unmet result with no published room. Fail the spine atlas once, retry, then deliver the first result late. Expect one live room, no extra textures and the old room visible throughout. Compute 72 distinct variants for each of the 14 trades.
3. Milestone 2 calls `shop('music', 0)` and stands at a bin forced to 60 sleeves. The normal view shows one full front sleeve and dividers. The wide view shows both rows of bins and the hanging guitars. Tap E on the top edge. Expect contact at 0.12 s, one sleeve in front and 59 behind at 0.32 s, and a 12 degree V. Reset, hold E for 13 s and expect 60 contacts, the last at 11.92 s. Reset, release at 0.10 s and expect no move. Press twice at 0 and 0.20 s and expect contacts at 0.12 and 0.44 s. Take the visible sleeve by its face, reload, and expect 59 sleeves in the same two stacks. Try to add two sleeves and expect the second to be refused.
4. Milestone 2 stands at the upper guitar row. Press E and expect the guitar in hand with a reach near 0.812 m. Left click and expect plucks from 0.08 to 0.15 s. Release early, block the grip with a person and close a glass door between them in separate resets. Expect no pick through the person or glass. A second actor on the same bin gets no leaf offer during the first actor's 0.32 s.
5. Milestone 3 calls `shop('bikes', 0)` with this item's 13.6 kg hybrid in hand through Grips. The normal view shows two bicycle heights. The wide view shows the stand and tool board. Press E at the arm. Expect the lift at 0.45 s, the jaw at 0.80 s and the end at 0.95 s. Turn it and expect 90 degrees at 0.68 s with at least 0.29 m under the lowest wheel. Mount a second on the other arm. Repeat with 54.0 and 54.1 kg, and with 23, 76 and 77 mm tubes. Expect accept, refuse, accept, accept and refuse. Cancel at 0.44 and 0.60 s and expect the bicycle in hand both times. Put a person in the wheel's path and expect the arm to stop without moving the person. Reload and compare the angle and ID.
6. Milestone 3 calls `shop('sports', 0)`. The normal view shows the stick rack and the wide view the ball cage. Take one stick from 24 sockets and one ball. Apply 39 N·s and then 40 N·s to the empty repair stand in separate resets of the bike shop. Expect it to stand and then tip, with equal and opposite impulses in the log.
7. Milestone 4 calls `shop('pets', 0)` with one tank rack. The normal view shows food and tank light. The wide view shows four tanks. Expect 4 × 8 = 32 fish. Stand 0.79 m from the glass for 1.0 s and expect no more than three to approach. At 0.81 m expect none. Break one tank. Expect 8 stranded fish, 135 L released and at most 13.5 m² of water, with the other 24 fish unchanged. Cut power and expect dark lights with picking still possible. Offer the pen a rescue dog aged 7 weeks, then 8 weeks without a certificate, then 8 weeks with one. Expect refuse, refuse, accept.
8. Milestone 5 calls `shop('jewellers', 0)` with one clerk. The normal view shows bright cases and the wide view shows the till line. Press E at the locked case. After arrival expect the tray at 1.40 s and rest at 2.40 s. Take one ring and return it. Expect the tray back after 20 s. Repeat, keep the ring and move to 3.1 m. Expect one `missing` event with the same ring ID and no `Stock.take`. Walk out unpaid and expect one `Stock.take` for that ID. The report names the player with the clerk facing the pad in lit view, and does not with the light map set to 0. Remove the clerk and expect no opening. Call the clerk away during the lift and expect the tray to remain in place.
9. Milestone 5 uses V, P and C. In the normal and wide views at V expect the four lit boards, two cases and two tables unmoved. At C the normal view shows the mirror and the wide view the frame cabinets and fitting tables. Press E four times and expect round frames, blue frames, sunglasses and no glasses, each visible in the mirror. At P press E and expect a quarter turn in 0.664 s with the original two notes and 40 frames. Compare unbound views before and after installation and expect equal pixels. Run the listed tests. Then call `shop('opticians', 0)` and on its `frame-board` expect 60 pegs and 54 frames. Try one on and expect the same pair on the face and in the `fitting-table` mirror, with no cycling offer there. Reload and expect it still worn. Use "Take off glasses" in the aisle and expect the same item ID in hand.
10. Milestone 6 calls `shop` for florists, gifts, toys, crafts, cosmetics, tea and chocolate in turn. Each normal view must show the first specialist fixture and each wide view must show the feature in the last column of the trade table. Expect 72 tins, 240 praline places, 48 card pockets, 24 testers, 28 yarn cubes and 12 flower buckets. Order 100 g from a tin holding 100 g and expect 0 g left. Order 50 g from one holding 49 g and expect refusal before scooping. Send demand 0.24, 0.25, 8 and 8.1 and expect 0.25, 0.25, 8 and 8.
11. Milestone 6 uses M. The normal view shows yarn ends and the wide view the aisle with its sign. Pick one ball of yarn and expect one gap. Require 26 aisle runs, ten sample walls, two islands and unchanged colliders. The west-crafts tests do not count these, so record the counts and collider list before adoption and compare them here. Run those tests too.
12. Milestone 7 runs `audit('Waterloo')` and `audit('Kitchener')` on the committed snapshot. Expect 92 + 122 = 214 input records and one result for each. With only the stated corrections expect 214 − 1 − 3 = 210 candidates, plus listed directory additions. No branch may have two interiors, an unnamed record may have no sign, and Moore Avenue must name lens-mill-store as owner. Every accepted branch needs a valid programme. In the built map repeat the normal and wide views at V, P and M. For the edge case, retire one test tenancy and expect the shop to unload while its history remains.
13. Milestone 7 compares levels. Capture every trade at 20, 21, 96 and 97 projected pixels, then force full detail with the same camera and state. From outside the lab shop also use a camera at (8, 1.6, 8) looking at (8, 1.2, −10) with a 55 degree field. Expect no more than one 8-bit code of difference in any RGBA channel at any pixel. Include moving fish at a fixed clock, a half-turned bicycle, glass and spines.
14. Milestone 7 measures cost. Build a stress view with 12, 40 and 120 families at the three levels, 36 tanks and all moving parts. Read `walk.info()` straight after each `walk.render()`, because Lens.draw resets the counters. Subtract the same scene with this item hidden to get calls and triangles. It gives no bytes and no time per item, so take those from a `performance-budget` recording session, after this item calls `registerCost` and binds its resources. Without a calibrated session its `limits()` throws. Expect at most 1 ms at the 95th percentile, 30 calls, 100,000 triangles and 32 MiB, with the mirror pass reported apart. Expect 30,000 + 32,000 + 30,000 + 7,040 + 960 = 100,000 triangles as the ceiling. At V, P and M require the whole frame to stay within 20 ms, 1,500 calls and 5,000,000 triangles. Load and unload every trade ten times and expect no growth in textures, bodies or listeners.

## Out of scope

- Shop outlines, aisles and queues belong to shop-layout-generator. Shared shelving, cases, locks and gates belong to retail-shelving-and-displays. Packing, picking and price tags belong to shop-merchandise-generator.
- Tills and payment belong to checkout-counters-and-tills, and customer flow to shop-service-flow. Window dressing belongs to shop-window-displays, signs to business-signage-family and stockrooms to back-of-house-rooms.
- Bicycle models belong to bicycle-family, theft to bike-locks-and-theft and repair work to job-bike-mechanic. Album audio belongs to hobby-vinyl-collecting. Book text and home media belong to books-media-and-paper.
- Eye examination and veterinary rooms belong to clinic-and-dental-office-interiors. Live pets belong to player-pet-ownership and cats.
- Department store counters, used goods and pawn shops, stationery, video games, party goods, supplements, cannabis and clothing belong to their own shop items or to the generic retail programme. Popeye's Supplements keeps its present room.
- Mall corridors and common areas belong to conestoga-mall and fairview-park-mall, and the fabric outlet's building to lens-mill-store. The robbery plan belongs to heist-jewellery-store.
