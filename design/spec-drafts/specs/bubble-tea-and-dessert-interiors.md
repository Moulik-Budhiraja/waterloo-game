# Bubble tea, ice cream and dessert shops

## Summary

Every bubble tea, ice cream and dessert shop in Waterloo and Kitchener has the working equipment its trade needs. Tea counters have cup sealers, tapioca cookers, tea urns, sugar dispensers and shakers that staff use on each order. Ice cream counters have dipping cabinets with tubs that empty scoop by scoop, and dessert counters have pan wells, a shaved ice machine or a soft serve freezer. Order kiosks and pickup shelves stand where a source confirms them, and new shops have a photo wall. The 18 venues already in the game keep their rooms, seats and order points, and only their placeholder machines are replaced. Shops fill to a level worked out from capacity, day and hour.

## References

All web sources were read as text on 24 December 2026. No footage was watched or timed.

- [OpenStreetMap through Overpass](https://overpass-api.de/api/interpreter), database time 24 December 2026 10:43 UTC. A query of latitude 43.38 to 43.54 and longitude −80.62 to −80.38 for bubble tea, ice cream, frozen yogurt and dessert tags returned 55 places. It gives the coverage list and hours. Credit OpenStreetMap contributors under the ODbL.
- [Bossen EM0011 sealing machine](https://www.webstaurantstore.com/bossen-em0011-95mm-pp-cup-bubble-tea-sealing-machine/535EM0011.html), undated. It gives 14¾ × 17¼ × 24½ in, a 95 mm cup, a 7 1/16 in maximum cup height, 450 cups an hour, 110 V and 66 lb. The [maker's page](https://www.bossenstore.com/products/sealing-machine-for-95mm-pp) adds a film counter.
- [16 litre tapioca pearl cooker](https://www.amazon.com/Commercial-Cooker-Automatic-Tapioca-Non-Stick/dp/B0C7VZYXNR), undated. Secondary, from search text because the page would not load: about 17.7 in square by 12.2 in tall, 1,700 to 2,200 W, 2 to 3 kg of pearls a batch, and 25 minutes boiling then 25 resting.
- [FEST fructose dispenser](https://rongchuan-fest.com/AutomaticFructoseDispenser.html), undated. It gives 360 × 260 × 420 mm, 8 L, 16 keys, 280 W and 9 kg.
- [Omcan 47110 shaking machine](https://www.webstaurantstore.com/drink-shaking-machine-with-double-cup-holders/91547110.html), undated. It gives 14¼ × 11⅞ × 16½ in, two 500 to 700 mL shaker cups, 60 W and 46.3 lb.
- [Maxx Cold MXDC-8 dipping cabinet](https://maxx-cold.com/products/dipping-cabinets-mxdc-8), undated. It shows a curved glass guard, sliding lids, interior lights and a range of −28 to −12 °C.
- [Taylor C712 soft serve freezer](https://freezerplanet.com/blogs/specs/taylor-c712-specs), updated 28 November 2023. It gives 646 × 919 × 1,524 mm and 76 mm of clear space on all sides, with two flavours and a twist.
- [Scoop sizes](https://www.stellarscoops.com/serve/ice-cream-scoop-sizes/), undated. A number 12 disher holds ⅓ cup or 2.67 US fl oz.
- [Bingsu machine listing](https://penghuimachinery.en.made-in-china.com/product/yncrzdNbfoWa/China-Shaved-Ice-Shaver-Machine-High-Quality-Snowflake-Ice-Cream-Maker-Bingsu-Machine.html), undated. Secondary: search text gives 43 × 53 × 72 cm for the largest model.
- [Chatime at 255 King Street North](https://www.yelp.ca/biz/chatime-waterloo-waterloo-3?start=40), listing updated December 2026. Review text returned by search describes ordering kiosks. It is the only local kiosk evidence, and secondary because the page refused a direct read.
- [Four All Ice Cream visit](https://walkforascoop.wordpress.com/2026/09/12/four-all-ice-cream/), 12 September 2026. It describes the shop at 75 King Street South, with only four flavours that day.
- [The Alley listing](https://www.restaurantji.com/on/waterloo/the-alley-/), October 2026 reviews. It gives daily hours of 11:30 to 23:00 and mentions used cups left on tables.
- The rooms already in the game, in `src/`: `city-counter.ts`, `tea.ts`, `sweets.ts`, `city-icon-food.ts`, `city-lester-food.ts`, `city-square-tea.ts`, `city-linden-food.ts`, `city-university-food.ts`, `city-court-south.ts`, `shops-back.ts` and `shops-west-food.ts`, with map data dated 13 December 2026.

No timing is taken from another game.

## Player experience

I walk into Gong Cha on a Thursday evening. Behind the counter I can tell the machines apart: a squat steel pot with steam at its lid, tea urns with taps, a sugar dispenser with a keypad, a shaker with two cups on a wheel and a tall sealing machine with a roll of film.

I press E to order. A worker ladles dark pearls into a clear cup, fills a shaker with tea, sugar and ice, and sets it spinning. The ice rattles. The worker pours the drink over the pearls and slides the cup into the sealer. The press clunks and the cup comes back with a printed film across its rim.

At D Spot I look down through glass into pans of ice cream. The popular flavour has a scooped hollow. At an ice cream parlour the worker opens a lid, leans in, rolls two balls and presses them onto a cone.

At a shop with a kiosk I can order by the door and collect from the shelf with my code. At the photo wall one friend stands on a round floor mark under a neon line while the other holds up a phone.

At 22:00 most seats are taken and both sealers are working. At 11:15 the same shop has nine people in it.

A bad version shows identical grey boxes, cups that appear already sealed, tubs that stay perfectly full or a kiosk in every shop.

## Behaviour and numbers

### Programmes

Each shop has one or more of these. Lengths are along the counter.

- Tea: till, make counter and a tea line of at least 1.275 m.
- Scoop: till and 1 to 3 dipping cabinets, at least 3.222 m.
- Dessert: 1.80 m till, pan wells at 0.994 m each or a pastry case, and optional shaved ice.
- Soft serve: till and 1 freezer behind the counter, on at least 0.798 m of back wall.

For a scoop counter the number of cabinets is the smaller of 3 and floor((run − 1.80) / 1.422). The till takes 1.80 m and each cabinet 1.372 m plus a 0.050 m gap. A run of 3.222 or 4.643 m gives 1, 4.644 m gives 2 and 10 m gives the chosen limit, 3. Under 3.222 m the programme is refused and reported. Compare in whole millimetres.

### Equipment

Sizes are width × height × depth in millimetres.

- Sealer, from Bossen: 375×622×438, 30 kg, 110 V, 400 W (chosen).
- Pearl cooker, from the listings: 450×310×450, 12 kg (chosen), 2,200 W.
- Pearl warmer, chosen to share the cooker's body: 450×310×450, 9 kg, 300 W.
- Tea urn, chosen, 10 L insulated: 300×480×300, 5 kg.
- Sugar dispenser, from FEST: 360×420×260, 9 kg, 280 W.
- Shaker, from Omcan: 362×419×302, 21 kg, 60 W.
- Topping rail, chosen, 2 rows of 4 pans at 176×162: 704×180×324, 11 kg, 150 W.
- Ice bin, chosen, recessed in the counter: 500×300×450, 14 kg.
- Pan well, the existing D Spot cabinet: 994×480×644, 48 kg and 350 W (chosen).
- Shaved ice machine, from the listing: 430×720×530, 55 kg and 900 W (chosen).
- Soft serve freezer, from Taylor: 646×1,524×919, 352 kg, 4,000 W (chosen).

The dipping cabinet is the one defined by [drink-coolers-and-freezers](drink-coolers-and-freezers.md): 1,372 mm wide, 867 mm tall and 537 mm deep, with six tubs and two lids. This item adds only the arrangement, glass, tub contents and portions.

Counter tops in existing rooms keep their height, 0.978 to 0.980 m, or 0.985 m on the back counters that `serving` builds. New counters have a 1.10 m public screen and a 0.90 m work top on the staff side, both chosen.

### Packing the tea line

Place fixtures from the staff's left in this chosen order: sealer, cooker, urn, sugar dispenser, urn, shaker, warmer, urn, sealer, urn, cooker, urn, sealer, urn. Put 50 mm between neighbours. Stop at the first that does not fit. Split the remaining length equally between the ends. The shortest useful line, sealer, cooker and urn, needs 375 + 450 + 300 + 100 = 1,225 mm. With 25 mm at each end that is the 1.275 m minimum. The whole list needs 5.647 m.

`teaMachines` in `city-counter.ts` is called 13 times and draws floor(width / 0.61) grey units each time, 70 in total. Two calls are not tea shops and keep their old units: bb.q chicken in `city-university-food.ts` (4.213 m, 6 units) and the coffee shop in `city-wmrc-hall.ts` (2.58 m, 4 units). Replace the other 11 runs, 60 units, as follows.

- 13 fixtures using 5.297 m: Machi Machi (run 5.516 m).
- 11 using 4.522 m: CoCo (4.710).
- 9 using 3.672 m: Gong Cha (3.995) and O.Hime (3.680).
- 8 using 3.247 m: Bingsu (3.391) and Heytea (3.355).
- 7 using 2.897 m: Tsujiri (3.173), BerryBir (3.151) and Now Tea, right (3.114).
- 6 using 2.397 m: Hooland (2.513).
- 4 using 1.635 m: Now Tea, left (1.932).

The total is 89 fixtures: 16 sealers, 13 cookers, 30 urns, 11 sugar dispensers, 10 shakers and 9 warmers. Without a warmer, pearls come from the cooker. Without a shaker, a hand shaker takes the same time.

### Replacing the old machines safely

A room's fixed geometry is one merged mesh, `room.body`. `food-and-drink-items/batch.ts` already hides parts of it: it records index ranges while the room is built, then gives the visible mesh a copy of the index buffer without them. It finds that mesh by `o.geometry===body`, so a second feature doing the same would fail or undo the first. Gong Cha, O.Hime and Linden Square level 1 have both food displays and old machines.

Milestone 1 therefore delivers a plain helper, `masks.ts`, with `mask(room, owner, ranges)`. It draws without the union of all owners' ranges, refuses a range outside the buffer or overlapping another owner's, and restores `room.body` when the last owner leaves. `assemble` in `batch.ts` uses it too. Both import it directly, so neither feature needs the other in `requires`.

`teaMachines` receives only a `Batch`. Add an optional last argument for the `Room`, pass it from the 11 tea shop calls, and record the range from `m.indices.length` before and after. Physics, sight, room lights and the camera keep reading the original body, so the hidden boxes still block the camera and sight.

### Making a tea

[food-service-orders](food-service-orders.md) plans 60 s of hands time for a tea. It has no runtime yet. This item draws the work as a function of progress p, the fraction of the serving already done, so any speed carries through. The splits below are chosen, and p is the time divided by 60 s.

Today no shop employee moves. The staff are fixed `counter` records in `room.patrons`, drawn by `crowd.ts`. `crowd.guidance` can move such a person but always shows walking. Milestone 2 adds a `poses` map beside it, keyed by the same numeric ID, 200000 + |building ID| × 149 + level × 8192 + index. It holds x, y, z, heading, action and two hand targets, and overrides the fixed record. This item writes it for one `counter` record for each tea line. Removing the entry returns the person to the old place. A posed person stays in `crowd.selected`, so the player can still talk to them. If the crowd limit leaves the worker undrawn, the machines still run.

- 0–4 s: place an empty cup.
- 4–12 s: ladle in one portion of pearls.
- 12–20 s: fill the shaker cup at an urn.
- 20–26 s: press a sugar key, and syrup runs for 2 s.
- 26–32 s: add one scoop of ice.
- 32–44 s: shake at 340 turns a minute, from search text about similar machines.
- 44–50 s: pour into the cup.
- 50–58 s: seal the cup.
- 58–60 s: set it at the pickup point.

Sealing takes 3,600 / 450 = 8 s: 2 s to place the cup, 1 s for the tray to draw in, 2 s for the heated press, 1 s for the tray to return and 2 s to lift the cup out. The film appears at the end of the press and never before, and the film counter rises by one. A roll holds 2,000 films and a worker changes it in 30 s, both chosen.

The cup rim must be 95 mm across, so this item's own cups have a radius of 47.5 mm. The shared `teaCup` has 49 mm and is also used on tables, so do not edit it. Its 157 mm height fits the machine's 179 mm limit.

### Pearls

Values without a named source are chosen.

- One batch uses 2.5 kg of dry pearls, inside the 2 to 3 kg range of the listings, and gives 4.5 kg cooked.
- One portion is 60 g, so a batch gives 4,500 / 60 = 75 portions.
- Cooking takes 50 minutes: 25 boiling with steam and a rolling surface, then 25 resting with the lid on.
- The warmer holds 150 portions, which is 9 kg. A finished batch stays in the cooker until the warmer has space for all 75.
- Start a batch when the portions in the warmer, in finished pots and in cooking pots total 150 or fewer and a cooker is empty. Two workers making one tea a minute each use 2 × 50 = 100 portions during a cook, so 150 is enough. One cooker makes only 60 / 50 × 75 = 90 an hour against 120 used, so a long rush can run it down, as intended.
- The first batch starts 60 minutes before opening, so it is ready 10 minutes before the doors open. Start no batch in the last 60 minutes before closing.
- Throw pearls away 4 hours after cooking ends.
- With no pearls left, publish `pearlsOut` with the time the next batch will finish. [shop-stock-and-assortment](shop-stock-and-assortment.md) decides what may still be sold. It has no runtime, so sales continue as they do today and the drawn cup has no pearls.

The drawn surface height is the portion count divided by the vessel's capacity, multiplied by 170 mm, the inner depth in the listings. At 75 of 150 it is 85 mm.

### Scoops, tubs and pans

A number 12 disher holds 2.67 US fl oz, which is 78.9 mL. Ice cream is taken as 0.55 g/mL, a chosen value for ice cream with air whipped in, so a scoop weighs 43 g. The existing cone is described as two scoops, so it uses 158 mL and 87 g. Draw each scoop as a rounded ball 60 mm wide and 42 mm high with a rough skirt. Its volume is π / 6 × 60 × 60 × 42 = 79,168 mm³, or 79.2 mL.

- A tub is 180 mm across and 260 mm tall, filled to 230 mm. It holds 5,853 mL, which gives 66 scoops after a chosen 10 percent loss. The level drops 230 / 66 = 3.48 mm for each scoop.
- A pan is 258 × 228 mm inside, filled to 90 mm. It holds 5,294 mL, which gives 60 scoops. The level drops 90 / 60 = 1.50 mm for each scoop.

The tub's ice cream weighs 5,853 × 0.55 = 3,219 g, below the cabinet's 6,000 g limit for each tub.

Draw the level as an average surface with hollows. The last six scoops each leave a trough 60 mm wide, placed by the scoop's serial number. A worker flattens the surface at one quarter full. At zero show the empty steel base and a "sold out" card. Replacing a tub from the back room takes a chosen 90 s, and a new tub starts at 66.

On first load each container's stable key sets its level, a chosen uniform draw from 25 to 100 percent.

The D Spot pans are closed boxes inside `room.body`: `dessert` in `sweets.ts` draws a steel top at 1.122 m and a flat block of ice cream to about 1.147 m. Record the ranges of the pan tops and ice cream blocks, mask them, and draw hollow pans in the same places. The old code still runs, because its nine posts use `r.rnd()` and later draws depend on them.

A two-scoop cone also takes 60 s: take a cone until 6 s, open the lid until 8 s, roll the first scoop until 20 s and the second until 32 s, close the lid until 34 s, add a topping and napkin until 54 s and hand it over. The scoop count falls at 20 s and 32 s. The lid's own travel is 400 ms, set by its owner.

The product must be at −12 °C or colder to scoop, the top of the Maxx Cold range. At −11.9 °C scooping is refused and the lid stays shut. The cabinet's normal setting is −23.3 °C.

A shaved ice bowl also takes 60 s: 5 s to take a bowl, 20 s of shaving, 25 s for fruit and syrup and 10 s to hand over. Soft serve pours for 8 s as one coiled ribbon 25 mm thick into a three-turn swirl 75 mm high and 90 g. All of these are chosen.

### Glass over the ice cream

A dipping cabinet's lids hinge 215 mm from its centre on the public side and stand 430 mm tall when open. Put the glass guard 330 mm from the centre, more than 90 mm clear of an open lid. It is 1,372 mm wide, 8 mm thick and runs from 0.90 to 1.30 m above the floor on two steel posts. The customer reads the flavour cards on its lower edge. Six cards of 180 × 52 mm on a 200 mm spacing need 5 × 200 + 180 = 1,180 mm, so they fit.

Pan wells keep their existing glass, 981 × 461 mm, centred 1.201 m above the floor.

Nobody can reach through glass. Handover is beside the till.

### Floor plan for new shops

[shop-layout-generator](shop-layout-generator.md) will plan every new unit. It has no runtime yet, so test shop F uses the fixed positions given under Acceptance checks. Supply these requests to it.

- One 1.80 × 0.75 m till with 1.20 m clear in front and three queue positions at 0.45, 1.35 and 2.25 m from its face.
- One 1.80 × 0.75 m make counter with the topping rail, the ice bin and the pickup point. The rail, the bin and a 0.50 m clear build area need 0.704 + 0.050 + 0.500 + 0.050 + 0.496 = 1.80 m.
- One 3.60 m back run, which packs eight tea fixtures in 3.247 m, or one soft serve freezer with 76 mm clear on each side.
- A 0.90 m staff aisle between the two.
- Seating from [restaurant-seating](restaurant-seating.md) in its dessert room pattern, near the front glass. Ask for washable tops and the 80 mm drink area.
- One photo wall where a 2.40 m clear wall and its floor zone exist after the main route is reserved.

The customer reaches the order point first, and the queue never covers the pickup point. In a small unit drop the photo wall first, then seats, then the second half of the tea line. Never narrow a route.

### Kiosks and pickup shelves

[menu-boards-and-food-displays](menu-boards-and-food-displays.md) owns the kiosk, shelf, boards and pastry case, with their actions and payment. This item supplies the evidence and the places. No kiosk exists today, and until that item has a runtime F shows labelled boxes that take no order.

- Place a kiosk only when a dated source confirms self-ordering at that branch. Only Chatime at 255 King Street North qualifies, for two terminals, since the review text uses the plural.
- Put a kiosk 1.50 m or more inside the door, against a wall, with its front approach clear of the queue. Two kiosks stand 0.90 m apart, centre to centre, so two 0.35 m radius users do not touch.
- Place one pickup shelf in a shop that has a kiosk. Its six slots are within 2.0 m of the make counter's pickup end. The audit labels it inferred.
- Shops without that evidence hand drinks over the counter.

### Photo wall

Each new shop gets one original wall design. The panel is the smaller of 2.40 m and the clear wall width less 0.20 m. Under 1.20 m place none. It is 2.40 m tall and starts 0.15 m above the floor. In a room with a ceiling below 2.65 m the height is the ceiling less 0.25 m.

The six designs are oversized fruit slices, falling pearls, a paper-cut tea field, a melting stripe, a wall of cups and a night view of the local street. Pick one by the shop's stable key modulo 6. Skip a design used by a shop within 100 m and take the next.

The pearls, the stripe and the night view have a neon line in front: 12 mm tubes standing 40 mm off the wall with one of four original phrases, STAY SWEET, ONE MORE SIP, AFTER CLASS or MEET ME HERE. Choose the phrase by the key divided by 6, rounded down, modulo 4. The tube glows at 300 cd/m², chosen to be brighter than a 240 cd/m² menu screen.

A round floor mark 0.30 m across sits 1.00 m from the wall. The photographer stands 1.90 m beyond it. A resident with a companion stops here after 1 in 12 completed visits, a chosen rate. The photographer raises a phone for 6 s, then both leave, or at once if either spot is needed for a blocked route. The player can stand on the mark but gets no new button.

All existing wall art stays, such as the red wall at Gong Cha and the 11.699 m mural at D Spot. At Gong Cha the poses fit beside the red wall at room (1.6, 3.9) and (−0.3, 3.9), with 0.817 m and 1.265 m to the nearest obstacle in the collision data.

### Hours and evening crowds

Every shop is open at all times today, because no code holds shop hours. [business-hours-and-staffing](business-hours-and-staffing.md) will own them. Until it has a runtime, use the OpenStreetMap values below for crowd levels only, and lock no door. They are local minutes from midnight, and a value above 1440 is after midnight.

- D Spot 780–1440, and 780–1560 on Friday and Saturday.
- CoCo 720–1440, Now Tea 660–1410, The Alley 690–1380, Machi Machi 720–1320 and Heytea 660–1260, every day.
- Sweet Dreams 660–1380 from Sunday to Wednesday, and 660–1440 from Thursday to Saturday.
- Yi Fang 720–1260, and 720–1320 on Friday and Saturday.
- Tsujiri 720–1290 from Tuesday to Friday, 780–1260 on Saturday and Sunday, and closed on Monday.
- Dairy Queen, Westmount 600–1500, and 600–1560 on Friday and Saturday.

A shop is open from its first minute and closed at its last. At 23:00 on a Thursday D Spot, CoCo, Now Tea, Sweet Dreams and Dairy Queen are open, and The Alley has just closed. For a venue with no hours here, such as Gong Cha, use a chosen 660–1380 and list it in the audit as assumed.

The capacity C is every chair plus 3 queue places for each till plus 4 waiting places at pickup. Count chairs that already hold a `dining` or `seated` patron as well as the free seats listed under Coverage. The suggested number of guests is round(C × w × d × t), limited to C. A shop outside its hours gives 0.

[ambient-population-density](ambient-population-density.md) will decide who comes, but it has no runtime. Until it does, milestone 5 appends temporary records to `room.patrons` when the room loads, first at free seats and then at queue places, until authored and added guests equal the suggested number. Appending keeps every existing numeric ID. It never removes an authored guest or uses the player's seat, and withdraws the seat action of a chair it fills. It draws people from the case seed and removes them when the room unloads. `crowd.ts` draws at most 43 people on desktop and 26 on a phone, so a larger number is cut to that limit.

- w is 0.35 before 14:00, 0.50 from 14:00, 0.65 from 17:00, 0.90 from 20:00 and 0.80 from 22:00. In the last 30 minutes before closing it is 0.40, whatever the hour.
- d is 0.8 on Monday to Wednesday, 1.0 on Thursday, 1.1 on Friday and Saturday and 0.9 on Sunday.
- t applies to scoop and soft serve shops only. It is the outdoor temperature in °C divided by 25, limited to 0.15 at the bottom and 1.25 at the top. For tea and dessert cafés, including D Spot, t is 1.

All weights are chosen. D Spot has 12 free seats and 8 taken ones, so C = 20 + 3 + 4 = 27. Thursday at 23:00 gives 27 × 0.80 = 21.6, so 22. Friday at 21:00 gives 27 × 0.99 = 26.73, so 27. Monday at 13:30 gives 27 × 0.28 = 7.56, so 8. Now Tea has C = 18 + 3 + 4 = 25. Thursday at 23:00 falls in its last 30 minutes and gives 25 × 0.40 = 10. Gong Cha has C = 20 + 3 + 4 = 27, which gives 9 on Thursday at 11:15 and 22 at 22:00.

### Sound

All levels are chosen, relative to a unity source heard at 1 m. The press clunks once at 0.7 and the tray slides softly twice at 0.3. The shaker rattles ice at 0.6. A boiling cooker bubbles at 0.25 and beeps three times when a batch ends. Freezer hum belongs to its owner. Add no music.

## States and edge cases

**Fixture states.** Each machine is idle, working, waiting for a person, empty, unpowered or broken. If the worker leaves, the machine finishes its cycle and waits. A cup left in the sealer stays there until a worker takes it out, and no second cup can enter.

**Interrupted order.** If the worker leaves, p stops and the cup, shaker or cone stays where it is. Another worker continues from the same p. An order cancelled before pearls are added returns the cup. Later, the drink is thrown away and its portions stay used. A remake uses new ones.

**Power cut.** Cookers, sealers and shakers stop. A cook paused for 10 minutes or less continues, and a longer pause ruins the batch. The 10 minutes is chosen. Workers fit a domed lid by hand in the same 8 s, so paid orders are finished. Neon and case lights go dark. Tubs warm at the rate set by the cabinet's owner. When power returns a sealer heats for a chosen 180 s, with hand lids until then. No outage feature exists yet, so only the capture fixture can cut the power.

**Damage.** A broken sealer, dispenser or shaker shows its broken parts and falls back to hand work. A broken cooker spills its contents once. Broken guard glass falls and the six tubs behind it become empty, and a worker replaces them after the glass is cleared. Repairs belong to the damage and condition owners.

**Contact.** Equipment is solid and fixed. A person who walks into it slides along it. A thrown object bounces off and damages it. A moving sealer tray that meets a hand or object stops within 50 ms, a chosen safe stop, and returns.

**Walls, glass, doors and floors.** A worker uses a machine only from the staff side of the same floor, with a clear line of 0.9 m or less from hand to control. Glass blocks reach but not sight. A closed door blocks both. In Linden Square, CoCo on level 1 and Foodie Fruitie on level 2 share no equipment.

**Opening and closing.** At closing no new order starts. Paid orders are finished. Then workers seal the tubs with their lids, empty the pearl vessels, stop the shaker and wipe the counter. The neon turns off 15 minutes after closing, a chosen time that lets the last guests leave. business-open-close-states owns lights, chairs and doors. Until the hours owners have a runtime, every shop stays open and this routine runs only when a check calls it.

**Reload.** Save the portion counts, absolute batch start times, film counts, tub levels, broken state and the last receipt handled. A batch that would have ended while the game was closed is then ready when it loads. Drop a photo pose and added guests, which are worked out again. Test fixtures are never saved. Give the feature a `version` and an `accepts` check, read old data from `ctx.saved` and return new data from `save()`. An order in progress will be restored by food-service-orders. Until then a sale is complete at the key press, so a reload only drops the worker's display.

**Unloaded rooms.** Change counts only from completed orders and the clock. The result on return must equal staying in the room.

**Loading failure.** Load each room's machines through `Generation`, as `food-and-drink-items/batch.ts` does, and register from `ctx.rooms.rendered`. Add the first attempt to `room.ready` for at most 8 s, that file's limit. If an asset fails, keep the old machines for the whole run, report it and let `Generation` retry. Never show a mixed run. A late result from an earlier attempt is discarded and released. `room.cleanup` removes the masks and models. Catch asset errors inside this item: an error thrown in any feature's `setup` stops every feature and the map, and one thrown in `update` stops this item and those that need it.

**Season and weather.** Snow and rain do not change the interior. An empty parlour on a cold day keeps one worker. Seasonal closures belong to the hours owner.

**Theft and fights.** Taking someone else's cup or cone follows inventory-and-ownership. Fleeing residents drop their pose.

## Interfaces

Put the code in `src/things/bubble-tea-and-dessert-interiors/`, Blender sources, the census and the checks in `tools/things/bubble-tea-and-dessert-interiors/` and exported models in `public/assets/things/bubble-tea-and-dessert-interiors/`. Follow [feature-modules](feature-modules.md) with `thing.ts`, `setup(ctx)`, `ctx.get`, `ctx.signal`, `ctx.saved` and `ctx.onCleanup`.

List in `requires` only features that exist: `material-library`, `game-clock`, `save-state` and `audio-system`. An unknown name stops the whole game at startup with "Missing or cyclic dependency", and `ctx.get` throws for any name not listed. So each planned service has a small adapter file here holding a stand-in. The builder who delivers the service adds its name to `requires` and switches the adapter.

### Provided

`DessertShops` has these calls. Reads return frozen records, or undefined for an unknown key.

- `programme(branch)` returns the programmes, their evidence and any refusal.
- `propose(unit, evidence)` returns fixture sizes, working areas and counts for ShopLayouts.
- `pack(widthMm)` returns the tea line for a run. It has no side effects.
- `bind(plan, providers, signal)` installs fixtures and returns a disposer that is safe to call twice.
- `stations(branch)` returns each make, seal, scoop, shave and pour station, with its staff position, hand contact points, tool and state.
- `vessel(id)` returns the kind, content, portions, capacity, level in millimetres, temperature and revision.
- `use(vessel, portions, receipt)` removes portions once for each receipt. A repeat returns the first result. A request larger than the content changes nothing and returns `empty`.
- `restock(vessel, receipt)` fills a tub, pan or film roll. An unknown vessel, programme or fixture kind throws an error naming it, in this call and in every other call that writes.
- `pose(order, p)` returns the worker's step, prop and contact for a progress from 0 to 1.
- `photoSpot(branch)` returns the subject and photographer positions and their use.
- `busyHint(branch, instant)` returns C, w, d, t and the suggested number.
- `subscribe(filter, listener)` and `audit(city)`.

Events are `ready`, `batchStarted`, `batchReady`, `pearlsOut`, `portionUsed`, `vesselEmpty`, `restocked`, `sealed`, `stationBlocked`, `stationFree` and `removed`. Each has the branch, station or vessel, receipt, instant and revision. Queue events after each change and deliver them in the next `update`, at most a chosen 32 each time, so a slow listener cannot delay a sale. A listener that throws does not stop the others.

### Used, planned but not built

These five have specs and no code in `src/things/`.

- **ShopLayouts**: `prepare`, `current`, `station`, `routeBatch`, `validate` and `on`. It leaves authored rooms as they are, so this item never sends it an existing room. The stand-in is the fixed plan of F.
- **FoodDisplays**: `propose`, `bind`, `atStation`, `face`, `slots`, `points`, `attach` and `subscribe`. The stand-in keeps the existing boards and cases and places no kiosk or shelf on the map.
- **RestaurantSeating**: `catalogue`, `plan`, `attach`, `places`, `surface` and `on`. The stand-in keeps the existing tables.
- **ColdCases**: `propose`, `fit`, `bind`, `at`, `points`, `begin`, `exposure` and `subscribe` for the dipping cabinet and lids. The stand-in is a labelled cabinet of the same size in F only, and no map shop receives it.
- **FoodOrders**: `subscribe` to `started`, `cancelled`, `remade` and `ready`, and its progress for each serving. The stand-in uses today's instant sale: E calls `life.charge`, then `Connections.buy` and `state.purchase`, and `life.begin` starts `collect`. Milestone 2 adds one call after a successful purchase of `tea`, `cone` or `bowl`, giving the branch, order point and a new serial as the receipt. A worker then plays the sequence and uses the portions, without delaying the player's item.

### Used, built today

`ctx.get('material-library').open()` returns the materials handle, `bind(mesh, descriptor, materials)` applies a finish, and `release()` frees the handle. Audio, physics, the game clock and save state give their normal services.

### Who decides

Stock and food-service-orders decide whether a drink can be sold and when it is ready. The machines never refuse a paid order. The hours owner decides opening, the population owner who comes, and RestaurantSeating who sits where. `busyHint` is advice. In an existing room the authored order point wins over any generated station and keeps its interaction priority.

### Hooks for later items

- `job-ice-cream-scooper` gets `stations`, `vessel`, `use`, `restock`, the lid points, the two scoop contacts at p = 20 / 60 and 32 / 60, the queue positions and `busyHint` with its temperature factor. While the player holds the shift, the job calls `use` and the automatic worker does not.
- Shop service flow uses the queue and pickup positions.
- When shop-stock-and-assortment takes over pearl, tub and film quantities, it becomes the only writer and `use` forwards to it.
- Cafés and commercial kitchens may use `pack` and the tea fixtures.

### Existing code

- `teaMachines` in `city-counter.ts` stays as the fallback. The 11 calls also record position and width. Mask a range only after its replacement is ready.
- `assemble` in `food-and-drink-items/batch.ts` uses `masks.ts`. `food.test.mjs` must still pass.
- `crowd.ts` gains `poses`. `guidance`, set by `navigation/thing.ts`, stays and wins if both name one person.
- `serving` in `dining.ts` records the range of each back counter slot. Only the two slots at Hero Tea and Yi Fang are masked.
- The D Spot cabinets in `sweets.ts` gain pan levels and keep their frame, glass and width.
- These stay unchanged: `teaLine`, `toppings`, `teaCup` and `teaTable` in `tea.ts`, the `mithai` case, `pastryCase`, Tsujiri's case, and `kiosk` in `shops-west-food.ts`, which is a counter surround and not a screen.
- Room blocks, seats, labels, `r.counter` points and patrons keep their coordinates and order. The old builders still run, so `Room.rnd` draws do not change.

`city-bistro.ts` imports `teaCup` and `city-wmrc-hall.ts` imports `teaMachines`, and both stay as they are. Keep `serveShop`, `serveHere`, `Life.offer`, `Life.act`, the saved purchase receipts and the prices in `city-state.ts`. Before and after, run these files in `tests/`: `shops`, `shops-art`, `shops-east`, `shops-nuri`, `shops-photos`, `shops-seats`, `shops-turn`, `activities`, `playing`, `occlusion`, `city-retail`, `city-wmrc` and `rooms`, each ending `.test.mjs`, and `play.mjs`. Also run `audit.mjs` in `tools/world/findings/spec-restaurant-seating/` and `spec-menu-boards-and-food-displays/`. No file is deleted or moved, and no saved value changes its key.

## Coverage

### Rooms that exist now

A headless script built the 18 tea and dessert venues, on 19 floors, from the current data. They hold 407 free seats, 111 placed patrons, 78 of them on chairs, and 39 order points. The products are 18 tea, 6 snack, 5 meal, 5 drink, 4 bowl and 1 burger. "Seats" below means free seats.

Each entry gives the building ID and the seats.

- One tea line: Gong Cha (2100330002, 17), BerryBir & Beans (2100280111, 9), Hooland Cafe (2100250005, 19), Heytea (2100250004, 13) and Machi Machi (147349533, 13).
- One tea line with the cake case kept: Tsujiri (2100330003, 24) and O.Hime Bakery (2100330009, 14).
- Two tea lines: Now Tea (2100280106, 17).
- Linden Square (2100203001): a tea line at CoCo on level 1 (38) and one sealer at Foodie Fruitie on level 2 (52). Both halls are shared.
- A tea line and one shaved ice machine: The Bingsu Café (553610433, 24).
- Existing line kept and one sealer added: Sweet Dreams (39606060, 31) and The Alley (626283191, 9).
- A short tea line in place of two ovens: Hero Tea (39606039, 5) and Yi Fang (1654542160, 21).
- One sealer and one urn at the tea point: Souper Hot Pot & Tea (39606011, 12).
- Pan wells with levels: D Spot (39606018, 12).
- One soft serve freezer: Dairy Queen, Westmount (1627741156, 61).
- Sweets case kept and no machine: Indian Sweet Master (2039606069, 16).

Put added pieces on the staff side of the existing counter in the first clear space from the order point outward, in 50 mm steps. A sealer needs 0.375 × 0.438 m. If nothing within 2.0 m is clear, leave the piece out and list it in the audit.

At Hero Tea and Yi Fang `serving` in `dining.ts` fills the back counter with boxes at each end and countertop ovens between, one for each slot of width w / n, where n = floor((w − 0.417) / 0.81). Replace the second and third slots from the left with a tea line.

- Hero Tea: w 4.913 m, n 5, span 2 × 0.983 = 1.965 m, centred at room (−0.851, −0.626).
- Yi Fang: w 7.744 m, n 9, span 2 × 0.860 = 1.721 m, centred at room (−3.079, 1.658).

Each span takes a sealer, cooker, urn and sugar dispenser, 1.635 m. A fifth fixture would need 1.985 m. The counter top is 0.812 m deep and the deepest fixture 0.450 m.

At Dairy Queen the back counter fills the wall from room u −3.58 to 4.67, so stand the freezer past its right end, centred at (5.15, −5.684) and facing the room. It spans u 4.827 to 5.473, 0.156 m from the counter top. Its rear is at −5.684 − 0.4595 = −6.1435, which is 0.077 m from the wall face and meets the maker's 76 mm. The operator stands at (5.15, −4.77), 0.69 m from the nearest obstacle in the collision data. At (5.15, −3.6), where staff pass the front counter, it is 0.42 m. Do not move the back counter, its ovens or the drink point.

### Shops not on the map yet

The query returned 21 bubble tea places and 34 ice cream and dessert places, above the item's minimum of 15 and 27. Eleven of the 55 points match a building and shop in the current map: Yi Fang, CoCo, Now Tea, Heytea, Tsujiri, Gong Cha at 330 Phillip, Sweet Dreams, Machi Machi, The Alley, D Spot and Dairy Queen on Westmount. The other 44 wait for their building and a record from [commercial-unit-tenancy](commercial-unit-tenancy.md), which has no runtime. To find the unit, convert a point with east = (longitude + 80.542) × 80,920 and south = (43.47 − latitude) × 111,110, in metres.

The record called The Bingsu sits at 43.46320, −80.52166 in Uptown, while the game's Bingsu Café is on University Avenue. Keep the room and report the pair as a tenancy question. Hero Tea, Hooland, BerryBir, O.Hime, Souper and Indian Sweet Master are not in the query, and they stay.

Assign programmes to new shops from their tags: bubble tea gives Tea, ice cream gives Scoop, Dairy Queen gives Soft serve, frozen yogurt gives Soft serve with 3 freezers, and dessert gives Dessert. Two tags give both programmes in the order Tea, Dessert, Scoop while the run allows. Cinnabon, Symposium and Che Sai Gon are other kinds of shop first. Offer them one dessert counter at most, through the item that owns their room.

A shop with missing or doubtful facts gets no invented branch. The audit returns one row, with any missing fact, for each of the 55 places plus each existing venue not in the query.

## Art direction

Rooms read as bright and clean but used. Keep each shop's existing colours. New shops take one accent colour from the tenant record, or else a chosen pale #F5EFE4 with #7FA98B green.

Each machine needs its own silhouette from 8 m away: a tall sealer with an overhanging head, film roll and tray mouth, a low rounded square cooker with a domed lid, a cylinder urn with a black tap, a flat-fronted dispenser with a 4 × 4 keypad, a shaker with two clamped cups on a wheel, and a soft serve freezer with three handles and a drip tray.

Build models in Blender through the [asset pipeline](asset-pipeline.md) at true size, with separate tray, press, film roll, cooker lid, urn tap, shaker wheel, pan contents and freezer handles. Use library metals, plastics and glass, in clean, used and worn states for 20, 65 and 15 percent of the fixtures. Show water spots near taps, syrup drips below the dispenser and fingerprints on the tray lip.

Pearls are glossy dark brown #2A1710 spheres 9 mm across in syrup, with individual pearls on the top layer. Ice cream has a matte scooped texture with curls. Neither is a flat coloured disc.

Keypad numbers, film art and flavour cards are printed on the object. Neon phrases are bent tubes with dark joins. Use no real brand's artwork.

Render every model beside the approved stop sign, entry `stop` in [art-reference-set](art-reference-set.md). That item has no runtime, so until then use the yellow campus bench and mark the comparison as pending.

### Budgets

All limits here are chosen and none has been measured. The triangle limits at L0 are sealer 6,000, cooker 3,000, warmer 2,000, urn 1,500, sugar dispenser 2,500, shaker 3,500, topping rail with ice bin 4,000, pan well or six tubs' contents 5,000, shaved ice machine 4,000, soft serve freezer 8,000 and photo wall with neon 5,000. L1 has at most 25 percent and L2 at most 5 percent of the L0 count.

The largest line, Machi Machi, has 3 sealers, 2 cookers, 5 urns, 1 dispenser, 1 shaker and 1 warmer: 18,000 + 6,000 + 7,500 + 2,500 + 3,500 + 2,000 = 39,500 triangles. The visible limit for the family is 120,000 at L0, enough for three such lines. Colour draws are at most 24 and shadow draws at most 6, by joining parts that share a material and level.

Use one shared 1,024 × 1,024 layer for decals and films and six for the wall designs, in KTX2 with ASTC 4×4. One layer with all its mip levels has 87,383 blocks of 16 bytes, 1,398,128 bytes. Seven are 9,786,896 bytes, or 9.79 MB. Load only visible wall designs. Fixtures have no private textures. An 8 × 8 grid of 128-pixel cells holds 16 keypad keys, 12 film prints, 24 flavour names and 8 labels, 60 of 64 cells.

Use a reduced level only at sizes where it cannot be told from L0: from one pose, the same coverage and at most 1 code value of difference in each 8-bit colour channel at every pixel. Until a level passes, draw L0. Steam, pearls and hollows follow the same rule.

## Milestones

```json
[
  {
    "title": "Real machines on the tea counters",
    "goal": "Build the sealer, cooker, warmer, urn, sugar dispenser and shaker, pack them by the length rule and replace the 11 tea shop runs through a shared room mask without moving any order point, seat or collision."
  },
  {
    "title": "A drink that passes through every machine",
    "goal": "Drive the worker, cup, pearls, shaker and seal from order progress, with cooking batches, portion counts, interruptions, power cuts and reload."
  },
  {
    "title": "Tubs, pans and desserts that run down",
    "goal": "Arrange the dipping cabinets with glass and flavour cards, add levels to pans and tubs, install the soft serve and shaved ice machines and expose the scooping hooks for the job."
  },
  {
    "title": "Front of house and the photo wall",
    "goal": "Compose the order point, kiosk, pickup shelf, seating and photo wall in test shop F, with named stand-ins for the three dependencies, evidence rules and resident photo poses."
  },
  {
    "title": "Every shop in both cities, busy at night",
    "goal": "Reconcile the 18 existing venues and all 55 mapped places, supply hours, fill shops to their busy levels and prove cost, streaming and reduced detail across the map."
  }
]
```

## Acceptance checks

### Fixed setup

Milestone 1 delivers `capture.json` in this item's tools folder, holding one case for each pose and time. Run a case on Ralph, the Mac mini, with `node tools/things/capture-harness/run.mjs record FILE --case ID --out DIR`. Each case has `version` 1, `device` desktop, `viewport` [1060, 648], `sky` Clear, `seed` 12345, `level` "1", and `wait` with `game`, `fonts`, `terrain`, `pose` and `bubble-tea-and-dessert-interiors/ready`. The harness sets the date, clock and random numbers from `when` and `seed`.

Milestone 1 also registers `registerCapture('bubble-tea-and-dessert-interiors', …)` with `prepare`, `ready` and `dispose`. Its fixtures set order progress, portions and power, delay or fail a named asset, install F and freeze residents. Later milestones add temperature, evidence, guests and pose pairs. `dessertQA`, on `window` with `?qa` only, offers the same controls and `census` to a headless or manual run. The report names every stand-in used.

The date is Thursday 17 September 2026. D is `2026-09-17T17:03:00-04:00`, minute 1023. N is `2026-09-17T23:00:00-04:00`, minute 1380. The player starts standing with empty hands and $45.

Distances are metres, room positions are (u, v) in `Room.world`, and angles are [yaw, pitch] in radians. Positive pitch looks down. The player camera is the normal chase camera, with an arm of 4.85 m outdoors and at most 3.35 m indoors. Every camera has the harness's fixed 56 degree vertical field. Wide cameras are fixed cameras with world `at` and `angles`.

- **G**, Gong Cha 2100330002. Stand at room (0.9, −0.6), world (264.217, 8.230, −651.435), yaw −0.8217, pitch −0.10. Wide: at [258.670, 10.830, −648.866], angles [−0.9564, 0.1351].
- **T**, Now Tea 2100280106. Stand at room (1.42, −1.55), world (517.902, 13.96, −606.488), yaw −0.754336, pitch −0.10. Wide: at [512.547, 16.560, −605.771], angles [−1.0843, 0.1349].
- **P**, D Spot 39606018. Stand at room (−0.35, 0.4), world (361.922, 8.411, −271.271), yaw −1.1088, pitch 0.35. This puts the camera 2.53 m above the floor, looking down into the pans. Wide: at [364.282, 11.011, −265.073], angles [0.2170, 0.2050].
- **B**, The Bingsu Café 553610433. Stand at room (0, −4.4), world (493.009, 10.713, −280.296), yaw 0.469, pitch −0.05. Wide: at [496.354, 13.313, −273.695], angles [0.4690, 0.1391].
- **Q**, Dairy Queen 1627741156. Stand at room (4.2, −2.3), world (356.439, −0.598, 842.239), yaw −1.1675, pitch −0.05. The front counter hides the freezer's lower part. Wide: at [351.472, 2.002, 842.125], angles [−1.4167, 0.1902].
- **X**, outside D Spot. Pose [365.941, −258.872, 0.462, 0], ground 8.290, with `level` "ground". Wide: at [368.615, 10.776, −253.501], angles [0.462, 0.13].
- **F**, a test shop delivered by milestone 1. It is an isolated 8.0 × 10.0 m room with a 3.2 m ceiling and local coordinates from the back left corner. The fixture picks a clear outdoor site, reports its world origin and removes the room on `dispose`. Add that origin to the positions below when writing the case. The public door is at (4, 10). The back run is centred at (3.0, 0.475), 3.60 m wide and 0.75 m deep. The front counter is centred at (3.0, 2.125), with the till half centred at x = 3.9 and the make half at x = 2.1. The order point is (3.9, 2.95) and the pickup point is (2.1, 2.95). The player stands at (5.4, 6.0), clear of every queue place, facing the back wall with yaw 0 and pitch 0.10. Wide: at (7.4, 2.8, 9.4), angles [0.5551, 0.1913].

In the collision data the nearest obstacles at G, T, P, B, Q and X are 0.92, 0.81, 0.70, 0.84, 1.15 and 2.48 m away, more than the 0.30 m actor radius. Rays from the player and wide cameras at G, T and B reach the machines, and at P the pan tops. No view has been seen in the running game.

### Checks

1. Milestone 1 at G, D, player view and wide. Expect nine fixtures from the staff's left: sealer, cooker, urn, sugar dispenser, urn, shaker, warmer, urn, sealer. They and their gaps fill 3.672 m, so each end has (3.995 − 3.672) / 2 = 0.1615 m clear. None of the six old grey units is visible, and the room's three food displays still show their models. Release this item and then food-and-drink-items, and in a second run the other way round. Expect `room.body` back on the mesh each time. A person who has not seen the shop can point to the sealer, the pearl pot and an urn in the player view. Both order points remain at (1.995, −1.364) and (−2.441, −1.349).

2. Milestone 1 in the headless check runs `pack` on every listed run and on 1,224, 1,225, 5,646, 5,647 and 8,000 mm. Expect the 11 listed counts, with a total of 89. At 1,224 mm expect two fixtures, at 1,225 three, at 5,646 thirteen and at 5,647 and 8,000 fourteen. `propose` refuses a tea line on a run below 1,275 mm. No fixture overlaps another or leaves its run. The bb.q and WMRC rooms keep 6 and 4 old units and have no mask.

3. Milestone 1 at T, D, tests failure. With the fixture, hold the sealer model's download, release the room, enter it again and then complete the first download. Expect the eight old units of both runs until the second load is ready, then 4 + 7 = 11 new fixtures in one frame, and `room.ready` settled within 8 s. Repeat with the download failing. Expect all eight old units, one named failure, working order points and every other feature still running. Compare the lists of seats, order points, blocks and patrons in all 18 venues before and after. Expect no change.

4. Milestone 2 at G, D, player view and wide. The worker is the room's existing `counter` patron, moved through `crowd.poses`. Put 75 portions in the warmer. Set one tea's progress to 0, 0.1, 0.3, 0.4, 0.5, 0.6, 0.8, 0.9 and 1, capturing each. Expect in order an empty cup, ladling, tea filling, syrup, ice, shaking, pouring, the cup in the sealer and the sealed cup at pickup. The film is absent at 50 + 2 + 1 = 53 s and present at 55 s, after the 2 s press. The warmer goes from 75 to 74 and its drawn level from 85.0 to 170 × 74 / 150 = 83.9 mm. Then stand at the order point (1.995, −1.364) and press E once. Expect the sale to complete at once, $45 to become 45 − 5 = $40, and the worker's display to start afterwards. Remove the pose and expect the worker back at (1.88, −2.83).

5. Milestone 2 at F with two workers and constant orders, starting at minute 660 with 150 portions and no batch cooking. F's 3.60 m run packs one cooker, so the fixture adds a second cooker's state for this check. Expect a batch to start at once because 150 is not above the limit. Two workers use 2 portions a minute. At minute 710 the first batch ends with 150 − 100 = 50 left, and 50 + 75 = 125 fit in the warmer. Expect no `pearlsOut` in the first 180 minutes. Repeat with one cooker and an empty warmer at the start. Expect `pearlsOut` at once, naming minute 710.

6. Milestone 2 at G, N, tests interruptions with orders from the fixture. At 40 s of a tea remove the worker for 20 s and return a different one. Expect the shaker to stop at p = 0.667, stay in place and finish the drink after 20 more seconds of work. In a new run cut the power at 51 s. Expect a domed lid by 58 s, no film and the order completed. Pause a cook for exactly 10 minutes and for 10 minutes 1 second. Expect the first to continue and the second to be ruined. Reload during a cook at 20 of 50 minutes and advance the clock by 30. Expect one `batchReady` and 75 portions. Send the same receipt twice and expect one portion used.

7. Milestone 3 at P, D, player view and wide. Expect four wells of six pans, 24 in total, inside the old frames and glass. Set the nearest pan to 60, 30, 6 and 0 scoops. Expect depths of 90, 45, 9 and 0 mm, with a visible hollow at 30 and 6 and bare steel and a card at 0. No ice cream passes through a pan side. The register at (0.756, 1.93), the pastry case at (0.739, 6.599), the 11.699 m mural, the 12 free seats and the order point at (0.039, 1.930) stay as they were.

8. Milestone 3 at F with the front counter replaced by a till and one dipping cabinet in a 3.222 m run. Force a cone. Expect the lid open from 6 to 34 s, tub counts of 66 until 20 s, 65 until 32 s and then 64, a level drop of 2 × 3.48 = 6.97 mm to the nearest 0.01, and two separate balls on the cone. An open lid stays clear of the glass. Set the temperature to −12.0 °C and then −11.9 °C. Expect the first cone to be allowed and the second refused with zero scoops used. Try 3.221 m and 4.644 m runs. Expect a refusal and two cabinets. A player reaching through the glass gets nothing.

9. Milestone 3 at Q and B, D, player view and wide. At Q expect one freezer at (5.15, −5.684), at least 0.076 m from the wall and the back counter, a 0.30 m radius worker able to walk from (5.15, −3.0) to (5.15, −4.77), and a swirl that forms in 8 s. At B expect one shaved ice machine on the back or front counter, not covering any of the four sample bowls or either order point. Force a bowl and expect ice to fall for 20 s. In a separate case fill B's whole counter with test boxes. Expect no machine, a named audit row and a working shop.

10. Milestone 4 at F, D, player view and wide, with test evidence for one kiosk. Expect the kiosk against the right wall at (7.72, 5.0) facing the room, one pickup shelf within 2.0 m of (2.1, 2.95), three queue places at 2.95, 3.85 and 4.75 m on x = 3.9, and a 1.20 m route from the door. A 0.35 m radius person stands at every queue place without covering the pickup point. Remove the evidence. Expect no kiosk and no shelf. The kiosk and shelf are labelled boxes today, and the report names the FoodDisplays, ShopLayouts and RestaurantSeating stand-ins.

11. Milestone 4 at F, D and N, with a 2.40 m photo wall centred at (0, 6.0) and the falling pearls design with STAY SWEET. Its clear wall is set to 2.60 m, so the panel is 2.60 − 0.20 = 2.40 m wide. Look from (4.5, 1.6, 6.0) with angles [1.5708, 0]. For the pair, look from (2.4, 1.6, 8.8) with angles [0.1593, 0.10], so neither person hides the other. Expect readable tubes 40 mm off the wall with a shadow behind them, lit at N and dark without power. Force a pair to pose at (1.0, 6.0) and (2.9, 6.0). Expect 1.90 m between them, a 6 s pose and both spots free after it. Block the main route at 3 s in a second run and expect both to leave at once. Set the clear wall to 1.39 and 1.40 m. Expect no panel and then a 1.20 m panel.

12. Milestone 4 at G, D, and with the player at room (1.6, 3.9). Expect no kiosk, no pickup shelf and no added panel, because there is no evidence for the first two and the red wall already exists. The PICK UP sign stays at 2.517 m. The player can stand on the photo position without touching a table.

13. Milestone 5 headless runs `census` twice, the second time with the input reversed. Expect equal results, 18 venues, 19 floors, 407 free seats, 485 chairs, 111 authored patrons and 39 order points on the current data. Added guests are not counted. Expect 55 mapped places as 21 tea and 34 dessert, of which 11 are bound to existing rooms and 44 are waiting with a reason. When later map data changes these numbers, expect a listed reason for each difference. No place has an invented branch, and exactly one shop, Chatime, has kiosk evidence. Expect `pack` to give four fixtures at 1,965 mm for Hero Tea and at 1,721 mm for Yi Fang, with two ovens hidden in each and no fixture outside its span.

14. Milestone 5 at P, X and T, N, player view and wide. Ask `busyHint` at minute 1380. Expect 22 of 27 for D Spot and 10 of 25 for Now Tea. The Alley is closed at that minute and gives 0. For D Spot on Friday 18 September at 21:00 expect 27, and on Monday 21 September at 13:30 expect 8. At N the shop adds 22 − 8 = 14 guests to its 8 authored ones. Expect 20 seated and 2 standing in the queue, a clear route to the door and guests visible through the front from X. Talk to one added guest and expect it to be in `crowd.selected`. Leave and return, and expect the same 22 and unchanged IDs for the authored people. For a scoop shop with C = 10 on a Thursday at 21:00, set 30 °C and 0 °C. Expect 10 × 0.90 × 1.20 = 10.8, limited to 10, and 10 × 0.90 × 0.15 = 1.35, so 1.

15. Milestone 5 at G, P and X, D and N, compares each reduced level with L0 from the same pose in the player and wide views. Expect equal coverage and at most 1 code value of difference in each colour channel. A test image changed by 2 must fail. Do the same from 32, 87 and 202 m above X, with `at` [365.941, 40.290, −258.872], then heights 95.290 and 210.290, and angles [0, 1.5707], since the harness refuses a pitch above π/2. The roof hides the interior, so no indoor pixel may show.

16. Milestone 5 at T, D and N, measures cost. Draw three warm frames, then time 20 calls of `walk.render()` with a one-pixel readback after each. Take the 19th of the sorted times. Run it on Ralph with the old machines, then the new ones, and record both. Expect the new time to be at most 2 ms higher, a chosen allowance. Read `walk.info()` straight after each render. Its `calls` value joins colour and shadow passes, so expect at most 24 + 6 = 30 more calls. Count triangles from the installed models, because its `triangles` value also joins passes. The two lines at T have 13,000 + 20,000 = 33,000 at L0. At Machi Machi expect at most 39,500. After three cycles of leaving and entering, `geometries` and `textures` in `walk.info()` equal their values after the first cycle.

## Out of scope

- Building shells, storefront signs, window lettering and patios: the building and signage items.
- Menu boards, kiosks, pickup shelves, pastry cases and price cards: menu-boards-and-food-displays. This item places them.
- The dipping cabinet's body, lids and cooling: drink-coolers-and-freezers.
- Tables, chairs and sitting: restaurant-seating. Floor plans: shop-layout-generator.
- Prices, products and stock: economy and shop-stock-and-assortment. Queueing and paying: shop-service-flow. Order timing: food-service-orders.
- Eating, melting and effects: food-and-drink-items.
- Espresso machines, armchairs and bread racks: cafe-and-bakery-interiors. Fryers, grills and dish pits, including Dairy Queen's: commercial-kitchen-equipment.
- The playable shift: job-ice-cream-scooper.
- Hours, staffing and locked doors: business-hours-and-staffing and business-open-close-states. Visitor numbers: ambient-population-density.
- Phone photos taken by the player: the phone camera item.
