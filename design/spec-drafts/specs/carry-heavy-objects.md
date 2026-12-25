# Carrying heavy and bulky objects

## Summary

This item decides what it feels like to carry something heavy. A box, a microwave, a TV, a bicycle, a mini fridge or a desk chair takes both hands, slows the player by an amount that depends on its mass, stops them jumping and running, and tires them. Letting go gives full speed back on the same update. A couch or a mattress needs a second person, who is asked in conversation, takes the other end and walks it through doors and up stairwells with the player. The item draws no new models, because every load belongs to another item.

## References

Pages were read on 24 December 2026. "Extract" means only search result text was read, not the page. No footage was viewed or timed for this spec. Every pose and movement time that is not credited to another spec is therefore chosen, for tuning in Milestone 8.

### How it should play

- [pick-up-and-hold](pick-up-and-hold.md) publishes the footage counts this item builds on, including a Super Mario 64 grab of 180 ms followed by a 240 ms braced lean, and a GTA V walking cycle of 1.10 s. Take the lean before the lift.
- [Death Stranding cargo guide](https://samurai-gamers.com/death-stranding/cargo-management-guide/), extract. Take weight that is felt in speed and tiredness. Leave out the balancing buttons and the falls.
- [Moving Out](https://indiedayori.com/en/articles/moving-out/), extract. Two people carry sofas, which jam in a doorway unless angled. Take the door as the puzzle. Leave out the uncontrolled spinning.
- [Fortnite player movement](https://dev.epicgames.com/documentation/en-us/fortnite/player-movements-in-fortnite-creative), as cited by the sprint-and-stamina wishlist entry. Take the meter that is hidden when full.

### Real carrying

- [Load carriage study, Sensors 20(18) 5206](https://mdpi.com/1424-8220/20/18/5206/htm), extract. People with loads of up to 60% of 23 kg walked at 1.01 m/s on average. The game's walk is 1.93 m/s, so the speeds below are higher and keep only the direction of the effect.
- [Pandolf equation](https://en.wikipedia.org/wiki/Pandolf_equation), extract. Take tiredness that rises with mass and is worse on stairs. Its watts are not used.
- [HSE L23 guidance on the 1992 regulations](https://www.nhsggc.org.uk/media/237453/mhor.pdf), extract. Two people can lift about two thirds of the sum of what each can lift alone, so two at this spec's 30 kg limit would share 40 kg. The game's limit is deliberately higher, because a real couch is heavier.
- [CCOHS manual handling](https://www.ccohs.ca/oshanswers/ergonomics/mmh/hlth_haz.html), revised 3 November 2023. Loads over 20 kg cause more back injuries. This supports a visible strain above 20 kg.

### Waterloo and the loads

- [University of Waterloo move-in guide](https://uwaterloo.ca/campus-housing/movein-guide). Fall 2026 move-in ran from Thursday 3 September to Sunday 6 September. It says most residents must take belongings up some stairs. Take stairs as the normal case.
- [Danby DBMW0720BBB microwave sheet](https://images.webfronts.com/cache/frnranujlggw.pdf), extract. 439.7 × 331.7 × 258.8 mm and 9.62 kg.
- [IKEA Ektorp size guide](https://itemfits.com/dimensions/ikea/ikea-ektorp), extract. A three-seat sofa is 2.18 m wide, 0.88 deep and 0.88 high. [IKEA Nämmarö](https://www.dimensions.com/element/ikea-nammaro-outdoor-modular-sofa-3-seat), extract, is 1.89 m wide and 35.1 kg. They bracket the test sofa below.
- Box, fridge, TV, mattress and bicycle figures come from the specs `moving-boxes-dollies-and-pallets`, `residence-traditional-rooms`, `home-electronics`, `beds-and-bedroom-furniture` and `bicycle-riding`. Stair widths come from `apartment-corridors-and-cores` and elevator sizes from `building-elevators`.

## Player experience

It is move-in morning at Village 1. I get my hands under a mini fridge and stand up with it against my chest. I can go anywhere, but at a trudge, and Shift hurries nothing. By the second flight my breathing is loud and the fridge has sunk toward my belt. I put it on the landing and at once I can run back down for the next one.

The couch is different. When I heave at one end alone, it comes up a hand's width and goes down again. My roommate is by the car, so I ask for a hand. She walks over, takes the far end, says "Ready", and we lift together. She backs toward the door while I steer. It will not go through flat. "Turn it on its back," she says, we roll it, and it slides past the frame. On the landing we stand it on its end and shuffle round.

In a good version the weight shows in the legs, arms and pace, and a jam is my mistake to fix. In a bad version the load floats ahead of open hands, passes through the door frame, the helper slides or teleports, the camera fills with cardboard, or I stay slow after I have let go.

## Behaviour and numbers

### Which carries this item owns

Any object lifted with a two-handed plan from `pick-up-and-hold` is a **bulky load** from the moment of attachment until the moment of release. An empty box is bulky too. One-handed items, bags and worn gear never are.

| Carry | Load alone | Longest side | Who lifts |
| --- | --- | --- | --- |
| Solo | up to 30,000 g | up to 1,200 mm | the player |
| Solo, rated shape | up to 20,000 g | up to 1,800 mm | the player, only where the object's grip set says so, such as a bicycle |
| Pair | up to 80,000 g | up to 2,400 mm | the player and one helper |
| Refused | anything above | anything above | nobody |

All limits are inclusive and chosen: 30 kg so that one person can move the 26 kg tall fridge and not a 31.8 kg table saw, 80 kg to include sleeper sofas, and 2,400 mm because nothing longer turns in the city's 1.10 m stairwells.

**Worn gear.** `src/things/inventory-and-ownership/graph.ts` refuses any actor whose total passes 20,000 g. A new player already carries 5,900 g, so a 17 kg fridge would be refused. The same file refuses any grip longer than 1,200 mm. There is no `hands` location: a held item has the place `{actor, slot: 'right' | 'left'}`, with one actor. This item adds an optional field to that place, `lift: 'solo' | 'rated' | 'pair'`. A stack with the field is left out of the 20,000 g total and is checked by itself against the mass and length in the table above. `rated` is accepted only when the item definition says so. Everything else the actor carries is still limited to 20,000 g, and only one stack for each actor may have the field.

The field must be saved data. The inventory save is a journal replayed through `graph()` when the game loads, so a rule that needs a live token would reject the whole save. Moving the stack out of the hand drops the field in the same change. Old saves have no field and give the same result as before. Until this change is made, `pick-up-and-hold` keeps its present limits.

### Speed

Let m be the mass in kilograms that one person holds: the whole load when solo, half of it in a pair. The factor is

f(m) = 0.95 − 0.018 × (m − 5), limited to between 0.50 and 0.95.

The carry cap is 1.93 × f metres per second, times 0.80 in a pair, times 0.75 going up a stair flight or 0.85 going down one, times 0.85 when exhausted. 1.93 m/s is the present walk in `drive.ts`. Keep it as a constant here even after `locomotion-gaits` changes the walk to 1.4. All the factors are chosen.

| Load | Mass, kg | f | Flat, m/s | Up stairs, m/s |
| --- | --- | --- | --- | --- |
| Any load up to the lower bend | 5.0 | 0.950 | 1.834 | 1.375 |
| Microwave | 9.62 | 0.867 | 1.673 | 1.255 |
| Kitchen things in `box-m` | 13.5 | 0.797 | 1.538 | 1.154 |
| Hybrid bicycle | 14.2 | 0.784 | 1.514 | 1.135 |
| Short mini fridge | 17.0 | 0.734 | 1.417 | 1.062 |
| Tall fridge | 26.0 | 0.572 | 1.104 | 0.828 |
| Solo limit | 30.0 | 0.500 | 0.965 | 0.724 |
| Queen mattress, pair | 34.1, so 17.05 each | 0.733 | 1.132 | 0.849 |
| Test sofa, pair | 45.0, so 22.5 each | 0.635 | 0.980 | 0.735 |
| Pair limit | 80.0, so 40 each | 0.500 | 0.772 | 0.579 |

Send the cap through the `pace(owner, cap)` request that `moving-boxes-dollies-and-pallets` specifies for `player-controller/requests.ts`. It does not exist today, so build it here with the same signature if that item is not there first. The lowest cap wins. When `locomotion-gaits` lands, its `limit(owner, reader)` replaces `pace`; move this cap there and never send both. Do not write `Walker.pace` directly, because `Recovery.limit()` in `src/recovery.ts` sets it to `Infinity`. The controller keeps its own starts and stops, 0.30 s and 0.20 s for a full change. Update the cap when mass, stairs, partner or exhaustion changes. The controller cuts speed to a lower cap at once, so this item eases the value it sends down over 0.25 s, chosen to avoid a jerk at a stair edge. A cap that rises applies at once.

Every bulky load bans running. This replaces the interim 10,000 g rule in the boxes spec.

### Running, jumping and other blocked actions

Add `bulky?: true` to the `Load` type in `src/things/player-activity-state/index.ts`. While it is set, `can()` returns the refusal `hands` for `run`, `jump`, `grab` and `dive`. `src/input.ts` already clears the run and jump inputs when `permits` says no, so no second gate is needed. Fighting is already refused with two hands full, and so is any `interact` that needs a hand. The phone and the map are not: they register `openMenu` with 0 hands. They still open, but no phone is drawn in the hands and the load stays. The held-item wheel and drinking refuse a bulky load by an explicit test of `bulky`.

- **Shift held:** the player walks at the carry cap.
- **Space pressed:** no jump, and the press is not stored, so nothing jumps later when the load is put down. The body hoists the load by 0.03 m over 0.25 s, at most once each second, without moving the player. `input.ts` returns early when a jump is refused, for key and touch, so add one call there that reports the refused press.
- **Shift still held at release:** running starts on the next controller step.
- **Walking off a ledge:** the player falls normally. A fall of more than 0.60 m makes them let go at landing. The value is chosen. The controller's `hardLanding` starts only at 1.5 m and 7 m/s, so measure the drop here, from the feet height when support was lost.
- **Looking around:** the camera is never slowed.

### Hiding the hands

Both palms stay on the object's grip sockets, with the fingers behind or under it. Use the two-handed plans in `held-props-and-grips`. Its `pair()` and `pairBodies` serve a handover, not a shared carry, and a second grip on a held unit is refused as `busy`, so the two-person grip is new work in Milestone 5. Hand-to-socket error is at most 15 mm on the flat and 25 mm on stairs, both chosen to be hard to see at the normal camera distance. No other item is drawn in the hands.

Carry positions are measured from the midpoint of the shoulders as right, up and forward, in metres. The first two come from `pick-up-and-hold` and the others are chosen.

| Shape | Object centre | How it is held |
| --- | --- | --- |
| Box, microwave | (0, −0.34, 0.36) | Palms on opposite lower edges |
| Mini fridge | (0, −0.30, 0.40) | One hand under, one behind, leaning back 0.10 rad |
| TV up to 1,200 mm | (0, −0.25, 0.30) | Both sides, screen toward the chest |
| Desk chair | (0, −0.30, 0.42) | Under the seat, base hanging forward |
| Bicycle | supplied by `bike-and-scooter-mounting` | Frame on the right shoulder |

If half the object's depth is more than its forward value minus 0.16 m, move it forward until its near face is 0.16 m in front of the shoulders. The top of a load may not rise above the chin, 0.12 m above the shoulders. A taller object is lowered until it fits, down to a base 0.25 m above the feet. If neither fits, the object needs two people.

If the load would cover more than 25% of the screen centre, a square one third of the screen height wide, raise the camera pivot by up to 0.20 m over 0.20 s. If the load is within 0.35 m of the camera, fade it to 40% opacity. All of these are chosen.

### Tiredness

The drain while moving is 0.12 × (m − 5) percent of a full meter each second, and never less than 0. Multiply by 2 going up a flight and by 1 going down. Standing still drains nothing. The numbers are chosen. For a mini fridge, one floor of two 2.24 m flights at 1.062 m/s takes 4.2 s and costs 12.2%, before the landings.

| Mass per person, kg | Drain on the flat, % per s | Full to empty, flat | Full to empty, climbing |
| --- | --- | --- | --- |
| 5 or less | 0 | never | never |
| 9.62 | 0.554 | 180 s | 90 s |
| 17 | 1.44 | 69.4 s | 34.7 s |
| 26 | 2.52 | 39.7 s | 19.8 s |
| 30 | 3.00 | 33.3 s | 16.7 s |

`sprint-and-stamina` owns the meter. Ask it for `drain(owner, percentPerSecond)`, which returns a release, and `level()`, from 0 to 100. It has no spec yet, so until it exists this item keeps a private level with the same drain. That level refills at 10% per second after 1.0 s without drain, both chosen, and is removed when the real meter arrives. No second meter is drawn.

The game already has a saved tiredness value, `effort` in `src/recovery.ts`, which rises by 1 each second of running and starts an exhaustion episode at 90. This item never reads or writes it, and it falls during a carry as it does when walking.

The body shows the level in either case. From 100 to 40 the pose does not change. From 40 to 0 the load sinks by up to 0.06 m, the torso leans back by up to 0.08 rad and breathing gets louder. At 0 the player is **exhausted**: the cap is multiplied by 0.85 and the breathing is hard. They are never made to drop the load. Exhaustion ends when the level reaches 20 or when the load leaves the hands, whichever is first. The sprint owner may still refuse a sprint until its meter refills.

### Lifting alone

Selection, reach, turning and contact belong to `pick-up-and-hold`. This item adds a loaded phase after its contact at 0.58 s. Times are measured from the accepted press.

| Time | Up to 10 kg | Over 10 to 20 kg | Over 20 to 30 kg |
| --- | --- | --- | --- |
| Contact and commit | 0.58 s | 0.58 s | 0.58 s |
| Braced lean ends, object leaves its support | 0.64 s | 0.76 s | 0.88 s |
| Carry pose reached, movement allowed | 1.12 s | 1.40 s | 1.70 s |

The first column is the pick-up spec's timing. The others are chosen. Before contact, any movement cancels as that spec says. After contact, a cancel, T or a hit puts the object back if it has risen less than 0.10 m, and otherwise counts as letting go. The speed cap begins at contact. A second E press during a lift is ignored and not stored.

### Putting it down

Today KeyT in `src/connections.ts` calls `drop()` with a satchel in hand and `throwItem()` otherwise, on the press. Add a test before both: while `bulky` is set, the press goes to this item and nothing is thrown. Touch uses the same drop button. When `place-and-drop` owns T, it keeps its preview and `put` for a bulky load that is standing still, and its `placed` event ends the carry. This item keeps the walking release, every press on a flight and every pair load.

- **Standing, at 0.5 m/s or less:** find a clear spot with the pick-up spec's search. The player lowers the load for 0.45 s, or 0.60 s above 20 kg, and it is released on contact. Moving during the lowering lets go instead.
- **Walking, above 0.5 m/s:** the hands open 0.10 s after the press. The object becomes a physics body with the player's velocity and falls. It can break the TV, but `damage-model/impacts.ts` bills only registered bodies and surfaces, at closing speeds of 0.75 m/s or more.
- **No clear spot while standing:** keep the load and show the pick-up spec's clear-spot notice. A second T within 1.0 s lets go anyway, if the object can leave the hands without overlapping anything.

On the update when the object leaves the hands, do all of this together: move the stack to its new place, clear `bulky`, release the pace request and the drain, and tell subscribers. The next controller step, 1/120 s later, has no carry cap. No recovery animation holds the player. The arms finish lowering for 0.20 s on the upper body only.

### Doors, tight places and stairs, alone

The player's collision shape becomes the usual capsule, 0.29 m in radius, plus one box for the load. Sweep the box through `PhysicsService.sweep` on every controller step, 0.02 m larger on each side. Do not try to widen the capsule, because `posture()` accepts only the standard radius. If the load hits first, slide along the surface as a body does. If the slide is also blocked, pull the load up to 0.10 m toward the chest, then try turning the torso up to 0.35 rad, and then stop. If the camera turns while the load is wedged, the body turns only as far as the load can.

| Door | What happens |
| --- | --- |
| Automatic | Walking within 0.6 m of the plate or leaf presses the plate with an elbow. Send `request` with `motor` |
| Push side, no latch or a push bar | The player turns a shoulder and walks through at up to 0.80 m/s. Send `request` with `open` when the load is 0.30 m from the leaf. The load does not touch the leaf |
| Latched, load up to 15 kg and 600 mm | E rests the load on a hip for 0.90 s while one hand turns the handle. `sync` the load from 2 hands to 1 for that time, which frees the left hand for the existing door grip, and then back to 2 |
| Latched, heavier or larger | The handle is refused with "Put it down or get the door held". Someone else, a wedge or an open door solves it |
| Locked | Access rules are unchanged. The card is not reachable with a load over 15 kg |

All of this is new. Today every leaf and automatic plate needs one free hand, so a player with both hands full cannot open any door. The hook is `DoorHandling.request(key, revision, actor, serial, action)`. Read the revision again before each request, because an old one is refused. Until a request is accepted, the closed leaf stops the load. The distances are chosen.

A resident who is already within 3.0 m of a door and facing it holds it for a loaded player, for up to 6.0 s. Today `door-handling/residents.ts` holds a door only for another resident on a route within 2 m, for at most 2 s. Milestone 4 adds the loaded player as a second case.

Glass, walls and people are solid to a load. The controller's `solid` filter leaves people out, so the box sweep needs one that includes them. Above 0.30 m/s, a touch emits `bumped` with the surface, object, mass and speed, at most once every 0.25 s for each surface. If either side has a registered part, also call `DamageModel.contact`. A plain wall has none, so nothing marks it today. A person who is bumped steps aside and reacts through their own system. The load does no attack damage.

Buildings are entered by walking through a portal, which `src/interiors.ts` scans for. Nothing there asks about the hands, so the swept box alone decides whether a load fits. The walls and stairs in `Physics` are replaced on that update, so test the box once against the new room. If it overlaps, step the player back along their last clear positions. The activity request `enter` is used only for vehicles and cabins. It is refused with anything in the hands, and that stays true.

On a flight from `Physics.stairs`, the load stays level and rises with the pelvis, smoothed over 0.15 s so it does not click up each step. Going down, the head tilts to one side to see the next step. Stairs never trip the player.

### Heaving at something too heavy

E on a pair object with nobody helping starts a heave, not a lift. The near end rises 0.12 m over 0.50 s, stays for 0.30 s and goes down over 0.40 s. The far edge stays on the floor. One line appears, "This needs someone on the other end", at most once every 10 s. Movement cancels it at any time and lowers the end within 0.15 s. If a bed still has bedding or a shelf is still loaded, the owner's own refusal is shown instead.

### Asking someone to help

There is no "recruit" prompt on the couch. The player talks to a person and can ask for help when a pair object heaved in the last 5 minutes is within 15 m. The line is "Could you grab the other end of this couch?"

The answer comes from the person, in this order. The first match wins.

1. No, if they are under 16, hurt, asleep, working a post they cannot leave, already carrying something, or have no route to the far end. They say which it is.
2. No, if their relationship stage is `rival`.
3. Yes, if they live with the player or with the object's owner, if their stage is `friend`, `close friend` or `partner`, or if they are a residence volunteer or mover on duty at this address.
4. Anyone else within 30 m says yes when a value drawn from the save seed, their ID and the date is below 0.35. Asking again that day gives the same answer. 0.35 is chosen.

If the player neither owns the object nor has permission, `ask()` passes that fact to the crime owner, which decides whether the helper refuses or reports it. Gossip carries only the station shove story, so nobody else hears of a refusal or favour.

**Facts.** Convert the numeric city ID with `residents.resolve('city', id)`. Read the stage with `relationships.read(from, 'player')?.stage`, where no record means `stranger`. Residents have ages: 5 to 17 where the duty is `school`, otherwise 18 to 65. An entry in `encounters.active` or the crowd's flee list means no. The game has no fact today for living with the player, volunteers, movers on duty, or things in a resident's hands other than a grip record. Those rules do nothing until their owners exist, and the fixture injects the facts.

**The favour.** When the pair first set the load down after moving it at least 2 m, call `relationships.apply` once with a `move` entry, the helper as actor and `player` as subject. It already adds 3 liking, 2 trust and 1 favour toward the helper, and 1 liking back. Serials are consecutive for each producer. On `stale`, read again and retry once.

**The question.** `talk()` in `src/connections.ts` builds a list of `Choice` entries. Add this one beside those from `devices.conversation`, with the rules above behind `ask()`. The player can talk only to a resident in `crowd.selected`, with a numeric city ID, within 3 m, not driving, seated or in an encounter. A body made by an activity cannot be asked. The 30 m in rule 4 is measured from the resident to the object.

**The walk.** Use `nav.plan` and `nav.guide` at the default 1.33 m/s, as `messaging-backend/travel.ts` does. That example refuses residents with a route or a seat, and anyone indoors. This item must also support indoor starts and residents on a route. When a guided trip ends, navigation deletes the entry in `crowd.guidance`, and a resident with a route jumps to their timetable position. So this item keeps its own entry there from arrival until farewell, then plans a trip back to the route and releases them. If that trip fails, release them only when out of the player's view.

The helper puts away what they hold and stands ready. They wait there 60 s, then say they have to go.

### Lifting together

When the helper is ready, E at the free end starts the lift. Reserve both grip sets first. If either reservation fails, neither person bends.

| Time | Player | Helper |
| --- | --- | --- |
| 0 s | Turns and bends | Bends and says "Ready" |
| 0.58 s | Hands on | Hands on |
| 0.90 s | Braced | Braced |
| 1.00 s | Both ends leave the floor on the same step | Same |
| 1.60 s | Carry height, movement allowed | Same |

The times are chosen. One person can stop the lift before 1.00 s by moving, and both let go with the object still on the floor. The object is one physics root with one rated carrier binding, as `furniture-asset-contract` requires. An inventory place holds one actor, so the player is recorded as the holder with `lift: 'pair'`, and the helper only in the carry service and the two-person grip. The legal owner does not change.

### Walking a long load

Let P be the player's position, H the helper's, r the flat unit vector from P to H, and D the distance between them. D is the object's length plus 0.90 m, so 3.00 m for the 2.10 m test sofa and 2.93 m for a queen mattress. 0.45 m from a grip to a body centre is chosen to leave room for bent arms.

The player always steers their own end with the normal movement keys. The helper answers:

1. The player asks for velocity v, at most the pair cap.
2. The helper takes the part along the load, (v · r) r, so the length never changes.
3. If v · r is above 0, the player is pushing and the helper is walking backward. The helper adds sideways speed, up to 1.0 m/s, to bring the load in line with v.
4. If v · r is 0 or less, the player is pulling or stepping sideways. The helper adds nothing sideways. The load follows round behind, or swings about the helper.
5. Correct any length error by moving the helper, at most 0.01 m a step. If the error passes 0.10 m, both stop.

Pushing at right angles to the load swings it about the helper. At the sofa's 0.980 m/s that is 0.327 rad/s, or 4.8 s for a quarter turn if the player stays square to it. With one fixed direction held, the swing slows as the load comes into line.

Each carrier stands at an angle φ from the load's long axis, from −75° to 75°, and moves to the nearest clear angle at up to 1.2 rad/s. Sweep both capsules and the object's collision boxes, at most four, as one candidate. If it is blocked:

- try a smaller helper sideways move, at half and then zero;
- then slide the player along the contact;
- then stop both people.

After 0.40 s stopped with input held, the load is **jammed**. The helper looks at the contact and says one useful line, such as "Your side's catching", at most once every 6 s. Pulling back is always allowed if the earlier position is still clear. Keep the last 2.0 m of clear pair positions at 0.05 m spacing for this.

### Turning the load

Left click uses the held thing, and for a pair load that means turning it. Each click asks for the next pose that the object's grip set allows, in the order flat, on its side, on its end, and back to flat. Turning takes 0.90 s for a roll and 1.40 s to stand it up, both chosen. Sweep the whole turn first. If it does not fit, the helper says "Not enough room to turn it here" and nothing moves. Moving during a turn waits until it ends, and T cancels it by reversing.

| Object | Flat, width × height | On its side | On its end |
| --- | --- | --- | --- |
| Test sofa, 2.10 × 0.90 × 0.85 m | 0.90 × 0.85 | 0.85 × 0.90, on its back | 0.90 × 0.85 footprint, 2.10 high |
| Queen mattress, 2.03 × 1.52 × 0.25 m | not allowed, it sags | 0.25 × 1.52 | not allowed, it folds |

An opening fits a pose when the pose is at least 0.02 m narrower on each side. The helper looks up to 3.0 m ahead along the direction of travel. If only another pose fits the next opening, they say so: "On its back, I think." If none does, they say "That's not going through there".

Worked examples:

- **Entry door, 0.914 m.** The sofa flat needs 0.94 m and does not fit. On its back it needs 0.89 m and fits with 0.032 m real clearance on each side.
- **Inside door, 0.813 m.** The sofa does not fit either way. If the object lists removable feet, E on it while it is on the floor takes them off in 6.0 s. Without its 0.10 m feet the sofa is 0.75 m on its back, needs 0.79 m and fits. The feet stay with its record.
- **Mattress on its side.** It needs 0.29 m and passes every door at least 1.77 m high.
- **Stair corner, 1.10 m into 1.10 m.** The longest straight object of width w that turns level here is 2√2 × 1.10 − 2w. That is 2.61 m for a queen mattress of 2.03 m, so it turns. It is 1.41 m for a sofa of 2.10 m on its back, so the sofa must be stood on its end on the landing.
- **Standing the sofa up** needs √(2.10² + 0.85²) = 2.27 m of height, plus 0.02 m at the floor and the ceiling. It is possible under a 2.40 m ceiling and refused under 2.30 m.
- **Standard elevator, 2.055 × 1.332 m inside.** The sofa on its end fits with both people. A queen mattress on its side is 2.03 m long, which fits along the car only with both people beside it, so carriers may use φ up to 90° inside a car. This is only a `fits` test for now. The present elevator, `Interiors.choose()`, has no car. It moves the player alone to 1.59 m in front of the doors on the chosen floor. Until `building-elevators` supplies a car, a solo load goes along if its box is clear at that point. Otherwise, and for every pair load, the picker refuses with "That won't fit".

### Stairs with two people

The lower person carries more. For tiredness only, use 0.60 of the mass for the lower person and 0.40 for the upper one. The speed cap stays at half each. Whoever is ahead at the bottom goes first.

On a flight the object pitches with the line between the two grips, up to 0.70 rad, eased over 0.30 s. Keep each end at least 0.10 m above the treads. Test headroom with the pitched boxes. On a half landing the pair turn the mattress by steering. They stand the sofa up with a click, shuffle it round at up to 0.40 m/s, lay it back and go on. If a person is on the landing, the helper asks them to step out, and the pair wait.

### Setting down and breaking up

T with a pair load means "set it down". The helper says "Down", both lower for 0.80 s, and the object is released when all its supports touch. The player's cap ends on that update. If the load is moving at more than 0.5 m/s, the player lets go and is free in 0.10 s, as when alone, and the helper lowers the other end over 0.50 s.

On a flight nobody can set a couch down flat. T is answered with "Not on the stairs", and a second T within 1.0 s lets go. The object then slides by physics. The helper steps to the nearest clear side and is never pinned under it. Contact with people below goes to `DamageModel` once for each person.

After a set-down the helper stays within 4 m for 60 s. E at an end lifts again. Saying thanks, or walking more than 25 m away, ends it.

## States and edge cases

The states are `free`, `heaving`, `lifting`, `carrying`, `lowering`, `released`, and for a pair also `asking`, `joining`, `turning` and `jammed`. Every token carries the owner, session, generation and object revision.

- **Late results.** An animation, navigation or stream result for an old token is dropped.
- **Two causes in one step.** A release beats a cap update, and a knockdown beats a set-down.
- **Player hit.** A light hit rocks the load and keeps it. A knockdown, arrest, faint or death lets go on that step.
- **Helper hit, called away or gone.** Their end lowers over 0.50 s if they can still stand, and drops if they cannot. The player's end follows and never pulls the player. The cap ends when the player's hands open.
- **Tired helper.** After 5 minutes of carrying, or 3 falls, they ask for a rest, set down normally and can be asked again after 60 s.
- **Object damaged or changed.** If a box bursts, its own item releases the lift and its contents fall. A changed mass is read on the next step.
- **Water.** Only Silver Lake can be swum in, and the code has no depth value. A solo load is let go on the step when the controller is about to set `swimming`. A pair stops at the edge.
- **Moving floors.** Walking onto an ION train needs no activity request, so a solo carrier can board. Buses are the same wherever they can be walked into. Pair loads are refused on both with "That won't fit". A load carried on a moving platform uses the platform's velocity.
- **Ice and mud.** Those owners' caps combine with this one, and the lowest wins. A slip that knocks the player down lets go.
- **Wheels.** Putting a load onto a dolly calls `LoadService.load` and ends the carry. Pushing the dolly belongs to `push-wheeled-things`.
- **Pause, menus and map.** Time stops for the carry as for the player. Fast travel is refused with a pair load. A solo load travels when the `travel` request passes `keep: 'keep'`, which `can()` accepts for kind `prop`.
- **Teleport.** The controller calls `reset()` on a teleport. Test the box at the new place, keep a solo load if it is clear, and otherwise put it on the nearest clear floor. A pair load stays at its last clear position.
- **Save and reload.** The game does not save where the player stands, so a reload starts at the arrival point. A solo load is saved in the hands, by object ID, with its `lift` field and pose. On load, attach it there before the first controller step, with the cap. If it does not fit, put it on the nearest clear floor. For a pair object, this item's own saved record keeps the last clear position with a floor under the full base, updated every 2 m and at each stop. On load, one inventory move sets the object down there. The helper's offer is not saved. Lifting and lowering save as the last committed state.
- **Streaming.** Do not unload a room or tile within 8 m of either end. If the ground ahead is not ready, stop the pair there and show nothing.
- **Teardown.** Release the cap, drain, grips, reservations and helper once each. Starting the feature again leaves no old listener.
- **Failed start.** In `feature-modules`, an exception in one feature's `setup` stops every feature and the map. Setup must catch missing data itself, disable bulky lifts, log one warning and return normally. An exception in `update` stops this feature and its dependants, so the stop handler does the teardown above.
- **Slow listeners.** Inventory calls its listeners inside each commit, and so does this service. A listener only marks work for the next step.
- **Unknown grip.** `start`, `join` and `turn` return a named refusal for an unknown object, socket or pose.
- **Input devices.** Touch and controller send the same actions. The stick's size scales speed below the cap.

## Interfaces

Put code in `src/things/carry-heavy-objects/`, tools in `tools/things/carry-heavy-objects/` and sounds in `public/assets/things/carry-heavy-objects/`.

`CarryService` offers:

| Call | Meaning |
| --- | --- |
| `rate(object)` | Mass, boxes, allowed poses, people needed and a refusal reason |
| `start(actor, object, plan)` | Begins a rated lift. Used by `Pickup` after contact |
| `ask(actor, helper, object)` | Runs the answer rules and returns yes or a reason |
| `join(helper, object, socket)` | Reserves the far end. Jobs use it for a crew member |
| `turn(token, pose)`, `setDown(token)`, `letGo(token, cause)` | As described above |
| `read(actor)` | State, mass share, cap, level, partner, pose and jam contact |
| `fits(object, pose, opening)` | Pure test for doors, cars and planners |
| `pace(mass, people, stair, tired)` | The pure speed formula |
| `subscribe(fn)` | Lifted, jammed, turned, bumped, set down, let go and helper left |

**Changes to existing code**

- `player-activity-state/index.ts`: the `bulky` field on a load of kind `prop` and its four refusals. `enter` does not change. Add tests for the default of `false`.
- `player-controller`: the `pace` request in `requests.ts`, and a swept attachment box beside the capsule. The box is used by the real move in `step.ts` as well as by `probeMove` and `canStand` in `controller.ts`. Without an attachment every result must be the same as before.
- `inventory-and-ownership/graph.ts`: the `lift` field at the `carried` and `grip` checks.
- `held-props-and-grips`: accept a `lift` place in place of the `size` and `capacity` limits, and the two-person grip.
- `door-handling`: the loaded player's requests, and the hold in `residents.ts`.
- `src/input.ts`: report a refused jump. `src/connections.ts`: the T test and the help `Choice`. `src/interiors.ts`: the box test after a room change and in `choose()`.
- `src/main.ts`: `walk.carry`, from Milestone 1, and a `registerCapture` adapter for the harness fixtures.
- Keep these passing: `controller`, `ownership`, `routes` and `sole` `.test.mjs` in `src/things/player-controller/`; the check scripts in `tools/things/` under `player-controller`, `player-activity-state`, `inventory-and-ownership` and `held-props-and-grips`; `tools/things/physics-and-ragdoll/throws.mjs`; `tests/play.mjs` and `tests/contact.mjs`.
- Text goes in `src/things/localized-text-system/messages.ts`, with French left `null` until translated.

**What this item needs, and what it does without it**

None of these items is built today. All have specs except `sprint-and-stamina`.

| Item | Hook | Until it exists |
| --- | --- | --- |
| `pick-up-and-hold` | `Pickup.plan`, `begin`, `release` | None. It must be built first |
| `furniture-asset-contract` | `points`, `reserve`, rated team grip | Fixtures supply the same records. No city furniture can be lifted |
| `building-elevators` | A car with a floor and doors | The floor picker rule described above |
| `moving-boxes-dollies-and-pallets` | `pace` request, box mass, four sockets | Build the request here and use a fixture box |
| `sprint-and-stamina` | `drain`, `level` | The private level described above |
| `locomotion-gaits` | `limit(owner, reader)`, stair cap | The present controller and `pace`. Do not apply two stair factors: when its stair cap exists, the lower one wins |
| `group-walking-and-formations` | `follow(id, target)` between lifts | The helper stands and waits |
| `place-and-drop` | `check`, `put`, `placed` | T as described |

**What dependents get**

- `quest-help-moving` and `job-mover`: `join` for crew, `fits` for route planning, and `bumped` events for scratches. They own pay, blame and wrapping.
- `heist-steal-the-mascot`: a solo or pair load with an owner. Whether a witness notices it is that item's rule.
- `carry-people-and-animals`: `pace`, the drain, `bulky` and the attachment box. It supplies its own grips, body and limits.
- `carry-and-throw-street-props`: the same rules for signs and newspaper boxes.
- `beds-and-bedroom-furniture`, `home-electronics`, `office-furniture`, `tables-and-chairs-home`, `home-workshops`, `storage-and-shelving-home`: register a grip set with two ends and allowed poses. For home electronics both people start its work time W together after contact. Storage may use `start` on a fallen unit, which takes 1.40 s to stand up.
- `sleds-and-toboggans`: `pace` with the sled's mass.

## Coverage

Every eligible object in the map uses this rule. At finish, a data audit lists every catalogue object with a two-hand or team grip and its class: solo, rated solo, pair or refused with a reason. No object may be missing. Objects from later items are covered on registration.

It works outdoors, in every enterable interior and in stairwells. Places that must be shown working are the Village 1 west dock, a residence room door and stairwell, a house entry, and an apartment corridor and core. If an interior does not exist when Milestone 8 is built, use the test bay and record that place as waiting on its item, not as covered.

Residents may call the same service for their own carries. Off-screen residents do not simulate carrying.

## Art direction

A person carrying weight looks shorter, wider and slower. Knees stay bent by an extra 0.10 rad at 10 kg and 0.22 rad at 30 kg, steps shorten to 85% and 70% of normal, and the torso leans back to balance. Values change evenly with mass between those points and are constant outside them. They are chosen and tuned in Milestone 8. The feet must not slide: the stride phase follows metres moved. A pair's footfalls are half a cycle apart.

For the quality bar use the approved character and animation from `character-animation`. This item adds no mesh, texture or material, so the art budget is 0 triangles, 0 draw calls and 0 MB of texture. The worst visible case is one pair and three other loaded people, all bodies already drawn. A held object keeps its near detail, so no reduced-detail image is added.

Sounds are eight short original recordings, mono 48 kHz, no more than 0.6 MB in all: two effort grunts, two breaths, one wall scrape, one frame knock, one heavy set-down and one furniture drag. They play through `AudioService` on the effects bus, from the body or the contact, with at most three at once. Helper lines are captions only until `voice-pipeline` supplies a voice.

## Milestones

```json
[
  {"title": "One box slows the player and letting go frees them", "goal": "Add the bulky rule, the speed formula through the pace request, the run and jump refusals, the T test, the attachment box, same-step release and walk.carry, shown with one 13.5 kg box."},
  {"title": "Fridge, microwave, TV, chair and bicycle carry properly", "goal": "Add the saved lift field that leaves worn gear out, the heavier lift timings, the carry poses and the refusals for objects that are too large or heavy."},
  {"title": "Weight tires the carrier and shows in the body", "goal": "Add the drain by mass and climbing, the private level, the sinking pose, breathing and exhaustion that never forces a drop."},
  {"title": "Loads meet doors, walls and stairs", "goal": "Add door handling with full hands, a resident holding the door, wedging, wall contacts, falls, the box test when a room changes and solo carrying up and down flights."},
  {"title": "Someone takes the other end of a mattress", "goal": "Add the heave, asking in conversation, the helper's answer and approach, the shared lift, level walking with one physics root, and set-down."},
  {"title": "Two people steer a sofa through a door", "goal": "Add pair collision, jams and backing out, turning the load on its side or end, removable feet, the opening fit test and the helper's spoken advice."},
  {"title": "Two people take furniture up a stairwell", "goal": "Add pitched carrying on flights, landing turns, elevator fit, letting go on stairs and every way a helper can leave."},
  {"title": "Every heavy object in the city uses the rules", "goal": "Finish save and reload, streaming, the city-wide object audit, real residence and house places, tuning against footage and the performance limit."}
]
```

## Acceptance checks

None of these checks has been run. The numbers come from the code and the tables above. All except check 25 use the existing `capture-harness`. It replaces `performance.now`, so it cannot measure time spent.

**Lab.** Use the lab position from the boxes spec: feet at 588.2 m east, 172.3 m south, −2.1355 m, yaw 0, facing north, `when` 2026-06-16T12:00:00-04:00, Clear, 960 × 600, seed 138. The normal view is the harness `player` camera at pitch 0.18. The wide view is a `follow` camera on the player with offset (13.66, 12.04, 13.39) m and angles (0.695, 0.489). The harness fixes such cameras at 56°, so a 72° view is not possible.

`walk.carry` is delivered by Milestone 1 and grows with each later one, on localhost with `?qa` only. It lays a flat floor, resets a scene from a seed with a separate inventory, places objects and people, reads the service and forces the facts, stage, age and draw used by the answer rules. The player has the 5,900 g of starting gear unless a check says otherwise. People are real residents with numeric city IDs, held in `crowd.selected`, so `talk()` works on them. Navigation does not know the lab floor, so the fixture supplies the helper's path. Check 23 tests real navigation.

**Test bay.** The fixture stands on the lab floor. Its door wall is 4.0 m north of the start, at 168.3 m south, with an opening centred on 588.2 m east. The opening is 0.914 × 2.134 m unless a check changes it. The stair bay replaces the wall. It has two flights of nine 0.175 m risers and eight 0.28 m treads, 1.10 m wide with a 0.10 m well, a half landing 2.30 m wide and 1.10 m deep, and a 2.40 m ceiling above the landing. The first flight begins 2.0 m north of the start. Milestone 4 delivers the bay. Its walls and treads are static physics bodies. Add its flights to `Physics.stairs` and its landing and top floor to `Physics.interiorHeight`, because `height()` otherwise returns the terrain. `interiors.ts` replaces both on a room change, so set them again after one, and restore them when the bay is removed. Confirm that the area is empty first. In checks 16 to 21 the player starts at 176.3 m south, because the helper stands 3.00 m ahead.

1. **Milestone 1, normal view.** Start with the 13.5 kg box in the hands. Hold W and Shift from 0 to 3.0 s. Speed settles at 1.538 m/s and never passes it. The controller reaches it after 0.30 × 1.538 / 1.93 = 0.239 s, so the distance is 1.538 × (3.0 − 0.120) = 4.43 m, within 0.05 m. The state is never `running`.
2. **Milestone 1, edge case.** Keep W and Shift held and press T at 3.0 s. The box leaves the hands at 3.10 s, within one 1/120 s step. On that update `bulky` is clear and no carry cap remains. The player reaches 5.8 m/s within 0.25 s after it, the ramp being 0.30 × (5.8 − 1.538) / 5.8 = 0.220 s. Repeat with Space tapped at 2.9 s. There is no jump before or after the release. Call `Recovery.limit()` during a carry, which sets `Walker.pace` to `Infinity`. The cap is still there on the next step.
3. **Milestone 1, wide view.** At 2.0 s of check 1 the wide picture shows one person walking upright behind a box with both arms on it, and no gap between the arms and the box. With no load, the player controller's own tests give the same results as before.
4. **Milestone 2, normal view.** Lift the 17 kg fridge from the floor 0.70 m ahead with E at 0 s. Contact is at 0.58 s, it leaves the floor at 0.76 s and movement begins at 1.40 s, each within one step. Inventory accepts 17,000 g in the hands and 5,900 g elsewhere. Hold W. The speed is 1.417 m/s.
5. **Milestone 2, wide view.** Place five people-sized fixtures 1.5 m apart holding the microwave, a 1,120 mm TV, a desk chair, the bicycle and the tall fridge. From the wide view and from the front, every palm is within 15 mm of its socket, no finger is in front of a load, and no load passes through a body. If the bicycle pose has no owner yet, use its fixture and record the final pose as waiting.
6. **Milestone 2, edge case.** Loads of 30,000 g and 1,200 mm lift. Loads of 30,001 g or 1,201 mm are refused for one person and leave no reservation. With 20,000 g of other gear the 17 kg fridge still lifts, and picking up one more gram of gear is refused with `carried`. Export the journal and replay it through `graph()`. The same places come back and nothing is rejected. An older journal gives the same result as before.
7. **Milestone 3, normal view.** Set the level to 100. Hold W with the 17 kg fridge while the fixture turns the camera at 0.472 rad/s, which gives a circle of 3 m radius. The level is 56.8 at 30 s, from 100 − 30 × 1.44, and 0 at 69.4 s, within 0.5 s. The speed is then 1.417 × 0.85 = 1.204 m/s. The load has sunk 0.06 m and is still held at 90 s.
8. **Milestone 3, wide view.** Put three carriers side by side at levels 100, 20 and 0. The sinking is 0, 0.03 and 0.06 m, and the order can be told from the picture without a meter. Repeat with a fake stamina owner. Only its meter is drawn, and the private level is gone.
9. **Milestone 3, edge case.** At level 0 press T while standing. After the release the carry cap is gone although the level is below 20. Loads of 1.0 and 5.0 kg drain 0 for 60 s. Standing still with 30 kg drains 0.
10. **Milestone 4, normal view.** The bay binds its door through `DoorHandling.bind`, since only bound doors answer requests. Carry the 13.5 kg `box-m` north through it, unlatched, on the push side. The speed falls to 0.80 m/s in the doorway and returns to 1.538 after it. The box never overlaps the leaf or frame. With a latched door and the 9.62 kg microwave, E opens it after a 0.90 s hip rest. With the fridge, E gives the refusal line and nothing moves. Put a resident 2.5 m from the door, facing it. They hold it, and the fridge goes through.
11. **Milestone 4, wide view.** Take the fridge up the first flight. The speed is 1.062 m/s along the ground, so the 2.24 m run takes 2.11 s, within 0.10 s once at speed. Going down it is 1.417 × 0.85 = 1.204 m/s. The load rises smoothly, with no step larger than 0.03 m between frames at 60 per second.
12. **Milestone 4, edge case.** Walk a 1,120 mm TV at an opening 1.00 m wide. The player stops, the picture shows the TV touching both sides, and the feet do not pass it. Back out with S. Then walk off a 0.61 m ledge with a box. It is let go at landing. From 0.60 m it is kept.
13. **Milestone 5, normal view.** Stand a queen mattress on its side along the north line. Press E alone. The near end rises 0.12 m and is back on the floor at 1.20 s. Place a resident with stage forced to `friend` 5 m away, walk to within 2.4 m facing them, talk and choose the help line. The answer is yes. Once they are ready, press E. Both ends leave the floor at 1.00 s on the same step. Hold W. The pair move at 1.132 m/s, and the distance between the carriers stays 2.93 m, within 0.01 m.
14. **Milestone 5, wide view.** At 3.0 s of the walk the wide picture shows two people, one walking backward, with four hands on the mattress. There is one physics root in the lab. T while standing lowers it in 0.80 s, and the player's cap ends on that update.
15. **Milestone 5, edge case.** Ask in turn a resident forced to `rival`, one whose hands the fixture marks full, one with the age forced to 15, and a stranger with the draw forced to 0.34 and then 0.35. The answers are no, no, no, yes and no. Each no has a spoken reason. Move the player at 0.80 s of the lift. Both people let go, the mattress has not moved and no reservation remains.
16. **Milestone 6, normal view.** Carry the 45 kg sofa flat toward the 0.914 m opening. At 3.0 m from it the helper says to turn it on its back. Click. The roll ends after 0.90 s. Hold W. The pair pass at up to 0.980 m/s with at least 0.030 m of real clearance on each side when centred, and no box overlaps the frame.
17. **Milestone 6, wide view.** Start again 0.10 m to the left of centre. The load touches the frame, stops, and after 0.40 s the helper names the side that is caught. Hold S for 1.0 s and the pair back away by the way they came. In the open, with the load along the north line and the camera still, hold D for 4.8 s. The turning rate is 0.327 × cos(angle) rad/s, so the load has swung 66°, within 5°, and the helper has begun to follow.
18. **Milestone 6, edge case.** Change the opening to 0.813 m. The helper says it will not go. Set the sofa down, take off its feet in 6.0 s and lift again. On its back it passes. `fits` returns true for widths of 0.79 m and false for 0.789 m. In a room with a 2.30 m ceiling, standing it on its end is refused.
19. **Milestone 7, normal view.** Take the queen mattress up the first flight, round the landing and up the second. The speed on a flight is 0.849 m/s, so each 2.24 m run takes 2.64 s, within 0.15 s once at speed. Nothing overlaps a wall. The pair do not have to let go at the corner.
20. **Milestone 7, wide view.** Take the sofa up with the bay's near wall hidden in the picture only. Each run takes 2.24 / 0.735 = 3.05 s, within 0.15 s. The pair stand it on its end on the landing, move it round and lay it back. If no clear path exists for both bodies, change the carrier angles or grips, not the wall sizes, and record the final values.
21. **Milestone 7, edge case.** On the first flight knock the helper down. The sofa slides by physics, the helper is not under it, and the player's cap is gone once their hands open. Repeat with the helper called away on the flat. Their end lowers over 0.50 s. Press T once on a flight. The pair keep hold and a line appears.
22. **Milestone 8, normal view.** At the Village 1 west dock, player at −674.253 m east, −207.610 m south, feet at 8.7502 m, yaw −2.6663, pitch 0.12, `when` 2026-09-05T10:00:00-04:00, Clear, seed 138. That pose faces the dock wall, more than 3 m away. Walk at it with a 13.5 kg box. The player and box stop at the wall and do not climb the 1.171 m platform. Start again with yaw 0.4753, facing away. Hold W for 3.0 s, which is 4.43 m as in check 1 and ends near −676.28 m east, −211.55 m south. Set the box down. Repeat in a real residence room door, stairwell, house entry and apartment core, each where it exists.
23. **Milestone 8, wide view.** At the dock use a `fixed` camera at −679.932 m east, −206.937 m south, 5.0 m above the sidewalk under it, with angles (−1.453, 0.61). The fixture places two loaded people, a mattress and, 8 m from it, one real resident without a route who is forced to say yes. The resident reaches the far end through `nav.plan` and `nav.guide` and never jumps more than 0.10 m in a step. All of them can be told apart, and nobody walks through a load.
24. **Milestone 8, edge case.** Save and reload with the fridge in the hands, during a lift at 0.60 s, during a pair carry on a flight, and jammed in a door. Use the normal inventory, because the lab's is not saved. The object exists once each time. The player is at the arrival point. The first load is in the hands there with a cap of 1.417 m/s. The pair objects are on clear floor where they were last set, with no helper. Run the audit. Every object with a two-hand or team grip has a class and none is missing.
25. **Milestone 8, performance.** On Ralph at 960 × 600, in an ordinary `?qa` session outside the harness, run check 20 and three solo carriers for 60 s, after 10 s of warming up. First measure the same scene with the item turned off, since no baseline exists. The item adds no more than 0.35 ms to the median main-thread frame and 0.80 ms to the 95th percentile. Both limits are chosen. It adds 0 draw calls and 0 triangles. After 50 lifts and releases there are no extra bodies, listeners or reservations.
26. **Milestone 8, feel.** Time at least three carries each from footage of a game with a heavy solo carry and one with a two-person carry. Record the link, time in the video, frame rate and frame counts for lift, first step, set-down and return to full speed. Change a chosen time by editing this spec, with its source.

## Out of scope

- Choosing, reaching for and holding ordinary items: `pick-up-and-hold`. Exact placing: `place-and-drop`. Throwing: `throw-objects`.
- Boxes, dollies, carts and pallets: `moving-boxes-dollies-and-pallets`. Pushing them: `push-wheeled-things`.
- Mounting a bicycle, walking it, lifting it to the shoulder and its pose there: `bike-and-scooter-mounting`. Its speed and tiredness are here.
- Carrying people and animals: `carry-people-and-animals`.
- The stamina meter, its growth and refill: `sprint-and-stamina`.
- Models, masses and grips of loads: their own items. Dragging furniture: `furniture-interactions`.
- Trucks, wages, complaints and wrapping: `job-mover` and `box-trucks-and-moving-rentals`.
- Teams of three or more, straps, pianos, back injuries, and a second human player on the other end.
