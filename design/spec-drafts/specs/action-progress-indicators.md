# Hold, progress and timing indicators

## Summary

Every player action that takes time shows how far along it is. An action the player holds a button for shows a 20 pixel ring inside its own prompt. An action that runs by itself after one press, such as pumping fuel, uses the same ring when a prompt is showing. When no prompt is showing, it uses a small bar at the bottom centre with the time left. An hour of study counts in game minutes on the same bar.

A setting called "Press once instead of holding" turns every hold into one press to start and one press to stop. The indicator never covers the centre of the screen and never decides an outcome. The item that owns the action keeps the duration, the moment it takes effect and the result.

## References

No footage was played or counted for this spec, because the computer it was written on cannot play video. The curator guide asks for counted footage before a feel value is chosen. Each feel value below that lacks it is therefore marked "chosen", and the last list in Behaviour and numbers names the footage counts still wanted.

- [Xbox Accessibility Guideline 107](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/107), page updated 2 December 2026. It asks whether players must hold a button for prolonged periods, which it gives as 2 to 3 seconds or more. It uses a 3 second hold to open a door as an example that excludes people. It also describes a game whose accessible interactions turn all press-and-hold actions into presses. Take the single setting that covers every hold.
- [Game Accessibility Guidelines, holding buttons down](https://gameaccessibilityguidelines.com/avoid-provide-alternatives-to-requiring-buttons-to-be-held-down/), no date shown, read December 2026. Holding a button can be painful or impossible for some players. Take the choice between hold and toggle.
- [The Last of Us Part II accessibility features](https://blog.playstation.com/2020/06/09/the-last-of-us-part-ii-accessibility-features-detailed/), 9 June 2020. Crafting and other held actions can become toggles. Take crafting-style holds as part of the setting.
- [SpecialEffect on The Last of Us Part II](https://gameaccess.info/the-last-of-us-part-ii-motor-accessibility-options/6/), 21 July 2020, updated 17 August 2022. The toggle starts with one press and stops with another. Take exactly that sequence.
- [Red Dead Redemption 2 Tap Assist](https://support.rockstargames.com/articles/iHuafuI6D4LVge59s82oh/enabling-the-tap-assist-accessibility-settings-in-red-dead-redemption-2), no date seen. The page did not load, so only its search summary was read. The summary lists Off, 2x, 3x, 4x and Hold for repeated taps. It is background only, and no value here comes from it.
- [Fortnite chest clip](https://tenor.com/view/opening-chest-loot-box-treasure-treasure-chest-guns-gif-15068081), 17 September 2019, 20 frames per second. The interaction-arbitration spec counted this clip: the search prompt is on frame 17 (00:00.850) and the new offer is on frame 18 (00:00.900), so the change takes one 50 ms interval with no blank frame. Take the immediate replacement of the prompt on completion. The count belongs to that spec and was not repeated here.
- [WCAG 2.2, non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), updated 16 November 2026. Graphics needed to understand content need at least 3 to 1 contrast. Take that limit for the ring and bar.
- The project's `ui-framework` and `interaction-arbitration` specs. The first reserves a 20 pixel square at the trailing end of the prompt. The second supplies hold duration, progress and cancellation.

## Player experience

The player walks up to a locked bike and looks at the lock. The prompt at the bottom of the screen reads "E Pick lock" with an empty grey ring after the words. The empty ring says this is a hold, before anything is pressed. The player holds E and gold runs clockwise around the ring from the top at a steady rate. When it closes, the lock opens on that same frame and the prompt changes to whatever can be done next. There is no flash, tick mark or extra wait.

If the player lets go early, the ring empties at once. If the player steps out of reach, the prompt goes away and takes the ring with it. Some work can be kept, such as a screw already half out. In that case the owner of the action supplies the kept amount, and the ring returns at that point instead of at zero.

Pumping fuel takes one press. A small dark bar appears near the bottom centre with "Pumping fuel" on the left and "24 s" on the right. A gold line below the words grows to the right. If the owner reports that the flow is paused, the line turns pale and the time changes to "Paused". Filling a coffee works in the same way. The motorcycle pump that the game already has fills in at most 4 seconds and cannot pause, so there the bar simply runs or goes away. Studying for an hour shows "Studying" and "45 min", and the minutes are game minutes, so they fall quickly when the clock runs fast.

A player who cannot hold a button turns on "Press once instead of holding". One press of E now starts the lock. A small gold square appears inside the ring to say the game is holding for the player. Pressing E again stops. Walking away, opening the map or losing the target also stops it.

Doors are the common short hold. They take 0.30 seconds, they already open with one tap, and the player sees the hand and the door move. They show no ring.

A good version is quiet, exact and close to the words the player is already reading. A bad version has any of these faults, and the builder must avoid all of them:

- A large circle appears around the crosshair.
- The words jump sideways when the button goes down.
- The ring eases, so it reaches the end before or after the action does.
- A finished ring lingers after the action has taken effect.
- Two bars show the same action.
- Every door flashes a ring.
- A bar is laid over an animation that repeats without any link to the bar.

## Behaviour and numbers

### Three kinds of timed action

1. A **hold** is an offer with a policy in `interaction-arbitration`. The player keeps the button down. The resolver owns its time.
2. A **task** starts with one press and then runs in real seconds. Its owner supplies the time done and the total.
3. A **passage** runs in game minutes. Its owner supplies the minutes done and the total.

The displayed fraction is `p = min(1, max(0, done / total))`. At done 0 it is 0, at done equal to total it is 1, and any larger done stays at 1. A total that is zero, negative or not finite, or a done value that is not finite, gives no indicator and one console warning for that reading. The fraction is drawn as supplied. It is never eased, smoothed or predicted. If an owner's value goes down, the indicator goes down.

### The ring

| Property | Value | Source |
|---|---|---|
| Cell | 20 × 20 CSS pixels, last child of `#act` | ui-framework spec |
| Gap before the cell | 8 pixels, the existing flex gap of `#act` | `src/main.css` |
| Radius of the stroke centre | 8 pixels | chosen, so the widest stroke spans radii 6 to 10 and fits the cell |
| Track | 2 pixels wide, `#7a8a86` | chosen, contrast 4.43 to 1 on the prompt |
| Fill | 4 pixels wide, `#ffcf36`, butt ends | chosen, contrast 10.86 to 1 on the prompt |
| Paused fill | 4 pixels wide, `#d3dddc` | chosen, contrast 11.56 to 1 on the prompt |
| Start and direction | 12 o'clock, clockwise | chosen, because it reads like a clock |
| Press-once mark | 6 × 6 pixel gold square, centred | chosen, because its half diagonal of 4.24 pixels stays inside radius 6 |

The contrast figures were computed with the WCAG formula against the opaque prompt colour `#172421`. The prompt is 93% opaque. Over a pure white scene the gold drops to 8.93 and the track to 3.65, which both remain above 3. The gold differs from the track by only 2.45 to 1, so the fill is also twice as wide. A player who cannot tell the colours apart still sees where the thick part ends.

The circumference is 2π × 8 = 50.27 pixels. The dash offset is `50.27 × (1 − p)`:

| p | 0 | 0.25 | 0.5 | 0.75 | 1 |
|---|---|---|---|---|---|
| Dash offset in pixels | 50.27 | 37.70 | 25.13 | 12.57 | 0 |

At 60 frames per second the end of the fill moves 2.39 pixels per frame for a 0.35 second hold, 0.84 for 1 second and 0.28 for 3 seconds. Every one of these looks continuous. At p = 0 the fill element is hidden, so no dot shows at 12 o'clock.

### Which holds show a ring

- An offer whose policy lasts 0.35 seconds or longer shows the ring. The limit is chosen. It sits above the 0.30 second doors and below the 0.40 second hold used by the arbitration tests.
- The comparison is `duration >= 0.35`. A duration of 0.35 shows the ring and 0.349 does not.
- The empty track is visible from the first frame of the prompt, before any press. Adding the ring only on the press would add 20 + 8 = 28 pixels and move the centred words 14 pixels to the left.
- A hold under 0.35 seconds never shows a ring, even while pressed.

### The bar

The bar is a passive `ui-framework` entry in slot `action`. It is used for a task or passage with no prompt on screen. It is also used for a `primary` hold on desktop, where the `#primary` button is not drawn.

| Property | Viewport wider than 620 pixels | 620 pixels or narrower |
|---|---|---|
| Width | 240 pixels | 192 pixels |
| Padding | 8 × 12 pixels | 4 × 8 pixels |
| Text | 600 weight, 16 pixels on a 22 pixel line | 600 weight, 14 pixels on a 19 pixel line |
| Gap, then line | 6 pixels, then a 4 pixel line | 6 pixels, then a 4 pixel line |
| Height with one text line | 8 + 22 + 6 + 4 + 8 = 48 pixels | 4 + 19 + 6 + 4 + 4 = 37 pixels |

- The widths are chosen, so a title of about 16 characters and a time fit on one line. The text sizes and padding are the framework's.
- Width multiplies by the player's interface text scale (1 to 2) and is then limited to the safe width. Text size and line height multiply by the same scale. Padding, gap and line do not.
- The title is on the left and wraps to at most two lines, then ends in an ellipsis. The time is on the right and never wraps.
- An optional note goes under the title in the same font. An example is "Press again to stop".
- The background is `#172421ee`, the prompt's own colour, so the contrast figures above also apply here. The framework gives passive entries `--glass` instead, on which the track would fall to 2.37 to 1 over white, so this item must override it.
- The framework's own rule sets 192 pixels, and `max-content` at 620 pixels or narrower through `.ui-ready .ui-value[data-slot]`. The bar's width rule must be more specific than that one.
- The line is a `#7a8a86` track 2 pixels high, centred in 4 pixels, with a 4 pixel `#ffcf36` fill. The fill scales from the left by p. In the wide layout the full length is 240 − 24 = 216 pixels, so p = 1/3 fills 72 pixels.
- A task with a total under 1.0 second shows no bar. The value is chosen, because the words could not be read in that time. The rule does not apply to a `primary` hold or to a reading attached to its key, which follow the 0.35 second limit.
- The bar appears and disappears without a fade. This is chosen, so the picture never disagrees with the action.

### The time left

The time left is always rounded up, so it never reads zero while work remains.

- In both units, `n = ceil(total − done − 0.000001)`. The small tolerance is chosen because summed frame times can leave 2.0000000001 seconds, which would otherwise read "3 s". A remainder of 0.000001 or less counts as nothing.
- In real seconds, when n is 90 or more, the text is `ceil(n / 60) min`. Otherwise it is `n s`.
- In game minutes, when n is under 120, the text is `n min`. Otherwise it is whole hours and the remaining minutes, and zero minutes are left out.
- When nothing remains, the text is empty.
- When the state is paused, the text is "Paused" in place of a time.

| Remaining | Text |
|---|---|
| 240 s | 4 min |
| 120.01 s, so n = 121 | 3 min |
| 120 s | 2 min |
| 89.01 s, so n = 90 | 2 min |
| 89 s | 89 s |
| 0.01 s | 1 s |
| 0 s | empty |
| 119 game minutes | 119 min |
| 121 game minutes | 2 h 1 min |
| 720 game minutes | 12 h |

The change from "2 min" to "89 s" is a change of unit and still counts down. Text changes at most 10 times per second of frame time. The limit is chosen for a clock that is running fast. A change of state, owner or title is written at once.

### Where it sits

The ring is always inside the prompt. The bar uses the framework's `position('action', …)`, which keeps 8 pixels from every measured control and from the 44 × 44 pixel square around the aim point.

| Viewport, text scale 1 | Prompt top | Bottom of the centre square | Clear space |
|---|---|---|---|
| 960 × 540, mouse | 540 − 80 − 47 = 413 | 270 + 22 = 292 | 121 pixels |
| 320 × 480, touch | about 270, after a rise of about 51 | 240 + 22 = 262 | about 8 pixels |
| 480 × 320, touch | 320 − 76.8 − 44 = 199.2 | 160 + 22 = 182 | 17.2 pixels |

These figures were worked out from `src/main.css` and `rise()`, and were not measured in a browser. The mouse prompt is 11 + 25 + 11 = 47 pixels high, because its key cap is 19 + 4 + 2 = 25 pixels. Touch hides the key cap, so the 44 pixel minimum applies. At 320 × 480 the stick reaches up to y = 322, and the framework lifts a wide prompt above it through `--ui-rise`.

- With no prompt at 960 × 540, the bar's top is 540 − 44 − 8 − 48 = 440 and its left edge is (960 − 240) / 2 = 360.
- With a prompt at 960 × 540, the bar's top is 413 − 8 − 48 = 357, which is 65 pixels below the centre square.
- With no prompt at 320 × 480, the bar clears the stick and its top is about 277. With a prompt there, the only free place is above the centre square, with its top at about 173. At 480 × 320 with a prompt it goes below the prompt, with its top at about 251.
- If no place is free, the framework hides the bar. The prompt keeps its place and the action keeps running.
- **The prompt itself can already reach the centre square on a small portrait screen.** `rise()` does not know about that square. At text scale 2 the prompt is taller than the 60 pixels available between the square and the stick, and when `#primary` shows at 320 × 480 the CSS puts the prompt's top at 480 − 190 − 44 = 246. This item does not move the prompt. The ring must not add an overlap that is absent without it, and the milestone 4 check reports the overlaps that already exist.
- The ring makes the prompt 28 pixels wider. At text scale 2, `#act` wraps at 80% of the width, so the ring may go to a line of its own. That is allowed.
- `ui-framework` counts `#primary` as an obstacle only while a caption shows. Milestone 2 extends that test to entries in slot `action`, so the bar keeps clear of it.

### One indicator at a time

At most one filled indicator is on screen. The first rule that applies decides:

1. The hold being pressed now.
2. A reading attached to the prompt that is showing.
3. The task or passage that started most recently.

An empty track is not a filled indicator. It may show in a prompt while a bar runs for another action. When a reading and the resolver both have a value for the same prompt, the reading decides. This lets the locksmith keep a half-turned screw between presses.

### One press, from start to finish

The times below are for a 3.00 second hold with `on: 'crossing'`.

| Moment | Holding | Press once |
|---|---|---|
| Button down, 0 s | The resolver emits `begin` and the ring starts at 0. | The same. |
| Button up, 0.10 s | The resolver emits `cancel` with reason `short` and the ring empties. | The up is kept back. The square appears and the ring keeps filling. |
| 1.50 s | p = 0.5. | p = 0.5. |
| Second press before 3.00 s | Not possible, because the button is already down. | The original up is sent, giving `cancel` with reason `short`. The new press starts nothing. |
| 3.00 s | The owner reports `commit` and the next prompt shows on the same presentation. | The same. The stored up follows at once and gives `finish`. |
| Button up after 3.00 s | The resolver emits `finish`. | Already finished. The physical up is ignored. |
| Target lost | The resolver emits `cancel` with reason `ineligible`. | The same. The stored up is then sent to free the button. |

- An action becomes final only at the owner's `commit`. Other items can see it from `begin`.
- A release exactly on the threshold counts as held, as the arbitration spec states.
- Nothing is buffered. A press during a running hold on the same slot never queues another action.
- For an offer with `on: 'release'`, the release decides the outcome. In press-once mode the second press is that release. The ring stays full after the threshold until the second press.
- A miss is reported by the owner. It ends the ring at once, and the owner's animation shows the recovery.

### Press once instead of holding

- The setting is off by default. This is chosen because holding matches the reference controls and avoids actions left running by mistake.
- It applies to every offer with a policy, on both slots and on every device, except offers with `tap: true`. Those already work with one tap, and today they are the doors.
- A player who has the setting on and still holds the button all the way gets the same result as before.
- Any device may stop a press that another device started. The up is sent with the first press's device and control names, because the resolver ignores any other.
- Changing the setting during a hold affects the next press only.
- Sprint, crouch and aim are not included. `control-and-comfort-options` owns them.

Some presses are too brief to be held at all. These are a tap on the scene, a click made by a screen reader, and Enter or Space on a focused button. They carry `brief: true` and always work as press once, whatever the setting says. Without this rule a 3 second hold would be impossible for those players. The test helper `walk.action()` is the only sender of the control name `action`. The filter lets that name through, so the helper stays a short tap even when the setting is on.

A scene tap away from the middle of the screen needs one more rule. The resolver finds the tapped target with a ray through the finger, but its `tick` then tests the target against the centre view. That view allows a quarter of the screen height at most, so a stored press on a target farther out would end at once with `ineligible`. For a stored press that began in the scene, and whose policy has no `tap`, `tick` must instead aim its ray at the winner's `point` through the present camera. A point behind the camera is ineligible. Range, walls and doors are tested as before, and door taps do not change.

A second tap stops the action only when it lands on the same target, on `#act`, or comes from E. A tap that hits no target goes to the `primary` slot, as it does today, and does not stop an `interact` press.

### Values to confirm with counted footage

Four values should be compared with footage when someone can play it: the 0.35 second limit, the clockwise start at 12 o'clock, the immediate reset on release and the absence of a completion flash. For each, record the video, timestamp, frame rate, the frame where the button indicator first fills, the frame where it is full and the frame where it is gone. Until then the values above are the ones to build.

## States and edge cases

### Indicator states

| State | Ring in the prompt | Bar |
|---|---|---|
| Idle, no hold offered | Absent | Absent |
| Hold offered | Empty track | Absent |
| Holding | Fill at p | Desktop `primary` holds only |
| Held for the player | Fill at p with the square | Desktop `primary` holds only, with "Press again to stop" |
| Task or passage running | Fill at p if its prompt shows | Fill at p otherwise |
| Paused | Pale fill at p | Pale fill and "Paused" |
| Finished, missed or cancelled | Removed on that presentation | Removed on that presentation |

### Interruptions

- **Opening the map, a lift panel or the phone.** The press is already cancelled today, and the module hears it as a resolver `cancel` event. The reason is `ui`, `activity` or `permission`. The module drops its stored press and clears the ring on that event, because `present` may not run while the game is paused. Tasks follow their owner. The framework hides the bar while a panel, the lift or the map is open, and it returns if the task still runs. The Renison return does not: opening the map or the phone, or moving, ends it.
- **Losing focus, hiding the page or leaving it.** The arbitration binding cancels the press with reason `blur` or `hide`. A stored press is cleared, so nothing continues in the background.
- **Falling, being held, travelling or a controlled scene.** The resolver cancels with reason `activity`, which also clears a stored press.
- **Walking out of reach, a wall or a closed door in between, or a changed target.** The resolver's own eligibility test cancels with `ineligible`. Walls, glass and floors need no rule here, because this item never tests the world.
- **An `ineligible` cancel leaves the button marked as pressed inside the resolver.** When the player is physically holding, the real up clears it. When the press is stored, this item must send the up itself in its next `update`, or the button would stay dead. If a new physical down arrives before that update, the filter sends the stored up first and then passes the down on.
- **An owner that throws or unloads.** The resolver cancels its press. A reading that throws is removed after one warning, and its bar disappears. Other readings and the prompt keep working.
- **Lift prompts and other overrides.** While `controls.overridden()` is true, `#act` belongs to the override and shows no ring.
- **Two tasks at once.** The newer one shows. When it ends, the older one returns with its current value.
- **Pausing the game.** Fractions come from simulation time, so they stop when it stops.

### Restart, failure and late results

The feature host in `src/things/feature-modules/index.ts` cannot stop or start one module by itself. These rules follow from that.

- **Setup fails.** The host stops every module and the game does not start. Setup must therefore do only work that cannot fail for ordinary reasons. A missing `#act`, a corrupt record or a bad `controls.timed` entry must give one warning and not an exception.
- **`update` fails.** The host releases this module and every module that requires it. Its cleanup removes the ring, the bar, the setting row, the filter and the listeners, and sends any stored up. Holds then work as they do today, without a picture. Crafting must not list this item in `requires`, or it would be released too.
- **`indicate` fails.** It runs inside `present`, where an uncaught exception stops the game's frame loop. It must catch its own errors, log one warning, remove the ring and bar, and stay off until the next start. The press-once filter keeps working.
- **The whole host stops** through `walk.things.stop()`. The resolver, the captions page and `walk.progressQA` go with it. Cleanup is the same as above.
- **The host restarts** through `walk.things.restart()`. Each part is registered once. A handle from an earlier start does nothing, because every handle carries the start's number. Entries in `controls.timed` made by `main.ts` are found again.
- An owner may dispose of a reading twice. The second call does nothing.
- **The saved record is damaged.** The save service in `src/things/save-state/store.ts` logs a warning, keeps the damaged record and refuses to write over it. The setting starts off, the row still works, and the change lasts only until reload. The same applies when storage cannot be written.

### What persists

Only the setting is saved. It is a device record with version 1 and data of the shape `{once: boolean}`. The save service stores it under `waterloo.thing.1.action-progress-indicators` as `{"version":1,"data":{"once":true}}`. A hold, a stored press and an indicator are never saved. After a reload, a task shows a bar only if its owner restores the task and attaches it again.

### Time of day, weather and season

Nothing changes with these. The prompt and bar have their own dark backgrounds, so they read the same at noon, at night and in snow.

### Accessibility

- In forced colours mode the track is `CanvasText`, the fill and the square are `Highlight`, and the backgrounds are `Canvas`.
- Nothing pulses or fades, so reduced motion needs no separate version.
- The ring is hidden from screen readers. `#act` gets `aria-description` with "Hold", "Press once" or "Press again to stop".
- The bar has role `progressbar` with its title as the name. Its value changes in steps of 10%, and its value text is the time left. It is not a live region, so it does not interrupt speech.

## Interfaces

All code lives in `src/things/action-progress-indicators/`. The module declares `scope: 'device'` and `version: 1`, and requires `ui-framework`, `interaction-arbitration` and `localized-text-system`.

### What this item provides

```ts
type Reading = {
  id: string            // unique within the owner
  owner: string
  kind: 'task' | 'passage'
  label: Reference      // localized-text-system reference
  key?: string          // Winner.key of the prompt this belongs to
  note?: Reference
  read(): {done: number, total: number, state: 'running' | 'paused'} | undefined
}
service.attach(reading): () => void
service.once(): boolean
service.subscribe(fn): () => void
```

- `read` is called once per presentation and must not change anything. `undefined` means there is nothing to show now, and the reading stays attached.
- A task counts in seconds and a passage in game minutes.
- `attach` throws for an empty owner or ID, or for a pair already attached.
- `subscribe` reports `start`, `pause`, `resume`, `end`, `latch`, `unlatch` and `setting`, with the owner, ID or key and simulation time. An `end` event says only that the indicator ended. Items that need the outcome listen to the resolver or to the owner.

Some owners exist before the modules start, and some must keep working without this one. They publish their readings in a new plain object, `controls.timed`, keyed by owner and ID, in the way `main.ts` already publishes `controls.sources`. This module looks through `controls.timed` on every presentation, so an entry may be added or deleted at any time and the two sides may start in either order. An entry that throws is ignored after one warning until it is replaced.

### Items that will use it

No wishlist entry lists this item as a dependency, so these hooks come from their want lines.

| Item | Hook |
|---|---|
| lock-picking | A hold policy. It attaches a reading if it keeps progress. |
| job-locksmith | A `primary` policy for each cut or screw. A reading with the prompt's key keeps the partial turn. |
| fuel-and-refuelling | A task reading, with `paused` when the flow stops. It replaces the motorcycle pump's entry in `controls.timed`. |
| eat-and-drink | A task reading, with `paused` when the flow stops. |
| study-and-desk-work-actions, wait-and-sleep-interface | A passage reading. |
| crafting-system, work-task-kit | A task reading for work that runs without a prompt. |
| interface-sound-set | `subscribe`. This item makes no sound. |
| gamepad-support | It sends edges through the binding, and press once then works for it. |
| screen-reader-menus | The roles and descriptions above. |
| settings-menu | The setting's option, described below. |

### Changes to shared code

Each change adds something and leaves present behaviour alone.

1. **`src/things/interaction-arbitration/index.ts`, winner.** Add an optional frozen `hold: {duration, on, tap}` to `Winner`. It exists only when the offer has a policy. Existing checks that compare a pair without a policy stay equal.
2. **Same file, edges.** Add `intercept(filter)`, which allows one filter and returns a disposer. Route the `input` calls inside `tap`, and those from `binding.edge`, through one `deliver(edge, at?, expected?)` that asks the filter first. The filter returns true to keep an edge back. `Edge` gains `brief?: boolean`. The two calls in `tap` set it. The raw `input` stays as it is for tests. In `tick`, add the ray for stored scene presses described under "Press once instead of holding".
3. **`src/things/interaction-arbitration/thing.ts`.** `edge` calls `deliver` and takes an optional `brief`. As its last step, `present` calls an optional `indicate(pair)`. It must come after `primaryText`, because that function sets the text of `#primary` and would erase a ring drawn earlier. `binding.cancel` calls it with an empty pair.
4. **`src/input.ts`.** The `onclick` handler, which runs only when `e.detail` is 0, passes `brief`. Add `timed`, an empty object at first.
5. **`src/map-settings.ts`.** It has one `section` slot today, which the audio settings use. Add `row({node, refresh})`, which appends a control to `host.controls` and returns a disposer. It must work whether the host or the row arrives first, and several rows may exist. The `settings-menu` spec later adds `takeHost()` to this file. That lease must detach the rows and put them back.
6. **`src/things/ui-framework/thing.ts`.** Prompt models with `progress` draw the shared ring in place of the native `progress` element. No production code registers a prompt entry today. The `#primary` obstacle, which now counts only for captions, must also count for slot `action`.
7. **`src/main.ts`, `src/cycles.ts` and `src/things/crafting-system/thing.ts`.** Publish the readings listed under "Existing timed actions".
8. **`src/main.css`.** Delete the rule `.ui-ready #act progress`. Keep `.ui-value progress`, because `tools/things/ui-framework/panel-check.mjs` reads a native element from a panel in the `action` slot.

The ring is appended to `#act` after the label. `LiftPanel.sync` replaces the children of `#act` when its identity changes, so the module puts the ring back in the same presentation. `LiftPanel.paintPrompt` addresses child 1 only, which stays the label. The ring holds no text, so tests that read the prompt's text get the same string. A change of language also rewrites `#primary`, and the next `indicate` puts its ring back.

The framework ignores a `present` call with an unchanged revision, and every accepted call repaints the entry and lays out the screen again. This module therefore calls it only when a bar starts, ends or changes its title, note or state. Between those calls it writes the fill, the time and the progress value straight to the bar's own elements. The role `progressbar` goes on the line element.

### The order of work in one frame

1. Input events arrive and pass the filter.
2. The Renison return and the motorcycle pump move on inside the player's own update. Then `host.update` runs the modules, but only when the frame has time in it and is not a snapshot draw. The resolver's `advance` runs first, and owners commit, miss or cancel.
3. This module's `update` runs after the resolver's, because it depends on it. For a stored press that has ended, it sends the original up through `input`. Listeners cannot do this themselves, because the resolver ignores input while it is dispatching.
4. `present` picks the winners, the prompt is drawn, and `indicate` draws the ring or bar.

The filter learns that a press began from the resolver's `begin` event, which arrives before `input` returns. A press that was refused is never stored.

### Existing timed actions

| Action today | What happens |
|---|---|
| Doors, 0.30 s, in `door-handling/world.ts` | Unchanged and no ring. This is the only production hold policy. |
| Renison container return in `main.ts` | Publish a reading with total 3 s, because the token is granted at 3 s. Its key is `exchange/container/cancel`, the prompt that shows until then. After 3 s the reading returns `undefined` and the prompt says finish. |
| Motorcycle fuel pump in `src/cycles.ts` | Publish a task called "Pumping fuel" while `nozzle` is 3. The pump gives 500 ml each second. The time done is `delivered / 500` and the total is `(delivered + R) / 500`. R is the smallest of `2000 − delivered`, `(11.2 − fuel) × 1000` and the millilitres the player's cents still buy, as `step` works them out. A full delivery lasts 4 s. The pump runs from the F key and its own panel, outside the resolver, so it has no prompt and always uses the bar. Pressing F again, leaving or losing focus ends it, and the reading returns `undefined`. |
| Crafting work in `crafting-system` | Add an entry to `controls.timed` at setup and delete it at cleanup, without listing this item in `requires`. `runtime.running(actor)` gives the job ID, and `service.job(id)` gives `elapsed`, `total` and `status`. Return `undefined` when there is no job or its status is `missed`, because a miss changes the total. The stations offer no prompt while a job runs, so the bar shows. No production station exists yet, so only its test fixtures show it. |
| Key taking for a cycle, about 0.55 s | No indicator, because it is under the 1.0 second limit. |
| Body gestures and handoffs | No indicator, because the body shows them. They include eating (1.48 s), a wave (1.62 s), the helmet handoff (1.4 s), opening a driver's door (1.86 s) and the piano gesture (2.75 s). The audit keeps them on a reviewed list. |
| Contractor's 12 s repair phase | No indicator. It is a resident's work and not the player's. |

Lock picking, a timed coffee fill and an hour of study do not exist in the game yet. This item delivers working fixtures for them, and for a longer fuel flow that can pause. Each owner connects its real action when it is built.

### Settings

The row is a switch in the captions page of the map menu, below the existing controls. Its label is "Press once instead of holding" and its note is "Press again to stop." The French text is "Appuyer une fois au lieu de maintenir" and "Appuyez de nouveau pour arrêter." The captions page's Reset button does not change it, because that button belongs to captions.

`settings-menu` has a spec and is not built. When its `settings(ui).register` exists, the option moves to its Accessibility section as a toggle whose `source` reads and writes this item's record. The row is then not shown, so the setting appears once. Until then the row is the fallback.

All text goes through `localized-text-system`. Run `tools/things/localized-text-system/inventory.mjs` after adding the messages. Every new place that writes text must be added to its reviewed list, `writers.json`, and new French messages must be kept in step with `fr-CA-pending.json`.

### Test control

`walk.progressQA` is new. It exists only in capture builds and only while the feature host is ready, next to `walk.arbitrationQA`. It offers:

- `prepare(name, options)`: resets the arbitration fixture at its Tatham pose, sets the setting through this module to `options.once` or off, and installs one named fixture. It never deletes storage itself, because the save service treats that as a conflict and stops saving.
- `to(ms)`: calls `arbitrationQA.advanceTo`, then runs the fixtures and this module's update, in steps of at most 10 ms, and then draws. It must do this itself, because `advanceTo` moves only the resolver and its drawing never runs `host.update`.
- `read()`: returns p, dash offset, the text, the state, the stored press, the events and the boxes of the prompt, ring, bar and centre square.
- `wide()`: draws the wide camera without moving the player or the aim.
- `measure()`: runs the timing loop used by the performance check.

| Fixture | Definition |
|---|---|
| `lock` | "Pick lock", `interact`, 3.00 s, crossing |
| `pour` | "Pour", `interact`, 2.00 s, on release |
| `limit` | One hold whose duration is given in the options |
| `door` | 0.30 s, crossing, `tap: true` |
| `screw` | "Turn screw", `primary` on the fixture item `fists`, 0.80 s, with a reading that keeps partial work. The resolver counts each press from 0, so the fixture commits by itself when kept time plus this press reaches 0.80 s. |
| `fuel` | Task, 30 s, starts with one press and can be paused |
| `coffee` | Task, 8 s, starts with one press |
| `study` | Passage, 60 game minutes, reading a minute counter the test sets |

The fixture durations are chosen for easy arithmetic. They are not values for the items that own those actions.

## Coverage

This item has no place on the map. It appears wherever a player action takes time.

- **Production actions today:** every door with the 0.30 s policy, which correctly shows nothing, one container return at Renison, building 1246717243, level 1, and one motorcycle pump at 203.49 m east and 774.67 m north, which reaches 1.05 m.
- **Fixtures today:** crafting stations in the crafting tests, and the eight fixtures above.
- **Instances:** at most one ring in `#act`, one in `#primary` on touch, and one bar in the page.
- **Variants:** ring or bar, running or paused, held or press once, in two languages and at text scales from 1 to 2. How often each appears depends on the action and is not random.

`tools/things/action-progress-indicators/audit.mjs` lists every production offer with a policy and every attached reading, by reading the source with the TypeScript parser. It leaves out QA files. It fails for these reasons:

- A hold of 0.35 s or longer is missing from the reviewed list in the same folder.
- A production action in the table above has lost its reading.
- An offer with `tap: true` gives a different result when held. Such an offer needs a separate press-once offer, because the setting passes it through.

It also prints the three named actions from the want line that have no owner yet: lock picking, a timed coffee and an hour of study. That list is a report and does not fail the audit.

## Art direction

The ring and bar are flat interface shapes in the style of the existing prompt. They use no material from the material library, no texture, no wear and no brand markings. The shapes are a plain circle, a plain square and a straight line. The corners of the bar use the framework's radius.

Render it beside the approved prompt "E Sit down" from the arbitration fixture. The background, font, corner radius and text baseline must match that prompt.

Nothing is drawn in the 3D scene and nothing has a reduced version at distance, so the distant-detail comparison does not apply.

| Budget | Each | Worst case at once | Total |
|---|---|---|---|
| WebGL draw calls | 0 | 3 | 0 |
| Triangles | 0 | 3 | 0 |
| Texture memory, no compressed format needed | 0 MB | 3 | 0 MB |
| Page elements in a ring | 4 (svg, track, fill, square) | 2 | 8 |
| Page elements in a bar, including the framework's own | 12 at most | 1 | 12 |

A ring has 4 elements. A bar has about 9: the root, the title, the time, the note, the line and its parts, and the framework's wrapper.

Script time is at most 0.10 ms for each presentation at the 95th percentile on Ralph. The value is chosen as 0.6% of a 16.7 ms frame. Nothing like it has been measured yet. In milestone 1 the builder first times the same loop without the indicator, records that figure, and then reports the indicator's own cost as the difference. When neither the value nor the text has changed, the module writes nothing to the page.

## Milestones

```json
[
  {
    "title": "A ring in the prompt for every hold",
    "goal": "Any resolver hold of 0.35 seconds or longer shows an empty ring in its prompt and fills it exactly with the hold, on E and on both touch buttons. Early release, loss of the target and completion clear it on the same presentation, doors show nothing, and the progressQA fixtures lock, pour, limit and door prove it."
  },
  {
    "title": "Tasks and game-time passages",
    "goal": "Owners attach readings that show in their prompt or, without a prompt, in a small bar with the time left. Fuel, coffee, study and screw fixtures work with pausing and kept progress, and the Renison container return, the motorcycle pump and crafting jobs use the same service."
  },
  {
    "title": "Press once instead of holding",
    "goal": "A saved setting in the map menu turns each hold into one press to start and one to stop on every device. Scene taps and assistive clicks always work this way, interruptions never leave a button stuck, and doors behave as before."
  },
  {
    "title": "Every timed action, every screen",
    "goal": "The audit accounts for every timed player action in the game. The indicator passes at mouse, portrait and landscape touch sizes, at double text size, in French and in forced colours, survives a module restart and stays inside its time budget."
  }
]
```

## Acceptance checks

The driver is `tools/things/action-progress-indicators/check.mjs`, built like the interaction-arbitration driver. It takes a milestone number and an output folder. The rules without a page are tested in `tests/action-progress-indicators.test.mjs`. None of these checks has been run. The expected values come from the rules above and from the present code and data.

**Tatham setup**, used unless a check says otherwise:

- The viewport is 960 × 540 at device scale 1, the wall clock is fixed at 2026-10-06T16:00:00Z, the weather is Clear, the minute is 720 and the seed is 17.
- `progressQA.prepare` puts the player at 37.2097 m east and 42.0229 m south, at ground height 5.594 m, with yaw 0.88497, pitch 0.78 and camera distance 4.85 m. The target is at (36.0287, 6.28, 41.0564).
- The wide view puts a separate camera at (39, 11, 46), looking at (36.57, 6, 40.78) with a 55 degree vertical field.
- Wait for `walk.things.ready`, a loaded `Inter` font and the return of `prepare`. Time moves only through `progressQA.to`. Keys are real page key events, except where the check says otherwise.

1. **Milestone 1, normal view, a full hold.** Use Tatham setup and prepare `lock`. Before any key, expect the prompt "E Pick lock", an empty track, no fill and no bar. Record the left edge of the words. Press E down at 0. At 750 ms expect p = 0.75 / 3 = 0.25 and dash offset 37.70 ± 0.05. At 1,500 ms expect p = 0.5 and 25.13 ± 0.05. At 2,990 ms expect no commit. At 3,000 ms expect one `commit` and no fill on that same draw. Release at 3,100 ms and expect one `finish`. The words must stay within 0.5 pixels of their first position up to 2,990 ms. Save a picture at 1,500 ms.
2. **Milestone 1, wide view.** Repeat check 1 up to 1,500 ms and call `progressQA.wide()`. The picture must show the bench and the player with the prompt at the bottom centre. The ring's box must be 20 × 20 pixels, its right edge 16 ± 0.5 pixels inside the prompt's right edge, and its distance below the centre square at least 100 pixels. Measure with `getBoundingClientRect`. The rules give 413 + 13.5 − 292 = 134.5 pixels, because the 20 pixel cell is centred in a 47 pixel prompt.
3. **Milestone 1, edge case, letting go.** Prepare `lock`. Press at 0 and release at 2,990 ms. Expect one `cancel` with reason `short`, no commit and an empty ring on the next draw. Prepare again, press at 0, advance to 3,000 ms and then release. Expect one commit, because the threshold counts as held. Prepare `pour`, press at 0 and release at 2,500 ms. Expect p = min(1, 2.5 / 2) = 1 from 2,000 ms, no commit before the release and one commit at 2,500 ms.
4. **Milestone 1, edge case, the ring limit and doors.** Prepare `limit` with 0.349 and then 0.35 seconds. Expect no ring for the first and a track for the second. Prepare `door` and press for 100 ms. Expect one commit from the tap and no ring in any draw. In all three cases the prompt's text must equal the label with its key.
5. **Milestone 1, edge case, losing the target.** Prepare `lock` and press E at 0. At 1,000 ms call `arbitrationQA.obstacles('wall')`, which places the fixture's thin barrier between player and target, and advance to 1,010 ms. Expect one `cancel` with reason `ineligible` and no prompt or ring. Release E, call `obstacles('open')`, draw and press E again. Expect a new `begin` and p = 0.
6. **Milestone 2, normal view, fuel.** Prepare `fuel` and tap E at 0. Expect no prompt and a bar titled "Pumping fuel". At 10 s expect p = 10 / 30 = 0.333, a fill 216 × 0.333 = 72 ± 1 pixels long and "20 s". Pause the fixture at 10 s and advance to 15 s. Expect the same length, a `#d3dddc` fill and "Paused". Resume and advance to 25 s. Expect 10 + 10 = 20 seconds done, p = 0.667, a fill of 144 ± 1 pixels and "10 s". At 35 s expect 30 seconds done and no bar on that draw. At every step the bar must be 240 × 48 ± 1 pixels and must not overlap the centre square. Save a picture at 10 s.

    Then test the real motorcycle pump outside the fixture, on a fresh page in ordinary play. Its setup follows `tests/cycle-ride.mjs`, which opens the page with `?qa`. Call `walk.freeze()` to stop the frame loop, then `walk.go(203.266, -774.187, 1)`, which stands 0.53 m from the pump. Set `walk.cycles.leg = 2`, `resident.title = true`, `resident.inventory.keys = true` and `vehicles[1].at.set(203.719, -773.295)`, and call `walk.city.state.money.adjust(1000)`. Fuel starts at 1.2 L, so the 2,000 ml limit decides. Press F three times to set `nozzle` to 3. Call `walk.update(.08)` 25 times, which is 2.0 s, and draw. Expect 1,000 ml, p = 2 / 4 = 0.5, a fill 108 ± 1 pixels long and "2 s". Call it 25 more times. Expect `nozzle` 4, no bar, 2.00 L more fuel and 320 cents less money. The bar must not cover the cycle panel.
7. **Milestone 2, wide view, crafting.** Use the existing crafting fixture: wall clock 1797699600000, seed 12345, the LIB building on level 2 at 22.71 m west and 39.35 m south, yaw 1.54, pitch 0.14, minute and weather as its driver sets them. Prepare the `blank` route with draw 10, as `tools/things/crafting-system/check.mjs` does. The fixture exists only in the overlay build that `tools/things/crafting-system/probe.mjs` makes, so build that first. Press E for 100 ms. The times count from the start of the job. At 1,200 ms expect p = 1.2 / 2.4 = 0.5 and "2 s", because ceil(1.2) = 2. The job commits at 2,300 ms and the bar stays until the job ends. Take the wide picture from (−19.7, 9.2, 37.9) looking at (−24.45, 8.15, 38.69) with a 76 degree field. The bar must be at the bottom centre and the player at the bench. At 2,400 ms expect no bar. The crafting driver's own checks must still pass.
8. **Milestone 2, normal view, Renison.** Fix the wall clock at 2026-12-17T17:00:00Z, set minute 720 and Clear, and place the player as `tools/world/findings/fix-routines-service-build-integration-1/replay.mjs` does: building 1246717243, level 1, room point (−18.15, 13.43), room yaw minus 90 degrees, pitch 0.18. Set `walk.life.returns.item` to `renison-empty` and draw. The day is 17, inside the staffed range of 14 to 20. Call `walk.action()`, then `walk.update(1.5)` and draw. While the return plays, the game uses its own camera at the counter and shows stand-in people, so expect that view and not the player's. Expect the prompt with "Cancel", p = 1.5 / 3 = 0.5 and no bar. Call `walk.update(1.51)` and draw. The time is 3.01 s, so expect the prompt with "Finish", no ring and the item `renison-token`. Call `walk.update(1)` to pass the end at 4 s. Then place the player again, set the item back to `renison-empty` and start again. After 1.5 s press the real S key down and call `walk.update(.12)`. Expect no ring and the item still `renison-empty`. Release S.
9. **Milestone 2, edge case, kept work and two tasks.** Prepare `screw`. Click the canvas once and wait for pointer lock, because the first click with a free cursor only takes the pointer, then prepare again. Send mouse down at 0 and up at 400 ms. Expect the desktop bar to stay at 0.4 / 0.8 = 0.5 with a pale fill and "Paused". Press again at 1,000 ms and expect the fixture to commit at 1,400 ms, when 0.4 kept and 0.4 new seconds reach 0.8. Then prepare `fuel`, start it, advance to 5 s and attach `coffee`. Expect only the coffee bar. Coffee ends 8 s later, at 13 s. Expect the fuel bar to return at p = 13 / 30 = 0.433 with "17 s".
10. **Milestone 2, edge case, numbers and game time.** In the Node test, check every row of the time-left table, and check p at done −1, 0, total and total + 1. Expect 0, 0, 1 and 1. A total of 0 and a done value of NaN must each give no indicator and exactly one warning over 100 presentations. In the page, prepare `study` with minutes 720 to 780. At 735 expect p = 15 / 60 = 0.25 and "45 min". At 780 expect no bar.
11. **Milestone 3, normal view, press once.** Prepare `lock` with `once: true`. Press E at 0 and release at 100 ms. At 1,500 ms expect p = 0.5, the gold square and the description "Press again to stop". Save a picture. At 3,000 ms expect the events `begin`, `commit` and `finish` once each and no stored press. A new E press must then begin a new action, which proves the button is free. Repeat with E held from 0 to 3,100 ms and expect the same three events once each.
12. **Milestone 3, edge case, stopping.** Prepare `lock` with `once: true` for each case and tap E for 100 ms at 0. (a) Tap E again at 1,000 ms. Expect one `cancel` with reason `short`, no second `begin` and an empty track. (b) At 1,000 ms place the wall as in check 5. Expect `ineligible` and no stored press. Remove the wall, tap E and expect a new `begin`. (c) Dispatch a window `blur` at 1,000 ms and `focus` at 1,100 ms, then advance to 4,000 ms. Expect no commit. (d) Prepare `pour`, tap at 0 and again at 2,500 ms. Expect one commit at 2,500 ms.
13. **Milestone 3, wide view, taps that cannot be held.** Use a touch context of 480 × 320 with the setting off. Prepare `lock` and tap the target at the middle of the canvas, (240, 160). Expect a stored press and, 1,500 ms after it began, p = 0.5. Take the wide picture. Tap the target again and expect `short`. Prepare again and add 1.5 to the camera yaw. Project the target's point through the camera and tap that pixel. By calculation it is near (324, 184), about 87 pixels from the centre, which is more than the 320 / 4 = 80 pixels the centre view allows. The driver must confirm that it is over 80. Expect p = 0.5 again after 1,500 ms and no `ineligible`. This proves the new ray in `tick`. Then tap `#act` and expect `short`. Then focus `#act` and send Enter. Expect a stored press again. Call `walk.action()` in a fresh fixture and expect `short` at once with no stored press.
14. **Milestone 3, edge case, the saved setting.** Open the map, then the captions page, and press the new switch. Expect `aria-checked` to be true. Press the captions Reset button and expect the switch to stay on. Wait until `localStorage` holds `waterloo.thing.1.action-progress-indicators`, reload and expect it to be on. The interaction-arbitration driver clears storage in its init script on every load, so this driver must clear it only once and remember that in `sessionStorage`, as the crafting driver does. Then open a new page whose init script writes `{"version":1,"data":{"once":3}}` under that key before the game loads. Expect the switch to be off, one console warning and no page error. Turn it on and expect the stored text to be unchanged. On the first page, with the setting on, prepare `door` and tap E. Expect exactly one commit, as in check 4.
15. **Milestone 4, coverage.** Run `node tools/things/action-progress-indicators/audit.mjs`. Expect exit code 0, exactly one production policy (`door-handling/world.ts`, 0.30 s) unless a later item has added reviewed ones, readings for Renison, the motorcycle pump and crafting, and a printed list of three actions without an owner. Add a temporary offer of 0.50 s in a copied source tree and expect a non-zero exit that names its file.
16. **Milestone 4, normal views on every screen.** Run `lock`, `fuel` and `lock` with `once: true` at 960 × 540 with a mouse, and at 320 × 480 and 480 × 320 with touch. Use text scales 1 and 2 and both languages. That is 3 × 3 × 2 × 2 = 36 pictures. In each, the bar must be inside the safe area and may not overlap the centre square, the prompt, the stick, `#jump` or `#primary`. The prompt can already overlap some of these on small screens. Draw each case once with the ring's element removed, report the overlaps the prompt has then, and require that the ring adds no new one. The ring must stay 20 × 20 pixels, and at text scale 2 it may sit on a line of its own. A hidden bar is allowed only when a prompt is also visible. Repeat the three fixtures at 960 × 540 in forced colours and expect a visible track, fill and square.
17. **Milestone 4, wide view in a real room.** Repeat the first half of check 8. Then draw with a separate camera at room point (−21.4, 10.94), 1.9 m above the floor, looking at room point (−18.15, 13.43) at 1.1 m, with a 55 degree field. The picture must show the stand-in student and server at the counter, with the ring at 0.5 in the prompt. The player's own body is hidden during the return. The camera point lies on the aisle that the replay in check 8 walks, but the view from it has not been seen. If furniture blocks it, move only the camera along that aisle at z = 10.94, between x = −26.2 and −18.3, and record the new point in the driver.
18. **Milestone 4, performance.** On Ralph, use Tatham setup with `lock` held at 1,500 ms. `progressQA.measure()` times 110 batches of 1,000 presentations and ignores the first 10, as `arbitrationQA.measure` does. The value must change on every call. Batches are used because the browser's timer may resolve only 0.1 ms. Run it once with the indicator turned off and once with it on. The 95th percentile batch with it on, less the median batch with it off, must be at most 1,000 × 0.10 = 100 ms. Report both figures. Render the scene with and without the ring and expect equal `renderer.info.render.calls` and `triangles`. Watch the page with a `MutationObserver` for 100 draws with time stopped and expect 0 changes from this module.
19. **Milestone 4, edge case, stop and restart.** Prepare `lock` with `once: true`, attach a test reading and keep its disposer in a page variable. Tap E and at 1,000 ms call `walk.things.stop()`, which stops every module. `walk.progressQA` is then undefined, so read the page's elements directly. Expect no ring, no bar, no setting row and no page error. Await `walk.things.restart()`, wait for `walk.things.ready` and prepare again. Expect one ring and, with the captions page open, one setting row. Call the kept disposer and expect no change. Complete one hold and expect one commit.

Existing checks that must also pass are `tests/interaction-arbitration.test.mjs`, `tests/ui-framework.test.mjs`, `tests/subtitles-and-captions.test.mjs`, `tests/crafting-system.test.mjs`, `tests/localized-text-system.test.mjs`, and the drivers for interaction arbitration, door handling and the interface framework.

## Out of scope

- The actions themselves, with their durations, costs, animations and results. These belong to `lock-picking`, `job-locksmith`, `fuel-and-refuelling`, `eat-and-drink`, `study-and-desk-work-actions`, `wait-and-sleep-interface`, `work-task-kit` and `crafting-system`.
- Which action the button performs, and whether it is allowed. This belongs to `interaction-arbitration`.
- Toggles for sprint, crouch and aim, and changes to key bindings. These belong to `control-and-comfort-options`.
- The settings page. This belongs to `settings-menu`.
- Loading bars, which belong to `loading-screens`.
- Sounds for starting, stopping and finishing. These belong to `interface-sound-set`.
- Health, stamina, ammunition and money. These belong to `hud-core-readouts` and their owners.
- Timing games in which the player must stop a marker in a zone. An item that wants one must specify it.
