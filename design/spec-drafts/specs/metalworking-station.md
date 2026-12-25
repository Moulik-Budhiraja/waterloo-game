# Welding and the machine shop

## Summary

The player can cut, join and shape metal at five kinds of station: a welding table, a fabrication bench with a vise and grinders, a drill press, a metal lathe and a milling machine. The stations make ten finished things, from a bracket to two go-kart frames. Every job shows the real process, with a growing weld bead, sparks, curling chips, a spinning chuck and matching sound. Metalworking stays rare: the engineering shops, the student design centre and about 4 homes in every 100. The player earns access through training, a team or a friend, or takes it with a stolen key or welder. The baked E7 Project Shop machines become working stations, and the E5 design centre gains a welding bay.

## References

All pages were read on 24 December 2026 unless an entry says otherwise. No video was viewed or timed for this spec.

- [Engineering Student Shops equipment](https://uwaterloo.ca/engineering-student-shops/e7-project-shop/equipment), undated page. It lists a milling machine, engine lathe, drill press, band saws, belt sander and bench grinder but no welder. Put no welder in E7.
- [Engineering Student Shops hours](https://uwaterloo.ca/engineering-student-shops/hours-and-location), undated page. The main student shop is room E5-1101. Take the opening hours given below.
- [Engineering Student Shops rules](https://uwaterloo.ca/engineering-student-shops/shop-rules), undated page. Users show a safety orientation card, wear safety glasses and never leave equipment running unattended. Take all three rules.
- [Lathe and milling machine training](https://uwaterloo.ca/engineering-student-shops/getting-started/lathe-and-milling-machine-training), undated page. Experience is required before unsupervised use. Take the supervised first job.
- [Engineering Machine Shop](https://uwaterloo.ca/engineering-machine-shop/), undated page. E3 room 2121 is a staffed service shop, open Monday to Friday 8:45 to 16:15, with machining and MIG and TIG welding.
- [Sedra Student Design Centre facilities](https://uwaterloo.ca/sedra-student-design-centre/facilities), November 2025. It has eleven workbays on floors 1 and 2.
- [King Canada KC-1440ML-2 lathe](https://www.kingcanada.com/en/products/metalworking/metal-lathes/kc-1440ml-2-14-x-40-gearhead-metal-lathe), undated manufacturer page. It is 75 × 32 × 53 in, 1,150 lb and 240 V, with 8 speeds from 70 to 2,000 rpm. Take the size of the shop lathe.
- [King Canada KC-119FC-LS drill press](https://www.kingcanada.com/en/products/metalworking/drill-presses/kc-119fc-ls-17-long-stroke-drill-press-with-safety-guard), search extract only. It is 14 × 29 × 67¼ in and 230 lb, with 12 speeds from 255 to 2,750 rpm.
- [Bridgeport Series I mill](https://www.machinetools.com/en/for-sale/702554-bridgeport-series-1-vertical-mills), search extract only. It is 87 in high and 1,930 lb, with a 42 × 9 in table.
- [Princess Auto 130 A welder](https://www.princessauto.com/en/product/PA0008785107), seller page cited by [home-workshops](home-workshops.md). It uses 120 V and 20 A and weighs 23.6 lb. Take the home welder.
- [Welding travel speeds](https://weldingproperty.com/welding-travel-speed-chart/), search extract only. MIG travel is up to 12 in/min, or 5.08 mm/s. The game bead is about 5 times faster.
- [WCAG three flashes](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html), updated 17 September 2025. The hard limit for the arc is three flashes in any second, where a flash is a pair of luminance changes of 10% or more.
- [Animal Crossing workbench clip](https://tenor.com/view/acnh-animal-crossing-nintendo-switch-nintendo-crafting-gif-17651664), 28 June 2020. Crafting-system counted its frames as 0.35 s, 0.15 s and 0.10 s, and this spec reuses that stroke clock.
- Car Mechanic Simulator 2021, [store page](https://store.steampowered.com/app/1190000/Car_Mechanic_Simulator_2021/), known only from player discussions in search results. No timing is taken. A builder with video must compare the weld motion against footage before accepting milestone 3.

## Player experience

At the E7 Project Shop a real lathe, two mills and a drill press replace the grey shapes along the wall. At the drill press one prompt appears. E opens the crafting screen, and Make starts the work. Until crafting-interface exists, E starts the work directly. The player pulls down safety glasses, the chuck spins up, the quill drops on each stroke and bright chips gather around the bit. After the last stroke the mounting plate lies in the output tray.

In the E5 design centre a welding table stands behind amber screens beside the race cars. The mask drops and a blue-white arc starts. A glowing bead grows along the joint, then cools to grey, while small sparks bounce. Outside the screen there is an amber glow and a steady crackle.

At the fabrication bench the angle grinder throws an orange fan of sparks in the direction the wheel turns, never in a circle. The cut deepens on each stroke until the offcut drops. Then the piece is hammered or drilled in the vise. The lathe leaves the bar thinner and shinier, and each pass of the mill lowers the surface.

The first visit takes a moment of training at the assembly area laptop. The first lathe job and the first mill job happen while the shop is staffed. After that the player uses those machines freely during opening hours.

An impatient player can take the shop key and switch the machines on at night, for one or two nights. A player can also carry off someone's welder and set it up beside any suitable outlet.

In a good version, the tool touches the metal when the spark appears and the part changes shape as the work advances. In a bad version, the character hammers the air or the arc strobes.

The grade of the finished part is visible. A rough weld is lumpy with spatter, a standard weld is even and a fine weld has regular ripples and no spatter. Turned and milled parts show wide, medium or fine tool marks.

## Behaviour and numbers

Every value in this section is chosen for play unless it names a source. Crafting-system owns the formulas for difficulty, strokes, practice, failure, quality and stock selection.

### Stations and tools

The levels mean 1 handheld, 2 powered workshop and 3 specialist, as in crafting-system.

| Family | Place type | Tools and capability | Level | Size L × W × H, mm |
|---|---|---|---:|---|
| `metal-weld` | home | MIG welder, `welding` | 2 | welder 480 × 250 × 400, table 1,200 × 750 × 900 |
| `metal-weld` | campus | MIG and TIG set, `welding` | 3 | set 950 × 500 × 1,150, table 1,200 × 750 × 900 |
| `metal-bench` | all | vise `metal-forming` 1, angle grinder `metal-cutting` 1, handheld drill `drill` 1, bench grinder `metal-grinding` 2 | as listed | bench 1,800 × 750 × 920 |
| `metal-drill` | home | benchtop drill press, `drill` | 2 | 600 × 360 × 850 |
| `metal-drill` | campus | floor drill press, `drill` | 2 | 737 × 356 × 1,708 (reference) |
| `metal-lathe` | home | mini lathe, `metal-turning` | 2 | 813 × 292 × 330 (home-workshops reference) |
| `metal-lathe` | campus | floor lathe, `metal-turning` | 3 | 1,905 × 813 × 1,346 (reference) |
| `metal-mill` | campus | knee mill, `milling` | 3 | 1,700 × 1,300 × 2,159, within the baked block |

These capability IDs are final. `welding` is what crafting-system calls metal joining, and home-workshops writes `metal-turning` and `metal-grinding` with a space. A level 3 tool used on a level 2 route gives a tool surplus of 1, so the campus shops lower failure by 5 points and raise quality by 5 points.

Each machine is a separate station, and stations never share tools. A `metal-bench` includes only the portable tools stored within 1.50 m of its work point. The angle grinder itself belongs to tools-and-yard-equipment and stays at level 1.

### Stock

Register these twelve stock materials with crafting-system. The eight small parts below are materials too, so the total is twenty. Masses use 7.8 g/cm³ for steel and 2.7 g/cm³ for aluminium, as crafting-materials does. In the property set, `thickness_mm` comes from the third outside size, so a tube is identified by its `form`. The wall is part of the model and the description.

| ID | Outside size, mm | Form and material | Mass, g | Base price | Arithmetic |
|---|---|---|---:|---:|---|
| `steel-tube` | 1,200 × 25 × 25, 2 mm wall | square-tube, steel | 1,722 | $8 | (625 − 441) × 1,200 × 0.0078 |
| `aluminium-tube` | 1,200 × 30 × 30, 3 mm wall | square-tube, aluminium | 1,050 | $16 | (900 − 576) × 1,200 × 0.0027 |
| `steel-flat` | 300 × 40 × 5 | flat-bar, steel | 468 | $4 | 60,000 × 0.0078 |
| `aluminium-flat` | 300 × 40 × 5 | flat-bar, aluminium | 162 | $5 | 60,000 × 0.0027 |
| `steel-round` | 150 × 25 × 25 | round-bar, steel, reclaimed false | 574 | $6 | 490.87 × 150 × 0.0078 |
| `half-shaft-offcut` | 150 × 25 × 25 | round-bar, steel, reclaimed true | 574 | $2 | the same bar |
| `steel-sheet` | 300 × 300 × 2 | sheet, steel | 1,404 | $9 | 180,000 × 0.0078 |
| `mesh-panel` | 600 × 400 × 8 | mesh-panel, steel | 1,039 | $7 | 10,600 mm of 4 mm wire |
| `aluminium-block` | 100 × 60 × 40 | block, aluminium | 648 | $12 | 240,000 × 0.0027 |
| `used-exhaust-pipe` | 500 × 60 × 60 | pipe, steel, reclaimed true | 2,000 | $5 | chosen |
| `caster` | 130 × 100 × 60 | caster, steel | 450 | $6 | chosen |
| `bolt-set` | 100 × 80 × 40 | fastener, steel | 400 | $5 | chosen, 24 bolts |

Prices are chosen so a failed job costs less than a meal. `half-shaft-offcut` and `used-exhaust-pipe` come from salvaging-materials. Hardware stores sell the rest. The thin scrap from crafting-materials does not fit these routes, because its form differs.

### Products and routes

All routes use the `metal` discipline. Strokes are 4, 8, 16, 32 and 64 at 0.60 s each for difficulty 1 to 5.

| Product | Size, mm | Mass, g | Route | Family and needs | Stock | D | Lost on failure |
|---|---|---:|---|---|---|---:|---|
| `metal-bracket` | 150 × 100 × 40 | 440 | weld | weld, welding 2 | 1 steel-flat (468 g) | 2 | the flat |
| | | | bend | bench, forming 1, cutting 1, drill 1 | 1 steel-flat | 2 | the flat |
| `mounting-plate` | 140 × 40 × 5 | 210 | drill | drill, drill 2 | 1 steel-flat | 1 | the flat |
| | | | mill | mill, milling 3 | 1 steel-flat | 1 | the flat |
| `turned-axle` | 140 × 20 × 20 | 340 | new bar | lathe, turning 2 | 1 steel-round (574 g) | 3 | the bar |
| | | | old shaft | lathe, turning 2 | 1 half-shaft-offcut | 4 | the offcut |
| `bearing-block` | 80 × 50 × 38 | 370 | mill | mill, milling 3 | 1 aluminium-block (648 g) | 4 | the block |
| | | | four-jaw | lathe, turning 3 | 1 aluminium-block | 4 | the block |
| `shop-cart` | 800 × 500 × 900 | 15,600 | weld | weld, welding 2 | 7 steel-tube, 2 steel-sheet, 4 caster (16,662 g) | 3 | one tube |
| | | | bolt | bench, forming 1, cutting 1, drill 1 | the same and 1 bolt-set (17,062 g) | 4 | one tube |
| `mesh-cage` | 600 × 400 × 400 | 8,800 | weld | weld, welding 2 | 6 mesh-panel, 2 steel-tube (9,678 g) | 3 | one panel |
| | | | bolt | bench, forming 1, cutting 1 | the same and 1 bolt-set (10,078 g) | 3 | one panel |
| `cargo-rack` | 400 × 150 × 80 | 1,950 | weld | weld, welding 2 | 1 steel-tube, 1 steel-flat (2,190 g) | 2 | the flat |
| | | | bolt | bench, cutting 1, drill 1 | the same and 1 bolt-set (2,590 g) | 3 | the flat |
| `exhaust-section` | 600 × 120 × 120 | 2,600 | new | weld, welding 2 | 2 steel-sheet (2,808 g) | 3 | one sheet |
| | | | patched | weld, welding 2 | 1 used-exhaust-pipe, 1 steel-sheet (3,404 g) | 2 | the sheet |
| `kart-frame-steel` | 1,500 × 700 × 250 | 18,000 | plain | weld, welding 2 | 11 steel-tube (18,942 g) | 4 | one tube |
| | | | gusseted | weld, welding 2 | 10 steel-tube, 4 steel-flat (19,092 g) | 3 | one tube |
| `kart-frame-aluminium` | 1,500 × 700 × 250 | 14,000 | plain | weld, welding 3 | 14 aluminium-tube (14,700 g) | 4 | one tube |
| | | | gusseted | weld, welding 3 | 13 aluminium-tube, 3 aluminium-flat (14,136 g) | 3 | one tube |

The stock mass exceeds the product mass in every row. The smallest margin is 468 − 440 = 28 g for the bracket. The two routes of each product differ in their tools or stock, as registration requires. The largest slot count is 13 + 3 = 16, for the gusseted aluminium frame, which is below 32.

Crafting's formulas give these results for failure in percent and quality:

| D | Work time | New worker, no surplus | New worker, campus surplus 1 | Skill 5, no surplus | Skill 10, surplus 1 |
|---:|---:|---|---|---|---|
| 1 | 2.4 s | 10, 45 | 5, 50 | 0, 70 | 0, 100 |
| 2 | 4.8 s | 20, 40 | 15, 45 | 0, 65 | 0, 95 |
| 3 | 9.6 s | 30, 35 | 25, 40 | 10, 60 | 0, 90 |
| 4 | 19.2 s | 40, 30 | 35, 35 | 20, 55 | 0, 85 |

No recipe here is D5. The complete go-kart in crafting-system is D5 and uses one of these frames.

No product is a gun, a gun part, a barrel, a suppressor or a tube closed at one end. Today crafting blocks such recipes only because it accepts no use but `stir`. Once `metal-part` exists, any owner could register a barrel with it. The use registration therefore carries the list of product IDs it accepts, and `checkProduct` refuses any other ID.

### Using the products

- **Small parts** are the bracket, plate, axle, bearing block, cargo rack, exhaust section and both frames. They have the use `metal-part`. Left click sets the held part on the surface under the aim point, within 1.50 m. The frames are too long to hold, so this never applies to them. Every small part is also registered as a material with the same ID, so later recipes can take it. Fitting one to a vehicle belongs to vehicle-builds-and-mods.
- **The shop cart** has the use `metal-cart`. Left click puts it on its wheels on level ground up to 1.50 m ahead, when a 0.90 × 0.60 m area is clear. E at the handle starts pushing and E again releases it. The top speed while pushing is 1.60 m/s on foot and it turns with the player at up to 90° per second. It holds four items and 60,000 g. It cannot climb a step above 0.03 m. On a slope above 3° it rolls when released, with acceleration 9.81 × sin(slope) − 0.30 m/s². At 3° that is 0.513 − 0.30 = 0.213 m/s², and at 1.75° it is 0, so below 1.75° it always stays put. Between 1.75° and 3° the caster brakes hold it.
- **The cage** has the use `metal-cage`. Left click sets it down. It opens with E and holds one compartment of 560 × 360 × 360 mm and 20,000 g. Inventory lets one person carry 20,000 g in total, so the 8,800 g cage can be lifted with at most 11,200 g inside, less anything else carried. A cart with more than 4,400 g in it cannot be lifted. A padlock is supplied by the lock owner. It never holds a person.

When the cart hits a person at less than 1.60 m/s, the cart stops and no injury dose is sent. The person plays a short step back. No stagger exists in the code, so this item supplies that clip as a character-animation `gesture` layer. When it rolls free above 1.60 m/s, physics reports the impact and damage-model decides the dose. The cart stops against walls, shut doors and intact glass, and moves through open doors at least 0.60 m wide.

### One job from press to finish

All times are seconds from the accepted Make command, on crafting's job clock.

| Time | What happens |
|---:|---|
| 0.00 | Crafting accepts the start. The player's feet lock to the station stance. Glasses or mask move down. The spindle or grinder starts. |
| 0.30 | The spindle reaches working speed. The mask is fully down. |
| 0.35 | First peak. The welding arc lights, or the grinder touches the metal without cutting. |
| 0.50 | First contact. The bead, cut, hole or surface advances by one stroke. |
| 0.60 × k | Stroke k ends and the next begins with no pause. |
| total − 0.10 | Last contact. Crafting commits stock, result and practice once. The raw piece is replaced by the product or the spoiled piece. |
| total | The arc is out, hands return and movement unlocks. |
| total + 1.50 | The spindle has stopped. This is only a visual and a sound. |

There is no button pressing during the job. Moving before the last contact cancels the job, keeps all stock and moves the player at once. Another E press during the job does nothing and is not buffered. When the tool fails to reach the work at a contact, crafting ends the job as a miss and keeps the stock. After the last contact a cancel cannot undo the result.

Other items first see the job at crafting's `begin`, see visible progress at each `stroke`, and see the finished item at `commit`. Crafting sends its `contact` event only once, at the last stroke. In this spec a contact means the 0.50 s point of any stroke, which is the `stroke` event.

### Motions and visible work

- **Welding.** Two hands hold the torch, which is 220 × 120 × 40 mm. The tip stays 0.010 m above the joint and advances 0.015 m per stroke between contacts. A route of 8, 16 or 32 strokes makes 0.12, 0.24 or 0.48 m of bead. The seam is split over the joints of the model in order. The player shifts to the next joint during the peak part of a stroke.
- **Fabrication bench.** The first half of the strokes cut with the angle grinder and the second half shape the piece. A bend route hammers in the vise, with the ball-peen hammer raised 0.30 m. A drill step uses the handheld drill. In a bolt route the last quarter tightens bolts with a wrench.
- **Drill press.** One hand turns the feed handle and one holds the vise. The quill drops 0.040 m between peak and contact and returns by the end of the stroke. The mounting plate has 4 holes, one per stroke.
- **Lathe.** The left hand rests on the carriage wheel and the right on the cross slide. Each stroke cuts one 16th of the length on the D3 route, or one 32nd on the D4 route. The turned part becomes 20 mm in diameter behind the tool.
- **Mill.** The table moves 0.060 m per stroke and reverses each stroke. Each contact lowers the surface by an equal share.

The spindle speeds are 540 rpm for the drill press, 620 rpm for the lathe and 900 rpm for the mill. Each lies within its referenced range. Draw the turning jaws as geometry below 300 rpm and with a rotational blur surface above it, so the chuck does not appear to turn backwards.

### Arc, sparks, chips and heat

- The arc is one steady light from the first peak to the last contact. Its colour is `#cfe4ff`, its range is 3.0 m and it casts no shadows. It rises over 0.15 s and falls over 0.15 s. Its brightness changes by at most 8% while lit, with changes slower than 2 per second. This stays below WCAG's 10% limit, so steady welding contains no flash. The arc may restart at most once per second.
- The bright core on screen is at most 24 pixels wide at 960 × 540. Bloom never covers more than 4% of the frame.
- Welding emits 40 sparks a second with a life of 0.30 s, so about 12 are alive.
- The angle grinder emits 120 sparks a second with a life of 0.35 to 0.60 s and a starting speed of 8 to 14 m/s. At most 120 × 0.60 = 72 are alive. They leave within a 25° cone along the wheel's edge direction. The bench grinder uses 80 a second, or at most 48 alive.
- Aluminium gives no grinding sparks. It gives dull grey dust at 20 grains a second.
- One pool of 96 sparks serves all visible stations. When it is full, the oldest spark is reused.
- Spark colour moves from `#ffd98a` to `#ff6a1f` over its life. Sparks bounce once with 30% of their speed. They collide with the table, floor, screens, walls and glass, and never pass through them. The cost of these tests is not measured, so measure it in milestone 2.
- Steel turning makes blue-grey curls 10 to 40 mm long and milling makes chips 3 to 8 mm long. Add 3 per contact, to at most 48 per station. Sweep them away when the station unloads.
- A fresh bead glows from `#ffb060` to grey over 4.0 s. The part keeps a faint shimmer for 20 s. The gloved player can pick it up at any time, and nobody is burned.
- Weld smoke is one soft plume, 0.30 m wide and 1.2 m tall, at 12% opacity. An extraction arm pulls it aside on campus.

### Bystanders

People within 6.0 m who can see the arc and have no screen or mask between turn their head away within 0.40 s and raise a hand for 1.0 s, once per job. No one is injured, and a watching player loses no sight, movement or health.

Neither reaction exists, so this item supplies both as character-animation layers of kind `gaze` and `gesture`. Decide who reacts with perception's `probe(pose, sample, time, rows)` and one `motion` point named `arc`. Read that point's row and require a distance of at most 6.0 m, `angles` true and no layer between. Do not use its `seen` result. Indoor light can read 0, and then `seen` stops at 4 m. `angles` allows 55° to each side and 45° up or down from the head's direction. Perception treats every indoor barrier as a wall, so screens, walls, shut doors and also clear glass block the reaction.

### Sound and hearing

Send these ranges to perception while the tool runs, as `sound.R` in one `begin` event per job, and call its `end` when the tool stops. The event needs the world `waterloo`, revision 0 and this item's next serial. Perception samples an open event 30 times a second, and that cost has not been measured. Welding is 12 m, the drill press 16 m, the lathe 20 m, the mill 24 m, the bench grinder 32 m, hammering 32 m and the angle grinder 48 m. Tools-and-yard-equipment decides the angle grinder's range if it later sets one. By perception's rules each wall on the line costs 16 m, a door 8 m and a floor 24 m, so welding is not heard through a wall and the mill is heard through one wall up to 8 m away.

Audio plays from the tool tip or motor as a loop with a start and stop, not one clip per stroke. The angle grinder drops 15% in pitch while it cuts. The mill and lathe gain a cutting layer between peak and contact, with 3 variations per family. At most 3 voices play for one station.

### Power

Use the home current from home-workshops: welder 20 A, metal lathe 5.5 A, drill press 5 A and bench grinder 3 A. The home circuit is 20 A, so a welder runs alone. Exactly 20 A passes and 20.5 A is refused. Campus machines have their own 240 V supply and are not limited. A power cut stops every powered tool and leaves hand tools working.

### Access that is earned

**Campus shops.** The E7 Project Shop is open Monday from 8:30 to 16:30 and Tuesday to Friday from 8:30 to 20:30. Saturdays and staff breaks belong to campus-maker-spaces. At 8:30 it is open and at 20:30 it is closed.

1. The player uses the assembly area laptop with E. Three safety pages appear, one press each, with no quiz. The third press gives the `general` permission and a shop card, which is an item with the player's name.
2. With `general`, the player may use the fabrication bench and drill press during opening hours.
3. With `general`, the player may also try the first supervised job: the new-bar axle on the lathe or the milled mounting plate on the mill. A success gives `lathe` or `mill`. A failure has no penalty. Each supervised machine supplies one free piece of stock per player per day. Put the machine and the date in the name given to crafting's `supply`, because each issued unit needs a unique name.
4. After that, all routes for that machine are available during opening hours.

**Design centre.** The E5 welding bay is open at all hours. A member of a student design team may use it. A guest may use it while a member whose `trust` toward the player in relationships is at least 2 is within 10.0 m on the same floor. At 10.0 m the guest is allowed and at 10.01 m a running job cancels on crafting's next update.

**Homes.** Home-workshops decides who may use a home machine. This item asks it and adds no rule.

**Community shop.** A paid Kwartzlab member may use its stations at any hour. Its building item supplies membership.

### Access that is taken

- **Shop key.** Each campus shop has one key on a hook and the design centre has one in the team cabinet. Holding a key switches the machines on at any hour, whoever owns the key. It does not open the building or room door.
- **How long it lasts.** The loss is noticed at the next opening and the lock is changed at the opening after that. A key taken on Tuesday at 21:00 is noticed on Wednesday at 8:30 and stops working on Thursday at 8:30, which is 35.5 hours later. The replacement key hangs on the hook from then.
- **Being caught.** A staff member who sees the player using a machine without permission asks them to stop. If the player starts another job within 60 s, the staff member reports it, and the player's shop permissions are suspended for 7 days. No staff member stands in either shop today, so this happens only with test actors until campus-maker-spaces supplies staff. Trespass and theft consequences belong to their own items.
- **Stolen welder.** A home or team welder weighs 10,700 g and can be carried in two hands. Put it down within 3.0 m of a powered outlet that supplies 20 A, with a clear work surface 0.60 to 1.10 m high within 1.50 m. It becomes a `metal-weld` station at level 2 on the next step. Picking it up removes the station. A stolen welder works the same as an owned one and keeps its theft record.
- **Stolen stock** stays blocked as crafting-system defines.

## States and edge cases

### Station states

| State | Meaning | Leaves when |
|---|---|---|
| `absent` | Models or outputs are not ready | Models, bench surface and output store are ready |
| `ready` | A job can be previewed | Job starts, power fails, shop closes or machine breaks |
| `working` | One job owns the machine | Commit, cancel or miss |
| `stopping` | Spindle slows for 1.50 s | Time ends. A new job may start during this state |
| `off` | No power, closed or no permission | The cause ends |
| `broken` | Damage-model reports the machine part broken | Its owner repairs it |

The sample given to crafting is `open` during opening hours or with a key, `power` from the circuit, and `permitted` from the access rules. Crafting reads the sample on every update of a job until the last contact, so `sample` must be cheap and read live state.

- **Refusals the player can see.** Today crafting shows a prompt only when some route can start. A closed, unpowered or forbidden machine shows nothing, and only `preview` gives the reason. Until crafting-interface exists, this item registers its own E offer at a refused machine, which shows one line with the reason and the next step from `access`.
- **Closing time.** A job already running at 20:30 may finish, because the longest job is 19.2 s. The sample keeps `open` true for that job only. The next preview is refused as closed.
- **Permission lost during a job.** If a team member walks beyond 10.0 m before the last contact, the next update cancels the job with the reason `permission` and keeps the stock.
- **Two users.** The first accepted start owns the machine and the second person sees that it is in use. A drill press shared with woodworking uses one lock.
- **Interruption.** A hit, a fall, a conversation the player accepts, a save load or travel cancels before the last contact. The arc and sparks stop within 0.15 s, the spindle stops in 0.60 s, and the raw stock returns to its place.
- **Failed job.** The lost unit becomes a visible spoiled piece on the table for 10 s and is then removed. It is not an item.
- **Full output.** A start is refused before any motion when the product does not fit. Campus weld stations have one floor space with 24 separate places of 1,600 × 900 × 1,000 mm and a 120,000 g limit. It takes 16 pieces of stock and the finished frames, cart and cage. These are inventory's counting places, not 24 real spaces, and the model shows a neat stack. A home without that space uses 850 × 600 × 950 mm for output, which fits the cart but not a frame, and a 1,250 × 400 × 400 mm rack for input, which fits the 1,200 mm tubes.
- **Heavy parts.** Both frames are longer than the 1,200 mm that inventory lets a hand hold, so `collect` is always refused. Today crafting would keep offering "Pick up" for a waiting frame and offer no new job at that station. The shared change makes its `waiting` skip a product whose longest side is over 1,200 mm. The campus floor space is one store used as both input and output, because crafting takes stock only from the input store. A frame stays there until a vehicle recipe uses it or a later item lets people carry or slide it. Physics has no drag action today.
- **Damage.** An ordinary punch does nothing to a machine. When damage-model reports the motor part broken, the job cancels with the reason `station`. A campus machine is repaired at 8:30 on the next open day. A home machine waits for its owner.
- **Late model load.** Every load carries the station's revision. A model that arrives after the station was replaced or removed is disposed. If a model fails to load, keep the baked machine, register no station there and log one warning. Catch the failure inside this item, because an error thrown by its `setup` stops every feature and the map.
- **Restart.** One feature cannot be stopped alone, so this means the whole feature host. Stopping cancels jobs, stops every sound and light, releases hands and removes registrations. Crafting forgets an owner's revision when its rows are removed and keeps none across a reload, so starting again registers at revision 1.
- **Changing a station.** Register each station under its own owner name, `metalworking-station/` plus its key. A new revision replaces every row of its owner and cancels the jobs there, so one shared owner would stop all machines. Each new revision is the last plus 1. Hold it until a running job ends, unless the station is gone. Hours, power and permission never need one, because they come through `sample`.
- **Travel and unload.** Stations unload with their room. An unfinished job cancels first.
- **Fire.** Sparks and the arc report a possible ignition to fire-ignition-and-spread for loose paper, fabric or fuel within 1.0 m of the arc or 2.0 m along the grinder cone. That item decides whether a fire starts. Until it exists nothing burns.
- **Water and weather.** Indoor stations ignore weather. A portable welder outdoors is refused as `off` during rain or snow without a roof. Season and night have no other effect.

### What is saved

Save the player's three permissions, the suspension end, the key's lock revision, the times it was noticed and will be changed, daily free stock dates, machine damage references and each portable welder's setup. Inventory saves the items and crafting saves practice. Do not save effects or a running job. A reload during a job restores the stock and no job, unless the last contact had committed.

A key with an older lock revision stays an item with no function. An unknown saved station is ignored and reported once.

## Interfaces

Put runtime code in `src/things/metalworking-station/`, Blender sources and check scripts in `tools/things/metalworking-station/` and exports in `public/assets/things/metalworking-station/`. The Thing's service is `metalworking-station`.

### What this item provides

- `stations(place)` lists stations with family, state, tools and revision.
- `addMachine(owner, revision, record)` places a machine for another item. A record has key, family, tier (`home` or `campus`), place, yaw, power reader, permission reader, output store and input store. It returns a remover.
- `access(actor, station)` returns allowed or a reason, plus the next step, such as `orientation`.
- `grant(actor, permission, source)` and `suspend(actor, until, source)` serve campus-maker-spaces.
- `cut(event)`, `weld(event)` and `machine(event)` play the same motions and effects without crafting. They serve trade crews and repair jobs. They create no item.
- `subscribe` delivers `running`, `stopped`, `arc`, `sparks`, `unauthorised`, `keyMissing`, `lockChanged`, `permission` and `broken`, each with place, actor where known, time and revision.

### What this item uses

| Dependency | Use | When it is missing something |
|---|---|---|
| crafting-system | `registerMaterials`, `registerRecipes`, `registerStations`, `preview`, `start`, `cancel`, events | See the shared change below |
| crafting-interface | `registerWork`, `registerStationName`, `registerModel` for the ten products | Not built. E starts the route selected by `select`, or the first ready route by product ID and then route ID |
| held-props-and-grips | `register`, `plan`, `begin`, `targets`, `confirm`, `cancel` for torch, handles and the cart grip | Built. This item supplies tool patches, fixed supports and work tracks |
| makerspace-equipment | Shared tool walls and benches | No spec. This item owns the lathe, mill, drill press, welder, vise and fabrication bench models |
| home-workshops | Which homes have which tools, current and permission | Not built. Use the stage in the checks |
| tools-and-yard-equipment | `grinder-angle` and the handheld drill, their wear and pack use | Not built. Use a fixed bench copy with no wear, and remove it when that item registers its tools |
| campus-maker-spaces | Staff, schedules, team membership and room doors | No spec. Use the hours above, treat the shop as staffed while open, and read team membership from the test control or as false |
| property-access-and-keys | Door entry and the key's legal owner | Not built. Shops with no physical lock remain enterable, and only machine power is controlled |
| damage-model | `registerPart` for each machine motor and screen | Built. Without a binding, a machine never breaks |
| audio-system, perception | `register` for sounds, `begin` with explicit range for hearing | Both are built |
| economy, Inventory | Payment and every item movement | Both are built |

**Shared change in crafting-system.** Its current code accepts only the use `stir`. Milestone 1 makes two changes. First, `registerUse(owner, id, products, handler)` replaces the fixed set in `src/things/crafting-system/catalogue.ts`, with one set of uses per crafting instance. `products` lists the accepted product IDs. `checkProduct` rejects an unknown use or an unlisted product. `use(actor, item)` in `index.ts` calls the handler. Today it always looks for a cooking vessel and wears the item by one use, so that code becomes the `stir` handler, and the metal handlers wear nothing. Second, `waiting` skips products too long to hold. This item registers `metal-part`, `metal-cart` and `metal-cage`. The wooden spoon, `tests/crafting-system.test.mjs` and `tools/things/crafting-system/check.mjs` must pass unchanged. This item does not use the unfinished machine-run route or retained parts, because its machines are worked by hand for the whole job.

### Who decides

- Crafting decides stock, success, quality and result. This item decides access, tool presence, motion and effects.
- Home-workshops decides which homes have a machine. This item replaces its placeholder records for `drill-press`, `bench-grinder`, `welder` and `metal-lathe`, keeping their keys, object IDs, prices, masses and currents.
- This item owns the drill press model and its lock. Woodworking-station adds its own family to the same tool through `addMachine`'s record and shares the lock.
- Tools-and-yard-equipment decides handheld cutting of world objects, such as a fence. This item decides cutting at a bench.

### Items that depend on this one

- **vehicle-builds-and-mods** takes `kart-frame-steel`, `kart-frame-aluminium`, `cargo-rack`, `exhaust-section`, `turned-axle`, `bearing-block` and `metal-bracket` as materials, and registers its own recipes for the weld and bench families. The kart recipe reads the frame from the weld station's floor space.
- **prototype-gadgets** uses `turned-axle`, `bearing-block` and `mounting-plate`, and may require `milling` 3.
- **crafted-melee-weapons-and-gear** registers its reinforced bat and road-sign shield against `metal-bench` and `metal-weld`. The gun rule applies to its recipes through crafting.
- **teaching-lab-kit, engineering-3, engineering-5 and pearl-sullivan-engineering** use `addMachine`. **trades-and-construction-crews** uses `weld` and `cut`.

### Existing code

- In `src/project-shop.ts`, `column()` and `lathe()` draw into the room's one mesh while the room is built, so a machine cannot be hidden later. Move both to `src/things/metalworking-station/fallback.ts`. For each machine, `projectShop` draws the old shape unless that machine's model has already loaded. The choice holds until the room is next built, and a machine drawn the old way has no station. Keep the four `r.block` calls, zones, signs, benches, lights, bin, laptop and truing stand unchanged.
- `projectShop` is called from `src/eng-inside.ts` on level 1. That call remains.
- The mill and drill press blocks are solid up to 2.159 m and the lathe's up to 1.58 m. Crafting refuses a work point behind one as `blocked`, because it tests the line from the player's shoulder at 1.374 m. The crafting `point` is therefore on the near side of the block, not at the cutter.
- `tests/approach.test.mjs` walks through the shop at local z −4.1 from x 44.689 to 26.753 and uses the truing stand. Both tests must pass. Keep local z −4.6 to −3.6 free of fixed objects.
- `garage(r)` in `src/eng-foyer.ts` stays unchanged. The welding bay is added after it on level 1 only.
- `machineHatch(r)` in `src/eng-three-halls.ts` remains a service hatch. It gains machine sound at 24 m range during its hours and no station.
- No save refers to the old machines.

## Coverage

| Place | Stations | Data that places them |
|---|---:|---|
| E7 Project Shop, level 1 | 5: two mills, one drill press, one lathe, one bench | Existing layout in `project-shop.ts`. The machine list is published and the positions are inferred |
| E5 design centre, level 1 | 2: one campus weld station and one bench | Chosen free floor in `garage(r)`. The welder is inferred from the wishlist |
| Student machine shop, E5-1101 | 7: two mills, two lathes, two drill presses, one bench | Room number is published. The count is inferred. Added when campus-room-registry or engineering-5 supplies the room |
| Engineering Machine Shop, E3 2121 | 6: two weld, one each of the others | MIG, TIG and machining are published. The count is inferred. Staff only. Added when engineering-3 supplies the room |
| Kwartzlab, 145 Bedford Road, Kitchener | 5: one of each family | Search extracts describe a mill, lathe, drill press and welders. Added with its building |
| Homes in both cities | 38 in every 1,000 households | home-workshops |

The campus release has 5 + 2 = 7 live stations. It has 7 + 7 + 6 = 20 when both other rooms exist, and 25 with Kwartzlab.

In home-workshops' file of 1,000 households, 27 of the 38 metalworking homes have only a welder, 4 have only a lathe and 7 have both. That gives 27 + 7 = 34 welders and 4 + 7 = 11 lathes. No home has a mill. Homes get stations when garage-and-workshop-interiors or a basement item supplies a room. A welder is never placed in a basement.

Report a missing room as `waiting` and never put its machines in another room.

### Placement on campus

Local metres are the engineering frame used by `engWorld(x, z)`. World values are metres east and south.

| Station | Local x, z of player base | World base | Player yaw, rad |
|---|---|---|---:|
| Mill 1 | 27.233, −4.850 | 226.106, −309.518 | −1.0744 |
| Mill 2 | 30.293, −4.850 | 227.564, −306.827 | −1.0744 |
| Drill press | 33.544, −4.850 | 229.112, −303.968 | −1.0744 |
| Lathe | 37.423, −5.190 | 231.258, −300.719 | −1.0744 |
| E7 bench | 41.667, −5.420 | 233.482, −297.097 | −1.0744 |
| E5 weld table | −21.300, 61.780 | 144.404, −320.462 | 2.0672 |
| E5 bench | −22.400, 59.000 | 146.325, −322.753 | 0.4964 |

The E7 machines keep centres (27.233, −5.911), (30.293, −5.911), (33.544, −5.911) and (37.423, −6.091). The front of the mill block is −5.911 + 1.327 / 2 = −5.248, which leaves 0.398 m to the base. The lathe block's front is −6.091 + 1.004 / 2 = −5.589, which leaves 0.399 m. The player's radius is 0.29 m. Crafting points are at the machine's x, 1.05 m above the floor and z −5.198 for the upright machines and −5.539 for the lathe, 0.05 m in front of the blocks. The vise and bench grinder sit on the existing bench at (41.667, −6.216), whose top is 0.921 m high. Its crafting point is (41.667, −5.900) at 0.95 m. Station places use city, building reference and level: `PSE` for E7, `E5`, and level 1.

The E5 weld table is centred at (−21.300, 62.550) and spans z 62.175 to 62.925. Amber screens 1.80 m high stand at x −23.0 and −19.6 from z 60.5 to 63.3, and one stands at z 63.3 between them. The bay opens toward −z with a 3.40 m gap. The weld point is (−21.300, 62.350) at 0.93 m. The E5 bench is centred at (−23.200, 59.000), turned 90°, and spans z 58.1 to 59.9. Its point is (−23.000, 59.000) at 0.95 m. Give the table and bench `r.block` collision with the camera argument false and the screens full collision, so the table never blocks its own work point and the screens block sight. The nearest column at (−23.69, 63.454) reaches x −23.39, so it clears the screen by 0.39 m. The lift post at x −16.975 is 2.6 m away.

## Art direction

The mill has a tall column, a square ram and a long T-slot table. The lathe is long and low, with a clear gap between chuck and tailstock. The drill press is a thin column with a round table. The weld table has a 10 mm steel top with burn marks. Each must be recognisable in silhouette at 10 m.

Use painted steel, bare machined steel, cast iron, rubber and amber PVC from material-library. The machine paint is grey-green `#797f74`, the current E7 colour. Wear shows as bright handles and table edges, dark oil near the ways and chipped corners. Use at most 15% worn paint on campus and 30% at home.

Machines carry a fictional maker's name, `GRAND RIVER TOOL`, a speed plate and a red stop button. Do not copy a real badge. A small sign reads "Eye protection required". Text goes through localized-text-system.

| Model | Triangles, full | Triangles, middle | Triangles, far |
|---|---:|---:|---:|
| Knee mill | 12,000 | 4,500 | 1,200 |
| Floor lathe | 14,000 | 5,000 | 1,400 |
| Mini lathe | 7,000 | 2,500 | 700 |
| Drill press, either size | 7,000 | 2,500 | 700 |
| Welder, table and screens | 9,000 | 3,500 | 900 |
| Bench kit | 8,000 | 3,000 | 800 |
| Each product | up to 4,000 | 1,500 | 400 |

Use the middle or far model when its projected error is at most 0.5 pixel, normally near 10 m and 30 m. Nothing in the player's hands or in use drops below full.

All budgets here are chosen and none has been measured. The worst view is the E7 shop at full detail: 2 × 12,000 + 14,000 + 7,000 + 8,000 = 53,000 triangles. Two products add 8,000, 96 sparks add 192 and 48 chips at 20 triangles for each of 5 stations add 4,800. The total is 65,992 and the limit is 70,000. The E5 bay needs 9,000 + 8,000 + 8,000 + 192 + 1,920 = 27,112.

Draw calls in the E7 shop are 5 static batches, 9 moving parts, 2 products, 1 spark batch and 1 chip batch, or 18. Moving-part shadows add 9. The limit is 27. Only one arc light is active at a time in a view. A second welding station uses an emissive core with no light.

All machines share one 2,048 × 2,048 atlas and all products share one 1,024 × 1,024 atlas. Each has colour, normal and packed roughness, metalness and occlusion maps. KTX2 to BC7 or ASTC 4 × 4 uses 1 byte per texel, plus one third for mip levels. The machines use 2,048² × 1.3333 × 3 = 16.0 MiB and the products use 1,024² × 1.3333 × 3 = 4.0 MiB. The limit is 20 MiB. In the machine atlas, reserve four 512 × 1,024 regions for the mill, lathe, drill presses and welder and four 512 × 512 regions for the mini lathe, bench kit, screens and labels. The remaining quarter is for detail and padding.

All assets come from repeatable Blender scripts and export as GLB. Review them beside material-library's metal swatches and the E7 bench.

## Milestones

```json
[
  {"title":"Metal stock, recipes and product uses","goal":"Register the twenty materials, ten products and twenty routes with crafting-system, add registerUse and the long-product rule in waiting without changing the wooden spoon, and prove every mass, slot and gun rejection rule from data."},
  {"title":"Working fabrication bench with grinders and vise","goal":"Make a bracket at the E7 bench with visible cutting, sparks, bending, sound, cancellation and a real output item."},
  {"title":"Welding bay in the design centre","goal":"Weld a bracket and a cart in E5 with a steady flash-safe arc, a growing bead, screens, bystander reactions and a visible weld grade."},
  {"title":"Drill press and lathe replace the baked shapes","goal":"Drill a mounting plate and turn an axle at the E7 machines with changing workpieces, while the shop paths and truing stand keep working."},
  {"title":"Mill, vehicle parts, cart and cage","goal":"Run both mills, make the bearing block, frames, rack and exhaust, push and load the cart and store an item in the cage."},
  {"title":"Access earned or taken","goal":"Issue shop permissions by orientation and supervised jobs, enforce hours and team access, and let a stolen key work until the lock changes."},
  {"title":"Home machines and the portable welder","goal":"Replace the home placeholders with real machines, respect the 20 A circuit and set up or remove a carried welder as a station."},
  {"title":"Full coverage and distance detail","goal":"Reconcile all campus, community and home stations across both cities, report rooms that are waiting, and meet the detail, memory and performance limits."}
]
```

## Acceptance checks

None of these checks has been run. Local positions were converted with `engWorld` in a Node script. Collision, floor height and camera clearance still need the running game.

**Test control.** Neither the check script nor `walk.metalQA` exists today. Milestone 1 supplies `node tools/things/metalworking-station/check.mjs --through N --out DIR` and a localhost-only `walk.metalQA`. Build the script like `tools/things/crafting-system/check.mjs`, whose `overlay(entries)` can add a test Thing to the bundled feature list or leave one out. The control has `stage(name)`, `stock(list)`, `draw(value)`, `skill(points)`, `make(product, route)`, `to(ms)` on the job clock, `actors(list)` and `trace()`. Milestone 6 adds `access(list)` and `clock(time)`. Milestone 7 adds `circuit(amps)`. Milestone 8 adds `detail(level)`.

**Common setup.** Use Chrome on Ralph at 960 × 540, scale 1, with `?qa`. Use the capture harness case fields `when` `2026-12-08T14:00:00-05:00` (a Tuesday), `sky` `Clear` and `seed` 37. Replacing `Date.now` does not set the game clock. Later times use `walk.clockQA.pin(ms, 'Clear')`. Use skill 0 and forced draw 99, which succeeds because every failure value is at most 40. Hide other people unless named. People in these checks are test actors. Grant all access before milestone 6. `stage` waits for `walk.things.ready` and its own machine models, calls `walk.go(x, z, yaw, 0.20)` and awaits `walk.rooms.active.ready`. If the active room is not the named building at level 1, it loads that level with `walk.rooms.load` and enters it. Height Y is `walk.rooms.active.y`.

- **Stage B**, E7 bench: `walk.go(233.482, -297.097, -1.0744, 0.20)`.
- **Stage D**, drill press: `walk.go(229.112, -303.968, -1.0744, 0.20)`.
- **Stage L**, lathe: `walk.go(231.258, -300.719, -1.0744, 0.20)`.
- **Stage M**, mill 2: `walk.go(227.564, -306.827, -1.0744, 0.20)`.
- **Stage W**, E5 weld table: `walk.go(144.404, -320.462, 2.0672, 0.20)`.
- **Wide E7 camera**: (224.779, Y + 2.20, −307.244), yaw −2.2686, pitch 0.12, vertical field 60°.
- **Wide E5 camera**: (149.237, Y + 2.20, −319.895), yaw 1.5345, pitch 0.15, vertical field 60°.

The wide cameras are independent and do not follow the player's aim. Set one after `walk.update` and before `walk.render`, because the update moves the camera. "Both views" means the following player camera and the stage's wide camera.

1. **Milestone 1, data.** Run the check without a browser. Expect 12 + 8 = 20 materials, 10 products and 20 routes. Recalculate every stock mass from the tables and require it to be at least the product mass. Expect 468 g for the bracket, 16,662 g and 17,062 g for the cart and 19,092 g for the gusseted steel frame. Failure and quality at skill 0 with no surplus must be 10/45, 20/40, 30/35 and 40/30 for D1 to D4.
2. **Milestone 1, normal, wide and edge views.** At stage B, provide a placeholder bench station and one `steel-flat`. Make the bracket by the bend route. Both views show the player at the bench and one finished bracket after 4.80 s. Then make a wooden spoon in crafting's own test and expect no change. Try to register a product `pistol-barrel` with the use `metal-part`. Expect refusal by the product list and no recipe added.
3. **Milestone 2, normal and wide views.** At stage B, make the bracket by the bend route. It is D2, so it has 8 strokes. The first contact is at 0.50 s, the last is at 4.70 s and the job ends at 4.80 s. Capture both views at 1.10 s and 4.10 s. The first shows the grinder touching the bar and sparks in one 25° cone. The second shows the hammer at the vise. No more than 72 sparks exist.
4. **Milestone 2, edge.** Start the same job and press forward at 2.00 s. The job cancels and the player moves on that step. Sparks end within 0.15 s, the steel-flat remains and no bracket or practice is added. Place a 1 m wide solid screen 0.5 m in the cone and expect every spark to stop at it.
5. **Milestone 3, normal and wide views.** At stage W with 1 `steel-flat`, weld the bracket. The arc is lit from 0.35 s to 4.70 s, a span of 4.35 s. The final bead is 8 × 0.015 = 0.12 m. Capture both views at 2.50 s and at 4.80 s. Record 60 frames a second from the player camera. Between 0.60 s and 4.60 s no 32 × 32 pixel region may have more than three opposing luminance changes of 10% in any second.
6. **Milestone 3, edge.** Put bystander A 5.9 m and B 6.1 m from the arc through the open side, and C 4.0 m away behind a side screen. All three face the arc, so `angles` is true for each. A looks away within 0.40 s. B and C do not react. Nobody loses health. Repeat with draws 0 and 99 at the cart's D3 weld route. Draw 0 is below 25 and loses exactly one tube. Draw 99 makes one cart of quality 50 + 5 − 15 = 40, which is rough, after 9.60 s, and the bead shows spatter.
7. **Milestone 4, normal and wide views.** At stage D, make a mounting plate. Expect 4 holes at contacts 0.50, 1.10, 1.70 and 2.30 s and an end at 2.40 s. At stage L, make the new-bar axle. It has 16 strokes, the last contact is at 9.50 s and it ends at 9.60 s. At 4.90 s, after 8 contacts, half its length is 20 mm in diameter and half is 25 mm. Capture both views each time.
8. **Milestone 4, edge.** Run `tests/approach.test.mjs`. The Project Shop route and truing stand tests must pass. Then reload with the lathe model request blocked before E7 is built. The old lathe shape is drawn, no lathe station is listed and the drill press still works. Release the response while the room stands and expect no change to it. Repeat with the item stopped before the release and expect the model to be disposed.
9. **Milestone 5, normal and wide views.** At stage M, make a bearing block. It has 32 strokes and ends at 19.20 s, with quality 50 + 0 − 20 = 30 because the route itself needs level 3. The table reverses at each stroke. Capture both views at 9.70 s. At stage W, make each frame, the rack and the exhaust with supplied stock. Expect one item each with the table's mass. Both frames stay in the floor space with no pick-up prompt, and the next job is still offered.
10. **Milestone 5, edge.** Put a temporary closed barrier across local x 45.948 at z −4.1, as crafting's own check does with `physics.walls.line`. Put a finished cart at local (30, −4.1) and push it toward +x for 12.0 s. Its front is 0.40 m ahead of its centre, so it travels 15.548 m and needs at least 15.548 / 1.60 = 9.72 s. It never exceeds 1.60 m/s and stops at the barrier. Load 60,000 g and expect success, then add 1 g and expect refusal. A test actor standing in its path steps back and gets no damage dose. Put a 560 × 360 × 360 mm test box in the cage and expect it to fit. A 561 mm box is refused.
11. **Milestone 6, normal and wide views.** Clear all access. At the laptop, `walk.go(221.711, -315.953, 2.0672, 0.20)`, press E three times and expect one shop card. The drill press now works and the lathe offers only the new-bar axle. Make it and expect the `lathe` permission. The mill offers only the milled plate until that succeeds. Capture both views at the lathe during its supervised job.
12. **Milestone 6, edge.** At 20:29:59 `preview` is ready and at 20:30:00 it gives `closed`, and this item's prompt shows that reason. Take the key at 21:00 on Tuesday 8 December. The mill works at 21:01. It also works on Thursday 10 December at 8:29:59 and stops at 8:30:00, 35.5 hours after the theft. In E5, move a test actor listed as a trusted member from 10.0 m to 10.01 m during a job and expect a cancel on the next update with all stock kept.
13. **Milestone 7, normal and wide views.** Use home-workshops' stage W, `walk.go(633.00, -534.13, 0.2355, 0.20)`, with its wide camera at (635.50, 2.5 m above ground, −533.00) aimed at (632.72, −535.30). Bind household h0429, which has a welder and no woodworking. It is not among the ten households loaded at start, so await `loadIdentity` for its residents first. Weld a bracket in both views. If that item is not built, this item's check supplies the same bench and household record.
14. **Milestone 7, edge.** On a 20 A circuit the welder starts alone. With a 3 A bench grinder running, 23 A is refused. Two machines at 5.5 A and 5 A are allowed. Put a stolen welder 3.00 m from a test outlet and expect a station. At 3.01 m expect none. Pick it up and expect the station to disappear, with the theft record unchanged.
15. **Milestone 8, coverage.** Run the coverage check against the current data. Expect 5 live E7 and 2 live E5 stations. List E5-1101, E3 2121 and Kwartzlab as live or `waiting`, with 7, 6 and 5 stations. When home-workshops has supplied its 1,000-household file, expect 34 welders, 11 metal lathes and no mills, with no welder in a basement. Until then report homes as `waiting`. No station may overlap a wall, a door swing or another station.
16. **Milestone 8, detail in normal and wide views.** At stage L and at the wide E7 camera, freeze the scene and capture full detail and automatic detail. Repeat from local (15.0, −4.1) facing the shop. No pixel may differ by more than 8 of 255 in any channel, and at most 0.1% may differ by more than 3.
17. **Milestone 8, performance.** First measure a baseline build whose feature list leaves this item out, because one feature cannot be removed from a running host. That build draws the old shapes. Then, in the wide E7 view with all five machines running, record 30 s after a 10 s warm-up in each build. The chosen limits, none measured yet, are at most 70,000 added triangles, 27 draw calls, 20 MiB of textures and 1.0 ms at the 95th percentile frame time on Ralph. Compare `walk.info()` triangle and call counts. Take frame time from the performance runner, because `walk.info().ms` is a rounded average.
18. **Milestone 8, edge.** During a weld, call `walk.things.stop()` and then `walk.things.restart()`, which act on the whole host. One arc light turns off, one job cancels and the stock remains. The stations return with the same IDs at revision 1 and no duplicate sound, model or prompt.

## Out of scope

- Which homes have tools, loans, rentals and home schedules belong to home-workshops.
- Staff, team membership, other shop schedules and door cards: campus-maker-spaces, building-access-and-locks and property-access-and-keys.
- Fitting parts to vehicles: vehicle-builds-and-mods. Gadgets: prototype-gadgets. Weapons and shields: crafted-melee-weapons-and-gear.
- Computer-controlled machining, waterjet and laser cutting: laser-cutting-and-cnc.
- Wood use of the drill press and all wood machines: woodworking-station.
- Cutting world objects with a handheld grinder: tools-and-yard-equipment and the object's owner.
- Stripping vehicles: salvaging-materials. Fire: fire-ignition-and-spread.
- Guns and gun parts are never made at any station.
