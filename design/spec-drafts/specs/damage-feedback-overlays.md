# Hit, injury and exhaustion feedback

## Summary

When something strikes the player, a short curved mark appears around the centre of the screen on the side the blow came from. When the player is badly hurt, the colour drains slowly out of the street and a quiet heartbeat begins. When they are out of breath or drunk, the edges of the picture go soft while the centre stays sharp. In winter the edges take a pale blue cast when the player is cold and a darker blue-green cast when they are wet. None of this uses a number, and none of it slows, steers or blocks the player. Each of the five effects has its own setting with Full, Reduced and Off.

## References

I wrote this draft on 24 December 2026 on a computer that cannot run the game or play video. I timed no footage and ran no acceptance check. Everything said here about the present game was traced in its source code, not seen running. Every value below is taken from a source named here, worked out from the project's code, or marked as chosen with a reason.

* The one frame count comes from [hud-core-readouts](hud-core-readouts.md), whose author stepped this [Fortnite encounter GIF](https://media1.tenor.com/m/L2IlwXaI6QsAAAAC/fortnite-baf.gif) (5 June 2020, 10 fps) on 19 December 2026. "Full upper bar" is at frame 7 (0.700 s). "Impact arc and shortened blue fill" is at frame 8 (0.800 s). The arc therefore appears within (8 − 7)/10 = 0.1 s of the loss. It gives no fade time.
* An [Unreal Engine forum report about Fortnite's editor](https://forums.unrealengine.com/t/directional-damage-indicators-are-not-shown-when-using-first-person-camera-device/2723717), 21 May 2026, gives the expected result as "Directional damage indicators should be displayed on the screen around the crosshair".
* [GTA Wiki, Health](https://gta.wiki/w/Health), edited 21 December 2026, says that health in GTA V refills by itself only up to halfway. Our [damage model](damage-model.md) copies that limit. The colour loss starts below the same halfway line, so it always clears without the player looking for treatment.
* [GTA Wiki, Drunk](https://gta.wiki/w/Drunk), edited 21 December 2026, describes blurred vision in GTA IV and a shorter, milder state in GTA V. I take the milder version.
* [WCAG 2.2, Three Flashes or Below Threshold](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html), updated 17 September 2025, treats a flash as a pair of opposing luminance changes of at least 10% of maximum where the darker state is below 0.80. It allows three in one second. It also allows any rate when the flashing area is at most a quarter of a 341 by 256 CSS pixel field, which is 341 × 256 / 4 = 21,824 square pixels. Saturated red means R/(R + G + B) ≥ 0.8 in linear light.
* Microsoft's [guideline 118 on photosensitivity](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118) and [guideline 117 on distracting motion](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117), both updated 2 December 2026, ask for weaker reds and lower contrast, and for blur that can be turned off. Guideline 117 shows separate sliders for each screen effect in Halo Infinite, and I do the same.
* The [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/full-list/), an undated list read on 24 December 2026, say that no essential information should depend on a fixed colour alone or on sound alone.
* A search excerpt of EA's [Battlefield 2042 display options](https://www.ea.com/able/resources/battlefield-2042/xbox-series-sx/display) lists thin, medium and thick damage indicators. The page did not open, so this is weak support.

I found no source that measures the marker fade, low-health colour or heartbeat of GTA V or Red Dead Redemption 2. Check 18 asks a person to compare them.

In the project I read [direction](../direction.md), [the damage service](../../src/things/damage-model/model.ts), [the HUD service](../../src/things/hud-core-readouts/index.ts), [the feature host](../../src/things/feature-modules/index.ts), [the frame loop](../../src/main.ts), [the camera](../../src/camera.ts), [the final picture pass](../../src/lens.ts), [the HDR display shader](../../src/things/exposure-and-tonemapping/shaders.ts), [legacy tiredness](../../src/recovery.ts), [the settings bridge](../../src/map-settings.ts), and the specs for [settings](settings-menu.md) and [hit reactions](player-hit-reactions.md).

## Player experience

I am walking past the yellow umbrellas in the Arts Quad when somebody I shoved comes back at me from my left. A coral crescent appears just left of the crosshair at the same moment as the thump. I swing the camera round, and the crescent slides to the top as he comes into view. It is gone before I throw my first punch.

The fight goes badly. After the third hit the brick has lost some of its red. After the fourth more than half the colour has gone from the street and I can hear my own pulse. Nobody tells me a number. I run. The heartbeat stops first, and then the colour comes back a little at a time. I keep running for more than a minute, until I am out of breath and the corners of the picture are smeared, but the path ahead of me is still sharp and I can still steer. I stop by a wall. Within about ten seconds the corners are clear.

In January, after I have been out too long in a thin jacket, the edges of the picture turn a pale, cold blue. When I fall in the snow and get soaked, they turn darker and greener. I step into the Student Life Centre and the wet colour fades within a few seconds.

A friend who gets migraines opens settings and turns the blur off and the colour change to Reduced. The street already has her choices when she closes the map, and the marks still show her where a punch came from.

These things would make it feel wrong: a red flash over the whole screen, a mark that points at the wrong side after the camera turns, a mark for a punch that missed, a heartbeat that never stops, a grey world that lasts for minutes, or a blur across the thing the player is aiming at.

## Behaviour and numbers

### Which facts drive which effect

| Effect | Fact read | Source |
|---|---|---|
| Hit marker | A `resolved` event for the player with `loss` > 0 | damage-model `subscribe` |
| Colour loss | Health fraction f, from 0 to 1 | HUD `read().health` |
| Heartbeat | Health flag `low`, and f > 0 | HUD `read().health` |
| Edge blur | Stamina fraction s, the `drunk` condition and held strengths | HUD `read()` and this service |
| Cold tint | The `cold` condition and held strengths | HUD `read()` and this service |
| Wet tint | The `wet` condition, held strengths, chill, and whether the player is indoors | HUD, this service and temperature-and-comfort |

An unknown fact gives no effect. In particular, never guess that the player is wet from rain or cold from the thermometer.

### Hit markers

**When one appears.** Show a marker only for a `resolved` event with target `player`, `loss` above 0 hit points (HP) and a contact that carries an `event` key. That excludes misses, treatment, hits during the 1,000 ms waking grace, hits at zero HP and saved games being loaded, because the damage model reports none of those as a loss. Nothing blocks a hit in the game today. A later block that leaves no loss is excluded by the same rule. Causes `landing` and `slip` show no marker, because the player already sees the fall. Cause `glass` shows no marker when its actor is the player or a building part, which `readPart(actor)` recognises, because the player broke the pane with their own hand.

**Direction.** The contact normal points the way the blow travels into the player. The direction to the source is therefore d = (−normal.x, −normal.z). Normalise it and store it as a compass direction in the world. For every drawn frame, take right R as the (x, z) part of the first column of the drawn camera's `matrixWorld`, normalised, and forward F = (R.z, −R.x), both in (east, south). The screen angle is a = atan2(d·R, d·F), clockwise from the top of the screen. So 0° is ahead, 90° is right, ±180° is behind and −90° is left. Do not use `chase.yaw`. In a fight the camera moves up to 1.84 m to the side, which the code turns into a difference of up to about 17° from that yaw. Seats, cabins and lawn games differ too. The marker keeps its world direction and slides around the centre as the camera turns. It does not follow a walking attacker.

Outside a fight, a camera yaw y gives F = (−sin y, −cos y) and R = (cos y, −sin y). At the Arts Quad pose below, y = 1.438 rad gives F = (−0.9912, −0.1324) and R = (0.1324, −0.9912). A blow from the west has normal (1, 0, 0) and d = (−1, 0), so a = atan2(−0.1324, 0.9912) = −7.61°. From the east it is 172.39°, from the north 82.39° and from the south −97.61°.

**No usable direction.** Use the plain ring described below when the normal has zero length, when its horizontal length is under 0.2 after it is made a unit vector, or when the point is exactly (0, 0, 0). The damage model accepts a zero normal, so test for it before dividing. It already refuses a component that is not finite. The 0.2 limit is chosen because it means the blow came within 11.5° of straight up or down. `DamageModel.contact` fills in point (0, 0, 0) and normal (1, 0, 0) when its caller gives no details, which would otherwise draw a false "from the west". Fire and breath damage always arrive with point (0, 0, 0), so they use the ring.

**Shape and size.** All sizes are CSS pixels. The centre is the middle of the HUD aim rectangle. The marker is a crescent whose inner edge lies on a circle of radius r and which tapers from its full thickness in the middle to 2 px at each end. It has a 2 px outline all round.

| Grade | Event `dose` | Sweep | Thickness |
|---|---|---|---|
| Light | 1 to 9 HP | 28° | 5 px |
| Medium | 10 to 24 HP | 40° | 7 px |
| Heavy | 25 HP and over | 52° | 9 px |

Use the event's `dose` for the grade, because `loss` is cut short when little health remains and a killing blow must not look light. The 25 HP boundary is the stagger boundary in player-hit-reactions, so the mark and the body agree. The 10 HP boundary is chosen so that a shove at 10 and a fist at 20 are medium and a glass cut at 5 is light. The sweeps and thicknesses are chosen so that neighbouring grades differ by 12° and 2 px and can be told apart without colour.

Start with r = clamp(0.2 × the smaller window side, 64, 132) px. That gives 108 px at 960 × 540, 64 px at 320 × 480 and 480 × 320, and 132 px at 1920 × 1080. The 0.2 share is chosen. Then measure the distance n from the centre to the nearest visible control rectangle, using `Ui.read().occupied` plus `#act` and `#primary`. If n − 19 is less than r, use max(44, n − 19), where 19 is 9 px of thickness, 2 px of outline and an 8 px gap. The floor of 44 px clears the corner of the 44 px aim square, which lies 22 × √2 = 31.1 px out, by 44 − 2 − 31.1 = 10.9 px. If the HUD has no aim rectangle, use the middle of the window. HUD strips and buttons are painted above the marker, so when space runs out a control hides part of a mark and a mark never hides a control. At 320 × 480 [touch-hud-layout](touch-hud-layout.md) puts the right edge of the radar at x = 112 and the corner of the interact button at (188, 271). They are 48 px and √(28² + 31²) = 41.8 px from the centre, so r = 44 there. The outer edge is at 44 + 9 + 2 = 55 px, so the radar can cover the last 7 px of a mark and the button the last 13 px.

**The plain ring.** The ring is a closed circle at the same radius, 3 px thick with the same 2 px outline, at 60% opacity.

**Time.** Show the marker at full opacity on the first frame painted after the damage commit, and never later than 100 ms after it, which is the Fortnite count above. Hold a crescent for 600 ms and then fade it evenly to zero over 400 ms, 1,000 ms in all. Both are chosen so that a mark is gone before the earliest repeat of a dog bite, which the current code separates by 1,350 ms. Hold the ring for 1,200 ms and fade it over 400 ms, so that fire damage, which arrives once every 1,000 ms, keeps one steady ring and never blinks. For the first 100 ms draw a crescent at 1.08 times its size, easing evenly to 1. With reduced motion draw it at its final size from the start.

Marker time is active play time. The game updates no feature while the map is open, during fast travel, at a lift's floor picker or while the page is hidden, so marker time stops there too.

**Several hits.** If a new hit comes from within 30° of a visible crescent in the world, refresh the nearest one. It takes the new direction, keeps the heavier grade of the two and starts its 600 ms hold again. Otherwise add a new crescent. Show at most four crescents and one ring. A fifth crescent replaces the oldest. Four is chosen because more 52° marks would read as a ring. Process the events of one commit in their given order.

**Flashing.** The largest possible picture at 960 × 540 is four heavy crescents and one ring. A heavy crescent with constant thickness would cover 1,379 square pixels including its outline, and the ring covers π × (113² − 106²) = 4,816. The total is 4 × 1,379 + 4,816 = 10,332, under the 21,824 limit. At 132 px it is 4 × 1,662 + 5,872 = 12,520. The marks meet the flash rule at any rate of hits.

### Losing colour when badly hurt

Let f be the health fraction. The hurt strength is h = clamp((0.5 − f) / 0.4, 0, 1). At Full, mix each pixel 0.75 × h of the way to grey of the same luminance.

| Health of 100 | h | Mixed to grey, Full | Mixed to grey, Reduced |
|---|---|---|---|
| 100, 80, 51 or 50 | 0 | 0% | 0% |
| 40 | 0.25 | 18.75% | 8.75% |
| 25 | 0.625 | 46.875% | 21.875% |
| 20 | 0.75 | 56.25% | 26.25% |
| 10, 1 or 0 | 1 | 75% | 35% |

The start at 0.5 is where natural recovery stops. The 0.4 width is chosen so that the strongest effect arrives at 10 HP, half of one ordinary punch from being knocked out. The 75% limit is chosen so that a quarter of the colour always remains and red, yellow and green signals stay different. Grey of the same luminance never changes brightness, so this effect cannot flash.

Move the shown strength toward h at a steady rate. It may rise by 1.0 in 800 ms and fall by 1.0 in 2,000 ms. Both are chosen. From a 25 HP state, damage-model gives the first point back at 5,500 ms after the last hit and one more every 500 ms, so the colour is fully back at 5,500 + 24 × 500 = 17,500 ms. Each point changes the grey mix by 0.01 / 0.4 × 0.75 = 1.9%, which is too small to see as a step.

### Heartbeat

Play a heartbeat only while the health flag `low` is true and f is above 0. The damage model sets `low` at a quarter of maximum health. The rate is 80 + 30 × clamp((0.25 − f) / 0.2, 0, 1) beats per minute. That is 80 at 25 HP, 87.5 at 20 HP and 110 at 5 HP or less. The rates are chosen. At 80 the interval is 60,000 / 80 = 750 ms, and at 110 it is 545 ms.

One beat is two soft low tones made in code. The first is 60 Hz with a quieter 120 Hz layer, rises in 8 ms and dies away in 120 ms. The second starts 280 ms after the first, is 75 Hz with a 150 Hz layer at 70% of the first tone's level, and dies away in 80 ms. All are chosen, with the upper layers there so that small speakers can carry the sound. The first beat starts 300 ms after `low` becomes true. Schedule beats in active play time and work out the next interval when each beat starts. The two tones inside a beat run on the audio clock. If `low` ends, let a started pair finish and start no other. At equal times the end wins.

Play it through the audio service on the `effects` bus with the `player` role, no position in the world and a gain of 0.35. Reduced uses 0.175, which is 6 dB quieter. The gain is chosen to sit under speech and needs listening to in the running game.

At Full only, each beat also darkens the edges by at most 6% for 180 ms, rising in 60 ms and falling in 120 ms. The change is at most 0.06 of maximum luminance, under the 0.10 that counts as a flash, and 110 beats a minute is 1.83 a second, under three. With reduced motion, with Reduced, or while the audio service's `muted('effects')` is true, there is no pulse.

The sound is never the only sign. Low health also keeps the HUD heart and its low mark on screen, and drains the colour. The captions service has no call for sending a caption. It makes one from an audio cue that names a text. So register two cues that play the same beat. `heart-first` has the `textKey` `damage-feedback-overlays.sound.heartbeat` and plays the first beat of each low period. `heart` has no text and plays the rest. The player then reads "[Heartbeat]" once in each low period, if sound captions are on. When the sound cannot play there is no caption, and the HUD and the colour still tell the player.

### Soft edges when exhausted or drunk

Let s be the stamina fraction. The tired strength is t = clamp((0.25 − s) / 0.25, 0, 1). It is 0 at 25% and above, where the HUD low mark appears, 0.5 at 12.5% and 1 at zero. The drunk strength is 0.7 when the HUD `drunk` condition is true and no owner holds a finer value. The 0.7 is chosen to be milder than exhaustion. The blur strength b is the largest of t, the drunk strength and every held `blur` strength. Never add them.

The blur works by place on the screen. Let q be the distance from the centre divided by the distance to the corner, after scaling the screen to a square, so q is 0 at the centre, 0.707 at the middle of each side and 1 at each corner. The edge weight is e = smoothstep(0.45, 0.85, q). It is 0 for q ≤ 0.45, 0.708 at the middle of each side and 1 in the corners. The part that is always sharp is an ellipse covering π × (0.45 × √2)² / 4 = 31.8% of the screen. At 960 × 540 its half axes are 305 and 172 px, so it contains the crosshair and the largest marker, whose outer edge is at 108 + 9 + 2 = 119 px.

For each pixel with b × e above 0, average 13 samples of the scene. One is the pixel itself, four lie at half the radius and eight at the full radius. The radius is 0.012 × the picture height × b × e, which is 6.5 px at a height of 540 and 13 px at 1080. It is chosen so that a car in the corner is soft but still recognisable. Reduced halves b. Skip the samples completely where b × e is 0.

The strength may rise by 1.0 in 600 ms and fall by 1.0 in 2,500 ms, both chosen. There is no ripple, sway or doubled image.

**Until stamina exists.** `sprint-and-stamina` is not built, and the game now counts seconds of running in `Recovery.effort`, from 0 to 90. Use s = 1 − effort / 90 until an owner publishes stamina to the HUD. The blur then starts at 0.75 × 90 = 67.5 s of effort, after the existing "getting tired" message at 60, and is strongest at 90, where the game already starts its Exhaustion episode. Legacy effort stops falling while the player sits, so also multiply this fallback by a rest factor. The factor is 1 for the first 4,000 ms after the last frame that raised effort or ran at 90, then falls evenly to 0 at 10,000 ms. A loaded game that restores effort 90 starts with a rest factor of 0. The moment stamina is published, drop the fallback completely, and return to it if the publisher leaves.

### Cold and wet edges

The tint weight is w = 0.25 + 0.75 × e, so a quarter of the tint reaches the centre and all of it the corners. The quarter is chosen so that the cast looks like daylight, not a coloured frame.

* **Cold.** Strength k is 1 while the HUD `cold` condition is true, or the held value if larger. Multiply linear red, green and blue by a mix from 1 toward (0.87, 1.02, 1.18), using k × w. A neutral grey keeps 0.2126 × 0.87 + 0.7152 × 1.02 + 0.0722 × 1.18 = 0.9997 of its brightness.
* **Wet.** Strength m is 1 while the HUD `wet` condition is true, or the held value if larger, multiplied by a chill factor c = clamp((10 − a) / 5, 0, 1). Here a is the apparent temperature in °C at the player from temperature-and-comfort. Set c to 0 when that reading's `exposure` is `inside`, because the game gives a room the outdoor air temperature and removes only the wind. Outdoors c is 0 at 10 °C and warmer, 0.5 at 7.5 °C and 1 at 5 °C and colder. At full strength multiply colour by (0.78, 0.95, 0.96), which leaves a neutral grey with 91.5% of its brightness.

The item asks for these in winter, and the chill factor makes that true by weather, not by date, so a warm rain in July leaves the picture alone. The 5 °C end is where residents put on coats in temperature-and-comfort. The 10 °C end and the tint colours are chosen. The HUD flake and drop shapes remain the exact statement.

Read the temperature and exposure once every 1,000 ms at the player's position. Both strengths move by 1.0 in 4,000 ms in either direction, chosen so that they change as slowly as a body warms. Walking indoors changes the exposure, so the wet tint leaves within 1,000 + 4,000 = 5,000 ms.

### Order in the picture

Apply everything in the pass that already draws the finished picture. Blur replaces the scene sample before exposure and the tone curve. After the curve and before conversion to sRGB, apply colour loss, then cold, then wet, then the heartbeat pulse. Clamp to 0 to 1 at the end. Tints come after colour loss so that a badly hurt player can still see they are cold. Light metering, bloom and glare read the scene before these effects, so being hurt never changes the exposure.

When all strengths are 0, draw with today's unchanged shaders, so the picture has the same bytes as today.

### Settings

Add five rows to the Accessibility section, in this order. Each offers Full, Reduced and Off and starts at Full.

| ID after `damage-feedback-overlays.` | English label | French label | Reduced means |
|---|---|---|---|
| `markers` | Hit direction marks | Repères de direction des coups | 55% opacity, no size change on arrival |
| `hurt` | Colour loss when badly hurt | Perte de couleur en cas de blessure | Grey mix of at most 35% |
| `heartbeat` | Heartbeat | Battements de cœur | Half gain, no edge pulse |
| `blur` | Soft edges when exhausted or drunk | Bords flous en cas de fatigue ou d'ivresse | Half strength |
| `tint` | Cold and wet edges | Bords froids ou mouillés | Half strength |

The choices are Full, Reduced and Off, or Complet, Réduit and Désactivé in French. The settings sit inside the open map, and the game draws nothing behind it, so a change shows on the first frame after the map closes. Turning an effect off removes it at once with no fade. Turning it back on shows the present state at once. A marker that was hidden while Off does not appear afterwards. Turning heartbeat off stops a sounding beat within 50 ms, also while the map is open. Reduced motion from the browser removes only the arrival size change and the edge pulse, and the player's choices stay as they are.

## States and edge cases

* **HUD hidden.** The HUD service is `suppressed` in the map, on the phone, in dialogs, during travel, at a lift's floor picker, on duty screens and when the page is hidden. On suppression delete all markers and start no new beat. On the phone, in dialogs and on duty the game keeps updating, so fade the picture effects out over 250 ms. The map, the lift picker and a hidden page stop updates and drawing, so the last picture stays, the strengths stand still, and they continue from there. Travel draws its flight with no updates. When the player's action becomes `travel`, set every strength to 0 inside the listener, or the whole flight would stay grey. On return, bring steady effects back over 250 ms from the facts as they are now. Never replay a marker or a caption that happened while hidden. If health is still low, the next beat starts 300 ms after the return. The 250 ms is chosen.
* **Hit while the phone is open.** The damage model closes the phone before it tells this module, so the HUD is already back and the marker shows.
* **Photo mode and title cards.** They call this service's `suppress`, which removes everything on the next frame. If suppression by the HUD and by this service overlap, the immediate one wins, and effects return only when both have ended.
* **Knocked out.** At zero HP keep the hurt strength at 1 and stop the heartbeat. The final blow still shows its marker. The damage model wakes the player at 25 HP as soon as the physical fall ends, which can be before or after 4,000 ms. Then the strength moves to 0.625 and the heartbeat starts 300 ms later. `knockout-and-arrest-screens` may cover the picture in between.
* **Two hits in one frame.** The damage model sends separate ordered commits. Each is handled, and one repaint shows the result.
* **Attacker removed.** The marker stays for its time, because it uses only the stored direction.
* **Low health while audio is off.** The colour loss works alone. If the player turns audio on, the next beat starts 300 ms later with no caught-up beats.
* **Healed out of low health during a beat.** The started pair finishes and the pulse ends with it.
* **Reload.** Steady effects appear at full strength on the first visible frame, with no 250 ms return. No marker appears, because the damage model does not replay contacts. The low period counts as new, so its first beat is captioned if the sound can play.
* **Changing window size or text size.** Recalculate r before the next paint. A visible marker keeps its age and world direction.
* **Turning past straight behind.** The angle may pass from 180° to −180°. Rotate by the shortest way, with no swing through the front.
* **A failing service.** The features of this game start together. If one cannot start, the host stops all of them and the game shows its loading error, so this item can never run without audio or temperature. If a required feature fails later in its own update, the host releases it and every feature that needs it, including this one. Cleanup must then leave zero strengths, no nodes and no sound. Catch errors inside this module's own update, because an escaped error would release the module. If the temperature call throws, keep the last reading for 5,000 ms and then use a chill factor of 0. If starting a sound throws, go on without sound. If the HDR pass falls back to the older picture pass, the same effects appear there.
* **A shader that does not compile.** Today's shaders stay in the game unchanged, and the effects are in second versions of them. Compile those off screen before first use. If either fails, use neither, turn the three picture effects off for the session and leave the markers and heartbeat working. Report it once on the console and in `read().fault`.
* **Stop and restart.** The host can stop and restart only all features together. Stopping removes the DOM nodes, both sound cues, subscriptions and settings rows, and sets all strengths to 0. Late callbacks do nothing. A restart reads present facts and shows no old marker.
* **Failed save of a setting.** The choice stays for the session. Today's settings page shows nothing about saving, so this page watches its own record through save-state's `watch`. For the states `pending`, `unavailable` and `conflict` show "Not saved on this device. Your choices last until you close the game.", which is the wording in settings-menu.
* **Other cameras.** The capture harness's added cameras and any draw to a texture receive no picture effects. The player's own view does, also when the harness records it as its primary view. `Lens.draw` cannot tell the travel flight from that view, so the travel rule above keeps the flight clean. `phone-camera-photos` is not built. It must draw to a texture or pass a presentation that is not primary, so that a photo shows the street and not the photographer's state.
* **Vehicles, water, stairs, doors and glass.** The rules are the same everywhere. Walls do not hide or bend a marker, because the damage model has already decided that the contact was real.
* **Bodies.** This item moves nobody. Flinches and reactions are the same with every effect on or off.

When rules conflict, the order is suppression, the setting, the current fact, then easing.

## Interfaces

Create the feature module `src/things/damage-feedback-overlays/` with `thing.ts`, `index.ts` for the types and pure curves, `markers.ts`, `heart.ts`, `picture.ts`, `style.css` and `messages.ts`. Put the check in `tools/things/damage-feedback-overlays/check.mjs`. There are no files in `public/assets`.

The module has scope `device`, version 1, and requires `hud-core-readouts`, `damage-model`, `ui-framework`, `localized-text-system`, `temperature-and-comfort`, `audio-system`, `player-activity-state` and `save-state`. Its saved record holds five keys, `markers`, `hurt`, `heartbeat`, `blur` and `tint`, each `full`, `reduced` or `off`. `accepts` takes any plain object. Drop an unknown key and read a missing or wrong value as `full`. Do not refuse such a record, because the host protects a refused record and would never save these settings again. Only a record with an unknown version stays protected, and then choices last for the session. Health, strengths and markers are never saved.

```ts
type Level='full'|'reduced'|'off'
type Channel='blur'|'cold'|'wet'|'drain'
type Hold={set(strength:number):boolean,release():void}
interface DamageFeedback {
  read():Readonly<{generation:number,revision:number,
    markers:readonly Readonly<{id:number,world:number|null,angle:number|null,
      grade:'light'|'medium'|'heavy',opacity:number}>[],
    radius:number,hurt:number,blur:number,cold:number,wet:number,beat?:number,
    suppressed:boolean,settings:Readonly<Record<'markers'|'hurt'|'heartbeat'|'blur'|'tint',Level>>,
    fault?:string}>
  subscribe(listener:()=>void):()=>void
  hold(owner:string,channel:Channel,strength:number,options?:{ms?:number}):Hold
  heartbeat(owner:string,bpm:number):{set(bpm:number):boolean,release():void}
  suppress(owner:string,reason:string):()=>void
  limit(owner:string):()=>void
}
```

* `hurt`, `blur`, `cold` and `wet` are the strengths shown now. `world` is the compass direction to the source in radians and `null` for the ring. `beat` is the current rate and is absent when no heart is sounding.
* `hold` accepts strengths from 0 to 1 and an optional duration from 1 to 60,000 ms of active play. An empty owner or a value outside those limits throws RangeError and changes nothing. One owner has one hold on each channel, and a second call throws. `set` returns false after release, expiry or stop. Release is safe to repeat. The strongest hold wins. `drain` joins the hurt strength by the larger value, for an owner such as `health-and-injury-effects` that wants colour loss after a head blow.
* A `blur` hold from `food-and-drink-effects` or `impairment-effects` replaces the 0.7 drunk default while it exists, so that a mild 0.2 can be shown. Other blur holds only compete by the larger value.
* `heartbeat` lets `underwater-and-swimming-audio` use the same heart between 40 and 160 beats per minute. The fastest request sounds, and there is only ever one heart. The setting still applies.
* `limit` holds all five effects to at most Reduced without changing the saved choices. `photosensitivity-safeguards` uses it.
* Notify subscribers when a marker is added or removed, or when a setting, suppression, target strength or fault changes. Do not notify for each eased frame. A listener that throws does not stop the others. The HUD and ui-framework drop a listener for good when it throws, so catch errors inside this module's own listeners.

Changes to existing files:

1. [src/lens.ts](../../src/lens.ts) gains two shared uniforms, `feel` (a four-number vector of colour loss, blur, cold and wet) and `feelPulse`, made in the constructor. The exposure module already spreads the same uniform objects into its own materials, so one write reaches both paths. Leave the `finish` shader as it is and add a second material that also applies the effects, with its shared GLSL functions beside `contact`. `Lens.draw` picks the second material only when a strength or the pulse is above 0, `output` is null and `presentation` is either undefined or has `primary` true. Every other draw uses today's material.
2. [The display shader](../../src/things/exposure-and-tonemapping/shaders.ts) gains the same second version, and [gpu.ts](../../src/things/exposure-and-tonemapping/gpu.ts) builds it and picks it by the same rule. Its samples go through `source` and `bounded`, so a broken pixel cannot spread. Use the centre pixel's single contact-shadow factor. Test both second versions off screen apart from the present start-up test. A failure inside that test makes the game leave the HDR path, which a fault in an extra effect must not do.
3. [src/recovery.ts](../../src/recovery.ts) sets `city.fatigue = () => this.effort / 90`, and [Connections](../../src/connections.ts) declares that optional function.
4. [src/map-settings.ts](../../src/map-settings.ts) now holds one section, which Audio uses. The settings registry in [settings-menu](settings-menu.md) is not built. Until it is, let the bridge hold an ordered list of sections with Audio first. `takeSection` has no caller yet and must take and restore the whole list. `back`, `current` and `settingsCommand` act on the open one. Audio's caller does not change. When the registry arrives, register the five rows there in section Accessibility with a `source` owned by this module and a `write` that sets several rows in one save for Restore defaults, and remove this module's bridge page.
5. [The text catalogue](../../src/things/localized-text-system/messages.ts) imports this module's `messages.ts`, as it does for the HUD. That adds the section title "Hurt and tired effects" ("Effets de blessure et de fatigue"), five labels, three choices, five one-sentence notes and the caption "[Heartbeat]" ("[Battements de cœur]"), in English and French. The caption has channel `sound` and the rest have `interface`. The localized-text inventory tool must pass.
6. [src/main.ts](../../src/main.ts) calls features before the last `chase.tick` of a frame, so a marker turned in the module's update would lag the camera by one frame. Beside the existing `presentations` call at the end of `update`, call a new callback of this module that turns the markers to the final camera. Also add the `walk.feedback` getter and give it the update function and the `Recovery` object.

[performance-budget](../../src/things/performance-budget/index.ts) needs no change. The module calls its `registerCost` and wraps its own update in `scope`, as night-light-rendering does.

Run the existing checks of hud-core-readouts, exposure-and-tonemapping, audio-mix-and-priorities, capture-harness and damage-model.

**Test control.** Under loopback with `?qa`, expose `walk.feedback`. It does not exist today, so each milestone builds its part before its checks can run. The control is absent in a normal page.

* Milestone 1: `hit`, which calls the real `DamageModel.contact` with a given actor, cause, dose, normal and point. `health(hp)`, for a standing player. The damage model has no way to set health, so this gives `professional` care, worth 40 HP a time and each with a new receipt, up to 100, sends `explicit` doses of at most 25 down to the target, clears the markers and sets the strengths as on a reload. `burn(dose)`, which calls `bindOwner` and then `expose` with fire, where 0 ends it. `advance(ms)`, which steps active play in 1/60 s steps with no other input and does nothing while the game is paused, travelling or at a lift's floor picker. `refresh()`, which turns the markers to a camera the test has moved, with no time passing. `sample()`, which returns `read()`, the target strengths and marker rectangles. `enabled(value)`, which removes only this item's drawing for a comparison.
* Milestone 2: `beats()`, a list of beat start times on the same clock, and a capture-harness fixture named `damage-feedback-overlays` that takes `hp` and `enabled`.
* Milestone 3: `publish(facts)`, which attaches to the HUD under the reserved owner names for stamina, cold, wet and drunk, and `effort(seconds, rested)`, where `rested` is the time in ms since effort last rose.
* Milestone 4: `fault(name)` for the two shaders, starting a sound, the temperature call, a listener and storage.

Consumers: `health-and-injury-effects` holds `blur` and `drain` for a few seconds after a head blow and adds the breathing. `sprint-and-stamina`, `weather-body-responses`, `wetness-dirt-and-washing` and `food-and-drink-effects` publish to the HUD and need no call here. `photo-mode` and `knockout-and-arrest-screens` call `suppress`.

## Coverage

This applies to the one player, everywhere on the map, indoors and outdoors, on foot, seated, swimming and driving, at every hour and in all weather. It applies to all current causes of player damage: fist, counter, bite, shove, kick, running punch, charged punch, tool, projectile, impact, glass, explicit, fire and breath. Landing and slip are excluded by the marker rule but still count toward colour loss and heartbeat. The playable map does not reach Kitchener yet, and no place is named in the code, so nothing changes when it does. A cause added later uses the general rule without a change here.

It covers mouse and touch layouts from 320 × 480 to 1920 × 1080, both picture paths, English and French, and text size 1 to 2. On the day this ships, hits, low health and legacy tiredness work in normal play. The drunk, cold and wet effects can be seen only through the test control until their owners publish, and the module reports each of those as an absent owner in the QA sample. Residents, animals and other cameras never receive these effects.

## Art direction

The approved reference asset is the shipped HUD body strip of hud-core-readouts. Reuse its flat shapes and colours. Crescents and ring are coral `#ff9c88`, the HUD colour for a loss, with a `#172222` outline. The coral has 8.04:1 contrast against the outline, so the mark reads on snow and on night asphalt. Its linear red share is 1 / (1 + 0.3325 + 0.2462) = 0.633, under the 0.8 that counts as saturated red. In forced-colours mode use `CanvasText` with a `Canvas` outline.

Draw the crescents as five reusable SVG paths, one of them the ring, in a single node placed as the first child of `#hud`, with `aria-hidden` and no pointer events. The edges are clean and round. There is no blood, no cracks, no gradient, no glow and no arrowhead. The direction is the middle of the crescent.

The picture effects should look like a change in how the player sees, not like a frame laid on the screen. Colour loss keeps the brightness of brick, snow and sky. The blur in a corner looks like a lens losing focus, with no doubled edges. The cold cast on snow should look like early morning shade. The heartbeat is dry and close, with no echo.

Budgets, which cover the whole item because there is one player and one view:

* No added draw calls, triangles, render targets or textures. There are two added shader programs. Texture memory is 0 MB, so there is no compressed format to name.
* At most 0.10 ms of main-thread time for the 95th percentile update with four crescents, the ring and all effects moving, and at most 0.30 ms for any update.
* At most 0.60 ms of extra GPU time at the game's desktop limit of 3,350,000 pixels with full blur. The blur reads 12 extra samples over 68.2% of the picture, which is 12 × 0.682 × 3,350,000 = 27.4 million reads a frame. The time limits here and above are chosen as small shares of a 16.7 ms frame. Nobody has measured them, and the builder must do so on Ralph.
* One audio voice, with four oscillators for each beat, all released after it.

There is no reduced-detail version, so no parity check is needed.

## Milestones

```json
[
  {
    "title": "Directional hit markers with their setting",
    "goal": "Every real loss of health from a blow shows a graded crescent on the correct side that follows the camera, or a plain ring when there is no direction, with the Full, Reduced and Off setting saved and the test control in place."
  },
  {
    "title": "Colour loss and heartbeat when badly hurt",
    "goal": "Below half health the player's own view drains toward grey and at a quarter a synthesised heartbeat starts, both clear with natural recovery, and each has its saved setting."
  },
  {
    "title": "Soft edges and cold and wet tints",
    "goal": "Exhaustion and drink soften the edges and winter cold and wet tint them from published facts, held strengths and the legacy tiredness fallback, with a sharp centre and saved settings."
  },
  {
    "title": "Combined effects, failures, accessibility and cost",
    "goal": "All effects work together at the worst case across the map, survive suppression, restarts and failing services, respect reduced motion and the shared limit, and stay inside the time budgets on Ralph."
  }
]
```

## Acceptance checks

All checks run on Ralph with `node tools/things/damage-feedback-overlays/check.mjs N ../proof`, where N is the milestone. Each case starts from a fresh page with no saved data, the default student, seed 12345, language en-CA, text size 1, device scale 1, no inputs held, and audio started by one click on the speaker button. Set the time as `tools/things/damage-model/check.mjs` does. Fix the page clock at 2026-12-19T17:00:00Z before loading, answer `/conditions` with that time and no weather report, and store sky and minute in `waterloo.atmosphere.v1`. `Date.now` alone does not set the game's clock. A capture-harness case instead uses `when` 2026-12-19T12:00:00-05:00 and `seed` 12345. Wait for `walk.things.ready`, call `walk.freeze()` and await `walk.streaming.drain()` before time 0. Times are active play milliseconds from `advance`, which moves in 16.67 ms steps, so every time below has a tolerance of 17 ms unless another is given.

Pose Q is the Arts Quad in clear weather at minute 720 with `walk.go(57.8, 58.1, 1.438, 0.084)`. The normal camera is the settled follow camera near (62.590, 6.994, 58.740). The wide camera is at (61.632, 7.267, 58.612) with a 76° field, looking at the player 1.2 m up. The check moves the player's own camera there, calls `refresh()` and renders, so the overlays must appear in it. Pose P is University Shops Plaza in rain at minute 1140 with `walk.go(268.4, -239.2, 0.534, 0.069)`. Page screenshots include the canvas and the HUD. A separate recorder saves them, and it must not use this module's own state to decide a pass.

1. Milestone 1, normal and wide view. At Q, 960 × 540, start at 100 HP. At 0 call `hit` with actor `resident:probe`, cause `counter`, normal (1, 0, 0) and point 1.4 m above the player's feet. Require 80 HP and one medium crescent on the next painted frame, with a radius of 108 px. If it is smaller, a HUD item is within 127 px of the centre and must be cleared first. Its middle angle is −7.61° within 0.5°. The middle of its thickness is at x = 480 + 111.5 × sin(−7.61°) = 465.2 and y = 270 − 111.5 × cos(−7.61°) = 159.5, within 1 px, after 100 ms. Opacity is 1 at 500, 0.5 at 800 within 0.05, and the node is hidden at 1,020. Call `health(100)` before each repeat. Repeat with normals (−1, 0, 0), (0, 0, 1) and (0, 0, −1), which are blows from the east, north and south, and require 172.39°, 82.39° and −97.61°. Capture all four in both views.
2. Milestone 1, turning camera. Repeat the first hit and at 200 set the camera yaw to 1.438 + π/2. Require the same marker at atan2(0.9912, 0.1324) = 82.39° on the next frame, with its age unchanged. On every frame the angle must also match the one that the recorder works out from the matrix of the camera that drew it, within 0.5°. Then turn by 10° on each of the next 36 steps, 600 ms in all, and require 36 angle changes of 10° within 0.5° and none through the wrong side.
3. Milestone 1, grades, merging and limits. From 100 HP send four hits 1,100 ms apart, so that each marker has gone before the next. Require light for glass with a resident actor (5 HP), medium for shove (10) and fist (20), and last heavy for kick (30), which leaves 100 − 65 = 35 HP and puts the player on the ground. In a fresh page at 5 HP send a fist and require a medium marker although the loss is 5. In another fresh page at 100 HP send `explicit` doses of 5 from compass directions 0°, 72°, 144°, 216° and 288° at 0, 50, 100, 150 and 200. Require four markers at 210, with the first one gone. Send another from 20° away from the newest at 300 and require four markers, the newest one refreshed and still at opacity 1 at 880.
4. Milestone 1, edge cases with no false direction. Require no marker for a missed punch, a snack, a landing with a 10 m drop at 14 m/s, a slip, glass whose actor is `player`, glass whose actor is a registered pane, a hit during the 1,000 ms grace after waking, and a page reload at 40 HP. Require a ring and no crescent for `DamageModel.contact('player', 'probe', 'fist')` with no details, and for a normal of (0.1, 0.995, 0), whose horizontal length 0.1 is under 0.2. Require a ring for a normal of (0, 0, 0) with a real point. Call `burn(10)` at 0 and `burn(0)` at 3,200, and require one ring whose opacity stays at 0.6 from the first tick at 1,000 to the last at 3,000.
5. Milestone 1, small screens. At 320 × 480 and 480 × 320 with touch, at P with French and text size 2, show sequence S. The player starts at 100 HP and takes `explicit` 25 from three sides, `professional` care of 40 HP, `explicit` 25 from the fourth side and the same blow once more. That gives 25, 65, 40 and then 15 HP. Every blow is heavy and none reaches the 30 HP that would knock the player down, so four heavy crescents and a low-health strip show together. Send it all within 200 ms. From the real rectangles require r between 44 and 64, no part of a marker inside the 44 px aim square, every button and strip drawn above the marker, and a tap through the marker reaching the control under it. Capture the normal and wide view at each size.
6. Milestone 1, setting. Open the settings page by key and by touch from the map at Q. Choose Reduced, close the map and require 55% opacity for a new hit. Choose Off, close the map, send a hit, advance 200, choose Full, close the map again and require no marker until a new hit. Reload and require the last choice. Put an extra key and one wrong value in the saved record. Require the wrong one to read Full and the others to stay, then change one, reload and require the change to have been saved. Confirm that Audio still opens, goes back and returns focus as before.
7. Milestone 2, normal and wide view. At Q start at 45 HP and at 0 send a 20 HP counter, leaving 25. The strength moves from 0.125 to 0.625, which takes 0.5 × 800 = 400 ms. Freeze the frame at 1,000 and draw it with `enabled(false)` and `enabled(true)`. On a yellow umbrella, a brick wall and the grass, convert the pixels to linear light. If one of them is not in view, use another patch of 20 × 20 pixels whose plain linear channels differ by at least 0.1. Require the distance of each colour from its own grey to be 1 − 0.46875 = 0.531 of the plain picture within 0.03, and the luminance to change by no more than 1 of 255 codes. Capture 100, 50, 40, 25 and 10 HP in both views and confirm by eye that signals and signs remain readable.
8. Milestone 2, recovery and heartbeat. Continue check 7 with no input. Require beats at 300 + 750 × n ms for n = 0 to 6, seven in all with the last at 4,800, because health reaches 26 HP at 5,500 and the flag clears. With sound captions on, require one caption, a hurt strength of 0 no later than 18,000, and no beat after 5,500. Render one beat in an `OfflineAudioContext` and require the two tones 280 ms apart within 10 ms, because `advance` runs faster than the audio clock. A person must confirm on laptop speakers and headphones that the beat is audible and does not cover speech.
9. Milestone 2, edge cases. At 25 HP open the map at 1,000 and close it after 3,000 ms of real time. Require no beat and no change in any strength while paused, and at most one beat in the first 750 ms after. Knock the player to 0 HP and require strength 1 and no beat until the damage model reports the player standing, then a target of 0.625 and a first beat 300 ms after the low flag returns. Record one capture-harness take with the fixture at 10 HP, the player's view and one added fixed camera. Require the added camera to match the same take with the fixture's `enabled` false exactly, and the player's view to show the 75% mix. Set each of the two settings to Reduced and Off and require a 21.875% mix at 25 HP, half gain with no pulse, and silence within 50 ms.
10. Milestone 3, tired and drunk. At Q publish stamina 80/80, 20/80, 10/80 and 0/80, waiting 3,000 ms after each. Require blur of 0, 0, 0.5 and 1. At 0/80 compare frozen frames. The rectangle from (337, 185) to (623, 355) must match within 1 of 255 codes, because the effects use a second shader program and because its corner is at q = √((143/480)² + (85/270)²) / √2 = 0.307, under 0.45. Edge contrast in the four 120 × 90 corners must fall by at least 40%, a chosen limit. Use only corners whose plain picture has an edge with at least 10% contrast, and require at least two. With drunk true and stamina at 10/80 require 0.7, the larger value, not 1.2. Capture normal and wide views of each. Then hold forward for 1,000 ms at full blur and require the same path as with the effect off within 0.001 m.
11. Milestone 3, tiredness without a stamina owner. Remove the publisher and use the sports field of the player-controller checks, `walk.go(588.2, 172.3, 0, 0.18)`. Call `effort(85, 10000)`, which gives a rest factor of 0. Hold run until effort is 90, which needs at least 5,000 ms and must take no more than 6,000, about 35 m. Require a blur target of 1 and the game's existing Exhaustion notice. Release everything and count from the last frame at 90. At 4,000 ms effort is 82, giving (82 − 67.5) / 22.5 = 0.644. At 7,000 ms effort is 76 and the rest factor is 0.5, giving 0.378 × 0.5 = 0.189. At 10,000 ms the target is 0. Read targets for these numbers, with a tolerance of 0.02. For sitting, use the backed bench of art-reference-set at `walk.go(17.48, 67.57, 1.20, 0.32)`, call `effort(90, 0)`, press E at the Sit prompt and require effort to stand still and the target to be 0 at 10,000 ms. Publish stamina 80/80 during a second run and require the fallback to stop on that update.
12. Milestone 3, winter. At Q use the winter set-up of `tools/things/temperature-and-comfort/check.mjs`, which pins 15 January 2026 at 06:00 EST, clear, with wind (3, 4) m/s, where the apparent temperature is −17.82 °C. With cold false and wet false require an unchanged picture, which shows that nothing is guessed. It is dark at that hour, so pin 12:00 for the colours. Publish cold and after 4,000 ms draw one frozen frame with `enabled(false)` and `enabled(true)`. In the four outer corners, where q is above 0.85, take pixels whose plain linear channels all lie between 0.05 and 0.80, so that nothing clips. Require median factors of (0.87, 1.02, 1.18) within 0.03. Publish wet alone and require (0.78, 0.95, 0.96). Pin the air at 12, 7.5 and 2 °C and require wet strengths of 0, 0.5 and 1. At 2 °C go outside the Student Life Centre with `walk.go(-258.4074, -228.9661, 1.4466, 0.12)` and wait for a wet strength of 1. Then use the set-up of banking-and-cards, which loads the layout at level 0, enters it through `walk.rooms` and teleports to `room.world(-7.81, -9.73)`. Require the wet tint to be gone 5,000 ms after the reading first says `inside`, although the air still reads 2 °C. A person must also walk in through a real door once. Capture both tints in normal and wide views with sky Snow at noon and at 20:00.
13. Milestone 3, settings and holds. Test Reduced and Off for `blur` and `tint`, and require 0.5 and 0 of each strength on the first frame after the map closes. Hold blur 0.4 for 3,000 ms as `health-and-injury-effects` and require it to end by itself. While drunk is true, hold blur 0.2 as `impairment-effects` and require a target of 0.2, then 0.7 after release. Require RangeError for strengths −0.01, 1.01 and NaN with no change to `read()`.
14. Milestone 4, everything at once. At P in rain publish stamina 0/80 and cold, wet and drunk true, pin the air at 2 °C, wait 4,000 ms and send sequence S of check 5. It ends at 15 HP, where the grey mix is 0.875 × 75% = 65.6% and the heart beats 95 times a minute. Capture normal and wide views at 960 × 540 and both touch sizes. Confirm that the way ahead, the crosshair, the HUD strip and all buttons are readable. Record 10 s of frames and count luminance changes. Require no more than 21,824 square CSS pixels that change by 10% or more in opposite directions more than three times in any second because of this item, found by comparing the same seeded run with `enabled(false)`.
15. Milestone 4, places and movement. Repeat a side hit of 5 HP at 25 HP at these places.
    * Ring Road at `walk.go(280.32, -101.35, 0.67, 0.16)`.
    * The east side at `walk.go(1404, 415, 0, 0.17)`, on foot and then in a moving car.
    * Inside the Student Life Centre, as in check 12.
    * On the steps of the `arts-up` case in `tools/things/movement-test-courses`.
    * In Silver Lake from `walk.go(1075.7175, 397.1314, -2.540395, 0.18)`, after holding forward for 2,500 ms.

    Require the angle rule of check 2 to hold within 0.5° in each and the player's path and the camera to match the same run with the effects off within 0.001 m and 0.01°. Add a Kitchener street when the playable map reaches one. Today `walk.go` refuses to go there.
16. Milestone 4, failures and accessibility. Use `fault` for each name in turn and require the behaviour in States and edge cases, with a full picture every time. Call `walk.things.stop()` and await `walk.things.restart()` 20 times during a hit at 10 HP. Require one overlay node, one settings page, two registered sound cues and one heart after each start, and none after each stop. Turn on reduced motion and require no size change and no pulse. Take the `limit` hold and require all five effects at Reduced while the saved choices stay Full. Travel at 10 HP and require no grey in any flight frame. Suppress for a photo and require the next frame to match `enabled(false)` exactly. In forced colours require a visible outline.
17. Milestone 4, cost. At Q and P in both views, alternate 300 frames with `enabled(false)` and 300 frames with the state of check 14, five times, in a 1920 × 1080 window at device scale 2. The game's pixel limit then draws about 2440 × 1372 = 3,347,680 pixels. Read `walk.info()` directly after `walk.render()` and require equal draw calls, triangles and texture counts in both states. Require the module's update to stay within 0.10 ms at the 95th percentile and 0.30 ms at most, measured by performance-budget. The browser's clock can be as coarse as 0.1 ms, so time groups of 100 updates and use each group's mean for the first limit. Require the median GPU time to rise by no more than 0.60 ms, using the WebGL extension `EXT_disjoint_timer_query_webgl2`, which nothing in the project uses yet. If Ralph's browser lacks it, compare median frame time with the frame limit removed. With all strengths at 0 require byte-identical pictures and no measurable GPU change above 0.05 ms.
18. Milestone 4, comparison with the reference. A person who can play video compares the marker's arrival and fade with the Fortnite clip above and with a current GTA V recording, and compares the low-health colour and drunk edges with GTA V. They write down the clip, its date, its frame rate and the frame numbers. If the marker fade in the clip differs from 400 ms by more than 200 ms, report it for a decision before changing this spec.

## Out of scope

* HP, wounds, recovery speed and what counts as a hit belong to `damage-model`.
* The flinch, stagger, camera kick and written notice for a hit belong to `player-hit-reactions`.
* Camera sway, lagging view, drifting and slurred speech belong to `impairment-effects`.
* Bandages, limping, heavy breathing and the trigger for a head-blow blur belong to `health-and-injury-effects`.
* The stamina, cold, wet and drunk facts belong to `sprint-and-stamina`, `weather-body-responses`, `wetness-dirt-and-washing` and `food-and-drink-effects`.
* The mark that confirms the player hit someone else belongs to `crosshair-and-target-feedback`.
* Rings that show where a sound came from belong to `visual-sound-indicators`.
* The slow fade and title card at a knockout or arrest belong to `knockout-and-arrest-screens`.
* Visible breath, snow on clothing and drops on the camera belong to `steam-and-breath` and the weather items.
* The first-launch offer for flashing effects belongs to `photosensitivity-safeguards`, and colour filters to `colour-and-contrast-options`.
* Controller vibration is left out because the wanted line does not ask for it.
