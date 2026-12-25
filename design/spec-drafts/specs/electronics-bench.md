# Electronics and soldering

## Summary

The player can solder working electronic gadgets at a real bench, using parts from electronics shops or old devices. Each solder joint is one visible, audible stroke of the iron, and the finished gadget can be carried, placed, given away, sold or stolen. Thirty gadgets light up, make noise, move, sense or transmit, each built in two ways. They run on real cells that go flat, and a badly made one fails when knocked until its joint is soldered again. A multimeter finds the fault. The two cities have 78 bench positions, in an engineering building, a makerspace, repair shops and homes.

## References

All pages were read on 24 December 2026. "Search extract" means that only the text returned by a search was read. No video could be played, so this item counts no new footage.

- [Animal Crossing workbench clip](https://tenor.com/view/acnh-animal-crossing-nintendo-switch-nintendo-crafting-gif-17651664), 28 June 2020, 37 frames at 20 fps, counted by the author of `crafting-system.md`. Lift to peak is frames 21 to 28 (0.35 s), peak to contact 28 to 31 (0.15 s) and recovery 31 to 33 (0.10 s). This times each solder joint.
- [Dead by Daylight flashlight clip](https://tenor.com/view/dead-by-daylight-dbd-flashlight-save-meg-gif-1547139331596948209), 22 June 2023, 111 frames at 10 fps, counted by the author of `held-item-use.md`. Arm back to lit patch is frames 21 to 23 (0.20 s), last lit wall to dark 37 to 38 (0.10 s) and recovery 38 to 40 (0.20 s). This times a held gadget's switch.
- [Zonai devices guide](https://hyrulearchive.com/tears-of-the-kingdom/guide/zonai-devices-guide), undated, search extract. Devices drain a shared battery at different rates and stop when it is empty. Take only that.
- [Sedra Student Design Centre facilities](https://uwaterloo.ca/sedra-student-design-centre/facilities), updated 11 November 2025, and its [workspaces page](https://uwaterloo.ca/sedra-student-design-centre/about/workspaces). The electronics area on floor 2 of Engineering 5 has six workstations with multimeters, power supplies and oscilloscopes, plus soldering and hot air stations. No room number is given.
- [Kwartzlab on the hackerspaces wiki](https://wiki.hackerspaces.org/KwartzLab), undated. 145 Bedford Road, Kitchener, has three electronics benches with soldering stations, oscilloscopes and hot air tools, open to members at any hour.
- [Weller WE1010 station](https://www.weller-tools.com/us/en/industrial-soldering/products/soldering-stations/we1010-black-edition-120v), undated: 150×120×98 mm, 100 to 450 °C, warm-up about 28 s.
- [Soldering temperature guide](https://solderingpracticekit.com/guides/soldering-iron-temperature-guide), undated, search extract. Lead-free work uses a tip at 350 to 400 °C and takes about 2 to 3 s per joint.
- [Adafruit common soldering problems](https://learn.adafruit.com/adafruit-guide-excellent-soldering/common-problems), undated. A good joint is smooth and concave. A cold joint is rough and lumpy, and reheating it repairs it.
- [Fluke 117 data sheet](https://www.farnell.com/datasheets/2009860.pdf), undated. Its continuity beeper sounds below 20 Ω. The smaller Fluke 101 is 130×65×27 mm and 160 g (search extract).
- [HC-SR04 distance sensor](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf), undated: 2 to 400 cm, 15° beam. [HC-SR501 motion sensor](https://digsys.upc.edu/csd/chips/comp/HC_SR501.PDF), undated: 3 to 7 m, a cone below 110°, supply 4.5 to 20 V.
- [Pololu 100:1 micro gearmotor](https://www.pololu.com/product/1101/specs), undated: 310 rpm at 6 V and 0.10 A unloaded.
- [nRF24L01 range test](https://www.tastethecode.com/how-much-distance-you-can-actually-get-from-an-nrf24l01), undated, search extract: 50 to 100 m in the open and 10 to 20 m through walls.
- This repository's `src/things/` code for each item named under Interfaces, and `public/assets/population.json`. Code was traced, not run.

## Player experience

**Building.** When I am 3 m from a bench its little display wakes and climbs from 150 to 350. I press E, choose the flashlight and watch my hands. The iron lifts, comes down on a pad and touches. There is a short sizzle, a thread of smoke and a bright bead that dulls to grey. Four beads later the lamp blinks once and the flashlight lies on the mat, where I press E to pick it up.

**Reading the result.** Good joints are small, smooth and shiny. My first ones are lumpy and dull. When I drop the rough flashlight it goes dark for a moment, and after three hard knocks it stays dark.

**Finding a fault.** I click on the dead flashlight with the multimeter. The screen reads 2.98 V, so the cells are good, but there is no beep, so a joint is open. I solder it again at a bench. A low reading with a beep would mean new cells.

**Using gadgets.** In my hand, a left click works the switch. On the floor or a table, E works it. The motion light comes on when my roommate walks past. The cart follows whoever is directly in front of it, which might not be me. The radio switch turns on a lamp behind a wall.

**Getting parts.** I buy a lamp module and a switch from an electronics shop, or reuse a dead router's board and an old charger's wire.

**Good and bad versions.** Good: the tip touches the bead at the sizzle, light starts at the lamp and stops at walls, and gadgets differ. Bad: the iron waves above the board, every gadget is the same glowing box, and one fails without showing why.

## Behaviour and numbers

### Bench and tool levels

A bench is one crafting station with family `electronics-bench`, one job slot and the seven parts of the bench kit listed under Art direction. The work point is 0.02 m above the centre of the mat. Bench tops are 0.75 to 1.10 m above the floor, chosen to cover seated and standing tables.

Crafting requires each station to name real inventory units for stock and finished work. For each bench, call `inventory.register` with two fixed units: `input`, a parts drawer, and `output`, the mat. Each has a bin of 620×420×270 mm and 25 kg, chosen to fit `follow-cart`, the largest product. 78 benches need 156 units. Give every bench its own station owner name, because republishing an owner's stations cancels all its running jobs.

|Bench|Soldering|Desoldering|Electrical testing|
|---|---:|---:|---:|
|Home|1|1|1|
|Repair shop|2|2|1|
|Kwartzlab|2|2|2|
|Engineering 5|3|3|2|

These levels are chosen to follow each source's equipment: a home bench has an iron, a pump and a small meter, and only places with oscilloscopes reach testing level 2. Tools come only from the station's own list, so a loose multimeter adds none. Mark all three `powered: true`.

|Difficulty|Soldering|Testing|Joints and time|
|---|---:|---:|---|
|1|1|none|4 joints, 2.4 s|
|2|1|none|8 joints, 4.8 s|
|3|1|1|16 joints, 9.6 s|
|4|2|1|32 joints, 19.2 s|
|5|2|2|64 joints, 38.4 s|

Levels are chosen so a home bench reaches difficulty 3. Times come from crafting-system. A route that uses a salvaged board also needs desoldering level 1.

**Iron temperature.** The display shows 150 °C at rest and 350 °C in use. It climbs evenly over 1.2 s when a permitted actor comes within 3 m on the same floor with a clear line, and falls over 20 s after 60 s with nobody there. 350 °C is the low end of the sourced range and the rest are chosen. Walking from 3 m to crafting's 1.2 m reach at 1.4 m/s takes 1.29 s, so the iron is hot on arrival. An earlier start is still accepted. Without power the display is blank, and crafting refuses a start with `tools` and cancels a running job with `power`. It refuses with `hands` while the player holds anything the recipe does not use, such as the multimeter.

**Choosing a gadget.** Crafting's `select(actor, station, route)` exists, but nothing in play calls it, and its offer otherwise takes the first ready route by ID. Until crafting-interface supplies its screen, a station with several ready products uses a chosen 0.40 s hold policy: a tap of E starts the named recipe on release, and a hold selects the next. A single ready product starts on the press, as the spoon does today.

### One solder joint

Crafting's clock decides every outcome. This item draws the motion and plays the cue. Times are from the start of stroke k, which is 0.60k seconds after `started`, with k starting at 0.

|Time|What happens|
|---|---|
|0.00 s|The right hand holds the iron and the left hand feeds solder. The iron starts to lift from the last joint.|
|0.35 s|`peak`. The tip is 0.04 m above joint k.|
|0.50 s|`stroke`. The tip is within 0.020 m of joint k. The sizzle, the smoke and the bright bead start on this event.|
|0.60 s|The tip has lifted 0.01 m. The next stroke begins, or the job finishes.|

- The bead goes from bright silver to its final finish over 0.40 s, chosen to end before the next joint.
- Joints follow a 40×30 mm grid at 5 mm spacing, 9×7 = 63 positions. Joint 64, the battery lead, is 5 mm outside it.
- Each contact emits four smoke particles that rise at 0.15 m/s and fade over 1.0 s, all chosen.
- The station's `sample(actor, stroke)` returns `open`, `power`, `permitted` and `tip`, the true distance from the drawn tip to the joint. Under crafting's rule 0.020 m hits and 0.021 m misses. If the model is not loaded, `tip` is 0, so an art failure never spoils a job.

Exact events, all from crafting-system, are as follows.

- **Success and material failure:** `begin`, `started`, then `peak`, `stroke` for each joint, then `contact`, `commit`, `result`, `practice`, `recover`, `finish`. The commit is on the last contact, at total time minus 0.10 s.
- **Cancel before the commit:** `cancel` with its reason, and no `finish` after it. The iron returns to its stand in 0.20 s without holding the player. No part is lost.
- **Miss:** `miss`, then `finish` 0.10 s later, with no `recover`, draw or loss.
- **Stopping the item:** the hold ends but crafting sends no event, so this item's own cleanup must stop the motion.

No press is buffered. On success crafting issues the gadget into the `output` unit at the commit. This item draws it on the mat, where its lamp blinks or its buzzer chirps for 0.15 s. Until somebody collects it with E on "Pick up", the bench offers nothing else. A material failure gives a 0.20 s crackle and a dark puff, and on every route loses only the joining pack, never a rare sensor.

### Risk and quality

Use crafting's formulas unchanged. F = max(0, 10D − 4S − 5B) percent and Q = min(100, 50+5S+5B − 5D), where S is skill 0 to 10 and B is the spare tool level 0 to 2.

- D = 1 with no skill: at home F = 10% and Q = 45, rough. In Engineering 5, B = 3 − 1 = 2, so F = 0% and Q = 55, standard.
- D = 5 with no skill at Kwartzlab: F = 50%, Q = 25, rough.
- S = 10 in Engineering 5: D = 5 has B = 0 from testing, so F = 10% and Q = 75, standard. D = 1 has F = 0% and Q = min(100, 105) = 100, fine.

Rough joints look lumpy and matt, standard ones smooth and satin, and fine ones smooth and shiny. Quality also changes how the gadget takes knocks.

|Grade|Impact that causes a dropout|
|---|---|
|Rough, Q below 50|closing speed 2.0 m/s or more|
|Standard, Q 50 to 79|closing speed 5.0 m/s or more|
|Fine, Q 80 or more|none|

The limits are chosen around ordinary drops. A fall from 1.1 m, hand height, lands at √(2×9.81×1.1) = 4.65 m/s and interrupts only a rough gadget. From 1.5 m, 5.42 m/s interrupts a standard one too. Read `closing` from the physics `impact` event where `a` or `b` is the gadget's body. A dropout turns every output off for 0.25 s. Dropouts at least 0.25 s apart add to a saved count, and the third one opens a joint. The gadget then stays off until it is repaired. A gadget in the hand or in a bag has no body and takes no impacts. Damage-model affects only registered parts, so register each placed gadget through `registerPart` with kind `prop`, profile `plastic`, its body handle and a `project` callback. Damage-model alone decides whether it breaks, and a break overrides a dropout from the same impact.

### Cells and power

Cells are real units inside the gadget's `cells` slot. Place them with Inventory's `move`, not `attach`: only the item that issued a unit may attach, detach or update it, and crafting or a shop issued these. Inventory adds the mass of contents, so a product's definition is the table mass minus its cells: 152 − 46 = 106 g for the flashlight.

- An AA alkaline cell holds 2,000 mAh and a rechargeable AA holds 2,000 mAh. A salvaged laptop battery holds 4,400 mAh. These are chosen round values.
- A series group's charge is the charge fraction c of its weakest cell. Current is the sum over all working parts, and each cell loses mA×s ÷ 3,600 mAh.
- Drain counts active simulation time. It stops while the game is closed and during a sleep skip, as crafting does for machine time.
- Output level is min(1, c ÷ 0.10). At c = 0.10 or more it is 1, at 0.05 it is 0.5 and at 0 it is 0. Lights dim, motors slow and sounds get quieter by this level.
- An armed sensor gadget draws 1 mA while waiting, so one set of cells lasts 2,000 h.
- The meter reads cells×(0.9+0.6c) V for alkaline, cells×(0.9+0.3c) V for rechargeable and 9.0+1.8c V for the laptop battery. Two fresh alkaline cells read 3.00 V and two flat ones 1.80 V. These lines are chosen. Compatibility uses nominal voltage.
- **Changing cells.** With compatible cells in the bag and c below 0.10, a tap of E on a placed gadget is "Change batteries" instead of the switch. It takes 0.60 s, commits at 0.50 s, as one crafting stroke does, and returns the old cells to the bag, or to the support beside the gadget if the bag is full. If neither has room, it is refused and nothing changes.
- **Recharging.** Up to four rechargeable AA cells in the bench supply's tray fill at 1,000 mA each, so a flat cell takes 2.0 h. The supply's current display falls to 0.00 when they are full. Alkaline cells are refused.

### Circuit check

Every route describes one circuit: a supply, a controlling part, inputs and outputs. `validate(circuit)` applies these rules at registration, for every registered material a slot accepts, because crafting's commit has no hook for a later check. It returns the first failed rule by name.

1. `voltage`: the nominal supply is inside each directly supplied part's range, including both ends.
2. `current`: total current is at most 2,000 mA for AA cells and 4,000 mA for the laptop battery, both chosen.
3. `logic`: a part marked "controller rail" needs a controller or data logger, which supplies 3.3 V and 5 V internally.
4. `inputs`: the number of analogue sensors is at most the controller's channels, which is 6 for the controller and 8 for the logger.
5. `socket`: each cell fits its holder.
6. `load`: at least one output exists.

Two rechargeable cells give 2.4 V, four give 4.8 V and eight give 9.6 V. All three pass the ranges below.

### Parts supplied by this item

Crafting-materials owns AA cells, copper wire, motors, the timer, controller, motor driver, data logger, optical encoder, load cell, distance sensor and thermal array. Use its definitions, masses and prices. This item adds the 28 parts below. Their masses and prices are chosen. C is common, U is uncommon.

|ID|Size mm|g|Cents|Rarity|Electrical role|
|---|---|---:|---:|---|---|
|`joining-pack`|50×40×10|12|150|C|solder, sleeves and screws, 7 g joins the product and 5 g is waste|
|`project-box`|120×70×35|60|300|C|frame|
|`chassis-plate`|150×100×20|90|500|C|frame|
|`cart-frame`|600×400×250|1,400|4,500|U|frame with four 80 mm wheels|
|`switch`|15×10×12|4|100|C|2 to 13 V|
|`holder-2`|58×32×16|8|200|C|two AA in series|
|`holder-4`|62×58×16|16|300|C|four AA in series|
|`led-white`, `led-red`, `led-infrared`|30×20×10 each|5 each|100 each|C|2 to 6.5 V, five lamps with resistors|
|`lamp-module`|20×20×12|12|500|C|2 to 6.5 V, 300 mA|
|`lens`|30×30×15|6|200|C|narrows a lamp|
|`strap`|200×30×5|25|300|C|head strap|
|`buzzer`|12×12×9|3|150|C|2 to 9 V|
|`speaker`|80×80×35|100|400|C|driven by a timer, tuner or board|
|`light-sensor`|6×5×3|1|100|C|2 to 9 V|
|`motion-sensor`|33×25×25|6|400|C|4.5 to 20 V|
|`sound-sensor`|35×15×14|4|300|C|3 to 6.5 V|
|`water-probe`|60×20×3|4|200|C|2 to 9 V|
|`reed-switch`|28×15×9|6|250|C|switch and magnet pair, 2 to 13 V|
|`tuner-module`|30×25×5|5|450|C|3 to 6.5 V, FM receiver|
|`radio-module`|29×15×11|4|700|U|controller rail|
|`fan-blade`|80×80×10|8|150|C|fits a gearmotor|
|`steel-core`|80×8×8|30|100|C|electromagnet core|
|`display-matrix`|130×33×15|35|1,200|C|4.5 to 6.5 V|
|`hopper`|100×80×100|45|400|C|holds 500 g of dry feed|
|`platter`|200×200×5|60|400|C|turning plate|
|`wheel-pair`|32×32×60|30|500|C|two 32 mm wheels|

The three LED packs count as three of the 28. Salvage adds three more. `salvaged-board` is 150 g, C and 200 cents. `salvaged-wire` is 100 g, C and 100 cents, and a 50 g piece from a charger also fits. `laptop-battery` is 250 g, U, 10.8 V and 2,500 cents. A salvaged speaker is the same 100 g `speaker` part. That gives 31 definitions in total.

Accepted supply ranges for crafting-materials' parts are chosen as follows: timer 4.5 to 9 V, controller and logger 4.5 to 13 V, motor driver 4.5 to 13 V, micro gearmotor 2 to 6.5 V and drive motor 9 to 13 V. The controller and driver have onboard regulators in this game. The distance sensor, load cell, encoder and thermal array use the controller rail.

### The thirty gadgets

This item owns the 30 electrical devices in crafting-system's catalogue: 12, 7, 5, 4 and 2 by difficulty.

Every gadget starts from a **base**. Base 2 is the project box 60 g, 7 g of the joining pack, size 1 copper wire 9 g, switch 4 g, `holder-2` 8 g and two AA cells 46 g: 134 g. Base 4 has `holder-4` 16 g and four cells 92 g instead: 188 g. The mass column is the sum for route A with alkaline cells. A rechargeable AA weighs 28 g, so it adds 5 g per cell. Every route produces the same gadget, and extra input mass is waste.

Current is the draw while working. Run time is 2,000 ÷ mA hours.

|ID|D|Base and added parts, route A|g|mA|What it does|
|---|---:|---|---:|---:|---|
|`bike-flasher`|1|2, `led-red`|139|40|red flash, 2 Hz, half on and half off|
|`bristle-bug`|1|2, micro gearmotor|144|100|crawls at 0.10 m/s|
|`continuity-tester`|1|2, `buzzer`|137|10|beeps on an unbroken circuit or bare metal|
|`desk-lamp`|1|2, `lamp-module`|146|300|wide steady light|
|`door-chime`|1|4, `speaker`, timer|296|150|two-note chime when pressed|
|`electromagnet-wand`|1|2, `steel-core`|164|1,000|lifts steel up to 500 g|
|`flashlight`|1|2, `lamp-module`, `lens`|152|300|narrow beam|
|`head-lamp`|1|2, `lamp-module`, `lens`, `strap`|177|200|medium beam, worn on the head|
|`kitchen-timer`|1|4, timer, `buzzer`|199|10|beeps after 1, 5, 10 or 25 min|
|`pocket-fan`|1|2, micro gearmotor, `fan-blade`|152|150|2 m/s breeze within 1 m|
|`pocket-siren`|1|4, timer, three `buzzer`|205|90|loud two-tone siren|
|`string-lights`|1|2, four `led-white`|154|80|20 small lamps on 4 m of wire|
|`door-alarm`|2|4, `reed-switch`, `buzzer`|197|20|beeps while a door is open|
|`dusk-light`|2|4, `light-sensor`, `led-white`|194|40|turns on in the dark|
|`motion-light`|2|4, `motion-sensor`, `lamp-module`|206|200|turns on when somebody moves|
|`pocket-radio`|2|4, `tuner-module`, `speaker`|293|60|plays a station|
|`rain-alarm`|2|4, `water-probe`, `buzzer`|195|10|beeps when wet|
|`sound-lamp`|2|4, `sound-sensor`, `led-white`|197|40|toggles on a loud sound|
|`walking-robot`|2|4 with `chassis-plate` for the box, micro gearmotor, timer|236|150|walks straight at 0.12 m/s|
|`automatic-feeder`|3|4, micro gearmotor, timer, `hopper`|251|120|drops 50 g of feed on a schedule|
|`infrared-remote`|3|4, timer, `led-infrared`|201|30|switches TVs from across a room|
|`light-follower`|3|4 with `chassis-plate`, two micro gearmotors, two `light-sensor`, timer, `wheel-pair`|278|250|drives toward light at 0.40 m/s|
|`scrolling-sign`|3|4, timer, `display-matrix`|231|120|scrolls a message|
|`turntable`|3|4, micro gearmotor, timer, `platter`|266|120|turns up to 2,000 g at 6 rpm|
|`distance-beeper`|4|4, controller, distance sensor, `buzzer`|226|50|beeps faster as things get closer|
|`heat-viewer`|4|4, controller, thermal array, `display-matrix`|254|120|shows warm bodies|
|`kitchen-scale`|4|4, controller, load cell, `display-matrix`|303|40|weighs up to 5,000 g to 1 g|
|`wheel-odometer`|4|4, controller, optical encoder, `display-matrix`|270|40|shows speed and distance|
|`follow-cart`|5|see below|2,191|1,600|follows a person with a 10 kg load|
|`radio-switch`|5|4, data logger, two `radio-module`|226|20|switches another gadget by radio|

`follow-cart` route A takes `cart-frame` 1,400 g, two drive motors 500 g, motor driver 20 g, controller 25 g, distance sensor 10 g, two `holder-4` 32 g, eight AA 184 g, wire 9 g, switch 4 g and 7 g of the joining pack, which makes 2,191 g at 12.0 V.

**Route B.**

- For the first 18 gadgets by difficulty and then ID, which run from `bike-flasher` to `sound-lamp`, a salvaged board replaces the switch, any timer and any buzzer, and salvaged wire replaces copper wire. Both routes use only common parts. The flashlight takes 12+60+150+100+8+46+12+6 = 394 g and leaves 394 − 152 = 242 g of waste.
- For `walking-robot` and the five D3 gadgets, a controller replaces the timer. Route A is common and route B is uncommon.
- For the four D4 gadgets, a data logger replaces the controller. Both routes need a rare sensor.
- For `follow-cart`, a laptop battery replaces both holders and all eight cells. The input is 2,191+5 − 216+250 = 2,230 g, so 39 g is waste. At 1,600 mA it runs 4,400 ÷ 1,600 = 2.75 h instead of 1.25 h. The distance sensor is rare on both routes.
- For `radio-switch`, a controller and an optical encoder replace the data logger. Both the logger and the encoder are rare.

This matches crafting-system's rule: 18 gadgets with two common routes, 6 with one, and 6 that always need a rare part.

**Frames.** The box, plate or cart slot also accepts any later material with `function: "frame"`, the same or smaller mass and at least the same inside space, so 3d-printing, woodworking-station and laser-cutting-and-cnc can supply cases without a new recipe.

### How gadgets are used

**Held.** Left click works the switch. From the counted flashlight clip, turning on makes contact and shows at 0.20 s and ends at 0.40 s, and turning off goes dark at 0.10 s and ends at 0.30 s. The switch clicks at contact. An interruption before contact changes nothing. Presses during the action are ignored. The player can walk and aim throughout.

**Putting down and picking up.** Today only the phone, food orders and the backpack can be drawn, dropped and picked up. Until held-item-use and pick-up-and-hold are built, this item supplies a model in the hand, an E offer "Put down" while a held gadget is aimed at a clear support within 1.5 m, and "Drop" when no support is in reach. Each creates a physics body. When the body sleeps, save its pose with `move`.

**Placed.** Interaction-arbitration shows one E offer at a time, so a placed gadget within 1.5 m uses one offer with a chosen 0.40 s hold policy: a tap works the switch on release, with the same times, and a hold picks the gadget up. Its priority is above the bench's 160, so it wins when aimed at.

**Settings.** On `kitchen-timer`, `automatic-feeder` and `scrolling-sign` each switch press moves to the next setting, then off. The object shows its setting.

**Light.** Register one night-light source per lit gadget. Values are chosen from about 90 lumens for the lamp module.

|Gadget|Kind|Candela|Inner and outer half-angle|Range|
|---|---|---:|---|---:|
|`flashlight`|spot|700|8° and 14°|30 m|
|`head-lamp`|spot|70|15° and 30°|12 m|
|`desk-lamp`, `motion-light`|spot|29|40° and 60°|6 m|
|`bike-flasher`|point, red|5|none|6 m|
|`string-lights`, `dusk-light`, `sound-lamp`|point|4|none|4 m|

White light is 5,000 K. Night-light-rendering fades a lamp to nothing at its range r: lux = candela×(1 − (d ÷ r)⁴) ÷ d². The flashlight gives 700×0.9375 ÷ 225 = 2.92 lux at 15 m, 1.40 at 20 m, 0.58 at 25 m and 0 at 30 m. Walls, floors and closed solid doors stop light. Clear glass passes 0.8 of it. `kitchen-timer` and the display gadgets glow but light nothing.

Use the source's `dimmer` for the output level. Today every `patch` rebuilds the whole fixed light set, so carried, moving and flashing lamps need the motion hook under Interfaces.

**Sound.** Use audio-system on the `effects` bus, and `radio` for the radio. It rejects a near radius below 0.25 m. Report each sound to perception with `R` set to the far radius. Perception then subtracts for walls (16 m each), doors, floors, glass and rain. Use `begin` for a lasting sound and `emit` for one click or chime, because each `emit` writes a memory for every hearer.

|Sound|Tone|Near and far radius|
|---|---|---|
|Buzzer|2,800 Hz, 0.10 s on and 0.10 s off|0.5 m and 12 m|
|Door chime|660 Hz then 523 Hz, 0.35 s each|1 m and 20 m|
|Siren|2,400 and 3,000 Hz, swapping every 0.25 s|2 m and 60 m|
|Radio|station programme|0.5 m and 8 m|
|Motor hum|180 Hz at full level|0.3 m and 4 m|
|Solder sizzle|filtered noise, 0.12 s|0.3 m and 3 m|
|Switch click|0.02 s click|0.25 m and 2 m|

Until a radio station item supplies a programme, `pocket-radio` plays an original eight-bar tune made with an instrument. Residents who hear a siren remember it, but none reacts to general sounds today, and gossip carries only the station shove story.

**Sensing.** Sensors sample 10 times a second, and only for loaded gadgets. They find people through one replaceable reader that lists the player, the drawn residents in `ctx.people.selected` and nearby animals. The probe adds test actors to that reader, because actors made by a test are not in `selected`.

- `door-alarm` sits within 0.05 m of a door leaf. A 0.10 m ray toward the leaf detects it. It beeps while the ray misses, and stops after 30 s or when the door closes.
- `motion-light` detects a person or an animal of at least 3 kg moving at 0.3 m/s or more within 5 m and 55° of its axis. It stays on for 30 s after the last detection. Walls, closed doors and glass block it, as they block body heat.
- `dusk-light` turns on after 2 s below 5 lux and off after 2 s above 15 lux, both chosen. The reading is the larger of `lux` from night-light-rendering's `at(point, normal)` and 20×`light` from `environment.at(point)`, which stops at 20 lux. The normal points away from the gadget's own lamps, so they do not count. Daylight reads 0 indoors today, so in a room only registered lamps keep it off.
- `rain-alarm` beeps while `environment.at(point)` gives `exposure` of `open` and `rain` above 0, or while it lies in water. Snow alone does not trigger it.
- `sound-lamp` toggles when a sound with a hearing range of 12 m or more happens within 6 m on the same floor with a clear line or an open door. A slammed door has 16 m; the game has no clap. Perception tells only residents about sounds, so this needs the sound hook under Interfaces. It ignores its own switch, and all sound for 1.0 s after toggling.
- `distance-beeper` beeps every 0.10+0.30d seconds, where d is the clear distance in metres from 0.02 to 4.00. This gives 0.106 s at the near end and 1.30 s at the far end. Beyond 4.00 m it is silent. Glass counts as an obstacle.
- `heat-viewer` shows an 8×8 grid over a 60° view out to 7 m. People read 34 °C, animals 38 °C, running engines 60 °C and everything else the local air temperature. Walls and glass hide warm bodies.
- `kitchen-scale` shows the mass of what rests on it. Above 5,000 g it shows `----`.
- `wheel-odometer` attaches to a bicycle and shows km/h and km. Until bicycles accept attachments, it works in the hand and measures distance walked.
- `continuity-tester` beeps for 0.20 s when clicked on a gadget with no open joint, or on an object whose material is metal, within 1.20 m.

**Moving.** These physics bodies are driven by a force at the wheels or feet. They push light objects, stop at heavy ones and fall off edges.

- `bristle-bug` changes heading by up to 45° every 0.5 s from its own seed. Maximum drive force is 0.5 N.
- `walking-robot` keeps its heading. Maximum force is 1 N. It climbs 5 mm.
- `light-follower` turns up to 90° per second toward the brighter of two directions 30° to each side. It reads lamp `lux` only, because daylight has no direction in that reading, and stops when both are below 5 lux. The unloaded wheel speed is π×0.032×310 ÷ 60 = 0.52 m/s, so 0.40 m/s is chosen for a loaded robot. Maximum force is 2 N.
- `follow-cart` follows the nearest person within 4.00 m and 15° of straight ahead who is not behind a wall, glass or a closed door. Its target speed is clamp(1.5×(d − 1.0), 0, 1.8) m/s. It turns up to 90° per second, brakes at up to 3 m/s² and drives with at most 20 N. Stopping behind a person needs at most 1.5×1.8 = 2.7 m/s², so it stops short of them. With nobody in view it brakes, beeps once and waits. It climbs 30 mm, so it needs curb ramps.
- All four stop driving when tipped more than 60° from upright, when held, or when their cells are flat.

**Other effects.** `electromagnet-wand` joins one steel object of 500 g or less within 0.05 m to a `held` physics body at its tip, and drops it when switched off. The object must have a registered body. Inventory treats lifting somebody's object as a taking. `pocket-fan` pushes loose objects under 20 g with up to 0.05 N and gives temperature-and-comfort a 2 m/s breeze. `turntable` stops above 2,000 g. `automatic-feeder` drops 50 g from real feed in its hopper every 4, 8, 12 or 24 h of active time, and beeps when empty. `scrolling-sign` offers eight localized messages: Open, Closed, Back in 5 minutes, Hello, Sale, Quiet please, Good luck and Do not touch. It scrolls at 30 dots per second.

**Transmitting.**

- `infrared-remote` toggles the nearest home device within 8 m and 15° of aim, using home-electronics `operate(id, verb, actor, serial)`. Walls block it and clear glass does not. It also toggles any `scrolling-sign`, which has an infrared eye, so it has a target before home-electronics is built.
- `radio-switch` carries its second radio module as a real unit in the slot `clip`. Without it the mass falls from 226 to 222 g. Every other gadget has an empty `clip` slot that can take it, and a left click then toggles that gadget. Range is 100 m in the open, 40 m (chosen) through one wall or floor and 15 m through two or more. A closed solid door counts as a wall and glass does not. The switch's lamp shows green for 0.30 s when the clip answers and red when it does not.

### Multimeter

The multimeter is an ordinary carried object, 130×65×27 mm, 160 g, one hand, 2,499 cents, sold at electronics and hardware shops. Every bench also has a loose one that belongs to the bench's owner. Anyone allowed at the bench may use it there, and Inventory's ownership rules cover taking it away.

- Left click with the meter in hand aims at a gadget, cell or bare circuit within 1.20 m with a clear line. The probes touch at 0.50 s and the action ends at 0.60 s, reusing the counted stroke. The reading changes at contact.
- A gadget or cell shows volts to two decimals. If its circuit is unbroken, a 2,000 Hz beep of 0.20 s follows. If a joint is open, the word OPEN appears and there is no beep. A broken board shows `----`.
- The reading stays until the next one. Invalid targets, including wall outlets and people, show `----`.
- Moving out of reach, losing sight of the target or being knocked down before 0.50 s cancels and keeps the old reading.

### Repair

At a bench, a gadget with an open joint or a rough grade offers "Repair joints". It takes four strokes, uses one joining pack, needs soldering level 1 and has D = 1. On success the joint closes, the dropout count returns to 0 and quality becomes the larger of its old value and the repair's Q, but at least 50. On failure only the pack is lost. The gadget keeps its ID, owner, cells and history. Today crafting refuses units with contents and always issues a new product, so repair waits for the `modify` change under Interfaces. A broken board cannot be repaired: it gives back its cells and becomes electronic waste.

## States and edge cases

Each gadget has one state: `off`, `on`, `armed`, `flat`, `open` or `broken`.

- `off` to `on` by the switch, or `off` to `armed` for a sensor gadget. An armed gadget reports its output separately as active or idle.
- Any working state to `flat` when c reaches 0. New cells return it to `off`, so nothing starts by surprise.
- Any state to `open` on the third dropout. Repair returns it to `off`.
- Any state to `broken` when damage-model breaks the object. This is final.

**Storage.** In a bag, a gadget that makes light or sound keeps running, with its light hidden and its far sound radius halved, chosen to suggest cloth. Moving gadgets switch off when picked up.

**Water.** Rain does not harm the closed boxes. Under water a gadget turns off, and opens a joint after 2.0 s, chosen to allow a rescue. Only `rain-alarm` works until then.

**Weather, season and time.** They affect only the gadgets that sense light, rain or heat.

**Leaving the area.** Physics suspends bodies in unloaded areas. State, setting, charge and pose are kept. On loading, timers, feeders and drain catch up on elapsed active time in one step, with at most one feed drop per due interval. Moving gadgets stay where they stopped and sensors do not run.

**Interruption at the bench.** Walking away, losing power, a closing door, a taken part or a replaced station before the commit cancels with no loss. After the commit the result stands. A second person gets `busy`.

**Partial failures.** If the bench model fails to load, the fallback bench is used and jobs still work. If a light or sound cannot be registered, the gadget keeps its state, logs one warning and retries when next switched on. If the inventory batch fails at the commit, nothing is made or lost and crafting reports the refusal.

**Stop and restart.** Every start gets a new generation. Stopping cancels jobs, removes lights, sounds, bodies, listeners and registrations in reverse order, and can run twice safely. A late result from an older generation is disposed. An error thrown from `setup` stops every feature and the map, so `setup` must not wait for models, and must catch and report failed bench rows.

**Reload.** Save version 1 of this item's record holds, per gadget: ID, state, setting, dropout count, output seed, last active time and clip link. Charge is saved per cell ID. The object, its quality and its owner stay in Inventory. A gadget without a record starts `off` with full cells. A record without its object is dropped. A corrupt or newer record is kept untouched and defaults are used.

**Stolen parts.** Crafting refuses stolen units today. If it later allows them, its title rules apply.

**Giving and selling.** Inventory refuses to give or sell a gadget unless its cells and clip are in the same request with the same kind of change. List them all.

**Weapons.** No gadget has a damage action, and names that crafting rejects stay rejected.

## Interfaces

### Changes requested from other items

On 24 December 2026 only crafting's first milestone exists. It lacks seven things. This item's milestone 1 adds 1 to 4, 6 and 7 to `src/things/crafting-system/`, and milestone 2 adds 5, each as the smallest shared change, unless an equivalent exists by then.

1. `registerUses(owner, names)` returns a remover. Today `actions` holds only `stir`, so every other product is rejected. Unknown uses still fail closed.
2. Five new property kinds: `voltage_mV` number, `socket` string, `function` string, `programmable` boolean and `inputs` number. If crafting-materials has named these already, use its names.
3. Retained slots. Today `retain` is accepted but every used unit is retired. Retained units must be moved, in the same commit and after the product is issued, into the product's slot named by the route, with their IDs kept. The product definition needs matching `bins`, and the waste sum must count the retained mass as product.
4. An optional `provider` on a product. Today every product gets `use: "crafting-system"`. With `provider: "electronics-bench"`, `def.use` names this item, and its inventory `bindUse` handler receives the unit.
5. An optional `modify` on a route, naming one retained slot. The slot matches a finished product by kind and allows contents. Success updates that unit's `condition` and issues no new one, and the route is exempt from the rule of two routes per product. Crafting, which issued the unit, must make the update.
6. The tap and hold policy on its station offer, described under Bench and tool levels.
7. `give` includes the unit's contents. Today it moves one ID, which Inventory refuses for a gadget with cells.

The files to check are `thing.ts`, `record.ts`, `messages.ts` and `checks.mjs` in `src/things/crafting-system/`, `src/things/localized-text-system/messages.ts`, `src/things/physics-and-ragdoll/audit.ts`, `tests/crafting-system.test.mjs`, `tools/things/crafting-system/probe.mjs` and `check.mjs`, and `tools/things/localized-text-system/writers.json`. New visible text goes through localized-text-system. The spoon keeps its `stir` use, with no retained slot or provider, so its behaviour, saved version and tests stay the same.

Two more shared changes are needed:

- **night-light-rendering, milestone 1:** a public `motion(id, {position, axis, dimmer})` on a registration, for up to 8 lamps at once, that does not rebuild the fixed set. The limit of 8 is chosen. Measure its cost first. Further lamps look lit but cast no light.
- **perception, milestone 3:** `onSound(listener)`, which passes each accepted event's `sound`, time and owner, and returns a remover. It runs after residents are served, and a listener that throws is removed.

### What this item uses

A missing ID in `requires` stops the game, so list only items in `src/things`. Crafting-materials, crafting-interface, home-electronics, held-item-use and pick-up-and-hold have specs but no code. Once built, they call this item's exports or join `requires`.

- **crafting-system:** `registerMaterials`, `registerRecipes`, `registerStations`, `select`, `subscribe`, `supply`, `practice`. The discipline is `electronics`. Until crafting-materials is built, this item registers the shared parts it needs with that spec's IDs and values, then removes its copies.
- **home-electronics:** `salvage(definition)`, `operate`, `read` and `definitions()`. Salvaging-materials owns the act of taking a device apart. Until either exists, test supply issues the three salvaged parts and shops sell them.
- **makerspace-equipment** has no spec yet. This item needs `bench(id)` returning base, work point, tool poses and power, and a `ready` event. Until then it places a fallback bench: a 1,200×600×900 mm table with the kit on it. A later model for the same equipment ID replaces only the table and never registers a second station.
- **crafting-interface:** `registerWork("electronics-bench", "electronics-bench", {begin, end})` for the solder motion, `registerModel` for the 30 products and `registerStationName` with "electronics bench". Until it exists, draw the motion directly from crafting's events, and use crafting's present context label.
- **inventory-and-ownership:** `bindUse`, `register`, `subscribe`, `preview` and `commit` with `hold`, `move` and `drop`.
- **interaction-arbitration:** one provider for placed gadgets on slot `interact`, and one for the meter on `primary`.
- **physics-and-ragdoll:** `registerBody`, `forceAt`, `joint`, `ray` and `on("impact")`. Register the body materials first.
- **night-light-rendering:** one `register("electronics-bench")`, then `patch` when a lamp is added or removed, with rising revisions and an `evidence` text. **environment-state:** `at(point)`.
- **audio-system:** `register(owner, key, source)`. **perception:** `emit` and `begin`.
- **economy:** `registerPrices`, with an `https` source address, an observed date and tax kind `ordinary` on every row. **save-state**, **capture-harness**, **held-props-and-grips**, **damage-model** and **player-activity-state** through their existing services.

Crafting decides whether a job starts, commits or fails, and this item decides what a finished gadget does. Once built, held-item-use owns the press for a held gadget and calls this item's use. Until then `bindUse` receives it.

### What this item provides

Export these from `src/things/electronics-bench/index.ts`.

- `registerCircuit(owner, revision, rows)` adds a gadget definition with its circuit, use and outputs, and returns a remover. Revisions follow crafting's rule of consecutive numbers.
- `validate(circuit)` returns `ok` or the failed rule.
- `read(unit)` returns state, charge, level, volts, setting, dropout count and active outputs.
- `operate(unit, actor, input)` switches or sets a gadget. It returns the refusal reason or the new state.
- `draw(unit, mA, seconds)` takes charge for another item's action and returns the seconds it could supply.
- `transmit(unit, band, code)` and `registerReceiver(owner, key, {point, level, band, receive})` send a signal with the wall rules above. `transmit` returns the receivers reached.
- `fail(unit, reason)` and `repair(unit)` set and clear an open joint. Quest-fix-it can use them for gadgets.
- `on(kind, listener)` delivers `switched`, `active`, `idle`, `dropout`, `opened`, `repaired`, `flat`, `moved-cells` and `transmitted`, each with the unit, sequence and time. Listeners run from a queue after the save, so a slow one never delays a commit and one that throws does not stop the others. Unknown kinds, bands and inputs are refused with a reason.
- `registerBench(owner, revision, rows)` adds bench positions with equipment ID, class, place, base, power and permission.

**Hooks for dependents.** None is built, and crafted-toys and prototype-gadgets have no spec yet. Crafted-toys uses `registerCircuit` for RC cars, and `draw`, `transmit` and `registerReceiver` for steering, and owns their driving. Prototype-gadgets uses `transmit` for its street light device (its own band, received by the street light owner) and one-use garage remote, sound and motor outputs for its goose decoy, `draw` for its launcher and thruster, and `fail` for unreliability. Crafting-system's planned battery kart reads testing level 2 from Kwartzlab and Engineering 5 benches.

### Files

Put code in `src/things/electronics-bench/`, the test driver, home bench count and Blender sources in `tools/things/electronics-bench/`, and exports in `public/assets/things/electronics-bench/`. Expose the QA control through the loopback getter pattern used in `src/main.ts`. Keep the existing studio worktables and shop rooms unchanged.

## Coverage

There are 78 bench positions in the two cities.

|Place|Benches|Source|Who may use them|
|---|---:|---|---|
|Engineering 5, floor 2|6|Sedra page, 11 November 2025|enrolled students 08:00 to 22:00, chosen until campus-maker-spaces supplies the rule|
|Kwartzlab, 145 Bedford Road, Kitchener|3|hackerspaces wiki|members at any hour, others while a member hosts them|
|Repair counters|13|`service-shop-interiors.md`|staff only|
|Homes|56|draw below|household members and their guests|

The repair counters are the eight tagged repairers and five phone shops listed by map ID in `service-shop-interiors.md`. Ten are in Kitchener and three are in Waterloo. The room registry has no E5 electronics room, so those six are labelled `inferred: room` until campus-maker-spaces supplies it.

**Home benches.** Home-workshops does not count electronics benches, so this item owns the draw. A household qualifies if a member is 14 or older. The chance is 0.09 if a member has the duty `remote support` or is a student of 16 or older, and 0.04 otherwise. Both are chosen, as no source gives a local share. Hash `householdId|electronics-bench|home` with 32-bit FNV-1a, take it modulo 2,147,483,647, seed `random` from `src/geo.ts` and compare the first value. Run in Node against `public/assets/population.json` on 24 December 2026, all 1,000 households qualify, 271 have the higher chance, 53.55 benches are expected and 56 result, 23 of them in the higher group. The first five are h0027, h0034, h0065, h0093 and h0094.

A home bench needs 1.2×0.6 m of floor or an existing desk of at least that size in a workshop, basement, study or bedroom, in that order, supplied by the room's owner.

**Placing and reporting.** Positions whose room is not built stay on a waiting list. The audit prints each with its ID, city, source, status and the item it waits for. Placed plus waiting must equal 78.

**Parts.** The 12 electronics shops and 5 computer shops named by electronics-and-phone-store-interiors each stock four of every common part and one of each uncommon part that passes crafting-materials' 2,000 in 10,000 draw. Rare parts are never on open sale and come from the sources crafting-materials names. Each common part has two channels in each city: electronics and hardware shops for new parts, device salvage and a shop's surplus bin for salvaged ones. Shop-stock-and-assortment keeps the counts. It has no code and the shops have no spec yet, so their rows wait and nothing is free.

## Art direction

**Look.** Benches look used. The station is dark blue-grey, #2E3A46, with a red three-digit display. The iron has a blue foam grip, #2F6DB5, as in crafting-interface, and a flux-stained silver tip. The mat is green silicone, #3C7A5A, with burn marks. The multimeter is yellow, #E0B020, with a grey face. No maker names or logos appear.

**Gadgets.** Each gadget must be recognizable by its outline at 3 m: the flashlight has a lens tube, the robot two feet, the cart a flat tray and rails, and the sign a long red dot display. Boxes are matt ABS in grey #6E7378, black #25282B, white #D9D8D2 or orange #D9682B, picked from the object's ID. One side is clear plastic, so the joints can be seen.

**Bench kit.** Seven parts: station with stand (the Weller's 150×120×98 mm), iron (210×25×25 mm, as in crafting-interface), mat with board holder, solder reel, bench supply, multimeter and hot air tool.

|Object|Triangles|Draw calls|Most visible|Total triangles|Total calls|
|---|---:|---:|---:|---:|---:|
|Bench kit|6,200|4|6|37,200|24|
|Fallback table|300|1|6|1,800|6|
|Gadget|1,800|1|20|36,000|20|
|Loose part|300|1 per type, instanced|40 of up to 14 types|12,000|14|
|Smoke|2 per particle|1 for all|48|96|1|

These are chosen limits, not measurements. The worst case is 87,096 triangles and 65 draw calls. Six kits fill the Engineering 5 room, and six jobs show at most 48 particles.

**Textures.** Use one 2,048×2,048 atlas: five bench tiles of 512 pixels, 30 gadget tiles of 256 and 31 part tiles of 128. The iron and solder reel share the station's tile. Colour, normal and combined roughness, metal and occlusion maps are KTX2 files that decode to ASTC 4×4 or BC7 at one byte per texel. With mips each is 5.33 MiB, so the total is 16.0 MiB. Displays use one 512×256 single-byte texture of 0.13 MiB.

**Joints.** Each visible joint is an 8-triangle dome. A gadget shows at most 24, which is 192 of its 1,800 triangles. Grade changes only roughness and shape: rough 0.75 and lumpy, standard 0.45, fine 0.20.

**Distance.** This item makes no reduced models. Level-of-detail decides visibility.

**Reference.** Match the edge softness and wear of `public/assets/repair-stand.glb` for the kit and `public/assets/study-props.glb` for the gadgets, rendered side by side.

## Milestones

```json
[
  {"title":"Solder a working flashlight at a bench","goal":"Add crafting changes 1 to 4, 6 and 7, the lamp motion hook, the bench kit with its store units and fallback table, the solder motion, sizzle and smoke on crafting's strokes, and the flashlight by both routes, with its hand model, put down, pick up, switch, light, cells and saved state."},
  {"title":"Read, wear out and repair a gadget","goal":"Add crafting change 5, cell drain, dimming, battery changes and recharging, the multimeter, knocks that cause dropouts and open joints, and the bench repair."},
  {"title":"Make the light, sound and sensing gadgets","goal":"Add the other sixteen stationary difficulty 1 and 2 gadgets with both routes, the circuit check, perception's sound hook, their sensors, lights and sounds, and their response to walls, glass and doors."},
  {"title":"Make the moving, transmitting and rare gadgets","goal":"Add the last thirteen gadgets, including the bug, robots, follow cart, remote and radio switch, so all thirty pass the route and use audit."},
  {"title":"Supply parts and open the service to other items","goal":"Register salvaged and shop parts with prices and stock, accept frames from other stations, and prove circuits, power, radio and faults with a test toy and a test prototype."},
  {"title":"Put every bench on the map","goal":"Register all 78 bench positions in both cities with levels, access and power, report placed and waiting rows, and meet the budget with six benches in view."}
]
```

Players cannot reach any of this until milestone 5 sells parts and milestone 6 places benches. Until then only the test probe supplies them.

## Acceptance checks

**Common setup.** None of these checks can run today. Milestone 1 adds `tools/things/electronics-bench/probe.mjs` and `check.mjs`, following crafting-system's two files. Run `node tools/things/electronics-bench/check.mjs N ../proofN` from source, where N is the milestone. As there, the probe replaces the feature catalogue in the test build and calls `registerCapture`. It provides `seed`, `start`, `to(seconds)`, `use`, `charge`, `impact`, `light`, `sound`, `place`, `actor`, `barrier`, `draw`, `fault`, `release` and `trace`. It forces inputs only, never a calculated result. It registers the test bench, its store units and stock again on every load, because fixtures do not survive a reload.

Use Chrome on Ralph with Metal, 960×540 CSS pixels, scale 1, muted output and `?qa`. Set the time as crafting's check does: `page.clock.setFixedTime(1797699600000)` (19 December 2026, 12:00 in Toronto), stored atmosphere Clear at minute 720, `Math.random` seeded with 12345, `walk.freeze()`, then `walk.clockQA.pin(time, "Clear")`. Changing `Date.now` alone does not set the game clock. Go to Dana Porter Library level 2 with `walk.go(-22.71,39.35,1.54,.14)`. This is **place P**, with the player's feet at x −22.71, z 39.35 and height 6.788 m. The test bench base is at (−23.51, 6.788, 39.35) and its work point is at height 7.888 m. The **normal view** is the following camera at yaw 1.54 rad, pitch 0.14 rad and vertical field 69.902°. The **wide view** is an independent camera at (−19.7, 9.2, 37.9) looking at (−24.45, 8.15, 38.69) with vertical field 76°. Crafting-system's author measured this setup; it was not rerun for this spec.

Wait for `crafting-system/ready` and `electronics-bench/ready`, then for the named event before each capture. Unless a check says otherwise, use skill 0, a home bench with all levels at 1, fresh alkaline cells and forced draw 99. For moving gadgets the probe registers a `static` box of 40×40 m, the **flat support**, 200 m above P. At P's height it would cross the library's walls. Cameras and test actors move up with it, and the probe supplies its light readings.

1. **Milestone 1, normal view.** At P start flashlight route A with draw 10. Expect peaks at 0.35, 0.95, 1.55 and 2.15 s and strokes at 0.50, 1.10, 1.70 and 2.30 s. At each stroke the drawn tip is at most 0.020 m from the joint, and the sizzle, smoke and bead start in the same update. F = 10, and draw 10 is not below 10, so one flashlight exists in the `output` unit at 2.30 s and is drawn on the mat. Its gross mass is 106+46 = 152 g and Q = 45, rough. The job finishes at 2.40 s with 5 g of waste. The two AA cells keep their IDs in the slot `cells`.
2. **Milestone 1, wide view.** Record the same job from the wide camera at 0.50, 2.30 and 2.40 s. The player, bench, iron and smoke are visible, the tip meets the board and the player's aim is unchanged. Then collect the flashlight with E, see it in the hand, aim at the mat and click. The light is off at 0.19 s and on at 0.20 s, and the action ends at 0.40 s. In paired captures at one moment, mean brightness in a 20-pixel circle at the beam centre is at least 8 of 255 higher with the light on. A second click turns it off at 0.10 s. Reload with it on. Expect the same ID, state and cells. Put it on the bench with E, then pick it up by holding E for 0.40 s.
3. **Milestone 1, edge cases.** Repeat with draw 9. Since 9 < 10, only the joining pack is lost and practice rises by 1. Repeat route B with draw 99 and expect 242 g of waste. In separate runs at 2.29 s, move away, cut power, remove the lens and replace the station. Each gives one `cancel`, no `finish` and no loss. Start with no power and expect the reason `tools`. Force the tip error to 0.020 m and then 0.021 m for a hit and a miss, where the miss gives `miss` then `finish`. Start before the iron is hot and expect acceptance. Stop the item twice during a job, restart it and release the old model load. Expect one station, one light owner and no late object. Run `tests/crafting-system.test.mjs` and crafting's own `check.mjs 1`. Both pass as before.
4. **Milestone 2, normal view.** Switch the flashlight on and advance drain directly. It uses 300 mA of 2,000 mAh, so it lasts (2,000 ÷ 300) × 3,600 = 24,000 s. At 21,600 s, c = 0.10 and the light is 700 cd. At 22,800 s, c = 0.05 and it is 350 cd. At 24,000 s it is `flat` and dark. Use the meter at c = 1, 0.05 and 0. Expect 3.00, 2×0.93 = 1.86 and 1.80 V on the screen, each at 0.50 s with a beep. The digits are readable in the normal view.
5. **Milestone 2, wide view.** On the flat support, put down the rough flashlight, switched on, and give its body `impact` events with closing speeds of 1.99, 2.00, 2.00 and 2.00 m/s, one second apart. Expect no dropout, then two dropouts of 0.25 s, then state `open`. The meter shows 3.00 V and OPEN with no beep. Repair it at the bench with draw 99. After four strokes it is `off`, Q = max(45, 45, 50) = 50, the count is 0 and the ID is unchanged. Record each stage from the wide camera.
6. **Milestone 2, edge cases.** Seed skill 1 for Q = 50, a standard flashlight, and skill 10 for Q = 95, a fine one. The standard one ignores 4.99 m/s and drops out at 5.00 m/s. The fine one ignores 7 m/s. Change cells with a full bag and a free support, then with no free place. The first puts the old cells beside the gadget and the second refuses with no change. Put a flat rechargeable cell in the tray for 7,200 s and expect c = 1. An alkaline cell is refused. Measure through a glass barrier and from 1.21 m. Both show `----`.
7. **Milestone 3, normal view.** Build each of the sixteen gadgets by both routes and use each once against its named target. Expect 32 products with the masses in the table and 16 different effects in the trace. Capture each at work. For the motion light, move a probe actor at 0.30 m/s at 5.00 m and expect light. At 0.29 m/s or 5.01 m expect none. It turns off 30 s after the last movement.
8. **Milestone 3, wide view.** Place the desk lamp, string lights, dusk light, sound lamp and flasher 0.25 m apart on the 1.2 m bench. Switch on the first two and the flasher, arm the others, force the light reading to 4 lux for 2 s and make one sound with `R` 12 m through perception's `emit`. All five are lit in the wide view, with the flasher captured in its on half, and each lamp's light starts at its lamp. Force 16 lux for 2 s and only the dusk light turns off.
9. **Milestone 3, edge cases.** Put a wall, clear glass, a closed solid door and an open door in turn between each sensor and its target. Results match Behaviour, including glass blocking the motion light but passing the flashlight. Submit circuits with a 1.9 V lamp supply, a 2,001 mA load, a distance sensor without a controller, seven analogue sensors on one controller, an AAA cell in an AA holder and no output. Expect `voltage`, `current`, `logic`, `inputs`, `socket` and `load`.
10. **Milestone 4, normal view.** Place the follow cart on the flat support with an actor straight ahead. At d = 1.0, 1.6, 2.2 and 4.0 m expect target speeds of 0, 0.9, 1.8 and 1.8 m/s. At 4.01 m it brakes and beeps once. Load 10 kg, walk the actor 10 m at 1.4 m/s and stop. The cart keeps the load, follows and stops without touching the actor. Repeat with a second person closer in the beam, and the cart follows that person.
11. **Milestone 4, wide view.** Start the bug, the walking robot and the light follower together, 1 m apart, with a lit flashlight 3 m ahead of the follower. After 5 s at steady speed the robot has moved 0.60 m ± 0.06 m and the follower has turned toward the light. The bug's path is identical in two runs with the same seed. Each stops at a wall. A robot walking into a 5 g object pushes it, and one walking into a standing actor stops without moving the actor.
12. **Milestone 4, edge cases and audit.** Clip the radio to a desk lamp. Set distances and walls as probe records. It answers at 100 m in the open, 40 m through one wall and 15 m through two, and fails at 100.1, 40.1 and 15.1 m. Remove the clip and expect 222 g. Audit all 30 gadgets and 60 routes. Expect 12, 7, 5, 4 and 2 by difficulty, 18×2+6 = 42 common-only routes and 18 scarcer ones, a distinct effect for each gadget and no weapon. Break one needed capability on each route and expect no product.
13. **Milestone 5, normal view.** Issue the parts from a television, laptop, desktop, soundbar and router with home-electronics' yields, or with a test copy of them if it is not built. Expect 2+1+2+1+1 = 7 boards, 2+1+0+2+0 = 5 speakers, 1 battery and 1+0+1+1+0 = 3 wires. Build a door chime from them and hear it. Buy the new parts for a flashlight from a test seller for 150+300+100+25+200+180+500+200 = 1,655 cents. Economy adds 13% tax: 1,655+215 = 1,870 cents. With 1,869 cents on the card the sale is refused.
14. **Milestone 5, wide view.** Register a test toy with one motor and a receiver, and a test prototype with a transmitter that fails on its second use. The prototype starts the toy across the bench once, then becomes `open`. Both are visible from the wide camera and the trace shows `transmitted`, `switched` and `opened` in that order.
15. **Milestone 5, edge cases.** Offer a printed box marked `function: "frame"` at 60 g and at 61 g. The first is accepted and the second is refused. Call `draw` for 7,200 s at 2,000 mA on fresh cells and expect 3,600 s supplied. Remove the test toy's owner during use. Its light, sound and receiver disappear and the other gadgets keep working. Load a stored record with a higher version and expect no write to it.
16. **Milestone 6, normal and edge views.** Run the audit script. Expect 6+3+13+56 = 78 unique equipment IDs, with placed plus waiting equal to 78. Register the list twice in reverse order and expect the same 78. For each of the four bench classes, bind its record to the test bench at P and capture it. The levels match the table. A stranger is refused at a repair counter, and a student record is accepted in Engineering 5 with `clockQA` pinned at 21:59 and refused at 22:00. Visit every placed bench, if any, and list the waiting ones with their owner.
17. **Milestone 6, wide view and performance.** Place six fallback benches in two rows of three, 2.0 m apart, on the isolated flat support, with 20 gadgets, 40 parts of 14 types and six jobs in progress. Set the wide camera 6 m from the centre and 3 m above the support so that all are in view. Once assets are ready, render with and without this item and read `walk.info()` straight after each `walk.render()`. The difference is at most 87,096 triangles and 65 draw calls, with shadow passes reported separately. Added texture memory is at most 16.2 MiB. Then run live, not frozen, for 60 s with and without this item. The median frame time rises by at most 1.0 ms, chosen. None of these limits has been measured: record the scene without the item first.
18. **Milestone 6, detail comparison.** In the wide scene and at P, pause time and capture the normal rendering and one with full detail forced for this item. No pixel differs by more than 1 of 255 in any colour channel. Repeat at 3, 6, 20 and 40 m from a bench.

At every milestone also run `npm run check` and this item's unit tests. Keep proof files outside source.

## Out of scope

- Crafting-system: job timing, risk, practice, commit. Crafting-interface: recipe screen. Recipe-discovery: learning recipes.
- Crafting-materials: shared parts. Salvaging-materials: taking devices apart. Home-electronics: TVs, laptops and their faults.
- Makerspace-equipment: final furniture and other machines. Campus-maker-spaces: Engineering 5 rooms, cards, schedules. Teaching-lab-kit: oscilloscopes and lab benches.
- Service-shop-interiors: repair counters and staff. Electronics-and-phone-store-interiors: shops. Shop-stock-and-assortment: stock counts.
- Crafted-toys: RC cars. Prototype-gadgets: its own devices. Vehicle-builds-and-mods: vehicle wiring.
- Not included: mains wiring, phone repair, programming screens, burns and shocks.
