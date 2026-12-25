# Radio station selector

## Summary

Hold Q while driving and a ring of station logos opens around the view, with the world at half speed. Point at a logo to read its frequency, name, present song and host, then let go to tune to it. The full stop and comma keys step to the next and previous station without opening anything, and on a touch screen a swipe up or down on the radio button does the same. On small screens the ring becomes a sliding strip of logos. The same selector works on radios in homes and shops where the player has the right to tune, and on the phone's radio page. All 21 stations and Off have original marks drawn for this game.

## References

Read on 23 and 24 December 2026. **No footage was played or timed for this spec**, because the writing computer cannot play video. The guide asks for counted frames for a feel item. None exist here, so every timing below is marked chosen or comes from a named spec, and the last part of Acceptance checks says what a person must compare.

- [Radio Stations in GTA V, GTA Wiki](https://gta.wiki/w/Radio_Stations_in_GTA_V), undated. The wheel jumps to any station or turns the radio off. The game goes into slow motion while the player chooses. The PlayStation touch pad changes station with a swipe up or down. Take all three.
- [GTA 5 radio wheel controls, DJ Cara](https://www.djcara.com/blog/gta-5-radio-wheel-controls-favorites-and-self-radio/), 3 November 2026. Q is held on a PC, or left on the D-pad. The mouse or right stick points and **release selects**. Full stop is next, comma is previous and a tap on the D-pad is next. A swipe down is previous. Take the sequence exactly.
- [GTA V controls, StrategyWiki](https://strategywiki.org/wiki/Grand_Theft_Auto_V/Controls), read only as a search summary. It agrees on Q, full stop and comma.
- [Keymap's GTA V page](https://keymap.io/controls/gta-v/), updated 21 December 2026, quoted through the [driving spec](driving-controls-and-camera.md).
- [A third-party radio selector for FiveM](https://github.com/Geckomacabre/gta-vi-radio-fivem), undated. It shows a sliding row of logos with title and artist, and falls back to the genre when no song is known. Take the idea of a row for small screens and the fallback. Copy no code or art.
- [A short GTA V driving clip on Tenor](https://tenor.com/view/gta-v-grand-theft-auto-5-radio-radio-station-non-stop-pop-fm-gif-8658042640738099666), uploaded 21 August 2024, 2.7 s long. Its description and still show station and song text over the drive. No timing was taken from it.
- [Held-item wheel](held-item-wheel.md) fixes the half speed, its easing, its 6 s limit, the 200 ms hold and the shared code. This item uses the same values so that the two wheels feel like one control.
- [Radio broadcast system](radio-broadcast-system.md) fixes the stations, the tuning sound, the rights and what is playing. [UI framework](ui-framework.md) fixes the fonts, colours and touch size.

No source gave a number for GTA V's slow motion.

## Player experience

I am doing 50 along King Street and this song is not it. I hold Q. The road drops to half speed and a ring of logos opens around it, so I can still see the car ahead through the middle. I push the mouse left and a little up. A gold tile moves with it, and the line at the top changes from "91.5 FM Kite" to "103.5 FM Blue Booth", with the song that is playing there right now. I let go. There is a crackle, the traffic comes back up to speed, and I am in the middle of a trumpet solo. My foot never left the gas.

**A good version** opens under one finger, keeps the road visible, always has Off at the top, shows what is on before I commit and never moves the camera while I point. Every logo can be told apart at a glance. Nothing changes until I let go.

**A bad version** covers the road with a dark disc, changes station on every logo I brush past, cuts the throttle, leaves the world in slow motion after a crash or a menu, makes the song jump by a second or two each time I look, or shows "Unknown artist".

## Behaviour and numbers

### Which radio is controlled

One rule picks the target when a control is pressed. The target cannot change until the selector closes.

1. The vehicle the player is driving, when its receiver exists and has power.
2. A fixed radio that is the current interact offer. That already means the player has the right to tune it, is within 1.6 m along the floor, and has it in view with a clear path, by the radio item's rule.
3. The player's own phone or earbuds receiver, when its state is `tuning`, `playing` or `missing`.
4. None. The control does nothing, makes no sound and is not remembered.

The radio service's `state(id)` needs a receiver ID, and no call lists receivers or names the player's. The new `controls(owner)` hook under Uses must therefore return the IDs for rules 1 and 3. Rule 2 takes the ID from the provider's own offer.

| Control | Driving | At a fixed radio | Phone radio on, walking |
|---|---|---|---|
| Hold Q | Opens the ring | Q stays with the held-item wheel | Q stays with the held-item wheel |
| Tap Q | Next station | – | – |
| Hold E | E still gets out | Opens the ring | – |
| Tap E | E still gets out | Next station | – |
| Full stop, comma | Next, previous | Next, previous | Next, previous |
| Swipe on the radio button | Next, previous | Next, previous | Next, previous |
| Tap on the radio button | Opens the strip | Opens the strip | Opens the strip |

Tap Q as "next" is chosen to match the tap on foot, which takes the next item, and the D-pad tap in GTA V. Passengers, cyclists and bus drivers on duty have no vehicle target. No code reads Q today. [Bicycle riding](bicycle-riding.md) plans it as the front brake, so this item leaves Q alone on a bicycle.

### Timeline of one hold

This is the hold of Q. Times are real milliseconds from the press, taken from event timestamps. Hold E at a fixed radio follows the resolver's clock instead, as described below. The 200 ms, 120 ms and 180 ms values come from the held-item wheel.

| Moment | What happens |
|---|---|
| 0, press | Record the target, its station and the dial. Draw nothing. |
| Release before 200 with no other input | A tap. Step to the next station. |
| 200, still held | Open. Highlight the present station. Start the slowdown. |
| Scroll, full stop or comma before 200 | Open at once, move the highlight and cancel the tap. |
| Open to open + 120 | Ring fades in and the world eases to half speed. Input counts from the first frame. |
| Release while open | Close, remove the ring within one frame, and call `tune` once with the highlighted station. |
| Release + 180 | World at full speed. |
| Release + 250 | New station plays, if it has loaded. |
| Escape while open | Close without a change. The later release does nothing. |

An event stamped exactly 200 ms counts as held. The choice becomes final at release. Before that nothing outside this item can observe it. The old station keeps playing while the player points. This is chosen because each trial would otherwise add 250 ms of static, and because the panel already shows what is on.

After release the radio item owns the sound: the old station fades in 20 ms, static plays at 0.15, and the new one plays from 250 ms if its first chunk is ready. The slowdown is over at 180 ms, so the new station always starts at full world speed. Releasing on the present station changes nothing and makes no static.

**Fixed radio.** Replace the radio item's instant E offer with the resolver's own hold policy, `{duration: 0.2, on: 'crossing', tap: true}`. This moves the step from the press to the release, which is needed because one key now has two meanings. The provider is registered with the resolver's `register` and works like this:

- `begin` returns true. `hold` with `crossed` true opens the ring.
- `release` with `tap` true steps, then reports `commit`. With `tap` false it tunes, then reports `commit`. The resolver adds `finish`.
- Escape reports `cancel` on the handle. A press that is never reported stays active and blocks every later interact.
- The resolver's `cancel` callback closes the ring without a change. It fires when the radio stops being the winning offer, so turning away or a nearer offer ends the choice as well as distance does.

The resolver counts player time, `p.elapsed`, once per world update. At 60 updates a second the crossing falls on the 12th or 13th. It does not advance while the world is frozen. Scroll and the step keys before the crossing do not open the ring here. Scroll still zooms and the step keys still step.

### Stepping

- Full stop calls `step(id, 1, 'player')` and comma calls `step(id, -1, 'player')`, on key down. Repeats, Control, Alt, Meta, text composition and focused text fields are ignored. A press while a menu, the phone or a lift panel is open is ignored and not saved. The live UI filter already stops those keys before any later listener.
- While the selector is open these keys move the highlight instead, one position each, and wrap.
- The scroll wheel moves the highlight one position for each 80 CSS px, by the shared rule: 79 px gives none with 79 left over, 100 gives one with 20 left and 160 gives two with 0 left. Positive goes forward. A line of scroll counts as 16 px. With the selector closed the scroll wheel keeps its camera use.

### Order and pointing

Position 0 is Off, at the top. The stations follow clockwise in the radio item's dial order: 570 AM first, then FM from 88.3 to 107.5. A full dial has 22 positions of 360 / 22 = 16.36° each. Only stations that `stations()` reports as ready appear, and the ring closes up around them.

For a direction (x right, y down) and n positions:

`angle = atan2(x, −y)` in degrees, brought into 0 to 360, and `position = floor((angle + 180/n + 1e-9) / (360/n)) mod n`

The 1e-9 makes a direction exactly on an edge go clockwise on every machine. Results from a Node run of this formula:

| n | Angle → position |
|---:|---|
| 22 | 0 → 0, 8.1 → 0, 8.2 → 1, 45 → 3, 90 → 6, 180 → 11, 270 → 17, 351.8 → 21, 351.9 → 0 |
| 4 | 44.9 → 0, 45 → 1, 90 → 1, 180 → 2, 270 → 3, 315 → 0 |
| 2 | 89.9 → 0, 90 → 1, 180 → 1, 269.9 → 1, 270 → 0 |
| 1 | every angle → 0 |

The edges of a 22-position ring fall at 8.18° + k × 16.36°, so 90° and 270° are edges. To stop flicker, keep the present highlight until the direction is more than 3° past its edge. From Off with n = 22 the highlight therefore leaves above 8.18 + 3 = 11.18°. With n = 1 there is no edge and the highlight never changes.

Mouse movement adds to a vector that starts at 0,0 when the ring opens and is limited to 100 CSS px. Below 24 px it points nowhere and the highlight stays. At 100 px one position is 100 × 2π / 22 = 28.6 px of travel, which a hand can hold steady. After a step by key or scroll the vector returns to 0,0. The last input wins. **The highlighted station is always the one you get.**

### What the player keeps

Steering, throttle, brake, handbrake, walking, running and jumping all work as before, by key and by touch. Only these belong to the selector while it is open:

- Mouse movement does not turn the camera. The camera's own following continues.
- Scroll does not zoom or change the view.
- New presses of primary and interact are swallowed, and a button still held at the close needs a fresh press. E therefore cannot throw the player out of the car while they choose. The release of the E press that opened the ring still reaches the resolver.
- On touch, a finger on the open scene still turns the camera.

### Slow time

Use the held-item wheel's world speed with the same request: `{to: 0.5, easeIn: 0.12, easeOut: 0.18, limit: 6}`. At 50 km/h, or 13.89 m/s, the car covers 6.94 m in each real second. Both wheels share one constant, `CHOOSING_SPEED`, so tuning one tunes both. The easing is smoothstep, integrated exactly over each frame.

| Part | Real time | World time |
|---|---:|---:|
| Ease in | 0.12 s | 0.12 × 0.75 = 0.090 s |
| Open for T, at least 0.12 s | T | 0.090 + 0.5 × (T − 0.12) |
| Ease out from half speed | 0.18 s | 0.18 × 0.75 = 0.135 s |

For T = 1.0 s the world moves 0.090 + 0.440 + 0.135 = 0.665 s in 1.18 s. After 6 s the world returns to full speed and the ring stays usable.

| Selector | Slow time | Reason |
|---|---|---|
| Ring or strip while driving | Yes | The wishlist asks for it, and the player cannot watch the road |
| Ring or strip at a fixed radio, or for the phone while walking | Yes | It is the same control and must feel the same |
| Station page inside the phone | No | The phone already takes the controls and may stay open for minutes |
| Keys, swipes and taps | No | Nothing is being read |

The comfort row "Slow time while choosing" turns it off for both wheels.

### Keeping the song smooth

Music plays at normal speed and pitch during the slowdown. The game clock does not. `frame` in `src/main.ts` passes its step to `update`, which passes it to `begin` in `src/things/game-clock/live.ts`, which calls the clock's `step`. So half speed slows the clock too. The held-item wheel's text says `waterloo.tick()` keeps the clock in real time. It does not: once the clock is installed, `tick` only redraws the clock's own instant. Leave the clock slowed, because the traffic signals follow it and must stay in step with the cars.

The radio then runs ahead of the clock by the real time minus the world time. For T = 1.0 s that is 1.18 − 0.665 = 0.515 s. For the 6 s limit it is 6.18 − (0.090 + 2.940 + 0.135) = 3.015 s. The radio item moves every stream at once when its error passes 2 s, which would make the song jump because the player looked at the ring. Add this rule to its `clock.ts`:

1. The world speed owner counts `behind`, the total of the step given to `advance` minus the step it returned. The frame limit of 0.084 s is applied first, so a slow computer adds nothing here and stays under the radio item's ordinary correction.
2. While the radio item treats the clock as held, for a time chosen in the settings or a bus shift, `behind` adds no lead, because the broadcast then follows audio time. Otherwise the radio item takes the increase in `behind` as a **lead** that it caused on purpose. It subtracts the lead before it compares its error with 0.25 s and 2 s. A lead never moves a stream by itself.
3. When a new station starts for the player, 250 ms or more after the release, set the lead to 0 for every station. Static covers it.
4. Otherwise pay it back at each station's next item boundary as silence, at most 2 s at a time. A lead of 3.015 s takes two boundaries, 2 s and then 1.015 s. A lead of 0.25 s or less is left alone.
5. A pause, a time skip or a station with no sounding receiver sets the lead to 0 for that station.
6. If the lead passes 30 s, which takes at least ten full 6 s openings with no station change (30 / 3.015 = 9.95), move the streams with the ordinary 20 ms fades. The 30 s is chosen to keep the news within a minute of the hour.

Each station keeps its own lead, so two radios on one station still play the same moment.

### What the panel says

The panel has three lines. It describes the highlighted station, not the one playing.

| Line | Content |
|---|---|
| 1 | Frequency, band and name, such as "91.5 FM · Kite" |
| 2 | What is on now |
| 3 | "with" and the host, or the format when nobody hosts this hour |

Line 2 comes from `now(station)`, read when the highlight changes and once each real second while open:

| Item kind | Line 2 |
|---|---|
| `track` | Title and artist, "Title · Artist". With no artist, the title alone |
| `news` | News |
| `report` | Traffic and weather |
| `ad`, `promo` | Commercial break |
| `link`, `speech`, `live` | The item's title, or "On air" with no title |
| `identifier`, `sweeper`, `bed`, `silence` | The next item's title with "Next:", or line 3's format if the next item is not a track |
| `alert` | Emergency alert |
| `now` returns nothing | Off air |

Position 0 reads "Radio off" with lines 2 and 3 empty. A track with no title shows the format. Never print "Unknown". If the target is `missing` and the highlight is on its present station, line 2 is "No signal", or the phone network's reason in the game's present words, such as "data exhausted" from the message `phone.signal.limit`.

**Card.** After any change the same panel appears alone, with no ring, for 3,200 ms, which is the HUD's time for a changed value. It appears at the press, so the station's name is up before its sound. A new change restarts the time. A refusal shows its reason on line 2 for the same time. The card slows nothing and takes no input.

### Hosts and marks

The radio service has no host field. This item adds one hook, `face(owner, station, value)`, where a station item gives its mark, its two colours, its format text and its host hours. A host row is `{name, days, from, to}`, with days 0 to 6 from Sunday and minutes 0 to 1,440 in Toronto local time. `from` is inside the row and `to` is outside it. A show past midnight is two rows. If two rows overlap, the one with the later `from` wins, then the first listed. While a `live` programme is on, its title replaces the host. Until a station item calls `face`, use this item's mark, colours and format text and show no host.

### Touch

The radio button is 44 × 44 px and shows the present station's mark. It exists only while there is a target. One finger owns it from down to up.

| Gesture on the button | Result |
|---|---|
| Vertical travel of 24 px or more, larger than the sideways travel, released within 600 ms | One step at release. Up is next, down is previous |
| Travel under 11 px, released within 414 ms | Opens the strip, or closes it without a change |
| Anything else, or a cancelled finger | Nothing |

The 11 px and 414 ms are the present tap limits in `src/input.ts`. The 24 px is the dead zone above and 600 ms is chosen to separate a flick from a resting thumb. One gesture is one step whatever its length, because GTA's pad does one per swipe. A swipe never turns the camera, because the finger began on a button.

The strip opens on a tap and stays open. Dragging along it moves one position for each 52 px, and it wraps. Tapping a logo tunes to it and closes the strip. Tapping the radio button again, or a tap on the scene, closes it without a change. It closes by itself after 20 s without input, which is the held-item wheel's press-once limit. The strip uses the slowdown with its 6 s limit.

### Phone page

The page shows the same panel, a Previous and a Next button, and the strip, with tap to tune. It reads and writes the phone's own receiver, so walking away from the page and using full stop acts on the same radio. Leaving the page does not stop the radio. Turning the phone radio on from Off asks the network for data first. If that is refused, the page stays on Off with the reason.

### Sounds

Use [interface sounds](interface-sound-set.md) when installed: `hover` for a new highlight by mouse, key or pad, `back` for a cancel and `error` for a refusal. Play no `select`, because the static already answers. Without that service the selector is silent.

## States and edge cases

States are `idle`, `pressed`, `open`, `latched` and `closing`. Only `open` and `latched` draw the selector or slow time.

- **Station list changes while open.** Keep the highlight by station ID. If that station has gone, highlight the station that is playing. The ring redraws in one frame. The mouse vector returns to 0,0 so that the new layout cannot change the choice.
- **Nothing is ready.** The ring has Off alone, centred at the top. Tap, full stop and comma do nothing.
- **Tune is refused.** Keep the old station and show the reason on the card.
- **Station fails to load.** The radio item keeps static, then silence, and enters `missing` at 15 s. The card returns with "No signal" for 3,200 ms. The player can choose another station at any time.
- **Fast presses.** Each press cancels the last. A press serial guards the card, so a late event for an earlier press changes nothing.
- **Right is lost, or the receiver goes.** Getting out, being dragged out, a dead engine, a closed shop, walking past 1.6 m or losing sight of a fixed radio closes the selector without a change and eases the world back over 180 ms.
- **Crash, knockdown, arrest.** A crash alone changes nothing. If the player loses control of the vehicle, the rule above applies.
- **Map, phone, lift, travel, photo mode or a menu opens.** Cancel at once and set the speed to 1 with no ease, because world frames stop. Escape closes only the selector. A second Escape opens the map.
- **Blur, hidden page, lost pointer lock, lost capture.** Cancel, set speed to 1 and require a new press. `Controls.clear()` covers blur and a hidden page. Losing pointer lock does not call it today, so this item listens for `pointerlockchange` itself and cancels only if the mouse was locked at the press. A browser may take the first Escape to free the mouse, and this is how it is seen.
- **Both wheels.** They cannot both be open. The held-item wheel refuses a press while driving, and at a fixed radio the first one open blocks the other.
- **Two devices.** The device that pressed owns the release.
- **Slow frame.** For Q, timestamps decide. A press at 0 and a release stamped 150 in one 300 ms frame is a tap. For E at a fixed radio the resolver's player time decides, and a frame adds at most 0.084 s, so on a slow computer the ring opens later than 200 ms.
- **HUD changes while open.** `suppress` drops the readouts' change rows and their deadlines, and they do not come back at the close. A change made while the ring is open shows only in the ordinary readouts. This is accepted.
- **Walls, doors, glass and floors** matter only to a fixed radio, through its interact offer. The selector is a screen drawing and touches no body.
- **Phone call.** The mixer lowers the radio during a call. The selector still works.
- **Broadcast changes.** A song that ends while open updates line 2 within 1 s.
- **Reload, fast travel, going home.** Start in `idle` at speed 1. Save nothing here. The radio item saves each vehicle's and set's station.
- **Time, weather and season** change only the words from `now`. The panel reads over snow and night alike.
- **Setup fails.** There is no fallback for one feature. `createHost` in `src/things/feature-modules/index.ts` stops every feature when any `setup` throws, and `src/main.ts` then shows the retry screen in place of the game. So `setup` must not throw for anything optional, such as a missing face or symbol. Register every listener, hook and node with `ctx.onCleanup` as it is made, so that the stop leaves nothing behind.
- **An update fails later.** The host releases this item and anything that requires it, and the rest keeps running. The cleanup sets the speed to 1 and gives the two keys and the plain E offer back to the radio item. Only one of the two owns them at a time.
- **Stop and restart.** Stop cancels, sets the speed to 1 in the same call and removes everything. A second stop does nothing. A key still held at a restart is ignored until released.
- **Error while drawing.** Cancel, log once and keep the step keys working without a panel.

## Interfaces

Code goes in `src/things/radio-station-wheel/`: `choose.ts` for state, pointing and text with no browser calls, `marks.ts` for the drawings, `view.ts` for ring, strip and card, `thing.ts` for setup, and `style.css`. Checks go in `tools/things/radio-station-wheel/` and `tests/radio-station-wheel.test.mjs`. No file is needed in `public/assets/`.

### Provides

```ts
type Host = {name: string, days: readonly number[], from: number, to: number}
type Face = {mark: string, tile: string, ink: string, format: string, hosts?: readonly Host[]}
interface RadioWheel {
  face(owner: string, station: string, value: Face): () => void
  target(): {receiver: string, station: string | 'off'} | undefined
  command(name: 'press'|'release'|'next'|'previous'|'cancel', device: string, at: number): 'consumed'|'unhandled'
  point(x: number, y: number, device: string): void
  mount(node: HTMLElement, receiver: string): () => void
  describe(station: string, at?: number): {title: string, now: string, host: string}
  read(): {state: string, receiver?: string, highlight?: string, positions: number, speed: number}
  subscribe(fn: (e: {type: 'open'|'highlight'|'confirm'|'refuse'|'cancel'|'close', reason?: string}) => void): () => void
}
```

`mark` is an SVG path on a 32 × 32 grid of at most 1,200 characters. `face` rejects a longer path, a colour pair under 4.5:1 or a bad host row, and keeps the previous face. No wishlist item lists this one as a dependency. The likely users are the station items (`face`), `gamepad-support` (`command` and `point`, with D-pad left as the hold), `phone-music-and-podcasts` (`mount`), `home-electronics` and shop interiors (they only register receivers) and `vehicle-interior-perspective` (`describe`, for a dash display).

### Uses

| Owner | Call | If it is missing |
|---|---|---|
| `radio-broadcast-system` | `stations`, `now`, `state`, `tune`, `step`, `subscribe`, and two new hooks: `controls(owner)` and the lead rule. `controls` hands over the two keys and the E offer and returns `{vehicle(): string \| undefined, phone(): string \| undefined, release(): void}`, where the first two give the player's receiver IDs | Spec only today, with no folder in `src/things`. Required, so nothing here can start before it. Its builder or this one adds both hooks |
| `ui-framework` | `register` with kind `wheel`, slot `wheel`, capture `controls` and its own `container`, `present`, `dismiss`, `reserve`, `tokens` | Built. Required |
| `localized-text-system` | All strings, in en-CA and fr-CA | Built. Required |
| `interaction-arbitration` | Provider with the hold policy above | Built. Required |
| `hud-core-readouts` | `suppress('radio-station-wheel', 'wheel')` while open | Built. Required |
| `player-activity-state` | `read` and change events | Built. Required |
| `held-item-wheel` | World speed, the `pointing` hook and the sector function | Spec only. Build the shared parts here, as below |
| `control-and-comfort-options` | `define` the action "Radio" in the vehicle context with default Q, and "Next station" and "Previous station" | Spec only. Use fixed keys |
| `touch-hud-layout` | A 44 × 44 px reserved button | Spec only. Use the boxes in Art direction |
| `phone-shell` | `registerApp` with a "Radio" page that calls `mount` | Spec only. The phone radio is controlled by the keys and the radio button |
| `interface-sound-set` | `play(cue)` | Spec only. Silent |

Each spec-only service joins the `requires` list in the change that installs it, because a missing ID stops startup. Do not use a `blocking` capture. It sets `controls.blocked` and would drop the throttle.

The ring's radial layout, pointing and release live here, because the live `ui-framework` draws a `wheel` as a plain list at the top right. With a `container` it skips its own placement but still makes six nodes of its own: a section, title, close button, paragraph, list and output. Give it no items, hide those six from sight, and draw the ring, strip and card beside them in the same container. Each `present` needs a new revision and a title, and runs the whole HUD layout. Call it at open and close only, never for a highlight, and set the panel text directly.

The radio button is a page button marked `data-ui-body`, so the existing styles hide it under a menu, map or lift panel. Its box is passed to `reserve` with the slot `driving`.

### Changes to shared code

1. **`src/world-rate.ts`.** Create it exactly as [the held-item wheel](held-item-wheel.md) specifies if it does not exist, or use it if it does. Add `behind(): number`, the total since start of seconds given to `advance` minus seconds returned. `reset` keeps the total. With several requests the lowest speed applies.
2. **`src/main.ts`, `frame`.** Make that spec's `advanceFrame` change if it is not there. `walk.step` and `walk.advance` stay unscaled. Add a `radioWheelQA` getter to the `walk` object beside `mixQA`. That spec resets the speed on every skipped frame, and a page under `walk.freeze()` skips every frame, so a frozen page can never show the slowdown. Add a test hold for a `?qa` page: while it is on, the page's own loop returns before `advanceFrame` and before the reset, and only the check calls `advanceFrame`.
3. **`src/input.ts`, `Controls`.** Use the one `pointing` hook, which receives mouse movement in place of `relative` and scroll in place of `cam.zoom`. Test Q, full stop, comma and Escape before the map toggle, and drop new E and primary presses while the selector is open. Pass on the release of the E press that opened it. `clear()` cancels the selector. `onClear` holds one function and `player-activity-state` already uses it, so add a separate hook and do not replace that one.
4. **Sector function.** If `held-item-wheel/select.ts` exists, give its function a position count with default 8 and import it. If not, put it in `choose.ts` with the count, and that item imports it from here. There must be one copy.
5. **`radio-broadcast-system`.** Its `keydown` listener stays as the fallback and is off while `controls` is held. Its check 4 and check 5 for the two keys must still pass. Its E check at 1.6 m now expects the step on release.
6. **`src/main.css`.** While the body has the class `radio-wheel`, set `visibility: hidden` on the crosshair, `#act`, `#primary` and `#routeHint`, whose inputs are off. With a coarse pointer also hide `#map`, the radar, because the portrait strip lies over it.

Nothing is deleted. Today no code acts on Q, full stop or comma. `Controls` only adds them to its set of held keys. Existing replays in `tests/` use `walk.step` or scroll without Q and must pass without edits, as must the live checks of the built services in the table.

## Coverage

- One selector for one player. It places nothing in the world.
- **Vehicles:** every car the player can drive. The playable area today is a circle of 1,300 m round (−21.24, 30.51) with a few extensions, by `src/geo.ts`. Kitchener streets are outside it, and join this coverage when the map does. The four live car bodies all have a radio by the radio item's rule. Later vehicles follow `vehicle-catalogue`.
- **Fixed radios:** every receiver of class `kitchen`, `shop`, `worksite` or `portable` whose `canTune('player')` is true. None exists today. The radio item plans two, in shops that do exist: City Style and Andrew Nuri Hair Studio. No code records who owns a home or shop, so in the shipped game none qualifies until `property-access-and-keys` supplies that right. The checks use `radioQA.right`.
- **Phone:** the player's one phone, and earbuds.
- **Stations:** 21 and Off, which makes 22 marks, each used once. How many appear depends on which catalogues are ready.
- **Input:** mouse, keyboard, scroll, finger and pen, in English and French, at text scale 1 to 2. Pads arrive through `gamepad-support`.

## Art direction

**Approved reference.** Compare beside the running HUD at pose Q and the symbols in `src/things/map-icon-set/catalogue.ts`. The ring must look like part of that interface. GTA V is the reference for behaviour only. Copy no logo, name, layout or text from it or from a real station.

**Ring.** A dark band, #172222 at 94% opacity, with an empty centre so that the road shows through. Let H be the canvas height. The outer radius is `R = min(160, floor((H − 220) / 2))`, where 220 is 64 above, 84 for the panel, 8 between and 64 below. The band is 48 px deep and the logos sit on radius R − 24.

At 960 × 540, R = min(160, 160) = 160. The panel is 360 × 84 at (300, 64), so it ends at 148. The ring is centred at (480, 316) and runs from 156 to 476. The clear centre has a radius of 112 px and contains the middle of the screen, which is 46 px above the ring's centre. Neighbouring logos are 2 × 136 × sin(180° / 22) = 38.7 px apart. Logos are 30 px, so the gap is 8.7 px. The highlighted logo grows to 40 px and still clears its neighbours, since (40 + 30) / 2 = 35.

For 30 px logos 4 px apart the logo radius must be at least 34 / (2 × sin 8.18°) = 119.5, so R must be at least 144. That needs H of at least 508. **On a shorter canvas, one narrower than 360 px, or any touch device, use the strip.** Logos keep their size when fewer stations are ready.

**Strip.** One row of 44 px tiles with 8 px gaps, the highlight in the middle, above the panel. The box has 8 px padding and is 8 + 44 + 8 + 84 = 144 px high. The number shown is the largest odd number not above (W − 8) / 52, where W is the box width, and at most 9.

| Canvas | Radio button | Strip box | Tiles | Clearance |
|---|---|---|---|---|
| 320 × 480 | (264, 64) | x 12 to 308, y 116 to 260 | (296 − 8) / 52 = 5.5, so 5 | Interact starts at 271 in the driving spec, 11 px below. In today's CSS the stick starts at 322 and the exit prompt ends at 370. The radar, x 12 to 112 and y 104 to 204, is hidden |
| 480 × 320 | (424, 64) | x 114 to 288, y 64 to 208 | (174 − 8) / 52 = 3.2, so 3 | Today's stick ends at 106, 8 px away, or at 102 in the driving spec. Its handbrake starts at 296, also 8 px |

Today's CSS boxes were worked out from `src/main.css` with no safe-area insets. The driving and touch specs that move them have no code yet, so measure both layouts on a running page.

The strip may cover the middle of the screen while it is open, because primary and interact are off. The rest of the time that square stays clear.

**Highlight.** A 3 px gold #ffcf36 border on the logo's tile, the larger size, and on the ring a 4 px gold tooth on the inner edge, so colour is not the only sign. The station now playing has a small white dot under its tile. In forced colours use Canvas, CanvasText and Highlight.

**Text.** White on the panel colour. Line 1 is 700 20/25 and lines 2 and 3 are 14/19. 25 + 19 + 19 = 63 px plus two 2 px gaps and 8 px padding at top and bottom is 83 px, which fits 84. Each line is one row with an ellipsis, and the accessible text is always whole. At text scale 2 the panel shows lines 1 and 2 only, and is 50 + 38 + 16 = 104 px high. The ring needs 20 px more height then, so R at 540 is min(160, 150) = 150, still above 144, with its centre at (480, 326). Keep names in their own script and direction, including Arabic and Chinese titles.

**Marks.** Each is one flat shape on a rounded square tile with a 6 px corner at 32 px, readable at 30 px with no words. All are original and chosen. A station item may replace its own with `face`.

| Station | Mark | Tile | Ink |
|---|---|---|---|
| Off | Circle with a stroke through its top | #172222 | #ffffff |
| 570 Grand Valley Talk | Two speech bubbles making a valley | #1f3b57 | #ffffff |
| 88.3 Basement Radio | Stairs going down to a lit door | #3a2a4d | #f6d860 |
| 89.1 Commonwire | Three wires joined at one knot | #7a1f2b | #ffffff |
| 89.9 Radio Rivière | One wave folding into an R | #14406b | #ffffff |
| 90.7 Long Gallery | Row of arches getting smaller | #efe6d2 | #3b2a1a |
| 91.5 Kite | Diamond with a bent tail | #ffd23f | #1c2928 |
| 92.3 Night Bus | Bus front with a crescent for a windscreen | #101820 | #ffb000 |
| 93.7 Lantern | Lantern with a plain flame | #5b2c12 | #ffe2a0 |
| 94.5 Undertow | Spiral made of four bars | #0b3c49 | #7df9e9 |
| 95.5 Saffron Line | Three stamens crossing a rail | #f59a23 | #2a1505 |
| 96.7 Easy Porch | Porch swing | #dcebd7 | #24452e |
| 97.5 Plum Rain | Five-petal blossom over three drops | #6b1e4b | #ffd9e8 |
| 98.5 Front Steps | Three steps with two people sitting | #e4572e | #1c0d08 |
| 99.5 Neon | Bent tube forming an open star | #1a1038 | #ff8ad8 |
| 100.3 Cedar Night | Cedar beneath a single star | #123524 | #f3e9c6 |
| 101.1 Patio Sol | Half sun above a parasol | #ffcad4 | #7a1530 |
| 102.7 Loading Dock | Roller door half open | #d7dbe0 | #1d2a38 |
| 103.5 Blue Booth | Trumpet bell in profile | #12306e | #ffffff |
| 105.3 Rewind Street | Cassette reel with a road for tape | #f2f0e6 | #9a2617 |
| 106.7 Gravel Road | Road bending between fence posts | #6a4a2f | #ffffff |
| 107.5 Low Gear | Cog with one broken tooth | #2b2b2b | #ff9a76 |

A unit test computes every contrast ratio and requires 4.5:1. Worked out in Node, the 22 pairs above run from 5.13 for Front Steps to 16.30 for Off, so all pass. The Lantern mark must not use a cross, and Cedar Night must not copy a flag.

**Motion.** Fade in over 120 ms with a scale from 0.96 to 1. Remove in one frame on release. The strip slides one tile in 120 ms. Reduced motion removes the fade, scale and slide but not the slowdown. No blur, spin or colour grade.

**Budget.** It is page elements and SVG paths: 0 triangles, 0 draw calls and 0 MB of WebGL texture, so no compressed texture format and no distance version apply. Only one selector can be visible, so the worst case is 1 × 0 = 0 of each. The ring uses 22 × 3 = 66 nodes for positions, 8 for the panel, 4 for the band and tooth and 6 made by `ui-framework`, 84 in all, with a chosen limit of 90. Path text is at most 22 × 1,200 = 26,400 characters. A highlight change may take 1 ms of script at the 95th percentile, which is chosen and not measured. Opening also runs one HUD layout, whose cost nobody has measured, so the builder must time it before setting a limit. Closed, it uses no timer and no animation frame, apart from one 3,200 ms timer for the card.

**Accessibility.** The ring is a listbox named "Radio stations". Announce lines 1 and 2 of a highlight politely, at most once every 250 ms. It never takes keyboard focus from the scene. The page in the phone uses ordinary buttons.

## Milestones

```json
[
  {
    "title": "Ring, panel and keys in the player's car",
    "goal": "Hold Q in a car to open the ring, point or scroll to a station, read its frequency, song and format, and release to tune, with tap, step keys, card, cancel and refusals working at full world speed."
  },
  {
    "title": "Slow time without a jump in the song",
    "goal": "Slow the world through the shared speed owner while the selector is open, return to full speed on every interruption, and carry the radio's lead so that opening the ring never moves the music."
  },
  {
    "title": "Swipes and the strip on touch screens",
    "goal": "Add the radio button with swipe and tap, the sliding strip for touch and small canvases, and layouts that keep the driving and walking controls clear."
  },
  {
    "title": "Home, shop and phone radios",
    "goal": "Use the same selector on fixed radios through tap and hold E, on the phone receiver by key and button, and as a mountable phone page, with rights and data refusals shown."
  },
  {
    "title": "All station marks, hosts and every car",
    "goal": "Finish the 22 original marks, host hours and French text, and prove the full dial, every drivable body, cost and recovery across the playable map."
  }
]
```

Each milestone needs parts of `radio-broadcast-system`, which has no code yet:

| Milestone here | Radio milestones needed first | For |
|---|---|---|
| 1, 3 | 1 and 2 | The dial, the log, the car receiver, its keys and `radioQA` |
| 2 | 4 as well | Its drift rules, which the lead changes |
| 4 | 7 as well | The E offer, `right`, and phone receivers |
| 5 | 1 and 2 | Real catalogues need 5. The checks use `dial(22)` and `host` instead |

Milestone 1 leaves the plain E offer and the phone with the radio item. Until milestone 3, a touch player changes station only by the radio item's own means, so nothing that worked before is lost between milestones.

## Acceptance checks

**None of these checks has been run.** Expected numbers were worked out from the code and the named specs.

### Setup

Milestone 1 supplies `node tools/things/radio-station-wheel/check.mjs N DIR`, run on the build Mac in Chrome with Metal, with DIR outside the source. Use 960 × 540 at device scale 1, en-CA and empty storage. Before the page loads, set `Date.now` to 2026-12-19T17:19:00Z and `Math.random` to the radio spec's generator with seed 12345, and answer `**/conditions` with 0 °C and clear. Wait for `walk.things.ready`. Replacing `Date.now` does not start the game clock, because a `?qa` page holds it. So call `walk.radioQA.clock(…)` for 2026-12-19T17:20:00Z, which is 12:20 in Toronto. An earlier time needs a new page. Do not use the capture harness for these checks. It replaces the page's timers and event times and drops mouse movement, and its `advance` moves game time without the audio.

- **Pose S**, beside the parked white SUV: (255.950320478, −245.389201714, −1.080419052, 0.3). Press E, choose "Get keys" and get in when the panel closes. The wide camera is at (247, 14, −240), looking at the car's centre (257.450, −246.190), with a 60° field.
- **Pose C**, from `walk.radioQA.go('city-style')`, facing the counter monitor within 1.6 m. Its wide camera is the radio spec's, at (228.281, 10.4, −699.872), looking at (236.194, 9.2, −704.159), 76°.
- **Pose Q**, Arts Quad: `walk.go(57.8, 58.1, 1.438, 0.084)`. The wide camera is at (61.632, 7.267, 58.612), looking at the player plus 1.2 m, 76°.
- Wide cameras render once and restore the player's camera. They move independently of the aim.

`walk.radioQA.fixture(3)` gives 91.5, 99.5 and 107.5, so the ring has 4 positions: Off at 0°, 91.5 at 90°, 99.5 at 180° and 107.5 at 270°. The SUV starts on 91.5. With `?qa` on a local host, `walk.radioWheelQA` adds these controls:

| Milestone | Controls |
|---|---|
| 1 | `dial(n)` for a display list of n positions with fixed titles that records choices and plays nothing, `drop(station)` to take one station off the list, `press(key, ms)`, `release(key, ms)`, `move(dx, dy, ms)`, `scroll(px, ms)`, `answer(reason)`, `advance(ms)`, `read()`, `trace()`, `fault(name)`, `wide(pose)`, `reset()` |
| 2 | `hold(on)`, the test hold described under Changes to shared code, `frame(ms)`, which calls the real `advanceFrame` while held, and `world()`, which returns world seconds, speed and `behind` |
| 3 | `finger(id, phase, x, y, ms)` |
| 4 | `page(on)`, which mounts the phone page in a plain 296 px wide test panel |
| 5 | `host(station, rows)`, and `body(name)`, which parks a car of one of the four live bodies at S and seats the player in it |

Times are milliseconds from the press. Three ways of running are used:

- **Frozen**, after `walk.freeze()`, for looks, pointing and steps. Everything not marked otherwise is frozen. Station sound is not judged here, because the radio item gets no updates. Read the station from the receiver's state and the `tune` calls in `trace()`. Move the times with `advance`, and call `walk.render()` before each capture.
- **Held**, with `walk.freeze(false)` and `hold(true)`, for exact world time. Only `frame` moves the world.
- **Live**, with neither, using real key events sent by the driver and the page's own frames. Any check of what is heard is live, because audio runs in real time. Allow one frame, 17 ms, on each moment.

### Checks

1. **Milestone 1, normal view, in the SUV at S with `fixture(3)`.** Press Q at 0 and capture at 199: no ring. At 200 `read()` says open with 91.5 highlighted. Capture at 320: the panel is at (300, 64), the ring is centred at (480, 316) with radius 160, and the road shows through the middle. At 340 move the mouse (0, 60): 180° is position 2, 99.5. Line 1 is "99.5 FM · Neon" and line 2 matches the title and artist that the radio service's `now('hits-995')` returns, which `radioWheelQA.read()` also reports. The camera yaw is unchanged and the receiver's station is still 91.5. Release at 400: one `tune` for `hits-995`, the ring is gone in the next frame and the card stays until 3,600, which is 400 + 3,200.
2. **Milestone 1, wide view at S.** Repeat to 340 and capture the wide camera. The ring covers the same screen area, nothing of it is in the world, and the core readouts are hidden. Press Escape. The next capture from the same pose is identical to one from before the press, and the map is closed.
3. **Milestone 1, edge case, timing and steps at S.** In separate passes starting on 91.5: release at 199 gives one step to 99.5 and no open event. Release at 200 gives open, then close with no `tune` in `trace()`. Scroll 79 px at 40 opens on 91.5, 1 px more gives 99.5, and 160 px more gives 107.5 and then Off. With the ring closed, full stop four times 1 s apart gives 99.5, 107.5, Off and 91.5. Holding full stop for 3 s gives one step.
4. **Milestone 1, pointing in Node.** Every row of the table under Order and pointing gives the stated position. With n = 22 from Off, 11.1° keeps Off and 11.3° gives position 1. A vector of 23.9 px points nowhere and 24 px points. After 300 px right the vector is 100.
5. **Milestone 1, full dial, both views at S.** Call `dial(22)`. The ring has 22 tiles in dial order from Off, clockwise. Every pair of 30 px tiles is at least 8 px apart (38.7 − 30 = 8.7). Moving (0, 60) highlights position 11, 96.7. `dial(1)` shows Off alone and no movement changes it.
6. **Milestone 1, interruptions at S.** With the ring open on 99.5, in separate passes: press Escape, blur the window, release pointer lock, open the map, call `drop('hits-995')`, call `answer('not allowed')` then release, and run `fault('draw')`. All keep the receiver on 91.5. The removal moves the highlight to 91.5. The refusal shows its reason for 3,200 ms. The pointer-lock pass needs a real lock, taken by a click on the scene before the press. If the browser refuses one, report that pass as not run. Hold W throughout and read the driving input after `walk.step(1/60)`: it stays 1 in every pass except blur and map, which clear all held keys. In one more pass press E while open and call `walk.step(1/60)`: the player stays in the car.
7. **Milestone 2, slowdown at S, normal view, held.** Run `frame(20)` 69 times, which is 1,380 ms. Press at 0, open at 200, release at 1,200 on 91.5 and continue to 1,380. World time is 0.200 at 200, 0.200 + 0.530 = 0.730 at 1,200 and 0.730 + 0.135 = 0.865 s at 1,380, each within 0.001 s. `behind` is 1.380 − 0.865 = 0.515 s. With 10 ms frames the totals are the same.
8. **Milestone 2, wide view, driving, held.** Use a new page for each pass. From S hold W, and at the same moment press Q and hold it for 8 s, in 20 ms frames. The world speed is 0.5 from 320 to 6,200 and 1 at 6,380, and the ring is still open at 7,999. The throttle input is 1 in every frame. World time from 200 to 1,200 is 0.530 s, so at 1,200 the car has moved for 0.730 world seconds. Repeat without Q for 36 frames of 20 ms and one of 10 ms, which is 0.730 s: the two distances from the start agree within 5%, a chosen allowance for the different step sizes. The way ahead of the SUV was not checked in the map data. If the car hits something later in the 8 s, the world speed must not change and the ring must stay open.
9. **Milestone 2, the song does not jump, at S, live.** Set the clock to 12:22:10. Track 5 is at 1,330 − 1,130 = 200 s of 210. Hold Q from 0 to 1,200 and release on 91.5. The stream position moves forward by real time with no step above 20 ms. At the track's end, 12:22:20, there are 0.515 s of silence, within 0.05 s, before the next item. Track 6 is due at 12:22:25 and ends at 12:25:55. Once it plays, hold Q until the world is back at full speed at 6,180, then press Escape: `behind` rises by 3.015 s, within 0.05 s, and no stream moves. Wait in real time, because `radioQA.clock` skips time and would set the lead to 0. The end of track 6 has 2 s of silence and the next boundary has the other 1.015 s, each within 0.05 s.
10. **Milestone 2, edge case, a choice clears the lead, live.** Hold Q from 0 to 1,200 and release on 99.5. The world is at speed 1 at 1,380 and 99.5 starts at 1,450 or later, on the clock's own position within 0.25 s, with a lead of 0. In separate passes with the ring open, open the map, hide the page, travel to pose Q, call `walk.things.stop()`, and remove the car's receiver with `radioQA.vehicle(id, 'gone')`. The last stands in for being dragged out, but leaves the player in the seat. The speed is 1 before the next world frame, or within 180 ms for the last, and no speed owner remains. The stop pass ends every feature, so run it last and reload.
11. **Milestone 3, touch at 320 × 480 in the SUV at S, both views.** Hold the stick up with finger 1 throughout. With finger 2 press (286, 86), move to (286, 62) at 60 and release at 120: one step to 99.5. A 23 px move is no step. A downward 24 px swipe returns to 91.5. The camera yaw never changes. Tap the button: the strip is at x 12 to 308, y 116 to 260, with 5 tiles, the radar is hidden, and the strip is at least 8 px from every visible driving control. Measure today's page boxes, or the driving spec's if they have been built. Drag it 52 px left: the highlight moves one forward. Tap that logo: one `tune`, strip closed.
12. **Milestone 3, edge cases at 480 × 320, both views.** The strip is at x 114 to 288, y 64 to 208, with 3 tiles. Leave it for 19,999 ms: open. At 20,000 it closes with no change. In a separate held pass, if milestone 2 is installed, the world is at speed 1 from 6,180 after opening. Cancel the finger in the middle of a swipe: no step. At 960 × 500 with a mouse the strip appears instead of the ring, because (500 − 220) / 2 = 140 is under 144.
13. **Milestone 4, shop radio at C, both views.** This needs the radio item's milestone 7. Call `fixture(3)` and `radioQA.right` for the City Style set, starting on 91.5. The E hold counts world updates, so freeze the page and use `walk.step(1/60)`. Press E, take 9 steps and release: one step to 99.5, on release. Hold E: the ring is closed after 11 steps and open by the 13th. Point at 107.5 with (−60, 0) and release: one `tune`. With the ring open again, walk back past 1.6 m: it closes with no change. In another pass turn away until the radio is no longer the offer: the same. After each, a new press of E works. Remove the right: no offer, and full stop does nothing.
14. **Milestone 4, phone at pose Q, both views, live.** This also needs the radio item's milestone 7. Place a `phone` receiver on 91.5 with `radioQA.place`. Full stop gives 99.5. The Q key does not open this ring. Call `page(true)`: panel, two buttons and strip show the same station, and a tap on 107.5 changes the one receiver. The world stays at speed 1. Turn on airplane mode and choose 91.5: the page shows the network's reason, "airplane" in the game's present words. In a new page at S, place the phone on 91.5 again and get into the SUV with it still playing: full stop now changes the car only.
15. **Milestone 5, marks and hosts, at S in both views.** Capture `dial(22)` beside the HUD at 960 × 540. All 22 marks are present and different, every path is at most 1,200 characters and every colour pair is at least 4.5:1 in the unit test. With `host('hits-915', …)` set to two rows for every day, 360 to 740 and 740 to 1,080 minutes, line 3 at 12:20:00 names the second host. Unfreeze, call `radioQA.clock` for 18:00 the same day, 2026-12-19T23:00:00Z, and open the ring again: line 3 shows the format.
16. **Milestone 5, coverage, normal view.** Repeat check 1 in each of the four car bodies, seated by `body(name)`. The Kitchener part cannot run today: (3840, 2050) is 4,357 m from the centre of a map 1,300 m in radius, so `walk.go(3840, 2050, 0, 0.17)` rejects with "Unavailable destination". Expect that rejection, with the player not moved, and report the part as not run. When the map reaches Kitchener, repeat check 1 there in a car. Repeat check 5 in fr-CA at text scale 2: the ring's radius is 150 at centre (480, 326), and no line leaves the panel. List every station whose real catalogue is not ready.
17. **Milestone 5, cost and restart, wide view at Q and S.** `walk.render()` followed at once by `walk.info()` gives the same calls and triangles with the ring open and closed. There are at most 90 nodes. Over 200 highlight changes the 95th percentile of script time is at most 1 ms, measured with `performance.now()` around the handler. A closed selector makes no page change in 5 s. Call `walk.things.stop()` and `walk.things.restart()` ten times, which stops and starts every feature: this item's listeners and nodes return to the starting count, and the step keys work once per press.

**A person must judge three things.** Drive for five minutes with mouse and with touch and say whether half speed gives enough time to choose, whether 22 logos can be hit without a second try, and whether the marks can be told apart at a glance. Then compare the opening, pointing and release with GTA V story-mode footage and count its frames. If the speed is wrong, change only the shared constant and work the tables out again.

## Out of scope

- Station songs, hosts, adverts, news and programme times belong to the station items and `radio-broadcast-system`, as do static, loading, rights and saved stations.
- Pad buttons and stick reading belong to `gamepad-support`. Key changes and the slow-time row belong to `control-and-comfort-options`.
- The visible radio sets belong to `home-electronics` and the shop interiors, and dash displays to `vehicle-interior-perspective`.
- Home and shop ownership belongs to `property-access-and-keys`.
- The phone's frame and navigation belong to `phone-shell`, and saved songs and podcasts to `phone-music-and-podcasts`.
- Favourites and hidden stations are not part of the wishlist item and are not built.
- A self-made playlist station, and tuning by residents.
