# Handing items to people and taking items from them

## Summary

The player holds out what is in their hand to a resident by holding E, and the resident takes it or visibly refuses. A resident can hold something out too, and the player takes it with one press of E. Both people have a hand on the same object for 0.30 s, and only then does it change hands. One service then records the correct owner, history and feelings for a gift, a delivery, a return, a loan or a stolen item. The food, courier and satchel hand-overs already in the game run through this service.

## References

This spec was traced on a computer that cannot run the game or video. Frame counts come from the authors of sibling specs. Every other feel value is marked chosen and must be compared with footage in milestone 1.

- [A Multimodal Data Set of Human Handovers](https://arxiv.org/abs/2304.02154), Khanna, Björkman and Smith, 4 April 2023, text read. In 8,672 handovers of a baton by 13 pairs, the time from the taker's first contact to the giver's release is close to 500 ms and grows with weight. The quickest row for the normal baton is 398.5 ± 136.4 ms. Take the shared hold and its longer form for a heavy object.
- [Investigating Human-Human Approach and Hand-Over](https://mediatum.ub.tum.de/doc/1188583/59219.pdf), Basili and others, 2009, text read. People handing over a 210 g bottle stood 1.16 m apart on average, and the matching table height was 1.2 to 1.3 m. Take the distance and the height.
- [Red Dead Redemption 2 coffee](https://tenor.com/view/arthur-morgan-arthur-morgan-coffee-red-dead-redemption-2-gif-17671410240397805630), 27 April 2025, 34 frames at 10 fps. The author of [held props and grips](held-props-and-grips.md) counted 0.60 s for each arm interval. Take the unhurried arm speed.
- [Red Dead Redemption 2 moving contact](https://tenor.com/view/your-alright-boah-horse-arthur-pet-horse-red-dead-redemption2-gif-16615644), 18 March 2020, 26 frames at 16⅔ fps. The same author counted 0.84 s out and 0.60 s back. Take the slower reach toward another body.
- [Half-Life: Alyx bottle grip](https://tenor.com/view/beer-bottle-handpose-hand-pose-gif-19586319), 16 December 2020. The author of [pick up and hold](pick-up-and-hold.md) counted a 350 ms lift. Take fingers that close on the real surface.
- [Civic honesty around the globe](https://www.science.org/doi/10.1126/science.aau8712), Cohn and others, Science 365, 2019. More than 17,000 wallets were handed in across 40 countries. Take only that returning a wallet is ordinary and welcome.
- [Turnkey Desk](https://uwaterloo.ca/student-life-centre/turnkey-desk), University of Waterloo, undated page read on 24 December 2026. This desk runs a lost and found. The later lost-and-found item uses it as a recipient.
- Current code, read on 24 December 2026: [connections](../../src/connections.ts), [satchels](../../src/satchels.ts), [city state](../../src/city-state.ts), [grips](../../src/things/held-props-and-grips/index.ts), [rights](../../src/things/inventory-and-ownership/rights.ts), [arbitration](../../src/things/interaction-arbitration/index.ts) and [relationships](../../src/things/relationships/index.ts).

## Player experience

I walk up to someone I know outside Tatham Centre with a coffee in my right hand. The prompt still says Talk, with a small second line that says holding E will hold out the coffee. A tap talks. I hold E instead, and after a fifth of a second I turn to face them and my arm comes up with the cup upright. They look at the cup, then at me, and their hand meets mine at chest height. For a moment we both hold it. Then my fingers open, they draw it in and thank me.

A stranger might not want it. They glance at the cup, lift an open palm, shake their head and say why in a few words. Asking again gets the same answer.

If I am a step too far away, a person who wants the item steps in to me. If I change my mind, I walk off, press E again or click, and my arm drops with the item still in it.

I lent someone a book and ask for it back. They hold it out, and the prompt says Take book. I press E and take it. If I ignore them for eight seconds they lower it and keep it, without any bad feeling.

I find a wallet and hold it out to its owner, whose face changes. If I hand a stolen book to someone else, they may take it, but it still belongs to the person it was stolen from.

The good version reads clearly with the sound off and the prompt hidden. The bad version pops the cup between hands, lets a hand pass through it, has the resident grab before looking, freezes the player, needs a menu, or says beforehand what a gift will achieve.

## Behaviour and numbers

### Input

1. Keep the existing talk offer in [live.ts](../../src/things/interaction-arbitration/live.ts), with its priority of 100, reach of 2.95 m, allowance of 0.79 m and aim height of 1.34 m. When the player holds a unit that can be offered to the aimed resident, add `policy {duration:0.20,on:'crossing',tap:true}` to that same offer. Do not publish a second E offer on the same resident. Today every adapter from `live.ts` acts on press, so the talk adapter also needs `hold` and `release` and must return `'pending'` from `begin`.
2. A release before 0.20 s talks, so the conversation opens on release. When the hand is empty, talk still opens on press. The 0.20 s is the tap limit that [held item use](held-item-use.md) gives Q.
3. At 0.20 s the hold crosses, talk is discarded and the offer starts. Report `commit` to the resolver before starting the activity token or opening the panel. Otherwise the focus change cancels the press. If another target wins during the hold, the resolver ends the press and neither action runs. After crossing, E can be let go and the offer stays up, chosen for touch players.
4. The prompt shows the existing Talk line. A second line reads "Hold: hold out {item}", using the localized item name. The French line is "Maintenir : tendre {item}". A winner carries one label today, so milestone 1 adds the second line to the prompt. Never show the likely answer or any reward.
5. While the player's arm is out, E offers "Lower {item}" with priority 240, which `live.ts` already treats as a continuation. Give it `intent:'cancel'` and the running token as context, because activity refuses any other interaction during a `use` token.
6. While a resident is holding something out, E on that resident offers "Take {item}" with priority 215 and acts on press. The 215 is chosen to sit above pet at 210 and below repair at 220. The French line is "Prendre {item}".
7. On touch, the context button uses the same tap, hold and labels. A tap on the scene sends down and up together, so it always talks.
8. This service buffers no E presses. The resolver already ignores key repeat.

### Who can be offered an item

All of these must be true at crossing and again at every update until commit.

- The player passes the existing `Connections.facing` test: strictly less than 2.40 m, with the cosine of body yaw error above 0.55 and the cosine of camera yaw error above 0.40. That test already refuses a resident with a train seat and a seated player.
- The resident is in `crowd.selected` and has a loaded body. Bodies made by an activity, the station or an officer are outside that list.
- The difference between their feet heights is at most 0.25 m, as in the existing exchange. Both stand on the same level or on the same moving support.
- Neither person is falling, swimming, in custody, driving, seated beyond 1.12 m, fighting, fleeing, unconscious or held by another owner. Residents in `encounters.active` or in `crowd.flee` are excluded.
- The unit is a held root in Inventory with an attached grip, is not controlled or tethered, and is not in use. A half-finished sip must end or be cancelled first.
- A sphere of radius 0.055 m swept from each shoulder to the meeting point is clear. The existing hand sweep has this radius but tests only `physics.blocked` and the floor, so the service adds loaded bodies and vehicles.

If the resident fails any of these, talk appears without the second line. The resident is held with `crowd.hold`. It is one number, and `Connections.close` clears it, so close the panel first and set the hold afterwards. Between two residents it holds neither.

### Distance and stepping in

Let `d` be the horizontal distance in metres between the two body centres at crossing. The resident, never the player, closes the gap. The resident steps to 1.10 m if `d` is greater than 1.10, steps back to 0.80 m if `d` is less than 0.80, and otherwise stays put. The 1.10 m lies inside the present 1.12 m exchange limit and close to Basili's 1.16 m average. The 0.80 m is chosen because elbows fold too tightly below it. Walking speed is 1.20 m/s, chosen.

The walking time `w` in seconds is `(d − 1.10)/1.20` when `d` is over 1.10, `(0.80 − d)/1.20` when `d` is under 0.80, and 0 otherwise. At a `d` of 2.39 `w` is 1.29/1.20 = 1.075. At 0.69, the smallest gap the crowd allows, it is 0.092.

The crowd has no stepping service. Each tick puts a walker back on its route, and `Crowd.find` copies a standing resident from its fixed place every 0.228 s. Milestone 1 adds `crowd.stances`, a map from resident ID to position, heading and gait that `find` and `tick` apply last to the one existing entry. Do not use `crowd.guidance`: `find` would add a second entry for a standing resident. Move the stance with `physics.move` and `physics.height`, the calls navigation uses. After `finish`, a standing resident walks back to their place at 1.20 m/s and a walker returns to the route point where `Connections.before` paused them. Then delete the stance. If the way back is blocked for 5 s, chosen, delete it as soon as the player cannot see the resident.

If the resident is not within 0.03 m of the target distance by `w + 0.30` s after starting, end with the outcome `blocked`. The 0.30 s is chosen. Seated residents and staff behind a fixed counter do not step, and take part only when `d` is 1.12 m or less. Beyond that they beckon once and the notice reads "Step closer."

### The meeting point

The meeting point is horizontally halfway between the two body centres. For one-handed items its height is the mean of the two feet heights plus 1.21 m, which is the present exchange height and lies inside Basili's range. For two-handed items it is plus 1.03 m, the shoulder height of 1.374 m less the 0.34 m drop of a paired load, rounded. A satchel keeps its present 1.12 m and its two strap contacts 0.186 m apart.

If either `fitContact` cannot reach the point, move it towards the lower person in steps of 0.02 m up to 0.10 m, then end with `unreachable`. Both values are chosen to allow a kerb.

### Timeline for giving

Time zero is the 0.20 s crossing. Add 0.20 s to get the time from the key press. All blends use the existing `smoothWeight`.

| Time in seconds | What happens |
|---|---|
| 0 to 0.36 | The player turns to face the resident. This is the present satchel giver's turn. |
| 0.12 to 0.62 | The player's arm brings the item to the meeting point. The 0.50 s is chosen, between the satchel's 0.39 s and the coffee's 0.60 s. |
| 0.25 | The resident's eyes go to the item. Chosen. |
| 0.55 | The resident decides. The decision and the terms are final from here. Chosen. |
| 0.55 to 0.55 + w | A willing resident steps in and finishes turning to the player. |
| S | The resident's reach starts at `S = max(0.62, 0.55 + w)`. |
| C = S + 0.46 | Both palms are on the item. The 0.46 s is chosen, shorter than the present exchange's 0.70 s. |
| C to K | Both people hold it. |
| K = C + 0.30 | The transfer commits. The giver's fingers open and the item belongs to the receiver's hand. |
| K to K + 0.36 | The giver's arm returns to rest. Chosen. |
| K to F = K + 0.48 | The receiver brings the item to its carry pose. The 0.48 s is the lift time in pick up and hold. |

The two-handed hold of 0.30 s is chosen. It is below the 500 ms average because players repeat this action, and above the quickest row's mean less one deviation, 398.5 − 136.4 = 262.1 ms. For a unit of 2,000 g or more, or one that needs two hands, use 0.50 s.

| `d` in m | `w` | `S` | `C` | `K` for light items | `F` for light items | `K` for heavy items |
|---|---|---|---|---|---|---|
| 0.80 to 1.10 | 0 | 0.620 | 1.080 | 1.380 | 1.860 | 1.580 |
| 1.50 | 0.333 | 0.883 | 1.343 | 1.643 | 2.123 | 1.843 |
| 2.39 | 1.075 | 1.625 | 2.085 | 2.385 | 2.865 | 2.585 |

Commit happens on the first simulation sample at or after K on which both grips report a fit in the same sample. If that has not happened by K + 0.25 s, end with `miss`. The 0.25 s is chosen.

### Timeline for taking

A resident's offer has its own clock. The resident turns and steps as above, raises the item over 0.50 s, and holds it for up to 8.0 s, chosen as long enough to cross a room. The "Take" prompt appears when the arm arrives.

When the player presses E, time restarts at zero. The player turns from 0 to 0.36 s and reaches from 0.19 s, which are the pick up and hold values. If the player has moved to a new distance, the resident steps with the same `w`. Contact is at `C = max(0.58, w + 0.30)`. At `d` of 1.10 this is 0.58, at 1.50 it is 0.633 and at 2.39 it is 1.375. The reach ends at C. Commit is at C + 0.30 s, or C + 0.50 s for heavy items. The carry pose is reached 0.48 s after commit. A light item at 1.10 m therefore commits at 0.88 s and finishes at 1.36 s.

If the player's hand is already full, the prompt stays and pressing E shows "Your hands are full." The resident holds the item out until its 8.0 s end. Never stow or drop something for the player.

If the offer lapses, the resident lowers the item over 0.36 s and keeps it. A lapse changes no relationship, record or promise.

### Interrupting and moving

- Before commit, any of these withdraws the player from the hand-over: movement input above 0.075, more than 0.06 m of drift from the starting stance on its support, a jump, opening the phone or map, E on "Lower", a primary press before contact, or a failed test from the list above. The first two values are the pick up and hold gates, and equality passes. Activity refuses the phone and a punch while a `use` token runs, so withdraw and end the token before passing on either press.
- On withdrawal the item stays with the person who had it. Both action layers fade over 0.10 s, the existing stop fade. If the item was more than 0.10 m from its carry pose, the holder brings it back over 0.36 s without blocking movement.
- A primary press before contact withdraws, and then the same press is used normally once the arm has faded at 0.10 s. Primary presses from contact until 0.20 s after commit are discarded, chosen so that a late click does not punch a friend. The satchel keeps its present buffered punch.
- From commit onwards neither person is pinned or slowed, and the player can walk, jump or press E at once. The remaining arm motion plays on the upper body only and stops if another action needs the arm.
- The player's camera keeps its present ease to 0.94 rad beside the shoulder at a rate of 5 per second, so that the player's body does not hide the hands. Stop the ease for that hand-over as soon as the player moves the camera. This stop is new. A satchel return never uses this ease: `chase.tick` frames it already, and `tests/return-view.mjs` requires an unchanged yaw.

### Hands and grips

A resident receives in the first free hand, right hand first. A player who receives must have both hands empty, because `Grips.prepare` refuses a reach when either hand is loaded. A satchel always uses the left hand, because its poses and its Inventory provider fix that slot. The receiver uses the hand whose slot Inventory will record.

`Grips.pair` already rejects two hands on the same patch, and the right patch of the cup, phone and book is the same patch for both people. Add a `receive` variant to each one-hand profile, including the nine `life` variants in `orders.ts` that real food uses. It has the same solids, with every patch point, normal, tangent and rotation turned by π about the item's up axis. For a cup, also lower the receive patches by 0.025 m, chosen to separate the two sets of fingers on the 0.15 m coffee. The satchel profiles already have `outer` and `inner` handles. The rocks, sticks and half-chicken boxes have no grip and cannot be offered until their owner adds one.

An item needs two hands when its definition has `hands:2`, its gross mass is over 5,000 g or its longest side is over 600 mm. The parcel fixture must therefore declare `hands:2`. The default books are a two-hand stack, so a single book uses the `closed` variant with `hands:1`. Two-handed solid items use the paired side faces. The giver's palms move 0.06 m along the depth axis towards the giver and the receiver's palms 0.06 m towards the receiver, chosen so that palms about 0.09 m wide clear each other by 0.03 m. For an item less than 0.21 m deep, reduce each shift to half the depth less 0.045 m. If the result is below 0.045 m, the receiver supports the item from underneath with palms up.

Each palm must fit its patch within 0.005 m and 0.05236 rad, the existing limits. No finger may enter the item by more than 0.002 m. The two people's hands may not enter each other by more than 0.004 m, chosen as less than the thickness of a fingertip pad. If closed receiving fingers would exceed that, leave them open by 0.35 rad until commit.

After commit an item with a front faces away from its new holder. From K + 0.10 to K + 0.40 s, turn a phone, wallet, book, laptop or lidded cup by π about its up axis inside the hand, ending in the normal carry variant. The palm stays within 0.005 m of the turning axis point and only the item's angle is free. The 0.30 s is chosen. A parcel and a satchel do not turn.

### What the resident decides

First the service works out what kind of hand-over this is. Use the first line that matches.

1. **Return.** The resident is the unit's recorded owner.
2. **Delivery.** A registered claim names this resident as the recipient of this unit or job.
3. **Agreed terms.** A loan, a sale or an exchange is registered for this unit and this resident. It is never guessed.
4. **Gift.** The player is the recorded owner.
5. **Pass.** The unit belongs to a third person, or to nobody.

Then use the first line below that applies.

1. The resident became unavailable: end with `unavailable` and no line.
2. Return: accept, even when frightened or angry.
3. The relationship stage is `rival`, or trust is below 0: refuse with "I don't trust you with this," the existing line.
4. No free hand or valid grip, or Inventory reports size or capacity: refuse with "My hands are full."
5. Delivery or agreed terms: ask the registered owner. It accepts, or refuses with its own line. An opened lunch keeps "I need an untouched order with a receipt."
6. The resident personally knows the unit was stolen: refuse with "That isn't yours to give." Knowing means that `residents.recall(id,{case})` returns a memory of that Inventory theft case. Memories hold city incident or station bag IDs today, so this line never applies until some owner writes the same case ID in both places.
7. Food that would be a second lunch: refuse with "I've eaten, thanks." Keep the `lunchReceived` test.
8. Gift or pass: use the draw below.

| Item class | Never met | Met | Friend | Close friend or partner |
|---|---|---|---|---|
| Sealed or untouched food and drink | 40 | 75 | 95 | 100 |
| Everyday object up to 500 g and 200 mm on its longest side | 25 | 60 | 90 | 100 |
| Larger object, bag or closed container | 10 | 40 | 80 | 95 |
| Opened food or drink | 0 | 0 | 25 | 60 |
| Weapon, ammunition or explosive | 0 | 0 | 0 | 0 |

All percentages are chosen. Choose the column only by the stage from `relationships.read(resident,'player')`: `stranger` is Never met, `acquaintance` is Met, `friend` is Friend, and `close friend` and `partner` share the last column.

Draw an integer from 0 to 99 and accept when it is below the percentage. The draw is the 32-bit FNV-1a hash of the UTF-8 text `day|resident|unit`, modulo 100, where `day` is `residents.minute()` divided by 1,440 and rounded down. Both IDs are the exact stored strings: `residents.resolve('city',number)` for the person and the JSON tuple from `itemId` for the unit. As pure test input, resident `["city",100064]` and unit `["handover","coffee",1]` give hash 251113424 and draw 24 on day 1, and hash 942915749 and draw 49 on day 2. The same offer gets the same answer all day.

If the player raised the subject first in conversation with the existing food choice, a resident with trust of 0 or more always accepts, as now.

From 0.55 to 1.15 s, chosen, a refusing resident shows an open palm at chest height and shakes their head once, then speaks. The player's arm lowers from 0.75 to 1.11 s. A refusal costs no trust on either side.

### Ownership at commit

One Inventory request is previewed at the decision and checked again at commit. The provider that issued the unit is always the producer. `loan` needs `uses` and a place held by the recipient. `revoke` accepts only the owner as actor. Food and satchels commit through their own provider, so Grips must not commit them a second time.

| Kind | Inventory change | Result |
|---|---|---|
| Gift | `give` with the giver as actor | The receiver owns it. Loans and permissions on it end. |
| Delivery | `give`, or `move` when the recipient already owns it | The claim's owner is told in the same operation and pays there. |
| Return of a lost or stolen unit | `recover` with its matching case | The owner holds it. The loss and all theft cases on it close. |
| Return of a lent unit | One request with the owner as actor: `move`, and `revoke` for the borrower | The owner holds it and the loan ends. |
| Loan | `loan` with uses and an optional end | The receiver holds it and the lender still owns it. |
| Sale | `sell` with the registered sale | Money and title change together. |
| Pass | `move` | Only the holder changes. The owner and every theft case stay as they were. |

A bag goes with its contents. For a gift or a sale, Inventory needs a change for every direct child, with the same kind and recipient and its present parent and slot. If one of the contents belongs to someone else, the gift is refused before the arm goes up, with the notice "Something in here isn't yours to give." A satchel can go only to its true owner, because `encounters.property` offers no other hand-over.

This item posts no money itself.

### What follows

Each relationship outcome is its own commit after the Inventory commit, with the present minute, a receipt, a fact key, the producer's next serial and both residents' current revisions. Retry once on `stale`. If it still fails, only the feelings are lost.

- **Gift.** Send one `share` outcome from the giver to the receiver, which gives the receiver 1 liking and 1 trust towards the giver. Use the fact key `gift/day/giver/receiver`, so a pair scores one gift per absolute day. The limit is chosen. Relationships answers a repeated fact with `invalid`, so milestone 4 adds `relationships.scored(producer, fact)` and the service skips the outcome when it is true. Send no outcome for food, because `CityState.share` already gives 1 trust and 1 liking for a lunch.
- **Delivery.** Keep `CityState.handoff` with its feelings and pay. Add no outcome.
- **Return of a lost or stolen unit.** If the player never took this unit by theft, send `help`, which gives the owner 3 liking, 2 trust and 1 favour towards the player and the player 1 liking back. If the player is the thief in any of its cases, send nothing. Any fine remains with its owner. Read the cases before commit, because `recover` clears them. The player's satchel return keeps its present record and notice.
- **Loan.** Send the `loan` outcome with a loan ID, which gives 2 liking, 1 trust and 1 favour and opens a debt. Save that ID as a fact under this producer.
- **Return of a lent unit.** Send `repay` with the same producer, lender, borrower and loan ID, never `help`. It gives the lender 1 liking and 2 trust towards the borrower and closes the favour. If this service did not send the loan, its own producer repays it.
- **Pass and sale.** Send nothing. The witness sample below still exists.
- **Witnesses.** At commit send one perception sample with action `transfer`, both people as participants and points named `face`, `hand`, `otherHand` and `object`, because names must be unique. A resident counts it as seen only if `hand` and `object` are both in view and within 10 m times the light and size factor, and knows the player only from the front of the face. It makes no sound. Gossip carries only the station shove story, so nobody retells it.
- **Speech.** The receiver says one short line at K + 0.20 s, chosen so that it follows the release. Keep "Thanks, that's lunch sorted" for food. Use "Oh, thank you" for other gifts, "You found it! Thank you" for a return that sends `help`, and "That's mine" for a return by the thief.
- **Sound.** Play the item's own pickup sound at commit if its provider has one.

### What the resident does with it

Food goes to the existing `meals` map and is eaten there. That leaves an empty shell in the resident's right hand, so milestone 4 discards it through its food provider 2.0 s after the last bite. Any other unit goes into a pocket 2.0 s after commit, through `Grips.release`, if it is at most 500 g and 170 × 100 × 35 mm and a pocket is free. The wallet normally fills one of the two. A larger unit goes into the resident's own satchel 20 s after commit if they carry one and it fits. Otherwise the resident carries it until the routine that owns them puts it down. Both times are chosen. Inventory keeps the unit with that resident when they leave view.

### When a resident holds something out

Three producers ship with this item.

1. **Asking for it back.** In conversation, if the resident has a unit that the player lent them, the player can say "Can I have my {item} back?" They always hold it out, unless they are a rival. For a unit the player gave away, they agree at friend stage or closer and it becomes a new gift from them. For a passed unit they agree at trust 0 or more.
2. **Sharing.** At the opening of a conversation, a resident at friend stage or closer who owns a sealed food or drink in their hand offers it when the draw for `day|resident|unit|share` is below 10. The 10 percent is chosen. The player's hands must be empty. No resident owns a sealed one today, so only a fixture reaches this until some owner issues one. The food journal gives only from the player and only once, so milestone 3 adds a resident-to-player gift that also sets `CityState` `item`, letting the drink be sipped and saved.
3. **Handing back.** If the owner that receives a delivery rejects it after commit, that owner can return it through the same call.

## States and edge cases

A hand-over is in one of these states: `offered`, `decided`, `approach`, `reach`, `contact`, `committed`, `recover` and `finished`. It has one token and ends exactly once. A second request involving the same person returns `busy`.

The event order for each outcome is fixed.

- Accepted: `begin`, `decided`, `contact`, Inventory commit, Grips `release` for the giver, Grips `attach` for the receiver, `commit`, owner effects, witness sample, `finish`.
- Refused: `begin`, `refuse` with a reason, `finish`.
- Withdrawn or interrupted before commit: `begin`, `decided` if it was reached, `cancel` with a cause, `finish`.
- Hands never fitted: `begin`, `decided`, `miss`, `finish`.
- Resident's offer ignored: `begin`, `lapse`, `finish`.

Other items must not treat the unit as moved until `commit`.

**Commit failure.** Inventory can refuse because a revision changed, a load limit was reached or a save failed. Then the giver keeps the item, both arms return and the notice is "That didn't work." A fit failure keeps the existing "Move closer and try again" instead. Never retry automatically. An owner effect that throws counts as a refusal.

**Cancel at the same instant as commit.** Process a hit, a fall or a removed body first, then a withdrawal, then commit. If commit has already happened, the withdrawal has no effect on ownership.

**Being hit.** Before commit the giver drops the item through `Grips.hit`, and the receiver's reach ends. From commit onwards the receiver drops it. The unit falls once and its owner does not change.

**Bodies.** The two bodies keep their present collision and never enter each other. Hands and the offered item do not push anyone. If a third person or a vehicle crosses between the hands before commit, the sweep fails, the result is `blocked` and the item stays in the giver's hand.

**Walls, doors, glass and floors.** Any wall, shut door, intact pane, closed car window or floor slab between the two shoulders and the meeting point prevents the offer. A door that closes during it ends it. An open doorway or window and a broken pane allow it if the sweep passes.

**Moving places.** On a bus, train or lift both people use positions relative to that support. Entering or leaving the support ends it. Today `facing` refuses every train rider, because they carry `r.seat`, and nobody stands on a train. Milestone 5 lets a seated rider take part when the player stands within 1.12 m, for hand-overs only.

**Fast travel, custody, sleep and loading.** Travel and an arrest end the hand-over before they start. If the room or the resident unloads before commit, cancel. If they unload after commit, finish at once with the item in the receiver's Inventory slot.

**Late results.** Every asynchronous answer carries the token and the unit revision. An answer from an ended token is dropped. A registered owner that has not answered by 4.0 s after the decision point counts as a refusal with "Not right now." The 4.0 s is chosen. Every ending, including disposal, cleans up both layers, both pending grips, `crowd.hold`, the activity token and the subscriptions.

**Reload.** Save nothing of a hand-over in progress. After reload the item is with the giver before commit and with the receiver after it. The daily draw is worked out again, and the relationship receipt keeps the gift limit.

**Time, weather and season.** They do not change timing or acceptance. Gloves and wet sleeves are handled by their owners.

**Dead or unconscious owners.** They cannot take a return.

**Groups.** Only the aimed resident answers. Others may glance for 0.80 s, chosen.

## Interfaces

### What this item provides

Put the code in `src/things/give-and-take-items/` and expose one service on the city context as `handover`.

- `canOffer(giver, receiver)` returns the unit, or a reason. It never changes anything.
- `offer({giver, receiver, unit, terms?, claim?})` starts a hand-over and returns a token or a reason. The player's hold and conversation choices call it.
- `offerTo({giver, receiver:'player', unit, terms?, seconds?})` makes a resident hold something out. `seconds` defaults to 8.0, within chosen limits of 2.0 and 30.0.
- `take(token)`, `withdraw(token, cause)` and `current(actor)` act on or read a hand-over.
- `registerClaim(provider, {match, decide, effect})` lets a job, a quest or a desk name its recipient. `match` and `decide` must not change anything. `effect` runs inside the commit and returns true or false.
- `registerTerms(provider, build)` builds the Inventory request for units issued by that provider. A unit whose provider has none is refused with reason `terms`, never ignored.
- `subscribe(filter, listener)` delivers `begin`, `decided`, `refuse`, `lapse`, `cancel`, `miss`, `contact`, `commit` and `finish`. Each carries the token, giver, receiver, unit, kind, cause, hands, place, game minute and, after commit, the Inventory sequence. Deliver them from a queue after the simulation step, because Inventory and the resident model refuse a commit made inside their own listeners. A listener that throws is logged and skipped.

An unknown kind, terms or actor throws in the test build and returns a reason in play. The service accepts any two actor IDs. This item starts only hand-overs that include the player. One feature that throws during setup stops every feature and the map, so setup must not throw when a provider is absent.

### For pickpocket-and-snatch

That item owns attention, success, noise, the chase and the punishment. Give it these hooks.

- `reachable(actor, victim)` lists the exact units in the victim's hands, pockets and worn bag that the actor's hand can reach, with the slot and the clear sweep.
- `attention(victim)` returns whether the actor is inside the victim's view, whether the victim is in a hand-over and what each hand holds.
- `remove({actor, victim, unit, mode:'lift'|'snatch', decide, case, location})` moves the unit without consent. It skips the resident's decision. It uses the taking timeline with no 0.30 s shared hold, so contact and commit are both at C. It calls `decide` at contact and uses the Inventory kind `take` with the supplied case and place. On failure the unit stays with the victim. It sends no relationship outcome.

### Hooks for other named items

- mail-and-parcel-delivery and job-parcel-courier register a claim for the addressee or a member of the household.
- lost-and-found and campus-service-desks register a claim for the desk. The clerk takes the unit and their effect uses `lodge` rather than `give`. quest-lost-belongings listens for a commit of kind return.
- conversation-interface calls `offer` or `offerTo` when the talk leads there. Until it exists, use the choices in `Connections.talk`.
- crime-street-robbery calls `offerTo` for a victim who gives in, with its own terms.
- checkout-counters-and-tills may use `offer` for a direct hand-over to staff and keeps its own scan.

### What this item uses

- **interaction-arbitration:** the offer policy, continuation, handle reports and the `Lower` and `Take` offers.
- **pick-up-and-hold:** `held`, `inspect`, `bounds`, `subscribe`, the carry offsets, the cancel gates and the load limits. It has no code yet. Until it does, use `Inventory.held`, `Grips.inspect` and the current legacy hand of `Life`.
- **reach-and-press:** it has no spec. From its wishlist entry this item needs one hook, `stance(actor, target, distance, deadline)`, which turns a body and steps it to a given distance. Until it exists, turn both bodies with the present 0.36 s satchel turn and step the resident with `crowd.stances`.
- **held-props-and-grips:** `pair`, `targets`, `confirm`, `cancel`, `release`, `read` and `hit`. Only a test calls `pair` today, in `qa-loads.ts`, where it poses both bodies on one clock. Call `pair` at S, when both bodies can reach the same item pose, and `confirm` on the receiver's token at K and again with `lifted` at F. Food in the player's hand is already gripped by `orders.ts`, and `pair` answers `busy` to a gripped unit. End that grip in the same step and restart it on a cancel.
- **character-animation:** `pairBodies` through Grips, `playLayer` for the refusal and glance, and `stopLayer`.
- **player-activity-state:** one `use` token of subtype `handover`, owner `life`, from crossing to commit, with target, hands and `cancel-on-move`. A player who receives uses `pickup` with `exchange` set. Close the conversation panel first, because panel focus refuses a new token.
- **inventory-and-ownership**, **relationships** and **perception** as described above.

### Changes to shared code

1. In `held-props-and-grips/index.ts`, a receiving grip today accepts only `move`, `hold`, `take`, `recover` and `claim`, for one unit, with the receiver as actor. For a grip made by `pair`, also accept `give`, `loan`, `sell` and `revoke`, a food provider's `update` beside `give`, the giver or owner as actor, and further changes to that unit or its contents. When a provider commits for itself, as food does through `CityState.share`, `confirm` previews the request and lets that provider's one commit stand. The destination must still be the receiver's chosen hand. Do not loosen `begin`.
2. In that file and `character-animation/layers.ts`, let paired bodies run on different clocks. A resident is posed at world time plus `(id % 71) × 1.9643` s, 49.1075 s for 100064, while `pairBodies` and `fitLayers` need equal times, so `pair` can never confirm with a crowd resident today. Pass `layerOffset` and `poseTime` for each body, as `begin` already does, and compare world times.
3. In the grips service add the `receive` profiles, the paired depth shift and the turn in the hand after attachment.
4. In `perception/actions.ts` add the kind `give`, mapped to `transfer`, with both people, the real object height and no sound. An unknown kind is treated as a contact today.
5. In `interaction-arbitration/live.ts` add the policy to talk and the two adapter calls, as described.
6. In `player-activity-state/live.ts` let E through for subtype `handover`, beside `return`, `folding`, `reading` and `door`. A pickup with `exchange` skips the full-hand denial, so this service refuses a full hand itself.
7. In `crowd.ts` add `stances`.

### Existing behaviour and its new owner

| Today | After this item |
|---|---|
| `Connections.exchange` for `gift` and `lunch`, with commit at 1.55 s and a separation below 0.055 m | Replaced by `offer`. Keep `CityState.canShare`, `share` and `handoff`, `state.food.give`, the order stamp check and the `meals` hand-off as the food provider's terms and effect. Delete the loop for these two kinds. |
| `Connections.exchange` for `message` | Kept with its 1.8 s clock. |
| `exchangeContact` in `city-state.ts` | Deleted after both callers move: `connections.ts`, and `tools/things/inventory-and-ownership/coverage.mjs`, which tests the new commit gate instead. |
| "Deliver order", "Offer {item}" and "Return satchel" choices | Kept as ways to say it. Each calls `offer` and closes the panel at crossing. |
| Distance refusals at 1.12 m and 1.10 m | Replaced by the resident stepping in. |
| `Satchels.begin(p, id, true)` | Kept with its own clock, wrist gate, strap spacing and buffered punch, as held props and grips requires. An adapter calls it after the resident is within 1.10 m and turns its result into this service's events. It commits on its first eligible sample, about 0.567 s, not at K. |
| Unpacking for 0.36 s when the drink is not in hand | Kept. It runs before time zero and delays every later time by 0.36 s. |
| Camera ease in `main.ts` for `city.exchange` | Reads `handover.current('player')` instead, except for a satchel. |
| `orders.ts` in held props, which clears and tests `city.exchange` | Test `handover.current('player')` as well as the message exchange. |
| `bins.ts`, `tables.ts`, `throws.ts` and the other `city.exchange` guards in `connections.ts` | Same replacement. Do not touch `item.exchange`, the Renison flag, or `cycles.exchange`. |
| The probe in `tools/things/food-and-drink-items/game.mjs` | Takes its kind and start time from `begin`. Its assertion that the gift ends at step 92 or 93 becomes the step of `commit`. |
| The `pass` verb in the food journal, with its own 1.55 s and 1.13 m gate | Only `journal.test.mjs` uses it. Leave it and use `food.give`. |
| `device-services.ts` sale at 1.5 s, `renison-exchange.ts`, the officer returning a bag in `response.ts`, the helmet in `cycles.ts` and vehicle keys in `fleet-world.ts` | Keep their own clocks and rules. In milestone 5 each publishes `begin`, `commit` and `finish` through an adapter, or is listed as unadapted in the coverage report. |

These tests touch the changed code. Update only the lines that state old timing or distance.

- `tests/play.mjs` starts at (0.9, 1.2) m from the customer, which is 1.5 m, and expects a "closer" message after 115 frames. That order would now succeed, so assert the step and payment there and reset for the rest. The panel closes at crossing, so replace "Leave" at frame 65, 1.083 s, with E on "Lower" at 1.10 m; the item and money stay. Payment after frame 90 becomes frame 83 or later, because 1.38 × 60 = 82.8. In `lunchMemory` make the same change and accept contact in frames 83 to 98. Keep the 0.055 m cup movement limit per frame, the 0.145 m hand distance and the final money.
- `tests/contact.mjs` first tries to return the satchel from too far away and expects to keep it. Replace that part with the resident stepping in, then wait for the adapter's `begin` before the existing 36-step and 35-step traces.
- `tests/return-view.mjs` keeps its views and starts from the adapter's `begin`.
- `tests/city-life.test.mjs`, `tests/encounters.test.mjs`, `src/things/economy/city.test.mjs`, and `contributor-activity-2/replay.mjs` and `spec-food-and-drink-items/audit.mjs` under `tools/world/findings/` need no change.

`CityState` still decides food, lunch and courier eligibility, `Satchels` decides satchel contact, Inventory decides ownership and capacity, and this service decides the rest.

## Coverage

The behaviour applies to every loaded resident in Waterloo and Kitchener, indoors, outdoors and on transit, and to every held unit with a grip profile. It places nothing on the map.

The held props audit found 12 registered human skins: Bea, Ivo, Maya, Nora, barista, pedestrian, reader, runner, scholar, server, student and varsity. All 12 must pass as giver and as receiver. The profiles to cover are the phone, coffee cup, satchel, books, umbrella, grocery bag, pack, hockey bag, tray and shovel families, the nine `life` food variants, and the parcel, wallet and laptop fixtures. A leash, a stroller, a worn pack and a wheeled bag cannot be offered, because they are controls or are not in the hand.

The build report lists, for each city, the skins, profiles and providers that passed, were refused, have no `receive` patch or have no terms, and the adapted and unadapted owners. If Kitchener has no loaded residents when milestone 5 runs, place the fixture pair there and label the result as a fixture.

Outcomes follow the acceptance table, not the place. With 100 unmet residents and 100 sealed coffees the expected number of acceptances is 40.

## Art direction

This item adds no visible asset. Every item keeps its own mesh, material, text and wear, and is drawn once throughout. The additions are 0 triangles, 0 draw calls and 0 MB of textures.

The two arms and the item make one line between the chests, readable at a normal chase distance. The wrists stay straight to within 0.35 rad, chosen as the most a relaxed hand bends. The eyes go to the item first and then to the face at contact. Do not add an outline, glow, icon or progress ring.

Hand-over bodies use the full pose at every distance. `Crowd.tick` reduces the pose of distant residents, so exempt both participants until `finish`. Render the student model and the current coffee and satchel beside each capture for scale.

## Milestones

```json
[
  {
    "title": "One coffee passes between two hands",
    "goal": "Deliver the service, the hold on E, the paired grips with receive patches, the giving timeline with the resident stepping in, one commit at the shared hold and the test controls. A forced yes hands a test coffee over at every distance from 0.80 to 2.39 m. Until milestone 4 only test units have terms, so ordinary play keeps the old exchange and shows no second prompt line."
  },
  {
    "title": "Residents decide and players change their minds",
    "goal": "Deliver the ordered decision, the acceptance table with its daily draw, the visible refusal, withdrawal, movement, late clicks, hits and blocked sweeps, with the item always in exactly one place."
  },
  {
    "title": "Residents hold things out",
    "goal": "Deliver the resident's offer, the Take prompt, lapse after eight seconds, full hands, asking for something back and the friend who shares a sealed drink."
  },
  {
    "title": "Gifts, returns, deliveries and stolen goods",
    "goal": "Deliver terms and claims for every kind of hand-over, bags with contents, two-handed items, relationships and witnesses, and move the food, courier and satchel hand-overs onto the service."
  },
  {
    "title": "Every held item and resident across the map",
    "goal": "Finish all profiles and skins in Waterloo and Kitchener, moving supports, counters, touch, the adapters for the remaining owners, the pickpocket hooks, the coverage report and the frame budget."
  }
]
```

## Acceptance checks

### Fixed starts

None of these checks has been run, and none can be set up today. Milestone 1 supplies `node tools/things/give-and-take-items/check.mjs N DIR` on Ralph, where N is the check number and DIR an absolute output folder. It also supplies `walk.handoverQA`, on localhost with `?qa` only, with `reset`, `stage`, `decide`, `draw`, `relate`, `barrier`, `hit`, `fail`, `advanceTo`, `trace`, `capture` and `dispose`. Later milestones add their own cases.

Register the setup with the existing capture harness through `registerCapture`. Use an empty browser store, 960 × 540 CSS pixels at device scale 1 and Clear sky. Set the case's `when` to `2026-10-06T12:00:00-04:00`, local minute 12 × 60 = 720, and its `seed` to 17. The harness then replaces the date, the timers, `Math.random` and the `/conditions` reply. Wait for `body.ready`, `walk.things.ready`, zero loading opacity, fonts, the avatar body, the satchel model, Inventory and every named grip profile. Fail any wait after 90 s. Freeze the live clock, step at 1/60 s and stop all other actors. The test start is an idle player with no job, encounter or custody.

**Pose H.** The player's feet are at (37.20973231, 5.59382279, 42.02292283) m east, up and south, exterior level 0, outside Tatham Centre. The pick up and hold spec reports this point as dry, unblocked paving. Body and camera yaw are −π/2, so the player faces due east. Camera pitch is 0.30 rad and distance 2.70 m. The resident is number 100064, who normally stands at (46.57, 42.16) m, 9.36 m away, in a talking pair. `stage` uses `crowd.stances` to put them `d` metres due east, at (37.20973231 + d, 42.02292283) m, facing west, at stage `stranger`, with empty hands and their satchel removed. The paving to the east was not checked for collision. `stage` must test it up to 2.41 m with `physics.blocked` and `physics.wet`. If it is blocked, turn the whole scene, with W and any witness, about the player by 45° clockwise until it is clear, up to seven times, and record the turn. Fail if none is clear.

**Wide camera W.** Place it 2.55 m east and 3.52 m south of the midpoint between the two people and 1.86 m above the player's feet, looking at the midpoint 0.94 m above the feet, with a 55° vertical field. For `d` of 1.10, W is at (40.30973, 7.45382, 45.54292) m. The offsets come from `tests/contact.mjs`. W never follows the player's aim.

In every check capture both the player camera and W at the start, at contact, at commit or refusal and at the end. Times below are after the 0.20 s crossing unless they say "after the press". One sample, 1/60 s, is the tolerance on every time. The coffee is test unit `["handover","coffee",1]`, 350 g, with the `life` coffee profile, owned by the player, in the right hand. The provider `handover` issues every test unit. A "book" is its one-hand closed book of 1,500 g. Reset between separate runs.

### Checks

1. Milestone 1, pose H, `d` 1.10, `decide('accept')`. Press E and release it 0.30 s after the press. Expect `begin` at 0.20 s after the press, contact at 1.08 s, commit at 1.38 s and finish at 1.86 s. At contact both palms fit within 0.005 m and 0.05236 rad. There is one coffee in the world in every sample, it moves less than 0.055 m between samples, and the holder changes once from the player to the resident. The player's feet do not move. In the player camera both hands and the cup are visible at contact.
2. Milestone 1, pose H with W, `decide('accept')`, runs at `d` 0.80, 1.50 and 2.39. Expect the resident to walk 0, 0.40 and 1.29 m and to stop at 0.80, 1.10 and 1.10 m. Expect commits at 1.38, 1.643 and 2.385 s from the table. In all three the player's feet stay within 0.001 m of the start. After `finish` expect the resident to walk back to the staged place, with one body for 100064 in every sample.
3. Milestone 1, edge case at pose H, `d` 1.10. Press E and release it at 0.19 s after the press. Expect Talk to open on release and no `begin`. Reset and hold with a hand that is empty. Expect Talk on the press at 0. Reset, hold with the coffee and `d` 2.41. Expect no second prompt line and no `begin`. Reset, `fail('fit')` and hold. Expect `miss` at 1.38 + 0.25 = 1.63 s, the coffee still in the player's hand and both arms at rest by 0.36 s later.
4. Milestone 2, pose H, `d` 1.10, stage `stranger`, `draw(39)` and then `draw(40)` with a sealed coffee. The limit is 40. At 39 expect acceptance and a commit at 1.38 s. At 40 expect `refuse` at 0.55 s, a raised palm in both cameras until 1.15 s, a spoken line and the coffee in the player's carry pose by 1.11 s. Repeat with a close friend and `draw(99)`. Expect acceptance. Repeat with an opened coffee, stage `stranger` and `draw(0)`. Expect a refusal, because 0 is not below 0.
5. Milestone 2, W, pose H, no forced draw. First call the pure draw function with the two example strings and expect 24 and 49. Then offer the coffee, with `reset` giving the draw its minute. A new store gives 100064 the ID `["seat","[\"[46.57,42.16,2.2,null]\",0]"]`; fail if `resolve` returns another. At minute 2880, day 2, the draw is 24, so expect acceptance. Reset at minute 1440, day 1. The draw is 97, so expect a refusal. Offer it again 5 s later and expect the same refusal and no change in liking or trust.
6. Milestone 2, edge cases at pose H, `d` 1.10, `decide('accept')`. In separate runs at 1.00 s press W, press Space, press E, click and open the phone. Expect `cancel`, no change of holder or owner and the coffee with the player. For the click, use a coffee issued by the game's food journal with terms supplied by the test, because a test unit cannot be sipped. The click must also start one sip after 0.10 s. In another run click at 1.20 s, between contact at 1.08 and commit at 1.38. Expect the click to be discarded and the commit to happen. In another press W at 1.40 s. Expect the coffee with the resident and the player walking on the next sample. Force a hit on the player at 1.36 s, then on the resident at 1.40 s in a separate run. Expect one falling coffee each time.
7. Milestone 2, pose H, `d` 1.10. Use `barrier` to put a closed door, a glass pane and a wall in turn halfway between the two people before the press. Expect Talk with no second line. Insert the same pane at 0.80 s in a running offer. Expect `cancel` with cause `blocked` before 0.80 s plus one sample.
8. Milestone 3, pose H, `d` 1.10. The resident owns and holds a sealed coffee, and the player's hands are empty. Call `offerTo`. When the arm has arrived at 0.50 s expect "Take coffee". Press E 1.00 s later. From that press expect contact at 0.58 s, commit at 0.88 s and finish at 1.36 s. The player owns the coffee and it is upright in the right hand.
9. Milestone 3, W and an edge case, same start. Do nothing. Expect `lapse` 8.0 s after the arm arrived, the arm down 0.36 s later and no change in feelings. Repeat with a book in the player's right hand and press E. Expect "Your hands are full.", the book still held, the coffee still offered and the lapse at the same time.
10. Milestone 3, player camera at pose H. Stage a book already lent to the resident with `loan`, then open a conversation and ask for it back. Expect the resident to hold out that same unit, and after E one move to the player and an ended loan. Then set friend stage, a sealed drink in the resident's hand and `draw(9)`, and open a new conversation. 9 is below 10, so expect an offer. With `draw(10)` expect none.
11. Milestone 4, pose H, `d` 1.10. In separate runs offer a player-owned book, a wallet lost by 100064, a wallet stolen from 100064 by somebody else, a wallet stolen from 100064 by the player, and a book stolen from a third person with `draw(0)`. The wallets are test units, because no provider loses or recovers the residents' own. Force acceptance for the first book. Expect in order: the resident as owner with `share` of 1 liking and 1 trust; the loss closed with `help` of 3 liking, 2 trust and 1 favour; the theft closed with the same `help`; the theft closed with no relationship change; and the resident holding a book whose owner and theft case have not changed. Offer a second gift book on the same day. Expect a new owner and no further liking or trust. Return a book that the resident lent the player: expect `repay` with 1 liking and 2 trust, the favour closed and no `help`. Offer a third person's satchel: expect reason `terms`. Stand one witness 2.5 m east and 2.5 m south of the player at yaw atan2(1.95, 2.5) = 0.662 rad, facing the midpoint, hypot(2.5, 2.5) = 3.54 m from the player and 45° off the player's face. Expect one `transfer` sample per commit and one memory of it in the witness.
12. Milestone 4, W, pose H, `d` 1.10. Offer the 2,000 g parcel, 340 × 220 × 240 mm with `hands:2`, to a registered addressee. Expect four palms on the two side faces, 0.12 m between the giver's and the receiver's palms, a meeting height of 5.59382 + 1.03 = 6.62382 m, a commit at 1.08 + 0.50 = 1.58 s and one claim effect. Force that effect to return false. Expect no transfer, no pay and the parcel with the player.
13. Milestone 4, edge cases. Offer a bag that holds one of the player's books and one item that belongs to someone else. Expect the notice and no `begin`. Remove that item and expect the bag and the book to change owner together. Run the updated `tests/play.mjs` food delivery from its own start. Expect money to rise by the same 11 dollars as before, from start − 3 to start + 8, and one entry in `meals`. Run the updated `tests/contact.mjs`. Expect one satchel return, on the satchel's own clock.
14. Milestone 5, player camera and W. At pose H run every profile in Coverage with resident 100064, then the coffee with each of the 12 skins as giver and as receiver. Expect 12 + 12 = 24 coffee commits, with every palm in limits, hands entering each other by at most 0.004 m, fingers entering items by at most 0.002 m, and every item with a front facing its new holder at finish. Any profile with no patch is reported by name and is a failure. Repeat one coffee with French text and one with touch, holding the context button for 0.20 s. Expect the same events.
15. Milestone 5, wide view and place coverage. Repeat check 1 in the Lazeez room at (266.887924, 7.755, −260.069490) m and at the T&T position (285.383091, −0.613, 814.278959) m, both given by the pick up and hold spec. At each, `stage` finds a clear direction as for pose H. Repeat once on a moving ION train, with the player standing within 1.12 m of a seated rider, and once in Kitchener with a loaded resident or a labelled fixture. Expect the same intervals within one sample. Compare the coverage report with the registries and expect no unlisted provider, skin or owner.
16. Milestone 5, edge case for the pickpocket hooks at pose H. The resident stands with their back turned, their usual wallet in `pocket1` and a phone in `pocket2`. Call `reachable` and expect exactly those two units. Call `remove` for the phone with `lift` and `decide` returning false, then true. Expect the phone with the victim, then with the player, still owned by the victim and with one theft case. Expect no relationship outcome from this item.
17. Milestone 5, performance at pose H in the player camera, `d` 1.10. Run this outside the capture harness, which replaces `performance.now`. Nothing here has been timed, so record the present exchange first. After five warm-up batches, time 30 batches of 100 solves of one active hand-over at 1.20 s, then the same with it frozen. Subtract the medians. Expect at most 30 ms per batch, which is 30/100 = 0.30 ms per frame. Time 30 batches of 1,000 calls of `canOffer` with the resident in range and expect at most 50 ms per batch, which is 0.05 ms per call. Both budgets are chosen. Read `walk.info()` during the hand-over and with the same two bodies in a frozen copy of the same pose. Expect 0 added calls, triangles and textures.
18. Milestone 5, distance check. Freeze check 1 at contact. Place a camera 40 m south of the midpoint and 1.86 m above the feet with a 55° field. Capture the ordinary render and one with crowd pose reduction switched off. Expect no pixel to differ by more than 2 out of 255 in any channel. If a building hides the pair, use the first clear direction in 45° steps and record it.

## Out of scope

- Picking up belongs to pick-up-and-hold, putting down to place-and-drop, and throwing to its own item.
- Stealing and the chase belong to pickpocket-and-snatch, and forced hand-overs to crime-street-robbery.
- Conversation belongs to conversation-interface, friendship points to relationships, and witness reactions to perception, reputation-and-gossip and the police items.
- Desks, mail, quests and jobs own their recipients, rewards and records, and register claims here.
- Prices and payment belong to checkout-counters-and-tills and economy.
- Handing over an animal, a child, a patient or a vehicle belongs to their owners. Other items start hand-overs between two residents.
- Handshakes, hugs and other touches without an object.
