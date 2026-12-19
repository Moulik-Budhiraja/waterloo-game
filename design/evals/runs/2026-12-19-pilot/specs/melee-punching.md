# Punching with left click

## Summary

Left click punches whatever is under the crosshair. Taps chain a jab, cross and hook, holding charges a heavy that fires on release, and a tap while running lunges. Every punch varies in animation, speed, power and where it lands, and every hit has a hit-stop, a sound matched to what it hit and a victim reaction (flinch, stagger or ragdoll fall) set by build, punch, location and direction. Residents who fight back use the same punches, so receiving varies as much as throwing. Every swing, landed or not, is an event perception and crime items read. The current punch, four near-identical poses on a 0.48 s cooldown with every hit counted as the same "+1", is replaced.

## References

- Piorkowski, Lees and Barton, "Single maximal versus combination punch kinematics", Sports Biomechanics, 2011, https://clok.uclan.ac.uk/3757/1/piorkowski-et-al-2011-punch-kinematics.pdf . Take: hooks have the highest hand speed, jab and cross the shortest delivery, single maximal punches average 9.26 m/s.
- Walilko, Viano and Bir, "Biomechanics of the head for Olympic boxer punches to the face", British Journal of Sports Medicine, 2005, https://pubmed.ncbi.nlm.nih.gov/16183766/ . Take: 9.14 m/s hand speed and 2.9 kg effective mass for full punches, the basis of the heavy's impulse.
- Dinu and Louis, "Biomechanical analysis of the cross, hook and uppercut in junior vs elite boxers", Frontiers in Sports and Active Living, 2020, https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2020.598861/pdf . Take: trained people hit harder, so build scales damage.
- gtabase.com, "How to master melee combat in GTA 6", 2026, https://www.gtabase.com/gta-6/articles/how-to-master-melee-combat-in-gta-6-punches-dodges-grapples . Take: tap for a quick strike, hold for a heavy.
- Shacknews, "How to fist fight in Red Dead Redemption 2", 2018, https://shacknews.com/article/108127/how-to-fist-fight-in-red-dead-redemption-2 . Take: timed punches beat mashing; fights read through bodies, not meters.
- Jan Willem Nijman, "The Art of Screenshake", INDIGO Classes, 2013, https://www.youtube.com/watch?v=AJdEqssNZ-U , from about 10:00 where the hit pause is added. Take: a freeze of a few tens of milliseconds on contact makes a hit heavy.
- Masahiro Sakurai on hitstop, Famitsu column summarised by My Nintendo News, 2015, https://mynintendonews.com/2015/11/12/sakurai-talks-about-the-term-hitstop-used-in-fighting-games/ . Take: freeze length scales with the power of the hit and the struck character shakes during it.

## Player experience

A student stands 1 m ahead under the crosshair. A quick click throws a left jab: the fist snaps to the face in a tenth of a second, a dry smack, both bodies freeze for an instant, the head snaps back. Two more clicks throw a right cross with the hips behind it and a looping left hook; the cross knocks the student back half a step, the hook lands with a deeper thud and a longer freeze and the student staggers sideways with arms out. A slight student goes down on the hook; a big, fit one only staggers.

Holding draws the right fist back to the ear and slows the player to a walk. Releasing throws an overhand, or a body uppercut with the crosshair on the torso, that freezes long enough to feel and drops most people into a ragdoll fall. Tapping while running lunges the body forward, with a stumble on a miss.

A brick wall gives a crack, brick dust and a hand that shakes out. A vending machine booms and rocks. Air gives a whoosh and an overextension. No two punches in a row look or sound the same, and residents who fight back throw the same varied punches at an uneven rhythm.

Good: the fist leaves on the press frame, timed clicks chain, punches land where the crosshair points and reactions show how hard and where the hit was. Bad, which is today's game: the same short extension every click, silent contact with no freeze, the same twitch on every victim, falls after a fixed hit count, and residents countering on a metronome. Never repeat a reaction or sound on consecutive hits, never snap the body more than 60 degrees to a target and never register a hit where the fist visibly misses.

## Behaviour and numbers

Times are seconds. "Chosen" values were tuned against the references.

Input. A press starts a punch on the same frame; one press during a punch is buffered for the next cancel point. If the button is still down when windup ends the punch holds in charge. Release before 0.25 s fires the light punch, later fires a heavy with charge c = clamp((hold − 0.25) / 0.65, 0, 1), full at 0.9 s (chosen; RDR2 and GTA heavies take about a second). Holding past 2.5 s lowers the arm over 0.3 s without a swing (chosen).

| Kind | Hand | Windup | Active | Recovery | Cancel after active | Fist speed | Base damage |
|---|---|---|---|---|---|---|---|
| Jab | lead (left) | 0.10 | 0.06 | 0.20 | 0.08 | 6.5 m/s | 4 |
| Cross | rear (right) | 0.14 | 0.07 | 0.26 | 0.12 | 8.0 m/s | 7 |
| Hook | lead (left) | 0.20 | 0.08 | 0.42 | none | 9.5 m/s | 10 |
| Heavy | rear (right) | hold, then 0.12 | 0.09 | 0.55 | none | 8 + 2c m/s | 10 + 12c |
| Lunge | rear (right) | 0.16 | 0.10 | 0.60 | none | 9.0 m/s | 14 |

Ordering follows Piorkowski 2011; times are compressed from the measured 0.3 to 0.4 s (chosen). Damage is in health points.

Combo. Jab, cross, hook advance when the next press comes within 0.30 s after recovery ends (chosen), else the press starts a jab. After a hook comes a jab. A hold makes that step a heavy and resets the combo. Misses do not reset it.

Lunge. A tap at 4.0 m/s or faster throws a lunge travelling 1.2 m forward over windup and active, steering locked. A hold while running drops to a walk and charges.

Movement. Speed is capped at 70% during a jab, 50% during a cross and 1.4 m/s while charging. Hook and heavy step 0.15 m forward and are otherwise rooted.

Aiming. At the press, cast a ray from the camera through the crosshair up to the camera-to-player distance plus 2.0 m. If it hits a person or surface within reach of the player's capsule axis (jab 1.05 m, cross 1.10 m, hook 0.95 m, heavy 1.15 m, lunge 1.00 m after travel), that is the target point. Otherwise, if a standing person's torso is within 1.3 m and 15 degrees of camera yaw, target their chest (chosen small assist). Otherwise swing along camera yaw at chest height. The body turns toward the target at up to 720 degrees per second, 60 degrees at most. Targets more than 0.70 m above or below the feet are out of reach. The fist goes to the head when the target point is above the shoulders, else the torso; the heavy is an overhand at the head and an uppercut at the body.

Contact. During the active window, sweep a 0.06 m sphere along the fist's path against people's hit volumes (head sphere, torso and upper-arm capsules from the rig's bones) and world collision. Only the first contact hits. A target that left reach during windup is missed. Downed people and anything below 0.5 m above the feet cannot be punched.

Variation, for every punch by anyone. Pick an authored variant of the kind uniformly, never the same twice in a row per attacker. Scale timing by uniform 0.94 to 1.06, damage by triangular 0.88 to 1.12 (mode 1.0), and offset the aim by uniform 0 to 4 cm.

Damage = base × variation × location × strength × surprise. Location: head 1.3, torso 1.0, arm 0.6. Strength is 1.0 for the player until fitness-skills supplies one, and sqrt(mass / 75 kg) × (0.7 + 0.6 × fitness) for residents. Surprise is 1.4 when the victim faces more than 100 degrees away or has not perceived the attacker, else 1.0.

Reaction. impact = damage / (12 × stability) × uniform(0.85, 1.15) + 0.35 per stagger the victim took in the last 1.5 s. Stability = (mass / 75 kg) × (0.8 + 0.4 × fitness) × stance; stance is 1.2 squared up facing the attacker, 0.8 surprised or walking, 0.6 staggering, else 1.0. Below 0.6 is a flinch, 0.6 to 1.4 a stagger, 1.4 or more a fall, and a knockout from the damage model is always a fall. So an average adult flinches from a jab, staggers from a cross and falls from the hook ending a combo; a 55 kg unfit student falls from a hook alone; a 105 kg fit adult falls only from a full heavy to the head.

- Flinch: 0.25 to 0.35 s upper-body reaction, head turned 15 to 30 degrees away from the hit or torso folded 10 to 20 degrees, feet still. Variants: head left, right, back; body left, right, fold.
- Stagger: 1 + round(2 × (impact − 0.6) / 0.8) steps of 0.35 m away from the hit over 0.6 to 1.1 s, arms out. Two variants each from front, back, left and right.
- Fall: ragdoll with an impulse at the contact point along the punch of 25 + 35 × (impact − 1.4) N·s, capped at 90 N·s (about 2.9 kg at 9 m/s plus follow-through, Walilko 2005).

Hit-stop. On contact, freeze attacker and victim animation and motion for jab 0.045, cross 0.060, hook 0.080, heavy 0.090 + 0.050c, lunge 0.100, hard surfaces 0.050, soft surfaces and props 0.035, air 0; a fall adds 0.020. The world keeps running. The victim shakes ±1.5 cm at 30 Hz along the hit during the freeze (Sakurai). The same applies when the player is hit.

Sound, at the contact point. A whoosh at windup end, pitched by fist speed, 3 variants. Eight impact classes with at least 4 variants each: face, body, brick and concrete, metal, glass, wood, drywall and plaster, soft. No immediate repeat, pitch ±8%, volume 0.5 at 4 damage to 1.0 at 22. The attacker exhales on 60% of heavies and lunges; the victim vocalises on 50% of staggers and 90% of falls.

Surfaces. A surface hit sends the punch energy to the damage model. A heavy or lunge into brick, concrete, stone or metal costs 1 to 3 hand damage and a 0.4 s hand-shake. Brick, concrete and plaster puff 12 to 24 dust particles in the surface colour for 0.6 s. Vending machines and physics furniture rock up to 2 degrees, settling in 0.5 s. Props under 20 kg take 0.3 × the fall impulse.

Misses. An air swing adds 0.08 s to recovery and leans the torso 8 degrees past extension. A missed heavy or lunge also stumbles 0.25 m forward and adds 0.20 s.

Residents fighting back pick jab 55%, cross 25%, hook 15%, heavy 5% (visible charge of 0.4 to 0.8 s), with uniform 0.9 to 1.6 s between attack starts (chosen, replacing today's fixed 0.73 s).

## States and edge cases

States: ready → windup on a press; windup → charging if held at its end, else active; charging → active on release, or ready after 2.5 s; active → recovery, or overcommit on a miss; recovery → next windup at the cancel point if a press is buffered, else ready.

Interruptions. A stagger or worse on the attacker, entering a vehicle, opening the phone or a menu, climbing, swimming, sitting or being detained cancels the punch and clears the buffer and combo. A flinch delays windup or charge by its length.

Gating. The activity state must allow attacking: on foot, grounded, not carrying two-handed. A press in the air fires on landing if landing comes within 0.15 s, else it is dropped. The activity is fighting from the first press until 4.0 s after the last punch thrown or received.

Arbitration. The punch is the lowest-priority click action; any offered interaction or held item's use wins, and today's product actions keep the click until held-item-use exists.

Targets. Seated residents flinch below a fall and fall out of the seat into ragdoll at a fall. Staggering people can be hit again at stance 0.6. Dogs taller than 0.5 m at the back can be punched using their mass; smaller ones cannot. A press during a satchel reach reverses it and punches once both hands are free, as today.

Persistence. Punch state resets on reload; damage persists through the damage model.

World. Time, weather and season change nothing here; reverb follows the audio system.

## Interfaces

Provided from `src/things/melee-punching/`:

- `throwPunch(attacker, {kind: 'auto' | 'jab' | 'cross' | 'hook' | 'heavy' | 'lunge', charge?, aim: {origin, direction}})`, used by the player and by resident fight logic. `'auto'` applies the combo, lunge and hold rules.
- `press()` and `release()` for the attack input, for touch-body-controls and gamepad-controls.
- Events on the feature-modules event bus: `melee.swing` at windup start `{attackerId, kind, charge, position, yaw, targetId?}`; `melee.hit` on contact `{attackerId, targetId?, surface?, kind, location, damage, impact, reaction: 'flinch' | 'stagger' | 'fall' | 'none', point, direction}`; `melee.miss` after an empty active window. Perception, crime, stamina, skill, camera and injury items read these.
- `reactTo(victim, hit)`, the flinch, stagger and fall rules, for kicks, shoves and thrown objects to reuse.

Used from dependencies. Their specs do not exist yet, so these are minimal assumptions from their wishlist entries; use the accepted specs' names:

- player-activity-state: whether attacking is allowed, and entering or refreshing a `fighting` activity with a timeout.
- interaction-arbitration: a click handler registered with priority and reach that receives press and release; the punch registers lowest.
- character-animation: clips on a full-body or upper-body layer with a speed factor, pausing an actor, per-frame bone positions, a ragdoll hand-off with an impulse at a point, and each person's mass and fitness. Until build data exists, roll it from the resident id: mass uniform 52 to 108 kg, fitness uniform 0 to 1.
- damage-model: a person hit (amount, location, direction, source) returning remaining health and knockout, a material hit (surface, point, energy), and hand damage to the attacker. Health is assumed to be 100 for an average adult; on another scale, scale every damage number by the same ratio.
- Also assumed: the audio system plays positioned sounds, and the capture harness can place the player, spawn a resident with a given build and replay clicks.

Existing code. Keep `Encounters` in `src/encounters.ts` (fight, run, down and return modes, bag drops, `src/cabins.ts` driver extraction, vehicle hits) as interim behaviour until resident reactions to violence replaces it, driven by `melee.hit` instead of a hit count. Keep `incident('Assault', …)` on a landed hit as the interim crime link. Replace `Connections.punch`, the swing test in `Connections.fight` and the procedural punch pose drawn while `p.elapsed - this.strike < .46` in `src/connections.ts`, the skin-vertex `touches` test in `src/contact.ts` for punches, `reactionPose`'s alternating recoil, the resident counter cadence in `Encounters.step` and the five-point `Encounters.damage` player health. Delete `combination`, `Encounters.swing`, `counterRight` and the `life.offer(...) else city.punch(aim)` click chain in `src/main.ts`. Keep the player's hurt pose, scaled by impact, and the 4 s knocked-out state as placeholders.

## Coverage

Punching works everywhere the player can stand on foot across the whole map, indoors and outdoors, against every resident, every dog taller than 0.5 m and every surface with collision. Every material-library material maps to one of the eight impact classes in `src/things/melee-punching/surfaces.ts`; a test fails on any unmapped material, and unknown surfaces fall back to concrete and log once. Variants: 3 or more each for jab, cross and hook, 2 each for heavy and lunge, 6 flinches, 8 staggers, 3 whooshes and 4 samples per impact class, all equally likely except where a rule above restricts the choice.

## Art direction

Nothing new is modelled. Clips come from a reproducible Blender script in `tools/things/melee-punching/`, exported as animation-only GLB to `public/assets/things/melee-punching/`.

Poses: orthodox guard, fists at cheek height, elbows in. The jab extends the lead arm with a 20 degree shoulder turn. The cross turns the hips 35 to 45 degrees and pivots the rear heel. The hook bends the elbow near 90 degrees. The heavy draws the rear fist 0.2 m behind the ear before the overhand, or dips the knees before the uppercut. The lunge lifts the rear foot. Recoveries return to guard. Reactions read from across a street. Dust uses the surface colour. No blood or marks.

Budgets: clips at most 1.5 MB, audio at most 1.2 MB, dust one draw call with at most 24 particles per puff and 4 puffs alive, contact testing at most 0.2 ms per frame with 20 fighters on the reference laptop. Render clips beside the rig's approved reference adult from character-animation on the standard turntable.

## Milestones

```json
[
  {"title": "Punch module, click routing and a jab that lands where the crosshair points", "goal": "Register src/things/melee-punching, route the click through arbitration and the activity state, and throw a crosshair-aimed jab with fist-sphere contact that emits the three events and records the interim assault. Remove the old punch path."},
  {"title": "Three-hit combo with buffering and per-punch variation", "goal": "Add jab, cross and hook clips with three variants each, the chain window, buffer, cancel points, movement caps and the variation rules."},
  {"title": "Charged heavy and running lunge", "goal": "Add the hold-to-charge heavy with overhand and uppercut, the 2.5 s cancel, and the running lunge with its travel and miss stumble."},
  {"title": "Weight: hit-stop, impact sound and misses", "goal": "Add hit-stop with victim shake, whooshes, the eight impact classes, vocals and the miss overcommit."},
  {"title": "Victim reactions by build, punch and location", "goal": "Apply damage through the damage model, compute impact, play flinch and stagger variants by direction, hand falls to ragdoll, and drive Encounters from melee.hit."},
  {"title": "Residents punch back with the same moves", "goal": "Fighting residents call throwPunch with the weighted choice and uneven rhythm; their hits on the player go through the damage model with hit-stop and sound."},
  {"title": "Walls, machines, props and full-map coverage", "goal": "Add material hits, dust, hand damage, rocking and prop impulses, map every material to an impact class with a test, and meet the performance budget."}
]
```

## Acceptance checks

Positions are metres east and south. Test residents are spawned by the capture harness with the stated build, idle and facing the player. Checks run at 10:00 on a Tuesday in October, clear, with the following camera unless stated. Setup A: player at the Arts Quad point (57.8, 58.1), yaw 1.438, pitch 0.084, a 75 kg, fitness 0.5 test resident 0.9 m ahead, crosshair on their head.

1. Milestone 1, player camera. Setup A; a 0.08 s click. Expected: the fist moves on the press frame and reaches the head within 0.18 s, one `melee.hit` (head, flinch) and an assault recorded.
2. Milestone 1, edge case. Setup A with the resident at 1.6 m; click. Expected: a `melee.swing` and `melee.miss`, no hit. With the resident 40 degrees left and the crosshair on a wall, no hit lands on them.
3. Milestone 1, wide view. Camera 8 m east of the player, 2 m up, looking at them; ten jabs 1 s apart. Expected: ten hits, the fist touching the head on every contact frame, none where it is visibly short.
4. Milestone 2, player camera. Setup A; three clicks 0.30 s apart, ten times. Expected: jab, cross, hook each time, 1.15 to 1.40 s per combo, no consecutive same-kind punches sharing a variant, hook duration varying by at least 0.04 s.
5. Milestone 2, edge case. Setup A; 20 clicks within 1.0 s. Expected: at most 4 punches start, in combo order, none before the previous cancel point.
6. Milestone 2, wide view. Camera 8 m to the side; walk forward jabbing. Expected: about 70% walk speed during jabs, feet sliding at most 5 cm per step.
7. Milestone 3, player camera. Setup A; hold 1.0 s and release. Expected: the arm draws back over the hold, the player cannot run, and the `melee.hit` shows kind heavy, charge 1.0 and reaction fall.
8. Milestone 3, edge case. Hold 3.0 s: the arm lowers at 2.5 s and nothing fires. Run at 5.8 m/s, tap 1.8 m from a resident: a lunge of about 1.2 m hits. With no resident: a 0.25 m stumble.
9. Milestone 3, wide view. Camera 10 m to the side; a heavy at a head, then at a torso. Expected: an overhand then an uppercut, readable at 10 m.
10. Milestone 4, player camera. Setup A at 60 fps with audio; jab, cross, hook, full heavy. Expected: freezes of about 3, 4, 5 and 8 to 10 frames with the victim shaking, impact sound within one frame of contact, no sample repeated across 8 further jabs.
11. Milestone 4, edge case. Five punches into air. Expected: whooshes, no freeze, recovery 0.08 s longer than a landed punch of the same kind.
12. Milestone 4, wide view. Camera 15 m away; hook one of three grouped residents. Expected: the other two keep moving during the freeze.
13. Milestone 5, player camera. Setup A with fresh residents of 55 kg fitness 0.2, 75 kg fitness 0.5 and 105 kg fitness 0.9, ten head combos each. Expected: the 55 kg falls by the hook every time, the 75 kg on the hook at least 6 times, the 105 kg never.
14. Milestone 5, edge case. A 75 kg resident walking away; one cross to the back of the head. Expected: surprise 1.4 in the hit data, a stagger or fall forward, and any ragdoll landing along the punch direction.
15. Milestone 5, wide view. Camera 8 m away; 12 crosses on fresh 75 kg residents from front, left and right. Expected: at least 4 different reactions, each away from the punch.
16. Milestone 6, player camera. Provoke a 90 kg, fitness 0.8 resident into fighting; stand still 20 s. Expected: attacks 0.9 to 1.6 s apart, at least three kinds, each hit on the player emitting `melee.hit` with varying damage, hit-stop and sound, and a larger hurt pose from a hook than a jab.
17. Milestone 6, edge case. While the player charges a heavy, the resident lands a staggering cross. Expected: the charge cancels, nothing fires on release and the next press is a jab.
18. Milestone 6, wide view. Camera 8 m to the side of check 16's fight. Expected: a resident heavy shows at least 0.4 s of windup.
19. Milestone 7, player camera. 0.8 m from the snack vending machine in the Health Sciences commons; a full heavy into it. Expected: a metal impact, up to 2 degrees of rock settling in 0.5 s, a material hit and 1 to 3 hand damage.
20. Milestone 7, wide view. Student Life Centre point (−240.5, −259.4), camera 6 m behind and 3 m up; jab the nearest brick or concrete wall. Expected: dust in the wall colour, a hard impact, a `melee.hit` naming the material, and a resident within 10 m in sight perceiving the swing.
21. Milestone 7, edge case. The material coverage test passes. Punching an unmapped test material plays concrete and logs one warning.
22. Milestone 7, performance. 20 residents and the player fighting in pairs at the Arts Quad point on the reference laptop. Expected: contact testing at most 0.2 ms per frame over 10 s, frame time within the gameplay budget.

## Out of scope

- The player's own reactions, ragdoll and knockout: player-hit-reactions, player-ragdoll-and-get-up, knockout-and-wake-up.
- Guard, dodge and counters: block-and-dodge. Soft lock and target switching: melee-targeting.
- Kicks, including at downed people: kicks. Shoves and tackles: shove-and-tackle. Holds: grapple-and-holds. Stealth knockdowns: sneak-takedown.
- Held items and weapons: held-item-use, improvised-melee-weapons. Thrown objects: throw-objects. Breaking glass and doors: break-glass-and-barge-doors.
- Stamina cost and strength growth: sprint-and-stamina, fitness-skills. Camera kick: camera-feel-effects. Bruises: visible-injuries.
- What residents do after being hit or seeing a fight, and reporting it: resident reactions to violence, perception, witness-reporting and crime-catalogue.
- Touch and gamepad buttons: touch-body-controls, gamepad-controls.
