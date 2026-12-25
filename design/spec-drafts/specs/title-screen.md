# Title screen

## Summary

Opening the game shows WATERLOO, five choices and the version number over a slow flight above the real city. The flight uses the full game world around the place where play will start, lit for the current time and weather in Waterloo. The choices are Continue, New life, Settings, Credits and Quit. The menu appears while the city loads behind it, so Continue changes the picture to play in at most 250 ms once loading is finished. Nothing in the saved life moves, and no world record is written, while the title is open. Existing tests, recordings and duty links go straight into play as they do now.

## References

No footage was timed for this spec, because the computer that wrote it cannot play video. Every new timing below is therefore marked "chosen".

- [Game direction](../direction.md), read 24 December 2026. It sets GTA V as the benchmark, forbids copied art and music, forbids white flashes and treats any visible change of detail as a defect.
- [UI framework](ui-framework.md) and [settings menu](settings-menu.md), read 24 December 2026. Take the colours, type, control sizes, `makeControl`, the French text rules and the settings `mount(container, back)`.
- [Main loop](../../src/main.ts), [flight](../../src/aerial.ts), [weather](../../src/weather.ts), [crowd](../../src/crowd.ts), [terrain](../../src/terrain.ts) and [atmosphere](../../src/atmosphere.ts), read at commit f70c840 of 23 December 2026. They give the load order, draw distances, fog, shadow maps and pixel limits quoted below.
- [Performance budget](performance-budget.md), read 24 December 2026. The hard laptop ceilings are 20 ms at the 95th percentile, 1,500 calls and 5,000,000 triangles. The phone ceilings are 35 ms, 1,200 calls and 4,000,000 triangles.
- [GAMINGbible on Rockstar menus](https://www.gamingbible.com/news/gta-6-menu-divides-restless-gamers-780641-20251027), 28 October 2025. It says GTA V loads the player straight into a mode. Take the short path into play. This title adds one press, because the wishlist item asks for five choices.
- [Start screen over a live world, a San Andreas mod](https://github.com/anc1eeent/parallax-hud-gta/pull/40), merged 20 December 2026. Take the idea of a live world with play on hold. Do not take its code, pictures or layout.
- [FancyMenu panorama documentation](https://docs.fancymenu.net/docs/en-US/panoramas), updated 25 November 2026. Its default panorama turns once in about 4 minutes, or 1.5 degrees a second. Take this as the scale of a slow title turn.
- [Xbox Accessibility Guideline 117](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117), updated 2 December 2026, and [WCAG 2.2 criterion 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html), updated 16 November 2026. Movement that starts by itself, lasts over 5 seconds and sits behind other content needs a control that pauses, stops or hides it.
- [Chrome, Web Audio autoplay policy](https://developer.chrome.com/blog/web-audio-autoplay), describing Chrome 71 of December 2018. A page can start sound only after the person has clicked, tapped or pressed a key on it.
- [MDN, Window.close()](https://developer.mozilla.org/en-US/docs/Web/API/Window/close), modified 21 August 2026. A script can close only windows that web content opened. A tab the person opened usually stays open.
- [OpenStreetMap attribution guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines), adopted 25 June 2021. A game may put its credit on a start screen, a credits page or a menu.
- [Open-Meteo licence](https://open-meteo.com/en/licence), read 24 December 2026. Displayed weather needs a link reading "Weather data by Open-Meteo.com" and the licence is CC BY 4.0.

## Player experience

I open the page. Within a moment the word WATERLOO and five choices are standing on dark green ink, and a thin line shows the campus loading. If I press Continue now, the row says "Continuing when loaded" and I never have to press it again.

The ink dissolves and the city is behind the menu. I am about 60 m above the Arts Quad, looking down across paths, trees and roofs, and drifting sideways at a walking pace. It is snowing because it is snowing in Waterloo. People cross the quad and buses pass on the ring road. A line under the name says "12:00 · Snow · −4 °C". My first click also brings up the title theme.

Continue says where and when my life will resume. I press it, and the flight dissolves into the street behind my student. I can walk from the first frame of play. If my life was saved late at night, the light changes to night inside that dissolve.

New life asks before it erases anything. Settings and Credits open over the same view and return me to the same row. Quit closes the window, or a quiet page says I can close the tab.

A good version feels like looking at a real place through a window. A bad version shows a loop of video, a map edge, buildings that pop in, text lost against snow, a camera passing through a roof, a second loading bar after Continue, or a clock that ran on while I read the credits.

## Behaviour and numbers

Coordinates are metres east (x) and south (z), with height y up. Bearings are degrees clockwise from north. The player's start position is C and the ground height there is g.

### When the title appears

A pure function `skipped(location, window)` decides once, in `reset.ts`, before any other module runs. `start()` reads the answer. The title is skipped in each of these cases:

- `?qa` is present on `localhost` or `127.0.0.1` without `title` also being present.
- `?qa` and `__take` are both present, which marks a recording, without `title` also being present. In a recording `frame()` never starts, so `walk.advance()` must call `title.frame(1 / 60)` while the title is open.
- The address has `?shift`, `?ion`, `?play` or `#platform5`. `?play` is new and works on every host.
- The page is reloading to begin a new life, as described under New life.

In a skipped load every existing step, class, wait and picture stays as it is today. `?qa&title` shows the title with the QA surface available. The title appears once per page load, and no command returns to it from play.

### Load order

1. `main.ts` builds the title elements before it calls `bootstrap`. The body gets the class `title`. The existing `#loading` screen stays until these elements are in the page, then its `#status`, `.line` and `#retry` nodes move into the title's foot. They are the same nodes, so the existing status writes and `fail()` continue to work. No other node moves: the UI framework throws in `setup` when `#audio`, `#credit`, `#hud`, `#scene` or its other nodes are missing, and one setup error stops every feature and the map. The title shows its own speaker button and calls the same `sound.enable`.
2. The existing load runs unchanged, including the choice of start position and the placement of the player by `travel(0)`, `go` or custody. `go` calls `pets.leave()`, which can save, so the write gate below must already be shut.
3. After the player is placed and `host.ready` is true, the title draws the first flyover frame. It then adds `ready` to the body, so `ready` keeps its present meaning that the world can be drawn. `travel()` also reads a missing `ready` as the first load. In `main.css`, `ready` shows `#crosshair` and hides the pointer over `#scene`. The `title` class must undo both.
4. The ink background fades out over 350 ms. This is the existing startup fade in `main.css`. The menu does not move or fade.

The menu must be on screen no later than one painted frame after the main script starts. The title adds no download. Its first flyover frame may compile shaders and build shadows, and the builder measures that time.

### What runs during the title

`frame()` calls `title.frame(dt)` in place of `update(dt)` and `render()` while the title is open. The existing clamp of 0.001 to 0.084 s applies. `title.frame` runs a preview of the world. A step of `update()` that this table does not name is held.

| Runs in the preview | Held still in the preview |
| --- | --- |
| `waterloo.tick`, in live observation as described below | The game clock. Never call `bridge(city).begin`: even `begin(0, true)` publishes the saved time over the live sky |
| `p.elapsed`, `gfx.time`, `advanceWind`, `site.tick` | `controls.tick`, `life.step` and `life.pose`, the player's physics, seat, car, bicycle and swimming |
| `traffic.clock`, `traffic.tick`, `transit.tick`, `motors.drive`, `motors.weather`, and `junction(city).begin` with an interval made from the observed times | `homes.update`, `learning.tick`, `study.update`, `picnic.update`, `shift.platform`, `repairs`, `recovery`, `pets`, `cabins` |
| `crowd.tick`, `yardLife.update` and `homeLife.update`, for drawing only | `city.before`, `city.tick`, `city.reviewTick`, `response.tick`, `detained()` changes, `junction(city).contact`, `fleet.collide` |
| `skyView.draw`, `atmosphere.view`, `gfx.sky` at the eye, `woods.update`, `fleet.draw`, `presentations`, `render()` | `chase.tick`, `trail.tick`, `sound.tick`, `hud.draw`, prompts, `rooms.scan`, `rooms.animate`, `arch.doors` |
| Feature modules whose descriptor has the new field `preview: true` | Every other feature module |

The student stands at C today, in the middle of the picture. Hide `avatar.group` and the pet while the title is open.

`p.elapsed` starts at 0 on every load, but it is not free to run. A bicycle hire in `cycles.ts` is charged by it, and `cabins.ts`, `encounters.ts` and `connections.ts` keep start times from it. The title records it when the flight opens and puts it back before play. It then sets `crowd.next` to 0. A traffic collision, theft or conversation cannot begin in the preview, because their owners are held. `crowd.find` can restore an encounter, so skip that branch while the title is open.

`preview` is a new field on `Thing`, and `preview(frame)` a new host method that updates only the marked modules, in the order of `update`. A module may set it only when it can draw at a supplied time without changing its saved state. The candidates that have an `update` today are `level-of-detail`, `surface-weather-layer`, `wind-field`, `night-light-rendering` and `exposure-and-tonemapping`. `time-of-day-lighting` has none, because `skyView.draw` drives it. `weather-system` must stay unmarked: its first update saves a new life's weather plan. If a candidate fails the storage check below, leave it unset and it keeps the state it loaded with. An error in a marked module releases it and everything that depends on it, as in `update`.

### Current time and weather

Changing `Waterloo.tick` alone cannot show the live sky. `src/things/game-clock/live.ts` supplies `projection`, and the sun, lighting and exposure modules all ask it for the time. `environment-state` also reads `choice.sky`, and with no chosen sky it shows the simulated weather of `weather-system` instead of the report. Three parts are needed:

1. **Time.** Add `observe(epoch)` to the bridge in `live.ts`. While it is set, `projection` returns that instant ahead of the map's time preview and the saved clock, and trains are synchronised to it. The clock service never moves. The title passes `waterloo.wall()` each tick. `observe(undefined)` publishes the saved time again.
2. **Weather.** With a report, the title computes `outlook(waterlooSun(waterloo.wall()), report)` and puts its sky, cloud, precipitation, rate, temperature and wind in a `replacePins('title-screen', ...)` layer of `environment-state`. A pin outranks both the choice and the simulation, and is not saved. Replace it only when the report changes, because each replacement recomputes the environment. `clearPins('title-screen')` removes it.
3. **Ground.** Do not write snow or water deposits while observing: `environment-state` rejects a change whose instant is not the clock's. The ground shows the saved life's cover.

`observeLive(on)` in `title-screen` does all three. It never calls `waterloo.set`. The existing refresh, 12.5 s timeout, 3 hour expiry and offline rule continue.

The line under the name shows the minute, sky and temperature from that value, for example "12:00 · Snow · −4 °C". It updates when the displayed minute, sky or whole degree changes. When there is no report the title sets no weather pin, the flight keeps the game's own weather, and the line shows the time and "Live weather unavailable" with no temperature. It must never present the game's weather as an observation.
### The flight

The flight is a level circle around C through the full game scene. It does not use the simplified scene in `aerial.ts`, whose block buildings and round trees are made for views from 370 m or more.

| Quantity | Value | Source |
| --- | --- | --- |
| Circle radius | 80 m around C | Chosen, so the whole view stays inside the 182 m at which street props are built |
| Lap time | 168 s | Chosen. It gives 2.14 degrees a second, close to the 1.5 of the panorama reference |
| Speed | 2π × 80 / 168 = 2.99 m/s | Follows from the two rows above |
| Direction | Clockwise seen from above | Chosen, one constant direction avoids any reversal |
| Eye bearing from C | 150 + 360 × t / 168, modulo 360 | Chosen, the first view at Arts Quad then has Dana Porter Library's lower walls at the top centre, clear of the menu |
| Aim point | 30 m from C at the eye bearing + 70 degrees, at height g | Chosen, so the eye looks ahead of its travel and slightly inward |
| Vertical field | 40 degrees up to 16:9. Beyond 16:9 it is 2 × atan(0.6471 / aspect) | Chosen, a narrower lens than play for a calm view. The cap keeps the horizontal field at 65.8 degrees |
| Eye height | max(g + 62, T + 18) m | Chosen. T is the highest roof or tree top within 100 m of C |
| Near and far planes | 0.5 m and 1,250 m | Near is chosen for depth precision, far is the present camera's. Play uses 0.052 m, 1,250 m and 56 degrees, and `chase.tick` restores only the field |

The eye is at x = Cx + 80 sin(b), z = Cz − 80 cos(b) for eye bearing b. The aim uses the same form with 30 and b + 70. The horizontal distance from eye to aim is √(80² + 30² − 2 × 80 × 30 × cos 70°) = 75.22 m at every moment.

At Arts Quad C is (57.8, 58.1), g is 5.207 m and T is 41.76 m, the roof of Dana Porter Library. The height is max(67.207, 59.76) = 67.207 m. The camera looks down by atan(62 / 75.22) = 39.5 degrees.

| t (s) | Eye bearing | Eye x, y, z | Aim x, y, z | View bearing |
| --- | --- | --- | --- | --- |
| 0 | 150 | 97.80, 67.207, 127.38 | 38.52, 5.207, 81.08 | 308 |
| 14 | 180 | 57.80, 67.207, 138.10 | 29.61, 5.207, 68.36 | 338 |
| 28 | 210 | 17.80, 67.207, 127.38 | 28.26, 5.207, 52.89 | 8 |
| 84 | 330 | 17.80, 67.207, −11.18 | 77.08, 5.207, 35.12 | 128 |

I evaluated the formulas at their limits against `campus.json`. The highest roof in the map is 87.68 m, which gives a height of 105.68 m above ground near 10 m, or 95.8 m of clearance above the ground. The farthest ground point in view, measured from C on level ground, is:

| Eye above ground | 9:16 | 16:9 | 21:9 | 32:9 |
| --- | --- | --- | --- | --- |
| 62 m, the least | 120.5 m | 175.0 m | 141.0 m | 116.9 m |
| 95.8 m, the most | 103.0 m | 161.5 m | 142.2 m | 126.6 m |

No case exceeds 175.0 m. The terrain is loaded to 410 m and the page set reaches at least 512 m from C, so the edge of the loaded city cannot enter the view. The top of the picture is always at least 39.5 − 20 = 19.5 degrees below the horizon, so the sky itself is not in the flight. Weather and hour show in light, shadow, fog, rain or snow falling within about 21 m of the eye, lamps and windows, and in the line of text.

A crowd is drawn today to 107 m on desktop and 78 m on touch, and seated people to 73 m. Props are kept in 56 m cells from 182 m, moving vehicles to 274 m and parked cars to 206 m. All are measured from the player at C. The crowd needs four changes while the title is open, in one `view` override on `crowd`:

- The range is 182 m on both for walkers and seated people. The number alone is not enough: `paths.ts` files each path within 112 m and seats are filed within 84 m, so the search must read `walks.paths` and every seat instead of those grids.
- `crowd.tick` hides a person over 17 m from the player who stands behind the camera's direction as seen from the player. In the flight that hides people between the eye and C. Measure that test, and the pose, dog and shade distances, from the eye.
- The limits of 43 people on desktop and 26 on touch, less `reserved`, stay in force, chosen nearest to the aim point first.
- A person entering or leaving that limited set must do so outside the picture or behind a building. If the limit is too low for that, the set is held for the whole time each member is in view.

Parked cars use full detail only within 43 m of the player, and `render()` switches two mirrors on by camera distance. Check 18 covers both.

The sun's shadow area during the title covers a 175 m radius around C. Its texels are 350 / 3,072 = 0.114 m on desktop and 350 / 1,536 = 0.228 m on touch. At 540 lines one pixel at the aim point is 0.131 m, so a desktop texel is smaller than a pixel. The fast-travel widening in `main.ts` changes the radius and scales the normal bias by the square root of the ratio, here √(175 / 42) = 2.04 on desktop and √(175 / 28) = 2.5 on touch. Radius alone would cut shadows off: the light stands 116 m from its target with planes at 0.5 and 245 m, and at noon on 19 December the area spans depths from 116 − 161 = −45 m to 277 m. After each `skyView.draw()`, move the light back along its own axis to 300 m and set its far plane to 500 m, both chosen. Restore radius, position, planes, target and bias on leaving. The cost of this wider shadow has not been measured.

If C is indoors, the flight still circles above the building. Draw the outside: hide `rooms.active`, show the terrain, close the shell with `arch.upstairs(undefined)` and set `gfx.inside` to 0. The snap at Continue restores the room.

Aim and height are fixed when the title opens. The camera has no shake, bob, banking or zoom.

### Holding the view still

A button in the foot reads "Hold view" and becomes "Move view". It stops or resumes t. The people, traffic and weather continue. The second button, "Plain background", covers the city with solid map ink `#1c2928` and stops the preview and its drawing. Both choices are saved on the device.

When Reduce motion is on, the flight opens held at t = 0 and shows "Move view". Pressing it moves the view for this visit only.

### The menu

| Row | Second line | What it does |
| --- | --- | --- |
| Continue | Place and saved time, such as "Arts Quad · Friday 18 December, 22:15" | Enters the saved life |
| New life | None | Asks first when a life exists, otherwise begins |
| Settings | None | Opens the settings screen |
| Credits | None | Opens the credits page |
| Quit | None | Closes the window or shows the farewell page |

A life exists when `localStorage` holds `waterloo.city.1`, `waterloo.households.v1` or any `waterloo.thing.1.` record whose owner is not device scope. The device-scope owners today are `audio-mix-and-priorities`, `localized-text-system` and `subtitles-and-captions`, and `settings-menu` and this item will add theirs. When no life exists the Continue row is absent and New life has the first focus. When storage cannot be read, both rows show and Continue reads "Saved games unavailable" and is disabled.

The place comes from the existing place name for C and the time from the game clock's committed instant. Both appear when the host is ready. Before that the second line is empty and keeps its height, so no row moves.

Rows are native buttons in this fixed order. Up and Down move the focus and stop at the ends. Tab and Shift+Tab also work and reach the foot. Enter and Space activate. Pointer hover changes the row's colour and does not move the keyboard focus. Escape closes an open page or question and does nothing on the main menu. A gamepad uses the framework's menu commands once `gamepad-support` supplies them.

The title draws its rows, question, Credits and farewell page itself. While it is open it sets `controls.blocked` to true and makes the game's own controls inert. That blocks look and movement but not every key: `input.ts` still sends Escape and M to `toggle()`, and with no panel open the framework opens the phone on P and can act on E. So the title also listens for keys on `window` in the capture phase, before `bootstrap` adds the other listeners, and stops every key it does not use.

### Continue, from press to play

The decision is the button's click, which the browser sends on release for a pointer, a touch and Space, and on the first press for Enter. A press that slides off the row and releases elsewhere does nothing. Repeated keydown events are ignored.

1. At 0 ms the row takes its gold active colour, all rows become inert and the event `leaving` is sent. The music starts its fade. The choice can no longer be cancelled.
2. After the next painted frame, in one task, the title renders the flyover once and copies the canvas onto a still image above the scene. The copy must happen in the same task as the render, because the drawing buffer is not kept afterwards.
3. In the same task it calls `observeLive(false)`, restores `p.elapsed`, the shadow light, the crowd override, the avatar and the camera's planes, opens the write gate, then calls `update(0, true)`, `lens.exposure?.cut()` and `render()`, the same three calls that end `go()`. The player, clock, room and sky are now those of the saved life.
4. The menu, the `title` class and the foot are removed. The HUD appears. `controls.blocked` becomes false, the game's controls stop being inert, the scene canvas takes the focus, pointer look follows its existing rule, and the event `playing` is sent. This is the first frame of play and accepts input.
5. The still image fades from opaque to clear over 350 ms in a straight line and is then removed. Play runs under it from the first moment.

Step 4 must be reached within 250 ms of step 1. That limit is chosen to be shorter than the 350 ms dissolve. It has not been measured, and the snap rebuilds the light and may compile shaders, so milestone 1 measures it first. The whole change is finished within 600 ms. The dissolve is not movement, so it is the same under Reduce motion.

Keys or buttons already held when play begins are ignored until they are released, so the Enter or Space that chose Continue cannot jump or interact.

If Continue is pressed while loading, step 1 does not run yet. The row reads "Continuing when loaded" and is marked busy. When the first flyover frame is ready the sequence starts at step 1 without another press. Pressing the row again, or Escape, cancels the request and restores the row. Opening Settings, Credits or New life also cancels it.

### New life

With no existing life the world already loaded is a new one. Its clock was set from the present time during the load. New life runs the Continue sequence. In step 3, once the gate is open and before the snap, it calls `waterloo.select()` with no minute. That is the existing return to Live, and it moves the clock forward by the time spent at the title. The clock refuses it in custody, a car or on transit, none of which a new life can be in. Play then opens at the title's time. The sky becomes the game's own weather, which can differ from the live report.

With an existing life a question opens in place of the rows. It says "Start a new life?" and "Your current life will be erased. This cannot be undone." The buttons are "Keep my life", which has the focus, and "Erase and start". Escape is the same as Keep.

"Erase and start" does the following:

1. It writes `sessionStorage['waterloo.new-life']` as `{"v":1,"keep":[...]}`. The list holds the `waterloo.thing.1.` keys of device-scope owners. If the write throws, the question shows "This browser will not let the game start over." and nothing has changed.
2. It calls `location.reload()`. The normal page-hide saves may run and do no harm.
3. `src/things/title-screen/reset.ts` is the first import in `main.ts`, so it runs before any module reads storage. When it finds a valid flag it removes `waterloo.city.1`, `oak.care.1`, `waterloo.households.v1`, `waterloo.atmosphere.v1` and every `waterloo.thing.1.` key that is not in the keep list. It removes the flag last.
4. The load continues with the plain `#loading` screen and no title, then enters play. When `character-creator` is present, it receives control at that point and before the first frame of play. Until it exists, the present student starts at Arts Quad.

Settings, captions, sound levels, language and text size survive. Damaged and newer-version world records are erased with the rest.

A crash between steps 1 and 3 leaves the flag, so the next load in that tab finishes the job. Closing the tab before step 3 discards the flag and leaves the old life whole. If a removal throws in step 3, the flag stays, the load stops and `fail()` shows the existing retry message. The game must never start with half of a life.

### Settings, Credits and Quit

`settings-menu` is a spec and has no code yet. Until it exists the Settings row is disabled with the second line "Not available yet". After that, Settings calls its `mount(container, back)` in a panel over the flight, and the row is disabled with "Available when loaded" until `host.ready`. Its Graphics section has no world window here.

Credits opens the page from `credits-and-sources-screen` when that item exists. Until then it shows a plain page with these parts in this order: the game name and version, "Map data © OpenStreetMap contributors" linked to `https://www.openstreetmap.org/copyright`, "Weather data by Open-Meteo.com" linked to `https://open-meteo.com/` with "CC BY 4.0" linked to its licence, a link to `assets/sources.txt`, and a link to each `assets/*-license.txt` the build copies. The page scrolls only by hand. Links open in a new tab.

Quit saves nothing, because play has not begun. It stops the preview, silences the sound and calls `window.close()`. If the page still exists after 250 ms, chosen to let a permitted close finish, the farewell page shows "You can close this tab now." and a "Back to title" button that has the focus. The farewell page uses solid map ink and draws no world. Back restarts the preview from the held t.

### Version

The foot shows "Version 1.0.0 (3f2a9c1b04de)". The first part is `version` in `package.json`, which `tools/build.mjs` must pass in as a new define `__VERSION__`. The bare view fixture has no `package.json`, so the build must skip the define there, and code must test `typeof __VERSION__` because some tests bundle sources without it. The second part is the existing 12-digit build stamp, read from the `v` value in the address of `#game-module`. An unbuilt development page shows "Version 1.0.0 (development)". The text can be selected and copied.

### Sound

The title theme belongs to `menu-and-title-music`. This item starts and stops it. Until it exists the live city ambience plays alone, with no placeholder tune.

- The browser permits sound only after a click, tap or key press. The first of these anywhere on the title turns sound on through `sound.enable(true)`, unless the player turned it off with the title's speaker button on an earlier visit. A press made before the host is ready is remembered and used when it is. `enable` creates the audio context and then loads the sounds, for up to 15 s, during which `pending` is true. Every time below counts from the first frame on which `sound.engine.active` is true.
- Ambience is mixed only inside `sound.tick`, which is held. Add `sound.ambience(x, z, yaw)`, which makes the same `engine.mix(field.sample(...))` call and nothing else. The title calls it each frame at C with the view bearing, so no footstep or door sounds.
- This replaces the rule that a new page starts silent, for the title only. When the title is skipped, `#audio` keeps its present behaviour. Sound that is on at Continue stays on in play.
- The music fades in over 2.0 s and out over 1.5 s from the press of Continue or New life. Both are chosen, the second so that the last notes cover the dissolve. The gain is a straight line from 0 to 1 and back. If Continue comes during the fade in, the fade out starts from the present gain and still takes 1.5 s.
- Ambience plays at half its set amplitude under the music. Speech, effects, radio and vehicles are silent. Interface sounds play at their set level. These are factors on top of the player's own levels, and a muted bus stays muted. The mixer has six fixed facts today and none is a title. Its `menu` fact gives music 0.6 and keeps speech at 1, so this item adds a seventh fact, `title`, with these factors. The factors are chosen.
- When the theme ends it starts again after 20 s of ambience, chosen so that a title left open does not become tiring.
- The title's speaker button at the top right copies the look and label of `#audio` and turns the title's sound on and off.

### Text

Add these messages to the text service under `title-screen.*`.

| English | French |
| --- | --- |
| Continue | Continuer |
| New life | Nouvelle vie |
| Settings | Paramètres |
| Credits | Générique |
| Quit | Quitter |
| Continuing when loaded | Reprise dès la fin du chargement |
| Available when loaded | Disponible après le chargement |
| Not available yet | Pas encore disponible |
| Saved games unavailable | Parties sauvegardées inaccessibles |
| Live weather unavailable | Météo en direct indisponible |
| Start a new life? | Commencer une nouvelle vie? |
| Your current life will be erased. This cannot be undone. | Votre vie actuelle sera effacée. Cette action est irréversible. |
| Keep my life | Garder ma vie |
| Erase and start | Effacer et commencer |
| This browser will not let the game start over. | Ce navigateur empêche le jeu de recommencer. |
| You can close this tab now. | Vous pouvez maintenant fermer cet onglet. |
| Back to title | Retour au titre |
| Hold view / Move view | Figer la vue / Animer la vue |
| Plain background / Show city | Fond uni / Afficher la ville |
| Version {version} ({build}) | Version {version} ({build}) |
| Couldn't continue. Try again. | Impossible de continuer. Réessayez. |

## States and edge cases

| State | Enters when | Leaves to |
| --- | --- | --- |
| `loading` | The title elements are in the page | `open` when the first flyover frame is drawn, or `failed` |
| `open` | The flight is on screen | `page`, `leaving`, `farewell`, `failed` |
| `page` | Settings, Credits or the New life question is open | `open`, or a reload for a new life |
| `leaving` | Continue is accepted with the world ready | `closed`, or `failed` |
| `closed` | The first frame of play is drawn | Never leaves |
| `farewell` | Quit did not close the window | `open` |
| `failed` | Loading or entering play threw an error | A reload through `#retry` |

- **No writes.** Until step 3 of Continue opens the gate, no world record may be written. If entry then fails, the gate shuts again. Without this rule, opening the title once and closing the tab would save an empty life and show Continue on the next visit. Add `src/things/title-screen/gate.ts` with `playing()`. These return without writing until `playing()` is true: `persist()` in `city-state.ts`, the page-hide and blur savers in `cycles.ts`, the page-hide savers in `neighbours.ts` and `shift.ts`, `pets.save` and the `city.state` page-hide save in `main.ts`, the persist branch of `set` in `weather.ts`, and `save(slot)` in `feature-modules/index.ts` for any slot that is not device scope. Test `playing()` beside `canSave`, which the game clock already replaces and restores. Do not gate inside `save-state/store.ts`, which would report a skipped write as a failed one. A held feature write is lost, so call `host.flush()` once when the dissolve ends. Device-scope records may still be written. `reset.ts` sets `playing()` for skipped loads before any other module runs, so their saving is unchanged.
- **Load failure.** `fail()` shows its present message in the foot with Try again. Credits and Quit continue to work. Continue and New life are disabled. A queued Continue is cancelled.
- **Late failure of terrain.** `terrain.onError` calls `fail()` and removes `ready`. In `open` the title goes to `failed`. The last drawn frame stays behind the menu.
- **Failure during `leaving`.** Remove the still image, keep the menu and show "Couldn't continue. Try again." with `#retry`. Do not enter play with part of the state restored.
- **Lost graphics context.** Treat it as a load failure and show the existing graphics message.
- **Late results.** Each queued Continue, sound start and settings mount carries the title's visit number. A result that arrives after `closed`, or after its request was cancelled, is dropped and its resources are released.
- **Hidden tab.** The existing hidden check stops the preview, drawing and sound. On return the flight resumes from the same t, with a step of at most 0.084 s. The live time updates on the first tick.
- **Back and forward cache.** A page restored in `open` resumes there and rereads storage. If another tab changed the saved life, the title reloads before Continue is enabled, because the loaded world was built from the older records.
- **Another tab saves a life.** The `storage` event for a world key does the same reload when no page is open, and otherwise when that page closes.
- **Resize.** The field follows the table above on the next frame. The menu keeps its focus.
- **Midnight, dusk and a changed report.** The live line and light follow `value`. The flight position does not jump.
- **Fog.** The fog density can reach 0.01906. Before the shader's height thinning, exp(−(97.48 × 0.01906)²) = 3.2% of the light from the aim point gets through. The flight keeps its height and the city fades into fog.
- **Night.** Windows, street lamps and headlights use their present rules. The title adds no light.
- **Custody.** The player was placed in custody during loading. The flight circles that building and Continue enters custody.
- **Text at 200%.** The rows grow and the column scrolls. No row is cut.
- **After play begins.** The title releases its elements, listeners, still image and preview flags. It keeps no reference to the scene.

## Interfaces

### Provided

`src/things/title-screen/index.ts` exports these for `main.ts`. The title must exist before the feature host, so `main.ts` constructs it.

| Name | Use |
| --- | --- |
| `createTitle({skip, build, version})` | Builds the elements and returns the title |
| `title.world({p, scene, chase, waterloo, sound, host, preview, enter})` | Gives it the loaded world. `preview(dt)` and `enter()` are closures in `main.ts` |
| `title.frame(dt)` | Runs one preview frame and draws it |
| `title.state()` | Returns the state name |
| `title.subscribe(fn)` | Sends `open`, `page`, `leaving`, `playing`, `farewell` and `failed` with the visit number |
| `playing()` from `gate.ts` | True when world records may be written |
| `flight(C, g, T, t, aspect)` from `flight.ts` | Pure function returning eye, aim and vertical field |

A small feature `src/things/title-screen/thing.ts` has `id:'title-screen'`, `scope:'device'`, version 1 and `requires:['save-state','ui-framework','localized-text-system']`. Its record is `{sound:boolean, move:boolean, plain:boolean}` with defaults true, true and false. It gives the title its services when the host is ready. Its `setup` must not throw on a bad record, because that would stop every feature.

On loopback with `?qa&title`, `createTitle` sets `window.titleQA` before `bootstrap`. `walk` cannot hold it, because `walk` exists only after a successful load. It provides:

- `read()` with state, t, eye, aim, field, visit, focus, first-paint and event times.
- `seek(t)`, `hold(on)`, and `centre(x, z)`, which moves the player with `walk.go` and recomputes the flight.
- `live(epoch, report)`, which replaces `wall()` and the report for the title only, and `ranges(scale)`, which multiplies the crowd, prop and parked-car detail ranges but not the crowd limit.
- `storage()`, a hash of every world key, and `music(node)`, a test tone in place of the theme.
- `fail(step)` for `load`, `enter`, `flag` and `remove`. It is kept in `sessionStorage` for one load, so that it can be set before a reload.

No wishlist item lists `title-screen` as a dependency. These items meet it at the hooks below. None of them has code today, so each hook is a proposal to that item, and the title works without it.

| Item | Hook |
| --- | --- |
| `menu-and-title-music` | It supplies `start('title')` returning a source on the music bus with `gain` and `stop()`. The title calls it at the first permitted sound |
| `character-creator` | It is called with `begin(done)` after a new-life reload and before `playing`. `done()` begins play |
| `save-and-load-menu` | It supplies the start position, place, date and thumbnail for the newest save, and the message for a damaged one. Its answer replaces the start position that `main.ts` chooses |
| `player-home` | It supplies the start position after sleeping at home through the save |
| `credits-and-sources-screen` | It supplies `mount(container, back)` |
| `loading-screens` | It may replace the look of the moved progress line. It must keep `#status` and `#retry` |
| `photosensitivity-safeguards` | On first launch it may place its choices in a `page` before the rows, through `mountOptions` |
| `idle-cinematic-camera` | It must not start until `playing` |

### Used

- `ui-framework`: only the pure exports `makeControl` and `tokens()`, which work before the host starts. The title does not register as an owner. A framework page sets the mixer's `menu` fact, and closing it sets `controls.blocked` to false and moves the focus into the game. If the settings screen opens a framework page, the title sets its own block and focus again when that page closes.
- `settings-menu`, not built: `mount(container, back)`. Only one mount exists at a time and a second throws, so the title releases its mount before `leaving`. Reduce motion comes from the `prefers-reduced-motion` query until that item provides `src/motion.ts`.
- `game-clock`: the new `bridge(city).observe`, the committed instant for the Continue row, and `waterloo.select()` for a new life.
- `environment-state`: `replacePins` and `clearPins`, which exist today.
- `audio-mix-and-priorities`: the new `title` fact, with 1 for music, 0.5 for ambience, 1 for interface and 0 for the rest. The factor table grows from 64 rows to 128. The rows for the six present facts must not change.
- `level-of-detail`: `presentDetail` with the title camera. This item never forces a lower form.
- `feature-modules`: the new `preview` field and `preview(frame)` method. When `preview` and `update` could both run, the title state decides, and only one runs in a frame.

### Existing code this touches

| File | Change |
| --- | --- |
| `src/main.ts` | First import, title construction, the branches in `frame()` and `walk.advance`, the preview closure, the shadow light, two save gates. `toggle()` and `travel()` return early while the title is open |
| `src/things/game-clock/live.ts` | `observe`. Under `?qa` its `legacy` flag pins the clock to the page's date, so it must start false when `title` is present |
| `src/crowd.ts` | The view override |
| `src/sound.ts`, `src/things/audio-mix-and-priorities/index.ts` and `thing.ts` | `ambience` and the `title` fact |
| `src/things/feature-modules/index.ts` | `preview` and the gate in `save(slot)` |
| `src/weather.ts`, `src/city-state.ts`, `src/cycles.ts`, `src/neighbours.ts`, `src/shift.ts` | The write gate |
| `index.html`, `src/main.css` | The ink background, still image and layout. `#loading` stays for skipped loads and before the script runs |
| `tools/build.mjs` | `__VERSION__` |

A search of `tests` and `tools` on 24 December 2026 found 271 script files that match `body.ready`, `.ready` or a `ready` class. Those that load `?qa` skip the title and need no change. `tests/startup.mjs` watches `#status`, `#retry` and `ready`, which all keep their identity. Runners that open an address without `?qa` add `?play`. Known candidates are `tests/play.mjs` with a live address and `tools/things/material-library/city.mjs`, which strips the query. Most runners build the address in a variable, so before finishing milestone 1 list every one that can open without `?qa` and add `?play` to each.
## Coverage

One flight rule covers every start position without authored paths.

The present start positions are Arts Quad, a custody place, and the saved position of a player who was carrying a household item. The ten destinations in `src/hud.ts` stand for the rest until `save-and-load-menu` can start a life anywhere. I read the highest roof within 100 m of each from `campus.json` on 24 December 2026.

| Destination | Highest roof within 100 m | Roof top + 18 m |
| --- | --- | --- |
| Arts Quad | 41.76 m, Dana Porter Library | 59.76 m |
| University Shops | 39.87 m, Pearl Sullivan Engineering | 57.87 m |
| Pearl Sullivan Engineering | 39.87 m, itself | 57.87 m |
| Davis Centre | 24.48 m, Mathematics 4 | 42.48 m |
| Student Life Centre | 24.48 m, Mathematics 4 | 42.48 m |
| Laurel Creek | 35.61 m, Quantum-Nano Centre | 53.61 m |
| Waterloo Park | −0.65 m, hydro building 67 m away | 17.35 m |
| Field House | 35.99 m, itself | 53.99 m |
| Silver Lake | 5.31 m, park concession | 23.31 m |
| Perimeter Institute | 12.96 m, itself | 30.96 m |

The ground rule of g + 62 m is higher at Arts Quad, as shown above. The builder records g and the chosen height for the other nine in milestone 5. The tallest tree value in the data is 25 m, which is below the 62 m rule on level ground. The variants are title with a life, without a life, with storage blocked, and with the plain background.

## Art direction

The menu is one left-aligned column over a soft dark edge, with the rest of the frame clear.

**Layout at 960 × 540 and larger.** The left and top margins are 48 px. From the top, stack `mark.svg` at 54 × 22 px, a 12 px gap, WATERLOO in Barlow Condensed 700 at 58/58 px, an 8 px gap, the live line in Inter 600 at 14/19 px, a 24 px gap and five rows. Each row is 48 px high and 340 px wide with 4 px between rows. The rows take 5 × 48 + 4 × 4 = 256 px. The column takes 48 + 22 + 12 + 58 + 8 + 19 + 24 + 256 = 447 px. The foot sits 24 px above the bottom edge and is 44 px high, so it starts at 540 − 24 − 44 = 472 px and 25 px remain clear.

**Rows.** The label is Inter 700 at 20/25 px and the second line is Inter 600 at 14/19 px, 44 px together inside the 48 px row. The normal label is white, and the second line is `#c9d2d0`, which is chosen. The focused or hovered row has the gold `#ffcf36` background with `#192123` text, 8 px corners and the 3 px framework outline when focused. Disabled rows use the second-line colour and carry their reason. There is no movement on focus.

**Dark edge.** A gradient of `#172222` runs from the left edge. It is 86% opaque to 400 px, then falls in a straight line to 0 at 640 px. Text over pure white behind it has these contrast ratios: white 10.52 to 1, second line 6.82 to 1. All are above 4.5 to 1. The foot has a matching band, 86% opaque for 92 px and clear by 140 px.

**Foot.** From the left it holds the load line and status while loading, then Hold view and Plain background. At the right it holds the version and "© OpenStreetMap contributors".
**Touch and small windows.** Below 720 px wide or 480 px high use 12 px margins, no mark, WATERLOO at 36/36 px, 44 px rows and one text line per row. The Continue detail then sits in the live line's place while Continue has focus. At 480 × 320 the column is 240 px wide and takes 12 + 36 + 4 + 19 + 8 + 236 = 315 px of the 320, and the foot moves to the right, 204 px wide and wrapped to as many lines as it needs. At 320 × 480 the column is 296 px wide, takes 12 + 36 + 4 + 19 + 12 + 236 = 319 px, and leaves 161 px for the foot. Respect the safe area on every side.

**Pages.** Settings and Credits use a panel of 390 px at the left with 14 px corners in `#172222f5`. The question uses the menu column.

**Detail.** The flight draws the game's own full scene through `level-of-detail`. The reference to render beside it is the performance probe's 1280 × 720 overhead Arts Quad view. There are no new models or textures.

**Budget.** The title adds 0 triangles and 0 scene draw calls of its own. The whole flight frame must stay within the laptop ceilings on Ralph and the phone ceilings on the phone tier, both listed under References. Measured today are only overhead views from the performance probe: 356 calls and 3,851,660 triangles at Arts Quad, 836 and 3,730,307 at University Shops. The flight itself, its 175 m shadow and its 182 m crowd are unmeasured. The builder measures them in milestone 1, before the menu is built. If the flight is over a ceiling, narrow the radius of the circle and recompute this spec's tables. Do not lower detail. The still image exists for 350 ms and takes at most 3,350,000 pixels × 4 bytes = 13.4 MB, uncompressed because it is copied from the screen. The menu uses at most 80 page elements.

## Milestones

```json
[
  {
    "title": "Fly over the held city",
    "goal": "Skip rule, preview loop, write gate, live observation and the circling camera at Arts Quad with its shadow and crowd ranges measured, with a plain Continue button that enters play in the same loaded world."
  },
  {
    "title": "Menu, loading and the change into play",
    "goal": "The finished menu, live line, version and foot appear before loading, accept a queued Continue, and dissolve into play within the stated time in both languages."
  },
  {
    "title": "New life, Credits, Quit and failures",
    "goal": "Start over safely after a question, show the credits and farewell pages, and recover from failed loading, storage and entry without losing a saved life."
  },
  {
    "title": "Sound, settings and stillness",
    "goal": "Start and fade the title sound within browser rules, open the shared settings screen over the flight, and honour held view, plain background and Reduce motion."
  },
  {
    "title": "Every start place, size and sky, with measured cost",
    "goal": "Prove the flight at all ten destinations, in every weather and window size, with no visible change of detail and inside the frame budget."
  }
]
```

## Acceptance checks

None of these checks can run today, because the title does not exist. Each uses what its milestone and earlier ones deliver.

Unless a check says otherwise, use a new browser profile on Ralph at 960 × 540, device pixel ratio 1, desktop input, at `?qa&title`. Before the page scripts, seed `Math.random` with 12345 and make `Date` start at 19 December 2026 17:00 UTC, which is Saturday 12:00 in Toronto, and run on in real time. Answer `/conditions` with `clock` and a report of that instant: source `Open-Meteo`, code 73, rate 1, cloud 100, −4 °C, wind 10 from 270, and `stale` false. Do not use the capture harness's `prime` for setup: it stores a chosen hour and sky in `waterloo.atmosphere.v1`. Wait for `titleQA.read().state` to be `open`.

"Saved life A" is a profile made by the game itself. In a new profile load `?play&qa` with `Date` and the report at 2026-12-19T03:15Z, which is Friday 22:15 in Toronto. A new clock starts at that instant and the QA page pins it. Call `walk.things.flush()`, close the page and open `?qa&title` with the standard date. The clock cannot go backwards, so the save must be made first. The normal player camera of this item is the flight. "Wide" is an independent camera at (57.8, 180, 58.1) looking straight down with a 56 degree field, which records without moving the title's camera.

1. **Milestone 1, flight pose.** Call `seek` with 0, 14, 28 and 84. Expect the eye and aim in the pose table within 0.02 m, a vertical field of 40 degrees and a downward angle of 39.5 ± 0.1 degrees. At t = 0 expect the lower walls of Dana Porter Library near the top centre of the picture, trees and paths of the quad below them, and no sky. `seek(168)` must equal `seek(0)`.
2. **Milestone 1, wide view of the loop.** Draw the eye position into the Wide capture every 14 s of test time from 0 to 168. Expect 12 distinct points on a circle of 80 ± 0.02 m around C, 360 / 12 = 30 degrees apart, going clockwise. The eye is at least 18 m above every roof within 100 m. At its lowest margin it is 67.207 − 41.76 = 25.45 m above Dana Porter Library.
3. **Milestone 1, nothing is saved or advanced.** With saved life A, take `storage()` and the game clock instant. Let the title run for 60 s, hide and show the tab, then navigate away and back. Expect the same hash, and the clock still at Friday 22:15. Blur the window once, because `cycles.ts` also saves then. Repeat in an empty profile and expect no world key at all.
4. **Milestone 1, live sky over a saved night.** With saved life A at 0 s expect noon light and falling snow in the flight. Call `live` with 19 December 2026 23:00 UTC and the same report timed at that instant, because a report expires after 3 hours. Expect 18:00 with lamps on. `waterloo.choice` and its stored value do not change. After Continue expect no `title-screen` pin and the clock at Friday 22:15.
5. **Milestone 1, skipped loads, the edge case.** Load `?play`, `?ion`, `?shift` and `#platform5` without `?qa`. In each expect no title element and `ready` on the body. Load each again with `?qa` added and expect the player at the place that commit f70c840 gives. For `#platform5` that is (162.86, −488.18). Run `node tests/play.mjs` and expect the result it had before the change.
6. **Milestone 2, menu before the world.** Hold the first world request open for 5 s. Expect WATERLOO, the rows and the version in the first painted frame after the script starts, on `#1c2928`. In saved life A click Continue at 1 s. Expect "Continuing when loaded". Release the request and expect play to begin with no further press. Repeat with Escape at 2 s and expect the title to stay open.
7. **Milestone 2, Continue.** With saved life A press Enter on Continue at 2 s and hold it for 1 s. Expect `leaving` once, `playing` within 250 ms of it, and the still image gone 350 ± 34 ms after `playing`. The 34 ms allows two frames at 60 Hz. The clock reads Friday 22:15, the light is night, and the player is at (57.8, 58.1) in the normal chase camera with near 0.052 m and a 56 degree field. Between the press and `playing`, `p.elapsed` returns to its value when the flight opened. Hold W from 100 ms after `playing` and expect the player to move before the still image is gone. The held Enter causes no action.
8. **Milestone 2, text and layout.** Expect the live line "12:00 · Snow · −4 °C", the Continue detail "Arts Quad · Friday 18 December, 22:15" and a version matching `package.json` and the `v` value of `#game-module`. The menu column ends at 447 ± 1 px and the foot starts at 472 ± 1 px. Repeat in French, at 320 × 480 and 480 × 320 with touch, and with text at 200%. No word is cut and every target is at least 44 × 44 px. Call `live` with a null report and expect "Live weather unavailable" with no temperature. Press P, E and M and expect no phone, action or map.
9. **Milestone 2, wide view and keys.** Take the full window at 1920 × 1080 with a white test plane in place of the city. Measured contrast is at least 4.5 to 1 for every text. Press Down six times from Continue and expect the focus on Quit. Press Escape and expect no change.
10. **Milestone 3, new life.** With saved life A choose New life at 1 s. Expect the focus on "Keep my life". Press Enter and expect the same `storage()` hash. Choose it again and press "Erase and start". After the reload expect no title, the player at Arts Quad in the normal chase camera, the clock within one minute of the page's Saturday time, and no old world record. Set the existing Subtitle size to 150% beforehand and expect it to be kept.
11. **Milestone 3, interrupted erase, the edge case.** Use `fail('flag')` and expect the refusal message and the same hash. Use `fail('remove')` on the third key and expect the retry message and no play. Reload without the fault and expect a complete new life. Set the flag, close the tab before reloading, open a new tab and expect saved life A whole.
12. **Milestone 3, Credits, Quit and wide view.** At 1280 × 720 open Credits. Expect the OpenStreetMap and Open-Meteo links and a working link to `assets/sources.txt`. Back returns the focus to Credits. Open a tab by hand, visit another page and then the game, because a browser may let a page with no earlier history close itself. Choose Quit and expect the farewell page 250 to 350 ms later, with no scene draws for the next 2 s. Back to title resumes the same t within 0.084 s. In a window opened by `window.open` expect it to close.
13. **Milestone 3, failure.** Use `fail('load')` and then `fail('enter')` in separate runs of saved life A. Expect the existing connection message, then "Couldn't continue. Try again.", a working Try again, and an unchanged hash both times.
14. **Milestone 4, sound.** Supply a steady 440 Hz tone at 0.1 of full scale through `music`. Expect no running audio context before input. Click empty ground at 1 s. From the first frame with `sound.engine.active` true, the tone's gain is 0.5 ± 0.05 at 1 s and 1 ± 0.02 at 2 s. Press Continue 10 s after that and expect 0.5 ± 0.05 at 0.75 s after the press and 0 at 1.5 s. The ambience policy factor is 0.5 on the title and 1 after `playing`, and the ambience bus carries signal in both. Turn the speaker off, reload, click, and expect silence. Without a tone supplier expect ambience and no error.
15. **Milestone 4, settings.** While `settings-menu` has no code, expect the row disabled with "Not available yet", and test the panel with a stand-in service whose `mount` returns a release and throws on a second mount. Press Back and expect one release and the focus on Settings. When the real service exists, open Settings, change the language and expect the title to change at once. Then open the map's settings after Continue and expect no error about a second mount.
16. **Milestone 4, stillness, the edge case.** Emulate reduced motion. Expect t = 0 for 10 s while people still walk, and "Move view" in the foot. Compare the camera matrix at 0 and 10 s and expect no difference. Press Plain background and expect `#1c2928` and no scene draws for 2 s. In a wide 1920 × 1080 capture expect both foot buttons on one line.
17. **Milestone 5, every place.** For each of the ten destinations call `centre`, then `seek` 0, 42, 84 and 126. Expect the eye height to be the larger of g + 62 and T + 18, no ray from the eye to the aim blocked within 18 m, every ground point in view within 182 m of C, and no unloaded ground. Take Wide moved above each C. Report g, T and the height for all ten.
18. **Milestone 5, no visible stand-ins.** At Arts Quad and University Shops hold t at 0 and 84. Capture the flight without the menu, then set the existing `detailQA.service.full` to true, call `ranges(2)`, and capture the same pose and instant. The largest difference in any colour channel of any pixel is 1 on the scale of 0 to 255. Then record a full 168 s lap and list every person, car, prop and tree that starts or stops being drawn while inside the picture and unobstructed. The list must be empty.
19. **Milestone 5, skies and sizes.** At t = 0 call `live` with codes 0, 2, 3, 63, 73 and 45 for Clear, Partly cloudy, Overcast, Rain, Snow and Fog, at 12:00 and 23:00. At noon on 19 December expect shadows across the whole picture in Clear. Every capture keeps the menu contrast of check 9, and no frame's mean brightness rises by more than 10% of full scale in one frame. At 2560 × 1080 expect a vertical field of 2 × atan(0.6471 / 2.3704) = 30.5 ± 0.1 degrees and no ground farther than 182 m from C.
20. **Milestone 5, cost.** At 1280 × 720 run 120 frames from t = 0 and from t = 84 at Arts Quad and University Shops with the performance probe's own counters. Each run stays within 20 ms at the 95th percentile, 1,500 draw calls and 5,000,000 triangles. Repeat on the phone tier against 35 ms, 1,200 and 4,000,000. Continue 20 times from fresh loads and expect every `leaving` to `playing` time to be at most 250 ms. After `playing` the title's elements, listeners and still image are gone.

## Out of scope

- The title theme: `menu-and-title-music` and `original-music-pipeline`.
- Settings and their screen: `settings-menu`. The complete credits: `credits-and-sources-screen`.
- Tips, photos and the progress bar's design: `loading-screens`.
- Save slots, autosaves, thumbnails and a saved player position: `save-and-load-menu` and `save-state`.
- The new player's body, home and first day: `character-creator`, `player-home` and `onboarding-first-day`.
- Stick and button navigation: `gamepad-support`. Spoken menus: `screen-reader-menus`.
- A skyline or horizon in the flight waits for qualified distant views from `level-of-detail`.
- Quitting or returning to the title from play is not part of this item.
