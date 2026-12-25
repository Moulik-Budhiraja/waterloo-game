# Quick-select wheel for held items

## Summary

Hold Q, the left bumper or a touch button and a wheel of up to eight carried things appears around the aim point. Fists are always at the top, and the world runs at half speed while the player chooses. Pointing with the mouse, right stick, finger, a number key or the scroll wheel highlights one item, and letting go puts it in hand. A quick tap still takes the next item without opening anything. The wheel shows only what the player really carries, so a firearm appears only when its owner has a real, sourced gun to show.

## References

Read or searched on 24 December 2026. No footage was played or timed for this spec.

- [Steam discussion of GTA V weapon switching](https://steamcommunity.com/app/271590/discussions/0/1649917420746905036/), 5 May 2019, read. Players report that story mode slows time for the weapon and radio wheels, that Online does not, and that scrolling is quicker than the wheel. This is the source for keeping both a wheel and a fast path.
- [GTA V controls at GTA BOOM](https://www.gtaboom.com/GTA_5_Controls:_PC_Keyboard,_PlayStation_and_Xbox), quoted through the [gamepad spec](gamepad-controls.md). The left bumper holds the weapon wheel. Search summaries of control guides also say the right stick or mouse picks a slot and release equips it. I could not open the fan wiki page on the wheel.
- [Kurtenbach and Buxton, The Limits of Expert Performance Using Hierarchic Marking Menus](https://www.billbuxton.com/MMExpert.html), 1993, read only as a search summary. Eight directions is about the most that people pick reliably by direction alone. That supports eight sectors of 45°.
- Red Dead Redemption 2, from search summaries only. A held bumper opens the wheel in slow motion, a tap draws or puts away the last weapon, and fists are a slot of their own.
- [Held-item use](held-item-use.md) fixes the list order, the tap, the scroll step and the hand change. [HUD core readouts](hud-core-readouts.md) fixes the hand name and the colours. [Inventory](inventory-and-ownership.md) fixes what the player carries.

No source gave a number for GTA V's slowdown. Every speed, time and size below is therefore marked as chosen, or comes from the named spec or file.

## Player experience

A drunk swings at me on King Street. I hold Q. The street drops to half speed, my umbrella is two sectors round from my fists, I flick the mouse that way and let go. The world comes back up to speed as my hand reaches for it. I kept walking backwards the whole time.

**A good version** opens under my thumb, always has fists at the top, follows a flick without looking, and never picks something I did not see highlighted. It is gone the moment I let go.

**A bad version** swings the camera while I choose, closes on an item I only brushed past, moves fists around, freezes my feet, or leaves the world in slow motion after I open the map. It shows a greyed-out gun to a student who has never owned one.

## Behaviour and numbers

### Timeline of one use

Times are real milliseconds from the press of the item control, measured from event timestamps. The 200 ms tap limit and the scroll rule come from held-item-use. The rest is chosen.

| Moment | What happens |
|---|---|
| 0, press | Take a snapshot of the list, its revision and the item in hand. Draw nothing and leave the world at full speed. |
| Release before 200 with no other wheel input | A tap. Choose the next entry in the list, wrapping at the end. The wheel never opens. |
| 200, still held | Open. Highlight the item in hand. Start the slowdown. |
| First scroll, digit or D-pad step before 200 | Open at once and cancel the tap. |
| Finger moves 24 px or more before 200 | Open at once and cancel the tap. |
| Open to open + 120 | The wheel fades in and the world eases to half speed. Input already counts from the first frame. |
| Release while open | Close, remove the wheel within one frame, and ask for the highlighted item. |
| Release + 180 | The world is back at full speed. |
| Escape, or B on a pad, while open | Close without a change. The later release does nothing. |

An event stamped exactly 200 ms after the press counts as held. Releasing on the item already in hand changes nothing and plays no motion. A press while the wheel is open is ignored. A press during a hand change opens the wheel normally, but a release before that change finishes is refused with "Hands busy" and is not stored. Held-item-use rejects Q during a change in its own simple list. The wheel's rule decides once the wheel owns the control.

After release, held-item-use performs the change in world time. For two items that use the same pocket opening it commits at 0.24 s and finishes at 0.54 s. For different openings it commits at 0.48 s and finishes at 0.78 s. The first 180 ms after release is the ease back to full speed and covers 0.18 × (0.5 + 1) / 2 = 0.135 s of world time. The real times are therefore:

| World time | Real time after release |
|---:|---:|
| 0.24 s | 0.18 + 0.24 − 0.135 = 0.285 s |
| 0.54 s | 0.18 + 0.54 − 0.135 = 0.585 s |
| 0.48 s | 0.18 + 0.48 − 0.135 = 0.525 s |
| 0.78 s | 0.18 + 0.78 − 0.135 = 0.825 s |

Left click uses the new item only after the change finishes, by held-item-use's own rule.

### What the wheel shows

Use `HeldUse.list` unchanged. Its order is fists, phone, food and drink, umbrella, tools, crafted gadgets, leash, other registered things, and last a legitimately acquired firearm. Entry k of the visible group sits in sector k, counted clockwise from the top with fists as sector 0. Nothing is sorted again here, so the wheel and the tap always agree.

- **Eight or fewer entries**, fists included, make one group. Unused sectors are plain dark wedges with no icon, label or lock. They never hint at what could go there.
- **More than eight** make groups of seven with fists repeated at the top of each. With 8 carried things there are two groups, of 7 and 1. With 14 there are two full groups and with 15 there are three. The hub shows "1/2" and one dot per group.
- **An unusable item in hand** stays in its place, dimmed to 55% opacity, with its reason in the hub. An open umbrella that must be folded first is an example.
- **A firearm** has a sector only when the list returns a real unit. The wheel does not ask about licences, does not know how the gun was obtained and shows no legal label. [Firearms](firearms.md) and its related items own that. Showing the wheel is not brandishing. Taking the gun in hand is. The firearm items own what residents then notice. No such service exists today, and the wheel sends nothing to residents, perception or gossip.

Each occupied sector shows the item's symbol, a count when it is above 1, and a charge or portion bar when the item has one. The hub shows the highlighted item's full name, its state and where it is, such as "Coffee, half full, right hand".

### Pointing

Sector angles are measured clockwise from straight up. For a direction (x right, y down):

`angle = atan2(x, −y)` in degrees, brought into 0 to 360, and `sector = floor((angle + 22.5) / 45) mod 8`.

At 0° the result is 0, at 22.4° it is 0, at 22.5° it is 1, at 90° it is 2, at 337.4° it is 7 and at 337.5° it is 0. To stop flicker on an edge, a highlighted sector is kept until the direction is more than 3° past its edge. From sector 0 the highlight therefore moves to sector 1 above 25.5°, and from sector 1 it moves back below 19.5°. The 3° is chosen.

One rule covers all devices: **the highlighted item is the one you get.** Pointing at an empty sector, or returning to the centre, keeps the last highlight.

| Device | How it points |
|---|---|
| Mouse | Add each movement to a vector that starts at 0,0 when the wheel opens, and limit its length to 100 CSS px. Below 24 px it points nowhere. From full deflection, the opposite side is 100 + 24 = 124 px away. |
| Right stick | It points when its length is at least 0.50 of full travel. Below that, keep the highlight, so letting the stick spring back never changes the choice. The gamepad spec's dead zone is 0.27, and the larger value is chosen because an accident here picks the wrong item. |
| Finger or pen | Use the vector from where the button was pressed, not the finger's place on the wheel. The dead zone is 24 px. A flick in any direction works without looking, and the hand does not cover the wheel. |
| Digits 1 to 8, main row or number pad | Digit d highlights sector d − 1. An empty sector does nothing. Release confirms. |
| Scroll | One entry for each 80 CSS px, by held-item-use's rule: 79 gives none with 79 left, 100 gives one with 20 left, 160 gives two with 0 left. Convert `deltaMode` first, with a line as 16 px and a page as the canvas height, and ignore a value that is not finite. Positive goes forward. It crosses groups and wraps. |
| D-pad left and right | One entry back or forward for each press. It crosses groups and wraps. |

A digit pressed in play while Q is up chooses directly. It uses the group that holds the item in hand, or group 1 when that is fists. It does not open the wheel or slow time. Digits are free in play today, because `src/input.ts` reads them only while the map is open. The map, phone, lift picker and any screen with numbered choices keep them.

The last input wins. After a digit or scroll step, the mouse vector returns to 0,0 so that a small tremor cannot undo the step. The stick must first drop below 0.50 or change sector before it points again.

A finger has no scroll wheel, so with more than one group it uses the centre. After leaving the 24 px dead zone, coming back and resting there for 400 ms shows the next group and highlights its first item after fists. It moves one group per return. The 400 ms is chosen to be twice the hold time.

### What the body keeps doing

The player keeps every movement. W, A, S, D, Shift, Space, the left stick and the touch stick act as before. Only these inputs belong to the wheel while it is open:

- Mouse movement and the right stick do not turn the camera. Held-item-use lets the view turn during its simple list. That rule ends when the wheel takes over, because one movement cannot both turn and point.
- On touch, a second finger on the open scene still turns the camera, because it is a separate input.
- The scroll wheel does not zoom.
- Primary and interact are swallowed: the mouse buttons, E, `#act`, `#primary` and a tap on the scene. Only the downs are swallowed. The ups pass, so nothing stays held. A button still held when the wheel closes needs a fresh press, so choosing an item never throws a punch.
- On a pad, the wheel takes the press edges of A and B while it is open, because B is also melee or crouch in play.

### Slowing the world

The world runs at **0.5** of real speed while the wheel is open. This is chosen. The wishlist asks for "slightly", and at half speed a car at 50 km/h still covers 13.89 × 0.5 = 6.94 m in each real second, so the wheel does not stop danger. The ease in takes 120 ms and the ease out takes 180 ms, both with smoothstep, s(u) = 3u² − 2u³. At u = 0, 0.5 and 1 it gives 0, 0.5 and 1.

Use the exact average speed over each frame, not the speed at one instant, so the result does not depend on the frame rate. The integral of s from 0 to u is u³ − u⁴/2, which is 0 at u = 0, 0.09375 at u = 0.5 and 0.5 at u = 1. World time passed:

| Part | World time |
|---|---:|
| Ease in, 0.12 s real | 0.12 × 0.75 = 0.090 s |
| Open for T seconds, T at least 0.12 | 0.090 + 0.5 × (T − 0.12) |
| Ease out from half speed, 0.18 s real | 0.18 × 0.75 = 0.135 s |

For T = 1.0 the total is 0.090 + 0.440 + 0.135 = 0.665 s of world time in 1.18 s of real time. An early release eases out from the present speed. Released 60 ms after opening, the speed is 0.75, the first part covers 0.060 − 0.5 × 0.12 × 0.09375 = 0.054375 s and the ease out covers 0.18 × 0.875 = 0.1575 s.

The slowdown lasts at most **6 s** for one hold, including the ease in. Then the world eases back to full speed over 180 ms and the wheel stays usable. This is chosen so that nobody walks through a fight at half speed all evening. Another slowdown needs a new press.

The frame time limit stays. `frame` in `src/main.ts` limits a frame to 0.001 to 0.084 s, and the speed multiplies that result. The largest world step is 0.084 s and the smallest is 0.0005 s.

The easing and the 6 s limit count the clamped frame seconds that `advance` receives. Below about 12 frames per second (1 / 0.084 = 11.9) they therefore last longer than real time, as the rest of the world already does.

Everything that uses the world step slows together: the player, people, cars, dogs, falling objects, rain, the hand change and the game clock. The clock is included because `update` in `src/main.ts` calls `begin(dt, snap)` in `src/things/game-clock/live.ts`, which steps the clock by the same world step. The clock therefore never runs ahead of the street. After the longest hold, both are 6.18 − (0.090 + 0.5 × 5.88 + 0.135) = 3.015 s behind where they would have been, and nothing jumps to catch up. A minute that the player has set by hand does not move at all, as today. The arrow keys turn the camera inside the world step, so they still turn it, at the slowed rate.

These keep real time: the wheel, menus, the time a HUD line or caption stays up, and the playback of a sound that has started. World sound is not lowered in pitch or muffled. Sounds that the world starts, such as footsteps, come at the slowed rate.

The wheel must not take its own time from the feature `update` callback. The host calls it with the world step, and not at all while the world is frozen. Use event timestamps for the presses, and one injectable real clock with `now()` and `after(ms, fn)` for the 200 ms hold, the fade, the 400 ms rest and the 20 s limit. `src/things/hud-core-readouts/thing.ts` already takes a clock in this way.

A player can turn the slowdown off with a "Slow time while choosing" row in [comfort options](control-and-comfort-options.md). It is on by default. Reduced motion removes the fade but not the slowdown.

### Holding or pressing once

When the comfort option for held actions is set to press once, a hold is not needed. A press and release under 200 ms still takes the next item. A longer press opens the wheel and it stays open after release. The next press of the item control, a left click, A on a pad, or a tap on a sector confirms. Escape, B or a tap on the hub cancels. The slowdown keeps its 6 s limit and the wheel closes without a change after 20 s, which is chosen. Until that option exists, the wheel uses hold.

### Sound

Use [the interface sounds](interface-sound-set.md) when they are installed: `hover` when the highlight changes by mouse, key or pad, `select` on a confirmed choice, `back` on a cancel and `error` on a refusal. Touch plays no `hover`, by that item's rule. The item itself makes its own sound in the hand. Add no new recordings. Without that service the wheel is silent.

## States and edge cases

The wheel has five states: `idle`, `pressed`, `open`, `latched` and `closing`. Only `open` and `latched` draw it or slow time.

- **The list changes while open.** Compare IDs in order. If an item was removed, added or moved, close without a change and show "Your things changed". A change to a count, charge or portion only repaints. This keeps held-item-use's rule that a new item never inherits the old one's place.
- **The choice is refused.** Close, keep the old item in hand and show the owner's reason for 3,200 ms, the time the HUD holds a changed reading. Show it through a second HUD reading, `attach('held-item-wheel', 'reason', 'status')`, with lifetime `change`. Release any `suppress` first, because the HUD discards changes made while it is suppressed. Examples are a full bag, a two-handed tool with nowhere to go, an open book and an open umbrella. Never drop an item to make room.
- **A late answer.** Each press has a serial. `choose` carries the ID and the list revision. An answer for an old serial changes nothing on screen, and the hand follows inventory.
- **Item taken, dropped or eaten during the change.** Held-item-use settles it. The wheel does not retry.
- **Only fists.** Open normally with one sector and "Fists". A tap does nothing.
- **Hands not allowed.** While driving, riding, swimming, climbing, falling, knocked down, restrained or working the bus route, a press opens nothing. The test is `can('use', {owner: 'held-item-wheel', hands: 0})` from player-activity-state, plus its `status.duty`, because `use` alone is not refused on duty. If a knockdown, an arrest or another restraint comes while the wheel is open, `Controls.clear()` runs, so cancel and set the speed to 1 at once. Starting to swim, fall, climb, ride or drive does not call `clear()`. The wheel's own activity subscription cancels there and eases back over 180 ms. A passenger or seated player can open it, because `use` is allowed there.
- **Another action is running.** `can` answers `action`. The wheel opens, but a release on a different item is refused with "Hands busy".
- **Map, phone, lift, travel, photo mode or a menu opens.** Cancel at once and reset the speed to 1 with no ease, because world frames stop. Escape closes only the wheel. A second Escape opens the map as today.
- **Blur, a hidden page, pointer capture lost, or a pad unplugged.** Cancel, set the speed to 1 and require a new press. A key-up that never arrives cannot leave the wheel open.
- **Losing pointer lock while open** cancels the wheel. A browser may use the first Escape to release the mouse and never send the key to the page, so this is how that Escape is seen. If the mouse was already free when Q was pressed, its movement over the scene still points.
- **Two devices.** The device that pressed owns the release. Q held on the keyboard ignores the bumper, and the reverse. Any device may point.
- **Typing.** A focused text field, text composition, or Control, Alt or Meta held at the press leaves Q and the digits alone.
- **A slow frame.** Timestamps decide between tap and hold. If a press at 0 and a release at 150 ms arrive in one 300 ms frame, it is a tap. If the release is stamped 250, it is a hold with no pointing and so no change.
- **Walls, doors, floors and glass** do not matter to the wheel, which is a screen drawing. Held-item-use checks whether the arm can move, and the slowed world uses the ordinary collision steps, now shorter.
- **Players and residents.** Only the player has a wheel. Residents choose items through held-item-use and never slow time.
- **Fast travel, going home and reload** start in `idle` at speed 1. Save nothing except the two comfort rows, which that item stores. The item in hand is saved by inventory.
- **Day, night, rain, snow and winter clothes** change nothing. The panel is opaque enough to read over all of them.
- **Setup fails halfway.** In this game an error that leaves a feature's setup stops every feature and the map, so the wheel cannot count on failing alone. Its setup catches its own drawing and binding errors, removes every listener, binding, reservation and node made so far, releases the speed, logs one warning and returns a disabled service whose `read().state` is `idle`. Call `adoptBrowse` last, so held-item-use keeps its simple display whenever an earlier step fails. The game never has both. A missing required service is still a startup error for the whole game, and the build check must catch it.
- **Stop, then restart.** Stop cancels, returns the speed to 1 in the same call and removes everything. A second stop does nothing. A restart ignores a Q that is still held until it is released.
- **An error while drawing.** Catch it inside the wheel, cancel, set the speed to 1 at once, return to the simple display and log one warning. Do not let it escape: the feature host would then stop the wheel and everything that requires it, and `ui-framework` drops a subscriber that throws. Movement never depends on the wheel.

## Interfaces

Code goes in `src/things/held-item-wheel/`: `select.ts` for angles, digits, scroll and state with no browser calls, `view.ts` for the drawing, `thing.ts` for setup and `style.css`. Checks go in `tools/things/held-item-wheel/` and `tests/held-item-wheel.test.mjs`. No asset folder is needed.

### Uses

| Owner | Call | If it is missing |
|---|---|---|
| `held-item-use` | `list(actor, observer)`, `current(actor)` for the item in hand, `preview(actor, id, revision)`, `choose(actor, id, revision)`, `cancel(token, reason)`, `subscribe(filter, listener)`. Also a new `adoptBrowse(owner, handler)` that hands over Q, the bumper, the captured scroll and the selected ID once and returns a function that gives them back. That spec promises the handover but does not name a call, so its owner must add this one. | The spec exists but no code does. Do not ship the wheel in play without it: until then a play build has no wheel binding, and the milestones run on the test list through the QA controls. |
| `inventory-and-ownership` | `selection('player')`, only to check that the hand agrees, as an ID or `'fists'`. `view(observer, id)` has the kind, owner, stolen flag and actions, but no name, count, charge or portion. Those come from the held-item-use entry and the text catalogue. | Built. Required. |
| `hud-core-readouts` | `attach('held-item-wheel', 'hand', 'hand')`, then `publish(revision, {id, name})` only after held-item-use reports `changed`. `name` is a catalogue reference `{key, args}`, not a string. The revision rises each time. The call returns false unless `id` is the hand the HUD already reads. The `reason` line is a second reading, as above. Also `suppress` when a readout is within 8 px of the wheel | Built. Required. |
| `ui-framework` | `register` with kind `wheel`, slot `wheel`, capture `controls` and its own `container`, then `present`, `dismiss`, `reserve`, `tokens`. See "How the wheel is placed" below. | Built. Required. |
| `localized-text-system` | Names and all new strings, in `messages.ts` in en-CA and fr-CA. A string still waiting for French goes in `tools/things/localized-text-system/fr-CA-pending.json`, which its test enforces. | Built. Required. |
| `player-activity-state` | `can` and `subscribe` for the refusals above. Register the owner `held-item-wheel` for the intent `use` with the other owners in `live.ts`, because an unknown owner is refused. | Built. Required. |
| `gamepad-controls` | `bindAction(action, owner, fn)` for `item`, `previousItem` and `nextItem`, and `read()?.right` for direction. Two additions its owner must make: `holdLook(owner)`, which stops the right stick turning the camera, and a way to take the A and B edges. Each returns a release. | Spec only. No pad input until it is built. |
| `touch-hud-layout` | The auxiliary role, one 44 × 44 px button | Spec only. Use a 44 × 44 px button placed by the framework in slot `wheel`, where held-item-use puts Next item. It replaces that control. |
| `control-and-comfort-options` | `define` the action "Items" with default Q, `mode('held-actions')` and one row for the slowdown | Spec only. Use fixed Q, hold and slowdown on. |
| `interface-sound-set` | `play(cue)` | Spec only. Silent. |

A feature's `requires` list must name every service it reads. `ctx.get` throws for one that is not listed, and a missing one stops startup for every feature. Add each spec-only service to `requires` in the same change that installs it.

**How the wheel is placed.** Do not use a `blocking` capture. It sets `controls.blocked`, which stops play. The container is needed because the framework otherwise moves displays away from the centre of the screen.

- The framework still counts a contained node's rectangle as occupied, and moves readouts away from it. So the presented node is 0 × 0 px at the centre of the wheel, and the ring overflows it. Override the `.ui-display` padding, background, radius, `overflow` and maximum size in `src/main.css` for this node.
- `dismiss` removes a node, and `present` needs a rising revision and a title that is not empty. Present once at setup with the title "Items". Between uses set inline `visibility: hidden` and `aria-hidden`. Dismiss only on stop.
- With a fine pointer, call `reserve('held-item-wheel', 'wheel', …)` on open so captions stay off the ring. At 960 × 540 the band is x 371 to 589 and y 102 to 438. Its left edge is 371 − 358 = 13 px from the status strip, so the strip does not move. Release it on close. A second reservation with the same owner and slot throws.
- The touch button is a separate registration with its own ID.

### Changes to shared code

1. **`src/world-rate.ts`**, new. One owner of world speed:

```ts
type Rate = {
  request(owner: string, o: {to: number, easeIn: number, easeOut: number, limit: number}): () => void
  advance(seconds: number): number   // real step in, world step out
  reset(): void                      // speed 1 now, all requests dropped
  read(): {speed: number, owners: readonly string[]}
}
```

   Times are in seconds and `to` is from 0.1 to 1. Reject other values. With several requests, the lowest speed applies. A release eases that request out, and calling it twice is safe. With no request `advance` returns its input exactly, so ordinary play is unchanged.

2. **`src/main.ts`**, `frame`. Move its body into `advanceFrame(delta)` and call `update(rate.advance(clamp(delta*.001,.001,.084)))`. Keep the frame average on the real delta. Call `rate.reset()` when a frame is skipped because the game is paused, travelling, in a lift panel, frozen or hidden. `walk.step`, `walk.update` and the recording build's `walk.advance` call `update` directly and stay unscaled, so existing replays do not change. They also cannot show the slowdown. Add a `wheelQA` getter to the `walk` object beside `gripQA`, because only this file can reach `advanceFrame`.
3. **`src/input.ts`**, `Controls`. Add one `pointing` hook. While set, it receives mouse movement in place of `relative` and scroll in place of `cam.zoom`. Test for it before the `free` test in both `relative` and the `mousemove` listener, or an unlocked mouse never reaches the wheel. Add a test for Q, the digits and Escape in the `keydown` listener, after the Control, Alt and Meta return and before the map toggle. Do not use `installFilter`: it holds one filter, `ui-framework` already has it, and a second call throws. That filter already keeps text fields and composition away from this listener. `clear()` calls the wheel's cancel through its own hook, because `onClear` belongs to player-activity-state. Remove the hooks on stop.
4. **`src/things/ui-framework`**. When a framework prompt is active, its filter takes E and calls `commit` before `Controls` sees the key. Nothing registers such a prompt today. Make `commit` do nothing while the wheel is open, so a later prompt cannot fire through it.
5. **`src/main.css`**. While the body has the class `item-wheel`, set `visibility: hidden` on the crosshair, `#act`, `#primary` and the route hint, whose inputs are off. On touch also hide the radar, but with `opacity: 0; pointer-events: none`. The framework counts the map as occupied only while its computed visibility is `visible`, and without the map it hides every caption and readout. Nothing is removed, so nothing moves when the wheel closes.

Nothing is deleted. Callers to check are `tests/play.mjs`, `return-view.mjs`, `cycle-ride.mjs`, `pet-replay.mjs`, the `*-play.mjs` replays, the capture harness's scroll playback, and the live checks of `ui-framework`, `hud-core-readouts`, `interaction-arbitration`, `player-activity-state` and `audio-system`. They use scroll without Q, or `walk.step`, and must pass without edits. A search of `tests/` and `tools/things/` on 24 December found no script that contains the text of the present `update(clamp(…))` call.

### Offers

`read()` returns `{state, group, groups, sector, id, revision, speed}`, and `subscribe` reports `open`, `highlight`, `confirm`, `refuse`, `cancel` and `close` with a reason. New held items need no work here. They register with held-item-use and appear. An item that supplies no symbol gets the wrapped parcel used by the HUD. The later `radio-station-wheel` can import `select.ts` and call `request` on the world speed. It must not copy either.

## Coverage

- One wheel for one player. It adds no placement in the world and works on every street, trail, building floor and passenger seat where held-item-use allows a hand change. On 24 December a 20 m grid over the ground the game lets the player walk gave 13,680 points in Waterloo and none in Kitchener, by `municipality` in `src/things/held-props-and-grips/`. The wheel has no city rule, so it needs no change when Kitchener ground is added.
- All item kinds named in the wishlist: fists, phone, food and drink, umbrella, tools, crafted gadgets, leash and firearm. Kinds whose items do not exist yet are tested with the test list and reported as such. Inventory has phones, food, drink and crafted parts today. A search of its code found no umbrella, wrench, leash or firearm unit. The pets use an activity hand for the lead instead of an inventory item.
- Any number of carried things. The largest tested list is 40, which gives ceil(40 / 7) = 6 groups, the last holding 5.
- Input by mouse, digits, scroll, pad stick, D-pad, finger and pen, in English and French, at text scale 1 to 2.

## Art direction

**Approved reference.** Compare beside the running Arts Quad HUD at pose Q below and the outline symbols in `src/things/map-icon-set/catalogue.ts`. The wheel must look like the same hand drew it. GTA V is the reference for behaviour only. Copy none of its art, layout details or text.

**Look.** A flat ring of eight dark wedges with a round hub. Wedges are #172222 at 94% opacity with a 2 px gap, over the unblurred world. The highlighted wedge is solid gold #ffcf36 with a #172222 symbol. Other symbols and text are white. The HUD spec gives white on the panel as 16.30:1 and gold as 11.05:1. At 94% opacity over pure white the panel becomes about #252F2F, and white on it is still above 13:1. Highlight is also shown by a 4 px gold tooth on the hub's edge pointing at the sector, so colour is not the only sign. In forced colours use Canvas, CanvasText and Highlight.

**Symbols.** Reuse the HUD's own paths in `src/things/hud-core-readouts/strip.ts` for fists, phone, cup, food and parcel. Draw four new original shapes on the same 16 × 16 grid with 2 px strokes and round ends: a closed umbrella, a wrench, a box with a short aerial for gadgets and a looped leash. An item's own symbol wins if its owner supplies one. The firearm's owner supplies that symbol, so none ships here.

**Size.** Let F be the largest free rectangle and R the outer radius:

`R = min(168, floor(min(F.width, F.height) / 2))`

The hub radius is `floor(0.43 × R)`. If R is under 104, do not draw a ring. Use held-item-use's single-line list with the same controls. At R = 104 the hub is 44 px, a sector is 60 px deep, and at its middle radius of 74 px it is 2 × 74 × sin 22.5° = 56.6 px across, so every tap target passes 44 px.

With a fine pointer the wheel is centred on the canvas, and F is the canvas less 64 px at the top and bottom. On touch, F starts at the same 64 px, keeps 12 px at the sides and stops 8 px above the credit line, which is y = 283 at 480 × 320. It must also clear the stick, jump and sprint by 8 px, because those stay in use. Compute F from the measured rectangles of the controls that are present, never from the numbers below. The centre is the middle of the canvas across, and the top of F plus R down. The wheel may cover the button being held, because its finger is captured.

| Canvas | F | R | Hub | Centre | Result |
|---|---|---:|---:|---|---|
| 320 × 480 touch, controls as built today | x 12 to 308, y 64 to 314 | 125 | 53 | 160, 189 | Bottom is 314. The stick starts at 322, so 8 px clear. |
| 480 × 320 touch, controls as built today | x 114 to 390, y 64 to 283 | 109 | 46 | 240, 173 | The ring spans 131 to 349. The stick ends at 106 and jump starts at 398, so 25 and 49 px clear. There is no Sprint button. |
| 960 × 540 mouse | 960 × 412 | 168 | 72 | 480, 270 | The nearest corner of the 192 × 104 status strip is at (358, 401.8). It is √(122² + 131.8²) = 179.6 px from the centre, so 11.6 px clear. |
| 320 × 480 touch, touch-hud-layout | x 12 to 308, y 64 to 321 | 128 | 55 | 160, 192 | Bottom is 320. The stick starts at 329, so 9 px clear. |
| 480 × 320 touch, touch-hud-layout | x 110 to 350, y 64 to 283 | 109 | 46 | 240, 173 | Right edge is 349. Sprint starts at 358, so 9 px clear. |

The rows marked touch-hud-layout use the positions calculated in that spec, which is not built. The rows for today come from `src/main.css`. The compact status strip overlaps the ring there, so suppress the readouts until the wheel closes.

**Text.** Use the framework's fonts: 16/22 in the hub from R = 140 and 14/19 below. The name gets up to two lines. In the 72 px hub a block 60 px high leaves 2 × √(72² − 30²) = 130.9 px of width. In the 46 px hub, two 14/19 lines leave 2 × √(46² − 19²) = 83.8 px. A name that does not fit, including at text scale 2, moves to a 44 px high strip along the top safe edge, with an ellipsis as the last resort. The strip ignores pointers. The full name is always in the accessible text. Key digits 1 to 8 appear on the rim only while the keyboard or mouse is in use. Symbols are 32 px from R = 140 and 28 px below.

**Motion.** Fade in over 120 ms with a scale from 0.96 to 1. No spin, bounce, blur or colour grade. Remove it in one frame on release, because a slow close hides the thing the player is about to do.

**Budget.** It is drawn as page elements and SVG: 0 triangles, 0 draw calls and 0 MB of WebGL texture, so no texture format or distance version applies. For one wheel, the worst case, that is 1 × 0 = 0 of each. It uses 8 sectors × 4 nodes + 6 others = 38 page nodes, with a limit of 60. Build them once, keep them hidden and change only attributes. A highlight change may use 1 ms of script at the 95th percentile, and an idle wheel uses no timer and no animation frame. The limits of 60 nodes and 1 ms are chosen, and no time has been measured. In milestone 1 the builder measures and reports the highlight time on the build Mac before relying on the 1 ms limit.

**Accessibility.** The ring is a listbox named "Items" with the highlighted entry as its active option. Announce the highlighted name politely, at most once every 250 ms, and announce refusals. It never takes keyboard focus from the scene.

## Milestones

```json
[
  {
    "title": "Wheel, list and mouse, key and scroll choice",
    "goal": "Hold Q to open the drawn wheel, point with mouse, digits or scroll, and release to choose, with tap, cancel, overflow groups, refusals and the QA controls working at full world speed."
  },
  {
    "title": "World slowdown",
    "goal": "Add the single world-speed owner to the frame loop, with exact easing, the 6 second limit and an immediate return to full speed on every pause, blur, stop and failure."
  },
  {
    "title": "Touch, pad and comfort options",
    "goal": "Add the held touch button with flick selection, the bumper with right stick and D-pad, press-once mode, sounds, and layouts that keep the walking controls clear."
  },
  {
    "title": "Every item kind across both cities",
    "goal": "Choose each real carried kind through held-item-use, publish the confirmed hand, prove the firearm rule and full lists, and check languages, recovery and cost across the map."
  }
]
```

## Acceptance checks

None of these checks has been run. This computer cannot run the game. The numbers were worked out from the code and the named specs. Poses, floors and camera positions come from the HUD and framework specs and from `tools/things/hud-core-readouts/game.mjs`, which asserts the two floors below. Today the game has no wheel, no `wheelQA` and no `advanceFrame`. Each milestone delivers the controls listed for it.

### Setup

Milestone 1 supplies `node tools/things/held-item-wheel/check.mjs N DIR`, run on the build Mac with Chrome and Metal, with DIR outside the source. Model it on `tools/things/hud-core-readouts/game.mjs`. Use 960 × 540 at device scale 1, en-CA, empty storage, seed 12345 and the date `2026-12-19T12:00:00-05:00`. Setting `Date.now` alone does not set the game's clock. Answer `/conditions` with the same date, and set the storage key `waterloo.atmosphere.v1` to the pose's `{sky, minute}` before the page loads. When a check changes pose, call `walk.waterloo.set({sky, minute})` after `walk.go`. Wait for `walk.things.ready` and `body.ready`, then call `walk.freeze()` and `walk.streaming.drain()`.

Drive the wheel only through `walk.wheelQA`. The capture harness cannot do it: its accepted keys leave out Q, and it stops real mouse movement and runs only `walk.advance`, which has no slowdown.

- **Pose Q**, Arts Quad: `walk.go(57.8, 58.1, 1.438, 0.084)`, floor 5.207 m, Clear at minute 720.
- **Pose P**, University Shops Plaza: `walk.go(268.4, −239.2, 0.534, 0.069)`, floor 6.966 m, Rain at minute 1140.
- **Normal view** is the settled player camera. **Wide view** W comes from `walk.wheelQA.wide()`: move the eye 20% toward the player's position plus 1.4 m, raise it 0.35 m, use a 76° vertical field and look at the player plus 1.2 m. At Q the eye goes from (62.590, 6.994, 58.740) to (61.632, 7.267, 58.612), and at P to (270.370, 8.968, −235.868). It renders once and puts the camera back.

With `?qa` on a local host, `walk.wheelQA` gives these controls:

| Milestone | Controls |
|---|---|
| 1 | `list(rows)`, `press(ms)`, `release(ms)`, `move(dx, dy, ms)`, `digit(n, ms)`, `scroll(px, ms)`, `escape(ms)`, `answer(result, delay)`, `advance(ms)`, `read()`, `trace()`, `fault(name)`, `wide()`, `stop()`, `start()`, `counts()`, `reset()`. `stop` and `start` run the wheel's own teardown and setup, because the host can only stop all features together. `counts` returns the listeners and nodes that the wheel owns. |
| 2 | `frame(ms)`, which holds the browser's own frames, moves the wheel's clock on by `ms` and calls the real `advanceFrame(ms)` once with the freeze lifted, and `world()`, which returns the sum of the steps given to `update` since the press, and the speed |
| 3 | `finger(phase, x, y, ms)`, `pad(right, buttons, ms)`, `option(name, value)` |
| 4 | `real()`, which drops the test list and uses held-item-use |

`press`, `move` and the other inputs go through the same handlers as real events, with the given time as their timestamp. `advance` moves the wheel's clock only. `answer` stands in for held-item-use until milestone 4. An unknown name given to `fault` or `option` throws. `list` replaces the list only. List A is fists, phone, coffee, umbrella and wrench, with fists in hand. List B is fists and eight things named T1 to T8. Times are milliseconds from the press. Freeze the world except where `frame` is used.

### Cases

1. **Milestone 1 at Q, normal view.** Set list A. Press at 0 and capture at 199: no wheel. At 200 `read()` says open. Capture at 320, after the 120 ms fade: the wheel is centred at (480, 270) with R 168, fists highlighted at the top and three plain wedges, since 8 − 5 = 3. At 340 move the mouse (60, 0). The angle is 90°, so sector 2, coffee, is highlighted. The camera's yaw is still 1.438. Release at 400. The trace has one `choose` for coffee and the wheel is gone in the next frame.
2. **Milestone 1 at Q, view W.** The status strip shows only for a low or changed reading, so first publish a test `status` reading through `hud-core-readouts` and wait until the strip is present. Repeat case 1 to 340 and capture W. The ring covers the same screen area, no part of it is in the world, and the radar and status strip are uncovered, with at least 8 px of space. The strip's rectangle is the same with the wheel open and closed. In a second pass without the test reading, take a picture before the press, open the wheel, press Escape and take another in the frozen world. They are identical.
3. **Milestone 1, tap and boundaries at Q.** With list A, release at 199: one `choose` for the phone and no open event. Reset and release at 200: open, then close with no choice. Reset, press at 0, scroll 79 px at 40: open, still fists. Scroll 1 px more at 60: phone. Scroll 160 px at 80: 2 more steps, umbrella. Scroll −80 px at 100: coffee. The follow distance stays 4.85 m.
4. **Milestone 1, angles in Node.** Test the sector formula at 0, 22.4, 22.5, 90, 337.4 and 337.5 degrees and expect 0, 0, 1, 2, 7 and 0. From sector 0, 25.5° keeps 0 and 25.6° gives 1. From sector 1, 19.5° keeps 1 and 19.4° gives 0. Vectors of 23.9 px point nowhere and 24 px point. After 300 px right, the vector is 100, and 124 px left gives −24, sector 6.
5. **Milestone 1, digits and overflow at P, both views.** Set list B. Press at 0 and open at 200. The hub shows 1/2, with T1 to T7 in sectors 1 to 7. Digit 8 at 240 highlights T7. Scroll 80 px at 280: group 2/2 shows fists and T8 with T8 highlighted, and 6 plain wedges. Digit 5 does nothing. Scroll 80 px: fists, back in group 1. Release: T8 is not chosen. The item in hand is still fists. Then press digit 3 with Q up: one `choose` for T2 and no open event.
6. **Milestone 1, edge cases at Q.** In separate passes with the wheel open on coffee: remove the wrench from the list, press Escape, release pointer lock, blur the window, open the map with M, press P for the phone, answer `choose` with "bag full", answer an old serial after a new press, and run `fault('draw')`. Every pass keeps fists in hand. Escape leaves the map closed, and a second Escape opens it. The list change and refusal each show one reason. Changing only the coffee's portion keeps the wheel open. Hold primary while open and release Q: no strike begins.
7. **Milestone 2, slowdown at Q, normal view.** Run `frame(20)` throughout. Press at 0, open at 200, release at 1,200 and continue to 1,380. World time is 0.200 at 200, 0.200 + 0.530 = 0.730 at 1,200 and 0.730 + 0.135 = 0.865 s at 1,380, each within 0.001 s. Repeat with 10 ms frames and get the same totals. In a separate pass release at 260: 0.200 + 0.054375 = 0.254 at 260 and 0.254 + 0.1575 = 0.412 s at 440.
8. **Milestone 2, limit at Q, view W.** Hold for 8 s in 20 ms frames, walking forward with W held. Speed is 0.5 at 6,199, begins to rise at 6,200 and is 1 at 6,380. World time from 200 to 6,380 is 0.090 + 2.940 + 0.135 = 3.165 s, within 0.001. The wheel is still open and the player never stopped walking.
9. **Milestone 2, never stuck slow, at P.** Open the wheel, and at 600 in separate passes open the map with M, blur the page, hide the page by overriding `document.hidden` and sending `visibilitychange`, travel to Q with `walk.travel(0)`, call `wheelQA.stop()` and run `fault('draw')`. P has no lift. For the lift pass load the Dana Porter Library as `tests/play.mjs` does: take the layout with `b.ref` of `LIB`, load and enter its room, teleport to `r.lift` at `r.y`, place the camera at `r.lift.angle` and `.063`, and wait for `r.ready`. Open the wheel there and call `walk.lift.open(walk.rooms, walk.p, r.lift)`. In all of these passes the speed reads 1 before the next world frame. In one more pass send a knockdown with the existing fixture, `walk.activityTest.signal('down', 'world', {status: {...walk.controls.activity.read().status, down: true}})`, and expect the same. In the last pass call `walk.activityTest.signal('fall')`: the wheel closes and the speed is 1 after 180 ms. No owner remains in `read().owners`. With no wheel, 1,000 calls to `advance` return their input exactly.
10. **Milestone 3, touch at 320 × 480 and 480 × 320, Q, both views.** Hold the stick up with finger 1. Press the item button with finger 2, move it (0, 24) at 60 and capture at 180, after the fade. The wheel opened at 60 on sector 4, the wrench. With today's controls it is centred at (160, 189) with R 125 in portrait. If touch-hud-layout is installed, it is at (160, 192) with R 128. In landscape it is at (240, 173) with R 109 in both. It clears the measured stick and jump, and sprint when present, by at least 8 px. The radar is invisible, and a test caption published while the wheel is open still shows. Release: one `choose` for the wrench, and the player walked throughout. A 23 px move released at 150 is a tap. With list B, go out 40 px, return at 400 and rest until 799 and then 800: group 1, then group 2.
11. **Milestone 3, pad at P, normal view and W.** Use list A and `wheelQA.pad`, which feeds the wheel's pad handler directly. If gamepad-controls is not built, report the real bumper and the camera hold as open. Hold LB for 200. Right stick at (0.49, 0) keeps fists and (0.50, 0) gives coffee. Returning through (−0.3, 0) keeps coffee, and yaw does not change. D-pad right gives the umbrella. Release LB: one choice. Unplug the pad while open: cancel at speed 1. Set press once: a 300 ms press leaves the wheel open, a tap on the phone's sector confirms, and at 20,000 without input it closes with no change.
12. **Milestone 4, real things at Q, both views.** This needs held-item-use, which is not built today. Milestone 4 cannot start before it. With `real()`, carry the starting phone, a bought drink, and every available kind of tool, umbrella, gadget and leash. Choose each by pointing. For each, one physical unit is in hand, the HUD name matches it only after `changed`, and left click performs that item's own use. Run the phone to drink change in 20 ms frames and compare the commit and finish with the real times in the table above, within 20 ms. Report every kind that has no real item yet.
13. **Milestone 4, firearms.** With no gun, search the wheel's page nodes, accessible text and trace in both languages. There is no gun symbol, name, lock or placeholder. Then use the firearm owner's test fixture for one lawfully bought gun and, separately, one illegally obtained gun. Each appears once, last in the list, with the same appearance and no legal label. Take it away: the sector is gone. If that owner is not built, use a test row and report the real check as open.
14. **Milestone 4, coverage and cost at Q and P, both views.** Use 40 things: 6 groups, the last with 5. Repeat in fr-CA at text scale 2 with no clipped name that lacks its strip. `walk.render()` followed at once by `walk.info()` gives the same calls and triangles with the wheel open and closed in the same frozen frame, a difference of 0 in each. Do not compare with an older total, because the scene has changed since those were recorded. There are at most 60 nodes, a highlight change takes at most 1 ms at the 95th percentile over 200 changes, and an idle wheel makes no mutation in 5 s. Call `wheelQA.stop()` and `start()` ten times: `counts()` returns to its starting values. Repeat case 1's inputs indoors on level 1 of `HLTH`, set up as pose C in `tools/things/hud-core-readouts/game.mjs`. Repeat them as a passenger, after boarding a stopped ION train on foot and waiting until `walk.p` is on a train whose `boarded` is true. If no train stops within the check's time limit, report that pass as open. No Kitchener ground can be walked today, so report the Kitchener street as open until `municipality` returns `Kitchener` for a walkable point, then repeat case 1 there.

**A person must judge two things.** Play a fight and a rainy walk for five minutes with each of mouse, touch and pad, and say whether half speed feels like "slightly" and whether flicks land where intended. Compare with GTA V's story mode footage. If the speed feels wrong, change only the value 0.5 and work out the tables again.

## Out of scope

- The list, item uses, grips, transfer motion and refusals belong to held-item-use. Capacity and ownership belong to inventory.
- Gun sources, licences, ammunition, aiming and the law belong to the firearm items. Gun crafting is not allowed anywhere.
- Dropping, throwing, giving or combining items from the wheel.
- Reordering slots or pinning favourites.
- The radio wheel, emote choice and stick navigation of menus.
- Final touch button positions, key rebinding and sound recipes, which belong to the items named above.
