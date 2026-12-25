# Crosshair and target feedback

## Summary

The white dot in the middle of the screen tells the player what it is resting on. It gains a thin ring over something usable, two side arcs over a person, a cupped arc over an object that can be picked up and an upright frame over a door. When the player's punch or thrown object lands on a person, four short ticks flash around the centre for a quarter of a second. The player can choose the resting shape, the size and the colour, and can switch the target marks and the hit mark off separately. With the default settings and nothing under the crosshair, the dot looks exactly as it does today. Other features can read what the crosshair rests on, who is under it and the last confirmed hit.

## References

All web pages were read on 24 December 2026. No footage of a crosshair change or a hit mark was counted for this spec, because the computer it was written on cannot play video. Every timing of the marks is therefore marked "chosen" and is confirmed in the running game by the acceptance checks.

- [Game direction](../direction.md), [the wishlist entry](../wishlist/ui-audio.json), [interaction-arbitration](interaction-arbitration.md), [hud-core-readouts](hud-core-readouts.md), [third-person-camera](third-person-camera.md), [melee-punching](melee-punching.md), [settings-menu](settings-menu.md) and [gamepad-controls](gamepad-controls.md), read in December 2026. Take from them the winner of each press, the 44 × 44 px clear aim area, the resting dot, the punch rhythm and the settings registry.
- [GTA Online street punch](https://tenor.com/view/gta-punch-bash-biff-clout-gif-19183579), 13 November 2020, 25/3 fps. interaction-arbitration counted this clip: arm opening at frame 8 (00:00.960) to the hand crossing the face at frame 10 (00:01.200) is 240 ms, and from there to both arms down at frame 14 (00:01.680) is 480 ms. Take the rule that the hit is confirmed at contact and not at the press.
- [Fortnite chest search](https://tenor.com/view/opening-chest-loot-box-treasure-treasure-chest-guns-gif-15068081), 17 September 2019, 20 fps. interaction-arbitration counted the prompt changing owner between frame 17 (00:00.850) and frame 18 (00:00.900), so within one 50 ms sample. Take the immediate change with aim.
- [Fortnite encounter clip](https://media1.tenor.com/m/L2IlwXaI6QsAAAAC/fortnite-baf.gif), undated. hud-core-readouts counted the impact arc and the bar change in the same 100 ms sample. Take feedback in the same frame as the contact.
- [GTA V crosshair settings](https://www.chrossx.io/blog/gta-v-crosshair-settings), undated guide. The game offers a simple dot or a complex reticle and a size for the simple one. A [player thread](https://gtaforums.com/topic/966047-target-reticule-is-too-small-simple-targeting-mode/) says the simple dot is too small. Take the small dot as the default and a size choice.
- [Fortnite reticle settings](https://crosshair.games/guides/fortnite-crosshair-settings-pc-mobile/), undated guide. One setting shows or hides the reticle and damage feedback. Take the switch for the hit mark.
- [The Last of Us Part II accessibility](https://blog.playstation.com/2020/06/09/the-last-of-us-part-ii-accessibility-features-detailed/), 9 June 2020. A persistent centre dot can reduce motion sickness, and the display offers several colours and two sizes. Take the persistent dot.
- [Counter-Strike 2 crosshair commands](https://cs2crosshaircode.com/guides/cs2-crosshair-commands/), undated guide. Outline, dot, gap, thickness and colour are separate options. Take the outline, but offer three plain choices instead of numeric fields.
- [Game accessibility guidelines, crosshair colours and designs](https://gameaccessibilityguidelines.com/provide-a-choice-of-cursor-crosshair-colours-designs/) and the [full list](https://gameaccessibilityguidelines.com/full-list/), undated. Offer a choice of colour and design, and never carry meaning by colour alone. Take marks that differ by shape.
- [Xbox accessibility guideline 102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102), updated 2 December 2026. Standard visual elements need 4.5:1 contrast, outlines help over changing scenes, and a preview should show dark, middle and bright scenes. Take all three.
- [WCAG 2.2 non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) sets a floor of 3:1. [Three flashes or below](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) allows no more than three flashes in a second over an area of 341 × 256 px. Take both limits.
- Existing code inspected on 24 December 2026: [index.html](../../index.html) line 14, [main.css](../../src/main.css) lines 13 to 17 and 313, [the resolver](../../src/things/interaction-arbitration/index.ts), [its binding](../../src/things/interaction-arbitration/thing.ts), [connections](../../src/connections.ts), [damage-model](../../src/things/damage-model/thing.ts), [door handling](../../src/things/door-handling/world.ts), [exterior door contact](../../src/things/exterior-door-family/contact.ts) and [map settings](../../src/map-settings.ts).

## Player experience

I walk across the paving at Tatham Centre with a small white dot in the middle of the view. Over the paving, the sky and the walls it stays a dot. I look down at the bench and a thin ring closes around the dot as the prompt says "Sit down". I look past the bench and the ring is gone almost at once.

I turn to someone standing by the flowers. Two small arcs appear left and right of the dot. They stay while I follow the person and vanish when a wall, a closed door or a window comes between us. A satchel on the ground gives a small arc under the dot, like a cupped hand. A door gives a tall frame. I can tell the four apart without colour and without looking away from the scene.

I punch. Four ticks snap out around the dot in the same frame as the hand reaches the person, and are gone before I can throw the next punch. If I miss, or hit a wall, there are no ticks. If I throw my coffee and it strikes someone, the ticks appear when the cup arrives, even if I have already looked away. There is no added sound, because the impact already has one, and no number or name.

On the map I open the CC page, choose Crosshair, pick a larger yellow cross and see it on a dark, a middle and a snowy ground before I leave. It is there when I come back tomorrow.

In a good version the marks are quiet, exact and immediate. I forget about them until I need them, and they never disagree with the prompt. In a bad version the crosshair flickers at the edge of an object, lights up because something usable is merely nearby, shows a person through a wall, confirms a punch that hit a car, pulses all the time, or grows until it covers the face I am looking at.

This item adds no step, press or wait. It never moves the camera, slows it, pulls the aim or changes which action a press performs.

## Behaviour and numbers

### When the target is read

Read the target once for each presented frame, directly after interaction-arbitration has presented its winners from the final camera. Use the same `View` and the same pair of winners, so the crosshair cannot disagree with the prompt. When arbitration does not present, because the game is not ready, suspended, unfocused or hidden, or when it cancels, the target becomes `none` in that same call.

There are two cancel paths today. The binding cancels on blur, hide and unload. The resolver also cancels by itself, through its own subscription to `player-activity-state`, whenever the state has a focus, the player is down, a restraint is not `free` or the action is `travel`. That second path never reaches the binding, so this item adds a callback for it, described under Interfaces. While the map is open, during a lift panel and during the travel flight, `main.ts` does not run its update, so nothing presents. The visibility rule below then clears the marks.

### Which mark wins

Apply these rules in order. The first one that gives a result decides.

1. **Direct E target.** If the interact winner has rank 2, which means the crosshair is directly on it, use the category of its kind from the table below.
2. **Person nearer than an assisted door.** If the interact winner is a door kind at rank 1 and passes the door test below, compare it with the person test. If the person is nearer to the lens along the view, the result is `person`. Otherwise it is `door`.
3. **Person.** If the person test finds somebody, the result is `person`.
4. **Nothing.** The result is `none`.

Rank 1 near misses that are not doors, rank 3 continuations such as "Stand up" and rank 0 self actions never change the crosshair. The player is not looking at those things. The primary winner is ignored, because fists and a held drink have no target.

| Category | Interact kinds |
|---|---|
| `person` | `talk`, `hello`, and every station offer that has a position: `ask`, `offer`, `pay`, `take`, `peace`, `help`, `push`, `repeat` |
| `pickup` | `pickup`, `book` |
| `door` | `grip`, `lock`, vehicle `open`, vehicle `enter` |
| `usable` | every other kind, including `sit`, `serve`, `refill`, `sauce`, `validate`, `fold`, `piano`, `inspect`, `operate`, `study`, `pet`, `plate`, `reader`, crafting `work`, food `dispose` and `place`, picnic and lift `use`, and the repair phases |

Several of those words are shared. Repairs also emit `open` and `offer`, for example. Match the vehicle and station rows by the first segment of `Winner.key`, `vehicle/` and `station/`, and not by the bare kind. A `Winner` has no `space`, but only an offer with a space can have rank 1 or 2, so rank 2 is the test for a position. Exterior doors use `grip` for their fixed buttons, plates and readers too, so those show the door frame, while the `plate` and `reader` of door-handling show the ring. Both are accepted, because the player is at a door in each case.

`hello` and the station people are not in `crowd.selected`. They give the category `person`, but `target.person` stays empty for them unless the person test finds somebody else. For a `talk` winner the resident ID is the second segment of the key, as in `life/100064/talk`.

An unknown kind is `usable`, so a new feature works before anyone edits the table. A feature can also state its category itself with the optional offer field `look`, described under Interfaces. A stated `look` wins over the table. An invalid `look` is ignored and the table decides.

### Door test

A door grip has a radius of 0.055 m, so its direct tolerance is only a few pixels and the player would have to aim at the handle. A door kind at rank 1 therefore counts when the arbitration error in CSS px is at most

`H × 0.45 / (2 × max(1, depth × tan(fov / 2))) + 3`

H is the viewport height in CSS px and depth is the straight distance in metres from the lens to the aim point, as in arbitration's own direct test. The 0.45 m radius is chosen as half of a 0.91 m door leaf, so the mark covers most of the leaf. The 3 px is arbitration's own centred allowance. At H = 540 and 55° the result is 540 × 0.45 / 2 + 3 = 124.5 px at the near clamp, 540 × 0.45 / (2 × 5 × 0.52057) + 3 = 49.7 px at 5 m, and falls towards 3 px with distance. Equality counts. Arbitration never offers a rank 1 winner beyond 0.25 × H = 135 px, so the door test is always the narrower one. Reach, walls and the shoulder test have already been passed inside arbitration.

### Person test

A person is marked even when no action is offered, because the crosshair also serves punches, throws and name labels.

- Candidates are the residents in `crowd.selected`, at most 43, whose actor is visible. Dogs are not candidates. A dog with a `pet` offer shows `usable`.
- The person must be within 12 m of the player, measured horizontally between feet. This is chosen: at 12 m a 1.75 m person is about 1.75 × 518.7 / 16.7 = 54 px tall at 960 × 540, and beyond that a mark would distract on a busy street.
- The body is a vertical line from 0.25 m to 1.65 m above the feet for a standing person and from 0.25 m to 1.25 m for a seated one, with a radius of 0.30 m. A person is seated when `action` is `seated`, `dining` or `study`, or when `seat` is set. `seat` alone is not enough, because the crowd sets it only for tram riders. A person who is down is a single point 0.25 m above the feet with a radius of 0.60 m. All of these are chosen to fit an adult body with a small margin.
- Clip the line to positive forward depth, project both ends and take the smallest distance in CSS px from the centre to the projected line. The person passes when that distance is at most `H × radius / (2 × max(1, depth × tan(fov / 2))) + 3`, where depth is the straight distance from the lens to the nearest point on the line. At H = 540, 55° and 0.30 m the limits are 84 px at the near clamp, 34.1 px at 5 m and 12.3 px at 16.7 m.
- Sort the people who pass by depth, nearest first, then by resident ID. Test at most the first two with `view.clear` from the lens to the nearest point on the line. The first clear one is the result. If neither is clear the result is nobody. The limit of two is chosen to cap the cost in a crowd.
- The person test is off while the player drives (`city.drive.car` is set) or is unconscious (`city.out`), and under the same four activity conditions that make arbitration cancel: a focus, down, a restraint or travel. No action on a person is available in any of them.

Arbitration may already have chosen a resident at rank 2 through a `talk` offer. In that case that resident, looked up in `crowd.selected` by the ID in the key, is the reported person and the test is skipped. When another category wins at rank 2, still run the test and report the person beside the category, because name labels need it.

Walls, closed doors, floors and glass all block `view.clear`, so none of them lets a mark through. An open door does not block. A person behind a shop window shows no mark, which matches the fact that the player cannot talk to or punch them.

### Geometry of the marks

All sizes are in CSS px at scale S = 1 and are chosen to be readable at arm's length while staying inside the 44 × 44 px aim area that hud-core-readouts and third-person-camera keep clear. Radii are to the centre of the stroke unless stated.

| Part | Shape |
|---|---|
| Resting `dot` | filled circle 5 in diameter, exactly today's element |
| Resting `cross` | four arms 1.5 thick, from radius 2 to radius 5, up, down, left and right |
| Resting `circle` | ring with outer diameter 8 and stroke 1.5 |
| Resting `off` | nothing |
| `usable` | full ring, outer radius 9, stroke 1.5 |
| `person` | two arcs of 80° centred on left and right, outer radius 9, stroke 1.5 |
| `pickup` | one arc of 140° centred on straight down, outer radius 9, stroke 1.5 |
| `door` | upright rectangle, 14 wide and 18 high outside, stroke 1.5, square corners |
| Hit | four diagonal ticks from radius 6 to radius 11, stroke 2, flat ends |

Every part has an outline of 1 × S around it. The three sizes are Normal S = 1, Large S = 1.6 and Extra large S = 2, which give a dot of 5, 8 and 10 px. They are chosen because players call a small dot hard to see, while S = 2 is the largest that fits. The largest extent from the centre along either axis is the door frame or the ring at S = 2: 9 × 2 + 1 × 2 = 20 px, inside 44 / 2 = 22 px. The ticks reach 11 × 2 × 0.7071 + 2 × 0.7071 + 2 = 19.0 px.

The hit mark replaces the target mark while it is visible. The resting shape stays. With the resting shape `off`, the target marks and the hit mark still appear if their own switches are on.

### Colour

One colour fills the resting shape, the target marks and the hit mark. Meaning is carried only by shape. White is the default. These values are chosen to cover light, warm, cool, green and pink choices and to keep the contrast below.

| Name | Fill | Outline | Lowest contrast between fill and outline |
|---|---|---|---|
| White | `#ffffff` | `#121820` | 13.47:1 at 90% opacity, 4.86:1 for today's dot |
| Yellow | `#ffcf36` | `#121820` | 9.13:1 |
| Cyan | `#35e0ff` | `#121820` | 8.50:1 |
| Green | `#4dff88` | `#121820` | 10.25:1 |
| Pink | `#ff7ad9` | `#121820` | 5.80:1 |
| Black | `#121820` | `#ffffff` | 14.23:1 |

These figures come from a calculation with the WCAG luminance formula. The outline is drawn at 90% opacity, and the lowest contrast occurs over a white scene for the light fills and over a black scene for the black fill. The one exception is the default: a white dot at S = 1 keeps today's outline `#1218209c`, at 156 / 255 = 61% opacity, and today's shadow. Over a white scene that gives 4.86:1. All values exceed 4.5:1.

### Timing

The marks are drawn with real time: `performance.now()` in milliseconds, read once in each presented frame. Do not use the game's elapsed seconds for drawing. In a Laurel duty run the game advances up to five times faster than real time, so a 250 ms mark would last 50 ms. The capture harness replaces `performance.now()` with its own clock, so its captures stay repeatable. The game can only pause behind the map or a panel, where the marks are cleared. `Hit.at` stays in game seconds. All the times below are chosen.

- The reported target changes in the same frame as the winner, with no delay.
- A mark appears over 80 ms, from 0 to 100% opacity in a straight line. That is about five frames at 60 fps, which looks soft but is shorter than the time the player needs to act on it.
- When the target becomes `none`, the drawn mark holds for 50 ms and then fades over 80 ms. The hold hides one or two frames of loss at an object's edge. If the same category returns during the hold or the fade, opacity rises again from its current value at the same rate.
- A change from one category to another swaps the shape at once and keeps the current opacity.
- The hit mark is at 100% opacity in the first frame drawn after the hit. Its ticks move outward from 0.8 to 1.0 of their size in 60 ms, hold until 120 ms and fade in a straight line until 250 ms. At exactly 250 ms it is gone.
- A new hit during the mark restarts it from zero. Marks never stack, grow or change colour with damage.

At age 0, 30, 60, 120, 185 and 250 ms the hit mark has scale 0.8, 0.9, 1, 1, 1, 1 and opacity 1, 1, 1, 1, 0.5, 0. The fade value is `(0.25 − age) / 0.13`, clamped from 0 to 1. A single update longer than 250 ms after the first drawn frame removes the mark, and the first frame is always drawn.

The present punch cannot start again for 0.48 s and melee-punching plans about 0.40 s, so outside a duty run one mark ends before the next punch lands: 0.25 < 0.40. At 0.40 s apart there are at most 1 / 0.40 = 2.5 hits a second, under three flashes. Two thrown hits, or punches in a duty run, could come closer together, but the whole 44 × 44 px area is 1,936 px², only 2.2% of the 341 × 256 = 87,296 px² in the flash limit.

With `prefers-reduced-motion: reduce`, there is no movement and no fade. A target mark appears at once and leaves after the 50 ms hold. The hit mark appears at full size and leaves at 250 ms.

### What counts as a hit

The source is one new report at the end of `Connections.hit`, directly before its final `return true`. At that point `encounters.strike` has accepted the blow and the target reacts. This covers both a punch and a thrown object, because the shipped code sends both through this function.

| Event | Hit mark |
|---|---|
| Punch reaches a standing resident | yes |
| Thrown object strikes a standing resident, whatever its damage | yes, at the solver's contact |
| Thrown object strikes a dog | no. `Connections.hit` takes only residents, so no such report exists today. The punch cannot reach a dog, and damage-model handles a throw at one by itself |
| Target is already down or unavailable | no |
| Punch or throw strikes a wall, car, window, door or object | no, because the surface has its own mark, sound and damage |
| Thrown object bounces and touches somebody later | no, because the shipped flight reports only its first impact |
| Punch misses, is blocked or is evaded | no |
| A vehicle strikes somebody | no, the want covers punches and thrown objects |
| Somebody strikes the player | no, `damage-feedback-overlays` owns that |

Do not use arbitration's `contact` or `commit` notices as the source. They are also sent when a punch lands on a wall or a car.

If two reports name the same target at the same elapsed time, count one. Different targets at the same time count as two hits but draw one mark.

The mark does not depend on where the camera points. A throw may land after the player has looked away, and the confirmation is still useful. The mark changes nothing for either body. The puncher's recovery and the target's flinch, fall, impulse and damage stay with combat, damage-model and physics-and-ragdoll. A thrown object keeps bouncing or resting as physics decides.

### Timeline of a punch and a throw

With the shipped punch, the press starts the swing at 0. Contact can be accepted from 0.133 s to just under 0.32 s. When a person is hit, the events in that one update are: `encounters.strike` accepts, `Connections.hit` reports, this item raises `hit`, and the next presented frame draws the mark at full strength. The mark ends 0.25 s later. If there is no contact by 0.32 s the swing is a miss and nothing is raised. The swing finishes at 0.48 s. A cancelled press or one refused by arbitration raises nothing. A press made while another swing runs is refused by combat and raises nothing.

For a throw, one press of T launches the held object. There is no hold or release step today. The press raises nothing. When the solver reports the first impact, damage-model sends the resolved contact to `Connections.hit` in the same notification, and the sequence above follows. If damage-model is absent the legacy call without a contact reaches the same line. If the thrown object is removed in flight, nothing is raised.

### Settings

| Option | Choices, in order | Default |
|---|---|---|
| Crosshair shape | Dot, Cross, Circle, Off | Dot |
| Crosshair size | Normal, Large, Extra large | Normal |
| Crosshair colour | White, Yellow, Cyan, Green, Pink, Black | White |
| Target marks | On, Off | On |
| Hit mark | On, Off | On |

A choice applies at once and is saved at once. "Reset crosshair" returns all five to their defaults. The French labels are Forme du réticule (Point, Croix, Cercle, Aucun), Taille du réticule (Normale, Grande, Très grande), Couleur du réticule (Blanc, Jaune, Cyan, Vert, Rose, Noir), Marques de cible, Marque d'impact and Réinitialiser le réticule.

The page shows a preview, because the map covers the world. It has three tiles of 64 × 64 px with grounds `#1c2928` for night, `#808080` for a middle tone and `#f4f7fa` for snow, chosen to span what the player sees outdoors. Each tile draws the resting shape with the `usable` mark. A row of four buttons under the tiles, one for each category, switches the mark in the tiles, and a fifth plays the hit mark once. If target marks are off, the tiles show only the resting shape. The tiles use the same drawing function as the game.

## States and edge cases

**Visibility.** The existing style rules decide when the crosshair shows. It shows only with a fine pointer and a ready game, and it hides for the map, a call, a lift panel, the travel flight, a readable page, the free cursor and an open modal. Keep those selectors as the only owner of that decision. A mutation observer on `document.body` for `class`, and a change listener on the `(pointer: fine)` query, re-read the computed `display` and `visibility` of the element once per change. Both are needed, because the modal rule at `main.css` line 313 uses `visibility: hidden` and the others use `display`. Do not read computed style in every frame. gamepad-controls plans a `data-input` attribute on the body and a selector that shows the crosshair for a pad even when the pointer is free. Neither exists today. Its builder adds `data-input` to the observer's list.

**Duty runs.** The crosshair shows during Laurel duty today and must continue to. Do not follow `HudReadouts.read().suppressed`, which is also true during duty. Features that need the crosshair gone call `suppress` on this item.

**Hidden while a mark runs.** When the crosshair becomes hidden, clear the drawn mark and the hit mark at once. A hit reported while hidden is counted for readers but never drawn, so nothing flashes when the player returns.

**Touch.** No crosshair shows on a touch-only device today. That stays so. The facts still update for other features. touch-hud-layout decides whether touch gets one.

**Target lost.** When an offer is withdrawn or its resident leaves the crowd, the reported target changes in the next presented frame. The drawn mark follows the 50 ms hold and never keeps the feature from being removed. Hold only the category, never a reference to the offer or the actor.

**Moving targets.** The test uses the drawn pose of the frame, so a walking person keeps the mark. If two people overlap on screen, the nearer one is reported.

**Player state.** When the player is seated, a self offer such as "Stand up" shows nothing, because it has no position. When the player is down or unconscious, arbitration cancels and the person test is skipped, as listed under Person test. Aiming at the player's own body never counts, because the player is not in `crowd.selected`.

**Indoors and layers.** Arbitration removes offers from another layer. A resident on another floor fails the clear test against the slab. Where a slab has a real opening, such as a stairwell, a visible person may be marked.

**Time, weather and season.** None of these changes the rule or the look. The outline provides the contrast over snow, night and low sun.

**Zero-sized or resized view.** With a width or height of zero the target is `none`. The element is centred by percentages, so a resize needs no code.

**Failure.** The feature host has no fallback for one feature that throws during setup. It rolls back every feature and rethrows, and the game does not start. So this item's `setup` must catch its own errors, remove whatever it added, log once and return an inert service: `read()` gives no target and no hit, `subscribe` and `suppress` return releases that do nothing, and the dot looks as it does today. The work that can fail, such as building the SVG and reading the page, goes inside that guard. A later error in `update` is different: the host then releases only this feature and the features that require it, and the cleanups remove the SVG, the attributes, the observers, the arbitration listener and the combat callback. An exception inside the presented listener is caught by the arbitration binding, logged once and that listener is removed, so a fault here never stops an action.

**Restart.** `walk.things.stop()` and `restart()` act on every feature, not on this one alone. Stop clears the target, the hit and all subscriptions. Arbitration's teardown also sets `controls.arbitration` to undefined and the restart creates a new binding, so this item registers its listener again in each setup. Start reads the saved settings again and has no hit. A listener registered by an earlier start holds a stale flag and does nothing. A late `Connections` report after stop reaches no callback, because cleanup removes it only if it is still the one this start installed.

**Missing dependencies.** Without damage-model the punch path still ends in `Connections.hit`. Milestones 1 and 2 run with the default settings and add no settings page. If adding the page throws in milestone 3, catch it, log one warning and run with the saved or default record.

**Reload.** The five settings persist per device. The target, the hit and the preview choice do not.

**Bad saved record.** A record that fails validation is left untouched by the feature host, defaults are used for the session and the options show the defaults. The host's existing protection silently skips every later write to that record, so choices made after that last only for the session, and the bad text stays in storage at every reload. If storage cannot be read at all, choices also last only for the session. The audio and caption settings behave the same way today.

## Interfaces

### Files

Put the code in `src/things/crosshair-and-target-feedback/`: `index.ts` for the pure rules and state, `draw.ts` for the SVG, `menu.ts` for the settings page, `messages.ts` for the text, `qa.ts` for the test control and `thing.ts` for the wiring. Put the browser check in `tools/things/crosshair-and-target-feedback/check.mjs` and unit tests in `tests/crosshair-and-target-feedback.test.mjs`. There are no Blender sources and no exported assets.

### What this item provides

The feature service has this shape.

```ts
type Look = 'usable' | 'person' | 'pickup' | 'door'
type Target = {look?: Look, key?: string, person?: {id: number, point: Point, distance: number, x: number, y: number}}
type Hit = {serial: number, id: number, kind: 'punch' | 'throw', at: number}
type Crosshair = {
  read(): {target: Target, hit?: Hit, visible: boolean, extent: 22, settings: Settings}
  subscribe(listener: (state, reason: 'target' | 'person' | 'hit' | 'settings' | 'visibility') => void): () => void
  suppress(owner: string, reason: string): () => void
}
```

`key` is the arbitration winner's key. `point` is the nearest point on the person's line in world metres, `distance` is horizontal metres from the player, and `x` and `y` are CSS px from the centre. `at` is elapsed seconds. `reason: 'person'` is raised when the person's ID changes, including to nobody, and not on every movement. Readers that need the moving position call `read()` after a frame. A listener that throws is logged and does not affect the others. Several `suppress` holds may overlap, and the crosshair returns when the last one is released. A second release does nothing.

Hooks for items that depend on this one or sit beside it:

- **person-recognition-labels** uses `target.person` and the `person` event, which reports loss in the same frame.
- **visual-sound-indicators** and **action-progress-indicators** use `extent`, half the side of the square to keep clear, 22 px at every size.
- **photo-mode** and **aim-mode** use `suppress`. An aim reticle replaces this one and is owned there.
- **melee-targeting**, **throw-objects** and **shooting-and-gunplay** can read the person under the crosshair but decide their own hits. A new weapon that wants the mark reports through `Connections.hit`, or through its own accepted-contact event added to this item when that item is built.

### What this item uses and changes

**interaction-arbitration.** It uses `View`, `Winner.kind`, `rank`, `error`, `distance`, `point` and `key`. `ctx.get('interaction-arbitration')` returns the resolver and not the binding, so reach the binding through `ctx.controls.arbitration`. List `interaction-arbitration`, `hud-core-readouts`, `ui-framework` and `localized-text-system` in `requires`, so the binding exists before this item's setup. Four small additions are needed in that folder, and this item makes them:

1. `binding.presented(listener)` returns a release. The binding calls the listener with `(view, winners)` after each `present`, and with no arguments when `present` returns early and from `cancel`. Add it to the exported `Binding` type in `thing.ts`, which `ctx.controls` uses. The binding must keep the `View` that `present` now creates inline and drops.
2. `createResolver(activity, refresh?, cancelled?)` gains an optional third callback, called at the end of the resolver's own `cancel`. The binding passes one that calls the same listener with no arguments. It can run on every activity change while the player is down or in a panel, so an unchanged `none` must return at once. The other callers of `createResolver` pass one or two arguments and need no change.
3. `Offer.look?: Look` is copied to `Winner.look`. `sample` builds the winner field by field, so it needs that one line. It does not enter the key, the rank, the comparison or the change test, so it cannot alter a selection.
4. The listener call is wrapped as described under Failure.

The resolver in isolated test mode calls `present` too, so the listener works there.

**connections.** Add the optional callback `struck?: (event: {id: number, kind: 'punch' | 'throw', at: number}) => void`. Call it once, directly before the final `return true` of `hit`, with `at` set to `p.elapsed`. The local `dog` in that function says whether the struck resident is walking a dog. It does not say that a dog was struck, so do not report it. `kind` is `throw` when the `impact` argument is present. The early return for a deferred thrown contact must not call it, because damage-model calls `hit` again with the resolved contact. The callers of `hit` stay as they are: `resolveStrike`, the legacy projectile in `connections.ts`, `physics-and-ragdoll/throws.ts` and `damage-model/thing.ts`.

**melee-punching**, when it ships, may move the punch away from `Connections.hit`. From then on a punch counts when `punching.onStroke` reports phase `contact` with a person `target` and guard `none`. Use `stroke.id` to count each stroke once, and ignore a `punch` from `struck` so that one contact never gives two marks. Throws continue to use `struck`. Until it ships, use `struck` for both. `onStroke` is planned in milestone 1 of that spec and does not exist today.

**hud-core-readouts.** `read().aim` is the 44 × 44 px square around the centre. The marks stay inside it. This item publishes no HUD row and does not call `attach`.

**Settings.** The planned settings-menu has a registry that accepts five options in Display, each with a `source`. It is not built. Today `src/map-settings.ts` holds one host and one section for each interface. The host is the captions page, which the CC button on the map opens, and the section is the sound mix. A second `section()` throws "Settings section already bound", which during setup would stop the whole game. So milestone 3 first extends the file to accept several sections. The player then reaches this page by map, CC, Crosshair:

- `section()` appends to an ordered list. A second section with the same entry button throws, as a second section does today.
- The host shows the entry buttons in the order of registration. Only one section is open at a time.
- `takeSection()` takes all sections and its release returns all of them. Taking twice still throws. No feature calls it today, only the audio-mix test.
- Removing one section closes it if open and leaves the others.

When settings-menu ships, it takes the sections and this item registers its five options there with the same record. Its builder removes the map page.

**Saved record.** Use a device-scoped feature record, version 1, with exactly `{shape: 'dot' | 'cross' | 'circle' | 'off', size: 1 | 1.6 | 2, color: 'white' | 'yellow' | 'cyan' | 'green' | 'pink' | 'black', marks: boolean, hits: boolean}`. Reject missing, extra or unknown values. Declare `scope: 'device'`, `version: 1` and `accepts` on the feature and return `save()` from setup, as subtitles-and-captions does. The browser key is then `waterloo.thing.1.crosshair-and-target-feedback` and its text is `{"version":1,"data":{…}}`. Save with `ctx.checkpoint()` after each accepted choice. If storage refuses the write, keep the choice for the session.

**Localized text.** Register the English and French rows in the same form as `hud-core-readouts/messages.ts` and import them in `localized-text-system/messages.ts`.

### Existing code that touches the crosshair

| User | How it keeps working |
|---|---|
| `index.html` line 14, `<span id="crosshair" aria-hidden="true">` | Kept. The SVG is added inside it at start and removed at stop. |
| `src/main.css` lines 13 to 17 and 313 | Selectors, position and size are kept. New rules read data attributes on the span. |
| `tests/play.mjs`, `tools/things/ui-framework/check.mjs` and `fixture.mjs`, `tools/things/localized-text-system/check.mjs` | They test visibility and position of `#crosshair`. The span keeps its 5 × 5 px box at the default size, and keeps `display: block` when the shape is `off`. |
| `tests/hud-core-readouts.test.mjs` | It checks the clear aim area, which does not change. |
| `tests/audio-mix-and-priorities.test.mjs`, `audio-mix-and-priorities/menu.ts` and `subtitles-and-captions/menu.ts` | They use `mapSettings`. One section and one lease behave as before. Add tests for two sections. |
| `ui-framework/thing.ts` | It calls `settingsCommand`, which still goes to the open section. |
| `tests/interaction-arbitration.test.mjs` and `tools/things/interaction-arbitration/check.mjs` | Selection results are unchanged. Add a test that `look` does not change a winner. |

Nothing is deleted or moved.

### Test control

None of this exists today. Milestone 1 adds `walk.crosshairQA`, a getter in `main.ts` beside `arbitrationQA`, available only on loopback with `?qa`. Also register it through `registerCapture('crosshair-and-target-feedback', …)`, so that a capture case can pass `reset` options in `fixtures`. Probes, bodies, holds and the test clock live only in memory and are lost on reload, so call `reset` again after each reload. It provides these functions, all in milestone 1 except where stated.

- `reset({settings?, persons?})` clears target, hit, trace and probes, uses the given settings for the session without saving, and limits the person test to the listed resident IDs. An omitted `persons` means the live crowd and an empty list means nobody.
- `probe(seat, {kind, look?, radius?, reach?})` registers an offer with the resolver at arbitration's fixture point `a` or `b`. It returns a remover. Arbitration's own `probes` cannot do this, because they always have kind `seat`.
- `body(id, x, y, z, state)` adds a candidate to the person test at world metres, as `standing`, `seated` or `down`. It has no actor and nothing is drawn. It returns a remover. It tests the rule and the sight line where no resident can be brought.
- `place(id, forward, right, state)`, from milestone 2, puts a selected resident at an offset in metres from the player and faces them to the player. It writes that position in each update until reset or until the first contact, and then lets go, so that the fall or the flinch is the game's own. `down` uses `encounters` to put them down. It throws if the ID is not in `crowd.selected`. Nothing in the game does this today: `walk.residents.pin()` only freezes the frame.
- `strike(id, kind)`, from milestone 2, sends a report through `city.struck` without a blow, with the present elapsed time as `at`.
- `clock(ms)` replaces the drawing clock with a stated time in milliseconds. `clock()` returns to `performance.now()`.
- `snapshot()` returns `read()`, the drawn category, both opacities, the hit scale, the count of DOM writes and the drawn extents. `trace()` returns events with elapsed time.
- `measure()` returns the cost described in the performance check. It works only on an ordinary page, because the capture harness holds `performance.now()` still within a tick and every result would be 0.

The crosshair is a page element and not part of the canvas. Capture it with a page screenshot and not with a canvas export.

## Coverage

There is one crosshair and it is present wherever the player has control. Nothing is placed on the map, so there is no placement data, no instance count and no random variation. The marks appear wherever a feature registers an offer with a position, or a resident is drawn.

The finished item covers these sources, all of which exist today: benches and other seats, service counters, refill and sauce points, books, the piano, inspection points, ticket validators, laundry folding, dogs, household boxes and satchels, food and drink on tables, tray places and waste bins, loose props, crafting materials and benches, lift controls, picnic places, repairs, resident conversations and stations, vehicles, hinged doors, door locks, door buttons and card readers. A new provider is covered by the default category without registration.

The last milestone verifies every kind that the current providers can emit, and visits one place of each group: Tatham Centre, the University campus, an indoor room, a lift, a parked car and a Kitchener street.

## Art direction

The marks look like fine instrument markings: thin, even strokes, square ends and no glow, gradient, animation loop or icon. The approved reference beside which they are judged is today's `#crosshair` dot in `src/main.css`. At default settings with no target, a page screenshot must match it pixel for pixel.

For the default dot, leave the span's own circle and shadow as they are. For every other shape, size or colour, make the span's background and shadow transparent and draw the shape in the SVG. The SVG is one 44 × 44 px element centred on the span, `aria-hidden`, without pointer events and with `forced-color-adjust: none`. It holds one resting path, one target path and one hit path, each with an outline path behind it: six paths at most. Draw an outline as the same path with a stroke 2 × S wider. The door frame and the ring are not filled, so the scene stays visible through them.

There is no text in the crosshair. The settings page uses the existing map settings styles, with controls at least 44 px high.

The item adds no triangles, no canvas draw calls and no texture memory: 0 × 1 instance = 0 MB. There is no texture to compress. The marks are drawn at one level of detail at every distance, so a comparison of reduced and full detail does not apply. The page cost is at most six paths in the game and 3 × 6 = 18 in the open preview.

## Milestones

```json
[
  {"title":"Show what the crosshair rests on","goal":"Read arbitration's view and winners each frame, find the person under the crosshair, report the target to other features and draw the usable, person, pickup and door marks around today's unchanged dot."},
  {"title":"Confirm punches and thrown objects","goal":"Report each accepted blow on a resident from Connections.hit and draw one short hit mark, with nothing for misses, walls, cars or people already down."},
  {"title":"Let players choose the crosshair","goal":"Let map settings hold several sections, add the crosshair page with shape, size, colour, two switches, previews and reset, and keep the choices across a reload."},
  {"title":"Cover every provider across the map","goal":"Verify every current offer kind and place type, suppression, stop and restart, failures and the frame cost, and list any provider that needs its own category."}
]
```

## Acceptance checks

The author of this spec could not run the game. The poses come from specs whose authors measured them, and the expected numbers are calculated here. Unless a check says otherwise, open the game on loopback with `?qa`, use a 960 × 540 viewport with a fine pointer, the capture harness with the case fields `when` 2026-09-17T17:03:00-04:00, `sky` Clear and `seed` 12345, and default settings. Those fields set the game's date, clock and random numbers. Replacing `Date.now` alone does not. Under the harness time moves only through `__take.advance(tick)` at 60 ticks a second. The item's own `check.mjs` makes the `walk` calls and the page screenshots, since a harness still is only the canvas. Times may be late by one update of 0.0167 s. An image called "page" is a page screenshot. Wide views that use a second camera render the canvas only and are read together with `snapshot()`.

The poses are:

- **T**, the Tatham bench: `await walk.arbitrationQA.reset({aim: 'a', probes: []})`. This fixture freezes the game, sets Clear at minute 720 itself, so these images are at noon and not 17:03, and hides the offers in `controls.sources`. Features that register with the resolver directly are still live, so `snapshot()` must show the probe's key as the winner. It throws if a resident is within 4 m; then try another `seed`. The player stands at 37.2097 m east and 42.0229 m south with pitch 0.78. The points `a` and `b` are 1.2 m apart along the bench. The wide camera is `walk.arbitrationQA.drawWide()`, at (39, 11, 46) looking at (36.57, 6, 40.78) with 55°.
- **B**, the same bench with the live game running: `walk.go(37.20973230972723, 42.02292282666313, 0.8849697571206094, 0.78)`. The real seat at `a` is under the crosshair, so its own offer replaces the probe.
- **F**: `walk.go(45.899, 42.648, 2.2 + π, 0.22)`, with Alex, resident 100064, 0.83 m ahead.
- **M**: `walk.go(46.151, 44.320, 2.95 + π, 0.22)`, with Alex 2.2 m ahead and nobody in punching reach.
- **Q**, the wide camera for F and M: position (53.57, 10.54, 49.16), angles (0.785, 0.384), 56°.

At F and M call `crosshairQA.reset({persons: [100064]})`. At a depth of 1 m the image has 270 / tan(27.5°) = 518.7 px per metre. The chase camera stands 4.85 × cos(0.22) = 4.73 m behind the player at 1.38 + 4.85 × sin(0.22) = 2.44 m above the feet. It aims at about 1.94 m above the player, so the sight line drops (2.44 − 1.94) / 4.73 = 0.105 m per metre.

1. **Milestone 1, normal view of the four marks.** At T with `reset({persons: []})`, register a probe at `a` four times, with kinds `sit`, `talk`, `pickup` and `grip`, radius 0.317 m and reach 1.77 m. Remove each before the next, and redraw with `walk.arbitrationQA.draw()` at `clock(0)` and `clock(200)`. The error is 0.78 px and the tolerance 28.49 px, so the rank is 2. Expect looks `usable`, `person`, `pickup` and `door`. `target.person` must be empty in all four. Capture a page at 200 ms for each. The four marks must be distinguishable in a greyscale copy, lie within 10 px of the centre along each axis and leave the prompt unchanged.
2. **Milestone 1, wide view.** At T with a `sit` probe at `a`, call `drawWide()`. The player and the bench point must be in the image and `snapshot()` must report `usable` before and after the wide render. The recording camera must not change the target.
3. **Milestone 1, near misses.** At T, aim at `a` and register only a probe at `b`. Its error is 98.49 px. With kind `sit` and radius 0.317 m the prompt appears by assistance, at rank 1, because 98.49 < 135. The mark must be `none`, because the direct tolerance is 29.58 px. Repeat with kind `grip`. The scale at `b` is (29.58 − 3) / 0.317 = 83.85 px per metre, so the door tolerance is 0.45 × 83.85 + 3 = 40.7 px, and the mark must still be `none`. In a unit test use the same view with a `grip` of radius 0.055 m at errors of 40.6 and 40.9 px. Expect `door` and `none`. Repeat with kind `sit` and expect `none` twice.
4. **Milestone 1, person in the normal view.** At M, expect `person` with ID 100064 and a distance of 2.20 m within 0.05 m. Alex's own `talk` offer is at rank 2 here: its error is about 28 px and its tolerance about 39 px. So rule 1 gives this result, and `snapshot()` must show the target key `life/100064/talk`. The person test must agree when the unit test runs it on the same view with no offer. At Alex the sight line is 1.94 − 0.105 × 2.2 = 1.71 m high, 0.06 m above the top of the body line. At a depth of 4.73 + 2.2 = 6.93 m that is 0.06 × 518.7 / 6.93 = 4.5 px, and the limit is 0.30 × 518.7 / 6.93 + 3 = 25.5 px. Turn the camera right by 0.1 rad, which lowers its yaw and turns away from Kiran, resident 100063, on the left. The side error is 2.2 × sin(0.1) × 518.7 / 6.92 = 16.5 px, together about 17 px, and the talk error is about 32 px, so `person` remains by both rules. Turn to 0.2 rad. The side error is 32.9 px, over the limit, and the talk error is about 43 px, so that offer falls to rank 1 and is not a door. The prompt may stay, but the mark is `none`. Take one image from Q in the first pose showing the player and Alex.
5. **Milestone 1, blocked sight.** Run the first part as a unit test with the M geometry. With `view.clear` returning false for Alex, expect `none` in the next frame. With three people in line at 3, 4 and 5 m and only the third clear, expect nobody and exactly two clear tests. With the second clear, expect the second. Then, in the running game, stand at the EIT push pose of check 15 with the door closed. Add `body` 1.5 m behind the leaf along the view, on the same floor and off the grip, since a direct grip would win. Expect no `target.person`. Open the door through its own offer, wait until the leaf is clear of the sight line and expect `target.person` to hold that body. No resident can be brought there today, which is why the body is synthetic.
6. **Milestone 1, edges in time.** At T with `clock(0)` and no probe, register `sit` at `a` and present. Expect the reported target at once and opacity 0. At 40 ms expect 0.5 and at 80 ms 1. Remove the probe at 100 ms and present. The reported target is `none`. The drawn opacity is 1 at 150 ms, 0.5 at 190 ms and 0 at 230 ms. In a second run return the probe at 190 ms, and expect 0.75 at 210 ms and 1 at 230 ms. Swap `sit` for `pickup` at full opacity and expect opacity 1 throughout. Present 100 more unchanged frames and expect zero DOM writes. Repeat the first run with reduced motion and expect opacity 1 at 0 ms and 0 at 150 ms.
7. **Milestone 1, default look.** At T with no probe and `persons: []`, take a page screenshot of the frozen scene. Then remove this item's SVG and data attributes from the span in the page, without redrawing the canvas, and take another. The 44 × 44 px centre must be identical in every pixel.
8. **Milestone 2, punch in the normal view.** At F, press the primary button at 0 and release at 0.05 s. Expect one `hit` with kind `punch` and ID 100064 between 0.133 and 0.32 s, at the same elapsed time as Alex's reaction `impact`. The first page after it shows the ticks at full opacity with no target mark. With t as the time of the hit, expect opacity 1 at t + 0.12 s and nothing at t + 0.25 s. Expect the person mark again after that only if `snapshot()` still reports Alex as the target, because the blow can move Alex and the camera shifts to the shoulder during a fight. Alex may hit back about 0.8 s later, and that must raise no `hit`.
9. **Milestone 2, throw in a wide view.** At M, use `place(100064, 3, 0, 'standing')`, equip a full owned coffee with `equipProduct(page, 'coffee', true)` from `tools/things/physics-and-ragdoll/throws.mjs`, which waits for the held mesh, and press T at 0. Record from Q. The cup leaves at 9 m/s forward and 3 − 3 × 0.22 = 2.34 m/s up, so it covers 3 m in about 3 / 9 = 0.33 s after the press and has then risen about 2.34 × 0.33 − 4.9 × 0.33² = 0.24 m. If the cup passes over Alex, bring `place` nearer and record the distance used. Expect one `hit` with kind `throw` at the solver's impact time, and none when the cup later bounces. Repeat and turn the camera by 1.5 rad straight after the press. The ticks must still appear.
10. **Milestone 2, no false confirmation.** At M, click once. Nobody is in reach, so expect a miss at 0.32 s and zero hits. Face a wall and then a parked car at 0.7 m and punch each. Expect arbitration's `contact` notice, damage-model's existing impact and zero hits. No measured pose for either exists, so the builder finds one of each and records the coordinates in the check. Put Alex down with `place(100064, 0.83, 0, 'down')` and punch, and expect zero hits. For glass, reuse the pane case in `throws.mjs`: `walk.bodyLab` places a pane between the thrower and a resident. Expect zero `hit` events with the pane and one without. Count events only, because arbitration does not present inside that lab and no ticks are drawn.
11. **Milestone 2, restart, duplicates and hiding.** At M with `clock(0)`, call `strike(100064, 'punch')` twice at one elapsed time and expect one hit. At 30 ms expect scale 0.9, at 185 ms opacity 0.5 within 0.01. Run one `walk.update(1 / 60, false)` so that the game's elapsed time changes, set 200 ms, call it again and expect opacity 1 and scale 0.8, and an end at 450 ms. Return to `clock()`. Open the map during a mark, close it 50 ms later and expect no ticks. Call `strike` while the map is open and expect a new serial and no ticks on return.
12. **Milestone 3, settings in the normal view.** At B, open the map, then CC, then Crosshair, with the keyboard only. The Sound mix entry must still be there and open its own page. Choose Cross, Extra large and Yellow. Each tile must change at once. Close the map and expect a yellow cross with arms from 4 to 10 px, and a ring that reaches 9 × 2 + 2 = 20 px. Reload the page, go to B again and expect the same. The check must not clear `localStorage` at page start on this second load, as several existing checks do. Choose Reset crosshair and expect the white dot and thin ring again.
13. **Milestone 3, wide view and contrast.** At 1920 × 1080, take a page for each of the six colours at Large, over snow at noon and over an unlit area at 23:00. The mark must be visible in all twelve. Sample a solid fill pixel and an outline pixel of the dot. Expect the fill of the colour table within 2 of 255 per channel, and a contrast of at least 4.5:1.
14. **Milestone 3, settings edges.** At B, set the shape to Off and expect no resting shape, a ring over the bench seat and `display: block` on the span. Turn target marks off and expect nothing over the bench while `read().target.look` is still `usable`. Turn the hit mark off, call `strike` and expect a new serial and no ticks. Write a record with colour `red` under the key given in Interfaces, reload, and expect defaults on screen. Then choose Cyan, and expect cyan on screen and the stored text unchanged. In a unit test register two map settings sections, open each, take and return the lease, remove one, and expect the other to work. The existing audio-mix test must pass unchanged. Switch the language to French and expect the labels listed under Settings.
15. **Milestone 4, coverage in the normal view.** List every kind that the current providers emit from their source, and compare it with the category table in a unit test. Every kind must give the stated category. Then visit one live example of each group in Coverage, aim at it and expect the prompt and the category to belong to the same target. For a door use the EIT poses from door-handling, given as x, y, z in metres on level 1: push at (−10.594855, 2.089, −196.868168) with yaw 0.463022251 and pitch 0.42, and pull at (−11.068309, 2.089, −197.816557) with yaw 3.604614905 and pitch 0.42. `walk.go` takes only x and z, so use the case field `level: "1"` or the `walk.doorQA` fixture. That spec measured them with `walk.chase.distance` at 2.7 m, at 13:00 on 6 October 2026 and with the door faces loaded. Use the same. Report as not passed any group whose place cannot be loaded.
16. **Milestone 4, crowd in a wide view.** At the Arts Quad, `walk.go(57.8, 58.1, 1.438, 0.084)`, use the live crowd with `when` 2026-09-17T12:20:00-04:00. Turn the camera once around in 12 s. In every frame, the reported person must be no more than 12 m away and pass the person test when recalculated from the recorded view. There must be at most two clear tests in a frame. Record one still from 15 m above the player.
17. **Milestone 4, stop, restart and faults.** At B with a mark showing, call `walk.things.stop()`, which stops every feature, and expect today's dot, no SVG and no callback on `city.struck`. Call `await walk.things.restart()`, present a frame and expect the mark to return and exactly one hit for one `strike`. Hold two `suppress` leases, release one and expect the crosshair hidden, then release the other and expect it visible. In a unit test make the presented listener throw, and expect one log entry and an unchanged winner. In another, make the SVG builder throw during `setup`, and expect an inert service, one log entry and no exception to the host. In a third, give the activity state a focus and expect `none` in the same call, through the resolver's own cancel. Last, on a separate page load, start a Laurel duty run from the bus depot desk, which reloads the page with `?shift=1`. Expect the crosshair to show and a hit mark to last 250 ms of real time.
18. **Milestone 4, performance.** On Ralph at the Arts Quad pose, open an ordinary `?qa` page without the capture harness, call `walk.freeze()` so that the crowd holds still, and call `measure()`. It runs 110 batches of 1,000 evaluations with the current view and winners, drops the first 10 and returns the 95th percentile of the batch means. Batches are needed because the browser clock is coarse. Expect at most 0.10 ms per evaluation, a chosen limit of 0.6% of a 16.67 ms frame. Nothing has been timed yet, so the builder records the measured value in milestone 1 before relying on it. With the target marks on and off, `renderer.info` must give the same number of draw calls and triangles for the frozen view. One hundred unchanged frames must make zero DOM writes.

## Out of scope

- Choosing the action for a press, prompts, reach and assistance belong to `interaction-arbitration`.
- Names and relationship over a person's head belong to `person-recognition-labels`.
- Aim zoom, spread, weapon reticles and lock-on belong to `aim-mode`, `shooting-and-gunplay` and `melee-targeting`.
- Punch motion, damage, blocked and evaded blows belong to `melee-punching` and `damage-model`. Damage, marks and sounds on walls, cars and glass belong to `damage-model` and the feature that owns the surface.
- Feedback when the player is struck belongs to `damage-feedback-overlays`.
- Progress rings belong to `action-progress-indicators`, and never use the middle of the screen.
- The settings window and its live preview belong to `settings-menu`. Touch layout belongs to `touch-hud-layout`, and pad bindings and vibration to `gamepad-controls`.
