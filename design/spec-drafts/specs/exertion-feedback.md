# Breathing, sweat and fatigue after effort

## Summary

After sprinting, climbing, swimming hard or fighting, the player's body shows how tired it is. The chest and shoulders heave, the breath can be heard, and a player who stops while very tired folds forward and rests both hands on their knees. In warm weather damp patches spread over the hoodie and the skin and hair shine. The camera sways a little more while the player is tired, and the view drifts a little while a throw or shot is aimed. All of it comes from one number called breath debt, which falls from full to nothing in 30 seconds of standing still. Nothing in this item slows the player, delays a control or needs a meter to be understood.

## References

Web search was not available when this spec was written. Every page below was opened directly on 24 December 2026. No footage of a game character breathing hard, resting hands on knees or swaying while aiming was found or timed, so those values are chosen. Check 3 asks for that footage.

**Real bodies**

- Wikipedia, "Respiratory rate", edited 5 October 2025, https://en.wikipedia.org/wiki/Respiratory_rate. A healthy resting adult takes 12 to 15 breaths a minute.
- Wikipedia, "Breathing", edited 7 December 2026, https://en.wikipedia.org/wiki/Breathing. Exercise makes breathing fast and deep. Raised collarbones are a sign of laboured breathing. So the shoulders lift here.
- Wikipedia, "Tripod position", edited 18 March 2026, https://en.wikipedia.org/wiki/Tripod_position. A person short of breath sits or stands leaning forward and supports the upper body with hands on the knees. This is the resting pose.
- Wikipedia, "Perspiration", edited 22 October 2026, https://en.wikipedia.org/wiki/Perspiration. Hot weather and working muscles each increase sweat, and sweating from heat happens over the whole body. So sweat here needs both.
- Wikipedia, "Excess post-exercise oxygen consumption", edited 22 October 2026, https://en.wikipedia.org/wiki/Excess_post-exercise_oxygen_consumption. The effect is greatest soon after exercise. So the signs are strongest when the player stops.

**Games**

- GTA Wiki, "Skills in GTA V", edited 24 May 2026, https://gta.wiki/w/Skills_in_GTA_V. Stamina sets how long a character can run, swim or cycle at full speed.
- GTA Wiki, "Stamina", edited 29 November 2026, https://gta.wiki/w/Stamina. The health bar flashes red as stamina runs out and the character can drop down exhausted. This item does not copy the collapse, because `design/direction.md` says the player never loses movement they did not choose.
- Epic Games, "Player movements in Fortnite Creative", https://dev.epicgames.com/documentation/en-us/fortnite/player-movements-in-fortnite-creative. The energy bar refills over time and disappears when the player is not sprinting. So the body signs must make sense with no bar.
- Microsoft, Xbox Accessibility Guideline 117, updated 2 December 2026, https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117. It asks games to avoid camera shake, weapon sway and head bob or let players turn them off. This is the source for the setting.

**Timing already counted by this project**

- Grand Theft Auto V, kick beside a car, 7 July 2025, 10 frames a second, https://media.tenor.com/rYo6_l5nZ5EAAAAM/grand-theft-auto-v-grand-theft-auto.gif. `design/specs/player-hit-reactions.md` counted both shoulders folding down from frame 7 to frame 11, which is 0.4 s. That fold is involuntary. The one here is voluntary and takes 0.60 s.
- Red Dead Redemption 2, ridge clip, 16 June 2021, https://media.tenor.com/Uejl6lf08i8AAAAM/off-cliff-red-dead2.gif. The project counted the body resetting from frame 11 to frame 17, which is 0.60 s. The 0.45 s stand-up is shorter because both feet are planted.
- Grand Theft Auto V, sidewalk walk, 23 July 2020, 10 frames a second, https://tenor.com/view/lspd-walking-gta-v-video-game-grand-theft-auto-v-gif-17883189, counted in `design/specs/character-animation.md`. The first step takes 0.30 s from rest. The 0.18 s pose exit finishes inside it.

**Measurements made for this spec**

A Node script loaded the real `student.glb` and ran the project's own body, foot and hand solving code. The hands-on-knees pose below is within its reach. These "Node results" are not views of the running game.

## Player experience

**Good.** You hold Shift down Ring Road in June until the player drops to a jog. Their shoulders are pumping, you can hear each breath, and the camera rocks gently with each stride. You let go of the keys. The player takes the last step, folds forward and plants both hands on their thighs, and their back rises and falls with every breath. Dark patches have come through the hoodie at the collar and underarms and their neck shines. After about 20 seconds they straighten up. Ten seconds later they breathe normally, though the damp takes longer to dry. If you had pressed W during the fold, they would have been running on that same frame.

You throw a coffee cup straight after a fight. The view floats slowly behind the crosshair, and the cup leaves turned by exactly as much as the view has drifted when you press T. You learn to wait for a breath.

**Bad.** The player stops dead and is stuck in a panting animation. The chest movement jumps to a new speed when a threshold is crossed. Hands float beside the knees or sink into the trousers. The player folds through a wall. Sweat appears as a wet-looking plastic coat in January. The camera shakes. The view is steady but the throw goes somewhere else. The breathing continues at full strength under a conversation.

## Behaviour and numbers

All values are chosen unless a source is named. The reason follows each value or group.

### Breath debt

Breath debt `D` runs from 0, rested, to 1, exhausted. It is separate from the stamina meter of `sprint-and-stamina`, which refills after a short pause.

`D` rises by `amount spent ÷ maximum stamina`. Spending a whole meter raises it by 1. It stays between 0 and 1. A fitter player has a larger maximum and so tires less from the same sprint.

A nearly empty meter also pulls `D` up. With `s` as the stamina fraction, the floor is `w = clamp((0.25 − s) ÷ 0.25, 0, 1)`. `D` moves toward `w` at no more than 0.5 per second when it is below it. The same `w` is used by `block-and-dodge` and `damage-feedback-overlays`, so all three describe the same tiredness. At `s = 0.25` the floor is 0, at 0.125 it is 0.5, and at 0 it is 1.

Some actions may cost little or nothing in the item that owns them. Each action window therefore has a minimum debt. When the window closes, this item adds `max(0, minimum − debt already added in the window)`. So nothing is counted twice.

| Action | Minimum debt | Reason |
|---|---:|---|
| Punch or kick | 0.04 | Eighteen in a row give 0.72, which is still 0.64 after the three-second fight wait below |
| Mantle onto a ledge | 0.10 | Six linked climbs give 0.60. With a walk between them the walk wins back part of it |
| Ladder or wall climbing | 0.04 per metre climbed up | A 14 m climb gives 0.56 |
| Jump | 0.03 | Nineteen without a pause give 0.57 |
| Fast swimming, which is swimming with Shift held | 0.02 per second | 28 seconds give 0.56 |
| Walking, driving, talking, sitting, climbing down | 0 | These are not efforts |

Coffee, food and medicine change the stamina meter, not `D`. A rise in stamina never lowers `D`.

### Recovery

Recovery does not run while the player is in the air or an action window is open. It then waits 0.5 s after the last spend or the end of the last window. A punch window is the 0.48 s that `Connections.punch` allows between strikes, a mantle lasts 0.52 s and a jump is in the air for about 0.70 s (`2 × 5.55 ÷ 15.8`), so linked actions never lose debt between them. Then `D` falls at a constant rate.

| Player state | Fall per second | Time from 1 to 0 after the wait |
|---|---:|---:|
| Standing, sitting, hands on knees, driving | 1/30 | 30 s, from the wanted half minute |
| Walking at 2.3 m/s or less, treading water | 1/40 | 40 s, because a walk is an easy effort |
| Moving faster without spending stamina | 1/90 | 90 s, so a jog is a slow recovery |

The limit of 2.3 m/s is above today's walk of 1.93 m/s and below the 3 m/s where `Recovery.step` starts to count running.

For a player who stops at `D = 1`, with `t` as seconds after the last spend, `D = 1 − (t − 0.5) ÷ 30`. It reaches 0.35 at 20.0 s, 0.25 at 23.0 s and 0 at 30.5 s.

Each step compares the instant of `game-clock` with the last one. A jump of more than 60 game seconds beyond the step sets `D` and sweat to 0, which covers sleep and every other wait. So do a `travel` action and the end of `detained` in `player-activity-state`. The controller's `generation` must not be used, because it also changes after falls. Neither value is saved. A reload is a rest.

### Breathing

The existing idle breath in `evaluate` is `phase = idleTime × rate + start`. A changing rate would make that phase jump. This item keeps an offset, adds `dt × 2.6·D` to it each step and adds the offset to the existing phase. The offset is 0 until the first effort, so the pose is then exactly today's.

- Rate is `2.4 + 2.6·D` radians per second. The 2.4 is the rate `variation` gives the player's body, whose seed is 37. It is 22.9 breaths a minute, faster than the reference, and this item leaves it alone.
- `D = 0.35` gives 31.6 breaths a minute, 0.55 gives 36.6, and 1 gives 47.7. One breath then lasts 1.26 s.
- A 30.5 s recovery from `D = 1` adds 113.5 radians, which is 18 breaths.
- Chest height scale is `1 + (0.012 + 0.018·D)·sin(phase)`. The change is 1.2% at rest and 3.0% when exhausted.
- Chest rotation is `(0.01 + 0.025·D)·sin(phase)` radians and spine rotation is `(0.01 + 0.016·D)·sin(phase)`. At `D = 1` these are ±2.0° and ±1.5°.
- Both upper arm roots rise and fall by `0.015·D·sin(phase)` metres. `evaluate` never resets those bone positions, so write rest position plus offset each step and restore the rest position when the item stops. At 1 the shoulders travel 30 mm in total. It is 0 while the hands are on the knees, because the arms are then fixed.

At `D = 0` every term equals the current idle pose, so a rested player looks exactly as they do now. The chest rises while `cos(phase)` is positive. The `inhale` event fires when phase passes −π/2 plus whole turns and `exhale` fires at +π/2.

### Tired posture while moving

At `D = 1` the spine leans 5° further forward, the head drops 6° and arm swing falls by 15%. All three scale with `smoothstep(0.25, 1, D)`, called `k` below. `k` is 0 at 0.25, 0.259 at 0.50, 0.450 at 0.60, 0.741 at 0.75 and 1 at 1. Speed, turning, jump height and acceleration never change here.

### Hands on knees

The player folds when all of these are true:

- `D` is at least 0.55. This is just under the 0.60 used for the caption, so a player who stops at 0.60 still folds after the short wait.
- Speed is below 0.3 m/s and no movement key has been held for 0.6 s. A quick change of direction must not start a fold.
- The player is standing on foot, on ground sloping 15° or less, with the two feet at heights within 0.12 m.
- Both hands are empty, and no action, seat, vehicle, conversation, phone, aim, carry, hold, crouch, fall, custody or swimming state is active.
- There is no fight. No person in `crowd.encounters.active` with mode `fight` or `run` is within 3.6 m, the distance the fight camera uses. The last punch window closed, and the last hit at `encounters.hurt` landed, more than 3 s ago. Read punches from `encounters.swing.start`. Do not read `city.strike`, because a throw sets it too.
- The space in front is clear. Three capsules of radius 0.12 m are swept with the `sweep` of `physics.bodies` from the hips, chest and head until their front surfaces are 0.60 m ahead of the player's centre. People are not bodies in that service, so `crowd.selected` and `throws.targets.residents` are tested as upright capsules of radius 0.29 m. The folded head reaches 0.56 m ahead, while the walking capsule reaches only 0.29 m.

If only the hands, slope, foot height or clear space rule fails, the player uses the **upright slump** instead. The spine leans 9° forward, the head drops 6° and the arms hang. If any other rule fails, the state that owns the body keeps its own pose and only the breathing terms apply.

The folded pose was solved on the real player body in Node:

| Part | Value |
|---|---|
| Knees | Bent 30° |
| Hips | 0.15 m back and at 0.905 m, against 0.948 m standing |
| Spine and chest | 48° and a further 14° forward |
| Head | Lifted 25° from the chest line, so the face looks at the ground about 2 m ahead |
| Palms | Front of each thigh, 0.32 m from the hip joint, 0.09 m in front of the bone, 0.015 m outward |
| Fingers | Turned 0.25 rad outward |
| Elbows | Bent about 23°, varying from 19° to 28° through a breath |
| Forearm roll | 45° placed in the forearm bone, so the wrist does not take the whole turn |

Both palms reached their targets with 0 mm error in Node through the whole breath. The hand solver also refuses a palm turned more than 3° from its target. That angle was not recorded, so milestone 2 must measure it first. The centre of mass was 0.045 m ahead of the ankles, inside feet that reach 0.204 m ahead and 0.074 m behind. The top of the head falls from 1.855 m to 1.546 m.

Timing:

1. At 0 s the hips start back and the knees bend.
2. At 0.50 s both palms touch the thighs. The hands follow the thighs from then on.
3. At 0.60 s the fold is complete.
4. The back rises and falls with the breath. On every fourth `inhale` the head lifts 12° over 0.35 s, holds 0.5 s and lowers over 0.35 s, as if checking the way ahead.
5. When `D` falls below 0.35 the player stands up in 0.45 s, hands leaving the thighs at 0.12 s.

From `D = 1` the fold starts 0.6 s after the keys are released, the palms land at 1.10 s and the stand-up starts at 20.0 s. From `D = 0.60` it starts at 0.6 s, when `D` is 0.597, and the stand-up starts at 8.0 s. The curve is smootherstep in both directions, so speed is zero at each end.

Any movement, jump, strike, crouch, aim, throw, use or phone input ends the pose on that frame. The controller receives the input in the same step and its result is not delayed. The joints blend out over 0.18 s on top of the walk, inside the 0.30 s first step. Every phase behaves the same way. The hands release their targets at once.

### Sweat

Sweat `S` runs from 0 to 1 and needs both heat and effort. Heat is `H = clamp((T − 14) ÷ 12, 0, 1)`, where `T` is the apparent temperature from `temperature-and-comfort` in °C. It is 0 at 14 °C or colder, 0.5 at 20 °C and 1 at 26 °C or hotter. No room has a temperature today, and the service returns the outdoor figure indoors. When the sample's `exposure` is `inside`, `T` is therefore 21 °C unless an owner calls `setHeat`, which gives 0.583.

The target is `H·smoothstep(0.25, 0.9, D)`. `S` climbs toward a higher target at 1/15 per second, because cloth takes a few seconds to darken. It falls toward a lower target at 1/150 per second, because cloth dries slowly. These Node results show the outcome for a player set to `D = 1` who stands still:

| Apparent temperature | Peak | At 30 s | At 60 s | Dry by |
|---:|---:|---:|---:|---:|
| 14 °C or less | 0 | 0 | 0 | Never wet |
| 20 °C | 0.460 at 6.9 s | 0.306 | 0.106 | 76 s |
| 26 °C or more | 0.703 at 10.5 s | 0.574 | 0.374 | 116 s |

A 10 s sprint that empties the meter at 26 °C, followed by a rest, peaks at 0.929 after 16.7 s. A June afternoon of 26 °C and 55% humidity has an apparent temperature of 30.7 °C in the project's comfort code, so a hard sprint always shows. A January day at −5 °C never does. When the player picks the weather by hand the game uses 19 °C for a clear sky, which gives `H = 0.417` and a peak of 0.398 in the standing case.

Swimming sets `S` to 0. The wetness owner, once built, then controls how the body looks. A change of top clears the cloth part. Today the only change is the engineering fitting rack in `src/eng-hoodie.ts`, seen as a new geometry on the hoodie mesh.

The look changes in one place, the existing body material:

- **Skin** roughness falls from 0.81 to 0.38 as `S` goes from 0 to 0.6. The forehead, neck and hands catch the light. Skin colour does not change here.
- **Hair** roughness falls from 0.81 to 0.45 and its colour is multiplied by 0.80 at `S = 1`.
- **Hoodie** colour is multiplied by 0.62 inside four damp areas, only where `_part` is 1, and its roughness rises from 0.81 to 0.90, because damp cotton is darker and not shiny.

The damp areas are ellipsoids in the body's rest pose, in metres. A script found between 58 and 190 hoodie vertices of `student.glb` inside each. The lower-back one also holds trouser vertices, which stay dry. The underarm area is mirrored.

| Area | Centre x, y, z | Radii x, y, z | Starts and is full at `S` |
|---|---|---|---|
| Underarms | 0.20, 1.35, 0 | 0.07, 0.13, 0.11 | 0.15 to 0.60 |
| Collar | 0, 1.50, 0.03 | 0.12, 0.06, 0.12 | 0.25 to 0.70 |
| Chest | 0, 1.33, −0.14 | 0.11, 0.14, 0.07 | 0.35 to 0.90 |
| Lower back | 0, 0.96, 0.10 | 0.17, 0.08, 0.13 | 0.35 to 0.90 |

The backpack covers the back from 1.008 to 1.547 m. Seen from behind, the collar, lower back, hair and neck remain.

### Tired camera movement

The camera has no walking bob today. This item adds a small one that exists only when tired. Eye and target move together, so the view shifts and never rotates.

- Vertical movement is `0.030·k·m·(0.5 + 0.5·r)·cos(2φ)` metres, where `φ` is the stride phase, `m` is the existing 0 to 1 moving blend and `r` is the running blend.
- Sideways movement is `0.012·k·m·sin(φ)` metres.
- While standing, vertical movement is `0.010·k·(1 − m)·sin(phase)` metres, using the breath phase.

At `D = 1` in a full run the view moves 30 mm each way. `Chase.tick` widens the outdoor view from 55° to 59° in a full run. At the default arm of 4.85 m that is 3.3 pixels on a 600-pixel-high view and 5.9 pixels at 1080. At `D = 0.5` it is 0.8 and 1.5 pixels. It must be felt, not noticed.

The amount scales by `smoothstep(1.3, 3.0, arm length)`, so it is 0 when a wall pushes the camera close. Longer arms are tested in `src/physics.ts` with a radius of 0.165 m and 0.11 m above and below the lens. The corners of the near plane are 0.079 m from the lens at 16:9. The movement leaves 0.153 m sideways and 0.080 m up or down, so no second collision test is needed. The 0.067 m clearance for very short arms never meets a bob. This is arithmetic, and check 16 must confirm it.

There is no bob in a vehicle, seat, bus cabin, close view, table game, lawn game, photo view, map, cutscene or menu.

### Aim wobble

The drawn view and the direction used for the throw or shot turn by the same small angles. The crosshair stays at the centre of the screen and the world moves behind it. A throw today is not a ray through the crosshair. `launch` adds 9 m/s, or 5 for the heaviest food, along `chase.yaw`, an upward speed of `3 − 3 × pitch`, and the speed of the hand. This item adds the same two angles to that yaw and pitch, so the throw turns with the view. The stored `yaw` and `pitch` that the player controls are never written.

With `a` as the aim weight and `t` as seconds of unpaused time:

- Yaw is `1.2°·a·k·(0.7·sin(2π·0.35·t) + 0.3·sin(2π·0.83·t + 1))`.
- Pitch is `0.9°·a·k·(0.6·sin(phase) + 0.4·sin(2π·0.53·t + 2))`. The larger part follows the breath, so a player can learn the moment.

The aim weight is 1 while `aim-mode` is active, 0.5 while a product that T would throw is in the hand, and 0 at all other times. It changes over 0.3 s. Punches, kicks, talking and using things always have a weight of 0. `block-and-dodge` promises that.

At most the view turns 1.2° sideways and 0.9° up or down. With a steady weight its fastest movement is 3.9° per second on one axis and 5.3° on both together. With an item in hand at `D = 1` the limits are 0.6° and 0.45°. A light item thrown level lands about 7 m away. A 0.6° error moves it 0.06 m at 6 m, and a 1.2° error moves a shot 0.42 m at 20 m. On screen 0.6° is 6.0 pixels at 600 high and 10.9 at 1080.

### Sound

Until `player-voice-efforts` supplies recorded breaths, this item plays quiet filtered noise.

- The in-breath is noise between 1,200 and 3,000 Hz lasting 35% of the cycle. The out-breath is noise between 500 and 1,600 Hz lasting 45%. At `D = 1` these are 0.44 s and 0.57 s.
- Gain is 0 up to `D = 0.25` and rises evenly to 0.10 at 1. It uses the effects bus with mix role `player`, at the player's head, at full level within 1 m and silent beyond 8 m. The ear follows the player, so in play it is always at full level.
- There is at most one breath source at a time. This item lowers its gain to 0 over 0.15 s when a conversation opens, the head goes under water or the player loses consciousness, and then stops it. The audio service's own release takes only 0.02 s. The pause page already silences the whole game.
- The caption "[Breathing hard]", or "[Respiration haletante]" in French, shows once when `D` rises past 0.60. It cannot show again until `D` has been below 0.25. The caption service makes a caption from any sound that carries its text key. So ordinary breaths carry none, and that one breath uses a second sound handle that does. It shows only with sound on and captions on.

### Setting

"Tired camera movement" has three choices. **Full** uses the numbers above. **Reduced** halves the bob and the wobble. **Off** sets both to 0. The default is Full. When the device asks for reduced motion, both are 0 whatever the setting says. The game has no shared switch for this. Use `matchMedia('(prefers-reduced-motion: reduce)')`, as `src/main.ts` does, and listen for changes. Breathing, the resting pose, sweat and sound never depend on this setting, so the player's state can still be read. The choice is this feature's own saved record with `scope: 'device'` and an `accepts` test. It applies on the next frame.

### Order in one step

1. Input is read. If the pose must end, it ends now, before movement runs. The input value holds only movement, run and jump. Punches, throws, uses and phone or map focus arrive through `controls.activity.subscribe`.
2. Movement and actions run and may spend stamina.
3. Debt, breath phase and sweat advance once in this feature's `update`, after `player-controller`, using the step's time. Drawing twice in a frame does not advance them. `Recovery.step` runs later in the frame, so the interim source is read one frame late.
4. The body pose is built from idle or gait, then tired posture, then feet and hands.
5. The camera is placed, collision is resolved and the close view is applied, then bob and wobble are added.
6. The material receives `S`.

A step longer than 0.1 s counts as 0.1 s, so returning to a hidden tab does not finish a recovery in one frame.

## States and edge cases

There are three body states: `none`, `slump` and `knees`. `knees` has the phases `fold`, `rest` and `rise`.

| Situation | Result |
|---|---|
| Sprint tapped for one frame | Debt rises by what was spent. No pose, sound or bob below 0.25 |
| Keys released, then pressed within 0.6 s | The wait restarts from 0. No fold starts |
| Key pressed during `fold`, `rest` or `rise` | The pose ends that frame, movement starts that frame and joints blend for 0.18 s |
| Key pressed and released within the 0.18 s blend | The blend finishes, the 0.6 s wait starts again, then a new fold may start |
| Jump or mantle pressed on the knees | The resting layer is stopped with cause `release` before movement runs. The jump pose also uses the `personal` priority and would be refused as "occupied" |
| Someone pushes the player or a fight starts | The physical or stumble pose takes the body at once. The fold cannot return for 3 s |
| Knockout, fall or ragdoll | Pose, sound, bob and wobble stop. Debt keeps recovering. Breathing returns when the player stands |
| Player sits, enters a vehicle or starts talking | The pose ends. Breathing continues in the new pose at the current debt. In conversation, chest movement is limited to `D = 0.5` so faces stay readable |
| Item picked up while on the knees | The hand leaves its target, the pose changes to `slump` over 0.30 s |
| A wall, door, car or person comes within 0.60 m in front | A door or person that would touch the head changes the pose to `slump` over 0.30 s. The check runs each frame while folded |
| Glass and railings | They count as solid for the clearance test, using the same static bodies as walking |
| Stairs and steep ground | More than 0.12 m between feet, or more than 15° slope, gives `slump` |
| Crouched or sneaking | `crouch-and-sneak` keeps the pose. Breath terms and sound apply |
| Moving bus or train | No fold while `physics.riding` is set. The upright slump is used when standing |
| Stamina owner missing | The interim source described in Interfaces is used |
| Player runs until `Recovery.effort` is 90 | The game already starts a saved Exhaustion episode with a notice and Phone → Recovery. This item leaves it alone. Effort stays at 90 while running, so any step at 90 that did not fall counts as a spend and `D` stays 1. The episode ends after 45 s of rest, later than the body signs |
| Game loaded during that episode | Effort loads as 90. The first reading is only a baseline, so `D` is 0 |
| Stamina owner starts late | The first reading only sets the baseline. A drop from an unknown value is never counted |
| Maximum stamina changes | That sample is skipped, so a fitness gain is not read as effort |
| Stamina refilled by coffee | Debt does not change. The floor `w` falls |
| Two items report the same punch | The window adds only up to the table's minimum, so the second report adds nothing |
| Temperature reading fails | `at` can throw. Catch it and use `H = 0`. A dry player is the safe result. The service itself cannot be missing, because the game does not start without it |
| Walking from 30 °C into an air-conditioned room | The target falls at once and `S` dries at 1/150 per second |
| Outfit changed | Cloth patches restart at 0. Skin shine remains |
| Swimming | `S` is 0, the bob and pose are off, breath sound plays only with the head above water |
| Winter | No sweat. `steam-and-breath` may listen for `exhale` to draw a cloud |
| Pause page or map open | The game sends no steps, so everything holds. It also silences the sound |
| Phone open | The game does not pause. The pose ends and recovery continues |
| Tab hidden for a minute | One step of at most 0.1 s is applied on return |
| Reload, new game, fast travel or sleep | Debt, sweat and pose are 0. Old events are dropped by this item's own generation number |
| Setting changed to Off while running | Bob and wobble ease to 0 over 0.15 s |
| Reduced motion turned on | The same as Off, within 0.15 s |
| Two camera updates in one frame, as when driving | `Chase.tick` writes a new position and direction each time, so the offset cannot build up |
| Item stopped, or its `update` throws | The host removes this feature and any that require it. Cleanup returns the material number to 0, restores the arm positions, clears the pose, stops the sound and removes the camera hook |
| A listener added with `on` throws | It is caught and that listener is removed, so it cannot stop this item |

The player can never be trapped. If the pose cannot be solved in a frame, for example because a palm misses its target by more than 5 mm or 3°, the pose changes to `slump` and the failure is counted in the test trace.

## Interfaces

### Code and ownership

Item code lives in `src/things/exertion-feedback/`. Tests and capture scripts live in `tools/things/exertion-feedback/`. `requires` lists `player-controller`, `character-animation`, `player-activity-state`, `hud-core-readouts`, `temperature-and-comfort`, `game-clock`, `physics-and-ragdoll`, `audio-system`, `subtitles-and-captions`, `localized-text-system` and `ui-framework`. All are built, and `ctx.get` refuses a service that is not listed. Never list an item that is not built. An unknown name, or an error in `setup`, stops every feature and the game does not open. So `setup` only registers and never samples a place or a sound.

`src/main.ts` and the throw code are not features. They reach this item through an exported `WeakMap` keyed by the one main `Walker`, as `controllers` in `player-controller` is. The camera must not look the player up. `controller.presentation()` gives `Chase.tick` a new `Walker` copy each frame, which no map would hold.

### Provided

```ts
interface Exertion {
  read(): { debt: number, breath: { phase: number, rate: number, depth: number },
            sweat: number, pose: 'none'|'slump'|'knees', phase?: 'fold'|'rest'|'rise' }
  on(event: 'inhale'|'exhale'|'rest'|'recovered', fn: () => void): () => void
  intent(input: Input): void                 // ends the resting pose before movement
  effort(cause: string, minimum: number): () => void  // open a window, call to close it
  hold(owner: string, strength: number): () => void   // another cause of hard breathing
  setHeat(owner: string, heat: number | null): void   // 0 to 1
  aim(owner: string, weight: number): () => void
  aimOffset(): { yaw: number, pitch: number }         // radians, camera's own sign
  claimSound(owner: string): () => void
  claimSweat(owner: string): () => void
}
```

`hold` lets `health-and-injury-effects` show hard breathing at low health. The breath uses the larger of `D` and the held strengths. A hold never starts the resting pose, sweat, bob or wobble. Every function that returns a function releases its own claim, and a release called twice does nothing. Values outside 0 to 1 and unknown causes are refused with an error in tests, and limited or ignored in play.

### Used, and what happens without them

| Item | Hook | Without it |
|---|---|---|
| `sprint-and-stamina` (not built, not specced) | `current.stamina` through `HudReadouts.subscribe`. Only that owner may publish it. The HUD silently drops a listener that throws, so catch errors inside it | `Recovery.effort` in `src/recovery.ts` is the interim source. Each rise of 1 adds 1/90 to `D`, so 90 s of running gives 1 |
| `block-and-dodge` | Its strike and block spends, seen through the same readout | The table's 0.04 per strike |
| `temperature-and-comfort` (built) | `at(point).apparent` once a second | `H = 0` when a reading fails |
| `player-voice-efforts` | Calls `claimSound` and listens for `inhale` and `exhale` | Generated breath noise |
| `skin-and-eye-materials`, `body-states`, `wetness-dirt-and-washing` | Call `claimSweat` and read `sweat` | This item's material change |
| `camera-feel-effects`, `third-person-camera` (neither built) | The effects step of the planned `submitFrame` | Added at the end of `Chase.tick` |
| `aim-mode`, `shooting-and-gunplay` | Call `aim(owner, 1)` and add `aimOffset()` to each shot | Only throws wobble |
| `control-and-comfort-options`, `settings-menu` | Host the setting row | A row in the current map settings |
| `fitness-skills` | Raises maximum stamina | Everyone tires equally |

`sprint-and-stamina` names its planned hooks in other specs as `spend(amount, cause)`, `read()` and `hold(on)`. The public readout works whatever its builder chooses. While it holds a stamina value, the interim source is ignored.

`fitness-skills` says this item reads the stamina skill level. It does not need to, since the larger maximum already has the effect.

### Items that depend on this one

The only item that lists this one is `player-voice-efforts`. It needs the two breath events, `read().breath` for the length of each recording, and `claimSound`. None of the items that may use it is built. `impairment-effects` describes a sway from running out of stamina. This item owns that sway, and the two offsets are not added. The larger of the two is used for each axis.

### Who decides a conflict

- **Body:** physical reactions, recovery, paired actions, held items and gestures all outrank the resting pose, which uses the lowest `personal` priority. Gaze keeps the head, except that this item sets the head's base angle.
- **Movement:** `player-controller` always wins. This item only listens.
- **Camera:** collision safety is last. The bob gives way.
- **Sweat and wetness:** the wetness owner wins while the body is wet from rain or water.
- **Tiredness notices:** `src/recovery.ts` owns the "Getting tired" notice and the Exhaustion episode until `sprint-and-stamina` takes them over. This item shows no text apart from the caption.

### Code to change and every caller

- `src/things/character-animation/base.ts`, `evaluate`. The breath offset, scales and lean come from an optional field on the player's `Person`, which outlives a rebuilt rig. Every other `Person` has none and stays identical. `rig.ts` reads `body.breath` for its history and `breathingPhase`, and must read the new phase. `actions-court.ts` uses `idleTime` and does not change.
- The hips offset of the fold is applied in `evaluate` before `Feet.fit`, because animation layers turn joints and do not move the hips. The feet are then solved once, and `refit` is not needed. The arms and spine use one `playLayer` call with two palm targets. Each target needs a `current` matrix on its thigh and a `sweep` function, or the solver answers "missing" and the layer stops. `stopLayer` adds its own 0.1 s fade unless the cause is `physical`, `release` or `finished`. This item uses `release` and blends a stored copy of the joint turns itself for 0.18 s.
- `src/people.ts`. The body shader gains one `sweat` number, using the rest-position value it already has and the `_part` attribute, which the geometry holds but the shader does not read yet. In the 12 character models `_part` is 1 for the top, 2 for trousers, 3 for skin, 4 for hair and 0 for shoes and trim. Eight of them also have 5, the backpack. Two programs exist today, one for the player, whose material is wrapped for night light, and one for everyone else. Both must still compile once each. Every other person has `sweat = 0`.
- `src/camera.ts`, `Chase.tick`. It gains one optional hook that this item sets on `ctx.city.cam` and removes on cleanup. The hook runs after `detail.view`, because that call sets the view angle, and before `updateMatrixWorld`. Every caller in `src/main.ts` gets it. Views listed under Tired camera movement pass 0.
- `src/main.ts`. Call `intent(input)` after `controls.tick` and before every `life.step`, which today is called in the normal substep loop and in the isolated test and door branch.
- The throw. `Throws.release` in `src/things/physics-and-ragdoll/throws.ts` adds `aimOffset()` to the yaw and pitch it passes to `launch`. So does the older path in `Connections.throwItem`, which runs only without that service. The player's own heading still uses the plain camera yaw. `Connections.punch` is not changed.
- `src/map-settings.ts`. It has a single section slot today, used by the audio mix, and a second `section` call throws. Add a list of extra rows, handled in `attach`, `detach`, `takeSection`, `current` and `settingsCommand`. When `settings-menu` is built the row registers there.
- `src/things/localized-text-system/messages.ts` gains the caption and the setting's labels in English and French.
- `src/recovery.ts` is only read. `src/main.ts` also adds the getter `walk.exertionTest`.

### Test control

`walk.exertionTest` exists only with `?qa` on this computer. Each part arrives with the milestone that first needs it. It has `set({debt, sweat})`, `heat(value)`, `aim(weight)`, `time(seconds)` which sets the wobble clock, `trace()`, `cost()` and these:

- `block(distance)` puts one solid box 2 m wide and high in front of the player with `bodyLab.place`. It works only in the laboratory field.
- `view({eye, target, fov, edge, unlit})` draws from a separate camera placed relative to the player's feet, in metres east, up and south. This item never moves it. `edge` turns the damp noise on or off, and `unlit` draws surface colour only.

The item also registers the harness fixture `exertion-feedback`, which takes the same starting values. `trace()` returns, for each step, debt, breath phase, sweat, pose and phase, both palm errors, clearances, camera offset, aim offset, input frame and movement start frame.

## Coverage

- **Efforts:** sprinting, fast swimming, mantling, ladder and wall climbing, jumping, and strikes given. Climbing and swimming items that are not built call `effort` when they are.
- **People:** the player only. Both the default orange hoodie and the purple one from the engineering fitting rack are covered. Any later outfit works if its model keeps `_part`.
- **Weather:** the whole apparent temperature range. The three cases to view are −5, 20 and 26 °C.
- **Places:** all walkable ground, indoors and outdoors. No place needs its own data.
- **Views:** walking third person at every arm length. Special views get no bob or wobble.
- **Input:** keyboard and mouse, controller and touch. None has a new button.
- **Languages:** English and Canadian French.

## Art direction

**Silhouette.** The sign must read from the normal camera, 4.85 m behind the player, with no interface. The fold lowers the head by 0.31 m, moves the hips back by 0.15 m and opens two triangles of daylight between the arms and the body. On a 600-pixel-high view the standing player is about 220 pixels tall and the head drops about 37 pixels. From the side the hips make a clear angle. It must not look like sitting or bowing.

**Movement.** Weight leads. The hips go back first, the chest follows and the hands land last. The back moves more than the head. The breath is even and slows down smoothly. There is no shiver or repeated gasp.

**Materials.** Damp cotton is a darker version of the same orange, not grey or black. The multiplier of 0.62 keeps its hue. The edge of each area is broken by a noise pattern with features 0.03 to 0.06 m across, and the edge fades over 0.04 m. Skin shine must show as a moving highlight on the forehead, cheekbones and neck, never as a white patch. There are no drops, trickles or flying beads in this item.

**Detail with distance.** Within 12 m of the recording or play camera the damp edge has its noise. Beyond 12 m the noise is left out and the smooth area remains. At 12 m no pixel may differ between the two by more than 12 of 255 in any channel, and the mean difference over the body must be 2 or less. The pose has no lower-detail version.

**Budget.** Extra triangles are 0, extra draw calls are 0 and extra texture memory is 0 MB. There is no new shader variant, because the new number is part of the two existing body programs. The sound uses one short generated buffer of at most 0.1 MB.

**Reference asset.** The existing student body with backpack and orange hoodie in the noon light of 16 June is the quality reference.

## Milestones

```json
[
  {"title":"Breath debt, visible breathing and a half-minute recovery","goal":"Sprinting raises one breath debt value, the chest and shoulders heave with a smooth changing rate, quiet breaths are heard and everything returns to normal 30 seconds after the last effort. The test control and trace exist."},
  {"title":"Hands on knees when a very tired player stops","goal":"A player who stops above 0.55 debt folds in 0.60 s with both palms on the thighs, breathes there, stands at 0.35 debt and leaves the pose on the same frame as any input. Tight or sloping places use the upright slump."},
  {"title":"Sweat on skin, hair and hoodie in warm weather","goal":"Effort at 20 and 26 degrees shows damp cloth and shine that dry over two minutes, and effort at 14 degrees or colder shows none, with no new draws, triangles or textures."},
  {"title":"Tired camera movement with a comfort setting","goal":"The camera sways up to 30 mm with the stride and breath only when the player is tired, stays clear of walls, and has Full, Reduced and Off choices that also respect reduced motion."},
  {"title":"Truthful aim wobble while tired","goal":"With a throwable item or an aimed weapon the view drifts by up to 1.2 degrees, the throw leaves through the crosshair and strikes and normal walking are not affected."},
  {"title":"All efforts, interruptions, places and running cost","goal":"Punches, mantles, climbing, jumping and fast swimming all feed the same debt, every interruption in the state table ends cleanly, sampled places across the map pick a safe pose and the measured cost is inside its budget."}
]
```

## Acceptance checks

These checks have not been run. This spec was written on a computer that cannot run the game. The arithmetic comes from the formulas, the code and Node results.

**Shared setup.** Use the capture harness on Ralph with case fields `when` 2026-06-16T12:00:00-04:00, `seed` 138, `sky` Clear and `viewport` 960 × 600, at 60 steps a second. `when` sets the game's clock. Replacing `Date.now` alone does not. Wait for `walk.things.ready` and drain streaming. A clear sky chosen this way is 19 °C, so pin the weather where heat matters. The player wears the default orange hoodie and backpack, with empty hands. "Set debt" means `walk.exertionTest.set`, and it starts the 0.5 s wait. There are two places:

- **The laboratory field.** `walk.controllerTest.reset('F')` puts the player at (588.2, −2.1355, 172.3) on level ground, facing north, camera pitch 0.18. Here the game runs only movement, features, camera and pose. Residents, sound, fights and `Recovery.effort` stand still. The raised plate of `reset('P')` ends 14 m to the north, 2.4 s of sprinting, so it is not used.
- **The live field.** `walk.go(588.2, 172.3, 0, 0.18)` is the same spot with everything running.

In the map data the ground north of this spot is clear of trees for 44 m. A sprint covers 29 m in 5 s, so long runs turn round.

Unless the player camera is named, record with `walk.exertionTest.view`, which this item cannot move. Eye and target are in metres east, up and south of the player's feet:

- **Side view:** eye (5, 1.0, 0), target (0, 0.9, 0), 40° view. One metre is 165 pixels.
- **Front view:** eye (0, 1.4, −3), target (0, 1.3, 0), 40° view. One metre is 275 pixels.
- **Wide view:** eye (9, 3.0, 0), target (0, 0.8, 0), 55° view.

### Milestone 1

1. **Milestone 1, normal view.** In the laboratory field hold Shift with W for steps 0 to 300 and with S for steps 300 to 600. Set debt to 1 at step 600, or let the meter empty there once `sprint-and-stamina` exists. Release at step 600 and record the player camera to step 2520. Debt is 1 at release, 0.683 after 10 s (`1 − 9.5 ÷ 30`) and 0 at 30.5 s, each within 0.01. The movement of the back must be visible at 600 pixels high at release and must look like a rested player at 31 s.
2. **Milestone 1, wide and side views.** Set debt to 1, 0.5 and 0 in three runs, with `block(0.4)` so the player stays upright. Record 10 s of the wide view and the side view. Then hold debt at each value by repeated `set`. One breath lasts 1.26, 1.70 and 2.62 s, within one frame. From one step to the next the phase never moves by more than 0.084 radians (`5.0 ÷ 60`) and never goes backwards.
3. **Milestone 1, feel comparison.** Before milestone 2 is accepted, find and record a dated clip of an open-world game character breathing hard after a sprint, and if possible one resting hands on knees. State the source and frame rate, count the frames for three breaths and for the fold, and put them beside this item's 60 frames-a-second recording. If the reference breath differs from 1.26 s by more than 30%, change the 2.6 in the rate formula and record why. If no clip can be found, say so in the submission and keep the chosen values.
4. **Milestone 1, edge case.** At debt 0 compare every joint of the body with a build without this item over 300 steps from the same seed. The largest difference must be below 0.00001 rad and 0.00001 m. Then press Shift and W for one step only. No sound starts and debt stays below 0.02. Then open the map at debt 0.8 for 600 steps. Debt must still be 0.8 on return.
5. **Milestone 1, sound.** The harness films without sound, so judge this from the audio service's own trace and an offline render of one breath, as `src/things/audio-system/qa.ts` does. On the live field turn sound and captions on and set debt to 1. In 32 s there are 15 out-breaths, give or take one, no two overlapping, and none after debt passes 0.25 at 23.0 s. One caption appears, once, in each language. In a second run use check 21's place and start a conversation with Alex at 5 s. The breath gain is 0 within 0.15 s. A person must also listen on a real computer.

### Milestone 2

6. **Milestone 2, normal view.** In the laboratory field set debt to 1 during a run north, release W on step 0 and record the player camera for 1320 steps. The fold starts at 0.60 s, the palms land at 1.10 s, the fold is complete at 1.20 s, the stand-up starts at 20.0 s and ends at 20.45 s. Each is within two steps. A person who has not been told what the item is must describe the player as out of breath from this clip with the interface hidden.
7. **Milestone 2, side and wide views.** Hold debt at 0.8 and record two breaths in the side view and one still in the wide view. The top of the head is at 1.546 m, within 0.04 m, so it is about 51 pixels lower than standing (`0.309 × 165`). Both palm errors are at most 5 mm and 3° in every step. No hand vertex is more than 8 mm inside the trousers and no palm is more than 8 mm off them. Neither foot moves by more than 5 mm. Compare the elbows and wrists with check 3's footage. No wrist looks twisted.
8. **Milestone 2, input edge case.** From debt 1, press W at 0.30 s into the fold, then in separate runs at 5 s into the rest, and 0.20 s into the stand-up. In each run the first moved position is on the same step as in a run with no pose, and speed matches that run within 0.01 m/s for the next 60 steps. Joints are back on the walk within 0.18 s and no joint turns faster than 900° a second. Repeat with Space at 5 s. The jump leaves the ground on the same step as from rest and its airborne pose plays.
9. **Milestone 2, tight places.** In the laboratory field use `block(0.70)`, `block(0.62)` and `block(0.45)` at debt 1. The first two fold and the last uses the slump. In the folded runs the head stays at least 0.05 m from the box (`0.62 − 0.56 = 0.06`). Then pass boxes to `controllerTest.reset('F', boxes, feet)`. A slope has position [0, 0.6, 0], half size [2, 0.05, 2], angle 0.279 (16°) and feet [0, 0.652, 0]. A step has position [−0.5, 0.065, 0], half size [0.5, 0.065, 1] and feet [0, 0.13, 0], so only the left foot is raised, by 0.13 m. Both use the slump. Then, while folded on level ground, call `walk.bodyLab.resident(0, -0.88)`. That puts a person's front 0.59 m ahead. The pose changes to the slump within 0.30 s and the two bodies never intersect.

### Milestone 3

10. **Milestone 3, normal view.** In the laboratory field use `block(0.4)` so the player stays upright, call `heat(1)` and set debt to 1 and sweat to 0. Record the player camera for 130 s and save stills at 0, 10.5, 30, 60 and 125 s. Sweat is 0, 0.703, 0.574, 0.374 and 0, within 0.01. Hoodie cloth in the lower-back area is 0.29 m wide, about 34 pixels (`0.29 × 119`), and the collar band about 29 (`0.24 × 119`). Both must be visible at 10.5 s.
11. **Milestone 3, front and wide views.** Hold sweat at 0.70 in the front view and the wide view, in sun and then in shade. For shade add a box at [1.2, 3, 1.2] with half size [3, 3, 0.1], which by calculation covers the noon sun at 64° in the south-east. With `unlit`, the hoodie colour at the centre of the underarm area is 0.62 times its dry value, within 0.03. No pixel of the trousers, backpack or shoes differs from the dry image by more than 1 of 255. The patches must look like damp cloth and not like holes, paint or shadow.
12. **Milestone 3, cold and warm edge cases.** On the live field pin the weather with `walk.environmentQA.capture`, not `heat`. Use −5 °C with wind [0, 0], then 26 °C with 55% humidity. The comfort code gives −5.0 and 30.7 °C. Wind must be pinned, because 3.5 km/h alone lowers the first to −6.6. Set debt to 1. Sweat stays exactly 0 in the first and peaks above 0.68 in the second. At `heat(0.5)` the peak from debt 1 is 0.460, within 0.01. Then use check 20's lake, set sweat to 0.6 and swim. Sweat is 0 on the first swimming step and no patch remains.
13. **Milestone 3, detail with distance.** Put the recording camera exactly 12 m from the player at sweat 1 with a 40° view. Save one image with `edge` on and one with it off. No pixel differs by more than 12 of 255 in any channel and the mean over the body is 2 or less. Move the camera from 11 to 13 m over 2 s. No change is visible at the switch.

### Milestone 4

14. **Milestone 4, normal view.** In the laboratory field run north for 5 s with debt held at 0, 0.5 and 1. The player camera's offset from a build without the item is exactly 0 in the first run, and at most 7.8 mm (`0.030 × 0.259`) and 30 mm vertically in the others. Sideways it is at most 12 mm. The view direction does not change by more than 0.001°. At debt 1 the movement must be noticeable in a side-by-side clip and comfortable over 60 s of running, turning round every 5 s.
15. **Milestone 4, wide view.** Record the same three runs in the wide view and draw the player camera's path as a line in a test overlay. The path is smooth and returns to its rest line. Its frequency is twice the stride for the vertical part and once for the sideways part.
16. **Milestone 4, comfort and wall edge cases.** At debt 1 select Reduced, Off and then device reduced motion, using the browser's media emulation, while running. The largest offsets are 15, 0 and 0 mm within 0.15 s, and breathing and the resting pose do not change. Reload and confirm the choice is kept. Laboratory boxes do not stop the camera. So on the live game stand beside a real wall and in a room corner, and turn until `chase.arm` reads 1.3, 2.0 and 3.0 m. The near plane never crosses the wall, and the offset at 1.3 m is 0. Open the audio settings and confirm that they still work next to the new row.

### Milestone 5

17. **Milestone 5, normal view.** On the live field put a coffee in the hand with `equipProduct` from `tools/things/physics-and-ragdoll/throws.mjs`. Hold debt at 1 and set the wobble clock to 0. Record the player camera for 20 s without moving the mouse. The view drifts by at most 0.60° sideways and 0.45° vertically, 6.0 and 4.5 pixels at 600 high. With the clock at 2.0 s the yaw is −0.56° (`−1.125° × 0.5`), within 0.01°. The stored camera yaw and pitch do not change.
18. **Milestone 5, throw accuracy in a wide view.** Press T at clock times 0.5, 1.0, 2.0 and 3.0 s, with a new coffee each time, and repeat each with the setting Off. In each pair the launch yaw differs by 0.29°, 0.33°, −0.56° and −0.02°, within 0.05°, and the upward speed differs by −3 times the pitch offset in radians, within 0.01 m/s. At 6 m the two paths are at most 0.07 m apart sideways (`6 × tan 0.6° = 0.063`). Record the wide view so all four paths are visible.
19. **Milestone 5, edge cases.** With empty hands, during a punch, in a conversation and in a car the aim offset is exactly 0 at debt 1. Force `aim(1)`. The limits become 1.20° and 0.90°, and with a steady weight neither axis turns faster than 4° a second. Throw the cup during the drift. The offset reaches 0 in 0.3 s with no jump. With the setting Off it is 0 at all times.

### Milestone 6

20. **Milestone 6, normal view of each effort.** On the live field, from rest, record 18 punches into the air 30 steps apart, then 19 jumps, each pressed on landing. Debt at the end is 0.72 and 0.57, within 0.01, and the player folds after each. For a mantle run the `slc-ledge` case from `courses()` in `tools/things/movement-test-courses/routes.mjs` with this item's fixture added at debt 0.5. That course climbs once, and it refuses any other date, seed or picture size than its own 640 × 400. Debt rises by 0.10 across the climb, within 0.001. At Silver Lake use `walk.go(1075.7175, 397.1314, -2.540395, 0.18)`. The lake is about 70 m across there, so swim with Shift and W for 12 s, Shift and S for 12 s and Shift and W for 4 s. Debt is 0.56, within 0.03. A ladder is added when `ladder-climbing` exists.
21. **Milestone 6, wide view of a fight.** At the Arts Quad use `walk.go(45.899, 42.648, 5.341593, 0.22)` with Alex, resident 100064, 0.83 m in front, and record from (53.57, 10.54, 49.16) to (46.57, 6.54, 42.16) at 72°. Set debt to 1 and punch Alex three times. By the present rules Alex stands, fights back, runs at the fourth hit and falls at the fifth. Wait 2 s. The player breathes hard and does not fold while Alex fights within 3.6 m. Land the fourth punch. Alex runs away. The player folds 3 s after the last punch window or hit, whichever is later, once Alex is more than 3.6 m away and 0.6 s after the last movement key. A run that starts at debt 0.72 has 0.637 at the fold (`0.72 − 2.5 ÷ 30`).
22. **Milestone 6, interruptions edge case.** Run every row of the state table at least once in the fold and once in the rest. List rows whose owner is not built as "not run". No run leaves an active layer, hand target, sound, claim or camera offset 0.5 s after it ends. Reload at debt 1. Debt, sweat and pose are 0 and no old event fires. Stop the feature at debt 1 and confirm the body, camera and material match a build without it.
23. **Milestone 6, places.** `tools/things/exertion-feedback/places.mjs` opens the game, because rooms and walls exist only there. It samples 200 points where the controller's `canStand` is clear, with seed 138 and at least 40 indoors, and runs the clearance, slope and foot rules at eight headings each. In all 1,600 cases the chosen pose does not intersect static geometry. List the share that folds. View ten of them, including a doorway, a corridor, a glass wall, a staircase and the bench beside `walk.go(17.48, 67.57, 1.20, 0.32)`.
24. **Milestone 6, performance.** Nothing here has been timed, so all limits are chosen. First time one clearance test and one two-hand solve on Ralph, and test clearance less often if both together cost more than 0.20 ms. Then compare two 60 s live runs at 960 × 600, one with the item at debt 1 and sweat 1 and one without it, sprinting north and south for 2 s each on the live field. Repeat standing in the crowd at check 21's place. The harness replaces `performance.now`, so save the real one first. Median frame time grows by no more than 0.20 ms and the 95th percentile by no more than 0.40 ms. The item's own work, from `cost()`, has a median of at most 0.10 ms a step, and 0.25 ms while resting. Draw calls, triangles, textures and shader programs grow by 0. After 100 rests memory has grown by less than 0.1 MB.

## Out of scope

- The stamina meter, its costs, the drop to a jog, the refill and the "Getting tired" notice. These belong to `sprint-and-stamina`.
- Growth of the stamina maximum, which belongs to `fitness-skills`.
- Recorded breaths, grunts and shouts, which belong to `player-voice-efforts`.
- Tired or sweating residents, which belong to `state-driven-gaits` and `body-states`.
- Red cheeks, sweat drops and the shared wet skin model, which belong to `skin-and-eye-materials`, `body-states` and `wetness-dirt-and-washing`.
- Breath clouds in cold air, which belong to `steam-and-breath`.
- Heat stress, which belongs to `body-temperature`.
- Edge blur at low stamina, which belongs to `damage-feedback-overlays`.
- Aim mode, weapons, recoil and weapon spread. This item only offers an offset.
- A walking bob for a rested player, which belongs to `camera-feel-effects`.
- Collapse, fainting or any lost control from tiredness.
