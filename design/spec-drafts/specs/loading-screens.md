# Loading screens

## Summary

The first load shows a full-screen photo of a place in the game, a short tip, a status line and a progress bar that moves only when real work finishes. If loading fails, the same screen says why in plain words and offers one Try again button. When the player outruns the next area, the scene stays on screen with a small progress strip, and a failure there is retried without reloading the game. Direct arrivals, which replace the flight for players who asked for less motion, get a cover with a photo of the destination. The normal fast-travel flight never shows a loading screen, bar or text, because its wait in the clouds already does that job. Other items can use the cover for their own waits.

## References

No gameplay footage was timed, because this computer cannot play video or run the game. Feel values come from the cited studies, the game's own code and recorded runs, or are marked chosen.

- [Progress Indicators Make a Slow System Less Insufferable, Nielsen Norman Group, 26 October 2014](https://www.nngroup.com/articles/progress-indicators/). It advises against looped animation under 1 second and asks for percent-done from 10 seconds. Take both rules.
- [Rethinking the Progress Bar, Harrison and others, UIST 2007](https://www.chrisharrison.net/index.php/Research/ProgressBars). The abstract, the only part that was readable, says that pauses and changes of speed alter how long a bar seems to take. Treat long pauses, especially near the end, as defects.
- [How I cut GTA Online loading times by 70%, 28 February 2021](https://nee.lv/2021/02/28/How-I-cut-GTA-Online-loading-times-by-70/). Most of a 6 minute online load was one processor core parsing data with no network or disk activity. A bar must count building work as well as downloads.
- [Entry Screen, GTA Wiki, page edited 5 October 2026](https://gta.wiki/w/Entry_Screen). The benchmark game loops full-screen artwork of characters and locations and adds rotating messages online. Take that structure and no art, wording, logo or music. The wiki is no evidence for timing.
- [Understanding Success Criterion 2.2.2, Pause, Stop, Hide, W3C, updated 16 November 2026](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html). Automatically changing information needs a way to pause or control it, so the tips stop changing by themselves once the player pages through them.
- [ARIA progressbar role, MDN, 20 November 2026](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/progressbar_role). A bar needs a name and must omit its value while the value is unknown.
- [Brysbaert, How many words do we read per minute?, 2019](https://doi.org/10.1016/j.jml.2019.104047). Silent reading of English non-fiction averages 238 words per minute. This sets how long a tip stays.
- [CRTC speech at the Canadian Telecom Summit, June 2025](https://www.canada.ca/en/radio-television-telecommunications/news/2025/06/adam-scott-to-the-canadian-telecom-summit.html). It restates the national target of 50 Mbps down, and the bar is weighted for that connection.
- [Game accessibility guidelines, full list, read December 2026](https://gameaccessibilityguidelines.com/full-list/). Take readable text, high contrast, no flicker and text that the player can advance.
- The game's own [page](../../index.html), [styles](../../src/main.css), [start sequence](../../src/main.ts), [area streaming](../../src/things/world-streaming/ground.ts) and [recorded startup times](../../tools/world/findings/release-browser-startup/timings.json). In those older headless Chrome runs, the median time was 794 ms from "Planting trees" to "Opening campus" and 1,766 ms from there to ready.
- [World streaming](world-streaming.md) and [UI framework](ui-framework.md) define the events, panels and colours used here. [Settings menu](settings-menu.md) measured a direct arrival from Arts Quad to University Shops Plaza at 6.1 seconds and the flight at 18.4 seconds.

## Player experience

The player opens the game. The dark green page appears at once with the Waterloo mark, a gold line sweeping under it and "Loading campus". Within a moment a photo fills the screen: the Davis Centre at dusk, or the path beside Laurel Creek, as the game itself draws it. The place name sits at the top. Near the bottom is one short tip, then the status on the left, a percentage on the right and the gold bar along the lower edge.

The sweep becomes a filling bar as soon as the game's code has arrived. The bar moves in many small steps and never goes backwards. At 100% the screen fades into the street in the same instant that the player can move.

On a slow connection the tip changes after the player has had time to read it, and every second tip brings another photo. Space, a click or a tap brings the next tip at once, and then the tips wait for the player. After a long pause a line says that loading is taking longer than usual.

If loading fails, the bar stops and turns grey, the tip goes away and the status explains the cause, such as a missing file. Try again is already focused, so Enter starts over.

In the street, streaming normally hides every wait. If the player reaches ground that has not arrived, the student stops, the scene stays visible, and after one second a narrow strip at the top centre says "Loading the next area" with its own real bar. When the area arrives, the student walks on, still holding the same key. If it cannot arrive, a card explains why. Try again repeats only that area, and Go back returns the student to the last ground that loaded.

Choosing a place on the map still lifts the camera into the clouds, and nothing covers that flight. A player who asked for less motion sees a photo of the destination with a bar instead, and then stands there.

These are faults: a bar that jumps to 90% and sits there, a bar that fills on a timer, a screen that flashes for a tenth of a second, a tip that vanishes halfway through a sentence on a long load, white text on a bright sky, a screen held open to show off its art, and an error that blames the connection for a missing file.

## Behaviour and numbers

### The progress ledger

The bar reads one ledger. A job reports how much real work it has finished, as `done` out of `total`. Elapsed time, a guess or an animation never raises the value.

The first load has ten jobs whose weights add to 100. One point stands for about 0.1 second at 50 Mbps, which is 6,250,000 bytes per second. The byte counts were measured on a local build for an Arts Quad start, compressed where the server compresses.

| Job | Weight | What it counts | Basis for the weight |
| --- | ---: | --- | --- |
| `code` | 4 | complete when `main.js` runs | 2,716,843 bytes take 0.43 s |
| `chart` | 5 | 67 units: three payloads and 64 map sheets | 3,239,538 bytes take 0.52 s |
| `area` | 14 | `completed / total` from the world `progress` event | 8,454,085 bytes take 1.35 s |
| `ground` | 2 | 25 ground plans at Arts Quad | 1,492,937 bytes take 0.24 s |
| `models` | 3 | 19 first models by file size | 2,022,256 bytes take 0.32 s |
| `textures` | 17 | 19 surface and sign files by bytes read | 10,368,422 bytes take 1.66 s |
| `fixtures` | 4 | 11 ready-model loads in the final group | 2,703,407 bytes take 0.43 s |
| `scene` | 8 | eight checkpoints while the city is built | the 0.794 s median above |
| `features` | 25 | feature setups finished out of the catalogue count | chosen, see below |
| `arrival` | 18 | four equal steps of the first arrival | the 1.766 s median above |

The `features` weight is chosen. A restart of every feature takes about 6 seconds in the settings-menu record, partly outside setups, so 2.5 seconds is a cautious share. Read the count from the catalogue, which has 68 features today, and never write it in code.

The shown value follows this rule:

```text
raw   = sum over jobs of weight × clamp(done / total, 0, 1)
best  = max(best, raw)
shown = arrival complete ? 100 : min(99, floor(best))
```

A job with an unknown total counts as 0. A job with a total of 0 counts as complete once its owner closes it, so nothing divides by zero. Before any report, `shown` is not displayed. With `code` alone it is 4. With everything except the last arrival step it is floor(82 + 18 × 0.75) = 95. If a total grows and lowers `raw`, `best` keeps the bar still until real work passes it again.

Count the jobs in these places. Add no request and no wait to the start sequence, except the single yield described under `arrival`.

- `chart` and `area` come from `bootstrap`. Pass it an optional reporter as its second parameter. Keep the exact text `bootstrap(origin` in `main.ts`, and update the replacement on line 26 of `tools/things/world-streaming/check.mjs` in the same change.
- `ground` counts each ground plan that `ground.surfaces.connect` has compiled.
- `models` adds a file's size when that file has been parsed. `loadFountain` and `loadLounge` catch their own errors and let the game start without the model, so count those files as finished then too.
- `textures` reads each response through its stream reader, adds bytes as they arrive, makes a Blob URL and decodes that, as `Session.image` does. Keep the loader's colour space, wrapping, filtering and flip settings identical.
- `scene` reports after `terrain.loadStart`, the meadow, the buildings with the woods, the interiors with the campus props, the traffic with the crowd, the neighbours, the fleet with the response view, and the cycles with the picnic view.
- `features` needs a new optional callback on `createHost`, called with a feature ID after its setup resolves. The existing fourth parameter, `trace`, reports a setup when it starts, so it cannot count finished ones. Keep the text `const host=createHost(` because `tools/things/feature-modules/check.mjs` replaces it.
- `arrival` reports after `session.move`, `terrain.loadStart`, the snap update and the first render inside `go`. Every start uses the same `go`, so all report the same steps. The area and its pictures are already loaded by then, so the four steps run without letting the browser paint, and today the words "Opening campus" are never seen. Yield once after setting that status and before the first `go`: wait for an animation frame plus a zero-length timer, or for 50 ms, whichever comes first. The 50 ms is chosen so a hidden page does not wait. The player then sees 82% and "Opening campus" while the street is prepared, and the last steps appear together. Do not hide the freeze with an animated value.

The build writes a table of raw file sizes into the bundle as `__LOADING_BYTES__`, using the same define pattern as `__WIND_HEIGHTS__` in `tools/build.mjs`. Raw sizes are right because the browser hands the game decoded bytes. Read the table through `typeof`, because several tools bundle `main.ts` without the define. Each file then counts as one equal unit.

Give a texture request up after 45 seconds without a new byte. This is chosen to match the 45 second limit of world streaming, which keeps its own limits.

If the evenness check in milestone 1 fails, run `node tools/things/loading-screens/weights.mjs`. It replays five recorded traces and moves one point at a time between jobs while that lowers the largest gap between shown value and elapsed share. Weights stay whole numbers of at least 2 that add to 100. Record the new weights in the findings and recompute the percentages in the checks.

### Showing progress

The bar has two forms. Until the first report it uses the existing sweep, a gold piece 47% as wide as the track crossing in 1.32 seconds, with no percentage. From the first report, the fill is `scaleX(shown / 100)` from the left edge, moving to each new value over 240 ms with an ease-out curve. This time is chosen to stay truthful and still join small steps.

Update the text at most every 100 ms, a chosen rate. Write a whole percentage. Keep today's status words: "Loading campus", then "Planting trees" when the city starts building, then "Opening campus" for the final arrival.

At 100% add `ready` to the body at once and fade the screen out over the existing 350 ms. Input works from that moment. Never hold the screen open for a tip, a photo or the bar.

When 15 seconds pass without any increase in `raw`, show "This is taking longer than usual." under the status. When 60 seconds pass without an increase, also show Try again while loading continues. Hide both as soon as progress resumes. Both times are chosen: the first is longer than any pause in the recorded runs, and the second lies past the 45 second request limits, so a real failure explains itself first. Count only time while the page is visible.

### Tips

There are 20 tips on a keyboard and 19 on touch, where the camera tip is left out. Each states a fact about a control or a place that exists now, and none tells the player what to do next. Use the touch wording when the primary pointer is coarse.

| ID | Tip | French |
| --- | --- | --- |
| `run` | Hold Shift to run. Touch: Push the movement stick all the way out to run. | Maintenez Maj pour courir. Tactile : Poussez le manche de déplacement à fond pour courir. |
| `map` | Press M to open the map, and M again to close it. Touch: Tap the round map to open the full map. | Appuyez sur M pour ouvrir la carte, puis de nouveau sur M pour la fermer. Tactile : Touchez la carte ronde pour ouvrir la grande carte. |
| `digits` | With the map open, press a number key to travel to one of the ten main places. Touch: The map lists ten main places. Tap one to travel there. | Quand la carte est ouverte, une touche numérique vous emmène vers l'un des dix lieux principaux. Tactile : La carte propose dix lieux principaux. Touchez-en un pour vous y rendre. |
| `pin` | You can drop a pin anywhere on the map and travel there. | Vous pouvez placer un repère n'importe où sur la carte et vous y rendre. |
| `phone` | Press P to take out your phone. Touch: Tap the phone button to take out your phone. | Appuyez sur P pour sortir votre téléphone. Tactile : Touchez le bouton du téléphone pour le sortir. |
| `swim` | Walk into deep water and you start to swim. Silver Lake is deep enough. | Entrez dans l'eau profonde et vous nagez. Silver Lake est assez profond. |
| `ledge` | Jump at a low ledge and you grab it and climb up. | Sautez vers un rebord bas pour vous y accrocher et grimper. |
| `zoom` | Scroll to move the camera closer or farther away. | Utilisez la molette pour rapprocher ou éloigner la caméra. |
| `sound` | Sound starts off. The speaker button turns it on. | Le son est coupé au départ. Le bouton du haut-parleur l'active. |
| `captions` | The CC button on the map page shows captions for voices and sounds nearby. | Le bouton ST de la page de la carte affiche les sous-titres des voix et des sons proches. |
| `weather` | The time and weather follow the real Waterloo unless you change them on the map page. | L'heure et la météo suivent le vrai Waterloo, sauf si vous les changez sur la page de la carte. |
| `elevator` | Press E in an elevator to choose a floor. Touch: Tap the action button in an elevator to choose a floor. | Appuyez sur E dans un ascenseur pour choisir un étage. Tactile : Touchez le bouton d'action dans un ascenseur pour choisir un étage. |
| `porter` | The elevators in Dana Porter Library stop at floors 1, 2, 3 and 6 to 10. | Les ascenseurs de la bibliothèque Dana Porter desservent les étages 1, 2, 3 et 6 à 10. |
| `punch` | Some people run when you hit them. Others hit back. | Certaines personnes fuient quand vous les frappez. D'autres ripostent. |
| `bag` | A bag that someone drops can be picked up. | Un sac que quelqu'un laisse tomber peut être ramassé. |
| `ion` | You can board an ION train at its stop and ride along. | Vous pouvez monter dans un train ION à son arrêt et faire le trajet. |
| `creek` | Laurel Creek runs through campus and on to Silver Lake. | Le ruisseau Laurel traverse le campus et continue jusqu'à Silver Lake. |
| `perimeter` | Perimeter Institute is a short walk from Silver Lake. | L'institut Perimeter est à quelques pas de Silver Lake. |
| `davis` | Davis Centre is about 380 metres north of Arts Quad. | Le Davis Centre est à environ 380 mètres au nord d'Arts Quad. |
| `field` | Warrior Field is about 860 metres northwest of Arts Quad. | Warrior Field est à environ 860 mètres au nord-ouest d'Arts Quad. |

By the fast-travel coordinates, Davis Centre is 379.8 m and Warrior Field 862.2 m from Arts Quad, and the Perimeter Institute and Silver Lake arrival points are 184.5 m apart.

A tip stays for `clamp(words / 238 × 60 + 2, 5, 9)` seconds. The 2 seconds for finding the text and the limits of 5 and 9 seconds are chosen. So 24 words stay 8.05 seconds. No tip may exceed 24 words in English or 28 in French, chosen so a tip fits in three lines.

Pick each tip at random from those not in the last ten shown. Use `crypto.getRandomValues`, never `Math.random`, because many replay tools seed that stream before the game starts. A tip counts as shown only after its full reading time, so one cut short by a fast load can come back.

Right Arrow, Space, Enter, a click or a tap brings the next tip. Left Arrow brings the previous one. A Next tip button does the same for assistive technology. After any of these, tips stop changing by themselves for the rest of that load. A tip changes with a 200 ms fade, chosen as shorter than the photo change.

### Photos

The photos are pictures of the game itself, taken on Ralph with the capture harness. They are never real photographs, generated pictures or concept art.

Take each of the ten fast-travel places in `src/hud.ts` in two conditions. Take each at 1,920 × 1,080 and at 1,080 × 1,920 pixels, without cropping, so 40 files. Each file needs its own capture case, because a case has one pose, one time and one page size. Give it a `follow` camera whose target is `player`, with the offset below and the angles stored yaw and zero. The harness draws with a 56° vertical field of view, while the game's following view starts at 55° and changes with movement. The camera stands 1.5 m in front of the player's arrival point and 1.7 m above it, so the student is behind it. The offset is (−1.5 × sin yaw, 1.7, −1.5 × cos yaw) in metres east, up and south. Arts Quad, at (57.8, 58.1) with yaw 1.438, gives (−1.49, 1.7, −0.20), and Silver Lake, with yaw −2.77439, gives (0.54, 1.7, 1.40). By calculation all ten camera points are clear of static walls and street furniture. The view from them is unchecked.

The `day` condition is `2026-06-20T14:00:00-04:00` and the `dusk` condition is `2026-12-19T17:20:00-05:00`, both with the Clear sky. They are chosen to show summer leaves and winter lights. Seed 12345 fixes the people.

If a person or vehicle covers more than a quarter of a frame, or a wall fills more than half, turn the yaw in steps of 0.2 radians to alternate sides, up to 0.8, and take the first clear one. If no step is clear, raise the camera in steps of 0.5 m to at most 3.2 m and repeat. These limits are chosen. A case holds up to eight cameras, so one run can try several turns. Record the final pose in the photo list.

The harness writes PNG. Convert it with `@napi-rs/canvas`, which the project already uses, to WebP at the highest quality that keeps a file at or below 300,000 bytes. Forty files use at most 12 MB. Retake all photos with one command, `node tools/things/loading-screens/photos.mjs`, whenever a place changes. Wrap the 40 runs in `withStagedViews` from `tools/build.mjs` so they share one build.

On the first load use a `day` photo when the time in the game will be from 08:00 to 16:59 and a `dusk` photo otherwise. That time is the `minute` saved in `waterloo.atmosphere.v1` when the player has fixed one, and Waterloo's local time when not. Skip the last four places shown. Choose the portrait file when the page is taller than it is wide. Request the first photo with low priority, and never wait for it. Until it has decoded, the screen keeps its plain dark background. Then it fades in over 350 ms.

Change the photo with every second tip, using a 350 ms crossfade. Request the next photo only after the current one is on screen, and never more than one ahead. When the browser reports data saving, use one photo for the whole load. If a photo fails, keep the current picture and say nothing.

One landscape photo adds at most 300,000 bytes, or 48 ms at 50 Mbps.

### Failure and retry

Every failure has one cause. Test the error and then each error in its `cause` chain. World streaming replaces an area error with one that keeps only its text, with no `cause`. So test the message as well as the name and any `response.status`. The first matching row wins. Every new text below starts with "Unable to load campus."

| Cause | Test | Text |
| --- | --- | --- |
| offline | `navigator.onLine` is false | This device is offline. Connect to the internet, then try again. |
| graphics | the message contains WebGL | the existing "Enable WebGL 2 and reload to explore Waterloo." |
| slow | the name or the message contains `TimeoutError` | The connection stopped answering. Check it, then try again. |
| files | "HTTP" or "responded with" followed by a 4xx or 5xx status, or the message contains Integrity, directory, Area header or version | A game file is missing or out of date. The game may be updating. Wait a minute, then try again. |
| connection | Failed to fetch, Load failed, network error, or an image load event | the existing "Unable to load campus. Check the connection and try again." |
| other | anything else | The game hit a problem while starting. Try again. |

The French texts start with "Impossible de charger le campus." In the same order they continue: "Cet appareil est hors ligne. Connectez-vous à Internet, puis réessayez.", the whole existing graphics text, "La connexion ne répond plus. Vérifiez-la, puis réessayez.", "Un fichier du jeu manque ou n'est plus à jour. Le jeu est peut-être en cours de mise à jour. Attendez une minute, puis réessayez.", the whole existing connection text, and "Le jeu a rencontré un problème au démarrage. Réessayez."

Under the explanation, in smaller text, show where loading stopped, for example "Stopped at 37% · City textures · HTTP 404". Never show a web address, a stack trace or a file path there.

Try again reloads the page. Disable the button after the first press, so a double press cannot reload twice. Never retry the first load automatically. If the device comes back online while the offline text is shown, change the text to "You are back online. Try again." and leave the choice to the player.

Loading can also fail before the game's code runs. The page script already hears a failed download of `main.js`. Send that to the same screen with the cause `connection`, or `offline` when that test matches. It does not hear an error thrown while that code first evaluates. Listen for that too and use `other`. If scripts are disabled, the page shows "Turn on JavaScript to play Waterloo."

### Waits in the street

The game already stops the simulation when the area around the player's next steps has not arrived. It tests a square around the player, so one missing side stops movement in every direction. The square reaches min(30, 6 + 45 × min(0.4, 5 × frame time)) metres: 9.75 m at 60 frames per second, 13.5 m at 30 and 24 m at the longest frame of 0.084 s. The next column of areas is requested at 32 m from the border. At the walking speed of 1.93 m/s that leaves (32 − 9.75) / 1.93 = 11.5 seconds at 60 frames per second and 4.1 seconds at the longest frame. At 45 m/s it leaves 0.49 seconds.

- Before 1,000 ms of waiting, show nothing.
- From 1,000 ms, show the strip with "Loading the next area", a bar and a percentage. Once shown it stays for at least 700 ms, chosen so it never blinks.
- The strip's value is `completed / total` of the current world request. While the total is unknown, show the words without a number.
- Keep drawing the scene and keep held keys. Never replay the missed time. Sound that is already playing continues.
- After the last automatic attempt fails, replace the strip with the failure card. There are three attempts today: the early request at 32 m, whose failure only reaches the console, and two more once the player is held.

The card's title is "The next area did not load". It uses the second and later sentences of the failure text for the same cause, the small detail line, and two buttons.

- **Try again** makes one request for the area at the player's position. If the area files belong to a newer version of the game, retrying cannot work, so the button reads Reload and reloads the page.
- **Go back** puts the player on the last position where every needed area was present, turned around. Pass that position through the existing `landing` function and then the existing `go`, which leaves a vehicle as a map trip leaves it. Then clear the failure, so the next approach makes its attempts again. If `go` returns false or throws, close the card and open the map. Escape does the same, because closing the card in place would leave the player unable to move. During a bus shift offer Reload instead, because `go` does not move the bus and the map cannot open.

In French the strip is "Chargement de la zone suivante", the card is "La zone suivante n'a pas pu être chargée", and the buttons are "Réessayer", "Recharger" and "Revenir".

A ground picture in the distance can fail on its own without stopping the player. Today `Terrain.update` asks for it again about every 0.13 seconds, reports every failure, and draws no ground on that square, because a square gets its shape only with its picture. Change `Terrain` to try again after 5 seconds and again after another 5, both chosen to spread requests. After the first failure draw the square with a 1 × 1 picture of red 0, green 0, blue 0 and alpha 255, which the shader draws as plain ground. After the third failure, show the same card once with Try again and a Close button in place of Go back. Ask again only when the player presses Try again.

### Direct arrivals and the flight

A direct arrival is a trip without the flight: reduced motion, the Arrive at once setting that `settings-menu` will add, or the recovery ride. Its cover uses the same photo layout.

- Show nothing new for the first 1,000 ms. The map stays up and inert, as today.
- Then fade the cover in over 200 ms, chosen as quick but not a cut. Use the destination's photo when the trip's target is the same object as one of the ten entries in `places`, in the day or dusk version that matches the game's own clock. Do not decide by index, because tools call `walk.travel(0, target)` with other targets. For a pin, use any photo without a caption. A cover has no tips.
- The first load also ends in `travel(0)`. Open no cover before `ready`.
- The jobs are `area` 60, `tiles` 20 and `opening` 20. The weights are chosen because area pages were most of the measured 6.1 seconds. A pin and the recovery ride first test the landing with a `preview` request and then load it with a `move` request. For these, give the first 40 of the 60 and the second 20. For Arts Quad to University Shops Plaza, 16 new pages hold 9,431,454 bytes.
- When the player stands at the destination, set 100%, start the world and input, and fade the cover over 350 ms. A cover stays for at least 700 ms after it appears. `travel()` resolves when the cover has gone.
- When the trip fails, close the cover and leave the existing message: "Travel unavailable. Try again." for an error, the pin's own message on the map for a refused landing, and the ride's own notice for the recovery ride.

The flight keeps its camera and shows nothing from this item, however long it waits in the clouds. If the destination fails, the existing return and notice apply. `walk.go` in test tools never shows a cover.

## States and edge cases

The first load moves through these states: `waiting` with the sweep, `measuring` with the percentage, `stalled` with the extra line, `failed` with Try again, and `done`. `stalled` returns to `measuring` when progress resumes. `failed` ends only with a page reload. A report after `failed` or `done` is ignored, and a second error keeps the first explanation.

**Input before ready.** Today M can toggle the map while the game loads, once `player-activity-state` has started. The page script therefore installs a filter that stops unmodified keys, clicks, wheel and touch from reaching the game until `ready`. The filter passes key releases, Tab, function keys, anything with Ctrl, Alt or Command, and presses on the screen's own buttons. It removes itself at `ready`. A key held across `ready` does nothing until it is released and pressed again.

**Hidden page.** Loading continues while the page is hidden. Tip, stall and in-world timers count visible time only.

**Reduced motion.** The sweep is replaced by the full track at 40% opacity. The bar moves in steps, and tips and photos change without a fade. Follow the setting in the settings-menu item when it exists and the browser's preference until then.

**Text size and language.** The first language and text size come from the saved record the page script already reads. All text follows a size change at once.

**Storage.** `waterloo.loading.v1` holds the last ten tip IDs and the last four photo places. It is a cache, not part of a save. If storage is blocked, full or unreadable, choose at random. Drop unknown IDs.

**Time, weather and season.** Only the photo choice reads the time. Nothing else here depends on them.

**In-world wait interrupted.** If the player opens the map during a wait, hide the strip and keep loading. Requests already sent continue, but the next automatic attempt waits until the map closes, because only `update` starts one. If the player travels away, the old wait ends and its late result is ignored by the generation number that world streaming puts on each notice.

**Failure card and other screens.** The card blocks the controls like any blocking panel. It does not pause the game by itself, but the missing ground already holds the simulation. Opening it drops held keys, so the player presses again afterwards. The framework refuses the card while the map, the phone, an elevator panel or another panel is open, or while the camera is flying, and opening the phone closes it with the reason `interrupted`. In each case offer it again on every frame until it opens. Only one card exists. A second failure while it is open updates the detail line.

**Several covers.** One cover can be open. A second request returns nothing, and its owner continues without one.

**Interrupted direct arrival.** If the activity ends the trip, for example because of an arrest, close the cover at once and let the existing recovery run.

**Stop and restart.** Stopping the feature closes its strip, card and cover, cancels its timers and removes its listeners. A restart makes one new service. World streaming makes a new world object on a restart, so subscribe again during setup. A handle from before the stop does nothing. If any feature fails to start, every feature stops and the game shows its first-load failure. So the setup of this feature must accept blocked storage and a missing `window.waterlooLoading` without an error.

**Reload.** Nothing but the cache above survives a reload. Sign-on for a bus shift changes the page address and is a new first load.

**Failure after ready.** The existing `fail` function removes `ready` and hides the running game for any later streaming error. From milestone 4 it runs only before `ready`, and later errors go to the strip or card.

## Interfaces

### Provided

All code lives in `src/things/loading-screens/`. Use these files: `progress.ts` for the ledger, `explain.ts` for causes, `tips.ts`, `photos.ts`, `view.ts` for the shared layout, `boot.ts` for the page script, `waits.ts` for in-world waits, `messages.ts`, `loading.css` and `thing.ts`.

`boot.ts` becomes a second small script in `index.html`, `<script id="boot-loading">`, placed after `boot-copy` and before `game-module`. `tools/things/localized-text-system/shell.mjs` generates it and checks it, as it does `boot-copy`. Keep one of each. The page script holds the tips and texts in both languages, and its minified size must stay at or below 24 KB, chosen as 4 ms at 50 Mbps. It exposes one object, `window.waterlooLoading`:

```text
report(job, done, total)   record finished work
status(key)                set the status words
fail(error)                show the failure once
done()                     100%, then release input
read()                     {state, shown, job, tip, photo, cause}
```

The feature `loading-screens` depends on `ui-framework`, `world-streaming` and `feature-modules`. Its service is:

```text
cover({owner, jobs:[{id,weight}], place?, title?, retry?, delay=1000})
  -> {report(job,done,total), fail(error), close(), signal} or undefined
waits: read() -> {state:'idle'|'strip'|'failed', shown, cause}
```

`jobs` weights must be positive and are scaled to add to 100. `close()` returns a promise that resolves after the fade. `fail` shows the explanation, with Try again when `retry` was given and a Close button otherwise. Every call after `close` does nothing.

The events `covered` and `uncovered` carry the owner. This item plays no sound.

Hooks for other items:

- `title-screen` calls `read()` and `report` to load the world behind its menu, passes its own background in place of the photo and decides when its menu appears.
- `save-and-load-menu`, `character-creator` and `places-beyond-the-map` call `cover` for a load that can last over a second.
- `enterable-interior-runtime` may call `cover` with its own delay. Doors and stairs that already hide their loading must not.
- `fast-travel-sky-switch` calls nothing. The rule that no cover appears still holds if it changes the flight.
- `hint-and-tip-system` may import the tip IDs, so a mechanic uses the same words in both places.
- `interface-sound-set` listens to the two events.

### Used

From `world-streaming`, use `world.on` with `request`, `progress`, `ready`, `failed` and `cancelled`, and the fields `generation`, `reason`, `completed`, `total` and `error`, which is text. Add four members to `Session`, because the current ones are private and stop after two attempts:

- `held` is true from a `supported` call that returns false until one that returns true, an accepted area set or a stop. Without the second case the strip would stay until the next `update`.
- `lost` is the error left after the automatic attempts are used up.
- `safe` is a copy of the last target that `move` found already loaded.
- `retry(p)` clears `lost` and the failed key and calls `move(p, 'move', true)`. It leaves the attempt count at its limit, so one press makes one request. If that fails, set `lost` again. Only an accepted area set or Go back resets the count.

The attempt count, limits and generations stay with world streaming. `onError` keeps being called for each failure. In `main.ts`, connect it to `fail` before `ready` and to the waits after it.

`update` returns early while an area is missing, so features receive no frame then. Call `waits.frame(now)` from `frame()` in `main.ts`, outside the pause, travel and freeze conditions, so the strip and card work while the world is held. Give `main.ts` the service through a `WeakMap` keyed by the city, as other features do.

From `ui-framework`, use `register`, `present` and `dismiss` from the service, and the module exports `tokens` and `makeControl`. The strip is a passive `hud` surface in the `boundary` slot with `progress`. The card is a blocking `menu`. The page script runs before the framework exists, so both read their colours from one shared constant file.

From `localized-text-system`, add `messages.ts` with keys of at least three parts, such as `loading-screens.wait.title`, import it into `src/things/localized-text-system/messages.ts`, and keep every `shell.boot` key and text.

### Existing callers and tests

Keep these names and meanings, because about 110 check tools and tests refer to them: the elements `#loading`, `#status` and `#retry`, `ready` on the body, `#loading` at opacity 0 after the fade, `#retry` hidden unless action is possible, and `#status` containing "Unable to load campus" for the failures that say so today.

| Caller | What it needs | How it keeps working |
| --- | --- | --- |
| `tests/startup-browser.mjs` | a 404 shows the failure and Try again; a stalled model still says "Planting trees" with Try again hidden at 45 s | the stall button waits for 60 s, and the stall line is outside `#status` |
| `tests/startup.test.mjs` and its helper `tests/startup.mjs` | changes of `#status`, `#retry` and `ready` | the same elements change at the same steps |
| `tests/localized-text-system.test.mjs` | one `boot-copy` script that matches its generator | the new script is separate |
| `tools/things/feature-modules/rooms.mjs` | `#status` equal to "Planting trees" while a room is held | the percentage and extra line are separate elements |
| `tools/things/feature-modules/check.mjs`, `tools/things/world-streaming/check.mjs` | the texts `const host=createHost(` and `bootstrap(origin)` | the new option goes in the arguments, and the second replacement changes with its call |
| `tools/things/capture-harness/run.mjs`, `tools/world/views.mjs` | hidden `#retry`, opacity 0 | unchanged |
| `tests/play.mjs` reduced-motion trips | the street visible 230 ms after `#overlay` hides | it does not wait for `travel()`, so also wait there for the cover to be gone. Search the other tools for the same pattern |
| replay tools that seed `Math.random` | the same sequence of draws | this item never calls `Math.random` |

Move `role="status"` from `#loading` to `#status`, or a screen reader would announce every tip and percentage. Delete the inline `onclick` in `fail`, the `.line` markup and the `wait` animation once the new layout uses its own names. Search the tools for `.line` first.

### Test controls

On a loopback address with `?qa`, the page script reads `window.__loading` if a tool set it before navigation. It accepts `tips` (an ordered list of IDs that repeats from its start), `photo` (a photo ID), `hour` (0 to 23) and `saveData`. It then also records `waterlooLoading.trace`, a list of `[visible ms, job, done, total, shown]`. In the running game `walk.loading` exposes the service, `waits.read()` and the trace. None of these exist on any other address.

`node tools/things/loading-screens/check.mjs --through N --out DIR` runs the checks for milestones 1 to N. It serves a build through a small loopback proxy, following `tests/startup-browser.mjs`. The proxy can hold, slow, cut short, corrupt or refuse a named file.

## Coverage

One first-load screen covers every start: Arts Quad, custody, a bus shift, Platform 5, carried books and the ION. There is one strip, one card and one cover at most. They work everywhere in the 141 areas of the current map, because they follow the player's area requests and not a list of places.

The photos cover all ten fast-travel places in two conditions and two shapes: 10 × 2 × 2 = 40 files. After the recent ones are removed, at least nine tips and six places remain, and each is equally likely.

Rooms, elevators and doors keep the ways they hide loading now.

## Art direction

The screen is a photo first. Text sits in the lower left, where the bottom of the picture is ground. The only gold is the bar and the Try again button. There are no panels, borders, spinning icons, slogans or drifting zoom.

Use these tokens: gold `#ffcf36`, dark text `#192123`, page background `#1c2928`, status text `#d6ded8`, tip and title text white, and the bar's track white at 19% opacity as today. On failure the bar's fill becomes `#d6ded8` at 50% opacity.

The values below are chosen CSS pixels at a 960 × 540 page. The side, top and bottom margins are the game's existing ones: 22, 21 and 32 pixels on a page at most 960 wide or 680 high, and 36, 32 and 38 on a larger one. Use the device's safe area when that is larger.

| Element | Size and place |
| --- | --- |
| Place name | top left, Inter 600, 15/20 |
| Waterloo mark and wordmark | above the tip, mark 54 wide, Barlow Condensed 700, 58/58 as today |
| Tip | Inter 600, 18/26, at most 560 wide, at most three lines |
| Next tip button | right end of the tip row, 44 × 44, one arrow icon with an accessible name |
| Status and percentage | one row, Inter 600, 15/20, status left, percentage right with fixed-width digits |
| Extra line or detail | below the status, 13/18 |
| Bar | 4 high, full width between the side margins, square ends, at the bottom margin |
| Try again | gold, at least 44 high, 20 pixels of side padding, above the bar on the left |

The lower block needs 58 + 12 + 78 + 12 + 20 + 18 + 12 + 4 = 214 pixels, so it uses 214 + 32 = 246 of 540. On a page 320 pixels high, 320 − 246 = 74 pixels remain for the place name. When the content does not fit, hide the wordmark first, then the place name, then the tip. Never hide the status row, the bar or Try again. Let long failure text wrap and scroll inside its own box.

The photo fills the page and is cropped evenly from its centre. A dark layer `#101b1a` sits over its lower part, from clear at 48 pixels above the text block to 72% opacity at the top of the block and below. Over a pure white photo that still gives white text a contrast of 7.0 to 1 and status text 5.1 to 1. A second layer at 62% opacity sits behind the place name and fades out within 96 pixels, giving white text 4.9 to 1.

The strip uses the framework's glass panel, 280 pixels wide, with 14/19 text and a bar 3 pixels high. The card uses the framework's menu panel.

The bar has the progressbar role and the name "Loading", with no value during the sweep. The status is polite. The failure is an alert and moves focus to Try again. Tips are ordinary text and are not announced when they change by themselves.

The 3D budget is 0 triangles, 0 draw calls and 0 MB of game texture memory. A decoded photo uses 1,920 × 1,080 × 4 = 8,294,400 bytes. At most two exist during a crossfade, which is 16.6 MB. Release both when the screen has faded.

Compare the finished screen with the approved [Waterloo mark](../../public/mark.svg) at its own size for colour and edge weight, and each photo with the street at the same pose.

## Milestones

```json
[
  {"title":"A true progress bar for the first load","goal":"The first load counts its real downloads and building work in ten jobs, shows a sweep and then a percentage that only rises, and becomes ready at most 50 ms later than before."},
  {"title":"Photos of the game and rotating tips","goal":"Forty photos of ten places and twenty tips fill the first-load screen in English and French on wide, tall and small pages, with player control over the tips."},
  {"title":"Plain failures and a retry that works","goal":"Each kind of first-load failure or stall shows its own plain explanation, where it stopped and one Try again button that starts a clean load."},
  {"title":"Waits in the street and direct arrivals everywhere","goal":"Missing ground shows a strip and an in-place retry, direct arrivals show a destination cover, the flight stays free of screens, and other items can use the cover."}
]
```

## Acceptance checks

### Shared setup

Run on Ralph with a fresh Chrome context, Metal, 960 × 540 pixels, pixel ratio 1, ordinary motion and empty storage. Before navigation replace the whole `Date` class with one that starts at 19 December 2026, 17:00 UTC, which is 12:00 in Waterloo, and runs on. Replacing `Date.now` alone leaves `new Date()` on the real date. Set `waterloo.atmosphere.v1` to `{"sky":"Clear","minute":720}` and answer `/conditions` with that time and a null report. Seed `Math.random` with 12345. Open `/?qa`. For timing checks use neither the capture harness, which freezes timers, nor `__take`, which stops the game's frame loop. Unless a check says otherwise, time starts at navigation.

Triples are metres east, up and south. A is Arts Quad with `walk.go(57.8, 58.1, 1.438, 0.084)`. The normal view of a cover is the page at 960 × 540 and the wide view is the page at 1,920 × 1,080. In the street, the normal view is the following camera and the wide view is a separate camera with a 76° field of view that does not follow the player's aim. At A it stands at (62.8, 15.207, 64.1) and looks at (57.8, 6.207, 58.1). Wait for named states from `waterlooLoading.read()`, `walk.loading` or the proxy, never for a count of frames.

The percentages below use the weights in this spec. They were worked out from the code and the built files. No check here has been run yet.

### Checks

1. Milestone 1, held texture. Hold `assets/signs.webp` before its first byte and let everything else in the first group finish. The file has 3,422,158 of the group's 10,571,476 bytes. Expect 4 + 5 + 14 + 3 + 17 × (1 − 0.32372) = 37.497, so "37%", because `ground` has not started. Expect a bar scaled to 0.37, the status "Loading campus" and a progressbar value of 37. Capture the normal and wide views. Release the file and expect `ready`.

2. Milestone 1, held area. In a new load, read `0_0.json` in the world-streaming files and hold the ground file it names. That area counts for 1,353,555 of 20,831,562 bytes. Expect 4 + 5 + 3 + 17 + 14 × (1 − 0.064976) = 42.09, so "42%". Hold it for 5 seconds and expect no change in value during that time.

3. Milestone 1, the sweep. Hold `main.js` for 3 seconds. Expect the sweep, no percentage, and no `aria-valuenow`. Release it and expect the first percentage to be at least 4. Repeat with reduced motion and expect a still track at 40% opacity.

4. Milestone 1, evenness. Limit the proxy to 6,250,000 bytes per second in total and load five times. From the first percentage to `ready`, compare each trace entry with the share of time passed. Expect a largest gap of at most 15 points in the median run, no fall in value, no unchanged stretch over 2.5 seconds, 100 exactly once, and at least one painted frame with "Opening campus" and 82%. The 15 points and 2.5 seconds are chosen. Recorded final arrivals took up to 2,048 ms and cannot paint between steps. If this fails, run the weights tool and repeat.

5. Milestone 1, features. Hold `assets/self-check.glb` and let the rest settle. With n feature setups finished out of N in the trace, expect the shown value to equal floor(57 + 25 × n / N), the status "Planting trees" and no Try again before 60 seconds. With N = 68 and at least one setup unfinished, the value is at most floor(57 + 25 × 67 / 68) = 81. Milestone 4 makes N 69, and the limit stays 81.

6. Milestone 1, cost and unchanged play. Alternate five loads of the previous build with five of this one, with the cache off. Measure from navigation to the first frame that has `ready`. Expect this build's median to be at most 50 ms above the previous median. That is about 2% of the 2,660 ms recorded by world streaming. At A, freeze the game and expect the same number of draw calls, triangles, geometries and textures as the previous build, the same next ten values from `Math.random`, and both street views equal within 1 of 255 per colour channel. Expect the page script to be at most 24,576 bytes.

7. Milestone 1, other starts. Load `/?qa#platform5`. Load once with `?qa&shift=1` and a saved `waterloo.city.1` record whose `busDuty.owner` is `driver` and whose `keys` include `cab key`, because the address alone starts at Arts Quad. Load once with a full saved city record whose `custody` part passes `validReceipt` in `src/custody.ts`, with `remaining` above 0 and `escaped` false. Expect each to pass through the same four arrival steps and reach 100% once. In a normal Arts Quad load, hold M from 500 ms until 1 second after `ready`. Expect the map to stay closed. Release, press M again and expect it to open. M does not open the map during a shift or in custody.

8. Milestone 2, the photo set. Run the photo command, then the file audit. Expect 20 wide and 20 tall WebP files at the stated sizes, each at most 300,000 bytes and listed with its place, condition and final pose. Make a contact sheet. Expect every place to be recognisable from its caption, no student in the frame and no person or vehicle over a quarter of the picture. Run the 20 landscape cases again and expect the same buildings and camera position as in each photo.

9. Milestone 2, tip timing. Set `tips` to `run`, `swim`, `porter` and `photo` to `davis-day`. Hold `assets/signs.webp`. Measure from the first tip. Their 4, 14 and 16 words give 5, 5.53 and 6.03 seconds. Expect changes at 5.00, 10.53 and 16.56 seconds, each within 0.1 second. Expect the photo to change only at 10.53 seconds. Capture the normal and wide views at 3 seconds with the Davis Centre name, tip, status, 37% and bar all visible.

10. Milestone 2, player control. Repeat with the same tips. Press Space at 1 second and expect `swim`. Press Left at 2 seconds and expect `run`. Wait until 12 seconds and expect `run` still. Click the photo and expect `swim`. After `ready`, expect the student not to have moved.

11. Milestone 2, small pages and long text. Use touch at 320 × 480 and 480 × 320, then 960 × 540 in French with text at 200%. Force each tip and photo in turn. Expect the status, percentage and bar inside the safe area every time, no overlapping text, no tip over three lines at normal size, the portrait file at 320 × 480 and touch wording on touch. Replace each photo with a pure white picture and measure text contrast of at least 4.5 to 1 from the pixels.

12. Milestone 2, missing photo and storage. Refuse the first photo with a 404. Expect the plain background, a normal load and no failure text. Block `localStorage` and expect a normal load. Set `saveData`, hold loading for 20 seconds and expect one photo request. Load 15 times with storage on, holding each load until its tip has had its full time. Expect no tip to repeat within ten loads and no place within four.

13. Milestone 3, each failure. In separate loads, do the following and expect the matching text, detail line and focus on Try again within 1 second of the event. Refuse `assets/signs.webp` with a 404 for `files`, with a detail that names 37% or less and HTTP 404. Change one byte of the ground file for `0_0` for `files`. Close the connection to `assets/student.glb` for `connection`. Set the browser offline and then fail a request for `offline`. Return no WebGL 2 context for `graphics`. Send no byte of `assets/signs.webp` for 45 seconds for `slow`, and in another load hold the ground file for `0_0` for 45 seconds for `slow` as well. For `other`, make a separate build whose catalogue contains one extra feature that throws in its setup. Capture the first of these in the normal and wide views. No detail line may contain a slash followed by a file name.

14. Milestone 3, retry. Refuse `assets/signs.webp` once, wait for the failure, restore it and press Enter twice within 100 ms. Expect one page load, `ready` and both street views at A equal to a clean load within 1 of 255 per channel. In another run leave it refused and wait 30 seconds. Other requests may finish, but expect no second request for that file and no page load. While the offline text is shown, bring the browser online and expect the new sentence and no automatic reload.

15. Milestone 3, stall. Hold `assets/self-check.glb` after four bytes. Expect the extra line 15 seconds after the last progress, and Try again hidden at 45 seconds and visible at 60 seconds, each within 0.5 second. At 65 seconds deliver the file. Expect both to disappear and the game to become ready. In a second run make `document.hidden` true for 30 seconds and send `visibilitychange` at each end, and expect both times to move 30 seconds later. After a build, run `node --test tests/startup-browser.mjs tests/startup.test.mjs` and expect both to pass unchanged.

16. Milestone 3, code failure. Refuse `main.js` with a 404, then serve a file that throws on its first line. Expect a failure screen both times without a percentage, and Try again working in each.

17. Milestone 4, held at an edge. Use `walk.go(33, 64, Math.PI / 2, 0.12)` and freeze. Do not use z = 70, where the patio tables near x = 24 stop the student. Hold the ground file named in `-3_0.json`. Hold W and call `walk.update(1/60)` until the position stops changing. The five western areas are requested below x = 32 m, and the hold starts below x = 9.75 m. A calculation with the walker, static walls and street furniture, but no people, stopped at x = 9.728, z = 64 after 728 updates. Accept x from 9.70 to 9.75. Expect no strip at 900 ms after the hold and the strip by 1,100 ms. When the other four areas have arrived, expect (1,835,466 − 439,309) / 1,835,466 = 76%. Expect the scene still visible. Record the following view and a wide camera at (14.7, 15.4, 70) looking at (9.7, 6.4, 64). Release the file, wait for the world's `ready` event and expect the strip gone. Call 60 more updates with W still held and expect x lower by 1.93 m, within 0.05.

18. Milestone 4, failed edge. Repeat check 17 but refuse that file with a 404 and keep calling `walk.update(1/60)` after the student stops. Expect `ready` to stay set, the card within 1 second of the last automatic attempt, and the cause `files`. Restore the file and press Try again. Expect one new area request, the card gone, the same position, `walk.p.elapsed`, inventory and held items as before, and walking possible after W is pressed again. Repeat without the freeze and open the map as soon as the student stops. Expect no card while the map is open, and the card after it closes. Repeat, leave the file refused and press Go back. Expect the student at the recorded `safe` position, near x = 32, z = 64, able to walk east. Walk west again and expect the held edge, new attempts and the card. Press Escape and expect the same return. Serve a changed area version and expect Reload.

19. Milestone 4, direct arrival. With reduced motion, hold the ground file named in `1_-3.json`, then choose University Shops Plaza on the map from A. Expect the map alone at 900 ms and the plaza cover by 1,250 ms. That area is 714,046 of 9,431,454 bytes, so expect floor(60 × (1 − 0.075709)) = 55%. Capture the normal and wide views. Release it and expect the cover to be gone when `travel()` resolves, and the player at (268.4, −239.2). Record the street with the following view and a wide camera at (273.4, 16.966, −233.2) looking at (268.4, 7.966, −239.2). Refuse the file in a second run and expect the cover closed, the existing notice and the player at A.

20. Milestone 4, the flight. With ordinary motion, hold the ground file named in `4_1.json`, then travel from A to Perimeter Institute. Release the file 20 seconds after `body.flying` is set, well inside the 45 second request limit. Record the page for the whole flight. Expect no cover, strip, card, bar, percentage or tip in any frame, clouds on screen during the hold and a normal descent after it.

21. Milestone 4, all places and starts. With reduced motion, visit the ten places in list order and return to A, with the proxy holding every area file for 1.5 seconds. A trip that needs no new area may show no cover. For each cover, expect the matching photo and name. Travel to a pin at (33, 70) with `walk.travel(-1, …)` from a distant place and expect a cover without a name and a value that never falls between its two area requests. Give the city a saved `health` episode, call `walk.city.recovery()` and expect a cover without a name. Refuse an area file during a second ride and expect the ride's existing notice.

22. Milestone 4, cost and restart. At A, compare draw calls, triangles and WebGL textures with the strip shown, with a cover shown and with neither. Expect no difference. Open and close a test cover 50 times and expect no more listeners, page elements or decoded photos afterwards than after the first time, with at most 16.6 MB of photos at any moment. With no wait active, time 600 groups of 1,000 `waits.frame` calls, because one call is shorter than the clock's resolution. Expect a median of at most 0.05 ms for one call, chosen as 0.3% of a 60 Hz frame. With a strip shown, call `walk.things.stop()` and expect the strip gone. Release the held file, then await `walk.things.restart()`, which does nothing unless the features were stopped first. Expect one service and a new wait to work. Then run `npm run check`, `npm test`, `npm run build` and `npm run verify`.

## Out of scope

- `title-screen` owns the menu, live flyover and music before play.
- `fast-travel-sky-switch` owns the flight. `fast-travel-landing-rules` owns where a trip may land.
- `world-streaming` owns which areas load, request limits, attempts and versions. Making the load faster or smaller is not part of this item.
- `settings-menu` owns the travel, motion, text size and language choices.
- `hint-and-tip-system` owns hints during play. `help-and-controls-reference` owns the list of controls.
- `save-and-load-menu`, `character-creator` and `places-beyond-the-map` own their own loads.
- `interface-sound-set` owns sounds for these screens. `photo-mode` owns pictures the player takes.
- Playing offline and installing the game on a device are not included.
