# Tents and camping gear

## Summary

This item adds two tents, two sleeping bags, a two-burner stove with its propane cylinder, a cooler, a folding chair and a lantern. Each is a real object with one owner, one place and one condition. A packed tent is carried in the hand, pitched on the ground in visible stages, slept in, and packed again. Wind, rain, fire and propane fumes act on the gear as they would on a real campsite. Residents keep camping kits at home, hold backyard sleepovers in summer and bring the same objects to a campground when its owner invites them. Outdoor stores sell the same records.

## References

All links were opened or searched on 23 December 2026. "Search extract" means that only the search result text was read, because the page was refused or not opened. A builder should confirm those figures on the page.

- [GRCA Laurel Creek](https://www.grandriver.ca/outdoor-recreation/conservation-areas/laurel-creek/): 114 campsites, 76 serviced and 38 unserviced. Camping runs from 1 May to 15 October, with at most 6 people on a site, arrival after 14:00 and departure before 12:00. Take the season, the group size and the site count.
- [Bingemans camping](https://bingemans.com/camping/), search extract: 33 overnight tent sites, a season of 1 May to 31 October. The opened page did not state these numbers. Take only the need for a second campground.
- [Coleman Sundome 4](https://www.coleman.com/camp-sports/tents-by-size/4-person-tents/sundome-4-person-camping-tent/SP_271238.html), search extract: floor 9 × 7 ft, centre height 4 ft 11 in, about 10 lb, packed 23.2 × 6.5 × 6.5 in, about 10 minutes to set up. Take the family dome's size and the residents' setup time.
- [MEC Camper 2](https://www.mec.ca/en/product/6036-766/mec-camper-2-person-tent), search extract: 2.58 kg, floor 2.18 × 1.25 m, peak 1.1 m, two doors, crossed poles with a spreader. Take the small tent's size and shape.
- [How to set up a dome tent](https://campedtoohard.com/how-to-set-up-a-dome-tent/), search extract, with [dome tents in wind](https://campedtoohard.com/are-dome-tents-good-in-wind/), opened: lay out, join poles, raise, clip, peg at 45 degrees, add the fly, then tighten the guy lines. Sustained wind of 40 km/h or gusts of 56 km/h are too much for a three-season dome. Take the order of stages and both limits, which are a hobby site's typical values and not a test result.
- [Coleman Brazos sleeping bag](https://www.campmor.com/products/coleman-brazos-cold-weather-sleeping-bag), search extract: 33 × 75 in, 5.5 lb, for 20 to 40 °F. Take the adult bag.
- [Coleman Classic stove](https://www.coleman.com/grills-stoves/camping-stoves/multi-burner/classic-propane-gas-camping-stove-2-burner/SP_271625.html), search extract: 20,000 BTU/h in total and about one hour from a 16.4 oz cylinder. A [review](https://packhacker.com/travel-gear/coleman/classic-propane-stove/), also a search extract, gives 21.9 × 13.7 × 4.1 in closed and 11.9 lb. Another listing gives about 4 lb 14 oz. Take the review's mass because it includes a closed size.
- [Coleman propane cylinder](https://www.rei.com/product/776517/coleman-all-purpose-propane-gas-cylinder-164-oz-465-g), search extract: 465 g of propane, 3.88 × 8 in.
- [Coleman Chiller 48 qt cooler](https://www.coleman.com/coolers-drinkware/coolers/hard-coolers/chiller-48-quart-cooler/SP_1748945.html), search extract: 25.5 × 14.2 × 15 in outside, 19.75 × 9.5 × 11.375 in inside, 8.1 lb, 31 cans with 24 lb of ice.
- [Broadband mesh quad chair](https://www.rei.com/product/218132/coleman-broadband-mesh-quad-chair), search extract: folded 35 × 5.1 × 4.7 in, seat 18.1 in high, 6 lb 4 oz, 250 lb limit.
- [390 lumen twin lantern](https://www.coleman.com/camp-sports/lighting/lanterns/battery-lanterns/390l-twin-led-lantern/SP_271734.html), search extract: 390 lm for 85 h or 100 lm for 299 h, with reaches of 9.75 m and 5.79 m, 8.25 × 7.38 × 13.9 in, over 5 lb with batteries.
- [Carbon monoxide from canister stoves in a tent](https://doi.org/10.1016/j.wem.2023.06.006), 2023, search extract: over 100 ppm within 2 to 6 minutes for some stoves. Take the rate of the fumes.
- [Camping, The Canadian Encyclopedia](https://www.thecanadianencyclopedia.ca/en/article/camping), search extract: a 1985 Statistics Canada estimate that 26% of households owned camping equipment. It is old, but no newer ownership share was found. Take the average share.
- [Red Dead Redemption 2 camping guide](https://attackofthefanboy.com/guides/red-dead-redemption-2-how-to-camp/), search extract: camp is made from a menu, and a tent shelters the sleeper and lets time pass. Take the tent as a place to rest, not the menu or the instant camp. No footage was watched, so no timing comes from it.

Project sources are [direction](../direction.md), [asset pipeline](asset-pipeline.md), [material library](material-library.md), [inventory](inventory-and-ownership.md), [patio furniture](patio-and-outdoor-furniture.md) for propane, and [Inventory's code](../../src/things/inventory-and-ownership/graph.ts) for hand limits.

## Player experience

The player buys, borrows or finds a packed tent, a stuffed bag the length of a forearm. E picks it up. Standing on clear grass, the player clicks. The character kneels, rolls the floor out flat, threads the poles, lifts the dome, pushes in four pegs, throws the fly over and pulls the guy lines tight. This takes 24 seconds from one click. Walking away at any moment stops the work and leaves the tent exactly as far along as it got. E continues it later.

E on the door unzips it. E again crawls in. The player sits or lies on a sleeping bag, hears rain on the fly and sees the wall move in the wind. A lantern inside makes the whole tent glow, so a dark yard or campground is dotted with soft coloured shapes. Moving crawls out.

The stove clicks and lights with a blue flame. The cooler's lid lifts to show ice and cans. A chair opens with one shake and is ready to sit in. Left alone in a gale, an unpegged tent rolls across the grass. A stove burning inside a closed tent makes the player cough long before it does harm.

No message explains a refusal. The character tests the ground with a foot, tugs a stuck zip or shakes an empty cylinder. The player has no warmth or tiredness meter, and no gear ever slows walking.

## Behaviour and numbers

### Catalogue

Sizes are millimetres and masses are grams, stored as integers. "S" marks a figure from the references. Other figures are chosen so that the object matches its real class and Inventory's hand rules.

| Key | Packed or closed size | Mass | Open size or content | Hands |
|---|---|---:|---|---:|
| `tent-dome-4` | 589 × 165 × 165 S | 4,540 S | Floor 2,743 × 2,134, peak 1,499 S | 1 |
| `tent-ridge-2` | 480 × 160 × 160 | 2,580 S | Floor 2,180 × 1,250, peak 1,100 S | 1 |
| `bag-adult` | 430 × 250 × 250 | 2,495 S | 1,905 × 838 S, 60 thick | 1 |
| `bag-child` | 360 × 200 × 200 | 1,100 | 1,520 × 660, 50 thick | 1 |
| `stove-two-burner` | 556 × 348 × 104 S | 5,398 S | Lid opens to 356 high S | 2 |
| `cylinder-camp` | 203 × 99 × 99 S | 410 empty | 465 g propane S, 875 full | 1 |
| `cooler-48` | 648 × 381 × 361 S | 3,674 S | Inside 502 × 289 × 241 S | 2 |
| `chair-quad` | 889 × 130 × 119 S | 2,835 S | 840 wide × 560 deep × 900 high, seat 460 S | 2 |
| `lantern-led` | 353 × 210 × 187 S | 2,400 S | 390 or 100 lm S | 1 |

Inventory requires two hands above 600 mm or above 5,000 g, and refuses to hold anything above 1,200 mm. The dome tent is under both two-hand limits by 11 mm and 460 g. The chair is over 600 mm. The chair also has the socket `shoulder`, for its sling bag, so a player can walk with it and keep both hands free. That socket holds one unit and the satchel uses it too, so a player wearing a satchel carries the chair in both hands.

A tent definition includes its poles, fly, pegs and guy lines. They are parts of one unit and never separate items.

### Where a tent can go

The tent's centre is placed in front of the feet at 1,000 mm plus half its depth. That is 1,000 + 1,067 = 2,067 mm for the dome and 1,000 + 625 = 1,625 mm for the two-person tent. The door faces the player.

The site passes when all of these are true:

- The clear rectangle, which is the floor plus 600 mm on every side for lines, holds no solid object, person, water or other tent. It measures 3,943 × 3,334 mm for the dome and 3,380 × 2,450 mm for the small tent. The margin is chosen.
- The slope is at most 5 degrees, chosen because a sleeper rolls on more. Across the dome's 2,743 mm this allows a rise of 240 mm. Exactly 5 degrees passes.
- No bump stands more than 60 mm above the fitted plane, a chosen limit equal to the thickness of a bag.
- The ground is not a road, driveway in use, path, stair, doorway or rail line.

Outdoors, read slope, surface code and height from `groundAt` in `ground-surfaces`, sampled over the rectangle at a chosen 250 mm spacing. Read solid objects from `Physics`. Indoors, use the room's floor. The test stage supplies its own answers, because `ground-surfaces` knows only the real map.

Grass, soil and sand hold pegs. On a floor, deck or paving the tent stands on its poles with no pegs, and the peg and guy stages are skipped. A refused click produces a 600 ms foot test, chosen to read clearly, and changes nothing.

### Pitching

One click runs the stages in order. Durations are chosen so that each action can be read and the whole task stays short.

| Stage | Player time | State after its last contact |
|---|---:|---|
| Roll out the floor | 3.0 s | `laid` |
| Join and thread the poles | 4.0 s | `poled` |
| Raise and clip the body | 3.5 s | `raised` |
| Four pegs at 1.5 s each | 6.0 s | `pegged`, counted 1 to 4 |
| Put on the fly | 3.5 s | `covered` |
| Four guy lines at 1.0 s each | 4.0 s | `guyed`, counted 1 to 4 |

The total is 24.0 s. Indoors it is 24.0 − 6.0 − 4.0 = 14.0 s. The state changes at the last contact of a stage, peg or line, and at no other time. Moving more than 200 mm, pressing jump, being hit or losing the site stops the task within 150 ms. A stopped stage loses its own progress and keeps every finished one. E on the tent starts the next stage from its beginning.

The click changes the packed unit to a placed one at the first ground contact, 600 ms after the press. A cancel before that leaves the tent in the hand.

A second person can help. Pegs and lines are then done two at a time, so the total is 3.0 + 4.0 + 3.5 + 3.0 + 3.5 + 2.0 = 19.0 s. A helper who leaves returns the task to the single rate at the next peg.

Residents use the same tracks slowed by 25. A pitch then takes 24 × 25 = 600 s, the sourced ten minutes. The hands follow the slow track with pauses between contacts and never move in slow motion. An unseen resident's pitch advances by time only.

### Packing

E held for 500 ms at the outside of the tent, away from the door, packs it. The order is lines 4 × 0.5 s, fly 2.5 s, pegs 4 × 0.5 s, drop 2.0 s, fold and roll 5.0 s, and bag 2.5 s, a total of 16.0 s. Residents take 16 × 25 = 400 s. The unit returns to the player's hand when it is bagged. If no hand is free, the bag stays on the ground.

Packing does not start while a person or an object is inside. The character lifts the wall, looks in and lets it fall. A tap of E outside only shakes the wall, so a tent never packs by accident.

### Door, inside and view

The door opens and closes with E in 800 ms. With the door open, E crawls in for 1,200 ms and seats the player cross-legged on the nearest free sleeping place. Movement crawls out in 1,000 ms. Both times are chosen. The dome has 4 places and the small tent has 2, set side by side at 520 mm in the dome (2,134 ÷ 4 = 533 mm) and 610 mm in the small tent (1,250 ÷ 2 = 625 mm).

A bag laid in the dome is 838 mm wide, wider than a place. Neighbouring bags therefore overlap by up to 838 − 533 = 305 mm and are drawn folded at the edge.
Walls stop people but give 80 mm before they do. Cloth between the camera and the player fades out over 200 ms in the local view only. Other people still cannot see through it, and its shadow stays.

Register the standing walls as `line` barriers in `Physics.outdoor`, or in the room's `furniture` grid indoors, with `camera` false. Do not use `box`, which would also make the tent a ledge to climb. Such a barrier stops people and blocks residents' sight, but the camera arm passes it. A grid has no removal, and perception ignores the `breached` flag that movement obeys. When a tent moves, opens or is packed, set the old barrier's `base` and `top` to −1,000 m, which turns it off for both.

### Sleeping bags and night

Click with a packed bag to unroll it in 2.0 s on any flat ground 100 mm larger than the bag, or on a free place in a tent. E lies down. E held for 500 ms rolls it up in 4.0 s. Sleeping, saving and passing time belong to `lie-down-and-sleep`. This item gives it a support and a cold limit.

The adult bag's limit is 0 °C, near the middle of its sourced range of −7 to 4 °C. The child bag's is 7 °C, chosen. A closed tent with its fly on adds 3 °C, chosen for still air and body heat. A bag holding at least 500 g of water loses 5 °C of its limit, also chosen.

A sleeper is cold when outside temperature + tent gain is below the limit. In a closed tent, the adult limit is met at exactly −3.0 °C and missed at −3.1 °C. A cold player wakes after one game hour, shivers for 3 s and may leave or sleep again. Health does not change. A resident who would be cold does not start the night.

### Wind

Read `WindField.sample(point).speed` at the peak, 10 times each second. Its range is 0 to 25 m/s. Cloth moves by `min(60, 40 × (v ÷ 10)²)` mm, which is 0 mm at 0 m/s, 40 mm at 10 m/s and 60 mm from 12.25 m/s up.

| State | Holds up to | After 1.0 s above it |
|---|---:|---|
| At least 3 pegs and 3 lines | 15.6 m/s | Pole bends, tent becomes `collapsed` |
| At least 3 pegs, fewer lines | 11.1 m/s | Pole bends, tent becomes `collapsed` |
| Fewer than 3 pegs, 10 kg or more inside | 11.1 m/s | Pole bends, tent becomes `collapsed` |
| Fewer than 3 pegs, less than 10 kg inside | 8.0 m/s | Tent slides and rolls downwind |

The limits 15.6 and 11.1 m/s are the sourced 56 and 40 km/h. The 8.0 m/s limit, the 10 kg and the 1.0 s are chosen. A gust in the wind field rises for 0.5 s and falls for 1.7 s, 2.2 s in all, so a count of 2 s or more would almost never finish. The count falls at the same rate when the wind drops, and exactly the limit does not count. A strong gust peaks at `min(25, 35m ÷ 18)` for a mean of m, so a mean of 8.03 m/s can reach 15.6 m/s. A rolling tent moves at half the wind speed, stops against the first solid object and never injures anybody.

A collapsed tent rests over its contents without harming them. A person inside can always crawl out. Each tent has one repair sleeve. E on a collapsed tent fits it in 4.0 s and allows pitching again with every wind limit multiplied by 0.8, so the best becomes 12.48 m/s. A second bend leaves the tent broken until repaired by the damage owner.

### Rain and water

The fly keeps the inside dry. Rain wets the outside of any placed tent. Water grows by `rate × floor area × 5% ÷ 3,600`, where 5% is a chosen share that stays on coated cloth. For the dome the area is 5.854 m², giving 0.0813 g/s for each mm/h. At 10 mm/h the cap of 1,000 g is reached after 1,000 ÷ 0.813 = 1,230 s. The small tent's area is 2.725 m², its rate is 0.0378 g/s and its cap is 600 g. At 0 mm/h nothing is added.

Outdoors above 5 °C without rain, water leaves at 0.05 g/s, so a full dome dries in 20,000 s, or 5.6 h. Packed or indoors it leaves at one tenth of that. This simple rate is chosen. The comfort owner's `film` model, which dries clothes by vapour pressure, may replace it later. Without a fly, bags inside gain water at the same formula using the bag's own area, up to 1,000 g.

Water is part of the unit's mass. A dome with 460 g of water weighs exactly 5,000 g and still needs one hand. At 461 g it needs two. Inventory keeps every commit in its journal for ever, so never commit mass while water changes. Keep water, gas and ice in this item's record. Just before a pick-up, preview and commit one `update` with the true mass. Then begin the grip with the unit's new revision, because a reach grip may commit only the hold and refuses an old revision. A tent packed wet for 72 h shows mildew spots, a cosmetic change only.

### Lantern

E or click cycles off, high, low and off, with a click sound at each. High is 390 ÷ 4π = 31.0 cd and low is 100 ÷ 4π = 7.96 cd, treated as an even point source. Colour is 4,000 K, chosen as neutral. Use a range of 20 m on high and 12 m on low. The night-light formula then gives 0.31 lx at the sourced reach of 9.75 m and 0.22 lx at 5.79 m, close to the usual 0.25 lx for a rated reach.

A carried lantern moves its light. Each position change through `patch` sorts and indexes all light sources again, so patch at most 10 times a second and only after 100 mm of movement. Both limits are chosen, and the cost must be measured before a second carried light is allowed.

A battery fraction falls by 1 ÷ 306,000 each second on high and 1 ÷ 1,076,400 on low. New household lanterns start at 0.30 + 0.70 × draw. Below 0.02 the light dims in proportion to 0. At 0 it is off. Fresh cells are included with a purchase, and replacement cells come from the shop item.

Inside a closed tent, cloth passes half the light. That equals the existing `tinted` layer, but no public call can add such a layer to a tent. This item therefore sets the fixture's `dimmer` to 0.5 while the door is closed, so 31.0 cd acts as 15.5 cd outside, and draws the glow in its own cloth material. The dome's outer surface is about 10.8 m², so it glows at 390 × 0.5 ÷ (π × 10.8) = 5.7 cd/m² on high and 1.5 cd/m² on low. People inside throw soft moving shadows on the cloth, from two capsules per person.

### Stove and cylinder

A cylinder screws on with E in 1,500 ms. E at a knob lights that burner at 450 ms from a stationary start. Each burner gives 10,000 BTU/h, or 2.93 kW, on high and 25% of it on low, a chosen lowest setting. Propane holds 50.35 kJ/g, so a burner uses 0.0582 g/s on high. Both use 0.1164 g/s and empty 465 g in 465 ÷ 0.1164 = 3,995 s, or 66.6 minutes, which agrees with the sourced hour. With 0 g the knob clicks and nothing lights.

One litre of water from 15 to 100 °C needs 356 kJ. At 45% efficiency, chosen for a pot in the open, a high burner takes 356 ÷ (2.93 × 0.45) = 270 s. Cooking owners read the burner's power and decide the food. A steady wind of 12 m/s or more at the burner blows it out, unless the lid stands upwind. Gas then stops when the player turns the knob, and a resident does so within 5 s.

The cylinder uses the event names in patio furniture but its own limits, because that spec's 500 g test could never be true for 465 g. Confirmed flame exposure is counted each second and falls by 0.5 per second when it stops. At 45 s it vents 4 g/s. At 90 s it ruptures if more than 25 g remain. A full cylinder then holds 465 − 45 × 4 = 285 g. One that held 205 g holds exactly 25 g and does not rupture. These limits are chosen as a thin-walled version of the large one. The explosion owner makes the blast. Knocks never cause one.

### Fumes and cloth fires

A burning stove inside a closed tent adds 0.4167 ppm of carbon monoxide per second on two high burners, scaled by power. It reaches 100 ppm at 240 s, the middle of the sourced 2 to 6 minutes, and 200 ppm at 480 s. With the door open the level also decays with a 60 s time constant, so it never exceeds 0.4167 × 60 = 25 ppm. Closed and unlit it decays over 600 s.

At 100 ppm residents turn the stove off, open the door and leave, and the player coughs every 8 s. A sleeper wakes. From 200 ppm send one `fumes` event every 5 s and remove 1 of the player's 100 health points. Do it with `applyBatch` in the built damage model: cause `breath`, zone `systemic`, dose 1, after `bindOwner` with this feature's ID, with a serial from `next` and the body's current revision. Do not use its `expose` call, which takes 10 points a second and has no floor.

The player regains health up to 50 points from 5.5 s after the last hit, so a 5 s interval keeps regaining from starting. Send no damage when the body has 25 points or fewer. Full health therefore needs 75 × 5 = 375 s to reach 25, and fumes never take it lower. Residents only leave and lose nothing. The interval and the floor are chosen. Movement never changes. Opening the door always solves it.

A lit burner whose centre is within 400 mm of cloth for 10 s burns a hole of 150 mm and sends one `scorched` event to the fire owner. Without that owner the hole stays, the cloth stops burning and no flame spreads. A tent with a hole loses its 3 °C.

### Cooler

The lid opens in 500 ms with E. Taking an item is a second E on the visible item. The store holds up to 48 cans, which fit as 4 × 3 × 4, and `48 − ceil(17 × ice ÷ 10,886)` cans with ice. This gives 48 at 0 g and the sourced 31 at 10,886 g. Its content limit is 30,000 g. Food and drink cans exist at 355 ml and 473 ml, and the count is for the 355 ml can. Inventory's bin has a fixed count, so an `update` lowers it when ice is added, with a fresh preview.

Ice melts by `1.0 × max(0, T) ÷ 334` g/s, where 1.0 W/K is a chosen heat leak for a basic foam cooler. At 25 °C it melts 0.0749 g/s, so a full load lasts 40.4 h. At or below 0 °C it does not melt. An open lid multiplies the rate by 10. Water stays inside until it is tipped out with a held E of 1,000 ms. Contents are cold while any ice remains.

A player carries at most 20,000 g. A cooler with full ice and 14 cans of 370 g weighs 3,674 + 10,886 + 5,180 = 19,740 g. With the player's 120 g wallet that is 19,860 g, so a player with at most 140 g of other things can carry it. With 15 cans it weighs 20,110 g and stays down. Residents fill it where it will stand.

### Chair

Click opens it in 900 ms at 700 mm in front of the player, facing the same way. A held E of 500 ms folds it in 1,100 ms when empty. It is a seat 460 mm high for one person of at most 113,398 g. Seat reach and timing follow `furniture-interactions`: contact at 550 ms and settled at 750 ms. On more than 10 degrees of slope it is refused. An empty chair falls over above 9 m/s of wind for 1.0 s, both chosen, and E stands it up.

### Who owns what

Draw per household from `random(FNV-1a(householdId + "|camping|" + key) modulo 2,147,483,647)`, with `random` from `src/geo.ts` and FNV-1a in 32 bits over UTF-8. The keys are `kit` for the camping share, `stove`, `cooler` and `chairs`. The camping share depends on household type: couples with children 40%, one parent 26%, couples 24%, larger families 20%, shared homes 16% and people alone 10%. These are chosen to average close to the sourced 26%. The population gives 240.5 expected households, or 24.0%.

A camping household of 1 or 2 has the small tent, of 3 or 4 the dome, and of 5 or 6 both. It has one bag per member, with the child bag under age 13, and one lantern. It has a stove with two cylinders when `stove` is below 0.60. Separately, any household has a cooler when `cooler` is below 0.50, and chairs when `chairs` is below 0.45, one per member with a minimum of 2.

Gear lies in the basement, garage, shed or hall closet, in that order. A cylinder never goes inside a home. It lies in a shed or on the porch. These are plan records. Issue a real unit only when somebody touches it, or when a resident takes it out within sight.

### Residents

A backyard sleepover may start on a Friday or Saturday night from 15 June to 31 August, when schools are closed. It needs a camping household with a child aged 5 to 17, a yard that passes the site test, no rain, at least 12 °C and at most 8 m/s through the night. Each eligible night has a 10% draw, chosen so that a family does it about twice in 22 such nights.

One adult pitches from 19:00. The children carry the bags in at 20:00, the lantern goes to low at 21:30 and off at 22:30. They rise at 08:30 and pack from 09:30. If rain or wind arrives, they move indoors within 10 minutes and leave the tent standing. It is packed on the next dry morning.

A camping household without children pitches its tent once a year to air it, on the first dry Saturday of June from 14:00 to 16:00. In a `YardLife` yard, call its exported `choreTime` for every planned minute first, and move to the next dry Saturday if any minute is a chore. Campground stays, bookings, fires, stories and raccoons belong to `hobby-camping`.

### Shops

Store owners receive nine sale lines with these chosen prices in Canadian dollars: small tent 260, dome 130, adult bag 60, child bag 45, stove 110, cylinder 9, cooler 60, chair 50 and lantern 55. The price owner may replace them. An outdoor store shows one pitched tent of each kind, two open chairs and packed stock. A display tent can be entered but not packed or taken. Grocery and hardware stores may list only cylinders, coolers and chairs.

## States and edge cases

- **Two actors.** The first contact owns the tent. A second person can only help, enter or leave. Two people cannot claim one sleeping place, and the later one takes the next free place or stays out.
- **Ownership.** Another person's tent, bag or cooler follows Inventory's access result. Entering a stranger's tent is an intrusion, and packing it is a theft from the moment it is bagged. Perception has no such actions today: its built kinds are strike, projectile, driver, entry, crash, bag, purchase and swing. This item must build its own samples and pass them to Perception's `prepare` and `commit`, as the station shove does. A resident then needs a clear line, the event inside a view of 55° to each side, and light. Lanterns do not light Perception's scene, so after dark a resident notices only movement within 4 m and cannot know the face. Gossip and conversation carry only the station shove, so nobody retells an intrusion.
- **Site changes.** If a car, person or fallen tree enters the clear rectangle during pitching, the current stage stops and finished stages stay. A vehicle that reaches a tent collapses it and tears the fly. Traffic decides any injury to a person inside.
- **Sleeping when it falls.** A collapse wakes the sleeper and leaves the door usable.
- **Leaving the area.** A tent the player pitched stays where it is. Wind, water, ice, battery and gas advance from the last instant to the new one in closed form, with a step at each change of weather. Read past rain from the weather system's `effectiveTotals`, and past temperature and mean wind from `effectiveAt`. Past gusts are not kept. For unwatched time compare the state's limit with the peak `min(25, 35m ÷ 18)` of each hour's mean wind, and collapse or roll the tent at the first hour above it, a chosen shortcut. The unit never changes.
- **Reload.** Save each touched unit's state, peg and line counts, pose, water, damage, door, gas, ice, battery and the occupants' places. A task in progress resumes at its last finished stage. A lit stove reloads unlit if the gap is more than 60 s, so nobody loads into fumes. Store display tents and the QA stage floor are never saved, and their owner makes them again after a reload.
- **Restart and late results.** Stopping removes lights, cloth motion and listeners once. A model that arrives after a stop is released. A newer request always wins over an older one.
- **Failed model.** Setup only starts the model loads and catches each failure, because an error thrown in setup stops every feature and the map. If one model fails, only that object is unavailable, and its record is kept. If the cloth shader fails, the tent uses the still shape. If a light registration fails, the lantern keeps its lit face and is reported.
- **Seasons.** Snow above 50 mm, chosen, refuses pitching until the ground is cleared. A placed tent sheds snow at the damage owner's request and has no snow load of its own.
- **Zero and maximum.** Zero gas, ice, battery and wind each have defined results above. At a steady 25 m/s every tent collapses or rolls after 1.0 s. A pinned wind has no gusts and no shelter from walls, and a point marked `inside` is calm.
- **Full hands.** A finished pack with no free hand stays on the ground. Nothing is ever placed in an invisible bag.
- **Indoors.** Tents, bags, chairs, coolers and lanterns work in rooms with enough space. A stove indoors lights, and its fumes belong to the room's owner.

## Interfaces

Put runtime code in `src/things/tents-and-camping-gear/`, recipes and checks in `tools/things/tents-and-camping-gear/` and exports in `public/assets/things/tents-and-camping-gear/`. `thing.ts` exports the default feature.

List only built features in `requires`: `inventory-and-ownership`, `held-props-and-grips`, `environment-state`, `weather-system`, `game-clock`, `wind-field`, `ground-surfaces`, `night-light-rendering`, `physics-and-ragdoll`, `character-animation`, `interaction-arbitration`, `player-activity-state`, `perception`, `damage-model`, `economy` and `save-state`. A missing ID stops every feature, so confirm each has a `thing.ts` on the build revision.
A listed feature can still offer no service. Night lights, grips and character animation return none when their own parts fail, and `ctx.get` then throws. Setup must catch that for each service, keep the rest working and report the failed part through `audit()`. An unknown verb, kind or state throws a `RangeError` and never does nothing.

**Clicks and holds.** Register this feature once as an owner with both interaction arbitration and player activity. Each offer needs a label, a priority from 0 to 255, an intent and a context. E uses the slot `interact`, and the hold rule there gives a tap or a 500 ms hold. Click uses `primary`, which refuses an offer unless its item equals the item in the player's activity hands, so first set the held gear there as a `prop` load. Start each task with `movement: 'cancel-on-move'`, because the default anchors the player. Offers need a clear line to their target. Pass the single wall being touched as `terminal`, and aim at its outer face so no second wall is crossed. The test also needs a clear line from the camera. When the player is inside and the camera is outside, pass the wall between them as `terminal`. A provider that throws is removed for the session.

**Grips.** Register nine profiles with the grip owner in milestones 1 to 4, each with the object, because a kind with no profile is refused as `missing`. Use the existing modes: `bag` for the packed tents, sleeping bags and lantern, `hockey` for the folded chair, `cup` for the cylinder, and `tray` for the closed stove and cooler. Confirm in the first check of each milestone that the hands meet the object.

Exports:

- `definitions()`, `kit(household)` and `saleLines()` return plain records.
- `site(tent, pose)` returns `{ok}` or `{reason}` with `blocked`, `slope`, `bump`, `surface`, `water` or `snow`.
- `begin(actor, unit, verb, pose)`, `help(actor, token)` and `cancel(token, cause)` run every task. Verbs are `pitch`, `pack`, `unroll`, `roll`, `open`, `fold`, `door`, `light`, `attach` and `drain`.
- `read(unit)` returns state, counts, water, gas, ice, battery, limits and revision.
- `places(tent)` returns sleeping supports with `insideCelsius`, `limit` and the exit point.
- `attractants(bounds)` returns open food, unlatched coolers and lit lanterns, for raccoons and insects.
- `heat(stove)` returns kilowatts per burner, for cooking.
- `subscribe(filter, listener)` sends `placed`, `stage`, `packed`, `entered`, `left`, `collapsed`, `rolled`, `lit`, `out`, `fumes`, `scorched`, `venting`, `ruptured` and `cold`, once each, after the change is final. Queue events and deliver them on the next tick, because Inventory calls its listeners inside the commit and one slow listener would slow every trade. A listener that throws is caught and reported.

| Owner | Use | Until it exists |
|---|---|---|
| Inventory, built | Issue units. Use `attach` to fix a pitched tent, `detach` and `hold` in one request on packing, and a separate `update` for wet mass. Take a fresh `preview` for every commit | Required |
| `held-props-and-grips`, built | One registered profile for each object | A refused grip leaves the object on the ground |
| `weather-system`, built | `effectiveTotals` and `effectiveAt` for unwatched time | Required |
| `perception`, built | Samples for an intrusion or theft | Nobody reacts |
| `held-item-use`, no code | Click verbs | A provider in interaction arbitration for these item keys only |
| `pick-up-and-hold`, no code | E pick-up | The same provider commits Inventory's `hold` at contact |
| `sitting-leaning-lying-poses`, no code | `describe`, `enter`, `leave` for places and chairs | Existing seated pose and return pose in `Life` |
| `lie-down-and-sleep`, no code | Sleep on a place | The player can lie down, and time does not skip |
| `smart-object-actions`, no code | Residents' tasks through `define` and `advertise` | QA actors only, and no resident camps by itself |
| `shop-stock-and-assortment`, no code | Sale lines | No live sale |
| `night-light-rendering`, built | One fixture per lit lantern. It has no public cloth layer | Halve the fixture's `dimmer` when the door is closed, and light the inside in the tent's own material |
| `patio-and-outdoor-furniture`, no code | Shared cylinder counter with this item's limits | Count here, with the same event names |
| `damage-model`, built | Fume damage through `applyBatch` | Cough only, if its service is absent |
| Fire and explosions owners, no code | `scorched`, `ruptured` | Hole and broken cylinder only |

`hobby-camping` uses `kit`, `site`, `begin`, `places`, `attractants` and `subscribe`. It chooses sites, dates and people and never draws a second tent. `event-hack-the-north` uses the bags and `unroll` in halls.

Delete no file, public name or saved field. Existing yard work keeps priority: do not pitch in a `YardLife` yard during a minute when `choreTime` is true, and do not start a sleepover before 19:00. `YardLife` bodies are private and exist only within 65 m of the player, so ask the function and never look for the body. Residents made by this item are not in `crowd.selected`, so the player cannot talk to them.

Save version 1 under this feature's own key. It holds touched units only. Units stay in Inventory's record. Keep an unknown version unchanged.

## Coverage

These counts were computed for this spec from `public/assets/population.json` and `public/assets/campus.json` with the draw above.

| Record | Count |
|---|---:|
| Households | 1,000 |
| Camping households | 237 |
| Small tents | 114 + 25 = 139 |
| Dome tents | 98 + 25 = 123 |
| Bags, of which child bags | 673, 104 |
| Stoves and cylinders | 140 and 280 |
| Lanterns | 237 |
| Coolers | 525 |
| Chairs, in 455 households | 1,231 |
| Camping households with a child aged 5 to 17 | 95 |

The total is 139 + 123 + 673 + 140 + 280 + 237 + 525 + 1,231 = 3,348 records. They cost no save space until touched.

Only two households have a mapped home today. Household `h0001`, a couple at building 219956329, draws 0.2353, below its 24% share, so it has a small tent, two adult bags, a lantern, a stove and a cooler. Its yard is one of the five in `YardLife`. It has no child, so its real event is the June airing. Household `h0002` has a cooler and no camping kit. No mapped household can hold a sleepover yet. As the housing owner maps homes, the same draw supplies them without a change here.

No area in the current map is named as a campground or the conservation area. Only Laurel Creek itself, its spillway, Laurel Lake and Laurel Trail are named. The 114 sites therefore wait for `laurel-creek-conservation-area`, and the 33 tent sites at Bingemans wait for `bingemans`. None of the 126 mapped shop names is an outdoor store. Report these three groups as waiting, with their owners, and never invent a place. The last milestone builds a 114-site fixture so that the campground is proved before its land arrives.

## Art direction

Build nine original models through the asset pipeline. Copy no maker's shape, colour pair or badge. The dome has two crossed poles and a fly that stops short of the ground. The small tent has a long low ridge with a porch on each side. Both must read by outline at 40 m. Tents come in six muted colours with one bright trim, and tent colour is drawn from the unit's ID.

Cloth uses the maps and wear of the material library's fabric family. That family passes no light, so the pitched cloth has its own material that adds the glow. Poles, stove and chair frames use its metals, and the cooler uses its plastics. Use its shares of 20% clean, 65% used and 15% worn. Wear is grass stain at the floor edge, soot at the burners and pale creases in cloth.

The pitched cloth has one shape per state and blends only between neighbouring states. It must show weight: a loose floor, a sagging body before the pegs, and a tight fly after the lines.

| Model | L0 | L1 | L2 | L0 draws |
|---|---:|---:|---:|---:|
| Each tent, pitched | 4,000 | 1,800 | 120 | 2 |
| Bag, laid | 480 | 240 | 60 | 1 |
| Chair | 1,600 | 600 | 40 | 1 |
| Stove | 3,000 | 1,200 | 24 | 1 |
| Cooler | 1,500 | 500 | 24 | 1 |
| Lantern | 1,800 | 500 | 24 | 1 |
| Cylinder and packed bags | 500 | 200 | 40 | 1 |

All are inside the pipeline's limits of 8,000, 2,000 and 500, or 2,000, 500 and 100 for the lantern and cylinder.

**Worst view.** The densest campsite is one dome, one small tent, six chairs, a cooler, a stove with its cylinder and a lantern. At L0 it has 8,000 + 9,600 + 1,500 + 3,000 + 500 + 1,800 = 24,400 triangles. At L1 it has 3,600 + 3,600 + 500 + 1,200 + 200 + 500 = 9,600. At L2 it has 240 + 240 + 72 = 552, because the stove's L2 shape includes the attached cylinder. An 86° wide view of a full, open campground holds about 114 × 86 ÷ 360 = 27 sites.

- Laptop: one site at L0, three at L1, 24 at L2 and six laid bags at L0 give 24,400 + 28,800 + 13,248 + 2,880 = 69,328 triangles. The new-item limit is 100,000.
- Phone: one, one and 25 sites with six bags at L1 give 24,400 + 9,600 + 13,800 + 1,440 = 49,240. The limit is 50,000.

Draw L1 and L2 in batches that share one material: two draws for L1, solid and cloth, and one for L2. L0 uses 2 + 2 + 1 + 1 + 1 + 1 + 1 = 9 draws and laid bags use 1. The total is 13, inside 32 on a laptop and 16 on a phone.

Shadow passes count against the same limits. On a laptop 30,672 triangles and 19 draws are left, so only the nearest site casts a shadow, from its L1 shapes, at 9,600 triangles and 2 draws for each pass. That allows three passes, 28,800 triangles. On a phone only 760 triangles are left, so this item casts no real shadow there and uses a dark patch under each object, drawn within its own material. This plan is chosen, and nothing was measured. Milestone 1 must measure the number of shadow passes and one pitched tent before the other models are built.

**Detail distance.** At 540 pixels high and a 55° view one metre at one metre is 518.7 pixels. L1 error is at most 4 mm and L2 error at most 20 mm, so with a 0.25 pixel limit they start at 0.004 × 518.7 ÷ 0.25 = 8.3 m and 41.5 m. Scale both with drawing height. A tent changing state stays at L0 or L1.

**Textures.** Use one 1,024 × 1,024 atlas with base colour, normal and packed occlusion, roughness and metalness. As BC7 or ASTC 4 × 4 with mips it is 4,194,384 bytes, or 4.0 MiB. The stove, lantern and cooler each take a 512 × 512 quarter. The last quarter is split into two 256 × 512 halves for the chair and for the cylinder, pegs and zips. Keep 8 pixel borders inside each cell. Tents and bags use the shared fabric tile and add no map.

**Sound.** Record or synthesize the zip, pole click, peg tap, cloth flap, rain on cloth, burner hiss, cooler lid and chair snap through the audio system. Rain on cloth is loudest inside the tent.

## Milestones

```json
[
  {"title":"Pitch and pack the family dome","goal":"Add the nine catalogue records and the dome tent with site rules, six pitching stages, cancelling, helping, packing and exact reload, together with the test stage and controls."},
  {"title":"Small tent, wind and rain","goal":"Add the two-person tent, moving cloth, wind limits, collapse, rolling, repair and water that changes the packed mass, for both tents."},
  {"title":"Sleep inside by lantern light","goal":"Add doors, crawling in, sleeping places, both sleeping bags with cold limits, and the lantern with its battery and the glow of a lit tent."},
  {"title":"Stove, cylinder, cooler and chair","goal":"Add the stove with gas use, fumes, scorching and cylinder heating, the cooler with melting ice and real loads, and the folding chair."},
  {"title":"Household kits and backyard sleepovers","goal":"Assign kits to every household, store them at home, and let residents pitch, sleep, shelter from weather and pack on eligible summer nights."},
  {"title":"Stores, full campground and city coverage","goal":"Offer the sale lines and display tents, prove a full 114-site campground within budget, and audit every household, campground and store in both cities."}
]
```

**What a player can reach.** In milestones 1 to 4 the gear exists only on the test stage, so nothing in the live game offers it. Milestone 5 puts it in the homes that are mapped, which today is `h0001` for a tent. Milestone 6 sells it only once a stock owner and an outdoor store exist. Residents act by themselves only when `smart-object-actions` is built, and milestone 5 proves them with QA actors until then.

## Acceptance checks

These are instructions for the builder. None has been run for this spec. Places, poses and connections were traced in code only, and no control named here exists yet except the `walk` functions already in the game. Expected results come from the arithmetic above.

**Controls.** Milestone 1 delivers `node tools/things/tents-and-camping-gear/check.mjs --through N --out DIR` for Ralph and a localhost-only `walk.campQA` with `stage`, `actor`, `press`, `advance`, `set`, `wind`, `rain`, `flame`, `events`, `read`, `audit` and `dispose`. Later milestones add their own objects to `stage`. An unbuilt object must throw. Add `campQA` beside `inventoryQA` in `src/main.ts`. `advance(seconds)` moves this item's timers and the pinned clock together, because a pinned clock stands still. It steps by 0.01 s while a task or a count runs and by at most 1 s otherwise. `wind` and `rain` set environment pins, so they give a steady value with no gusts.

**Setup.** Use 960 × 540 pixels, pixel ratio 1, a localhost page with `?qa`, and one browser profile that keeps its storage for the whole check. In the capture harness, set the case fields `seed` to 421 and `when` to `2026-07-18T12:00:00-04:00`. Replacing `Date.now` alone does not set the game's date. Wait for `window.walk` and `await walk.things.ready`, then:

- Call `walk.clockQA.pin(Date.parse(when), 'Clear')`.
- Call `walk.environmentQA.replacePins('camp-check', {global: {...}})` with Clear sky, 20 °C, precipitation `none`, rate 0, cloud 0, no storm, no snow, wetness 0 and wind [0, 0], unless a check says otherwise.
- Call `walk.freeze()` and `await walk.go(17.65, 66.70, 0, 0.30)`, then `walk.campQA.stage`. Advance the player with `walk.step(0.01)`.

The feature registers a capture adapter with `registerCapture`, so the harness can build the same stage.

**Stage C** is a flat 24 × 24 m grass floor centred at 17.65 m east and 66.70 m south, with its top at 65.6905 m, 60 m above the court. It copies the raised stage in the patio furniture spec, which is not built, so Milestone 1 builds its own. `walk.go` lands on the court, because `Physics.height` finds no floor at that level. `stage` must wrap the existing `patioHeight` hook to return its top inside its square, give its own slope and surface answers to `site`, and lift the player to it. `dispose` puts the old hook back and removes the floor. The floor is not saved. Gear on it is saved like any other, so after a reload the check calls `stage` again before it reads the gear. Positions below are metres east and south of its centre, and yaw 0 faces north. The player starts at (0, 0). "Player view" is the chase camera at yaw 0 and pitch 0.30. "Wide view" is a 55° camera at 7 m east, 4 m up and 7 m south, looking 0.8 m above (0, −2).

**Rules.** Task times are within 20 ms and positions within 5 mm. Wind counts are within 0.1 s, because wind is read 10 times a second. Events after more than 60 s are within 1 s unless a check says more. Rule D renders one frozen object at full and reduced detail at the switch distance. Coverage masks must match, and no channel may differ by more than 2 of 255. A deliberate difference of 3 must fail. Rule P takes the median of 31 renders with and without the objects after 60 warm-up frames, and allows 1 ms on Ralph's laptop profile. It counts shadow passes. The 1 ms is a chosen limit and nothing has been timed.

1. Milestone 1, player view. Hold the packed dome in the right hand and click at 0 ms. Expect the floor to touch the ground at 600 ms, then `laid` at 3.0 s, `poled` at 7.0 s, `raised` at 10.5 s, four pegs by 16.5 s, `covered` at 20.0 s and `guyed` 4 at 24.0 s. The centre is at (0, −2.067), the door faces south, and the peak is 1.499 m above the floor.
2. Milestone 1, wide view. Pitch a dome as in check 1, then stand at (1.8, −1.5) facing west. That is 0.43 m from the side wall, and the player's radius is 0.3 m. Hold E for 500 ms. Expect a full pack 16.0 s after the hold completes, one tent in the hand with the same unit ID, and no peg, line or cloth left on the grass. Repeat pitching with one helper and expect 19.0 s.
3. Milestone 1, edge case for stopping. Walk away at 0.5 s and expect the tent still in the hand. Repeat and walk away at 9.0 s. Expect `poled`. Save, reload in the same browser profile, call `stage`, stand by the tent and press E. Expect `raised` 3.5 s later. Repeat at 13.0 s, inside the second peg, and expect 1 peg.
4. Milestone 1, edge case for sites. On tilted fixture floors expect 5.0 degrees to pass and 5.1 to be refused as `slope`. A post 0.59 m outside the floor edge is refused as `blocked`, and one at 0.61 m passes. A road strip is refused. On a wooden floor expect a finished tent at 14.0 s with no pegs. Each refusal lasts 600 ms and leaves Inventory unchanged.
5. Milestone 1, detail and performance. Apply D to the dome in all six states at 8.3 m and 41.5 m. Expect at most 4,000 triangles and 2 draws at L0. Apply P.
6. Milestone 2, player view. Pitch the small tent. Expect its centre at (0, −1.625) and `guyed` at 24.0 s. Set wind to 0, 10 and 20 m/s for 0.8 s each. Expect cloth movement of at most 0, 40 and 60 mm and no collapse, since 0.8 s is below the 1.0 s limit.
7. Milestone 2, wide view. Stand both tents side by side, 5 m apart. Hold wind at exactly 15.6 m/s for 60 s and expect both to stand. At 15.7 m/s expect both to collapse at 1.0 s. Repair one in 4.0 s, pitch it and expect it to hold at 12.4 m/s and collapse at 12.6 m/s.
8. Milestone 2, edge case for loose tents. With 2 pegs and an empty dome, set 8.1 m/s from the west. After 1.0 s expect it to roll east at 4.05 m/s and stop at a stage wall 6 m away. Put 10 kg inside and expect it to stay at 8.1 m/s and collapse at 11.2 m/s after 1.0 s.
9. Milestone 2, edge case for rain. Apply 10 mm/h to the covered dome. Expect 1,000 g of water at 1,230 s, within 5 s, and no more at 2,000 s. Set the water to 460 g and expect a one-hand pick-up. Set 461 g and expect two hands. Expect Inventory's revision to rise only at the pick-ups, not while water grows. At 20 °C without rain a full tent is dry after 20,000 s.
10. Milestone 3, player view. Set `when` to `2026-07-18T22:30:00-04:00`. Place a lit lantern on high and one QA actor in the closed dome. Expect an even glow, one light fixture of 31.0 cd with its dimmer at 0.5, which acts as 15.5 cd, and the actor's moving shadow on the cloth. Open the door in 800 ms and expect the dimmer at 1. Crawl in for 1,200 ms and expect a clear view of the inside with no cloth across the camera.
11. Milestone 3, wide view. At the same time show both tents, one lit on low and one dark. Expect the lit cloth near 1.5 cd/m² and the dark tent unchanged. Without the tent, probe 9.75 m from the lantern on high and expect 0.31 lx within 0.01 lx.
12. Milestone 3, edge case for cold. Lay an adult bag in the closed dome and mark a QA actor asleep on it, because `lie-down-and-sleep` is not built. Set the outside temperature with the environment pin. At −3.0 °C expect `places` to report 0.0 °C inside and no `cold` event. At −3.1 °C expect one `cold` event after one game hour and no change in health. With 500 g of water in the bag expect the limit to be 5 °C.
13. Milestone 3, edge case for places. Send five actors to the dome. Expect four places filled and the fifth outside. Hold E outside and expect no packing. Collapse the tent and expect all four to crawl out. Run a lantern at battery 0.001 on high and expect it off after 306 s.
14. Milestone 4, player view. Put a full cylinder on the stove and light both burners on high. Expect each flame at 450 ms after its press and 0 g after 3,995 s, within 5 s. One burner on high reports 2.93 kW, and on low 0.733 kW.
15. Milestone 4, wide view. Show stove, open cooler with 31 cans and full ice, lantern and six chairs around the dome. Sit in one chair and expect contact at 550 ms and settled at 750 ms, with the seat 460 mm high. At 25 °C expect the ice to be gone after 145,400 s, within 200 s.
16. Milestone 4, edge case for fumes. Burn both burners on high in the closed dome. Expect the first cough at 240 s and the first `fumes` event at 480 s, then one every 5 s, each taking 1 health point. From 100 points expect 25 at 850 s, which is 480 + 74 × 5, and never less than 25 in the next 100 s. Repeat with the door open and expect at most 25 ppm after 1,000 s, no cough and no event. Walking speed is the same throughout.
17. Milestone 4, edge case for heat and loads. Apply `flame` to a full cylinder. Expect `venting` at 45 s and one `ruptured` event at 90 s with 285 g. From 205 g expect no rupture. Hold a burner 390 mm from cloth and expect one `scorched` event at 10 s. At 410 mm expect none. With only the wallet carried, lift a cooler with full ice and 14 cans of 370 g, for a load of 19,860 g. Then expect 15 cans to be refused, at 20,110 g for the cooler alone.
18. Milestone 4, detail and performance. Apply D to the stove, cooler, chair, lantern and cylinder at both switch distances. The scene of check 15 has at most 4,000 + 9,600 + 1,500 + 3,000 + 500 + 1,800 = 20,400 triangles before shadow passes and without the cans. Apply P.
19. Milestone 5, player view. On stage C add a QA household of one adult and two children aged 8 and 11, played by QA actors, with the draw forced to yes. Set `when` to `2026-07-17T19:00:00-04:00`, a Friday. Use `advance` to move the clock to each time below. Expect pitching from 19:00 to 19:10, bags at 20:00, the lantern low at 21:30 and off at 22:30. On Saturday expect rising at 08:30 and packing from 09:30 until 09:36:40.
20. Milestone 5, wide view. Audit all households without a room open, on a new save. Expect 237 camping households, 139 small tents, 123 domes, 673 bags, 140 stoves, 237 lanterns, 525 coolers and 1,231 chairs, and zero issued units. Household `h0001` has a small tent, two bags, a lantern, a stove and a cooler. At its yard, `choreTime` with clear, dry June weather allows an airing from 14:00 to 16:00 on 6 June 2026 and refuses 13 June, where the car wash starts at 15:59.
21. Milestone 5, edge case. Continue check 19 and pin rain of 2 mm/h at 23:00. Expect everybody indoors by 23:10 and the tent still standing, then packed on the next dry morning. Restart check 19 at 11.9 °C and expect no start. At 12.0 °C expect one. In a dry run, close the page at 02:00 on Saturday and open it in the same browser profile with `when` at `2026-07-18T10:00:00-04:00`. Pin the same weather, call `stage` and expect the packed tent with the same ID, gas and battery.
22. Milestone 6, player view. Stage a store fixture with one display tent of each kind and packed stock. No stock owner exists, so the fixture itself holds the stock and makes the sale through the built Economy and Inventory services. Buy the dome for 130 dollars and expect one sale, one unit in the hand and one fewer in stock. Try to pack the display tent and expect no change. Enter it and expect success.
23. Milestone 6, wide view and performance. Stage 114 full sites on a 20 m grid, on a flat fixture floor of 240 × 200 m at the height of stage C, and look along it with an 86° horizontal view. Expect at most 69,328 triangles and 13 draws from this item before shadows. With shadows expect at most 100,000 triangles and 32 draws, no more than 32 MiB of its memory and at most 1 ms added. On the phone profile expect at most 49,240 triangles and 13 draws, no shadow draw, and at most 16 MiB and 2 ms. Apply D to one whole site at both distances.
24. Milestone 6, edge case and coverage. Fail the chair model and expect tents, stove and cooler to keep working and one named error in `audit()`. Stop and restart 10 times and expect no added lights, listeners or memory. The audit must list both campgrounds and the outdoor stores as waiting while their owners are absent, with 114 and 33 sites, and report no invented place.

## Out of scope

- Campsite booking, campfires, stories, raccoons and camp cooking tasks belong to `hobby-camping`, `picnic-tables-and-firepits` and `fire-light-and-smoke`.
- The conservation area and Bingemans own their land, roads, sites, gates and washrooms.
- Sleep, time passing and saving by sleep belong to `lie-down-and-sleep`.
- Vendor and event tents belong to `market-stalls-and-vendor-tents` and `event-structures`. Roof tents and tent trailers belong to their vehicles.
- Flashlights belong to `handheld-light`. Barbecues, patio chairs and large propane cylinders belong to `patio-and-outdoor-furniture`.
- Blasts, spreading fire, health and medical care belong to their own items. This item only sends the events.
- Air mattresses, backpacking stoves, tarps, hammocks and winter tents are not included.
