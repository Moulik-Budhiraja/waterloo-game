# Crouch and sneak

## Summary

A press of C or Ctrl lowers the player into a crouch, and a second press stands them up again. The crouch is 1.20 m tall, walks at 1.0 m/s and can be heard from about 1.35 m instead of 5.8 m. When the way ahead is lower still, as it is under a table, the crouched player drops by themselves into a 0.62 m tuck on forearms and knees and crawls through at 0.8 m/s. A tap of Shift gives 1.5 seconds of quicker sneaking at 1.6 m/s, heard from about 3.7 m. Holding Shift stands up and runs. Distance covered while sneaking is reported to the fitness skills, which slowly make the steps quieter and faster. Most of the building work is in the furniture, because every table in the game has a solid box down to the floor today.

## References

I wrote this draft on 24 December 2026 on a computer that cannot run the game, a browser or Blender, and cannot play video. Web search was also unavailable, so I opened only pages whose address I already knew or found in this project. I timed no footage. Every value below marked "chosen" is a design choice, and the last checks ask a person to compare the feel with footage.

### How the benchmark game does it

- [Controls for GTA V, GTA Wiki](https://gta.wiki/w/Controls_for_GTA_V), opened 24 December 2026. On a PC, Ctrl turns stealth mode on and off with a tap. On controllers it is a press of the left stick. Tapping sprint while in stealth mode gives a stealth run. Holding sprint changes to a full sprint and cancels stealth mode. This spec copies all three rules.
- [Skills in GTA V, GTA Wiki](https://gta.wiki/w/Skills_in_GTA_V), opened 24 December 2026, last edited 24 May 2026. "Tapping the sprint key once while stealth walking will make the player go a little faster." The stealth skill rises by 1% for every 40 yards walked in stealth mode. It also rises with silent takedowns.
- The pages do not say that GTA V's stealth mode changes what the character fits under. The tables and low gaps come from the wishlist entry.

### Engine, browser and accessibility pages

- [UCharacterMovementComponent, Unreal Engine](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/UCharacterMovementComponent), opened 24 December 2026. It has a separate collision half-height and a separate maximum speed for crouching, and an option that keeps the base of the capsule in place by lowering its centre. This spec does the same.
- [beforeunload, MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event), opened 24 December 2026, last modified 26 October 2026. A page can ask the browser to confirm before it closes, but only after the user has interacted with it.
- [Keyboard Lock, WICG](https://wicg.github.io/keyboard-lock/) and [Keyboard.lock, MDN](https://developer.mozilla.org/en-US/docs/Web/API/Keyboard/lock), both opened 24 December 2026. A page can receive keys that the browser normally keeps, but only in a full screen that the page itself started, and not in every browser.
- [Avoid holding buttons down, Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/avoid-provide-alternatives-to-requiring-buttons-to-be-held-down/), opened 24 December 2026. It asks for a toggle wherever a button must be held.

### This project

- `src/things/player-controller/` is built. Its `resize` request keeps the feet in place and refuses when there is no room. Today it always tests the larger of the old and new shapes, so it also refuses to go down in some places. Its [spec](player-controller.md) says that this item must use it with its own shapes.
- [perception.md](perception.md) and `src/things/perception/senses.ts` give the hearing distances: 2 m for a `quietStep`, 6 m for a walk and 12 m for a run, measured in three dimensions from the listener's head. Nothing sends a `quietStep` today, and no footfall is a perception event.
- [fitness-skills.md](fitness-skills.md) and [settings-menu.md](settings-menu.md) are not built, and locomotion-gaits has no spec. Fitness-skills defines the skill's effect: `sneakNoise` falls from 1 to 0.8 and `sneakSpeed` rises from 1 to 1.25.
- [block-and-dodge.md](block-and-dodge.md) uses the same 1.20 m crown for a ducked fighter.
- [touch-hud-layout](touch-hud-layout.md) sets a least size of 44 by 44 pixels for a touch button. Its built service keeps an auxiliary place but does not publish it, and has no way to register a button.

I measured these project numbers with Node scripts that load the real room code and its collision barriers. None of them comes from the running game. The floor figures use barriers only. The controller also collides with every drawn triangle of a room, so the true gains can be smaller.

|Measured|Result|
|---|---|
|Rooms built|346 rooms in 211 venues, with no failure|
|Blocks 0.66–0.80 m high and at least 0.45 m deep, called "tables" below|2,416, from 86 places in the code|
|Share of these from the nine largest places|1,976, which is 82%|
|Floor the standing body can reach|327,580 m²|
|Extra floor at 1.20 m tall, with today's colliders|405 m²; 40 rooms gain more than 0.5 m²|
|Extra floor at 0.64 m tall, with today's colliders|1,565 m²|
|Extra floor at 0.64 m tall if every table were open|7,286 m², an upper limit because legs and closed fronts were ignored|
|Raised indoor barriers at least 0.6 m long|596 with a gap of 0.68–1.20 m and 493 with a gap of 1.20–1.74 m|
|Raised outdoor barriers with a gap of 0.50–1.74 m|246 above the plan's floor, of which 128 above the surface that `Physics.height` gives|

The player model is 1.86 m tall to the top of the hair, and its backpack reaches 0.346 m behind the spine. The movement capsule is 1.74 m tall and 0.29 m in radius. I posed the model's skeleton in Node to find the crouch and tuck sizes used below.

## Player experience

You are on foot behind somebody and press C. The body starts down on the next drawn frame, bends at the hips and knees, and settles in 0.30 s with the head up and looking ahead. The camera comes down with it. W, A, S and D now move you in short, soft steps with the ball of the foot landing first. The footsteps almost vanish.

If the person ahead gets away, tap Shift. You lean in and cover ground faster for a second and a half, and the steps can be heard again. Each further tap starts the 1.5 s again. If you need to get out, hold Shift. You rise and run without pressing C.

At a cafeteria table you just keep walking at the open end. A little before the table your hands go down, and you pass under the top on forearms and knees with the backpack just clear of the wood. The camera drops to look along the floor, so the table top does not cover you. When you come out you rise to the crouch by yourself. You stand only when you ask.

If you press C below something too low to stand under, the shoulders lift a little, the head tips up toward the obstacle and you stay down. Nothing pushes you out. Press again in the open and you stand.

Pressing C never locks you in place. Turning, looking, opening doors, picking things up and talking work in the crouch. Jumping, sitting down, getting into a car or throwing a punch stands you up first.

## Behaviour and numbers

### Three shapes

|Shape|Capsule|Height|Speed, trained 0%|Speed, trained 100%|Cycle of two steps|
|---|---|---|---|---|---|
|Stand|radius 0.29 m, half length 0.58 m|1.74 m|existing walk and run|existing|existing|
|Crouch|radius 0.29 m, half length 0.31 m|1.20 m|1.0 m/s|1.25 m/s|1.10 m|
|Quick sneak|same as crouch|1.20 m|1.6 m/s|2.0 m/s|1.40 m|
|Tuck|radius 0.29 m, half length 0.02 m|0.62 m|0.8 m/s|1.0 m/s|0.90 m|

- The radius never changes, because `posture()` in `requests.ts` accepts only 0.29 m. The least height it accepts is 0.58 m.
- 1.20 m matches the ducked fighter. 0.62 m is chosen from the furniture. The long table and the small square table in `src/furniture.ts` have undersides at 0.6445 m and 0.6385 m, the desk line has 0.656 m and the cafeteria row has 0.685 m. A tuck of 0.62 m clears the lowest by 18 mm.
- The speeds are chosen. The present walk is 1.93 m/s and the run is 5.8 m/s, so the crouch is about half a walk. If locomotion-gaits, which has no spec, changes the walk to about 1.4 m/s, the crouch is still slower than it. Steps come 1.82 times a second in the crouch, 2.29 in the quick sneak and 1.78 in the tuck.
- Acceleration uses the controller's rule: full speed of the current shape in 0.30 s, and a stop in 0.20 s. The present animation takes its step length only from `walkSpan` below 2.3 m/s, so give the quick sneak's 1.40 m as `walkSpan` while it lasts, not as `runSpan`. Ice, snow and wading keep their existing effect on top.
- Anything lower than 0.62 m belongs to `prone-crawl`.

### The key presses

1. C or either Ctrl key toggles the crouch when the key goes down. Key repeat does nothing.
2. On the press frame the pose starts to move. Going down, the capsule changes to 1.20 m when the drawn crown is at or below 1.20 m, about 0.25 s after the press, and the pose ends at 0.30 s. Speed changes at the press. These times are chosen. Each `resize` needs a new token and the session, generation and step from `readMotion()` in the same frame.
3. Going up, the item asks `resize` for the standing capsule on the press frame. If it is accepted the capsule grows at once and the body rises over 0.35 s, so nothing can move into the space while the body fills it. If it is refused the player stays down and the refusal cue plays: shoulders up 0.03 m and head tipped 12° toward the obstacle for 0.25 s. No text appears.
4. A second press during a change turns it round from the present pose. Time runs in proportion to what is left, and never jumps.
5. A press that is refused is spent. It is not remembered and played later. A press in the air is also spent, without the cue, because the controller changes shape only on the ground.

**Shift while crouched.** Read the Shift key and the touch Sprint button themselves, not `input.run`. The button can already be set to switch running on (`sprintToggle` in `Controls`), and a pushed stick also sets `input.run`. While crouched, the item clears `input.run` before the controller sees it. The quick sneak starts when Shift goes down with a movement key held. It lasts 1.5 s from that press, or for as long as Shift is held in a place too low to stand. If Shift is still down after 0.35 s and the standing capsule fits, the player stands up and runs. The 0.35 s limit is chosen. Another tap restarts the 1.5 s and does not add to it. Before milestone 3 a tap does nothing, and a hold already stands and runs.

**Space while crouched.** The item tick runs before the controller collects the input. If the standing capsule fits and there is the 2.05 m of headroom that the controller already asks for, the same press stands the player up and jumps. Otherwise the press is spent and the refusal cue plays. In a tuck, Space always gives the cue.

**Ctrl.** `src/input.ts` ignores every key pressed with Ctrl, so W would stop working while Ctrl is down. Its `KeyC` press would also reach the game from most text fields, since only E tests for them. Change `Controls` so that, while the player walks and no text field has focus, a held Ctrl does not block W, A, S, D, Shift, Space, C or E, or the left mouse button. Call `preventDefault` for these keys. A browser does not let a page stop Ctrl+W, which closes the tab. Therefore add a `beforeunload` listener when Ctrl goes down in walking play and remove it 0.5 s after Ctrl comes up. The browser then asks before it closes. If a full-screen button is ever built, it must also call `navigator.keyboard.lock(['KeyW','KeyA','KeyS','KeyD'])` where that exists. On a Mac, Ctrl with a click is a right click, so the click exception applies only outside macOS. Bus duty uses C for its own command and ignores Ctrl. The item does nothing while duty runs.

**Hold instead of toggle.** The setting `crouch.mode` has the values `toggle`, the default, and `hold`. With `hold`, C crouches while it is down and stands on release, or as soon after as there is room. Ctrl always toggles, so nobody is asked to hold Ctrl while pressing W. No settings screen exists yet, so until `settings-menu` is built only the saved preference and the QA control can change it.

**Touch and controllers.** On touch, a Crouch button of at least 44 by 44 pixels sits in the auxiliary place and shows whether the crouch is on. Milestone 6 must first make `touch-hud-layout/thing.ts` publish that rectangle, which it deletes from its bounds today. `block-and-dodge` needs the same change for its Guard button; whichever is built first makes it. A tap of the existing Sprint button gives the quick sneak and a hold of 0.35 s stands up and runs. Pushing the movement stick to its rim, which runs today, must not stand the player up; while crouched it gives only the normal crouch speed. `gamepad-support` calls the same functions from the left stick press.

### Order of the rules

When two things want the C press in the same frame, the first in this list takes it:

1. A menu, text field, phone app, map or bus duty that owns the keyboard.
2. `slope-slide`, when it exists, if the player is supported and faster than 3.5 m/s. Today the press goes on to rule 3 and the runner drops into a crouch, braking normally.
3. This item.

When a crouched player attacks, `sneak-takedown` is asked first, when it exists. If it does not take the attack, the player stands and the punch follows on the same press. If there is no room to stand, the punch is refused with the cue.

### The tuck

The tuck starts only from the crouch and only by itself. Once a frame, while crouched and moving:

1. Take the direction the player asks for. Probe the crouch shape forward by 0.25 m plus 0.30 s of the present speed. That is 0.55 m at 1.0 m/s and 0.73 m at 1.6 m/s.
2. If the crouch shape is clear, do nothing. If it is blocked, probe the tuck shape over the same path plus 0.30 m.
3. If the tuck is clear, start it. The pose takes 0.30 s and the capsule changes to 0.62 m when the drawn body is below that height, 0.25 s after the start. If the player reaches the obstacle earlier, the still taller capsule stops them there and the pose finishes.
4. If the tuck is blocked too, the player walks into the obstacle as they would standing up.

The player rises to the crouch when the crouch shape has fitted for 0.15 s both at the feet and 0.30 m behind them along the path. A tuck also ends in a crouch when C is pressed and the crouch fits, and a further press stands up. Shift taps do nothing in a tuck. Holding Shift does nothing until the crouch returns, and then the ordinary rule applies.

The tuck is not used on ground steeper than 15°, on stairs, where `Physics.wet` is true, or while the activity snapshot's `hands.hands` is 2. In those cases the crouch stays and the obstacle blocks. The angle is chosen. A phone or a cup in one hand is lowered to the floor side and kept.

A tucked body is about 1.4 m long, much longer than its capsule. Two extra spheres stop it passing through furniture:

- **Head:** radius 0.13 m, 0.33 m ahead of the capsule centre and 0.36 m above the floor.
- **Legs:** radius 0.15 m, 0.75 m behind the centre and 0.17 m above the floor. The leg sphere follows the path that the centre took, like a trailer behind a car.

Test both with `probeMove`, giving the sphere's centre, and the crouch and tuck shapes, giving the feet. Pass `filter(false)` from the controller's `support.ts`, or a rising floor counts as an obstacle. If the head sphere is blocked, the player stops as if the capsule had touched. The leg sphere never stops forward movement. If it is blocked while turning, the drawn legs fold in by up to 0.40 m. The drawn body points from the leg sphere to the centre. It therefore turns as the player crawls, at up to 120° a second when still. Today the controller turns the body toward any movement key, so `bindStance` also carries a flag that stops this turn. Moving backward then crawls backward at 0.4 m/s.

### Tables become open underneath

`Room.block` in `src/room.ts` makes each table from four barrier lines from the floor to the top. The controller also collides with the drawn triangles of the room's own mesh (`roomFaces` in `physics-and-ragdoll/world.ts`). A table drawn with `r.m.box`, such as the cafeteria row, therefore already has a solid top, legs and panels, and only the four lines keep a low body out. A table placed with `r.prop`, such as the workstation, is an instanced model that is not in that mesh. Only its four lines are solid, and inside them `canStand` would wrongly accept a player. Add this method:

```ts
Room.table(x, z, w, d, a, h, {
  under,          // underside of the lowest drawn cross piece, metres above the floor
  legs?,          // instanced tables only: [x, z, radius][] in table space
  panels?,        // instanced tables only: [x1, z1, x2, z2, bottom, top][]
})
```

It does three things:

1. It registers the same four lines in the same order, with the same radius, partition and top, but starting at `under` instead of 0.21 m below the floor.
2. For an instanced table it registers legs and panels as barriers with a new flag `detail: true`, taken from the drawn model. They are added after the room's last present barrier, because damage keys use each barrier's order number. `damage-model/catalogue.ts`, `perception/scene.ts` and `audio-system/geometry.ts` must skip `detail` barriers. Without that each leg becomes its own damage part, and a 0.04 m leg blocks sight and sound like a wall.
3. It adds the table's rectangle and underside to a new `Slabs` grid, with a link to the four lines. A slab and its `detail` barriers stop counting while the damage model has marked those lines `breached`.

`roof()` in the controller's `support.ts` takes the lowest of the building roof, the soffit and any slab whose underside is above the feet at that point. `step.ts` has its own private `roof()` and `feet.ts` works out its own ceiling, so both must change to the shared one. A capsule with its centre under a slab therefore has a ceiling. `Physics.cameraLimit` must not read the slabs. A standing player beside a table would otherwise lose the camera to the table's height.

Residents, dogs, the standing player and standing navigation see the same raised box and must not change. Navigation, `src/study.ts`, crowd browsing, `perception/population.ts`, `room-plates/support.ts` and `src/porter-practice.ts` all test bodies tall enough to meet it, and a dog is tested at 0.80 m. Shorter tests do change: sight, sound and a thrown object can now pass below an open table, a dropped bag (0.38 m) can lie under one, and falling bodies can slide beneath one.

Sort the 86 places by what is drawn, not by name:

|Place in the code|Tables|Underside|Decision|
|---|---|---|---|
|`study.ts:77` workstation|695|0.6445 m|Closed. Its own drawn chair fills the opening and a back panel hangs down to 0.472 m.|
|`west-college.ts:54` desk line|419|0.656 m|Open from the front, closed by chairs behind|
|`math-teaching.ts:130`|194|about 0.709 m|Open to the panel, which hangs from 0.70 to 0.44 m|
|`davis.ts:137` hood|189|none|Closed; the sides are drawn solid|
|`health-furniture.ts:24`|145|by type|Read each type|
|`west-furnish.ts:118` cafeteria row|144|0.685 m|Open at both ends, legs of 0.039 m|
|`west-grebel-dining.ts:20` round table|87|0.68 m|Open, one centre post; six chairs close most gaps|
|`life-dining.ts:103`|61|0.697 m|Open around pedestals|
|`eng-study.ts:26`|42|0.678 m|Open, leg frames near the ends|
|77 other places|440|by type|Read each one|

A table is closed when its drawn sides, cabinet, panel or attached chair leave no opening at least 0.60 m wide and 0.63 m high. It then keeps `Room.block`. A table with an underside below 0.63 m, such as a coffee table, is also closed. Chairs keep their present solid blocks. No drawn furniture changes.

### Low spaces that should stay shut

A shorter body can reach places that no one finished, such as the inside of a stair base. Until milestone 2 is done, a crouched player may move only where the standing capsule also fits, except in the QA lab. A flag called `lowSpaces` holds this rule. Milestone 2 turns the flag off for the crouch height. The tuck may start only where the probe meets a registered open table, until milestone 5 turns that limit off.

`tools/things/crouch-and-sneak/audit.mjs` fills the floor of every room on a 0.10 m grid from its largest standing area, at 1.74, 1.20 and 0.62 m, then does the same outdoors around each raised barrier. It must test with the controller's `canStand` over `liveWorld`, as `tools/things/player-controller/routes.mjs` already does in Node, so that drawn triangles count. It lists every newly reached area larger than 0.05 m². Each one gets a line in `src/things/crouch-and-sneak/spaces.json`:

- `open`: finished space with a floor, a ceiling and drawn sides that looks right from inside.
- `shut`: the item adds a low barrier along the opening, exactly where the drawn face is, or where the drawn gap is less than 0.62 m.
- `finish`: the opening is drawn as passable but the space behind is bare. The builder adds the missing faces with the building's own materials and then marks it `open`.

The checker fails when an area has no line, or when a player at any height reaches a point outside every room or terrain floor.

### Noise

Each footfall is published as a sound at the foot, with `kind: 'quietStep'` or `'walk'` or `'run'` and its own range in `R`. Perception's `Sound.R` already overrides the range of a kind. An unknown kind must never be sent. A person hears it when the distance from their head, plus the existing losses for walls, rain and snow, is within the reach R.

|Movement|Reach R, 0% skill|Along flat ground, standing listener|R, 100% skill|Along the ground|
|---|---|---|---|---|
|Crouch or tuck|2.0 m|1.35 m|1.6 m|0.61 m|
|Quick sneak|4.0 m|3.72 m|3.2 m|2.84 m|
|Walk|6 m|5.81 m|6 m|5.81 m|
|Run|12 m|11.91 m|12 m|11.91 m|

The ground distances are √(R² − 1.48²), because a standing listener's head is 1.58 m up and the step sounds at 0.10 m. For a seated listener with the head at 1.15 m, a crouched step reaches 1.70 m and a quick one 3.86 m. The 2 m reach already exists as `quietStep`. The 4 m reach is chosen between it and the walk. Standing still makes no step sound.

What the player hears follows the same order. `Stage.foot` in `src/sound.ts` has no stance today. Add one argument, passed by `Sound.tick`, that multiplies the present gain by 0.30 for a crouched step and 0.60 for a quick one. `Sound.landing` keeps its own call and gain. In a tuck, play a soft cloth and palm sound at 0.25 of a walking step on each hand and knee. The gains are chosen. A surface keeps its own sound and factor.

`noise-and-visibility-profile` will later add surfaces, clothing and light. Until then this item publishes the reach above and does not guess at gravel or carpet.

### A smaller shape

Perception multiplies sight distances by a visibility `V` from 0 to 1, which each sampled point can already carry. Take it from the outline of the capsule, 2rh − (4 − π)r², rounded to two places:

|Shape|Outline|V|Movement seen in full light|Appearance|Face|
|---|---|---|---|---|---|
|Stand|0.937 m²|1.00|40.0 m|20.0 m|10.0 m|
|Crouch|0.624 m²|0.67|28.1 m|13.4 m|6.7 m|
|Tuck|0.287 m²|0.31|15.2 m|6.2 m|3.1 m|

The movement distance is 4 + 36V in full light. Light, weather and glass multiply V as well. Indoors the light comes from the room's light map, and is 0 where none is loaded, so there only movement within 4 m is seen. Tables, walls and hedges block a sight line only if they stand between the eye and the sampled points, so the points must follow the body. Publish the face and torso points from the posed Head and Chest bones. In the crouch the face is near 0.95 m and the torso near 0.75 m. In the tuck they are near 0.38 m and 0.32 m. The standing values, 1.58 m and 1.38 m, stay as they are.

Put these values on the player as `Walker.sneak`, which is undefined while standing. Perception reads it and keeps its present numbers when it is undefined. Perception cannot fetch this item as a service, because this item requires perception and a loop of requirements stops every feature.

Three places in `src/things/perception/actions.ts` judge the player's body: `following`, `prepare` (who saw a theft, a blow or a car entry) and `stationActions(…).sees` (the police at the station). All three use the published points and V. Only `following` uses footsteps, and it sends a steady walk or run sound, not single footfalls. Keep it steady and give it the present reach as `R`, or its timer would restart between steps.

This is what `following` does today, from `before()` in `src/connections.ts`. A resident on a walking route notices a player who is behind them, faster than 0.65 m/s, within 4 m and going the same way. After more than 8 s without a break they hurry on for 14 s (`crowd.flee`). They call out and lose trust only if they also recognised the player's face, which a person looking ahead cannot do. A walking player is always heard inside 4 m, since 5.81 m is more than 4 m. A crouched one can now follow at 2 m unheard.

There is no meter, no icon and no vignette. The indicator for being noticed belongs to `noise-and-visibility-profile`.

### Practice

Count horizontal metres that the controller really moved while crouched, quick or tucked and supported. Moving on a vehicle, being pushed, falling and walking against a wall count nothing. Report the running total with `practise('sneak', session, metres)` at least once a second and never more than 12 m at a time, using a new session ID for each crouch, and call `end(session)` when the player stands. `fitness-skills` turns 36.576 m, which is 40 yards, into 1%. A full skill is 3,658 m, about 61 minutes at 1.0 m/s. `fitness-skills` is not built, and `ctx.get` throws for a service that is not in `requires`, while an unknown name in `requires` stops every feature. So the item reads both factors and sends its reports through one small object, `practice`, which by default returns 1 and does nothing. When `fitness-skills` ships, add it to `requires` and connect the object. Read the factors when a crouch starts and then once a second, so a gain never changes speed inside a step.

### Pose

The pose is a layer over the walking animation and it blends by a number from 0 to 1 for each shape. Hips, knees and feet use the present leg lengths of 0.423 m and 0.411 m.

- **Crouch.** Knees bend about 120°, the trunk leans 50° and the head lifts 35°. In my Node pose this puts the top of the hair at 1.204 m, the hips at 0.50 m and the eyes at 0.95 m, so lower the hips by a further 0.01 m to keep the crown at or below 1.20 m. That pose also puts the head 0.41 m in front of the feet, so move the hips 0.18 m back. The front of the body must then be no more than 0.44 m ahead of the feet and the backpack no more than 0.42 m behind.
- **Steps.** The knees stay bent. The foot lifts 0.09 m, comes down on the ball first and rolls to the heel in 0.12 s. The crown rises and falls by no more than 0.02 m. The hands hang in front of the knees and swing 10° each way. In the quick sneak the trunk leans 6° more and the swing grows to 20°.
- **Near a wall.** If a sphere of 0.13 m at head height would touch within 0.44 m ahead, slide the drawn body back by up to 0.15 m and lift the trunk by up to 10° if the ceiling allows. No part of the face may pass through a wall.
- **Tuck.** The trunk is level with its axis at or below 0.27 m, because the backpack adds 0.346 m above it: 0.27 + 0.346 = 0.616 m. The upper arms point forward and out, forearms on the floor. The thighs are spread and the knees take turns. My first tuck poses reached 0.636–0.646 m and put knees up to 0.05 m into the floor, so the builder must adjust them with the measuring tool. Place forearms, knees and toes on the real floor height, and never under it.
- **Idle.** In the crouch the player breathes, shifts weight every 6–9 s, and the head follows the camera within 60°. In the tuck the head follows within 40°.

Use the skinned mesh, with backpack and hair, for every height above. A bone height is not enough. Use `outline(mesh)` from jump-and-landing's `reception.ts`. It is private today and returns only `low`, `near` and `far`, so export it and add `high`.

### Camera

The focus is 1.38 m above the feet today. It becomes 1.02 m in the crouch and 0.50 m in the tuck, blended with the pose. Lower three other heights in `src/camera.ts` by the same amount: the start of the `viewCast` line (1.374 m), the point that `lookAt` aims at, and `headRoom`, which lifts a short boom by up to 0.21 m and must be 0 in the tuck. Without them the lens still aims at a standing head or rises into the table. Distance, shoulder and look speed do not change, and the player's own pitch is kept.

Under a slab the table top would come between the lens and the body. While the capsule centre is under one, limit the drawn pitch to

`atan((underside − 0.05 − 0.50) / distance from the player to the slab's edge along the boom)`.

At the middle of a 2.547 m cafeteria row this gives atan(0.135 / 1.2735) = 6.1° when looking along the table and atan(0.135 / 0.4355) = 17.2° when looking across it. The limit eases in over 0.25 s. It eases out over 0.40 s to the pitch that the player chose. Looking up from below stays free. `Person.visibility` hides the player when the lens is nearer than about 1.2 m. That rule stays, so a boom shortened by chairs can show the floor and no player. The lens still stops at walls and never goes below its present 0.23 m above the floor.

### Performance

- At 60 steps a second on Ralph, an Apple silicon Mac mini, the item may use at most 0.05 ms a step while standing and 0.25 ms while tucked, at the 95th percentile over 1,800 steps. These limits are chosen. Nothing was timed, so milestone 4 must first measure one capsule probe under the REV table and lower the number of probes if five cost more than 0.20 ms.
- At most five shape probes a frame, none while standing except on a press.
- Only instanced tables gain legs and panels. How many of the 1,721 tables other than the workstations are instanced has not been counted. If all were, at six each, that would be about 10,300 barriers in the whole map. Building a room may take at most 1 ms longer and standing navigation at most 3% longer than before.
- No new textures and no new draw calls, except faces added to `finish` places.

## States and edge cases

- **Refused resize.** The controller returns `blocked` (a solid touches the shape), `ceiling` (the roof value is too low) or another reason and keeps the old capsule. The pose must go back to match. `denied` is different: it comes while a menu is open or an action holds the player. Then hold the pose and ask again on the first frame that allows it. The drawn body and the capsule may never disagree by more than one step after a refusal.
- **The ceiling comes down.** If a moving object leaves less than 1.20 m above a crouched player, use the tuck if it fits. Today `resize` would refuse, because it tests the larger shape. Change it to test only the smaller one when the radius is the same: that volume always lies inside the old one. Otherwise the controller's present rule for a blocked body decides.
- **Steps and short drops.** A crouch survives a step of 0.20 m and a fall with a soft landing. A landing of the kind `roll`, `hard`, `injury` or `down` ends it, because jump-and-landing owns those poses.
- **Edges.** Crouching does not stop the player from stepping off an edge.
- **Other actions.** Sitting, driving, riding, swimming, climbing, a fight pose, a hold, travel and arrest all end the crouch before they start. Seats, vehicles, lifts, swimming and travel already do: each calls `Walker.teleport`, which runs the controller's `reset` and gives back the standing capsule at a place chosen for standing. Other actions have no way to be refused by an item today. Add an optional `veto(intent)` that `can` in `player-activity-state/index.ts` asks for `sit`, `enter`, `fight` and `jump`. It answers from a fit test made at most once a frame. If the standing capsule does not fit, the action is refused and says nothing beyond its normal refusal. An arrest or a fall never waits.
- **Swimming depth.** The only water a player enters today is the swimming cove, where the swim start resets the shape. If `wading-and-mud` adds a depth, water that reaches 0.80 m above the floor stands the player up, because the crouched face is near 0.95 m.
- **Carrying.** An object that uses both hands allows the crouch at 0.8 of its speed and refuses the tuck. Carrying a person, from [carry-people-and-animals.md](carry-people-and-animals.md), refuses the crouch.
- **E while low.** Doors, pickups and talk work in the crouch with the present reach. The resolver tests its sight line from 1.374 m above the feet, so it must use the crouched face height instead, or a low wall that hides the player would not block a prompt. In the tuck only prompts that say `low: true` appear, so nobody sits on a chair from below it. That field is new and no prompt sets it yet, so at first the tuck shows none.
- **Phone and menus.** Opening a menu, losing focus or hiding the page does not change the crouch. It does clear held keys, including Ctrl and its `beforeunload` listener. With `crouch.mode` at `hold`, losing focus counts as a release.
- **Teleport, respawn and reconnect.** The controller's `reset` puts the standing shape back without a fit test and raises its generation. Walking through a building door does not call it, so the crouch continues indoors. The item sees the new generation, drops the pose without blending and forgets every pending request.
- **Late results.** A resize asked during a motion event is queued and answers `ok` before it has run. Ask only from the item tick, and compare `readMotion().shape` afterwards. A trailing or repeated `end` of a practice session does nothing.
- **Saving.** The crouch is not saved. The game does not save the player's position today either: every load starts standing at the normal start, so nobody can load inside a table. `standSpot()` is a hook for the item that adds a saved position. It gives the last place, heading and level where the standing capsule fitted on the ground, updated each frame while standing and every 0.25 s while crouched with room above.
- **A failure in this item.** An error in any feature's `setup` stops every feature, and the map does not open. So `setup` takes its hooks last and undoes them all if one is refused. The tick is called from `src/main.ts`, outside the host's protection. It must catch its own errors, log one, put the standing shape back where it fits, release every hook and stay off until the page reloads.
- **Trapped.** If a tucked player cannot move in any of eight directions for 3 s while holding a movement key, and the crouch does not fit, move them to `standSpot()` with the controller's `transfer`, which tests the standing capsule there. Record each case as an audit failure in QA.
- **Pause and slow frames.** Times use `Walker.elapsed`, which stops with the game. The controller itself moves in steps of 1/120 s, two in a normal frame, and sweeps the current capsule in each, so a slow frame never skips a wall.
- **Reduced motion.** When the browser asks for reduced motion (`prefers-reduced-motion`, the only such setting today), the focus moves without overshoot and the refusal cue moves only the head.

## Interfaces

Item code goes in `src/things/crouch-and-sneak/`, tools in `tools/things/crouch-and-sneak/`. No Blender asset is needed: the pose works on the existing player skeleton.

```ts
type Stance = 'stand' | 'crouch' | 'tuck'
interface Crouch {
  read(): {stance: Stance; target: Stance; blend: number; quick: boolean
           height: number; crown: number; visible: number
           reach: number; face: Vec3; torso: Vec3; generation: number}
  request(owner: string, stance: Stance): {ok: true} | {ok: false; reason: string}
  toggle(source: 'key' | 'touch' | 'pad'): void
  tapSprint(): void
  intercept(owner: string, on: 'press' | 'attack', take: () => boolean): () => void
  standSpot(): {x: number; y: number; z: number; heading: number; level: number}
  subscribe(listener: (event: CrouchEvent) => void): () => void
}
// events: start, stance, refused, quick, footfall {x, y, z, reach}, end
```

Listeners run after the tick, each in its own `try`. `request` answers `{ok: false, reason: 'stance'}` for an unknown shape and `'owner'` while another owner holds one. `thing.ts` requires `player-controller`, `player-activity-state`, `jump-and-landing`, `interaction-arbitration`, `perception` and `touch-hud-layout`, which are all built.

|Existing file|Change|
|---|---|
|`player-controller/controller.ts`, `drive.ts`, `step.ts`|Add `bindStance('crouch-and-sneak', {walk, run, walkSpan, runSpan})`. It replaces the target speeds and spans and can stop the turn, while acceleration and coatings stay on top. Change `resize` as described above. `bindGaits` cannot be shared because locomotion-gaits owns it alone, and `Walker.pace` cannot be used because it cancels jumps and is reset each step.|
|`player-controller/support.ts`, `step.ts`, `feet.ts`|Read the slabs. While crouched or tucked, skip `fitCrown`, which bends any head below a 1.94 m ceiling as if it stood. Turn off the rest of the standing foot solver in the tuck.|
|`src/input.ts`|C, Ctrl, the tap and hold of Shift, the Ctrl exception and its `beforeunload` listener|
|`src/main.ts`|Tick the item after `controls.tick` and before both `life.step` calls, the normal one and the one for an isolated test or door; pass its blend to the camera and the pose; ask `intercept` before `city.punch`|
|`src/camera.ts`|A stance input with the four heights and the pitch limit|
|`src/people.ts`|A `lowPose` hook that runs after `evaluate` and before `fitSoles` and `reception`, so a landing still wins. The name `stance` is taken: it holds the foot shift on stairs.|
|`src/sound.ts`|The step gain|
|`src/things/perception/actions.ts`|`following`, `prepare` and `sees` for the station use `Walker.sneak`|
|`interaction-arbitration/index.ts`, `player-activity-state/index.ts`, `touch-hud-layout/thing.ts`|The sight line start and `low`; `veto`; the auxiliary place|
|`src/room.ts`, `src/physics.ts` and the 86 table places|`Room.table` and the `Slabs` grid|
|`physics-and-ragdoll/world.ts`, `perception/scene.ts`, `audio-system/geometry.ts`, `navigation/rooms.ts`, `damage-model/catalogue.ts`|Confirm that each reads the raised base correctly, and that perception, audio and damage skip `detail`. Damage keys must be the same before and after.|

Run the present tests for the player controller (`src/things/player-controller/ownership.test.mjs` and `tools/things/player-controller/`), physics, perception, damage model, navigation, interaction, jump-and-landing and touch layout after every milestone. The ownership test already calls `resize` as `crouch-and-sneak` and must keep passing.

|Item that will use this|Hook it gets|
|---|---|
|`prone-crawl`|`request` from a tuck, the `lowSpaces` list, and gaps marked lower than 0.62 m|
|`hiding-spots`|`read()`, `standSpot()`, and the slab under which the player is|
|`slope-slide`|`intercept('slope-slide', 'press', …)`, then `request` when the slide ends|
|`sneak-takedown`|`intercept('sneak-takedown', 'attack', …)` before the player stands|
|`noise-and-visibility-profile`|`footfall` events, `visible`, `reach` and the two body points|
|`pet-and-feed-animals`|`request('pet-and-feed-animals', 'crouch')`, released when the scene ends|
|`fitness-skills`|Calls to `practise` and `end`|
|`gamepad-support`|`toggle('pad')` and `tapSprint()`|
|`traversal-markup`|The slab rectangles and the `spaces.json` openings|

Until settings-menu is built, keep `crouch.mode` in the item's own saved record (`scope: 'device'`) with the default `toggle`. If the touch layout has no free auxiliary place, a fight's Guard button wins and the Crouch button returns after the fight.

**Test control.** `walk.crouchQA`, present only with `?qa`, offers `reset({place, stance, skill})`, `key(code, ms)`, `move(x, z, ms)`, `read()`, `trace()`, `measure()`, `scene(boxes)`, `slab(rect)`, `listener(at)`, `follow(gap)`, `skills(noise, speed)`, `mode(value)` and `record('wide')`. It is built with milestone 1 and grows with each one. `scene` adds each box to the test's solid bodies and to `Physics.outdoor`, because perception does not see the controller's lab boxes. `measure()` gives the highest, lowest, foremost and rearmost point of the skinned mesh. `trace()` gives each event with its frame number.

## Coverage

- **On foot, everywhere.** The crouch works outdoors and in all 346 rooms, on every surface, in every season and weather.
- **Tables.** All 2,416 tables from all 86 places are decided and listed. None is left with an unexplained block. Tables built later must call `Room.table` or `Room.block` on purpose; the checker reports a new block of table size that is in no list.
- **Low gaps.** All 1,089 raised indoor barriers and all 246 outdoor ones counted above are tried by the audit. The 40 rooms that gain more than 0.5 m² at 1.20 m come first. The largest are E2 level 2 with 65.9 m², BMH level 1 with 46.2 m² and E2 level 1 with 34.5 m².
- **Kitchener.** Streets and rooms that open later go through the same audit when they are added.
- **Characters.** Only the player crouches in this item. The pose function takes any `Person`, so `pet-and-feed-animals` and searchers can use it later.

## Art direction

- A crouch should look like a person who does not want to be heard: weight over the feet, eyes forward, slow hands.
- Feet stay planted. A planted foot may slide at most 0.02 m, measured at the ball.
- The height of the head stays almost level while walking.
- In the tuck, forearms and knees really touch the floor and the elbows leave it one at a time. The backpack must clear the table top.
- Clothing, hair and the backpack stay the same.
- `Person.pose` has a reduced form (`detail` false), which the player never uses today. The low pose keeps the same outline in it: crown within 0.02 m, hands and feet within 0.03 m.

## Milestones

```json
[
  {
    "title": "A crouch on C or Ctrl",
    "goal": "C or Ctrl lowers the player to a 1.20 m crouch that walks at 1.0 m/s with its own pose and camera height, and stands up again only where the standing body fits."
  },
  {
    "title": "Low gaps open and unfinished ones shut",
    "goal": "The crouch passes under anything higher than 1.20 m in every room and outdoors, and an audit proves that no 1.20 m or 0.62 m body can reach unfinished space."
  },
  {
    "title": "Quiet steps, a quick sneak and a smaller shape",
    "goal": "A tap of Shift gives 1.5 s of faster, louder sneaking, holding it runs, and residents hear and see a crouched player from shorter distances that practice slowly reduces."
  },
  {
    "title": "Crawling under the cafeteria tables",
    "goal": "A crouched player drops into a 0.62 m tuck by themselves at an open table, crawls below all 144 cafeteria-row tables in full camera view, and rises to the crouch on the far side."
  },
  {
    "title": "Every table and low gap on the map",
    "goal": "All 2,416 tables from 86 places are opened to match their drawn legs and panels or recorded as closed, and the tuck works at every approved gap without changing how residents walk."
  },
  {
    "title": "Touch, settings, interruptions and feel",
    "goal": "The touch Crouch button, hold setting, `standSpot` hook, every interruption, reduced and full detail, the time budget and a comparison with footage all pass across the map."
  }
]
```

## Acceptance checks

### Common setup

No check has been run, because nothing here is built. Run on Ralph with `node tools/things/crouch-and-sneak/check.mjs N ../proof`, where N is the milestone.

- `check.mjs` and `audit.mjs` do not exist. Milestones 1 and 2 build them, starting from `tools/things/jump-and-landing/check.mjs`. Use its capture-harness `prime` and `settle` with `when: '2026-06-16T12:00:00-04:00'`, `seed: 138`, `sky: 'Clear'` and `viewport: [960, 600]` on `?qa`. These fields set the game's date, clock and weather; replacing `Date.now` alone does not. No saved data, frames of 1/60 s, both skill factors 1 unless a check says so. Wait for `walk.things.ready`, call `walk.freeze()` and clear the controls before each check. Steps below are frames.
- **Field:** feet at (588.2, −2.1355, 172.3), yaw 0, forward is −Z. This is `F`, the controller's present test field, reached with `walk.controllerTest.reset('F', boxes)`. The wide view has its eye at (595.2, 3.8645, 177.3), looks at (588.2, −1.1355, 170.3) and has a 55° field of view.
- **Lab beam:** a box at (588.2, −0.6855, 169.30) with half sizes (2, 0.15, 0.15). Its underside is 1.30 m above the floor. A standing body stops with its centre at z = 169.30 + 0.15 + 0.29 = 169.74.
- **Table:** in REV, level 1, floor 2.884 m, the cafeteria row centred at (−984.115, −33.720). It is 2.547 m by 0.871 m, with its underside at 0.685 m. Start S is (−986.057, −32.031) and end T is (−982.173, −35.409), each 1.30 m beyond a table end. The yaw from S to T is −0.8549. The barriers show standing room at both ends.
- **Views:** "Both views" means one picture from the player's own camera and one from a separate wide camera, which must not move the player's camera. At the table the wide eye is 3.0 m to the side of the table's centre and 1.4 m up, at 65°. Move it along the aisle if a chair hides the player, and record the new place.
- Times have a tolerance of one frame, 17 ms. Distances have a tolerance of 0.03 m unless given.

1. **Milestone 1, down and up.** In the field press C at step 0 and again at 60. Expect the pose to change in the next drawn frame, the capsule to be 1.20 m from about step 15 and the pose to end at step 18. After the second press expect 1.74 m on that step and the pose to end at step 81. Capture both views at steps 0, 6, 12, 18, 60, 66, 72 and 81. `measure()` must give a crown of at most 1.20 m at step 18, and no point below the floor by more than 0.005 m.
2. **Milestone 1, speed.** From rest, crouch, wait 60 steps and hold W for 3.0 s. Expect 1.0 × (3.0 − 0.15) = 2.85 m and a steady 1.0 m/s. Count 1.82 footfalls a second. A planted foot slides at most 0.02 m. Repeat backward, to the side and on a lab box tilted by 15°.
3. **Milestone 1, the beam.** Place the lab beam. Walk standing into it and expect a stop at z = 169.74. Go back, crouch and hold W for 3.15 s. Expect the centre at z = 169.30, directly under the beam, and rest at 169.20 after the 0.10 m of braking. Press C. Expect `refused` with `blocked`, a 1.20 m capsule, no change of position and the cue. Walk on 1.0 m, press C and expect to stand. Capture both views at the refusal. No drawn point may enter the beam.
4. **Milestone 1, keys.** With Ctrl held for 2 s, press W and expect movement. The crouch toggles once, on the Ctrl press. A `beforeunload` listener exists while Ctrl is down and is gone 0.5 s after release. In a text field, C types a letter and nothing crouches. Hold C for 3 s and expect one toggle. Press C at steps 0 and 6 and expect the pose to turn back from where it is with no jump over 0.02 m in a frame.
5. **Milestone 1, jump and wall.** Crouch in the open and press Space. Expect standing height and take-off from one press. Under the beam expect no jump. In the air press C and expect nothing. Then crouch facing a 2 m high lab box at contact. Expect no point of the face beyond the wall. Capture both views.
6. **Milestone 2, the audit.** Run `audit.mjs`. It runs in Node. Expect 346 rooms with no build failure, a line in `spaces.json` for every new area larger than 0.05 m² at 1.20 m and 0.62 m, and no reachable point without a floor. The areas marked `open`, `shut` and `finish` must add up to the full list. Add one false gap to a copied room and expect the audit to fail.
7. **Milestone 2, real places.** Stand in the three rooms with the largest gains and at B1 level 1, at (−111.722, −104.916), where the barriers show a 1.412 m gap 3.88 m long. First confirm that its underside is drawn at that height. Crouch through or against each opening. Where it is `open`, look round inside in four directions and expect finished surfaces and no sky. Where it is `shut`, expect to stop at a drawn face. Capture both views at each.
8. **Milestone 2, outdoors.** Follow a recorded route around all 246 raised outdoor barriers, with the audit choosing the points and listing those that no player can reach. Expect no fall below the terrain and no `repair` event. Capture both views at five barriers chosen with seed 138.
9. **Milestone 3, the tap.** Walk crouched at a steady 1.0 m/s, tap Shift for 100 ms and measure 3.0 s from the press. Expect 1.6 m/s within 0.12 s, a return to 1.0 m/s between 1.50 and 1.58 s, and 3.89 m in all, against 3.00 m without the tap. Tap again at 1.0 s in a second run and expect the return at 2.5 s. Capture both views at 0.75 s.
10. **Milestone 3, tap or hold.** In Node, with 60 frames a second, a Shift press of 333 ms stays a tap and one of 367 ms stands up. In the page, hold Shift with W for 2 s and expect the standing capsule at 0.35 s and then the ordinary run. Under the beam hold Shift and expect 1.6 m/s, the crouch and no standing until the beam is passed.
11. **Milestone 3, hearing.** In Node, place a standing listener facing away on flat ground with no wind, rain or background sound. Expect the crouched step heard at 1.34 m and not at 1.35 m, the quick step at 3.71 and not at 3.72 m, the walk at 5.81 and not at 5.82 m. With the skill at 100% expect 0.60 and 0.61 m, and 2.83 and 2.84 m. Quiet steps must also sound quieter in the recording: the crouched step's gain is 0.30 of the walking one.
12. **Milestone 3, following.** `follow(2.5)` picks the first resident in `crowd.selected` on a straight outdoor stretch of 20 m or more with `route.moving` above 0.5, puts the player 2.5 m behind with the same heading, and changes only that resident's route clock to hold the gap within 0.1 m. If there is none, the check fails and says so. Walking upright for 12 s, expect the resident's ID in `crowd.flee` after 8 s, and no call, warning line or loss of trust, because the face was never seen. Crouched, expect nothing. With a tap of Shift every 1.4 s, expect the hurry again. Capture both views at 6 s.
13. **Milestone 3, sight.** In Node, in full light, expect limits for movement of 40.0, 28.1 and 15.2 m for the three shapes. In the page a standing watcher faces the player from 8 m. Use `scene` to put a wall 1.10 m high across the line, 1.0 m from the player. The line from the watcher's eye passes the wall at 1.41 m to a standing torso, and at 1.03 and 0.85 m to a crouched face and torso. Expect a standing player to be seen and a crouched one not. A wall halfway would hide neither. The published face and torso points must lie within 0.05 m of the posed bones.
14. **Milestone 3, practice.** With a stand-in `practice` object, sneak 40 yards (36.576 m) and expect reports that rise to 36.576 ± 0.05 m in one session, then one `end`. Push against a wall for 5 s, fall 1 m and stand on a driven lab plate moving at 1 m/s. Expect no added metres. Set the factors to 0.8 and 1.25 and expect 1.25 m/s and a reach of 1.6 m. Remove it and expect 1.0 m/s and no error. If `fitness-skills` is built by then, repeat with the real one.
15. **Milestone 4, through the table.** At S face T, crouch and hold W. Expect the tuck to start after 0.45 m, about 0.60 s from the start, a steady 0.8 m/s, a rise to the crouch at about 5.74 s, and T reached at about 6.33 ± 0.20 s. The path is 5.147 m. The capsule may touch no leg. `measure()` must stay at or below 0.62 m and never pass through the table while under it. Capture both views at 0.6, 0.9, 2.5, 4.5, 5.7 and 6.3 s.
16. **Milestone 4, the camera below.** Stop at the table's centre. Turn the camera a full circle in 8 steps at the highest pitch. Expect a drawn pitch of at most 6.1° along the table and 17.2° across it, and the head or back visible in every normal picture in which the lens is more than 1.3 m from the player. Leave the table and expect the chosen pitch back in 0.40 s. Stand beside the table and expect the camera to behave exactly as before this item.
17. **Milestone 4, stuck and turning.** Under the centre press C and expect the cue and no change. Press Space and expect the same. Crawl backward for 1 s and expect 0.38 ± 0.03 m after braking. Try to leave between two chairs and expect to stop without shaking or a repair. Turn on the spot and expect no foot or knee through a table leg. Capture both views.
18. **Milestone 4, all cafeteria rows.** For all 144 rows, compare `under` and the legs with the drawn mesh and expect 0.005 m or less of difference. 107 rows have standing room 1.30 m beyond both ends, as at S and T, and all 144 have it 0.60 m beyond. A simulated crawl must pass from end to end at every row. Then repeat check 15 at five of the 107, chosen with seed 138.
19. **Milestone 5, every table.** The checker must list 2,416 tables at 86 places, each open or closed with a reason. For each open one, sample the drawn mesh every 0.05 m. No drawn part below the slab may be missing from the controller's solid bodies by more than 0.02 m. Take both views of one table from each of the 86 places. Two people must agree that each closed one looks closed.
20. **Milestone 5, nobody else changes.** Compare standing navigation, seats, resident paths over 10 minutes with seed 138, and damage-model keys before and after. All must be identical. Push a limp body at an open table and expect it to pass below or rest against a leg. Put a standing player beside each of the nine main types and expect the same stop position within 0.001 m.
21. **Milestone 5, other low gaps.** Place a lab box with its underside at 0.90 m in the field and expect the tuck, with no table there. At 0.61 m expect to be stopped. On a 16° slope and with a two-handed object expect the crouch to stay. Then crawl through ten approved gaps chosen with seed 138 and capture both views in each.
22. **Milestone 6, touch and settings.** On a 390 × 844 touch view expect a Crouch button of at least 44 by 44 pixels that overlaps no other. Push the stick to its rim while crouched for 2 s and expect 1.0 m/s and no standing. Tap Sprint and expect 1.6 m/s. Set `mode('hold')`, press C for 1 s under the open sky and expect to stand on release; do the same under the beam and expect to stand 0.15 s or less after leaving it. Capture both views in portrait and landscape.
23. **Milestone 6, interruptions.** From a crouch, and again from a tuck under the table, trigger sitting, driving, a fight, a fall, an arrest, teleport, page blur and a menu. Expect the result named under States and edge cases for each, never a standing capsule inside the table and never a pose without its capsule. Open a menu 0.1 s after pressing C, close it after 1 s and expect the capsule change to finish. Under the table, expect `standSpot()` to be the last standing place, within 0.05 m, and `canStand` to accept it. Reload there and expect the normal start, standing. Make `setup` throw in a test build and expect every hook to be released; make the tick throw once and expect a standing player and a running game.
24. **Milestone 6, detail.** The game draws the player only at full detail today. In the fixture, draw the crouched and tucked `Person` with `detail` true and false from the same wide camera at 5, 15 and 40 m. Crown within 0.02 m, hands and feet within 0.03 m, and nobody shown the pairs in random order may choose the reduced one in more than 12 of 20 tries.
25. **Milestone 6, performance.** The harness replaces `performance.now`, so save the real one as `window.wallClock` before `prime`. On Ralph record 1,800 steps standing, crouched in a crowd at REV, and tucked under the table. Expect at most 0.05, 0.25 and 0.25 ms a step at the 95th percentile for this item, room building at most 1 ms slower and standing navigation at most 3% slower than the build before milestone 1.
26. **Milestone 6, feel.** A person with video compares 60 fps recordings of this item with GTA V footage of stealth mode on foot: going down, walking, tapping sprint, holding sprint and standing up. They count frames for each and write them beside the chosen 0.30, 0.35 and 1.5 s and the 1.0 and 1.6 m/s. Any value more than 25% away is changed or kept with a written reason. Three people who have not seen the item must say, from a 10 s clip without sound, that the player is trying not to be noticed.

## Out of scope

- Lying flat and gaps below 0.62 m: `prone-crawl`.
- Sliding from a sprint: `slope-slide`.
- Being safe inside a hiding place and how people search: `hiding-spots`.
- Noise by surface, clothing, light and the sign that somebody noticed: `noise-and-visibility-profile`.
- Attacks from behind: `sneak-takedown`.
- How much the skill grows and where it is shown: `fitness-skills`.
- Ducking in a fight: `block-and-dodge`.
- Pressing against cover, peeking round corners and crouching residents.
- Moving chairs or turning tables over.
