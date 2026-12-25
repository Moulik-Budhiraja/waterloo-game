# Soft targeting and fighting several people at once

## Summary

In a fight the game keeps track of one person, called the focus, who is the person in front of the crosshair. Walking sideways circles the focus, a quick flick of the view moves the focus to the next opponent, and the camera places the crosshair on the focus while keeping the other opponents in the picture. Two or three opponents spread out around the player and take turns, and those behind the player's back strike twice as often as those in front, so the player has to keep turning. A punch always goes where the crosshair points. The feature replaces the fight camera shift in `src/main.ts` and `src/camera.ts`.

## References

This spec was written on a computer that cannot run the game or play video. The counts below come from still frames of published GIFs, whose stored frame delays give the frame rate. No count starts from a button press. The dates are upload dates.

- [Red Dead Redemption 2 online brawl](https://tenor.com/view/rdo-red-dead-redemption2-djangocow-red-dead-online-fight-gif-16285622), 11 February 2020, 78 frames at 10 fps. The player starts to get up at frame 40 (0:04.0) and stands at frame 44 (0:04.4), 0.4 s. An arm rises at frame 51 (0:05.1) and has swung through by frame 53 (0:05.3), 0.2 s. From frame 44 to 53 both people stay side by side in the middle half of the picture. Take a view in which neither body hides the other.
- [Sleeping Dogs fight against a group](https://tenor.com/view/sleeping-dogs-sleeping-dogs-game-sleeping-dogs-combat-sleeping-dogs-game-combat-gif-3241640143027845572), 25 September 2025, 50 frames in 1.66 s, about 30 fps. The knee lands near frame 2 (0:00.07) and the opponent is folded over at frame 5 (0:00.17), 0.10 s. Four opponents are visible at frame 0. The one on the right leaves the picture at about frame 32 (0:01.06), and three stay to frame 49. The others keep their distance while one is beaten. Take the waiting circle, and accept that the camera cannot always hold everybody.
- [Grand Theft Auto: San Andreas street fight](https://tenor.com/view/grand-theft-auto-fight-punch-gif-15276717), 12 October 2019, 72 frames at 10 fps. While the player faces one man, a second on the left extends a leg into him from frame 44 (0:04.4) to frame 46 (0:04.6). The camera does not turn to show him, and he is half outside the picture at frame 47. The player stands at frame 51 (0:05.1) and lies on the ground at frame 52 (0:05.2). Take the free hits from the side and a camera that never turns by itself to show an attacker.
- [GTA V punch at a run](https://tenor.com/view/gta-punch-gtapunch-gif-22776990), 20 August 2021, 39 frames at 10 fps, with a modified player model. The arm is drawn back at frame 30 (0:03.0), as the victim enters at the left edge. He bends, well inside the picture, at frame 33 (0:03.3), 0.3 s later. Take a view that brings the victim in before contact.
- [GTA Online free roam combat guide](https://www.gtaboom.com/free-roam-combat-guide/), 2 October 2014. It describes a melee lock and a stick that moves it between opponents, without timing. Take switching between opponents by direction.
- [UE5 Soft Targeting System](https://github.com/Yhzan95/UE5SoftTargetingSystem), undated, read 24 December 2026. It keeps its target between updates and forgives short losses of sight. Take both, but not its pull toward a target.
- [Ludus issue 3912](https://github.com/The-Ludus-Project/Ludus/issues/3912), 20 December 2026. Take its priorities in group framing, eased entry of a new person and care with people behind the camera.
- [Melee punching](melee-punching.md), [Third-person camera](third-person-camera.md), [Fight or flight](fight-or-flight-response.md) and [Gamepad controls](gamepad-controls.md). Their stroke times, reach, look gains, limit of three fighters and stick rules are used here unchanged. None of the four is built.
- The shipped code in `src/encounters.ts`, `src/connections.ts`, `src/crowd.ts`, `src/camera.ts`, `src/main.ts`, `src/things/damage-model/`, `src/things/player-controller/`, `src/things/feature-modules/` and the capture harness, read at commit f70c840 on 24 December 2026. It was read and not run.

No footage was found of a flick between targets with its input, so the flick values are chosen and must be judged in the running game.

## Player experience

I punch a man and he turns on me. The picture eases to one side so that I see him past my own shoulder, with the crosshair on his body. I hold D and walk around him. The view turns with my steps, so he stays under the crosshair. I let go and the view stops. If he walks around me while I stand still, I have to look for myself.

Two friends join. One walks around to my right and one to my left, and the camera draws back to show them. The man in front lifts his shoulder before he swings. I flick the mouse to the right and the view settles on the next man. I click, and my fist goes where the crosshair is.

Now the first man is behind me. I hear a sharp breath at my back and his blow lands. I back away until all three are in front, or I run.

I always know who I am about to hit, because it is the person at the crosshair. These are failures: the view slides while my hands are still, a click turns me toward someone at the edge of the picture, the camera jumps when a person joins, three people stand inside each other, or I am hit from behind without any sign.

There is no lock button, no marker over a head and no new prompt.

## Behaviour and numbers

Angles are in degrees here and in radians in code. A bearing is measured on the ground from the player's position. Yaw 0 looks north and turning right lowers yaw. All times are simulation seconds. A value marked chosen has no measured source.

### Words used below

- **Rival:** a resident in `encounters.active` with mode `fight`, not down, within 5.0 m on the ground and less than 0.72 m away in height. A rival stops being one beyond 6.0 m. The 5.0 m and 0.72 m are the limits in the gamepad spec. The 6.0 m is chosen.
- **Engaged:** the player is on foot, awake, not seated, not swimming and has at least one rival.
- **Aim yaw a:** the command yaw, which is `chase.yaw` today.
- **Angle e of a person:** the difference between the bearing to that person and a, from 0 to 180 degrees, with a sign for left or right.
- **Side distance q of a person at distance D:** D × sin |e|, valid only when |e| is below 90 degrees.
- **Under the crosshair:** |e| below 90 degrees and q at most 0.30 m. The 0.30 m is chosen.

### What the shipped game does now

- A click turns the player's body to the camera yaw, plus the angle of the click from the screen centre, and holds that yaw for the stroke. The contact window is 0.133 to 0.32 s after the press and the stroke ends at 0.48 s. The nearest person who can be touched is hit.
- A person who is hit fights only if their `resolve` is above 0.47 and they have taken fewer than `stamina` − 1 blows. Otherwise they run. A fight ends by itself 8 to 15 s after the last blow, at a distance above 20 m, or when the player is out. The person then walks home in mode `return` and is no longer a rival.
- Several rivals all walk straight at the player and swing on their own clocks. Nothing keeps them apart and nobody waits.
- Each blow costs the player 20 DP. The bound damage model has no pause between blows, except 1.0 s after the player gets up. The unbound model that tests make for themselves ignores a second blow within 0.64 s, so turns must be tested with the bound one.
- `Encounters.step` refuses every step to a point inside a building footprint (`phys.plan.at`). A resident who fights in a room turns and swings but cannot walk. This item does not change that.

### Choosing the focus

Only a rival can be the focus. While engaged, run these rules in order on every update. The host updates features after the crowd, the blows and the movement keys, so a result steers the movement of the next update and the picture of this one.

1. **Under the crosshair.** If a rival other than the focus has been under the crosshair for 0.10 s without a break, and the focus is not under the crosshair, that rival becomes the focus. With several, take the smallest q, then the smaller distance, then the lower ID. The 0.10 s is chosen.
2. **Keep.** Keep the present focus while |e| is at most 50 degrees, it is still a rival and there is a clear line to it.
3. **Drop.** Drop the focus after |e| has been above 50 degrees for 0.15 s, or after the line has been blocked for 0.50 s. Drop it in the same update if it falls, runs, returns home, leaves 6.0 m or stops being drawn. The 50 degrees is just above the 49.5 degree punching limit (cos⁻¹ 0.65). Both times are chosen.
4. **Acquire.** With no focus, take the visible rival within 30 degrees of a that has the lowest score |e| + 3 × D, with e in degrees and D in metres. Equal scores go to the lower ID. The 30 degrees and the factor 3 are chosen. A rival 10 degrees off at 1 m scores 13 and beats one straight ahead at 5 m, who scores 15.

A clear line uses the same `clearStrike` test as a punch, so walls, closed doors and glass all block it. That function is private in `Connections` today and must be made public.

The person the player has just hit becomes the focus in the update of the contact if that person is a rival. This beats rules 1 to 4.

### What a punch does

A punch keeps every rule of its owner. Its reach is 1.28 m, and the forward and `touches` tests still decide. Its yaw is the aim yaw at the press today, and at launch once melee-punching is built. This item changes only the order in which people who passed the reach, forward and sight tests are tried. The first one whom the hand touches is hit. Today `resolveStrike` tests touch before it sorts, so move the touch test after the sort. That alone changes nothing about who is hit.

1. People under the crosshair, smallest q first.
2. The focus, if |e| is at most 25 degrees.
3. Everyone else, nearest first, then lowest ID.

The 25 degrees is chosen as half of the 50 degree keep limit. A bystander can still be hit, because rules 1 and 3 include everyone, not only rivals.

Targeting never changes the yaw of a stroke, never moves the player, never extends the reach and never turns the view because of a click. If the only person in reach is outside the 49.5 degree limit, the punch misses. The step-in of up to 0.30 m after a hit on the same person stays with melee-punching.

### Facing and circling

While engaged, with or without a focus, and not holding run, the body faces the aim yaw. It must not depend on the focus, because a look beyond 50 degrees drops the focus before a long turn is finished.

- While moving, use the camera spec's rule for walking in every direction, with the turn fraction 1 − exp(−16h) for a step of h seconds. Today the body turns to its direction of travel at the same rate, and does not turn at all without movement input. Until the camera item supplies side and backward steps, rotate the forward stride into the direction of travel, as its spec says.
- While standing, start turning when the body is more than 20 degrees from a, use the same fraction, and stop within 2 degrees. A 90 degree turn takes ln(90/2)/16 = 0.238 s and a 180 degree turn takes ln(180/2)/16 = 0.281 s. The 20 and 2 degrees are chosen. The gait advances half a cycle for each 45 degrees turned, so the feet step.

The camera spec says that idle look alone never turns the feet. This rule wins only while engaged. A committed stroke, a hit reaction, a fall or a climb wins over both.

**Follow.** While engaged with a focus, not running, and with movement input above 0.075, add this turn to the yaw at the end of each update, so that the next movement uses it:

`turn rate = clamp(F × change in the bearing of the focus per second, −126, +126) degrees per second`

The change is measured between the positions at the end of the last two updates, so it counts the movement of both people. F = 1 while |e| is at most 15 degrees and then falls as 1 − S((|e| − 15)/35), where S(u) = u²(3 − 2u) on [0, 1]. F is 0.5 at 32.5 degrees and 0 at 50. Multiply F by 1 − clamp(look speed / 120, 0, 1), with the player's own look speed in degrees per second, so a deliberate look is never resisted. The 126 degrees per second is chosen to cover walking at 1.93 m/s around someone 0.88 m away (2.19 rad/s).

Follow keeps the angle to the focus as it is and never pulls it to zero. The turn is zero when the movement keys are up, when the player runs, on the update when the focus changes and when both people stand still.

A step-by-step calculation of this rule, with the shipped 0.30 s acceleration, 60 updates a second and a still focus, gives these results after holding D for 2.0 s. The angle off is taken after the movement and before the view is corrected. In the finished picture it is 0.

|Start distance|View turned|End distance|Largest angle off|
|---|---|---|---|
|0.95 m|203.0 degrees|1.052 m|1.90 degrees|
|1.35 m|147.4 degrees|1.417 m|1.35 degrees|
|2.0 m|101.1 degrees|2.042 m|0.92 degrees|
|5.0 m|40.8 degrees|5.015 m|0.37 degrees|

At 30 and 120 updates a second the 2.0 m case ends at 2.076 and 2.025 m. Without follow it would end 4.09 m away. When the key is released the view stops at once, but the player needs 0.20 s to stop and slides up to 1.93 × 0.20/2 = 0.19 m. At 2.0 m that leaves the focus up to atan(0.193/2.04) = 5.4 degrees off.

Running is the way out of a fight. It drops follow and the standing turn at once, but the focus stays until its own rules drop it.

### Flick

A flick is a fast look sideways that ends. It is recognised from the player's own look input only, never from follow or from a finishing turn.

|Device|What counts as a flick|Farthest finishing turn|
|---|---|---|
|Mouse and touch drag|at least 12 degrees one way within 0.12 s, then less than 60 degrees per second for 0.035 s|35 degrees|
|Right stick|from below 0.30 to at least 0.85 and back below 0.30 within 0.30 s|60 degrees|
|Left and right arrow keys|a press released within 0.20 s|60 degrees|

All of these are chosen. The mouse limit is 52.4 units of movement at the shipped 0.004 rad per unit, or an average of 100 degrees per second. A touch drag turns 1.42 times as far per pixel, so measure the angle and not the pixels. The game has no gamepad code today, so the stick row waits for gamepad-controls. Stick and arrow turns are limited to 149 and 124 degrees per second, so a short tap turns only 20 to 25 degrees and needs a longer finishing turn.

When the flick ends:

1. If a rival is under the crosshair, make that rival the focus. Do not turn further.
2. Otherwise look at visible rivals ahead in the direction of the flick, within the farthest finishing turn. Take the one with the smallest remaining angle, then the nearer, then the lower ID. Make that rival the focus and start the finishing turn.
3. If there is none, do nothing. Never turn back for a rival whom the flick has passed.

**Finishing turn.** It turns the view through the remaining angle r in T = 0.10 + r/350 seconds, with S as its shape. T is 0.20 s at 35 degrees and 0.271 s at 60. The end point follows the rival while the turn runs, but the total never exceeds the limit in the table. Both constants are chosen.

Look input in the same direction during the turn is subtracted from what remains. Look input in the opposite direction of 0.5 degrees or more, a new flick, a loss of the rival or the end of the fight stops the turn where it is. A click during the turn does not stop it. The stroke uses the yaw at the press today, and at launch once melee-punching is built. If the turn is not finished by then, the fist goes to the yaw the player sees at that moment.

The view turns toward a person only in a finishing turn. Outside a fight a flick is an ordinary look.

### How several rivals stand

At most three residents fight one target. Fight-or-flight owns that limit. Until it is built this item enforces it for positions and turns: rivals beyond the three nearest wait at 3.0 m and do not swing. The 3.0 m is chosen.

One rival alone behaves exactly as shipped: he approaches at 2.55 m/s and swings from inside 1.05 m. With two or three rivals:

- The **anchor** is the focus, or the nearest rival if there is no focus. He approaches as shipped.
- The second rival's place is 100 degrees around the player from the anchor, on the side where he already is. The third takes 100 degrees on the other side. The gaps around the circle are then 100, 100 and 160 degrees.
- Those two wait 1.35 m from the player. The 100 degrees and 1.35 m are chosen: 1.35 m is outside the 1.05 m counter distance and just outside the 1.28 m reach.
- They come in at 2.55 m/s to 1.60 m and then walk around the circle at 1.93 m/s to their place, the short way. If that way passes within 0.55 m of another rival, they take the other way.
- When a rival's turn to swing comes he steps in to 0.95 m, which takes 0.40/2.55 = 0.157 s. He then steps back to 1.35 m at 1.45 m/s, in 0.28 s.
- Two rivals are never closer than 0.60 m. The later arrival stops first.

Places are decided when a rival joins or leaves, or when somebody has been more than 40 degrees from their place for 0.80 s. They are not decided again when the player turns or changes focus. The places move with the player.

If a place is blocked by a wall, water, a road the shipped steering refuses or a drop of more than 0.23 m, try 20 and then 40 degrees to either side. If all five are blocked, wait at the nearest free point outside 1.35 m.

Inside a building the shipped step refuses all walking, so nobody takes a place there. Rivals stay where they stand and only the turns below apply.

### Taking turns, and free hits from behind

The sector of a rival is measured from the direction of the player's body: front up to 60 degrees, side up to and including 120 and back beyond 120.

The shipped counter lands from `f.counter` + 0.08 to `f.counter` + 0.27 s, and a lone rival repeats it about every 0.51 + 0.73 = 1.24 s. The shipped code moves the counter on only while the rival is inside 1.05 m. The ring must therefore move it on for a rival who waits at 1.35 m, by the same rule: when the time passes `f.counter` + 0.51, set it to the time + 0.73 and clear `swung`. A rival asks for a turn 0.30 s before the start of that window, which is at `f.counter` − 0.22 s. A turn is granted when the window would start:

- at least 0.55 s after the start of any other granted window, and
- for a front or side rival, also at least 1.10 s after the last granted window of a front or side rival.

Otherwise move `f.counter` later until both are true and ask again. If several ask in the same update, the one whose last window is oldest goes first, then the lower ID. The sector is read at the moment of granting. Both numbers are chosen: 1.10 s is shorter than 1.24 s, so a lone rival is never delayed, and 0.55 s is half of it.

Calculated windows when all counters start 0.80 s after the start of the fight:

|Rivals|Window starts, seconds|20 DP blows until 100 DP is gone|
|---|---|---|
|one in front|0.88, 2.13, 3.38, 4.63, 5.88|fifth, at 5.88|
|three in front or at the sides|0.88, 1.98, 3.08, 4.18, 5.28|fifth, at 5.28|
|one in front, one behind|0.88, 1.43, 2.13, 2.68, 3.38|fifth, at 3.38|
|three behind|0.88, 1.43, 1.98, 2.53, 3.08|fifth, at 3.08|

A blow from behind waits half as long, and no guard covers it. Damage stays 20 DP, as shipped. A punch that lands on a rival resets his counter, as shipped, and gives his turn back.

A granted turn is used up even if the rival cannot reach. The shipped tests for distance, facing, sight and `touches` still decide whether the blow lands.

### Warning of a blow

From the grant to the window, 0.30 s, the rival draws back the shoulder of the arm that `counterRight` names. That function reads the arm from the value of `f.counter`, so the arm is known only at the grant and the counter must not move after it. `reactionPose` gets the draw as an extra argument. The chest turns 12 degrees and the elbow goes 0.10 m back, with the shape S over 0.18 s, then holds. The shipped arm movement follows. A rival in the side or back sector also breathes in sharply at the grant. The sound comes from his chest, lasts 0.18 s and is a noise band at 900 Hz with a width of 750 Hz, a 0.02 s attack and a level of −18 dB. All of this is chosen. The caption is "Sharp breath". The caption feature adds the direction itself.

### Fight camera

This replaces `chase.encounter`. The present game moves the camera 1.84 m to the right whenever any active encounter, even a fallen or fleeing person, is within 3.6 m outdoors. The new view starts only when the player is engaged, and also works indoors.

Let d be the length of the camera arm, b its downward pitch, g = d × cos b its length on the ground, D the distance to the focus limited to 0.90 to 3.00 m, and w the strength from 0 to 1.

- **Side.** Move the eye sideways from its ordinary place to L = 0.38 × d metres, by the share w. The ordinary side today is 0 m at a 4.85 m arm and 0.25 m at 2.70 m. It becomes 0.42 m with third-person-camera. The side is always the right today, and the player's chosen shoulder once that item adds the choice. The factor keeps today's 1.84 m at 4.85 m (1.84/4.85 = 0.379). Indoors the factor is 0.19. In portrait multiply by the existing 1 − 0.535p. Keep the shipped factor that takes the side to 0 as the arm shrinks from 1.686 to 0.68 m.
- **Converge.** Turn the optical axis inward by ψ = atan(L/(g + D)), so that it crosses the line straight ahead of the player at distance D. The crosshair then lies on the focus exactly when e is 0.
- **Distance.** Try the player's zoom distance and then steps of 0.25 m up to 1.50 m farther. Take the shortest at which every rival within 3.6 m fits. A person fits when they are at least 1.60 m ahead of the eye, measured on the ground along a, and within 86% of the half-width of the picture. If no distance fits everybody, take the one that fits the focus, then the most rivals, then the shortest. Indoors the 3.35 m cap stays and nothing is added.

All figures below use a pitch of 0.22 rad, where cos b = 0.976.

|Zoom d|g|L|ψ at D = 0.95 m|
|---|---|---|---|
|2.70 m|2.635 m|1.026 m|15.97 degrees|
|4.85 m|4.733 m|1.843 m|17.97 degrees|
|7.20 m|7.027 m|2.736 m|18.93 degrees|

The shipped vertical field is 55 degrees at arms of 4.21 m and more, and widens to 59.6 degrees at 2.70 m. Use the live value. At 16:9 and 55 degrees the 86% limit is atan(0.86 × 16/9 × tan 27.5) = 38.5 degrees either side. A person r metres to the right of the player and f metres ahead appears at atan((r − L)/(g + f)) + ψ. At 4.85 m the player is at −3.3 degrees and the two waiting rivals at +11.5 and −17.2. A rival 1.35 m behind the player is at −10.6 degrees and 3.38 m ahead of the eye. All fit without extra distance. At the 2.70 m zoom that rival is only 1.28 m ahead of the eye, and 1.53 m at 2.95 m, so the camera draws back two steps to 3.20 m, where it is 1.77 m. In portrait at 9:16 and 60 degrees the limit is 15.6 degrees and side rivals are often left out. The breath then gives the warning.

The strength w goes from 0 to 1 over 0.35 s with S when the player becomes engaged, and back over 0.60 s after 1.0 s without a rival. D and the chosen distance change with S over 0.35 s. A shorter distance is accepted only after it has fitted for 1.0 s, so that the camera does not pump. When the focus is lost while the fight goes on, D keeps its value for 0.50 s and then moves to 1.50 m. All of these are chosen.

The camera never turns to show a rival and never changes pitch, field of view or the player's zoom setting. The wall and ceiling tests in `Chase.tick` have the last word, and the resolver of camera-collision-indoors once it is built. If they shorten the arm, compute L and ψ again from the shortened d. If they shorten the side, compute ψ from the side that is left. `Chase` keeps its easing of the arm and side on top of the times above. The shoulder key of third-person-camera, X, swaps the side as usual once it exists.

**Aim and the converged view.** The camera spec takes a punch direction from the bearing of the centre ray, which is now up to 19.4 degrees off the aim yaw. While w is above 0, this item supplies the direction instead: `aimYaw(x)` returns the bearing from the player to the point where the ray through the picture at x crosses distance D. For the centre that is a by construction, plus the look delay of at most 0.06 rad that the camera spec adds. The shipped `punch` uses `chase.yaw`, so it agrees for a click at the centre. For a click beside the centre with a free cursor it adds the plain angle of the click and ignores the convergence. Pass that click through `aimYaw(x)` in milestone 2.

With reduced motion, keep the ordinary side and zoom, and use no convergence, extra distance or easing. Follow and the finishing turn remain. `aimYaw(0)` returns a. Read the browser's `prefers-reduced-motion`, as `src/main.ts` does, until control-and-comfort-options supplies one.

### One timeline from a flick to a hit

|Time|Event|What is final|
|---|---|---|
|0|The flick starts.|Nothing. The old focus stays.|
|0.10 s|The last look input, 25 degrees from the start.|Nothing.|
|0.135 s|The flick ends. The rival 40 degrees from the start becomes the focus. `focus` is sent.|The focus.|
|0.135 to 0.278 s|The finishing turn covers the last 15 degrees in 0.10 + 15/350 = 0.143 s.|The view at the end.|
|0.30 s|Press and quick release.|Today the direction of the stroke, from the yaw at the press.|
|0.383 s|Launch at the aim yaw, once melee-punching is built.|The direction of the stroke from then on.|
|0.433 to 0.62 s|The contact window, the same today and with melee-punching. The order above is asked on every tick.|The person who is hit, at contact.|
|contact|The owner of the punch applies the blow. The focus becomes that person if he is a rival, and his turn is given back.|Dose and reaction.|
|0.78 s|The stroke finishes. With melee-punching it finishes at 0.70 s after a hit.|A click during a stroke is lost today. melee-punching remembers it and starts at the crosshair of that moment.|

Cancelling the stroke does not change the focus. A held heavy blow, which does not exist today, reads the aim yaw at release.

## States and edge cases

The feature has three states. **Idle** has no rival. **Engaged** has a rival, with or without a focus. **Leaving** lasts 1.0 s after the last rival is gone, then the camera returns. A new rival during leaving goes back to engaged from the camera's present position.

- **The player is knocked down or loses consciousness.** Drop the focus, follow and turns at once. The fall camera takes over. After standing up, the ordinary acquire rule applies.
- **The player is hit.** The focus stays. player-hit-reactions decides movement and never turns the view through this item.
- **The player enters a car, sits, swims, climbs, opens the map or travels.** Leave the fight view at once, with a cut for travel and the ordinary return otherwise. Clear every timer.
- **The phone or a menu is open.** Pause flick detection and follow. Rivals keep their rules.
- **The focus is killed or falls.** Drop him in that update. Only the acquire rule may pick another.
- **The fight runs out.** The shipped fight ends 8 to 15 s after a rival was last hit. He turns to mode `return` and stops being a rival in that update, even while he waits at his place.
- **Bystanders and people who run.** They are never the focus, never framed and never followed. They can still be punched if the crosshair is on them.
- **Walls, glass and doors.** A closed door, wall or pane blocks sight, so the focus goes after 0.50 s, and no turn is granted to a rival without a clear line. An open leaf blocks only where it stands. Breaking the pane restores sight at once.
- **Floors and stairs.** A person 0.72 m or more above or below is not a rival. On a stair the limit uses the feet of both people.
- **Contact between bodies.** A rival stops walking once he is inside 1.05 m, as shipped. The player's own step is cancelled when it would bring them closer than 0.66 m to a standing rival, so neither is pushed. Rivals stop 0.60 m from each other. A bystander in the way makes the rival try the shipped side steps.
- **Residents removed from the scene.** If the stream or crowd removes a rival, all records of that person go in the same update.
- **Dogs.** A dog keeps its shipped bite timer, takes no turn and is never the focus. dog-behaviour may add its own rule.
- **Police or other actors who are not in `encounters.active`.** They are not rivals until their item calls `addRival`.
- **Long frames.** Run the rules in steps of at most 1/60 s for up to 0.25 s. For a longer gap clear the flick and the finishing turn and keep the focus only if its rules still hold.
- **Pause, blur and a hidden tab.** Freeze all timers. Clear a flick or finishing turn. No stored turn may play on return.
- **Time, weather and season.** They change nothing here.
- **Reload.** Nothing is saved. Shipped encounters do not survive a reload either.
- **Failure and restart.** An error in the setup of any feature stops every feature and the loading of the game. Setup must therefore only register hooks: the camera frame, the punch order, the pad assist when it exists, the facing target, the turn gate and the sound. The audio service throws on a repeated or invalid key, so catch that, log it and run without the breath. Give each hook its own `ctx.onCleanup`. An error in `update` makes the host release this feature and everything that requires it until the next restart, while the others run on. After a release or a stop every hook goes back and rivals return to the shipped steering. `Chase` itself must then ease the side, turn and distance out. `walk.things.stop()` stops all features, the damage model too, and rivals then fight with the unbound one, with at least 0.64 s between blows.

## Interfaces

Code goes in `src/things/melee-targeting/`: `focus.ts` for the choice, `flick.ts`, `ring.ts` for places and turns, `frame.ts` for the camera numbers and `thing.ts` for hooks. The first four are pure and tested without a page by `tools/things/melee-targeting/check.mjs`. Neither the folder nor the script exists yet. The build finds a feature by its folder: `thing.ts` must export a default object with the literal ID `melee-targeting` and a `setup`. Do not edit `catalog.ts`, which is only a stub. The feature requires `player-controller`, `damage-model`, `audio-system` and `subtitles-and-captions`, so that it updates after the player has moved. The host's context has the camera object but no `Chase`. Reach `Chase` through `ctx.city.cam`.

### Provided

- `targeting.read()` returns the frozen state: engaged, focus ID, e, D, rivals with sector, place and next window, the finishing turn and w.
- `targeting.subscribe(listener)` sends `engaged`, `focus` with old, new and reason, `flick`, `tell` with rival, sector, arm and window start, and `left`, each once with its time. Events are sent after all rules of the update have run. A listener that throws is logged and removed and does not stop the others.
- `targeting.aimYaw(x)` returns the punching direction described above. The centre is x = 0.
- `targeting.order(candidates, yaw)` returns the same people in the new order. It never adds or removes one.
- `targeting.sector(point)` returns `front`, `side` or `back`.
- `targeting.addRival(source)` adds an opponent who is not in `encounters.active`, with position, height, state and an optional turn callback. It returns a function that removes him, and throws on a repeated ID or a position that is not finite. It gives focus, framing and turns only. A punch still reaches only people in `crowd.selected`, so an owner with other bodies must supply its own punch candidates.
- `targeting.takeRing(owner, fn)` lets one later owner replace places and turns. Giving it back restores these rules.

No wishlist item names this one as a dependency. These items will need the hooks:

- **block-and-dodge** reads `tell` and `sector`. A guard should cover only the front. Until it exists there is no guard.
- **resident-combat-behaviour** owns skill, courage and tactics and may call `takeRing`. The limits of 0.55 and 1.10 s hold until then.
- **kicks**, **shove-and-tackle**, **grapple-and-holds** and **improvised-melee-weapons** may use `order` and `aimYaw` with their own reach.
- **camera-feel-effects** adds its movement after this frame. **aim-mode** wins while an aim is held. **head-look-at** may point the player's head at the focus.
- **difficulty-and-assists** may scale follow and the finishing turn from 0 to 1.

### Used, with a fallback

|Need|Owner|Until it exists|
|---|---|---|
|A place to supply the punching order. The punching spec promises that this item replaces the order but names no function.|melee-punching. The hook needed is `punching.takeOrder(owner, fn)`.|Use `order` in the sort inside `Connections.resolveStrike`.|
|`punching.onStroke`|melee-punching|Watch the `strike` and `hit` calls in `src/connections.ts`.|
|`submitFrame(owner, serial, values)` with side, converge distance and added reach|third-person-camera. The three value names are requested here.|Give `Chase` one optional `fight` object with those three numbers in place of `encounter`.|
|A facing target on the controller input|third-person-camera|Add an optional `facing` yaw to the controller's `Intent` and pass it to `target` in `drive.ts`. It replaces the direction of travel while walking, and also turns the body when there is no movement input, where `target` does nothing today.|
|Look input by device|`inputLook` in third-person-camera|Add a listener in `Controls` that reports the yaw change and its device from `relative`, the touch drag (which calls `cam.rotate` directly) and the arrow keys in `tick`.|
|Pad assist and stick|gamepad-controls `takeAssist` and `read`|No pad rules run.|
|Limit of three fighters and friends who join|fight-or-flight-response|The three nearest, as above. Only people the player hit will fight.|
|Sound and captions|audio-system and subtitles-and-captions, both shipped. The caption needs a new text key on the `sound` channel in the localized text catalogue.|No sound if registration is refused.|

When a real owner arrives, bind it and remove the fallback in the same change. Never run both.

`takeAssist` ends the gamepad spec's slowdown and follow. This item keeps the slowdown, 0.55 at the centre, and replaces the follow with its own.

### Existing code and tests

- `src/main.ts`, lines 894 and 895: remove `engaged` and the easing of `chase.encounter`.
- `src/camera.ts`: remove `encounter`, the 1.84 m term and the fixed 0.81 convergence. Nothing else reads `chase.encounter`.
- `src/encounters.ts`: `step` takes an optional ring object that gives a rival's goal and grants turns, and `reactionPose` takes the optional shoulder draw. Without them both functions behave exactly as now. This keeps `tests/encounters.test.mjs`, `tests/driver-return.test.mjs`, `tests/free-roam.test.mjs`, `tests/phillip-exit.test.mjs`, `tests/recovery.test.mjs` and the damage-model, door-handling, grip and fall tests that make their own `Encounters` valid without changes.
- `src/connections.ts`: `fight` passes the ring, `resolveStrike` sorts by the order before the touch test, `punch` takes its yaw from `aimYaw` in milestone 2, and `clearStrike` becomes public.
- `src/crowd.ts`: `tick` passes the shoulder draw to `reactionPose`. It runs before the blows, so a grant shows one update later.
- `src/input.ts` and `src/things/player-controller/`: the look listener and the `facing` field in the table above.
- `src/main.ts`, in the `walk` object: a `targetQA` getter beside the others.
- `tests/play.mjs`, `tests/contact.mjs`, `tests/return-view.mjs` and `tools/things/damage-model/visits.mjs` fight a single resident. Contact and timing must not change. Take any stored picture of a fight again.

### Test control

Milestone 1 delivers `walk.targetQA`, on a `?qa` page only. It is also registered through `registerCapture` as `melee-targeting`, with `prepare`, `observe` and `dispose`. Neither exists today, and `walk` has no control that places or holds a resident.

- `arena()` starts from the player's position and searches outward in a square spiral of 0.5 m steps, up to 20 m, for the first point whose whole 4.2 m circle is level within 0.20 m by `plan.floor`, dry, outside every building footprint and free by `phys.blocked`, and where `chase.arm` reaches the 4.85 m zoom at yaw 0 and at ±π/2 and π. It moves the player there at yaw 0 and pitch 0.22 and returns the point, called A. It throws if there is none.
- `cast(n)` takes the n nearest drawn adult residents who stand or walk, whose `resolve` is above 0.47 and whose `stamina` is at least 4, so that they still fight after two blows. It returns their IDs as R1, R2 and so on, and throws if there are fewer. It hides everybody else by wrapping `encounters.unavailable`, which the crowd already uses to leave out the dead. `reset()` puts the original function back.
- `rival(id, {range, bearing, hold, counter})` puts an entry in `encounters.active`, because only those entries override a resident's route. It has that distance, a bearing in degrees clockwise from north, a face turned to the player, mode `fight` for 60 s and no damage. `hold` writes his position back after every step. `counter` is seconds from now to his next counter time, or `off`.
- `bystander(id, {range, bearing})` holds a person in the same way in mode `return`, so he does not fight.
- `walk(id, bearing, seconds)` moves a held rival around the player at a steady rate to a new bearing.
- `sight(id, clear)`, `wall(distance)` and `arm(metres)` replace the result of the sight test, refuse ring places beyond a plane at that distance behind the player, and cap the camera arm. `reduced(on)` replaces the reduced motion setting.
- `state()`, `trace()` and `reset()`. The trace holds focus changes, flicks, turn yaw, punch orders with every candidate before the touch test, grants, windows and blows. `reset()` also clears all encounters and restores the player's health.
- `cost()` gives the feature's total time and number of updates. `bypass(on)` turns the rules off without a restart. `detail('auto' | 'full')` keeps or replaces `crowd.detailAt`, which level-of-detail sets. `fail()` makes the next `update` throw. `heal(on)` restores the player to 100 DP after each blow, and `reset()` turns it off.

Milestone 1 delivers all of these except `arm` and `reduced` in milestone 2, `walk` in milestone 3 and `wall` in milestone 4.

## Coverage

The feature works wherever the player can stand and fight on foot, in Waterloo and Kitchener, indoors and out. Indoors the ring is off, because residents who fight cannot walk there. It places nothing on the map and uses only the existing collision and floor queries. There is one instance, with zero to three rivals.

All residents who can fight use the same rules. The variants are one, two or three rivals, the sector, the zoom (2.70 to 7.20 m today, three stops with third-person-camera), the side (right today, two later), indoors or outdoors, landscape or portrait, and three input devices, or four with the pad. Fight-or-flight's audit gives 857 of 2,021 residents who would fight after a first blow, or 42%.

The final check visits the Arts Quad, Lester Street at (461.62, −688.55), Waterloo Park at (388.976, 421.801), the east side at (1404, 415) and one loaded place in Kitchener.

## Art direction

The only new visible things are the 0.30 s draw of the shoulder, the waiting walk around the player and the standing turn. All use the existing resident and player bodies, clothes and gait. The shoulder must read from 4.85 m at 960 × 540: the elbow moves 0.10 m, which at 5.8 m is 0.10 × 270/(5.8 × tan 27.5) = 8.9 px. Waiting rivals keep the shipped fight stance and face the player.

Do not draw a ring, arrow, outline, health bar or name.

The feature adds 0 triangles, 0 draw calls and 0 MB of textures, even with three rivals, because their bodies are already in the crowd. The breath is one mono buffer of 0.18 s at 48 kHz, 0.18 × 48,000 × 4 bytes = 34,560 bytes or 0.035 MB, shared by all three.

The crowd poses everybody nearer than 19 m in full detail, so rivals within 6.0 m never use a reduced version. Check 15 tests this. Render it beside the approved resident body in its shipped fight stance.

## Milestones

```json
[
  {"title":"Know who the player is fighting","goal":"Choose, keep and drop the focus by the rules, order punch candidates by it, turn the standing body to the aim, and deliver walk.targetQA. The camera stays as shipped."},
  {"title":"Frame the fight","goal":"Replace the shipped encounter shift with the converged side view, the extra distance for rivals, the calm changes and the matching aim direction."},
  {"title":"Circle and flick","goal":"Walk around the focus with the view following, and switch rivals with a flick and a bounded finishing turn on mouse, touch, arrow keys and, when built, the pad."},
  {"title":"Fight several people at once","goal":"Spread rivals around the player, make them take turns with a visible and audible warning, and let those behind strike twice as often."},
  {"title":"Prove it across the map","goal":"Run the same fights in both cities, indoors and out, in portrait, at every zoom, with the time budget, equal detail, stopping, restarting and a failed update."}
]
```

## Acceptance checks

### Shared setup

None of these checks can be run today, because `walk.targetQA` does not exist. Each milestone delivers the controls that its checks use.

First find A on a plain `?qa` page: wait for `walk.things.ready`, the `ready` class and the loading cover at opacity 0, call `walk.freeze()` and `walk.go(46.151, 44.320, 0, 0.22)`, which is 2.2 m from the resident at (46.57, 42.16), then `arena()`. The capture harness refuses a run in which a fixture moves the player more than 0.1 m from the case's `pose`, so write A into the case.

Then use capture harness cases with that pose, 960 × 540, `when` `2026-09-17T17:03:00-04:00`, `sky` `Clear` and `seed` 12345. The harness sets the clock and weather, freezes the page and advances it. The `melee-targeting` fixture calls `reset()`, `cast(3)` and the placements of the check, and accepts a list of control calls with a tick for each. If fight-or-flight is built, it also calls `walk.nerve.friends(false)`. A tick is 1/60 s, and an input row at tick n acts in update n + 1. Give look input with `look` rows, which call `Controls.relative(x, 0)`. Positive x turns right by 0.2292 degrees per unit. Click at the screen centre with `buttonDown` and `buttonUp` 3 ticks apart. The harness accepts D, Shift and the arrows but not X.

A bearing of +40 means 40 degrees to the right of north. The player starts at A with yaw 0, body direction 0, 100 DP and the 4.85 m zoom. Rivals are held with counters off unless a check says otherwise.

**W, the wide view,** is a `fixed` harness camera at A + (7, 6, 7), with 6 m counted from the ground at A, angles (0.785, 0.468) and the harness's 56 degree field. It looks at 1 m above A. The player camera is recorded in the same run. If a tree or building hides A in W, use (−7, 6, 7) with yaw −0.785 and report it.

The positions, A included, were not run when this spec was written. Angles must match within 0.5 degrees, distances within 0.02 m and times within 1 tick unless a check says otherwise.

### Checks

1. **Milestone 1, normal view.** Put R1 at 1.6 m, bearing 0, and R2 at 2.0 m, bearing +40. 40 degrees is outside 30, so the focus is R1 in the first update. Turn right at 24 degrees per second for 1.0 s (105 units spread over 60 ticks, 24.07 degrees). R1 is then 24.07 degrees off and stays the focus. R2 is 15.93 degrees off, with q = 2.0 × sin 15.93 = 0.549 m, which is not under the crosshair. Turn 70 units more over 30 ticks to 40.11 degrees. q of R2 falls below 0.30 m, and the focus must become R2 0.10 s after that and not before.
2. **Milestone 1, wide view.** Record W. Put R1 at 1.6 m, bearing 0. Turn with one `look` row of 393 units (90.07 degrees) in a single tick and wait 1.0 s. The focus is dropped 0.15 s later, when the body has turned 81.9 degrees. The body must go on turning and be within 2 degrees of the aim by ln(90.07/2)/16 = 0.238 s plus 1 tick. Repeat with a 15 degree turn (65 units, 14.9 degrees). The body must not move, because 14.9 is below 20. Repeat with 40 degrees (175 units, 40.1). The body must be within 2 degrees by ln(40.1/2)/16 = 0.187 s plus 1 tick, and the feet must step.
3. **Milestone 1, order of a punch.** Put R1 at 0.90 m, bearing −10, and R2 at 0.80 m, bearing +30. q is 0.156 and 0.400 m. Click. The trace lists candidates before the touch test, and must read R1, R2 although R2 is nearer. Only the first of them whom the hand touches loses 20 DP. The trace must name him, and nobody may lose DP if neither is touched. The stroke yaw must be 0 within 0.1 degrees. Then call `reset()`, place R1 with `bystander` and R2 with `rival` at the same points, and repeat. The order must be the same.
4. **Milestone 1, edge, no snap.** Put R1 at 1.60 m, bearing 0, and R2 at 1.00 m, bearing +100. Click. R1 is beyond 1.28 m and R2 is outside 49.5 degrees, so there are no candidates. The stroke misses when its window closes 0.32 s after the press and ends at 0.48 s. The view, body direction and position must not change by more than 0.1 degrees and 0.001 m. Then call `sight(R1, false)` and expect the focus to drop after 0.50 s, and not when sight is blocked for only 0.40 s. A pure test must show that the rule calls the same `clearStrike` as the punch.
5. **Milestone 2, normal view.** Put R1 at 0.95 m, bearing 0. After 2.0 s, which leaves time for the easing in `Chase`, expect L = 1.843 m and ψ = 17.97 degrees. The centre of R1 must project within 3 px of x = 480 and the player to x = 480 − 270 × tan 3.31/tan 27.5 = 450 px, within 4 px. `aimYaw(0)` must be 0 within 0.1 degrees through the whole blend. The view must not jump by more than 2 degrees between two ticks.
6. **Milestone 2, wide view of the group.** Put R1 at 0.95 m, bearing 0, R2 at 1.35 m, bearing +100, and R3 at 1.35 m, bearing 180. At 4.85 m all three fit with no added distance. R2 is at +11.5 degrees and R3 at −10.6. Set the 2.70 m zoom with wheel input. R3 would be 2.635 − 1.35 = 1.28 m ahead of the eye, and 1.53 m at 2.95 m, so the camera must settle at 3.20 m, where he is 1.77 m ahead. Move R3 to bearing 0 at 5.0 m. The camera must stay for 1.0 s and then return to 2.70 m, within 0.02 m after 2.0 s more. The eye rises with the arm at the fixed pitch: 0.50 × sin 0.22 = 0.109 m higher at 3.20 m than at 2.70 m. In the player camera record its height must follow the arm within 0.02 m and never reverse during a change. W must show R2 and R3 standing still while the camera moves.
7. **Milestone 2, edges.** Put R1 at 1.35 m, bearing 0, and end his fight. The camera must wait 1.0 s and return over 0.60 s. A person who is down or running at 2 m must cause no shift, unlike the shipped game. With `reduced(true)` and R1 fighting again, expect the ordinary side (0 m at 4.85 m today, 0.42 m with third-person-camera), ψ = 0 and `aimYaw(0)` = 0. Call `reduced(false)` and `arm(2)` with R1 at 1.35 m, and expect L = 0.38 × 2.0 = 0.76 m and ψ = atan(0.76/(1.952 + 1.35)) = 13.0 degrees. The X key does nothing today and the harness refuses it. Once third-person-camera is built, press X during the blend on a plain `?qa` page and expect the side to change without a cut. Until then report that part as not present.
8. **Milestone 3, circling, normal view.** Put R1 at 2.0 m, bearing 0. Hold D for 120 ticks. At tick 120 the view must have turned left by 101.1 degrees, within 6, the distance must be between 1.95 and 2.15 m, and R1 must never be more than 3 degrees off while D is held. Release D. The view must stop turning in the first update without movement input and stay still for 1.0 s. The player slides up to 0.19 m more over 0.20 s, so R1 may end up to 5.4 degrees off, within 0.5.
9. **Milestone 3, no drift, wide view.** Put R1 at 2.0 m, bearing 0, and call `walk(R1, 90, 2.0)` while no key is held. The view must not turn at all. R1 passes 50 degrees at 50/45 = 1.11 s and must be dropped at 1.26 s. Record W and the player camera. Then reset, put R1 at 2.0 m, bearing 0, and hold ShiftLeft and D for 1.0 s. The view must not turn, because running has no follow.
10. **Milestone 3, flick.** Put R1 at 2.0 m, bearing 0, and R2 at 2.0 m, bearing +40. Send 18 units on each of ticks 30 to 35, 108 units or 24.75 degrees in 0.10 s. The flick ends 0.035 s after the last input. R2 becomes the focus with 15.25 degrees remaining, and the turn takes 0.10 + 15.25/350 = 0.144 s. The view must be at 40 degrees right by tick 49, never pass 40.5 and never reverse. Click at tick 50 and expect a stroke yaw of 40 degrees right.
11. **Milestone 3, edges of the flick.** Use the same places, and start each part from `reset()`, new placements and yaw 0. Send 108 units over 60 ticks. No flick is recognised and the view stays at 24.75 degrees. Send −108 units in 6 ticks. There is no rival to the left, so the view stays 24.75 degrees left. Send 262 units (60.05 degrees) in 6 ticks. R2 has been passed by 20 degrees, so the view must not turn back. Repeat the good flick and send −5 units (1.15 degrees) 3 ticks after the turn starts. The turn must stop at once. Tap ArrowRight for 0.10 s (12.4 degrees) and expect a finishing turn of 27.6 degrees in 0.179 s. If gamepad-controls is built, repeat with its test stick. Otherwise report the pad as not present.
12. **Milestone 4, normal view.** Put R1 at 0.95 m, bearing 0, R2 at 0.95 m, bearing +100, and R3 at 0.95 m, bearing −100, held, all with their counters 0.80 s from the start of the check. Call `heal(true)`, so that the player does not fall. Give no input. Windows must start at 0.88, 1.98, 3.08, 4.18 and 5.28 s, within 2 ticks, each from a different rival than the one before. Every window must have its shoulder movement 0.30 s earlier, and the two side rivals must also breathe. Repeat with only R1 and expect 0.88, 2.13 and 3.38 s, equal to a run with `bypass(true)`.
13. **Milestone 4, back and ring, wide view.** Put the three held rivals at 0.95 m, bearings 130, 180 and 230, counters at 0.80 s. Neighbours are then 0.80 m apart. Windows must start at 0.88, 1.43, 1.98, 2.53 and 3.08 s. With `heal` off and the bound damage model, the player has 80, 60, 40, 20 and 0 DP if every hand touches. The trace must name any blow that did not touch, and that blow costs nothing. Then call `reset()` and release R1 from 4.0 m, bearing 0, and R2 from 4.0 m, bearing +30, with counters off. R1 stops just inside 1.05 m. R2 must be at 1.35 m and +100 degrees, within 0.15 m and 10 degrees, by 3.0 s: 2.40/2.55 + 0.25/1.93 + 1.35 × 1.222/1.93 = 0.94 + 0.13 + 0.86 = 1.93 s, plus steering. The two must never be closer than 0.60 m.
14. **Milestone 4, edges.** Turn the player 180 degrees with the rivals at 0, +100 and −100 after they have settled. They must not change places. The rival at 0 is now behind, so his turns need only 0.55 s. Punch a rival after his shoulder has moved and before his window. His counter must be reset and no blow may land from it. Call `wall(0.8)` and expect no place beyond that plane. On a plain page repeat with real collision in the narrow place beside Dana Porter, `walk.go(1.623, 44.306, 0, 0.2)`, which the fight-or-flight spec uses. There no place may be at a point that `phys.blocked` refuses, and no rival may stand in a wall. In a new case at A call `cast(4)`, release the fourth rival from 4.0 m and expect him to stay at 3.0 m, within 0.15 m, without swinging.
15. **Milestone 5, equal detail.** Repeat check 12 to the moment 0.20 s after the first shoulder movement starts. Capture the player camera and W with `detail('auto')` and `detail('full')` from the same frozen pose, with `walk.update(0)` between them. No pixel of a rival may differ by more than 2 of 255 in any channel. First capture `full` twice. If those two differ by more than 2, compare against that noise and report it.
16. **Milestone 5, time budget.** Use a plain `?qa` page on Ralph, because the harness freezes `performance.now` and every time there reads 0. Place the rivals of check 12, call `heal(true)`, hold D and run 600 updates of 1/60 s in 10 batches of 60. The browser's timer is coarse, so judge only totals. `cost()` must show at most 600 × 0.08 = 48 ms for all 600 updates and at most 60 × 0.20 = 12 ms for any batch. Both limits are chosen and nothing has been measured, so the builder of milestone 1 must first record the total for one rival. For draw calls and triangles, render one frozen pose from the fixed W camera with `bypass` off and on. Both must be equal.
17. **Milestone 5, across the map, normal and wide views.** On a plain `?qa` page, at Lester Street `walk.go(461.62, -688.55, -0.32, 0.17)`, the park `walk.go(388.976, 421.801, 1.5708, 0.2)`, the east side `walk.go(1404, 415, 0, 0.17)` and one loaded place in Kitchener, call `arena()`, write the A it returns into that place's own harness cases, and repeat checks 5, 8, 10 and 12. Results must match within the same limits. Another spec's check found downtown Kitchener at (3840, 2050) refused, so first find a place that loads. If a place does not load, draws fewer than three residents or makes `arena()` throw, report it as not passed. Repeat check 5 at A in 540 × 960, with the portrait side factor and the live field in the formulas. Then repeat it in a room, on the main floor of Dana Porter at `walk.go(-22.71, 39.35, 1.54, 0.22)`. Do not call `arena()` there. Place R1 with `rival` at 0.95 m, straight ahead at a bearing of −88.2 degrees. The arm must not exceed 3.35 m. At exactly 3.35 m, L = 0.19 × 3.35 = 0.637 m and ψ = atan(0.637/(3.269 + 0.95)) = 8.6 degrees. If a wall shortens the arm, compute both from the recorded arm. R1 must not walk and no ring place may be given.
18. **Milestone 5, stop and failure, edge.** On a plain `?qa` page call `walk.things.stop()` during a finishing turn with three rivals. This stops all features. The turn must stop, no hook of this feature may remain, and the rivals must fight by the shipped steering with the unbound damage model, at least 0.64 s between blows. Call `walk.things.restart()` and expect one instance and, with the rivals placed again, a new focus. Then call `fail()` during a fight. The error must release only this feature and those that require it. The other features and the page must run on, no hook may remain, and the camera must ease back to its ordinary side without a cut. The feature must stay off until `walk.things.restart()`. A pure test must show that a sound key refused by the audio service removes only the breath. Hide the tab for 5 s during a flick and expect no turn on return. Reload during a fight and expect no saved state.

## Out of scope

- The stroke, its reach, chain, damage, sound and reactions belong to melee-punching and damage-model.
- The free camera, zoom, shoulder swap and wall safety: third-person-camera and camera-collision-indoors.
- Who fights, flees or calls friends, and the limit of three: fight-or-flight-response.
- Fighting skill and tactics: resident-combat-behaviour. Guarding, dodging and counter punches: block-and-dodge.
- The player's reaction to a hit: player-hit-reactions. Camera shake: camera-feel-effects.
- Aiming thrown objects and firearms belongs to aim-mode, throw-objects and shooting-and-gunplay.
- The look of the crosshair belongs to crosshair-and-target-feedback, and assist settings to difficulty-and-assists.
