# Interface sound set

## Summary

Waterloo Walk has seventeen short original sounds for its menus, phone, map and HUD. They share one struck-bar voice, so a hover, a selection and an error sound like parts of one instrument. The game generates the sounds from a small recipe table, so there is no audio file to download or license. Every control that exists now gets its sound from one event map, and later screens inherit it without adding code. The sounds sit below the level of the walking world, vary from one use to the next and thin out when used quickly. They also work on the paused map, where the world is silent, without waking the world's audio.

## References

I consulted these sources on 23 December 2026. I could not run the game, play video or listen to anything on the computer where this spec was written. No footage was timed for this item. Each timing below that comes from footage was counted in another spec, which is named. Every other timing is marked chosen.

- The [game direction](../direction.md) sets GTA V as the benchmark. The [interface wishlist](../wishlist/ui-audio.json) holds this item and `phone-ringtones-and-tones`, which depends on it.
- [ui-framework](ui-framework.md), whose recordings are dated 19 December 2026 and sampled at 25 fps, supplies the timings of the interface these sounds accompany. M down gives the complete map in the same sample. The phone rises from its first pose at frame 8 (00:00.320) to rest at frame 14 (00:00.560), which is 6 × 40 = 240 ms. Escape on the phone restores the world in the same sample. Take these as the moments the sounds must match.
- [sound-asset-pipeline](sound-asset-pipeline.md) and its [meter](../../tools/things/sound-asset-pipeline/meter.mjs) supply the interface master target of −28 LUFS, the −2 dBTP ceiling, and the rule of eight takes for frequent actions and four for infrequent ones.
- [settings-menu](settings-menu.md) establishes that a sound on the paused map uses its own small audio context, because resuming the game's context would advance speech and music that are waiting.
- [whip_core pull request 78](https://github.com/WHIPFX/whip_core/pull/78), merged on 18 November 2026, is a GTA V modification that documents which stock frontend sound belongs to which event. Movement has one sound, choosing or opening another, returning a third and setting or clearing a waypoint a fourth. Nothing sounds when nothing moved or while the mouse stays on one item. The undated [GTA V sound name list](https://github.com/DurtyFree/gta-v-data-dumps/blob/master/soundNames.json) also names an error and a toggle sound. Take the mapping of events only. Never copy, sample or imitate the sounds.
- Brewster, Wright and Edwards, [Experimentally Derived Guidelines for the Creation of Earcons](https://www.dcs.gla.ac.uk/~stephen/papers/HCI95.pdf), 1995, recommends pitches between about 150 Hz and 5 kHz, a different number of notes for each meaning and a narrow range of intensity, because loudness is the main cause of annoyance. Notes should last at least 82.5 ms, except in signals of one or two notes, where 30 ms works. Take all of these.
- [Haas and Edworthy, 1996](https://doi.org/10.1177/154193129604001611) found that perceived urgency rises with level and with a shorter gap between pulses. A later study, [Revisiting pulse rate, frequency and perceived urgency](https://smartech.gatech.edu/handle/1853/44420), found pulse rate the more dependable cue. I read only the abstracts. Take urgency from repetition and not from loudness.
- The undated [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/full-list/) ask that no essential information is carried by sound alone, that key sounds are distinct and that effects, speech and music have separate volumes. Take all three.
- Practitioner notes on [menu sound design](https://flukz.org/devlog/ui-menu-sound-design-shmup/) and [hover sounds](https://bgm.cotorano.com/blog/button-hover-sound-yes-or-no/), both undated and read as search summaries, advise a hover quieter than the click, restrained high frequencies and no hover on touch screens. Take those rules.
- [MDN's AudioContext.resume page](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/resume), modified on 8 October 2024, documents the asynchronous resume that the menu line must tolerate.

## Player experience

I am walking through Arts Quad with the speaker on. I press M and three soft rising notes play as the map covers the screen. The street falls silent, as it does now. I run the mouse down the list of places. Each new row gives a tiny wooden tick, well under the level my footsteps had. When I sweep quickly the ticks thin out and drop back, so they never turn into a buzz. If I rest on a row nothing repeats.

I click a clear spot on the chart and hear two even notes and a higher one as the pin lands. I click inside a building where nobody can land and hear two low, dull knocks while the panel tells me to try another point. Clear gives the falling pair that means back. I open Time & weather, drag the clock and feel a light ratchet under the drag. Resume plays two falling notes and the street returns.

I press P. A soft brush rises with the phone and a small tap lands at the moment the phone comes to rest. Closing it plays the brush downwards. When money reaches me I hear three rising notes. When I pay for a car-share booking or fuel, where nothing rings, I hear two falling ones. At the food counter I hear only the till that is already there. Once the notification system exists, a message gives one gentle pair of notes. An urgent notice repeats a single note in two quick pairs, and I know it is urgent because of the rhythm and not because it is loud.

A good version is one I stop noticing after ten minutes and would miss if it went. In a bad version each click plays two sounds at once, the same sample repeats like a machine gun, the hover is bright enough to sting in headphones, a sound arrives after the screen has moved on, or a tap on my phone screen plays a hover before the selection. A chime that startles me in a quiet library is also a defect, even though it must stand out there.

With the speaker off I hear nothing, and I lose nothing. The selected row, the message, the pin, the changed balance and the banner are all still visible.

## Behaviour and numbers

### The cues

There are seventeen cues. The level column is the loudness at 100% Master and 100% Interface. The trim is the playback gain from the −28 LUFS master, 10^((level + 28) / 20). All levels are chosen so that frequent sounds are quietest and the whole set spans 13 dB.

| Cue id | Plays when | Length ms | Takes | Level LUFS | Trim |
|---|---|---:|---:|---:|---:|
| `hover` | focus or the mouse reaches a new control | 45 | 8 | −50 | 0.0794 |
| `slider` | a range value changes | 36 | 8 | −49 | 0.0891 |
| `select` | a command is accepted | 160 | 8 | −42 | 0.1995 |
| `back` | a page is left or a pin is cleared | 160 | 8 | −43 | 0.1778 |
| `toggle-on` | a switch turns on | 100 | 4 | −43 | 0.1778 |
| `toggle-off` | a switch turns off | 100 | 4 | −43 | 0.1778 |
| `error` | a command is refused | 270 | 4 | −40 | 0.2512 |
| `map-open` | the map opens | 400 | 4 | −41 | 0.2239 |
| `map-close` | the map closes by Resume, M or Escape | 280 | 4 | −42 | 0.1995 |
| `waypoint` | a valid pin or waypoint is set | 420 | 4 | −40 | 0.2512 |
| `phone-raise` | the handset comes up | 330 | 4 | −42 | 0.1995 |
| `phone-lower` | the handset goes away | 280 | 4 | −43 | 0.1778 |
| `unlock` | the phone unlocks | 300 | 4 | −41 | 0.2239 |
| `money-in` | the player's money rises | 400 | 4 | −40 | 0.2512 |
| `money-out` | the player's money falls | 280 | 4 | −41 | 0.2239 |
| `notify` | an ordinary notice appears | 620 | 4 | −39 | 0.2818 |
| `urgent` | an urgent notice appears | 640 | 4 | −37 | 0.3548 |

The eight-take cues are the four a player triggers most often. Eight and four follow the asset pipeline. The total is 4 × 8 + 13 × 4 = 84 takes.

**Level against the world.** Estimates from the repository's own source gains and asset loudness put walking footsteps at about −38.1 LUFS and the park bed at −39.2. Their power sum is 10 log10(10^−3.81 + 10^−3.92) = −35.6 LUFS. The loudest cue, at −37, is 1.4 dB under that and `select` is 6.4 dB under it. A road is about −36.9 and a dining room about −36.1. When the player stands still in the park, `urgent` is 2.2 dB above the bed and `notify` is level with it. In the library the bed is about 0.013 / 0.119 of the park bed, −19.2 dB, or roughly −58 LUFS, so even `hover` is above it. Accept this. A sound below the library's bed could not be heard anywhere else, and following the room level would make the same button sound different in each building. These figures are rough. The hall and park beds are different recordings, so comparing their gains does not give their exact difference in loudness. Check 8 measures the world in the running game.

### Recipes

Each take is a pure function `render(id, take)` that returns mono 32-bit float samples at 48 kHz. It uses no clock and no shared random state. All recipe values are chosen. The pitches all come from the C major scale, so that cues heard close together sound related. `error` is the only cue with a note below 400 Hz, which makes it the only one that sounds dull and heavy.

A note is written as start ms / pitch Hz / level / decay ms. A sweep is written as start ms, length ms, from Hz to Hz, level.

| Cue | Notes | Sweep |
|---|---|---|
| `hover` | 0/880/1/9 | none |
| `slider` | 0/1175/1/6 | none |
| `select` | 0/659/0.8/24, 45/880/1/34 | none |
| `back` | 0/659/1/24, 45/440/0.9/34 | none |
| `toggle-on` | 0/988/1/22 | 0, 12, 1800 to 1800, 0.35 |
| `toggle-off` | 0/587/1/22 | 0, 12, 1200 to 1200, 0.35 |
| `error` | 0/196/1/42, 120/196/0.9/50 | none |
| `map-open` | 0/440/1/45, 85/659/0.8/45, 170/880/0.8/70 | 0, 170, 500 to 1400, 0.35 |
| `map-close` | 0/659/1/40, 85/440/0.9/55 | 0, 130, 1400 to 500, 0.35 |
| `waypoint` | 0/880/1/35, 90/880/0.8/35, 180/1319/0.8/70 | none |
| `phone-raise` | 240/1047/0.7/24 | 0, 240, 350 to 1100, 1 |
| `phone-lower` | 200/523/0.8/24 | 0, 200, 1100 to 350, 1 |
| `unlock` | 0/784/1/30, 85/1047/0.9/60 | 0, 14, 1500 to 1500, 0.4 |
| `money-in` | 0/988/1/40, 85/1319/0.8/40, 170/1568/0.8/65 | none |
| `money-out` | 0/1319/1/38, 100/988/0.9/50 | none |
| `notify` | 0/784/1/90, 140/1175/0.9/130 | none |
| `urgent` | 0/988/1/45, 110/988/0.9/45, 330/988/1/45, 440/988/0.9/60 | none |

Build each take in this order.

1. Seed a 32-bit generator with cue index × 16 + take + 1. Use the table order for the cue index, from 0 to 16, and count takes from 0. Use the mulberry32 function, which returns values from 0 up to but not including 1.
2. Set the strike position x = 0.18 + 0.24 × take / (takes − 1). It runs from 0.18 on the first take to 0.42 on the last, which moves the strike from near the end of the bar towards its middle.
3. For each note, shift every note after the first by a random −4 to +4 ms. Add three partials at 1, 3.93 and 9.24 times the pitch. Multiply the second and third by a random factor from 0.97 to 1.03. Skip any partial above 5,000 Hz.
4. Give partial k, counted from 1, the level note level × |sin(π k x)| × (1, 0.55, 0.20). Divide its decay by (1, 2.4, 4) and multiply it by a random factor from 0.92 to 1.08. Shape it with exp(−t / decay) and a 3 ms raised-cosine attack. The first partial starts at phase 0 and the others at a random phase.
5. At each note add a 12 ms contact sound at 0.3 × the note level. It is white noise through two band-pass stages in series with damping 0.8, centred at a random 1,100 to 2,600 Hz.
6. Add the sweep with the same two filters, moving the centre exponentially between its two frequencies.
7. Window every noise part with sin²(π u), where u runs from 0 to 1 over its length. Multiply it by 1 + 0.3 sin(2π(3u + 0.27 × take)), using take 0 for contacts. Then scale its largest sample to the stated level.
8. Fade the final 240 frames to zero with a raised cosine.

`tools/things/interface-sound-set/bake.mjs` measures each take with the pipeline's `meter.mjs`, equalises the takes, sets each cue's set loudness to −28 LUFS and writes 84 gains to `src/things/interface-sound-set/gains.json`. The game multiplies by these gains and never runs the meter.

I ran this recipe in Node on 23 December 2026 with the repository's meter. Nobody has listened to it. All 17 sets measured −28.00 LUFS and passed. The highest true peak was −11.0 dBTP, on `unlock`. All takes lay between −28.28 and −27.39 LUFS. The 84 takes hold 1,002,624 frames, or 1,002,624 × 4 = 4,010,496 bytes. Within a cue, the greatest similarity between any two takes was a normalised cross-correlation of 0.946 over shifts of ±5 ms, on `money-out`. The most energy above 6 kHz in the first take of a cue was −26.5 dB of its total, on `toggle-on`.

Apply these limits, chosen just outside those results:

- Correlation between two takes of one cue is at most 0.96.
- Energy above 6 kHz is at most −25 dB of the total, which keeps the set soft in headphones.
- Every take is within 1 LU of −28 LUFS and at or below −10 dBTP.

If a listener finds a recipe unpleasant, change the recipe, bake again and meet the same limits.

### Choosing a take

Each cue draws from its own shuffled bag of takes. It plays all of them before refilling. When the first take of a new bag equals the last one played, swap it with the second. The bag generator starts from seed 12345 in QA and from the current time otherwise. Never vary pitch or speed at playback.

### Which cue an input plays

One press can produce several framework notices. Resume, for example, emits `commit`, then closes the map. Collect everything caused by one input and play only the most specific result. Open a group on the first candidate, post a message on a `MessageChannel`, and resolve the group when it arrives. A microtask is too early, since the framework emits `commit` during window capture before the button's own handler has run.

Within a group the first cue present in this list wins: `map-open`, `map-close`, `phone-raise`, `phone-lower`, `unlock`, `waypoint`, `error`, `money-in`, `money-out`, `back`, `toggle-on`, `toggle-off`, `select`, `slider`, `hover`. Notices do not join a group. They use a separate voice.

Four existing behaviours need a rule before that list is applied.

- The framework emits `commit` for its own ranges and fields too. A `commit` whose control is a range or field gives no `select`.
- `commit` on `#full` comes at the click and the pin result comes later. The `commit` is therefore silent and only the result sounds.
- Choosing a floor emits `commit` and then closes the elevator panel in the same call. A panel close in a group that holds a `commit` from `#stops` is silent, so the choice plays `select` over the existing arrival chime.
- Fast travel emits `travel` when it departs and `close` when it ends. Remember `travel` until that `close`, `failed` or `cancel` and keep the `close` silent.

| What happened | Cue |
|---|---|
| Map opens, or closes by Resume, M or Escape | `map-open`, `map-close` |
| Map closes because fast travel departs | none, since choosing the place already played `select` |
| Valid pin set, first or replacement | `waypoint` |
| Pin refused, or fast travel failed | `error` |
| Clear pin, Back to fast travel by button or Escape, or travel ended as `cancel` (which includes an unexpected error in the flight) | `back` |
| Handset opens or closes | `phone-raise`, `phone-lower` |
| Conversation or custody panel opens or closes | none, since a person is speaking and not a device |
| Elevator or other panel opens, or closes without a floor being chosen | `select`, `back` |
| Return to a parent page inside a panel | `back`, from `data-ui-sound="back"` on that choice, since the framework reports it like any other choice |
| World action through `#act`, a framework prompt or E | none, since the action has its own sound and E emits no `commit` for ordinary actions |
| Button, link, app, floor or place accepted | `select` |
| Switch with `aria-pressed`, `aria-checked` or `checked` changes | `toggle-on` or `toggle-off`, comparing its state at the press with its state when the group resolves |
| Such a switch is pressed and stays as it was, for example `#autoClock` when it is already on | `select` |
| Range value changes | `slider` |
| Framework reports `error` | `error` |
| `#audio`, the speaker button | none, since the world itself starts or stops |

The resolver reads the `data-ui-sound` attribute from the control or its nearest ancestor. Its value is a cue id or `none` and it replaces `select`, `toggle` and `slider` for that control. It never replaces an error, an opening or a closing. An unknown value logs one warning and behaves as if it were absent. Put `data-ui-sound="select"` on `#skies`, whose buttons carry `aria-pressed` but are one choice out of several and not switches.

The Audio level ranges, their eight mute switches and `#mix-reset`, in `#mix-page` now and in the Audio section of `settings-menu` later, carry `data-ui-sound="none"`. The mutes set `aria-checked` to true when a channel becomes silent, so a toggle cue would rise as sound went away. The settings test tone, once built, plays after a committed level and after an unmute, and would overlap a cue. Until then these controls stay as silent as they are now, and their numbers and switches show the change.

A press on a disabled or stale control is stopped by the framework before any later listener, so it is silent. A refusal sounds only when its owner reports `error`, `failed` or a refused pin.

### Hover

Play `hover` when the mouse moves onto an enabled button, link or input that differs from the last one that sounded, or when a keyboard or gamepad moves focus to one. Handle the mouse with a `pointerover` listener that needs all of these:

- `pointerType` is `mouse` and the pointer is not locked.
- The pointer is at least 1 CSS pixel from its last recorded position. A row that scrolls or appears under a still mouse is therefore silent.
- No mouse button is held.

Touch and pen never play it. Focus set by code, by a pointer press or by a panel that opens is silent. The item cannot tell these apart by listening for keys, because the framework's key filter stops Tab, the arrows, Escape and M while a menu is open, and P always. The framework therefore passes a cause with each `focus` notice: `keyboard` or `gamepad` while its own `navigate` or the browser's Tab moves focus, `pointer` during a press and `code` otherwise. Only the first two may play `hover`. Leaving every control clears the remembered one, so returning to it sounds again.

### Fatigue rules

These values are chosen. At least 90 ms separates two hovers and at least 70 ms separates two slider ticks, which are both longer than the sounds themselves, so neither can fuse into a tone. A request that arrives earlier is dropped and never queued. At exactly 90 or 70 ms it plays.

Lower each hover or slider tick by min(6, 0.5 × n) dB. Here n is the number of ticks of the same cue that played more than 0 and less than 2,000 ms earlier. With n = 0 the drop is 0 dB, with n = 6 it is 3 dB and from n = 12 it stays at 6 dB. The quietest hover is therefore −56 LUFS and the quietest tick −55 LUFS. After 2 s of rest the full level returns.

Keep at most one interface voice and one notice voice at a time. A new interface cue stops the previous one. On the play route the audio system's own 20 ms ramp ends it. On the menu line this item uses a 5 ms ramp, which is chosen. A cue counts as sounding from its start until its length has passed on the item's clock, so a fixed test clock gives the same answers. `hover` and `slider` never interrupt another cue. They are dropped while one is sounding. `notify` plays at most once in 2,000 ms and `urgent` at most once in 3,000 ms. `urgent` interrupts `notify`, and `notify` never interrupts `urgent`.

### Timing

- A cue is scheduled within 20 ms of the input event that caused it, chosen as about one frame at 60 Hz with a margin. This excludes the delay of the audio device.
- A cue that cannot start within 120 ms is dropped. The value is chosen because a later sound would seem to belong to the next action.
- `phone-raise` starts with the pickup and its tap falls at 240 ms, when the phone rests. `phone-lower` starts when the handset closes. The panel disappears at once, so its brush follows the closing. When `phone-in-hand` is built, keep the sound at the start of its return, which ends at 0.54 s. The 280 ms sound is over by then.
- With reduced motion the phone does not travel. Play the last 90 ms of `phone-raise`, from 240 ms, so that the tap still lands with the picture. Use a buffer offset of 0.240 s.

### Money

Subscribe with `Economy.watch('player', change)`. `src/things/hud-core-readouts/sources.ts` already watches the same owner to show the balance change, and it is the visible partner of these cues. Follow its guards: use only changes that carry a `receipt`, skip the request kind `open`, and ignore a `receipt.sequence` that was already handled. `cash` and `card` are the changes in cents for the player and not balances, so add them. A positive sum plays `money-in`, a negative sum `money-out`, and zero, such as a withdrawal from the player's own card account, plays nothing. Add up every receipt in one group, so a batch gives one cue. The ledger calls its watchers inside its own commit, so the callback only puts the change in the group and returns.

Stay silent when another sound already marks the payment. Today that is one case: a receipt with an entry whose id, a JSON list of owner, kind and instrument, has the owner `food-counter`. The till plays 810 and 1,215 Hz there. Taking food without paying makes no receipt. The owner of a later paid action with its own till sound adds its account to `quietMoney` in `cues.ts`. `GRT fare` receipts need no rule. They belong to passengers on a bus the player drives and never touch the player's accounts, and the player's own tap at a validator makes no receipt. The amount never changes the sound, because the HUD shows it.

### Volume and routes

A cue plays through one of two routes.

**Play route.** While the game is not paused, use `AudioService.register('interface-sound-set', cue + '-' + take, {asset, bus: 'interface', kind: 'ui-' + cue, gain, priority: 20, mix: {role: 'player'}})`. The asset is the generated `AudioBuffer` and `gain` is the trim times the fatigue gain. Leave `point` out, so the cue is centred and does not change with the room. Priority 20 is chosen as the middle of the mixer's 0 to 40 range. Start with `expires` set to the audio time plus 0.12 s. `expires` is a deadline on the audio clock, and `setGain` must come before `start`. The mixer applies the player's volumes, and its interface policy is 1 in every state except Paused. `start` returns false when the game's audio is held, but true does not prove that the sound was admitted. The trace records `played` only when `observe` reports the start. At a level of 0 nothing is admitted, and the result is `muted`.

The service's `allocate` visits every registered sound on each refresh, so 84 idle registrations have a cost that nobody has measured. Register a take when it is about to play and dispose of it when it ends.

**Menu line.** While `sound.isPaused`, and always for `map-open` and `map-close`, use a second small `AudioContext` owned by this item. The game's own context still suspends when the map opens, so waiting speech and music do not advance. The line's gain is trim × fatigue × master × interface. The last two come from `Mix.read()` and the exported `gain({percent, muted})`, which gives (percent / 100)², or 0 when muted. At 0, 50 and 100% that is 0, 0.25 and 1. During an uncommitted preview use the committed value.

The menu line runs only while the speaker is on, the main engine has loaded, the page is visible and the window has focus. Create it on the first trusted `pointerdown` or `keydown` that reaches the item after those become true, which satisfies browser autoplay rules. M and Shift reach it during ordinary play. Keys that the framework stops do not, so a sound notice from the framework may also create it. The click that turns the speaker on comes before the engine has loaded and never creates it. Then keep it running so that `map-open` does not wait for a resume.

### Generation

Setup starts an idle loop that waits until `document.body` has the class `ready`, since an item cannot wait for `walk.things.ready` from its own setup. Use `requestIdleCallback`, or `setTimeout` where it is missing. Then generate one take per idle task, in the order of the cue table, into `new AudioBuffer({length, numberOfChannels: 1, sampleRate: 48000})`, which needs no audio context. A take took at most 17.4 ms and all 84 together 434 ms in Node on the writing computer, which is an old machine. On Ralph no task may exceed 10 ms, a chosen limit that leaves room in a 16.7 ms frame. Nobody has timed generation on Ralph, so measure it first in milestone 1. If a take exceeds the limit, split the render at note boundaries. Share the same 84 `AudioBuffer` objects between both routes, so the memory is 4.01 MB once.

## States and edge cases

| State | Behaviour |
|---|---|
| Speaker off | No cue, no menu line and no error. Generation still runs. |
| Speaker on, engine loading | Cues are dropped with the reason `loading`. |
| Playing | Play route. |
| Map open | Menu line. The main context is suspended. |
| Preparing travel | Menu line. `select` has played and controls are inert. |
| Fast-travel flight from the map | Menu line, for notices only. The game's sound stays paused until arrival, so the play route is closed. |
| Hidden page or lost focus | Stop both voices and suspend the menu line. Missed cues are never replayed. |
| Interface or Master at 0 or muted | No audible output. The take bag and the gaps still advance. |
| Teardown | Stop voices, dispose handles, unsubscribe and close the menu line. |

**Muting or unmuting Interface with its own switch** plays nothing, as with the other mutes. The next cue uses the new gain.

**Map over phone.** M does nothing while the phone is up. The phone's Map app closes the phone and opens the map in one input, and its Weather app also opens Time & weather. Only `map-open` plays for either.

**M or Escape in the elevator** only closes the elevator, so it plays `back`.

**Escape in Time & weather** presses Resume and closes the whole map, so it plays `map-close`. The page's Back button plays `back`.

**Phone closing.** The phone clears its page before the framework reports `close`. Remember at `open` whether the panel was a handset, and use that when it closes.

**Travel with library books in hand** is refused by closing the map and showing a notice. It plays `map-close`.

**Pause during a cue.** The main context fades and suspends as it does now. The play voice is stopped and does not resume later. Closing the map starts `map-close` on the menu line while the main context comes back.

**Late pin.** Pin validation can finish after the click. The result forms its own group when it arrives. A result from an older click never reaches the framework, because `pinGeneration` has moved on, so it makes no sound.

**Failures.** If one take cannot be generated, log it once and use the other takes. If a whole cue fails, that cue is silent. If the menu line cannot be created, or its resume rejects, map sounds are dropped and the item tries again on the next trusted press. After three failures it stops trying until the speaker is switched off and on. If the line is not in the `running` state when a cue is due, wait up to the 120 ms limit and then drop the cue. An exception in this item never reaches the control that was pressed. An error thrown from `setup` would stop every feature and the map, and one thrown from `update` would release this item and everything that requires it. Setup therefore catches its own failures in generation, audio and the DOM and still returns a service whose `play` answers `unavailable`. `play` throws a `RangeError` for a cue id that is not in the table, so a misspelt id is found in testing.

**Restart.** Each setup has a generation number. Results from an earlier generation, whether takes, resumes or group messages, are ignored. When the main engine closes, for example after a failed asset load, the menu line closes too.

**Saved state.** The item saves nothing. Volumes belong to `audio-mix-and-priorities`. After a reload the speaker is off until the player clicks it, as now, so the page loads silently.

**World conditions.** Time, weather, season, room and walls do not change these sounds. They come from the player's device and not from a place. Nobody in the world hears them. The phone's audible ringing belongs to `phone-ringtones-and-tones`.

**Hearing.** Every cue has a visible partner that already exists: the focus ring or highlight, the changed page, the pin and its text, the refusal text, the switch state, the slider position or the balance. The banner of a notice arrives with `notification-system`, which is the only caller of `notice`. Captions already ignore a sound with no category or text key, so these cues never appear there.

## Interfaces

### Provided

The service is `ctx.get<InterfaceSounds>('interface-sound-set')`. The host refuses `get` for an id that is not in the caller's `requires`, and a missing requirement fails startup. A caller must therefore list this item in `requires`. This item requires `ui-framework`, `audio-system`, `audio-mix-and-priorities` and `economy`, which all exist, and none of the unbuilt items below.

- `play(cue, {at}?)` asks for a cue and returns `played`, `grouped` or a reason for a drop. `at` is a `performance.now()` time that starts the 120 ms limit.
- `notice(id, urgent)` plays `notify` or `urgent` once for each distinct id. It is the only call `notification-system` needs. That item decides whether do-not-disturb, driving or photo mode suppresses a notice before calling. It should not call for a phone call or an emergency alert, which have their own sounds.
- `buffer(cue, take)` returns the shared `AudioBuffer`, and `render` and the recipe types are exported. `phone-ringtones-and-tones` can use them for a related voice.
- `cues` is the read-only table of ids, lengths and levels.
- `data-ui-sound` is the attribute described above, for every later screen.

Hooks for related items. None of these items is built, and each one calls this service when it is:

- `phone-shell` specifies the events `unlocked` and `denied`. It requires this item and calls `play('unlock')` and `play('error')` where it publishes them. Until it is built, `unlock` plays only through the QA hook. This is reported and is not a failure.
- `waypoints-and-gps-route` calls `play('waypoint')` when a waypoint is set from an address, a contact or a message. It calls `play('back')` when one is cleared.
- `gamepad-support` dispatches framework commands, so it inherits the set. It should mark direction input as trusted focus movement.
- `phone-ringtones-and-tones` owns ringtones, message tones, vibration, camera shutter, keyboard taps and lock clicks. When a message has its own tone, that item plays it in place of `notify`.

### Used

- `ui-framework`: `Ui.bind('sound', fn)`. Nothing binds it today, and a second binding throws. It currently receives only the notice type, one of `open`, `close`, `change`, `commit`, `error`, `focus`, `device`, `layout` and `cancel`. Ignore `change` without a map kind, `device`, `layout` and `cancel` without a map kind. Extend `emit` in `src/things/ui-framework/thing.ts` and the provider's `get` in `panels.ts` with an optional detail object passed to this binding alone, and leave published notices and the QA trace as they are. The framework removes a provider that throws, so the item catches its own errors inside the callback. The details are:
  - map events: `{map: kind, ok}`. `src/things/ui-framework/map.ts` receives each kind but emits all except open and close as `change`. For `pin`, `ok` is `!#depart.hidden`. Escape from a chart subview returns without any notice, so emit `{map: 'back'}` there.
  - `open` and `close`: `{panel, handset}`, where `panel` is `map`, `lift`, `phone` or a definition id.
  - `focus`: `{cause, control}`, as described under Hover.
  - `commit`: `{control}`.
- The item's own capture listeners for `click`, `input` and `change` supply switch states and range values.
- `audio-system`: `register`, `start`, `stop`, `dispose` and `observe`.
- `audio-mix-and-priorities`: `read`, `subscribe` and the exported `gain`.
- `economy`: `watch`.
- `src/sound.ts`: add `watch(fn)`. It reports `{enabled, loaded, paused, focused, visible}` and returns an unsubscribe function. Call it on every exit from `sync()`, including the early return when there is no engine, at the end of `reset()`, and again at the end of `failed()`, which clears `enabled` only after `reset()`. A listener that throws is caught. Nothing else in `Sound` changes. The map pauses `Sound` before it reports `open`, so `isPaused` is already true then.
- `sound-asset-pipeline`: its meter and limits. Its manifest is `pending`, so new files cannot ship now. Generated sounds need no manifest entry. Do not edit the manifest, because its revision controls loading of the current core sounds. Keep this item's provenance, "original, generated by project code, no samples", in `src/things/interface-sound-set/provenance.json`.

When the framework and an item both ask for a cue in the same group, the list order decides. When `data-ui-sound` and the event table differ, the attribute decides, except for errors, openings and closings.

### Existing sounds

Keep the till notes, fare validator and 192 Hz route refusal in `src/life.ts`, the transit chimes at 782 and 622 Hz in `src/sound.ts`, and the elevator chime. The refusal already uses the interface bus. They come from objects in the world or belong to other items. Delete nothing. No menu, phone or map control has a sound now, so nothing is replaced.

### Tools and tests to update

| File | Change |
|---|---|
| `tools/things/subtitles-and-captions/inventory.mjs` | It rejects unclassified `register` calls and buffer sources. Add one exact exclusion for this item's play route and one for its menu line, with the reason "control feedback already shown on the control". |
| `tools/things/audio-system/check.mjs` | It compares the exact list of buses of started cues, recorded with no user input between, so it should hold. Filter out owner `interface-sound-set` as a safeguard. Its suspended-state waits use the main context and still hold. |
| `tests/ui-framework.test.mjs` | It tests `providers()`. Add a case showing that `sound` receives the detail and the other bindings do not. |
| The same file, fault section, and `tools/things/sound-asset-pipeline/live.mjs` | They need every context closed after an engine failure. The engine never loads there, so no menu line is made. No change. |
| `tools/things/audio-mix-and-priorities/preferences.mjs` and `routes.mjs` | They count constructed contexts, straight after the enabling click and across a stretch with no press. The menu line is made only on a later press, so both should hold. If one fails, subtract `walk.uiSounds.contexts`. |
| `tests/play.mjs` | It waits for the main context to suspend. No change. |
| `settings-menu` check of its test tone, once built | The tone keeps its own context. The two do not overlap, because level ranges and mutes are silent here. |

### Test control

None of this exists now. Milestone 1 delivers `ready`, `trace`, `play`, `fault`, `attach`, `detach` and `wide`, milestone 2 adds `reset`, `clock` and `mix`, milestone 3 adds `contexts` and `state`, and milestones 4 and 5 add their parts of `feed`. With `?qa` on a local host, add a getter `walk.uiSounds` to the `walk` object in `src/main.ts`, in the same way as `walk.mixQA`:

- `play` and `notice` are the service's own functions.
- `detach()` removes every listener, binding, voice, handle and context of this item, and `attach()` puts them back. `walk.things` can only stop or restart all features together, so comparisons with the item off need this pair.
- `wide()` moves the camera to camera W, renders one frame and puts the camera back, as `walk.mixQA.pair` does.

- `reset({seed})` clears bags, gaps, voices and the trace.
- `clock(ms)` fixes the item's clock for gaps and fatigue, and `clock()` releases it.
- `ready` is a promise that resolves when all 84 takes exist.
- `trace()` returns rows of `{cue, take, route, input, scheduled, gain, result}`. `result` is `played` or a drop reason.
- `feed({notice, money, unlock, pin})` passes test data to the same handlers that the real services call.
- `mix(rows)` renders the given trace rows through an `OfflineAudioContext` and returns mono samples for the meter.
- `contexts` counts menu-line contexts created and `state` gives the current one's state.
- `fault(name)` forces `create`, `resume` or `render` to fail once. The address parameter `uiSoundFault` sets the same fault before the item starts, and is read only with `?qa` on a local host.

## Coverage

The item is not placed on the map. It works wherever the player is, in Waterloo and in Kitchener, because it listens to the interface. There is one service, one menu line and at most two voices.

| Surface that exists now | Elements | Cues |
|---|---|---|
| Campus map | `nav [data-place]` rows and their chart pins, `#full`, `#resume`, `#returnMap`, `#depart`, `#clearPin`, `#conditions` | hover, select, back, waypoint, error, map-open, map-close |
| Time & weather | `#timeOfDay`, `#autoClock`, `#autoWeather`, `#dawn`, `#dusk`, `#skies` | hover, slider, toggles, select |
| Captions page | `#cc-open`, `#cc-page`, `#cc-close`, `#cc-speech`, `#cc-sounds`, `#cc-scale`, `#cc-recent`, `#cc-reset`. `settings-menu` will replace `#cc-open` with `#settings-open` | hover, select, back, toggles, slider |
| Audio page, opened from the captions page | `#mix-open`, `#mix-page`, the eight `mix-<key>` ranges and mutes, `#mix-reset` | hover, select, back, with an explicit none on ranges, mutes and reset |
| Elevator | `#stops`, `#closeLift` | hover, select, back |
| Phone | `#phone`, handset apps, pages and commands in `#phonePanel` | phone-raise, phone-lower, hover, select, back, error, money, and unlock once `phone-shell` exists |
| Bus desk | the button with `data-ui-body="desk"`, also J | select |
| HUD | `#pause`, `#map`, framework-owned menus and displays | map-open, select |
| HUD, silent | `#act` and framework prompts, `#audio` | explicit none |
| Other controls | `#primary`, `#source`, `#credit` | select |
| Notices | `notice()`, with no caller until `notification-system` exists | notify, urgent |

Variants appear equally often, because the shuffled bag plays each of 8 takes once in 8 uses and each of 4 once in 4. Later screens built with `Ui` are covered on arrival. The audit in milestone 6 walks each registered page and lists any enabled control that produces neither a cue nor an explicit `none`.

## Art direction

This item has nothing to see. It adds 0 triangles, 0 draw calls and 0 MB of texture, so no texture format or distance detail applies. Every picture must match the picture without the item. The approved reference is the current map, phone and HUD at pose Q below.

The sound direction is a small felt-tipped mallet on a short wooden bar, heard close and dry. It has no reverb, no voice, no synthetic sweep above 1.4 kHz and no recognisable melody. Rising means forward or gained. Falling means back or spent. Repeated means attention. Low means refused. These four rules must stay true for any cue added later.

Budgets, all chosen except the measured memory: 4.01 MB of sample data, 0 bytes of audio download, at most 20 KB of minified code and data, 1 extra audio context and 2 voices.

## Milestones

```json
[
  {"title":"Generate and master the seventeen cues","goal":"The recipe table, the pure render function and the bake tool produce 84 distinct takes that meet the loudness, peak, similarity and high-frequency limits, and the game builds the same takes in idle time."},
  {"title":"Play cues in the world through the interface bus","goal":"The service plays any cue while walking through the audio system at its set level, follows the player's volumes, picks takes from shuffled bags and records a trace through the QA hook."},
  {"title":"Sound the map while the world stays suspended","goal":"The menu line plays map open and close and any cue on the paused map, without resuming the game's audio context, and closes or suspends with the speaker, focus and engine."},
  {"title":"Map every control event to one cue","goal":"Hover, select, back, error, toggles, slider ticks and waypoint come from framework events and real input, with one cue per input, no touch hover and the fatigue rules applied."},
  {"title":"Connect the phone, money and notices","goal":"The handset and money cues follow their owners' events, line up with the pickup and stay silent where a till already sounds, and the unlock and notice calls work through the QA hook until their owners are built."},
  {"title":"Cover every screen and hold the budget","goal":"Every enabled control on every current page has a cue or an explicit none anywhere on the map, existing audio checks are updated and pass, and a long scripted session stays within the budgets."}
]
```

## Acceptance checks

Use this setup unless a check changes it. Run on Ralph at 960 × 540 with `?qa`. Set the start up as `tools/things/audio-mix-and-priorities/check.mjs` does, since replacing `Date.now` alone does not set the game's clock:

- Set `Date.now` to 2026-12-19T17:00:00Z, which is noon in Waterloo, and answer the `**/conditions` request with `{clock: epoch, report: null}`, where epoch is the same time.
- Set the stored value `waterloo.atmosphere.v1` to `{"sky":"Clear","minute":720}`.
- Replace `Math.random` with a generator seeded with 12345, and freeze as soon as `walk` is assigned.
- Wait for `walk.things.ready`, the body class `ready`, the loading screen's opacity to reach 0, `document.fonts.ready` and `walk.uiSounds.ready`.

The capture harness fields `when` and `seed` can take the pictures. Do not use the harness to time sound, because it replaces `performance.now` and `setTimeout` as well as the date.

- **Pose Q** is `walk.go(57.8, 58.1, 1.438, 0.084)` in Arts Quad: 57.8 m east, 58.1 m south, floor 5.207 m, yaw 1.438 and pitch 0.084 radians. Use the normal player camera.
- **Camera W** is the wide view at Q, taken by `walk.uiSounds.wide()`. It stands at (61.632, 7.267, 58.612) with a 76° vertical field of view and looks at the player's position raised by 1.2 m. It does not follow the player's aim. The position was calculated and nobody has seen the view. Before the first use, confirm that nothing blocks it, and otherwise move it round the player at the same distance and record the new position.
- **Pose L** is the library elevator at level 2, at (−25.07038, 6.788, 34.02171). `walk.go` alone cannot reach it. Do what `tools/things/audio-mix-and-priorities/routes.mjs` does: await `walk.mixQA.pose(-22.71, 39.35, 1.54, .14)`, take `r = walk.rooms.active`, call `walk.p.teleport(r.lift.x, r.y, r.lift.z, r.lift.angle)` and `walk.chase.place(r.lift.angle, .063)`, await `r.ready`, then call `walk.update(0, true)` and `walk.render()`.
- **Sound on** means click `#audio`, wait for the main context to be `running` and for its engine to be ready, press and release Shift once to create the menu line, then call `walk.uiSounds.reset({seed: 12345})`.

Pass means the numbers below. Where a check compares pictures, it compares the canvas and page after `walk.uiSounds.attach()` and after `walk.uiSounds.detach()`, on the same frozen frame, with no pixel channel differing by more than 2 of 255.

1. Milestone 1, bank. Run `node tools/things/interface-sound-set/bake.mjs --check`. Expect 17 cues, 4 × 8 + 13 × 4 = 84 takes, 1,002,624 frames and 4,010,496 bytes. Every set is within 1 LU of −28 LUFS, every take is within 1 LU and at or below −10 dBTP, the correlation is at most 0.96, and energy above 6 kHz is at most −25 dB. Run twice and get identical output.
2. Milestone 1, player view at Q. Load the game with the speaker off and wait for `walk.uiSounds.ready`. Compare every take in the browser with the Node output. No sample differs by more than 0.0001. No audio context has been created. The picture passes.
3. Milestone 1, edge case. Load with `uiSoundFault=render` added to the QA address, which sets `fault('render')` before generation starts. The map and every other feature start. Exactly one take, the first of `hover`, is missing and one message is logged. `ready` still resolves, and the trace lists 83 takes. From camera W the picture passes. From milestone 2 on, repeat it with sound on, call `play('hover')` seven times 1,000 ms apart and get each of the other seven takes once.
4. Milestone 2, player view at Q with sound on. Set the clock to 0, 1,000, 2,000 and so on, and call `play('select')` 16 times. Expect 16 rows on route `play`, each of 8 takes exactly twice and no take twice in a row. Pass the 16 rows to `mix` and the meter. The loudness is −42 ± 1 LUFS.
5. Milestone 2, volumes, camera W with sound on. Commit Interface at 50% and play `select`. Its level falls by 20 log10(0.25) = −12.04 ± 0.1 dB. Commit Master at 50% as well for −24.08 ± 0.1 dB. Mute Interface and play again. The result is `muted` and `mix` of that row is all zeros. Restore the levels with `#mix-reset`, then compare. The picture passes.
6. Milestone 2, edge case at Q. With the speaker off call `play` for the 15 control cues and `notice` once ordinary and once urgent. There are 17 dropped rows, no context and no error. Turn sound on and wait 1,000 ms. None of them plays late.
7. Milestone 3, player view at Q with sound on. Record `ctx.currentTime` for the main context, press M at 0 ms and press Escape at 1,000 ms. The trace has exactly `map-open` and `map-close`, both on route `menu`, each scheduled within 20 ms of its key event. After the main context first reads `suspended`, its time does not advance until Escape.
8. Milestone 3, camera W. Compare the set with the walking world. Call `walk.freeze(false)`, hold W for 5 s of real time from Q with the map closed, record the main context's output, meter it and freeze again. Report the world's LUFS beside −37 LUFS, the level of `urgent`. Pass if the world is louder. If it is not, lower all 17 levels by the same amount until it is, and record the new values.
9. Milestone 3, edge case at Q with sound on. Open the map, dispatch a window blur during `map-open`, wait 300 ms and focus again. The cue stops, the menu line reads `suspended` and then `running`, and nothing replays. Call `fault('resume')`, repeat and press Resume. The map closes normally, `map-close` is recorded as dropped and the next press creates or resumes the line. Turn the speaker off. The line is not running.
10. Milestone 4, one cue per input, at Q with sound on. Press M. With the mouse, move onto the first place row, move onto the second, stay for 1,000 ms, click `#conditions`, click `#returnMap` and click `#resume`, with 500 ms between actions, which is longer than the 400 ms `map-open`. Filter out `hover`. Expect `map-open`, `select`, `back`, `map-close`, and no more. Hover rows appear once for each new control the pointer entered, and none during the 1,000 ms stay.
11. Milestone 4, pins, at Q with sound on. Open the map. Feed `{pin: {ok: true}}`, then `{pin: {ok: false}}`, 500 ms apart. Expect `waypoint` and `error`. Then set a real pin. Arts Quad's own chart pin covers Q and a click there would travel, so choose a world point near Q for which `walk.hud.mark(x, z)` returns a destination and where `document.elementFromPoint`, at the matching point of the chart, returns `#full`. Click it, wait for `#depart` to be visible and expect `waypoint` once and no `select`. Click `#clearPin` and expect `back`.
12. Milestone 4, slider arithmetic. Open Time & weather with the clock fixed. Dispatch an `input` event with a new value on `#timeOfDay` every 10 ms from 0 to 1,000 ms, which is 101 events. Ticks play at 0, 70, 140 and so on to 980 ms, and 980 / 70 + 1 = 15. Tick k, counted from 0, is lowered by min(6, 0.5k) dB, so the first is 0, the seventh is 3 and the thirteenth to fifteenth are 6 dB. Dispatch one at 3,000 ms. It is lowered by 0 dB, because the last tick was 2,020 ms earlier.
13. Milestone 4, edge case, touch at 320 × 480 and 480 × 320 with sound on. Tap `#map`, `#conditions`, `#returnMap` and `#resume`, 500 ms apart. Expect `map-open`, `select`, `back`, `map-close` and zero `hover` rows. Then on desktop place a still mouse over the list and scroll the list by one row. Expect zero hovers. Record camera W before and after. The picture passes.
14. Milestone 5, phone, at Q with sound on. Press P at 0 ms and Escape at 1,000 ms. Expect `phone-raise` and `phone-lower` on route `play`. The largest sample of the final 90 ms of each `phone-raise` take lies between 240 and 260 ms. Call `walk.ui.seek(240)` and compare the phone's top with its position at `walk.ui.seek(400)`. They agree within 1 CSS pixel, so the tap and the rest coincide. Press P, then M 500 ms later. M gives no row, because the phone ignores it. Choose the phone's Map app. It gives `map-open` only, on route `menu`.
15. Milestone 5, money and notices, camera W with sound on. Feed, 3,500 ms apart, deltas in cents of cash +2,000, card −450, cash +2,000 with card −2,000, −450 with an entry owned by `food-counter`, and +500 with the request kind `open`. Expect `money-in`, `money-out`, then nothing three times. Feed the first receipt again and get nothing. Then use the real ledger: call `walk.city.money.adjust(n)` with n 2,000 cents above the player's present cash, and get `money-in` once. Feed `unlock` and get `unlock`. Detach, attach and compare. The picture passes.
16. Milestone 5, edge case at Q with sound on. With the clock fixed, feed an ordinary notice at 0 ms, a different ordinary one at 1,999 ms, another at 2,000 ms and an urgent one at 2,100 ms. Expect `notify`, a drop, `notify`, then `urgent`, which stops the second `notify`. Feed the same urgent id at 6,000 ms and get nothing.
17. Milestone 6, coverage. Run `tools/things/interface-sound-set/check.mjs --audit` at Q and at pose L. This milestone delivers the tool. It opens every page in the Coverage table with the player camera and triggers each enabled control on a fresh load, except external links, which it stops from navigating. The list of controls with neither a cue nor `none` is empty. Report `unlock` and `notice` as waiting for their owners if those are not built.
18. Milestone 6, across the map. Repeat check 7 after travelling to each `nav [data-place]` destination, with one capture from the player camera and one from the wide offset used by camera W. Every place gives the same two cues at the same gains. Choosing a destination gives `select` and no `map-close`, at departure or on arrival. Away from Q the wide camera keeps the same offset from the player, and its view may be blocked. That does not fail this check, which compares sounds.
19. Milestone 6, long session. With the clock fixed, request 600 hovers 100 ms apart. All 600 play, since 100 is more than 90, and each of 8 takes plays 600 / 8 = 75 times. After the first 12 every one is lowered by 6 dB. Voices never exceed 2, contexts stay at 1 and the count of registered handles is the same after 60 and after 600.
20. Milestone 6, performance at Q. Dispatch 10,000 synthetic hover and commit requests to the resolver with output stubbed. The total is at most 200 ms, or 0.02 ms each. During generation the longest task belonging to this item is at most 10 ms. Then render 300 frames with `walk.step(1/60)` with the item attached and idle, and 300 with it detached, alternating three times. The median difference is at most 0.1 ms, and draw calls and triangles are identical. All these limits are chosen and none has been measured. First run the detached case twice and record the difference between the two runs. If that is above 0.1 ms, use more frames until it is not.
21. Milestone 6, regressions and restart. Run the updated files in the tools table. Each passes. Call `walk.things.stop()` with a cue sounding and the map open, then `restart()`. The old menu line is `closed`, no listener from the first run adds a trace row, and check 7 passes again.
22. Milestone 6, listening. A person or an agent with audio plays all 17 cues in table order at 100%, first over the world at Q, then in the library at pose L, and then on the paused map. Without seeing the names, they sort `select`, `back`, `error`, `money-in`, `notify` and `urgent` by meaning after hearing each twice. Pass with at least 5 of 6 right and no cue described as harsh or startling. Record who listened and on what device. If nobody can listen, record the check as not done and never as passed.

## Out of scope

- Ringtones, message tones, vibration, camera shutter, keyboard taps and lock clicks belong to `phone-ringtones-and-tones`.
- Emergency alert tones belong to `emergency-alerts`. The queue, banners, history and suppression belong to `notification-system`.
- The Audio level controls and their storage belong to `audio-mix-and-priorities`. The settings screen and its 660 Hz test tone belong to `settings-menu`.
- Routes and waypoints on the ground and minimap belong to `waypoints-and-gps-route`. The phone's lock state and screens belong to `phone-shell` and its animation to `phone-in-hand`.
- Tills, fare validators, elevators, doors and transit chimes keep their existing owners.
- Controller rumble belongs to `gamepad-support`. Recorded or licensed replacement files belong to `sound-asset-pipeline`.
