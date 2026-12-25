# Stockrooms, staff rooms, offices and walk-in coolers

## Summary

Every generated shop, restaurant and office in Waterloo and Kitchener has working rooms behind its public floor. A stockroom holds steel racks and cartons that match what the business sells. Food and drink businesses have walk-in coolers and freezers with heavy insulated doors, cold air and an inside release. Staff have a room with lockers, a table and a microwave, and a private washroom. The manager has a desk, a safe holding real dropped cash, and a monitor showing only what the shop's cameras see. Workers take breaks here, and a robber goes looking for the safe.

## References

"Page read" means the text of the source was read. "Search extract" means only a search result was read, because the page refused access. No gameplay footage could be played on the writing computer, so no timing below comes from counted frames.

| Source and date | What it shows | What to take |
|---|---|---|
| [Norlake Kold Locker sheet](https://norlake.com/wp-content/uploads/2024/03/079297-Kold-Locker-Walk-ins-Spec-Sheet-1.pdf), stored under March 2024, PDF text read | Walk-ins 6, 8 or 10 ft wide and 6 to 14 ft deep. Height 7 ft 4 in without a floor and 7 ft 7 in with one. Panels 4 in thick, 26 gauge stucco-embossed steel, doors 26, 30 or 36 in, spring closer, cam-lift hinges, lock with inside safety release, thermometer, light switch with pilot light, LED light above the door, heated door frame, +37 °F and −10 °F | Every walk-in dimension, fitting and set temperature |
| [Norlake walk-in specification manual](https://norlake.com/wp-content/uploads/2020/07/nor-lake-walk-in-specification-manual.pdf), April 2022 text in a file stored under July 2020, PDF text read | Insulated floor panels 4 in thick, with a 45° joint to the wall | The raised freezer floor and its coved edge |
| [Kolpak architectural specifications](https://www.welbiltemea.com/getmedia/d2ff9941-d243-4499-9b03-4e9ec227897e/1010_ArchitecturalSpecifications.pdf), 24 June 2021, search extract | Panels 11.5 to 46 in wide, door 78 in high | Panel joints and the door height of 1,981 mm |
| [ULINE.ca H-5189 shelving](https://www.uline.ca/Product/Detail/H-5189/Industrial-Shelving/Boltless-Shelving-48-x-24-x-84), undated, page read December 2026 | 48 × 24 × 84 in, five shelves, 300 lb per shelf, 145 lb total, CAD $352, grey steel with particle board, 1.5 in adjustment | The stockroom rack |
| [AMSEC DSF2014 drop safe](https://americansecuritysafes.com/product/dsf2014/), undated, search extract | 20.25 × 14 × 14 in, 84 lb, 11 gauge body, 0.5 in door, deposits up to 4 × 2.75 × 10.5 in | The standard safe and its slot |
| [Single-tier employee locker](https://www.schoollockers.com/employee-lockers/ventilated-employee-lockers-single-tier-252/single-tier-ventilated-employee-locker.html), undated, search extract, and a [Canadian example](https://jbequipment.ca/product/single-tier-steel-lockers/) | 12 × 18 × 72 in on 6 in legs, louvres, shelf, hooks and coat rod. Two-tier banks fill the same outline | The locker |
| [Ontario eating periods guide](https://lawyerinfo.ca/guides/ontario/employment-rights-ontario/eating-periods-in-ontario-the-30-minute-meal-break-rule/), undated, search extract | Thirty minutes off so that nobody works more than five hours in a row. It may be split in two | When breaks are due |
| [Ontario Regulation 851](https://www.ontario.ca/laws/regulation/900851), search extract | An eating place is required at 35 or more workers | The larger staff room |
| [Store robberies in GTA Online](https://gta.fandom.com/wiki/Store_Robberies), undated, search extract | Twenty stores keep a second pot of money in a back-room safe | The reason to walk past the counter |
| [Safes in Red Dead Redemption 2](https://www.gamepur.com/guides/how-to-crack-a-safe-in-red-dead-redemption-2), undated, search extract | A quiet way and a loud way into the same safe | Several physical ways in, each with its own noise |

## Player experience

I follow a shop worker through the staff door. Grey racks stand against the back wall with brown cartons on them, and the printing on the cartons matches the shelves outside. Some shelves have gaps and one carton is open. I can lift a carton off a shelf, and the gap stays.

Behind the next opening is a white embossed steel box with a thick door. A small display beside the handle reads 2.8 °C. The door comes away from its gasket with a soft suck. Cold mist rolls out over my shoes and the fan gets louder. Inside, milk crates and drink cases stand on wire shelves. The door closes behind me by itself, and the round release lets me out even when somebody has padlocked the outside.

In the staff room a cashier hangs up a coat, heats lunch, watches the plate turn, and eats at the table. The seat is empty again when the break ends. The washroom bolt shows red while someone is inside.

In the small office a monitor on the desk shows four pictures of the shop. Beside the desk a grey safe stands on a bolted stand. If I try its handle it does not move. If I know the code the student types it, the bolts slide and the door swings open on real cash envelopes. If not, I need someone who knows it, or a lot of noise.

In a good version, names on lockers match the workers, the stock matches the shop, and the money in the safe came through the till. A bad version has the same shelf copied ten times, a safe with random money, a cooler that traps the player, a monitor playing a loop, or a floating "crack safe" label.

## Behaviour and numbers

All sizes are width × depth × height in millimetres. Local x runs east, z runs south and the entrance side is south. "Chosen" marks a value with no source.

### Which business gets which rooms

A stable hash of the unit key gives each draw a value u, at least 0 and below 1. An item is present when u is below its share. All shares and areas are chosen, because no local survey exists. A matched floor plan or landmark brief always wins over this table.

| Business | Stockroom | Staff room | Office | Walk-in cooler | Walk-in freezer |
|---|---|---|---|---|---|
| Convenience and gas kiosk shop | always | always | 60 m² and up | 100 m² and up | none |
| Grocery | always | always | always | always | 150 m² and up |
| Beer, wine and liquor | always | always | always | always | none |
| Full-service restaurant and pub | always | always | 80 m² and up | 60 m² and up | 120 m² and up |
| Quick service, café, bakery and dessert | always | always | 80 m² and up | 80 m² and up | share 0.40 at 120 m² and up |
| Pharmacy and other retail | always | always | 60 m² and up | none | none |
| Office, bank, clinic and salon | supplies only | always | always | none | none |
| Vacant unit | fixed shell only | fixed shell only | fixed shell only | none | none |

The area is the clear floor area of the unit, and a unit exactly on a limit gets the room. Every occupied unit has access to a staff washroom. A business with a till and no office keeps its safe in the stockroom, where it replaces the 914 mm rack. A documented kiosk uses its under-counter store and shared annex from [the shop layout generator](shop-layout-generator.md) and gets no new room. A bank vault belongs to `heist-uptown-bank`.

### Room envelopes

The shop layout generator reserves space and this item fills it. This item supplies these reservations through `envelopes(business)`.

| Room | Clear space | Difference from the layout default |
|---|---|---|
| Stockroom, compact | 2.40 × 2.40 m | none |
| Staff room, compact | 2.40 × 2.40 m | none |
| Office | 2.50 × 2.70 m | larger than the 2.40 m default station |
| Staff washroom | 2.00 × 2.40 m | none |
| Walk-in W ft × D ft | (W + 0.171) × (D + 0.971) m, with W and D in metres | larger than the default station |

The smallest walk-in envelope is 2.000 × 2.800 m and the largest is 3.219 × 5.238 m. The 0.971 m leaves 50 mm behind the box and 0.921 m in front, so the 0.762 m door leaf swings with 0.159 m to spare.

Choose the walk-in by clear floor area: 6 × 6 ft below 120 m², 6 × 8 ft from 120, 8 × 10 ft from 300, and 10 × 14 ft from 1,000 m². These bands are chosen. If an envelope does not fit, try the next smaller walk-in. If 6 × 6 does not fit, ask `drink-coolers-and-freezers` for one upright cabinet in the stockroom and report the substitution. If only a 2.40 × 2.40 m office is offered, use a 1,200 × 600 desk and a 0.95 m seat strip. That uses 0.60 + 0.95 = 1.55 m, which clears the door sweep that starts at 2.40 − 0.813 = 1.587 m.

Interior doors are 813 mm flush leaves from the [interior shell kit](interior-shell-kit.md), swinging into the room. The washroom leaf is 864 mm. Both widths are chosen from common sizes. Ceilings are the shell's, or 2.70 m where none is given.

### Stockroom

Racks come in two widths: `rack-1219`, which is 1,219 × 610 × 2,134, and `rack-914`, which is 914 × 610 × 2,134. The first is sourced. The second is chosen as its narrow version. Each has five shelves rated at 136,078 g per shelf. The large one weighs 65,771 g and the small one 52,000 g, chosen. A finish draw below 0.60 gives grey powder coat, otherwise galvanized steel.

In the compact room the large rack stands at x 0.030 to 1.249 and the small one at x 1.300 to 2.214 against the back wall. The clear strip is 2.40 − 0.61 = 1.79 m. That is above the layout spec's 1.20 m main route. The door opening is at x 0.200 to 1.013.

Larger rooms add wall racks first, then double rows 1.22 m deep with 1.20 m aisles. One double row needs 1.20 + 1.22 + 1.20 = 3.62 m of width. A room 3.61 m wide gets none. Never block a door, panel or drain.

Cartons come in three sizes, all chosen as common shipping sizes: `carton-s` 305 × 305 × 305 at up to 9,000 g, `carton-m` 406 × 305 × 305 at up to 12,000 g, and `carton-l` 457 × 457 × 406 at up to 16,000 g. The clear height between shelves is 470 mm, so only one carton fits in height. Leave the top shelf empty of heavy cartons. With `carton-m`, each `rack-1219` shelf holds floor(1,219 / 406) = 3 across and floor(610 / 305) = 2 deep, which is 6. Each `rack-914` shelf holds 2 × 2 = 4. Four loaded shelves on each give 24 + 16 = 40 places. A full shelf weighs 6 × 12,000 = 72,000 g, below its rating.

The number shown is the overstock from `shop-stock-and-assortment` divided by its case size, rounded up and limited to the places available. Until that item supplies stock, use floor(places × f), where f = 0.40 + 0.45u. The compact room therefore shows floor(40 × 0.40) = 16 to floor(40 × 0.8499) = 33 cartons. Placeholder cartons say the product family, never a count, and are reported as placeholders.

One carton in eight is open, chosen. An open carton shows real contents to its fill level. Each room also has a step stool 430 × 460 × 600, a safety knife holder, a tape gun on a hook, a flattened-carton bin and a hand truck space 0.60 × 0.60 m. The hand truck and pallets come from `moving-boxes-dollies-and-pallets`.

### Walk-in coolers and freezers

| Outside W × D | Height | Interior | Shelving |
|---|---|---|---|
| 1,829 × 1,829 | 2,235 without floor | 1,625 × 1,625 | back 1,524, side 1,067 |
| 1,829 × 2,438 | 2,235 | 1,625 × 2,234 | back 1,524, side 1,524 |
| 2,438 × 3,048 | 2,235 | 2,234 × 2,844 | back 1,829, both sides 1,829 |
| 3,048 × 4,267 | 2,235 | 2,844 × 4,063 | back 2,438, both sides 3,048 |

Each wall is 102 mm thick, so the interior is the outside less 204 mm. The interior height without a floor is 2,235 − 102 = 2,133 mm. Freezers are 2,311 mm high outside with 2,311 − 204 = 2,107 mm inside, and have a floor 102 mm above the room. Both clear the 2.00 m head height. Shelving is 1,800 mm high and rated at 68,000 g per tier, as in the home storage spec's wire unit. Its 457 mm depth and four tiers are chosen, because that unit is 450 mm deep with five shelves. A single side shelf stands on the east wall, so the west side stays free to stand in.

The door leaf is 762 × 1,981 mm in a 1,219 mm frame panel. Hinges are on the west by default and mirrored when the approach is on that side. The refrigeration housing stands on the roof, 900 × 700 × 450, chosen. If the ceiling leaves less than 450 mm above the box, put the housing on an outside wall or in the ceiling space and report it. An evaporator grille 600 × 200 shows inside under the ceiling.

**Door.** Register the leaf with [door handling](door-handling.md), which owns approach, hand, push and hit response. That feature has no profile format: call its `attach` and `install` with a `Leaf` of 38 kg and an arc of 100°, and play the gasket sound here at 2°. The closer waits 3.00 s after the last contact, as the display cooler spec does, then closes in 1.60 s, which is the speed ordinary leaves already have. An ordinary `Leaf` waits 2 s, so add an optional per-leaf hold time to `src/things/door-handling/hinge.ts` and leave its default at 2 s. If the closing leaf touches a person or object, it stops there. The hinge code gives that body one push of about 38 × 0.42 = 16 N·s. A knockdown needs 3.2 N·s per kilogram, or 224 for 70 kg, so a person only braces and takes no damage. When the path clears, the full 3.00 s wait starts again.

**Way out.** The inside release is a 90 mm round push plate at 1,050 mm height. It opens the latch at hand contact for anyone, even when the outside is locked or padlocked or the power is off. A padlock drops off its hasp to the floor at that contact and remains an object. Door handling's `access` hook has one slot, so this item sets it once for its own leaves and allows the inside side there. A leaf also stops at first touch when opening. If a loose object of 60 kg or less blocks it, this item gives the object an outward push with the physics service's `impulseAt` and asks for the opening again once it is clear. Behind anything heavier, the leaf opens as far as it can and the shell must keep a second way out. The layout validator therefore refuses fixed objects inside the door's sweep.

**Temperature.** The cooler setting is 2.8 °C and the freezer setting is −23.3 °C, converted from the sheet. A room thermometer shows the air value to 0.1 °C. The rates below are chosen.

| State | Cooler | Freezer |
|---|---|---|
| Powered, closed | falls 1/120 °C per second to 2.8 | falls 1/120 °C per second to −23.3 |
| Powered, open | rises 1/60 °C per second to 10.0 | rises 1/60 °C per second to −12.0 |
| No power, closed | rises 1/12,000 °C per second to ambient | same |
| No power, open | rises 1/60 °C per second to ambient | same |

An open, powered cooler takes 7.2 × 60 = 432 s to reach its limit and 7.2 × 120 = 864 s to recover. A freezer takes (23.3 − 12.0) × 60 = 678 s and 1,356 s. Without power a closed cooler takes (4.0 − 2.8) × 12,000 = 14,400 s, or four hours, to reach 4.0 °C. If the shop itself is colder than the box, the unpowered value moves toward ambient at the same rate and stops there.

All timers here use one method, `elapse(seconds)`. It receives each frame's `dt`, plus the jump in every game-clock receipt whose reason is not `tick`, as the damage model does. A pinned clock does not advance, so never read it alone. No time passes while the game is closed.

The display turns from white to amber above 5.0 °C in a cooler or above −15.0 °C in a freezer. It sounds one beep every 10 s after 600 s in that state. All four values are chosen. Food safety belongs to `food-and-drink-items`.

**Mist, light and sound.** Opening the door releases floor-hugging mist for 2.0 s in a cooler and 4.0 s in a freezer, at most 24 soft sprites of 0.30 m, chosen. Humidity below 30% halves the count. The light switch outside has a red pilot lamp that glows while the inside light is on. Workers switch it off when they leave. The light is one 1,200 lumen lamp at 4,000 K, chosen. The fan loop uses the display cooler hum, at gain 0.16 inside with the door closed and 0.05 outside, both chosen. Frost appears on freezer shelves and around the evaporator as its own mesh, because the material library's frost is one value for the whole outdoors.

### Staff room

Lockers are 305 × 457 × 1,981 with legs, 24 gauge bodies, three louvre slots at top and bottom, a shelf, two hooks and a coat rod. Two-tier banks have the same outline and two doors. The number of doors is min(40, max(3, ceil(1.25 × workers assigned))), chosen so new workers find a free one. One worker gives 3, four give 5 and thirty-two or more give 40. If the wall cannot take the single-tier bank, use two tiers. If it still does not fit, place what fits and report the workers without a locker.

An assigned locker has a printed name plate 60 × 15 mm with a first name and initial. Today `public/assets/population.json` places only one of its 2,493 people in a shop job, so until `employers-and-workplaces` supplies rosters, city plates are blank and the stage uses a test roster. Contents belong to `container-contents` through its Staff locker role. A lock draw below 0.85 gives a padlock, otherwise the locker is only latched.

In the compact room the bank of three fills x 0 to 0.915 at the back. A counter 1,200 × 600 × 900 stands at x 1.00 to 2.20 with a microwave, kettle, tray of mugs and small fridge below. The microwave body is 483 × 394 × 279 at x 1.10 to 1.583, 13,000 g, chosen as a common size. A 700 × 700 table stands at x 1.70 to 2.40 and z 1.50 to 2.20 with a chair to its west. This leaves a path of 1.50 − 0.60 = 0.90 m.

Seats are max(1, min(8, floor((A − 2.4) / 2.4))), where A is the clear area in square metres. The compact 5.76 m² room gives floor(1.4) = 1 and 12 m² gives 4. Workplaces with 35 or more workers get a second table group. The layout may place fewer if a path would fall below 0.90 m, and reports the reduction.

The wall has a first-aid box, a shift board and a notice board with 4 to 7 notices from 24 original sheets. The shift board reads real assignments from `employers-and-workplaces`, which is not built. It never invents a name. If the roster is missing, the board shows its printed grid without names.

**Microwave.** Use the button contact from [reach and press](reach-and-press.md). That spec puts contact 0.30 s after the press when the actor already stands within reach and faces the button, and up to 0.624 s otherwise. It keeps the existing pantry microwave lit for 4.117 s after contact. This one uses the same times and from that stance stops 0.30 + 4.117 = 4.417 s after the press. The door must be closed. The plate turns at 6 revolutions per minute, chosen. Opening the door stops it at once. Three beeps end the cycle. Pressing again while it runs does nothing. Putting metal inside makes sparks and trips it off 1.0 s after contact without fire. Fire belongs to `fire-ignition-and-spread`.

### Staff washroom

Mount a T4 or T6 toilet, a draw below 0.50 giving T4, and the B6 wall basin, both from [plumbing fixtures](plumbing-fixtures.md). The toilet space is x 1.30 to 2.00 and z 0 to 0.70. The basin is 521 × 464 at x 0.10 to 0.621 against the back wall. The room has 1.30 − 0.621 = 0.679 m between the two. Add a 450 × 600 mirror, soap, paper towel, bin, coat hook, one grab bar and a cleaning cupboard. `commercial-washrooms` replaces the soap and towel models when it is built.

The bolt shows green when free and red when occupied. Only a person inside can set it. A bolted door still opens from outside with a coin slot in 1.2 s, chosen for emergencies. Anyone inside reacts through the usual privacy and trespass rules.

### Office, safe and cameras

The desk is 1,500 × 750 at x 0.15 to 1.65 with a task chair, both from `office-furniture` when available. A 381 × 457 × 720 filing cabinet stands on the east wall at z 1.200 to 1.581. A 300 × 80 × 400 key cabinet hangs above it. Its keys are Inventory units issued by `property-access-and-keys`, and the cabinet is empty until that owner fills it.

**Safe models.** Draw below 0.60: `safe-drop`, 356 × 356 × 514 and 38,102 g, sourced. From 0.60 to below 0.85: `safe-plain`, 450 × 400 × 500 and 48,000 g, with no slot, chosen. Otherwise: `safe-tall`, 500 × 500 × 900 and 140,000 g, with a slot, chosen. Businesses without a till have `safe-plain` at share 0.30. Convenience, grocery, liquor and quick-service businesses always use `safe-drop` or `safe-tall`, so a `safe-plain` draw becomes `safe-drop`.

The first two stand on a bolted steel stand 450 mm high. The keypad centre is then 450 + 360 = 810 mm above the floor, where a standing person can reach it. The safe front in the compact office is at x 2.050 to 2.406 and z 0.376. One safe in ten is not bolted down, chosen.

**Money.** The safe never creates money. When a till holds more than $300.00 in cash, the cashier moves floor((till − 150) / 20) × 20 dollars into one envelope, chosen. At $300.00 nothing moves, at $300.01 the drop is 7 × 20 = $140, and at $1,000 it is 42 × 20 = $840. The till always keeps at least $150.00.

Each envelope is 160 × 90 × 15 mm, the size in [container contents](container-contents.md), and passes the 267 × 102 × 70 mm slot. It is an Inventory unit of kind `cash-envelope` with its own Economy cash account. Issue the unit first, open its account at 0 and then transfer the drop from the till. An account opened above 0 would create money. The business is the actor for the transfer, because Economy refuses a cashier who does not own the till. Accounts cannot be closed, so reuse a business's emptied envelopes before issuing new ones. The safe holds at most 24. A full safe refuses the drop, the cash stays in the till and the event is reported. The manager takes all envelopes to the bank on the next weekday at opening time plus 30 minutes, chosen.

**Opening.** One press of E on the safe does one of two things. An actor who knows the current code types it. Anyone else tries the handle, which rattles at 0.30 s and leaves the safe shut. No prompt or text offers to crack it or says how to get in.

| Time after E | With the code |
|---|---|
| 0 | Claim the safe and one free hand. Turn to face it |
| 0.30 s | First of six key contacts, each with a click and a dot on the display |
| 1.55 s | Sixth contact, because 0.30 + 5 × 0.25 = 1.55. The code is checked now |
| 1.75 s | Bolts withdraw with a motor sound |
| 2.15 s | Handle fully turned |
| 2.95 s | Door open at 95°. Envelopes can be taken |

These times are chosen, because no footage could be counted. Holding, releasing or repeating E changes nothing. Moving more than 0.12 m, being hit, or losing sight of the keypad before 1.55 s cancels the entry and clears the dots. After 1.55 s the bolts finish by themselves, and an interrupted actor can turn the handle within 60 s. After 60 s the bolts lock again. Another press within an action is not buffered.

A delay draw below 0.30 fits a time lock. The check at 1.55 s then starts a 300 s countdown on the display instead of withdrawing the bolts. At zero it beeps twice and accepts the handle for 60 s. A small engraved plate on the door tells a robber about the delay, which is chosen so police can arrive. It uses `elapse`, as do the 60 s and keypad lockout timers, and continues when the player leaves.

A wrong code can only come from an old note or a changed code. It gives a long beep at 1.55 s. Three wrong codes within 600 s lock the keypad for 300 s, chosen.

**Who knows the code.** The manager and assigned key holders know it. An office draw below 0.20 puts a handwritten note with the code under the desk drawer or behind the shift board, chosen. Reading the note through `writing-and-notes` gives that actor the knowledge. A resident's knowledge is a resident-model `fact` with this item as `provider`, the safe as `key` and the code revision as `version`, which starts at 1. The resident model refuses the player's ID, so the player's known code revisions go in this item's own save. A worker who is threatened may open the safe or tell the code, which `crime-store-robbery` decides. The code changes 7 days after a theft or after a key holder leaves the job.

**Forced entry.** The safe body and door are one steel damage part each. The damage model divides steel damage by 4 and has no minimum dose, so twenty 20 DP punches would open a safe. This item therefore ignores any single contact below 100 DP, chosen. Register the safe and stand parts without a physics handle, so the model's own impact listener finds no surface. Listen to physics impacts here, and send only doses of 100 DP or more through a producer bound with `bindOwner`. All force on a safe goes through this item's `strikeSafe(id, contact)`. A 99 DP hit takes 0. A 100 DP hit takes floor(100 / 4) = 25, so four open the door. A 200 DP hit, the largest accepted, takes 50, so two open it. A 50 DP tool blow only marks the paint and is heard. `lock-picking` may register a longer attack on the keypad lock, and its spec owns that action.

An unbolted safe can be stolen whole. At 38,102 g it is above the 20,000 g that Inventory lets one actor carry in total, so it needs a hand truck. Mark only a bolted safe `fixed` in Inventory. A bolted safe comes loose only when its stand reaches 0 points under the same 100 DP rule.

**Monitor and recorder.** The monitor is `monitor-24` from [home electronics](home-electronics.md), 538 × 375 × 180. It shows four pictures in a two by two grid with the camera number, date and time in the corner of each. The recorder is a 380 × 300 × 70 metal box, chosen, on a shelf above the desk with one cable to the monitor. It holds the only copy of the shop's footage for `cctv-and-recorded-evidence`.

Each picture comes from an actual camera supplied through `lenses(unit)`. While the screen is visible within 6.0 m, redraw one 320 × 180 picture every 0.5 s, so each camera refreshes every 2.0 s. Beyond 6.0 m redraw one every 2.0 s. A hidden screen draws nothing. A missing or broken camera shows its number, the time and "NO SIGNAL" on dark grey. A screen never plays a loop or shows anyone who is not there. The player appears only if the lens can see the player.

### Breaks and work

A worker whose shift is longer than five hours gets one 30-minute break that starts no later than five hours after the start. A shift of exactly five hours gets none. Employers and the daily planner choose the instant and own the pay. This item offers the places.

| Break minute | What happens |
|---|---|
| 0 to 1 | Walk in, open the locker, take lunch |
| 1 to 4 | Use the microwave or fridge |
| 4 to 24 | Sit, eat, talk or use a phone |
| 24 to 27 | Washroom and hand washing |
| 27 to 29 | Clear the table, close the locker |
| 29 to 30 | Return to the post |

The split is chosen and adds up to 30. If no seat is free, the worker stands at the counter. If the washroom is occupied, the worker waits outside for up to 2 minutes and then skips it. At most the number on duty minus one may be on break, so one person always remains. A worker alone on duty eats at the till and does not leave. Two workers on break in the same room talk.

A stocker carries one carton at a time from the rack to the sales floor when stock needs refilling. A cook or stocker enters the walk-in for 20 to 60 s, chosen. A robber who is a resident searches the office, then the stockroom, then the counter, and stops at the first safe seen. The robber cannot open it without a code holder or force.

## States and edge cases

**Rooms.** A room is absent, preparing, ready, failed or removed. Prepare everything off screen and publish it in one step. If one model fails, keep the shell and collision, retry once after 2 s, and then publish the room without that fixture and report it. A missing safe means no safe exists, so its owner keeps the cash in the till. If preparation is cancelled, release every claim, body, sound and texture. A late result from an older start is discarded by comparing its generation number.

**Restart.** Stopping and starting the feature gives the same rooms from the same unit keys, then applies the saved changes. An error thrown in `setup` stops the whole game from starting, so `setup` only registers things and never awaits a model. Catch every load error in `prepare`. An error thrown in `update` removes this feature and any that require it, so its release must leave the shops open. A unit whose rooms failed keeps its staff door locked, with a report.

**Reload.** Save opened, broken and moved fixtures, taken cartons, the safe's bolts, countdown seconds left, wrong-code count, code revision, the player's known codes, air temperatures, padlocks and washroom bolts. On loading, temperature and countdown continue from the saved values, because no time passes while the game is closed. A reload in the middle of a door or keypad action returns to the last completed state. Envelopes, cartons and keys belong to Inventory and money to Economy.

**Interrupted breaks.** Fire, a fight, a robbery, a call for help or the end of the shift ends a break at once. The seat, microwave and washroom are released. Food stays on the table as an object. The planner decides whether the break resumes.

**Occupied fixtures.** A second actor cannot claim a seat, basin, keypad or microwave in use. If the player sits in a worker's seat, the worker stands and may complain. If the player blocks a door, workers wait 3 s, ask the player to move, and then choose another route. Both are single spoken lines. The player can start a conversation only with a city resident in `crowd.selected`, so the stage's test workers cannot be talked to.

**Power cut.** Screens, microwave, keypad motor and lights stop. The walk-in warms at the unpowered rate. The keypad has a battery and still accepts a code. The recorder stops recording and resumes when power returns. Emergency light comes from the shell or `alarm-and-security-hardware`.

**Closed shop.** At night the rooms are dark except pilot lamps, the thermometer, the monitor and standby lights. The refrigeration runs. Nobody is on break. The safe keeps its envelopes until the bank run.

**Trespass.** Staff doors can be opened when unlocked, and walking in is trespass for a player who does not work there. `trespass-and-bans` decides the consequences. This item only marks the rooms as private. Workers there notice through [perception](perception.md): walls and closed doors block sight, which reaches 40 m within 55° to each side. Today perception treats a clear window as solid and does not see this item's lamps. Without a room light map it reads indoor light as 0, so a worker sees only movement within 4 m. Publish a light map with each room, and leave windows to a later perception change.

**Damage.** A punch does 20 DP. A sheet-metal locker door, microwave body, recorder or walk-in skin loses floor(20 / 2) = 10 points, so ten punches break it. A tool blow of 50 DP takes 25, so four do. Microwave glass breaks with one punch, because 20 × 5 = 100. The model has no cardboard, so register cartons as `upholstery`, which loses 40 per punch. The third bursts one and spills its contents. A bare hand that breaks glass loses 5 health, and steel does not hurt it. Today the player's punch reaches residents only (`src/encounters.ts`), so until a melee item sends contacts to fixtures, only the `hit` control and moving physics bodies damage them. A broken recorder emits `recorder-destroyed` once, and its footage is gone.

A rack is fixed to the wall and does not tip. A shelf that reaches 0 points drops at its front edge and its cartons slide off as physics bodies. A carton that lands on a person applies the usual impact and stops against them. Bodies never enter the wall. At most 24 bodies move at once, and extra cartons settle in place on the lowest free shelf.

A walk-in panel at 0 points shows a torn skin and foam but stays solid and airtight. A broken walk-in door hangs open and counts as open for temperature.

**Season and weather.** Winter puts wet boots and salt marks at the delivery door and more coats in lockers. Summer raises ambient temperature and compressor sound time. In December the notice board may show a holiday schedule.

**Conflicting rules.** The inside release wins over any lock. A fire or emergency exit rule from [building access](building-access-and-locks.md) wins over a staff-only door. Economy decides whether money moves. Inventory decides who holds an object. If both the till and the safe claim one bill, Economy's receipt decides.

## Interfaces

Put code in `src/things/back-of-house-rooms/`, Blender recipes and the driver in `tools/things/back-of-house-rooms/`, and exports in `public/assets/things/back-of-house-rooms/`.

List only built features in `requires`: `asset-pipeline`, `material-library`, `interior-shell-kit`, `door-handling`, `inventory-and-ownership`, `economy`, `damage-model`, `physics-and-ragdoll`, `level-of-detail`, `localized-text-system`, `audio-system`, `game-clock`, `resident-model`, `perception`, `interaction-arbitration`, `player-activity-state` and `save-state`. `asset-pipeline` returns no service, so never call `ctx.get` on it. A missing required ID, or any error thrown in `setup`, stops every feature and the map. Neither of this item's dependencies is built, and `ctx.get` throws for an ID that is not in `requires`. So export `connectBackrooms(ctx, {layout, furniture, stock, offers})`, which later items call with their providers. Until they do, this item uses the fallbacks below.

This item provides:

- `envelopes(business)` returns the rooms wanted and their clear sizes for the layout generator.
- `prepare(unit, rooms, signal)`, `publish(ticket)` and `release(ticket)` load, show and remove a unit's rooms.
- `rooms(unit)` returns room kinds, poses, doors, private flags and temperatures.
- `offers(unit)` returns places for breaks, stocking, washing, code entry and searching.
- `safe(unit)` returns pose, model, bolts, delay state and capacity to an authorised caller. An ordinary observer gets only what can be seen.
- `deposit(safe, envelope, actor)` puts one envelope through the slot. `authorise(safe, actor, evidence)` records that an actor learned the code.
- `cold(unit)` returns air temperature and door state to food and comfort systems.
- `lenses(unit)` accepts camera providers for the monitor. `recorder(unit)` identifies the footage box.
- `on(event, listener)` reports `ready`, `failed`, `safe-opened`, `safe-forced`, `safe-moved`, `deposit`, `carton-taken`, `cold-alarm`, `recorder-destroyed` and `released-from-inside`. It delivers events after the owning commit, never inside it.

**Shop layout generator.** Read `current(unit)` and `station(unit, role, id, observer)`. Prepare within its ticket so the shop and its back rooms appear together. Listen for its ready, changed, cancelled, failed and removed events. It owns walls, doors and reservations. Until it exists, use the test stage and print "0 placed in the city".

**Furniture asset contract.** Define racks, lockers, desks, tables and safes with `define`. Register shelf stores, drawers and working sides. Use `bind`, `points`, `reserve`, `contact` and `release` for use. Until it exists, keep the same records in this item behind an adapter with those names, and delete the adapter later.

**Smart objects.** Register every offer through `advertise` and `provide` in [smart-object actions](smart-object-actions.md). Without it, the stage moves workers directly and no city worker takes a break.

**Economy and Inventory.** Current Economy policy lets only an account's owner spend from it. A till drop therefore works now with the business as actor. A drop by a named cashier needs an owner-side transfer hook from [checkout counters](checkout-counters-and-tills.md), whose spec does not describe one yet. Spending from a stolen envelope needs the bearer rule in container contents. Until city tills and that rule exist, the stage opens its own test accounts and city safes hold no envelopes. Never put a pretend amount in one.

**Container contents.** Use its Staff locker, Staff kitchen cupboard, Office drawer, Office filing cabinet, Fridge and Freezer roles. This item owns cartons, walk-in shelves and the safe, so those stores carry `contentsOwner: back-of-house-rooms`.

**Later items.** No wishlist entry lists this item as a dependency, but these need the hooks shown.

| Item | Hook |
|---|---|
| `crime-store-robbery`, `heist-planning`, `heist-pharmacy-safe` | `safe`, `authorise`, `safe-opened`, delay state |
| `lock-picking` | Lock IDs of lockers, padlocks and keypad |
| `security-cameras`, `cctv-and-recorded-evidence` | `lenses`, `recorder`, `recorder-destroyed` |
| `retail-workers`, `food-service-workers`, `work-shifts-and-pay` | `offers`, `rooms` |
| `convenience-store-interiors`, `liquor-beer-and-cannabis-stores` | Walk-in poses. A row of glass display doors backed by a walk-in belongs to `drink-coolers-and-freezers`, which reads `cold` |
| `hiding-spots` | Walk-in, washroom and supply cupboard volumes |
| `temperature-and-comfort` | `cold`. It is built, but reads only outdoor conditions, so it must add an indoor input before a walk-in chills anyone |

**Existing code.** Replace and delete nothing. A search of `src/` found locker rows in sports buildings (`src/park-club-kit.ts`, `src/icefield.ts`, `src/pac-rooms.ts` and `src/city-wmrc-gym.ts`) and in `src/city-mkv-room.ts`, `src/west-grebel-rooms.ts`, `src/west-renison-luxton.ts`, `src/west-v1-hall.ts`, `src/west-v1-commons.ts` and `src/west-laundry.ts`. Closed staff doors are in `src/city-square-tea.ts` and `src/city-wmrc-gym.ts`, display freezers in `src/city-supermarket.ts` and `src/shops-market.ts`, and a pantry microwave in `src/west-renison-pantry.ts`. No enterable stockroom, walk-in cooler, staff room or shop safe turned up. A keyword search can miss one, so milestone 6 lists what every shop room has. Authored rooms keep their shells. Never build a second room over one, and never open either staff door onto space its plan does not have.

The driver is `walk.backroomsQA`, added as a getter beside the others in `src/main.ts`. It exists only on localhost with `?qa`.

## Coverage

This item serves every occupied commercial unit in both cities that the layout generator publishes. The present map file `public/assets/campus.json`, dated 13 December 2026, holds 2,391 building blocks and 126 shop rows. The layout spec's own audit, dated 19 December and not rerun here, reports 135 retail, 29 office and 6 commercial candidate units, or 170, and 123 shops that can be visited today.

`audit(city)` prints units read, rooms by kind, walk-ins by size, safes by model, substitutions, authored rooms left alone and every refusal with its reason. Until the layout generator is installed it must print "0 placed in the city" for each city, which does not complete the coverage.

Variety comes from independent draws. Stockrooms have 2 rack finishes × 6 carton print sets × 3 arrangements = 36 looks before stock differences. Staff rooms have 4 locker colours × 3 table sets × 8 notice sets = 96. Offices have 3 safe models × 3 desk finishes × 4 wall sets = 36. Locker colours are grey at 0.40, blue at 0.25, beige at 0.20 and green at 0.15. If two neighbouring units match in all draws, the later key takes the next carton, notice or wall set.

## Art direction

Render each family beside the approved `campus-bench` from the asset pipeline. That model is not in `public/assets/things/asset-pipeline` today, which holds only `court-bench` and `court-bench-light`. Until it is approved, use `review --calibration`, whose frames are marked "Calibration only" and do not count as approval.

**Shape.** Racks have folded steel posts with keyhole slots, 40 mm beams and 16 mm particle board with a visible raw edge. Cartons have real flaps, a tape strip and slightly bulged sides. Walk-in panels show 1,168 mm modules with fine joints, stucco embossing, a black gasket, chrome strap hinges and a kick plate. Lockers have a rolled door edge and louvres that are cut, not painted. The safe door is visibly 13 mm thick, with bolts and a hopper.

**Materials.** Use the library families `metals`, `plastics`, `wood`, `glass` and `concrete`, spelled exactly so, because another name throws `Unknown finish`. It has no cardboard, so derive the carton from `wood`. With `registerFinish(id, parent, overrides)` add galvanized steel `#a9adb0`, rack grey `#7d8286`, walk-in white `#e4e6e4`, carton brown `#b48a5a`, safe charcoal `#3b3f42` and locker colours `#8c9196`, `#41617f`, `#b8ab8e` and `#5c7560`. All are chosen. Convert them to linear values. Use the clean, used and worn states. Wear goes where hands, feet and hand trucks touch: the lower 0.4 m of doors, shelf edges, the microwave handle and the keypad's used keys.

**Text.** Print it on the object. Carton makers, lunch labels and notices are original. Use no real brand. Signs are small plates such as "Staff" at 120 × 30 mm. Pass all words through the localized text system.

**Textures.** Two shared 1,024 × 1,024 atlases. The first has 4 × 4 = 16 carton prints of 256 × 256. The second has 8 × 8 = 64 labels of 128 × 128 for plates, notices and keypads. Ship them as KTX2 and transcode to ASTC 4 × 4 or BC7. Both use one byte per pixel, so with mip levels each takes 1,398,128 bytes. The camera screen is one 640 × 360 target at 4 bytes, or 921,600 bytes. The total is 2 × 1,398,128 + 921,600 = 3,717,856 bytes, or 3.72 MB.

**Budgets.** Merge fixed fixtures by material and draw cartons as instances.

| Per room | Full | Middle | Far |
|---|---:|---:|---:|
| Triangles | 16,000 | 5,000 | 1,200 |
| Draws | 10 | 6 | 2 |

The busiest compact stockroom uses 2 × 3,000 for racks, 40 × 120 for cartons and 3,000 for tools, which is 13,800. Solid walls hide most rooms. The chosen worst game view shows two rooms through open doors: 32,000 triangles and 20 draws. The test stage shows all six: 96,000 triangles and 60 draws. A street view through shop windows shows at most 20 rooms: 24,000 triangles and 40 draws. Draw camera pictures with the renderer from `graphics.get(ctx.gfx).renderer`. Their cost has not been measured, so measure one first. The screen may use at most 120 draws and 200,000 triangles in one redraw, never two redraws in one frame, and draws only the shop interior its lens sees.

**Distance.** Register each room as one level-of-detail batch. A simpler level is allowed when its largest shape error covers less than 0.25 pixel, a rule this item must test in its own `proof`. The level-of-detail service takes a `limit` in projected pixels, not a distance, so set limit = longest room side × 0.25 / error. The middle level removes 3 mm flap and edge detail, and the far level has errors up to 15 mm. For the 2.70 m high compact room the limits are 2.70 × 0.25 / 0.003 = 225 pixels and 2.70 × 0.25 / 0.015 = 45 pixels, for any lens or screen. In a 55° view 540 pixels high, P is 518.7 pixels per metre at 1 m, so they are reached 2.70 × 518.7 / 225 = 6.2 m and 31.1 m from the room's near face. The service waits for 90% of the limit when moving away, so those switches come at 202 and 40 pixels, or 6.9 and 35.0 m. Every carton, gap, colour and lamp stays present at every level.

## Milestones

```json
[
  {"title":"Stockrooms with racks and cartons","goal":"Ship the test stage, driver, shared textures and stockroom, with cartons that can be taken, leave gaps and survive a reload."},
  {"title":"Walk-in coolers and freezers","goal":"Add the four walk-in sizes with cold air, mist, self-closing doors and an inside release that always works."},
  {"title":"Staff rooms, washrooms and breaks","goal":"Add lockers, microwave, table and private washroom, and run a complete worker's break with interruptions."},
  {"title":"Offices, safes and camera monitors","goal":"Add the office, real cash envelopes, code entry, time delay, bank run, live camera pictures and recorder."},
  {"title":"Force, theft, faults and power cuts","goal":"Make every fixture break by its own rules, spill or free what it holds, and recover from faults, late loads and power cuts."},
  {"title":"Every business in both cities","goal":"Fill every published commercial unit, keep authored rooms, prove detail changes and meet the drawing, memory and time limits."}
]
```

## Acceptance checks

None of these checks has been run, because the writing computer cannot run the game. Expected numbers come from the rules above and the current source files.

**Driver.** Milestone 1 supplies `node tools/things/back-of-house-rooms/check.mjs --through N --out DIR` for Ralph. Its controls are `reset`, `stage`, `enter`, `cut`, `draws`, `advanceTo`, `press`, `door`, `take`, `snapshot`, `measure`, `fault`, `level` and `dispose`. Milestone 2 adds `power` and `ambient`. Milestone 3 adds `worker` and `interrupt`. Milestone 4 adds `money`, `know` and `lens`. Milestone 5 adds `hit`. Milestone 6 adds `audit`. A control that is not built yet must throw.

**Common setup.** Use a fresh browser, storage empty, 960 × 540 pixels at scale 1, clock `2026-10-06T13:00:00-04:00`, which is minute 13 × 60 = 780, Clear weather and seed 37. Set all variety draws to 0.505 unless a check says otherwise. Wait for `walk`, `body.ready` and `walk.things.ready`, then call `walk.clockQA.pin(Date.parse('2026-10-06T13:00:00-04:00'),'Clear')`, freeze, call `walk.go(57.8, 58.1, 0, 0.15)`, stage the rooms and wait for this item's `ready` event. `walk.go` puts the player on the ground, so `enter(room)` then teleports to elevation 30 and sets the physics walk height to 30, as `src/things/movement-test-courses/sites.ts` does. `advanceTo` steps short spans at 1/60 s and passes longer ones to `elapse`.

**Stage.** The stage is an isolated structure in the air near the Arts Quad, with its north-west corner at 51.000 m east and 47.000 m south, and its floor at elevation 30.000 m. It extends to 65.000 east and 51.100 south. In `campus.json` the nearest building outline is 20.2 m from the edge of the stage (Graduate House). Two lamps stand 5.5 and 6.2 m from it, at (52.26, 56.60) and (44.78, 46.71), and the nearest tree is 19.7 m from (57.8, 50). All stand on the ground far below. Register the floor, walls, racks and barrier as static physics bodies, because the player stands on those and ordinary height lookup returns the ground. A corridor runs along z 2.90 to 4.10 with an invisible barrier on its open south side.

| Room | North-west corner, stage metres | Player position, east and south | Yaw |
|---|---|---|---:|
| Stockroom | 0.00, 0.40 | 52.200, 48.860 | 0 |
| Staff room | 2.50, 0.40 | 54.840, 48.450 | 0 |
| Office | 5.00, 0.10 | 58.150, 47.900 | −0.182 |
| Washroom | 7.70, 0.40 | 59.065, 48.300 | 0 |
| Cooler, outside | 9.90, 0.00 | 62.250, 49.350 | 0.666 |
| Cooler, inside | same | 61.600, 48.250 | 0 |
| Freezer, outside | 12.00, 0.00 | 64.350, 49.350 | 0.666 |

Player pitch is 0.15. Yaw 0 looks north and negative yaw turns east. The office safe is 0.078 m east and 0.424 m north of the player, so its yaw is −atan(0.078 / 0.424) = −0.182.

**Views.** For each check save the normal player camera, the wide camera at (58.0, 36.0, 58.0), given as east, elevation and south, looking at (58.0, 30.6, 48.6) with a 55° vertical view, and the named edge case. `cut(true)` hides ceilings and south walls for the wide picture only and changes no collision. At the near corners its half width is 8.97 × 0.5206 × 16 / 9 = 8.30 m, more than the stage's 7.0 m. Look at every picture.

1. **Milestone 1, stockroom.** Stage the compact stockroom with the carton draw at 0.505. Expect f = 0.40 + 0.45 × 0.505 = 0.627 and floor(40 × 0.627) = 25 cartons. Require two racks of catalogue size within 1 mm, a clear strip of 1.79 m, no overlaps and readable print on the nearest carton in the normal view. Edge case: draws of 0 and 0.9999 give 16 and 33.
2. **Milestone 1, player and stage.** Walk from the corridor at (51.6, 50.5) through the door to the rack and back. Require feet at 30.000 m within 0.02 m, no fall and no pass through a wall or rack. Take the normal and wide views at the rack. Edge case: ask for a double row in rooms 3.61 and 3.62 m wide and require 0 and 1.
3. **Milestone 1, take a carton.** Call `take` on the nearest `carton-m` twice. Require one Inventory unit, one gap and 24 cartons left. Reload, stage the same key and require the same gap. Discard a load by calling `dispose` before its last model arrives, and require nothing drawn, no collision and no error. When `pick-up-and-hold` is built, repeat with E.
4. **Milestone 2, walk-ins in view.** Stage the cooler and freezer closed. Require outside sizes of 1,829 × 1,829 with heights of 2,235 and 2,311 mm, and displays of 2.8 and −23.3 °C. Take the normal view outside the cooler and the wide view. Then stage the other three sizes one at a time in an empty stage and require the interiors in the table. Edge case: step up the freezer's 102 mm floor and require the player to enter without a jump and with 2,107 mm of height.
5. **Milestone 2, door and release.** Open the cooler door, let go and require the closer to start after 3.00 s and finish at 4.60 s, within 0.05 s. Stand in its path and require it to stop at first touch with health unchanged and no knockdown. Step clear and require another full 3.00 s wait. Go inside, let `door` lock and padlock the outside, cut the power and press the release. Require the latch free on contact, the padlock on the floor and the player outside. This edge case must pass in every walk-in size.
6. **Milestone 2, temperature.** Hold the cooler open. Expect 2.8 + 60 / 60 = 3.8 °C at 60 s, amber above 5.0 °C after (5.0 − 2.8) × 60 = 132 s, and 10.0 °C from 432 s. Close it and expect 2.8 °C after 864 s. With no power, closed, expect 4.0 °C after 14,400 s. In a second run, save and reload at 7,200 s and expect 3.4 °C on loading, then 4.0 °C after 7,200 s more. Take normal views at 2.8 and 10.0 °C and a wide view with mist.
7. **Milestone 3, staff room and washroom.** Stage four workers from the driver's test roster. Expect ceil(1.25 × 4) = 5 doors. The compact wall holds three units, so expect a two-tier bank with 6 doors, four of them named. Require one seat. Bolt the washroom from inside and require a red marker. Take both normal views and the wide view. Edge case: 33 workers ask for min(40, 42) = 40 doors, and the compact room must report the shortage.
8. **Milestone 3, microwave.** Put a plate in, close the door, stand at the microwave's `reach-and-press` stance facing the button and press at 0. Require the lamp and turning plate from contact at 0.30 s, and beeps and stop at 4.417 s, within 0.05 s. Press again at 2.0 s and require no change. Edge case: open the door at 2.0 s and require an immediate stop. Take a normal and a wide view while it runs.
9. **Milestone 3, a break.** Give a stage worker a test shift from 09:00 to 17:00, force the break at 13:00 and run it with `advanceTo`. Four hours have passed, which is within five. Require each step of the break table in order and the worker back at 13:30. Take the normal view during the meal and the wide view at 13:25. Edge cases: a five-hour shift has no break, a lone worker never leaves the till, and an interruption at 13:10 frees the seat in the same update.
10. **Milestone 4, money.** Give a test till $300.00 and require no drop. Give it $300.01 and require a $140 envelope with $160.01 left. Give it $1,000 and require $840 and $160. Use the business as actor. Economy has no total call, so add `balance` for the till and every envelope and require the same sum before and after each drop. Fill the safe with 24 envelopes and require the 25th refused with its cash still in the till. Call `walk.clockQA.live()`, which uses its own date and not the pinned one. From its `now()` compute 30 minutes after opening on the next weekday, `skip` there and require an empty safe. Take the office in normal and wide views.
11. **Milestone 4, opening the safe.** Press E without the code. Require one rattle at 0.30 s and a closed safe. Use `know`, press E and require contacts from 0.30 s, bolts at 1.75 s and an open door at 2.95 s, each within 0.05 s. Repeat with a hit at 1.00 s and require a cancelled entry. Hit again at 1.60 s and require free bolts that lock again after 60 s. With the delay draw at 0.10, save and reload after 100 s of the 300 s countdown and require 200 s left. Edge case: a third wrong code locks the keypad for 300 s. Take normal and wide views with the door open.
12. **Milestone 4, camera pictures.** Attach two test lenses, one facing the corridor and one the stockroom. Stand in the corridor and require the player in exactly one picture from the matching side. Require each picture to refresh every 2.0 s, and two "NO SIGNAL" pictures. Remove a lens and require the third. Take the normal view at the desk and the wide view. Edge case: close the office door and require 0 redraws.
13. **Milestone 5, force.** With `hit`, which calls `strikeSafe`, send the safe 50, 99 and 100 DP. Require 100, 100 and 75 points. Three more hits of 100 give 0 and an open door. On a new safe, two hits of 200 give 0. Send ten 20 DP hits to a locker and require it to open on the tenth. Send 20 DP to the microwave window and require it broken. Send three to a carton and require it burst with the same total contents and mass. Break the recorder and require one `recorder-destroyed` event. Take a normal and a wide view after the damage.
14. **Milestone 5, theft and faults.** Take an envelope from a forced safe. Require one Inventory move, the same sum of named balances and an entry in the unit's `thefts`. If the bearer rule is not installed, require the spending attempt refused and list it as open. Set the bolting draw to 0.05, which is below 0.10, and try to lift the unbolted `safe-drop` and require the refusal `carried`, because 38,102 g exceeds 20,000 g. Make the safe model fail twice and require a room without a safe and one report. Cut the power for 60 s and require the keypad to accept the code. Take normal and wide views of the dark office.
15. **Milestone 6, city.** Run `audit` for Waterloo and Kitchener. Without the layout generator, require "0 placed in the city" for each, 126 current shop rows read and every authored room listed as unchanged, and keep the check open. With it installed, require every unit either complete or refused with a reason, no neighbours alike in all draws, and the same output with reversed input. Then visit one convenience store, one restaurant and one office, and save the three views in each. Edge case: a vacant unit has 0 workers, cartons, envelopes and refrigeration.
16. **Milestone 6, detail levels.** Remove the south wall and ceiling of the stockroom and freeze it. With a 55° vertical view, compare the chosen level with full detail from the same pose at x 52.2, elevation 31.5 m and 1.0, 6.3, 12 and 31.2 m south of the room's south face at z 49.80. That is z 50.8, 56.1, 61.8 and 81.0. Stage afresh at each distance and require full, middle, middle and far. Require the same covered pixels and at most 2/255 difference in any colour channel. Move slowly away across 6.9 and 35.0 m and back across 31.1 and 6.2 m, and require no visible change. Save a normal view and a wide view beside each pair.
17. **Milestone 6, performance.** From the wide pose compare six staged rooms with the same view before staging. Read `walk.info()` directly after `walk.render()`. Require at most 60 more draws and 96,000 more triangles. From the office pose require at most 120 draws in one camera picture. Take the middle of 31 frame times in an ordinary page, because the capture harness replaces the timer, and require at most 2 ms more than without the rooms. That limit is chosen and no baseline exists, so record the empty view first. Require 2 atlases and 1 screen target, 3,717,856 bytes in the manifest, and unchanged counts after 100 stage and dispose cycles.

Run `npm run check` and `npm test` at every milestone. Put unit tests in `tests/back-of-house-rooms.test.mjs` for the envelope, carton, locker, seat, temperature, drop and damage formulas at the limits given above.

## Out of scope

- Room placement, walls and delivery routes belong to `shop-layout-generator`.
- Display coolers and their glass doors belong to `drink-coolers-and-freezers`. Kitchens belong to `commercial-kitchen-equipment`.
- Public and multi-stall washrooms belong to `commercial-washrooms`.
- Pallet racking, forklifts and warehouse stock belong to `industrial-interiors` and `forklifts-and-pallet-jacks`.
- The robbery scene, what a threatened clerk does and the police response belong to `crime-store-robbery` and `police-response`.
- Picking locks belongs to `lock-picking`. Kicking doors in belongs to `break-glass-and-barge-doors`. Alarms belong to `alarm-and-security-hardware`.
- Camera placement and recorded footage belong to `security-cameras` and `cctv-and-recorded-evidence`.
- Bank vaults belong to `heist-uptown-bank`. A pharmacy's drug safe and night break-in belong to `heist-pharmacy-safe`.
- Shifts, pay and the timing of breaks belong to `work-shifts-and-pay`, `employers-and-workplaces` and `daily-routine-planner`.
