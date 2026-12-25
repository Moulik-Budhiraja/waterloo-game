# Touch controls for fighting, climbing, swimming and carrying

## Summary

A phone player can do everything with their body that a keyboard player can: punch, guard, throw, jump, grab a ledge, dive, climb, let go and put things down. Three things never move: the stick on the left, the camera drag on open screen, and one vertical button on the right that is Jump on land, Grab beside a ledge and Dive in deep water. A punch button above it shows the verb that a press will perform now, becomes Block when a blow is coming and becomes Throw after the player aims. Two small cells beside them carry Guard, Aim, Drop, Down or Let go, and each cell exists only while its action is possible. This item builds the routing, the faces, the visibility rules and the thumb-clearance rules; each mechanic keeps its own rules, timing and refusals, so touch, mouse and gamepad reach the same result. It works on today's punch, eat, throw, drop, mantle and swim code, and it uses test providers for mechanics whose owners have not been built yet. Guarding, aiming, ladders, ledge hangs, underwater swimming, crouching and heavy loads do not exist in the game today and have no specs yet, so their words appear only when an owner registers.

## References

No footage was played or timed for this spec, and the game was not run. Frame counts below were made by the named dependency specs. Everything else comes from text pages and from reading this repository.

**Contextual buttons in Grand Theft Auto on phones**

- [Pocket-lint launch report, 11 December 2013](https://www.pocket-lint.com/games/news/rockstar/125770-gta-san-andreas-launches-on-iphone-and-ipad-with-game-controller-support/) describes "contextual control options to display buttons only when you need them." Take the rule that an action without a possible result has no button.
- [Pocket-lint review, 13 December 2013](https://www.pocket-lint.com/games/reviews/rockstar/125822-grand-theft-auto-san-andreas-iphone-and-ipad-review/) says that in water the player gets two on-screen buttons, one to swim on the surface and one to dive. Take the two-button water layout, placed on the same two controls used on land. The page gives no timing.

**Fortnite movement on one jump button**

- [ComicBook.com on Chapter 2 swimming, 15 October 2019](https://comicbook.com/gaming/2019/10/15/fortnite-chapter-2-how-to-drive-boats-swim/) reports that the jump button in water performs "a sort of dolphin dive", and that sprinting while moving forward swims faster. Take the same button for jump and dive, and the stick's outer ring for fast swimming.
- [Epic's player movement page, undated](https://dev.epicgames.com/documentation/en-us/fortnite/player-movements-in-fortnite-creative) describes jump being pressed at an obstacle to hurdle it. Take one button for every upward movement.
- [Epic's touchscreen control page, undated](https://dev.epicgames.com/documentation/fortnite/developer-customizable-touchscreen-controls-in-fortnite) says: "If you unsubscribe from a default action in Verse, the engine automatically hides the corresponding touchscreen button." Take visibility that is derived from the action's own state, never set by hand.

**Timing already counted by dependency specs**

- [GTA Online punch clip, 13 November 2020](https://tenor.com/view/gta-punch-bash-biff-clout-gif-19183579), counted in `design/specs/interaction-arbitration.md` at 25/3 frames per second: the arm opens at frame 8 and crosses the face at frame 10, so 2 × 120 = 240 ms, and the stance is planted at frame 14, so (14 − 10) × 120 = 480 ms later. It shows how little time a defender has, which is why a separate Guard cell exists as well as the Block takeover.
- [Fortnite chest prompt clip, 17 September 2019](https://tenor.com/view/opening-chest-loot-box-treasure-treasure-chest-guns-gif-15068081), counted in the same spec at 20 frames per second: one prompt replaces another within one 50 ms sample, with no blank frame. Take instant face replacement without a fade.
- [GTA V parkour clip, 21 May 2022](https://tenor.com/view/parkour-gta5-gif-25743024) is used by `design/specs/jump-and-landing.md`, which owns jump and mantle timing.

**Hands, reaction and accessibility**

- [Parhi, Karlson and Bederson, 2006](http://www.cs.umd.edu/hcil/trs/2006-11/2006-11.htm) recommend thumb targets of 9.2 mm for single presses and 9.6 mm for repeated ones. Phones show about 160 CSS pixels to the inch, so 9.2 mm is 9.2 ÷ 25.4 × 160 = 58 px. Use it for hit areas.
- [Woods and colleagues, 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4374455/) measured simple visual reaction in 1,469 people at roughly 213 to 231 ms on average. Only the search summary of this paper could be read here, not the article body. It supports treating a press made within 100 ms of a face change as a press on the old face.
- [WCAG 2.2, 12 December 2024](https://www.w3.org/TR/2024/REC-WCAG22-20241212/), criterion 2.5.5, sets a 44 by 44 CSS pixel target. Use it as the smallest drawn cell.
- [Pointer Events Level 2, 4 April 2019](https://www.w3.org/TR/2019/REC-pointerevents2-20190404/) defines capture, lost capture and cancellation for each pointer. Use it for the finger lifecycle.
- [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/full-list/) (undated) advise alternatives to held buttons. Aim is therefore a toggle on touch.

## Player experience

The player's left thumb rests on the stick and the right thumb rests on Jump. Walking across the Arts Quad with empty hands, they see the stick, Jump and Punch. There is no Aim, Drop or Guard, because none of those would do anything.

They tap Punch and the body swings. Somebody squares up and swings back. As the attack starts, the same button reads Block in the next frame. The player presses and holds, the guard goes up, and it comes down when the thumb lifts. Then the button reads Punch again. If the thumb was already on its way down when the word changed, the press still throws the punch the player meant. A player who wants to guard early uses the small Guard cell, which is present for as long as guarding is possible.

They pull a coffee from the bag. The upper button now shows the coffee's own verb. A small Aim cell appears beside Jump. One tap turns Aim on, the cell stays lit, and the upper button reads Throw. They steer with the left thumb, drag the view with the right, and tap Throw. The cup leaves the hand, Aim turns off, and both labels go. Sliding a thumb that holds a button also turns the camera, so Guard never freezes the view.

They run at a waist-high wall and press Jump. In the air the button reads Grab while a ledge is truly in reach. Pressing or holding it pulls them up. Pressing slightly early also works, as it does today, because the word is information and never a lock.

They walk into Silver Lake. Swimming starts by itself and the same stick swims. When the water is deep enough and they are moving, Jump reads Dive. After a dive it is greyed for less than a second. On a ladder the stick climbs, its outer ring climbs faster, and the small cell reads Let go or Slide.

While a thumb covers a button, its word and state are repeated just above the thumb.

## Behaviour and numbers

### The controls

| Control | Desktop equivalent | What touch shows |
|---|---|---|
| Stick | W, A, S, D; Shift above 0.91 of travel | Always present while the body can move or climb |
| Camera drag | Mouse movement | Open screen, plus any held body button after 11 px of slide |
| `vertical` | Space | Jump, Grab, Dive, Swim up, or a climbing owner's word |
| `primary` | Left mouse | The resolver's primary winner, Block during a threat, Throw while aiming |
| `secondary` | Right mouse, held; not bound today | Guard or Aim |
| `lower` | C, not bound today; T keeps its own throw or drop | Drop, Put down, Down, Slide, Let go, Crouch |
| `interact` | E | Unchanged; owned by interaction-arbitration |

The stick's 0.91 run threshold, 0.32 radius and 0.30 thumb travel, and the camera's 1.42 finger factor, are the existing values in `src/input.ts` and stay. The 11 px slide threshold and the 414 ms scene-tap limit are also the existing values there. Do not bind Ctrl: the key handlers in `src/input.ts` and `src/connections.ts` ignore every other key while Ctrl is down, so W and E would stop working, and browser shortcuts would fire.

### Two kinds of routing

`primary` and `interact` keep using the resolver in `src/things/interaction-arbitration`. A press goes through `controls.arbitration.edge(slot, down, control, device)`, so touch gets the same winner and the same refusal as the mouse. `control` is the pointer id for a finger, `Mouse0` for the mouse, `KeyE` for the key and the button's id for a synthetic click. A scene tap is separate: `service.tap` sends primary down and up inside the resolver.

`vertical`, `secondary` and `lower` are body inputs that the resolver cannot express. They use a new role registry, described under Interfaces. An owner registers one query and one input function for a role. Desktop keys, gamepad buttons and touch cells all call the same input function. No mechanic may have a separate touch path.

For each role the registry asks every provider in each drawn frame and takes the highest priority face. Ties go to the lower provider id in ascending text order, so the choice cannot flicker. Owner priorities are fixed in this table. The order is chosen so that the state the body is in beats the thing it is holding.

| Role | Priority order, highest first |
|---|---|
| `vertical` | climbing or hanging owner 40, underwater owner 30, surface dive 20, ledge grab 10, jump 0 |
| `secondary` | guard while a threat is live 30, aim that is already on 20, aim for a held item 10, guard with no threat 0 |
| `lower` | climbing or hanging owner 40, underwater owner 30, carried load 20, crouch 0 |

Losing faces are not drawn. When both Guard and Aim are possible and no threat is live, Aim wins because the player has deliberately equipped an item. When a threat starts, Guard takes the cell and Aim turns off, because an armed throw during a guard would leave two meanings on the punch button.

### One press, one meaning

Every body press has this timeline. Times start at pointer down.

| Phase | Time | Rule |
|---|---|---|
| Press | 0 ms | The face shown now is bound to this finger. The owner's input function gets `down` in the same event. |
| Hold | until lift | The meaning cannot change, even if the face would otherwise change. Slide beyond 11 px turns the camera. |
| Release | at lift | The owner gets `up` once. The button then shows the current face in the next drawn frame. |
| Cancel | on lost finger, blur, pause or permission loss | The owner gets `cancel` once. No release action happens. |
| Buffer | none | This item stores no future press. The existing jump buffer of 0.15 s and catch window of 0.29 s stay with their owners. |
| Contact, miss, recovery | the owner's times | The button is disabled with `aria-disabled=true` while the owner reports recovery. |

If `down` returns `false`, the press is refused: the button gives its pressed look for 120 ms, no `up` or `cancel` follows, and the finger remains consumed until it lifts. 120 ms is chosen to show for seven frames at 60 frames per second. If `down` returns `pending`, the owner may accept or refuse later. A late acceptance for a finger that has lifted is answered with `cancel`, never with a new action.

### Appearing and leaving

A face appears in the first drawn frame in which its query is true. It leaves after its query has been false for 120 ms without a break. This delay is chosen to stop flicker at a ledge or shoreline. During those 120 ms a press is sent to the owner, who refuses it in the ordinary way. Replacement of one face by another is immediate and has no fade, following the prompt clip above.

Pause, menus, cutscene ownership, driving and being knocked down remove body faces at once, without the 120 ms, because the whole control set has changed.

### Punch, Block and Throw

**Punch.** With no threat and no aim, `primary` shows the resolver's winner. Today that is `fists`, or `eat` for held food. The resolver starts `fists` at pointer down and tells it nothing about the hold. To charge a heavy swing, melee-punching must register its own primary provider with a policy. The current swing blocks another for 480 ms (`punch` in the main program).

Existing limits apply. Punch is absent while seated, reading, off the ground or holding a product, because `fight` is denied when `status.equipped` is true. During a swing the button stays and is disabled. A throw also sets `city.strike`, but starts no fighting action, so after a throw `primary` is hidden for 480 ms and then reads Punch. A carried satchel does not stop a punch.

**Block takeover.** The block owner publishes a threat `{id, contactIn, valid}`, where `contactIn` is the time in milliseconds until the blow could land. Nothing publishes this today, but the data exists. In `src/encounters.ts` a resident in `mode==='fight'` lands a blow within 1.05 m, from `counter + 0.08` to `counter + 0.27` s, and then sets the next `counter` 0.73 s ahead. In range, `contactIn` is about `(counter + 0.08 − elapsed) × 1000`. A resident who arrives after `counter` can strike at once, which gives no takeover. block-and-dodge must publish this; its own warning time is its decision.

- When `contactIn` is at least 200 ms, `primary` changes to Block, and its press goes to the `secondary` role's guard owner. When `contactIn` is less than 200 ms at first notice, no takeover starts. The figure is chosen as the 100 ms protected period plus 100 ms for the owner to raise the guard.
- A press within 100 ms of the change is bound to the previous face. If the previous action is no longer allowed, the press does nothing. A press at exactly 100 ms is Block. 100 ms is chosen because it is under half of the quickest average reaction cited above (213 ms), so such a press cannot be an answer to the new word.
- The change waits if a finger already holds `primary`. It happens at lift only if the threat is still valid with at least 200 ms left.
- When the threat ends, the button returns to the resolver's winner. If Block is held, the guard stays up until the finger lifts.
- A second threat during a takeover extends it without another protected period, because the word has not changed.
- A quick tap on Block or Guard is passed as `down` and `up`. block-and-dodge decides that this is a dodge and takes its direction from the stick. This item sets no dodge threshold.

**Guard.** `secondary` shows Guard whenever the block owner's query is true, with or without a threat. Guard and Punch are different fingers and may be held together; the block owner decides whether a punch from guard is legal. The existing `fight` intent cannot stand for guarding: it is denied with a product in hand and during the player's own swing, which are times when Guard is needed. block-and-dodge must add a `block` intent with its own rules in `player-activity-state`.

**Aim and Throw.** With an aimable item in hand, `secondary` shows Aim. On touch, a press toggles aim at pointer down, because the thumb that would hold Aim must also press Throw. The desktop control is a hold. control-and-comfort-options may later offer a held version.

While aim is on:

- `primary` shows Throw, supplied to the resolver as a primary offer with priority 10. `eat` has priority 0, so Throw wins.
- The offer uses the resolver policy `{duration:0.12, on:'release', tap:true}`, where 0.12 is in seconds, as in the existing door offers. It is chosen to equal the caption delay below. Lifting throws, so the player can hold, slide to correct the aim, and let go. The provider commits in its `release` callback for a lift of any length. Without `tap:true` the resolver would cancel a lift before 120 ms as too short. If the throw cannot start, the provider reports `refusal` itself. Every `release` must report `commit` or `refusal`, or the press stays active and blocks the slot. The resolver's progress value is not drawn for Throw, because there is nothing to wait for. Losing the finger throws nothing.
- Aim ends after a successful throw, a second Aim press, loss or change of the item, entering water, climbing, sitting, a car or a menu, a threat takeover, or a clear of all input. A refused throw leaves aim on.
- A scene tap throws nothing while aim is on, since a tap meant for the camera would lose the item. `service.tap` gets a guard for this in milestone 3. The left mouse button still throws.
- Aim has no time limit. It is a deliberate state with a lit cell and an off switch.

Until aim-mode and throw-objects exist, this item supplies the provider itself. It is true when `life.product` is set and `activity.can('throw', {owner:'life'})` allows it, and it calls the existing `city.throwItem()`. That is the same method as desktop T, so distance, noise, litter and refusal rules match.

The provider is registered with `arbitration.service.register`, not through the `adapter` sources, which have only `begin`. Its offer needs `self`, `intent:'throw'`, `context.owner:'life'` and an `item` equal to the view's item, or the resolver discards it. `throwItem()` returns nothing and can fail, for example when the hand is inside a wall, so the provider compares `life.product` before and after the call: cleared means `commit`, unchanged means `refusal`. The resolver removes a provider for good if its `query` throws, so `query` must not throw. throw-objects removes the temporary provider in the same change that registers its own.

### The vertical button

| State of the body | Face | Press does |
|---|---|---|
| On the ground, jump allowed | Jump | Existing `input.jump` and held jump |
| In the air, no ledge in reach | Jump, disabled look | Existing 0.29 s catch window still opens |
| In the air, ledge in reach | Grab | Existing catch; the mantle starts |
| Swimming, dive valid | Dive | Existing surface dive |
| Swimming, within the dive cooldown | Dive, disabled | Nothing |
| Swimming but still, or too shallow | Absent | Not applicable |
| Underwater, with diving-and-breath | Swim up | The owner's held ascent |
| Ladder, ledge hang | The owner's word | The owner's input |
| Carrying a load that forbids jumping | Absent | Not applicable |

The label never gates. A press in the air is always passed on, because the present code rewards a slightly early press. Holding Jump while moving more than 0.1 of the stick also catches a ledge, as today.

**Grab query.** `Walker.grab` in `src/physics.ts` finds and starts a mantle in one step. Split the search into `findGrip(phys)`, which changes nothing and returns the grip or `undefined`. `grab` calls it and then starts the mantle, so the word and the action can never disagree about reach. The search keeps its five angles (0, ±0.36 and ±0.74 rad), five distances (0.56, 0.72, 0.88, 1.04 and 1.2 m), accepted height of 0.13 to 1.84 m above the feet, 1.9 m of headroom, and dryness test. It also keeps three rules that are easy to lose: without a ledge record the top must be at least 0.46 m above the ground under the body; a coping must be within 0.56 m, and it squares the heading, so the grip returns the heading to apply; and the body's path must be clear in six steps. For the word it runs at most once per drawn frame and only while airborne, which is at most 5 × 5 = 25 candidates with up to 6 + 5 = 11 `blocked` tests each, 275 in all. That cost has never been measured; the builder must time it in milestone 2 before relying on it. The controller's own `grab` calls, on a candidate body at 120 Hz, are extra and unchanged.

`jump-and-landing` has a second way to hold on: a target given to `registerGrip`. Only its test code registers one today, but the word must also read Grab when that target would accept a grip. At 0.13 m or 1.84 m the owner's comparison decides, and this item copies neither. When ledge-grab-and-mantle raises the reach to 2.3 m, the word follows without an edit here.

**Dive query.** Split the condition now in `src/physics.ts` into `canDive()`: stick magnitude above 0.1, `swimDepth` equal to 1, `dive` below 0.13, and a roof more than 1.65 m above the water. The input line calls the same function. `dive` starts at 1 and counts down over 1 s, so another dive is possible after 1 − 0.13 = 0.87 s. The dive speed is 5.3 + 2.3 × sin(π × `dive`) m/s: 5.3 m/s at both ends and 7.6 m/s in the middle, with an ideal distance of 5.3 + 2.3 × 2 ÷ π = 6.76 m. Those are the movement owner's values, listed here for the checks.

Today's dive stays on the surface. The word Down must not appear in water until diving-and-breath registers.

### Stick rules in each body state

On foot the stick walks and runs relative to the camera. A stick at full travel is always in the running ring, so it matches Shift and W together. No stick position equals W alone. In water it swims, cruising at 2.75 m/s and at 4.65 m/s in the outer ring, which are the existing speeds. On a ladder, up and down on the stick climb up and down, and the outer ring climbs fast. On a ledge hang, left and right shimmy. Climbing owners cannot read `input.forward` for this: `player-activity-state` denies `move` in the `climbing` body state, and `Controls.tick` then writes zero. Milestone 5 therefore keeps the combined stick and key values from before that step in `BodyView.stick`, as `{right, forward, run}`, and climbing owners read those. The walker still receives zero, so the body does not walk off the ladder.

A stick already pushed when a climb starts keeps its value, and the same value walks the body on at the top.

### The lower cell

In water it reads Down when an underwater provider exists. On a ladder it reads Slide or Let go. With a load it reads Drop or Put down. Crouch is last, once crouch-and-sneak exists. Before those owners exist, one real use remains: while a satchel is carried (`encounters.carrying` is defined), Drop calls the existing `city.drop()`. That is the same method as desktop T. It needs `can('drop', {owner:'bag'})`, no car and no satchel movement in progress, and it can refuse with its own notice to move to a clear spot. Drop acts at pointer up, so a slip can be cancelled by an interruption, and it has no confirmation.

### Held buttons and the camera

A finger holding `primary`, `secondary`, `vertical` or `lower` begins to turn the camera once it is more than 11 px from its contact point. Movement up to that point is absorbed and not applied later. Beyond it, each pixel turns the view through `cam.rotate` with the existing 1.42 factor. A straight slide of 60 px in one direction gives (60 − 11) × 1.42 = 69.58 units. The press remains held outside the button's box; leaving the box does not cancel. A second finger on open screen owns the camera if it arrived first, and only one finger turns the camera at a time.

### Layout

touch-hud-layout is a spec and is not built. When it is installed, it owns every position, including where its boxes differ from the table below. Its annotations follow a resolver winner; Throw is one, but Block is not, so Block needs that spec to accept a word from this registry. This item registers its faces through that spec's `TouchLayout.register`: `vertical` in the vertical role, Guard or Aim in the auxiliary role, and Block or Throw as an annotation on the existing primary control. Its chooser cannot stand in for two simultaneous holds, so `lower` uses the sprint role's cell. Sprint is already the outer ring of the stick, and the cell is free during carrying, climbing and swimming. If that owner needs the cell for a separate sprint button on foot, Drop stays in the cell while a load is carried, and Crouch moves to the chooser.

Until then this fallback applies, on coarse pointers only. All positions are CSS pixels, with safe-area insets added by the existing variables. The existing stick and Jump do not move. In today's CSS the stick and Jump also show on any window up to 620 px wide, while `#primary` needs a coarse pointer; the new cells follow `#primary`.

`src/main.css` hides controls by listing their ids, for calls, the elevator, menus, duty and flight. Add both cells and the caption to each of those rules. `ui-framework` exists and lays out prompts and captions around the controls it knows. It does not know these cells, so reserve each visible one with `ui.reserve('touch-body-controls', slot, box)`. Its fixed slot list has no name for them; milestone 1 adds `secondary` and `lower`.

| Control | Portrait rule | Box at 320 × 480 | Landscape rule | Box at 480 × 320 |
|---|---|---|---|---|
| Stick | existing | x 16 to 130, y 322 to 436 | existing | x 16 to 106, y 198 to 288 |
| `vertical` | existing | x 228 to 296, y 350 to 418 | existing | x 398 to 456, y 222 to 280 |
| `primary` | right edge as Jump, 8 px above it, at most the smaller of 31% of width and 120 px | x 196.8 to 296, y 298 to 342 | same, 120 px | x 336 to 456, y 170 to 214 |
| `secondary` | 44 px, 8 px left of Jump, bottoms level | x 176 to 220, y 374 to 418 | same | x 346 to 390, y 236 to 280 |
| `lower` | 44 px, 8 px left of the widest `primary` | x 144.8 to 188.8, y 298 to 342 | 44 px, 8 px above `primary`, right edges level | x 412 to 456, y 118 to 162 |

The portrait arithmetic is 320 − 24 − 68 = 228 for Jump, 228 − 8 − 44 = 176 for `secondary`, 296 − 99.2 = 196.8 for `primary` and 196.8 − 8 − 44 = 144.8 for `lower`. That leaves 14.8 px between `lower` and the stick. In landscape, 480 − 24 − 58 = 398, 398 − 52 = 346 and 170 − 8 − 44 = 118. `lower` uses the widest possible `primary`, so it does not move when the word changes.

The centred `#act` button is allowed to be 68% of the width today. At 480 px that is 326 px, from 77 to 403, which would cross `primary` and `secondary`. In the landscape fallback, cap it at 176 px, so it spans 152 to 328, and let its text wrap to two lines growing upward. That keeps 336 − 328 = 8 px clear.

The drawn cell of 44 px is about 7.0 mm (44 ÷ 160 × 25.4), below the 9.2 mm in the thumb study. The `secondary` and `lower` hit areas therefore extend 7 px beyond the drawing on free sides, giving at most 44 + 14 = 58 px. Beside a neighbour they extend 4 px, half of the 8 px gap, so that axis is 55 px. Jump already meets 58 px.

### Nothing hidden under the thumbs

The thumb's shadow is modelled as a capsule of 36 px radius, running from the contact point to the lower screen corner on that hand's side. 36 px is chosen: a width of 72 ÷ 160 × 25.4 = 11.4 mm stands for a thumb pad. Two rules follow.

- No word, state or meter that matters during a press may lie only inside a pressing thumb's shadow. The pressed button is always inside it, hence the caption below.
- Other display content, such as the radar, may lose at most 5% of its own area to either resting thumb. This is chosen to allow a clipped border but no lost content.

While a body button is held for 120 ms or more, a caption 28 px high repeats its bound word, and "on" for Aim. A quick tap shows no caption, which avoids flashing during fast punches. It takes the first of these places that is on screen, outside both shadows, 8 px clear of other controls and outside the 44 px square around the reticle:

- centred above the finger with its bottom edge 44 px above the contact, which leaves 44 − 36 = 8 px beyond the shadow;
- immediately left of the shadow, level with the contact;
- right-aligned with the bank, 8 px above the highest visible control in it, counting `#act` if it reaches into the bank.

The caption stays in its first place for the whole press. It ignores pointers. For a press at Jump's centre in portrait, (262, 384), the first place spans y 384 − 44 − 28 = 312 to 340, which crosses a visible `primary` at 298 to 342. The rules then choose another place.

A finger holding `primary` may cover part of Jump, because both belong to the same thumb. `secondary` stays visible. From a contact at (246.4, 320), the nearest corner of `secondary`, (220, 418), is 64.9 px from the line to the screen corner, which is outside the 36 px radius.

## States and edge cases

**Finger lifecycle.** Each finger owns one control until it lifts. A second finger on the same control is ignored. If a finger is lost, only its press is cancelled. Today a lost `#act` or `#primary` finger calls the global `cancel('pointer')`, which clears every press in the resolver. A lost `#jump` finger calls `onClear`, which is just as wide. The first milestone replaces both with a scoped cancellation.

**Everything released.** Blur, hidden page, pause and teleport call the existing `Controls.clear()`. Viewport rotation does not today; milestone 1 adds the call to `resize()` in `src/main.ts`, only when width and height swap order, so a browser bar sliding away releases nothing. `Controls.clear()` also forgets its fingers without telling the resolver, which can leave a primary press held and refuse the next one, so milestone 1 makes it cancel the resolver's presses too. The registry is told once, sends `cancel` to each held press, turns Aim off and removes captions. A finger still on the glass does nothing until it lifts and presses again. `onClear` already belongs to player-activity-state; the registry is called next to it and never overwrites it.

**Partial start failure.** If a provider throws an error or refuses after its face was drawn, the press ends as refused and other controls keep working. A provider that throws in `query` is treated as having no face for that frame, and the error is reported once for each provider id. This rule covers providers in the new registry only; the resolver removes its own provider permanently after one such error. If the registry itself fails to start, nothing is left to fall back on: `src/main.ts` rolls back every feature and shows the loading failure. Its setup must therefore do little, and must throw only for a missing page element or a duplicate id.

**Stop and restart.** Each registration returns a removal function. Removing a provider cancels its held press, then drops its face immediately. Registering again starts with a new revision; results from an older revision are ignored. Loading the same owner twice is an error, as it is for `registerGrip`.

**Late results.** A `pending` press that is accepted after its finger lifted, after a clear or after a new body state gets `cancel`. A throw that the physics service refuses late leaves the item in the hand and aim on.

**State changes under a held finger.**

- Jump held from the ground into the air catches a ledge under the existing rule. The bound word stays Jump until lift.
- Jump held while entering water does not dive. A new press is required, because the dive reads a new press today.
- Guard held when the body is knocked down is cancelled, and it does not return when the body stands up. The player presses again.
- Aim on when the item is taken or eaten turns off in that frame.
- Punch held while a car door opens is cancelled by the change of owner, with no swing.
- Grab chosen while the ledge leaves reach, such as a moving car roof, gives the owner's miss. No upward movement is invented.

**Water edges.** `swimDepth` must equal exactly 1 for Dive, so the word is absent in the shallows, where a dive would hit the bed. In a tunnel or under a bridge with 1.65 m or less above the water the word is absent as well.

**Heavy loads.** With both hands full, Punch is absent because `player-activity-state` denies `fight` when `hands.hands` is 2. Aim follows `throw`, which looks at who owns the item and not at the number of hands: books held by `household` give no Aim, but plated food owned by `life` can be thrown today and so does show Aim. Drop is always present when the owner permits it, so a phone player is not stuck with a load its owner lets go. Today only the satchel has such an owner; books are returned through their own action. If dropping is blocked, for example against a wall, the cell stays visible but disabled.

**Walls, glass, doors and floors.** The controls add no rule of their own. Grab follows the collision search, so a sheer wall or a glass pane without a reachable top shows no Grab, and a low glass balustrade shows Grab only if the search accepts it. Throw remains available indoors and beside glass; the throw owner decides what the object hits. Doors stay on `interact` and never take the punch button. Upper floors use the body's current height, and nothing here reads a map position.

**Contacts between bodies.** This item moves nobody. The acting owner decides what a punch, block or thrown cup does to both bodies.

**Pen, mouse and hybrid devices.** Cells are drawn when the existing coarse-pointer rule shows the stick. A pen follows the finger rules. A mouse click on a cell works as a press. If a keyboard key and a finger hold the same role, the first owns it and the second is ignored until both are up.

**Keyboard and assistive use.** Every cell is a real `button` with an accessible name equal to its visible word and `aria-pressed` for Aim. A synthetic click with no pointer sends `down` and `up`, as today's buttons do.

**Several fingers and system gestures.** If the operating system takes a finger for its own gesture, the browser sends `pointercancel`, and only that press is cancelled. Cells sit above the bottom safe area through the existing variables.

## Interfaces

### New role registry

The code lives in `src/things/touch-body-controls/`. The registry is independent of touch, so that gamepad-controls and the desktop keys use it too.

```ts
type Role='secondary'|'vertical'|'lower'
type Phase='down'|'hold'|'up'|'cancel'
interface Face{label:string,priority:number,enabled:boolean,on?:boolean}
interface Press{id:number,device:'touch'|'pen'|'mouse'|'key'|'gamepad',control:string,at:number,reason?:string}
interface BodyProvider{
  role:Role
  query(view:BodyView):Face|undefined
  input(phase:Phase,press:Press):boolean|'pending'
}
interface Threat{id:string,contactIn:number,valid():boolean}
interface BodyControls{
  register(owner:string,provider:BodyProvider):()=>void
  settle(id:number,accepted:boolean):void
  edge(role:Role,down:boolean,control:string,device:Press['device']):void
  cancel(control:string,device:Press['device'],reason:string):void
  threat(source:()=>Threat|undefined):()=>void
  clear(reason:string):void
  read():{faces:Partial<Record<Role|'primary',Face>>,held:readonly Press[],aim:boolean}
}
```

None of this exists today. `label` is a message key. `BodyView` is the resolver's `View`, plus the results of `findGrip` and `canDive` and the `stick` values described above. `register`, `edge` and `threat` throw for a role they do not know. Threats are read once per drawn frame, not pushed, so no listener can slow a commit. `hold` is sent once for each simulation tick to owners that need it. `threat` accepts one source; a second is an error.

### Hooks needed from existing owners

| Owner | Hook | If it is missing |
|---|---|---|
| interaction-arbitration | `cancelControl(slot, device, control, reason)`, cancelling only the press whose stored key is `device/control`, and freeing that slot. The first milestone adds it. | No fallback; the milestone delivers it |
| player-activity-state | Intents `block`, `aim`, `crouch` and `climb` are not in its list today | Aim uses `throw`. Guard, crouch and climbing show nothing until their items add an intent; `fight` must not stand in for `block` |
| physics | `findGrip(phys)` and `canDive()`. The second milestone splits them out. | None needed |
| block-and-dodge | `secondary` provider and `threat` source | No Guard and no Block are shown |
| aim-mode, throw-objects | `secondary` provider and a primary offer with id `throw` | The temporary provider over `city.throwItem()` |
| carry-heavy-objects, place-and-drop | `lower` provider | The temporary provider over `city.drop()` |
| ladder-climbing, ledge-hang-and-shimmy | `vertical` and `lower` providers | No climbing words; the existing mantle still works |
| diving-and-breath | `vertical` and `lower` providers | Surface Dive only |
| crouch-and-sneak | `lower` provider | No Crouch |
| touch-hud-layout | `TouchLayout.register` | The fallback table above |
| ui-framework (built) | `tokens()`, and `reserve` with two new slot names | Not optional; it always starts with the game |
| localized-text-system (built) | New message keys in `messages.ts` for the words below. `shell.play.jump` exists and is reused | Not optional |
| capture-harness (built) | `registerCapture('touch-body-controls', …)`, delivered by milestone 1 | No recorded cases can use the test control |

No wishlist item names touch-body-controls as a dependency. The owners above register with it, and gamepad-controls is expected to call `edge`.

### Existing code this changes

- `src/input.ts`: `#jump`, `#primary` and lost-capture handling go through the registry. Space, right mouse and future lower keys call the same `edge`. `clear()` also cancels resolver presses, and `tick` keeps the raw stick values. The stick, camera drag, pointer lock and Escape handling stay as they are.
- `src/main.ts`: `resize()` clears input when the orientation changes.
- `src/physics.ts`: the two pure queries are split out. `src/things/player-controller/step.ts`, which repeats the reach rule, keeps calling `grab`.
- `src/things/interaction-arbitration`: scoped cancellation is added, and `service.tap` gets one check before it sends a primary press, which milestone 3 uses to ignore taps while aiming and milestone 4 uses to pass them to Guard. `present` still sets the Punch word and its recovery state; the Block word is drawn over it by this item.
- `src/connections.ts`: `throwItem()` and `drop()` are called as they are. Desktop T and the phone menu entries still call them.
- `src/main.css`: two cells, the caption and the landscape cap on `#act`.

Before changing these files, run these and keep them passing: `tests/interaction-arbitration.test.mjs`, `tests/player-activity-state.test.mjs`, `tests/jump-and-landing.test.mjs`, `tests/encounters.test.mjs` and `tests/hud-core-readouts.test.mjs`, and the `check.mjs` in `tools/things` for interaction-arbitration, player-activity-state, jump-and-landing, player-controller and movement-test-courses. No test covers `src/input.ts` alone. The recorded courses `slc-ledge`, `slc-miss` and `lake-return` must give the same recorded results after the split. Run them through `tools/things/movement-test-courses/check.mjs`, because they accept only their own clock, seed 138 and 640 × 400 view.

### Old behaviour and its new owner

| Today | After |
|---|---|
| `#jump` writes `input.jump` directly | The default `vertical` provider writes it |
| Lost `#primary` finger cancels every active press | Only that press is cancelled |
| Throw and drop on touch need the phone menu | Direct buttons; the menu entries stay |
| Jump shows an icon and never changes | The icon stays for Jump; other faces show their word |
| Mouse and scene-tap punch | Unchanged without a takeover. During one, `src/input.ts` sends the mouse press to the guard owner, and the new check in `service.tap` does the same for a tap |

A scene tap during a takeover sends a quick tap to the guard owner. It obeys the same 100 ms rule.

### Saved values

Nothing is saved. Aim is off after a reload. Handedness, button size and hold or toggle choices belong to control-and-comfort-options.

### Test control

The first milestone delivers `walk.bodyTouchTest`, available only on localhost with `?qa`, like the other `walk` test objects. It does not exist today. It never bypasses permission rules, and an unknown name throws.

- `reset(place)` is async. It accepts `quad`, `ledge`, `ledge-miss` and `lake`, sets the pose, clears input and freezes time. The 4.25 m rim at Ledge exists only while the recorded course is prepared, so `reset('ledge')` must add its own copy, as `src/things/movement-test-courses/sites.ts` does: a cloned outdoor collision grid with a box centred on (−303.5, −199.6), 2 × 1.2 m, from 3.07 m and 1.18 m high. The next `reset` or `dispose` restores the original grid.
- `item('coffee')` is async: `city.state.purchase('coffee', false, true)`, then `city.equip()`, then `walk.update(0, true)`, then a wait until `life.hands.held` is visible and `city.state.food.stamp()` is set. `equipProduct` in `tools/things/physics-and-ragdoll/throws.mjs` shows the steps.
- `satchel()` is async. A bag made by hand is refused, because inventory must own it. A resident first drops one through `encounters.drop`, then `city.pickup(id)` runs from within 0.94 m; contact is at about 0.6 s and the end at 1.12 s. This records a real "Bag taken" incident and saves ownership.
- `threat(contactIn)` publishes a test threat. `provider('guard'|'ladder'|'underwater'|'load')` registers a recording provider that logs phases and moves nothing; a second argument `'pending'` makes its `down` return that. `ladder` also puts the body in the `climbing` state with the existing `walk.activityTest.signal('grip', 'walker', {physical:'climbing'})`, which stops the walker; removing it sends `land`.
- `faces()` and `log()` return the visible faces, boxes, presses, phases and simulation ticks.
- `audit()` returns overlaps between visible controls, hit-area overlaps, shadow coverage and caption position.
- `dispose()` removes every fixture, restores the money, item, bag, incident and saved values from before the first `reset`, and returns the counts of remaining listeners and providers. A page reload loses all fixtures, so each check starts with `reset`.

## Coverage

These controls apply everywhere in the map, indoors and outdoors, because they read the body and not the location. No place needs data.

The body states to cover are ten: empty hands on foot, threatened (test provider), food held, aiming, satchel carried, airborne by a ledge, surface swimming, underwater (test provider), ladder (test provider), and seated. Each is covered in four viewports (320 × 480, 480 × 320, 390 × 844 and 768 × 1024) and two languages. That is 10 × 4 × 2 = 80 layouts.

Every clause of the request maps to a rule here:

| Request | Section |
|---|---|
| Stick and camera drag cover every mechanic with the same rules | Stick rules in each body state; Held buttons and the camera |
| Punch becomes block or throw | Punch, Block and Throw |
| Jump grabs ledges | The vertical button |
| Swim and dive with the same buttons | The vertical button; The lower cell |
| Buttons only when an action is possible | Appearing and leaving |
| Nothing hidden under the thumbs | Layout; Nothing hidden under the thumbs |

Nothing here changes with distance, so no near and far comparison is needed.

## Art direction

The cells belong to the present interface: the same translucent dark fill, light text, border and corner shape as `#act` and `#primary`, taken from ui-framework tokens when they exist. No new colours are introduced. Jump keeps its circle. `secondary` and `lower` are rounded squares.

Words are used, not icons alone. An icon may sit above a word if both fit at 12 px text or larger. If a word does not fit in 44 px, the cell shows the icon and its caption carries the word, and the accessible name always has it. Text size of 12 px is chosen as the smallest size already readable beside the radar on a 320 px screen.

| English | French | English | French |
|---|---|---|---|
| Jump | Sauter | Throw | Lancer |
| Grab | Saisir | Drop | Lâcher |
| Dive | Plonger | Put down | Poser |
| Swim up | Monter | Down | Descendre |
| Block | Parer | Slide | Glisser |
| Guard | Garde | Let go | Lâcher prise |
| Aim | Viser | Crouch | Accroupi |

Pressed cells darken for as long as they are held. Aim on uses the existing selected style: a filled light cell with dark text and a 2 px border, so the state does not depend on colour alone. Disabled faces use 45% opacity, chosen to remain legible while clearly inactive. Block has no pulse, countdown or flash. Nothing here animates, so reduced-motion settings change nothing.

There is no new sound, vibration, model or texture. The owners of a punch, splash or throw make those sounds.

## Milestones

```json
[
  {"title":"One registry for body inputs, with the test control","goal":"Vertical, secondary and lower inputs from touch and keys reach one owner through the same function, each finger is cancelled alone, the fallback cells are placed, and walk.bodyTouchTest can set up and audit every later check."},
  {"title":"Jump becomes Grab and Dive","goal":"The right-hand button names what it will do on land, beside a reachable ledge and in deep water, using pure queries shared with the movement code and leaving recorded movement unchanged."},
  {"title":"Aim, throw and drop with direct buttons","goal":"A player holding coffee can toggle Aim and throw it, and a player carrying a satchel can drop it, without opening the phone, through the same methods as desktop."},
  {"title":"Punch becomes Block when a blow is coming","goal":"A published threat turns Punch into Block with protected early presses, a separate Guard cell allows early guarding, and a held button also turns the camera."},
  {"title":"Climbing and underwater use the same buttons","goal":"Ladder, hang and underwater owners can supply words and receive holds on the vertical and lower controls while the same stick moves the body, proven with recording providers."},
  {"title":"Every body state fits every phone, everywhere","goal":"All ten body states pass the overlap, thumb and language audit in four viewports, use touch-hud-layout when it is installed, work across the map and stay inside the frame budget."}
]
```

## Acceptance checks

None of these checks has been run. Expected values come from the code and arithmetic. Every check that needs an unmeasured result says so.

Common setup: build and run on Ralph, the Apple silicon Mac mini, in its Chrome with touch emulation at 320 × 480 unless a check says otherwise. Use capture-harness cases with `device` `phone`, `when` `2026-12-19T12:00:00-05:00`, `sky` Clear and `seed` 12345; the harness rejects a time ending in Z, and sets the date, clock and random numbers from those fields. Wait for `body.ready`, `walk.things.ready` and fonts, and for the loading screen to reach zero opacity. Step the game at 60 ticks per second, with t = 0 at the first tick after setup. Harness input listed at one tick acts on the next.

Send fingers with CDP `Input.dispatchTouchEvent`. It cannot cancel one finger while another stays down. To lift one of two, send `touchMove` with only the other. To lose one of two, call `releasePointerCapture` with its pointer id on its button. The harness's own touch steps do neither, so two-finger checks use a script. Fixed cameras take `at` and `angles` [yaw, pitch], given below. Positions are metres east and south.

**Quad** is `walk.go(57.8, 58.1, 1.438, 0.084)`: east 57.8, south 58.1, yaw 1.438 rad, pitch 0.084 rad, floor 5.207 m. Its wide camera is at (48, 11.207, 63), looking at (57.8, 6.207, 58.1), angles [−1.107, 0.428], with a 56 degree field.

**Ledge** is east −303.5, south −198, yaw 0, pitch 0.18, floor 3.07 m, using the test control's copy of the `slc-ledge` rim at 4.25 m, a rise of 1.18 m. Its wide camera is at (−307.5, 6.57, −201.2), looking at (−303.5, 4.1, −199), angles [−2.074, 0.496].

**Lake** is east 1075.7175, south 397.1314, yaw −2.540395, pitch 0.18. Its wide camera is at (1070.7, 1.2, 400.1), looking at (1077, −5, 399.6), angles [−1.492, 0.776].

1. **Milestone 1, normal view.** At Quad with empty hands, capture the player camera without input. Expect the stick, Jump and Punch at the fallback boxes in Layout, within 1 px, and no `secondary` or `lower` cell. `audit()` reports zero overlaps between controls and zero between hit areas.
2. **Milestone 1, wide view and same path.** At Quad, press Jump by touch at t = 0 and release at 50 ms. Record feet height for 1 s. Reset and repeat with Space at the same ticks. The two height lists must be identical at every tick. The ideal rise is 5.55² ÷ (2 × 15.8) = 0.975 m, so the highest feet height should be about 6.18 m; confirm the stepped value in the running game. Capture the wide camera at the highest tick, with the body clear of the ground.
3. **Milestone 1, edge case.** At Quad, register the recording `guard` provider. Finger A holds Guard at t = 0 and finger B holds Jump at t = 100 ms. Release B's pointer capture at 200 ms. Expect one `cancel` for B and none for A, and A still held at 500 ms. Call `Controls.clear()` at 600 ms. Expect exactly one `cancel` for A, and no `up` when its finger lifts at 700 ms. Then repeat with finger B on Punch; the result for A must be the same. Punch starts its swing on press, so the swing itself may finish. After the clear, a new Punch press must be accepted once 480 ms have passed since the swing.
4. **Milestone 2, normal view of Grab.** At Ledge, hold the W key from tick 0 to 45, tap touch Jump at tick 17, then press touch Jump from tick 20 to 22. W is used because the recorded course walks, and a full stick runs. Expect Jump on the ground, and Grab in every drawn airborne frame for which `findGrip` returns a grip. The recorded course grips at physics solve 41 and climbs for 63 solves, which is 63 ÷ 120 = 0.525 s; these were recorded with the course's own June clock and seed, so record W and Space here first and compare touch with that. Capture the player camera at the last tick before the grip. The first tick showing Grab must be measured in the running game. Then repeat with the stick at full travel in place of W, and compare it with Shift and W on the keyboard at the same ticks; both must give the same height and position at every tick, whatever that faster run does at the rim.
5. **Milestone 2, wide view of the ledge.** Repeat check 4 and capture the wide camera at the last tick before the grip and at the end of the climb. The body must be at the rim in the first and standing on the 4.25 m top in the second, with feet within 0.03 m of it. That tolerance is chosen as about the thickness of a shoe sole.
6. **Milestone 2, edge case without a ledge.** Use `ledge-miss` with the inputs of check 4. Expect no Grab in any frame, one accepted airborne press, and the owner's `gripMissed` event once. Movement must match W and Space at the same ticks here, and the separate `slc-miss` regression must still pass.
7. **Milestone 2, Dive.** At Lake, hold the W key from tick 0 and use touch for Dive. Expect swimming from about tick 63, as recorded in the `lake-return` course under its own clock; that course releases W at tick 150, so everything after that is new. Dive must be absent until `swimDepth` is 1, which needs 1.32 m of cove clearance, reached about 3.05 m from the start; this is estimated at tick 90 to 95 and must be confirmed. Press Dive at tick 150. It becomes disabled in the next frame and is enabled again 0.87 × 60 = 52.2 ticks later, so at the 53rd tick, within one tick. Distance over the 60 ticks after the press is ideally 6.76 m; response lag should make it 5.5 to 6.8 m, to be confirmed. Release W at tick 211; 120 ms (8 ticks) later expect no Dive button. Reset and repeat with the stick at full travel against Shift and W on the keyboard; positions must be equal at every tick. Capture the player and wide cameras at tick 165.
8. **Milestone 3, normal view of Aim and Throw.** At Quad, await `item('coffee')`. Expect "Take a sip" on `primary` and Aim in `secondary`. Tap Aim at t = 0: in the next drawn frame Aim is lit, `aria-pressed` is true and `primary` reads Throw. Capture the player camera at 300 ms. Press Throw at 500 ms and lift at 700 ms. Expect no throw before the lift, exactly one `throwItem` call after it, an empty hand, Aim off, no Aim cell more than 120 ms (8 ticks) after the hand empties, and Punch back 480 ms after the throw.
9. **Milestone 3, wide view and desktop match.** Repeat check 8 and capture the wide camera 200 ms after the lift, showing the cup outside the hand. Reset, equip again and press T at the same tick as the lift. The starting position, direction and speed of the thrown cup must be equal in both runs.
10. **Milestone 3, edge cases.** At Quad with coffee and Aim on, press Throw and send a touch cancel after 100 ms. Expect no throw, the cup still held and Aim still on. Tap open screen: still no throw. Turn Aim off and expect the coffee's verb again. Reset, await `satchel()`, and expect Drop in `lower`. Press and lift; expect one `city.drop()` call, one satchel on the ground, and no Drop cell after 120 ms.
11. **Milestone 4, normal view of Block.** At Quad with the `guard` provider, call `threat(600)` at t = 0. The next drawn frame reads Block with no blank frame. Press at 150 ms and hold until 800 ms. Expect one guard `down` at 150 ms, no swing, the word unchanged while held after the threat ends at 600 ms, one `up` at 800 ms, and Punch in the next frame. Capture the player camera at 400 ms, with the word Block readable in a caption outside the shadow.
12. **Milestone 4, protected and late cases.** With the setup of check 11, press 83 ms (5 ticks) after the change: expect one swing and no guard. Press 100 ms (6 ticks) after it: expect guard and no swing. Call `threat(180)`: 180 is below 200, so expect Punch to stay and only the Guard cell to offer defence. Call `threat(600)` while Punch is held: expect no change until the finger lifts.
13. **Milestone 4, wide view and camera slide.** With the setup of check 11, hold Guard and slide the finger 60 px left in 10 equal moves. The total passed to `cam.rotate` must be (60 − 11) × 1.42 = 69.58 units, within 0.1, with none before the slide passes 11 px. The guard must stay held outside the cell's box. Capture the wide camera before and after; the body must not have changed position by more than 0.01 m, since no movement input was given.
14. **Milestone 5, normal view of a ladder.** At Quad, register the `ladder` provider, with the words Climb up and Let go. Push the stick to 0.5 and then to 1.0 of its travel. Expect `BodyView.stick.forward` values of 0.5 and 1.0, with `run` false and then true (1.0 is above 0.91), while `controls.input.forward` stays 0 and the body stays still. Hold the lower cell from 200 to 700 ms. Expect one `down`, one `hold` for each tick and one `up`. The Punch, Guard and Aim faces must be absent. Capture the player camera at 500 ms.
15. **Milestone 5, wide view and underwater words.** At Lake, swim as in check 7 to tick 150, then register `underwater`. Expect Swim up and Down on the next frame in the same two boxes used by Dive and Drop. Hold Swim up for 500 ms and expect 30 `hold` calls (0.5 × 60), plus or minus one. No surface dive may start. Capture the wide camera at the end; the provider moves nothing, so the body must still be at the surface.
16. **Milestone 5, edge case.** Remove the `ladder` provider while its lower cell is held. Expect one `cancel`, no `up`, and the ordinary on-foot faces on the next frame, with no 120 ms delay. Settle a `pending` press as accepted after its finger lifted; expect one `cancel` and no action.
17. **Milestone 6, normal view audit.** Run the ten body states in Coverage in four viewports and two languages, 80 layouts. Expect zero control overlaps, zero hit-area overlaps, no clipped word, no drawn cell under 44 px, no cell added by this item inside the reticle's 44 px square, and at most 5% of any passive display under a resting thumb. For each visible body button, press at its centre and four inner corners; every caption must lie fully outside both shadows. Save the player camera view for all 80.
18. **Milestone 6, wide view and places.** Repeat checks 4, 7, 8 and 11 in 480 × 320, with the three wide cameras. Then repeat the empty-hand and coffee states on Dana Porter Library floor 2, at (−25.070, 34.022), floor 6.788 m, yaw 2.034, pitch 0.063, a point recorded in `design/specs/touch-hud-layout.md`. Repeat them in one stairwell and one campus tunnel. No existing test names a stairwell or tunnel point, so the builder must first find each in the running game, confirm that the body stands clear, and record its position here. Faces and results must match Quad, except Jump, which does nothing under a ceiling less than 2.05 m above the feet.
19. **Milestone 6, edge case with the layout owner.** If touch-hud-layout is installed, repeat check 17 with its boxes and expect exactly one element for each role. Remove and restore its registration while a finger holds Guard: expect one `cancel`, then the fallback box, then the owner's box, with no duplicate cell. If it is not installed, record this check as not applicable. Rotate the viewport while holding Guard and expect one `cancel` and zero held presses.
20. **Milestone 6, performance.** On Ralph at 390 × 844, record 600 frames in each of these: Quad with coffee, Quad with a threat, Lake while diving, and repeated jumps at Ledge. The registry, faces and grip query together must take no more than 1 ms at the 95th percentile, the initial share for a new item in the performance budget. That limit is chosen; today's cost is not measured, so milestone 1 must first record the same scenes without this item. They must add 0 draw calls, 0 triangles and 0 textures. Layout may be read only when a face, viewport or language changes. `findGrip` must be called at most once per drawn frame, and never while grounded. After ten rounds of `reset` and `dispose`, listener and provider counts must equal the starting counts.

## Out of scope

- Punch damage, charge time, combos and hit reactions belong to melee-punching. Guard strength, dodge distance and the tap threshold belong to block-and-dodge.
- Throw arcs, aim camera and reticle belong to throw-objects and aim-mode. Item choice belongs to held-item-use.
- Ledge height, mantle motion, ladders, shimmying, underwater movement and breath belong to their own items.
- Final button geometry, driving controls and the two-extra chooser belong to touch-hud-layout. Moving buttons, left-handed layouts, size, opacity and hold settings belong to control-and-comfort-options.
- Gamepad bindings, vibration, gyroscope aiming and gesture shortcuts such as swipe to dodge are not included.
- Interaction priority and the wording of E actions remain with interaction-arbitration.
