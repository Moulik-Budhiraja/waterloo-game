# Tools, lawn mowers, snow blowers and yard equipment

## Summary

This item supplies 45 models of hand tools, power tools, ladders, yard tools and yard machines, with one shared definition for each. The player and residents take the same physical objects from garages and sheds, carry or push them, use them, run them out of fuel and put them back. A tool reports what it cut, cleared or moved, and the owner of the lawn, snow, leaves, wood or car part applies the result. The item also decides which households own which tools, using local survey shares, and which chores suit the month, weather and hour. The existing battery mower stays and becomes the first machine in the set.

Chore schedules, body motion, sound, lawn, snow and leaf state, and the garages and sheds belong to other wishlist items.

## References

All links were read on 23 December 2026. "Page" means the page text was read. "Extract" means only a search extract was seen, so reopen the link before relying on a dimension. No footage was viewed or timed.

**Local ownership and rules**

- [Statistics Canada table 38-10-0148-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3810014801), data file downloaded and its Kitchener-Cambridge-Waterloo rows read. In 2023, 57% of households had a lawn mower, 44% a grass trimmer, 28% a leaf blower and 31% a snow blower. Among mower owners 60% had gasoline and 44% electric or battery mowers. In 2021, 12% had manual mowers and 11% of households had a chainsaw, of which 83% were gasoline. The 2021 manual and chainsaw figures carry the agency's caution mark, and their 2023 figures were withheld. Take the kit shares from here.
- [City of Waterloo noise bylaw 2025-028](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/noise-bylaw/), page. Domestic tools other than for snow removal are prohibited from 21:00 to 07:00, and to 09:00 on Sundays. Take the hours for powered chores.
- [Kitchener leaf collection](https://www.kitchener.ca/en/living-in-kitchener/leaf-collection.aspx), 2026 dates, page. Leaf drop-off sites run from 9 October to 4 December. Take the leaf window.
- [Waterloo loose leaf collection 2026](https://www.waterloo.ca/news/posts/optional-loose-leaf-collection-for-city-of-waterloo-residents-in-2026/), extract. Collection runs for four weeks from 26 October. It falls inside the Kitchener window.
- [US 16 CFR 1205](https://www.law.cornell.edu/cfr/text/16/1205.4), extract. A walk-behind mower blade must stop within 3.0 s of releasing the control. This is a United States rule, used here as the upper limit.

**Machines and tools**

- [Toro 21327 battery mower](https://www.toro.com/en/product/21327), page. 29.9 kg, 53 cm deck, 32–95 mm cut, up to 5.1 km/h, 324 Wh for up to 52 minutes, US$519. It stores upright.
- [Honda HRN216VKA gas mower](https://powerequipment.honda.com/lawn-mowers/models/hrn216vka), extract. 35.8 kg, 1,549 × 574 × 1,036 mm, 0.91 L tank.
- [John Deere S100 lawn tractor](https://www.deere.ca/en/mowers/lawn-tractors/100-series/s100-lawn-tractor/), extract. 188 kg without fuel, 1,770 mm long, 1,181 mm wide with the deflector up, 1,020 mm high, 1,067 mm deck, 9.08 L tank.
- [Toro 38753 single-stage snow blower](https://www.toro.com/en/product/38753), page. 38.1 kg, 840 × 540 × 870 mm stored, clears 533 mm wide and up to 230 mm deep, throws up to 10.7 m, 2.2 L tank, US$799.
- [Ariens 921045 two-stage snow blower](https://www.riversace.com/lawn/lawn-and-garden/power-equipment/snow-blowers/ariens/921045), extract. 111.3 kg, 1,488 × 670 × 1,150 mm, clears 610 mm wide, 533 mm housing, throws up to 15.2 m, 2.74 L tank.
- [EGO LB6504 blower](https://sunsouth.com/ego-equipment/leaf-blowers/lb6504), extract. 4.40 kg with battery, 918 × 167 × 250 mm, 280 Wh pack.
- [EGO ST1511T trimmer](https://egopowerplus.com/15-inch-string-trimmer-powerload-aluminum-st1511t/), extract. 3.46 kg bare, 1,650–1,830 mm long, 381 mm swath, up to 45 minutes on 140 Wh.
- [STIHL MS 170 chainsaw](https://www.toolhireascot.co.uk/static/products/files/g80001spec-5f7c369c197c0845105732.pdf), extract. 3.9 kg powerhead, 250 mL fuel.
- Garant [wheelbarrow 03308](https://www.garant.com/en/products/wheelbarrow-steel-tray-6-cu-ft-03308), [snow shovel 80598](https://www.garant.com/en/products/snow-shovel-18-poly-blade-80598), [leaf rake 86271](https://www.garant.com/en/products/24in-poly-leaf-rake) and [digging shovel 00197](https://www.garant.com/en/products/round-point-shovel-long-wood-handle-00197), pages. Take lengths, head sizes and masses.
- [Werner 6206 step ladder](https://www.wernerco.com/us/products/ladders/step-ladders/6200Series/6206), extract. 9.98 kg, 1,829 mm high, 595 mm wide, 178 mm deep when closed, 1,048 mm open spread.
- [Werner ladder guidance](http://homedecousa.com/hd/resource/74.pdf), extract. Set an extension ladder at 75.5° and extend it 0.914 m above a landing.
- [Gardena 50 ft hose](https://www.homedepot.ca/product/gardena-5-8-inch-x-50-ft-hose/1000174023), extract. 3.63 kg.

**Games**

- [GTA V ambient scenario list](https://github.com/DioneB/gtav-scenarios), extract. It includes a gardener with a leaf blower. Take the idea that yard work is ordinary background life. Here the player can also use the blower.

**This project**

- [Yard life](../../src/yard-life.ts), its [tests](../../tests/yard-life.test.mjs) and the [mower recipe](../../tools/mower.py). A script read the exported mower as 408,668 bytes, 8,852 triangles, 11 materials and no images, about 684 × 1,393 × 1,001 mm. Keep its shape, path and season rules.
- [Inventory graph](../../src/things/inventory-and-ownership/graph.ts). Hands stop at 1,200 mm, carrying stops at 20,000 g, and the `control` slot accepts only cars and leaves the hands free.
- The [furniture asset contract](furniture-asset-contract.md), [inventory](inventory-and-ownership.md), [held props](held-props-and-grips.md), [held item use](held-item-use.md), [everyday motion](everyday-motion-library.md), [lawn](lawn-grass-system.md), [damage model](damage-model.md), [vehicle framework](vehicle-framework.md) and [asset pipeline](asset-pipeline.md) specs.

## Player experience

**A summer yard.** A resident pushes a mower with both hands on the bar. The wheels turn at ground speed and cut grass follows the deck. A second mower stands folded in the open garage. The player presses E to take hold of it, left clicks to start it and walks. Another left click stops the blade and E lets go. In the bad version the mower slides, the hands float, the blade turns while the machine is stored, or the lawn changes on a timer.

**A garage wall.** Rakes, shovels and a trimmer hang with handles down, a ladder lies on brackets and drills sit beside their charger. Each can be taken and leaves an empty place. In the bad version the wall is a picture, or a shovel is copied each time it is taken.

**A snowy morning.** After snowfall some neighbours clear their driveways with shovels, pushers and snow blowers. Snow leaves the chute in the direction the player looks and lands where the arc ends. In the bad version a mower is out in January, or a snow blower throws snow from bare ground.

**A long tool indoors.** The player walks through a door with a rake or a ladder. The tool swings into line with the walk. If it cannot fit, the player keeps walking and the tool is set down at the last clear place. In the bad version the player sticks in the doorway or the ladder passes through the wall.

**Wrong use.** A running trimmer hurts a shin once per touch. A reciprocating saw cuts an exhaust pipe or a fence post. A shovel can be swung. Inventory records taking an owner's tool as a theft, but nobody reacts yet. Gossip carries only the station shove story, and the mowing residents cannot be talked to. The crime items must add that reaction.

## Behaviour and numbers

### Catalogue

Use these 45 stable model IDs under `tools-and-yard-equipment/`. Size is length × width × height in mm in the stored pose, used for storage and grip limits. Mass is without fuel or a removable battery. Price is a base value in Canadian dollars, stored in cents. "R" means the size or mass comes from References. It covers the overall length, head width and mass, and small depths are chosen. "S" means a search extract of a retail listing with no page opened, so confirm it before modelling. Those listings were Werner D1224-2, Milwaukee 2903-20 and 2821-20, Makita DSS610 and XOB01, EGO HT2410 and CS1600, and the width and height of a similar Garant wheelbarrow. All other sizes, masses and prices are chosen to match common retail examples.
| ID | Size mm | Mass g | Price $ | Carry | Milestone |
|---|---|---:|---:|---|---:|
| hammer-claw | 330 × 130 × 35 | 750 | 35 | one | 1 |
| screwdriver | 220 × 32 × 32 | 120 | 10 | one | 1 |
| pliers | 200 × 55 × 20 | 280 | 20 | one | 1 |
| wrench-adjustable | 254 × 70 × 18 | 481 | 30 | one | 1 |
| saw-hand | 452 × 140 × 30 | 454 | 28 | one | 1 |
| tape-measure | 80 × 75 × 45 | 350 | 20 | one | 1 |
| level-600 | 600 × 60 × 25 | 600 | 30 | one | 1 |
| pry-bar | 600 × 60 × 30 | 1,800 | 30 | one | 1 |
| wheel-wrench | 400 × 60 × 45 | 1,100 | 25 | one | 1 |
| pruners | 210 × 60 × 22 | 240 | 30 | one | 1 |
| loppers | 700 × 220 × 40 | 1,300 | 50 | two | 1 |
| hatchet | 360 × 140 × 35 | 900 | 45 | one | 1 |
| rake-leaf | 1,657 × 610 × 60 (R) | 686 (R) | 30 | long | 2 |
| rake-bunker | 1,800 × 600 × 90 | 1,100 | 70 | long | 2 |
| shovel-round | 1,511 × 216 × 120 (R) | 1,427 (R) | 40 | long | 2 |
| shovel-snow | 1,416 × 457 × 130 (R) | 1,515 (R) | 35 | long | 2 |
| pusher-snow | 1,448 × 762 × 200 | 2,610 | 50 | long | 2 |
| ice-chopper | 1,400 × 180 × 40 | 1,700 | 35 | long | 2 |
| pole-saw | 2,400 × 130 × 60 | 2,000 | 80 | long | 2 |
| ladder-step | 1,880 × 595 × 178 (R) | 9,980 (R) | 150 | long | 2 |
| ladder-extension | 3,658 × 445 × 150 (S) | 15,200 (S) | 380 | long | 2 |
| drill | 208 × 175 × 75 (S) | 1,450 (S) | 180 | one | 3 |
| saw-circular | 347 × 202 × 228 (S) | 2,900 | 220 | two | 3 |
| jigsaw | 250 × 80 × 200 | 1,900 | 170 | one | 3 |
| sander-orbit | 175 × 124 × 152 (S) | 1,000 | 130 | one | 3 |
| router-trim | 220 × 133 × 100 | 1,400 | 190 | two | 3 |
| saw-recip | 434 × 90 × 180 (S) | 3,080 (S) | 230 | two | 3 |
| grinder-angle | 360 × 130 × 110 | 1,900 | 170 | two | 3 |
| pack-18 | 120 × 75 × 65 | 730 (S) | 120 | one | 3 |
| charger | 220 × 180 × 110 | 1,100 | 90 | one | 3 |
| mower-battery | 684 × 600 × 1,200 folded | 29,900 (R) | 700 | push | 4 |
| mower-gas | 900 × 574 × 700 folded | 35,800 (R) | 650 | push | 4 |
| mower-reel | 1,250 × 560 × 400 | 9,500 | 150 | push | 4 |
| fuel-can | 280 × 170 × 300 | 1,000 | 25 | one | 4 |
| pack-56 | 200 × 130 × 90 | 1,900 | 350 | one | 4 |
| blower-leaf | 918 × 167 × 250 (R) | 2,500 | 230 | two | 5 |
| trimmer-string | 1,740 × 381 × 250 (R) | 3,460 (R) | 250 | long | 5 |
| trimmer-hedge | 1,105 × 200 × 265 | 2,800 (S) | 220 | two | 5 |
| chainsaw-gas | 760 × 240 × 270 | 4,900 | 330 | two | 5 |
| chainsaw-battery | 865 × 265 × 275 (S) | 3,940 (S) | 330 | two | 5 |
| snow-single | 840 × 540 × 870 (R) | 38,100 (R) | 1,000 | push | 6 |
| snow-two | 1,488 × 670 × 1,150 (R) | 111,300 (R) | 1,700 | push | 6 |
| mower-ride | 1,770 × 1,181 × 1,020 (R) | 188,000 (R) | 2,900 | drive | 7 |
| wheelbarrow | 1,492 × 648 × 711 (S) | 19,800 (R) | 150 | push | 7 |
| hose-50 | 450 × 450 × 150 coiled | 3,630 (R) | 45 | one | 7 |

The counts by milestone are 12 + 9 + 9 + 5 + 5 + 2 + 3 = 45. Step ladder length is chosen at 1,880 mm closed because the folded rails are longer than its 1,829 mm open height. The trimmer length is the midpoint of the cited range.

Every model has a complete furniture-contract record with a free-object mount, one support footprint for each storage pose, grip sets, part roles, dry mass and base value.

### Taking, carrying and pushing

- E takes the nearest tool that can be reached. E at a machine's bar takes hold of it, and E again lets go. Left click uses the held tool, or starts and stops a held machine. No other buttons are added. The present loose-prop pickup covers only phones, packs and food and holds the player still, so this item registers its own provider.
- **One** and **two** follow the existing Inventory rule. Two hands are needed above 600 mm or 5,000 g, or when the definition says `hands:2`.
- **Long** is a new two-hand carrier for lengths over 1,200 mm and up to 3,700 mm, and mass up to 16,000 g. Those limits are chosen to admit the 3,658 mm, 15,200 g extension ladder. Its mass is checked against that limit alone. The player's usual load is 5,900 g, so counting both would give 21,100 g, above the 20,000 g total. An item of 3,701 mm or 16,001 g is refused.
- **Push** uses the `control` attachment of held-props-and-grips and occupies both hands. That mode refuses a unit which Inventory says somebody holds, so the machine keeps its ground place in Inventory while pushed. Its new place is committed once on release. An actor can hold one machine at a time.
- **Drive** is the ride-on mower. E mounts it through the vehicle framework, which is not built. Until then it stays parked in ordinary play.
- No tool or machine changes the player's speed. Today the player walks at 1.93 m/s and runs at 5.8 m/s. The planned locomotion-gaits item brings 1.4, 3.0, 5.8 and 7.0 m/s.

Carry long yard tools in both hands across the body at 35° from the direction of travel, and ladders level at hip height with their centre beside the hips. Both poses are chosen to keep the ends in the player's view. Sweep the tool each step. On a predicted hit, turn it into line with travel at up to 240° per second, chosen to finish a 35° turn in 0.146 s. If it still overlaps a solid by more than 0.05 m for 0.5 s, set it down at the last clear pose. Movement continues throughout.

A pushed machine follows the operator's bar position. Its yaw may lag by up to 25°, chosen to show weight without delaying the player. If the machine hits a solid, the hands release after 0.25 m of separation, chosen as a visible arm stretch, and the player continues. On a slope above 15° a released machine rolls as a physics-and-ragdoll body. Physics saves only food, cars and links, so this item commits the resting place to Inventory. Below 15° its wheel friction holds it. The 15° limit is chosen from the usual slope warning on ride-on machines and needs a feel check.

### Work and speed

Each tool emits work samples from its confirmed contact, never from a drawing timer. A sample holds operation, unit ID, actor, segment start and end in metres, width, height or depth, active milliseconds and a sequence number.

For a machine of width W and best speed B, moved at speed v, effective width is W × min(1, B / v). At v = 0 no ground segment exists and nothing is cut. Moving fast therefore leaves uncut edges, while the player keeps full control. For a 0.53 m mower with B = 1.4 m/s it gives:

| Speed m/s | Cut width m |
|---:|---:|
| 0.81 (resident), 1.4 (planned walk) | 0.5300 |
| 1.93 (walk today) | 0.3845 |
| 3.0 (planned jog) | 0.2473 |
| 5.8 (run) | 0.1279 |
| 7.0 (planned sprint) | 0.1060 |

B for the mower is chosen as the planned walk, close to the cited 5.1 km/h (1.417 m/s) drive. Before locomotion-gaits, a walking player therefore leaves a strip uncut on each pass.

| Machine or tool | Width m | B m/s | Limits |
|---|---:|---:|---|
| mower-battery, mower-gas | 0.53 | 1.4 | cut height 32–95 mm, default 60 mm |
| mower-reel | 0.41 | 1.4 | grass over 100 mm bends and stays uncut |
| mower-ride | 1.067 | 2.2 | cut height 32–100 mm, default 60 mm |
| snow-single | 0.533 | 1.0 | removes up to 230 mm depth per pass |
| snow-two | 0.610 | 1.0 | removes up to 533 mm depth per pass |
| trimmer-string | 0.381 | 1.4 | also edges when held at a path border |
| trimmer-hedge | 0.60 | 0.5 | stems up to 25 mm |
| blower-leaf | 0.80 at 2 m | 1.4 | moves leaves up to 4 m ahead |

Widths without a citation, all B values except the mower's, and unlisted limits are chosen. A 100 mm fall needs one pass of either snow machine. At 231 mm the single-stage needs ceil(231 / 230) = 2 passes, and at 534 mm the two-stage needs 2.

Cutting removes section area at a chosen rate. Time is area divided by rate, so a zero area finishes at once and emits no receipt.

| Tool | Material | Rate mm²/s | Example |
|---|---|---:|---|
| saw-hand | wood | 200 | 38 × 89 mm stud, 3,382 mm², 16.9 s |
| saw-circular | wood | 2,000 | the same stud, 1.7 s |
| jigsaw | wood | 500 | the same stud, 6.8 s |
| saw-recip | wood / steel | 800 / 10 | exhaust pipe of 63.5 mm outside and 1.5 mm wall, 292.2 mm², 29.2 s |
| grinder-angle | steel | 20 | the same pipe, 14.6 s |
| chainsaws | wood | 8,000 | 200 mm log, 31,416 mm², 3.9 s |
| pole-saw | wood | 150 | 60 mm branch, 2,827 mm², 18.8 s |

Pruners cut living stems to 20 mm and loppers to 45 mm in one closing. Refuse larger stems without damage. The target owner may set a slower rate for its material but not a faster one.

The drill, sander, router and remaining hand tools report operation, contact point, active time and tool level to the job or crafting owner. Hand tools are crafting level 1. The seven handheld power tools also count as level 1 and never substitute for level 2 workshop stations. Crafting reads tools only from its stations today, so home-workshops must add a way for a held unit to count.

### Power

The [game clock](game-clock.md) runs one-to-one during play, so one active second uses one second of energy. Count simulation steps, not clock time, so a skipped hour uses nothing. Store petrol as integer microlitres and charge as integer milliwatt-hours. 
Pack-56 holds 280 Wh and pack-18 holds 90 Wh.

| Unit | Supply | Use per running second | Full run |
|---|---:|---:|---:|
| mower-battery | pack-56 | 104 mWh | 44.9 min |
| trimmer-string | pack-56 | 52 mWh | 89.7 min |
| trimmer-hedge | pack-56 | 60 mWh | 77.8 min |
| blower-leaf | pack-56 | 233 mWh | 20.0 min |
| chainsaw-battery | pack-56 | 200 mWh | 23.3 min |
| drill | pack-18 | 33 mWh | 45.5 min |
| saw-circular, grinder-angle | pack-18 | 133 mWh | 11.3 min |
| saw-recip | pack-18 | 100 mWh | 15.0 min |
| router-trim | pack-18 | 83 mWh | 18.1 min |
| jigsaw | pack-18 | 67 mWh | 22.4 min |
| sander-orbit | pack-18 | 50 mWh | 30.0 min |
| mower-gas | 910 mL | 200 µL | 75.8 min |
| mower-ride | 9,080 mL | 750 µL | 201.8 min |
| snow-single | 2,200 mL | 250 µL | 146.7 min |
| snow-two | 2,740 mL | 417 µL | 109.5 min |
| chainsaw-gas | 250 mL | 139 µL | 30.0 min |

The mower battery rate comes from 324 Wh / 52 minutes, or 6.23 Wh per minute. The trimmer rate comes from 140 Wh / 45 minutes. All other rates are chosen. A 280 Wh pack still covers the current 40-minute mowing job.

The fuel can holds 5,000 mL. At a chosen 0.75 g/mL it weighs 1,000 + 3,750 = 4,750 g when full, within the one-hand limit. Inventory has one fixed mass per definition, so it counts the can at its full 4,750 g. With the can in hand, left click on a stopped tank pours 100 mL/s, chosen to fill the 910 mL mower in 9.1 s. Pouring stops at a full tank or an empty can and transfers the smaller amount. With a pack in hand, left click on a compatible tool swaps packs. The charger adds 78 mWh/s to pack-56 (59.8 minutes from empty) and 40 mWh/s to pack-18 (37.5 minutes), both chosen as about an hour or less. It needs a live outlet, and no outlet owner exists yet.

Start delays are 0.3 s for battery machines, 0.8 s for gasoline push mowers, blowers of snow and chainsaws, and 1.2 s for the ride-on. The player can move while it starts. Blades and augers stop within 1.0 s on battery machines and 1.5 s on gasoline machines after a stop, release, fall or empty supply. All are chosen.

### Contact and wear

- A running chain, blade, trimmer line or auger touching a person deals one 50 DP `tool` blow for each separate contact. Contact must end for 0.5 s, chosen to prevent repeated hits from jitter, before another can land. No tool contact reaches damage-model today, so this item binds itself there as a producer. One blow puts a standing resident down. A second takes a resident with 100 health to 0 and leaves them critical, because tool blows are not in the knockout list. The mower deck's body and stopped tools use ordinary impact rules. Below 0.75 m/s an impact deals 0 DP.
- Every part has 100 CP in damage-model, registered with kind `prop` and a known material profile. At 0 CP it loses its function. A mower with a broken wheel can be dragged but not cut straight, and its yaw pulls 5° to that side. A broken blade cuts nothing. A broken handle releases the hands.
- Edge condition is an integer from 0 to 100. Work rate is multiplied by 0.5 + edge / 200, giving 0.5 at 0 and 1.0 at 100. Lose one point per 500 m² mown, per 20 s of chain cutting, or per 60 s of other blade cutting. A blade or chain hitting stone or metal loses 10. These values are chosen.

### Ladders, hose and wheelbarrow

Left click with a ladder places it. The step ladder opens to its 1,048 mm spread on ground within 3° of level, a chosen limit. The extension ladder leans at 75.5° and uses nine 304.8 mm steps from 3.658 to 6.401 m. For extended length L, support height is (L − 0.914) × sin 75.5° and base distance is height / tan 75.5°. The smallest setting gives 2.657 m and 0.687 m. The largest gives 5.312 m and 1.374 m. Choose the shortest setting that reaches the support. Outside that range the ladder stays in the hands.

The hose is 15.24 m long and connects to a tap within reach on E. Left click opens the nozzle. Flow is 15 L/min and reach is 6 m, both chosen for an ordinary garden tap. If the player walks past the hose's path length, it slips from the hands and stays on the ground.

The wheelbarrow tray is a bin of 900 × 620 × 304 mm, or 169.632 L, inside the 648 mm overall width. It has a 122,470 g limit and a chosen count limit of 40, because an Inventory bin needs one. A load beyond either limit stays outside. It spills when its roll passes 35°, a chosen limit.

### Snow discharge

The chute follows the camera yaw within 100° either side of the machine. Particles and deposited snow use launch speed sqrt(range × 9.81) at 45°. A 4 m range uses 6.26 m/s, the single-stage's 10.7 m limit uses 10.25 m/s, and the two-stage's 15.2 m limit uses 12.21 m/s. Range is the limit × min(1, collected depth / 100 mm). At 0 mm there is no discharge. Residents aim at their own yard and never at a person, car, window or road.

### Seasons, weather and hours

`suits(operation, conditions)` is a pure function that returns yes or the first failed reason. Residents obey it. The player can use any tool at any time and the world responds.

| Operation | Months or dates | Weather | Hours |
|---|---|---|---|
| mow, trim, edge | April–October | at least 10 °C, no rain, snow, storm or fog | sun at least 10° high |
| hedge | May–September | as mowing | as mowing |
| leaves by rake or blower | 9 October–4 December | at least 0 °C, no rain, snow or storm | sun above 0° |
| dig, wheelbarrow | April–November | at least 3 °C, no rain or storm | sun above 0° |
| water | May–September | at least 10 °C, dry | 06:00–22:00 |
| prune, chainsaw, ladder | all year | no rain, snow or storm, wind under 10 m/s | sun above 0° |
| shovel or push snow | any date with at least 20 mm lying | no storm | any |
| snow blower | any date with at least 50 mm lying | no storm | any |
| garage and workshop tools | all year | any, indoors | see below |

Mowing keeps the current `choreTime` gate exactly. Leaf dates follow Kitchener. The rest are chosen. Powered domestic tools also need local time from 07:00 inclusive to 21:00 exclusive, and from 09:00 on Sundays. Snow removal is exempt. Waterloo's hours are used in both cities because Kitchener's text could not be confirmed. The snow blower prefers homes that own one, and 20–49 mm is shovelled.

Snow depth is `snowDepthM` in environment-state, in metres. Without a measured weather report it never passes 0.05 m and exists only while snow falls, so residents rarely reach the 50 mm blower rule before snow-cover-accumulation supplies lying depth.

On 15 April snow tools move to the back of storage and lawn tools to the front. On 15 November they swap. Both dates are chosen. A tool in use, lent, stolen or moved by the player is skipped.

### Storage poses

| Pose | Used by | Rule |
|---|---|---|
| hang | rakes, shovels, trimmers, step ladder, loppers, hand saw | head up at 1.75 m, 50 mm between outlines |
| shelf | hand and power tools, packs, charger, can, hose | rests on its support footprint |
| bracket | extension ladder, pole saw | level, two supports 1.8 m apart |
| fold | mower-battery | upright on its rear with the bar folded |
| floor | other machines | wheels down with the bar folded where it folds |
| tip | wheelbarrow | nose down, 650 × 710 mm floor area |

Prove the poses in a chosen reference shed of 2.4 × 3.0 m inside with a 1.2 m door. Along the left wall, battery mower 0.684 + single-stage blower 0.840 + wheelbarrow 0.650 + two 0.100 m gaps = 2.374 m, which fits 3.0 m. Replacing the blower with the two-stage gives 3.022 m, which does not fit. The wheelbarrow then stands outside. On the right wall, leaf rake 0.610 + snow shovel 0.457 + digging shovel 0.216 + trimmer 0.381 + step ladder 0.595 + hedge trimmer 0.265 + five 0.050 m gaps = 2.774 m. The aisle is 2.4 − 0.710 − 0.265 = 1.425 m, above a chosen 0.9 m minimum. The 3.658 m ladder and the ride-on go in garages. The 1,181 mm ride-on is rejected at a 1.2 m door.

### Which households own what

Before home-workshops exists, `kit(household)` supplies a fixed reference draw. Compute FNV-1a 32-bit of `householdId|tools|key`, take it modulo 2,147,483,647, seed the existing `random` in `src/geo.ts` and use its first value. A household owns the item when the value is below its probability. The key is the model ID, except `yard`, `mower`, `mower-kind`, `trimmer` (string trimmer), `blower`, `snow`, `snow-kind`, `chainsaw`, `chainsaw-kind` and `handset`. Another spelling gives other counts.

A known home decides whether there is a yard. For homes not yet mapped, choose a yard with probability 0.70. Divide survey shares by 0.70 for yard homes so the city total still matches the survey. Yard probabilities are mower 0.8143, trimmer 0.6286, blower 0.4000, snow blower 0.4429 and chainsaw 0.1571. Chosen yard probabilities are snow shovel 0.95, leaf rake 0.90, hose 0.85, digging shovel 0.70, pruners 0.60, wheelbarrow 0.40, extension ladder 0.30 and hedge trimmer 0.30. Chosen probabilities for all homes are basic hand set 0.90, step ladder 0.70, drill 0.60, circular saw 0.30, reciprocating saw 0.15 and grinder 0.08.

The basic hand set is hammer, screwdriver, pliers, adjustable wrench, hand saw, tape and level. A battery machine brings its pack and charger, and a gasoline machine brings one fuel can. Wood tools stay more common than metal tools, as the direction requires.

Among mowers choose ride-on below 0.0400, gasoline below 0.5366, battery below 0.9007 and reel above that. The last three follow 60:44:12 after a chosen 4% ride-on share. Ride-ons need at least 1,000 m² of lawn, a chosen threshold, and otherwise become gasoline mowers. Snow blowers are single-stage below a chosen 0.60. Chainsaws are gasoline below 0.83.

A script ran this draw on the 1,000 households in the current population file. It gave 702 yard homes and these counts: mower 580, trimmer 436, blower 265, snow blower 277, chainsaw 127, snow shovel 663, leaf rake 635, hose 589, digging shovel 486, pruners 378, wheelbarrow 286, hedge trimmer 234, extension ladder 201, hand set 913, step ladder 695, drill 624, circular saw 325, reciprocating saw 136 and grinder 80. Mowers split into 30 ride-on, 274 gasoline, 225 battery and 51 reel before the lawn-size rule. Snow blowers split 164 and 113, and chainsaws 105 and 22.

## States and edge cases

- **Interrupted use.** Letting go, a hit, a fall or opening a scene stops the tool. Entering a vehicle and fast travel are refused today while the hands are full, so the player puts the tool down first. The blade slows first, the hands release and the tool stays where it is. Completed work stays completed.
- **Weather change.** Residents stop within 2 s of failed weather, finish the current stroke and return the tool. Today a yard resident and mower vanish in the same frame, so this is new in milestone 4. If the way is blocked, the tool stays outside and gets wet.
- **Empty supply.** The machine stops with its normal blade delay. Left click gives one failed start sound event and no damage. It can still be pushed.
- **Gone while in use.** If a tool is stolen, broken or taken between planning and arrival, the resident ends the chore and does not receive a copy.
- **Two people.** The first confirmed reservation wins. The other sees the tool taken.
- **Storage full or blocked.** Try the original pose, then other valid poses in the same store, then the nearest clear floor. Never delete or overlap a tool.
- **Running machine left alone.** Push machines, hedge trimmers and saws stop on release. The ride-on idles with its blade off until fuel ends or someone stops it.
- **Reload.** Restore tool, place, owner, fuel, charge, edge, part condition, ladder setting and chute angle. Restore every machine stopped. Resume no partial cut.
- **Offscreen residents.** Apply elapsed work and energy once by arithmetic from the chore receipt. The current path at 0.81 m/s and one long step must match many short steps.
- **Late model.** Keep the interactive definition and hide the item until its first level is ready. Do not show a box in its place. Discard a late result for a removed tool.
- **Failed model.** Report the ID once, keep the saved unit and retry on the next area load. Other tools continue.
- **Stop and restart.** Release grips, reservations, subscriptions and graphics. Keep Inventory units. Restart without copies or extra energy use.
- **Clock jump.** Join the clock with `clock.participate`, as damage-model does. Sleep and travel charge packs and pass seasons once. Machines do not run through a jump.
- **Boundaries.** 07:00 is allowed and 21:00 is not. A Sunday at 08:59 is not. 10 °C allows mowing and 9.9 °C does not. 4 December allows leaves and 5 December does not.

## Interfaces

Put runtime code and tests in `src/things/tools-and-yard-equipment/`, recipes and the check driver in `tools/things/tools-and-yard-equipment/`, and exports in `public/assets/things/tools-and-yard-equipment/`. Save under `waterloo.thing.1.tools-and-yard-equipment`, version 1. Do not list an unbuilt feature in `requires`, because a missing ID stops the host. `ctx.get` reaches only required features, so a later owner of snow, leaves, lawn, stems or stores requires this item and registers its adapter here. A setup error stops every feature and the map, so setup only validates and registers bundled data. Loading happens afterward, where a failure can stay with one model.

**Supplied functions**

- `catalogue(filter)`, `definition(id)`, `suits(operation, conditions)` and `kit(household)` return frozen data. `state(unit)` returns power, running, edge, parts and pose.
- `start`, `stop`, `refuel`, `swapPack`, `setPose` and `place` take an expected revision and return committed, refused or duplicate. Only `swapPack` and `place` also commit to Inventory. An unknown operation or ID throws a named error.
- `begin(unit, actor, operation, target)`, `sample(step)` and `finish()` produce a work receipt with a stable ID. Repeating a receipt has no effect.
- `subscribe` queues start, stop, contact, cut, empty, broken, taken and stored events with position and delivers them after the step. Nothing consumes them today. To let residents hear a machine, an adapter must send perception a noise event with an explicit range `R`, because it knows no mower or blower sound and rejects an unknown kind without one. Chosen ranges are 32 m for mowers and blowers and the existing 64 m for saws.

**Change to Inventory.** Milestone 2 adds an optional `carrier:'long'` to `Definition` in `graph.ts`. It replaces the 1,200 mm check with 3,700 mm and 16,000 g, sets grip 2 and skips the carried total. The `control` slot stays for cars only, because pushing uses Grips. All present Inventory tests must pass unchanged. If the change is not accepted, long tools stay in place with an unavailable interaction, while the rest work.

**What is saved where.** An Inventory definition has no field for fuel, charge, edge or settings, and Inventory saves an append-only journal that is replayed in full on load. So Inventory keeps only owner and place. This feature's own save keeps energy, edge, ladder setting and chute angle by unit ID, and damage-model keeps part CP. Commit each Inventory change first, then the tool record with the same receipt ID, and finish an interrupted pair on load. Every commit rebuilds the whole Inventory graph and calls its listeners at once, so work samples never commit there. Register a unit only when a store, a stage or a resident first needs it. All kits together would be over 13,000 units, and that cost is not measured.

**Controls.** Register the owner `tools-and-yard-equipment` with player-activity-state, using a policy that leaves movement free. Its hands load is kind `prop` with the unit ID. Arbitration then reports that ID as the current item, so register a `primary` offer with the same `item`. Do not rely on Inventory's `bindUse`: a taken unit is selected there only when its use is `life`, and a pushed machine is never selected. The grip profile `mode` list has no tool or machine entry. Start from its `shovel` profile for long tools and `stroller` for bars, or extend the list and its validator.

**Change to yard life.** Milestone 4 turns `YardLife` into a consumer of `mower-battery`. Four of its five yards mow, at homes 219955608, 220675430, 221151708 and 219956324. The fifth, 219956329, washes a car. The mowing people come from resident-model's `yard` role, belong to no population household and cannot be drawn by `kit`. Give each one mower whose Inventory owner is their resident-model household key. Keep the exports `yards`, `choreTime` and `pass`, the 65 m view limit, 1.25 m turn, 3 m straights and 0.81 m/s speed. Callers to keep working are `src/main.ts`, `character-animation/owners.ts` and `exposure-and-tonemapping/qa.ts`. Tests are `yard-life`, `environment-state` and `resident-model`. Pipeline references are `conformance.mjs`, `rebuild.mjs` and `public/assets/things/asset-pipeline/compatibility.json`. The car wash stays in YardLife. Once yard-and-driveway-work exists it owns schedules, and YardLife's schedule retires.

**Who decides**

Of the owners below, only inventory-and-ownership, damage-model and sound-asset-pipeline have code today. The rest are planned, and some have no spec.

- **inventory-and-ownership:** ownership, loans and theft records. It gets definitions and commands.
- **home-workshops:** household tool lists. `kit` is the fallback.
- **yard-and-driveway-work:** chore time and person. It gets `suits`, tool reservation and receipts.
- **everyday-motion-library, held-item-use:** body motion. They get grips, bounds and contact markers.
- **residential-lawns through lawn-grass-system:** cut and stripes. They get mowing segments for `stageTurf`.
- **snow-cover-accumulation, fallen-leaves:** snow and leaves. They get cleared width, depth and discharge.
- **seasonal-machine-sounds, sound-asset-pipeline:** sound. They get events and load.
- **damage-model:** damage. It gets contacts and part profiles.
- **vehicle-framework:** ride-on engine and seat. It gets the body, sockets and power row.
- **ladder-climbing:** climbing. It gets rung points and placed pose.
- **ladders-and-fire-escapes:** fixed and van ladders. It gets these two portable models.

If rules disagree, Inventory decides who has the object, the target owner decides whether work is accepted, and this item decides whether the tool can run.

**Hooks for dependants**

- **crime-catalytic-converter-theft:** `saw-recip`, `grinder-angle` and `wheel-wrench`, steel cutting receipts, and running events for noise.
- **crime-construction-site-theft:** the full catalogue, base values and pack identities.
- **job-landscaping:** mowing, trimming, edging, blowing, raking and digging samples, plus a discharge socket for thrown stones. It owns stripes, quality and stone damage.
- **job-golf-course-worker:** `rake-bunker` and the push binding. Its own greens mower can use the same control profile.
- **job-arborist:** pole saw, chainsaws, loppers and wood receipts. The chipper is its own.
- **quest-fix-it and job-handyman-tasks:** stable tool, target part, contact interval, cancellation and receipt.
- **woodworking-station:** handheld tools, tool level and pack state. Fixed saws and the lathe are its own.
- **garage-and-workshop-interiors, detached-garages and garden-sheds-and-outbuildings:** storage poses, outlines, supports and the fit function. They own pegboards, shelves and positions.
- **home-workshops and job-hardware-store-clerk:** `kit`, base values, loans and sale definitions. A sale also needs the seller's own rows through economy's `registerPrices`, each with a source link and date. This item registers none.
- **improvised-melee-weapons:** mass, length, grip and part profile.

**Fallbacks.** Without the furniture contract, validate the same record locally. Without held-item-use, use the held-prop reach pose and a fixed contact. Without a snow, leaf, stem, material or lawn owner, the tool still runs and uses energy but changes nothing and returns no receipt. Without the vehicle framework, the ride-on stays parked. Without a tap or outlet owner, the hose or charger can be placed but gives no flow or charge. Without sound owners, events remain silent.

## Coverage

The model total is 45, from 12 hand tools, 7 long yard tools, 2 ladders, 7 handheld power tools, 5 powered yard tools, 6 push or ride machines, and 6 supporting objects. The supporting objects are the wheelbarrow, hose, fuel can, two packs and charger.

The current map data has 47 `garage`, 1 `garages` and 71 `shed` blocks, for 119 possible stores. None has a generated interior. It also has 866 `house`, 24 `detached`, 4 `semidetached_house` and 55 `terrace` blocks, or 949 yard homes in total. Only two of the 1,000 population households resolve to a mapped home. The audit therefore reports "0 placed in generated garages and sheds" until their owners supply stores.

When stores and homes exist, the audit walks every one in both cities. It reports owned, placed, in use, lent, missing and unplaced items for each household, and those must sum to the kit. Until then the four existing mowing yards receive mowers, one parked reference kit is available in the check stage, and all 1,000 kits are tested as data.

## Art direction

Models are original, with invented maker names from fictional-vehicle-makes or no name. Do not copy a real product's shape, badge or colour identity. Use reproducible Blender scripts that export GLB.

Good models show how the object works. A mower has a deck, blade below it, axles, folding knuckles and a bag. A rake has separate tines, a ladder real rung gaps, and a drill a chuck, trigger gap and removable battery. Wear belongs at grips, edges and treads. Bad models have painted grilles, blades fused to guards, identical dirt everywhere, or handles that fingers cannot close around. Grip diameters are 28–36 mm, chosen to suit the resident hand, unless the held-prop profile is narrower.

Keep the existing mower's paint `ce3921`, graphite `30353a`, rubber `202327`, alloy `acb1ad` and safety amber `ffac27`. Give other families one of six chosen body tints: that red, green `4d6b45`, blue `3d5872`, yellow `c79a32`, grey `6b6f70` and dark teal `2f5553`. Outdoor tools carry dust, wet, grass, soil or snow through one overlay value from 0 to 1.

At running speed use a blurred disc for blades and lines. Keep the blade visible when stopped.

**Budgets per model.** Each is at or below the asset pipeline's class ceiling, using `small` for the first row, `prop` for the second and `body` for the machines, which exceed the 8,000 triangles and 8 draws of `prop`.

| Class | Models | L0 / L1 / L2 triangles | Draws |
|---|---:|---|---|
| longest side at most 500 mm | 21 | 2,000 / 500 / 100 | 2 / 1 / 1 |
| other tools, reel mower, wheelbarrow | 19 | 5,000 / 1,500 / 400 | 4 / 2 / 1 |
| mower-battery | 1 | 9,000 / 4,000 / 1,200 | 12 / 6 / 2 |
| mower-gas, snow-single | 2 | 12,000 / 4,000 / 1,200 | 12 / 6 / 2 |
| snow-two | 1 | 16,000 / 5,000 / 1,500 | 12 / 6 / 2 |
| mower-ride | 1 | 20,000 / 7,000 / 1,800 | 12 / 6 / 2 |

One of every model at L0 is 21 × 2,000 + 19 × 5,000 + 9,000 + 2 × 12,000 + 16,000 + 20,000 = 206,000 triangles and 21 × 2 + 19 × 4 + 5 × 12 = 178 draws. The chosen street worst case is one ride-on and five other machines at 16,000, or 100,000 triangles and 72 draws, plus 40 stored tools at L2, or 16,000 triangles and 40 draws. The total is 116,000 triangles and 112 draws.

These are planned figures, not measurements. The performance budget first allows a new item only 1 ms, 32 calls, 100,000 triangles and 32 MiB on the laptop, and 2 ms, 16 calls, 50,000 triangles and 16 MiB on the phone. The street case exceeds that. Before milestone 4 ships in ordinary play, a builder must measure it and either get a larger versioned allowance or batch stored tools and use lower levels until it fits. The other totals describe check stages.

**Textures.** Use a 512 × 512 atlas S for small models, because the pipeline limits that class to 512 pixels, and two 1,024 × 1,024 atlases, A and B. Each has base colour, normal and packed occlusion, roughness and metalness. As BC7 or ASTC 4 × 4 with mips, nine maps use 3 × 349,552 + 6 × 1,398,128 = 9,437,424 bytes, or 9.0 MiB. If compressed upload is not proven, count RGBA8 at 3 × 1,398,100 + 6 × 5,592,404 = 37,748,724 bytes, or 36.0 MiB. That exceeds both allowances, so atlas B stays unloaded until a machine is near and the phone uses half-size maps.

Atlas S gives each of 21 small models 64 × 128 pixels with a 4-pixel border. Its cells are 72 × 136, so seven fit in a row and three rows use 408 pixels. Atlas A gives 19 others 192 × 128 pixels with the same border. Its cells are 200 × 136, so five fit in a row and four rows use 544 pixels. Long handles overlap three equal lengths in the texture. A 1.5 m handle then has 192 / 0.5 = 384 pixels per metre. Atlas B gives a 512 × 512 quarter to each of mower-gas, mower-ride, snow-single and snow-two, with an 8-pixel border inside each quarter. The battery mower keeps plain materials.

**Detail distance.** At 540 pixels high and the game camera's 56° view, the projection scale is 270 / tan 28° = 507.8 pixels. Switch when model error is 0.25 pixels. L1 error is at most 3 mm, giving 0.003 × 507.8 / 0.25 = 6.09 m. L2 error is at most 12 mm, giving 24.37 m. The level-of-detail service chooses by projected size in pixels, not metres. Register each model with limits of 83.3 pixels per metre of its longest side for L1 and 20.8 for L2, rounded down. These also cover other heights and views. A machine in use keeps L0 inside 12 m, a chosen margin for its moving parts.

Review each batch beside `campus-bench` in the same light. While its approval is absent, label the review as calibration.

## Milestones

```json
[
 {"title":"Shared tool records and twelve hand tools","goal":"Define the catalogue format, build the 12 hand tools with three detail levels, and let the player take, use, store and reload them through Inventory."},
 {"title":"Long tools and portable ladders","goal":"Add the long carrier, seven long yard tools and two ladders, with doorway turning, safe set-down and ladder placement."},
 {"title":"Handheld power tools and battery charging","goal":"Build seven power tools, the 18 V pack and charger, with exact energy use, cutting rates and one receipt per completed cut."},
 {"title":"Push mowers and the existing mowing residents","goal":"Add the push carrier, battery, gasoline and reel mowers, fuel can and 56 V pack, and move the current mowing residents onto the shared mower."},
 {"title":"Blower, trimmers and chainsaws","goal":"Build five powered yard tools with ground, hedge, leaf and wood samples, single contact hits, wear and safe stopping."},
 {"title":"Snow blowers, seasons and permitted hours","goal":"Build both snow blowers with depth passes and aimed discharge, and apply the season, weather and hour rules to every operation."},
 {"title":"Ride-on mower, wheelbarrow and hose","goal":"Finish the catalogue with a drivable ride-on mower, a loadable wheelbarrow and a hose limited by its real length."},
 {"title":"Household kits and storage across both cities","goal":"Assign all household kits, fit them into every available garage and shed, swap them by season, and audit complete coverage in both cities."}
]
```

## Acceptance checks

These are instructions for the builder. None has been run. Yard Y, Bench B and both cameras were seen in the game at `3bf1df27`. No test controls exist yet.

Milestone 1 delivers `node tools/things/tools-and-yard-equipment/check.mjs --through N --out DIR`, to run on Ralph. It also delivers a localhost-only object named `walk.toolsQA`, which needs a getter in `src/main.ts`, and a capture-harness fixture registered with `registerCapture`. The object has `stage`, `step`, `read`, `audit` and `restore`. A control for an unbuilt milestone must throw. Each case sets the harness fields `when` and `seed`, and sets temperature through the existing `environment-state` fixture, because replacing `Date.now` does not move the game clock. Capture at 960 × 540, 56° and pixel ratio 1.

Each milestone supplies its own test objects: bench, door, ladder supports, pipe, log, leaves, snow layer, tap and shed. They have real collision, are removed by `restore` and vanish on reload. After a reload the driver stages the same IDs again before it reads saved units.

- **Yard Y:** `walk.go(633.00, -534.13, 0.2355, 0.20)` at 2026-07-18T14:00:00−04:00, Clear, 19 °C, seed 37. The yard centre is (630.84, −543.13), straight ahead. It is 3.3 m from house 219955609. Wide camera Y is at (645.00, −546.00), 7 m above ground, aimed at the yard centre. The 10 m test lane runs from (633.00, −534.13) to (633.00, −544.13), with no mapped house, tree or path on it.
- **Bench B:** Yard Y with a test bench 1.8 × 0.8 m and 0.9 m high, centred 1.2 m ahead at (632.72, −535.30). Wide camera B is at (635.50, −533.00), 2.5 m above ground, aimed at the bench top.
- **Snow yard S:** Yard Y at 2027-01-16T10:00:00−05:00, −5 °C, Clear and seed 37, with milestone 6's own drawn test layer of 100 mm of snow. Pinning `snowDepthM` alone gives a number but draws no snow under a clear sky.

Comparison rule **D** draws only the staged object, with the map hidden, and renders the same frozen object at full and reduced detail at each switch distance. Outline movement stays below 0.25 pixels. Inside the outline no pixel channel differs by more than 8/255. Within one pixel of the outline the limit is 64/255, from 0.25 × 255 = 63.75. Performance rule **P** takes the median of 31 renders with and without the staged objects after 60 warm-up frames. Added time is at most 2 ms, and triangles and draws stay within the stated totals.

1. Milestone 1, normal view. At Bench B place the 12 hand tools on the bench. Every tool is recognizable, rests within 1 mm of the bench and can be taken with E once the player is within reach. Take the hammer and expect one hammer in the right hand and an empty place on the bench.
2. Milestone 1, wide view and detail. Use wide camera B. Expect 12 tools, no overlap and at most 9 × 2,000 + 3 × 5,000 = 33,000 triangles and 9 × 2 + 3 × 4 = 30 draws. Apply D at 6.09 m and 24.37 m, and P.
3. Milestone 1, edge case. Take the loppers with an object already in the left hand. Expect refusal and no change. Save while holding the 600 mm level, reload, stage the same IDs and expect the same unit ID in one hand and no second level. Pass a copied definition without a grip to the validator and expect one named field error. Make one model file fail to load and expect the other 11 to appear.
4. Milestone 2, normal view. At Yard Y take the leaf rake and walk 5 m. Expect both hands within 5 mm of their grips, the same walking speed as with empty hands (1.93 m/s today) and no lawn intersection above 5 mm.
5. Milestone 2, wide view. From wide camera Y place the extension ladder against test supports at 2.657 m and 5.312 m. Expect lengths 3.658 and 6.401 m, base distances 0.687 and 1.374 m, and an angle of 75.5° within 0.1°. A support at 5.40 m is refused.
6. Milestone 2, edge case. With the usual 5,900 g load, take the 15,200 g extension ladder and expect acceptance. Carry it through a 0.9 m test door, then into a closed corner. Player position must match an empty-handed replay within 1 mm on every step. In the corner the ladder is set down 0.5 s after overlap exceeds 0.05 m. Definitions of 3,701 mm and 16,001 g are refused. All existing Inventory tests pass.
7. Milestone 2, detail and performance. Stage the nine models once. Expect at most 45,000 triangles and 36 draws. Apply D and P.
8. Milestone 3, normal view. At Bench B use the reciprocating saw on a 292.2 mm² test pipe. At 10 mm²/s expect separation at 29.2 s within one simulation step and one receipt. The saw has used 30 × 100 = 3,000 mWh if it is stopped after exactly 30 running seconds.
9. Milestone 3, wide view and detail. From wide camera B show the seven tools, charger and pack. Expect at most 9 × 2,000 = 18,000 triangles and 18 draws. Check that the pack is absent from a tool after removal. Apply D and P.
10. Milestone 3, edge case. Start the drill with 32 mWh, below its 33 mWh second. Expect it to stop with 0 mWh and never a negative value. Release a cut at 15 s, reload and expect no receipt, unchanged pipe and spent energy retained. Repeat a finished receipt and expect no second cut.
11. Milestone 4, normal view. At Yard Y take hold of the battery mower, start it and have `step` move the player round the 13.854 m circuit at 1.4 m/s. Expect about 13.854 × 0.53 = 7.343 m² swept before overlap, both hands on the bar and a visible stopped blade within 1.0 s of stopping. At today's 1.93 m/s walk expect 5.326 m², and at 3.0 m/s expect 3.427 m². These areas are emitted samples. Grass changes only once a lawn owner exists.
12. Milestone 4, wide view of residents. Set `when` to 2026-07-18T17:40:00−04:00, minute 1,060, Clear at 19 °C, with the player at Yard Y. From wide camera Y expect the resident of 219955608 to start mowing. The same test at minute 1,059 shows no mower in use, and minute 1,100 ends the job. Path, 0.81 m/s speed and hand positions match the existing tests.
13. Milestone 4, edge case. In the setup of check 12, have `step` pass rain to the yard while the resident mows. Expect the resident to stop within 2 s and the hands to release after the blade stops. Fill an empty 910 mL tank from a full can and expect 4,090 mL left after 9.1 s. Run a player's mower at 5.8 m/s into a test wall and expect the hands to release at 0.25 m separation with no loss of player movement.
14. Milestone 4, detail and performance. Show the three mowers, can and pack together. Expect at most 9,000 + 12,000 + 5,000 + 2 × 2,000 = 30,000 triangles and 12 + 12 + 4 + 4 = 32 draws. Apply D and P. All yard-life, environment-state and resident-model tests pass.
15. Milestone 5, normal view. At Yard Y cut a 200 mm test log with the gasoline chainsaw. Expect 31,416 / 8,000 = 3.9 s, two resting pieces and one receipt. Move the blower across test leaves and expect no leaf to move beyond its 4 m reach.
16. Milestone 5, wide view, detail and performance. From wide camera Y use all five tools with five test actors. Expect no duplicate tools and at most 25,000 tool triangles and 20 draws. Apply D and P to the tools.
17. Milestone 5, edge case. Hold a running trimmer against the shin of a test resident with 100 health for 2 s. Expect one 50 DP hit, 50 health left and the resident down. Separate for 0.5 s and touch again. Expect 0 health and the critical state, then restore the resident. A stopped line gives no tool blow. Disconnect the test wood owner and expect the chainsaw to run with no cut, receipt or error.
18. Milestone 6, normal view. At Snow yard S have `step` push the single-stage blower along the 10 m test lane at 1.0 m/s. Expect 10 × 0.533 × 0.100 = 0.533 m³ of loose snow cleared and discharge toward the camera direction within 10.7 m. Repeat over the cleared strip and expect no discharge.
19. Milestone 6, wide view, detail and performance. From wide camera Y in Snow yard S show both blowers, each with a cleared strip of its own width. Expect at most 28,000 triangles and 24 draws excluding snow. Apply D and P.
20. Milestone 6, edge case. Set the test layer to 231 mm of snow and expect two single-stage passes. Evaluate every operation at each season, temperature and hour boundary. Powered mowing at 06:59 and 21:00 is refused, Sunday 08:59 is refused for the hour, and 5 December refuses leaves. Snow removal at 05:00 is accepted.
21. Milestone 7, normal view. If vehicle-framework is built, use it. Otherwise milestone 7 supplies a test-only driving adapter inside `walk.toolsQA`, and the report says that ordinary play cannot drive the machine yet. At Yard Y mount the ride-on with E, drive the 10 m test lane at 2.2 m/s and dismount. Expect 10 × 1.067 = 10.67 m² swept, turning wheels, and a stopped blade within 1.5 s of leaving. The machine idles until stopped.
22. Milestone 7, wide view, detail and performance. From wide camera Y show the ride-on, loaded wheelbarrow and hose. Expect at most 20,000 + 5,000 + 2,000 = 27,000 triangles and 12 + 4 + 2 = 18 draws, excluding the load and extended hose. Apply D and P.
23. Milestone 7, edge case. Load exactly 122,470 g in at most 40 test blocks and expect acceptance, then add 1 g and expect refusal. Connect the hose to the test tap, carry it 15.24 m along its path and one step farther. Expect it to leave the hands without stopping the player. Run without the driving adapter and expect a parked ride-on with no error.
24. Milestone 8, normal view and wide view. At Yard Y stage the 2.4 × 3.0 m reference shed centred at (632.50, −549.00), with its door toward positive z. It clears the mowing path by about 2 m and the mapped tree at (632, −552). From inside its door, and then from wide camera Y with the roof and near wall hidden, expect the 2.374 m left wall, the 2.774 m right wall and the 1.425 m aisle. Every item can be taken and returned without moving another.
25. Milestone 8, edge case. Replace the single-stage blower with the two-stage and expect 3.022 m to be rejected and the wheelbarrow to stand outside. Cross 15 November with the rake lent and expect only stored items to swap. Save, reload, stage the same IDs, stop and restart 100 times and expect the same unit IDs and no growth in graphics memory.
26. Milestone 8, coverage. Run all 1,000 household draws twice in opposite order. Expect the counts under "Which households own what", including 580 mowers and 277 snow blowers. Every item in every available store is placed, in use, lent, missing or listed as unplaced. With no store owner installed the report says 0 placed in generated garages and sheds.
27. Milestone 8, performance and detail. Stage all 45 models and expect at most 206,000 triangles, 178 draws and 9,437,424 bytes of compressed atlas textures. Then stage the street case and expect at most 116,000 triangles and 112 draws, or the lower figures of the accepted performance allowance. Apply D. Whole-game frame time stays within the performance budget at 20 ms on the laptop and 35 ms on the phone, 95th percentile.

## Out of scope

- Everything that "Who decides" gives to another item, and thrown stone damage.
- Garage and shed buildings, doors, shelves, pegboards and wall hose reels.
- Fixed workshop machines, golf greens mowers, wood chippers, snow ploughs, trailers and contractor vehicles.
- Repair recipes, shops, and police or witness decisions after an event is reported.
