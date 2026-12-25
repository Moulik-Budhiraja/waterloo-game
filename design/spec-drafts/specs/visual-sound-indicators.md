# Visual sound indicators

## Summary

A player who turns this option on sees a ring of small marks around the crosshair. Each mark sits in the direction of an important sound and carries a symbol for its type: footsteps, a horn, a bell, a siren, an alarm, a train or crossing, breaking glass, a crash, a voice, a blast or a barking dog. The mark follows the sound as the player turns, is larger when the sound is near, and gains a small chevron when the sound is well above or below. Footsteps appear only for people close by who are outside the picture, so somebody walking up behind the player is noticed. The option is off until the player chooses it, is saved on the device, and works while the game is muted. It draws nothing in the 3D scene and changes no rule of the game.

## References

No video could be played on the computer where this was written, so no footage was timed. Every duration below is marked "chosen". The builder must not describe them as measured from Fortnite.

- [How Fortnite's Visualize Sound Effects shows the direction of selected sounds](https://gamingaccessibility.org/how-fortnites-visualize-sound-effects-shows-the-direction-of-selected-sounds/), 5 August 2026. A cue to the left points to a source on the left and moves as the player turns. Types have different symbols. It covers selected sounds only, gives no distance in metres, and does not say whether a source is above or below. Take the direction rule and the small selection. Improve on the missing height.
- [Feature highlight: Fortnite's sound visualizer](https://accessibility-labs.com/feature-highlight-fortnites-sound-visualizer/), date not shown, read 24 December 2026. The display is a circle centred on the crosshair. Icons are about 22 to 24 pixels at 1080p, change size and brightness with distance, and stack in a column when several share a direction. It reports contrast as low as 1.5:1 and recommends larger icons with a backing. Take the size change and the stacking. Avoid the weak contrast.
- [Visual sound effects in Fortnite](https://www.esports.net/news/fortnite/visual-sound-effects-fortnite/), 20 October 2024. The option is in the Audio settings and is off by default. Shots and explosions are orange or red, chests gold, and footsteps, animals and vehicles white. Take off by default and the idea of three colour groups. Our shapes, not the colours, carry the meaning.
- [Fortnite visual audio debate](https://www.timesofgames.com/news/fortnite-visual-audio-debate/), 11 June 2026. An update made far icons more transparent and halved the detection radius for footsteps, vehicles and chests. Deaf players then had less time to react and found the icons harder to follow. Take the lesson: do not fade marks with distance.
- [Games that show directional sound effects on screen](https://gamingaccessibility.org/4-games-that-show-directional-sound-effects-on-screen/), 30 July 2026. Hogwarts Legacy puts icons on a wheel around the character and lets the player change their size. Take the size choice.
- [Xbox Accessibility Guideline 103](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/103), updated 2 December 2026. Sounds critical to play should also have a visual graphic that shows their type and direction. Colour alone must never carry information.
- [WCAG 2.2, non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), updated 16 November 2026. Graphics needed to understand content have a contrast of at least 3:1 against adjacent colours.
- Project specs: [subtitles and captions](subtitles-and-captions.md), [HUD core readouts](hud-core-readouts.md), [crosshair and target feedback](crosshair-and-target-feedback.md), [vehicle audio](vehicle-audio.md), [surface footstep foley](surface-footstep-foley.md) and [settings menu](settings-menu.md).
- Code read on 24 December 2026: `src/sound.ts`, `src/map-settings.ts`, `src/crowd.ts`, `src/things/audio-system/` and `src/things/subtitles-and-captions/`.

## Player experience

The player opens the map, presses CC, opens Sound marks and turns them on. A small still ring on the page shows what the marks look like, and a list names each symbol. Back in play nothing is drawn while nothing important is heard. There is no empty circle around the crosshair.

The player walks along the trail and a cyclist rings a bell behind. At once a dark disc with a white bell appears below the crosshair, with a small point on its outer edge aimed away from the centre. Below means behind, because the top of the ring is straight ahead. The player turns left to look, and the mark swings round the ring until it is at the top. It fades soon after the bell stops.

On a quiet street somebody walks up from behind. Two soles appear at the bottom of the ring while the person is still outside the picture. They go away once the person can be seen. On a busy path the ring does not fill with feet, because at most two people are marked and people walking away are left out.

An ambulance two streets off gives a smaller mark with an orange symbol, which grows as it comes closer. If a horn sounds in the same direction, its mark stacks outside the siren's, so both stay readable and both still point the right way.

A good version tells the player where to look without being read. A bad version keeps an empty circle on screen, blinks with every sound, hides behind bright snow, marks the player's own feet and horn, jumps when the camera tilts, or marks a door that the player has just opened.

This item has no action, press or wait in play. It grades nothing about the player.

## Behaviour and numbers

All sizes are CSS pixels. Bearings are degrees clockwise from the direction the camera faces, seen from above. A bearing of 0 is ahead and is drawn at the top. A bearing of 90 is right.

### Which sounds have a mark

The captions feature already gives every described sound one of 24 categories. Fifteen have a mark and nine do not.

| Mark | Categories | Colour group | Priority |
|---|---|---|---|
| Blast | `shot`, `explosion` | orange | 1 |
| Siren | `siren` | orange | 1 |
| Alarm | `alarm` | orange | 1 |
| Rail | `rail`, `crossing` | orange | 1 |
| Horn | `horn` | gold | 2 |
| Glass | `glass` | gold | 2 |
| Crash | `impact`, `collision` | gold | 2 |
| Voice | `shout`, `cry` | gold | 2 |
| Footsteps | `footsteps`, and the walkers described below | white | 3 |
| Bell | `bell` | white | 3 |
| Dog | `bark` | white | 3 |

The nine without a mark are `door`, `elevator`, `validation`, `refusal`, `call`, `hearing`, `transit`, `purchase` and `other`. They follow the player's own action or have their own display. Ordinary speech has no mark either. The captions feed sends speech only when its category is `shout`.

A sound has no mark in these cases:

- It has no position in the world.
- The player made it (`own`, defined under Interfaces). Until vehicle-audio gives the player's horn the role `player`, a horn within 3 m horizontally while the player drives also counts as the player's own. The value is chosen because the horn of the player's own car is always closer than that. The present vehicle-audio spec attaches every horn as `{category: 'horn', eventId}` with no role, so the 3 m rule stays until that spec and its code add the role.
- It is too quiet. A mark starts at a `level` of 0.005 or more and is treated as ended below 0.004. Both are chosen, at −46 and −48 dB, so that a mark never points to something nobody could hear.

`level` does not include the volume sliders. In the audio system, a point source with full level inside 2 m and reach R has distance gain `2 ÷ max(2, d) × clamp(4 × (1 − d ÷ R), 0, 1)`. A wall multiplies it by 0.25. For a horn with source gain 1 and R = 64 m, the last part of the curve is 8 ÷ d − 0.125. It meets 0.005 at 8 ÷ 0.130 = 61.5 m in the open and at 8 ÷ 0.145 = 55.2 m behind a wall, where 0.02 is needed. For a bell with R = 30 m the distances are 8 ÷ 0.2717 = 29.4 m and 8 ÷ 0.2867 = 27.9 m. At 0 m the gain is 1, and at R it is 0.

### Footsteps of other people

Residents' footsteps have no sound today. The planned surface-footstep-foley adds the sound but keeps ordinary steps out of captions. So this item watches the walkers itself, in `src/things/visual-sound-indicators/steps.ts`.

Until foley ships the mark therefore shows a real person's step that a hearing player cannot yet hear. This is chosen so that the main use of the ring works at once. It needs no sound engine.

Only `ctx.people.selected` is watched. It holds at most 43 residents on desktop and 26 on mobile, less the places that `homes` reserves. These people are outside that list and make no footstep marks: residents drawn inside homes, station officers, lawn game opponents, trail cyclists and bodies made by activities.

1. In each update, read `ctx.people.selected`. A walker counts one step for each 0.81 m of horizontal travel, which is the stride foley uses for residents.
2. A first sample, a move of more than 1 m in one update, or an absence of more than 0.5 s restarts the count without a step. The list is replaced about every 0.228 s with new objects, so keep the count by resident ID.
3. Residents who are seated, riding, in a lift, hidden, down or held by physics make no steps. Read this from the resident's `seat` and `action`, `crowd.guidance` (`inLift`), `crowd.encounters.active`, `encounters.unavailable?.(id)`, `body?.controlled` and `group.visible`.
4. At a step, the walker is eligible when all of these are true: horizontal range from the player is 8 m or less; the point 1 m above the walker's feet is outside the gameplay picture; and either the range is 3 m or less, or it has shrunk by at least 0.3 m/s since the last step, or since the first sample when there is no earlier step.
5. Of the eligible walkers take the four nearest and ask the audio geometry for the obstruction between the player's ear and that point. `sound.service.geometry.trace(ear, point)` returns the strength as a number and works without an engine. A strength of 1 is a wall or floor and rejects the step. Glass is 0.5 and a timber door 0.75, and both let it pass.
6. The two nearest that remain have marks. Another walker takes a place only when it is at least 1 m nearer, so equal walkers do not swap.

The mark follows the walker between steps. When the 1 m point enters the picture, the mark starts its fade at once. All limits here are chosen. Eight metres gives 8 ÷ 1.4 = 5.7 s of warning at 1.4 m/s, a round figure just below the 1.436 to 1.483 m/s that residents walk on their routes, and two marks keep a crowd readable. With foley present, use its `onStep` events in place of rule 1 and keep rules 2 to 6. A `footsteps` signal in the captions feed is accepted only while its `framed` is false.

A person directly behind the player but between the player and the camera is already in the picture and has no mark.

### Direction and height

- **Bearing.** Take the horizontal direction from the ear to the source, and compare it with the camera's horizontal right vector. Do not use `right` and `forward` from the cue. `forward` there is measured along the tilted camera. A point 1.6 m below the ear and 1 m behind, with the camera pitched 0.78 rad down, gives −0.711 + 1.6 × 0.703 = +0.41, which would draw feet behind the player as ahead.
- **Overhead.** Within 0.6 m horizontally a bearing is unstable. Keep the last bearing of that mark. If it has none, show no mark until the range exceeds 0.6 m. Chosen as about one step.
- **Height.** Show an up chevron when the source is at least 1.5 m above the ear, and a down chevron when it is at least 3.0 m below, and in both cases only when it is at least 10 degrees above or below the horizontal. The ear is 1.6 m above the feet. With storeys of 3.5 m, feet upstairs are at 3.5 − 1.6 = +1.9 m, feet on the same floor at −1.6 m, and feet downstairs at −5.1 m, so the limits separate the three. A chevron already shown stays until the source is 0.3 m inside the limit. All chosen.

The mark uses the latest bearing in every update. It is not smoothed, because the direction must stay true during a fast turn. In ordinary walking `src/main.ts` updates the features first and moves the chase camera after them, so the audio pose and the mark are normally one update behind the picture. That is 16.67 ms at 60 frames per second. On a snap the camera moves first and the pose is current. Do not add a second camera calculation to hide this.

### Timing

All values are chosen. The clock is `performance.now()`, as in captions. The item draws in its own `update` and also when a signal arrives. Both are needed: features are not updated on a snap, while the game is frozen, or while it is paused, travelling or showing a lift.

| Event | Rule |
|---|---|
| Start | Full opacity in the same update as the signal. Scale goes from 1.25 to 1 over 100 ms, linearly. |
| While the sound lasts | Steady. No pulsing or blinking. |
| End | Hold until 600 ms after the start if the sound was shorter, then fade to nothing over 300 ms, linearly. |
| Step | Hold 900 ms after the latest step, then fade over 300 ms. |
| Walker enters the picture | Fade over 300 ms at once. |
| Reduced motion | No scale change and no fade. The mark disappears at the time when the fade would begin. |

At 1.4 m/s steps come every 0.81 ÷ 1.4 = 579 ms, so the hold keeps the mark steady. It stays steady down to 0.81 ÷ 0.9 = 0.9 m/s. A slower walker's mark fades partly between steps, which is acceptable for somebody almost standing. A sound of 448 ms, like the bell, shows for 600 ms and is gone at 900 ms.

A new sound of the same mark type within 20 degrees of an existing mark joins it. The joined mark keeps its onset, uses the bearing, size and height of the nearest source, and ends with the last one. At 20 degrees they join and above 20 they stay separate. A joined pair splits only when the difference passes 25 degrees.

### Size and place

- **Disc.** Diameter D = 30 − 8 × clamp((d − 10) ÷ 50, 0, 1), where d is horizontal range in metres. This gives 30 at 10 m or less, 26 at 35 m and 22 at 60 m or more. Large multiplies every length of a mark by 1.5, giving 45 to 33. The type's symbol is 0.72 D across, so 21.6 to 15.8, close to the 22 to 24 pixels reported for Fortnite.
- **Point.** A triangle 6 high and 8 wide on the outer side of the disc, aimed along the bearing.
- **Ring radius.** To the centre of a disc: r = clamp(0.16 × the shorter window side, 56, 180), plus 10 for Large. This gives 86.4 at 960 × 540, 172.8 at 1920 × 1080, and 56 at 320 × 480 and 480 × 320.
- **Clear centre.** The HUD keeps a 44 × 44 square clear for the crosshair, whose corners are 31.1 from the centre. The nearest disc edge at the smallest permitted radius is 48 − 15 = 33 for Normal and 58 − 22.5 = 35.5 for Large. Both are outside it.
- **Lanes.** Place marks by priority, then range, then age. Each goes to the innermost lane where its disc is at least 2 from every placed disc. Lanes are 38 apart, or 57 for Large. There are up to three, and a lane is used only if its outer edge is within half the shorter window side less 4. At 480 × 320 the third Normal lane reaches 56 + 76 + 15 + 6 = 153, inside 156. The second Large lane reaches 66 + 57 + 22.5 + 9 = 154.5, and a third would not fit.
- **Limit.** At most 8 marks. A mark without a place, or beyond the eighth, is not drawn but is kept, and appears when there is room if its sound still lasts. A drawn mark is replaced only by one of a better priority or one at least 1 m nearer.
- **Other panels.** Compare each mark's box with the rectangles in `ui.read().occupied`. It has no crosshair entry today; if the crosshair feature later reserves one, leave that one out. `ui.read()` measures about 20 page elements, so call it only after a `ui.subscribe` event or a resize and keep the rectangles between. If they overlap, move the mark inward along its bearing in steps of 4 to a radius of 48 (58 for Large) until it is clear of the panel and other marks. If no place is clear, a mark in the first lane stays where it was, beneath the panel, and a mark in an outer lane is not drawn.

Range changes only the size, never the opacity, so a distant siren is as easy to see as a near one.

### Settings

The page is reached by map, CC, Sound marks. It has these controls in this order.

| Control | English | French | Values, default first |
|---|---|---|---|
| Switch | Sound marks | Repères sonores | off, on |
| Choice | Size | Taille | Normal / Normale, Large / Grande |
| Switch | Footsteps nearby | Pas à proximité | on, off |
| Button | Reset | Réinitialiser | restores the three defaults |

Above them a still ring 160 × 160 shows footsteps at 180 degrees, a siren at 270, a horn at 45 and a bell at 100. It changes at once with Size and Footsteps, and is drawn at 35% opacity while the switch is off. The sample ring uses a radius of 56 and leaves out outer lanes.

Under the controls is a list of the 11 symbols with their names: Blast / Détonation, Siren / Sirène, Alarm / Alarme, Train or crossing / Train ou passage, Horn / Klaxon, Breaking glass / Bris de verre, Crash / Choc, Shouting / Cri, Footsteps / Pas, Bell / Sonnette, Dog / Chien. One line of help follows: "Marks also work while the game is muted. Sounds set to 0 in Audio have no mark." In French: "Les repères fonctionnent aussi quand le jeu est muet. Un son réglé à 0 dans Audio n’a pas de repère."

### Playing with sound off

Game sound starts off, and with no sound engine there are no signals. Players who need this ring often play muted. So `src/sound.ts` gains `listen()`, which takes a hold and returns its release. While a hold exists the engine runs and the service gate is open, but the output gain stays 0 unless the speaker button is on. The speaker button, its label and the `audio` class on the page do not change.

Turning the switch on is a click, so the engine may start at once. After a reload with the switch saved on, browsers refuse audio before a gesture. Take the hold at once if `navigator.userActivation.hasBeenActive` is true. Otherwise wait for the first `pointerup` or a `keydown` other than Escape, because a touch `pointerdown` does not count as a gesture. Never create the engine earlier: a pending engine fails after 15 s with `Audio load timeout`. Marks for walkers do not need the engine and work before that.

`Sound` can create an engine only when both its service and `sound.assets` exist. The second comes from `sound-asset-pipeline`, so this item requires that feature.

With no hold, `Sound` behaves exactly as today. With one, the engine loads the same sound files and costs the same frame time as normal sound. Captions also receive cues, so captions that are switched on now appear in a muted game. That is wanted.

## States and edge cases

**States of a mark.** Waiting (kept but not drawn), shown, holding, fading, gone. A signal `start` creates it. An `update` for an unknown token also creates it, because the captions feed does not replay sounds that began before this item subscribed. An `end` for an unknown token is ignored. A new token during a hold or fade follows the joining rule and returns the mark to full opacity.

**Turning on in the middle of a sound.** The item subscribes at setup and keeps its table while the option is off, but draws nothing. Turning it on during a siren shows the siren in the next update.

**Hidden times.** The ring is hidden while the page body has `paused`, `flying`, `lifting`, `reading` or `ui-modal`. Do this with a CSS rule on those classes, as `src/main.css` does for `#crosshair`, because no feature update runs while the map or a lift is open. Unlike the crosshair, the ring stays for `in-call` and `free-cursor`. It is also hidden while `HudReadouts.read().reviewHidden` is true, taken from a HUD subscription; only `suppress()` sets it. Do not use `suppressed`, which is also true during Laurel duty, when the crosshair still shows. Marks for one-shot sounds that end while hidden are dropped. Sounds still active afterwards are shown at once, without the start scale. Captions send `end` for all sounds when the map opens or the window loses focus, and new sounds start afterwards.

**Driving, transit, swimming, conversations.** The ring stays, centred on the window. It does not need a visible crosshair, so it also works on touch screens.

**Travel.** Features are not told about a snap, and a snap also happens without travel, for example when a check turns the camera. So compare the player's position between two draws. A jump of more than 10 m drops held and fading marks and all step counts, and places sounds that are still active anew. Ten metres is chosen: the largest ordinary move in one update is about 45 m/s × 0.084 s = 3.8 m. Travel by the map also ends every caption signal. `walk.go` does not: there the audio system drops one-shot sounds and continues loops.

**Walls, glass, doors and floors.** For sounds, the audio system's walls lower `level`, which can remove a mark but does not move it. The bearing is always the straight line to the source, not to the doorway through which it is heard. For steps, use rule 5.

**Volume.** Changing a slider between 1 and 100% changes no mark. At 0 the audio system plays no cue and the mark ends. If the 48-voice limit drops a sound, it has no mark.

**Time, weather and season.** Rain, snow, night and glare change nothing in the rules. The disc and rim keep contrast in all of them.

**Language or window size changes.** Text is resolved again, and the geometry is recalculated on resize in the next update.

**Failure.** If one mark throws while being placed, remove it, log one warning and continue. The signal handler must catch its own errors, because captions permanently removes a listener that throws. An error that escapes `update` releases this feature and everything that depends on it for the session. An error that escapes `setup` is worse: it stops every feature and shows the game's failure page. So the settings page is created in its own `try` block; if it throws, log one warning and use the saved record without a page. If the audio engine fails to start under `listen()`, keep the hold, show marks for walkers only, and try again at the next click on the switch or the speaker, or after a reload. A result from an engine that has been replaced is ignored, as `Sound` does today through its check of `this.engine`.

**Stop and restart.** Stopping releases the captions subscription, the HUD subscription, the settings section, the `listen()` hold and the page listeners, and removes the element. If the speaker is off, releasing the last hold does what the speaker button does: an engine that is still loading is reset, and a running one becomes inactive, fades to 0 and suspends after about 165 ms. It is not destroyed.

A full host stop also closes the engine and disposes the audio service, so every registered sound is gone and its owner must register it again. On restart `sound-asset-pipeline` starts the engine only if the speaker was on; this item takes its hold again if its option is on. It starts with an empty table. Captions sets up first and replays the active cues before this item subscribes, and a still siren sends no further update, so the current state must be available on request; see `activeSignals` below.

**Saved state.** Device scope, version 1, exactly `{on: boolean, size: 1 | 1.5, steps: boolean}`. Reject missing, extra or unknown values and use the defaults. The host's save store protects a record it cannot accept: the stored text stays as it is, writes are refused, and later choices last only for the session. If storage refuses the write, keep the choice for the session. Marks are never saved.

## Interfaces

### Provided

The feature `visual-sound-indicators` is a Thing in `src/things/visual-sound-indicators/`. It requires `ui-framework`, `localized-text-system`, `audio-system`, `sound-asset-pipeline`, `subtitles-and-captions` and `hud-core-readouts`. Suggested files are `thing.ts`, `index.ts` (types and pure rules), `steps.ts`, `layout.ts`, `symbols.ts`, `menu.ts`, `messages.ts` and `style.css`.

- `settings()` and `configure(patch)` read and change the record.
- `read()` returns the current marks as `{type, bearing, range, height, lane, opacity, drawn}` for tests. It contains no person or source name.
- It adds no saved field to the world and sends no event. No wishlist item depends on it.

### Changes to subtitles-and-captions, which is built

Add these read-only fields to `Signal`. They are filled in `session.ts` from the cue and the audio pose, and are undefined when the cue has no position, except `own` and `level`.

| Field | Meaning |
|---|---|
| `own` | the description's role is `player` |
| `framed` | the source point is inside the gameplay picture, from the session's existing `visible` test |
| `level` | source gain × distance × walls, without master, bus, policy, duck or crowd factors |
| `bearing` | degrees, 0 to below 360, measured horizontally |
| `range` | horizontal metres |
| `rise` | source height less ear height, in metres |

Include them in the comparison that skips unchanged updates, and make `reproject()` send an update when only `framed` changed. Today `reproject()` handles only sounds that have a caption row, so extend it to every active positioned signal. The audio system supplies `level` as a new optional field on `Cue`, set in `publish` from `e.target.gain × e.s.gain`.

Add `activeSignals(): readonly Signal[]`, which returns the latest signal of each active sound. Read it once after subscribing. Calculate `bearing` as `atan2(δ·right, δx × right.z − δz × right.x)`, where δ is the horizontal offset. With the camera facing north, right is (1, 0), and a source 5 m north has δ = (0, −5), giving atan2(0, 5) = 0. A source 5 m south gives atan2(0, −5) = 180 degrees.

The existing test that a signal contains none of the words resident, secret, private, owner, position, speaker, key and speech still passes with these names. Captions keep their own arrows, which use the tilted camera. When the player looks steeply down, a caption arrow and a mark can therefore disagree for a sound at ground level. The mark is right, and the captions item owns that correction.

### Changes to `src/sound.ts`

`listen(): () => void` as described. `sync()` makes the engine active when `enabled` or a hold is present, with its other conditions unchanged, and ramps the output gain to 1 only when `enabled` is also true. `enable(false)` suspends captions and resets a pending engine only when there is no hold. `failed()` still resets the engine and clears `enabled`, and leaves holds in place. `listen()` shares the engine creation in `enable()` without setting `enabled`.

### Settings page

`src/map-settings.ts` accepts one section today, held by the audio mix, and a second throws. The [crosshair spec](crosshair-and-target-feedback.md) defines the extension to several sections: an ordered list, one open at a time, `takeSection()` takes all, and a repeated entry button is refused. Whichever item is built first makes that change, exactly as written there. If it is not in the code when milestone 4 starts, milestone 4 makes it before adding the page. The entry button here is `#vsi-open` with the label Sound marks. When settings-menu ships, it takes the section into Accessibility and its builder removes the map page.

Register the texts in `localized-text-system/messages.ts` in the same way as `hud-core-readouts/messages.ts`.

### Who makes each sound

This item plays nothing. A mark appears by itself when the owner attaches the category to its sound.

| Mark | Producer | State today |
|---|---|---|
| Bell | `Stage.ring`, used by the trail cyclist | live |
| Footsteps | this item's walkers, later surface-footstep-foley's `onStep` | live from milestone 2 |
| Horn, Crash | vehicle-audio, and traffic-driver-ai for drivers | specified, not built |
| Glass | vehicle-audio, breakage-and-debris, destruction-and-fire-sounds | not built |
| Siren | emergency-lights-and-sirens | not built |
| Alarm | alarms-and-security-sounds | not built |
| Rail | transit-onboard-and-stop-audio, freight-train-night-audio, crossing-signal-audio | not built |
| Voice | resident-voice-barks | not built |
| Dog | animal-vocal-sounds | not built |
| Blast | gunfire-and-explosion-sounds | not built |

Each producer calls `captions.attach(owner, key, {category, eventId, role?})` with the key of its positioned sound, and uses the role `player` for a sound the player makes. It must attach before the sound starts, because `attach` throws when the key is already attached or playing. Nothing else is needed.

### Existing code affected

| User | How it keeps working |
|---|---|
| `tests/subtitles-and-captions.test.mjs`, signal traces | Phases and tokens are unchanged. Add cases for the new fields. |
| `tests/audio-system.test.mjs`, `tests/audio-mix-and-priorities.test.mjs` | `Cue.level` is optional and additive. A test that compares a whole cue gains the field. |
| `tools/things/audio-mix-and-priorities/preferences.mjs` line 28 | It expects no engine before sound is enabled. With the option off by default there is no hold, so this stays true. |
| `src/things/sound-asset-pipeline/thing.ts`, `src/things/voice-pipeline/thing.ts`, `src/main.ts` line 806 | They test `enabled` or `engine.active`. While listening they behave as with sound on. |
| `audioQA` reset in `src/main.ts` line 1318 | `enable(false)` followed by a host stop also releases the hold. |
| `tools/things/subtitles-and-captions/fixture.mjs` | It forwards the live service, so it gains the fields and `activeSignals` without a change. |
| `ui-framework`, `settingsCommand` | It still sends commands to the open section. |

Nothing is deleted, moved or replaced.

### Test control

Milestone 1 adds `walk.soundMarksQA`, a getter in `main.ts` beside `audioQA`, only on localhost with `?qa`. Its state is lost on reload. After `walk.things.restart()` read the getter again. Features are not updated while the game is frozen, so `reset`, `clock(ms)`, `signal`, `walker` and `snapshot` each run one complete item update and draw before they return.

- `reset({settings?, walkers?, feed?})` clears marks and counts and uses the settings for the session without saving. `walkers` is `'live'` or `'probe'` (from milestone 2). `feed` is `'live'` or `'probe'`. With `probe` the real source is ignored.
- `configure(patch)` changes the settings and saves them, exactly as the page does.
- `clock(ms)` sets the item's clock. `clock()` returns it to real time. Time starts at 0 after `reset`.
- `signal({phase, token, category, bearing, range, rise, level, framed, own})` passes a signal through the same handler as the feed. Defaults are range 8, rise 0, level 1, framed false and own false.
- `play(category, {forward, right, up, reach, seconds, role})` registers a real 440 Hz tone on the `effects` bus with source gain 1 at that offset in metres from the player's ear and returns its release. It attaches the category through captions first, then registers the sound, starts it as a loop, calls `walk.update(0, true)`, and stops it after `seconds`. A loop is used because a one-shot is dropped when the map opens or the player is moved. A loop comes back when the map closes, with a new token and a new `start`. This uses the game's audio path from end to end and needs a ready engine.
- `walker(id, {forward, right, vForward, vRight})`, from milestone 2, adds a walker without a body, in metres and m/s relative to the player's pose at that moment. It moves with the test clock in steps of 1/60 s, passes through rules 1 to 6 and is not drawn.
- `suppress()` holds `HudReadouts.suppress('visual-sound-indicators-qa', 'check')` and returns its release. `walk.hud` is the older HUD and does not offer this.
- `wide(on)` renders the canvas with a second camera, as `textProbe.camera` does in `tools/things/localized-text-system/fixture.mjs`: one fifth of the way from the gameplay camera to a point 1.4 m above the player's feet, then 0.35 m up, 76 degrees, aimed 1.2 m above the feet. The gameplay camera is not changed.
- `snapshot()` returns `read()`, each drawn box, the ring radius and the numbers of element writes and geometry queries since `reset`.
- `measure()`, from milestone 5, returns timings as described in check 16.

## Coverage

The ring has one instance and works at every place the player can reach, in Waterloo and Kitchener, indoors and outdoors, because it uses offsets from the player. It places nothing in the world. Every one of the 24 caption categories has a row in one table in `index.ts`, with 15 shown and 9 marked as not shown. The table is typed as a record over `Category`, so a new category fails `npm run check` until somebody decides.

There are 11 symbols. How often each appears follows the sounds in the world and is not set here. At first, only bells and footsteps occur in ordinary play. On desktop up to 43 residents are watched and on mobile up to 26, which are the limits of `crowd.selected` before the places reserved for homes are taken away.

`tools/things/visual-sound-indicators/coverage.mjs` lists each category, its mark and each place in `src` that attaches it. A category with no producer is reported and is not an error.

## Art direction

**Shape.** Each mark is a disc filled with #172222 at full opacity, with a white rim 1.5 wide inside its edge and the point outside it in the same white. The symbol is a solid shape in the group colour. The disc makes the mark readable over any picture. For every grey background the better of the dark fill and the white rim has a contrast of at least 4.06:1, the worst case being #7e7e7e, which passes the 3:1 of WCAG.

**Colours.** White #ffffff has 16.30:1 against the disc, gold #ffcf36 has 11.05:1 and orange #ff9a6b has 7.83:1. The colours repeat the priority. The shapes carry the type, so the marks work without colour.

**Symbols.** Draw original shapes on a 24 × 24 grid with no line or gap thinner than 2 units, which is 2 × 15.8 ÷ 24 = 1.3 pixels at the smallest size. Do not trace Fortnite's icons or an emoji font.

- Footsteps: two shoe soles, one higher than the other.
- Horn: the side of a flared horn with a round bulb.
- Bell: a dome bell with a clapper.
- Siren: a beacon dome on a base with three short rays above.
- Alarm: a triangle with an exclamation mark cut out.
- Rail: two crossed boards.
- Glass: a square pane with a jagged piece missing from one corner.
- Crash: a star with eight uneven points.
- Voice: a head in profile with an open mouth and two arcs.
- Blast: a round centre with six wedges flying outward.
- Dog: a dog's head in profile with an open mouth.

When a chevron is shown, the symbol shrinks to 0.55 D and the chevron, 8 wide and 5 high in white, sits inside the disc at its top or bottom.

**Drawing.** Use one fixed container directly after `#crosshair`, with `aria-hidden="true"`, no pointer events and `forced-color-adjust: none`. Do not give it a z-index above menus or captions. Keep a pool of eight SVG elements, each with a disc, a symbol, a point and a chevron, so 8 × 5 = 40 elements. Move and fade them only through `transform` and `opacity`, and write a value only when it has changed. Screen readers use captions, which already give the type and direction in words.

**Budget.** There are 0 triangles, 0 draw calls, 0 MB of textures and no texture format, because nothing is drawn in WebGL. The symbols are path data of 6 KB or less before compression. There is no reduced version at a distance, so the comparison of detail levels does not apply. The processor limit is 0.10 ms per update at the 95th percentile with 43 walkers and 8 marks, chosen as 0.6% of a 16.67 ms frame. It has not been measured. In milestone 2 the builder must first measure one `geometry.trace` at Q and at L. If four traces in one update do not fit in the limit, do at most one per update and let the other steps wait for the next updates.

**Reference beside it.** The approved captions band is the reference for the dark colour, gold and rim weight. Place both in one screenshot at the first milestone.

## Milestones

```json
[
  {"title": "Marks around the crosshair for real sounds", "goal": "Extend the captions signal and the audio cue, and build the disc, point, 11 symbols, bearing, height, size, timing and test control, so that a real positioned sound shows a mark that stays true while the player turns."},
  {"title": "Footsteps behind the player", "goal": "Watch nearby residents outside the picture and mark the steps of the two nearest who are close or approaching, with walls, floors and visibility respected."},
  {"title": "Many sounds on a small screen", "goal": "Add joining, lanes, priority, the limit of eight and the avoidance of HUD panels, so that busy scenes stay readable on desktop and phone."},
  {"title": "Settings and playing muted", "goal": "Add the Sound marks page with its preview and symbol list, the saved record, and the silent listening hold in the sound engine."},
  {"title": "Every category across the map", "goal": "Finish hiding, travel, restart and failure handling, the category coverage report and the performance measurement, and confirm the live bell at distant places on the map."}
]
```

## Acceptance checks

**Common setup.** Run on Ralph in Chrome with Metal, device scale 1, with `?qa`. None of these checks has been run. Use the setup in `tools/things/subtitles-and-captions/check.mjs`: `Date.now` at 2026-12-19T17:00:00Z, `Math.random` seeded with 12345, and a frozen game. Replacing `Date.now` alone is not enough, because `src/weather.ts` corrects the game clock from the `/conditions` reply. So answer `**/conditions` with `{clock: <the same time>, report: null}`, and store `waterloo.atmosphere.v1` as `{"sky":"Clear","minute":720}`, which is noon in Toronto. Otherwise storage is empty. Unlike the captions check, use `reducedMotion: 'no-preference'` except where a check names reduced motion, and keep the gameplay camera at 55 degrees. The capture harness (`src/things/capture-harness/browser.mjs`) is another way to set the time, through its case fields `when` and `seed`. `walk.soundMarksQA` does not exist today; milestone 1 delivers it. Wait for `walk.things.ready`, `document.fonts.ready` and the loading layer to go. The item's checks go in `tools/things/visual-sound-indicators/check.mjs` and its unit tests in `tests/visual-sound-indicators.test.mjs`. Screens are 960 × 540 unless stated.

**Poses.** The captions spec recorded these. They were not measured again for this spec.

- **Q**, Arts Quad: `walk.go(57.8, 58.1, 1.438, 0.084)`, player at y 5.207, camera at (62.590, 6.994, 58.740), 55 degrees vertical. The ear is at 5.207 + 1.6 = 6.807. Ahead is (−sin 1.438, −cos 1.438) = (−0.991, −0.132) in east and south.
- **Wide Q**: a separate camera at (61.632, 7.267, 58.612), 76 degrees, looking at the player 1.2 m up. Use `wide(true)`, take the page screenshot and call `wide(false)` before the next update. The marks must not change, because they use the gameplay camera.
- **L**, Porter level 2: (−25.07038, 6.788, 34.02171), yaw 2.034216, pitch 0.063. Reach it as the `lift` branch of `load()` in the captions `check.mjs` does: `walk.go` to the origin of the LIB layout, `rooms.load`, `rooms.enter`, move the player to the lift point `r.lift`, `chase.place(r.lift.angle, 0.063)`, await `r.ready` and call `walk.update(0, true)`.

Unless stated, call `reset({settings: {on: true, size: 1, steps: true}, walkers: 'probe', feed: 'probe'})` first. In milestone 1, `walkers` has no effect. Positions allow 1 pixel, bearings 1 degree and times one update. The centre of the window is (480, 270).

1. **Milestone 1, normal view.** At Q use `feed: 'live'`, click the speaker and `await walk.sound.engine.ready`. With `play`, sound a horn with reach 64 for 60 s, 6 m behind at ear height. Its position is (57.8 + 0.991 × 6, 6.807, 58.1 + 0.132 × 6) = (63.747, 6.807, 58.894). Expect one horn at bearing 180, centred at (480, 356.4), because r is 540 × 0.16 = 86.4, with a disc of 30 and the point downward. Take a screenshot with a caption visible to compare the styles. Call `walk.chase.place(1.438 + π ÷ 2, 0.084)` and `walk.update(0, true)`. Yaw increases to the left, so the source is now on the left, at bearing 180 + 90 = 270 and (393.6, 270).

2. **Milestone 1, wide view.** Release the horn of check 1, return to Q and `play` a new horn with reach 64 for 60 s, 12 m to the right, at (59.389, 6.807, 46.206), expect bearing 90 at (566.4, 270) and D = 30 − 8 × 2 ÷ 50 = 29.7. Render Wide Q. The image shows the player and the quad, and `snapshot()` is the same before and after.

3. **Milestone 1, camera tilt.** In a unit test, take the ear at height 1.6 and a source at the ground 1 m behind. For camera pitches of −0.38, 0, 0.78 and 1.2 rad, all inside the chase camera's range of −0.38 to 1.22, expect bearing 180 each time. Expect `forward` at 0.78 to be +0.41, which shows that the test covers the fault. Turn the yaw through 0 to 350 degrees in steps of 10, and expect the bearing to change by exactly the same amounts.

4. **Milestone 1, timing.** At Q with `clock(0)`, send a `bell` start and an end at 448 ms. Expect opacity 1 and scale 1.25 at 0, scale 1.125 at 50 ms, scale 1 at 100 ms, opacity 1 at 600 ms, 0.5 at 750 ms and nothing at 900 ms. Send a siren at 1,000 ms and end it at 5,000 ms. Expect opacity 1 at 5,000, 0.5 at 5,150 and nothing at 5,300. With reduced motion, repeat the bell and expect scale 1 throughout, opacity 1 at 599 ms and nothing at 600 ms.

5. **Milestone 1, edges.** With `signal`, expect a mark at level 0.005 and none at 0.0049. Lower a shown mark to 0.004 and expect it to stay, and to 0.0039 and expect it to end. Expect D of 30, 26 and 22 at ranges 10, 35 and 60, and 22 at 500. At range 8 (so 10 degrees is 1.41 m), expect an up chevron for rise 1.5, none for 1.49, none for −1.6 and a down chevron for −3.0. Move a source from range 1 at bearing 90 to range 0.5 at bearing 200, and expect it to stay at 90. A first signal at range 0.5 gives none. `own: true` gives none, and each of the nine categories without a mark gives none. An `update` with an unknown token gives a mark, and an unknown `end` gives nothing.

6. **Milestone 2, normal view.** At Q with `clock(0)`, add a walker 8.5 m behind walking at 1.4 m/s towards the player. Steps come each 0.579 s. The first is at 8.5 − 0.81 = 7.69 m, inside 8 m, so expect footsteps at bearing 180 from 0.58 s and not before. The camera is 4.83 m behind the player and 1.79 m above the ground, and looks 4.8 degrees down with a half angle of 27.5. The 1 m point enters the picture when it is 0.787 ÷ tan(32.3°) = 1.25 m ahead of the lens, which is 4.83 − 1.25 = 3.58 m from the player, at (8.5 − 3.58) ÷ 1.4 = 3.51 s. Expect the fade to begin between 3.3 and 3.7 s, no gap before it, and nothing 0.3 s later.

7. **Milestone 2, wide view with residents.** At Q use `walkers: 'live'`, with `Date.now` and the `/conditions` clock both at 2026-09-17T16:20:00Z, which is 12:20 in Toronto, and the stored minute at 740. Load the page, then call `walk.freeze(false)` so that the live crowd runs. Turn the camera once around in 12 s and record the page. For every update expect at most two footstep marks. For each mark recalculate from the recorded positions that the resident was at most 8 m away and outside the picture at the last step. Take one Wide Q still. If no resident qualifies in 60 s, report that and use check 6 as the evidence for the mark.

8. **Milestone 2, edges.** In unit tests, a walker leaving at 1.4 m/s has a mark at 2.9 m and none at 3.1 m. An obstruction of 0.75 gives a mark and 1 gives none. While walkers at 5 and 6 m hold the two places, a third at 5.1 m stays out, because 6 − 5.1 = 0.9 m. At 5.0 m it replaces the walker at 6 m, because 6 − 5 = 1.0 m. A jump of 1.01 m, a replaced list with the same IDs and a seated resident give no step. In the game at L with `clock(0)`, add a walker 3 m behind walking at 1.4 m/s towards the player, because a walker who stands still makes no step. The first step comes at 0.579 s, at 3 − 0.81 = 2.19 m. Set `clock(600)` and compare the result with the strength from `walk.audioQA.geometry(point)`, for the point 1 m above the floor at that place. Expect a mark exactly when the strength is below 1 and the point is outside the picture.

9. **Milestone 3, normal view with many sounds.** At Q send, in this order, one siren at 0 and horns at 0 and at 10 degrees, all at range 8. The two horns join. Expect the siren in the first lane at (480, 270 − 86.4) and one horn in the second lane at radius 86.4 + 38 = 124.4. Move the second horn to 24 degrees and expect one mark, and to 26 degrees and expect two. Send a second pair of fresh bells at 90 and 110 degrees and expect one, then after `reset` at 90 and 111 and expect two marks. Their centres would be 2 × 86.4 × sin(10.5°) = 31.5 apart in one lane, less than the 30 + 2 = 32 needed, so the second is in the second lane.

10. **Milestone 3, wide view and limit.** After `reset` send ten horns at bearings 0, 36, 72 and so on to 324, with ranges 10 to 19 m. Expect the eight with ranges 10 to 17. Then send a shot at 340 degrees and range 50. Expect eight marks, with the shot shown and the horn at 17 m not drawn. End the shot, and after its fade expect that horn again. Render Wide Q and expect no change. No two discs may be closer than 2 pixels.

11. **Milestone 3, small screens.** At 320 × 480 and at 480 × 320 with touch, send four sirens at 0, 90, 180 and 270 degrees and then a horn at each of those bearings, all at range 8. That is 4 + 4 = 8 marks, the limit, with the sirens in the first lane and the horns in the second. Do this at both sizes. Expect every mark inside the window, no disc within 31.1 pixels of the centre, and radii of 56 and 94 for Normal and of 66 and 123 for Large, before avoidance. No fixed pose is known to show the action prompt, so reserve its place with `walk.ui.reserve('sound-marks-check', 'action', box)`, which returns a release. Use the box `{x: 60, y: 310, width: 200, height: 50}` at 320 × 480 and `{x: 140, y: 230, width: 200, height: 50}` at 480 × 320. Both begin 70 below the centre. In Normal, the siren at 180 degrees reaches 56 + 15 + 6 = 77, so expect it to move to radius 48, where it ends at 48 + 21 = 69. The horn at 180 degrees finds no clear place and is not drawn. In Large, the siren still reaches 58 + 22.5 + 9 = 89.5 at the smallest radius, so expect it to stay at 66 beneath the panel, and the horn not to be drawn. After the release expect all eight again. No other drawn mark in an outer lane may overlap a rectangle in `ui.read().occupied`.

12. **Milestone 4, normal view of the settings.** At Q with fresh storage and without `reset`, expect no ring and no audio engine. Using only the keyboard, open the map with M, then CC (`#cc-open`), then Sound marks (`#vsi-open`, which this milestone delivers). Turn the switch on, choose Large and close. The Audio entry must still open its own page. Expect the record `{"version":1,"data":{"on":true,"size":1.5,"steps":true}}` under `waterloo.thing.1.visual-sound-indicators`. Reload, return to Q and expect the same settings. In French expect Repères sonores as the title, with no cut or overlapping text at 320 × 480.

13. **Milestone 4, muted play in a wide view.** Continue from check 12 after the reload. Expect no engine. Press the W key once, which moves nobody while the game is frozen, and `await walk.sound.engine.ready`. Expect `walk.sound.enabled` to be false, the speaker button to show off, `engine.output.gain.value` to be below 0.001 after 200 ms, and a horn from `play` to have a mark. Take Wide Q. Click the speaker and expect the gain to pass 0.99 within 200 ms. Click it again and expect gain below 0.001 within 200 ms and the mark still present. Turn the option off with `configure({on: false})`. Expect `walk.sound.engine.active` to be false and `walk.sound.engine.ctx.state` to be `suspended` within 400 ms. The engine object itself stays.

14. **Milestone 4, settings edges.** With `feed: 'live'` and sound on, `play` a horn for 60 s. Do not use the slider itself, because opening the map ends every signal. Call `walk.mixQA.configure({effects: {percent: 50, muted: false}})` and `walk.update(0, true)`, and expect the mark to keep its size and opacity. Do the same with 0 percent and expect the mark to end. Return it to 100. Turn Footsteps off and expect no mark for the walker of check 6. Store a record with `size: 2`, reload and expect the defaults. Then call `configure({on: true})`, and expect it to work for the session while the stored text stays exactly as it was. Remove the record, make `localStorage.setItem` throw for this key, turn the option on and expect it to work until reload. With the option off and sound on, `play` a siren; then call `configure({on: true})` with nothing moving, and expect the siren in the next `snapshot()`.

15. **Milestone 5, coverage in the normal and wide views.** Run `node tools/things/visual-sound-indicators/coverage.mjs`. Expect 24 categories, 15 shown and 9 not shown, 15 + 9 = 24, and 11 symbols. Then at Q with sound on and `feed: 'live'`, call `clock(0)` so that the mark stays for the picture, then the game's own bell, `walk.sound.engine.ring({x: 49.870, y: 6.807, z: 57.041})`, which is 8 m ahead, then `walk.update(0, true)`. Expect a bell at bearing 0. Repeat, again 8 m ahead of the ear, in Waterloo Park, `walk.go(388.976, 421.801, Math.atan2(2.2, 0), 0.2)`, and on the east side, `walk.go(1404, 415, 0, 0.17)`. All ten places in the travel list (`src/hud.ts`) are in Waterloo. For Kitchener try `walk.go(3840, 2050, 0, 0.17)`, which other specs report as refused with "Unavailable destination" today; if it is still refused, record that and pass the check on the three Waterloo places. Take a normal and a wide picture at each. All 15 shown categories sent with `signal` must give their own symbol, and a person who has read the list must be able to name all 11 from a grey screenshot at D = 22.

16. **Milestone 5, performance.** At Q on an ordinary `?qa` page with the game frozen, add 43 probe walkers around the player between 4 and 20 m and 8 sirens, and call `measure()`. It runs 110 batches of 200 updates, turns the camera by 1 degree in each update, drops the first 10 batches and returns the 95th percentile of the batch means. Batches are needed because the browser clock is coarse. Expect 0.10 ms or less per update; this limit is chosen and nothing has been measured yet. With the camera and all sources still, expect 0 element writes over 100 updates. `renderer.info.render.calls` for one frame must be the same with the ring on and off.

17. **Milestone 5, hiding, travel, restart and failure.** With a siren active, open the map and expect no ring. Close it, call `walk.update(0, true)` and expect the siren again with a new token, with no bell that ended meanwhile. The siren comes from `play('siren', …)` at Q with `feed: 'live'`, sound on, reach 64 and 60 s; `play` makes it a loop, so it starts again. Call `suppress()` and expect no ring, then release it and expect the ring. Go from Q to L, which is 86 m and so beyond the reach of 64, and expect no mark from Q. Call `walk.things.stop()` and expect no container, no hold on `Sound` and no page error. This also closes the engine and removes every registered sound. Call `await walk.things.restart()`, read `walk.soundMarksQA` again, turn sound on if it is off, await the engine, `play` the siren again and expect one mark for one siren. In a unit test make one symbol throw, and expect one warning and the other marks unchanged. Take a last screenshot over snow, after `walk.waterloo.set({sky: 'Snow', minute: 720})`, and one over an unlit area at 23:00, and measure at least 3:1 between the disc or its rim and the picture beside it.

## Out of scope

- The sounds themselves, their loudness and their reach belong to the producers listed under Interfaces.
- Words for sounds and speech, their arrows and the transcript belong to subtitles-and-captions.
- The crosshair and the marks for targets and hits belong to crosshair-and-target-feedback.
- Mono sound, dynamic range and volume by bus belong to audio-accessibility-options and audio-mix-and-priorities.
- The final settings screen belongs to settings-menu.
- Controller vibration for sounds is not part of this item. The wanted line does not ask for it.
- Marks for damage direction or for police search are not sounds and are not shown on this ring.
