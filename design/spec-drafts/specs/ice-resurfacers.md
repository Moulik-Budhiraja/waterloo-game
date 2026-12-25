# Ice resurfacers

## Summary

Every indoor rink in Waterloo and Kitchener gets the machine that keeps its ice smooth. A crew opens the end gate and takes the nets off, and a four-metre machine backs out of its garage, drives overlapping clockwise laps and leaves a dark mirror of the ceiling lamps behind it. The wet sheen freezes to matte in the order it was laid, about 200 seconds after each pass. The machine then drives straight through its garage, out of the back door, and tips its tank of snow onto the pile outside. Floods happen between public skates, between hockey periods and after games, on the times the events calendar gives. The player can watch, get in the way, or take the controls and do the job well or badly. Fourteen machines serve 18 indoor pads and one outdoor rink. Kitchener's five electric machines run today, and electric ones replace its four propane machines as they retire.

## References

All pages were read on 24 December 2026 unless noted. No video was played or timed. Motion timings are chosen or calculated, and each one says so.

- [CTV News, 20 November 2025, Kitchener's electric fleet](https://www.ctvnews.ca/kitchener/article/kitchener-charged-up-over-new-electric-zamboni-fleet/). The change began in August 2025. One electric unit works at Carl Zehr Square, one at Sportsworld Arena, one at Activa and two at the Auditorium. A short charge after each flood lasts all day, and the old machines are "very loud". The photograph shows a squared white body, a five-digit dark green number on the seat pedestal, a black seat on the left, two tall black control rods, a round tail lamp, galvanized pipes on a black conditioner, a charging cable in the right side, and an older machine in a full advertising wrap. Take the shapes and the garage, not the crest, maker's name or phone number.
- [City of Kitchener, 22 April 2024, fleet story](https://www.kitchener.ca/news/posts/driving-toward-the-future-kitchener-s-fleet-gets-a-sustainable-makeover/). Electric resurfacers join "as existing equipment is retired".
- [City of Kitchener, 5 December 2025, naming vote](https://www.kitchener.ca/news/posts/vote-on-the-name-for-kitchener-s-first-electric-zamboni/). The first electric machine carries a public name on a decal. The real name is not used.
- [CTV News, 4 August 2023, Cambridge and Waterloo orders](https://www.ctvnews.ca/kitchener/article/new-electric-ice-resurfacing-machines-set-to-clean-cambridge-rinks). The City of Waterloo ordered two electric machines for 2024. The photograph shows a rounded white hood, mesh grille, lamps in the bumper and a white board brush on the left.
- [Squared electric machine, data sheet, revision December 2022](https://zamboni.com/product/model-552ac/). Source of the Oriole's values below.
- [Rounded propane machine, maker's page, undated](https://www.resurfice.com/product/millennium-h-series/). Source of the Tamarack's values.
- [Operating manual for a squared machine, undated](https://cdn4.sportngin.com/attachments/document/051a-3512134/546_Operating_Instructions_English.pdf). Pages 7 to 9 and Figure 7.6: perimeter first, then a loop of constant width that shifts across the ice, clockwise. The board brush works on the left on the first lap. Water is at most 60 °C. The tank is never raised while moving.
- [Ontario Recreation Facilities Association, wash water guide](https://orfa.wildapricot.org/resources/Documents/librarydocs/IR%20Wash%20Water%20System.pdf). The wash pump follows the water after 10 seconds, and the supply closes about three quarters of a lap before the gate. A resurfacing takes 10 minutes.
- [Arena policy, Amery, July 2005](https://cdn3.sportngin.com/attachments/document/0049/5357/Policy_AC_-_Ice_Resufacer_and_Ice_Resurfacing_Procedure.pdf). Clockwise arrows, brush out on the first lap, snow dumped outside.
- [Heat flux during ice resurfacing, arXiv 1507.02896, 2015](https://arxiv.org/pdf/1507.02896). 450 kg of water at 40 °C goes on one pad, whose surface sits at −3 to −5 °C.
- [British Columbia retrofit report, August 2026](https://goelectricbc.gov.bc.ca/wp-content/uploads/2026/08/Retrofitted-ice-resurfacer-project-final-report.pdf). A converted machine used 3.0 kWh for each kilometre with a 28 kWh battery and 6.6 kW charging.
- [Kitchener community arenas](https://www.kitchener.ca/recreation-and-sports/arenas/community-arenas/). Pad sizes in feet for each arena. Queensmount no longer has ice.
- [Waterloo public skating](https://www.waterloo.ca/recreation-and-sports/skating-rinks-and-arenas/public-skating/). RIM Park sessions last 50 minutes: 15:30 to 16:20 on 20 December 2026, 13:00 to 13:50 on 24 January 2027 and 15:30 to 16:20 on 21 February 2027.
- [RIM Park indoor map](https://www.waterloo.ca/media/lqwmsdts/rim-park_indoor_map.pdf). Four pads in two pairs.
- [USA Hockey rule 636](https://www.usahockeyrulebook.com/page/show/1084715-rule-636-start-of-game-and-time-of-match-time-outs), read only as a search extract. It gives 20-minute periods and a 15-minute intermission. No Ontario university figure was found, so 15 minutes is chosen.

In the game today, `src/rink.ts` and `src/icefield.ts` draw Columbia Icefield, and `src/city-wmrc-arena.ts`, `src/city-wmrc-bowl.ts` and `src/city-wmrc-puck.ts` draw the Memorial Recreation Complex. No machine, garage, back door or changing ice exists. Neither room places a person on its ice. Only the player walks there. Replace only the parts listed under Interfaces.

## Player experience

I stand at the boards at Columbia Icefield. The ice is grey and scratched, with pale snow along the boards and in front of the goals. The last skaters step off. Two staff lift the near net away and carry the far one out through a bench opening. Beyond the end gate a door rolls up, and a white machine backs onto the ice with a slow beep.

The machine lowers its long black conditioner with a clunk and pulls away. Its side brush hisses along the boards. In front of it the ice is dull and scored. Behind it lies a dark strip two metres wide, in which every ceiling lamp stands upside down. The driver keeps the left side to the boards for one lap, then takes long loops down one side of the middle and up the other. Each shifts over by less than a blade's width until no dull strip is left. Meanwhile the first lap has already gone smooth, pale and matte. The machine leaves through the gate, passes through its garage and out into daylight, tips the tank over its nose and drops a slab of wet snow on the pile.

A propane machine growls through the whole arena. An electric one whines softly, and I hear the brush, the water and the auger instead.

If I drive, the grade is on the ice. Even spacing gives a full mirror. A gap leaves a dull scratched stripe that stays until the next flood. Stopping with the conditioner down melts a trough. Driving too fast leaves chatter marks. Nothing pops up to score me.

**Good and bad.** Good: the wet edge follows the towel exactly, the reflections move correctly as I walk, and the freeze travels in the order the water was laid. Bad: the whole pad changes at once, water appears under the nose, the machine slides sideways or turns on the spot, passes through a net or a person, or the snow vanishes.

## Behaviour and numbers

### The machines

There are two bodies with invented makes. "Oriole" is the squared one and "Tamarack" the rounded one. Values come from the two data sheets unless marked.

|Value|Oriole 52, electric (`squared-ev`)|Tamarack R, propane (`round-lpg`)|
|---|---|---|
|Length, tank down / up|4.04 / 5.03 m|4.115 / 5.791 m|
|Width over conditioner|2.13 m|2.235 m|
|Body width|1.67 m, measured from the drawing|1.80 m, chosen from the photograph|
|Height, tank down / up|2.26 / 3.73 m|2.134 / 3.81 m|
|Wheelbase / track|1.96 / 1.37 m|2.01 / 1.45 m, chosen so that both axles fit the length|
|Nose ahead of rear axle|2.60 m, 1.96 plus a 0.64 overhang from the drawing|2.665 m|
|Conditioner behind rear axle|0.38 to 1.44 m|0.38 to 1.45 m, chosen|
|Blade, and its place|1.956 m wide, 1.00 m behind the rear axle|2.134 m, 1.00 m|
|Snow tank, actual volume|2.83 m³|2.91 m³|
|Ice water / wash water|738 / 310 L|795 / 204.5 L|
|Mass empty / with water|3,311 / 4,037 kg|3,190 / 4,040 kg|
|Energy|28,000 Wh, chosen from the retrofit|58,800 mL in two cylinders, chosen|
|Tightest circle, rear axle centre|3.67 m|3.67 m, chosen equal so that one route rule serves both|

A machine that replaces a propane one always uses `squared-ev`.

The driver sits at the rear left, looking forward over the tank. The snow tank hinges at its front edge and tips over the nose. Both machines have studded tyres 0.77 m high, chosen from the photographs.

Moving parts, with chosen times: the conditioner lowers 0.18 m in 2.0 s and lifts in 2.5 s. The board brush swings out 0.35 m to the left in 1.5 s. The tank rises in 12 s to 55° and lowers in 10 s. A stop command holds each part where it is.

### Driving

Until `vehicle-handling-physics` ships, the machine follows the ordinary bicycle rule: `turn rate = speed × tan(steer) / wheelbase`. The steering limit is atan(1.96 / 3.67) = 28.1° on the Oriole and 28.7° on the Tamarack. Steering moves at 25° per second, chosen. These rules move the player's machine. `src/driving.ts` can't: its `probe` refuses every point inside a building. The crew's machine follows the route below as a fixed path in time, and its front wheels show the angle that the path needs, smoothed at the same rate.

All these are chosen:

- Working speed is 2.6 m/s on straights and 1.7 m/s in turns. That gives about seven minutes on a standard pad.
- Acceleration is 0.5 m/s² and ordinary braking 0.5 m/s². An emergency stop is 1.5 m/s², from studs on wet ice, so it needs 2.25 m from 2.6 m/s.
- The player can reach 4.2 m/s forward and 1.4 m/s in reverse. The crew reverses at 1.0 m/s.
- The studded tyres grip ice with 0.45, instead of the 0.12 of ordinary tyres in [ground material behaviour](ground-material-behaviour.md). A turn needs 1.7² / 3.7 = 0.78 m/s², which is 0.08 g, so it never slides at working speed.

### The route

Write one function `route(pad, body)`. Pad coordinates have their origin at the centre, +x toward the gate end and +z to the right of a driver leaving through the gate. L is the pad's length, W its width and R its corner radius.

1. The perimeter lap keeps the rear axle `s` from the side boards and `e` from the end boards. `s` = 1.25 m and `e` = 1.60 m for the Oriole, 1.30 and 1.65 m for the Tamarack. The end distance is larger because the nose swings out in a turn. After each corner the path eases from `e` to `s` over 14 m with `3t² − 2t³`.
2. The corner radius is the smaller of max(R − s + 0.5, 4.5) and W/2 − e − 3.7 − 0.1.
3. Lanes run along the pad. Take the smallest even n for which p = (W − 2s) / (n − 1) is at most 1.86 m for the Oriole or 2.03 m for the Tamarack. Lane 1 lies at z = −W/2 + s, lane n at +W/2 − s. Let h = (n − 2) / 2. The machine drives lanes 1 to h + 1 toward the gate and the others away from it.
4. After the perimeter come h loops of (away lane, return lane): (n − 1, h), (n − 3, h − 1), and so on down to (h + 2, 2), and last (n − 2, h + 1). For n = 14 that is 13→6, 11→5, 10→4, 9→3, 8→2, 12→7. For n = 16 it is 15→7, 13→6, 12→5, 11→4, 10→3, 9→2, 14→8. Every turn is a right turn, so the laps go clockwise seen from above.
5. Loop turns have a radius of 3.7 m. Their end line lies p − 0.15 m inside the perimeter's end line.
6. On the last lane, 8 m before the end boards, the path eases to the gate's centre over 7 m and leaves.

The flood starts at x = L/2 − e − 3.7 − 5, z = 0, facing the gate. The path ends with the rear axle 4.0 m past the boards, so the whole machine is off the ice. The rear axle crosses the gate line 1.5 s earlier. I ran this rule in a Node simulation outside the repository, with a 5 cm grid:

|Pad|Body|n|p, m|Path, m|Time, s|Cut|Wet|Cut twice|
|---|---|---|---|---|---|---|---|---|
|Columbia Icefield, 61.126 × 25.974, R 6.492|Tamarack|14|1.798|914.4|403.8|95.96%|96.48%|24.8%|
|Memorial Complex, 60.390 × 30.108, R 8.38|Oriole|16|1.841|1,061.8|471.6|95.87%|96.75%|15.6%|
|200 × 85 ft, R 8.534|Oriole|14|1.801|910.5|404.3|95.80%|not run|17.3%|
|190 × 85 ft|Oriole|14|1.801|867.8|387.9|95.67%|not run|17.7%|
|185 × 85 ft|Tamarack|14|1.793|844.6|378.9|96.07%|not run|26.5%|

The uncut part is a rim along the boards, 55 to 71 m², plus at most 2.3 m² elsewhere. The body comes no closer to the boards than 0.03 m at Columbia Icefield and 0.07 m at the Memorial Complex. If a pad's clearance falls below 0.02 m, add 0.05 m to `e` and run again.

The laps at Columbia Icefield end after 80.5, 135.7, 189.5, 243.3, 297.0, 354.6 and 403.8 s, and at the Memorial Complex after 85.2, 141.8, 197.0, 252.1, 307.3, 362.4, 422.0 and 471.6 s.

**Two machines.** The Auditorium's main pad is flooded by both of its machines during a Rangers intermission, a chosen rule. On the 190-foot pad, machine A drives the perimeter and loops 9→4, 10→5, 11→6. Machine B starts 20 s later and drives 12→3, 8→2, 13→7. A needs 226.4 s and B 167.7 s instead of 387.9 s for one. Their centres never come closer than 7.2 m. They cut 95.38%, with 0.85 m² missed away from the boards. Below a gap of 6.5 m, B waits at its lane's end.

### One ten-minute slot

Times count from the start of the slot and are chosen to fit it.

|Second|What happens|
|---|---|
|0|The crew checks that the ice is empty|
|0–8|Two people swing the gate doors open|
|5–28|The near net comes off through the gate|
|8–20|The garage door rolls up|
|28–60|The far net comes off: through a bench opening at Columbia Icefield, through the north gate at the Memorial Complex|
|30–52|The machine backs onto the ice, 16.7 m in 18.7 s or 19.2 m in 21.2 s|
|56–60|The conditioner lowers, augers start, brush swings out|
|60|The flood starts|
|70|The wash pump starts, 10 s after the water|
|End of lap 1|The brush folds in|
|Last lap|The wash supply closes at its start, the ice water 12 m before the gate line. The soaked towel wets the rest|
|463.8 or 531.6|The machine is off the ice, stops the augers and lifts the conditioner|
|+0–60|Nets return and the gate closes, by 523.8 or 591.6 s|
|600|The slot ends and people may step on|

The last lanes are still wet then, but a rink's hour starts on time. Skaters avoid wet ice for 60 s when dry ice is free.

### Snow, water and ice

**Cut.** The blade takes 0.33 mm, chosen so that the snow about equals the water laid. Ice weighs 917 kg/m³. At Columbia Icefield 1,550.7 m² × 95.96% × 0.00033 × 917 = 450.3 kg. At the Memorial Complex 1,757.7 × 95.87% × 0.00033 × 917 = 509.9 kg. Wet snow in the tank weighs 300 kg/m³, chosen. That is 1.50 and 1.70 m³, 52% and 60% of the tank. A second cut in one flood gives no more snow.

**Water.** The film is 0.28 mm thick, which is 450 kg on the reference's 1,624 m². Where a pass overlaps wet ice, the film stays 0.28 mm. The use is 1,550.7 × 96.48% × 0.28 = 418.9 L and 1,757.7 × 96.75% × 0.28 = 476.2 L. Water leaves at 60 °C.

**Freezing.** A film of thickness d mm freezes `200 × d / 0.28` seconds after it is laid. The water and its freezing hold about 164 kJ/m², and 25 mm of ice at 9 °C difference carries 2.2 × 9 / 0.025 = 790 W/m², which gives 208 s, rounded to 200. The thickest allowed film, 5 mm in a puddle, needs 3,571 s. Outdoors at Carl Zehr Square multiply by 9 / max(1, 5 − T) with air temperature T in °C, clamped to 0.4 and 3. At 0 °C the factor is 1.8, at −15 °C 0.45, at +4 °C 3.

**How the ice looks.** Four chosen states follow each point's own time:

|State|Roughness|Colour|Reflection of lamps and boards|
|---|---|---|---|
|Wet, 0 to 60% of its freezing time|0.04|8% darker|sharp|
|Freezing, 60 to 100%|rises to 0.30|returns to base|edges soften in patches 0.1 to 0.4 m wide|
|Fresh, wear 0|0.30|base|broad, soft patches|
|Skated, wear 1|0.58|6% lighter, with scratches|none|

**Wear.** Each point has wear from 0 to 1. A skater adds to it where they skate. In a fifty-minute session with 20 skaters the pad's mean reaches 1, so one skater adds 0.001 of the pad's mean each minute. A hockey player adds twice that: 12 × 38 minutes × 0.002 = 0.91 for one period. Wear is weighted three times toward the goal creases and face-off dots and 1.5 times toward the strip within 2 m of the boards, then scaled back to the same mean. Loose snow depth is 0.4 mm × wear, and 3 mm × wear within 0.3 m of the boards.

**Mistakes**, chosen to be visible from the boards, apply to everybody at the controls:

- Conditioner down and the machine standing for more than 2 s: a trough grows by 1 mm each second, to 12 mm. Its film is as deep as the trough up to 5 mm, so 12 mm needs 14 s and 1 mm needs 3 s.
- More than 3.5 m/s with the blade down: the blade chatters. Every second band, 0.25 m long, stays uncut, and the cut ones carry 2 mm ridges.
- Water off: the ice is cut but stays dull at roughness 0.45. Blade up and water on: film over scratches, which show through after freezing with wear halved.
- Tank full: no more snow is lifted. A ridge 0.10 m high and 0.3 m wide is left behind the conditioner.
- A trough or ridge of 5 mm or more is a `rut`. The next flood reduces a rut by 4 mm.

### The dump and the pile

At Columbia Icefield the garage is inside the building, behind the gate. In room coordinates the gate is at (4.957, −38.148) and the empty room behind runs from x 8.47 to 17.3. The machine leaves through a new door in outer edge 36, turns left on a 3.7 m circle through 147.5° once its rear axle is at x 22.0, drives 1.0 m straight and stops with its rear axle at room (23.14, −45.73), world (−524.28, −654.10). A turn from x 19.0 would swing the tail to z −37.04 and into the building's wall, which runs there to x 20.49. A concrete ramp 1.2 m long outside each back door takes up the step, 0.12 m here and 0.11 m at the Memorial Complex. The door's centre is at z −38.37, so the machine eases 0.22 m sideways inside the garage, both ways. The pile's centre is room (18, −49), world (−530.33, −654.78), on grass. It is 7.0 m from the wall and 4.4 m from the edge of the parking aisle. The machine stands on that aisle to dump, so it first waits until no vehicle is within 15 m.

At the Memorial Complex the garage lies south of the seats at room z 173.3 to 182.1. The machine drives straight out of a new door in the south wall and stops with its rear axle at room (79.679, 184.14), world (804.38, 726.14). The pile's centre is world (807.23, 730.97), in the first three stalls, indexes 0 to 2, of the parking row that starts at (804.38, 733.84). At its limit it reaches 1.2 m out of them toward the building. A painted "SNOW" and two posts close the stalls.

No source shows either real garage or back door. `sources.json` marks both `inferred`, from the open gate gap and the free space in the plans.

The machine raises the tank for 12 s, holds it for 6 s and lowers it for 10 s. Snow slides off between 5 and 14 s after the start. Then it reverses into the garage. From the end of the route a trip takes 14 + 28 + 24 = 66 s at Columbia Icefield and 8 + 28 + 11 = 47 s at the Memorial Complex, rounded up.

The pile is a rough cone with a 35° slope, so its volume is 0.733 r³. Snow settles to 500 kg/m³ within an hour, so one flood adds 0.90 or 1.02 m³ in the end. A site has at most 16 floods a day, which is 14.4 or 16.3 m³. The limit is 17 m³, with a radius of 2.85 m and a height of 2.00 m. The pile loses 0.05 m³ an hour for each degree above 0 °C. At 05:00 each day everything above 0.5 m³ is taken away, unseen, so a full day ends at 16.8 m³ at most. The pile is dirty grey outside and white where new snow lies. All pile values are chosen.

### Energy and refilling

The trip to the pile adds 0.08 km. The electric machine uses 3.0 kWh for each kilometre: (1.062 + 0.080) × 3.0 = 3.43 kWh at the Memorial Complex. Charging gives 6.6 kW × 45 minutes = 4.95 kWh before the next flood, so the battery is full every hour. Without any charging, 22.4 kWh, which is 80%, lasts six floods. Below 20% it finishes the flood and refuses the next. The propane machine uses 4,000 mL for each flood, chosen, so 58,800 mL lasts 14 floods. An empty cylinder is swapped in 120 s.

After the dump a crew member rinses the augers for 60 s with a hose, plugs in the cable in 5 s and fills the water at 60 L a minute, 7.0 or 7.9 minutes. All chosen. The machine is ready within 1,150 s of the slot's start.

### When floods happen

Each pad has a session list. In order of priority it comes from:

1. **Games** from `events-calendar`, by exact site and series: `cif-arena` with `warriors-mens-ice-hockey` and `warriors-womens-ice-hockey`, `sun-life-financial-arena-waterloo-memorial-recreation-complex` with `laurier-mhockey` and `laurier-whock`, and `aud` with `kitchener-rangers-fans`. Never match words in a venue: `columbia-icefield-cif` holds a cross-country race. The calendar gives only a start and an end 180 minutes later, no periods. For a game at time T the floods start at T − 18 min, after the warm-up, at T + 39 min, at T + 92 min and at T + 151 min, after the game. That uses periods of 38 minutes and 15-minute intermissions, both chosen: 38 + 15 + 38 = 91 and 91 + 15 + 38 = 144, plus a minute or more to clear the ice. Intermission floods end 4 minutes before play. An item that plays real periods overrides these times.
2. **Published public skates**, for RIM Park on the three dates above. The flood starts when the skate ends.
3. **Ordinary rentals**, chosen as 50 minutes on and 10 off, from 07:00 to 23:00 every day of the arena's season. Floods start at 07:50 and then hourly, the last at 22:50. That is 16.

Ordinary floods from T − 60 min to T + 211 min of a game are dropped. A game at 19:00 leaves the eleven floods from 07:50 to 17:50, then 18:42, 19:39, 20:32 and 21:31, and then 22:50, again 16. If 1. and 3. together exceed 16, drop the ordinary flood nearest to a game.

Columbia Icefield and the Memorial Complex have ice from 15 August to 30 April, chosen. Outside that time no floods run and the ice stays as drawn today. Carl Zehr Square has ice from 1 December to 15 March when the daily mean is below 2 °C, chosen, and is flooded at 08:30, 13:00 and 17:30.

### Which machine replaces which

Kitchener's older machines retire on 1 August. The years are chosen: Don McLaren 2027, Grand River 2028, Lions 2029 and the Sportsworld spare 2030. The same garage then holds a `squared-ev` with a new unit number and a charger.

## States and edge cases

**Pad.** `open → clearing → nets-off → flooding → nets-on → open`. While it is `clearing` or later, the pad is closed for skating. `blocked` can follow from `clearing` or `flooding`.

**Machine.** `parked → backing → flooding → leaving → dumping → returning → servicing → parked`, and also `player`, `stopped`, `broken` and `towed-away`.

**People on the ice.** During `clearing` the crew calls twice, 20 s apart. After 180 s the flood is dropped as `blocked`, the nets go back and the ice keeps its wear. If someone steps on during the flood, the machine reacts to anybody within 3.5 m of its nose and 1.5 m of its path. It stops within 0.4 s of reaction and 2.25 m of braking, 3.29 m. It sounds its horn, and again after 10 s. It lifts the conditioner after 1.5 s of standing. When the path is free for 2 s it backs up 1.5 m, lowers the conditioner and goes on. After 180 s it drives off, and the unfinished lanes stay dull.

**Contact.** A person touched by the moving machine is hit once for each contact: a resident of `crowd.selected` through `Connections.collision`, the player through `falls.playerDown`, both existing. The crew, this item's own bodies, step aside. The machine loses less than 0.06 m/s, then stops. Boards and walls are fixed: the machine stops dead, keeps its place and loses condition, a number in its own record, above 1.0 m/s, and the boards get a scuff. A net on the ice slides ahead of the machine, which stops within 0.5 s. A puck or stick is swept aside if it is thinner than 0.03 m. A car outside is solved by the vehicle physics on both sides.

**Doors.** A sweep test of the machine's box decides before each door. If the door isn't fully open it waits at 1.0 m. A rolling door stops and rises again when it touches a body. The crew check the ice from the gate, because glass and walls block their view.

**The player and the machine.** The player can enter when it is parked or standing, from the step at the rear left, within 1.5 m. While a crew member is in the seat there is no prompt, because `cabins.ts` pulls drivers only out of street cars. Taking it without a lease is a theft: `city.perception.prepare('entry', step)()`, then `city.state.access(machineId, false, witnesses)`, which adds the ID to `taken` once and records "Car theft". Witnesses are residents of `crowd.selected` in view. The crew have no city number, so they can't be witnesses or be talked to. They shout and follow. With a lease nothing is recorded. If the player leaves it on the ice, a crew member drives it to the garage after 120 s.

**Reload.** Saved through the feature's own `save`, `version` 1 and `accepts`: each machine's place, state, loads, energy, condition and holder, each pad's last flood time and result, up to 32 ruts, and the pile's volume. A running flood is rebuilt from its start time, because the route is a function of time. A reload during `clearing` restarts the clearing. With the player at the controls, the machine stands where it was, conditioner up, and ice stamps since the last save are lost.

**Far away.** When nobody is near, floods aren't simulated. The pad stores the start time and the result. On arrival during a flood the machine and the ice are set from the route in one step. A room that unloads is drawn anew later, so set nets, gates and doors from the pad's record in the `rooms.rendered` callback.

**Clock jumps.** After a skip, every flood that ended in between is applied in order, without sounds. A flood that is in progress at the new time is joined.

**Failures.** `setup` catches its own errors and returns a service that refuses every flood with `closed` and leaves the rinks as today. It must never throw: in `feature-modules` one failing `setup` stops every feature and the page. Errors in `update` are caught too. If the model doesn't load, there is no machine, shadow or invisible body. Try again after 30 s, three times at most. Meanwhile the ice is still refreshed at the slot's end by the stored result. If the render target can't be made, the pad falls back to one uniform wear and wetness value. A late load from an earlier visit is dropped by its generation number and freed.

**Weather and season.** Indoor rinks ignore the weather. The pile, the ramps and Carl Zehr Square follow it. Above 25 °C the pile steams faintly, chosen.

**Power cut.** No flood starts in the dark. A running one finishes under the machine's own lamps.

**Slapshot practice** at the Memorial Complex. While the pad is closed its two prompts are off, the pucks and stacks are hidden, and a shot already in the air finishes first, within 2.6 s. They return with the nets.

## Interfaces

### Files and start

Code and tests go in `src/things/ice-resurfacers/`: `thing.ts`, the descriptor the host discovers, `index.ts` with the service's type, `rows.ts`, `sites.ts`, `route.ts`, `drive.ts`, `ice.ts`, `slot.ts`, `pile.ts`, `garage.ts` and `lab.ts`. Blender recipes, `sources.json` and `audit.mjs` go in `tools/things/ice-resurfacers/`, exports in `public/assets/things/ice-resurfacers/`.

`requires` may name only features that exist: `player-activity-state`, `asset-pipeline`, `material-library`, `level-of-detail`, `game-clock`, `events-calendar`, `environment-state`, `physics-and-ragdoll`, `damage-model`, `resident-model`, `character-animation`, `interaction-arbitration`, `audio-system`, `sound-asset-pipeline`, `subtitles-and-captions`, `localized-text-system`, `touch-hud-layout`, `surface-weather-layer`, `perception`, `offscreen-city-simulation`, `player-controller` and `save-state`. `ctx.get` throws for any other name and there is no optional lookup, so add `vehicle-framework` and later items when their code ships. It throws for `asset-pipeline` and `material-library` too, which expose no service: import `readAsset`, `loadLevel` and `registerFinish`.

### What other items call

`IceResurfacers` offers:

- `sites()` and `machines()`: read-only records with ID, place, state, holder, loads and energy.
- `ice(rinkId, x, z)`: `{filmMm, wet, wear, snowMm, rutMm, laidAt, frozenAt}`, or null off the ice.
- `skate(rinkId, x, z, amount)`: adds wear at a point. `open(rinkId)` says if skating is allowed.
- `registerSite(site)`: pad size, corner radius, pose, gate, garage, dump place, nets, sessions and an `openGate` function. A refused site returns the failing field.
- `requestFlood(rinkId, at, reason)`: `accepted`, `duplicate`, `busy`, `closed`, `no-machine` or `past`. A repeat returns the first answer.
- `hold(rinkId, owner)` and its release: keeps the machine off the ice.
- `lease(machineId, who)`, `command(lease, tool, value)` and `release(lease)`.
- `takeOver(role, owner)` with `role` one of `crew`, `ice-contact`, `sound`, `nets`. One holder each.
- Every unknown ID, role, tool or event kind is refused with `unknown`, never ignored.
- `on(kind, fn)` for `clearing`, `gate`, `flood-start`, `lap`, `flood-end`, `frozen`, `dumped`, `blocked`, `rut` and `taken`. Events are queued and sent after the update, each listener in its own `try`.

### What dependents receive

No dependent below has code yet.

- `job-hockey-rink-attendant` leases a machine, takes the `crew` and `nets` roles, reads coverage and ruts from `flood-end` (cut %, wet %, missed m², seconds, deepest rut) and decides pay. Skaters who fall in ruts read `rutMm`. Falls belong to `ice-skating`.
- `ice-skating`, `sport-public-skating` and `sport-shinny-hockey` use `ice`, `skate` and `open`. `sport-watch-warriors-hockey`, `sport-watch-junior-hockey` and `kitchener-rangers-fans` use `requestFlood` with their real period ends.
- `ambience-arenas-and-rinks` and `vehicle-audio` take the `sound` role. `parks-operations` can take the machines as an operator.
- `outdoor-rink-fixtures` registers Carl Zehr Square. `event-public-square-skating` gets no machine, as its entry says.
- `rim-park-manulife-sportsplex`, `kitchener-memorial-auditorium` and `kitchener-arenas-and-pools` call `registerSite` for their pads. A garage needs 8.8 × 4.5 m, 3.9 m of height to raise the tank inside, and a door of 2.55 × 2.80 m. `columbia-icefield` and `waterloo-memorial-recreation-complex` later own the rooms.

### Services it uses

- `vehicle-framework`: two rows with parts, one seat, sockets for blade, water, snow tank and rink contact, `loads`, energy in whole Wh or mL, `reserve`, `commit` and `apply`. It has a spec but no code. Until it ships, `drive.ts` holds the same values and moves the machine itself. Never tick one from both.
- `vehicle-catalogue`: names, prices and segment. Only a wishlist entry, so names are in `rows.ts`.
- `vehicle-lights`: lamps. Until then two lit meshes and one spot of light at the front.
- `ground-material-behaviour`: this item reports kind `ice` and its wetness for a contact on the pad through `refine`. Until that ships the player walks on the ice with today's grip. `coating` in `player-controller` accepts only two owners, `ice-and-snow-footing` and `wading-and-mud`, so don't call it.

**Who decides.** This item decides the ice's look and state. The static slab is only the base colour. `ice-and-snow-footing` or `ice-skating` decides grip once it ships, and `game-clock` decides time.

### Changes to existing code

- `src/rink.ts`: `goal(r, sign)` draws both nets into the room's merged mesh and calls `r.block`. Draw them into two groups named `net-gate` and `net-far` with their own removable blocks. In `boards`, give the gap at the +x end, which has no gate today, two leaves, 2.07 m each, 1.082 m high, hung on the end posts, closed by default, with collision that follows them. People still reach the ice through the bench openings, as `tests/playing.test.mjs` walks.
- `src/icefield.ts`: the divider at x 8.403 gets a rolling door 2.80 m wide and 2.80 m high centred on z −38.148. The divider's present 1.55 m doorway at z −40.722 stays for people, with 0.40 m of wall between. The room behind becomes the garage. Its ceiling is 3.30 m, too low to raise the tank. Outer edge 36, 2.66 m long, gets an overhead door 2.55 m wide centred on z −38.37, which leaves the Tamarack 0.157 m on each side. `entry` in `src/west-openings.ts` allows at most 2.35 m there, and `tests/west-icefield.test.mjs` expects six `layout.doors`. So give the edge its own `back` field, read by the four places that cut openings: `strips` in `src/layout.ts`, `Physics.shells`, `iceFacade` and the room's `shell`. The closed door is a barrier whose existing `breached` flag is set while it is open.
- `src/city-wmrc-arena.ts`: `net` as above. The boards open at the north only. Add a south gate 3.0 m wide at x 79.679, a gap of 4.1 m in the plinth ring and doors as above. `src/city-wmrc-bowl.ts`: mirror the north tunnel for the south straight, `s === 4`, rows 0 to 7, with the same lid, walls, rail gap and steps from row 8. The lid's underside is 2.98 m above the ice floor. The seat count stays 3,400, which the code shares among the blocks.
- `src/city-wmrc-room.ts`: a garage from x 72 to 88 and z 173.3 to 182.1, 4.18 m high, with an overhead door 3.0 × 2.8 m in the south wall at z 182.203, cut in the same way here, in `Physics.shells` and in `src/city-wmrc-shell.ts`.
- `src/interiors.ts`: `range` measures only to `doors` and `outlets`, and a room is drawn within 39 m of one, or 29 m on a phone. The Memorial Complex yard is 54 m away and the Icefield's 39 m, so the garage would be missing behind an open door. Let `range` read the `back` point too. `animate` runs only the active room, so this item's `update` moves machine, doors and ice.
- `src/main.ts`: add the `iceLab` getter to `walk`. `controls.reconcile` rebuilds the driver's support from `drive.car`, cycles, transit and duty on every frame and would clear this machine's seat, so it must read this machine too. So must the walking step, `life.permits` and `stationOffer`, which test only `drive.car`.
- `src/city-wmrc-puck.ts`: `shootout` returns nothing today. It returns a handle with `pause` and `resume`, and its two stacks move out of the room's merged mesh into a group. `scoreboard` keeps counting 1,200 s and restarting until a game's session sets it.
- `src/graphics.ts`: ice styles 55 and 56 stay. The new layer is a separate mesh at 0.046 m, 4 mm above the highest marking.
- `src/stalls.ts`: place no car in indexes 0 to 2 of the row at (804.38, 733.84), after its random values are drawn, so that no other car moves. Leave `data.parking` alone, because `tests/city-wmrc.test.mjs` compares it with the survey.

Run these after the change: `tests/city-wmrc.test.mjs`, with its lines on 3,400 seats, two pucks, the north gate and parking, `tests/west-icefield.test.mjs`, `tests/playing.test.mjs`, and the map tools `tools/west-icefield.mjs` and `tools/west-map.mjs`. `src/icefield.ts` is imported by `src/buildings.ts`, `src/interiors.ts`, `src/pac-rooms.ts`, `src/city-wmrc-gym.ts` and `src/city-wmrc-pool.ts`, and is the only importer of `src/rink.ts`. No saved value names a net, a gate or a seat.

### The ice layer

Each loaded pad has two render targets of 1,024 × 512. The first is RGBA8 with wear, loose snow, rut depth and cut quality. The second is RG16F with the time the film was laid, in seconds since the last flood began, and its thickness. A half float steps by 1 s above 1,024, so each new flood first turns every frozen point's time into "long ago". A texel is 5.97 × 5.07 cm at Columbia Icefield and 5.90 × 5.88 cm at the Memorial Complex. The machine stamps one quad for each 0.25 m it moves, from the blade for the cut and from the towel for the film. The shader compares laid time with the clock. Rules and queries use a plain grid of 0.5 m cells, 128 × 64, in memory. The grid is the truth. The same calls stamp the picture.

The room isn't drawn twice. The shader reflects the view ray to the lamps' height, reads the pad's lamp grid as rectangles or discs, and blurs their edges with roughness. Columbia Icefield has 11 × 3 lamps of 1.617 × 0.463 m. The Memorial Complex has 11 × 6 round lamps of 0.335 m radius. Boards, glass and people reflect as one soft band 1.08 m high.

### Playing the machine

`E` enters and leaves, through a provider this item registers with `interaction-arbitration`. The `transport` owner of `player-activity-state` holds the seat. `Connections.canDrive` refuses vehicles indoors, so don't use it or its car menu. The driving keys are those of a car. The digit keys, which nothing uses while driving, follow the city fleet: `1` conditioner, `2` ice water, `3` wash water, `4` board brush, `5` tank up or down. Touch has the same five as 44 px buttons, added to the fixed `roles` and `boxes` of `touch-hud-layout`. `5` is refused with a dull knock above 0.1 m/s, under a ceiling lower than 3.9 m, or with the conditioner down. Control rods follow the keys. Dash gauges show water, snow, charge or gas, and speed.

On `1` the lever moves at once. The blade touches after 2.0 s, and only then does the ice change. A second press during the movement reverses it from where it is. `flood-start` comes with the first cut, `flood-end` at the gate line or after 60 s without cutting.

### Sounds

Use recordings. A search found no freely licensed one of a resurfacer, so assemble it from licensed recordings of a propane forklift engine, an electric forklift, a stiff brush, running water and a chain conveyor, listed in `sources.json`. Distances are chosen.

|Sound|When|Clear until / silent beyond, m|
|---|---|---|
|Propane engine loop, by load|Tamarack running|8 / 90|
|Electric whine|Oriole moving|3 / 30|
|Auger and conveyor rattle|conditioner down|5 / 50|
|Board brush hiss|brush out and moving|3 / 25|
|Studs on ice|moving on ice|3 / 25|
|Water spray|valve open|2 / 12|
|Reversing beep|reverse|6 / 60|
|Conditioner clunk, lever, door motor, gate latch|once each|4 / 40|
|Snow slab falling|dump|6 / 60|

Captions such as "Ice machine starts" need keys in `src/things/localized-text-system/messages.ts` and appear at most once in 10 s.

### Lab

`walk.iceLab` exists only on localhost with `?qa`, like `walk` itself.

Milestone 1 delivers `reset()`, which sets the seed, stops all slots and restores fresh ice, `step(seconds)`, which calls `walk.update(1/60)` without drawing and then draws once, `spawn(row, livery, pose)`, `part(machine, name, value)`, `pad(kind)`, which stands a bare pad with boards 40 m above the open asphalt at (20, −935) and hides it again, `failNext(kind)`, `view(eye, target, fov)`, `detail(level)`, `sounds()`, `record()` and `dispose()`. Milestone 2 adds `gate(site, open)`, `nets(site, on)`, `door(site, name, open)` and `probe(site)`. Milestone 3 adds `flood(site, second)`, which opens gate and doors, takes the nets off and puts a flood at that second of its route with the conditioner down, `box(x, z)`, a person-sized box in pad coordinates, and `pose(machine)`. Milestone 4 adds `wear(site, value)` and `ice(site, x, z)` in pad coordinates. Milestone 5 adds `loads(machine, values)`, `pile(site, m³)` and `air(celsius)`. Milestone 6 adds `slot(site, second)`, which pins the clock to that second of the site's next slot, `person(name, site, x, z)`, `sessions(site, date)` and `resume()`, which calls `walk.clockQA.unpin()`. Until then the clock stays pinned and no slot begins. Milestone 7 adds `actor(name, machine)`, `press(key, seconds)` and `replay(path)`. Milestone 8 adds `roster(date)` and `two(kind)`.

## Coverage

|Site|Pads and size|Machines today|In today's map|
|---|---|---|---|
|Columbia Icefield, University|1, 61.126 × 25.974 m|1 Tamarack, inferred|yes|
|Memorial Recreation Complex, Waterloo|1, 60.390 × 30.108 m|1 Oriole, chosen place|yes|
|RIM Park, Waterloo|4, 200 × 85 ft, chosen|1 Oriole, 1 Tamarack|no|
|Albert McCormick, Waterloo|2, 200 × 85 ft, chosen|1 Tamarack, inferred|no|
|Kitchener Memorial Auditorium|3: 190, 200 and 200 × 85 ft|2 Oriole|no|
|Activa Sportsplex, Kitchener|2, 200 × 85 ft|1 Oriole|no|
|Sportsworld Arena, Kitchener|2, 200 × 85 ft|1 Oriole, 1 Tamarack|no|
|Don McLaren, Grand River, Lions, Kitchener|1 each, 185 × 85 ft|1 Tamarack each, inferred|no|
|Carl Zehr Square, Kitchener|1 outdoor, 30 × 20 m, chosen|1 Oriole|no|
|**Total**|**18 indoor and 1 outdoor**|**14: 7 Oriole and 7 Tamarack**||

The five electric machines in Kitchener and their places are published. The City of Waterloo's two are published as an order, and their places are chosen. Every other machine is inferred, because each arena needs one, and `sources.json` says so.

The two sites in today's map are complete in milestone 6. The other 17 pads are records, proven on lab pads, and appear when their buildings do. `node tools/things/ice-resurfacers/audit.mjs` lists all 19 pads and 14 machines, runs the route on every size and fails on less than 95% cut, a clearance under 0.02 m or a missing source label. Carl Zehr Square is smaller, so its rule is only the clearance and 90%.

## Art direction

**Shapes.** From 40 m the outline is a high box in front, a small person low at the back left and the black conditioner behind. The Oriole has flat sides, square edges with a 25 mm radius, two square lamps in a black band and a round red tail lamp. The Tamarack has a rounded hood, mesh grille and bumper lamps. The towel is a wet dark cloth 2 m wide that trails 0.25 m and bends with speed.

**Liveries.** White bodies.

|Owner|Marking|
|---|---|
|City of Kitchener|"CITY OF KITCHENER" 0.09 m high in dark green #1F4A35, five-digit number 0.12 m high on the seat pedestal, a round "EV" badge on electric ones|
|City of Waterloo|blue #1F4E86 band 0.25 m high, "CITY OF WATERLOO", four-digit number|
|University|black #191B1D side panel with a gold #E8AA15 stripe, "ICEFIELD"|
|Wraps on 6 of the 14|invented businesses: a dentist, a bakery, a tire shop, two each. Never a real one|

A Kitchener number begins with the year: 25 for the five electric ones, 27 to 30 for the replacements. Carl Zehr Square's machine carries an invented name, "Puddles".

**Materials and wear.** Paint, galvanized steel and polymer come from the material library. It has no rubber today, so register it with `registerFinish` under `plastics`. Roughness is 0.35 for paint and 0.85 for tyres, chosen. Wear: scuffs on the left side from the boards, rust and lime below the water pipes, bright steel on the conditioner's ends, wet lower sides after a flood. There are three sets, clean, used and old.

**The garage** has painted concrete block, a floor drain, a coiled hose, a water heater, a charger or a cage with four cylinders, a shovel, a squeegee and a wet floor.

**Detail and memory.** All limits are chosen, not measured. The machine has 48,000, 16,000 and 4,000 triangles and 24, 12 and 6 draws at the three levels, the pipeline's vehicle limits. Both bodies share one 2,048² map and four of 1,024². In BC7 or ASTC 4×4 that is 5.59 + 4 × 1.40 = 11.19 MB. A pad's two render targets are 2.10 + 2.10 = 4.20 MB, uncompressed. At most two pads are loaded at once, 8.39 MB. A garage has 12,000 triangles and 10 draws, a pile 3,000 and 1, the nets 9,000 each as today.

The worst view is the Auditorium with two near machines: 96,000 + 12,000 + 18,000 = 126,000 triangles and 48 + 10 + 4 + 2 = 64 draws. Processor time is at most 0.20 ms for a flood and graphics time at most 0.6 ms for the ice layer at 960 × 540 on Ralph. Measure today's frame first.

## Milestones

```json
[
  {"title":"Two resurfacers with true sizes, moving parts, lamps and sounds","goal":"Build the squared electric and rounded propane machines, their liveries and parts, and show them in the lab."},
  {"title":"Gates, movable nets, garages and back doors at both rinks","goal":"Open the way from ice to garage to outside at Columbia Icefield and the Memorial Complex, with nets that come off."},
  {"title":"Clockwise overlapping laps driven on the real route","goal":"Drive the full route from the gate and back on every pad size, with stops for people and no contact with boards."},
  {"title":"Cut ice, wet sheen and freezing in the order it was laid","goal":"Add the ice layer with wear, film, lamp reflections and freezing, exactly behind the blade and towel."},
  {"title":"Snow tank, dump, pile, water, charging and propane","goal":"Fill the tank from the cut, tip it onto the pile outside, and refill, charge and settle everything afterwards."},
  {"title":"Crew and ten-minute slots between skates and periods","goal":"Run the whole slot from the events calendar with a stand-in crew, blocked ice, distance, clock skips and saving."},
  {"title":"The player at the controls, with ruts, chatter and theft","goal":"Let the player drive and work every tool by keys and touch, and show good and bad work on the ice."},
  {"title":"All 19 pads and 14 machines, two-machine floods and replacements","goal":"Finish every site record, the paired flood, Kitchener's electric replacements, detail levels and performance."}
]
```

## Acceptance checks

### Setup for every check

None of these checks has been run. Every camera was calculated from the plans and must be confirmed in the game. Report a check that needs a missing item as not run.

Use a Playwright script on Ralph at 960 × 540, scale 1, time zone America/Toronto and fresh storage. Use the cases of `tools/things/capture-harness/`, because replacing `Date.now` alone doesn't move the game clock. `seed` is 317, with these `when` and `sky`:

- A: `2027-01-05T10:49:00-05:00`, `Overcast`, a Tuesday with an ordinary flood at 10:50.
- G: `2027-01-07T19:38:00-05:00`, `Overcast`, a Thursday with a men's game at `cif-arena` at 19:00.
- L: `2027-01-08T19:38:00-05:00`, `Overcast`, a Friday with a Laurier men's game at the Memorial Complex at 19:00.
- J: `2027-07-14T10:49:00-04:00`, `Clear`, summer.

Wait for `body.ready` and `walk.things.ready`, call `walk.freeze()`, await `__take.drain()`, then `walk.iceLab.reset()`. Only `step` moves time. Player views use `await walk.go(east, south, yaw, pitch)` and the ordinary following camera. The three indoor points lie on each building's entrance floor, so `go` works there. In the plan data every standing point is dry and clear of walls. Wide views use the lab's `view` with 60°.

|Name|Position|Shows|
|---|---|---|
|CBENCH|go −569.31, −608.13, −0.254, 0.10|Columbia Icefield from the boards on the bench side|
|CGATE|go −544.46, −635.86, −1.108, 0.08|gate, garage and back door in one line from the ice|
|CDUMP|go −526.47, −661.68, 3.030, 0.08|the pile and the machine's nose outside|
|WNORTH|go 763.94, 657.65, −2.608, 0.08|the whole Memorial Complex ice from the north gate|
|WYARD|go 813.00, 724.38, 2.103, 0.08|the Memorial Complex back door and pile|
|CWIDE|view([−585.15, 21.6, −601.83], [−564.75, 17.2, −625.88])|Columbia Icefield from a corner|
|WWIDE|view([789.80, 1.0, 661.43], [780.38, −3.0, 685.46])|the Memorial Complex from the seats|
|CYARD|view([−523.50, 24.0, −668.13], [−526.77, 17.5, −653.18])|the Icefield's back door, aisle and pile|
|PAD|view([26, 10.5, −928], [20, 8.9, −935])|a machine on the asphalt at (20, −935), yaw 0|

1. Milestone 1, player view. A. `spawn('round-lpg', 'university', PAD)` and stand at `walk.go(14, −945, −2.601, 0.10)`. See the rounded hood, mesh grille, seat at the rear left, black conditioner and studded tyres. Read "ICEFIELD". No real maker, crest, sponsor or phone number appears. Compare it with `public/assets/sedan.glb`.
2. Milestone 1, wide view and size. A, PAD. The bounding boxes measure 4.04 × 2.13 × 2.26 m for the Oriole and 4.115 × 2.235 × 2.134 m for the Tamarack, within 0.01 m, and 5.03 × 3.73 and 5.791 × 3.81 m in length and height with the tank up. The blade's edge is 1.00 m behind the rear axle.
3. Milestone 1, moving parts and edge case. `part` lowers the conditioner in 2.0 s, lifts it in 2.5 s, raises the tank in 12 s and lowers it in 10 s, each within one tick. A reversed command at half way takes half the time back. After `failNext('load')` there is no machine, shadow or invisible body, and a second try after 30 s succeeds.
4. Milestone 2, player view. A, CGATE. `gate('cif', true)`, `door('cif', 'inner', true)` and `door('cif', 'outer', true)`. From the ice you see through the gate, the garage and out to daylight. The leaves hang on their posts and don't cut the boards.
5. Milestone 2, wide view. A, CWIDE, then WWIDE. With `nets(site, false)` both nets and their collision are gone, and markings under them are whole. With `true` the picture equals one taken from the build before this milestone, within 2 of 255 for each pixel at the nets. The Memorial Complex shows the south gate below the seats, and `tests/city-wmrc.test.mjs` still counts 3,400 seats.
6. Milestone 2, edge case. `probe(site)` sweeps a box of 2.235 × 2.26 × 4.115 m from the ice to outside. The smallest side gap to the drawn frame is 0.157 m at Columbia Icefield's outer door, within 0.01 m, and 0.11 m to the collision walls, whose radius is 0.105 m. Nothing comes nearer on the way to the stop. The height gap in the south tunnel is 2.98 − 2.26 = 0.72 m, within 0.03 m. With the inner door half closed the sweep reports that door. `failNext('door')` leaves the wall solid as today.
7. Milestone 3, player view. A, CBENCH. `flood('cif', 0)` and `step(60)`. The machine passes with its left side to the boards and the brush touching them. It doesn't slide, its front wheels steer in the corners and the driver looks ahead.
8. Milestone 3, numbers. At Columbia Icefield `pose` in pad coordinates, within 0.10 m, reads (−17.87, 11.69) at 30 s, (7.17, −11.69) at 60 s, (3.67, −2.70) at 120 s, (−3.02, 4.49) at 200 s and (10.42, 8.09) at 360 s. The route ends after 403.8 s, within 1 s, with the rear axle 4.0 m past the boards. At the Memorial Complex it reads (−15.22, 13.80) at 30 s and (16.10, 6.44) at 200 s and finishes after 471.6 s.
9. Milestone 3, wide view. A, CWIDE at 100, 200 and 300 s with `record()` drawing the rear axle's trail. Laps run clockwise seen from above, away and return lanes lie on opposite sides of the centre line, and no trail touches a board.
10. Milestone 3, other pads. In a Node test `route` on 200, 190 and 185 ft gives n = 14 and 404.3, 387.9 and 378.9 s with the bodies in the table, cuts at least 95% and keeps 0.02 m from the boards. A pad 0.1 m narrower than two machine widths is refused with the field `W`.
11. Milestone 3, edge case. `flood('cif', 55)`, and at once `box` 8 m ahead of the nose on the lane. The machine stops with 0.2 to 1.5 m between nose and box, sounds the horn once and lifts the conditioner 1.5 s after standing. Remove the box. After 2 s it backs up 1.5 m, lowers and goes on.
12. Milestone 4, player view. A, CBENCH, `wear('cif', 1)`, `flood('cif', 0)`, `step(60)`. Ahead of the machine the ice is dull and scratched. Behind the towel is a dark strip with sharp lamps. Walk 2 m right: the lamps shift as in a mirror. The wet edge lies 1.0 to 1.7 m behind the rear axle and nowhere ahead of the blade.
13. Milestone 4, numbers. Continue to 200 s: 54.75% of the pad is cut and 56.22% wet or frozen, within 1 point. At 403.8 s they are 95.96% and 96.48%. The ice at pad (0, 11.69), laid near 23 s, is frozen at 403.8 s. The ice at (0, −0.90), laid near 391 s, is wet. Film laid before 203.8 s is frozen, which is 57.36% of the pad, within 2 points.
14. Milestone 4, wide view. A, CWIDE at 120, 240, 403 and 610 s. The matte part grows in the order of the laps. At 610 s nothing is wet. Repeat at 471 s from WWIDE.
15. Milestone 4, edge cases. `failNext('target')` gives one even wear and wet value and no error. A pad left and entered again at 300 s shows the same lanes, within 3 of 255 for each pixel, as one that was watched. After `dispose()` the two targets are freed.
16. Milestone 5, player view. A, CDUMP. `flood('cif', 400)` and `step(35)`, watching each second. The machine comes out, turns left and stops after 18 s, and the tank rises over the nose. A slab of snow slides onto the pile, breaks and stays. At 35 s the tank is still up and the rear axle stands at world (−524.28, −654.10), within 0.15 m. The garage behind it is drawn. After 71 s it is parked.
17. Milestone 5, numbers. After one whole flood `loads` shows 450.3 kg of snow at Columbia Icefield and 509.9 kg at the Memorial Complex before the dump, 418.9 and 476.2 L of water used, each within 2%, and 3.43 kWh used by the Oriole, within 3%. After 45 minutes on the charger 4.95 kWh are back, or the battery is full.
18. Milestone 5, wide view. J, CYARD, `air(20)`, `pile('cif', 4)`. The pile is a grey cone of 1.76 m radius and 1.23 m high. After an hour it has lost 0.05 × 20 = 1.0 m³. With `pile('cif', 17)` in A it is 2.85 m in radius, touches neither wall nor aisle, and is solid. Repeat the full pile from WYARD: sideways it stays inside the three closed stalls and no car is parked there.
19. Milestone 5, edge case. A second machine from `spawn` stands 10 m from the exit on the aisle. The first waits inside the door until it is gone. With `loads(machine, {snow: 849})`, which is 2.83 m³ × 300, the Oriole leaves a ridge and stops lifting snow. The tank refuses to rise while the machine moves or indoors at Columbia Icefield.
20. Milestone 6, player view. A, CBENCH, `resume()` and `step(660)` from 10:49, which is 39,600 updates, not timed: time `step(60)` first. At 10:50 the pad closes. Two crew members take the nets off by 60 s, the machine backs on by 52 s, the flood starts at 60 s, the machine is off the ice at 463.8 s, the nets are back by 524 s and the pad opens at 11:00, each within 2 s. The net is carried in the hands.
21. Milestone 6, wide view and games. G, CWIDE. `sessions('cif', '2027-01-07')` lists 07:50 to 17:50 hourly, 18:42, 19:39, 20:32, 21:31 and 22:50, 16 in all. The flood of 19:39 runs in the intermission. Repeat in L from WWIDE. `sessions('cif', '2027-10-02')` ignores the cross-country race. The audit names a site or series key that the calendar lacks.
22. Milestone 6, edge cases. A, `slot('cif', 0)`. `person('skater', 'cif', 0, 0)` refuses to leave: the crew calls at 0 and 20 s, and at 180 s the flood is `blocked` with the wear unchanged. In a second run place the person 6 m ahead of the nose at 2.6 m/s. The machine stops before touching them. For a reload, call `walk.things.flush()` at 200 s and open the page again with the same storage and `when` 10:54, which is second 180 of the flood: the machine stands at pad (19.77, −4.50), within 0.05 m, with the lanes laid until then. Then `resume()`, `air(-5)` and `walk.city.elapse(180, 'qa')`, to 13:54: the floods of 10:50, 11:50 and 12:50 are applied, the pile has grown by three loads, 2.70 m³ once settled, and the flood of 13:50 is joined. In J no flood runs.
23. Milestone 6, sound. During a flood `sounds()` lists engine, auger, studs and water, and the brush only in lap 1. A person then listens to a Tamarack from CBENCH and an Oriole from WNORTH. The propane machine is clearly louder, and no loop clicks.
24. Milestone 7, player view. A, WNORTH, then `actor('player', machine)`. Drive with real keys: `1`, `2`, `4`, a lap along the boards, `4`. Rods and gauges move and the ice shows the lap. `replay` of the route in this input form cuts at least 93%. Repeat the five tools with touch buttons, each at least 44 px.
25. Milestone 7, wide view. A, WWIDE. `replay` drives one lane at 2.6 m/s, one at 4.0 m/s and one with water off. The first is a clean mirror, the second has uncut bands 0.25 m long, the third is dull.
26. Milestone 7, edge cases. Stand for 14 s with the conditioner down: the trough is 12 mm deep, within 0.5 mm, and 3 s gives 1 mm. Two full floods later 12 − 4 − 4 = 4 mm remain and it no longer counts as a rut. `5` is refused while moving. Drive at 1.7 m/s into the boards: the machine stops, the boards stand and one contact is reported. Leave the machine on the ice: after 120 s a crew member fetches it. Taking it without a lease adds one "Car theft" to `walk.city.state.data.incidents` and its ID once to `taken`. Entering it again adds nothing. After `failNext('setup')`, `walk.things.stop()` and `restart()`, `walk.things.ready` still becomes true and both rinks look as today.
27. Milestone 8, player view. `pad('P190')`, `two('P190')`, camera at the boards by the lab's `view([20, 50.4, −921.5], [20, 49, −935])`. Two Orioles work at once and both leave through the gate. A finishes after 226.4 s and B at 20 + 167.7 = 187.7 s, each within 1 s. Their centres stay at least 7.0 m apart, and 95.4% is cut, within 0.5 points.
28. Milestone 8, wide view. The same from `view([55, 72, −905], [20, 48.5, −935])` at 100 s. The machines are on separate loops and the wet areas join without a dull stripe.
29. Milestone 8, coverage and edge case. `audit.mjs` lists 19 pads and 14 machines, 7 of each body, with a source or the word inferred for each. `roster('2027-08-01')` has 8 Oriole and 6 Tamarack, `roster('2030-08-01')` 11 and 3, and never two machines with one number. A site without a building shows no machine and no error.
30. Milestone 8, detail. At the two distances where the detail level changes, take the machine at `detail` 0 and the reduced level from the same pose and light. Over the machine's own pixels the mean difference is at most 3 of 255 and at most 0.5% of pixels differ by more than 24. The ice layer has no reduced version.
31. Milestone 8, performance. A on Ralph, CWIDE, at 200 s. After 60 warm-up frames record 300 with the item's layer and machine and 300 with both hidden. The median processor time rises by at most 0.20 ms and graphics time by at most 0.6 ms. Without a graphics timer, report the frame interval and mark the graphics limit as not measured. `renderer.info` shows at most 40 more draws and 90,000 more triangles.

## Out of scope

- The attendant's shifts, pay, training and gate duties for the player: `job-hockey-rink-attendant`.
- Skating, falls and grip on ice: `ice-skating` and `ice-and-snow-footing`. Public skates, shinny and games: `sport-public-skating`, `sport-shinny-hockey`, `sport-watch-warriors-hockey` and `sport-watch-junior-hockey`.
- Arena crowds and room sound: `kitchener-rangers-fans` and `ambience-arenas-and-rinks`.
- The buildings of RIM Park, the Auditorium, Activa and the other arenas: `rim-park-manulife-sportsplex`, `kitchener-memorial-auditorium` and `kitchener-arenas-and-pools`. Boards, benches and lights of outdoor rinks: `outdoor-rink-fixtures`.
- The general model of vehicles, tyres, lamps and engine sound: `vehicle-framework`, `vehicle-handling-physics`, `vehicle-lights` and `vehicle-audio`. Prices and sale: `vehicle-catalogue`.
- Street snow and carrying the pile away: `snow-clearing-fleet`, `parks-operations`.
- The compressor plant, ice painting and making a sheet from a bare floor. No item owns them.
