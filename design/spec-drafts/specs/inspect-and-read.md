# Looking closely at things and reading them

## Summary

The player presses E at a poster, notice board, room plate, plaque, menu or map, and the camera glides past the student's shoulder until the real object fills the view. The print there is sharp enough to read, and it is the same print that hangs on the wall. The mouse slides the view across it, the wheel moves closer, and there is no time limit. Books and loose papers are read in the student's hands. Exhibits on tables tilt the view down onto them. Leaving returns the camera to exactly where it was, with no jump.

The game already has a first version of this for 34 displays and for field guides. This item repairs what makes them hard to read and extends them to everything printed in Waterloo and Kitchener.

## References

I could not run the game, play video, use Blender or search the web while writing this spec. The links are pages whose addresses I knew or found in the project. I opened the first six on 24 December 2026. Everything about the present game was read in its source code or computed from it in Node, not seen running. A number without a source is marked "chosen". Check 5 asks a person to compare the main times with footage.

- [Xbox Accessibility Guideline 101, text display](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101), updated 2 December 2026 and now kept as an archive. On a PC, text should be at least 18 px tall at 1080p and 36 px at 4K, measured from the top of tall letters to the bottom of tails. Players should be able to reach 200%. This sets the closest zoom here. Text should not force scrolling both ways, so a notice opens whole wherever it fits.
- [Xbox Accessibility Guideline 106, screen narration](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/106), same date. Text and informative images need words that a screen reader can speak, and a change of context should be announced. This is the basis of the hidden text copy.
- [WCAG 2.2, timing adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html), updated 10 August 2026. A time limit on reading must be one the reader can turn off or extend. The present displays close themselves after 8 to 12 s, which is why that timer goes.
- [WCAG 2.2, animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), updated 16 September 2025. Motion that a person's action triggers should follow the device's reduced-motion setting.
- [Ontario Heritage Trust provincial plaque program](https://www.heritagetrust.on.ca/pages/programs/provincial-plaque-program), undated. New and replacement plaques have carried both French and English since 1982, so a plaque here can hold two languages. The page gives no sizes.
- [The Last of Us Part II accessibility page](https://www.playstation.com/en-us/games/the-last-of-us-part-ii/accessibility/), undated. It offers narration of on-screen text and a magnifier. It gives no camera number for its notes.
- [The Sims 3 reading](https://tenor.com/view/sims-sims3-bonehilda-skelett-chill-gif-20240510), 4 February 2021, counted in [held-item-use](held-item-use.md) from 109 frames at 20 frames a second: 0.60 s to raise a book across the face and 1.00 s to lower it.
- [Teamfight Tactics page animation](https://tenor.com/view/reading-a-book-star-guardian-tocker-teamfight-tactics-flipping-the-page-looking-for-something-to-read-gif-27274511), 20 December 2022, counted in the same spec from 21 frames at 12.5 frames a second: the leaf takes 0.32 s and then 0.64 s.
- [Rogue Company close aim](https://tenor.com/view/rogue-company-overkill-gif-26136431), counted in [third-person-camera](third-person-camera.md): 0.20 s into the close view and 0.20 s out. The camera here travels farther and takes 0.34 s in and 0.22 s out.

"Counted" means an earlier spec decoded the clip. I did not time any footage.

Current game, read at revision 89bf1f55: `src/close-view.ts`, `src/reading.ts`, `src/field-guides.ts`, `src/life.ts`, `src/camera.ts`, `src/input.ts`, `src/people.ts`, `src/main.ts`, `src/actions.ts`, `src/learning.ts`, `src/graphics.ts`, `src/room.ts`, `tools/signage.mjs`, `tools/posters.mjs`, `tools/campus-notices.py`, `src/things/interaction-arbitration/`, `src/things/room-plates/`, `src/things/feature-modules/notices/`, `src/things/localized-text-system/displays.ts` and `src/things/capture-harness/`.

### What the present game does

I built all 346 interiors, the building exteriors and the outdoor site of the plan in Node and counted. These numbers are the baseline.

| Measure | Today |
| --- | --- |
| Displays with a close view | 34: 19 plaques in MC, 4 in Optometry, 3 STC demonstrations, 3 framing samples at Michaels, 2 at Nuri Village, 1 each in EC3, the health clinic and outdoors |
| Of those, closed by E / where E repeats a demonstration | 25 / 9 |
| Places to take a book | 3,707, sharing 9 field guides of 3 spreads each |
| Lettered faces drawn from the shared sign sheets | 16,681: 11,727 indoors and 4,954 on exteriors and the site. Another 132 are on the ION train models |
| Art faces among them that are not shop products | 848, with 557 different titles |
| Art faces that are menus, notices, posters or similar | 367, with 275 different titles; 287 of the faces are menus |
| Room plates that the interior builders record | 1,683 on 152 floors. The signs added by `room-plates` come on top |
| Student Life Centre bulletin boards | 7, each with 12 posters and 4 handbills, none readable up close |

Six problems follow from the code:

1. Any mouse movement ends the reading, because `Chase.rotate` releases the close view for any non-zero turn. A nudge of the mouse closes the page.
2. The view closes by itself after 8 to 12 s.
3. The camera flies through the student's head in two straight lines. If something blocks the path or the student is 1.23 m away, it cuts back in one frame.
4. The print is blurred. Art tiles are 100 px on their long side at the median and 124 px at the 90th percentile. A display fills 794 px of a 1080 px screen, and all 6,080 art faces have fewer pixels than that.
5. Closing a field guide drops the page view in one frame.
6. Nine of the 34 seem impossible to open: Nuri's stew pot, all four Optometry exhibits, the three framing samples and STC's "Touch copper". I tried standing points 0.17 m apart around each with arbitration's real sight test, and none was offered. The aimed point lies inside the exhibit's own model or behind its furniture. The Node tests replace that sight test with one that always passes. Confirm this in the game first.

## Player experience

In the Student Life Centre a board of student posters catches my eye. I press E. The camera slides past my shoulder, and the poster I was looking at fills most of the screen. I move the mouse and drift along the board to a handbill about lost keys. I roll the wheel and lean in until the small line is easy to read. People keep walking past. I press E, or simply walk off, and I am looking the way I was before.

In the Math building I read the constant on each stair plaque. In the optometry museum the camera tips down over the glass case. At Nuri I read the menu above the counter before I order. In the mathNEWS office I take a copy from the pile, read the front, turn it over, and keep it in my hand while I walk out.

If it went wrong, the page would open as a flat picture on a dark screen or vanish in the middle of a line. The letters would be a smear, or change shape when the camera arrived. The camera would snap back facing another way. E would open a poster when I meant to talk to somebody or sit down.

## Behaviour and numbers

### What can be read

A **display** is a printed or shown surface fixed in the world: poster, notice, plate, plaque, menu, map, timetable, screen or exhibit. A **sheet** is one separate piece of paper on a display, such as one poster on a bulletin board. A **paper** is a loose item read in the hands, and a **book** is one of today's field guides.

A face becomes a display when somebody would walk up to it to read or study it. Shop fascias, street names, product packets, logos, wall murals and lettering longer than 6 m on a side (chosen) stay as they are. Milestone 5 writes down which rule placed each face.

### When E is offered

All of these must hold for a new display. The existing 34 keep their own points, radii, labels and priority of 130.

- The student stands on the ground, is not seated, riding a bike, driving, falling, fighting, swimming, climbing or working through another action. `ordinary()` in `src/main.ts` and `player-activity-state` answer this today.
- The crosshair's ray hits the display's rectangle grown by 0.15 m on each side (chosen).
- The student is in front of the face and not behind it. The horizontal direction from the student to the hit point and the camera's horizontal direction have a dot product of at least 0.80, the value [bus-stop-signs](bus-stop-signs.md) uses.
- The hit point is within 2.00 m horizontally, also from bus-stop-signs. For a menu or screen whose lower edge is more than 1.80 m above the floor the limit is 4.50 m (chosen), because those hang behind counters.
- The floor under the student is within 0.79 m of the floor under the display, and no wall, closed door or closed window lies between the student's eyes and the hit point, or between the camera and the hit point. Glass that belongs to the display does not count.

A follow camera can only look up 0.38 rad. So a menu 2.73 m above the floor in Tandoori Zaika cannot be aimed at from closer than about 1.8 m.

The offer goes through interaction arbitration in its `interact` slot. Arbitration compares rank first (a thing under the crosshair beats a thing merely near), then priority, then distance from the crosshair. Its test for "under the crosshair" is a disc and not a rectangle. So this item works out the hit point itself from the view's `ray`, chooses one display, sends the hit point as `aim`, and sets `directOnly`.

New displays use priority 90 (chosen). Today's 130 would beat a person (100) or a seat (120) whenever both are under the crosshair. At 90 those win, and the display still wins over things that are only near.

**The clearance point.** The sight test must end in front of the object. Each display has a `clearance`, a distance along its normal. `aim` and `contact` are the point where the crosshair's ray crosses the plane at that distance. It is 0.10 m for a new display. Of the nine that cannot be opened today, the stew pot and copper use 0.10 m, the Hall of Frame 0.25 m, the trial lenses and opera glasses 0.35 m, the refractor 0.60 m and the framing samples 1.00 m. Traced this way, each is offered from at least 89 of its standing points. The other 25 keep the display's centre. Where two of them are close together, such as the constant plaques in MC, only the one whose rectangle the ray hits is offered.

The label is "Read" followed by the display's name, such as "Read the library notice". Touch uses the same ray and shows the same action button.

### The timeline of one reading

Times are in active game time from the update that accepts E.

| Moment | What happens |
| --- | --- |
| Press, 0 s | The offer is checked again and accepted once. The sound of today's display point plays, or a soft paper touch if it has none. The student begins to turn. Keyboard and stick movement already held is ignored from here. |
| Release of E | Nothing. Holding E never repeats. |
| 0 to 0.339 s | The camera travels in. Progress grows by 2.95 a second and passes through the game's `smooth` curve. These are today's rates. |
| about 0.15 s | The student's body is hidden from the player's view, as today. Indoors the camera is at most 3.35 m behind, which hides the body at a blend of 0.42. If a wall already holds the camera within 1.196 m, the body is hidden before E. |
| 0.339 s | The view is open. The mouse, wheel and arrow keys now move over the display. The sharp print is normally in place before this. |
| Open | No time limit. The game world keeps running. |
| E again, or another way of leaving | The camera travels back at 4.45 a second and is home after 0.225 s at most. The student reappears on the way. |
| 0.225 s after leaving | The normal camera is in charge with the same yaw, pitch, distance and shoulder as before. |

Pressing E during the way in turns the camera round from where it is. During the way out E does nothing until it has finished.

The nine demonstrations keep their rule that E repeats the demonstration, for example turning the refractor wheels or trying the next frames. They keep their present `seconds`, because the time belongs to the demonstration. They are left by walking. The health clinic's working mirror closes with E and is aimed at the student again on every press. That stays.

### Ways of leaving

| Cause | Result |
| --- | --- |
| E on a display that closes, or the action button on touch | Eased return |
| A fresh press of a movement key, a fresh push of the stick or a jump | Eased return, and the student moves at once |
| The student is pushed more than 0.105 m from where they came to rest, or loses the ground | Eased return |
| Damage, being grabbed, a fall or being told to stop by police | Eased return |
| M or Escape | The map opens as usual. No return can be played while updates are paused, so the view is cleared at once, behind the map |
| The display is removed, broken or covered by a closed shutter | Eased return from the last good position |
| Travel, or the room under the student is replaced | Cut, because there is no continuous path |

Movement held at the moment of the press must be let go and pressed again before it counts. Otherwise pressing E while walking opens and closes the view in the same step. A student at a run needs a moment to stop, so the resting place is taken when the student's speed falls below 0.05 m/s, or after 0.35 s (both chosen).

Today's cut at 1.23 m from the starting place is removed.

### Where the lens goes

Let `w` and `h` be the width and height of what is being framed, in metres, and `A` the picture's width divided by its height.

- **Visible height at the display:** `s = max(1.36 × h, 1.126 × w ÷ A)`. These are today's margins.
- **Distance:** `d = s ÷ (2 × tan 20°)`, held between 0.35 m and 2.40 m. This gives a 40° view, which draws a flat page without stretching its corners. Today most displays use 75°. The 40° and both limits are chosen.
- **Field of view:** `2 × atan(s ÷ (2 × d))`, never above 70° (chosen).

| Object | w × h in m | s | d | Field |
| --- | --- | --- | --- | --- |
| Room plate | 0.240 × 0.122 | 0.166 | 0.350 | 26.7° |
| "Print Swap" poster on a board | 0.348 × 0.442 | 0.601 | 0.826 | 40° |
| Plaque in MC | 0.676 × 0.408 | 0.555 | 0.762 | 40° |
| Trial lenses, tilted 0.391 rad | 0.796 × 0.456 | 0.620 | 0.852 | 40° |
| Nuri menu | 1.023 × 0.655 | 0.891 | 1.224 | 40° |
| Library notice | 2.340 × 1.079 | 1.482 | 2.036 | 40° |
| Tall poster | 0.982 × 1.747 | 2.376 | 2.400 | 52.7° |

The table is for a 16:9 picture. On an upright phone with `A` = 0.462 the plaque needs `s` = 1.65 m, `d` = 2.26 m and 40°. The library notice would need 5.70 m, which is a 100° field, and the outdoor weather screen 3.62 m, which is 74°. There the field stops at 70°, `s` is 3.36 m, and the view opens at the start of the first line with the rest reached by sliding.

The lens looks straight at the display along its normal. If the display has a `pitch`, the lens tips down by that angle. The five exhibits that already have one keep it: 0.391, 0.204, 0.087, 0.119 and 1.034 rad. A new object lying flat on a table uses 1.20 rad (chosen). Its print then appears at `sin 1.20 = 0.93` of its true height.

**If something is in the way.** Cast from the display's clearance point, or from 0.02 m in front of a display that has none, out to the lens. A cast from the surface would hit the exhibit itself: three Optometry exhibits reach 0.20 to 0.32 m in front of their centres. If a wall, pillar or shelf is hit at distance `e`, use `d = e − 0.10`. If that is less than 0.35 m, the display cannot be opened and E is not offered. The field widens to keep `s`, up to 70°. Beyond that the view shows less of the display and the player slides over it.

`physics.viewCast` gives this distance only inside a room. Outdoors and in passages between buildings it is undefined. There use `clear()` from `src/things/interaction-arbitration/geometry.ts`, which answers only yes or no: try the full distance and then shorten it by 0.10 m at a time (chosen).

### The path

The path in is one curve with no corner. `F` is the normal camera's position in this update, `L` is the lens, and `K` is a point 0.42 m to the right of the student's head at eye height, 1.37 m above the feet. (The present camera has no shoulder side. When third-person-camera adds one, use it.) With progress `t` from 0 to 1 after smoothing, the camera is at:

`(1 − t)² × F + 2t(1 − t) × K + t² × L`

At `t = 0` this is exactly `F` and at `t = 1` exactly `L`. The view direction and field blend by the same `t`. The return uses the same curve backwards. `F` is read fresh in every update. The 0.42 m is chosen. A student may stand nearer to the display than the lens, and the curve then ends within 0.15 m of the head, so the body must be hidden first.

On accepting E, and again whenever `F` moves by more than 0.10 m, test the curve as six straight pieces with the same test as above. If any piece is blocked, try `K` on the left. If that is blocked, use today's two-line path through the eyes. If that is blocked too, as with a door that shuts during the reading, move straight to the nearest clear point of the normal camera's boom and continue from there. A cut is allowed only for travel, a replaced room, the map, and the last case when no clear point exists. Log each one.

With reduced motion set on the device there is no flight. The view changes in one update in both directions, and sliding and zooming have no smoothing.

### The student

The student turns toward the display's centre with the player controller's rule, closing `1 − exp(−16h)` of the remaining angle in each step of `h` seconds. After 0.18 s that is 94%. Today the student snaps toward the trigger point instead. The feet do not move.

The body is hidden with today's rule, `actor.visibility(arm × max(0, 1 − blend ÷ 0.65))`. At the indoor arm of 3.35 m that hides it when the blend passes 0.42, and at 4.85 m outdoors when it passes 0.49. A resident whose head is within 1.196 m of the lens is hidden in the player's view by the same `visibility` call, and shown again beyond 1.285 m. These are the student's present limits. Residents farther away stay visible.

While a display is open the student cannot punch or use a held item. Today a click does punch, because the `equipment` source in `src/main.ts` checks for an open book and not for a display. A held coffee is still there on return.

### Moving over the page

The view holds a centre `(u, v)` on the display and a visible height `s`. It opens on the whole display, or on one sheet.

- **Mouse:** moving the pointer by 1 CSS px moves the centre by `s ÷ picture height`. Moving right looks right, moving down looks down.
- **Touch:** the finger holds the paper. Dragging right moves the print right. Two fingers pinch. `src/input.ts` ignores a second finger today, so pinching is new code there.
- **Arrow keys:** `0.60 × s` a second (chosen). `Controls.tick` adds them straight to the camera's yaw and pitch today, so they must be caught there. W, A, S and D always mean walking and end the reading.
- **Wheel:** each 100 units of `deltaY` divides or multiplies `s` by 1.15 (chosen), around the centre of the picture. Camera distance keys do the same once third-person-camera adds them.
- **Smoothing:** the shown centre and `s` close `1 − exp(−18h)` of the gap in each step (chosen). After 0.10 s that is 83%.

The lens slides sideways in front of the display and does not turn, so the page never leans. To zoom in it moves closer until 0.35 m and then narrows the field.

The centre is limited to `|u| ≤ max(0, 0.563 × W − A × s ÷ 2)` and `|v| ≤ max(0, 0.68 × H − s ÷ 2)`, where `W` and `H` are the whole display's size. At the opening size both limits are 0 along the side that fits, so a fully visible plaque does not slide about. The mouse never ends the reading and never turns the camera behind the scenes.

The largest `s` shows the whole display. The smallest is `max(0.25 m, B ÷ (2 × ρ))`, where `B` is the height of the drawn picture in real pixels and `ρ` is the pixels per metre of the sharp print. It is never larger than the opening size. That is at least one print pixel for every two screen pixels. A face that has no sharp print yet, as in milestone 1, stops at its opening size divided by 2.2.

Text 1/60 of the picture's height tall is 18 px at 1080p. So the smallest text that meets the guideline is `s ÷ 60`: on opening 9 mm on an MC plaque and 25 mm on the library notice, and 4.2 mm at `s` = 0.25 m.

**Bulletin boards.** E opens on the sheet under the crosshair, or the nearest one, framed as if it were a display of its own. The mouse then slides over the whole board. Rolling back the wheel shows more, until the whole board fits.

### Full resolution

The **sharp print** is a second, larger picture of the same face, made by the same drawing code with the same layout, colours and wording. It covers the ordinary face in the world while it is being read. The object, frame, light and shadows do not change, so its material is a copy of the room's surface material with another picture.

One display can have several faces. Each MC plaque is three lettered faces on a steel plate, and the library notice is three on a metal board. So the print is a list of faces, each with its own rectangle. The sheets on the bulletin boards are curled, turned and have cut tabs, so their print uses the triangles and picture coordinates of the board's model.

Of the 34, 22 carry a printed face: 19 plaques, the library notice, the Nuri menu and the weather screen. The other 12 are objects. They get sharp prints only for lettering inside their frame.

Its density is `ρ = min(1120 ÷ H, 2400 ÷ W)` pixels per metre (chosen). The largest desktop picture is 3.35 million pixels, or 2440 × 1373 at 16:9. On opening, a display limited by its height covers `1373 ÷ 1.36 = 1010` px and one limited by its width `2440 ÷ 1.126 = 2167` px. Both are below the print's size. Zooming can then go in by 2.2 times on that largest picture and 2.8 times at 1080p. 

| Source of the face | Sharp print |
| --- | --- |
| Shared sign and poster sheets | A WebP drawn offline by the present painters in `tools/signage.mjs` and `tools/posters.mjs`, scaled up. They use fonts installed on that Mac, so the player's browser cannot draw them |
| Bulletin board sheets | The 12 posters and 4 handbills of `tools/campus-notices.py`, drawn at three times their 384 px width. That is 3,160 px/m for a 0.442 m tall sheet, above the 2,280 px/m it needs on opening |
| Live screens, timetables and field guides | Their own canvas painter, run again on a larger canvas |
| Room plates and floor maps | Their own rows and drawing code, run once on a canvas |

Prints load when the offer first appears and never during setup, because an error in a feature's setup stops every feature. If the print is ready before the blend reaches 0.60, it replaces the ordinary face at once. If it is later, it fades in over 0.15 s (chosen). If it fails, the ordinary face stays and the reading works. A print that arrives after closing is dropped.

Keep at most 6 prints and 64 MiB of picture memory, counting smaller copies for distance. The largest single print is 2400 × 1120, or 13.7 MiB. Six bulletin sheets of 1152 × 1440 take 50.6 MiB. Free prints 10 s after closing (chosen), oldest first when the limit is reached.

### Papers and books in the hands

A paper is a letter sheet of 216 × 279 mm, the common Canadian size, printed on both sides unless its owner says otherwise. The student takes it from a pile, a rack or a table with E. It then behaves as a field guide does today: E reads it, and E at its pile puts it back.

| Moment | Papers and books |
| --- | --- |
| E, 0 s | Both hands lift it. The camera moves toward the page from today's place over the shoulder |
| 0.438 s | The page is framed. This and the next four times are today's |
| 0.45 s | The tilt settles at 0.858 rad |
| E again | A book leaf turns, or a paper turns over, from 0.02 to 0.756 s |
| 0.765 s after a turn | The next E is accepted |
| E on the last side, or a fresh movement | The page lowers and the camera returns over 0.45 s, the opening tilt reversed. Today it cuts |

The lens stays 0.425 m from the page and shows `max(0.411, 0.447 ÷ A)` m of height. A 0.276 m page is then 725 px tall at 1080p, but its canvas is only 696 px. Draw the page canvas larger by `k`, the page's height in real pixels divided by 696 and rounded up to the next half, between 1 and 3. That gives 1.5 at 1080p. The wheel and mouse work as they do on a display, down to half the opening height, which doubles the print.

[held-item-use](held-item-use.md) owns left click on a book and uses the same times. A left click and an E on the same page must turn it once. Both go through the one gate at 0.765 s.

Milestone 4 puts three papers in the world. All text is written for the game.

| Paper | Place | Contents |
| --- | --- | --- |
| mathNEWS copy | A pile on the low shelf of the mathNEWS office, MC level 3, centred at (−137.629, 8.903, −233.182). A standing cover print hides the shelf's middle, so the pile lies at one end | Front: the cover already drawn on the office wall. Back: three number puzzles and their answers upside down |
| Nuri take-away menu | A rack on the nearest counter or table to the present menu point | The dishes and prices of the wall menu, half on each side |
| Campus handbills | A rack under the great hall board in the Student Life Centre, centred near (−283.017, −162.298) in x and z, top edge 0.95 m above the floor. The board's lower edge is at 0.97 m | The four handbills already on the board, one a day by the game's date |

A pile is 40 sheets, 4 mm thick (chosen), and does not run out. Papers are free and are not saved, like the field guides today. A student who holds a guide, food or anything needing both hands is told to put it down first, with the existing refusal sound.

## States and edge cases

- **Two things in reach.** One offer appears. Between two displays the one hit first by the crosshair wins, then the one whose centre is nearer the crosshair. A small sheet pinned over a larger one wins where it covers it.
- **Pressing E as the display goes.** The accept step checks again. If the display has gone or changed, nothing opens, then or later.
- **A live display changes.** The weather screen or an arrivals sheet repaints in place. The view, zoom and position stay. If its size changed by more than 1%, it closes.
- **Damage and wear.** The owner's painter draws tears and paint in the sharp print too. If the owner has only the damaged ordinary face, no sharp print is used.
- **Night and weather.** No light is added, so a poster in the dark stays dark. A lit phone torch follows the centre of the view. Rain and snow fall between the lens and an outdoor display.
- **Glass.** Reflections on a case stay. The sight test counts all glass, so a display behind its own glass has a `clearance` just outside that glass, and the lens stays outside too.
- **Doors.** A plate on a moving door moves the lens with it. If the door swings more than 0.20 rad, the reading ends with an eased return.
- **Vehicles.** A display inside a train or coach gives its position in every update. The lens is held in the vehicle, and "pushed 0.105 m" is measured in the vehicle too. A display that cannot give a moving position is not offered while riding.
- **Low ceilings and stairs.** The lens for a stair plaque stands over the stairs, level with the plaque. The cast from the display guards it.
- **Pause and hidden tab.** Progress, smoothing and the 10 s limit use active game time. No movement is stored up while paused.
- **Losing pointer lock.** The reading stays open. The next click takes the lock back and does nothing else.
- **Phone calls, subtitles and warnings** stay on the screen above the display. The crosshair, the place name and the control hints are hidden, as they are for a book today.
- **Failure of the camera part.** `CloseView` runs inside `Chase.tick`, where the feature host cannot catch its errors. If the path gives a value that is not a finite number, `CloseView` clears itself, the normal camera draws the same update, and no display is offered again until reload. It must not throw.
- **Failure at startup.** If any feature's `setup` throws, the host stops all features and the map. So a missing print file or a bad entry in `readables.json` is logged and skipped, never thrown. An error thrown from `update` releases this feature and those that require it.
- **Restart.** Stopping the item closes any reading, frees the prints, shows any hidden body and removes its offers. Starting twice makes no second set.
- **Saving.** Nothing is saved. A load never starts in a reading.

These must not happen: the view changes yaw, pitch, distance or shoulder on return; the student ends up in another place; the sharp print has different words from the wall; two readings are open; a page turns twice on one press; movement stays ignored after the view has closed.

## Interfaces

New code is in `src/things/inspect-and-read/`, tools in `tools/things/inspect-and-read/`, and prints in `public/assets/things/inspect-and-read/`. Register a feature module with the id `inspect-and-read`, `scope: 'world'` and `requires: ['interaction-arbitration', 'player-activity-state']`. The context has no camera rig or `Life`; reach them as `ctx.city.cam` and `ctx.city.life`. Use `player-activity-state`'s `subscribe` to hear about falls, custody, damage and the map.

`src/close-view.ts` must keep working without the feature, because Node tests build it alone. Keep the new lens, path and limits there and let the feature add input, prints, text and offers.

### Offered to other items

```ts
type Readable = {
  id: string
  kind: 'poster'|'notice'|'plate'|'plaque'|'menu'|'map'|'timetable'|'screen'|'exhibit'
  place(): {x: number, y: number, z: number, yaw: number} | undefined  // centre; +Z of yaw points out of the face
  width: number; height: number; pitch?: number      // metres, radians
  label: Reference                                   // "Read …"
  dismiss?: Reference                                // default "Step back"
  clearance?: number                                 // metres along the normal, default 0.10
  text: {lang: string, value: string}[]              // what it says, for screen readers
  sheets?: {id: string, u: number, v: number, w: number, h: number, turn: number, text: Readable['text']}[]
  print?: {u: number, v: number, w: number, h: number, mesh?: Mesh,   // one entry for each printed face
    from: {paint(g: CanvasRenderingContext2D, w: number, h: number): void} | {url: string, w: number, h: number}}[]
  revision: number                                   // raise when the contents change
}
register(r: Readable): {update(r: Partial<Readable>): void, remove(): void}
registerPaper(p: {id: string, size: [number, number], sides: Print[], label: Reference, text: Readable['text'], taken?(): void}): Handle
open(id: string, sheet?: string): boolean            // same checks as E, except the crosshair
close(reason: string): void
state(): {phase: 'closed'|'opening'|'open'|'closing', id?: string, sheet?: string, centre: [number, number], span: number, blend: number, print: 'ordinary'|'loading'|'sharp'}
subscribe(fn: (e: {type: 'opened'|'read'|'page'|'closed', id: string, sheet?: string, page?: number}) => void): () => void
```

`read` is sent once per opening, after the view has been fully open for 1.0 s (chosen). `collections-log` and `collect-heritage-plaques` should count it. Reject a size, position or angle that is not a finite number, and a `kind` that is not in the list. One subscriber that throws does not stop the others.

### Screen readers and languages

When a display opens, put its `text` into one visually hidden region with `role="document"`, `aria-live="polite"` and the right `lang`. Clear it on closing. A board announces the sheet nearest the centre when it changes, at most once a second. "Read …" and "Turn over" are new messages in `src/things/localized-text-system/messages.ts`, in English and French. The words printed on an object stay in the language they were printed in.

### Present code that changes

| Present code | What happens to it |
| --- | --- |
| `Inspection` in `src/actions.ts` | Stays. The 34 points are adapted into displays with ids from their place and position. `seconds` is used only by demonstrations |
| `CloseView` in `src/close-view.ts` | Stays as the class that draws, with `look`, `release`, `clear`, `dismiss`, `blend` and `view`. Its lens, path and timer rules are replaced by the ones above |
| `Chase.rotate` and `zoom` | Still release the view when code calls them, as [third-person-camera](third-person-camera.md) requires. `src/input.ts` asks this item first in `relative`, `onpointermove`, `wheel` and the arrow keys of `tick`, and while a view is open that input goes to the page instead |
| `Chase.place` | Still clears at once |
| `Life.candidates`, `execute` | Keep the order of offers. The turn toward the trigger point is replaced by the turn toward the display |
| `Controls.tick` | Removes the held movement that must be ignored. Pets, cycles, satchels and falls also read this input, so filtering only in `Life.step` would miss them |
| `src/main.ts` | The `equipment` source also refuses while a display is open. `toggle` clears the view |
| `frame` in `src/optical-frames.ts` | Unchanged. It turns the clinic mirror toward the student on each press |
| `PocketBook` | Stays. Gains the eased close, larger canvases, zoom and papers |
| `Reading` in `src/field-guides.ts` | Its `id` may also be a paper's name. `opened` still becomes undefined at the moment of closing, so the study session with Jin in `src/learning.ts` ends when it does today. Only the picture takes 0.45 s to follow |
| The `reading` class on `body` | Also set while a display is open |
| `Signs` and its painters | Unchanged for the ordinary faces. The painters gain a scale argument with a default of 1 |

These tests use the present behaviour and must still pass: `tests/eye-clinic`, `optometry`, `stc`, `shops-nuri`, `west-crafts`, `west-office`, `ec-three`, `math-survey`, `learning-play`, `play`, `uw-course-timetable`, `park-roof-contact`, `silver-stroke`, and the tools named `check.mjs` in `held-props-and-grips`, `player-activity-state` and `interaction-arbitration`. A test that waits for the 8 to 12 s timer must press E instead. Those for the eye clinic, Optometry, STC and Nuri also measure the corners of the picture through today's lens and must be measured again. Record each change with its reason.

### Other items

- **third-person-camera** is specified but not built. Once it exists, take its exclusive view with `requestView('inspect-and-read', …)` on accepting E and give it back when closed. If it refuses, do not open. Until then use `Chase.detail` as today. The 0.225 s return is this item's own curve.
- **interaction-arbitration** owns E. Register a provider with `register`. Each display is one offer in the `interact` slot, and closing is a continuation at 240.
- **camera-collision-indoors** decides `F`. This item reads the result and never writes to it. Check visibility after the close view has moved the lens.
- **bus-stop-signs** asks for a full view at 0.40 s after E and none 0.25 s after leaving. The times above satisfy both. Its rules that turning the camera, zooming, 1.23 m of movement or 8 s ends the view change here for every display. Its check 2 records the lens at (84.606, 8.005, −447.231), 0.82 m away with a 49.824° field. For its case of 0.320 × 0.560 m the rules here give `s` = 0.762 m, `d` = 1.046 m and 40°. The later of the two to be built must record the new values there.
- **camera-feel-effects** gives no movement while `blend` is above 0. Keep `chase.detail.blend` readable.
- **room-plates, indoor-floor-maps, menu-boards-and-food-displays, campus-bulletin-boards-posters, campus-plaques-donor-walls, heritage-plaques-and-markers, development-notice-boards** own what is on the wall. They call `register`. Until one is built, milestone 5's list covers today's faces.
- **pick-up-and-hold** and **books-media-and-paper** own loose objects. Until they exist, papers use the present reading slot.
- **gamepad-controls** sends the right stick as a slide of up to `1.2 × s` a second and the triggers as zoom (chosen).
- **photo-mode** may open while a display is open. The view closes first.

### Test control

With `?qa`, offer `walk.readTest`. It takes no part in normal play.

- `list()` gives every loaded display with its place, size, sheets and print state.
- `target()` gives the display and sheet the crosshair would open, and the reason if none.
- `open(id, sheet)` and `close()` as above. `trace(true)` records progress, camera position, direction, field, body visibility and student position in every update.
- `hold(paper)` puts a guide or paper in the hand.
- `fault('late' | 'fail' | 'nan')` delays a print by 2 s, fails it, or breaks the path once.
- `vanish(id)`, `block(e)` and `push(metres)` remove a display, place a test wall `e` metres from the open or aimed display, and push the student.
- `compare(id)` returns the ordinary face and the sharp print drawn at the same size.
- `audit()` returns the counts for milestone 5.

## Coverage

**Every part of the wish.** E on a poster, notice board, room plate, plaque, menu and map: milestones 1, 3 and 5. Books and papers in the hands: milestone 4. Camera in and a smooth return: milestones 1 and 4. Full resolution, as it exists in the world: milestone 2, checks 6 to 8. Exhibits on tables tilt the view: milestone 1 for the five that exist, milestone 5 for the rest.

**The map.** Milestone 5 goes through every lettered face in the 346 interiors, on the building exteriors and on the site in Waterloo and Kitchener. Each of the 848 art faces that are not products, each floor sign and each longer label gets one line in `readables.json`: a kind, or a reason why it is not a display. 360 of the 367 candidate art faces plus the 7 bulletin boards are the least that must be readable. The other 7 candidate faces are the backings behind those boards. New faces added later without a line fail the audit. The notice walls from `notices()` in `src/academic-space.ts` show headings and grey bars, and need real words before they are registered.

**People.** Only the player's camera moves. Residents read notices through their own items.

**Devices.** Mouse and keyboard, touch in both directions of the screen, keyboard alone, and reduced motion.

## Art direction

- It should feel like leaning in. The wall, frame, pins, light and people remain around the page. There is no dark backdrop, border, page number or blur.
- The print in the close view and the print on the wall are the same design. If the ordinary face only suggests text with blocks of colour, the sharp print has real words of about the same length there, and the ordinary face is redrawn from it.
- No filler. A menu shows the shop's dishes. Nothing presents invented facts about a real person or a real event as true. Invented notices carry no date, as the present boards do not.
- Paper stays matt and slightly warm, with the present curl and pin shadows. Metal plaques keep their sheen.
- Text keeps its own typeface.
- The hands hold a paper by its lower corners with thumbs on the front. No finger covers a line of text. The sheet bends a little between the hands.
- Compare new prints with the present library notice, field guide pages and Student Life Centre posters. If [art-reference-set](art-reference-set.md) has an approved record for printed matter when this is built, that record decides.

## Milestones

```json
[
  {"title":"Reading a display with one smooth move in and out","goal":"Give the 34 present displays the new lens, curved path, mouse and wheel movement over the page, no time limit, held-key rule, obstacle rules, screen reader text and test control, and make the nine that cannot be opened today reachable."},
  {"title":"Displays are sharp when read","goal":"Draw larger prints of every printed face on the 34 present displays from the same painters, swap them in during the approach, limit their memory, and prove that they match the wall."},
  {"title":"Campus posters, notice boards, menus and room plates open with E","goal":"Register posters, the seven Student Life Centre boards sheet by sheet, shop menus and room plates, with aiming rules that never take E from people, seats, doors or counters."},
  {"title":"Books and loose papers are read in the hands","goal":"Add three papers to take, read, turn over, carry and return, and give papers and field guides sharp pages, zoom and an eased close."},
  {"title":"Everything printed in Waterloo and Kitchener can be read","goal":"Classify every lettered face on the map, add maps, floor directories, timetables, table exhibits, outdoor notices and displays in vehicles, and prove coverage and cost."}
]
```

## Acceptance checks

Nothing below has been run. Milestone 1 delivers `walk.readTest`, which does not exist today. The expected numbers come from the formulas above and from Node, using the game's own room, collision and arbitration code. A person or agent with the running game must do every check.

**Setup.** Milestone 1 delivers `tools/things/inspect-and-read/check.mjs`, modelled on `tools/things/player-controller/check.mjs`. Leave out its `isolate: true` fixture, which switches off rooms, residents and normal actions. It runs on Ralph at 1600 × 900 and 60 updates a second, with a pixel ratio of 1. Install the capture harness's `prime` with `when: '2026-10-06T13:00:00-04:00'`, `seed: 451` and `sky: 'Clear'`, answer the `**/conditions*` request with that clock and `report: null`, and place the student with `settle`, which freezes the game and throws if the place is blocked. `__take.advance(t)` runs to the absolute tick `t`, not for `t` steps. Wait for `walk.readTest.list()` to contain the display and for the assets to drain, never for a fixed delay. Emulate `reducedMotion: 'no-preference'` unless stated. Send mouse movement with `walk.controls.relative(x, y)`, because `prime` stops `mousemove` events.

Time 0 is the update that accepts E. "Home" is the normal camera's position, direction, field, yaw, pitch, distance and shoulder just before it. The recording camera is separate from the player's and does not move.

None of these places is blocked in the collision data. The camera arm there is 3.35 m, except at P, where the stair wall holds it at 0.80 m and the student's body is already hidden.

| Name | Student, camera yaw and pitch | Display |
| --- | --- | --- |
| P | (−142.442, 2.027, −272.600), yaw 3.606, pitch 0.18, MC level 1 | √2 plaque at (−142.223, 3.618, −272.162) |
| L | (−22.710, 11.474, −613.572), yaw 5.167, pitch 0.18, EC3 level 2 | Library notice at (−22.097, 13.128, −613.872) |
| T | (−286.418, 8.168, −605.160), yaw 2.028, pitch 0.18, Optometry level 1. Not offered today | Trial lenses at (−287.226, 9.293, −604.763), pitch 0.391 |
| N | (339.084, 8.340, −257.852), yaw −2.128, pitch 0.18, Nuri Village level 1 | Menu at (341.107, 10.602, −256.593) |
| B | (−286.941, 3.165, −181.418), yaw 1.280, pitch 0, Student Life Centre level 1. Not offered today | Board at (−287.994, 4.778, −181.734), 4.524 m wide |
| M | (−138.344, 7.873, −232.824), yaw −1.107, pitch 0.18, mathNEWS office, MC level 3 | The pile that milestone 4 adds at (−137.629, 8.903, −233.182) |

### Milestone 1

1. **Milestone 1, normal view.** At P press E at 0 and release at 0.10 s. The blend is 0.49 at 0.167 s (progress `10 × 2.95 ÷ 60 = 0.492`) and 1 at 0.35 s, within 0.01. The lens is then at (−142.564, 3.618, −272.844) within 0.003 m with a field of 40.0° within 0.1°, and the plaque's four corners are inside the picture. At 20 s the view is still open. Press E at 20 s. The blend is 0 by 20.234 s (14 updates) and every value of Home is back, within 0.0001 m and 0.0001 rad. The student has not moved by more than 0.001 m.
2. **Milestone 1, wide view of the path.** Repeat check 1 at L. Record it with a fixed camera at (−26.440, 13.400, −615.790), about 3.5 m to the side of the path, and draw the lens's path as a line. It goes from (−25.579, 13.454, −611.936) to (−23.927, 13.128, −612.978), as one curve in each direction. The direction of travel never changes by more than 25° between two updates while the lens moves more than 0.05 m in each. The formulas give 10° in and 14° out. Today's path goes to the student's eyes and turns back, so it fails. The body disappears once and returns once, and neither the head nor the pack fills the player's view in any frame.
3. **Milestone 1, moving over the page.** At L the opening `s` is 1.482 m. Send four wheel steps of 100 toward the page. Half a second later `s` is `1.482 ÷ 1.15⁴ = 0.847` m, within 0.002. Move the mouse 400 px right. The centre goes to `u = 400 × 0.847 ÷ 900 = 0.376` m. Move it 400 px more. It stops at `0.563 × 2.34 − 1.778 × 0.847 ÷ 2 = 0.564` m, within 0.003. The view stays open throughout, and after E the camera's yaw and pitch are those of Home. Repeat the slide with the arrow keys and by touch, where the drag is reversed. Then call `walk.chase.rotate(17, 0)` from code: the view must release, as the present tests expect.
4. **Milestone 1, edge cases.** (a) At L hold W, press E while walking, and keep W held for 2 s. The view opens and stays open. Release W and press it again. The view leaves and the student walks in the same update. (b) At P use `block(0.60)`: `d` is 0.50 m and the field is 58.1°, within 0.2°, so `s` is unchanged. With `block(0.30)` there is no offer. (c) At L open the view five times and interrupt the way in with `vanish`, `push(0.12)`, M, a knock-down from player-activity-state and E. All but M ease home in at most 0.225 s, and no update moves the lens more than 0.60 m. The steps there are 0.44 m by the formulas. With M the normal camera is back when the map closes. (d) Use `fault('nan')`: the same frame shows the normal camera. (e) With reduced motion the view changes in one update each way. (f) At T the lens is above the exhibit and tips down 0.391 rad, at (−286.519, 9.618, −605.110) within 0.003 m. (g) Stand at (335.702, 8.340, −260.966), yaw −2.507, for Nuri's stew pot and at (−288.139, 8.168, −607.743), yaw −2.993, for Optometry's refractor, both at pitch 0.18. First record whether the build before this milestone offers them; the trace says it does not. After it, both are offered and E repeats the demonstration. Do the same for the other seven named in problem 6. (h) Click during a reading: no punch.
5. **Milestone 1, comparison with footage.** Save dated clips of a player reading a note, sign or poster in GTA V, Red Dead Redemption 2 or a similar game, and one of reading a page in the hands. State the source and frame rate. Count frames from the press to the settled view, and from leaving to the normal camera. If a time differs by more than 40%, change the chosen value and record why, but keep the way in under 0.40 s and the way out under 0.25 s, because bus-stop-signs depends on them. If no usable clip exists, say so.

### Milestone 2

6. **Milestone 2, normal view.** Open P, L, N and T and save the full picture before and after the sharp print. In `readTest.state()` the print is `sharp` by the time the blend is 1. There is at least one print pixel for each drawn pixel. Read the smallest line on each. On L it can be read at the opening size or after zooming, and its letters are at least 18 px tall per 1080 px of picture at the closest zoom.
7. **Milestone 2, same print.** For the 22 displays with a printed face, and for each lettered face in the frame of the other 12, use `compare(id)`. Shrink the sharp print to the ordinary face's size. The mean difference is at most 6 of 255 per channel and no block of 16 × 16 px differs by more than 16 on average (chosen). A person finds the same words, layout and colours side by side. Change one word in a test print and confirm that the person or the block test finds it.
8. **Milestone 2, wide view.** From a fixed camera at (−26.450, 13.130, −611.740), 4.85 m straight in front of the notice at L, record the swap by itself. At 1600 × 900, 99% of pixels differ by at most 12 of 255 in every channel and the mean difference is at most 2 (both chosen). Nothing outside the notice changes. No edge flickers between the print and the wall when that camera moves 0.10 m sideways.
9. **Milestone 2, edge cases.** Use `fault('late')`: the ordinary face shows, then the print fades in over 0.15 s with no change of position. Close at 1 s, before it arrives. It is dropped and nothing appears on the wall. Use `fault('fail')`: the reading works to the end. Open 12 displays one after another. At most 6 prints and 64 MiB are held, and 10 s after the last one closes the picture memory is back to its starting value.

### Milestone 3

10. **Milestone 3, normal view.** At B record what `target()` gives and calculate for yourself which sheet the crosshair's ray hits. They agree. In the present model it is the MATH CIRCLE poster, 0.21 m right of the board's centre and 0.25 m below it. Press E. The view opens on that sheet. Then use `open` with the PRINT SWAP poster, whose centre is 0.150 m from the board's centre toward its left end and 0.325 m above it. The sheet hangs 0.013 m in front of the cork, so the lens is at (−287.233, 5.103, −181.350) within 0.01 m. Slide to a handbill and read it. Pins and curled corners stay in front of the print. Roll back the wheel until all 16 sheets are in view.
11. **Milestone 3, wide view.** Record a 20 s reading at B from 6 m in front of the board. Before opening it, step the game until `walk.crowd.selected` holds at least six residents within 12 m, trying start times of 12:00, 13:00 and 14:00. If none gives six, use the largest number and write it down. The student faces the board, nobody freezes, and no resident's face fills the player's view.
12. **Milestone 3, edge cases.** (a) Point the crosshair at a cashier, a seat, a door and a person who each stand within 1 m of a display. The crosshair must be within 0.484 m of that thing's action point, or 0.317 m for a seat. E does what it did before this milestone in all four. Point at the display and E reads it. (b) From (420.123, 10.163, −233.920) in Tandoori Zaika with yaw 1.385 and pitch −0.30 look up at the menu at (416.923, 12.897, −234.520), 3.26 m away. It opens. From 1.10 m away, at (417.908, 10.163, −235.010), the camera cannot look up far enough and there is no offer. A closed shutter or a window that does not belong to it removes the offer. (c) Approach a poster from behind and at a dot product of 0.79 and 0.81: only the last is offered. (d) Start from the pose of `tools/things/room-plates/game.mjs`, move until `target()` names a room plate, and press E. `d` is 0.35 m and the field 26.7°. The room number matches the plate in the corridor. (e) Read one menu at T&T Supermarket or Popeyes on a phone in both directions of the screen.

### Milestone 4

13. **Milestone 4, normal view.** At M take a copy with E, step back and press E at 0. The page is framed at 0.438 s and the tilt is complete at 0.45 s. Press E at 1.0 s. The sheet turns over and is flat at 1.756 s. Press E at 1.5 s: nothing happens. Press E at 2.0 s. The camera is home at 2.45 s with no step larger than 0.40 m in one update. The paper is still in the hand. Return it to the pile.
14. **Milestone 4, wide view.** Record check 13 from the front. Both hands meet the sheet within 10 mm at its lower corners through the lift, the turn and the lowering. The sheet does not pass through the chest, the pack or the chin, and no finger covers text in the player's view. Repeat with a field guide, standing and seated.
15. **Milestone 4, edge cases.** (a) Stand at (27.975, 3.965, −275.368) in the Davis Centre library, yaw −2.034 and pitch 0.18, take the field guide at (28.775, 3.965, −274.968) and read all three spreads with E, then with left clicks once held-item-use exists. Each press turns one leaf. (b) Walk during a page turn: the view eases home and the student walks at once. (c) Loan and return the course book and finish a study session with Jin, as `tests/learning-play.mjs` does. (d) Try to take a paper with food in hand. It is refused and nothing is lost. (e) At 1600 × 900 and at the largest picture the page canvas has at least as many pixels as the page covers. (f) Read the pages at twice the opening size.

### Milestone 5

16. **Milestone 5, coverage.** Run `audit()` and the Node census over all interiors, exteriors and the site. The census starts from 346 interiors and 16,681 faces, with the 132 train faces counted apart, or the current numbers if the map has changed. Every face has a kind or a written reason. Every display of all kinds opens from at least one place where the student can stand, has non-empty `text`, and has a print whose smallest text reaches 18 px per 1080 at the closest zoom. List the ones that fail. With seed 451 choose 60 displays, 20 of them in Kitchener or outdoors if that many exist, and open and close each one in the running game.
17. **Milestone 5, normal and wide views.** Record from the player's camera and from a fixed one: a floor map, a bus timetable case, a book or exhibit lying flat on a table (lens tipped 1.20 rad), an outdoor notice at 23:00 with and without the phone torch, and a display inside a moving ION train if that item gives one. In the train the display stays still in the player's view within 1 px.
18. **Milestone 5, edge cases.** Close a door during a reading so that both paths are blocked. The camera never passes through it. Teleport the student, replace the room, and restart the item during a reading. The camera, body, movement and HUD are normal afterwards and `list()` has no duplicates. Raise the revision of a live display ten times while it is open: the view does not move.
19. **Milestone 5, cost.** On Ralph, in the Student Life Centre at B and in Nuri Village at N, compare 20 s with the item idle against the same without it: at most 0.10 ms a frame more at the 95th percentile. Then open and close a display 30 times. An open display adds at most 6 draw calls and 64 triangles, its script costs at most 0.15 ms a frame, and no single frame of the way in is more than 8 ms longer than the median frame before it (all chosen). The whole frame stays inside the ceilings of [performance-budget](performance-budget.md). All print files together are at most 60 MB on disk, no file is above 400 KB, and none is loaded before its display is offered.

**For every milestone** save the recordings, the trace and the numbers beside the checks. Look at each picture. Check that the console has no new errors.

## Out of scope

- New contents for posters, plaques, menus and maps beyond the three papers and today's faces. Their own items own them.
- Photographs of real posters, menus or plaques.
- Navigating with maps, ordering from a menu, tearing down or drawing on posters, and stealing books.
- Borrowing, fines and shelves, which belong to library-services and library-fittings-kit.
- A plain-text page, larger UI text and remapped keys, which belong to control-and-comfort-options and colour-and-contrast-options.
- Phones, laptops, bank machines and kiosks, whose own items own those screens.
- A permanent first-person view, zooming from a distance and photographing displays.
- Residents gathering at a notice board or reading a newspaper.
