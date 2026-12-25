# Camera at and under the water surface

## Summary

While the player swims, the lens floats 0.60 m above the water and looks along it. When the player's mouth goes under, the lens follows in one quick, fixed movement and a clean waterline sweeps up the picture. Under water, each kind of water has its own murk, light and sound: the PAC pool is clear, blue and full of moving light, and Silver Lake is brown and closes in after about 6 m. The lens is always clearly above or clearly below, so waves, body bob and collision can never make the view flicker. This item owns the lens height near water, the underwater picture and a simple muffling filter. It builds on `surface-swimming`, `camera-collision-indoors` and `water-bodies-system`, and it also serves `diving-and-breath`.

## References

This item is judged by feel. The computer used for writing cannot play video, so no footage was timed or counted. The videos below are named for whoever confirms the timings. Values marked "chosen" come from reasoning and need a look in the running game.

**Games**

- [Fortnite Chapter 2 Season 1 gameplay, 17 October 2019](https://www.youtube.com/watch?v=QavTvIDgvts), found by title and not watched. It includes swimming between islands. Compare the height of the lens over the water and how much of the swimmer shows.
- [How To Swim And Dive In GTA 5](https://www.youtube.com/watch?v=Ip8_2iiDOqQ), undated in the search result and not watched. Count the frames in which the waterline is on screen during a dive and compare them with the 0.10 s here.
- [Water flicker report for GTA IV, 16 September 2025](https://github.com/ThirteenAG/GTAIV.EFLC.FusionFix/issues/954). A player reports water that flickers when the camera tilts past level while swimming. A maintainer replies that the original game does it whether or not one swims. Take the warning: a low lens looking slightly up is the case to test.
- [Crest water system, underwater page](https://crest.readthedocs.io/en/stable/user/underwater.html), read 24 December 2026. The effect is a full-screen pass between transparent objects and post-processing. It is off when the view is above water, the surface is drawn from both sides, and a thin meniscus line helps the transition. Take this order of drawing and the line.

**Water and light**

- [Worrall, A comparative analysis of 4 shallow urban impoundments, University of Waterloo, 2010](https://www.uwspace.uwaterloo.ca/bitstreams/02eaec76-28e7-4f07-aa16-4545f576d641/download). Water was sampled weekly in the summers of 2007 and 2008. Table 4 gives log10 means. At the outlets, inorganic solids were 10^1.23 = 17.0 mg/L in Silver Lake, 10^1.25 = 17.8 in Clair Lake, 10^0.85 = 7.1 in Columbia Lake and 10^0.28 = 1.9 in the reservoir. Take the order: Silver and Clair are much siltier than Columbia. The thesis gives no visibility distance.
- [Silver Lake and Laurel Creek Rehabilitation, Environmental Assessment Addendum, 4 June 2018](https://www.waterloo.ca/media/zoencsjd/environmental-assessment.pdf). It treats suspended solids and dredging as main issues for the lake. Take the silty look.
- [Ontario Regulation 565, Public Pools](https://www.ontario.ca/laws/regulation/900565), read through a search summary because the page refused to open. A black disc 150 mm across on the bottom at the deepest point must be clearly visible from the deck 9 m away. Take this as the test of pool clarity.
- [Pope and Fry, Absorption spectrum of pure water, 1997](https://opg.optica.org/ao/viewmedia.cfm?uri=ao-36-33-8710&html=true), read through a search summary. Absorption is 0.0105 per metre at 450 nm and 0.0565 at 550 nm.
- [Caustics study, 2026](https://phenomenastudies.com/studies/14-caustics/). Red light at 650 nm is absorbed at about 0.34 per metre. A bed nearer than the focus of the ripples shows soft blur, a bed at the focus shows one sharp net, and a deeper bed shows folded nets. The ripples studied are 0.25 to 0.9 m long. Take the net and its size.
- [Snell's window, revision of 17 May 2026](https://en.wikipedia.org/wiki/Snell%27s_window). From below, everything above water fits in a cone about 96° wide. Outside it the surface reflects the water or looks dark, and ripples break up the image.
- [Underwater photography](https://en.wikipedia.org/wiki/Underwater_photography), read 24 December 2026. Pictures half above and half below water need a large dome in front of the lens. Take the idea of a waterline that crosses a window in front of the lens.

**Sound**

- [University of Southern Denmark, 24 May 2022](https://www.sciencedaily.com/releases/2022/05/220524100521.htm). Seven people heard best under water at 500 Hz, and their sense of direction was wrong by up to 90°. Take a filter that keeps sound around 500 Hz.

**In the project**

- `src/camera.ts` keeps the lens at least 0.86 m above `silverLevel`, and only Silver Lake exists for it. `src/park-water.ts` draws the lake with a one-sided material, so it cannot be seen from below. `src/lens.ts` and `src/things/exposure-and-tonemapping/` draw the picture. `src/things/audio-mix-and-priorities/` already has an Underwater row.

## Player experience

**A good version.** The player wades in from the Silver Lake beach. As they begin to swim, the lens sinks smoothly until the water spreads away in front of it and the far shore sits high in the picture. They turn, look up at the trees and look down at their own back. Nothing jumps.

They dive. A thin bright line wipes up the screen in about six frames and the world is brown. Specks of silt drift past. Their hands are clear, their feet are dim and the bed appears only when they are nearly on it. The traffic and voices from the path shrink to a dull hum. They come up, the line wipes down and the sound opens.

In the PAC pool the same dive is a different place. The lane lines run away to the far wall, a net of light slides over the tiles, and voices from the deck come through dull with a faint slap from the end wall.

**A bad version.** The lens hangs at the height of the surface and the picture flashes blue and grey with each stroke. The whole screen changes colour in one frame. A gap shows the lake bed with no water. Every lake looks like the pool. The sound switches with a click, or stays bright under water.

**What the player does.** There is no new control. The mouse looks as it does on land. The dive and surfacing actions belong to the swimming items.

| Action | What this item does |
|---|---|
| Start to swim | The lens moves to its swimming height over 0.35 s |
| Look up or down while swimming | The view turns by the full amount; the lens never drops below its floor |
| Jump-dive while swimming | The lens stays above; the sound is muffled while the ear is under |
| Dive | The lens crosses once, after the mouth goes under |
| Surface | The lens crosses once, after the mouth reaches air |
| Leave the water | The lens returns to its height on land over 0.35 s |

## Behaviour and numbers

### Terms

- S is the height of the water surface at the lens, from `waterAt`. Drawn waves are not part of S.
- p is the view pitch in radians. Positive looks down.
- The **port** is an imaginary window in front of the lens. It is 0.20 m high, so its distance is e = 0.10 / tan(half the vertical lens angle): 0.192 m at 55°, 0.188 m at 56° and 0.148 m at 68°. The player's lens in `Chase.tick` is 55° outside and 68° indoors, plus 4° when running and up to 7° when the arm is short. The harness's fixed cameras use 56°. e is worked out from the camera that is being drawn. The size is chosen: the real near plane is only 0.055 m high, and at 2 m/s a line would cross it in under two frames.
- q is the height of the port's centre above S: q = lens height − S − e · sin p.

### The lens above water

- **Arm.** At most 3.7 m outside and 3.35 m indoors, as `surface-swimming` sets it.
- **Height.** Lens height = S + max(0.60, 0.35 + arm × sin p). The 0.35 m is the aim point of `surface-swimming`. Today's rule is the larger of 0.86 m and 0.64 + arm × sin p, so the lens is lower at every pitch: by 0.29 m when looking down and by 0.26 m on the floor. The 0.60 m floor is chosen because it is just above the water and still 0.25 m above a treading swimmer's aim point.
- **At the limits.** With a 3.7 m arm, pitch 1.22 gives 0.35 + 3.7 × 0.939 = 3.82 m. Pitch 0.20 gives 1.085 m. The floor takes over at asin(0.25 / 3.7) = 0.068 rad and holds to −0.38.
- **Direction.** The view always points along p, including when the height rests on the floor. Today the lens looks at a fixed point, so a swimmer cannot look up. At pitch −0.38 the aim point is 3.7 × cos 0.38 = 3.44 m away across the water and 0.25 m below the lens, so it is 21.8° + 4.2° = 25.9° below the centre of the view. The half-angle is 27.5° at the game's 55° lens. The top of the head stays in the picture; the chin may be cut.
- **Silver Lake's stone edge.** Let c = `coveClearance`. Below 4 m the present code also holds the lens 2.25 m above the feet, which for a floating swimmer is S + 0.96 m, and it holds pitch at 0 or more. That lift stays, with two changes. The feet height is the calm one, `lerp(beach + 0.095, S − 1.29, swimDepth)`, so bob and jump-dives no longer move the lens there. From c = 6 m to 4 m a smoothstep raises the floor from 0.60 to 0.96 m and the lowest pitch from −0.38 to 0. At c = 5 m they are 0.78 m and −0.19. No step then appears at 4 m.
- **Raised banks.** The arm shortens as `surface-swimming` says, but where a bank stands more than 0.60 m above the water, because the lens is now lower.
- **Waves and body.** The lens follows S and the player's horizontal position only. Bob, strokes and jump-dives do not move it up or down.
- **Entering and leaving.** The height blends over 0.35 s with a smoothstep from its present value (chosen, about one step on land). A new change starts from the height it has reached.

### The lens under water

- The arm is 3.2 m in pools and ordinary lakes, and 2.0 m in Silver Lake, Clair Lake, ponds, creeks and rivers. In the siltier water a longer arm would hide the player.
- The orbit is around the chest at pitch −1.2 to 1.2, as `diving-and-breath` sets it. Lens height = chest height + arm × sin p.
- The lens stays at least 0.25 m below S and 0.20 m above the bed. `diving-and-breath` asks for 0.20 m below S. This item uses 0.25 m, because the port can reach √(0.192² + 0.10²) = 0.217 m from the lens when the view tilts.
- **Walls and banks.** `surface-swimming` gives pool sides barrier lines with `camera` false, so `sweepView` cannot see them. Under water this item also steps along the arm every 0.10 m with `waterAt` and stops 0.25 m before the first point that is outside the body or below its bed.
- If both limits cannot be met, the limit to S wins. Dives end below 1.10 m of depth, where 1.10 − 0.45 = 0.65 m is still free.

### Above or below: one decision

One value, `side`, is `above` or `under`. The player's mouth decides it, through the `body` hook under Interfaces. Until `diving-and-breath` supplies that hook, `side` is always `above` in play. The lens height never decides it.

A change of side runs in three parts on the height q. In each part the start and end speeds match, so there is no jerk.

| Part | From and to | Time |
|---|---|---|
| Approach | from rest to the near edge of the band | the smaller of 1.5 s/m × D and D / 8 m/s held between 0.15 and 0.45 s |
| Band | q from +b to −b, or back, with b = 0.10 × cos p | 2b / 2 m/s |
| Depart | from the far edge to the new resting place | the smaller of 1.5 s/m × distance and 0.30 s |

D is the height between the start and the band. The approach and depart curves are cubic, with zero speed at rest and 2 m/s at the band. The factor 1.5 keeps a cubic from overshooting, because its end speed must stay under three times its mean speed.

- **Level view from the floor.** D = 0.50 m, so the approach is 0.15 s, the band 0.10 s and the depart at most 0.30 s: 0.55 s in all. The line is on screen for six frames at 60 frames/s and moves 150 px per frame at 900 px high.
- **Steep view.** From 3.82 m the approach takes 0.45 s. At pitch 1.2, b is 0.036 m and the band takes 0.036 s.
- **From just under the surface, level.** D is 0.25 − 0.10 = 0.15 m, so the approach is 0.15 s.
- **Upward view.** At pitch −1.2 a lens 0.25 m under has q = −0.25 + 0.175 = −0.075 m and the port's top at −0.039 m. The port is still under water.
- **With a real dive.** The mouth goes under 0.25 s after the press. The line is centred at 0.25 + 0.15 + 0.05 = 0.45 s.

The 2 m/s and all the times are chosen: fast enough to feel like a dip, slow enough to see a line.

**Reversal.** During the approach a new request turns the lens back, with no crossing. In the band and the depart the lens finishes. The next crossing starts only when the lens has settled and at least 0.50 s after the last crossing was centred. A request that changes back before then is dropped.

**The guard.** At rest, the lens is at least 0.60 m above S in the open, at least 0.30 m above S under a low roof, or at least 0.25 m below S. If collision returns a height nearer than that, the arm shortens in steps of 0.05 m until the height is allowed. The pivot is itself on the right side, so this ends. If the arm reaches 0.30 m and still fails, the lens goes to the pivot's side of S at the smallest allowed distance, and the player's body fades as `camera-collision-indoors` defines.

### The waterline

- Each pixel looks through one point of the port. For a pixel at height v on the screen, from −1 at the bottom to 1 at the top, the point is at q + 0.10 × v × cos p above S. Below 0 the pixel is **wet**, otherwise it is **dry**. The line sits at v = −q / (0.10 cos p).
- The line has a gentle ripple of two sine waves with a total height of at most 0.004 m on the port. That is 0.004 / 0.10 × 450 = 18 px at 900 px high. The waves are 0.45 and 0.17 screen widths long and move at 0.6 and 1.1 screen widths per second (chosen).
- The meniscus is 6 px tall at 900 px and scales with height. Its upper half brightens the picture by 25 percent and its lower half darkens it by 35 percent (chosen from the bright and dark edges of a water film).
- Water surfaces do not draw nearer than the port. Without this, a lens just above S would see the surface through wet pixels.
- When all pixels are dry the pass does not run. When all are wet, no line is drawn. Neither changes the picture, because the line has already left it.

### Murk

For each wet pixel, with r the distance in metres from the port to what is seen, T = e^(−k·r) for each colour. The result is scene × T + body colour × light × (1 − T).

| Water | k per metre, red, green, blue | Body colour, linear | T at arm length |
|---|---|---|---|
| Pool | 0.28, 0.08, 0.06 | 0.20, 0.52, 0.58 | 0.41, 0.77, 0.83 at 3.2 m |
| Lake: Columbia, Laurel, reservoir | 0.42, 0.38, 0.50 | 0.10, 0.15, 0.08 | 0.26, 0.30, 0.20 at 3.2 m |
| Silty lake: Silver, Clair | 0.55, 0.65, 0.95 | 0.16, 0.12, 0.055 | 0.33, 0.27, 0.15 at 2.0 m |
| Pond, creek, river | 0.70, 0.80, 1.10 | 0.13, 0.12, 0.06 | 0.25, 0.20, 0.11 at 2.0 m |

- The pool values start from pure water at 0.34, 0.057 and 0.011 per metre. Red is lowered because a screen's red covers a wider band, and green and blue are raised for a little haze (chosen). At 9 m green is e^(−0.72) = 0.49, so the regulation's black disc is plain.
- The lake values are chosen in the order of the measured solids. In Silver Lake contrast in green falls to 2 percent at ln 50 / 0.65 = 6.0 m. In Columbia Lake it is 10.3 m, and in the pool 48.9 m.
- At r = 0 nothing changes. At very large r the pixel is only body colour. r is held to 60 m.

**Light.** Light = surface light × e^(−0.5 × k green × lens depth). At the pool bed, 1.6 m, the second factor is 0.94. At Silver Lake's bed, 1.8 m, it is 0.56. Outside, surface light is the brightness of the sun and sky from `time-of-day-lighting` divided by its value on 6 October 2026 at 13:00 under a clear sky, held between 0.03 and 1. That brightness is the luminance of `skyRGB` plus the luminance of `sunRGB` × the upward part of `sun`, held at 0 or more, from its `current()` sample. Indoors it is 0.80 with the room's lamps on and 0.05 with them off. No service reports a room's lamps today, so they count as on until an owner supplies them through `claim('optics')`. The result keeps at least 0.02 linear light on the player's body at night, as `diving-and-breath` asks.

### Caustics

- One tileable net of light is read twice, at scales of 1.0 and 1.37, moving in different directions at 0.05 and 0.07 m/s. The smaller of the two readings is used. The cell is 0.35 m in pools and 0.60 m elsewhere, inside the studied range of 0.25 to 0.9 m. The combined pattern is scaled to a mean of 1, so caustics do not brighten the scene overall.
- The light on a wet surface is multiplied by 1 + C × (pattern − 1), where C = C0 × e^(−k green × depth) × facing × source. Facing is the upward part of the surface normal, held between 0 and 1. Depth is that of the lit point.

| Water | C0 | Source | C at the bed |
|---|---:|---|---:|
| Indoor pool | 0.35 | 1 with lamps on, 0 with them off | 0.35 × e^(−0.128) = 0.31 at 1.6 m |
| Outdoor pool | 0.60 | sun height × (1 − cloud) | depends on the hour |
| Lake | 0.30 | the same | 0.30 × e^(−1.52) = 0.066 at 4.0 m |
| Silty lake | 0.25 | the same | 0.25 × e^(−1.17) = 0.078 at 1.8 m |
| Pond, creek, river | 0.20 | the same | 0.20 × e^(−0.8) = 0.090 at 1.0 m |

Sun height is the upward part of the sun's direction, 0 to 1. At night, under full cloud, under ice and under a dock, the source is 0. All C0 values are chosen, with the pool clearly strongest.

### The surface from below

- The underside is opaque. Within 48.6° of straight up, which is asin(1 / 1.333), it shows the bent view of the sky or room. Outdoors this comes from the sky cube that `silverMirror` already receives, `motors.sky.renderTarget.texture`. No indoor probe exists, so this item draws one cube picture of a pool room, 128 px a side and 0.5 m above the middle of the water, once when the room is ready. Elsewhere on the underside, it shows the body colour × light. The edge is 4° wide. At 1.0 m deep the window has a radius of 1.0 × tan 48.6° = 1.13 m.
- Ripples tilt the normal by up to 6° in pools and 10° elsewhere (chosen), so the window's edge moves.
- Under a dock or hull the window shows the dark underside. Under closed ice it is a flat grey-white at 0.35 of surface light.

### Specks

Silty lakes, ponds, creeks and rivers show 160 specks within 2.5 m of the lens, 1 to 3 mm in radius, drifting at 0.02 m/s plus the water's flow. Ordinary lakes show 60. Pools show none. A speck that leaves the sphere returns on the far side, where murk hides it. They fade in over the outer 0.5 m and inside 0.3 m of the lens.

### Sound

The ear decides the sound, not the lens. This is the present rule of `audio-mix-and-priorities`. The ear is under when it is strictly below S.

The mixer always takes the ear as `player.y + 1.6`, which is right only for an upright body. In a dive the centre is 1.20 m deep and `player.y` is S − 1.55, so the mixer would place the ear at S + 0.05 and keep the sound dry. The provider given to `Mix.water` therefore returns S + (`player.y` + 1.6 − true ear height). The mixer's comparison then gives the right answer. It returns `undefined` when the player is not swimming or diving.

| Water | Low-pass, second order | Echo |
|---|---:|---|
| Pool | 900 Hz | one repeat after 31 ms at −12 dB |
| Lake | 600 Hz | none |
| Silty lake | 500 Hz | none |
| Pond, creek, river | 450 Hz | none |

- The echo is the PAC pool's length there and back: 2 × 22.86 / 1,482 m/s = 0.031 s. Other pools use their own longest side.
- The filter has a flat pass band: Q is −3.01 dB in Web Audio. At 4 kHz it lowers sound by 10 log(1 + (4000/900)^4) = 25.9 dB in the pool and 10 log(1 + 8^4) = 36.1 dB in Silver Lake. At 250 Hz the loss is below 0.3 dB in both.
- The dry and filtered paths blend over 0.08 s going under and 0.12 s coming up (chosen, short enough to join the splash and long enough to avoid a click). A change during a blend starts from its present value.
- The cutoffs are chosen. All stay near the 500 Hz where people hear best, and the pool is clearly brighter.
- The Underwater mix row lowers levels as today. This item adds only the filter. Interface sound is not filtered.
- In a jump-dive the ear starts 0.31 m above S and the body dips 0.46 m on a half sine of 0.47 s. The ear is under for about 0.25 s, or 0.22 to 0.28 s with the bob, so the sound dips while the lens stays above.

## States and edge cases

- **Resting states.** The lens is on land, above water, crossing down, under water or crossing up. Only the two crossing states may bring the port to the surface.
- **A dive cancelled early.** If the mouth never goes under, nothing happens. If it comes back during the approach, the lens turns back and no line appears.
- **Quick repeated dives.** The 0.50 s rule limits crossings. If the request changes every 0.1 s for 5 s, at most seven crossings happen, as check 6 works out.
- **Low frame rates.** Crossing times use game time. At 20 frames/s the band lasts two frames. A step longer than 0.1 s is split into steps of 1/60 s, and the final state is the same.
- **Moving water level.** Heights are measured from the present S, so a level moving at most 0.05 m/s carries the lens. The side does not change.
- **Lens over land.** S then comes from the player's body of water.
- **Two bodies that touch.** The player's body of water decides S, the murk and the sound. When it changes, colours and cutoffs blend over 0.5 s.
- **Low docks and decks.** With 0.45 m of air the lens rests 0.30 m above S. With less air no surface state exists, so the lens stays under.
- **Ice.** Closed ice counts as a roof. The lens crosses only in an open hole, at the player's position, with the arm shortened to 0.50 m during the crossing. If `falling-through-ice` supplies its own view, that view wins.
- **Drowning, rescue, death and waking.** The lens follows the mouth by the same rule. A fade to black may hide the crossing. After waking on land the state is reset with no crossing.
- **Load, restart, travel and teleport.** The lens starts at rest on the side the mouth is on, with no crossing and no sound blend. The same holds for `viewReset`.
- **Pause and menus.** The crossing, ripple, caustics and specks stop. The sound follows the pause rule of the mixer.
- **Conversations and other exclusive views.** A view that takes the camera sets its own height. The guard still keeps it out of the forbidden heights. On return the lens starts at rest.
- **Fixed cameras, photo mode and observers.** They may rest anywhere, including half in the water. They get the waterline and murk for their own position, without the crossing rule. A still camera gives a still line with its ripple.
- **Map flight and planar reflections.** Neither runs the pass. A flight that begins under water starts after an ordinary fade.
- **Car in water.** `vehicles-in-water` owns the car camera. The picture uses the same pass, and the guard applies.
- **Missing data.** If `waterAt` is `pending`, the last S is kept for up to 1 s. After that the lens rises to the land rule and `side` becomes `above`. An unknown kind of water uses the pond row. A height that is not a number is rejected and the last good pose is kept.
- **Pass failure.** If the extra target cannot be made, the scene is drawn with plain fog using the green k and the body colour, without a line. One warning is logged and the game continues.
- **Late results.** Every crossing has a number. A finished sweep or target from an older number is dropped.
- **Reduced motion.** When the interface offers that setting, the line's ripple is 0 and the caustics move at a quarter of their speed. The crossing keeps its times.

## Interfaces

Code lives in `src/things/waterline-camera/`, tools in `tools/things/waterline-camera/` and the caustic texture in `public/assets/things/waterline-camera/`.

### Provided

`ctx.get('waterline-camera')` returns:

- `read()`: `side`, state, crossing number, S, q, lens depth, body ID, kind of water, wet share of the picture and ear state.
- `on(listener)`: `crossingStarted`, `lineCentred`, `crossingEnded`, `earUnder`, `earOut`. Each has a time and a crossing number. Listeners run after the frame's pose is final. One that throws is logged and removed. The call returns a function that removes the listener.
- `optics(kind)`: k, body colour, arm, caustic and sound values from the tables above. The names are `pool`, `lake`, `silty` and `pond`; any other name throws a `RangeError`.
- `body(owner, provider)`: one owner at a time. The provider returns the player's mouth state, chest height and true ear height, or `undefined` when it has nothing to say. `diving-and-breath` uses it.
- `surface(bodyId, mesh)`: registers a drawn water surface. It gives the material a visible underside and the rule about the port. It returns a function that removes it.
- `claim(part, owner, provider)` for `sound`, `optics` or `underside`. One owner at a time; a second claim or an unknown part throws. Releasing it restores the values here. For `sound`, the claim returns `ready`, a promise that resolves when the filter has faded and both sound holders are free, within 0.12 s.

### Used

| Item | What is used | State today |
|---|---|---|
| `water-bodies-system` | `waterAt`, body kind, `levelChanged`, `bodyReady` | spec only; required |
| `surface-swimming` | swimming state, arm, aim point, jump-dive, pool bodies | spec only; required |
| `camera-collision-indoors` | `sweepView`, resolved eye, `viewReset` | spec only; required |
| `time-of-day-lighting` | `current()`: `sun`, `skyRGB`, `sunRGB`, `cloud` | built; required |
| `audio-mix-and-priorities` | `Mix.water`, `Mix.insert` | built; required from milestone 4 |
| `diving-and-breath` | it calls `body` | spec only; not required |
| `third-person-camera` | `submitFrame` for the preferred pose | spec only; not required |

**Start condition.** The feature host has no optional services. `ctx.get` throws for a name that is not in `requires`, and a missing required name or an error in `setup` stops every feature. So this item cannot be registered until the first three items have code, and it needs no fallback for their absence. `diving-and-breath` adds `waterline-camera` to its own `requires` and calls `body`. If `third-person-camera` has code when this item is built, add it to `requires` and send the pose through it. If not, `Chase.tick` is changed directly, and `third-person-camera` moves that change later.

**Reaching the camera and the picture.** The feature context holds neither `Chase` nor `Lens`. `src/main.ts` gives the exposure feature its lens through a `WeakMap` keyed by `city`, named `hosts`. This item exports the same kind of map, holding `chase`, `lens` and the renderer. In `setup` it places one hook on each and removes them on cleanup. `Chase.tick` normally runs before `host.update`, so the crossing advances inside the camera hook and not in the feature's own `update`, which would be one frame late.

### Who decides

- `diving-and-breath` and `surface-swimming` decide where the body is and whether the mouth is under.
- This item decides the preferred lens height, the side and the time of crossing. It replaces the 0.86 m rule of `surface-swimming` and the 0.20 m, 0.10 m and 0.20 s lens rules of `diving-and-breath`.
- `camera-collision-indoors` then makes the pose safe. The guard runs last and may only shorten the arm.
- `water-bodies-system` and `water-surface-weather` decide the look from above. This item decides the look from below and inside.
- `fog-and-mist` skips its pools below a surface. For wet pixels this item's murk is the only fog.
- The ear decides sound even when the lens is on the other side.

### Changes to present code

| File | Change |
|---|---|
| `src/camera.ts` | the swim block, the `shore < 4` floor and the swim aim point use the new height and direction; other `Chase` code is untouched |
| `src/main.ts` | fills the new host map beside `exposureHosts.set`, and adds the `waterlineLab` getter to the QA `walk` object |
| `src/lens.ts` | a new optional `medium` step after `scenePass`. It takes the colour and depth textures and the camera given to `draw`, and returns the texture that the grade reads. The ordinary target is 8-bit sRGB, so the step decodes it, works in linear light and encodes again |
| `src/things/exposure-and-tonemapping/binding.ts`, `gpu.ts`, `shaders.ts` | the same `medium` step runs between `lens.scenePass` and `gpu.process`, in linear HDR. Its result is a new argument that the meter, bloom, display and glare all read. Do not pass it as `input.texture`: that field is for tests and turns contact shading off for the whole picture |
| `src/park-water.ts` | `silverMirror` draws both sides and registers its surface; its planar reflection still stops below `silverLevel` + 0.11 |
| `src/things/audio-mix-and-priorities/` | none. `Mix.sample` already uses the `Mix.water` provider in place of `submerged()` and `silverLevel` |

- **Pitch limits.** The limits stay above water: −0.38 to 1.23 in `Chase.rotate`, and −0.38 to 1.22 in `Chase.tick` and the arrow keys of `src/input.ts`. `diving-and-breath` widens them under water.
- **Contact shading.** The pass writes each pixel's dry share, 0 or 1, to its alpha channel. The display shader multiplies the depth-based contact shadow by it, because the shadow would draw dark halos on murk.
- **Sound holders.** `Mix.water` accepts one provider, and so does the `world` insert. This item takes both. When `underwater-and-swimming-audio` claims `sound`, this item releases both first. Releasing an insert cuts it out at once, so the filter fades to dry before the release. A second insert makes `Mix.insert` throw, and an error in `setup` would stop the game's features. This item therefore catches it, adds no filter and logs it once. The mixer builds the insert again when the audio context is replaced, so the factory keeps no nodes between calls. `hearing-stun-effects` also wants the insert, so the later of the two must join both filters in one factory.
- **Tests and tools.** `silver-stroke`, `park-lake`, `park-spillway`, `free-roam` and the exposure and mixer tests must pass. `silver-stroke` checks that the arm stays over 1.285 m near the wall and that the chest stays in sight. Check 1 of `surface-swimming` expects the lens at 0.86 m or more, which becomes 0.60 m. Check 1 of `diving-and-breath` expects at most 0.10 s near the surface, which still holds for a level view.

### Hooks for dependent items

No wishlist item lists this one as a dependency today. These will use it: `underwater-and-swimming-audio` claims `sound`; `public-swimming-pools` registers outdoor pools with their own longest side; `water-surface-weather` can claim `underside`; `falling-through-ice` and `vehicles-in-water` read `side`.

### Test control

`walk.waterlineLab` exists only in the QA build on a local address.

- **Milestone 1** delivers `lens(degrees)`, which holds the player's lens angle until `reset()`; `side('above' | 'under')`, which pretends the mouth has moved and puts the camera's pivot and the reported ear 1.20 m deep for `under`, without moving the body; `pitch(p)`, which sets the view pitch within −1.2 to 1.22; `trace()`, which returns every frame's S, q, height, side and state; `level(metres, speed)`; and `reset()`.
- **Milestone 2** adds `hold(q)`, which rests the port at a height; `kind(name)`; `phase(seconds)`, which freezes the ripple, caustics and specks; `light(value)`, which replaces the whole light factor, depth included; `card(distance)`, a plain unlit white card of value 1 facing the lens at that distance from the port; `disc(x, z)`, a black disc 150 mm wide on a white square 0.5 m wide, laid on the bed; `always(on)`, which runs the pass on dry pictures; and `linear(x, y)`, which reads a pixel before exposure.
- **Milestone 3** adds `show({caustics, specks})`.
- **Milestone 4** adds `tone(kind, hertz, {echo})`, which measures the filter's level in an `OfflineAudioContext` at 48 kHz, and `ear()`, which returns the ear's side and each change with its time.

Nothing made by the lab is saved. `reset()` and a reload remove all of it.

## Coverage

- **Waters.** Every body that `water-bodies-system` reports as ready and at least 1.45 m deep, and the PAC and WMRC pools. The kind comes from the body record. Clair Lake is only 1.2 m deep in the water spec, so nobody dives there and its row serves fixed cameras. Silver Lake and Clair Lake use the silty row by their body IDs, because their solids were measured at more than twice Columbia's. Columbia, Laurel and the reservoir use the lake row. Laurel Lake has no measurement in the source, so its row is inferred.
- **Shallower water.** A wading player keeps the land camera, with the guard. A fixed camera in shallow water still gets the picture.
- **Views.** The player camera, fixed and follow cameras, photo mode and any later view through `Lens.draw`.
- **Players and residents.** Only the local player's camera and ear matter. Residents who swim change nothing here.
- **Variants.** There are four rows of water and no random differences between bodies. Ripple, specks and caustics use the world seed, so the same moment gives the same picture.
- **Not covered.** Fountains, puddles and bathtubs keep the ordinary camera.

## Art direction

**The approved reference.** Set the pool beside the present PAC pool room in `src/aquatics.ts`, with its ropes, tiles and round ceiling lights. Set the lake beside the present Silver Lake seen from the beach. Colours seen from below must look like the same water seen from above.

**Pool.** Clear, pale blue and bright. Lane lines stay sharp for the whole length and turn bluer with distance. The net of light is soft and slow. The ceiling lamps show as wobbling discs inside the window overhead.

**Silver Lake.** Tea and silt, never green soup and never black at noon. The player is readable at 2.0 m, the bed at 1.8 m shows as a dim warm floor, and the surface overhead is a paler brown sheet. Near the surface a faint net of light touches the player's shoulders.

**Columbia Lake.** Green, and longer in view than Silver Lake.

**The waterline.** Thin, smooth and slightly bright on top. No drops, streaks, blur or lens dirt remain after a crossing (chosen, because they would hide play). There is no roll, shake or change of lens angle.

**Budgets, on Ralph at 1440 × 900.** The worst case is one player view under water in a silty lake.

| Part | Triangles | Draws | Memory |
|---|---:|---:|---:|
| Picture pass | 1 | 1 | 10.4 MB, one 16-bit float colour target: 1440 × 900 × 8 bytes |
| Specks, 160 × 2 | 320 | 1 | below 0.1 MB |
| Caustic net, 512 × 512, one channel, uncompressed R8 with mipmaps | 0 | 0 | 0.35 MB |
| Pool room cube, 128 × 128 × 6 × 8 bytes, indoors only | 0 | 0 after its one drawing | 0.8 MB |
| Total | 321 | 2 | 11.6 MB |

- R8 is used because block compression could leave visible squares in a slow, smooth net. At pixel ratio 2 the target is 41.5 MB. It is made when the player comes within 10 m of deep water and freed 10 s after they leave.
- The pass and specks may take 0.6 ms of GPU time and the camera logic 0.05 ms of CPU time per frame (chosen, small shares of a 16.7 ms frame). Nothing here has been measured. Before milestone 2, a builder records today's frame time, draws and memory at the Silver Lake pose of check 15, and compares with that. With a dry picture the pass takes no time.
- Nothing is drawn at reduced detail. The pass is skipped only when every pixel is dry, and check 9 proves that this cannot be seen. On phones the same pass and values are used.

## Milestones

```json
[
  {"title":"The lens rides just above the water and picks one side","goal":"Hold the swimming lens at least 0.60 m above any body's surface with free looking, keep Silver Lake's stone edge, and add the one-decision crossing, the guard and the lab control."},
  {"title":"A clean waterline and four kinds of murk","goal":"Draw the per-pixel waterline, the murk and the surface from below in both picture paths, so that a dip shows a moving line and the pool, ordinary lakes, silty lakes and ponds look different."},
  {"title":"Moving light and drifting silt","goal":"Add caustics that follow the sun, cloud, lamps and depth, light that changes with the hour, and specks in natural water, within the frame budget."},
  {"title":"Muffled sound for each kind of water","goal":"Filter the world sound when the ear goes under, with a separate tone for each kind of water and a pool echo, and hand the sound over to its later owner."}
]
```

## Acceptance checks

**Shared setup.** Run on Ralph in Chrome with Metal through the capture harness: 1440 × 900, pixel ratio 1, seed 713, `when` 2026-10-06T13:00:00-04:00, sky `Clear`, steps of 1/60 s. Fixed cameras use the harness's 56°. The player view does not, so call `lens(56)` first. Residents and traffic are frozen, and `waterLab.calm()` is on. Wait for the water body and room to report ready. Yaw 0 is north, π/2 is west, and positive pitch looks down. Unless stated, heights are within 0.02 m and times within 0.02 s.

- "Columbia" means treading at (−1030, −509.2), yaw π/2, with S = 2.57.
- "PAC" means treading in lane four at (−316.802, −309.031), yaw 2.850396, with S = 1.548. This is 6.0 m from the end wall behind the player, so a 3.2 m arm fits. The far wall is 16.9 m ahead.
- "Silver" means starting on the beach at (1075.7175, 397.1314), yaw 3.74279, and holding W until `coveClearance` is over 6 m, with S = −6.267.

**What must exist first.** Today only Silver Lake can be swum, and only at its surface. No `waterlineLab`, `waterLab` or `diveLab` exists.

| Place or tool | Delivered by |
|---|---|
| Columbia | `water-bodies-system` milestone 3 and `surface-swimming` milestone 1 |
| PAC | `surface-swimming` milestone 3 |
| Silver Lake under water | `water-bodies-system` milestone 2, which cuts the bed. Today the ground is drawn 0.26 m below the surface |
| `waterLab` | `water-bodies-system` milestone 1 |
| `diveLab` and real dives | `diving-and-breath` milestone 1; its `dock` comes with milestone 5 |

A check whose place is not ready is recorded as waiting, not as passed.

The author could not run the game. All expected numbers come from the rules, code and data.

1. **Milestone 1, player view.** At Columbia set pitch to 0.20, then 1.22, then −0.38, for 1 s each. The lens rests at 2.57 + 1.085 = 3.655 m, 2.57 + 3.825 = 6.395 m and 2.57 + 0.60 = 3.17 m. At −0.38 the view points 21.8° up and the top of the swimmer's head is still inside the bottom edge. Repeat the last pose with `lens(55)`, the game's own angle outside: the top of the head still shows.
2. **Milestone 1, wide view.** Put the observer at (−1030, −480), 6 m above the water, yaw 0.332, pitch 0.193. At Columbia, pitch 0.20, hold W and Shift from 0 s and press Space at 3.0 s. In `trace()` the lens stays at 3.655 m during the whole jump-dive while the body rises 0.86 m and dips 0.46 m. `side` stays `above`.
3. **Milestone 1, edge case, Silver Lake.** Hold W from the beach at pitch 0. The lens height has no step above 0.07 m between frames once the 0.35 s entry blend is over. The present lift falls 1.88 m between 3.7 and 1.3 m, at most 1.17 m per metre swum, and at 3.0 m/s that is 0.059 m per frame. Where `coveClearance` is 4 m the lens is at −6.267 + 0.96 = −5.307 m, at 5 m it is at −5.487 m, and beyond 6 m it is at −5.667 m. Swim out again with Shift and press Space at 3.5 m: the lens does not rise with the body. Swim back. The `silver-stroke`, `park-lake`, `park-spillway` and `free-roam` tests pass.
4. **Milestone 1, one crossing.** At Columbia, pitch 0, call `side('under')` at 0 s. The approach is 0.15 s from q = 0.60 to 0.10. `lineCentred` fires at 0.20 s and the band ends at 0.25 s. The lens rests 1.20 m under at 2.57 − 1.20 = 1.37 m by 0.55 s. Call `side('above')` at 2.0 s. From q = −1.20, D is 1.10 m and the approach is 0.15 s, so the line is centred at 2.20 s. The lens rests at 3.17 m at 2.55 s.
5. **Milestone 1, edge case, reversal.** Repeat with `above` called at 0.10 s: the lens turns back and no `lineCentred` fires. Repeat with `above` called at 0.18 s, inside the band: the lens settles at 0.55 s, starts up at 0.20 + 0.50 = 0.70 s and is centred again at 0.90 s.
6. **Milestone 1, edge case, no flicker.** Switch the request every 0.1 s for 5 s. Centres are at least 0.50 + 0.15 + 0.05 = 0.70 s apart, and the first is at 0.20 s at the earliest, so there are at most 1 + floor(4.8 / 0.70) = 7. Then reset and tread water for 60 s with pitch sweeping from −0.38 to 1.22 every 4 s, while `level` moves S by ±0.10 m at 0.05 m/s. `side` never changes, the lens is never lower than S + 0.60, and there are 0 crossings.
7. **Milestone 2, player view, the line.** At Columbia, pitch 0, call `hold(0)` and `phase(0)`. The line is at row 450 ± 18 across the whole picture, with one line and no gap. At `hold(0.05)` it is at v = −0.5, which is row 450 + 225 = 675 ± 18. At `hold(-0.05)` it is at row 225 ± 18. Then record the crossing of check 4: the line appears in 6 ± 1 frames, moves in one direction and never returns.
8. **Milestone 2, murk numbers.** At Columbia call `side('under')`. For each `kind`, with `light(1)` and `card(2.0)`, read the middle pixel with `linear`, tolerance 0.01. Pool: 0.571 + 0.20 × 0.429 = 0.657 red, 0.929 green, 0.953 blue. Silty lake: 0.333 + 0.16 × 0.667 = 0.440 red, 0.360 green, 0.196 blue. Lake: 0.489, 0.548, 0.418. Pond: 0.345, 0.298, 0.164. Red over blue is 0.69 in the pool and 2.24 in Silver Lake. Repeat the pool on the ordinary picture path, using the existing `exposureQA.legacy(true)`: the values agree within 0.01. With the lens half under at `hold(0)`, contact shading still shows on the dry half.
9. **Milestone 2, parity when dry.** At Columbia, pitch 0.20, freeze the scene. Take one picture with the pass skipped and one with `always(true)`. The largest difference in any pixel is 1 of 255. Repeat at `hold(0.12)` with pitch 0, just above the line.
10. **Milestone 2, wide view, the pool.** Call `side('under')` at the PAC and look along the pool at pitch 0. The far end wall is 16.9 + 3.2 = 20.1 m from the lens, where green T is e^(−1.61) = 0.20. The lane line leads to it and the wall can still be told from the water. Call `disc(x, z)` on the lane line and put a fixed camera under water 9 m from it. The disc is plain, with green T of 0.49.
11. **Milestone 2, edge case, from below.** At Columbia call `side('under')`, `phase(0)` and `pitch(-0.8)`. The lens is 1.20 + 3.2 × 0.717 = 3.50 m deep and looks 45.8° up. The window's edge is 41.4° above level, so it crosses 4.4° below the middle of the picture; read it beside the player's body. The surface is opaque, the mean edge is 48.6° ± 4° from straight up, and no hole shows the land or sky without water. Repeat at Silver Lake, where the bed limit holds the lens 1.60 m deep and today's surface cannot be seen from below. If `diveLab` exists, use its `dock` with a gap of 0.45 m and tread water under it: the lens rests 0.30 m above S and no line shows.
12. **Milestone 2, the real dive.** If `diving-and-breath` exists, tap Space at Columbia at pitch 0. The mouth is under at 0.25 s and the line is centred at 0.45 ± 0.03 s. There is one crossing down and one up. If it does not exist, record that this check waits for it.
13. **Milestone 3, player view, caustics.** Under water at the PAC, compare `show({caustics:true})` with `false` on a flat bed tile at 1.6 m. The light changes by the factor 1 + 0.31 × (pattern − 1), and its mean over 2 m × 2 m changes by at most 3 percent. In Silver Lake at 1.8 m the strength is 0.078 × sun height. The pool's net is plain at a glance and the lake's bed shows almost none.
14. **Milestone 3, wide view, hour and weather.** At Silver Lake, from a fixed camera 1.0 m under and 2.0 m behind the player, take stills in three case files: `when` 13:00 with sky `Clear`, 13:00 with `Overcast`, which sets cloud to 1, and 23:00 with `Clear`. Caustics appear only in the first. The factor for depth at 1.0 m is e^(−0.325) = 0.72. At night the player's body is still visible.
15. **Milestone 3, performance.** At Silver Lake under water, turning 360° in 10 s, the pass and specks add at most 0.6 ms of GPU time and 2 draws, and the camera logic at most 0.05 ms of CPU time. Above water with a dry picture the pass adds 0 draws. Memory grows by at most 11.6 MB, and the picture target is freed 10 s after leaving the water. The capture harness replaces `performance.now`, so do not time in it. Use an ordinary `?qa` page: draw 200 frames with the pass and 200 without, in turns of 20, read one pixel after each turn to make the GPU finish, and compare the medians. Count draws with `renderer.info`.
16. **Milestone 3, edge case, silt.** Hold the lens still under water for 30 s in Silver Lake, then move it 10 m. Exactly 160 specks exist, none pops in inside 2.0 m, and none is drawn above S. At the PAC there are 0.
17. **Milestone 4, sound numbers.** With the echo off, `tone('pool', 4000)` gives −25.9 ± 1 dB and `tone('silty', 4000)` gives −36.1 ± 1 dB. At 250 Hz both are within 0.5 dB of 0. With the echo on, the pool's repeat arrives after 31 ± 1 ms at −12 ± 1 dB.
18. **Milestone 4, player view.** At Silver, hold W and Shift and press Space for one jump-dive. In `ear()` the ear goes under once and comes out once, 0.22 to 0.28 s later, while `side` stays `above`. No click is heard. Then call `side('under')`: the ear reads under although `player.y + 1.6` is above S. Repeat at the PAC: the pool sounds clearly brighter. Interface sounds do not change.
19. **Milestone 4, wide view and edge case.** From a fixed camera under water while the player stands on the PAC deck, the picture is murky and the sound is dry. Claim `sound` with a test owner during a blend: `ready` resolves within 0.12 s, and the test owner can then take `Mix.water` and the `world` insert. Release all three: the values return. The case of an insert that is already held cannot be set from the lab, because the lab exists only after `setup`. Test it in Node: build the feature with a mixer whose `world` insert is taken. `setup` returns normally, the mix row still works and one warning is logged.

**To confirm in the running game.** The 0.60 m height, the crossing speed of 2 m/s, the 0.35 s blend, the size of the port, the strength of the meniscus, every k and body colour, every C0, the number of specks, the filter cutoffs, the echo and all budgets are chosen. The videos under References were not watched. The PAC depth of 1.6 m is inferred. If the line is too quick to notice, try 1 m/s, which gives 12 frames, before changing anything else.

## Out of scope

- Strokes, dives, breath, drowning and rescue: `surface-swimming` and `diving-and-breath`.
- Heartbeat, bubbles, splashes, voices and full pool reverberation: `underwater-and-swimming-audio`, `player-voice-efforts` and `water-spray-and-splash-effects`.
- Waves, rain rings and the look of water from above: `water-surface-weather` and `water-bodies-system`.
- Caustics seen from above through pool water: `public-swimming-pools`, which may use the net made here.
- Fish, plants and objects on the bed: `fish`, `wetland-vegetation` and `diving-and-breath`.
- Water drops on the lens, first-person swimming, diving masks and swimming goggles.
- The car camera in water: `vehicles-in-water`.

