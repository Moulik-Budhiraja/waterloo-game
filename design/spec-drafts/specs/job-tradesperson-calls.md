# Plumber and electrician service calls

## Summary

The player works a day shift as a plumber, an electrician or a furnace technician, and drives a van to homes with a real fault: a leak, a blocked drain, a tripped breaker or a dead furnace. The player finds the cause by looking, listening and testing, repairs it by hand with real parts, and then runs the thing to prove it works. No label names the cause. The item is finished by milestone 5, when calls come from every eligible home in both cities and repaired homes stay repaired. The same tools work outside a shift.

## References

The basis is feel. No footage was played or timed for this spec. Counts marked "kit" are quoted from the `work-task-kit` spec, which took them from footage. Every other timing is chosen, and the builder must compare it with the playable references. Web pages were checked on 24 December 2026.

| Source and date | What it shows | What to take |
|---|---|---|
| [Electrician Simulator review](https://www.thegamingreview.com/13966/2023/12/21/review-electrician-simulator/), 21 December 2023 | Panel and cable work by hand. Electrocution has no penalty, so play becomes "trial-and-error". | Make a shock hurt and show in the grade. |
| [Electrician Simulator on Steam](https://store.steampowered.com/app/1080020/Electrician_Simulator/), released 21 September 2022, search summary | Jobs in customers' homes: sockets, broken appliances, wires, bulbs. | The playable comparison for screws, wires and sockets. |
| [The Sims 4 handiness guide](https://www.carls-sims-4-guide.com/skills/handiness/), undated, search summary | Repairing electrical things in a puddle raises the chance of a shock. | Water makes a shock worse, by a fixed amount and never by luck. |
| Kit: PlateUp!, Supermarket Simulator, Papers, Please, PowerWash Simulator | One-frame transfer at 60 fps. An 18-frame approach at 59.94 fps. A 2 + 2 frame stamp at 30 fps. Continuous removal. | Transfers, reach, clipboard marks and rod cleaning. |
| [Goodman GM9S80 service manual](https://hvacdirect.com/media/pdf/GM9S80%20GC9S80%20Service%20Manual.pdf), July 2021, text extracted from the PDF | Ignition order, flame proved within 4 s, blower 30 s later, post-purge 15 s. Flame signal 1 to 4 microamps. A fouled rod is cleaned with steel wool. | The order, 4 s, 15 s and signal range. |
| [Goodman GR9S80 installation manual](https://hvacdirect.com/media/pdf/GR9S80_GD9S80-Install-Manual.pdf), undated in the extracted text | Lockout after "3 total" retries. Causes include a fouled sensor, bad igniter and blocked pressure hose. | The lockout and the faults. |
| [Resetting a breaker](https://knoleselectric.com/blog/my-circuit-breaker-wont-reset-dead-short-vs-overload/), 17 February 2026 | Unplug everything, push to OFF, then ON. An overload then holds. A short trips at once. | The diagnosis and the two-move reset. |
| [ABB on UL 489 breakers](https://library.e.abb.com/public/4909d9de000240fe93f705f99cef6eb1/MCB_White_Paper_Tripping_Characteristics_1TQC2039E0001.pdf), search summary | No trip within an hour at 105% of rating. A trip within 2 minutes at 200%. | The 105% floor. Times above it are shortened. |
| [Using a drain snake](https://www.dummies.com/article/home-auto-hobbies/home-improvement-appliances/plumbing/sinks-garbage-disposals/how-to-unclog-a-drain-with-a-snake-184384/), updated 26 October 2025 | Feed until it resists, rotate against the blockage until it feeds freely, then run the water. | The auger action. |
| [Vanity supply lines](https://homebuddy.blog/how-to-install-vanity-water-supply-lines), undated, search summary | Hand tight plus a quarter to a half turn. Too tight crushes the washer and leaks. | The wrench window of 90° to 180°. |
| [Flowline Plumbers prices](https://www.flowlineplumbers.com/drain-cleaning), Kitchener-Waterloo, undated | Sink, tub or shower drain CAD 350. Minimum charge CAD 175. | Plumbing invoices. |
| [Electrician cost in Ontario](https://einwechterelectric.com/guides/electrician-cost-ontario), prices checked 25 October 2026 | Service call minimum CAD 150 to 250. | Electrical invoice. |
| [Furnace repair in Waterloo](https://www.getahomepro.co/ontario/waterloo/furnace-repair), December 2026 | Diagnosis 80 to 150, sensor 100 to 250, igniter 200 to 400, filter 10 to 25, tune-up 65 to 104, standard repair 130 to 315, all CAD. | Furnace invoices. |
| [Compulsory trades](https://www.skilledtradesontario.ca/wp-content/uploads/2022/03/compulsory_trades_skilled_trades_ontario-feb-2022.pdf), February 2022 | Plumber 306A and electrician 309A or 309C are compulsory trades. | Separate roles with a named credential. |
| [Gas licences in Ontario](https://www.getahomepro.co/blog/licensed-hvac-repair-requirements-ontario-2026), 2026, search summary | Furnace work needs a TSSA gas technician certificate, G2 for ordinary homes. | A third role for furnaces. |

## Player experience

The clipboard says "water under bathroom sink". The cabinet floor is wet. I check the little valve, undo the old hose, thread the new one by hand and set the wrench on the nut. A quarter turn. I open the valve and watch. A bead grows on the nut, so I give it a touch more. Dry.

I feed the cable into a tub, then the drum groans and the cable bows. I stop pushing and crank. It bites, lets go, and comes back with a grey rope of hair.

As the electrician I find half a kitchen dark and one panel handle in the middle. I push it off, then on. Sixteen seconds later it snaps off again. A heater and a toaster are both running. I move the heater to the living room.

At the last house everyone is in coats. The furnace lights with a blue whoosh and dies four seconds later, three times. The rod in the flame is white with crust. I switch off, rub it bright and put it back. This time it stays lit.

In a good version the player can say why each thing failed. In a bad version every repair is a bar that fills.

## Behaviour and numbers

### What exists on 24 December 2026

- None of the six dependencies is built. Five have specs. `cargo-and-trade-vans` has only a wishlist entry.
- `plumbing-fixtures` has a spec and no code. It owns water, drains, valves, leaks and damage stages. This item adds the repair and never keeps a second copy of that state.
- `home-utilities-and-hvac` has only a wishlist entry. It will own furnaces, thermostats and breaker panels.
- `damage-model` is built. `beginRepair`, `advanceRepair` and `finishRepair` exist. It repairs only registered parts that are damaged, and refuses an undamaged one with `sound`.
- Mouse movement only turns the camera, through `Controls.relative` in `src/input.ts`. `#primary` has press and release handlers but no drag handler.
- `talk` in `src/connections.ts` finds people only in `crowd.selected`, by numeric city ID, within 3 m. A body made by a stage or an activity cannot be spoken to.
- The phone has numbers, contacts and a business directory, but no call action.
- Paid work today is the till shift in `src/shifts.ts` and one table repair in `src/repairs.ts`.
- The runtime spec reports 1,000 households, of which two have a home address.

Milestones 1 to 4 therefore run on labelled test stages with stand-ins in this item's `qa.ts` only. Normal dispatch stays off until the real owners ship.

### General rules

- Time is in active seconds at 60 steps per second. An action completes on the first step at or after its stated time. Paused time does not count.
- E operates things built to be operated: valves, taps, breaker handles, switches, plugs, doors and people. Left mouse uses the tool or part in hand on the part under the aim point. Touch uses the context button and a held `#primary` button.
- The tool in hand is published as the `hands` fact of `player-activity-state`, because `interaction-arbitration` accepts an item's offer only when it matches that fact. Each tool makes one `primary` offer without a `space`, and each part is a separate spatial target. The part must lie within 3 px of the aim point, or 14 px for a finger.
- Arbitration sends `hold` only until the action reports `commit` at contact. After that this item's own `update` runs the turn, feed or rub until `release`. The same offer must stay available on every step before contact, or the press cancels.
- This item registers its own activity owner with movement `free`. The default, `anchored`, would stop walking.
- Reach is the kit's: 1.5 m horizontal, 0.5 m of floor height difference and a forward dot product of at least 0.5. A wall, a closed cabinet or glass in the way refuses.
- Hand travel to contact is 0.300 s and withdrawal is 0.100 s, from the kit. A press during either does nothing, because the kit's buffer is zero.
- A **transfer** moves one part or tool and takes 0.300 + 0.100 = 0.400 s.
- A **fastener** is a screw or nut. Hold left: 0.300 s of reach, a turn, then 0.100 s of withdrawal. A screw turns for 0.800 s, so it takes 1.200 s. A nut spun by hand turns for 0.600 s, so it takes 1.000 s. Both turns are chosen. Release pauses the turn and keeps its progress.
- The player can walk away at any point. Parts stay where they were left.

### Roles, shift and pay

The shift follows the trades crew row in `job-catalogue`: Monday to Friday, 07:00 to 15:00, with a 30-minute unpaid break at 11:00. The paid day is 7.5 hours.

| Role | Credential | Median hourly wage | Gross for one day | Calls |
|---|---|---:|---:|---|
| Plumber, NOC 72300 | 306A certificate or registered apprentice | CAD 36.12 | 7.5 × 36.12 = 270.90 | Leaks and drains |
| Electrician, NOC 72200 | 309A or 309C certificate or registered apprentice | CAD 33.98 | 7.5 × 33.98 = 254.85 | Breakers |
| Furnace technician, NOC 72402 | TSSA G2, or a trainee working under one | CAD 35.00 | 7.5 × 35.00 = 262.50 | Furnaces |

Wages come from `tools/world/findings/spec-job-catalogue/regional.csv`. The shift item pays them. This item never pays wages, and customer invoices go to the employer.

The player starts as a registered apprentice or trainee, and the office holds the certificate. In life an apprentice works beside a certified person. Here the player works alone, a chosen departure, and can ask that person through an "Office" row that this item adds to the phone, with text replies. The office files any electrical notification.

A shift has four call slots at 07:30, 09:00, 10:30 and 13:00, the same as `job-locksmith`. A customer waits 45 minutes after the slot, chosen, and then another worker takes the call. A call that the player accepted and never reached is graded 0. If the shift item reports that a closed road or another assignment held the player, it is excluded.

### Where faults come from

A call can exist only for a fault that is already in the world.

| Fault | Owner | How it arises |
|---|---|---|
| Blocked toilet, slow basin, dripping tap | `plumbing-fixtures` | Its own draws: 0.5%, 2% and 4% of homes at creation, times 3 in student rentals. Each resident flush also has a 1 in 2,000 chance of a block. |
| Leaking hose, trap or tap, burst pipe | `plumbing-fixtures` | Damage by a person, or a frozen pipe |
| Blocked sink or tub | This item, through `setDrain` | One home in 400 each day, chosen, seeded by home and date |
| Electrical fault | This item until `home-utilities-and-hvac` ships | One home in 200 each day, chosen |
| Furnace fault | The same | One home with a furnace in 150 each day whose mean outdoor temperature is below 15 °C, chosen. None on warmer days. The mean is half the sum of the `low` and `high` that `anchors(date)` returns in `temperature-and-comfort/curve.ts`. |

For 1,000 homes these daily chances give 2.5 drains, 5 electrical faults and 6.7 furnace faults, against four slots for each role. The builder must recount once homes have addresses.

A fault is reported when an adult of the home is awake and meets its symptom. Until occupants have bodies in homes, the report comes at 07:00 on the next working day. A tenant's fault goes to the landlord first where `landlord-tenant-disputes` says so. Running leaks and homes without heat come first, then the oldest report.

From May to August the furnace role carries yearly checks. A check has a fault in 1 of 4 homes, chosen. Otherwise the furnace is sound, and the player must run it and say so.

If nobody takes a report by the end of the next working day, a resident tradesperson repairs it off screen through the same owner calls. This replaces the 48-hour automatic plumbing repair.

### Work order and van

The clipboard shows the address, the customer, the slot and the symptom in the customer's own words, such as "furnace starts then quits". It never names a cause. It lists every part used. One line, "Ran it", fills after a completed test, with the kit's stamp of 2/30 s in and out.

The van carries four of each part: supply hose, washer set, tap cartridge, P-trap, receptacle, 15 A breaker, furnace filter, igniter and pressure hose. It also carries three auger cables. These counts are chosen so that each call of a day can use one. The office refills them at sign-in. The tool bag holds the hand tools and up to three parts, chosen.

Parts and tools belong to the employer. Parts that are neither listed as used nor in the van at sign-out are a confirmed theft under the shift item.

### Leaks

The leak itself is the plumbing item's flow: 0.5, 4 or 15 L/min from a hose, 0.05 L/min from a dripping tap, and 5%, 50% or 100% of drained water from a trap.

| Job | Steps after shutting the valve | Least action time |
|---|---|---:|
| Supply hose | Undo 2 nuts, take the hose off, put the new one on, spin 2 nuts by hand, snug the valve nut with the wrench, open the valve | 0.85 + 2.00 + 0.80 + 2.00 + 0.90 + 0.85 = 7.40 s |
| Dripping tap | Undo 1 screw, take the cartridge out, put the new one in, do up the screw, open the valve | 0.85 + 1.20 + 0.80 + 1.20 + 0.85 = 4.90 s |
| Trap | No valve needed. Place the bucket, undo 2 slip nuts, take the trap off, put the new one on, do up 2 nuts by hand | 0.40 + 2.00 + 0.80 + 2.00 = 5.20 s |

The small valve takes 0.85 s from the press, from the plumbing spec. Awake residents there shut it about 4 s after they notice a leak, and a keeper shuts it at 120 minutes. Most valves are therefore already closed when the player arrives, which saves 0.85 s.

**Snugging a nut.** Hold left with the wrench on the nut. After 0.300 s of reach, sideways mouse movement turns the wrench by 0.5° for each CSS pixel, up to 180° per second. Movement above that rate is dropped. Moving back loosens it. A painted mark on the nut shows the angle θ past hand tight.

| θ | Result | What the player sees and hears |
|---|---|---|
| 0° to below 90° | Weeps at 0.01 + 0.04 × (1 − θ/90) L/min | A bead grows on the nut, then drips |
| 90° to 180° | Sealed | Dry, with a creak that rises in pitch |
| Above 180° | Washer crushed, leaks 0.5 L/min | A crunch, and a spray when the valve opens |

Just below 90° the weep is just above 0.01 L/min, so a half-millilitre bead forms in about 3 s. A quarter turn is 180 px. The fastest quarter turn is 0.50 s, which gives 0.30 + 0.50 + 0.10 = 0.90 s. The angle can be corrected at any time. A crushed washer must be replaced with one transfer.

The nut at the tap or tank end is plastic. It seals when spun by hand, and the wrench does not fit it.

**Which owner records the repair.** A broken hose, trap or tap goes through the `damage-model` repair calls. A dripping tap is not damaged, so it ends through the plumbing item's `clear`. Replacing any other undamaged part only exchanges two inventory units and never starts a damage repair.

**Water that is still on.** Undoing a nut or lifting out a cartridge with the valve open releases a 15 L/min jet at that point. It stops when the valve closes. Taking a trap off without the bucket pours 0.5 L onto the cabinet floor, chosen. That does not affect the grade.

**Burst pipe in a wall.** Shutting the home's main valve makes the call safe and complete. Opening walls and replacing cracked toilets or basins belong to `damage-repair-crews`.

### Blocked drains

A blocked toilet uses the plumbing item's plunger action without change: four strokes of 0.600 s, clear at 2.400 s. Sinks, basins, tubs and showers use the auger. Each blockage has a depth D from 0.10 to 3.00 m, seeded by the fixture. Below 0.30 m it sits in the trap, and emptying the trap into the bucket clears it. A tub or shower has no reachable trap, so its D starts at 0.30 m.

| Moment | Rule, all values chosen |
|---|---|
| Press left on the drain with the auger | Contact at 0.300 s |
| Hold | Cable feeds at 0.25 m/s. At D = 0.30 m the tip arrives after 1.20 s, and at 3.00 m after 12.00 s. The cable is 7.6 m long. |
| Tip meets the blockage | Feed stops. The drum groans and the cable outside the drain starts to bow at 0.25 m/s. |
| Move the mouse sideways while holding | The drum turns once for each 120 px in either direction, up to 2 turns per second. While it turns, and for 0.10 s after, the bow shrinks at 0.25 m/s. |
| Bow reaches 0.15 m | After 0.60 s of pushing without cranking the cable kinks. It must be pulled out and swapped for one from the van. |
| Turns completed at the blockage | A slow drain is clear after 3. A blocked drain is slow after 3 and clear after 6. Six turns take at least 3.00 s. |
| Release | Feed stops at once. The bow springs out in 0.20 s. Cable stays in the drain and completed turns are kept. |
| Hold left on the cable | It pulls out at 0.50 m/s, so 3.00 m takes 6.00 s. What it caught comes with it. |

The drain cannot be tested with the cable inside. After all three cables are kinked, the call ends as a failed repair unless the player drives to the shop for more.

### Breakers

Each home has one panel. Every circuit has a rating, a handwritten label, a list of outlets and lights, and the devices plugged in. Each light record in the `home-lighting-fixtures` spec has `gate:'owner'` and a `circuit` name, and this item supplies whether that circuit is live.

**The handle.** It has three positions: ON, OFF and tripped, which is in the middle. E on a handle takes 0.300 s of reach, a 0.100 s throw and 0.100 s of withdrawal. A tripped handle goes to OFF first, and the next E turns it ON, as on real breakers.

**When it trips.** I is the running watts divided by 120 V, and r is I divided by the rating.

- For r below 1.05 it never trips.
- For r from 1.05 up to 10, heat h rises by (r² − 1) / 20 each second and the breaker trips at h = 1.
- At r of 10 or more, or with a short, it trips in the same step.
- While r is below 1.05 or the breaker is open, h falls by 1/60 each second, down to 0.

| Load on 15 A | r | Time to trip from cold |
|---:|---:|---:|
| 1,890 W | 1.05 | 20 / 0.1025 = 195 s |
| 2,700 W | 1.50 | 20 / 1.25 = 16.0 s |
| 3,600 W | 2.00 | 20 / 3 = 6.7 s |

These times are chosen and shorter than real ones. A breaker reset 5 s after a trip still has h = 1 − 5/60 = 0.917, so 2,700 W trips it again in 1.33 s.

| Cause | Share of 12, chosen | What the player can find | Repair |
|---|---:|---|---|
| Overload | 5 | Trips after some seconds. Running devices on the circuit add up to at least 2,700 W, and each has a rating plate. | Unplug one and move it to an outlet on another circuit |
| Shorted cord | 3 | Trips at once, only while one device is plugged in. The cord is cut or burnt. | Unplug it. The customer throws it out. |
| Shorted receptacle | 2 | Trips at once with everything unplugged. The plate is scorched and smells. | Replace the receptacle |
| Worn breaker | 2 | Opens 2.0 s after it is turned on, even with its wire off | Replace the breaker |

**Replacing a receptacle.** Six screw turns, for the plate and the device off and on, and ten transfers, for the plate, the device and three wires off and on: 6 × 1.20 + 10 × 0.40 = 11.20 s. Black goes to the brass screw, white to silver and bare to green. The player chooses each screw by aiming at it. A plug-in tester with three lights shows a swapped pair. Bare wire on brass is a short and trips the breaker.

**Replacing a breaker.** Four cover screws off and on, and six transfers, for the cover, wire and breaker off and on: 8 × 1.20 + 6 × 0.40 = 12.00 s. The bars behind stay live unless the player also turns off the main, which darkens the home except for the headlamp.

**Shock.** A pen tester in hand glows red within 0.02 m of a live wire. Touching live bare metal with hand or screwdriver gives a shock: a bang, a flash, the hand thrown back, and no tool use for 0.50 s, while walking still works. The player takes a dose of 10, or 25 if `depthAt` at their feet is above 0. All are chosen. `damage-model` has no electrical cause, so send `explicit` with the `dose`. Its existing results also apply: lost health closes an open panel, the held tool can drop and be picked up again, and at 0 health the player is unconscious for 4 s and stands up at 25. A dead circuit never shocks. Residents follow the same rule.

### Furnaces

When a cold home calls for heat, the furnace runs a fixed order that can be watched through the open upper door.

| Seconds from the call | Healthy furnace | Source |
|---:|---|---|
| 0 | Inducer fan starts | Goodman order |
| 3 | Pressure switch clicks closed | chosen |
| 8 | Igniter begins to glow | chosen, after 5 s of pre-purge |
| 18 | Gas valve clicks, burners light | chosen, after 10 s of warm-up |
| 22 | Flame must be proved by now | 4 s, Goodman |
| 26 | House blower starts | chosen, 8 s after the flame. The real delay is 30 s. |
| 41 | Test complete, after 15 s of blower | chosen |

After a failed try the inducer runs on for 15 s, from Goodman, so the next try starts at 37 s and the third at 74 s. Failures come at 22, 59 and 96 s. After the third the furnace locks out and its light blinks. Turning the service switch off and on clears this.

| Cause | Share of 12, chosen | What the player can find | Repair |
|---|---:|---|---|
| Fouled flame sensor | 4 | Lights, then dies 4 s later, three times | Remove 1 screw, clean the rod, refit |
| Choked filter | 3 | Runs, then the burners cut out 12 s after the blower starts, at 38 s. The filter is grey and bowed. | Swap the filter |
| Cracked igniter | 2 | Inducer runs, nothing glows, the valve clicks at 18 s and no flame comes | Swap the igniter |
| Blocked pressure hose | 2 | Inducer runs for 30 s and stops. No glow and no valve click. Water sits in the hose. | Swap the hose |
| Service switch off | 1 | Nothing happens at all. The switch looks like a light switch beside the furnace. | Turn it on |

**Working on it.** E turns the service switch. The lower door has a safety switch, so the furnace stops while that door is off. The filter needs the door and filter off and on, 1.60 s. The igniter needs the upper door, plug, one screw and part off and on: 6 × 0.40 + 2 × 1.20 = 4.80 s. The pressure hose needs the door off, two transfers and the door on, 1.60 s. The igniter burns a hand for a dose of 5, cause `fire`, if touched less than 60 s after it stops glowing, chosen. If the switch is still on, touching the igniter plug is a shock.

**Cleaning the rod.** The rod is 50 mm long, in ten marks of 5 mm. Hold left with the abrasive pad and move along it at 0.25 mm for each CSS pixel, so one length is 200 px. A mark is clean after two passes. White crust turns to bright metal where the pad has been. The flame signal is 0.5 + 3.0 × f microamps, where f is the clean share. The furnace holds its flame at 1.5 or more, chosen, so three clean marks give 1.4 and fail, and four give 1.7 and hold. A rod left below f = 0.8 fouls again after 14 days, chosen, and the same customer calls.

**A cold home.** Until the utilities item ships, indoor temperature after heat stops is To + (20 − To) × e^(−t/40), with t in hours, To outdoors and 40 h chosen. At −10 °C outside it is 17.1 °C after 4 hours and 6.5 °C after 24. When To is 20 or more it stays at 20. This is reported to `landlord-tenant-disputes` with the thermostat setting.

### Testing and leaving

| Work | "Ran it" fills after |
|---|---|
| Leak | 10 s with the valve open, or with the tap running for a trap, and no drop falling |
| Drain | 10 s of running tap with a clear drain, or one flush |
| Breaker | 20 s on, with every device the customer had running switched on again. After an overload the moved device runs on its new circuit. |
| Furnace | 41 s from the call for heat, with the burners still lit |

These are chosen. The 20 s test catches every generated overload, because the smallest, 2,700 W, trips in 16.0 s. The player is free during a test. A failed test clears the line and can be repeated.

E on the customer offers "All done", "I need a part" and "This needs someone else". "All done" ends the call and withdraws permission to be there.

| Outcome | Grade |
|---|---|
| Cause gone, "Ran it" filled, covers and doors back on | 100 |
| The same after a repaired mistake: a crushed washer, a jet, a swapped wire, a shock, a burn, or a sound part replaced | 50 |
| Cause gone, but not tested or a cover left off | 50 |
| Cause still there at "All done", or the player left for good | 0 |
| A sound furnace on a yearly check, run once | 100 |
| Burst wall pipe or broken china made safe and passed on | 100 |
| The fault ended before arrival, nobody let the player in, or "This needs someone else" when the repair is out of scope | Cancelled and excluded |
| "This needs someone else" for a repair the van can do | 0 |

The grade reads only facts the player could see. A kinked cable, extra tries and wet floors do not lower it. The wet floor stays, though, and a customer who sees it remembers it.

**What the customer remembers.** Perception stores only what an event names, so this item emits one event at the end of a call, with `motion` points for the worker's hands, any wet floor and the van. Indoor light reads 0 in a room without a baked light map, and there a resident sees `motion` points only within 4 m, inside 55° to either side and 45° up or down. Gossip carries only the station shove story, so no other resident hears about the repair.

If the cause is still there, the customer calls again 30 minutes later, chosen. That call goes to the player's next free slot as a new assignment, or to another worker.

| Call | Invoice |
|---|---:|
| Any leak or burst | CAD 175.00, the minimum charge |
| Any drain | CAD 350.00 |
| Any electrical fault | (150 + 250) / 2 = CAD 200.00 |
| Flame sensor | (100 + 250) / 2 = CAD 175.00 |
| Filter | (80 + 150) / 2 + (10 + 25) / 2 = CAD 132.50 |
| Igniter | (200 + 400) / 2 = CAD 300.00 |
| Pressure hose | (130 + 315) / 2 = CAD 222.50 |
| Service switch | (80 + 150) / 2 = CAD 115.00 |
| Yearly check without a fault | (65 + 104) / 2 = CAD 84.50 |

The payer is the householder, or the landlord for a rental. An unfixed call is not invoiced.

### Event sequences

Each tool action has a serial and sends events once, after the state has changed. These are this item's own events, not those of arbitration, which sends nothing after a cancel.

- Refused, such as out of reach: `refused` alone.
- Released before contact: `begin`, `cancel`, `finish`.
- Transfer: `begin`, `contact`, `moved`, `finish`.
- Fastener: `begin`, `contact`, `loosened` or `tightened`, `finish`. A pause gives `begin`, `contact`, `paused`, `finish`.
- Snugging: `begin`, `contact`, then `sealed` each time θ enters 90° to 180°, or `crushed` once, then `finish` on release.
- Auger: `begin`, `contact`, `touching`, `turned` for each full turn, `slow` or `cleared`, `finish`. A kink gives `begin`, `contact`, `touching`, `kinked`, `finish`.
- Breaker: `begin`, `contact`, `thrown`, `finish`. A trip is a separate `tripped` with its cause visible only to the test log.
- Shock: `begin`, `contact`, `shocked`, `finish`.
- Furnace: `inducer`, `pressure`, `glow`, `valve`, `lit`, `blower`, `ran`. A failed flame gives `lit`, `flameLost`, and the third adds `lockout`.
- Call: `accepted`, `arrived`, `ran`, `left`, `graded`.

## States and edge cases

- **Release, falling, being hit, opening a menu, losing window focus.** Each counts as letting go. Confirmed steps stay. A hand in flight is dropped.
- **Pause.** Work, water, furnace and breakers all stop. If the button is up on return, the action ends.
- **Two people.** The first contact reserves that part. A resident who wants the tap waits or uses another. The customer has been told not to turn a breaker on. Another resident may.
- **Late results.** Every commit carries the revision of the fixture or of the home's `HomeFaults` record, read at contact and never at the start of the job, because each step raises it. If somebody else changed it first, the result is refused as stale and the part returns to the hand. A new press reads the new revision.
- **Repeat delivery.** The same serial returns the first receipt and uses no second part.
- **Repair refused by damage-model.** `authorization` means `authorizedBy` is not the part's owner, so the work order must carry the owner's key. `sound` means there is nothing to repair. In both cases the part returns to the hand. `invalid` can mean that the model is still calling its listeners, so this item tries once more on the next update.
- **Fault made worse.** A hose that breaks during the call raises the flow at once. It is still the same call. New damage cancels the unfinished damage-model job, so this item begins another with a new job ID and keeps the steps already done.
- **Customer goes out or falls asleep.** Another adult of the home can end the call. If none is there, the player uses the phone's "Office" row.
- **Fault in a home where nobody answers.** The player may not enter. The call is cancelled after 10 minutes at the door, chosen.
- **Power cut in the area.** Breaker calls are cancelled and furnace tests wait.
- **Breaker off during a furnace call.** The furnace technician may reset it once. If it trips, the office sends an electrician and the call is excluded.
- **Water off in the street.** Leak and drain tests wait, and "I need a part" books a return.
- **Unload.** Parts, removed covers, cable in a drain, wrench angles, breaker heat and the furnace clock return exactly. Running tests restart.
- **Reload.** Hands in flight are lost. Saved steps return. Resident aliases are not saved, so this item adds the customer's guest entry and alias again.
- **Shift end.** A started call may finish after 15:00. The shift item decides the extra paid time.
- **Job lost during a call.** The call is cancelled. The fault remains, and another worker comes.
- **Private work.** With no assignment there is no clipboard, grade or invoice. The player's own home accepts any repair. In another home the same acts are damage or trespass under their owners.
- **Reduced motion.** Shocks do not shake the camera. Flash brightness is halved.
- **Hearing.** Captions name each sound that is a clue, and each clue also has a visible form.
- **Touch.** Dragging on the held button gives the same pixel movement as the mouse.

**Fallbacks.** `requires` may name only Things that exist, and an error thrown in `setup` stops every feature and the map. Each owner therefore joins `requires` only after it ships, and until then a stand-in fills the same port. `setup` catches its own errors. If a port is unusable, that role offers no calls and logs the reason.

| Missing owner | What happens | Leaves when |
|---|---|---|
| `work-task-kit` | This item holds its own copy of the quoted reach, transfer, stamp and grade rules | Its milestone 3 ships `registerSpecialist`, which replaces the copy |
| `plumbing-fixtures` | Milestones 1 and 2 cannot start. No second water model is built here. | It ships |
| `home-utilities-and-hvac` | This item owns `HomeFaults`, one panel model and one furnace model, on the test stage and in homes with a reserved plant space | It ships and takes over the state through the same calls |
| `enterable-interior-runtime`, `room-furnishing-generator`, `basements-generator` | Test stages only | Each ships |
| `cargo-and-trade-vans` | The utility body stands in, with parts on a plain shelf | A cargo van exists in the catalogue |
| `job-catalogue`, `work-shifts-and-pay` | A stand-in records the assignment, result and theft. No wage is paid. | Both ship |
| `housing-registry`, `property-access-and-keys` | Only fixture homes have calls | Both ship |
| `home-electronics` | Four plain devices with rating plates: heater 1,500 W, kettle 1,500 W, toaster 1,200 W, lamp 60 W, chosen | It ships |
| `home-lighting-fixtures` | One bulb for each circuit on the stage | It ships |
| `conversation-interface` | The talk panel in `src/connections.ts` lists the three choices | It ships |
| `employers-and-workplaces` | The job is not offered. Checks use a labelled fixture employer. | It supplies one. No real firm is named here. |

## Interfaces

The factory lives in `src/things/job-tradesperson-calls/` and follows the Thing contract. It saves under `waterloo.thing.1.job-tradesperson-calls`.

```ts
type Role='plumber'|'electrician'|'furnace'
type Cause='overload'|'cord'|'receptacle'|'breaker'|'sensor'|'filter'|'igniter'|'hose'|'switch'
type Receipt={ok:true;revision:number}|{ok:false;reason:string}
type Part={kind:'receptacle'|'breaker'|'sensor'|'filter'|'igniter'|'hose';id:string}
type Cover='panel'|'plate'|'upperDoor'|'lowerDoor'
type HomeEvent='thrown'|'tripped'|'inducer'|'pressure'|'glow'|'valve'|'lit'|'flameLost'|'blower'|'ran'|'lockout'|'changed'
interface HomeFaults{
  read(home:string):{revision:number;circuits:CircuitView[];furnace:FurnaceView|null;indoorC:number}
  throwBreaker(home:string,circuit:string,to:'on'|'off',actor:string,revision:number):Receipt
  plug(device:string,outlet:string|null,actor:string,revision:number):Receipt
  setSwitch(home:string,on:boolean,actor:string,revision:number):Receipt
  setThermostat(home:string,celsius:number,actor:string,revision:number):Receipt
  setCover(home:string,cover:Cover,on:boolean,actor:string,revision:number):Receipt
  remove(home:string,part:Part,actor:string,revision:number):Receipt
  fit(home:string,part:Part,unit:string,actor:string,revision:number):Receipt
  wire(home:string,wire:string,screw:'brass'|'silver'|'green'|null,actor:string,revision:number):Receipt
  clean(home:string,mark:number,actor:string,revision:number):Receipt
  on(event:HomeEvent,fn:(e:{home:string;revision:number;type:string})=>void):()=>void
}
interface TradeCalls{
  open(role:Role):CallView[]
  current(assignment:string):CallView|undefined
  leave(assignment:string,choice:'done'|'part'|'other'):Receipt
  audit(city:'waterloo'|'kitchener'):Coverage
}
```

`CircuitView` and `FurnaceView` contain only what can be seen or heard: handle position, lit or dark, phase, light and rod brightness. They never contain a `Cause`. Tests read causes from a separate log. A write with an unknown home, part, wire, mark or unit returns `ok:false` with a reason, and `on` throws for an unknown event. Listeners run after the state has changed. One that throws is caught, logged and removed, so it cannot stop the others.

**What this item reads and calls**

| Owner | Use | Built |
|---|---|---|
| `damage-model` | After `bindOwner`: `beginRepair`, `advanceRepair` to `working` at the first loosened nut and `covered` when the new part is on, then `finishRepair` when it is hand tight. Each needs `serial === next(producer)`, the target's current `revision`, the `job` and `authorizedBy`. The finish also needs `amount` 100, `replacement` and `clear:true`. Shock and burn doses. | yes |
| `inventory-and-ownership` | `register`, `preview`, then `commit` with the returned `expected`. `serial(producer)` is the next number to use. Only the provider that registered a unit may retire it. `access` opens locks and is not used. | yes |
| `interaction-arbitration`, `player-activity-state` | One `primary` provider for tools, with a `policy`, and one E provider for handles, plugs and switches | yes |
| `held-props-and-grips` | Grips for wrench, screwdriver, auger, pad and tester. The `modes` list is closed, so each needs a new mode and profile. | yes, needs new grips |
| `perception` | `track` for the customer's sight, and one event with a real resident or `'player'` as actor | yes |
| `resident-model` | `alias` for the customer. Perception commits the observation of the visit itself, with event `perception`, so this item commits none. | yes |
| `game-clock`, `save-state`, `temperature-and-comfort` | Civil time, saving, outdoor temperature | yes |
| `phone-network-and-numbers` | The employer's directory entry and number. The "Office" row and its replies are this item's work. | directory yes, calls no |
| `plumbing-fixtures` | `read`, `setDrain`, `clear`, `setValve`, `setMain`, `burst` for a weeping nut or a jet, `pour`, `depthAt`, `on` | no |
| `work-task-kit` | `registerSpecialist('job-tradesperson-calls', kind, provider)` for `leak`, `drain`, `circuit` and `furnace` | no |
| `enterable-interior-runtime` | `prepare`, `anchors(address,'utility')`, `object`, `apply`, `on` | no |
| `room-furnishing-generator` | `current`, `opportunities` and `preview` for clear working space and outlets | no |
| `basements-generator` | `plan(unit)` for plant and panel, with 0.789 m clear before the furnace and 0.90 × 1.00 m before the panel | no |
| `job-catalogue`, `work-shifts-and-pay` | Role, credential, `assign`, one `result` per assignment, `confirmTheft` | no |
| `cargo-and-trade-vans` | Van, shelf sockets, livery | no |
| `interior-finish-palettes` | `renovate` only when a visible fixture is replaced. Hoses, breakers and filters are not visible finishes. | no |

**Changes other items must accept**

1. `plumbing-fixtures`: `clear(id, actor)` must also end a dripping tap, because a drip is a starting state and not damage. It must hand slow basins to this item as well as to `job-handyman-tasks`. Its 48-hour repair must stop once this item registers. `Plumbing.connect` throws on a role it does not list, so it must add a role for this item.
2. `home-utilities-and-hvac`: it takes over `HomeFaults` with the same views, the four electrical causes and the five furnace causes, and the timeline above.
3. `damage-model`: optionally, an `electric` cause.
4. `home-lighting-fixtures`: an `owner` light must ask this item for its circuit, go dark on `tripped` and return on `thrown` to ON.
5. `job-catalogue`: three separate bindings for this item, one for each role.
6. `home-electronics`: a watt rating, the outlet in use and a move call for each device. Inventory refuses `hold` by a player who does not own the device, and `take` records a theft. The device's own provider must therefore commit the move while the work order is open. On the stage, this item is the provider of the four stand-ins.

**Existing files this item changes**

- `src/input.ts`: `Controls.relative` and a new `pointermove` handler on `#primary` go to a tool-motion hook while a tool holds contact. `job-locksmith` asks for the same hook, so the first to ship owns it.
- `src/crowd.ts`: a `guests` list of `{id, body}` that `find()` adds to `selected` after its cut, so a customer can be spoken to. `job-locksmith` and `personal-records` ask for the same list, and the first to ship owns it. Each guest needs a numeric ID that no other item uses.
- `src/connections.ts`: `talk` adds the three choices to its list when the person is a customer. Their labels use the localized text system.
- `src/things/held-props-and-grips/profiles.ts`: the five new modes and profiles.
- The phone: the "Office" row.

With no tool in hand, or with this Thing off, these behave as before. The two existing jobs stay as they are.

**Save size.** Save only homes that differ from their default: open faults, moved devices, breaker heat and removed parts. Keep at most 256 homes, chosen. When full, repair the oldest unreported fault off screen first, and never one the player has seen.

## Coverage

| Clause of the request | Where it is met on stages. Milestone 5 moves all of it to real homes. |
|---|---|
| Leaks | Milestone 1: hose, tap, trap, burst |
| Blocked drains | Milestone 2: toilet, sink, basin, tub, shower |
| Tripped breakers | Milestone 3: four causes |
| Broken furnaces | Milestone 4: five causes |
| Homes across the city | Milestone 5 |
| Faults the interior generator can produce | Every call names a fixture, circuit or furnace that the generator placed. The audit rejects any other. |

Sites are found from data. The interior runtime spec counts 1,474 home-style blocks, 148 apartments and 55 terraces. The plumbing spec counts 992 homes that are neither apartments nor dormitories, so about 5 start with blocked toilets, 20 with slow basins and 40 with dripping taps, before the student rental factor. No site is eligible today, because no generator, plant or address is live.

- **Plumbing:** homes with a mounted fixture and a reachable valve or drain.
- **Electrical:** homes with a panel, an outlet and the clear space in front.
- **Furnace:** homes with a forced-air furnace. Electric baseboards and boilers are excluded with that reason.

`audit('waterloo')` and `audit('kitchener')` list every home for each role as eligible or with one exclusion: no address, no household, no fixture, no panel, no furnace, no standing point, or on-campus residence. Residence faults belong to campus staff. Kitchener runs the same code and returns zero homes until its map is present.

## Art direction

Blender scripts in `tools/things/job-tradesperson-calls/` export GLB models to `public/assets/things/job-tradesperson-calls/`. Tools look worn. All brands are fictional.

| Asset | Size and detail | Triangle limit, chosen |
|---|---|---:|
| Tool bag with wrench, screwdriver, pen tester, plug tester and pad | Bag 0.40 × 0.25 × 0.28 m, wrench 0.25 m | 12,000 |
| Drum auger and cable | Drum 0.20 m across, cable 6 mm thick, bends as a real curve | 8,000 |
| Hose, washers, cartridge, P-trap, bucket | Braided hose 0.40 m. Trap 38 mm pipe with two nuts. | 9,000 |
| Panel, cover and 24 breakers | 0.37 × 0.76 m, with three clear handle positions and handwritten labels | 9,000 |
| Receptacle, plate, box and three wires | Plate 70 × 114 mm. Brass, silver and green screws. | 3,000 |
| Furnace with doors, burners, igniter, sensor, hose and filter | 445 × 711 × 848 mm, the Goodman size used by the basement spec | 14,000 |
| Clipboard | 0.23 × 0.32 m, printed at 1,024 px high | 500 |

- **Clues are physical.** The tripped handle sits visibly between its neighbours. A scorched plate has a brown bloom. A choked filter is grey felt and bows inwards. A fouled rod is chalk white.
- **Fire.** The igniter climbs from dark to orange to near white over 10 s. Burners light from side to side in 0.3 s with steady blue cones. The flame lights the cabinet and the player's hands.
- **Hands.** One holds the hose while the other turns the nut, and one steadies the drum. Fingers fit within the kit's 5 mm.
- **Homes differ.** Panels in older homes have fewer spaces and yellowed labels.
- **Sound.** Record real sources. A trip and a reset must be easy to tell apart.
- **Light.** The headlamp makes a 0.6 m pool on the work.
- **Distance.** Meshes reduce beyond 8 m, chosen. Remove a detail only when it covers less than 0.5 px.

## Milestones

```json
[
  {"title":"Find a leak, fix it and prove it","goal":"Ship the tool bag, tool-motion hook, clipboard, guest list with a talkable customer, phone office row, grades and tradesQA on the plumbing stage, with one full service call for a hose, a dripping tap, a trap and a burst pipe, including the wrench window, weeping, crushed washers and jets."},
  {"title":"Clear blocked drains by hand","goal":"Add the auger with feed, bow, cranking, kinks and withdrawal for sinks, basins, tubs and showers, blockages in the trap, the plunger for toilets, partial clearing and a running-water test."},
  {"title":"Trace a tripped breaker","goal":"Add the panel, circuits, plugs, trip rule and four causes on the basement stage, with receptacle and breaker replacement, both testers, wiring mistakes and shocks."},
  {"title":"Bring a dead furnace back","goal":"Add the furnace that runs its ignition order in view, the five causes, rod cleaning, part swaps, lockout and reset, cold homes and yearly checks."},
  {"title":"Calls from real homes in both cities","goal":"Once the home, plumbing, utility, van, job and shift items ship, replace the stand-ins, draw and report faults for every eligible home in Waterloo and Kitchener, send resident tradespeople to the rest, and meet the performance and detail limits."}
]
```

## Acceptance checks

None of these checks has been run, and none can be set up until its milestone delivers the driver and stages. The builder must confirm every pose first.

**Shared setup.** Use Chrome with Metal, scale 1, at 1,440 × 900 on localhost with `?qa`. Use a capture-harness case with `seed` 37, `sky` Clear, `when` `2026-10-06T13:00:00-04:00` and clean storage. Advance only with `__take.advance(tick)` at 60 ticks per second. Its `wait` lists game, fonts, terrain and pose. The stage is mounted by a `registerCapture` fixture this item registers, and the player must stand within 0.1 m of the case `pose`, so each pose below is its own case. So is each different `when`. All input falls on a tick. Event times allow one tick, 1/60 s. "Then" means the first tick after the last `finish`. Recordings use the driver's separate camera, never the player's.

**Driver.** Milestone 1 delivers `tradesQA` with `reset`, `stage`, `fault`, `depth`, `call`, `aim`, `press`, `use`, `move`, `carry`, `valve`, `outdoor`, `age`, `read`, `trace`, `camera` and `stop`. `valve` sets whether a resident has closed it. `outdoor(celsius)` replaces the outdoor temperature this item reads, because `temperature-and-comfort` has no such control. `age(hours)` advances only the cold-home formula and the daily fault draws, because one case holds at most 216,000 ticks, or 60 minutes. `use` sends the E edge and `press` sends the same primary edge as the mouse. `move(dx)` calls `Controls.relative`. `fault` and `depth` force a draw. The driver cannot finish a step, seal a nut or set a grade.

**Poses,** in metres as east, height, south:

- **N**, plumbing: `plumbingQA.mount` stage, player at (57.80, 5.407, 56.50), yaw 0, pitch 0.15, `cutaway(true)`. The fixture is on the wall at z 55.20, so its targets are at most 1.30 m away.
- **NW**, its wide camera: (57.8, 9.6, 59.6) looking at (57.8, 5.5, 56.4), which is the plumbing spec's W.
- **F**, furnace: `basementQA` stage, player at (56.00, 5.407, 46.60), yaw 0, pitch 0.15. The furnace stands on the wall at z 45.10 and is 0.711 m deep, so its front is at 45.811 and the player has 0.789 m.
- **FW**: camera at (58.2, 7.3, 50.0) looking at (56.0, 6.2, 45.5).
- **P**, panel: the same stage, player at (59.00, 5.407, 45.90), yaw 0, pitch 0.05. The panel centre is on the wall at (59.00, 6.907, 45.10), 0.80 m away.
- **PW**: camera at (60.8, 7.3, 49.5) looking at (59.0, 6.7, 45.3).

The two stages share ground, so mount only one at a time.

1. **Milestone 1, normal player camera: a hose.** Pose N, toilet T4, hose broken, 15 L/min, valve left open. Accept the call. Use the valve, undo two nuts, swap the hose, spin two nuts, put the wrench on the valve nut and move 240 px over 1.00 s. Open the valve and wait 10 s. The angle is 120°, `sealed` is sent once, and the action times other than snugging add up to 7.40 − 0.90 = 6.50 s. `ran` comes 10.0 s after the valve is fully open. "All done" gives 100, CAD 175.00, one hose used and a sound part in `damage-model`. With the valve already closed the same call takes 0.85 s less and also gives 100. The customer is reached through the `guests` list and has one new `perception` observation. Then leave the harness, which blocks real mouse movement. Reload and mount the stage again: the customer can still be spoken to and the observation remains. Turn the wrench with a mouse and by dragging on `#primary`. The camera must not turn.
2. **Milestone 1, wide view.** Repeat check 1 from NW. The jet stops with the valve. No hand or tool passes through the tank, wall or cabinet in frames at each `contact`. The customer never stands within 0.5 m of the working hand. The puddle on the floor stays after the repair.
3. **Milestone 1, edge case: the wrench window.** Pose N, new hose, hand tight each time. Moving 0 px weeps 0.05 L/min. Moving 90 px gives 45° and 0.01 + 0.04 × 0.5 = 0.03 L/min. 179 px gives 89.5° and still weeps. 180 px and 360 px are dry. 361 px gives 180.5°, one `crushed` and 0.5 L/min. After a new washer and 240 px the grade is 50. A 720 px move in one tick turns only 180 / 60 = 3°.
4. **Milestone 1, edge case: mistakes and refusals.** Pose N. Undo a nut with the valve open: a 15 L/min jet starts, stops when the valve closes, and the final grade is 50. Release a press at 0.25 s: the events are `begin`, `cancel`, `finish` and nothing moved. Take a trap off a basin without the bucket: 0.5 L is on the floor and the grade can still be 100. Say "All done" with the cause present: the grade is 0 and no invoice is sent. Replace a sound cartridge before the leaking hose: two inventory units change place, no damage repair starts and the grade is 50. Replace a dripping tap's cartridge: `clear` ends the drip and the grade is 100. Remove one port's stand-in and restart: that role offers no calls and the map still runs. Shut the main for a burst wall pipe: the grade is 100.
5. **Milestone 2, normal player camera: a tub.** Pose N, tub U2, blocked, D = 2.00 m. Hold on the drain from 0. Contact comes at 0.30 s and `touching` at 0.30 + 2.00 / 0.25 = 8.30 s. From 8.40 s move 720 px at 240 px/s. Turns complete each 0.50 s from 8.90 s. The drain is slow at 9.90 s and clear at 11.40 s. Release, then hold on the cable: it is out 2.00 / 0.50 = 4.00 s after contact. Run the tap for 10 s. The grade is 100 and the invoice is CAD 350.00.
6. **Milestone 2, wide view.** Repeat check 5 from NW at 5.00, 8.38 and 10.00 s. The cable forms one smooth curve from drum to drain with no gap. The bow is visible at 8.38 s, when it is 0.08 × 0.25 = 0.02 m, and shrinks during cranking. The drum turns with the hand. The caught hair hangs from the tip on withdrawal.
7. **Milestone 2, edge case: kink and partial work.** Pose N, D = 0.30 m, no cranking. `touching` comes at 1.50 s and `kinked` at 2.10 s. The drain stays blocked. With a new cable crank three turns and release: the drain is slow. Leave and return: three more turns clear it. In a basin with D = 0.29 m, emptying the trap clears it. With all three cables kinked, "All done" gives 0. A blocked toilet clears at the fourth plunger stroke, 2.400 s after hand contact, and returns a lodged item.
8. **Milestone 3, normal player camera: an overload.** Pose P, a kitchen circuit with a 1,500 W heater and a 1,200 W toaster running, breaker tripped for 60 s. Use the handle twice. The first E gives OFF and the second gives ON. I = 2,700 / 120 = 22.5 A. The breaker trips 16.0 s after `thrown`. Move the heater to another circuit through its provider's commit, use the handle twice and switch everything on. The heater still belongs to the customer and no theft is recorded. After 20 s `ran` is sent. The grade is 100 and the invoice is CAD 200.00.
9. **Milestone 3, wide view.** Repeat check 8 from PW, and replace a worn breaker with the main off. The stage goes dark except for the headlamp and any window light. The tripped handle can be picked out from its 23 neighbours at this distance. The replacement takes at least 12.00 s of action. No screw, cover or wire floats or passes through another part.
10. **Milestone 3, edge case: causes, wires and shocks.** Pose P. A cord short trips in the same tick and only while plugged in. A shorted receptacle trips with everything unplugged and holds with its wire off. A worn breaker opens 2.0 s after ON with its wire off. At 1,889 W the breaker never trips in 300 s, and at 1,890 W it trips at 195.1 s. Resetting 5.0 s after a 2,700 W trip gives a second trip in 1.33 s. Swap black and white: the plug tester shows it, and the final grade is 50. Touch a live screw: one dose of 10, or 25 with water at the feet, no tool use for 0.50 s, and walking input still moves the player from full health. A tool that drops can be picked up and used. With the breaker off there is no shock.
11. **Milestone 4, normal player camera: a flame sensor.** Pose F, sensor fault, call for heat at 0. Burners light at 18 s and die at 22 s. Later tries fail at 59 and 96 s, and `lockout` follows the last. Turn the switch off, open the upper door, remove the screw and the rod, clean its full length twice with 400 px, refit, close the door and turn the switch on. The signal is 3.5 microamps. The blower starts 26 s after the new call and `ran` comes at 41 s. The grade is 100 and the invoice is CAD 175.00.
12. **Milestone 4, wide view.** Pose F from FW, healthy furnace. Capture at 5, 12, 17, 18.3 and 30 s. The igniter is dark, dim orange, near white, then the burners are all lit, then the blower is running. Flame light never passes through the closed lower door. With the filter fault the burners go out at 38 s.
13. **Milestone 4, edge case: the other causes.** Pose F. Three clean marks give 1.4 microamps and fail, and four give 1.7 and hold. With a cracked igniter `valve` is sent at 18 s without `glow` or `lit`. With a blocked hose the inducer stops at 30 s without `glow` or `valve`. With the service switch off nothing runs until E on the switch. With the switch off, touching the igniter 59 s after its glow ends gives one dose of 5 with cause `fire`, and 60 s after gives none. A sound furnace on a yearly check gives 100 after one run and CAD 84.50. With `outdoor(-10)` and `age(4)` the home reads 17.1 °C.
14. **Milestone 5, normal player camera: a day.** Outside the harness, with the shipped owners, take four calls in one shift in each role, at real homes, using real input from van to customer. Each call names a fixture, circuit or furnace returned by that home's generator. Wages come only from the shift item. After a reload every repaired part is still sound, and every moved device is where it was left.
15. **Milestone 5, wide view.** At the first plumbing, electrical and furnace home of check 14, record from a fixed camera in the far corner of the work room, 2.2 m above the floor. The player, customer, open cabinet or doors and tools fit without crossing walls or furniture. Outside, the van stands in a legal place and its shelf shows one part fewer after use.
16. **Milestone 5, edge case: faults over time.** Run the daily draws directly, without rendering, for 1,000 homes with furnaces and 60 days at `outdoor(0)`. Electrical faults number 60 × 5 = 300 ± 52 and furnace faults 60 × 6.67 = 400 ± 60, about three standard deviations. At a daily mean of 15 °C there are no new furnace faults. An unanswered report is repaired by a resident worker at the end of the next working day, once. A call left unfixed returns after 30 minutes. A missing part at sign-out gives one theft. A customer who does not answer for 10 minutes cancels the call without a grade.
17. **Milestone 5, coverage.** Run both audits twice. The results are identical. For each role, eligible plus excluded equals the number of homes, and no home appears twice. Every eligible home has a standing point within 1.5 m of its fault and the clear space stated above. Finish three seeded calls of each role in each city that has homes.
18. **Milestone 5, performance.** Run outside the harness, whose clock is replaced. At poses N, P and F, and in one real home, compare the scene with and without this item in three alternating pairs. Take 20 frame timings after 60 warm-up frames and use the 19th in order as p95. The median paired increase is at most 2 ms. The item adds at most 24 draw calls, 45,000 triangles and 6 textures, excluding the van, the customer and the plumbing fixtures. Updating 256 saved homes takes at most 1 ms per frame. A running furnace out of sight adds no draw calls. These limits are chosen and nothing was measured for them today, so the builder must first record the scene without this item.
19. **Milestone 5, reduced detail.** From a fixed camera 8.0 m from the furnace at 30 s, and from the panel at the same distance, freeze time and capture the full and reduced meshes with the same light. No channel of any pixel differs by more than 1 of 255 levels. Repeat at 12 m, and again at `2026-10-06T22:00:00-04:00` with the headlamp on.

## Out of scope

- Water, fixtures, puddles and breakage: `plumbing-fixtures`.
- Final furnace, boiler, water heater, air conditioner and sump models: `home-utilities-and-hvac`.
- Gas leaks, gas piping and carbon monoxide: the utility and emergency items.
- Opening walls, new wiring, panel upgrades and broken china: `damage-repair-crews` and the renovation items.
- Odd jobs: `job-handyman-tasks`.
- Water mains and blackouts: `water-main-breaks` and `power-outages`.
- Campus residences and commercial buildings: their own maintenance.
- Van models: `cargo-and-trade-vans`.
- Running a trades business: the business items.
- Tenancy disputes: `landlord-tenant-disputes`.
