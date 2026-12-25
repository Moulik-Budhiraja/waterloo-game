# Salon chairs, wash basins, nail tables and treatment beds

## Summary

This item equips the hair, nail, beauty, massage and tattoo shops of Waterloo and Kitchener. It delivers chairs, mirror stations with tools, backwash basins, pedicure thrones, nail tables with dust collectors, treatment tables, stools and trolleys, all usable by the player. Every fixture breaks in separate pieces, and water and power failures stop only the parts that depend on them. The box fixtures in three existing shops are replaced in place, and other salons receive fixtures through their interior items.

## References

All pages were read on 24 December 2026. No footage was timed. Timings come from the furniture interactions spec or are chosen.

**Chairs**

- [Takara Belmont GT Sportsman](https://www.alanhoward.co.uk/11-furniture/59024-barbers/119-barbers-chairs/BELGTS01-takara-belmont-gt-sportsman-barber-chair/), dealer data, undated: seat 505 to 705 mm, total height 1,075 to 1,275 mm, width 650 mm, depth 980 mm or 1,365 mm reclined, 44 kg, lever recline, full rotation, headrest and footrest. Take all of these, without the badge.
- [Belvedere LK12](https://www.salonequipment.com/belvedere-lk12-look-styling-chair/), undated, search extract, and [Collins QSE](https://collins.co/products/qse-styling-chair), undated. The first has an 8 inch lift and a 25.25 inch width. The second has a 20 inch seat height, 22 inches between the arms and 25.75 inches outside. Take 508 mm as the lowest styling seat and about 200 mm of lift.

**Basins, foot baths and nail tables**

- [OmySalon BU1601 backwash unit](https://www.omysalon.com/products/omysalon-bu1601-salon-shampoo-bowl-and-chair-backwash-unit-with-large-porcelain-bowl-independent-footrest), undated: 53.1 inches deep, 26.7 wide and 31.9 high, seat at 21.6 inches, 23.6×19.7 inch porcelain bowl, sprayer, tap and footrest.
- [J&A Empress G5 pedicure chair](https://www.buyritebeauty.com/j-a-empress-g5-pedicure-spa-w-resin-bowl/), undated: base 52 inches long and 21 high, seat at 23 inches, 29.24 inches wide, 260 pounds, 4.5 to 5 gallons. Take 4.5 gallons as 17 L.
- [Pedicure chair sizes](https://kangmeispa.com/pedicure-spa-chairs/standard-pedicure-chair-dimensions-space-planning/), undated. Chairs are 28 to 32 inches wide, 50 to 56 long and 52 to 56 high.
- [Centrifuge ION nail table](https://ariachairs.com/ans-centrifuge-ventilation-manicure-nail-table-ion/), undated: 42×16.75×30.5 inches, 142 pounds, central vent, bag and carbon filter, drawers, arm rest and 65 dB.
- [NIOSH publication 99-112](https://www.cdc.gov/niosh/publications/numbered/99-112.html), January 1999. The numbers were read in an extract of [the NIOSH study](https://stacks.cdc.gov/view/cdc/5558/cdc_5558_DS1.pdf). A nail table with suction through a 13×4 inch opening on the technician's side drew air at 620 feet per minute.

**Treatment tables and tattoo chairs**

- [Earthlite Ellora](https://www.earthlite.com/ellora-electric-lift-massage-table.html), undated: height 18 to 37 inches, 73 inches long, 28 to 35 wide, lifts 600 pounds, foot control, 3 inch cushion, 180 pounds (search extract). The lift speed is not published.
- [TATSoul 370-S](https://www.tatsoul.com/collections/all/products/370-s-tattoo-client-chair), undated: seat 24 to 31 inches, length 52 to 81, width 29 with arm rests, 185 pounds, capacity 400 pounds, back 0 to 90° up, legs 0 to 90° down, full rotation and a foot lock.

**Local shops and rules**

- [City Style Salon & Barber Shop](https://www.citystylebarbershop.ca/), undated. Unit 108, 330 Phillip Street, barber and salon services. Its photos could not be opened.
- [Ontario Regulation 136/18](https://www.ontario.ca/laws/regulation/180136), Personal Service Settings. The law page did not open, so it was read through [a summary](https://www.jatindua.com/hair-salon-premises-ontario/). Settings need a dedicated hand sink with soap and towels, a second sink when tools are reused, and smooth surfaces that can be cleaned.

**Game sources**

- [Furniture asset contract](furniture-asset-contract.md), [furniture interactions](furniture-interactions.md), [plumbing fixtures](plumbing-fixtures.md), [office chair riding](office-chair-riding.md) and [the direction](../direction.md), read on 24 December 2026.
- The item list counts 61 hairdressers, 54 beauty shops, 9 massage shops and 7 tattoo studios in the two cities.
- The three shops below were measured on 24 December 2026 by running the room code outside the game.

## Player experience

The player steps to the pedal of a barber chair and taps E. The foot goes down and the seat climbs. Eight taps bring it to the top, with a dull knock on the ninth. Holding E lets it sink.

A press at the chair's back spins it and any client. While seated, a left click with empty hands leans the back down, and another brings it up. E or any movement gets the player out, even from a leaning chair.

At a mirror station the tools can be taken, used, dropped or thrown.

At the backwash basin the player lifts the sprayer and holds left click to spray. A foot bath fills, foams when the jets start and drains. On a nail table a hum and a green lamp show that the collector runs.

A massage table rises while its pedal is held, and the player can lie on it. A folding table can be carried. A tattoo chair becomes a flat bed.

In a good version hand, foot and moving part meet exactly and the client stays on the padding. In a bad version the sitter floats, the footrest cuts through the counter or water falls nowhere.

## Behaviour and numbers

Dimensions are in millimetres, masses in grams and prices in Canadian cents. Local forward is the way the client faces. Values with a product name come from the references. Every other value is chosen.

### Models

|Model|Width×depth×height|Mass|Price|Source and reason|
|---|---|---:|---:|---|
|`barber-chair`|650×980×1,075 at the lowest seat|44,000|120,000|GT Sportsman|
|`styling-chair`|654×900×860 at the lowest seat|25,000|45,000|Collins width, the rest chosen|
|`station-wall`|2,237×776×3,370|65,000|110,000|size of the existing station|
|`station-slim`|900×400×2,000|38,000|60,000|chosen for small shops|
|`station-island`|1,000×800×2,000, one mirror per side|70,000|105,000|chosen as two slim stations|
|`backwash-unit`|678×1,349×960|60,000|110,000|BU1601 width and depth, bowl height chosen|
|`pedicure-throne`|787×1,346×1,422|118,000|350,000|size guide and Empress G5 mass|
|`nail-table`|1,067×425×775|64,400|130,000|Centrifuge ION|
|`nail-table-double`|2,134×425×775|122,000|235,000|two tables with one shared pedestal|
|`treatment-table`|762×1,854×457 to 940|81,600|380,000|Ellora, 30 inch width|
|`facial-bed`|710×1,854×457 to 940|85,000|390,000|the same lift with a hinged back|
|`portable-table`|710×1,854×610 to 860|15,900|40,000|chosen as a common 35 pound folding table|
|`tattoo-chair`|737×1,321 to 2,057×1,150|83,900|110,000|370-S|
|`tech-stool`|380×380×450 to 580|6,500|9,000|chosen to fit under a nail table|
|`trolley`|400×350×850|9,000|8,000|chosen for three trays|

The backwash unit is 960 mm high at the back of the bowl. Its front lip with the neck rest is at 810 mm, the BU1601's 31.9 inches. The portable table folds to 930×710×180 mm.

Seat widths between the arms are 520 mm for the barber chair, 559 mm for the styling chair, 508 mm for the backwash unit and 578 mm for the throne.

### The shared press

Every operated part uses the timing of furniture interactions. A is the approach time, `max(300 ms, ceil(1000×metres / 1.28))`. H is the moment of contact, A + 150 ms. For a player already at the part, H is 450 ms. At the longest reach of 1.77 m, A is 1,383 ms.

At the press the offer is checked, the point is reserved and the actor approaches. Before H, movement, a jump or a hit cancels without effect, and releasing E does not cancel a tap action. At H the hand or foot touches the part and the action is final. The part then moves by its own rule below. The hand leaves at H + 150 ms unless the action is a hold.

Interaction arbitration delivers a release only for an offer with a `policy`. So pumping, spraying, tools that run while pressed and table pedals set one with `tap: true`. After contact it sends no more `hold` calls, so this item times the hold itself until `release` or `cancel`. A tap on the touch scene is a press and release at once, so holds on touch use the on-screen buttons.

A press during another press is ignored. If the part has moved more than 5 mm from the hand or the foot at H, the action is a miss. A miss changes nothing and frees the point at once.

### Pumping a chair

The pedal of a `barber-chair`, `styling-chair` and `tattoo-chair` is 300 mm right of and 250 mm behind the column, 90 mm above the floor. The offer is **Pump** and uses E.

- One stroke raises the seat by 25 mm. This is chosen to give eight strokes.
- The foot pushes the pedal down from H to H + 180 ms and the seat rises over the same interval with the easing `3u² − 2u³`. The pedal returns by H + 360 ms.
- While the foot stays at the pedal, the next press has its contact 60 ms after the press. A press before the pedal has returned is ignored. The fastest full cycle is therefore 360 + 60 = 420 ms.
- If E is still down at H + 400 ms, the valve opens and the seat sinks at 100 mm/s. It stops within 50 ms of the release or at the lowest position.
- At the top a stroke moves the pedal but not the seat, and plays a knock. At the bottom a hold first raises the seat by 25 mm and then lowers it again, which takes 250 ms.

|Chair|Lowest seat|Highest seat|Strokes for a full lift|Time to sink fully|
|---|---:|---:|---|---:|
|`barber-chair`|505|705|200÷25 = 8|2,000 ms|
|`styling-chair`|508|708|200÷25 = 8|2,000 ms|
|`tattoo-chair`|610|787|7 strokes to 785, then one of 2 mm|1,770 ms|

The chair lifts any load up to 181 kg, the 370-S limit. Above that the pedal goes down, the seat stays and the chair creaks. Load does not change the sinking speed.

### Turning a chair

The offer **Spin** is at the top edge of the back of a barber, styling or tattoo chair. At H the chair receives 3.0 rad/s in the direction in which the actor's hand sweeps. Seen from above, that is clockwise when the actor stands left of the centre line as seen from behind, and anticlockwise otherwise. A further press adds 3.0 rad/s, up to 9.0 rad/s.

The spin slows at `1.5 + 0.5×spin` rad/s². The angle turned is `spin÷0.5 − 6×ln(1 + spin÷3)` and the time is `2×ln(1 + spin÷3)` seconds.

So 3.0 rad/s turns 1.841 rad in 1.39 s, and 9.0 rad/s turns 9.682 rad in 2.77 s.

A worker turns the chair the shorter way at 1.5 rad/s with a hand on the back.

A footrest swinging within 20 mm of a person stops within 100 ms and does no damage.

### Leaning back

A seated person gets the offer **Lean back** in the primary slot, which is left click, when the hands are empty. When the back is down the label is **Sit up**. With an item in hand, left click uses it.

The hand reaches the lever 150 ms after the press. The back then moves with the easing `3u² − 2u³` for the full time below, scaled by the part of the range that is left. A press during the motion reverses it from the current angle.

|Fixture|Upright|Down|Full time|
|---|---|---|---:|
|`barber-chair`|10° from vertical|48.5°|900 ms|
|`pedicure-throne`|12°|40°|2,400 ms, motor|
|`tattoo-chair`|see its poses|see its poses|1,200 ms|
|`facial-bed`|flat|back raised 75°|4,000 ms, motor|

The barber angles follow from the published depth. The pivot is 150 mm behind the column, and the back with its headrest is 720 mm long and 85 mm thick. Upright it reaches 359 mm behind the column, and at 48.5° it reaches 746 mm. With 620 mm in front, the depths are 979 and 1,366 mm. The headrest slides 0 to 120 mm to meet the head by itself. The styling chair has a fixed back.

When a leaning person stands up, the back returns first, in 600 ms for the full range and in proportion for less. The normal 350 ms of standing follow. A seat above 600 mm adds 200 ms for the step down.

### Room for moving chairs

The solid that covers all poses of a barber chair is a cylinder with a radius of 759 mm, which is `√(746² + 140²)` at the corner of the lowered headrest. The footrest corner needs only 661 mm.

- The chair centre stands 1,466 mm from the centre plane of the station, as in the existing shops. The front of the counter is at 697 mm. The lowered headrest passes it with 1,466 − 759 − 697 = 10 mm to spare.
- Slim and island stations need the chair centre at least 780 mm from the front of the counter.
- Neighbouring chair centres are at least 1,600 mm apart. Two lowered headrests then pass each other with 82 mm between them.
- A worker's zone 600 mm deep lies behind and beside each chair.

### Mirror stations and tools

Each station has a mirror, a counter, drawers, a power bar and holders. The `station-wall` mirror is 1,557×1,574 mm with its centre at 1,731 mm. The counter top is at 940 mm. The `station-slim` mirror is 700×1,200 mm with its centre at 1,500 mm and the counter is at 850 mm. Three drawers use the motion of furniture interactions with 300 mm of travel, and each holds 8,000 cm³ and 5,000 g.

The room's reflection service supplies the mirror image. Until one exists, the mirror uses the library glass over a silver back with the room's normal reflection probe.

|Tool|Holder|Mass|Size|Left click while held|
|---|---|---:|---|---|
|`hair-dryer`|ring on the right side|550|230×90×220|blows while pressed|
|`clippers`|upright cradle|300|180×50×45|buzzes while pressed|
|`flat-iron`|heat-proof well|350|300×40×40|clamps once per press|
|`shears`|magnetic strip|60|170×60×12|snips once per press|
|`comb`|jar|20|180×35×5|combs the air once per press|
|`spray-bottle`|counter tray|350|200×80×80|one mist puff per press|

**Take** uses E, and custody moves at H. **Put back** returns a tool to its own empty holder in the same way.

- The dryer needs power and a cord of 2,700 mm from its station. Air starts 80 ms after the press and stops 250 ms after release. It moves hair, dust and paper up to 800 mm away in a cone 30° wide. Beyond the cord's length the plug pulls out, and the dryer does not blow until it is hung back in its holder.
- Clippers have a battery and work anywhere.
- The flat iron causes no burns, because the direction asks for none.
- A mist puff is 1 ml and wets one spot 150 mm wide at up to 700 mm.

A snip is 250 ms, a comb stroke 400 ms, a clamp 500 ms and a mist puff 200 ms. Presses during one are ignored.

### Backwash basin

The client sits at 549 mm with the back at a fixed 25° from the vertical and the neck on a rubber rest at 810 mm. Leaning into the basin is part of sitting down and is complete at A + 850 ms. The bowl is 600×500×200 mm. With a shape factor of 0.60, as in plumbing fixtures, it holds 36 L.

- The offer at the tap is **Turn on water** or **Turn off water**. It toggles the supply to the hose. Water runs only while the trigger is pressed.
- The offer at the sprayer is **Take sprayer**. The hose is 1,200 mm long and stays attached.
- Lifting the sprayer also turns on a closed tap.
- Left click held sprays. Water leaves 60 ms after the press and stops 150 ms after release. The flow is 8.35 L/min, the Ontario limit for basin taps.
- The spray is a cone of 20° full angle that reaches 900 mm before it falls. It stops at the first glass, wall, object or person and wets it.
- The drain takes 30 L/min, so an open bowl never fills. With a blocked drain it is full after 36÷8.35×60 = 259 s.
- E puts the sprayer back. Past the hose's length, the sprayer slips from the hand and returns to its cradle in 400 ms without slowing the player.

### Pedicure throne

The seat is at 584 mm and the foot bath in front holds 17 L up to its line. The rim is at 430 mm and the foot rest at 300 mm. Two folding trays widen the chair from 787 to 1,194 mm.

- **Fill** opens the tap at H. Water runs at 12 L/min. The bath reaches the line after 17÷12×60 = 85 s, and the tap closes by itself.
- **Drain** replaces Fill as soon as the bath holds 0.5 L or more and the tap is closed. A full bath empties in 51 s at 20 L/min.
- While water runs in, the offer is **Stop water**.
- The jets start at 10 L and stop below 10 L. They raise foam 15 mm high and make a low hum.
- A client may step in from 6 L. The feet enter 700 ms after the ordinary seat contact.
- The back rollers run while someone sits in a powered chair. They move the padding by 3 mm at 0.5 Hz.
- After each client the bath must be drained and wiped. A ring at the water line shows a dirty bath.

### Nail table and dust collector

The technician sits on the side of the drawers. The collector's opening is 330×102 mm on that half, as in the NIOSH study, with an area of 0.0337 m². At 3.15 m/s, which is 620 feet per minute, the airflow is 0.106 m³/s.
- **Turn on dust collector** and **Turn off dust collector** use E at a switch on the technician's side. The fan starts at H and reaches full speed after 1,200 ms. It stops in 2,000 ms.
- The sound is 65 dB at 1 m at full speed, the maker's figure. A green lamp 8 mm wide is lit while it runs.
- `flow = fan×(1 − 0.5×load)`, where fan runs from 0 to 1 and load is the fill of the filter from 0 to 1.
- `capture = 0.9×flow×clamp(1 − (d − 100)÷200, 0, 1)`, where d is the distance in millimetres from the filing point to the opening.

One complete nail service makes 1.0 unit of dust, released evenly over the filing time. Captured dust adds 0.01 of load per unit. The rest settles on the table. The load changes at the end of a service. The visible dust has an opacity of `min(1, units÷5)`. It is full after 5 services without a collector and after 32 with a new filter. The lamp turns amber from a load of 0.8. **Change filter** appears at 0.5 or more on the drawer side, takes 2,000 ms after H and resets the load to 0. The used bag becomes one 200 g waste item.

A curing lamp on the table glows violet for 60 s when a hand enters its 200×80 mm opening.

### Treatment, facial and portable tables

The treatment table has two foot pedals on each long side, **Raise** and **Lower**. The pedals act while E is held. Motion starts at H, takes 200 ms to reach 25 mm/s and stops within 100 ms of release. The full range of 483 mm takes about 19.4 s. The motor lifts up to 272 kg, the maker's 600 pounds. Above that it hums for 500 ms and stops.

If a body or an object is closer than 25 mm in the direction of travel, the table stops and moves back by 25 mm.

**Lie down** is offered at a table height of 750 mm or less, about an adult's hip height. A client lies face down in the cradle on a treatment table, and face up on a facial bed. The body is settled at A + 1,590 ms and getting up takes 1,490 ms. A lying person moves with the table without sliding.

The cradle is a separate padded ring, 300 mm wide, that adds 280 mm to the length. The facial bed's back rises from 0 to 75° with left click as described above.

The portable table has six fixed heights, 50 mm apart, from 610 to 860 mm. The height is set on creation. **Fold** needs an empty table. Hands touch at H, the latches open by H + 400 ms and the halves close by H + 1,600 ms. For a player beside it, this ends at 2,050 ms. The folded table is within the two-hand limits of 20,000 g and 1,200 mm. **Unfold** takes the same time and is refused unless the full table fits.

### Tattoo chair

The chair has three poses. A left click by the client, or E at the side lever, moves it to the next in the order chair, lounge, flat, chair.

|Pose|Back above horizontal|Legs below horizontal|Length|
|---|---:|---:|---:|
|Chair|80°|80°|1,321|
|Lounge|40°|20°|1,800|
|Flat|0°|0°|2,057|

The motion takes 1,200 ms between neighbouring poses and 1,800 ms from flat to chair. The two arm rests are 100 mm wide and have five heights from 650 to 850 mm, set by a worker to the client's arm. The foot lock closes by itself when the needle work starts, and Spin is then not offered.

### Stools and trolleys

The stool has a gas lift that adapts to the sitter and five casters. Office chair riding owns its rolling and spinning. The trolley has three trays, holds 15,000 g and rolls when it is pushed. Lifting it needs two hands.

## States and edge cases

### Saved state

A fixture saves its height, angle, back angle, drain and tap state, litres, dust, filter load, cleanliness, tool positions and folded state under its stable placement key. Damage is saved by the damage model, and items by the inventory. A reload ends all motion at the current pose and sets spin, spray and air to zero.

All motion, water and dust advance with `frame.dt`, because a pinned test clock stands still. Only time away uses the game clock. It is measured when the room is first entered, not in `setup`. A tap that was filling stays open and catches up then, up to the line.

The save host keeps or refuses one record for the whole feature, not per fixture. Use `version: 1`, `scope: 'world'` and an `accepts` that checks only the outer shape. `setup` then clamps numbers, gives a damaged row its default and carries unknown fields back into `save()`. The default is the lowest seat, upright, facing the mirror, dry, clean and with all tools. A record of a newer version stays untouched. All fixtures then start at the default and nothing is saved in that session.

### Interruptions

- **Movement** before contact cancels the press. After contact the pump stroke finishes and a hold ends immediately.
- **The player is hit or falls.** The point is released, a held part stops and a spin continues.
- **The client stands while the seat moves.** The pump stops and the exit uses the current height and angle.
- **No exit is free.** The next clear exit of the contract is used. If all are blocked, a chair that can turn turns 90° once at 1.5 rad/s and tries again. If that fails, the player stays seated and sees furniture interactions' message.
- **Two people.** One can sit while another pumps, spins or sprays. At the same point the first accepted press wins and the other is refused.
- **An occupied chair is pumped or spun, which is allowed.** This item sends `disturbed` with the client and the number of spins in the last 10 s, at most once per 10 s and again at the third spin. Personal service workers will own the reply and the leaving. Today nothing makes a seated room patron speak, stand or leave, so patrons stay seated.
- **A worker is using the chair.** The player is offered neither Pump nor Spin until the work ends or pauses for 2,000 ms.
- **A person is sprayed.** This item sends `sprayed` with the person. Perception has no sense of touch, so it cannot carry this. The wet region needs plumbing fixtures and a reaction needs personal service workers. The jet is harmless.

### Power and water

`setSupply(instance, 'power', available, revision)` switches the collector, jets, rollers, motors, station sockets, table lift and lamps. A lift or a motor back stops at its current position. Every motor back also has a mechanical lever, so a seated person can always leave. Hydraulic chairs, taps, drains and clippers continue to work without power. On return the collector stays off, the jets resume if there are 10 L or more, and a held pedal must be pressed again.

`setSupply(instance, 'water', available, revision)` stops the sprayer and the bath tap. Water already in a bath stays. At half supply pressure the flow follows the square root rule of plumbing fixtures, so 8.35 L/min becomes 5.90 L/min. An unregistered supply counts as available.

### Damage

Parts use the profiles that the damage model already knows. A fist does 20 damage before the material divisor.

|Part|Profile|First visible mark|Broken by|Result at zero|
|---|---|---:|---:|---|
|Station mirror|glass|1|20|falls as shards, the silver back stays|
|Curing lamp, status lamp cover|plastic|1|100|dark and loose|
|Counter, carcass, drawers, table tops|wood|1|100|splits, contents fall|
|Seat, back and arm pads|upholstery|1|50|cover tears and foam shows|
|Basin bowl and foot bath|plastic|1|100|cracks through and holds no water|
|Chair frame, footrest, pedal, table legs|metal|2|200|bends or comes off|
|Hydraulic column, lift motor|steel|4|400|seat drops to the lowest position in 600 ms|

"Broken by" is the total. One contact gives at most 200, so a column needs two or more. The damage model has no ceramic profile, and an unknown name becomes masonry with only a console warning, so the bowls use plastic. The headrest counts as part of the back pad.

Every old seat and barrier is already a damage part, `room:<building>/<level>/seat/<i>` or `/fixture/<segment>`, numbered in creation order. Keep that order. While a fixture is replaced its old parts are suspended: they take no contact, disable no seat and keep their record for the fallback. New parts use the placement key and start at 100 points. The damage model needs a new `suspend(key)` call for this. Each milestone registers the parts of its own models, so a replaced chair stays breakable. Until milestone 6 a part at zero is only hidden and its points are closed.

A punch today sweeps a 55 mm sphere from 1,300 mm above the feet toward a hand target about 720 mm ahead at 1,380 mm. It passes over a barber chair 1,075 mm high and cannot cross the 697 mm counter of `station-wall`. Moving bodies can still hit those parts.

- A torn seat stays usable. A chair without its back or column offers no seat. One without a pedal still spins and seats people.
- A column between 25 and 74 points leaks. The loaded seat sinks at 5 mm/s and a dark oil spot grows to 300 mm in 60 s. Above that range it holds.
- A bowl between 25 and 74 points drips 0.05 L/min on the floor. Between 1 and 24 it leaks 2 L/min. At zero its water falls at once to plumbing fixtures.
- A torn hose sprays 4 L/min until the tap is off.
- A blow to the upper half of a hydraulic chair also spins it at `min(9, 0.15×damage)` rad/s in the direction of the blow. A fist gives 3.0 rad/s, and 60 or more the limit of 9 rad/s.

The damage model hurts a person thrown against a chair. With a friction of 0.5, a 44 kg chair slides above 216 N, so a car pushes it aside and a walker just stops.

### Loading and failure

A fixture replaces an existing one in one step, only when its model, collision and contract records are all ready and the player does not use the point. A seated patron is raised in that step. On failure the old fixture stays usable and one message names the asset. The next load of the room tries again.

An error thrown in `setup` stops every feature and the map, and one thrown in `update` releases this feature and all that depend on it. So catch each download, definition and `bind` error per fixture, and start downloads without awaiting them in `setup`.

On stop, all listeners, bodies, sounds and buffers are removed and the old fixtures return. `setup` also handles rooms already in `rooms.live`, because a restart does not render them again. A download that finishes after a restart is disposed of.

### Time, weather and season

Weather and season change nothing here. The first room entry after a closing time sets the closed state: chairs low and facing the mirror, collectors off, baths empty and tools hung up.

## Interfaces

Code goes in `src/things/salon-and-spa-fixtures/` with a default `thing.ts`. Blender sources and tools go in `tools/things/salon-and-spa-fixtures/`, and exports in `public/assets/things/salon-and-spa-fixtures/`.

### What it uses

`requires` may name only items that are built, because an unknown name stops the game at startup. These are asset-pipeline, material-library, level-of-detail, performance-budget, damage-model, physics-and-ragdoll, audio-system, sound-asset-pipeline, interaction-arbitration, player-activity-state, character-animation, inventory-and-ownership, held-props-and-grips, save-state, game-clock, capture-harness and feature-modules. Asset-pipeline, performance-budget, capture-harness and feature-modules offer no service, so import their functions and never call `ctx.get` for them.

The furniture asset contract and furniture interactions do not exist in code yet. Both must be merged before milestone 1 and are then added to `requires`.

|Used item|What is used|Until it exists|
|---|---|---|
|Furniture asset contract|`define`, `fit`, `bind`, `read`, `points`, `reserve`, `contact`, `release`, `subscribe`|required|
|Furniture interactions|`register(instance, parts)`, `offers`, `request`, `end`, `setSupply`, `subscribe`|required|
|Plumbing fixtures|`mount`, `read`, `setDrain`, `pour`, `exposure` and `flowStarted`, `flowStopped`, `brokenPart`|this item draws the stream and keeps litres itself, and water that leaves a bowl is counted and not shown on the floor|
|Room furnishing generator|`Furnishings.registerFamily(source, revision, definitions)`|only the three existing rooms and the test stage|
|Shop layout generator, commercial unit tenancy|working stations, wet points, `atAnchor`, `hours`, `staff`|the same|
|Breakage and debris|loose pieces|at most 12 own pieces per fixture and 16 awake in total|
|Office chair riding|rolling of `tech-stool`|the stool stands still and can only be sat on|
|Power outages|supply revisions|power is always available|

Plumbing fixtures must add two hooks that its spec does not promise: a `mount` role `custom-bowl` with the bowl's outline, litres, rim height and drain rate, and an outlet that moves with a held sprayer. Otherwise the fallback stays. This item never opens a second flow for the same tap.

### Points and events

The contract records use these point names: `client`, `worker`, `pedal`, `back`, `lever`, `tap`, `sprayer`, `drain`, `switch`, `filter`, `raise`, `lower`, `side-lever`, `drawer-1` to `drawer-3`, and `tool-` followed by the tool's name. Each has a support, grips, stance, approach, exit and clearance. Seats have the priority 120, operated points 160 and an existing use 240.

The service is named `SalonFixtures`.

- `catalogue(filter)` lists models with size, mass, price, points and variants.
- `plan(request)` is a pure function. It takes the trade, floor area, outline and stable key and returns models and counts.
- `read(id)` returns the seat height, angle, back angle, pose, occupied places, litres, dust, filter load, cleanliness, tools and supply.
- `setPose(id, values, actor)` moves a chair, back, table or arm rest to a target with the motions above. It returns a token or a reason for refusal.
- `work(id, kind, durationMs, actor)` starts a service such as `cut`, `wash`, `shave`, `nails`, `pedicure`, `massage`, `facial`, `wax`, `lash` or `tattoo`. It holds the worker's and the client's points and returns a token. `end(token, cause)` releases them.
- `ready(id, kind)` says whether a service can start and names the missing part, supply, tool or cleaning.
- `clientFrame(id)` returns the moving frame of the client's seat, head, hands and feet for animations.
- `subscribe(filter, listener)` sends `ready`, `occupied`, `vacated`, `heightChanged`, `turned`, `leaned`, `poseChanged`, `toolTaken`, `toolReturned`, `waterChanged`, `collectorChanged`, `dirty`, `cleaned`, `workStarted`, `workEnded`, `disturbed`, `sprayed` and `broken`. Each is sent once, after the change is final.

Each pump stroke sends `heightChanged` once, at the end of the rise. A hold sends it once more when the seat stops. A miss sends no fixture event. Work that is interrupted sends `workEnded` with its cause and the finished fraction from 0 to 1.

### Who decides

Furniture interactions decides who may use a point and when contact happens, and this item how the part moves. Plumbing fixtures decides water outside a bowl, the damage model condition, the inventory a tool's place and owner, and the interior item where a fixture stands. Running work wins over a player's press.

### Hooks for later items

- **hair-salon-and-barber-interiors** uses `plan`, the station and basin models, `work` and `ready`.
- **beauty-nail-and-spa-interiors** uses `plan`, the throne, nail table, table and tattoo models.
- **job-hairdresser** uses `clientFrame`, `setPose`, the tools and the finished fraction of `work`.
- **haircuts-tattoos-and-beards** subscribes to `workEnded` with a finished fraction of 1 and changes the person's look.
- **personal-service-workers** uses `worker` points, `ready` and `dirty`.

### Existing code

|Code today|Decision|
|---|---|
|`barberChair` in `src/city-icon-service.ts`|Kept as the fallback shape. Hidden when the new chair is ready|
|`stylingStation` in the same file, used by `salon` there and by `studio` in `src/city-linden.ts`|Signature, position, patron choice and seat call stay. It also records the station for replacement|
|`salon` in `src/shops-west.ts`|The five nail tables and five pedicure seats stay as fallback and are recorded for replacement. The seat and patron draws keep their order|
|`dinerTable` in `src/dining.ts`|Marks where the table ends and its side chairs begin, because the chairs stay|
|`Room.render` in `src/room.ts`|Splits recorded shapes from the room mesh, as described below|
|`bindMaterials` in `src/things/damage-model/world.ts`|Gains `suspend(key)`|
|`src/things/perception/scene.ts`|Ignores `breached` shapes, which still block sight today|
|`src/main.ts`|Gains the `walk.salonQA` getter|
|`src/things/localized-text-system/messages.ts`|Gains the prompts and messages of this item, in English and French|
|`barberPole`, `chairs`, `deskBell`, `wall`|Unchanged. The pole keeps its action and text|
|`dental` in `src/city-icon-service.ts`|Unchanged. Clinic equipment owns it|
|`spa` in `src/city-lester-service.ts`|Unchanged. Its three treatment doors are painted and closed|

**Replacement hook, milestone 2.** Today a room's boxes become one mesh in `Room.render`, and the grey pedicure seats are instances, so no single chair can be hidden. Each placement therefore records its key, its index range in `r.m`, its instance matrices, its barriers and its `sight` boxes. `Room.render` cuts each range into its own mesh before the merge, as `separate` in `src/things/room-plates/inventory.ts` does for signs. A `rooms.rendered` callback then replaces the fixture: hide the mesh, scale the instances to zero, set `breached` on the barriers and `sight` boxes, mask their solver faces and suspend the old damage parts. `Bounds` cannot remove a shape. Undo all of this for the fallback. Each fallback mesh costs one more draw call, not measured.

`Room.seat`, `Room.patron` and `Room.block` keep their results. The seat points keep their identity, place and direction. A patron who already sits there is raised by the difference between the old and new seat tops. The old top is at 412 + 92 = 504 mm, so this is 1 mm for the barber chair and 4 mm for the styling chair. Only one set of collision shapes, old or new, is active per fixture.

These files read the affected code and must pass unchanged: `tests/city-retail.test.mjs`, `tools/shops-westmount.mjs`, `tools/city-units.mjs`, `tools/city-marks.mjs`, `src/things/map-icon-set/campus.ts`, `src/things/phone-network-and-numbers/v1.ts` and the seat census in `tools/world/findings/spec-furniture-interactions/`. The tests see only the fallback shapes. Nothing is deleted.

## Coverage

### Existing rooms

|Shop|Building and level|Floor height|Fixtures today|Replacement|
|---|---|---:|---|---|
|City Style Salon & Barber Shop|2100330008, level 1|8.230 m|8 stations, 7 free chairs, 1 patron|8 `station-wall`, 8 `barber-chair`|
|Andrew Nuri Hair Studio, Linden Square|2100203001, level 2|12.303 m|4 stations, 3 free chairs, 1 patron|4 `station-wall`, 4 `styling-chair`|
|Pedi N Nails|8034219416, level 1|−0.598 m|5 tables with 10 seats, 5 foot baths with 3 free seats and 2 patrons|5 `nail-table`, 5 `pedicure-throne`|

This makes 34 fixtures. The side chairs at the nail tables and the two waiting seats remain.

Room coordinates in metres: City Style chairs at x = ±2.629 and z = −4.874, −2.575, −0.276 and 2.023. Linden chairs at z = −15.197 and x = −0.426, 1.846, 4.118 and 6.390. Pedi N Nails tables at x = 0.987 and z = −5.044, −2.622, −0.200, 2.222 and 4.644.

The thrones stand at the same five values of z. The free seats are at x = −3.890 m and z = −0.200, 2.222 and 4.644 m. The two patrons sit at x = −3.857 m today and move back 33 mm to the seat centre when their throne is replaced. The wall is at −4.904 m. The seat centre is 550 mm from the back of the throne, so its back is at −4.440 m and its front at −3.094 m. Leaning back needs 360 mm more, which leaves 104 mm to the wall. The gap between neighbours is 1,635 mm.

No source shows a basin, massage table or tattoo chair here, so none is added.

### All other shops

The item list has 61 + 54 + 9 + 7 = 131 shops. `plan` returns these counts from the floor area S in square metres that customers can enter.

|Trade|Rule|Smallest and largest|
|---|---|---|
|Hair and barber stations|`clamp(floor(S÷15), 1, 12)`|1 below 30 m², 12 from 180 m²|
|Backwash units in a hair salon|`ceil(stations÷4)`|1 to 3|
|Backwash units in a barbershop|1|1|
|Nail tables and thrones, each|`clamp(floor(S÷38), 1, 12)`|1 below 76 m², 12 from 456 m²|
|Massage, facial and waxing tables|1 per treatment room|as many as the interior has|
|Tattoo chairs|`clamp(floor(S÷25), 1, 6)`|1 below 50 m², 6 from 150 m²|

The divisors are fitted to two measured rooms: City Style with 121.5 m² and 8 stations, and Pedi N Nails with 191.8 m², 5 tables and 5 thrones. When `fit` rejects a fixture, the count is reduced by one until everything fits.

Add one trolley per two hair stations, rounded up, and one per tattoo chair. Add one stool per nail table, throne and tattoo chair.

Use the services that map data names. Otherwise the stable key makes a beauty shop a nail bar (50%), a facial and lash studio (30%) or a waxing and mixed studio (20%), labelled `inferred`.

### Variants

One shop uses one chair model, cover colour and wood tone, drawn from its stable key.

|Choice|Shares|
|---|---|
|Chair in a hair salon|`styling-chair` 85%, `barber-chair` 15%|
|Chair in a barbershop|`barber-chair` 100%|
|Station in a new layout|`station-slim` 70%, `station-island` 20%, `station-wall` 10%|
|Covers of chairs|black #1C1C1E 60%, brown #5A3A28 15%, red #7E1F24 10%, white #E6E2DA 10%, teal #2F5F63 5%|
|Covers of thrones and tables|white 40%, grey #8C8A86 25%, black 20%, burgundy #5B2230 15%|
|Massage tables|`treatment-table` 70%, `portable-table` 30%|
|Nail tables|`nail-table` 80%, `nail-table-double` 20%, counted as two|

An island that would stand less than 1,500 mm from a wall becomes a slim station. City Style and Linden keep black covers, and Pedi N Nails keeps grey.

Wear is drawn per fixture with the library's groups of 20% clean, 65% used and 15% worn. An empty chair at the start of a day is drawn at 0, 1, 2 or 3 strokes with 40, 30, 20 and 10%. Its angle is drawn evenly within 25° of the mirror.

## Art direction

Each model is built in Blender through the asset pipeline with one `recipe.json` and one `build.py`. The outline identifies each fixture: the barber chair by its heavy round base and headrest, the throne by its step and bowl and the massage table by its face ring.

**Materials.** Use `plastics` for vinyl, laminate, gel-coat and hoses, `metals` for chrome and steel, `wood` for counters, `glass` for mirrors and bottles and `fabric` for towels. Chrome is #C6C9CC with a roughness of 0.12. Vinyl has a roughness of 0.45. The porcelain bowl is #F3F1EA with a roughness of 0.08, as in plumbing fixtures. The jar liquid is #2C7FB8 at 60% opacity. Register item colours with `registerFinish` and remove them on teardown.

**Wear.** Seat fronts and arm ends are creased and footrests scratched. Only the `worn` group has hair clippings in the base groove. Only damaged pads are torn.

**Text.** Fixtures carry no brand. The only markings are arrows on pedals, a red and a blue dot on taps, and a 40×20 mm rating plate with an invented serial number.

**Sound.** Make original recordings through the sound pipeline for every moving part, tool, water state and motor above, and for the breaking mirror. The mirror is heard to 30 m, the dryer and collector to 12 m and the others to 8 m.

### Detail and budgets

|Model|Full|Middle|Far|
|---|---:|---:|---:|
|`barber-chair`, `styling-chair`|4,000|1,000|250|
|Station|2,400|600|150|
|Tools of one station|800|180|30|
|`backwash-unit`|3,500|900|220|
|`pedicure-throne`|4,500|1,100|270|
|`nail-table`|2,000|500|120|
|Treatment, facial and portable table|3,000|750|180|
|`tattoo-chair`|5,000|1,250|300|
|`tech-stool`|300|100|40|
|`trolley`|500|120|30|

All are within the asset pipeline's `prop` limits of 8,000, 2,000 and 500, and tools are within the `small` limits. `nail-table-double` counts as two tables.

A reduced level is allowed only at sizes where no pixel differs from full detail by more than one 8-bit code in any channel. Register each fixture with `registerPart` of the level-of-detail service and use its own ID as its `batch`. Today `src/things/level-of-detail/court.ts` selects only for the `eye` pass, so milestone 7 must add a selection for the shadow pass before the shadow levels below apply. Moving parts keep their exact pose at every level.

The chosen laptop budget is 1 ms, 32 calls, 100,000 triangles and 32 MiB, and the phone budget 2 ms, 16 calls, 50,000 triangles and 16 MiB. Nothing was measured. The builder first measures the three rooms with their old shapes.

**Largest hair salon.** One station set has a station, chair, tools, stool and trolley. It has 8,000 triangles in full, 2,000 in the middle and 500 at the far level.

- Laptop: 6 full and 6 middle sets, 3 full basins and 26,700 of middle shadows make 97,200.
- Phone: 3 full, 5 middle and 4 far sets, 3 middle basins and 6,660 of far shadows make 45,360.

**Largest nail bar.** One set has a table, a throne and two stools. It has 7,100 triangles in full, 1,800 in the middle and 470 at the far level.

- Laptop, with the same split: 75,000 with 21,600 of shadows.
- Phone: 37,820 with 5,640 of shadows.

These counts are planned. If a view needs more, simplify the shapes and never hide a fixture.

**Draw calls.** Use one `BatchedMesh` for each of seven groups: metal, vinyl, wood, solid plastic, glass, ceramic and light. Seven visible and seven shadow batches make 14 calls, and water and spray add 2. Without `WEBGL_multi_draw`, join still parts into one mesh per group and room. Moving parts then use at most 16 more calls, for a total of 32. That breaks the phone limit of 16, so milestone 7 must first measure which phones lack the extension.

**Textures.** Fixtures use the shared library textures. One private KTX2 atlas of 1,024×1,024 pixels holds arrows, dots and rating plates in 8×8 cells and takes 1.33 MiB with its smaller levels. Geometry, planned at 96 bytes per triangle with 2 variants of each model, is less than 12 MiB.

**Reference.** Render every model beside the approved `bench` of the art reference set, or until it exists the campus bench of the asset pipeline. Run `node tools/things/asset-pipeline/asset.mjs build`, `check` and `review` for each model.

## Milestones

```json
[
  {"title":"Pump, spin and lean back in salon chairs","goal":"Deliver the barber and styling chairs with their contract records, foot pump, sinking, spin and recline on a repeatable raised test stage, with a sitter who stays in contact and can always leave."},
  {"title":"Stand real mirror stations in two hair shops","goal":"Deliver the three stations with drawers and six usable tools, and replace the box stations and chairs at City Style and the Linden Square studio without moving a seat or a patron."},
  {"title":"Wash hair at a backwash basin","goal":"Deliver the backwash unit with its seat, tap, hose, spray and drain, with water that wets what it hits and stops with the supply."},
  {"title":"Fill foot baths and catch nail dust","goal":"Deliver pedicure thrones and nail tables with working baths, jets, dust collectors, filters and stools, and replace the seats and tables at Pedi N Nails."},
  {"title":"Raise treatment beds and pose tattoo chairs","goal":"Deliver the electric, facial and folding tables, the tattoo chair and the trolley, with safe lifting, lying, folding and three tattoo poses."},
  {"title":"Break every part and survive failures","goal":"Give every part its own damage, make chairs react to blows, leak and sink, and recover correctly from lost power, lost water, reloads and failed downloads."},
  {"title":"Equip salons and studios in both cities","goal":"Publish the plan, variants and service hooks for all four trades, report every shop with its source, and meet the detail, laptop and phone budgets."}
]
```

## Acceptance checks

None of these checks has been run, and none can run before its milestone delivers the fixtures and `walk.salonQA`. Poses come from the room code and results from arithmetic. The first builder confirms each setup.

**Tools.** Milestone 1 delivers `node tools/things/salon-and-spa-fixtures/check.mjs N OUT` for milestone N and output folder OUT. It also delivers `walk.salonQA`, only on localhost with `?qa`. Its calls are `stage(name)`, `place(model, pose, options)`, `actor(pose)`, `resident(id, pose, values)`, `press(slot, ms)`, `release(slot, ms)`, `advanceTo(ms)`, `supply(id, kind, value)`, `damage(id, part, points)`, `load(id, grams)`, `set(id, values)`, `plan(request)`, `failAsset(name)`, `detail(level)`, `events()`, `snapshot()` and `dispose()`. `slot` is `use` for E or `primary` for left click. `options` can force every drawn choice.

**Common setup.** Use headless Chrome with Metal on Ralph at 960×540 pixels, scale 1, empty storage and muted output. Wait for `window.walk`, `body.ready`, zero opacity on `#loading` and `walk.things.ready`. Set the time with `walk.clockQA.pin(Date.parse('2026-06-16T16:00:00Z'), 'Clear')`, which is noon in Waterloo. A plain page has no seed, so `options` forces each draw. Checks that name a seed use a capture harness case with `when` 2026-06-16T12:00:00-04:00 and `seed` 421. The pin and `walk.salonQA` disappear on `walk.things.stop()` or a reload, so repeat this setup afterwards. Call `walk.freeze()` and `await walk.go(17.65, 66.70, 2.45, 0.38)`, and stop if it returns false. Advance with `walk.step(0.01)`. Wait for the named models to report `ready` before the first press.

**Stage S.** `stage('salon')` builds a flat 24×24 m tile floor in the open with its top at 65.6905 m, 60 m above the court. It is centred at 17.65 m east and 66.70 m south. It wraps the `patioHeight` hook of `src/vietnam.ts`, adds a physics support and restores the hook on `dispose`. Positions are metres east and south of the centre, and yaw 0 faces north. A fixture faces north unless stated. "Player view" is the normal chase camera at yaw 0 and pitch 0.30. "Wide view" is a separate 55° camera at 7 m east, 4 m up and 7 m south that looks at 0.8 m above the centre.

**Room poses.** `walk.go` cannot choose a level. Go to the east and south position first. Then find the layout in `walk.plan.layouts` by its building ID, call `walk.rooms.enter(walk.rooms.load(layout, level))`, place the player with `actor` and wait for the room's `ready`. The harness field `level` does the same. Positions are east, height and south in metres.

|Name|Player position|Yaw|Wide camera|Wide target|
|---|---|---:|---|---|
|City Style|(232.018940, 8.230, −701.235152)|0.499628|(230.460568, 10.630, −695.371808)|(234.528682, 9.130, −702.946797)|
|Linden studio|(655.597491, 12.303, −266.777817)|−2.468593|(659.854446, 14.703, −272.856819)|(657.967720, 13.203, −265.598013)|
|Pedi N Nails|(375.548418, −0.598, 869.368380)|0.677000|(374.439599, 1.802, 876.289400)|(377.452604, 0.302, 868.864321)|

**Tolerances.** Times are within 10 ms, positions within 5 mm, angles within 0.01 rad and other numbers within 0.5%. Counts, points and names are exact.

1. Milestone 1, player view, pumping. Place a `barber-chair` at (0, −1.5) with its lowest seat, and the player at its pedal stance. Press E at 0 ms and release at 50 ms. Expect foot contact at 450 ms, a seat height of 517.5 mm at 540 ms, 530 mm at 630 ms and the pedal back at 810 ms. Press again at 900 ms for 50 ms and expect 555 mm at 900 + 60 + 180 = 1,140 ms. Give six more taps 420 ms apart from 1,400 ms and expect 505 + 8×25 = 705 mm. Give a ninth tap and expect 705 mm, one knock and no `heightChanged`.
2. Milestone 1, player view, sinking. Start with the same chair at 705 mm. Press E at 0 ms and hold. Expect no change of height up to 850 ms, then 605 mm at 1,850 ms. Release at 1,850 ms and expect a stop between 600 and 605 mm, by 1,900 ms. Place a `resident` of 80 kg in the seat and repeat. Expect equal numbers and a gap between body and seat below 5 mm.
3. Milestone 1, wide view, spinning. Place a `barber-chair` and a `styling-chair` at (−1.5, 0) and (1.5, 0). Press E once at the back of each. Expect contact at 450 ms, a turn of 1.841 rad and rest at 1,836 ms. Use `set` to give 9 rad/s and expect 9.682 rad in 2.773 s. Set 9 rad/s and press again, and expect the speed to stay at 9 rad/s at contact.
4. Milestone 1, player view, leaning back. Sit in the barber chair with E at 0 ms. Expect seat contact at 550 and a settled body at 750 ms. Left click at 1,000 ms. Expect the hand on the lever at 1,150 ms, 29.25° at 1,600 ms and 48.5° at 2,050 ms. The headrest must reach 746 mm behind the column. Press E at 3,000 ms and expect the back upright at 3,600 ms and the player standing at 3,950 ms.
5. Milestone 1, edge cases. Place a counter box whose front is 769 mm from the chair centre. Lower the back and turn the chair a full circle in steps of 1°. Expect no overlap and a smallest gap of 769 − 759 = 10 mm. Move the box 11 mm nearer and expect `fit` to refuse. Let the player and a resident press Pump in the same step, and expect one stroke and one refusal. Move at 440 ms, before contact, and expect no stroke. Load 181,000 g and expect a lift of 25 mm, then 181,001 g and expect 0 mm.
6. Milestone 2, player view, tools. Place a `station-wall` at (0, −2) facing south and stand the player in front of the dryer. Press E at 0 ms. Expect custody at 450 ms and one dryer in the world. Hold left click from 1,000 to 2,000 ms. Expect air from 1,080 to 2,250 ms. Move 2.71 m from the socket with the button held and expect the air to stop. The clippers must buzz there.
7. Milestone 2, player view, City Style. Enter building 2100330008 on level 1 at the City Style pose with pitch 0.30. Expect a barber chair at room position (−2.629, 2.023) in front of the player, facing the mirror. Pump it once and expect 25 mm.
8. Milestone 2, wide view. Capture both wide views of City Style and the Linden studio before and after this milestone, as capture harness cases with seed 421 and `level` 1 and 2. Expect 8 and 4 stations, and the seated patrons at (−2.629, −2.575) and (1.846, −15.197). The 7 and 3 free seats must keep their positions within 1 mm. No old chair may be visible, and the barber pole must still answer.
9. Milestone 2, edge cases. Call `failAsset('barber-chair')` before entering City Style. Expect eight old chairs, seven usable seats and one logged message. The rest of the game must keep running, so `walk.things.ready` stays true. Call `failAsset()` without a name to clear the failure, unload the room with `walk.rooms.unload`, enter again and expect the new chairs. Call `walk.things.stop()`, which stops every feature, and read the room's meshes and barriers through `walk.rooms.active`. Expect eight old chairs with their collision. Then `await walk.things.restart()`, repeat the common setup and expect the new ones without a duplicate body. With the failure active, damage one old seat to 50 points. Clear it, reload the room and expect the new seat at 100 and the stored old record still at 50. Run `tests/city-retail.test.mjs` and expect it to pass unchanged.
10. Milestone 3, player view. Place a `backwash-unit` at (0, −1.5) with its bowl toward the player and the tap off. Press E on the sprayer at 0 ms. Expect the sprayer in hand and the tap on at 450 ms. Aim into the bowl and hold left click from 1,000 to 11,000 ms. Expect water from 1,060 to 11,150 ms, which is 10.09 s and 10.09×8.35÷60 = 1.404 L. The bowl must be empty again 3 s later.
11. Milestone 3, wide view. Place three units 1.0 m apart with a seated resident in each. Expect every neck on its rest within 5 mm and no head inside a bowl. Each sitter must be settled 850 ms after the end of the approach.
12. Milestone 3, edge cases. Hold the sprayer and walk 1.3 m away. Expect it to leave the hand at 1.2 m and to be in its cradle 400 ms later, with the player's speed unchanged. Set the water supply to false while spraying and expect the stream to stop within 150 ms. Aim at a glass pane 400 mm away and expect water on the glass and none behind it. Block the drain, run the water for 259 s and expect 36.0 L within 0.2 L and no second flow for the same tap.
13. Milestone 4, player view. Enter Pedi N Nails, building 8034219416, at its pose with pitch 0.30. Press E at the tap of the throne in front of the player. Expect contact at the end of the approach plus 150 ms. Call that moment F. Expect the jets at F + 50 s, because 10÷12×60 = 50, and 17.0 L with a closed tap at F + 85 s. Press E for Drain and expect an empty bath 51 s after its contact, with a visible ring.
14. Milestone 4, player view, dust. Place a `nail-table` at (0, −1.2) with the player on the technician's side. Press E at the switch and expect the green lamp at 450 ms and full speed at 1,650 ms. Run one forced service at a distance of 100 mm and expect 0.10 units on the table. Repeat with the collector off and expect 1.00 more. Set the load to 1 and expect a capture of 0.45. Set the distance to 300 mm and expect 0.
15. Milestone 4, wide view. Capture the Pedi N Nails wide view. Expect 5 nail tables, 5 thrones, 10 side seats, 3 free throne seats in the same places as before and 2 patrons at x = −3.890 m, z = −5.044 and −2.622 m. Lean every free throne back and expect a gap of 104 mm to the wall within 5 mm.
16. Milestone 4, edge cases. Use a throne at Pedi N Nails, because stage fixtures vanish on reload. Set the power to false with the jets and collector running. Expect both to stop, the water to stay and the seated player to be able to stand. Restore the power and expect the jets to return and the collector to stay off. Drain, fill to 8.0 L, `await walk.things.flush()` and reload. Repeat the common setup with the same pin, enter the room and expect 8.0 L, because no game time has passed. Advance 45 s and expect 8.0 + 45×12÷60 = 17.0 L. Repeat with the pin 20 s later and expect 12.0 L on entry.
17. Milestone 5, player view. Place a `treatment-table` at (0, −1.5) at 457 mm and stand at the raise pedal. Hold E from 0 to 10,450 ms. The table must start at 450 ms. During the first 200 ms it gains 2.5 mm, and then 25 mm/s. Expect 457 + 2.5 + 9.8×25 = 704.5 mm at the release and at most 2.5 mm more. Lie down and expect a settled body at 1,890 ms after the press for a player beside the table.
18. Milestone 5, wide view. Place a `treatment-table`, a `facial-bed`, a `portable-table` and a `tattoo-chair` 2.5 m apart, each with a lying or seated resident. Step the tattoo chair through its three poses. Expect lengths of 1,321, 1,800 and 2,057 mm and body gaps below 5 mm in each pose.
19. Milestone 5, edge cases. Put a 300 mm box under the lowering table and expect a stop at 25 mm above it and a return of 25 mm. Set the table to 750 and then 751 mm, and expect Lie down to be offered and then not. Load 272,000 g and then 272,001 g, and expect motion and then none. Fold an empty `portable-table` and expect it closed at 2,050 ms, then carry it with two hands. Unfold it in a space 100 mm too short and expect a refusal.
20. Milestone 6, player view, damage. Stand against the counter of a `station-slim`, whose mirror face is about 620 mm ahead, and punch it once with empty hands. Expect a loss of 100 points, falling shards and a remaining frame. Punch an empty upright `barber-chair` at 505 mm and expect no contact. Raise it to 705 mm and pull the headrest out 120 mm, so its top is at 1,395 mm. Punch the headrest once and expect a spin of 3.0 rad/s and a loss of 40 points on its upholstery. Restore the back to 100 points before each of two contacts of 60 and 200 damage from the test tool, and expect 9 rad/s both times.
21. Milestone 6, wide view, broken parts. Place one of each model in a grid 3 m apart and set each required part to zero with `damage`. Expect the results of the damage table, at most 12 pieces per fixture, 16 awake bodies in total and no offer that needs a broken part.
22. Milestone 6, edge cases. Seat an 80 kg resident at 705 mm and set the column to 50 points. Expect 5 mm/s, which is 655 mm after 10 s. Set the column to 0 and expect 505 mm within 600 ms and a sitter who can stand. Break a full foot bath and expect 17.0 L to be handed to plumbing fixtures, or counted as lost when that item is missing. At City Style and Pedi N Nails, call `walk.things.stop()` during a pump, a fill and a pending download, then `await walk.things.restart()` and repeat the common setup. Expect one of each fixture, no moving part and no sound left over.
23. Milestone 7, player view, plan. Call `plan` for hair salons of 14, 30, 121.5 and 180 m². Expect 1, 2, 8 and 12 stations and 1, 1, 2 and 3 backwash units. Call it for nail bars of 37, 76, 191.8 and 456 m² and expect 1, 2, 5 and 12 tables and thrones. Call it for tattoo studios of 24, 50 and 150 m² and expect 1, 2 and 6 chairs. Build the 121.5 m² hair salon on Stage S, stand the player at (0, 3) and expect every chair and worker's zone clear.
24. Milestone 7, wide view, coverage. Run `node tools/things/salon-and-spa-fixtures/coverage.mjs`. Expect 34 fixtures in the three existing shops in the counts under Coverage. Expect one line for every other shop with its trade, area, counts and source or the label `inferred`. The totals per trade must equal the current map data, about 61, 54, 9 and 7. Shops without an interior are listed and do not fail. Capture all three wide room views.
25. Milestone 7, edge case, reduced detail. For every model and level, use `detail` to capture the full and reduced versions from the same pose at the largest size at which that level is allowed. Expect equal outline masks and at most one 8-bit code of difference in any channel at any pixel. Repeat with a chair at 705 mm, turned by 1 rad and leaning.
26. Milestone 7, performance. Stage the largest hair salon with 12 station sets and 3 basins, and then the largest nail bar with 12 sets, with the player at one end. Subtract the counts of the empty stage. Expect at most 16 calls, with at most 97,200 and 75,000 triangles on the laptop profile and 45,360 and 37,820 on the phone profile. Read time and memory in a calibrated performance-budget session against 1 ms and 32 MiB, and 2 ms and 16 MiB. Without such a session, record these as pending.
27. Milestone 7, edge case, services. Start `work` of kind `cut` with a worker and a client and press Spin as the player. Expect no offer. End the work at half its time and expect one `workEnded` with a fraction of 0.5. Ask `ready` for `pedicure` with a dirty bath and expect a refusal that names it.

## Out of scope

- Room layouts, desks, shelves, waiting areas, signs and prices: hair-salon-and-barber-interiors and beauty-nail-and-spa-interiors.
- Changes to hair, beards, nails and skin: haircuts-tattoos-and-beards and hair-and-facial-hair. The job: job-hairdresser.
- Worker schedules, talk, skill and client reactions: personal-service-workers.
- Hand sinks, floor water and pipes: plumbing-fixtures.
- Rolling stools: office-chair-riding.
- Dental and medical chairs: the clinic items.
- Mirror images: ambient-light-and-occlusion or later reflection work.
