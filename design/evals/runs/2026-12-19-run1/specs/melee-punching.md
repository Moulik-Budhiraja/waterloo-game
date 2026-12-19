# Punching with left click

## Summary

When this item is finished, left click with empty hands throws a punch at whatever is under the crosshair, anywhere the player is on foot. Quick clicks chain a jab, a cross and a hook; holding the button after a punch cocks the rear hand and charges a haymaker thrown on release; a click while sprinting throws a lunge that carries the body a metre forward. Every contact lands with a short hit-stop on both bodies, a camera kick and a sound chosen by what was hit, and residents flinch, stagger or fall by the move, the region, the direction and their build. Walls, vending machines and other surfaces answer with their own sound, a small reaction and material damage. Every swing, including one into empty air, is published as an event from the press so witnesses and crime items can react. The code lives in `src/things/melee-punching/` and replaces the punch code in `src/connections.ts`, `src/encounters.ts` and `src/contact.ts`.

## References

- Walilko, Viano and Bir, "Biomechanics of the head for Olympic boxer punches to the face", British Journal of Sports Medicine, 2005: https://pubmed.ncbi.nlm.nih.gov/16183766/ . Average hand speed 9.14 m/s (SD 2.06) for Olympic straight punches. Take: the untrained player's fastest punch (9.5 m/s, a full haymaker) sits near the elite mean and the jab well under it.
- Piorkowski, Lees and Barton, "Single maximal versus combination punch kinematics", Sports Biomechanics, 2011: https://clok.uclan.ac.uk/3757/1/piorkowski-et-al-2011-punch-kinematics.pdf . The jab has the shortest delivery, about 0.4 s; the lead hook has the fastest fist, 11.95 m/s. Take: the hook arrives last of the three combo hits and hits hardest.
- Masahiro Sakurai on hitstop, My Nintendo News, 2015-11-12: https://mynintendonews.com/2015/11/12/sakurai-talks-about-the-term-hitstop-used-in-fighting-games/ . Hitstop is a few frozen frames at contact that sell the hit's power. Take: freeze both bodies for 3 to 9 frames at 60 Hz, longer for heavier hits, with a camera kick and no screen shake for bare hands.
- Martin Jonasson and Petri Purho, "Juice it or lose it", talk, 2012: https://www.youtube.com/watch?v=Fy0aCDmgnxg . Take the priority: sound and hit-stop first, camera kick second, particles last.
- Jan Willem Nijman, "The art of screenshake", talk, 2013: https://www.youtube.com/watch?v=AJdEqssNZ-U . Take: kick the camera toward the hit, keep it short, and make a miss feel different from a hit.
- Gamepressure GTA V guide, "Fights", undated, read 2026-12-19: https://www.gamepressure.com/gtav/fights/zf55e0 . GTA V has light and heavy attacks and running attacks. Take the split between chained light hits, a slower heavy hit and a running lunge, put on one button through tap and hold as the direction page asks.
- The current game, checked 2026-12-19 in a local build with the QA hook: every acceptance setup below, including resident 100064 talking on the Arts Quad, the Graduate House brick wall and the Health Expansion Building vending machines.

I could not frame-count GTA V or other footage in this pass, so every timing is chosen, checked against the two papers and today's feel (contact 0.133 s after the click, 0.48 s between strikes, a 1.15 s combo window).

## Player experience

The player walks up to a student on the Arts Quad, puts the dot crosshair on their chest and clicks. The lead hand snaps out at once; the fist meets the jacket a tenth of a second later, both bodies freeze for three frames, a dull slap sounds and the camera nudges. The student's head jerks back. Two more clicks in rhythm throw a cross and a wide hook; a hook to the head turns a slight student half around and they stumble two steps, while a heavy student only rocks. Clicking faster than the arms can move does not queue a string of punches: only the last click in the buffer carries over.

Holding the button throws the jab and then pulls the rear fist back to the ear; the player slows to half walking speed while the charge builds for most of a second, and release turns the whole body into a haymaker that floors most people when it lands on the head. Sprinting at someone and clicking launches the player a metre forward behind the rear hand, hitting hard and leaving them open for over half a second.

Punching the Graduate House brick sounds like knuckles on stone, puffs brick dust and costs a sliver of health. Punching the vending machine booms through the steel and rocks it a degree or two. Punching air makes a whoosh, and a stranger beside it steps away.

A good version is immediate and readable: the arm moves the frame after the click, each hit sounds different from the last, and targets never slide into place. A bad version waits to decide between tap and hold, snaps the player to someone they were not aiming at, repeats one sound, hits through walls, freezes the whole world, or lands a fist that visibly stopped short.

## Behaviour and numbers

### Inputs

Desktop: the left button on the scene with the pointer locked; press and release times are read from the game clock at the next update. Touch: a tap on the scene throws the next combo hit; hold and lunge on touch come from the button `touch-body-controls` adds, calling the same functions. A click that only re-acquires pointer lock never punches, as today.

A punch may start when the activity state allows `attack`: on foot and grounded (standing, walking, running or fighting) with empty hands, and not carrying, in a menu, the phone or a conversation, seated, riding, driving, swimming, climbing, detained, down or in a hit reaction.

### Moves

All times are in seconds from the press of that move unless a release is named. "Contact" is the start of the active window, when the fist can first touch something. "Chain" is the earliest time the next combo move can start. "Recovery" is when the body is free again.

| Move | Hand | Contact | Active until | Chain | Recovery | Step forward | Reach | Power P | Fist speed | Effective mass |
|---|---|---|---|---|---|---|---|---|---|---|
| Jab (combo 1) | lead | 0.12 | 0.19 | 0.24 | 0.38 | 0.15 m | 1.25 m | 1.0 | 6.0 m/s | 2.0 kg |
| Cross (combo 2) | rear | 0.14 | 0.21 | 0.28 | 0.44 | 0.10 m | 1.30 m | 1.3 | 7.0 m/s | 2.5 kg |
| Hook (combo 3) | lead | 0.19 | 0.27 | none | 0.62 | 0.05 m | 1.10 m | 1.7 | 8.0 m/s | 2.5 kg |
| Haymaker (from release) | rear | 0.16 | 0.26 | none | 0.74 | 0.20 m | 1.35 m | 2.0 + 1.2c | 7.5 + 2.0c m/s | 3.0 kg |
| Lunge | rear | 0.18 | 0.26 | none | 0.70 | 1.00 m | 1.25 m after travel | 2.2 | 7.0 m/s | 6.0 kg |

All values are chosen: the jab is a little snappier than today's 0.133 s, its 0.38 s total matches Piorkowski's 0.4 s, the hook is slowest and strongest as in boxing, and heavy moves end the combo so they cannot be spammed. Reach is measured on the ground from the player's centre to the nearest point of the target. Energy `E = ½ m v²`: jab 36 J, cross 61 J, hook 80 J, haymaker 84 to 135 J, lunge 147 J. E goes to surfaces, P to people.

### Combo, buffer and hold

- From neutral, a press throws a jab. A press after the jab's chain time and before chain + 0.45 s throws a cross; the same after the cross throws a hook. A press later than chain + 0.45 s, or any press after a hook, haymaker or lunge has recovered, starts again at the jab. Chosen: close to today's 1.15 s once the move time is added.
- Buffer: a press that arrives during a move, no more than 0.25 s before the time the next move could start (chain, or recovery for moves without chain), is stored and runs at that time. Only one press is stored; a later one replaces it. Earlier presses are dropped. Chosen: enough for rhythm clicking, too short for a frantic click to fire after the player stopped.
- Hold: if the button is still down 0.22 s after the press of a jab, cross or hook, the combo ends after that hit and the rear hand cocks at the later of 0.22 s and the end of the active window. Chosen: ordinary clicks release within about 0.15 s. Charge level `c = clamp((hold − 0.22 s) / 0.80 s, 0, 1)`, full 1.02 s after the press. Release at any hold at or after 0.22 s throws the haymaker with the charge reached at the release frame. While cocked the player moves at 50% of walking speed and cannot run. Held for 4.0 s, the fist lowers and the charge is dropped with no swing (chosen, so a stuck button does not leave the player cocked forever).
- Lunge: a press while the run input is held and planar speed is at least 4.0 m/s throws a lunge instead of a jab. (Run is 5.8 m/s, walk 1.93 m/s.) The body travels 1.00 m along the aim yaw over the first 0.18 s, stopping at the first blocked step; speed then falls to zero by 0.40 s. Holding during a lunge charges nothing.

### Aim and target

At the press, cast the camera ray through the crosshair. The aim hit is the first body (a capsule of radius 0.25 m times the person's width and their height, or a dog's box) or collidable surface along it. The fist travels to the aim hit's height, clamped to 0.45 h to 0.92 h of a body's standing height h, or 0.9 m to 1.6 m above the player's feet for a surface, so camera pitch chooses head or torso. A body within the move's reach plus 0.60 m is the target and the aim yaw points at its centre; otherwise the aim yaw points at the aim hit, or along the camera yaw if nothing is hit within 3.0 m. During startup the body turns toward the aim yaw at up to 14 rad/s, today's rate. Nothing else pulls the player toward a target; that is `melee-targeting`.

### Contact

In the active window, test the striking fist as a sphere of radius 0.06 m at the hand bone against the target's body, then other bodies, then the world. The first touch is the contact and ends the window, so a move hits one thing. Bodies use the rig's per-bone capsules, or until then the skinned-vertex test in `src/contact.ts` against bodies within 2.0 m during active frames only. Surfaces use the physics blocked test at the fist. If the segment from the player's chest to the fist crosses a blocked cell, the surface takes the hit, never a body behind it.

Region from contact height: above 0.82 h the head, below that the torso, a forearm bone the arm. The hit is from behind when the attacker's and target's facings differ by under 60°.

### Reaction of people

Build B is the target's estimated mass over 72 kg: `B = scale³ × width`, where scale and width are the per-resident values already set in `src/crowd.ts` (scale 0.866 to 1.028, width 0.94 to 1.06), so B runs from 0.61 to 1.15. Dogs use their breed mass over 72 kg, or 20 kg when no breed data exists (chosen, a mid-size dog), with a floor of 0.10.

Impact `I = P × region × back / B`, with region 1.3 for the head, 1.0 for the torso and 0.6 for the arm, and back 1.3 from behind, else 1.0. Daze `D` gains I on each contact and decays at 0.6 per second.

- I under 1.6: flinch. Additive upper-body recoil in the hit direction for 0.35 s; the target keeps its footing.
- I from 1.6 to under 2.8: stagger. Full-body stumble for 0.90 s, stepping back 0.4 m plus 0.15 m per unit of I above 1.6, cap 0.8 m, stopping at the first blocked step.
- I of 2.8 or more, or D reaching 5.0: fall. Hand-off to ragdoll with an impulse of `40 N·s × I`, cap 200 N·s, along the hit direction.

Worked values (average B 0.9): jab to the torso 1.11 flinch; cross to the head 1.88 stagger; full haymaker to the head 4.62 fall. Hook to the head: slight person (B 0.61) 3.62 fall, heavy (B 1.15) 1.92 stagger. Full haymaker to a heavy torso 2.78, stagger just short of a fall. Smallest, a jab on a heavy arm, 0.52; largest, a full haymaker to a slight head from behind, 8.86. A three-hit combo on an average torso leaves D at 4.0 after decay, no fall; on the head D reaches 5.4 and the hook floors them. I grows with P and region and falls with B everywhere.

Health damage as a fraction of the target's maximum health: jab 0.04, cross 0.05, hook 0.07, haymaker 0.08 + 0.06c, lunge 0.09, times 1.25 for the head, times `clamp(1/B, 0.7, 1.6)`. Smallest, a jab on a heavy body, 0.035; largest, a full haymaker to a slight head, 0.28. An average person takes about 23 body jabs on health alone, so falls come from impact and daze.

### Reaction of surfaces

Each surface contact sends E and the material class to the damage model and plays the material's sound. Hit-stop by class: masonry and concrete 0.07 s, metal sheet 0.06 s, glass 0.05 s, wood 0.05 s, plaster and drywall 0.05 s, soft (fabric, foliage, cushions) 0 s. Free-standing props of 30 to 400 kg (vending machines, lockers, bins) rock about their base by 0.012° per J, cap 4°, settling in 0.6 s. Glass never breaks here. Hand self-damage: 0.01 of maximum health per punch on masonry, concrete or metal (0.02 for haymaker and lunge), 0.005 on glass or wood, 0 on soft. Chosen: wall punching costs something but 60 jabs never floor the player.

### Hit-stop, camera and effects

Hit-stop on a person, both bodies only, the world clock running: jab 0.045 s, cross 0.055 s, hook 0.075 s, haymaker 0.08 + 0.04c s, lunge 0.085 s, plus 0.03 s on a fall. Range 0.045 to 0.15 s, 3 to 9 frames at 60 Hz. The move clock pauses during hit-stop, so later times shift by its length; presses during it are buffered.

Camera kick: pitch up and yaw toward the hit side by `0.5° × I`, cap 2.0°, returning over 0.18 s; surfaces use I = E / 40 J. A whiff has no kick. The `camera-feel-effects` comfort setting scales it once it exists.

Dust on masonry and plaster: 10 sprites of 0.04 m, #b9a690 on brick and #c9c6bf otherwise, living 0.4 s, from a pool of 40 in one draw call.

### Sound

Whoosh at the start of the active window, impact at contact. Set: light whoosh 4 variants (jab, cross, hook), heavy whoosh 2 (haymaker, lunge), body hit 4, face hit 4, masonry 4, metal sheet 4, glass 2, wood 2, soft 2 (reusing body hits at −6 dB with a 1.2 kHz low-pass), 26 files. Variants play in the fixed order 0, 2, 1, 3 per class, never repeating. Impact gain `0.6 + 0.4 × min(1, E / 120 J)`, pitch ±4% by contact count. Audible radius for perception: body and face hits 25 m, masonry 20 m, metal 30 m, glass and wood 15 m, whoosh 6 m. Files: mono 48 kHz MP3 at 96 kb/s, at most 25 KB, CC0 only, each with a licence record.

### Witness and crime fallback

Until `perception` and `crime-catalogue` exist: a contact with a person calls `state.incident('Assault', 25, witnesses, victim)` as today; a whiff whose aim yaw passes within 40° of a resident who is within 2.5 m and can see the player marks that resident to step away for 4.0 s through the current flee map, with no incident; surface hits record nothing.

## States and edge cases

Move phases: `idle`, `startup`, `active`, `hitstop`, `recovery`, `chainOpen`, `cocked`. Idle to startup on an allowed press; startup to active at contact time; active to hitstop on contact (ending the window) then recovery, or to recovery at the window's end on a miss; recovery to chainOpen at chain time for jab and cross; to cocked when the hold passes 0.22 s and the window has ended; cocked to haymaker startup on release; to idle at recovery end.

One jab with a resident in reach: the press at 0.00 publishes `melee.windup` with the target and enters `fighting`; release at 0.09 is a tap; at 0.12 `melee.swing` opens the window; at 0.14 the fist touches, `melee.contact` carries region, I, outcome and E, damage applies and hit-stop runs 0.045 s; chain opens at 0.285, where a press stored at 0.10 runs as a cross; otherwise `melee.end` comes at 0.425. A miss publishes `melee.miss` at 0.19 with no shift. A hold publishes `melee.charge` at 0.22; c is fixed at release, when the target is chosen again. Final: the move at the press (the charge at 0.22 s), the target at the press and again at a haymaker's release, hit or miss at contact or window end. Other items observe the swing from the press.

Interruptions:
- The player is hit, knocked down, detained or ragdolled before contact: the move is cancelled with no contact, `melee.cancel` is published and any stored press or charge is dropped; after contact the hit reaction cuts the recovery. Until `player-hit-reactions` exists, a rise in `Encounters.hurt` counts as a hit.
- Phone, menu, map, pause, lost pointer lock, blur or hidden page: a charge is dropped without a swing, a move before contact is cancelled, a move after contact finishes its recovery on resume, and a late release does nothing.
- Airborne: presses are refused; a move that leaves the ground before contact is cancelled.
- The target moves away during startup: the swing goes on at the press's aim yaw and may miss. A target that falls for another reason can no longer be hit by this move.
- A satchel reach is in progress (the current `src/satchels.ts` behaviour): the press is deferred until the reach recovers, then a turning jab is thrown at the stored yaw, as today.
- Two contacts in one frame: the nearer wins.
- A clip not loaded at the press: the move runs on today's procedural poses with the same timings and never waits. A sound not decoded by contact plays the synthesised tone fallback and is never played late.
- Long frames: timings use the game clock and the window is tested every physics substep of at most 1/90 s.

Nothing about a swing is saved; damage persists through the damage model, and a reload mid-swing starts idle. Resident reactions are not saved today.

On wet ground, snow or ice, stagger steps and lunge travel are 1.2 times longer (chosen, feet slide), still stopping at blocked steps; time, season and weather change nothing else. Indoor sounds take the room reverb. No punching from vehicles, bicycles or transit.

## Interfaces

Provides, from `src/things/melee-punching/`:

- `melee.press(time, aim)`, `melee.release(time)`, `melee.cancel(reason)`: called by the click action this item registers and by touch controls.
- `melee.state`: `{move, phase, start, comboIndex, charge, target}` for the HUD, camera and QA.
- Events on the shared event bus from `feature-modules`, each with the attacker id (`player`), position, aim yaw and game time: `melee.windup {move, targetKind, targetId}`, `melee.charge {}`, `melee.swing {move}`, `melee.contact {targetKind: 'person'|'dog'|'surface', targetId, material, region, back, I, outcome: 'flinch'|'stagger'|'fall'|'surface', E, hitStop}`, `melee.miss {}`, `melee.cancel {reason}`, `melee.end {}`. Perception, witness, crime, fight-or-flight, crosshair, skills, foley and camera items read these.
- `meleeImpact(P, region, back, B)` and `meleeOutcome(I, D)` as pure functions, so `resident-combat-behaviour` and `kicks` use the same reaction rules.
- `melee.registerSurfaceClass(test, material)`: items placing props name their material class.
- QA in `?qa` mode: `walk.melee` with `state`, `log` (the last 64 events), `setVariant(class, index)`, `aim()` returning the current aim hit with its target and region, and `aimAt(region)` setting the camera pitch so the crosshair ray passes through the centre of that region of the current aim target.

Uses, assumed from wishlist entries because none of the four dependency specs exist yet:

- `player-activity-state`, assumed to offer a check per action and a fighting state: `activity.can('attack')`, `activity.enter('fighting')` on each press, leaving it 5.0 s after the last melee event. Fallback now: today's busy checks in `Connections.punch` and `src/main.ts`, gathered into one `canPunch()` here.
- `interaction-arbitration`: register the click action `melee-punching` at the lowest priority with unlimited reach. Aimed click actions (seats, games) keep priority; purchase points (a product or refill, such as vending machines and food counters) stop taking the click and keep E, so clicking a vending machine punches it. Assumption: the release goes to the owner of the press. Fallback now: listen for mouseup on the scene canvas for presses this item took, and make the click selection in `src/main.ts` skip purchase points.
- `character-animation`, assumed: layered upper-body clips by name, a per-person time scale for hit-stop, per-bone capsules and a ragdoll hand-off with an impulse. Fallback now: the procedural poses (`reach`, `fall`, `reactionPose`), a pose freeze, the vertex test and today's `down` pose.
- `damage-model`, assumed with health as a fraction of maximum and surface damage in joules: `damage.hit(target, {kind: 'blunt', amount, region, direction, impulse, from: 'player'})`, `damage.surface(surface, {energy, point, material})`, `damage.self('hand', amount)`. Fallback now: `Encounters.strike` for people, nothing for surfaces or self-damage.

Existing code that moves here, with each caller:

- `Connections.punch`, its swing pose block, the contact part of `Connections.fight`, `combination` and `strike` move here. `Connections.hit` stays as the bridge to incidents, and thrown items keep calling it until `throw-objects` takes them.
- `Encounters.swing` becomes a read-only view of `melee.state` with the same `start` field, so the satchel check in `src/satchels.ts` (`e.swing?.start >= m.start`) keeps working. `inReach` stays for resident counterattacks; the player's reach uses the table above.
- `Encounters.strike` stays as the residents' fallback reaction and for pulled-out drivers in `src/cabins.ts`; `Encounters.step`, counterattacks and player health stay with the fight items.
- `src/contact.ts` `touches` stays until the rig offers capsules, then is deleted with its only callers in this item and `Connections.fight`.
- Tests: `tests/encounters.test.mjs`, `tests/free-roam.test.mjs` and `tests/recovery.test.mjs` pass unchanged; `tests/contact.mjs` and the punch run in `tests/play.mjs` keep their clicks and assertions, reading `walk.melee.log`. Add `tests/melee-punching.test.mjs` for timeline, buffer, hold and outcomes.

## Coverage

Punching works everywhere the player is on foot in Waterloo and Kitchener, outdoors and on every interior floor, against every resident and dog with a visible body (the near crowd in `src/crowd.ts`) and every collidable shell, room, prop, tree, street prop and parked vehicle. Material classes come from the placing data: shells by facade (brick, stone and block are masonry; curtain wall is glass with metal mullions), room props by name (`vend` and `drinks` are metal sheet), room walls plaster, trees wood, vehicles metal with glass windows. Anything unclassified is masonry. Expected contact shares (chosen, for sound memory): people 70%, masonry 15%, metal 8%, glass 3%, wood 3%, soft 1%; moves: jab 45%, cross 25%, hook 15%, haymaker 10%, lunge 5%. Sound variants play in equal shares.

## Art direction

Guard: fists at the chin, elbows in, lead foot 0.3 m forward, shoulders 20° off the target. Jab and cross finish with the elbow at 170°; the hook is a flat arc at shoulder height, elbow at 90°; the haymaker loops from behind the ear with the hips turning 45°; the lunge leans 15° forward off the back foot. Recovery returns to the guard until the fighting state ends. Flinches read from 20 m (head turn up to 25°, shoulder drop up to 0.06 m); staggers show the feet catching the body. No blood, numbers, trails or flashes; the dust is the only effect.

Clips: 7 for the player and 8 reactions (flinch and stagger, front, back, left, right), scripted in `tools/things/melee-punching/` on the shared rig and exported as GLB to `public/assets/things/melee-punching/`. Budgets: 30 keys per second, at most 60 KB per clip, 900 KB for all 15. The dust sprite is one 64 by 64 texture. Added draw calls: 1. Render the clips beside the approved reference asset, the current player model `student.glb`, on the standard turntable rig, posed at contact for each move.

## Milestones

```json
[
  {"title": "Move timeline and input on current poses", "goal": "Press, release, buffer, chain, hold, charge and lunge run from the tables on today's procedural poses, publish the events and take the click from Connections.punch. Unit tests cover the timeline."},
  {"title": "Aim, reach and contact", "goal": "The crosshair picks the target, the body turns to the aim yaw, the fist tests bodies then surfaces in the window with region and back, never through walls; Encounters.swing views the new state."},
  {"title": "Impact, reactions, damage and hit-stop", "goal": "Build, impact, daze and outcomes drive procedural flinch, stagger and fall; damage goes to the damage model or Encounters fallback; hit-stop freezes both bodies; the camera kicks."},
  {"title": "Player clips: guard, jab, cross, hook", "goal": "Four scripted clips on the shared rig replace the procedural guard and combo poses at the same timings."},
  {"title": "Player clips: cock loop, haymaker, lunge", "goal": "Three scripted clips replace the procedural charge, haymaker and lunge poses, with lunge travel."},
  {"title": "Reaction clips: four flinches", "goal": "Front, back, left and right flinches play as additive upper-body layers by hit direction."},
  {"title": "Reaction clips: four staggers and the ragdoll hand-off", "goal": "Four directional staggers with foot steps, and falls handed to the ragdoll with the formula's impulse."},
  {"title": "Sounds: whooshes and body hits", "goal": "Fourteen CC0 files (6 whooshes, 4 body, 4 face) with licence records, fixed variant order, gain, pitch and synth fallback."},
  {"title": "Surfaces: materials, sounds, wobble, dust and hand damage", "goal": "Twelve CC0 surface files (4 masonry, 4 metal, 2 glass, 2 wood), material classes, prop rocking, dust, surface energy and self-damage."},
  {"title": "Witnesses, crime fallback and interruptions", "goal": "Events carry what perception needs, the incident and flee fallbacks run, and every cancel and late-result rule holds."},
  {"title": "Coverage across the map, tests and clean-up", "goal": "Material classes cover every building, prop, tree, street prop and vehicle on the map, old punch code is deleted, existing tests pass and the budget holds."}
]
```

## Acceptance checks

Every check: local build with `?qa`, fresh local storage, sound on, viewport 1200 by 720, mouse at the canvas centre with pointer lock, `walk.freeze()`, `walk.waterloo.set({minute: 600, sky: 'Clear'})`, then only `walk.update(1/60)`. Times are game seconds after the first press. Waits are on events in `walk.melee.log` or on named assets loading, limit 5 s. Normal view is the following camera; a wide view sets the camera after each update to the given position looking at the given point (east, height, south, metres). Residents' builds come from their ids, so no random seed is needed.

Setups, each confirmed in the game on 2026-12-19:
- A: `walk.go(45.899, 42.648, 5.342, 0.22)`; wait until resident 100064 has a visible body at 46.57 east, 42.16 south. Wide camera at (50.5, 9.6, 47.5) looking at (46.2, 6.3, 42.4).
- W: `walk.go(77.84, 31.99, 5.35, 0.10)`; brick pier of the Graduate House west wall 0.90 m ahead under the crosshair. Wide camera at (75.81, 9.6, 35.97) looking at (78.4, 8.4, 31.6).
- V: `walk.go(-311.90, -380.60, -2.676, 0.05)`; Health Expansion Building level 1, snack vending machine front 0.55 m ahead. Wide camera at (-314.8, 10.0, -380.8) looking at (-311.6, 8.9, -380.0).
- L: `walk.go(53.17, 42.16, 1.571, 0.15)`; resident 100064 6.6 m due west across flat pavement. Wide camera at (50.0, 9.0, 47.5) looking at (49.8, 6.0, 42.2).
- E: `walk.go(53.17, 42.16, 4.712, 0.15)`; nothing collidable and no resident within 3.5 m ahead (facing east). Wide camera as for L.

1. Milestone 1, normal view, setup A. Click, down 0.00, up 0.08. Log: `melee.windup` jab at 0.00, `melee.swing` at 0.12 (±1 frame), contact or miss by 0.19, `melee.end` by 0.43; the lead arm moves on the next frame.
2. Milestone 1, wide view, setup E. Clicks at 0.00, 0.30 and 0.60, each held 0.08 s. Expected moves jab, cross, hook in that order; a fourth click at 1.40 is a jab.
3. Milestone 1, edge case, setup E. Clicks at 0.00, 0.03, 0.06, 0.09, 0.12, 0.15, each held 0.02 s. Expected exactly two windups: the jab at 0.00 and one cross at 0.24 (only the last buffered press survives). Then a hold from 1.50 to 2.60: expected a jab, `melee.charge` at 1.72, and a haymaker windup at 2.60 with charge 1.0. A further hold from 4.00 to 8.50 produces a jab and a charge and no haymaker.
4. Milestone 2, normal view, setup A, `walk.melee.aimAt('torso')`, one click: `melee.contact` with 100064, region torso, inside the window, heading within 0.05 rad of the bearing to them.
5. Milestone 2, wide view, setup W, one click: a surface contact between 0.12 and 0.19, the fist never more than 0.03 m inside the brick.
6. Milestone 2, edge case: setup A with 100064 set to 46.57 east, 44.60 south (1.81 m to their body, beyond 1.25 m reach plus 0.15 m step), one click: `melee.miss` and no new incident. Setup W with 100064 set inside Graduate House at 79.37 east, 30.86 south: a surface contact, never the person.
7. Milestone 3, normal view, setup A. `walk.melee.aimAt('head')`, then clicks at 0.00, 0.30 and 0.60, each held 0.08 s. Resident 100064 has scale 0.959 and width 1.033, so B = 0.959³ × 1.033 = 0.91. Expected: jab I 1.43 flinch; cross I 1.86 stagger; the third press is buffered and the hook starts at 0.635 with I 2.43, and daze reaches 5.3 after decay, so the outcome is a fall. The log shows hitStop 0.045, 0.055 and 0.105 s.
8. Milestone 3, wide view, setup L. Hold Shift and W; click when 100064 is 2.2 m away or less. Expected a lunge, 1.00 m (±0.05) of travel in 0.18 s, a torso contact with I 2.2 / 0.91 = 2.42, a stagger, and the player never inside the resident.
9. Milestone 3, edge case, unit test: the impact and outcome functions give the worked values to 0.01, flinch below 1.6, stagger at 1.6 and 2.79, fall at 2.8, and fall at D 5.0 with I 0.5.
10. Milestone 4, normal view, setup E, after `guard`, `jab`, `cross` and `hook` load. Clicks at 0.00, 0.30, 0.60; screenshots at each contact time show lead, rear, lead hand, the elbow straight on jab and cross and bent on the hook.
11. Milestone 4, wide view, setup A: the same three clicks land on 100064 with contact times unchanged from check 7 within one frame.
12. Milestone 4, edge case: fail the clip requests, reload, setup A, one click: the procedural jab at the same contact time, no console error.
13. Milestone 5, normal view, setup E, after `cock`, `haymaker` and `lunge` load. Hold 0.00 to 1.20: at 1.00 the rear fist is behind the ear; the haymaker window opens at 1.36.
14. Milestone 5, wide view, setup L: check 8 with the clip; the body leans forward and no foot lifts more than 0.03 m off the ground while planted.
15. Milestone 5, edge case: `walk.go(73.01, 35.55, 5.35, 0.10)`, clear lawn 6 m from the setup W wall. A standing click is a jab. Then hold Shift and W and click with the wall 1.5 m ahead: the lunge stops at the wall and the capsule is never blocked.
16. Milestone 6, normal view, setup A, `aimAt('torso')`, one jab (I 1.10): front flinch, head turn at most 25°, back to the talk pose by 0.40 s after contact.
17. Milestone 6, wide view of setup A, `aimAt('torso')`: set 100064's heading to the player's heading plus 0.3 rad (facing away) before the click; expected the back flinch and `back: true` in the contact.
18. Milestone 6, edge case, setup A: clicks at 0.00 and 0.30 land the cross during the first flinch; the head never jumps more than 0.05 m between frames.
19. Milestone 7, normal view, setup A, `aimAt('head')`: clicks at 0.00 and 0.30; the cross gives the front stagger with a 0.44 m (±0.05) step back. Reload, setup A, `aimAt('head')`, hold from 0.00 to 1.20: the jab flinches and the full haymaker (I 4.57) hands 100064 to the ragdoll.
20. Milestone 7, wide view of setup W: set resident 100064 0.5 m in front of the brick at 78.16 east, 31.76 south and the player at `walk.go(77.43, 32.29, 5.35, 0.10)`, 0.9 m from them, facing the wall; a cross stagger stops the step at the wall with no body part inside the brick.
21. Milestone 7, edge case: with the ragdoll absent, the check 19 fall uses today's down pose and mode `down`.
22. Milestone 8, normal view, setup A, `setVariant('body', 0)`, `aimAt('torso')`, clicks at 0.00, 0.30, 0.60: body variants 0, 2, 1.
23. Milestone 8, wide view, setup E: a jab plays a light whoosh and no impact; a hold from 1.00 to 2.20 adds a heavy whoosh.
24. Milestone 8, edge case: delay the sound files 2 s; a setup A contact before they decode plays the synth tone and nothing plays late.
25. Milestone 9, normal view, setup W: one jab gives material masonry, E 36 J, 10 dust sprites and, with the damage model present, 0.01 of maximum health off the player. Setup V: one jab gives material metal sheet, the machine rocks 0.43° (36 × 0.012) ±0.05° and settles within 0.6 s, and no purchase happens.
26. Milestone 9, wide view, setup V: hold from 0.00 to 1.20; the full haymaker (135 J) rocks the machine 1.62° and plays a metal sound; the E key still opens the vending purchase afterwards.
27. Milestone 9, edge case, setup W: 60 jabs leave the player standing (at most 0.60 of maximum health lost) and each plays a wall sound.
28. Milestone 10, normal view, setup A with camera yaw 4.742, 0.6 rad right of 100064 at 0.83 m: one click, expected `melee.miss`, the resident steps away for 4.0 s, no incident; one contact adds exactly one `Assault` record.
29. Milestone 10, wide view, setup A: hold from 0.00, Escape at 0.50: `melee.cancel` (pause), no haymaker on resume, and the next click is a jab.
30. Milestone 10, edge case, setup A: click, then at 0.05 call `walk.crowd.encounters.damage(walk.p.elapsed)`: `melee.cancel` (hit), no contact.
31. Milestone 11, normal view: one jab at each of these poses, each checked: the Dana Porter Library curtain wall from `walk.go(3.50, 42.65, 1.571, 0.10)`, expected glass or metal; the stone pier of the Tatham Centre corner from `walk.go(45.90, 70.30, 3.1416, 0.10)`, expected masonry; setup W, expected masonry; setup V, expected metal sheet. Then, in a unit test with seed 20261219, draw 500 points on building shells and 500 interior props from the whole map data: each resolves to a named material class without falling back to the unclassified default.
32. Milestone 11, wide view, setup A: `npm test` and `npm run verify` pass, including the punch steps in `tests/play.mjs` and `tests/contact.mjs`.
33. Milestone 11, performance, setup A: over 10 s of combo clicks every 0.30 s, compared with 10 s idle at the same pose, the mean frame time rises by no more than 1.0 ms, draw calls by no more than 2 and triangles by no more than 500, and decoded punch audio stays under 3 MB.
34. Milestone 11, edge case: no `combination`, `this.strike` or old swing pose code remains in `src/connections.ts`, and a press during a satchel reach is still deferred (the satchel steps in `tests/contact.mjs` pass).

## Out of scope

- Kicks, shoves, tackles, blocks, dodges and grapples: `kicks`, `shove-and-tackle`, `block-and-dodge`, `grapple-and-holds`.
- Soft lock and several attackers: `melee-targeting`. Held items as weapons: `held-item-use`, `improvised-melee-weapons`.
- Breaking glass and doors: `break-glass-and-barge-doors`.
- Residents' choices and fighting: `fight-or-flight-response`, `resident-combat-behaviour`.
- The player being hit: `player-hit-reactions`, `player-ragdoll-and-get-up`.
- Witnesses, crimes and police: `perception`, `witness-reporting`, `crime-catalogue`, `police-response`.
- Strength growth and stamina cost: `fitness-skills`, `sprint-and-stamina`.
- Full foley, hit marker, touch buttons, assists: `combat-and-body-foley`, `crosshair-and-target-feedback`, `touch-body-controls`, `difficulty-and-assists`.
