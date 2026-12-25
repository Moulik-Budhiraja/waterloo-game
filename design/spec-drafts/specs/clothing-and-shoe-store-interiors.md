# Clothing and shoe store interiors

## Summary

Every clothing and shoe shop in Waterloo and Kitchener gets a sales floor you can shop. You take a jacket off a rack, carry it into a fitting room, pull the curtain, put it on and see yourself in the mirror. You can walk out wearing it, paid for or not. Shoe shops have a wall of single samples, a bench with angled mirrors and a clerk who fetches your size from the back.

This item owns the store programmes, fitting rooms, curtains, mirrors, folded tables, shoe walls, shoe benches, tag rules and the try-on and buy-and-wear flow. It arranges the racks, mannequins and gates that retail-shelving-and-displays supplies. The first rooms are Zacks and Vivian Lee Boutique at Westmount Place, the only clothing shops in the current extract.

## References

All pages were read on 24 December 2026. I timed no footage and viewed no game frame for this spec.

**The two cities**

- [OpenStreetMap](https://www.openstreetmap.org/) through the [Overpass API](https://overpass-api.de/), data stamped 2026-12-24T10:49:24Z, within the municipal areas of Waterloo and Kitchener. The raw rows are 117 `shop=clothes` and 28 `shop=shoes`. By site, Conestoga has 32 and 5, Fairview Park 27 and 9, The Boardwalk 7 and 2 and Sunrise 7 and 2. Treat each row's name, point and trade as a lead until tenancy confirms it.
- [Conestoga's own directory](https://conestogamall.com/stores/), undated. A summarised reading listed 25 clothing shops, and shoe shops including Aldo, Browns and Foot Locker. It did not list Pink, Justice or Sirens, which OpenStreetMap still maps there, so a map row can be a closed shop.
- [Zacks at Westmount Place](https://www.shopping-canada.com/stores-brands/zacks/ontario/waterloo) and [Vivian Lee Clothing](https://www.shopping-canada.com/shopping-malls-centers/ontario/waterloo/westmount-place/vivian-lee-clothing), both undated, give the same Unit 230, so one is wrong. Take the names and trade, and print no unit number.
- I found no dated interior photograph of either Westmount shop, so record their fitting rooms, mannequins and gate with confidence "inferred".

**Dimensions**

- [Ontario Building Code section 3.8](https://www.buildcodes.ca/part-3/3-8-barrier-free-design/), 2024 edition. A summarised reading gave a 1,100 mm path, an 850 mm clear doorway and controls 900–1,100 mm high. It found no rule for shop fitting rooms.
- [2010 ADA Standards 803](https://www.corada.com/documents/2010ADAStandards/803), American law used here as a guide, asks for a 1,525 mm turning circle, a bench, reachable coat hooks and a shelf 1,015–1,220 mm high. Section 222 asks for at least 5 percent of rooms and never fewer than one.
- [Fitting room setup guide](https://smartbuy.alibaba.com/buyingguides/fitting-room-clothing-store), undated, suggests about 900 × 1,200 mm clear per cubicle and one room for each 46.5–65.0 m² (500–700 square feet) of sales floor.
- [Shoe bench with mirrors](https://www.specialtystoreservices.com/product/White-Modern-Shoe-Try-on-Bench-with-Mirrors), undated. The bench is 914 × 457 × 533 mm with two 406 × 457 mm side mirrors. Take the size, chrome legs and padded top.
- [Shoe display guide](https://topwaysdisplay.com/shoe-display-racks-for-retail-store-types-specifications-load-standards/), 31 August 2026. Single-shoe shelves are 250–350 mm deep and tilted 10–15 degrees. Leave about 900 mm to walk.
- [Sensormatic SuperTag](https://www.sensortags.com/products/super-tags), undated. The hard tag is about 95 × 29 mm, held by a pin, and a remover takes it off. Take the tapered grey housing with a round recess, and use no maker's name.

**Games**

- [Clothing in GTA V](https://www.grandtheftwiki.com/Clothing_in_GTA_V), undated. The player tries clothes on by approaching the racks and shelves that hold them. Borrow that link, and make each garment a real object.
- Animation timing comes from footage counted in [clothing-layer-system](clothing-layer-system.md), which I have not recounted. Its cap change took 0.35 s to contact and 0.70 s in all. Its pickup reached at 0.19 s and transferred at 0.58 s.

**The current game**

- [shops-west.ts](../../src/shops-west.ts) builds both rooms in `clothes()`. `rack()` puts floor(width / 0.153) garments on each rod. Zacks has 8 × floor(2.513 / 0.153) + 6 × floor(3.379 / 0.153) = 8 × 16 + 6 × 22 = 260 hanging garments. Vivian Lee has 8 × 16 = 128, plus 4 × 6 = 24 folded blocks. Neither shop has a fitting room, mirror, mannequin, gate or product action.
- [optical-frames.ts](../../src/optical-frames.ts) already has a working 832 × 624 `Reflector` fitting mirror, which shows the player's model for its own pass because close views hide it. [eng-hoodie.ts](../../src/eng-hoodie.ts) only recolours the orange hoodie purple for the session. Both stay.

## Player experience

You walk into Zacks past a pair of white gate posts. Coats hang along the left wall and a mannequin near the window wears one of them. You stop at a rack and the prompt says **E Pick up jacket, $89.99**. You press E and the jacket comes off its hanger, leaving a gap on the rod.

You keep walking with it. At the back right is a row of four cubicles with plum curtains. Two are open. Tilt the camera down near the floor and a pair of shoes shows under a closed one. You step in, press E, and the curtain runs along its rail behind you. The view swings round so you face yourself. You turn the wheel to the jacket, press E and you are wearing it, tag and all. You drag to see the side. You push forward and are straight back in the ordinary camera, stepping out through the curtain.

At the till the clerk scans the tag on your sleeve, pops it off and charges you $101.69. You leave in the jacket with your old one in a bag. If you had walked out between the posts instead, they would have known.

At a shoe shop one shoe of each style sits on the wall. You ask for a nine. The clerk goes to the back while you look around, then meets you at the bench with a box.

**The good version.** Each garment is one object from rod to body to receipt. Rooms differ by shop. You can leave any step by walking away. On a busy Saturday a resident waits outside the row with two dresses over an arm.

**The bad version.** Clothes are a menu that opens at a counter. The rack stays full after you buy. A fade hides the change. The curtain locks you in, or the camera fills with plywood. Every shop has the same six racks.

## Behaviour and numbers

Values without a named source are chosen. Sizes are millimetres or metres, masses grams and money integer cents. Times are seconds of unpaused play.

### Store programmes

A programme is the list of fixtures a shop asks shop-layout-generator to place. Tenancy supplies the trade and unit. A is the floor inside the shop's inner walls in square metres, including the till side and excluding any separate stockroom.

| Programme | Used by | Main fixtures |
|---|---|---|
| boutique | clothing under 100 m² | wall rods, one folded table, 2 four-ways |
| fashion | clothing from 100 to under 600 m² | wall rods, four-ways, folded tables, feature wall |
| large | clothing of 600 m² or more | rounders by size, long rods, folded tables, several tills |
| tailored | suits, bridal and formal | wall rods, one dais with three mirrors, seats for companions |
| small goods | hats, socks and similar | slatwall and counter mirrors, no cubicles |
| shoe service | shoe shops under 400 m² | sample wall, benches, stockroom boxes |
| shoe self-serve | shoe shops of 400 m² or more | samples above boxed pairs in aisles, benches |

The area limits are chosen, and dated evidence for a branch overrides them. Lingerie, children's, maternity, workwear and plus-size shops use the programme for their area with their own stock and mannequin sizes.

**Cubicles.** n = clamp(ceil(A / 65), 1, 12). The 65 m² comes from the sparse end of the trade range, which leaves more floor for stock. The cap of 12 is chosen to keep one row readable and its cost bounded. That gives 1 at 20 and 65 m², 2 at 65.1 and at Vivian Lee's 77.2, 4 at Zacks's 209.9, and 12 from 780 to 2,500. Small goods shops have none. At least max(1, ceil(0.05 × n)) cubicles are accessible, which is one for every n from 1 to 12.

**Mannequins** number clamp(ceil(A / 70), 1, 12), chosen for about one per bay of view. That gives 1 at 20 m², 2 at 77.2, 3 at 209.9 and 12 at 2,500. shop-window-displays owns mannequins inside the window. Report any that do not fit.

**Folded tables** number clamp(floor(A / 60), 1, 10) for clothing, giving 1 at 20 m², 3 at 209.9 and 10 at 2,500. Existing authored rooms keep their own count.

**Gates** go at every public exit of a clothing or shoe shop with A of 150 m² or more, and at a smaller one only when evidence shows them. The limit is chosen because a small boutique watches its own door. Zacks qualifies and Vivian Lee does not.

### Fitting room

- A standard cubicle is 1.00 m wide and 1.20 m deep inside, 100 mm wider than the trade guide so a body of 0.35 m radius can turn. The player's capsule is 0.29 m, and 0.35 m is a chosen margin for every route. An accessible one is 1.80 × 1.80 m, which contains the 1.525 m turning circle even with 0.10 m taken by a folded seat: 1.80 − 0.10 = 1.70.
- Partitions are 100 mm thick and 2.20 m high, matching the layout generator's partition grid. They start at the floor. The top is open, so ceiling lights and sound reach inside.
- Row length is 1.80 + 1.00 × (n − 1) + 0.10 × (n + 1). For n of 1, 2, 4 and 12 that is 2.00, 3.10, 5.30 and 14.10 m. When one wall cannot hold the row, split it into two facing rows with 1.50 m between curtains.
- Keep 1.20 m clear in front of every curtain, the layout generator's main route.
- The mirror is 450 × 1,650 mm with its lower edge 250 mm above the floor, on the back wall facing the curtain. In a standard cubicle its centre is 80 mm off the middle, away from the seat, because a centred mirror would overlap the 350 mm seat by 75 mm. It shows feet and head for someone from 1.2 to 2.0 m tall.
- Three hooks sit at 1,100, 1,500 and 1,650 mm. The lowest is reachable from a chair. Each holds two garments, so 3 × 2 = 6.
- A standard cubicle has a triangular corner seat, 350 mm on each short side and 450 mm high, in a rear corner. Its front edge passes 0.530 m from the cubicle centre, so a 0.35 m body clears it by 0.18 m.
- An accessible cubicle has a fold-down bench 900 × 450 mm at 480 mm, folded by default, with one grab rail at 850 mm. Its shelf is 1,100 mm high, inside the ADA range.
- A sign on the wall by the row reads "6 items at a time".
- Outside the row is one common mirror, 700 × 1,900 mm. In both Westmount shops it is 500 mm wide, to fit the 0.60 m face where the accessible cubicle steps out past its neighbour.

### Curtain

The opening is 900 mm. The curtain is 1,350 mm of flat cloth, 1.5 times the opening so it still folds when closed. It hangs from 12 rings on a 27 mm rail at 2.10 m and ends 300 mm above the floor, chosen so shoes show from a low camera. A standing eye at 1.58 m, 1.0 m outside, cannot see a shoe 0.45 m inside, because its line meets the curtain at 0.10 + 1.48 × 0.45 / 1.45 = 0.56 m. Cloth mass is 1,350 g.

One timeline covers opening and closing, for the player and residents:

| Time, s | Event |
|---|---|
| 0 | E pressed. Curtain edge and nearest free hand reserved. |
| 0.12 | Hand contact. Before this, walking away or Escape cancels with no movement. |
| 0.12–0.57 | Rings travel 0.80 m, averaging 0.80 / 0.45 = 1.78 m/s. Ease in and out. |
| 0.57 | Open or closed is final. Hand released. |
| 0.70 | Arm back to rest. |

These times are chosen to feel as quick as the counted 0.70 s cap change. E is a tap, so key repeat is ignored and holding or releasing it changes nothing. Register the offer with interaction-arbitration. After contact, walking away leaves the curtain at the fraction it has reached. A second E while it moves reverses it from there at the same speed. Only one press is kept. If the hand cannot reach within 0.65 m, the attempt is a miss, nothing moves and the arm recovers in 0.13 s.

A curtain never stops a body. A walker pushes through at full speed and the cloth parts round a 0.35 m circle, then falls back over 0.60 s. Both bodies keep their velocity. A closed curtain blocks sight and the camera between 0.30 and 2.10 m. Perception reads the room's `sight` collection, so add the cloth there when it closes and remove it when it opens. A curtain part way blocks only the width it covers. A closed one muffles sound by 3 dB, slight because the top is open. A punch goes through and billows the cloth by up to 0.25 m. A ragdoll, thrown object or drag that puts more than 15 N·s on one ring pulls that ring off. With 6 or more of 12 rings gone the curtain drops and lies on the floor until a clerk repairs it.

### Picking up and carrying

- Aim at a garment and press E. Merchandise and `Stock.pick` do the work, with their reach rules. The unit keeps the shop's title.
- One garment goes in a hand. A mesh shopping bag from the stand by the entrance holds 6 garments or one shoe box. It is a real container on the existing bag grip.
- When the bag is full a seventh garment stays in the hand. If both hands are busy the offer says so and nothing moves.
- Leaving a garment on any rod, table or hook in the shop returns it without penalty.

### Trying on

There are two ways, and they never mix.

1. **Wear it.** The picked unit itself goes on the body through Clothing's `prepareChange` and `commitChange`. It still belongs to the shop. It can be sold, returned, damaged or stolen.
2. **See another.** Inside the fitting view only, `previewOutfit` can show a size or colour that is not in your hands. It is a picture and ends when the view closes.

Where each part may be worn:

| Part | Place |
|---|---|
| jackets, coats, hats, bags, scarves, gloves | within 1.5 m of any mirror, or in a cubicle |
| tops, trousers, dresses, underlayers | in a cubicle with the curtain closed |
| shoes | seated at a bench, or in a cubicle |

Displaced clothes need somewhere to go before the change commits. Use the cubicle hooks first, then the shopping bag, then a free hand. With no room, the card says "No space for your jacket" and nothing changes. Your own clothes stay yours on the hook.

Clothing commits a direct change in one sample at confirmation, with no fade, spin or wait. It swaps one complete outfit for another, and this item refuses any change that would leave the top or legs bare, so an opened curtain never shows an undressed person. A garment that does not fit is refused with "Too small" or "Too large" when Clothing gives that reason, and with "Doesn't fit" until it does.

### Fitting view

Closing the curtain while inside offers **E Look in mirror**. The view then faces you from behind the mirror plane.

- The lens sits 1.95 m from the body axis at 1.02 m height with a chosen 56 degree vertical field. That covers 2 × 1.95 × tan(28°) = 2.074 m, from −0.017 to 2.057 m at the body, so a person of 2.0 m fits. The game's own indoor field is 68 to 75 degrees and returns afterwards.
- The lens is 1.95 − 0.60 = 1.35 m behind the mirror in a standard cubicle and 1.95 − 0.90 = 1.05 m in an accessible one. The room is one merged mesh, so the wall cannot be hidden alone. Set the near clipping distance 0.05 m past the mirror, at 1.40 or 1.10 m, which removes the wall and leaves the body, whose front is at about 1.60 m. A plain panel drawn only in this view, 0.01 m beyond the clip, with an opening as wide as the cubicle, hides the neighbours.
- The move takes 0.20 s, the camera owner's normal blend.
- The wheel or a tap on a card picks an item. Drag turns the body through ±180 degrees at 0.004 rad per pixel, the current camera rate. E confirms. Escape leaves.
- Any movement input above 0.075 ends the view and the player walks in that same step. Worn items stay worn.

The camera inside a cubicle without the fitting view follows [camera-collision-indoors](camera-collision-indoors.md). Until that is installed, partitions shorten the boom as walls do now.

### Mirrors

One mirror reflects at a time for each player view, chosen as the nearest within 4.0 m whose face is on screen. Its target is 512 × 1,024. All others show a flat grey-silver surface with the room's ambient colour. Changing over takes one frame, with a 0.30 m margin against flicker. While the fitting view is open no mirror renders. The mirror pass shows the player's model even when the close camera hides it, as `optical-frames.ts` does.

### Hard tags

- Tag every clothing line priced at 4,000 cents or more and every pair of shoes. The limit is chosen so a tag protects goods worth its handling. At the prices in the stock spec, jeans at 5,999, a sweater at 4,499 and a jacket at 8,999 carry tags and a tee at 1,999 does not.
- A tag is 95 × 29 × 19 mm and 10 g. It hangs from the left cuff, the back waistband or the left shoe's heel. Its mass counts in the unit's weight while attached.
- Tag state belongs to the unit: `attached`, `removed` or `broken`. Only a paid line at a till with a remover sets `removed`.
- Pulling a tag off by hand takes damage work through Clothing at the pin. It tears a 20 mm hole in the cloth and leaves the tag `broken`. The garment stays unpaid.
- Shops without gates use tags too only when evidence shows it.

### Buying and wearing it out

The [checkout](checkout-counters-and-tills.md) owns scanning, tender and receipt. This item supplies a scan point on each worn or carried unit and the remover step, which that spec lacks.

1. The clerk or scanner reads the unit's tag. Contact is at 0.07 s and recovery at 0.21 s, the checkout's numbers.
2. Payment is taken. Cash becomes final at 0.67 s and a card on the till's `paid` event.
3. In that same sale, title moves from shop to player through `Stock.checkout`. Ownership is final here.
4. The remover touches each hard tag for 0.40 s, chosen as a short press. The tag comes off at 0.25 s. The player may walk away during this and keeps ownership.
5. Worn goods stay on. Carried goods go in a paper bag.

One jacket costs 8,999 + 13 percent tax. 8,999 × 0.13 = 1,169.87, rounded to 1,170, so the total is 10,169 cents. A jacket and jeans are 14,998 + round(1,949.74) = 16,948 cents. Those are card totals. Economy rounds cash to 5 cents, giving 10,170 and 16,950. Its price list has no clothing yet and no reduced rate for children's clothes, so charge 13 percent until it does.

If the player leaves between steps 3 and 4 a paid garment still has its tag. The gate sees a tag, checks the sale and reports `paidTagged`, which is not theft. Any till in that branch removes it free.

### Leaving without paying

Wearing or carrying unpaid goods inside the shop is allowed. At the gate, RetailDisplays emits one `crossing` for each strict inside-to-outside sweep, with carrier, units and tag state. This item adds the worn units and nested bags to that sweep. Tags in state `attached` are detected. A `broken` or absent tag is not. The posts stand 1.83 m inside the door, so a carrier can walk round them. That gives no `crossing` and no detection, but the next rule still applies.

The threshold is the plane of the shop door. An unpaid unit becomes taken when its carrier's whole body is outside it by 0.50 m. At exactly 0.50 it still belongs to the visit. At 0.501 call `Stock.take` once. Skip any unit already marked taken, because each further `take` commit adds another theft mark. This applies with or without a gate. Beeping and pursuit belong to other items. Without them the unit is marked stolen and there is no sound.

### Shoes

- A sample is one left shoe. It is a display unit marked `single`, cannot be sold and is worth 0. Pairs for sale are boxed units in the stockroom or, in self-serve shops, under the samples. A box is 330 × 190 × 120 mm.
- The wall uses 900 mm slatwall bays with rows at 457.2, 762, 1,066.8 and 1,371.6 mm. Trays give 800 × 280 × 240 mm clear and tilt 12 degrees.
- Shoes up to 276 mm long face out, because 276 × cos 12° = 270 mm, the depth left after two 5 mm margins. Four fit across at 200 mm pitch, so 4 × 4 = 16 styles in a bay. At 277 mm and above they stand side-on at two in a row, giving 8.
- Wall bays number clamp(floor(A / 15), 2, 24), giving 2 at 20 m², 5 at 77 and 24 at 400 or more.
- Benches number clamp(ceil(A / 40), 1, 10), giving 1 at 20 m², 2 at 77 and 10 at 400 or more. Each is 914 × 457 × 533 mm with a 406 × 457 mm mirror at both ends, tilted back 25 degrees. One person sits on it. Keep 0.90 m clear in front.
- **Ask for a size.** Aim at a sample and press E, pick a size, and a free clerk accepts. The clerk walks to the stockroom door, spends 6 s inside, chosen to feel like a search, and walks back. For a door 10 m away at a chosen 1.4 m/s that is 10 / 1.4 × 2 + 6 = 20.3 s. The player is free throughout. The clerk brings the box to the bench or to within 1.2 m of the player if they moved.
- If Stock has no unit in that size, the clerk says so on return and offers results from other branches through Stock's `find`, since Merchandise's `findSize` covers one branch. With no clerk the offer reads "No one free" and never queues silently.
- Sit, press E to try the pair. Both feet change in one Clothing transaction. The old pair goes in front of the bench. Stand and walk anywhere in the shop in them. Footstep sound follows the new sole.
- Fetched boxes are held for that customer for 300 s, then returned.

### Residents and clerks

Today each Westmount shop has one resident, the `counter` patron, who stands still. Milestones 4 and 5 add the movement through the installed navigation service: `plan` a route, then `guide` the resident along it. Append any new patron after the counter patron, because a resident's city ID includes its index in `room.patrons`. A clerk without a route counts as not free.

- A fitting visit lasts a triangular draw from 90, 180 and 300 s, mean (90 + 180 + 300) / 3 = 190 s. Four rooms therefore serve 4 × 3,600 / 190 = 75 people an hour. shopping-behaviour decides who tries things on.
- Up to 3 people queue outside the row at 0.45, 1.35 and 2.25 m from its sign. A fourth keeps browsing. A resident gives up after 240 s and hangs the goods on the go-back rail.
- The player's use of a cubicle has no time limit.
- An occupied curtain can be opened by anyone. The resident inside is always dressed, turns, and reacts through their own reaction owner. Children use a cubicle only with their guardian.
- Goods left on hooks move to the go-back rail when a clerk checks, at most 120 s after the cubicle empties. job-retail-clerk or an idle clerk returns each to its own fixture, one unit per reach. Preview each Inventory change just before its commit, because the previous return changed the container's revision and an old one is refused as `stale`.
- A clerk holds personal things left on a hook at the till under the owner's name.

### Westmount rooms

Room coordinates are x to the right and z toward the street, in metres from the building's layout origin. Both floors are at −0.598 m and both ceilings at 3.17 m. Keep the shell, sign, lights, counter, till, plant and every rod not listed.

**Zacks, 1654542145.** The sales floor is 13.678 m wide and runs from z −5.571 to 9.776, so 209.9 m².

- Remove the two right wall racks at z −0.956 and 1.887, leaving 260 − 2 × 16 = 228 garments.
- Put the row of four cubicles there, from z −2.20 to 3.10, with mirrors on the wall face at x 1.2575. The accessible one spans z −2.10 to −0.30 with its curtain at x −0.5425. The three others have centres at z 0.30, 1.40 and 2.50 and curtains at x 0.0575.
- The centre rack beside them ends at x −1.876. The aisle is −0.5425 + 1.876 = 1.33 m at the accessible cubicle and 1.93 m at the others.
- Put gate posts at x −7.536 and −6.176, z 7.95, giving 1,200 mm between them on the door line x −6.856. They stand behind the 1.50 m arrival square, which ends at z 8.276.
- Put three mannequins at x −4.4, −3.4 and −2.4, z 8.3.

**Vivian Lee Boutique, 8034219415.** The sales floor is 5.029 m wide with the same depth, so 77.2 m².

- Remove the right wall rack at z 4.73. That leaves 128 − 16 = 112 hanging garments and the 24 folded pieces.
- Put two cubicles there from z 3.15 to 6.25, between racks that end at 3.1435 and start at 6.3165. The accessible centre is z 4.15 and the standard one 5.65. The nearest curtain is at x 0.6285, leaving 2.24 m to the left racks.
- Move the folded table from x 0.483 to 0.233. The passage on its right grows from 0.656 to 0.906 m. The left aisle becomes 1.39 m.
- Move the left rear rack from z −0.956 to −0.636. Today only 0.647 m separates its corner from the counter's, too little for a 0.70 m wide clerk. The move gives 0.967 m.
- Put one mannequin at x 0.9, z 8.2, and report one unmet. Add no gate.

I tested this arrangement in Node with the game's real barriers, a 0.35 m radius and a 0.05 m grid. Each door connects to every cubicle, the till, the staff side of the counter and the table's right side. With the left rear rack in its old place the Vivian Lee staff side is not reached. The check tool must repeat this on the built rooms.

The common mirrors face the street from the step beside each accessible cubicle: centre x −0.2425, z −0.20 in Zacks and x 0.9285, z 5.15 in Vivian Lee.

## States and edge cases

**Cubicle.** `free`, `entering`, `occupied`, `leaving`, `blocked` and `repair`. One actor owns a cubicle from the curtain closing, or from standing inside for 2.0 s, until their body leaves. Two arrivals are settled by contact time, then by actor ID. The loser gets `occupied`. A guardian and child share one ownership.

**Garment.** On fixture, in hand or bag, on hook, worn unpaid, sold, returned or taken, and never two of these. Every move is one Inventory transaction.

- **Interrupted change.** Before confirmation nothing has moved. After it the whole set has changed. One garment's failure refuses the whole set.
- **Punched, dragged or knocked down in the cubicle.** End the fitting view, keep what was committed and release the curtain hand.
- **Arrested, killed or taken to hospital in unpaid clothes.** Units stay on the body with shop title. The arrest or hospital owner returns them through `Stock.recover`. The player always keeps the clothes they own.
- **Shop closes.** Finish a payment already accepted. Anyone in a cubicle may finish and leave. Unpaid goods left behind return to their fixtures before the next opening.
- **Last unit.** A preview reserves nothing. If a resident buys that size, mark its card "Sold" in the next frame. The price at the scan applies.
- **Power cut.** Gates detect nothing. Curtains, rods and mirrors still work. Tills follow the checkout rules.
- **Broken fixtures.** A smashed mirror loses its reflection and drops shards through breakage-and-debris. A partition past its damage limit falls and its cubicle becomes `blocked`. A tipped bench or rack releases goods through its own owner. repairs restore each part once.
- **Accessible use.** A wheelchair user is offered only the accessible cubicle. Others take it when no standard one is free.
- **Late results.** Each room load has a generation number. A model, preview or stock reply from an older generation is dropped and its handle released.
- **Asset failure.** A `setup` that rejects stops every feature and the map, so catch this item's own load errors inside `setup`, log them and finish. If a cubicle model fails, show plain boxes of the same size and collision, since the racks are already gone. Clothing's own 18 s limit covers garment assets, and its card then reads "Can't show this one".
- **Stop and restart.** Stopping returns the camera, releases hands and cubicles and leaves worn units in Inventory. Restart rebuilds from saved state.
- **Vacant, unconfirmed or closed shops.** Place no fixtures. A shop closed at run time keeps its shell and loses its fixtures while the room is unloaded.

**Saved data.** Per room: moved or broken parts, curtain fraction and lost rings, the go-back list, held shoe boxes and personal items held. Inventory saves garments, hook contents and ownership. Clothing saves the outfit. Never save a view, preview, queue place or hand reservation. A save from before this item loads with everything at its default.

## Interfaces

With ID standing for `clothing-and-shoe-store-interiors`, code and tests go in `src/things/ID/`, Blender scripts and check tools in `tools/things/ID/` and models in `public/assets/things/ID/`. Register through [feature-modules](feature-modules.md) with setup(ctx), ctx.signal, ctx.onCleanup, ctx.saved and ctx.checkpoint.

### Service `ClothingShops`, version 1

- `programme(trade, area, evidence)` returns the fixture list, counts, footprints, working space, privacy and queue sides. It is pure.
- `propose(unit, shell)` fits the programme and returns placements, routes and unmet counts. `bind(plan, providers, signal)` builds it and returns an idempotent release.
- `rooms(branch)` lists cubicles, benches and mirrors with state. `enter(actor, cubicle)`, `leave(token)` and `curtain(cubicle, actor, open)` operate them.
- `tryOn(actor, units, place)` prepares and commits a real wear. `look(actor, cubicle)` opens the fitting view. `preview(actor, family, size, colour)` shows an unheld variant.
- `askSize(actor, style, size)`, `held(actor)` and `goBacks(branch)` serve clerks.
- `wornUnpaid(actor)` returns unpaid worn units for the till and gate. `tagOf(unit)` returns tag state.
- `subscribe(filter, listener)` returns an unsubscribe function. Events are `ready`, `entered`, `curtainContact`, `curtainFinal`, `worn`, `refused`, `sizeAsked`, `sizeBrought`, `sizeMissing`, `tagRemoved`, `tagBroken`, `paidTagged`, `taken`, `returned`, `left` and `released`.
- `audit(city)` returns every eligible branch with its programme, evidence, counts and failures.

An event fires after its change is stored. A purchase while wearing emits, in order, the till's `scanned`, `tendered` and `paid`, then `tagRemoved` for each tag. An unknown ID, trade or event kind throws `RangeError` naming it. A repeated request with the same token returns the first receipt. A listener that throws is logged and skipped. Listeners run inside the change, so they only queue work and do it on the next update.

### What it uses

None of the eight items below is installed in `src/things` today. The feature host refuses to start if `requires` names a missing feature, and `ctx.get` works only for names in `requires`. So add each one there in the change that installs it. Until then use the last column.

| Dependency | Used for | Until it is installed |
|---|---|---|
| shop-layout-generator | `prepare`, `current`, `station`, `validate` | authored Westmount placements only |
| shop-merchandise-generator | `registerFixture` for rods, tables, hooks and shoe trays, then `fronts`, `grip`, `contact` | show existing decorative stock with no offers |
| retail-shelving-and-displays | `propose`, `bind`, `zones`, `crossing` | keep existing rods, omit mannequins and gates |
| checkout-counters-and-tills | `atStation`, `attach`, `begin`, `subscribe` | existing till stays, no garment sale |
| clothing-layer-system | `previewOutfit`, `prepareChange`, `commitChange`, `outfitFor` | cubicles, curtains and mirrors work, try-on is not offered |
| shop-stock-and-assortment | `pick`, `checkout`, `take`, `recover`, `find` | isolated test stock in checks only |
| third-person-camera | `requestView`, 0.20 s release | one hook in `main.ts`, described below |
| furniture-interactions | sitting on benches | `Room.seat` |

Already installed, and safe to require, are navigation, perception, interaction-arbitration, inventory-and-ownership, economy, held-props-and-grips and capture-harness. Do not write a second inventory or wallet to fill a gap. The shopping bag needs its own Inventory definition whose bin holds 6 garments or one shoe box by size, mass, volume and count.

**Camera hook.** `Chase.tick` writes the camera every frame, and runs again after the features update while a car or the player controller is settling. So a feature's `update` cannot hold the fitting view. Add one call after the last `chase.tick` in `main.ts`, where this item sets position, rotation, field and near distance, and restore them on release. `CloseView` cannot do this, because it closes when a wall stands before the lens.

**Requests to other owners.** Clothing should return "Too small" and "Too large" as refusal reasons. Clothing must accept a real unit that still has the shop's title, when it was picked with `Stock.pick`. If it will not, keep the wear inside the fitting place and return the unit to its hook in the same sample the actor leaves. RetailDisplays' `crossing` must accept extra units from `wornUnpaid`.

### Who uses this

- **job-retail-clerk** gets `goBacks`, `askSize`, `held` and cubicle checks.
- **change-clothes** and **wardrobe-and-appearance-screen** get `rooms`, `look` and the preview cards, which that screen later replaces.
- **shoplifting-and-loss-prevention** and **alarm-and-security-hardware** get `wornUnpaid`, `tagOf`, `tagBroken`, `paidTagged` and `taken`.
- **shopping-behaviour** and **customer-demand** get cubicle and bench capacity, queue length and refusals.
- **department-store-interiors**, **second-hand-and-pawn-interiors** and **hobby-thrifting** may request any part from `bind`.
- **conestoga-mall** and **fairview-park-mall** get `programme` and `propose` for each unit.

### Existing code

- In [shops-west.ts](../../src/shops-west.ts) keep `clothes`, `rack` and both tenant entries. A room is merged into one mesh when it loads, which can be before this item's `setup`. So the new arrangement is a static data file that `clothes()` imports. It leaves out the three racks, moves the table and the rear rack, and adds partitions, `r.block` colliders and sight together, before the room is rendered.
- Curtains, mirrors and other moving parts attach through `ctx.rooms.rendered`, and to every room already in `rooms.live` when `setup` runs. Remove them through the room's `cleanup`. The camera's wall test reads only the room's own mesh, so partitions belong in that mesh and a closed curtain needs a small addition to `phys.viewCast`.
- Room light is baked. Rebake `public/assets/lights/1654542145_1.webp` and `8034219415_1.webp` with [lightmaps.mjs](../../tools/lightmaps.mjs), or the old racks leave shadows and perception reads the wrong light in the cubicles.
- Hanging garments and folded blocks are suppressed once, by Merchandise, as its spec states. Rods, uprights, hangers and table stay.
- Keep both doors, `service`, `register`, the `counter` patron, the lights and the Zacks canopy in [shops-portico.ts](../../src/shops-portico.ts). Keep [shops-west-plan.ts](../../src/shops-west-plan.ts) and [shops-westmount.mjs](../../tools/shops-westmount.mjs) unchanged.
- Keep `dressStudent`, `fitting`, `tryFrames` and the optical mirror with their callers in [people.ts](../../src/people.ts), [main.ts](../../src/main.ts) and [eng-novelties.ts](../../src/eng-novelties.ts). Share the `Reflector` approach but not the instance.
- Leave alone the campus shop's own `clothes` in [w-store.ts](../../src/w-store.ts) and the cup `rack` in [foodrow.ts](../../src/foodrow.ts).
- [shops.test.mjs](../../tests/shops.test.mjs) checks that Westmount doors and service points lie inside the boundary, and must still pass. Keep the icon rows in [campus.ts](../../src/things/map-icon-set/campus.ts).
- The room audits for [layout](../../tools/world/findings/spec-shop-layout-generator/audit.mjs) and [displays](../../tools/world/findings/spec-retail-shelving-and-displays/audit.mjs) count rails and folded tables, so their output changes. Leave those dated files alone. No saved key changes.

## Coverage

Cover every confirmed clothing or shoe branch in both cities. Tenancy decides which exist.

| Source | Clothing | Shoes | Total |
|---|---|---|---|
| Wishlist | 111 | 17 | 128 |
| OpenStreetMap, 24 December 2026 | 117 | 28 | 145 |
| Current game extract, 13 December 2026 | 2 | 0 | 2 |

The wishlist does not say how it counted, so the difference of 145 − 128 = 17 is unexplained. Do not force the total to either number, or to the 179 clothing shops in the tenancy wishlist entry.

Build a ledger with one line per candidate: stable branch key, city, source IDs, address, storey, trade, programme, evidence date, confidence and result. Each result is `built`, `other owner`, `closed`, `duplicate` or `unresolved`.

- Start from all 145 rows and add names from each mall directory. Match on unit and tenancy, never on the nearest point.
- Three clothing rows carry a second-hand tag: Plato's Closet, Once Upon a Child and The Clothing Exchange. Leave their interiors to second-hand-and-pawn-interiors. That leaves 114 clothing rows.
- The 14 department store rows and 9 second-hand rows in the same query belong to those items.
- Shops inside Conestoga and Fairview wait for those buildings, but their programmes can be validated first.
- Clothing makers without a public sales floor get no shop.

Two branches of a chain share a programme but not a layout. Vary curtain colour, partition finish and mirror frame by branch from 8 × 5 × 4 = 160 combinations, and never give adjacent units the same one.

## Art direction

The rooms look like shops at the end of a trading day, with a stack pulled about. Use original sign text and no brand logos.

**Materials.** Partitions are painted board with 2 mm rounded edges, a dark 100 mm kick strip and scuffs up to 300 mm. Curtains are heavy woven cotton with a hem, visible top tape and a worn leading edge. Metal is brushed steel or black powder coat. Mirrors have a 6 mm polished edge and a few fingerprints. Shoe trays are clear acrylic. Seat vinyl has seams and two shallow dents.

Use warm white #E2DDCF, graphite #393838 and timber #A25A34 from the display kit. Curtain colours start with plum #5B3348, bottle green #2F4A3D, oatmeal #CFC2A8, navy #27344D, rust #9A4B32, charcoal #3B3B3E, dusty rose #B98A86 and mustard #B38A36.

Build solid parts in Blender. Curtains use 8 driven folds.

**Triangles and draws, per item:**

| Part | Near | Middle | Far |
|---|---|---|---|
| Cubicle with curtain, seat and hooks | 6,000 | 1,500 | 300 |
| Shoe bench | 3,000 | 800 | 200 |
| Shoe bay without shoes | 2,000 | 500 | 100 |
| Folded table without stock | 1,500 | 400 | 100 |

Near applies when one millimetre covers 0.5 pixel or more, and Middle to 0.125. Merchandise, RetailDisplays and Clothing count their own goods, racks and people.

- **Worst clothing room.** 12 cubicles, 4 Near and 8 Middle, are 24,000 + 12,000. Ten tables, 2 Near and 8 Middle, are 3,000 + 3,200. The total is 42,200 triangles. Static parts batch into 4 materials and 12 curtains add one draw each, so 16 draws.
- **Worst shoe room.** 24 bays, 6 Near and 18 Middle, are 12,000 + 9,000. Ten benches, 2 Near and 8 Middle, are 6,000 + 6,400. The total is 33,400 triangles in 4 draws.
- **Active mirror.** Allow 60 draws and 250,000 triangles for the reflected room. These limits are chosen and no mirror pass has been measured, so milestone 1 measures one first. Draw only the current room layer, with people within 6 m and no shadows of its own.
- **Budget in view.** 45,000 triangles and 20 draws, plus the one mirror. Processor time is 0.25 ms at the 95th percentile with 12 cubicles and 10 residents, chosen and not timed, and nothing for unloaded rooms.

**Textures.** One 1,024 square atlas with colour, normal and roughness maps in KTX2, transcoded to BC7 or ASTC 4×4 at one byte per texel. With mipmaps that is 3 × 1,048,576 × 4 / 3 = 4.19 MB, shared by every shop. Three 512 squares for cloth, board and vinyl and four 256 squares for metal, acrylic, tag and sign fill it exactly: 3 × 262,144 + 4 × 65,536 = 1,048,576. The mirror target, half-float colour and depth, is 512 × 1,024 × (8 + 4) = 6.29 MB. The sum is 10.49 MB.

**Sound.** Curtain rings, hangers on a rod, a box lid, tissue paper, the tag remover's click and shoes on carpet and board, with at least 4 takes each, played by their contact events.

**Quality comparison.** Render the bench and cubicle beside the approved `bench` from [art-reference-set](art-reference-set.md), and the dressed player beside its `person`, in the same light and at the same screen size.

## Milestones

```json
[
  {"title":"Westmount shops with fitting rooms, tables and mannequins","goal":"Rearrange Zacks and Vivian Lee with cubicles, working curtains, mirrors, moved racks and table, mannequins and the Zacks gate posts. Deliver the check tool, detail levels and collision, with every route walkable."},
  {"title":"Try clothes on in a fitting room","goal":"Carry picked garments in a hand or shopping bag, hang them, wear the real unit, preview other sizes and colours in the fitting view, and leave at any moment by walking."},
  {"title":"Buy it and wear it out, or walk out without paying","goal":"Scan carried and worn garments, take payment once, remove hard tags, keep the outfit on, and report paid, tagged, broken-tag and unpaid crossings correctly."},
  {"title":"Shoe shops with sample walls, benches and size requests","goal":"Build both shoe programmes with single samples, boxed pairs and mirrored benches. A clerk fetches a size and the player tries on, walks in and buys the pair."},
  {"title":"Residents, clerks, damage and recovery","goal":"Residents queue, use cubicles and give up, clerks return goods, curtains and mirrors break and are repaired, and saves, closures and late results never lose or copy a garment."},
  {"title":"Every clothing and shoe shop in both cities","goal":"Resolve every candidate branch in the ledger, assign evidence-led programmes to all confirmed shops, validate every layout and hold the budgets in the largest rooms."}
]
```

## Acceptance checks

### Shared setup

Milestone 1 delivers `node tools/things/clothing-and-shoe-store-interiors/check.mjs --case N --out DIR`, with DIR outside the source. It runs on Ralph through the installed capture harness as `desktop` at 960 × 540. Each case has `when` `2026-10-06T13:00:00-04:00`, which is 13 × 60 = 780 local minutes, `sky` `Clear`, `seed` 421, and the pose and level of its room. Do not replace `Date.now`, which leaves the game's own clock unset. Time advances only by ticks of 1/60 s.

This item calls `registerCapture`. Its `prepare` reads `fixtures` to set stock, wallet, outfits, residents, curtain states and forced draws, and its `ready` waits for the shop. After a reload, `prepare` makes the same test owners again with the same IDs before the save loads. The harness replaces `performance.now`, so take every processor time in an ordinary session.

Milestones 2 to 5 need items that are not installed today. Where one is still missing, `prepare` supplies a labelled test version with the calls named under Interfaces, and the report marks that check "fixture". Until RetailDisplays is installed, check 1 reports the mannequins and gate posts as pending and counts none.

Unless a check says otherwise the player stands still with empty hands, everyone else is removed, stock is full and the test wallet has 50,000 cents. Seconds count from the first recorded frame. The wide camera is a separate `fixed` harness camera with a 56 degree field, and the tool turns each "toward" point into angles. The player view is the game's own, whose indoor boom is at most 3.35 m and shorter near a wall, as at Entry. Coordinates are metres east, up and south, then yaw and pitch in radians. In Node each position is inside its room and clear of barriers. Nobody has viewed one, so milestone 1 must first confirm each picture.

| Pose | Feet | Yaw, pitch | Wide camera from → toward |
|---|---|---|---|
| Entry, Zacks door | (376.333, −0.598, 884.999) | −0.893796, 0.20 | (380.361, 2.302, 889.403) → (387.489, 0.402, 885.342) |
| Row, Zacks cubicles | (386.799, −0.598, 884.164) | −2.464593, 0.45 | (382.699, 2.152, 887.524) → (387.770, 0.402, 885.373) |
| Till, Zacks | (386.334, −0.598, 879.260) | −0.893796, 0.45 | (381.772, 2.102, 878.390) → (386.794, 0.402, 878.890) |
| Gate, Zacks | (378.188, −0.598, 883.508) | 2.247796, 0.20 | (380.245, 2.002, 886.545) → (376.941, 0.402, 884.510) |
| Boutique, Vivian Lee | (358.603, −0.598, 858.022) | −1.443575, 0.30 | (355.200, 2.002, 858.576) → (360.619, 0.402, 858.454) |
| Bench, shoe fixture | (380.678, −0.598, 877.986) | 0.677000, 0.45 | (378.467, 2.102, 880.662) → (380.737, 0.202, 876.143) |
| Display, Zacks mannequins | wide only | | (381.600, 1.102, 885.199) → (379.028, 0.402, 887.266) |
| Low, first standard curtain | wide only | | (386.392, −0.248, 883.658) → (387.707, −0.348, 885.295) |

The shoe fixture is test-only and is selected before its room loads. It uses the Zacks shell, removes the left wall racks at z −0.956 and 1.887, puts four sample bays there centred at z −1.35, −0.45, 0.45 and 1.35 and one bench at room (−10.30, 0) facing them. Never save it or show it in play.

For every milestone save the player view, the wide view and the edge case as images and look at each one. Compare adjacent detail levels at the switching distance from the same pose. No pixel may differ by more than 1 of 255 in any colour channel.

1. Milestone 1. **Rooms as you see them.** Start at Entry, then Row, then Boutique, and use Display for the mannequins, which the other cameras miss. Zacks shows gate posts, three mannequins and four curtained cubicles, with 228 hanging garments and no rack inside a cubicle. Vivian Lee shows two cubicles, one mannequin, 112 hanging garments, 24 folded pieces and no gate. Count them from placements. In both wide views no partition cuts a light, rack or wall.
2. Milestone 1. **Walkable, wide and narrow.** With a body of 0.35 m radius and the real barriers, path from each shop's door into every cubicle, to the till, behind the counter and to the right of the Vivian Lee table. All connect. Measure 1.33 m in front of the accessible Zacks curtain, 1.93 m at the others, 0.906 m beside the table and 0.967 m at the counter corner, each within 0.01 m. Repeat the counter case with the old rack position. It must fail there, since 0.647 < 0.70.
3. Milestone 1. **Curtain timeline.** From Row, walk to 0.45 m from the first standard curtain, which starts open. Walk back to that mark before each later press. Press E at 1.00. Expect contact at 1.12, half travel near 1.345 and final at 1.57, each within one 60 Hz step of 0.017 s. Press E at 3.00 and walk away at 3.05. The curtain has not moved. Press at 5.00 and walk away at 5.345. It stops part way and stays. Press at 7.00 and again at 7.30. It reverses from where it was. Hold E from 9.00 to 11.00. It moves once.
4. Milestone 1. **Edge case, straight through.** Close the first standard curtain and run into it from the Row pose. Repeat with it open. Speeds match on every tick, and the only stop is the back wall. The cloth parts and settles within 0.60 s. Then put a target 0.45 m inside. From a 1.58 m eye at Row both its 1.0 m point and its shoe at 0.10 m are blocked. From the Low camera the shoe is clear and the 1.0 m point is blocked.
5. Milestone 1. **Mirror.** Stand inside the first standard cubicle facing its mirror. The reflection shows the player at the matching mirrored position, within 2 pixels of a projected test marker on the head. Walk along the row. One mirror reflects at a time and never alternates on successive frames.
6. Milestone 1. **Cost.** At Row, record `walk.info()` immediately after the player render with this item's meshes hidden, then shown, and with the mirror off, then on. The counts include the nested mirror pass, so subtract to separate them. The 4 Near cubicles add at most 24,000 triangles and 8 draws. The active mirror adds at most 250,000 triangles and 60 draws. Textures owned here total at most 10.49 MB. The 95th percentile of 600 update samples is at most 0.25 ms.

7. Milestone 2. **Try on a jacket.** Start at Row holding one size M jacket with a test body of size M in a tee, jeans and a light jacket. Enter the first standard cubicle, close the curtain and press E for the mirror. At 0.20 s after that press the lens is at (389.027, 0.422, 886.937) and the full figure is in frame. Confirm the jacket. In one sample it is worn, the old jacket is on a hook, and Inventory shows one owner and one place for each. The Low view shows the closed curtain and the player's shoes under it. No neighbouring cubicle or wall shows in the player view.
8. Milestone 2. **Walk away at any time.** Repeat check 7. Push forward 0.05 s after opening the view, again before confirming, and again one step after confirming. Each time the player moves in that same step and the camera is back within 0.20 s. Clothes change only in the third.
9. Milestone 2. **Preview is only a picture.** In the view show the same jacket in L and another colour. No Inventory sequence, stock count or title changes. Sell the last L to a test resident. The card reads "Sold" in the next frame. Leave the view. The player is wearing the real M.
10. Milestone 2. **Edge case, no room.** Fill all three hooks with 6 garments, the shopping bag with 6 and both hands. Ask to wear a seventh garment over an occupied slot. It is refused with the space message and nothing moves. Then ask for a garment too small. It is refused as "Too small", or "Doesn't fit" if Clothing gives no size reason. Empty the hands and stand at the common mirror, feet (386.854, −0.598, 885.031), yaw −0.893796. Try trousers. The offer is absent there, while a coat is offered.
11. Milestone 2. **Cost of trying on.** Run 20 changes in the cubicle with the wide camera recording. This item adds no triangles beyond check 6, and mirror draws are zero while the view is open. After release, garments, textures and listeners return to their starting counts.

12. Milestone 3. **Buy it and keep it on.** At Till wear an unpaid tagged jacket at 8,999 cents, with a staffed till. Pay by test card. The charge is 8,999 + 1,170 = 10,169, leaving 50,000 − 10,169 = 39,831. Events arrive once in the order `scanned`, `tendered`, `paid`, `tagRemoved`. The tag leaves the cuff at 0.25 s of the remover contact. The jacket stays on and the rack still has its gap. Both views show the till and sleeve.
13. Milestone 3. **Two lines and a decline.** Bring a worn jacket and carried jeans. The total is 14,998 + 1,950 = 16,948. Decline the first card. Title, tags and balance are unchanged. Pay with a second card. Both units change title in one sale. Press the pay key twice in quick succession. There is one charge.
14. Milestone 3. **Through the gate.** Start at Gate and walk out through the door four times from fresh states. Wearing the paid, untagged jacket gives a crossing and nothing else. A paid jacket with its tag gives `paidTagged` and no theft. An unpaid tagged jacket gives a detected tag and `taken` once the body is 0.50 m beyond the threshold. An unpaid tee has no tag, so the gate detects nothing and `taken` still fires. A fifth time, walk round the posts in the tagged jacket. There is no `crossing`, and `taken` still fires.
15. Milestone 3. **Edge case, on the line.** The door plane is at room z 9.776 and the capsule radius is 0.29 m. Place the body centre at room x −6.856, z 9.776 + 0.29 + 0.50 = 10.566, which is (375.097, 885.992), then at z 10.567. Only the second is taken. Step back in and out again. The same unit is never taken twice. Tear a tag off by hand inside. The unit has a 20 mm hole, stays unpaid and passes undetected. Cut gate power and repeat with a tagged coat. Nothing is detected.
16. Milestone 3. **Cost.** Repeat check 12 with 6 garments in the bag and compare with the same view before the sale. This item adds no draws or triangles beyond check 6, and its update stays within 0.25 ms at the 95th percentile.

17. Milestone 4. **The wall and the bench.** At Bench, the four bays show 4 × 16 = 64 left shoes, facing out and tilted 12 degrees, with none cutting a tray. The bench shows both angled mirrors. The wide view shows 0.90 m or more clear in front of it. A row of 277 mm samples turns side-on with two to a tray. At 276 mm it faces out with four.
18. Milestone 4. **Ask, try, buy.** Zacks has no stockroom door, so the fixture marks a clear stock point 10.0 m from the sample by path. Ask for a size, with the clerk guided at 1.4 m/s. The clerk returns 20.3 s later, within 0.5 s for turning. Walk about meanwhile without losing the request. Sit, confirm the pair and walk 5 m. Both shoes changed together and footsteps use the new sole. Buy them for 9,999 + 1,300 = 11,299 cents. The sample stays on the wall.
19. Milestone 4. **Edge case, nothing to bring.** Ask for a size with no stock. The clerk makes the trip and says so. Ask with no clerk. The offer reads "No one free". Take a sample shoe through the door. It is recorded as taken, worth 0. Leave a fetched box for 299 s, then 301. It is held at the first and returned at the second.
20. Milestone 4. **Cost.** Build the 24-bay, 10-bench stress room in an isolated scene. This item draws at most 33,400 triangles in 4 calls and stays within 0.25 ms at the 95th percentile. Compare detail levels for the bench and bay.

21. Milestone 5. **A busy row.** At Row put residents in all four cubicles with fixed stays of 90, 180, 300 and 190 s and add 4 more wanting a room. Three queue at 0.45, 1.35 and 2.25 m and the fourth browses. The first leaves at 90 s and the front of the queue enters. In a second run every stay is 300 s, so the three in the queue give up at 240 s and hang their goods on the go-back rail. The wide view shows the queue clear of the main aisle.
22. Milestone 5. **Left behind.** Leave 4 shirts and the player's own cap in a cubicle. Within 120 s a clerk moves the shirts to the rail and the cap to the till. Each shirt goes back to its own fixture and stock counts match the start. Ask for the cap and receive the same unit.
23. Milestone 5. **Edge case, torn and smashed.** Load one ring to 15.0 N·s, then 15.1. Only the second comes off. Remove five rings and the curtain hangs. Remove the sixth and it falls. Break the mirror and it stops reflecting. Open an occupied curtain. The resident is dressed and reacts. Knock the player down in the fitting view. It ends in that step. Repair restores 12 rings and one mirror once.
24. Milestone 5. **Reload and late results.** Save with an unpaid coat worn, a half-open curtain and three shirts on hooks, then reload. All are the same units with the same title and the fitting view is closed. Hold back a cubicle model, leave the room, return and then deliver it. It is dropped. Close the shop while someone is paying. The sale completes once.
25. Milestone 5. **Cost.** Repeat check 21 and take 600 samples from the player view. This item's update stays within 0.25 ms at the 95th percentile. Its own draws stay at or below 20 and its triangles at or below 45,000, plus the one mirror.

26. Milestone 6. **Every shop accounted for.** Run `audit` for Waterloo and Kitchener. The five results add up to the candidate count, starting from 145 dated rows plus directory additions. No key repeats. Every `built` branch has a programme and a connected layout, with at least one cubicle in a clothing shop other than small goods, and bays and benches in a shoe shop. The report lists every `unresolved` line.
27. Milestone 6. **Formulas at their limits.** Evaluate cubicles at 20, 65, 65.1, 209.9, 780 and 2,500 m². Expect 1, 1, 2, 4, 12 and 12. Evaluate the programme at 99.9, 100, 599.9 and 600. Expect boutique, fashion, fashion and large. Shoe bays at 20, 77 and 400 are 2, 5 and 24. A 1.9 m wide unit cannot hold a row, so it reports an unmet cubicle and keeps its route.
28. Milestone 6. **Six different shops.** Visit one built branch of each available programme on foot, starting at its public door at 780 minutes. Save the first player view, a wide view from a clear corner and a view inside a cubicle or at a bench. No two adjacent shops share finishes, and the shoe shop is recognisable without reading a sign.
29. Milestone 6. **Edge case, closed and vacant.** Give one branch a closing date, one a vacant unit and one a duplicate row from an old map. None gets fixtures. Reverse the closure while the player stands inside. The room does not change until it unloads.
30. Milestone 6. **Largest room and whole frame.** In the largest built clothing room, or the 12-cubicle and 10-table stress room if none is that large, this item draws at most 42,200 triangles and 16 draws, plus the mirror. Record the whole frame by the [performance budget](performance-budget.md) method against its laptop limits of 20 ms, 1,500 draws and 5,000,000 triangles. Compare every detail pair, and the cubicle and bench with the approved reference.

## Out of scope

- Garment patterns, fit, layering, tearing and washing: clothing-layer-system.
- Rack, mannequin and gate models: retail-shelving-and-displays.
- Tills and payment: checkout-counters-and-tills. Tax and prices: economy. Stock and deliveries: shop-stock-and-assortment.
- Window displays: shop-window-displays. Signs, fronts and doors: their own items.
- Alarm sound: alarm-and-security-hardware. Guards and pursuit: shoplifting-and-loss-prevention.
- The wardrobe screen and home mirrors: wardrobe-and-appearance-screen.
- Department stores, second-hand shops, the campus store, laundry, mall buildings and refund rules.
- Who shops where: shopping-behaviour. Clerks' wages and shifts: job-retail-clerk.
