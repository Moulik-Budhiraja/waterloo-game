# Locksmith

## Summary

The player works the trades day shift for a locksmith employer and drives a van to house, rented-room and car lockouts, rental rekeys and deadbolt installations. The core action is picking a pin-tumbler cylinder: hold tension, find the pin that binds, and lift it slowly until it clicks. By milestone 4 all five call types run from real homes, rooms, vehicles and tenancies in both cities. The same picking works outside a shift, so a good locksmith is also a capable burglar. Some callers have no right to the door. Papers and phone calls show this, and nothing labels the caller.

## References

The basis is feel. No footage was timed for this spec. Counts marked "kit" were recorded from footage by the `work-task-kit` spec and are quoted from it. Every other timing is chosen, and the builder compares it with the playable references. Web pages were checked on 23 December 2026.

| Source and date | What it shows | What to take |
|---|---|---|
| Skyrim, 2011. [UESP Lockpicking](https://en.uesp.net/wiki/Skyrim:Lockpicking), undated wiki, search summary | The sweet spot grows by 1 + 0.6 × skill/100. Picks break sooner on harder locks. | Skill widens the target by at most 60%. It never removes the action. |
| [Oblivion lockpicking and progression](https://unmappedworlds.com/posts/oblivion-lockpicking-and-progression-systems/), 2 June 2025 | Higher skill removes tumblers until nothing is left to do. | Keep all five pins at every skill level. |
| [Thief Simulator guide](https://gameplay.tips/guides/3441-thief-simulator.html), 28 November 2018 | Pins are tapped one at a time, and more than three mis-clicks break the pick. | The fourth overset breaks a pick. |
| [Museum of Mechanics: Lockpicking](https://dimbulbgames.itch.io/museum-of-mechanics-lockpicking), last devlog 20 July 2021 | Playable lockpicking designs, side by side. | Play this before tuning milestone 1. |
| `design/specs/work-task-kit.md`, finished spec | Kit counts: PlateUp! transfers in one frame. Supermarket Simulator reaches in 18 frames at 59.94 fps. Papers, Please stamps in 2 + 2 frames at 30 fps. PowerWash Simulator has no recovery. | Reach 0.300 s, withdrawal 0.100 s, instant transfer at contact, held continuous work. |
| [Schlage rekeying guide](https://clksupplies.com/pages/schlage-rekeying-guide), undated | Remove the cylinder, turn the key, push the plug out with a follower, swap the bottom pins, refit and test. | The order of rekey steps and the numbered pin tray, depths 0 to 9. |
| [Pin spacing thread](https://www.lockpicking101.com/viewtopic.php?t=60892), 6 May 2015, with a search summary for depth | Spacing 0.156 in. Depth step 0.015 in. | Spacing 3.96 mm and depth step 0.381 mm. |
| [Schlage B60 instructions P515-788](https://www.schlage.com/content/dam/sch-us/documents/pdf/installation-manuals/P515-788.pdf), undated, read through a search summary | Bore 54 mm, cross bore 25 mm, backset 60 or 70 mm, door 35 to 44 mm, strike hole at least 32 mm deep, 76 mm strike screws. Drill from both sides. | The deadbolt dimensions and the reason for drilling from both sides. |
| [Air wedge and long reach](https://carunlockkit.com/blog/how-to-use-air-wedge-long-reach/), 26 July 2026 | Wedge a door corner, inflate slowly to about a finger width, reach in with a sleeved rod, deflate. Over-inflation stresses the frame. Not for frameless glass. | The car action and its lasting damage. |
| [Kitchener-Waterloo locksmith prices](https://masterkeylocksmithontario.com/blog/locksmith-cost-kitchener-waterloo-2026/), 2026 | House lockout CAD 75 to 120, car 65 to 100, rekey 20 to 50 per lock, deadbolt with hardware 80 to 200, after-hours addition 30 to 75. | Customer invoices at the midpoints. |
| [EA Locksmith prices](https://www.ealocksmith.ca/how-much-locksmith-costs-in-2026.html), 2026 | The shop asks for "proof of ownership or authorization" such as a licence matching the address, registration or a lease. | The authority check happens before the door is opened. |
| [Residential Tenancies Act, section 24](https://ontariolandlordhelp.ca/rta/s-24), an unofficial copy | A landlord may not change the locks during a tenancy without giving the tenant replacement keys. | A landlord can be a customer with no right to the work. |
| [Criminal Code section 351](https://laws-lois.justice.gc.ca/eng/acts/c-46/section-351-20080529.html) and [section 353](https://laws-lois.justice.gc.ca/eng/acts/C-46/section-353.html), search summaries | Break-in tools need a lawful excuse. Automobile master keys need a licence. | The van carries no master keys. Off-duty picks can interest police. |
| [Waterloo Campus Housing contract 2025-26](https://uwaterloo.ca/campus-housing/sites/default/files/uploads/documents/2025-21.pdf), search summary | The residence Front Desk handles residence lockouts. | Student rooms on this job are off-campus rented rooms. |

## Player experience

On Tuesday the player signs in, takes the van key and reads the first work order on the clipboard: a house lockout, with a name, address and time. A woman waits on the porch with groceries. Asked who she is, she holds out her licence. The address matches the order, but a licence does not show who lives there now, so the player phones the owner on file. The phone rings in her bag.

The player takes out the pick set, aims at the cylinder and holds the left mouse button. The wrench goes in and the view leans over the shoulder. Moving the mouse sideways walks the pick along the pins. Four spring back lightly. The third resists and the pick bends. The player eases the mouse upward, the bend stops growing, and the pin clicks. Hurrying the next one pushes it too far, with a dull thud, and the player begins again. The second try turns the plug.

The next call is a student who wants "his" room opened in a shared house. His lease is real and current, but it says Room 2 and the door says Room 4. He offers CAD 100 in cash. If the player opens it, that evening the tenant of Room 4 finds a laptop missing, and a neighbour remembers the van.

Later there is a car with the keys on the seat. The player pumps an air wedge until the door corner stands a finger width open, slides a rod in and pulls the inside handle. After lunch a landlord hands over an empty flat. The player sets five new pins to match the new key and tries both keys: the old one stops and the new one turns. Wednesday starts with a deadbolt, drilled from both sides so the door face does not split.

At the end of the week the picks come home in the player's jacket.

## Behaviour and numbers

### What exists on 24 December 2026

- **Real doors.** House and lobby doors are flat façades with no lock or room behind them. E rattles the handle and shows "Locked". Nothing opens them.
- **Fixture doors.** `exterior-door-family` is built, but only its test fixture calls `bind`. Every stock entry door has a lever without a keyway and a deadbolt whose outside cylinder is 1.14 m above the sill. One `locked` flag covers both. No pins, cylinder state, bore or lock version is saved. E on the cylinder offers "Turn lock" to anyone `authorize` admits, but from 25 standing points tried the hand was blocked and the lock never turned.
- **Cars.** A parked car has one mesh and no door lock. E opens a panel with "Get keys · $12" and "Steal car". This item leaves that flow alone.
- **Input.** Mouse movement only turns the camera, through `Controls.relative` in `src/input.ts`, even while a button is held.
- **People.** E can talk only to a resident in `crowd.selected`, within 2.95 m. A body made by an activity is not in that list.
- **Services.** Every owner in the fallback table below is unbuilt. The work kit, access, property, job, shift, housing, employer and vehicle framework items have specs but no code. The rest have no spec.

Milestones 1 to 3 therefore use labelled stand-ins for the unbuilt owners, in this item's `qa.ts` only. Normal dispatch stays off until the real owners ship. Private picking works on any leaf bound in normal play.

### General rules

- Time is in active seconds, without pauses. `PinWork` divides each game step into parts of at most 1/120 s. An action completes on the first part at or after its stated time.
- Left mouse uses the tool in hand on the part under the aim point. E talks to people and opens doors. Touch holds the `#primary` button. Dragging on it does nothing today, so milestone 1 sends that movement to the tool pixel for pixel.
- A press during a reach or withdrawal does nothing and is not stored.
- Lock reach is 1.20 m horizontal, 0.30 m of support height difference and facing within 90°, from `building-access-and-locks`. At 1.201 m or 0.301 m no tool action starts.
- Tool reach is 0.300 s and withdrawal 0.100 s, from the kit, unless stated otherwise.
- E takes a tool from the van's rack or the belt bag. It becomes the `hands` entry in `player-activity-state`, because the left-mouse slot accepts an offer only for that item.

### Work orders and shift

The role follows the trades crew row in the `job-catalogue` spec: Monday to Friday, 07:00 to 15:00, with a 30-minute unpaid break at 11:00. The paid day is 7.5 h. At CAD 32.92 per hour, the regional median for NOC 72999 in `tools/world/findings/spec-job-catalogue/regional.csv`, gross pay is 7.5 × 32.92 = CAD 246.90. `work-shifts-and-pay` will pay it every two weeks once built. This item never pays wages.

A day shift has four call slots at 07:30, 09:00, 10:30 and 13:00. A caller waits 45 minutes after the slot, and then the office gives the call to another locksmith. The slots and wait are chosen. An accepted call that the player never reached is graded 0, or excluded if another task or a closed road held the player.

| Call | Weight of 12, chosen | Customer invoice, midpoint of the published range |
|---|---:|---:|
| House lockout | 3 | (75 + 120) / 2 = CAD 97.50 |
| Student room lockout | 3 | CAD 97.50, same as a house |
| Car lockout | 3 | (65 + 100) / 2 = CAD 82.50 |
| Rekey after a tenancy | 2 | (20 + 50) / 2 = CAD 35.00 per lock |
| Deadbolt | 1 | (80 + 200) / 2 = CAD 140.00 |

An after-hours call is an extra booking through the shift item's `offer` and `accept`. It adds (30 + 75) / 2 = CAD 52.50 to the invoice. Invoices go to the employer. A call type with no eligible site gives its weight to the others in proportion. Employer ID, civil date and slot seed the draw.

### The authority check

The clipboard shows the order beside an exact copy of any text the player has been shown. It has three lines.

| Line | Filled by | Complete when |
|---|---|---|
| Person | Photo ID held out by the customer | The name on the ID matches the person on the right line, and the photo matches the face |
| Right | Lease, vehicle registration, or a call to the owner, landlord or a resident on file | It names that person, this exact unit, room or plate, and covers today |
| Work | The order | The right allows this work. An occupied unit cannot be rekeyed without replacement keys for every current tenant |

- Pressing E on the customer opens the talk panel in `src/connections.ts`. This item adds its choices: ask for ID, ask for proof, ask to phone someone, refuse, or agree to the work.
- Everyone the player talks to must be a real resident with a body in `crowd.selected`. Milestone 1 adds them through the `crowd.guests` list under Interfaces.
- A phone call is refused today unless the other party is a player contact or has an open callback. The office opens one with `callback(key, resident, 'player', true)` for each person on file and closes it afterwards. A closed key cannot be reused, so each key is the order, the resident and a call number. The phone service has no ring, speech or dialling screen, so this item supplies the ring, the choice and the answer text.
- A document is held at 0.35 m from the camera, chosen so its 3 mm text stays readable. It is copied to the clipboard after the kit's stamp, 2/30 s in and 2/30 s out.
- The clipboard never marks a mismatch or gives advice.
- A neighbour whose body is within 15 m, chosen, can be asked once the player walks within talking distance. Their answer comes from `recall` on that resident and is noted as hearsay. It cannot complete the right line, but it can contradict it.
- The office sends callers from on-campus residences to the Front Desk, not a locksmith.

### False customers

One slot in 12, chosen, may hold a false customer. That averages one every three shifts. The slot becomes false only when a real resident has a motive and no current right.

| Caller | What they show | Where the contradiction is |
|---|---|---|
| Former partner or former tenant | Photo ID with the old address and an old lease | The lease end date is past, and the resident on file says so by phone |
| Housemate after another room | A valid lease for the same house | The room number |
| Person at a car they do not own | Photo ID and a story | The registration names someone else, or none is produced |
| Landlord who wants a tenant out | Real title to the building | The unit has a current tenancy, which the tenant or the housing office confirms |

- A false call is created only if a validator finds a contradiction the player can reach before the door opens, in a document the caller will show or by a phone number on file.
- One genuine customer in four, chosen, carries photo ID but has left the lease or registration inside, and a phone call completes the right line. One in four callers of either kind, chosen, offers CAD 100 cash, so cash is not evidence.
- The cash is paid after the opening with `city.money.post`, using the order as its event so it cannot be paid twice. The player can refuse it.
- A refused false customer leaves, argues or tries another way, by their traits. The player can report them to the office, and to police when `police-response` exists.
- If a false customer gets in, their later actions belong to that resident and to the crime items. The property access spec queues discovery only for damage, and a picked door has none. When the rightful resident is next home, this item therefore writes one `fact` for them through `resident-model`, with key `visit/<order>`. The fact holds the keyway trace, and the van, employer and face only if that resident or a neighbour perceived them.
- `reputation-and-gossip` carries only the station shove today, so it does not spread the visit.

### Grades

| Outcome | Grade |
|---|---|
| All three lines complete and work finished without damage | 100 |
| Work finished after a repaired mistake, such as a wrong pin or a torn door face made good | 50 |
| Opened, rekeyed or drilled with any line blank or contradicted | 0 |
| Refused while a line is contradicted | 100 |
| Refused with a line still blank after asking for every source offered | Cancelled and excluded |
| Refused without asking for anything, or refused with all three lines complete | 0 |
| Every pick broken, or left before finishing | 0 |

The grade reads only the clipboard. If all three lines were complete and the customer was still false, the grade stays 100. Oversets do not lower a grade.

A child or animal locked in a hot car is an exception. The office tells the player to call emergency services. Until `emergency-calls-911` ships, no crew arrives. The player may open the car first and complete the right line afterwards without penalty.

### Picking a cylinder

The model has five pins, 3.96 mm apart. Each pin has a cut depth d from 0 to 9. The lift that brings it to the shear line is

L = 0.60 mm + (9 − d) × 0.381 mm.

That gives 0.600 mm at d = 9 and 4.029 mm at d = 0. The 0.60 mm minimum is chosen so that no pin is already set. Lift is limited to 0 to 5.00 mm, which is above the largest window end of 4.029 + 0.64 = 4.669 mm.

A pin sets inside a window from L up to, but not including, L + w, where w = w0 × (1 + 0.6 × s) and s is the skill level from 0 to 1.

| Cylinder | w0, chosen | w at s = 0.5 | w at s = 1 | Fastest steady lift that still sets, s = 0 to s = 1 |
|---|---:|---:|---:|---:|
| Rented-room knob | 0.40 mm | 0.52 mm | 0.64 mm | below 400 to 640 px/s |
| House cylinder | 0.30 mm | 0.39 mm | 0.48 mm | below 300 to 480 px/s |
| New deadbolt | 0.20 mm | 0.26 mm | 0.32 mm | below 200 to 320 px/s |

The last column is w / 0.10 s at 0.01 mm per pixel.

**Controls while the button is held**

- Sideways movement walks the tip. One pin is 40 CSS px, and the position runs from 0 to 160 px. The tip is on pin 1 + floor((position + 20) / 40). Crossing to another pin returns the lift to 0.
- Upward movement lifts and downward movement lowers, at 0.01 mm per CSS px. Browser `movementY` is negative upward, so the lift changes by −dy.
- Only one unset pin binds at a time. Lock ID and lock version seed the binding order, and also the cuts when no real key record gives them.
- A pin that is not binding springs freely. It cannot set or overset. A set pin ignores the pick.
- The binding pin bends the pick. Bend = 0.12 rad × clamp((lift − (L − 1.00 mm)) / 1.00 mm, 0, 1). The bend is 0 at 1.00 mm below L and 0.12 rad at L and above. A bend that stops growing means the tip has reached the window.
- If the tip stays in the window for 0.10 s, the pin sets. If the lift reaches L + w first, the pin oversets.

**One timeline**

| Moment | Rule |
|---|---|
| Press | Tools leave the hand's rest position. The hands stop about 0.10 m out from the door, at the tool handles, so they need their own reach targets instead of the blocked fingertip one. Contact and tension come at 0.30 s, the same as the building access turn. The camera eases over the shoulder for 0.25 s, chosen, so it is still before the player can lift. |
| Release before 0.30 s | Cancel. Tools withdraw in 0.10 s. Nothing touched the lock and there is no trace. |
| Hold | The pick follows the mouse. A new tool-motion hook in `Controls.relative` takes the movement, so the camera does not turn. |
| Pin sets | Click, wrench step of 0.04 rad, and a caption if captions are on. The next pin in the order binds at once. |
| Overset | Thud, and no further pin can set. The tension must be released. The pick keeps a visible 2° kink for each overset, chosen. |
| Release after contact | Set pins fall together. Tools withdraw in 0.18 s. The next press is a fresh attempt on the same lock. |
| Fifth pin sets | The plug turns by itself over 0.30 s. The retention commits at the end of that turn. Release during the turn drops the pins. |
| Recovery | 0.18 s, then movement and camera return. The player opens the door with E: 0.30 s of reach, then 0.48 s of swing. |
| Fourth overset on one pick | The pick snaps. The attempt ends and tools withdraw in 0.18 s. The next press draws the next pick. |

The kit has 5 picks and is refilled at sign-in, so the twentieth overset of a shift breaks the last pick. The shortest opening is 0.30 + 5 × 0.10 + 0.30 = 1.10 s, for contact, windows and turn, plus hand movement. Finding the order takes at most 5 + 4 + 3 + 2 + 1 = 15 probes.

**Event sequences**

- Refused, for example out of reach: `refused` alone.
- Cancelled before contact: `begin`, `cancel`, `finish`.
- Opened: `begin`, `contact`, `pinSet` five times, `turning`, `opened`, `finish`.
- Released with pins set: `begin`, `contact`, zero to four `pinSet`, `dropped`, `finish`.
- Overset: `begin`, `contact`, zero to four `pinSet`, `overset`, `dropped`, `finish`. `dropped` comes when the player releases.
- Broken pick: `begin`, `contact`, zero to four `pinSet`, `overset`, `pickBroken`, `dropped`, `finish`, all in the step of the fourth overset except `finish`.

**What can be seen.** The pick is a lever with its tip 20 mm inside the plug and its handle 100 mm outside, so the handle moves 5 times as far as the tip. In the lock view the camera is 0.45 m from the cylinder with a 55° vertical field of view. The existing `CloseView` in `src/close-view.ts` stops at 0.82 m and ends on any look input, so milestone 1 adds a separate lock view to `src/camera.ts`. It sits 40° above the cylinder and 40° to the hinge side, the clearest of six positions tried on the fixture door. At 60° to the jamb side the frame hides the cylinder. The cylinder stays at the aim point, because a press is cancelled when its target changes. A wall in the way brings back the chase camera. At 720 px high that gives 720 / (2 × 0.45 × tan 27.5°) = 1,537 px per metre. A full 4.029 mm lift moves the handle 20.1 mm, or 31 px. A full bend moves it 0.12 × 100 = 12 mm, or 18 px. Each wrench step moves the end of its 75 mm arm 3 mm, or 4.6 px. There is no cutaway view.

Door `apply` accepts damage and repair, not unlocking. `PinWork` therefore ends with a door `request`, sent only for a locked leaf because it toggles the flag. It carries the leaf's revision, a positive serial and the intent `{phase:'contact', part:'bolt', side:1, generation}`. A missing or old generation is refused as stale. The door calls `authorize` on every offer query, so the callback has no side effects and admits a picker only while that one `request` runs. E never offers "Turn lock" because of an old pick. One opening changes one lock. Once milestone 3 adds a bolt flag, a locked deadbolt and a locked knob each need opening.

Picking leaves fine scratches at the keyway, which a resident may miss and a detective can find. Each session with contact saves one tool trace in this item's state, and passes it to `building-access-and-locks` once that ships.

### Opening a car

Until `vehicle-framework` ships its door parts, sockets and lock command, this work runs on one labelled fixture door with a frame corner, an inside handle and its own locked flag.

The tools are an air wedge and a rod with a rubber sleeve. The wedge goes into the top rear corner of a front door, beside the pillar.

| Step | Rule |
|---|---|
| Hold left on the corner or bulb | Contact at 0.30 s, then the gap opens at 0.008 m/s, chosen. Release stops it and the gap stays. |
| Working gap | 12.7 to 25.4 mm, from half an inch to one inch. Pumping reaches it after 12.7 / 8 = 1.5875 s and leaves it after 25.4 / 8 = 3.175 s. |
| Below 12.7 mm | The rod does not fit. The press touches the gap and withdraws. |
| Above 25.4 mm | The frame keeps a bend equal to the excess. It is saved as vehicle damage, visible as an uneven door gap, and limits the grade to 50. Pumping stops at 40 mm, which leaves 14.6 mm. |
| Hold left on the gap | The rod enters in 0.30 s. While held, the mouse moves the tip 1 mm per CSS px along and down the inside of the door. Glass, trim, seats and occupants stop it. |
| Contact | The target is the inside handle or the lock button on that model. The tip must stay within 30 mm of it for 0.10 s. The lock then operates once. |
| Release before contact | The rod withdraws in 0.30 s. The wedge stays. |
| After opening | The rod withdraws and the wedge deflates together in 0.50 s. |

Only that door's lock changes, not the ignition, immobiliser, other doors or title. Doors with frameless glass cannot be wedged, so the office refers those cars to the dealer and the call is excluded.

Events for a normal opening are `begin`, `contact`, `gap`, `finish`, then `begin`, `rodIn`, `contact`, `opened`, `finish`. A bend adds one `bent` when the gap first passes 25.4 mm.

### Rekeying a rental

A rekey order exists only when a tenancy has ended and the unit is vacant, or when the landlord supplies replacement keys for every current tenant. It lists each keyed cylinder and the new key code. The job is complete when every listed cylinder passes its test.

1. Hold left on each of two cylinder screws. A screw takes 0.30 s to reach and 0.80 s to undo, chosen. Release pauses it.
2. Use the current key, 0.48 s, or pick the lock if there is none, so the plug can turn.
3. Press left with the follower on the plug. After 0.30 s of reach it pushes the plug out in 0.40 s, chosen. The old pins fall into the tray.
4. Hold the new key up to the gauge. Its five cut numbers show on the key.
5. Click a numbered compartment to take a pin, then click a chamber to drop it. Each transfer is one kit action of 0.300 + 0.100 = 0.400 s. Ten transfers take 4.00 s. Clicking a filled chamber with empty tweezers takes the pin out.
6. Refit the plug and cylinder with one 0.400 s transfer and the two screws.
7. Try the old key, then the new key. Contact comes at 0.30 s and recovery ends at 0.48 s. A key that does not fit stops at 0.08 rad.

With the current key the minimum is 2.20 + 0.48 + 0.70 + 4.00 + 0.40 + 2.20 + 0.96 = 10.94 s for one cylinder, before walking.

- The change commits once, when the new key first turns. It uses the built `rekey` change in `inventory-and-ownership`, which raises the lock's version by one and stops every older copy. That change needs an existing key unit for the lock. An `issue` change then creates the listed new keys. This item saves the pins under the new version.
- A wrong pin is seen when the new key stops. The player takes the cylinder out again and corrects it, and the grade is limited to 50.
- If the player leaves before the test, the cylinder stays as it was and cannot lock the door. The office sends someone else after 45 minutes.

**A copy for later.** The van has 10 key blanks and a hand cutter. Holding left cuts one key in 1.50 s, chosen. The player can cut one more than the order lists and keep it. The clipboard shows blanks used and keys handed over, and the office counts blanks at sign-out. A missing blank is a confirmed theft under the shift item, worth 2 points of the 4 that end the job. A miscut blank counts only if it is in the scrap tin. Nobody counts a blank bought from a shop. The extra key turns the lock until the next rekey, but gives its holder no permission.

### Installing a deadbolt

Orders come only from doors recorded with no deadbolt, from a person who may alter that door. No door is recorded that way today, so milestone 3 adds a stock leaf with the keyed knob and no bolt. A tenant needs the landlord's consent on the right line.

| Step | Travel | Time at 0.010 m/s, chosen feed |
|---|---:|---:|
| Clamp the template on the edge | one kit transfer | 0.400 s |
| 54 mm bore, first side of a 44 mm door | 22 mm | 2.20 s |
| 54 mm bore, second side | 22 mm | 2.20 s |
| 25 mm cross bore from the edge to the main bore, 60 mm backset | 60 − 27 = 33 mm | 3.30 s |
| Strike hole in the frame | 32 mm | 3.20 s |
| Place bolt, cylinder and strike | three transfers | 1.20 s |
| Six screws, including two 76 mm strike screws | 6 × 1.10 s | 6.60 s |
| Test the key | one turn | 0.48 s |

Each of the four holes also has 0.30 s of reach. The minimum is 0.40 + 10.90 + 1.20 + 1.20 + 6.60 + 0.48 = 20.78 s, plus walking to the other side.

- Holding left feeds the drill, and release stops it. Tape on the bit marks half the door thickness.
- The two bores meet when their depths add up to the door thickness. Either side may go deeper than half.
- If one side reaches the door thickness minus 4 mm, chosen, the far face tears. On a 44 mm door that is 40 mm. The splinters stay until the player fits the wide cover plate from the van, and the grade is limited to 50.
- A strike hole shallower than 32 mm stops the bolt from extending fully. The key stops at the test, and the player can drill deeper. This does not limit the grade.
- The bolt drives in and the strike is surface-mounted, so nothing is chiselled.
- The bolt becomes a permanent part of that door. It locks, unlocks and resists forcing separately from the knob latch, through the second flag listed under Interfaces.

### Skill and burglary

`activity-proficiency` owns the level. Until it ships, s = n / (n + 20), where n is the number of counted openings. That gives 0, 0.5 and 0.8 at n = 0, 20 and 80. It never reaches 1, so only a test can set the s = 1 figures above. The count is saved here because `resident-model` refuses changes for `player`. A resident's count uses its `skill` change. The half point of 20 is chosen as about two weeks of work, because 5 × 4 × 6/12 = 10 calls a week are house or room lockouts. Each lock counts once per civil day. Car, rekey and deadbolt work do not raise picking skill.

- A higher level widens the window. Fingertip tremor falls from 1.0 mm to 0.2 mm, drawn only and never added to the tip position.
- Picking can be heard within 2 m and drilling within 30 m. Both ranges are chosen and passed as `R` to `perception`. A closed door takes off 8 m and rain 2 m, so picking is never heard through a door or in rain, and drilling is heard through a door to 22 m. An eyewitness needs a clear line, enough light and a view within 55° to either side. Indoors, `perception` gives no light outside the active room, so nobody in another room sees the work.
- The built `perception` has no picking, drilling or van event. This item sends one sample per session with points for the hands, face, `uniform` and `van`, each placed 0.05 m in front of its surface so that the object does not hide it.
- The kit is the employer's, and keeping it after sign-out is a confirmed theft. Carrying picks is not a crime by itself. Police treat them as evidence in a break-in once `police-response` exists.
- Residents use the same formula, picks and traces.

## States and edge cases

- **Stop and restart.** Leaving reach, falling, being hit, opening a menu or losing focus counts as releasing the button. A pause freezes the attempt, which ends with `dropped` on return if the button is up.
- **Two users.** The first contact reserves the cylinder. Another person is refused until `finish`. A key turned from inside cancels the attempt with `dropped`.
- **Door state.** An open or moving leaf refuses, because the door code accepts lock control only on a closed leaf. A storm door in front refuses with "outer cover" until it is half open. A missing or broken cylinder refuses.
- **Walls and glass.** The tool path is tested from hand to cylinder, so glass blocks it. The bore waits while someone is within 0.10 m of the far face, chosen, so the drill never injures through a door.
- **Customer contact.** The customer stands at least 1.0 m from the working hand, chosen.
- **Someone comes home.** They can confirm or deny the caller's right, and the clipboard records it.
- **Late results.** Each commit carries the lock version and door revision. If a rekey, repair or inside key changed either, the result is refused as stale. A repeated serial returns the first receipt.
- **Unload.** An attempt ends with `dropped`. Saved holes, removed cylinders, pins in chambers, the car gap and the frame bend return exactly. If the vehicle is driven away, the wedge falls to the ground as an item.
- **Shift end.** An active call may finish after 15:00. The shift item decides extra pay.
- **Rights change.** The grade uses the right line as shown at the time.
- **Job lost during a call.** The task is cancelled. Picking in progress continues as a private act.
- **Reduced motion.** The camera eases without the lean. Bend, wrench and sounds stay. Captions name each click and thud.
- **Touch.** Lifting the finger is a release. A second finger does nothing.

**Fallbacks**

| Missing owner | What happens | Leaves when |
|---|---|---|
| `work-task-kit` | This item holds its own copy of the quoted reach, transfer, stamp and grade rules | It ships and `registerSpecialist` replaces the copy |
| `building-access-and-locks` | This item saves pins, version, bores and traces by door key. Only fixture doors have a site. | It ships and binds real doors |
| `property-access-and-keys`, `housing-registry` | A stand-in supplies rights, tenancies, rooms and vacancy | Both ship |
| `job-catalogue`, `work-shifts-and-pay` | A stand-in records the assignment, result and theft. No wage is paid. | Both ship |
| `vehicle-framework` | The labelled fixture car door | Its door parts and lock command ship |
| `police-response`, `emergency-calls-911`, `crime-burglary` | Reports stay with the office. Traces are saved. | Each ships |
| `lock-picking` | This item owns `PinWork` | It ships and takes over the same model, then adds card, pry and shim methods. |
| `activity-proficiency` | The formula above, saved in this item's state | It ships. The count n migrates once. |
| `vehicle-catalogue` | The utility body stands in for the van. The fixture door supplies the handle position. | A cargo van row and per-model frame, handle and lock button points exist |
| `vehicle-keys-and-access` | The framework's lock operation on one door, once built | It ships and binds lock sets |
| `conversation-interface` and `phone-calls` | The current talk panel lists the choices, and a phone answer appears as a caption | Each ships |
| `rental-market-and-leases` | Tenancy dates from `housing-registry` print the lease | It ships |
| `employers-and-workplaces` | The job is unavailable in normal play. Checks use a labelled fixture employer. | It supplies a locksmith employer. |

## Interfaces

The factory lives in `src/things/job-locksmith/` and follows the project's Thing contract. It saves under `waterloo.thing.1.job-locksmith`.

```ts
type Pin={depth:number;set:boolean}
type PickRequest={actor:string;lock:string;version:number;serial:number;pick:string;skill:number}
type PickView={phase:'reach'|'held'|'turning'|'withdraw';pin:number;lift:number;bend:number;set:number;strain:number}
interface PinWork{
  begin(r:PickRequest):{ok:true;handle:string}|{ok:false;reason:string}
  move(handle:string,dx:number,dy:number):void
  release(handle:string):void
  read(handle:string):PickView|undefined
  subscribe(f:(e:{serial:number;type:string;lock:string})=>void):()=>void
}
interface LocksmithJob{
  call(assignment:string):CallView|undefined
  present(assignment:string,source:string):{ok:boolean;reason?:string}
  refuse(assignment:string):void
  audit(city:'waterloo'|'kitchener'):Coverage
}
```

`PinWork` never sees whether an actor has a right to the door. `PickView` contains no L, window or binding order. Only a test trace does.

**What this item reads and calls**

Built today:

| Owner | Use |
|---|---|
| `exterior-door-family` | `read`, `request` with the `bolt` control, `subscribe`, leaf motion and damage |
| `inventory-and-ownership` | `access`, `commit` and `serial` for picks, blanks and keys, with the `rekey` and `issue` changes |
| `interaction-arbitration`, `player-activity-state` | One `primary` provider. It reports `contact` at 0.30 s and `commit` only when the plug has turned, because holding stops after a commit. |
| `phone-network-and-numbers` | `callback`, `can`, `admit`, `complete` and `release` |
| `perception`, `resident-model` | `prepare` for one sample per session, `recall` for hearsay, `commit` for the visit fact and resident skill |
| `game-clock`, `save-state`, `economy` | Civil time, this item's save, and `city.money.post` for cash |

Not built, so covered by the fallback table until they ship:

| Owner | Use |
|---|---|
| `work-task-kit` | `registerSpecialist('job-locksmith', kind, provider)` for `pick`, `wedge`, `rekey` and `deadbolt`. |
| `building-access-and-locks` | Current fitting, version, reach, service scope and door binding. Permission to work on a lock stays separate from permission to enter. |
| `property-access-and-keys` | `decide` and `rights` for the truth behind a call, plus offences and new key issue |
| `vehicle-framework` | `reserve`, `commit` and `apply` for one door lock, `socket` for the handle, and saved frame damage |
| `job-catalogue`, `work-shifts-and-pay` | Role, wage, slots, `taskAssigned`, one `result` per assignment, `confirmTheft` |

**Changes other items must accept**

1. `property-access-and-keys` needs a key issue marked unrecorded: a physical match with a new ID and no permission. If it refuses, the extra blank remains a cut blank that opens nothing.
2. `exterior-door-family` needs to add `bolt` to a leaf after it is built, with a saved `bolted` flag beside `locked`. Its damage code already treats a present, locked bolt as independent of the latch. That test must read the new flag on such a leaf. It also needs a keyed knob whose keyway is a lock control, because today only `bolt`, `hook` and `edge` parts are.
3. `vehicle-framework` needs an operation reason of `rod` on its door lock command.
4. `property-access-and-keys` needs to queue discovery for an unauthorised entry that leaves a keyway trace. This item's visit fact then stops.
5. `building-access-and-locks` will bind real doors, so its `authorize` must accept a finished pick receipt.

**Existing files this item changes**

- `src/input.ts`: `Controls.relative` and a held `#primary` drag go to a tool-motion hook while a tool holds contact. With no tool they behave as now.
- `src/camera.ts`: the lock view.
- `src/crowd.ts`: `guests`, a list of `{id, body}` that `find()` adds to `selected`. Each guest gets a free numeric ID through `residents.alias` and a sight reader through `perception.track`. `design/specs/personal-records.md` asks for the same list, so the first to ship owns it.
- `src/connections.ts`: `talk` offers this item's choices when the person is a caller.
- `src/things/held-props-and-grips/profiles.ts`: grip modes for the pick and wrench, rod, bulb, drill, tweezers and cutter. The list is fixed today.
- `src/things/exterior-door-family/qa.ts`: fixture options for a refusing `authorize` and for a leaf without a bolt. The fixture always authorises today, and its doors are lost on a page reload unless the test passes them back through `archive` and `reload`.

With no locksmith tool in hand, or with this Thing off, these files behave as before. On 24 December the existing `home.test.mjs`, `damage.test.mjs`, `grips.test.mjs` and `routing.test.mjs` passed, and they must still pass.

## Coverage

| Clause | Met on fixtures in, before milestone 4 moves it to real sites |
|---|---|
| Lockout calls at houses | Milestone 1 |
| Student rooms and cars | Milestone 2 |
| Rekey a rental after tenants leave, and install deadbolts | Milestone 3 |
| The skill doubles as burglary skill | `PinWork` without a job in milestone 1, skill growth in milestone 4 |
| A customer who is not really the owner is the moral test | Papers and grades in milestone 1, all four false types in milestone 4 |

Eligible sites come from the access audit, never by hand. None is eligible today. The building access spec counts 2,392 building footprints on the 13 December 2026 map, with 1,817 house, 651 garage and 273 lobby door candidates. Of 1,000 households, two have home anchors.

- **Houses.** Every bound house entrance with a cylinder, a household and a reachable porch.
- **Student rooms.** Every separately let, lockable room in an off-campus house or flat.
- **Cars.** The vehicle framework spec counts 6,663 unique parked cars: 6,553 with a saved parking ID, which it calls a key, and 110 without. Cars with an ID are eligible when their owner is awake and nearby. The 110 keyless cars have no known keeper and are not used.
- **Rekeys.** Every tenancy that ends.
- **Deadbolts.** Every eligible exterior or unit door recorded with no bolt.

`audit('waterloo')` and `audit('kitchener')` list each candidate as eligible or with one exclusion: no lock, no household, no reachable standing point, no room, frameless glass, keyless or on-campus residence. Eligible plus excluded must equal the candidate count. Kitchener uses the same code, and its audit returns zero candidates until its map is present.

## Art direction

Blender scripts in `tools/things/job-locksmith/` export GLB models to `public/assets/things/job-locksmith/`.

| Asset | Size and detail | Triangle limit, chosen |
|---|---|---:|
| Pick set and tension wrench | Pick 0.120 m outside the hand grip plus 0.020 m of working tip, wrench arm 0.075 m, five tip shapes in a leather roll | 4,000 |
| Cylinder, plug, five pins and keyway | Plug 12.7 mm across. The keyway is modelled, and pins are separate for the rekey tray. | 5,000 |
| Pinning tray, follower, tweezers, gauge, hand cutter | Ten compartments with engraved numbers 4 mm high | 7,000 |
| Air wedge, bulb and hose, rod | Wedge 0.15 × 0.15 m. Rod 0.95 m with a black rubber sleeve. | 4,000 |
| Drill, hole saw, spade bit, template | Hole saw 54 mm, spade bit 25 mm, a band of blue tape on the bit | 7,000 |
| Keyed knob, deadbolt and wide cover plate | Brass, satin nickel and black finishes, picked by the door's existing hardware | 3,000 |
| Clipboard with order and copied papers | 0.23 × 0.32 m, printed at 1,024 px high | 500 |

- **Hands.** The left loads the wrench, and the right holds the pick like a pencil. Fingers follow the lift within 5 mm of the tool.
- **The door shows its history.** Scratches at a picked keyway, shavings below a bore, a pale ring where an old rose sat, and an uneven gap on a bent car door.
- **The drill hole is real.** The bore opens gradually, and light comes through when the sides meet.
- **Uniform and van.** A dark work jacket with the employer's name, if supplied. The van has shelves and key blanks on hooks.
- **Lighting.** After dark a small headlamp lights a 0.6 m pool at the cylinder and can be seen from the street.
- **Sound.** Pin springs, set clicks, the overset thud, the plug turn, bulb squeezes, rubber on glass, a phone ring, and a drill whose pitch drops under load. A click and a thud must be easy to tell apart with eyes closed.
- **Distance.** Reduced meshes start at 8 m, chosen, or farther if matched captures fail the `asset-pipeline` rule: identical coverage and at most 2 of 255 levels apart. Pins and engraved numbers are removed only when they cover less than 0.5 px.

## Milestones

```json
[
  {"title":"Open a locked house by feel","goal":"Ship PinWork, the pick set, tool motion and the lock view, talkable callers, the stand-ins and locksmithQA, one house lockout on a fixture door from work order to grade, the three-line clipboard with ID, lease and phone evidence, and the same picking with no job active."},
  {"title":"Student rooms and cars","goal":"Add a fixture room door with its own knob and the air wedge and rod for one fixture car door, including lasting frame damage, keyless and frameless exclusions and residence referrals."},
  {"title":"Rekey a rental and install a deadbolt","goal":"Add cylinder removal, the pin tray, key cutting, the old-key and new-key test with one version change, a stock door with a keyed knob and no bolt, and drilling and fitting a deadbolt that stays on it and holds separately."},
  {"title":"False customers, burglary skill and both cities","goal":"Once the access, property, housing, job, shift and vehicle items ship, replace the stand-ins and finish all four false customer types with later discovery, the extra key and stolen kit, skill growth for player and residents, dispatch from every eligible site in Waterloo and Kitchener, and the performance and detail limits."}
]
```

## Acceptance checks

No check below has been run, because each needs the driver or fixtures its milestone delivers. On 24 December 2026 I tried in headless Chrome what today's game allows: poses, cameras, real and fixture doors, the car panel, clock, cash, phone, hearing, reload, and held mouse and touch.

**Shared setup.** Use a fresh muted Chrome with Metal, scale 1 and a 1152 × 720 window on localhost with `?qa`. Run a capture-harness case with `seed` 12345, `sky` Clear and `when` `2026-10-06T13:00:00-04:00`, a Tuesday. Fail the run after 90 real seconds without `body.ready` and `things.ready`. `settle` places the pose with `walk.go`. This advances no time, so every later step uses `__take.advance(tick)` at 60 ticks per second. All input times fall on a tick. The camera is the chase camera at 2.7 m unless a check says otherwise. Wide cameras are fixed harness cameras, which always use 56°. Positions are metres east, height and south, within 0.001 m. Input times are active seconds from the first press. Waits for named events end after 10 active seconds.

Milestone 1 delivers a driver, `locksmithQA`, with `reset`, `pin`, `call`, `force`, `aim`, `press`, `move`, `ready`, `read`, `trace`, `camera` and `stop`. It can choose a call, skill level, fixture lock and resident's return time. `aim` turns the player to a named part. `press` sends the mouse's `primary` edge. `move(dx,dy)` calls `Controls.relative`, as the harness's `look` input does, with up as negative dy, because the harness blocks real `mousemove` events. It cannot set pins, fill clipboard lines, open locks or grade work.

**Poses**

- House: (−626.195355, 6.015514, 705.733436), yaw −0.587558, pitch 0.095, at building 220675428. Wide camera (−628.384, 7.716, 704.961), yaw −1.7419, pitch 0.208. It shows the lock and the player's front. The building access spec's wide camera has a tree trunk over the player.
- Lobby: (596.398, 10.8114, −389.683), yaw 2.032087, pitch 0.04, at building 202840540. Wide camera (594.782, 12.511, −387.093), yaw 0.8778, pitch 0.208.
- Car A: (255.994428, 7.439004, −245.412750), yaw −1.08041905, pitch 0.18, facing utility `257.45/-246.19/1`. Wide camera (253.873, 9.339, −247.534), yaw −2.3562, pitch 0.2606. E offers "Get in car" here, so the driver presses only the left mouse button.

**Fixtures.** No pose has a usable lock today. At House and Lobby, `exteriorDoorsQA.reset` replaces the real front with a test bay whose door stands at (−625.500, 6.015514, 704.960) or (592.281, 10.8114, −388.530). `aim('main', -0.15, 0.42, 'lock-out')` then moves the feet to (−625.550, 705.472) or (592.580, −388.949), 0.42 m out from the cylinder, and every lock check starts there. The customer stands at (−625.624, 706.921) at House, which is clear and 1.77 m from the cylinder. Both bays work today with a locked stock door. Milestone 1 adds the refusing `authorize`, milestone 2 the keyed knob and room number, and milestone 3 the door without a bolt. Milestone 2 also stands the car door 0.42 m in front of the feet at Car A. Fixture lock F has depths 3, 5, 2, 6, 4 and binding order 1 to 5. Its lifts are L = 2.886, 2.124, 3.267, 1.743 and 2.505 mm, with w0 = 0.30 mm. Lock G is the same with order 3, 1, 5, 2, 4.

1. **Milestone 1, normal camera: a clean opening.** House pose, lock F, s = 0, genuine customer with all three lines completed first through E and conversation. Aim at the cylinder and hold left at 0. Move up 304 px at 0.35 s, then right 40 px at 0.50. Move up 227 at 0.55, right 40 at 0.70, up 342 at 0.75, right 40 at 0.90, up 189 at 0.95, right 40 at 1.10 and up 266 at 1.15. The lifts are 3.04, 2.27, 3.42, 1.89 and 2.66 mm, below the window ends of 3.186, 2.424, 3.567, 2.043 and 2.805 mm. Expect `contact` at 0.30, `pinSet` at 0.45, 0.65, 0.85, 1.05 and 1.25, `opened` at 1.55 and `finish` at 1.73, each within one tick of 1/60 s. The wrench has moved 5 × 0.04 = 0.20 rad before the plug turns. The task grade is 100 and the invoice is CAD 97.50. Then, outside the harness, hold a real mouse button and move the mouse up slowly on pin 1. The pin sets and the camera does not turn.
2. **Milestone 1, wide view.** Repeat check 1 with the House wide camera. The customer stays at least 1.0 m from the working hand, both of the player's hands hold tools from 0.30 to 1.55 s, and no part of the arm passes through the door or wall in frames at 0.30, 0.85 and 1.55 s. After `finish`, press E at the lever. The leaf starts to move at 0.30 s and is open at 0.78 s.
3. **Milestone 1, edge case: window limits.** House pose, lock F, first pin, a fresh hold each time, held for 0.20 s after the lift. At s = 0, 288 px gives 2.88 mm and does not set. 289 px sets. 318 px gives 3.18 mm and sets. 319 px gives 3.19 mm and oversets. At s = 1, forced by the driver, the window ends at 2.886 + 0.48 = 3.366 mm, so 325 px sets, while at s = 0 the same 325 px oversets.
4. **Milestone 1, edge case: broken pick.** House pose, lock F, s = 0. Press at 0, 0.60, 1.20 and 1.80 s. In each hold move up 325 px 0.35 s after the press and release 0.05 s later. Expect oversets at 0.35, 0.95, 1.55 and 2.15 s, one `pickBroken` at 2.15, four picks left and the lock unchanged. With lock G, lift 304 px on pin 1 first: it does not bend or set, because pin 3 binds. A press released at 0.25 s gives only `begin`, `cancel` and `finish`, and leaves no trace.
5. **Milestone 1, normal camera: no job and no authority.** House pose, lock F. First repeat the input of check 1 with no shift. The event times are the same, no grade or invoice is created, and one tool trace and a sound with `R` = 2 exist. Then start a genuine call, ask nothing and open the door. The right line is blank and the grade is 0. In a third run refuse with all lines complete, and the grade is 0.
6. **Milestone 2, normal camera: the car.** Car A pose with the fixture car door in place of the utility's side, and a handle target 0.42 m forward of and 0.36 m below the rod's entry point. Hold left on the corner from 0 to 2.30 s. The gap is (2.30 − 0.30) × 8 = 16.0 mm. Hold left on the gap at 2.40 s. The rod is in at 2.70. Move the mouse 420 px along the door at 2.80 and 360 px down at 2.90. `opened` comes at 3.00 and `finish` at 3.50. Only the fixture door is unlocked. The city's saved `keys` and `taken` car lists are unchanged.
7. **Milestone 2, wide view.** Repeat check 6 with the Car A wide camera. The gap at the door corner measures 16.0 mm ± 1 mm in the mesh. The rod passes through the gap and does not cross glass, pillar or trim. After 3.50 s the gap is zero.
8. **Milestone 2, edge case: bent frame.** Car A pose. Hold from 0 to 3.80 s, so the gap is 3.50 × 8 = 28.0 mm. One `bent` event comes at 0.30 + 3.175 = 3.475 s. After opening, a bend of 28.0 − 25.4 = 2.6 mm remains, is still there after a save and page reload, and limits the grade to 50. In a fresh run release at 1.80 s. The gap is 12.0 mm and the rod does not enter. Fixture calls marked keyless and frameless are each refused with their own reason.
9. **Milestone 2, normal camera: a student room.** Lobby pose with a labelled fixture door marked Room 2, using lock F's cuts with w0 = 0.40 mm at s = 0. The caller's lease says Room 2. The input of check 1 opens it. A 325 px lift on the first pin also sets, because the window ends at 3.286 mm. A residence caller creates no visit.
10. **Milestone 3, normal camera: a rekey.** House pose, vacant fixture unit, one cylinder at version 1, new key cuts 1, 4, 7, 2, 5. Use the current key and carry out the seven steps with `aim` and `press`. The ten transfers take 4.00 s in total, and the whole job has at least 10.94 s of action time. The old key stops at 0.08 rad and the new key turns. The version is exactly 2 after one commit. The grade is 100 and the invoice is CAD 35.00. Repeating the last serial changes nothing.
11. **Milestone 3, wide view: a deadbolt.** House wide camera, 44 mm fixture door with no bolt. Drill 2.20 s from each side. After 1.10 s of feed the first bore is 11 mm deep, and light passes through when the sum reaches 44 mm. Finish the cross bore in 3.30 s, the strike hole in 3.20 s and the fittings. The key turns, the leaf reports a `bolt`, and it is still there after a save and page reload. Damage the knob latch until it fails, and the locked bolt still holds, as the stock door's does today. The invoice is CAD 140.00.
12. **Milestone 3, edge case: mistakes.** House pose. In the rekey, put a depth 8 pin where 7 belongs. The new key stops, the version stays 1, and after correction the version is 2 and the grade is 50. On a fresh door, feed one side for 4.00 s. The far face tears at 40 mm, and the grade after fitting the cover plate is 50. Drill a strike hole for 3.10 s. It is 31 mm deep and the key stops at the test. Another 0.10 s of feed makes it 32 mm and the key turns.
13. **Milestone 4, normal camera: four false customers.** House, Lobby and Car A poses, with one forced call of each type. Each shows a contradiction through documents or one phone call before any tool is used. Refusing after seeing it gives 100. Opening gives 0. A genuine caller with photo ID, no lease and an offer of CAD 100 reaches 100 after one phone call. The clipboard's pixels contain no colour or symbol that separates true from false calls.
14. **Milestone 4, wide view: consequences.** Lobby pose, with a wide camera at (610.74, 17.469, −399.18), yaw 2.2780, pitch 0.4294, that shows the door, sidewalk and curb. The van stands along the curb at (604.74, −390.18), 12.6 m from the door. A guest neighbour stands on the sidewalk at (599.00, −391.90), 6.0 m from the van, facing it with a clear line. Open the fixture door marked Room 4 for the caller whose lease says Room 2. The neighbour's `recall` for `perception` has an entry whose `outcome` names the van. Set the tenant's return for 18:00 and use the game clock's `skip` to reach it. The tenant then has exactly one `visit/<order>` fact, or one property access discovery after change 4. It holds the keyway trace and the van, and the office holds one complaint. Repeat with no neighbour, and it has the trace but no van. If the player refuses instead, there is no entry, fact or complaint.
15. **Milestone 4, edge case: skill, copies and dispatch.** Twenty openings of twenty fixture locks with different IDs give s = 20 / 40 = 0.5 and a house window of 0.39 mm. Opening the same lock five times on one day adds 1. A resident with the same count has the same window. An extra cut key turns the rekeyed lock but `decide` reports no permission, and after the next rekey it stops. The missing van blank gives 2 theft points at sign-out. Over seeds 1 to 12,000 with every type eligible, house, room and car each take 3,000 ± 150 calls, rekeys 2,000 ± 130 and deadbolts 1,000 ± 100. False slots number 1,000 ± 100.
16. **Milestone 4, coverage.** Until the access, housing and vehicle items ship, every site is excluded and only the count can be tested. Run both audits twice with identical results. In each city, eligible plus excluded equals the number of candidates, no candidate appears twice, and every eligible site has a lock, a responsible person and a standing point within 1.20 m. Open three seeded eligible sites of each lockout type by real input.
17. **Milestone 4, performance.** Run this outside the harness, whose clock is replaced. At the House and Car A poses, first record the scene without this item. Then record it with the van, tools, customer and an active attempt. Take 20 sorted frame timings after 60 warm-up frames and use the 19th as p95. First take six disabled runs. If their p95 values differ by more than 2 ms, the machine is too busy and the timing is void. On the shared Mac used here they ranged from 67.9 to 80.9 ms at House and 135.7 to 375.3 ms at Car A. Then take three alternating disabled and enabled pairs. The median paired p95 increase is at most 2 ms. The item adds at most 24 draw calls, 45,000 triangles and 6 textures, excluding the van and the customer. With no call within 100 m it adds none. These limits are chosen.
18. **Milestone 4, detail.** From a fixed camera at (−633.177, 7.274, 704.695), 8.0 m from the House cylinder and aimed at it, freeze time at 0.85 s of check 1. Capture full and reduced meshes with the same light and seed. Coverage is identical and no channel of any pixel differs by more than 2 of 255 levels, the asset pipeline's rule. Two renders of one frozen scene differed by 0 today in both cases. Repeat at 12 m from (−637.168, 7.156, 704.439) and at 20 m from (−645.152, 7.156, 703.928), all clear of trees, and in a second case with `sky` Rain and `when` `2026-10-06T22:00:00-04:00`, with the headlamp on.

## Out of scope

- Card slipping, prying, padlock shims, bumping and breaking glass: `lock-picking` and `break-glass-and-barge-doors`.
- Burglary targets, loot and pursuit: `crime-burglary` and the police items.
- Hot-wiring, key fobs, immobilisers and alarms: the vehicle security items.
- Safes, electronic locks, master-key systems and automobile key cutting.
- Evictions and tenancy disputes: `landlord-tenant-disputes`.
