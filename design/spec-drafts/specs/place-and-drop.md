# Putting things down exactly, dropping and stashing them

## Summary

When this item is finished, holding T shows the item in the player's hand, faintly, resting where the crosshair points. The player can turn it, and letting go of T makes the character set it there. A quick tap of T drops it at the feet. Pointing at an open bag, bin or locker puts the item inside, or tosses it in from up to 2.50 m.

A placed item keeps that pose across reloads until something in the world moves it. Items left unattended in public can be taken, handed in or cleared away. A lost item placed on a staffed lost-and-found counter is lodged there for its owner.

## References

This spec was written on a computer that cannot run the game or play video, so no footage was timed and no check was run. Statements about existing code were traced by reading it. Every timing is chosen, or reused from code or a sibling spec. Pages were read on 24 December 2026.

- [The Nerd Stash, How to rotate items in The Sims 4](https://thenerdstash.com/how-to-rotate-items-in-the-sims-4/), 11 July 2023. Comma and period turn an object 45° per press, and Alt places off the grid. Take all three ideas.
- [Steam discussion of precise building in Fallout 4](https://steamcommunity.com/app/377160/discussions/0/4334232001330258605/), undated, search extract only. Players hold the interact key to move an object and adjust it with the wheel. Take both.
- [GameFAQs, grab physics in Skyrim and Oblivion](https://gamefaqs.gamespot.com/boards/615805-the-elder-scrolls-v-skyrim/61287930), undated, search extract only. Grabbed objects swing around a bad pivot. Preview a resting pose instead.
- [Magic Game World, Red Dead Redemption 2 PC controls](https://www.magicgameworld.com/red-dead-redemption-2-pc-controls-key-bindings-guide/), 23 October 2019. Dropping a weapon is one key (F9). Take the immediate drop.
- [Turnkey Desk, Student Life Centre](https://uwaterloo.ca/student-life-centre/turnkey-desk), undated. The desk offers a lost and found service and is open 24 hours a day, all year.
- [University of Waterloo Library, lost property](https://libanswers.uwaterloo.ca/UsetheLibraryandServices/faq/39769), 2 October 2026, as read by the author of pick-up-and-hold. Lost property goes to the circulation desks.
- [Grand River Transit, Lost and found](https://www.grt.ca/rider-information/lost-and-found/), undated. Items from buses and ION trains go to 105 King Street East, Kitchener.
- [Cohn, Maréchal, Tannenbaum and Zünd, Civic honesty around the globe](https://www.science.org/doi/10.1126/science.aau8712), Science, 20 June 2019. Search extract: of 17,303 wallets in 40 countries, 40% were reported without money and 51% with money. I found no Canadian figure, so these are a proxy.
- [Moriarty, Crime, commitment, and the responsive bystander](https://www.researchgate.net/publication/232428857_Crime_commitment_and_the_responsive_bystander_Two_field_experiments), 1975, search extract only. Of 20 bystanders, 4 tried to stop a theft unasked and 19 when asked to watch the item. Use these rates.
- [pick-up-and-hold](pick-up-and-hold.md) counts footage of Half-Life: Alyx (tenor 19586319) and Red Dead Redemption 2 (tenor 17671410240397805630). Neither shows putting something down.

## Player experience

I am in my room with a textbook in my hand. I hold T and a faint copy of the book appears on the desk under my crosshair, squared up with the edge. It slides as I move the mouse and turns in small clicks as I roll the wheel. I let go, and my character sets the real book exactly there with a quiet knock. The next day it has not moved.

I point at a spot taken by the lamp. The copy gets a red dashed edge and stripes, and a line says "Something is in the way". If I let go there, the book stays in my hand.

Someone is chasing me, so I tap T. The book thumps down beside my foot while I keep running.

My backpack is open on the floor. From across the room the label says "Toss into backpack", and letting go sends the item in a short arc into it.

I leave a phone on a café table. Later someone may have kept it or handed it in. I set a stranger's wallet on the Turnkey desk, and the clerk takes it.

**A good version** feels like my own hand. The result matches the copy, and refusals come before I commit.

**A bad version** has a glowing box, a hovering cup, a book that moves after a reload, a copy that shows through walls, or an item that vanishes when I look away.

## Behaviour and numbers

All values without another source are chosen.

### What changes in the present game

- **Keep** Inventory as the only record of where a thing is, Grips as the only writer of hand attachments, `Encounters.drop`, the 0.34 s fall in `flight.ts`, and E at place settings in `food-and-drink-items/tables.ts`.
- **Replace** the T branch at line 151 of `src/connections.ts`, which acts on the key press today. This item takes the press and the release.
- **Change** `loose()` in `src/things/held-props-and-grips/loose.ts`. It shows a loose thing only when its underside is within 0.015 m of the floor, and rejects anything 0.65 m or more above or below the feet. Compare the underside with the recorded support, and allow up to 1.65 m above the feet. It draws only dropped food and the player's phone, and its pickup is a fixed floor squat. Milestone 2 adds drawing for every loose unit and a table-height reach.
- **Change** Grips. `release` commits the drop and ends the grip, with no fall and no `settled`. Only an involuntary `hit` starts a flight today. Add the voluntary entry described under "What this item uses". The terrain in `flight.ts` knows only the floor of the player's present room and level.
- **Add** a query for the drawn surface. The game has none. `phys.bodies.ray` returns points and normals of movement barriers, whose tops stand above what is drawn: 1.27 m over the whole Turnkey desk, whose ledge is at 1.2295 m and worktop at 0.954 m. `phys.viewCast` returns only a distance, works only in an active room and misses instanced furniture. Resting on a barrier would leave a 40 mm gap.
- **Delete** nothing. `Connections.drop` and `Connections.throwItem` stay for their other callers.

### The T gesture

One key gives two actions, separated by time.

| Step | Value | Source |
|---|---|---|
| Tap | released before 0.20 s | control-and-comfort-options uses 0.20 s for its shortest tap |
| Hold | still down at 0.20 s, the preview begins | same |
| Preview fade in | 0.08 s | chosen |
| Preview fade out | 0.06 s | chosen |

A release at exactly 0.20 s counts as a hold. Key repeat never counts as a new press. Both edges are ignored in custody, in a vehicle, while the phone or a panel is open, and while a text field has focus.

**What a tap does**, in this order. The first matching row decides.

1. The player carries an encounter satchel: call `Connections.drop()`.
2. The player holds Life food or drink and `throw-objects` has not registered itself: call `Connections.throwItem()`, which is today's throw.
3. The player holds any other item: drop it at the feet.
4. The hands are empty: nothing happens and no notice appears.

When `throw-objects` is built, it calls `releaseTap('food')`, and food then drops at the feet. Until then, hold T and point at the ground. In milestone 1 T keeps its old press outside the QA switch. In milestone 2 a hold places and a tap runs the old branch, so nothing becomes unreachable.

**What a hold does.** It shows the preview for the item in hand. For the encounter satchel, only the ground is allowed, because `Encounters.bags` stores a ground position. This limit ends when pick-up-and-hold moves those bags to Inventory anchors.

### Controls while the preview shows

| Action | Mouse and keyboard | Gamepad | Touch |
|---|---|---|---|
| Move the preview | mouse look | right stick | camera drag |
| Turn it 15° | wheel notch, or tap comma or period | D-pad left or right | two turn buttons |
| Turn it continuously at 60° a second | hold comma or period for 0.30 s or longer | hold the D-pad 0.30 s | hold a turn button 0.30 s |
| Turn it over to the next resting face | slash | D-pad down | turn-over button |
| Put it down | release T | release RB | lift off the button |
| Cancel | right mouse button | B | drag 40 CSS px off the button |

Fifteen degrees is chosen because three steps make the 45° of The Sims 4. Wheel up and period turn clockwise seen from above. One wheel notch is 100 units of `deltaY`. Smaller deltas add up, and the remainder is discarded when the preview ends.

While the preview shows, this item takes the listed keys first, so the camera does not zoom and no item switch happens. Left click does nothing. Walking, running, jumping and looking work normally. In the air the preview is refused until landing.

After a cancel, the later release of T does nothing. The next press starts a new gesture.

### Where the preview goes

1. Cast the centre ray of the presented gameplay camera, or the ray through the crosshair on touch. Ignore the player and the held item. Take the nearest hit within 12 m on a **drawn** surface: the room's merged mesh, instanced furniture, other placed items or terrain, with point, normal and owner. If no drawn surface is known there, refuse. The camera arm is at most 7.2 m.
2. Glass is solid for this ray.
3. If the hit belongs to an open container, use the container rule below.
4. If the hit normal is within 45° of straight up, it is a **resting surface**. The slope rule below then refuses anything over 12° with its own reason.
5. If the hit is a side face, for example the front of a table, drop a second ray from 0.30 m above the hit and 0.05 m further along the horizontal view direction, for at most 0.35 m. Use a resting surface found there. Otherwise refuse with "Nothing to rest it on".
6. Measure the horizontal distance from the player's feet to the point.

| Distance from the feet | Result |
|---|---|
| 0 to 0.94 m | use the point as it is |
| over 0.94 m, up to 1.60 m | slide the point toward the feet to 0.94 m on the same surface |
| over 1.60 m | refuse with "Too far away" |

If sliding leaves the surface, refuse with "Too far away". The surface may be up to 1.65 m above the feet and less than 0.65 m below them. All four limits are pick-up-and-hold's. A line from the shoulder, 1.374 m above the feet, to the top of the previewed item must be clear by `clear(phys,p,q,terminal?)` in `interaction-arbitration/geometry.ts`. Pass the support's own barrier as `terminal`. `clear` ignores people, so test those separately. Check the item's centre and four top corners. A wall, pane, closed door or floor on any of the five lines refuses with "Something is in the way".

### Resting pose

Each held profile gets one to three resting faces, listed in order. The first is used by default.

| Item | First face | Others |
|---|---|---|
| Phone | on its back, screen up | screen down |
| Wallet, card, keys | flat | none |
| Book, notebook | flat, cover up | standing on its bottom edge, only beside a support at most 20 mm away on either side |
| Laptop | flat, closed | none |
| Cup, bottle, bowl, can | upright | on its side, only when empty or lidded |
| Box, parcel | base down | on the long side, on the end |
| Backpack, satchel | upright | on its back |
| Umbrella, shovel, stick | lying along its length | none |
| Ball | touching at one point | none |
| Anything without a list | the pose given by `resting(profile,from)` in `flight.ts`, which is private today and must be exported | none |

Grip profiles exist for phone, coffee, satchel, umbrella, pack, grocery, lead, stroller, tray, books, shovel, hockey stick and foods. Wallet, card, keys, laptop, ball and box have none, so their rows take effect when their owners register a profile and model.

A ball or a cup on its side needs a surface within 1° of level, or it is refused with "It would roll away".

**Starting direction.** On furniture, the item starts parallel to the surface edge nearest to the camera's direction. On the ground or a round table, it faces the way the camera faces. The player's turn is added, kept while the item slides over one surface, and reset when the surface changes.

### Will it stay there

Work in the item's own footprint: the convex outline of its contact points on the resting face. All four rules must pass.

**Flatness.** Find the surface height under the footprint corners, the edge midpoints and the centre, nine points in all. On furniture and floors, every supported point must be within 1 mm of one plane. Outdoors on paving the limit is 8 mm and on grass, gravel or snow 20 mm. The item rests on the highest points. On grass and snow it sinks by half the measured spread, at most 10 mm.

**Slope.** At most 12°, measured from the fitted plane, and the item tilts with the surface. The needed friction is tan 12° = 0.213. Above 12° it is refused with "Too steep".

**Balance.** Drop a vertical line from the centre of mass. It must fall inside the supported part of the footprint by at least m = min(15 mm, 0.25 × the footprint's narrow width).

- A key 25 mm wide needs 6.25 mm. From 60 mm wide, every item needs 15 mm, so a box 240 mm wide may hang over by 105 mm.
- On a 12° slope a cup with its centre of mass 50 mm up shifts by 10.6 mm. With a base radius of 29 mm, 18.4 mm remain and it needs 14.5 mm, so it passes.

Failure is refused with "It would fall off".

**Room and load.** The whole item, 4 mm larger on every side except below, must overlap nothing solid except the movement barrier of the support it rests on, which stands above the drawn top. People and animals count as solid. The total weight on the support must not exceed its rating, or 20,000 g, the most a player can carry, when it has none. Failures are "Something is in the way" and "It cannot take the weight".

**Stacking.** A placed book, box, parcel or closed laptop is also a resting surface for smaller or lighter things. A stack may have at most six items and be at most 0.60 m high. Each item in a stack carries at most four times its own mass, except a box, which carries 20,000 g. Cups, phones, food, bags and balls carry nothing.

**Water and roads.** Anything over water, or on a surface that `Physics.wet` reports, is refused with "It would get lost in the water". Roads and rails are allowed.

When several rules fail, show one reason in this order: too far, nothing to rest on, in the water, too steep, in the way, falls off, rolls, weight.

### The look of the preview

- The preview is the item's own mesh and materials at 55% opacity, with contents, labels and wear as they are now.
- A valid preview has a solid outline 1.5 CSS px wide in #F4F1E8.
- A refused preview has a dashed outline in #D9574A, 6 px on and 4 px off, and diagonal stripes 8 px apart at 35% opacity, so it can be read without colour.
- The reason or the action appears under the crosshair in the ordinary prompt style: "Put down book", "Put in backpack", "Toss into locker" or a refusal above.
- The preview is hidden by anything in front of it.
- The position follows the aim on the same frame, without smoothing. A turning step eases over 0.06 s in the picture, while the recorded angle changes at once.
- The preview switches between valid and refused only after the new result has held for 0.05 s, so it does not flicker. The decision at release always uses the current frame.

### Putting it down

At release, freeze the pose, surface, support identity and revisions into one plan. Time zero is the release of T.

| Time | Event |
|---|---|
| 0 s | `begin`; the preview stays as a 25% copy until contact |
| 0 to 0.24 s | the body turns toward the point, by the short way |
| 0.10 s | the hand starts moving, with `smoothWeight` |
| 0.46 s | `contact`: the item is in the final pose, checks run again, the commit is made |
| 0.46 to 0.52 s | the fingers open |
| 0.52 to 0.80 s | the hand and body return; `finish` at 0.80 s |

These are chosen. A pickup's contact is at 0.58 s. The feet step round with the body.

The item's error at contact is at most 5 mm and 3°, the same as a pickup's fit. The commit writes the frozen pose, not the hand's pose. The difference closes over 0.06 s while the fingers open.

**Before 0.46 s** the action is cancelled, with the item still in hand, by movement input above 0.075, displacement above 0.06 m, a jump, a hit, a fall, arrest, opening the phone or the right mouse button. The hand returns in 0.10 s. **After 0.46 s** the item is down and only the hand's return can be interrupted.

A second T press before 0.80 s is ignored. At contact, repeat the reach, room, balance and load rules against the current world. If any now fails, keep the item in hand, return in 0.10 s and show the reason.

**Sound.** At contact, play the item's and surface's material pair at −14 dB relative to the same pair's drop. Until the sound item has pairs, use the existing set-down sound at that level.

### Dropping at the feet

Time zero is the release of T, which comes less than 0.20 s after the press.

| Time | Event |
|---|---|
| 0 s | `begin`, and the landing spot is chosen |
| 0.10 s | the hand opens, the drop is committed with its landing pose |
| 0.10 to 0.44 s | the item falls for 0.34 s, the existing fall |
| 0.44 s | `settled`, landing sound |

The spot is found with the search in `Encounters.drop`: 0.48 m and 0.32 m off the body axes, tried at heading offsets of 0, 90°, −90° and 180°. The distance from the feet is √(0.48² + 0.32²) = 0.577 m. The spot must be dry, clear for the whole item and within 0.21 m of the feet in height. The item lands on its first resting face, with its own heading, and never on furniture. The present flight falls straight down, so its voluntary entry takes this landing pose as its target. The clearance in `Encounters.drop` fits a satchel, so use the item's own size here.

If no direction works, the item stays in hand and the existing notice `move-to-a-clear-spot` is shown. The player is never slowed, and the drop works while walking, running and turning. It is refused in every state listed under "Seated" below. For two-handed loads both hands open together.

### Bags, bins and lockers

A container accepts an item when its owner reports it open, its opening is in the player's view and reach, and Inventory's preview accepts the `stow`. Inventory decides size, turning, total mass, volume and count, and this item never copies those rules. Inventory has no open or closed state (`closure` is only `sealed`, `locked` or `openable`), so the owner's `container` registration reports it. No bag, bin or locker does so today. Milestone 4 delivers the registration and staged containers, and each real one joins when its owner registers it.

| Horizontal distance to the opening's centre | Action |
|---|---|
| 0 to 0.94 m | put in: the same timeline as putting down, with contact at the opening |
| over 0.94 m, up to 2.50 m | toss, if the item can be tossed |
| over 2.50 m | "Too far away" |

An item can be tossed when its mass is at most 1,000 g, its longest side is at most 260 mm, and it is not marked fragile, open or full of liquid. Other items refuse a toss with "Move closer". Fragile kinds are phones, laptops, glass and ceramics.

**The toss.** The arm swings for 0.24 s and then the item leaves the hand. For a distance d in metres, the flight lasts T = 0.30 + 0.12 × d seconds.

- At 0.94 m, T = 0.413 s. At 2.00 m, T = 0.540 s. At 2.50 m, T = 0.600 s.
- With gravity g = 9.81 m/s² and a height change h, the upward speed is (h + ½gT²) ÷ T.
- At 2.50 m, a bag 0.90 m below the hand needs 1.44 m/s and a peak 0.11 m above it. A locker 0.40 m above needs 3.61 m/s and a peak of 0.66 m. If the arc meets a ceiling, the preview refuses it.

The preview shows the item resting in the opening, without drawing the arc. At release, sweep the item's shape along the arc. If anything solid is in the way, refuse with "Something is in the way". There is no random miss.

If a person, door or object enters the arc, the item hits it, keeps 0.20 of its normal speed, falls as an ordinary physics body and settles where it lands. The person gets the light-touch reaction from physics-and-ragdoll, with no damage. If the container closes, fills or moves more than 0.05 m during the flight, the item hits its outside in the same way.

**What is saved during a toss.** When the item leaves the hand, commit it to a clear floor spot in front of the container. When it enters, commit the move into the container. A reload during the flight leaves it on the floor.

A padlocked or sealed container shows "It is locked". A closed but unlocked one shows "Open it first". Opening is owned by the container's item, with E.

### Taking things back

Anything put down is an ordinary loose item. E takes it with pick-up-and-hold at that spec's priority of 190, or before that is built through the extended `loose.ts`, which also uses 190. The existing offers for food at table settings keep their priority of 145. The two cannot compete, because a unit whose anchor starts with `food-table` is offered only by `tables.ts`. Loose food returns to the hand through `recoverOrder(id,revision)`, which accepts only the anchor `["loose",id]`.

### Leaving things in public

None of this exists today. Milestone 5 builds it. It applies to a placed or dropped unit outdoors, or in a business or public building. In a private home nobody takes things under this rule.

A unit is **attended** while its owner, or a person asked to watch it, is within 6 m on the same level with a clear line to it. This is a chosen geometry test with `clear()`, whatever the light or the owner's gaze. Nobody takes an attended unit under this rule.

Each resident who stays within 1.5 m of an unattended unit for 5 s or longer, with a clear path, makes one draw per time it is put down.

| Kind | Chance that this person picks it up |
|---|---|
| Wallet, phone, laptop, tablet | 3% |
| Keys, cards, bags | 2% |
| Books, clothing, tools, other | 0.5% |
| Opened food and drink | 0% |

These are chosen. After 10 such people a phone is gone with a chance of 1 − 0.97¹⁰ = 26.3%, and after 100 with 95.2%.

A person who picks it up then makes a second draw. A wallet holding cash is handed in with 51% probability, and everything else with 40%, from the wallet study. The rest keep it. A resident with an honesty value from a later item replaces this draw.

- **Handed in:** the person carries it to the nearest staffed counter in the same building, or to a registered lost-and-found desk that is open. If there is none, they leave it where it is. The unit's own provider commits this as `hold` and `drop`, never `take`, because `take` records a theft.
- **Kept:** the unit's provider commits `take`, with a case and location, and the unit goes into that person's possessions.
- **Witnesses.** Perception has no action for taking a loose item, so this item submits its own through `prepare(sample,poses,time)` and `commit()`. A `transfer` counts only when the viewer sees both the `hand` and the `object` point, within 10 m in full light and less in poor light, and inside 55° to each side. Put the object point on the face turned to the viewer. A watcher who was asked and saw it intervenes with 95% probability and another witness with 20%. Nobody else reacts, and gossip cannot carry it.

**Staff.** In an open food business with staff on duty, opened food and drink left unattended for 20 minutes is cleared to the nearest bin. `bins.ts` serves only the player, because `journal.deposit` requires the player as holder and refuses plates and pints. Milestone 5 adds a staff path to the food journal, with plates and pints going to the counter. At closing time, staff take every other left item to the counter and its provider commits `lose`. Nothing in `src` commits `lose` or `lodge` today. No staff means nothing is cleared.

All draws use a seed made from the unit, its placement revision and the resident's ID, so a reload cannot change the outcome. `offscreen-city-simulation` does not move residents past items. When an area loads again, this item therefore estimates the passers-by from the time away, one per 10 minutes by day and one per hour from 23:00 to 6:00, both chosen, and applies their draws. On screen, the person must walk up and reach. An item never disappears in view.

### Returning a lost item

A counter registered as a lost-and-found desk is a normal resting surface with one extra rule. When a unit that carries a loss record is put on it and a clerk is on duty within 3 m, the clerk takes it 1.5 s after contact, and the unit's provider commits `lodge` with the unit's own loss case and an anchor place.

- A unit without a loss record stays on the counter, and `offered` is sent for lost-and-found to handle.
- With no clerk, the unit stays until one is on duty. In the game two figures always stand behind the Turnkey desk, but they have no duty record. Milestone 5 registers the one at room (−67.362, −13.435) as the clerk.
- The player's own item is never lodged unless they reported it lost.

### Values to confirm from footage

Count these at the source's own frame rate: in GTA V or Red Dead Redemption 2, a drop from key press to leaving the hand (0.10 s here); in Half-Life: Alyx or Red Dead Redemption 2, setting down from first motion to contact (0.46 s) and to rest (0.34 s); in Fallout 4, the delay before a held object follows the crosshair (0.20 s).

## States and edge cases

The player's gesture has these states. Only one gesture can exist at a time.

| State | Leaves when |
|---|---|
| `idle` | T goes down with something in hand: `armed` |
| `armed` | released before 0.20 s: the tap rules; still down at 0.20 s: `preview`; cancelled: `spent` |
| `preview` | released on a valid spot: `placing`, or `tossing` for a distant container; released on a refused spot: `idle`, with the reason shown for 1.5 s; cancelled: `spent` |
| `placing` | finished at 0.80 s: `idle`; interrupted before contact: `idle` with the item in hand |
| `dropping` | settled at 0.44 s: `idle` |
| `tossing` | the item enters or lands: `idle` |
| `spent` | T goes up: `idle` |

**Interruptions.** Loss of window focus, a paused game, custody, a fall, a hit, entering a vehicle, travel and opening the phone or map all cancel `armed` and `preview`. The later release is swallowed. The preview is also cancelled when the item in hand is used up, taken or switched.

**Seated.** The activity service denies `drop` while seated. Both a hold and a tap show "Stand up first", and E at a table setting still works for food. A later seated reach must first change that rule. `drop` is also denied while airborne, swimming, climbing, driving or riding, fallen, restrained or using a focus view.

**Loading.** Until the item's model, its profile and the surface under the crosshair are ready, the hold shows no preview and a release does nothing.

**A commit that is refused.** `Grips.release` can answer stale, busy or denied. Keep the item in hand, return the hand in 0.10 s, show "That did not work" and send `cancel` with the reason. Never retry by itself.

**Stopping and restarting the module.** An error thrown in `setup` stops every feature and the start of the game, so `setup` must not throw for a missing model, support or desk. An error thrown in `update` stops this item and everything that requires it. Stopping cancels a gesture that has not committed, removes the preview, listeners and wheel capture, and gives T back to the previous handler. A toss in flight ends at its saved floor spot. A late result from an earlier start is discarded by its generation number.

**The support moves, breaks or goes.**

| Event | What happens to the item |
|---|---|
| Furniture is moved gently by its owner item | the item moves with it, and the new poses are saved with one `settle` request for each registering provider, built from revisions read at that moment. One batch across providers is refused |
| Furniture tilts over 12°, is knocked or breaks | the item becomes a physics body, falls and is saved where it stops |
| The lower item in a stack is taken | everything above it falls, lowest first |
| The support is missing when the area loads | the item goes down to the nearest surface below it, and `settle` is saved |
| The place is now solid, for example after a new wall | the item goes to the nearest clear spot within 2 m on the same level, else its provider commits `lose` with the building as location |
| The building closes for good | its owner item calls `evict(place)`, and items are treated as left at closing time |

None of these ever deletes an item.

**Contact with bodies and vehicles.** Loose units are not physics bodies today; only thrown food is. Milestone 3 registers units within 30 m of the player as sleeping bodies through `registerBody`, which needs a registered material and refuses an overlap deeper than 0.02 m. On a support whose barrier stands higher than that, exempt that barrier or keep the unit without a body until it is disturbed. A person walking into a light thing on the floor pushes it and is not slowed. An item of 2,000 g or more and taller than 0.10 m stops them, as furniture does. physics-and-ragdoll decides vehicle hits. A body's new resting pose is saved once.

**Walls, glass, doors and floors.** Reach, tosses, attendance, watching and a resident's draw all need a clear line on the same level. Breaking a pane opens the line. A closed door blocks it.

**Weather and time.** The rules never change with either. Snow and rain change the item's look through surface-weather-layer. Wind moves nothing until `street-litter` or wind-field calls `displace`, and then only things lighter than 20 g.

**Reload.** Save nothing new. Inventory already stores the unit's anchor, city, room, level, position in metres, unit quaternion and support key. On load, draw the unit at that pose without a fall, and check its support once the area is ready. A preview, an uncommitted plan and a half-finished hand motion are not saved. The draws for left items are computed again from their seed. The time an item was put down is read from Inventory's history, which is never trimmed today. Supports are not saved, so each owner registers its support again at startup, before the support check runs. Until then the unit keeps its pose.

**Old saves.** Loose units have the anchor `["loose", unit]` and no `support`. They rest on the floor as before. A unit saved with a support key that no longer matches follows the "missing" row above.

**Protected and special items.** A found item under pick-up-and-hold's protective hold may be placed, lodged or given back, but not sold. Items that must return to their issuer may be put down, and the issuer may collect them. A unit that is `fixed`, sealed or on a tether is refused with "You cannot put this down".

## Interfaces

### What this item provides

The code is in `src/things/place-and-drop/`, with a default export in `thing.ts` following [feature modules](feature-modules.md). Its `requires` lists `interaction-arbitration`, `player-activity-state`, `inventory-and-ownership`, `held-props-and-grips`, `food-and-drink-items`, `physics-and-ragdoll`, `perception`, `resident-model` and `game-clock`, which all exist. There are no optional dependencies: `ctx.get` throws for an unlisted id, and a listed id that is missing stops startup. Items not built yet, such as `pick-up-and-hold` and `throw-objects`, therefore require this one and register themselves with it.

```ts
type Vec=[number,number,number]
type Reason='far'|'nothing'|'water'|'steep'|'blocked'|'falls'|'rolls'|'weight'|'closed'|'locked'|'size'|'full'|'closer'
type Support={key:string,polygon:Vec[],normal:Vec,rating?:number,
  kind:'furniture'|'ground'|'item'|'counter',revision:number}
type Spot={unit:string,xyz:Vec,q:[number,number,number,number],support:string,
  mode:'place'|'drop'|'stow'|'toss',ok:boolean,reason?:Reason}

place.preview():Spot|undefined
place.check(unit,xyz,q,support):Spot       // pure, for residents and other items
place.put(actor,unit,spot,cause):Result    // the same timeline for any actor
place.drop(actor,unit,cause):Result        // at the feet
place.supports(source,{at(x,y,z,level),changed}):remove
place.container(source,{at(ray),open(id),opening(id)}):remove
place.moved(supportKey,matrix):void
place.displace(unit,cause):void            // hands the unit to physics
place.evict(place):void
place.desk(id,{support,clerk():string|undefined}):remove
place.watch(unit,person,untilMinute):remove
place.releaseTap('food'):void
place.subscribe(listener):remove
```

Each registration belongs to one source, and a second registration of the same source throws. A remover may be called twice. An unknown kind, cause or support is refused with an error, never ignored. Listeners are called from a queue in the next update, not inside the commit. One that throws is detached and reported, and the others still run.

**Events** carry a sequence number, unit, actor, token, game minute, support or container, and pose. They are `begin`, `contact`, `placed`, `dropped`, `tossed`, `stowed`, `settled`, `cancel`, `left`, `taken`, `cleared`, `offered` and `lodged`. Moving the preview sends no events. Every outcome starts with `begin` and continues as follows:

- Placed: `contact`, `placed` and `settled` at 0.46 s.
- Dropped: `dropped` at 0.10 s, `settled` at 0.44 s.
- Put in a container: `contact` and `stowed` at 0.46 s.
- Tossed in: `tossed` at 0.24 s, `stowed` at 0.24 s + T. If blocked, `settled` when it stops.
- Interrupted: `cancel` with a reason. A gesture cancelled during the preview sends only `cancel`.

Other items may act on a unit only after `placed`, `dropped`, `stowed` or `settled`.

### What this item uses

- **Inventory**: `get`, `at`, `contents`, `view`, `history`, `serial`, `preview`, `commit` and `subscribe`. Placement commits the change kind `drop`, a container commits `stow`, and a body coming to rest commits `settle`. Inventory does not check physical reach, so this item does so before every commit. A write from inside a listener is refused as `busy`, so queue it for the next update. `drop`, `stow` and `settle` succeed for the unit's holder, for its owner when nobody holds it, or for the provider that registered it. Every resident, staff or support change goes through that provider. Nothing indexes loose units by position, so build that index from `subscribe`.
- **Food**: put food down only with `city.state.property.dropOrder(id,place)`, then clear the Life hand state as `tables.ts` does. A plain Grips release would leave `book.food` stale.
- **Anchor.** Keep the anchor `JSON.stringify(['loose',unit])` for every placed and dropped unit and fill in the optional `support` field. The support key is `JSON.stringify(['support',building,level,part])` for furniture, `JSON.stringify(['item',unit])` in a stack, and absent for the ground. `space(ctx)` calls every unlabelled building `exterior`, so use the food journal's room name `key('building',id)` for indoor units, and make `loose.ts` compare with the same name.
- **Grips**: `inspect`, `read`, `bounds`, `begin`, `sweep`, `release`, `settled` and `subscribe`. `release(token,destination,cause,minute)` needs an attached grip, commits `drop` or `stow`, ends the grip and emits `release` and `finished`. Add a voluntary entry that also takes a target pose and a fall time. With 0 s it settles at once, and with 0.34 s it runs the present flight to the target. `settled` works only for a unit that has a flight.
- **Activity**: only the owner of the hands may begin `drop` or clear them. Begin it in the name of the load's present owner, which is `life`, `loose-prop` or `bag`, all registered with `drop: 0`, and commit with `hands: null`. A separate owner `place-and-drop` would be denied. Movement is `cancel-on-move` for placing and tossing, and `free` for dropping.
- **Pickup**: `held`, `bounds`, `inspect`, `release` and `subscribe`. Until it exists, use Grips and `loose.ts`.
- **traversal-markup**: pick-up-and-hold names the hooks `supportAt`, `surface`, `approach`, `changed` and `ready`. That item has no spec yet. Until it exists, use registered supports first, then the drawn top found by milestone 1's surface query. Never treat a movement barrier or a bounding box as a surface.
- **furniture-asset-contract** supplies support planes, bounds and ratings. **storage-and-shelving-home** supplies `spots`, `giveBack`, shelf ratings and its 80 kg total. The stricter of their rules and these decides.
- **fitness-centre-interiors** owns gym lockers and registers `container` for an open one, as does the builder of any other locker.

### Input, and who decides

- Move the T branch out of `Connections` into one method with the edges `press` and `release`, used by keyboard, gamepad and touch. control-and-comfort-options may rebind the key, and gamepad-controls sends RB there. When this item is stopped, the old branch runs again on the press.
- The wheel handler at line 137 of `src/input.ts` asks this item first and calls `cam.zoom` only when it is refused. Do not use `installFilter`: it allows one filter, and `ui-framework` holds it. Today the right button does nothing, and left click sends `primary` to interaction-arbitration, so both need a new check while a preview shows. The game has no gamepad code, so milestone 6 adds it for these buttons.
- Touch gets a "Put down" button through the auxiliary actions of touch-hud-layout, shown only while something is in hand. The phone's present choices to drop and throw remain.
- The `drop` action of belongings-screen calls `place.drop`. If the player is carrying a person, the item that owns that carry takes T first.
- interaction-arbitration has no slot for T. This item adds no E offer for placing, so sitting, doors and pickup keep E.

### Hooks for later items

None of the wishlist's 2,186 items lists place-and-drop as a dependency. These related items get hooks.

| Item | Hook |
|---|---|
| throw-objects | `releaseTap('food')`, and `container` openings as landing targets |
| lost-and-found, quest-lost-belongings | `offered`, `lodged`, `left`, `taken`, `desk` |
| campus-service-desks | `desk` with its real clerk |
| give-and-take-items | with a person under the crosshair within 1.60 m there is no preview, so that item may use the press |
| home-furnishing-by-player | `moved` |
| carry-heavy-objects | `check`, `put`, and the event `placed`, which ends the slow walk |
| street-litter, wind-field | `displace` |
| equipment-on-body | `container` for a worn or set-down bag |
| crime items | `taken` with its case, and `watch` |

### Existing callers and checks

- `Connections.drop` is called by the T branch, the phone choice at line 409, the counter-attack branch near line 903 and `src/things/damage-model/thing.ts` line 96. All keep calling it. `tools/things/player-activity-state/owners.mjs` calls it and replaces `Encounters.drop`, and stays valid.
- `Connections.throwItem` is called by the T branch and the phone choice at line 412.
- `tests/play.mjs` line 392, `tests/contact.mjs` line 213, `tools/things/physics-and-ragdoll/coverage.mjs` lines 14 and 91, and `throws.mjs` lines 98, 133, 142, 153 and 156 send a full key press. That is a tap, so they need no change.
- `tools/things/physics-and-ragdoll/throws.mjs` line 44 holds T for about 0.20 s and expects the throw on the press. That would now be a hold, so change it to a full press. Lines 52 and 54 then test a second press with empty hands.
- `tools/things/held-props-and-grips/check.mjs` must still pass, with floor drops unchanged.

## Coverage

The feature works everywhere the player can stand, which today is Waterloo only. On a 20 m grid, all 13,685 points allowed by `insideWorld` in `src/geo.ts` are in Waterloo by `municipality`. Kitchener is covered by the same rules when the map reaches it. Surfaces come from these sources, in this order.

1. Supports registered by furniture-asset-contract, storage and desks.
2. The authored table settings in `supports` from `food-and-drink-items/placements.ts`. `dining` in `src/foodrow.ts` records one of 0.26 × 0.316 m for each empty seat. They stay E targets for food, and the table around them is an ordinary surface.
3. Any drawn top found by the surface query that passes the nine-point test, such as a bench, desk, low wall, step, shelf or the roof of a parked car. If the car drives away, the item falls off.
4. The ground from `Physics.height`.

The coverage tool, `tools/things/place-and-drop/coverage.mjs`, visits every room level listed by `tools/things/food-and-drink-items/placements.mjs`. It tests the centre of every recorded table setting and the floor 0.80 m in front of it. In each city it also tests 50 benches, 50 points on paths and 50 on lawns, picked with seed 17 from points that pass `insideWorld`. It prints the number tested, accepted and refused by reason. For Kitchener it prints "no reachable points" while there are none, and fails if some exist and are not tested. Every setting must accept a phone, whose 168 mm diagonal fits 260 × 316 mm in any direction. The settings have not been counted here.

**Lost-and-found desks.** Register the Turnkey desk in the Student Life Centre. `src/slc.ts` line 99 builds it on level 1 at (−66.782, −12.641) in room coordinates, 7.312 m wide. The support is its public ledge, 0.382 m deep, centred at room z −12.307 with its top 1.2295 m above the floor. Library desks and the transit centre are registered by campus-service-desks and the transit items when those build them. Every other counter is an ordinary surface.

**Variants** come from the held items.

## Art direction

Only the preview, its outline and its label are new. There are no new models.

- **Preview.** It is lit by the scene. The outline follows the silhouette, with no glow, pulse or particles.
- **Shadow.** One soft contact shadow, at most 35% dark, reaching 30 mm beyond the footprint.
- **Placed items** keep their own materials, wear, print and shadows. Contact shows no gap and no flicker. Raise an item by 0.5 mm in the drawing only when its flat base lies exactly on the surface.
- **Text** uses the prompt style and localized-text-system. Signs belong to the desks.

| Budget | Limit |
|---|---|
| Preview | at most two extra draw calls and twice the held item's triangles, with one preview at a time |
| New texture memory | 0 MB, because the shader draws the stripes and dashes |
| Placed items visible at once, worst case | 120 |
| Triangles for placed items | 1,200 each on average, 120 × 1,200 = 144,000 |
| Draw calls for placed items | at most 24, by drawing equal models together |
| Processor time for a preview frame | 0.30 ms at the 95th percentile |

All these limits are chosen and none has been measured. Milestone 1 first records the present draw calls, triangles and frame time. All copies of an item share its owner's textures.

**Distance.** Draw an item in full until its longest side covers less than 0.5 pixel, then stop drawing it. With a picture 1,080 pixels high and a 55° field of view, a side of s metres at d metres covers 1,037 × s ÷ d pixels, so a book 0.25 m long is dropped at 518 m. A reduced model from level-of-detail may differ from the full one, captured from the same pose, by at most 2 of 255 in any colour channel of any pixel.

Judge the preview beside `cup-qa.glb` and `pack-student.glb` in `public/assets/things/held-props-and-grips/`.

## Milestones

```json
[
  {"title": "Show where the held item will rest", "goal": "Deliver the QA control, the drawn-surface query and the hold-T preview with resting faces, turning, reach, support, balance and clearance rules, reasons for refusal, and cancel, behind the QA switch and without moving the item."},
  {"title": "Put it down exactly and find it there after a reload", "goal": "Release T to reach out, set the item in the previewed pose with one commit, draw every loose unit on tables as well as floors, pick it up again at table height, and keep the pose across reloads, while a tap still runs the old T branch."},
  {"title": "Drop with a tap and react when supports change", "goal": "Give tapped T to the feet drop while the satchel and food keep their present behaviour, register loose units as bodies, support stacks, and let items follow, fall or resettle when what they stand on moves or disappears."},
  {"title": "Put and toss things into bags, bins and lockers", "goal": "Stow into any open container in reach, toss light items from up to 2.50 m, and handle blocked arcs, full or locked containers and a reload in flight."},
  {"title": "Leave things in public and return lost ones", "goal": "Let residents take or hand in unattended items, staff clear food and collect items at closing, watchers intervene, and a clerk lodge a lost item placed on the Turnkey desk."},
  {"title": "Cover every reachable place within budget", "goal": "Verify tables, benches, paths and lawns at every reachable place with the coverage tool, reported for each city, add gamepad and touch controls, and meet the drawing, memory and frame budgets."}
]
```

## Acceptance checks

### Common setup

Milestone 1 delivers `node tools/things/place-and-drop/check.mjs N DIR`, which runs the checks of milestone N and writes traces and pictures to DIR. It also delivers `walk.placeQA`, on localhost with `?qa` only, with these controls:

- `reset`, `hold(kind)`, `stage(support, container, person or solid)`, `aim(point)`, `draw(list)` for forced random results, `clock(minute)`, `advanceTo(seconds)`, `trace`, `capture(view)` and `dispose`.
- `aim(point)` turns the gameplay camera so that its centre ray passes through a world point. The recording camera is separate.
- `hold` puts a test unit in the hand through Grips without a pickup. It registers test profiles and models for the book, wallet, key, box and laptop, which have none, and saves its units under its own Inventory provider.
- `stage` supplies drawn meshes with their barriers. Staged things vanish on reload, so a reload check saves its unit, reloads, and stages the same support again before the support check runs.

Use the capture harness (`src/things/capture-harness/browser.mjs`) and register the fixture with `registerCapture`. Set the case's `when` to `2026-10-06T12:00:00-04:00` (minute 720) and `seed` to 17, with clear weather, a 960 × 540 view at scale 1 and steps of 1/60 s. Replacing `Date.now` alone does not set the game's clock. `clock(minute)` moves the clock's pinned time. Wait for readiness by event, for at most 90 s. Times count from the first input. An event may be one step (0.017 s) late.

**Pose Q.** The feet are at (37.2097, 5.5938, 42.0229) m east, up and south, on exterior level 0, near the Tatham bench. The body heading is −π/2, the camera yaw is 0 and its distance is 2.70 m, with the pitch set by `aim`. The staged support is 0.90 × 0.03 × 0.42 m, centred at (37.4607, 41.5229), with its top 0.74 m above the feet. It spans 37.0107 to 37.9107 m east and 41.3129 to 41.7329 m south. The real bench seats are 1.3 to 1.7 m north of the feet, so checks that need open paving face south, with camera yaw π.

**Wide camera W.** It stands at (39, 11, 46) and looks at (36.57, 6, 40.78) with the harness's 56° field of view.

**Test book.** It is 190 × 35 × 250 mm and 500 g, with its 190 mm side along east at the start.

### Checks

1. **Milestone 1, player view.** At Q hold the book, aim at the support's centre and press T at 0. Expect nothing at 0.18 s and the preview from 0.20 s, fully shown at 0.28 s (0.20 + 0.08). It lies flat within 1 mm of the support, parallel to its edge, 0.559 m from the feet (√(0.251² + 0.500²)). The label reads "Put down book". The real book is still in the hand with its Inventory revision unchanged.
2. **Milestone 1, wide view.** Repeat check 1 and capture from W at 0.50 s. The preview is visible on the support with its shadow. Then stage an opaque panel 1.0 m wide and 2.0 m high between W and the support. No pixel of the preview shows through it.
3. **Milestone 1, turning.** While holding T, send three wheel notches of 100 units, 0.10 s apart. The heading changes by 45° (3 × 15°) and the camera distance stays 2.70 m. Tap comma three times, and the heading returns to the start within 0.01°. Press slash. With nothing beside it to lean on, the standing face is refused and the reason is shown.
4. **Milestone 1, balance edge.** Aim at the north edge. With the book's centre at 41.3289 m south, it is 16 mm inside the edge (41.3289 − 41.3129). The limit is 15 mm, so the preview is valid. At 41.3229 m it is 10 mm inside and refused with "It would fall off".
5. **Milestone 1, slope, reach and glass.** Tilt the staged support to 11.9° and require a valid preview, then to 12.5° and require "Too steep". Remove the support, face south and aim at the paving 1.30 m south of the feet. The preview stops 0.94 m away, at 37.2097 east and 42.9629 south (42.0229 + 0.94). Aim 1.70 m south and require "Too far away". Restore the support, stage a glass pane between it and the player, and require that no preview appears beyond the pane.
6. **Milestone 1, cancel.** Press T at 0, press the right mouse button at 0.50 s and release T at 0.80 s. Expect one `cancel`, no commit and the book in hand. Repeat with loss of focus at 0.50 s in place of the button.
7. **Milestone 2, player view.** At Q aim at the support's centre, press T at 0 and release at 1.00 s. Expect `begin` at 1.00 s, `contact`, `placed` and `settled` at 1.46 s, and the finish at 1.80 s. Exactly one commit of kind `drop` is made. The saved position is within 1 mm, and each quaternion part within 0.0001, of the last preview.
8. **Milestone 2, wide view.** Record check 7 from W at 60 pictures a second. At contact the book is at most 5 mm and 3° from its final pose. The hand never passes through the support, and the book does not jump as it leaves the hand.
9. **Milestone 2, reload.** After check 7, save, reload the page, stage the support again and return to Q. The book is drawn once, in the same pose within 1 mm, with no fall. Repeat with the phone, aim at it and press E. It returns to the hand through Pickup, or through the table-height reach this milestone adds to `loose.ts` when Pickup is not built. Then repeat check 7 with a coffee. After contact `book.food` is empty, `book.looseFood` has the unit, and E returns it with the same portions.
10. **Milestone 2, interruption.** Repeat check 7 with S pressed at 1.30 s. Expect `cancel`, no commit and the hand back at carry within 0.10 s of the cancel. With S pressed at 1.50 s, after contact, the book stays on the support. In a third run stage a solid box on the spot at 1.40 s, and expect a refusal at contact with the book kept.
11. **Milestone 3, player view.** At Q with no support, press T at 0 and release at 0.10 s. Expect `dropped` at 0.20 s and `settled` at 0.54 s (0.10 + 0.10 + 0.34). The book lies flat 0.577 m from where the feet were at release. Repeat while running south. The run speed does not fall because of the drop. Repeat seated on the bench, and require "Stand up first" with the book in hand.
12. **Milestone 3, wide view.** Stage a stack of three test books with an empty cup on top, and record from W. Remove the bottom book by picking it up through the QA control. The other two books and the cup fall and come to rest within 5 s, and each final pose is saved once. All four units still exist.
13. **Milestone 3, support edge cases.** Put the book on the support. Move the support 0.50 m east through `moved`, and require the book to move 0.50 m in one request. Repeat with the phone beside it, which has another provider, and require two accepted requests. Save, reload without staging the support again, report the area ready, and require the book on the ground directly below its last place. Then stage solids at all four drop directions, tap T, and require "Move to a clear spot" with the book in hand.
14. **Milestone 3, present behaviour.** Run the updated `throws.mjs`, `tests/play.mjs` and `tests/contact.mjs`. A tapped coffee still leaves with velocity (0, 2.46, −9) m/s, as that script requires today, and a tapped satchel still drops.
15. **Milestone 4, player view.** Stage an open, empty satchel on the ground at (37.4607, 41.5229), 0.559 m away, and aim at it with the book. The label reads "Put in satchel". Press T at 0 and release at 1.00 s. Expect `stowed` at 1.46 s and the book in the satchel's contents.
16. **Milestone 4, toss in the wide view.** Face south, stage the open satchel 2.00 m south of the feet at (37.2097, 44.0229), and record from (41, 9, 43) looking at (37.21, 6, 43). Release at 1.00 s. Expect `tossed` at 1.24 s and `stowed` at 1.78 s (1.24 + 0.30 + 0.12 × 2.00). At 2.51 m expect "Too far away". The phone at 2.00 m gives "Move closer".
17. **Milestone 4, edge cases.** Try a 340 × 220 × 240 mm box and require a size refusal, because the satchel holds 300 × 220 × 100 mm. Put in eight 20 g keys, its limit. The ninth is refused as full. Repeat check 16 and stage a solid panel in the arc at 1.40 s. The book settles on the near side. Repeat it with a reload at 1.40 s and find the book once, on the ground by the satchel. Then try an open, a closed and a padlocked staged locker, 0.28 m wide, 0.43 m deep and 0.90 m high.
18. **Milestone 5, player view.** Place the phone on the support, mark the area as public in the QA control, move the player 8 m south and stage one resident 1.2 m from the phone. Force "takes" and "hands in". The resident starts to reach after 5 s, lifts the phone by hand and carries it to a staged counter, with no `take` committed. Force "keeps", and require one `take` with a case. With a staged witness 4 m away facing the hand and phone, one observation is saved, and with an opaque panel between them none is. Force "does not take", and require no change after 10 minutes.
19. **Milestone 5, attendance and rates.** With the owner 5.9 m away and a clear line, run 100 residents with real draws, and require that none takes the phone. With the owner 6.1 m away, run 10,000 seeded draws and require 3% ± 0.6 points. Three standard errors are 0.51 points. Two runs with the same seed give identical results.
20. **Milestone 5, wide view with staff.** Use a fixed camera that sees the whole room at Lazeez, with one staged member of staff given a duty record by the QA control. Leave an opened coffee on an empty table at minute 720 and move the player over 6 m away. At minute 739 it is still there. From minute 740 the member of staff walks to it and bins it by hand. It never vanishes in view.
21. **Milestone 5, Turnkey desk.** Go to level 1 of the Student Life Centre and stand at room (−66.782, −11.77), 0.40 m from the desk's front on the public side. The registered clerk is 1.27 m from the target. Hold the wallet of resident 100064, for which the QA control has committed `lose` through its provider `resident-model`, and place it on the ledge at (−66.782, −12.307), 0.54 m away. Its underside is within 1 mm of the drawn ledge, not at the 1.27 m barrier. Expect `placed`, then `lodged` 1.5 s later with the same case. With the clerk marked off duty it stays on the desk. A wallet with no loss record gives `offered` and stays.
22. **Milestone 6, coverage.** Run `coverage.mjs`. Waterloo has 150 outdoor points, and Kitchener reports "no reachable points" on today's map. Every recorded setting accepts the phone, and the printed number of settings equals the sum of `empty` printed by `placements.mjs` on the same commit. No refusal lacks a reason.
23. **Milestone 6, real places in the player view.** Place a phone on a table inside Lazeez, reached from (266.89, 7.76, −260.07), and on the ground at T&T in Waterloo, at (285.38, −0.61, 814.28). Reload at each and require the same pose within 1 mm.
24. **Milestone 6, wide view and budget.** Stage 120 test books directly on the ground in a 12 × 10 grid at 0.40 m spacing, 4.4 × 3.6 m, centred at (37.21, 44.42), south of the bench. From (37.21, 13, 50) looking at (37.21, 5.6, 44.42), compare with the same view without them. The books add at most 24 draw calls and 144,000 triangles. Time outside the capture harness, which replaces `performance.now`. Over 600 frames, after 120 frames of warm-up, the 95th percentile frame time rises by at most 1.0 ms. A preview adds at most two draw calls and takes at most 0.30 ms of processor time at the 95th percentile, timing 100 updates together and dividing by 100.
25. **Milestone 6, reduced detail.** If any placed item uses a reduced model, capture it and the full model from the same pose at the switching distance and at twice that distance. No channel of any pixel differs by more than 2 of 255. If none does, the tool reports "full models only".
26. **Milestone 6, other controls.** Repeat checks 7 and 11 with a simulated RB and with a touch pointer on the "Put down" button. The events and times are the same. Dragging 41 CSS px off the button cancels, and dragging 39 does not.

## Out of scope

- Aimed throws with an arc, force and breakage belong to throw-objects.
- Moving and buying furniture belongs to home-furnishing-by-player. Hanging things on walls or hooks is not included.
- Claims, holding periods and rewards belong to lost-and-found and campus-service-desks.
- Opening bags, bins and lockers, and setting down a carried person, belong to the items that own them.
- Theft reports, police and charges belong to the crime items.
