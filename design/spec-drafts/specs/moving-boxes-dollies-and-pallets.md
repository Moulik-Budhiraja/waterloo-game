# Boxes, dollies, carts and pallets

## Summary

This item adds the objects people use to move goods: cardboard boxes, a hand truck, a furniture dolly, a flat cart, two wooden pallets and a roll of pallet wrap. Boxes hold real Inventory items, open and close, stack, crush, get wet and burst. Carriers take a real load whose mass changes how they start, stop, tip and spill. They serve residence move-in days, store stockrooms and, once interiors exist, warehouses.
## References

All pages were read on 24 December 2026. "Extract" means the page could not be opened and only search result text was read. No footage was timed for this spec.

### Boxes

- [U-Haul small box](https://www.uhaul.com/MovingSupplies/Boxes/Standard-Sized-Moving-Boxes/Small-Moving-Box/?id=3245). 16-3/8 × 12-5/8 × 12-5/8 inches inside, 1.5 cubic feet, about 1 lb, rated 65 lb, 32 ECT board. Take `box-s`.
- [U-Haul medium box](https://www.uhaul.com/MovingSupplies/Boxes/Standard-Sized-Moving-Boxes/Medium-Moving-Box/?id=2793). 18-1/8 × 18 × 16 inches, 3 cubic feet, about 1.7 lb, flat size 36-1/4 × 34-1/2 × 3/8 inches. Take `box-m` and the flat state.
- [U-Haul large box](https://www.uhaul.com/MovingSupplies/Boxes/Standard-Sized-Moving-Boxes/Large-Moving-Box/?id=2753). 18 × 18 × 24 inches, 4.5 cubic feet, about 2.2 lb. Take `box-l`.
- [Box compression guide](https://engicalchub.com/guides/box-compression-guide/), reviewed 22 July 2026. McKee formula, C-flute caliper of 0.156 inches, a 3:1 safety factor, and 40 to 50 percent of strength left at 90 percent humidity. Take the stacking limits and the wet factor.
- [ISTA 1A drop heights](https://www.hqts.com/all-you-need-to-know-about-ista-1a-package-testing/), extract. 760 mm up to 21 lb, 610 mm up to 41 lb, 460 mm up to 61 lb and 310 mm up to 100 lb. Take the drop a sound package should survive.

### Carriers, pallets and wrap

- [Magliner hand truck](https://www.magliner.com/111-aa-1060), extract. 50 × 21 × 18 inches, 24 lb, 14 × 7-1/2 inch nose, 10 inch pneumatic wheels, 500 lb rating. Take the hand truck.
- [Hardwood dolly with carpeted ends](https://www.globalindustrial.com/p/hardwood-dolly-with-carpeted-ends-deck-30-x-18-1000-lb-capacity), extract. 30 × 18 × 5 inches, 16 lb, 3 inch swivel casters and 1,000 lb. Take the furniture dolly.
- [ULINE H-5035 platform truck](https://www.uline.com/Product/Detail/H-5035/Platform-Trucks/Rubbermaid-Plastic-Platform-Truck-24-x-48). 24-1/4 × 48-1/8 inch deck, handle 41-1/2 inches from the ground and 29 inches above the deck, 8 inch wheels, two swivel and two rigid, 71 lb, 2,000 lb rating. Take the flat cart.
- [CHEP Canada stringer pallet](https://www.chep.com/ca/en/product/pooled-wood-stringer-pallet-canada-48-x-40-inches-0400x). 1,220 × 1,016 × 143 mm, nine top and five bottom boards, three stringers, 2,800 lb, partial four-way entry. Take the board layout.
- [CHEP block pallet](https://www.chep.com/us/en/products/pallets/pooled-wood-block-pallet-north-america-48-x-40-inches). 1,219 × 1,016 × 141 mm, full four-way entry. The 29 kg mass and the 370 × 90 and 318 × 106 mm openings come from an extract. Take the fork openings.
- [CCOHS handcart guidance](https://www.ccohs.ca/oshanswers/ergonomics/push2.html), revised 25 September 2024. Two-wheel carts to 114 kg, four-wheel carts to 227 kg, 320 N to start, 230 N to keep moving, handles 91 to 112 cm high. Take these limits.
- [Rolling resistance guide](https://casterhq.com/blogs/engineering-specifications/rolling-resistance), reviewed 2 July 2026. 0.025 to 0.05 for polyurethane and 0.04 to 0.06 for pneumatic, multiplied by 1.0 to 1.2 on concrete, 1.8 on rough asphalt and 2.5 to 3.5 on carpet. Take these values.
- [Lantech on pallet wrapping](https://www.lantech.com/how-does-pallet-wrapping-work/), 14 December 2026. Two or three bottom wraps, 50 percent overlap, loads that withstand 0.8 g forward. Take all three.
- [Hand stretch film](https://www.pack-secure.com/pallet-wrap-18-x-1500-80-gauge-plastic-wrap.html), extract. 18 inches × 1,500 feet and 80 gauge. Take the roll.

### Waterloo

- [University of Waterloo move-in guide](https://uwaterloo.ca/campus-housing/movein-guide), undated page for fall 2026. 3 to 6 September 2026, unloading zones and move-in carts. It does not show the carts, so the flat cart is a chosen match.
- [Move-in weekend in Waterloo Region](https://ca.news.yahoo.com/move-weekend-waterloo-region-guelph-100000545.html), CBC through Yahoo, 3 September 2026. More than 5,000 Waterloo students over four days. Take the season's scale.

### Games

- [Moving Out](https://store.steampowered.com/app/996770/Moving_Out/), 28 April 2020. Its store text describes small boxes for one person and large items for two. Take that difference, not the throwing.
- `design/specs/work-task-kit.md` already measured Supermarket Simulator's carton pickup. Use its reach timing.

## Player experience

In a good move, the player puts twelve books in a box, sees them rise inside and tapes the flaps. The box is heavy, so the player slides a hand truck under it, tips it back and walks it to the lift. A cart with six boxes is slow to start and needs room to stop. If it hits a wall, the top boxes keep moving and land on the floor with their contents inside.

A bad version has boxes that always look full, a cart that moves at one speed whatever is on it, or a stack that shakes by itself. It is also bad if a spill deletes the contents.

The player can tell weight before lifting. A full box sags 4 mm at the base and shows its handwritten room name.

Players will also throw boxes, stand on them, ride a cart, cut somebody's wrap and steal a loaded hand truck. The same mass, strength and ownership rules apply.

## Behaviour and numbers

### Models

Sizes are length × width × height in millimetres. Safe top load is one third of the McKee strength. For `box-m`, 5.87 × 32 × √(0.156 × 72) = 629.5 lbf, or 2,800 N. One third is 933 N, which supports 95.1 kg.

| Model | Size | Empty mass, g | Inside volume, L | Safe top load, kg |
|---|---:|---:|---:|---:|
| `box-s` | 416 × 321 × 321 | 454 | 42.9 | 85.4 |
| `box-m` | 457 × 457 × 406 | 771 | 84.8 | 95.1 |
| `box-l` | 457 × 457 × 610 | 998 | 127.4 | 95.1 |
| `box-xl` | 610 × 457 × 610 | 1,250 | 170.0 | 102.8 |
| `carton-s` | 305 × 305 × 305 | 340 | 28.4 | 77.7 |
| `carton-m` | 406 × 305 × 305 | 400 | 37.8 | 83.9 |

The mass of `box-xl` is chosen from its larger board area. The masses of the two store cartons are chosen. The 400 g value matches `carton-small` in `garage-and-workshop-interiors`. `carton-l` in `back-of-house-rooms` and `carton-medium` in `garage-and-workshop-interiors` are aliases of `box-m`. `carton-small` is an alias of `carton-m`. An alias shares the model and does not create a second type. The garage spec gives `carton-medium` 600 g and a one-hand grip. The records here win: 771 g and two hands.

| Carrier | Size | Mass, g | Wheels | Structural rating, kg | Limit by hand, kg |
|---|---:|---:|---|---:|---:|
| `hand-truck` | 533 × 457 × 1,270 | 10,886 | Two, radius 127 | 227 | 114 |
| `furniture-dolly` | 762 × 457 × 127 | 7,257 | Four swivel, radius 38.1 | 454 | 227 |
| `flat-cart` | 1,222 × 616, handle 1,054 | 32,205 | Two swivel, two rigid, radius 101.6 | 907 | 227 |
| `pallet-stringer` | 1,219 × 1,016 × 143 | 24,000 | None | 1,270 | Drag only |
| `pallet-block` | 1,219 × 1,016 × 141 | 29,000 | None | 1,270 | Drag only |

The hand truck nose is 356 × 191 mm. The cart deck is 318 mm high. The stringer pallet mass comes from 0.0400 m³ of boards at a chosen 600 kg/m³. The `wrap-roll` is 457 mm wide, holds 457.2 m of 20 µm film and has a mass of 4,082 g when full. Film counts as 8.41 g/m, at a chosen density of 920 kg/m³. The rest is the core.

### Filling and closing a box

Each box has one Inventory `Bin`. Its usable volume is 0.70 of the inside volume. This is chosen because real objects leave gaps. Its mass limit is 29,484 g, the published 65 lb. The bin accepts an item only if one allowed rotation fits the opening. A `Bin` needs `inside`, `opening`, `grams`, `volume` and `count`, all whole numbers in mm, g and mm³. For `box-s`, `volume` is 30,006,000. `count` is 64 for every box, which is chosen.

The visible fill level is the sum of the contents' bounding volumes divided by the usable volume. The top layer shows the actual last eight items at their real models. Lower items are a plain filled layer that takes its colour from the actual contents. An empty box shows its bottom flaps.

For example, a test book is 240 × 170 × 40 mm, 1.632 L and 1,200 g. Twelve books in a `box-s` use 19.584 of 30.006 L, or 65.3 percent. The level is 209.5 mm above the base. The mass is 12 × 1,200 + 454 = 14,854 g. Eighteen books use 29.376 L. A nineteenth would need 31.008 L and is refused as full.

A box is `flat`, `open`, `closed`, `taped` or `burst`. It can also be creased or wet. Raising a flat box takes 1.2 s, folding the flaps takes 0.8 s, taping takes 1.4 s and cutting tape takes 0.7 s. These times are chosen. The state changes at the last visible contact, and moving before that cancels and leaves the old state.

A `flat` box measures 921 × 876 × 10 mm. A nonempty box cannot be flattened. Closed boxes can be opened again. Taped boxes need a cut or a 2.0 s tear by hand, which is chosen.

### Contents drawn for placed boxes

Placed boxes have real child items. The draw is seeded by the permanent box ID.

| Contents | Share of home boxes | Packed density, kg/L | Usual box | Typical total |
|---|---:|---:|---|---:|
| Books and paper | 20% | 0.40 | `box-s` | 17.6 kg |
| Kitchen things | 25% | 0.15 | `box-m` | 13.5 kg |
| Clothes | 30% | 0.10 | `box-l` | 13.7 kg |
| Bedding | 15% | 0.05 | `box-xl` | 9.8 kg |
| Mixed small things | 10% | 0.15 | `box-m` | 13.5 kg |

All shares and densities are chosen. Density is per litre of the full inside volume. The totals include the empty box. One box in 20 is overpacked, such as 34 kg of books in a `box-m`. That box exceeds the published rating, so its bottom splits on the first unsupported lift of 0.10 m or more. A hand truck supports the bottom and can move it safely.

### Lifting and carrying by hand

This item uses `pick-up-and-hold` for reach, grip and refusal order. A box needs two hands. One person can hold up to 20,000 g and 1,200 mm. Inventory counts everything held or worn against that mass, not only the box. With nothing else carried, a `box-s` with 16 test books is 19,654 g and lifts. With 17 books it is 20,854 g and is refused as too heavy.

A new player already carries 5,900 g: wallet, backpack, phone, two helmets and a bag. That leaves 14,100 g. In normal play the same box lifts with 11 books, at 13,654 g, and is refused with 12, at 14,854 g. A typical book box therefore needs a carrier, or the player must first put things down. When the box alone is under 20,000 g, the refusal says "carrying too much", not "too heavy". `carry-heavy-objects` later owns two-person lifts and slower walking. Until then boxes do not change walking speed.

Running with a box over 10,000 g is not available, which is chosen. Nothing today lets a feature limit running: `player-activity-state` owners control only their own requests, and the speed caps in `player-controller/requests.ts` accept only two ground coating owners. Milestone 2 must add a `pace(owner,cap)` request there, in m/s. The lowest cap wins, and the owner releases it. Full movement returns on the same update as the release. While a box or handle is held, the item publishes a hands load of kind `prop` with `hands:2`. The player then cannot punch, and left click reaches this item.

### Stacking and crushing

A player can place a box when its bottom would be no more than 1.50 m above their feet. This is chosen from a comfortable raised reach for the 1.74 m player. The support must cover at least 60 percent of the base and include the point below the centre of mass.

Up to three loose boxes remain separate physics bodies. A stack of four or more becomes one column body after it settles. "Solver evidence" below gives the reason. Each box is still a separate Inventory item and can be taken from the top.

Merging must register a new body and retire the old ones in one queued step. `replaceParts` alone is not enough: a body's position is its mass centre, and `replaceParts` leaves that point where it was. The new body starts at the combined mass centre with the combined velocity and spin, and each part's `share` is proportional to its mass. Links to an old body are made again. If registration fails, the old bodies stay. Splitting works the same way in reverse.

A box carries the total mass above it, multiplied by these factors:

- A taped or closed box has a strength factor of 1.0, and an open box has 0.30.
- Each crease multiplies strength by 0.75, down to a minimum of 0.40.
- A wet box has a factor of 0.45. A box becomes wet after 300 s of rain in the open, or 60 s standing on ground with a `surface-weather-layer` wetness of 0.8 or more. Wetness there runs from 0 to 1. No service gives water depth. Times are simulation seconds. It dries in 6 game hours, but keeps its stain.

The 0.45 is the middle of the sourced range. The other values are chosen. When the load exceeds the limit for 0.25 s, the box crushes over 0.80 s and loses 35 percent of its height along one seeded side. The boxes above tilt with it and fall if their centre leaves the support.

For example, a wet `carton-m` holds 83.9 × 0.45 = 37.8 kg. Four 10 kg cartons above it are 40 kg, so it crushes. A 106.8 mm loss across the 305 mm side gives a 19.3 degree tilt. The four-high column falls beyond atan(152.5 / 610) = 14.0 degrees. If the loss is across the 406 mm side, the tilt is 14.7 degrees and the limit is 18.4 degrees, so the column leans and stays.

### Drops

The drop ratio is fall height divided by the ISTA height for that mass.

| Ratio | Result |
|---:|---|
| Up to 1 | Corner scuff |
| Above 1, up to 3 | One crease and a dented corner |
| Above 3 | Tape or bottom seam splits, and the contents spill |

An 8 kg box dropped 1.40 m has a ratio of 1.84. A 12 kg box dropped 1.40 m has 2.30. A 19 kg box dropped 1.40 m has 3.04 and bursts. A 12 kg box dropped 4 m has 6.56 and bursts. The two limits are chosen so a normal dropped box survives and a fall from a floor above does not.

Contents receive 0.35 of the contact speed while the box stays closed, chosen to represent padding. Their own damage rules decide the rest. A burst creates at most 12 separate visible items. Any others stay together in the torn box, so nothing is lost.

### Settled loads on carriers

Every box on a carrier is its Inventory child. Once the load has been still relative to the deck for 0.50 s, this item merges the carrier and its load into one body, using the method under "Stacking and crushing". The body uses the exact total mass, centre and inertia. Its collision keeps one hull per box column.

`canLoad` checks these limits in order: closed or blocked space, support, structural rating, hand limit, height and balance.

- The flat cart holds two columns of `box-m`, three high. The load centre is 0.318 + 0.609 = 0.927 m, below the 1.054 m handle, as the CCOHS guidance asks. A fourth layer moves it to 1.130 m and is refused.
- The dolly's load top may reach 1.40 m (chosen).
- The hand truck's load may not pass its 1.27 m frame. It holds three `box-m`, three `box-s`, two `box-l` or four `carton-m`.
- A pallet load may reach 1.829 m in total, matching `liquor-beer-and-cannabis-stores`.
- Empty pallets stack ten high, or 1.43 m. This is chosen.

### Slipping, tipping and spilling

Friction between cardboard surfaces is 0.50, which gives a sliding limit of 4.905 m/s². Cardboard on a wood or hard plastic deck is 0.548. A pallet on a hard floor is 0.60. These come from the physics service's `paper` and `hard` materials. There is no cardboard, carpet or asphalt material: walkable ground is `turf`, `road` or `hard`.

For a sudden speed change Δv, a loose load slides Δv² / (2µg). The evaluator uses the lowest friction in the load.

- A slide of up to 0.05 m is absorbed and not shown.
- A larger slide moves the load by that distance as one committed shift, if its centre stays on the deck.
- The load spills if its centre leaves the deck or if Δv passes the tip speed.

The tip speed is √(2gΔh × (4/3)(h² + b²)) / h. Here h is half the column height, b is half its depth and Δh = √(h² + b²) − h.

| Load | Tip speed, m/s | Steady limit, m/s² |
|---|---:|---:|
| One `box-m` | 2.467 | 11.04 |
| Two high | 1.436 | 5.52 |
| Three high | 1.112 | 3.68 |
| `carton-m`, five high, unwrapped | 0.641 | 1.96 |
| Full wrapped pallet, five layers | 2.123 | 5.89 |

At 1.0 m/s, a three-high cart load slides 0.102 m and stays, because the deck has 0.154 m free at each end. At 1.93 m/s it falls. A 20 mm door sill costs a cart about 0.686 m/s, which gives a 0.048 m slide, so a careful player can cross ordinary sills.

A spill releases at most 12 bodies. A load of n boxes makes clusters of ceil(n / 12) boxes. A full 45-carton pallet therefore makes 12 clusters of up to four. Each cluster separates into sleeping single boxes when it stops. This item may have at most 16 awake loose bodies. A further spill waits in its leaning pose for up to 1.0 s until earlier bodies sleep. It then falls as four larger clusters, which keeps the total at 16.

### Pushing without `push-wheeled-things`

This fallback works until `push-wheeled-things` takes over steering and wobble. The mass and load rules stay the same.

The physics service has no wheels. Only registered cars roll. This item must add a carrier step with `beforeStep`: each wheel is a contact point with its own low-friction material, and `forceAt` and `torque` apply rolling resistance, sideways grip, pushing, turning and braking. The step finds the floor value from the ground under each wheel: `ground-surfaces.groundAt` outdoors, the room's finish record indoors, and concrete when neither answers.

The player already pushes any loose body by walking into it, with no 320 N limit. That stays for a carrier nobody holds. While the player holds the handle, contact between that player and that carrier must be off. Milestone 4 adds that exclusion, and it ends on release only when the two no longer overlap.

E at the handle takes hold in 0.35 s, and E again lets go. The player pushes with up to 320 N to start and brakes with up to 230 N. The target speed is 1.93 m/s, the normal walk. Holding Shift raises it to 3.20 m/s, below the normal run of 5.8 m/s. The player's pace is capped to the handle's actual speed through `pace`. Turning uses up to 64 N·m and 1.2 rad/s. The grip time, Shift speed and turning values are chosen.

Resistance is mass × g × carrier value × floor value. The carrier values are 0.035 for the cart, 0.045 for the hand truck and 0.050 for the dolly. The floor values are 1.0 on concrete and tile, 1.8 on asphalt, 3.0 on carpet and 6.0 on grass. The grass value is chosen.

| Cart total | Time to 1.93 m/s on concrete | Braking distance |
|---:|---:|---:|
| 32.205 kg, empty | 0.201 s | 0.249 m |
| 104.205 kg, six 12 kg boxes | 0.708 s | 0.730 m |
| 232.205 kg | 1.865 s | 1.396 m |

Letting go does not brake the cart. On level concrete it rolls up to 5.42 m. On an 8 percent ramp it accelerates at 0.440 m/s² and covers 4 m in 4.26 s. On the 5.1 percent asphalt grade at Village 1 it stays still, because its resistance equals a 6.3 percent grade. A parked cart has a foot brake, set with left click at the handle in 0.30 s, chosen, which holds it on grades up to 12 percent.

A 20 mm sill needs W√(h(2r − h)) / (r − h) from rest, where W is the weight on the axle. One axle carries half the cart. At 80.205 kg it needs 292 N and crosses. At 232.205 kg it needs 845 N and sticks. With speed, the cart crosses and loses the energy needed for the climb.

### Hand truck

Left click with the nose facing a box loads it. The nose slides under in 0.60 s, chosen, and the frame tips back 35 degrees in 0.45 s, also chosen. Loading needs 0.60 × 0.60 m of clear floor and works on a box that is too heavy to lift. Every left click action here must be a `self` offer in the `primary` slot with the held item's ID. A `primary` offer with a place in space only names a target and does not act.

The box centre is 0.2885 m from the axle. The balance angles for one, two and three `box-m` are 71.6, 44.0 and 29.9 degrees. At the 35 degree carrying tilt, the handle force is 18.7, 13.4 and −16.0 N. All three are easy to hold. These figures use 12 kg boxes and leave out the truck's own mass. Tipping a 114 kg load back from upright needs 283 N at the handle, below the 320 N limit.

A 180 mm stair is higher than the 127 mm wheel radius. The fallback stops at the first step, stands the hand truck up and offers normal lifting for boxes of 20 kg or less. `push-wheeled-things` owns stairs.

### Pallets and wrap

One person cannot carry a pallet. E at an end lifts that end and drags it. The stringer pallet needs 118 N to lift and 71 N to drag. The block pallet needs 142 N and 85 N. Only pallets with a load of 40 kg or less can be dragged, which is chosen. Dragging speed is at most 1.20 m/s, chosen.

The test load is three by three cartons, five high. That is 45 `carton-m` at 10 kg, 450 kg on a 24 kg pallet, 1.668 m high.

Holding left click with a wrap roll while walking around a load applies film. The roll follows the player's actual path. A turn counts after 360 degrees within 1.20 m of the load. The first two turns go around the base and the pallet. Each later turn rises 228.5 mm, which is a 50 percent overlap, and one turn finishes the top. The test load needs 2 + 5 + 1 = 8 turns.

At a 0.45 m offset one turn is 7.10 m of walking, so eight turns take 29.4 s. They use 34.1 m of film, or 287 g. One roll wraps 13 such loads. Letting go stops the film at the exact place reached. Continuing within 0.50 m of the loose end resumes it.

An unwrapped layer holds 0.5 g. Each turn over it adds 0.10 g, up to three turns and 0.8 g. A joint between layers counts as tied after two turns. At an 0.80 m/s stop, an unwrapped load passes its 0.641 m/s tip speed and falls. A wrapped load slides 0.64 / (2 × 0.8 × 9.81) = 0.041 m and stays. At a 1.93 m/s stop the wrapped load shifts 0.237 m as one unit, stays on the pallet and loses half of its film strength.

A knife cuts all film on one side in 1.0 s. Tearing by hand takes 2.0 s. Both are chosen. Cut film becomes one scrap item with the correct mass, and loose cartons then use the unwrapped rules.

### Contact with people and objects

A moving carrier has the full mass of its load in the physics service. For contact with a person the physics service already passes the actual impulse to its fall and damage bridge. This item sends nothing itself, so no hit counts twice. The bridge ignores closing speeds below 0.75 m/s and contact with a fixed body. A person is offered a fall at a velocity change of 3.2 m/s. The cart loses the same momentum, and its load is evaluated for the resulting Δv.

- A box dropped on a person moves both bodies and uses the same drop damage. A held box is dropped if the holder is knocked down.
- Glass and doors receive the real impulse. If glass breaks, the carrier continues with the momentum left.
- Walls, posts and parked vehicles stop the carrier. An empty box is pushed aside.
- A cart cannot pass a closed door. Its 616 mm width fits a clear door opening of at least 660 mm, leaving 22 mm on each side.
- Standing on a taped `box-m` is possible up to 95.1 kg. An open one holds 28.5 kg and crushes. Its contents take the remaining load.
- A person can ride a cart or dolly. Their mass counts toward the limit, and a stop over 3.0 m/s² makes them lose balance and step off. This limit is chosen. Moving floors fully carry the player only on driven decks such as lifts, so milestone 4 must test a free cart. Only the transport owner may publish a `support`, so this item does not.

### Solver evidence

The physics code was run by itself in Node on a Windows computer, not in the game or on Ralph.

- Three loose 12 kg `box-m` slept after 0.742 s. Stacks of four, five and six did not sleep within 4 s and leaned 6, 54 and 80 mm. So taller stacks merge.
- Forty-five loose cartons took a mean of 56 ms per 1/120 s step. The same load as one body took 0.98 ms and slept after 0.53 s.
- Twelve tumbling cartons took a mean of 3.89 ms per step and slept after 3.80 s. Sixteen took 6.05 ms and did not sleep within 5 s. So a spill has at most 12 bodies.
- A cart pushed with 320 N reached 1.92 m/s in 0.208, 0.533 and 1.858 s at 32.205, 80.205 and 232.205 kg.

## States and edge cases

**One press.** A press reserves the box or carrier, moves the player to the grip, and commits at visible contact. The reservation is a `player-activity-state` action with a target. Moving away before contact cancels it. If a character already uses the object, the prompt says "In use". The reservation ends on commit, cancel, knockdown, death or after 3.0 s without contact.

**Late results.** Each action keeps the Inventory revision from its start as a stale check. At contact it calls `preview` again and commits with a copy of `plan.expected`, which lists every affected unit. If the item moved, sold or burst meanwhile, the commit is refused, the hands return in 0.20 s and nothing changes. A change to several boxes is one request, or each commit would make the next one stale. Inventory refuses commits from its subscribers as `busy`, so this item queues them for its next update.

**Models not loaded.** The physics shapes and Inventory records load first. The player can still collide with an unloaded object, but its action appears only when the l1 model is ready. If a model fails twice, a plain box in the correct size and finish appears and the error is logged. Models load after `setup` returns, and a failed load must never reject `setup`: an error there stops every feature in the game. An error in `update` removes this item and its dependants until the next start.

**Load on a removed carrier.** A carrier with children cannot be retired. Sale, seizure or clean-up must name a destination for each child or move the whole load.

**Theft.** Taking a loaded cart takes possession of its whole subtree. The ownership of the cart and each box stays the same. Inventory's `take` request, with a case and a location, marks every unit in it that the player does not own as stolen. Opening another person's box is a separate act in this item's save. No resident reacts yet: `perception` has no action for taking a cart or box, and gossip carries only the station shove.

**No room.** Unloading looks for a free supported pose within 0.80 m of the player. If none exists, the box remains on the carrier. A spill inside a narrow hallway keeps each box inside the same room and never pushes it through a wall.

**Lifts and moving floors.** The carrier uses the lift floor as its support. Doors reopen on contact. The load evaluator uses acceleration relative to the lift.

**Water and weather.** Rain wets a box only when `environment-state.at` returns `open` exposure for its position and the precipitation is rain. `inside`, `covered` and `unknown` keep it dry. Snow depth comes from the same reading's `snowDepthM`. Wrapped boxes with a top turn stay dry. Snow deeper than 60 mm stops the dolly, whose wheels are 38.1 mm in radius. The cart stops at 100 mm. Both limits are chosen.

**Fire.** No service spreads fire or registers fuel yet. `damage-model` only accepts damage with the cause `fire`, which counts double on the `upholstery` profile. Until a fire item exists, a box destroyed by that cause chars and splits. Ash replaces only a box whose contents have already been released or destroyed by their own rules.

**Interrupted wrap or pushing.** Knockdown, a phone cut-off or a closed menu does not remove finished wrap. The player lets go of a carrier at once, and it continues with its current speed.

**Save and reload.** The physics service saves only thrown objects, cars and links, so a body registered by this item disappears on reload. This item saves its own bodies through the feature module's `save()` and registers them again in `setup`. It needs `version:1`, `scope:'world'` and an `accepts` check. Inventory stays the only source of contents and load slots. It stores no pose for a child, so this item saves the rest: box state, creases, wetness, slide offset, brake, wrap turns with heights, film strength and remaining roll. A moving carrier saves its position and velocity. A spill in progress saves its clusters. Every item reloads once. A half-finished press returns to its state before the press.

**Far away.** A settled load beyond the active physics area becomes a saved pose. It wakes only after contact, player use or a service call. An unattended moving object is run to rest before it is stored.

## Interfaces

The code goes in `src/things/moving-boxes-dollies-and-pallets/`. Blender sources go in `tools/things/moving-boxes-dollies-and-pallets/`, and exports go in `public/assets/things/moving-boxes-dollies-and-pallets/`.

The item's `thing.ts` returns `service`, `save` and `update`. A dependant lists `moving-boxes-dollies-and-pallets` in its `requires` and calls `ctx.get` with that ID.

```ts
type LoadResult={ok:true,revision:number}|{ok:false,reason:'unknown'|'busy'|'blocked'|'support'|'rating'|'hand-limit'|'height'|'balance'|'no-room'|'stale'|'refused'}
type LoadEvent='box-changed'|'load-settled'|'load-shifted'|'load-spilled'|'box-crushed'|'box-burst'|'wrap-changed'|'carrier-taken'|'carrier-released'
interface LoadService{
 create(model:string,id:string,place:Place,options?:{contents?:string[],label?:string}):string
 setBox(id:string,state:'flat'|'open'|'closed'|'taped',actor:string,revision:number):LoadResult
 canLoad(carrier:string,item:string,actor?:string):LoadResult
 load(carrier:string,item:string,slot:string,revision:number):LoadResult
 unload(item:string,place:Place,revision:number):LoadResult
 loadOf(carrier:string):{items:string[],grams:number,centre:Vec3,size:Vec3,slip:number,tip:number,wrapped:number}
 rolling(carrier:string):{wheels:Wheel[],handles:string[],resistance:number,inertia:Vec3,brake:boolean}
 steer(owner:string):()=>void
 forks(pallet:string):{side:string,width:number,height:number,centre:Vec3}[]
 disturb(carrier:string,change:Vec3,seconds:number,cause:string):void
 wrap(pallet:string,turn:{bottom:number,top:number},roll:string):LoadResult
 cut(pallet:string,side:string,actor:string):LoadResult
 on(event:LoadEvent,callback:(data:unknown)=>void):()=>void
}
```

`Place` and `Vec3` are the Inventory place and physics vector types. `revision` is the Inventory revision the caller last read. An unknown model, item, slot, side or event name throws from `create`, `on`, `loadOf`, `rolling`, `forks` and `disturb`, and returns `unknown` from the others. `Wheel` is `{socket:string,radius:number,swivel:boolean}`. `refused` carries an Inventory refusal that has no closer reason.

Events are sent after the Inventory commit and contain the item ID, revision and simulation time. They are queued and sent once per update, outside the physics step. Physics listeners run inside the step, so this item's own contact listeners only record numbers. A throwing listener is logged and does not stop the others.

### Services used

| Item | Use | Fallback |
|---|---|---|
| `asset-pipeline` | Models, detail levels, sockets and collision hulls | Built |
| `material-library` | Finishes made with `registerFinish` | Built |
| `physics-and-ragdoll` | `registerBody`, `replaceParts`, `setMass`, `forceAt`, `torque`, `beforeStep`, `surface` and contacts | Built |
| `interaction-arbitration` | E offers in the `interact` slot, left click offers in the `primary` slot | Built |
| `player-activity-state` | Reservations and the two-hand load | Built |
| `player-controller` | The `pace` cap and the held-carrier exclusion | Built, but this item adds both |
| `environment-state`, `surface-weather-layer`, `ground-surfaces` | Rain exposure, wetness, snow and floor type | Built |
| `game-clock`, `placement-data` | Dates and drying, placement records | Built |
| `inventory-and-ownership` | Identity, contents, places, access and theft | Built |
| `pick-up-and-hold` | Reach, grip and refusal | A two-hand pose at the box sides, with contact at 0.58 s |
| `damage-model` | Cuts, hits and damage to contents through `registerPart` | Built |
| `localized-text-system` | Room names and prompts | Built |
| `material-impact-sounds` | Cardboard, wood, wheel and film sounds | One original thud through `audio-system` at 0.5 volume. No shared impact sound exists |
| `event-move-in` | Move-in dates and hours. Not built | This item's own table: 3 to 6 September 2026, 08:00 to 20:00 |

`pick-up-and-hold`, `material-impact-sounds` and `event-move-in` are not built, so the player gets their fallbacks. `ctx.get` works only for IDs in `requires`, and a missing required ID stops the game from starting. So the builder of each later item adds its ID here and removes the fallback.

Do not take the move-in dates from `events-calendar`. Its `event-move-in` tag covers Labour Day and the two days before, which is 5 to 7 September 2026, and gives no hours or places. In later years the fallback table has no rows, so no move-in loads appear until `event-move-in` supplies them.

A box registers one part with `damage-model`, with kind `prop` and profile `upholstery`. An unknown profile name falls back to masonry with only a warning. A punch takes 40 of 100 points, so the third bursts a box. The punch sweep runs from 1.3 m above the feet to the hand, so it can miss a box low on the floor. Drops use this item's own table, and the box part must not also take a loss for the same impact. The finish `corrugated-board` uses `wood` as its parent.

### Hooks for dependants

- `store-deliveries-and-restocking` uses `create`, `loadOf`, `unload` and `load-spilled`. It owns deliveries, orders and staff routes.
- `carry-heavy-objects` reads mass, size and the four hand sockets. It owns two-person lifts and slower walking.
- `push-wheeled-things` uses `rolling`, `disturb` and the handle sockets. It calls `steer(owner)`, which disables the fallback on the next free grip. Releasing it brings the fallback back. A second owner throws.
- `forklifts-and-pallet-jacks` uses `forks`, `loadOf` and `disturb`. The stringer pallet admits a pallet jack only from its 1,016 mm sides.
- `trunk-and-cargo-storage` and `box-trucks-and-moving-rentals` accept loaded carriers as Inventory children and call `disturb` for vehicle motion.
- `event-move-in` and `move-in-move-out-season` use the residence placement records and own people, tents and traffic.
- `warehouses-and-plants`, `industrial-interiors`, `service-lanes-and-loading`, `back-of-house-rooms` and `construction-site-equipment` place these models by ID.
- `job-warehouse-worker` listens to load events and reads the exact load.

### Existing code to replace

In `src/city-square-rooms.ts`, `cardboard()` and `parcelStore()` draw 65 decorative cartons for parcel 2100256003 at 256 Phillip Street. There are 32 on the shelves, 32 on the supplies wall and one on the scale. Replace each with a `carton-m` instance that has an Inventory ID. The 305 mm carton fits the 458 mm clear shelf height. The supplies wall uses empty cartons for sale. Keep the shelves, counter and scale.

The old cartons are part of the room's geometry batch, which also supplies its collision, so removing them removes both. `cardboard()` is called only inside `parcelStore()`. The room already has a "weigh a parcel" action at the scale. Keep it, make it weigh the carton there, and do not offer it when the scale is empty. Run `tests/city-retail.test.mjs` before and after.

Do not issue 65 items at start-up. Every Inventory commit is journaled for good and rebuilds the whole item graph. Untouched cartons are drawn from placement records with fixed IDs from `itemId(producer,source,1)`, and one is issued when it is first touched. The same rule covers every placed box, carrier and pallet. This item's save lists the issued IDs, so a record never draws a second copy. There is no hand truck, dolly, cart or pallet model to replace. `src/west-dock.ts` and `src/west-plan.ts` keep the Village 1 receiving bay.

### Test view

Milestone 1 adds `walk.loads`, with the scenes `boxes`, `cart`, `hand-truck`, `pallet`, `load-stop` and `warehouse`. It exists only on localhost with `?qa` in the address, like `walk.bodyLab`. `walk.bodyLab.reset` cannot serve: it has no named scenes, and it swaps in an isolated physics service without this item's bodies.

`walk.loads.reset(scene,seed)` creates its own 14 × 8 m concrete floor, or 40 × 25 m for `warehouse`. It uses the live physics service and an isolated Inventory in which the player carries nothing, clears earlier test objects and waits for all models. `walk.loads.command` accepts fixed contents, a fixed crush side, ramp grade, floor type, wetness and release speed. It can also give the player the normal 5,900 g, or place a standing person, a closed door, a wall, a 20 mm sill or a 180 mm stair. `save()` and `restore()` copy this item's save and the isolated Inventory. `walk.loads.trace()` returns positions, masses, forces, slide, tilt, revisions and body counts. Each milestone adds the scenes its checks use.

Captures use a `capture-harness` case. Its `when` field sets the date and clock, for example `2026-09-03T10:00:00-04:00`, and `seed` and `sky` set the rest. Changing `Date.now` alone does not. External camera views in the harness are fixed at 56 degrees, so this item's adapter must set the lab angles itself through `walk.loads.view`.

## Coverage

The item registers its own family with `placement-data` and uses that layer format: a manifest with 256 m cells, and rows with an ID, geometry, support, yaw, evidence and source. Room ID, model, contents seed and active dates go in each row's `attributes`. Generated rows name their rule and seed in `generated`. A record is used only where the room or outdoor space exists. Other items can claim a record instead of adding a second object.

### Residences

The rule reads residence outlines from `public/assets/campus.json`, dated 13 December 2026. The 38 outlines typed `dormitory` and twelve named residences give 50 outlines. The twelve have other types in the file, so the rule must list their IDs: Clara Conrad −1584007, MacDonald 113027056, Bricker 113045568, Bouckaert 113045569, Leopold 113045571, Euler 113045575, Little House 113045579, Willison 113045582, Waterloo College Hall 193324874, J. R. Finn 2146362001, United College Graduate Apartments 102691857 and Conrad Grebel Apartments 130345096.

Beds are estimated as floor(0.6 × area × levels / 20). Carts are ceil(beds / 60), limited to between 2 and 12. This gives 157 flat carts: 120 at the dormitory outlines and 37 at the named twelve. The formula is chosen.

| Residence | Estimated beds | Carts |
|---|---:|---:|
| Claudette Millar Hall | 1,050 | 12 |
| Mackenzie King Village | 438 | 8 |
| Clara Conrad Hall | 378 | 7 |
| Village 1 Central Complex | 322 | 6 |
| Each UW Place court, Beck and Eby | Formula per outline | 5 |
| Each Village 1 house | Formula per outline | 2 |

During move-in hours, half of the carts are loaded with three to six boxes. The rest stand near the unloading door. Each residence also has one hand truck and one furniture dolly in its service room. Outside move-in, carts stay in the service room, and one in four is visible near a back door. Loose boxes and flat cartons remain for two days after move-in, at one per 20 beds and at most 20 per building. These values are chosen.

### Stores

The same file has 135 retail outlines, which include all 126 with a shop tag. Each stockroom from `back-of-house-rooms` gets one hand truck in its reserved 0.60 × 0.60 m space. Until a stockroom exists, nothing appears outside as a substitute.

Stores above 1,000 m² also get two flat carts and one pallet per 250 m², between 4 and 12. Cartons use 40 percent `carton-s`, 40 percent `carton-m` and 20 percent `box-m`. One in eight is open. New stock appears after the default 06:00 truck. If no delivery service exists, the change happens only while no player can see the room.

### Warehouses

`public/assets/campus.json` covers only the area around the campuses. It has nine industrial outlines and no warehouse. The wishlist entry `warehouses-and-plants` gives OpenStreetMap counts for both cities: 35 warehouse and 234 industrial outlines in Kitchener, and 39 and 176 in Waterloo. Those 74 warehouses and 410 industrial buildings are mostly not in the game's data yet, so this item cannot place from them today. Each accessible warehouse gets one pallet per 250 m², between 4 and 40. Accessible industrial units use the pallet zone in `light-industrial-units`, with between 2 and 12 pallets.

Of the pallets, 55 percent hold a wrapped load, 15 percent an unwrapped load, 10 percent a part load and 20 percent are in empty stacks. Seventy percent are stringer pallets and 30 percent are block pallets. These shares are chosen. The placement report lists every building with and without an available room.

### Variety

Home boxes are 35 percent `box-s`, 35 percent `box-m`, 20 percent `box-l` and 10 percent `box-xl`. Wear is 20 percent clean, 65 percent used and 15 percent worn, matching `material-library`. Two adjacent boxes may not have the same print, label and rotation. All shares are chosen.

## Art direction

**Silhouette.** Boxes bow outward up to 4 mm when full, with visible flap thickness and a 2 mm gap at the seams. The hand truck has a D-shaped grip, open frame and wide nose. The cart has a thin deck, one bent handle and visible caster forks. Pallets show gaps between boards and real fork openings.

**Materials.** Cardboard is matte brown, `#b48a5a`, with pale cut edges and flutes visible only at close range. Tape is slightly glossy. The hand truck is dull aluminium with black tyres. The cart has a dark plastic deck and steel handle. Pallets are unfinished softwood with nail heads. Wrap is clear film with narrow folded highlights, less transparent where turns overlap.

**Wear.** Boxes gain rounded corners, lifted paper, tape scars and water marks at the base. Carts have scratches on the deck edge. Pallets have darker ends, two split boards at most and rusty nail stains. No broken board blocks a fork opening.

**Text.** Room names such as "Kitchen" and "Winter clothes" are handwritten in six original styles from translated strings. Use no real brand, pallet-pool colour or shipping label.

**Detail levels.** These are triangles at l0, l1 and l2.

| Model | l0 | l1 | l2 |
|---|---:|---:|---:|
| Box | 900 | 220 | 44 |
| Pallet | 1,600 | 408 | 204 |
| Hand truck | 5,500 | 1,500 | 400 |
| Furniture dolly | 2,400 | 700 | 200 |
| Flat cart | 4,800 | 1,300 | 350 |
| Wrap roll | 500 | 160 | 60 |
| Film on one far load | 640 | 320 | 160 |

`box-s`, `box-m`, both store cartons and the wrap roll have no side over 0.5 m, so they use the pipeline's `small` class: 2,000, 500 and 100 triangles, and textures up to 512. `box-l`, `box-xl`, the carriers and the pallets use `prop`: 8,000, 2,000 and 500, and textures up to 1,024. Detail changes may not alter the outline by more than one pixel or any channel by more than 2/255.

**Worst visible cases.** No warehouse interior exists, so this case is the lab `warehouse` scene. It has 40 pallets and 1,800 cartons. Cartons use 24 × 900 + 180 × 220 + 1,596 × 44 = 131,424 triangles. Pallets use 4 × 1,600 + 12 × 408 + 24 × 204 = 16,192. Forty far wraps use 6,400. The total is 154,016. A move-in view has 112 boxes, 12 carts and 2 hand trucks. It uses 36,032 + 16,900 + 11,000 = 63,932.

Instances share materials, and the item uses at most 45 draws in either view. The cardboard and equipment sets use three 1,024 maps each, or 4.194384 MB each. The film set uses three 512 maps, or 1.048656 MB. The total is 9.437424 MB. These figures need KTX2 maps that decode to one byte per pixel. Uncompressed, the same maps take four times as much.

The pipeline's model loader cannot read KTX2, and the `small` class does not allow 1,024 maps. So the models carry no textures. The item loads its three shared sets with its own `KTX2Loader`, as `material-library/resources.ts` does, and applies them after the models load. Labels share the cardboard set. The draw, triangle and texture totals are planned limits, not measurements.

**Approved comparison.** Use `campus-bench` when it is approved. Until then, compare with the published `court-bench` and label the result as calibration, not approval.

## Milestones

```json
[
  {"title":"Models, finishes and collision","goal":"Build all boxes, carriers, pallets and the wrap roll with exact sizes, detail levels, sockets, fork openings and collision, and add the walk.loads test control."},
  {"title":"Boxes that fill, close, stack and break","goal":"Give boxes real contents, visible fill, flaps and tape, lifting limits, stacking strength, water damage, drops, spills and saving, and put the first six at the Village 1 west dock."},
  {"title":"Real loads on every carrier","goal":"Load boxes onto carriers as one settled and saved body with exact mass, make them shift, tip and spill from real speed changes, and put one flat cart at the dock."},
  {"title":"Push the hand truck, dolly and flat cart","goal":"Add rolling wheels, the pushing fallback, hand truck loading, braking, ramps, sills and contact with people, doors and walls, and put a hand truck and dolly at the dock."},
  {"title":"Pallets, dragging and pallet wrap","goal":"Add palletized loads, one-person dragging, film applied turn by turn, cutting and different stability with and without wrap, and put one pallet and roll at the dock."},
  {"title":"Residences, stores and warehouses","goal":"Place the objects in every building and room the game has, replace the parcel store cartons, and finish seasons, coverage and performance."}
]
```

The dock objects let a player use each finished part in the normal game before milestone 6. They stand in the clear west bay and keep their IDs in milestone 6. The cart is one of the six for Village 1 Central Complex. Until milestone 4 the player can load the cart and shove it by walking into it, but cannot hold its handle.

## Acceptance checks

These checks come from code, data and arithmetic and have not been run in the game. None can be set up today. The physics service, Inventory, `damage-model`, `capture-harness` and the two real places exist now. The milestone named in each check delivers its models and `walk.loads` scene.

**Lab setup.** Unless a check says otherwise, use `walk.loads.reset` with the scene's name and stand at 588.2 m east, 172.3 m south, feet at −2.1355 m, yaw 0 and pitch 0.18, facing north. Use `when` 2026-06-16T12:00:00-04:00, Clear, 960 × 600 and seed 138. The normal view is the following camera at 55 degrees. The wide view uses 72 degrees, an eye offset of (10, 9, 9) and a look offset of (0, 0.7, −3). The hand view uses 55 degrees, an eye offset of (2, 1.5, −1) and a look offset of (0, 1.1, −0.4). Wait for the promise from `walk.loads.reset`, which settles when all models are ready. Time tolerance is one 1/120 s step unless stated.

1. **Milestone 1, normal view.** Reset `boxes` with the twelve models in two rows of six across the floor, 1.5 m apart, at 3 m and 5 m north. Every bounding size matches the tables within 1 mm. The labels read correctly, the fork openings show the floor behind them, and no surface flickers during a 5 s hold.
2. **Milestone 1, wide view.** Keep both rows and use the wide camera. All six boxes, three carriers, two pallets and the roll have different outlines. Compare l0 with l1 and l1 with l2 at their switch distances. No channel differs by more than 2/255, and the outline moves by at most one pixel.
3. **Milestone 1, edge case.** Sweep a 360 × 80 × 1,300 mm test fork through both long openings of `pallet-block`. It makes no contact. Move it 60 mm sideways and it touches a block, because only 5 mm was free on each side. A `flat-cart` passes a 660 mm opening with 22 mm on each side.
4. **Milestone 2, normal view.** Open an empty `box-s` and add twelve test books, one every 0.75 s. The final mass is 14,854 g, the fill is 65.3 ± 0.1 percent, and the level is 209.5 ± 2 mm. The last eight books are visible. Fold and tape the box. It becomes `closed` after 0.80 s and `taped` 1.40 s after the tape action starts.
5. **Milestone 2, limit case.** Continue to 16 books and press E. The 19,654 g box lifts at the 0.58 s contact. Put it down, add one book and press E. The 20,854 g box is refused as too heavy and does not move. After 18 books, the nineteenth is refused and remains in the hand. Give the player the normal 5,900 g and repeat. The box lifts with 11 books and is refused with 12, with the "carrying too much" message.
6. **Milestone 2, wide view.** Place three 12 kg `box-m` in one stack and four in another. After `load-settled`, the first has three bodies and the second has one. Neither moves more than 3 mm during the next 10 s. Remove the top box of the second stack. Its other three boxes remain within 3 mm.
7. **Milestone 2, crush case.** Build a five-high column of 10 kg `carton-m`. The dry bottom carton holds 40 kg for 10 s. Reset, make it wet and force failure across the 305 mm side. Its limit is 37.8 kg. It crushes 0.25 s after the load is applied, reaches 19.3 ± 0.5 degrees 0.80 s later, and the four cartons above fall. Repeat across the 406 mm side. The tilt is 14.7 ± 0.5 degrees and they stay.
8. **Milestone 2, drops.** Release taped `box-m` boxes of 8, 12 and 19 kg from 1.40 m onto concrete. The first two gain one crease. The third bursts, because 1.40 / 0.46 = 3.04. The Inventory list has the same child IDs before and after, and no more than 12 item bodies are active.
9. **Milestone 3, normal view.** Reset `cart` with six 12 kg `box-m`. Within 0.75 s after the last placement, the cart is one body. `loadOf` reports 72,000 g of load, the total is 104,205 g, and the load centre is 0.927 ± 0.002 m high. A seventh box, on a fourth layer, is refused for `height`.
10. **Milestone 3, wide view.** Reset `load-stop`. Stop that cart from 1.00 m/s within one step. The load moves 0.102 ± 0.010 m and no box falls. Repeat from 1.93 m/s. The load passes 1.112 m/s and becomes six loose boxes. All sleep within 6 s, remain above the floor and keep their IDs.
11. **Milestone 3, edge case.** Stop from 0.686 m/s. The calculated slide is 0.048 m, so the load remains settled. During the 1.93 m/s spill in check 10, call `walk.loads.save()` after 0.50 s and restore it with `walk.loads.restore()`. Six boxes and one cart exist, every ID appears once, and the boxes keep falling. Then load the dock cart in the normal game, save and reload the page. The load is still on it.
12. **Milestone 4, normal view.** On level concrete, take the cart handle and hold W. The empty cart reaches 1.93 m/s in 0.201 ± 0.025 s. Six 12 kg boxes make it 0.708 ± 0.035 s. A 232.205 kg total takes 1.865 ± 0.060 s. Brake each time. The loaded distances are 0.730 ± 0.050 m and 1.396 ± 0.070 m.
13. **Milestone 4, letting go.** Press E while moving at 1.93 m/s on level concrete. On the next update the player can walk and run at full speed. The cart rolls 5.42 ± 0.15 m. Set an 8 percent ramp and release the 104.205 kg cart from rest. It travels 4 m in 4.26 ± 0.10 s. Set the brake and it stays within 5 mm for 10 s.
14. **Milestone 4, hand view.** Reset `hand-truck` with a 34 kg `box-m`. E refuses to lift it by hand. Left click with the hand truck loads it after 0.60 s and reaches 35 ± 1 degrees 0.45 s later. The box bottom does not split. Walk 5 m, set it down and press left click again. The box is free and has the same ID.
15. **Milestone 4, wide view.** Push a 232.205 kg cart at 1.00 m/s into the scene's standing person, then its closed door and its wall. In each case, the momentum before and after differs by less than 2 percent, including both bodies and the impulse given to fixed supports. The person is pushed by that impulse and is offered a fall only if their speed changes by 3.2 m/s, which it cannot here. The cart does not enter the door or wall by more than 20 mm.
16. **Milestone 4, sill edge case.** Start at rest against the scene's 20 mm sill. An 80.205 kg cart needs 292 N per loaded axle and crosses. A 232.205 kg cart needs 845 N and stays. Push the hand truck against a 180 mm stair. It stops at the first step, and the player can let go at once.
17. **Milestone 5, normal view.** Reset `pallet` with 45 cartons of 10 kg. Hold left click with the roll and walk around it at 1.93 m/s with a 0.45 m offset. Eight turns finish in 29.4 ± 1.0 s. The roll loses 34.1 ± 0.7 m and 287 ± 6 g. Stop after turn three in a second run. Only the first three turns appear and count.
18. **Milestone 5, wide view.** Move wrapped and unwrapped pallets at 0.80 m/s and stop both within one step. The unwrapped load passes 0.641 m/s and falls into 12 bodies or fewer. The wrapped load moves 0.041 m in the calculation, shows no shift and remains one body. Stop the wrapped load from 1.93 m/s. It shifts 0.237 ± 0.020 m, stays on the pallet and reports half film strength.
19. **Milestone 5, edge case.** Cut the wrapped load with a knife. All turns on that side open after 1.0 s and one 287 ± 6 g scrap appears. Drag an empty stringer pallet by one end. The lift force is 118 ± 3 N, the drag force is 71 ± 3 N, and the speed never passes 1.20 m/s. A 450 kg load refuses to drag.
20. **Milestone 6, normal view at Village 1.** The west dock exists now. Use a `capture-harness` case with `when` 2026-09-03T10:00:00-04:00 and Clear. Stand at −674.253 m east, −207.610 m south, feet at 8.7502 m, yaw −2.6663 and pitch 0.12, facing the west dock. Put a cart with six 12 kg boxes at −672.881 m east, −204.943 m south. It rests on the ground within 10 mm. Push it toward the dock wall. It stops at the wall and does not climb the platform, which the code makes 1.171 m high.
21. **Milestone 6, wide view at Village 1.** Place the camera at −679.932 m east and −206.937 m south, 5.0 m above the raised sidewalk under it, looking at the cart with a 72 degree view. Boxes, cart, van, rail and dock are clearly separate, and none overlaps in the 3.95 m clear bay. Then place the released cart at −676.084 m east, −211.167 m south on the asphalt grade. Read the grade there from the terrain first. The planned value is 5.1 percent, and the cart moves less than 10 mm in 10 s if it is below 6.3 percent.
22. **Milestone 6, parcel store.** The store room and its 65 drawn cartons exist now. Go to 256 Phillip Street at 12:00 on 16 June 2026. The room has 32 shelf cartons, 32 supply cartons and one on the scale. All 65 IDs are different, no carton passes through a shelf, and Inventory has issued none of them. Weigh the parcel at the scale. With empty hands, take one 10 kg shelf carton, put it on a hand truck, save and reload. Inventory has issued that carton, the store shows 64, the hand truck has one, and the old decorative carton does not return. `tests/city-retail.test.mjs` passes.
23. **Milestone 6, coverage.** Run the placement report this milestone adds, on `public/assets/campus.json`. It finds 50 residence outlines and 157 residence carts, including 12 at Claudette Millar Hall. It lists the available rooms for 135 store outlines and nine industrial outlines, with a reason for each one without objects. It reports no warehouse, and names the wider city counts as not covered. With `when` 2026-09-02T12:00:00-04:00 move-in loads are absent. With 2026-09-03T08:00:00-04:00 they are present. No existing player-moved item resets.
24. **Milestone 6, warehouse performance and detail.** On Ralph, show 40 pallets and 1,800 cartons in the lab warehouse scene. Compare a 60 s run with the same view without this item, after a 20 s warm-up. The item uses at most 154,016 triangles, 45 draws and 9.437424 MB of textures. It adds at most 1.0 ms to median frame time and 2.0 ms to the 95th percentile. Compare full and reduced detail from the same view. No channel differs by more than 2/255.
25. **Milestone 6, spill performance.** In that scene, spill one unwrapped 45-carton pallet, then a second after 0.25 s. The second load leans for up to 1.0 s, then falls as four clusters. This item never has more than 16 awake loose bodies. Its physics work has a median of at most 4.0 ms per 1/120 s step while 12 bodies are awake and 6.5 ms while 16 are awake. All 90 carton IDs still exist.

The frame and physics time limits are chosen. The physics limits start from the means of 3.89 ms for 12 bodies and 6.05 ms for 16 bodies measured on the Windows computer. A 60 Hz frame holds two physics steps, so 16 awake bodies would cost about 12 ms of a 16.7 ms frame on that computer. Before milestone 3, the builder must measure both cases on Ralph and lower the body limits if the steps do not fit.

## Out of scope

- Detailed steering, caster wobble and stairs belong to `push-wheeled-things`.
- Two-person lifting and carrying speed belong to `carry-heavy-objects`.
- Forklifts and pallet jacks belong to `forklifts-and-pallet-jacks`.
- Delivery times, stock orders and staff routes belong to `store-deliveries-and-restocking`.
- Vehicle cargo spaces belong to `trunk-and-cargo-storage` and `box-trucks-and-moving-rentals`.
- Move-in crowds, tents and traffic belong to `event-move-in` and `move-in-move-out-season`.
- Warehouse buildings and racks belong to `warehouses-and-plants` and `industrial-interiors`.
- Shopping carts and wheelchairs belong to their own items.
- Debris effects belong to `breakage-and-debris`.
- Final recorded sounds belong to `material-impact-sounds`.
