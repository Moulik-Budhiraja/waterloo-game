# Shoving and running tackles

## Summary

The attack button gains two moves that use the whole body. A short press while the player walks into someone is a two-handed shove. It does no damage by itself, moves the person about 0.4 m and is taken as rude, not as an attack. What the person is pushed into decides the rest: a table catches or topples them, a crowd passes the push on, and a curb trips them. A press while sprinting at someone is a tackle. The player dives, both bodies go down with their shared momentum, and a fleeing thief drops what they took and stays down long enough for the player to stand first.

This item owns the choice between shove, tackle and punch for a moving press, both moves, the path of a shoved body, and the mild response to a harmless shove. Punches stay with [melee-punching](melee-punching.md), falling bodies and getting up with [player-ragdoll-and-get-up](player-ragdoll-and-get-up.md) and `physics-and-ragdoll`, and fear and fighting with [fight-or-flight-response](fight-or-flight-response.md).

**What exists today.** Checked in the code on 24 December 2026: `src/encounters.ts`, `src/crowd.ts`, `falls.ts` with its physics service, damage-model, perception, activity state and the player controller are built. melee-punching, fight-or-flight-response, player-ragdoll-and-get-up, player-hit-reactions, office-chair-riding, business-open-close-states and bicycle-riding are written specs with no code. So `takeRunningPress`, `threaten`, `requestFall`, `onFall`, `movementReady` and the 0.24 m step cannot be called yet. ice-and-snow-footing, crowd-contact, stumble-and-balance, resident-combat-behaviour, crime-street-robbery, grapple-and-holds and combat-and-body-foley do not even have a spec. Every use of one of these below names what happens without it.

## References

No video was played for this spec. Two animated GIFs were decoded and their still frames were inspected one by one. Times are frame counts multiplied by the delays stored in the file, so each is uncertain by one frame. A GIF may have been slowed or trimmed by the person who uploaded it.

- [Red Dead Online, a shove at a platform edge](https://media.tenor.com/UwkDmoqQviwAAAAM/red-dead-redemption-red-dead-redemption2.gif), 9 October 2020, 79 frames at 10 per second. The attacker closes in from frame 35, the hands meet the shirt at 37, there is space between the two at 39, and the victim falls back over the edge from 42 and is below it by 44. That is 0.2 s to contact, 0.2 s of pushing and 0.5 s until the victim drops. The attacker stays upright.
- [Red Dead Redemption 2, Arthur Morgan tackles a man](https://media1.tenor.com/m/8_GeFcCSplkAAAAC/arthur-morgan-arthur-morgan-tackle.gif), uploaded 15 December 2024, 20 frames of about 0.065 s. The head and shoulder are against the victim's trunk by frame 3 (0.20 s). The attacker drives forward on his feet, the victim's foot leaves the floor at about frame 11 (0.72 s) and both are on the boards by frame 16 (1.04 s). The shoulder is at waist height, the arms wrap the hips, and the attacker lands on top.
- [Steam discussion of the PC controls](https://steamcommunity.com/app/1174180/discussions/0/3714936444637957317/): a running left click shoves and a running F tackles. [Prima Games](https://primagames.com/tips/red-dead-redemption-2-controls) gives running and holding B on a controller as the tackle. Our game has one attack button, so speed separates the two moves here.
- [Forward propagation of a push through a row of people](https://arxiv.org/html/2503.19104), 97 pushes on eight people in rows of five. At elbow distance everybody moved above 75 N·s, and at arm's length above about 90 N·s. The distance reached grew with impulse up to 110 N·s and then stayed at 3 m. These numbers set the strength of the shove and the reach through a crowd.
- [Seminati and others, tackling biomechanics in rugby](https://isbs2015.sciencesconf.org/59133/Seminati.pdf), 2015. A 50 kg bag met a standing tackler at 4.06 m/s. The plotted bag speed drops from about 3.9 to 0.6 m/s in about 0.1 s. A tackle is therefore close to one inelastic impact, which is how it is solved here.
- GTA V is the main reference for the game. No usable GTA V clip of a shove or a dive tackle was found, so check 18 asks for one. The finished ragdoll spec counted a GTA V clip in which the body collapses 0.20 s after contact while it keeps travelling, and this spec keeps that behaviour.

Only timing and feel are taken. No animation, sound or image is copied.

## Player experience

You walk up to somebody blocking a doorway, keep walking and click. Both palms go to their chest, you lean, and they go back two quick steps with their arms out. They look at you. "What was that for?" Nobody runs and nobody calls the police. You click again and this time they square up or leave.

The same click beside a picnic table puts their hips against the edge and one hand down behind them. From a run-up a light person goes over it. At a curb the heel drops, they take one extra wild step, or they sit down in the road. In a packed crowd the next person takes a step as well, and the one behind sways.

A thief runs with a bag. You sprint, close the last two metres and click. Your shoulders drop, your arms open, the ground comes up and both of you hit it and slide. The bag is loose beside you. You are on your feet while they are still on their elbows. Had you missed, you would be the one lying on the pavement.

It fails if a punch comes out when the player meant to shove, if people slide like furniture, if the two bodies in a tackle pass through each other, if a click disappears during a chase without a visible reason, or if one shove empties the street.

## Behaviour and numbers

Distances are in metres on the ground between body centres, speeds in m/s and times in seconds of `player.elapsed`. DP are damage-model's points. **S** is the accepted press, **L** the launch and **C** the contact. Every value marked chosen is a design value to be tuned in the running game. Values without a mark come from the named source.

### Which move a press becomes

The press is judged once, on the update that accepts it, in this order.

1. The player must be on foot, grounded, upright, bare-handed, not in custody, and not in a seat, a vehicle, water, a fall or another committed act. Otherwise today's owner of the press keeps it.
2. **Tackle.** Run is held and the speed is at least 3.87 m/s, the lunge threshold of melee-punching. A valid person is ahead by the range test below.
3. **Shove.** Movement input of at least 0.5 has been held for at least 0.10 s, its direction is within 45° of a valid person, that person is within 1.10 m, and the previous punch started more than 1.15 s ago.
4. Otherwise it is a punch, or a lunge at running speed, exactly as melee-punching defines.

The 0.10 s keeps a single step before a punch from becoming a shove. The 1.10 m is chosen from an arm's reach of 0.72 m plus a chest radius of 0.29 m and 0.09 m of walking. The 1.15 s is the shipped chain window, so a player who walks forward while boxing keeps boxing. Input is used and not speed, because `crowd.separateContacts` stops the player 0.69 m from a standing person and `encounters.separate` stops them 0.66 m from somebody in an encounter, so a player pressing against them has a speed of 0. People walking a route are not held that way. A player who stands still always punches.

A **valid person** is a resident in `crowd.selected`, 16 or older, with a visible body, neither down nor seated, within 0.72 m of the player's height and not behind a solid by `clearStrike`. The person nearest the crosshair is chosen, then the nearest, then the lowest ID. People in a wheelchair, on a bicycle or in custody are valid only when that owner offers them. An invalid person changes nothing about the press. For a child this means a punch into the air, because melee-punching never hits anybody under 16 either. Seated means `seat` is set or the action is `seated`, `dining` or `study`; `falls.residentDown` itself refuses only the first two. `crowd.selected` is rebuilt about every 0.23 s with copied rows, at most 43 people on a computer and 26 on a phone, so an act keeps the ID and reads the current row or encounter on every update.

**Short press.** A shove uses the quick-punch rule: it launches at the later of S + 0.083 s and the release. At 0.25 s held the press becomes a heavy punch and this item gives it up without having shown anything. Boundary cases are 0.249 s, a shove, and 0.25 s, a heavy. A tackle ignores the length of the press.

### The shove

|Time|What happens|
|---|---|
|S to L|hands rise to 1.15 m; the act can still be cancelled|
|L|the target and speed v are fixed, and perception receives nothing yet|
|L + 0.10 to L + 0.22|contact window; each palm sweeps a 0.055 m sphere to at most 0.72 m ahead|
|C|first palm on the chest: impulse, reaction, sound and observation, once|
|C to C + 0.12|palms follow the chest; the player's speed is capped at 1.0 m/s|
|C + 0.12|the bodies are apart|
|L + 0.55|finish after a contact|
|L + 0.60|finish after a miss|

Earliest contact is 0.083 + 0.10 = 0.183 s after the press, the same as a quick punch, so both feel equally direct. The reference takes 0.2 s. The push of 0.12 s is chosen between the 0.1 s impact of the rugby test and the 0.2 s seen in the clip. The player keeps full steering throughout, and walking is limited only during the push. The controller has no way for a feature to limit speed today, so milestone 1 adds the `bindDrive` row under Changes in other files.

A press that arrives in the last 0.30 s before the finish is remembered and judged again at the finish by the four rules above. An earlier press is dropped. A miss costs only its time and publishes nothing, because an empty reach is not a blow.

**Strength.** `J = min(110, 60 + 15v)` N·s, where v is the player's speed at L. At v = 0 J is 60, at the 1.93 m/s walk 88.95, at 3.33 m/s 110, and at 3.87 m/s still 110. The slope is chosen so that a walking shove gives the 90 N·s that moved a whole row in the study. The cap is the study's 110 N·s.

**The victim** starts at `D = J ÷ m` and slows evenly to rest in T = 0.80 s, chosen to hold two quick steps. The deceleration is `a = D ÷ T`, the distance is `0.40 × D`, and the speed after a path of x is `w = √(D² − 2ax)`. The masses are chosen adult values for the five builds. The build comes from `appearance.build`, or from stamina 3, 4 and 5 as narrow, medium and full, as in melee-punching.

|Build|Mass (kg)|D at v = 0|Path|D walking, J = 88.95|Path|D at J = 110|Path|
|---|---|---|---|---|---|---|---|
|slight|60|1.00|0.40|1.48|0.59|1.83|0.73|
|narrow|68|0.88|0.35|1.31|0.52|1.62|0.65|
|medium|75|0.80|0.32|1.19|0.47|1.47|0.59|
|full|85|0.71|0.28|1.05|0.42|1.29|0.52|
|broad|97|0.62|0.25|0.92|0.37|1.13|0.45|

The direction is from the player to the victim at C. Someone facing the player steps backward, someone facing away steps forward, and someone side-on crosses their feet. On open flat ground they fall only if D is at least 1.75 m/s, chosen so that only a slight person hit from a run-up goes down. A slight person reaches it at J = 105, which is v = 3.0 m/s. On slippery ground T is divided by the traction from ice-and-snow-footing, limited to 0.5 to 1, so on ice T is at most 1.6 s and every path doubles. That item does not exist, so traction is 1 until it does.

**Moving the body.** The push runs in `Encounters.step` before the `impact + 0.26` rule and before the rules that end a `return`. Those rules delete a `return` within 0.21 m of home, so without this order a pushed person would jump back to their old place. Each sub-step tests `phys.blocked` and `phys.height`, not `phys.plan.floor`, because the shipped encounter motion refuses points inside a building and does not know upper floors. Afterwards a person outdoors walks home by the shipped `return` at 1.45 m/s. In a room or on stairs the push owner walks them back over the same swept path at 1.45 m/s, then removes the encounter. If that path is blocked they stay where they are until the room is left.

### What they are pushed into

The path is swept in steps of at most 0.05 m with the shipped body of 0.29 m radius and 1.58 m height. The first obstacle decides, with w at that point. Heights are measured from the victim's feet. All speeds in this table are chosen.

|Obstacle|Slow|Fast|
|---|---|---|
|Low solid, top above 0.25 and up to 0.95 m: table, bench, planter, low wall|w below 0.9: hips stop on the edge, one hand goes back onto it, and they lean for 0.35 s|w of 0.9 or more: they fall over or against it|
|Tall solid, top above 0.95 m: wall, railing, closed door, vehicle|stop|w of 0.9 or more: back slaps against it, stop, no fall|
|Step up, 0.05 to 0.25 m|w below 0.9: heel catches and they stop|w of 0.9 or more: they fall|
|Step down, 0.05 to 0.23 m: a curb or one stair|w below 0.6: they step down normally|w from 0.6: one extra step, adding 0.15 m and 0.20 s. w of 1.1 or more: they fall|
|Second step down in the same shove, as on stairs|step down below 0.6|w of 0.6 or more: they fall|
|Drop of more than 0.23 m|w below 0.5: they teeter for 0.35 s and stop at the edge|w of 0.5 or more: they go over|
|Water|stop at the edge|stop at the edge until an owner for residents in water exists|
|Level change below 0.05 m|ignored|ignored|

Teetering stops the body centre at the last supported position. A fall uses `falls.residentDown` with the remaining velocity w along the path, and physics decides everything after that, including rolling down stairs or landing below a ledge. That function takes no velocity today and gives every body the default 75 kg. The feature must call `bindRig(actor, resident, mass)` with the mass above before the fall.

**The table.** The shipped picnic table is a fixed solid of 1.926 × 1.59 m with its top at about 0.82 m (`src/site.ts`). A medium person 0.35 m from its edge after a walking shove arrives with a = 1.19 ÷ 0.80 = 1.483 and w = √(1.186² − 2 × 1.483 × 0.35) = 0.61 m/s, so they catch themselves. A slight person arrives with 1.483 and a = 1.853, w = √(2.198 − 1.297) = 0.95 m/s, and goes over. The table receives m × w at the hip through `impulseAt` if it is a movable body. Fixed tables take it without moving. Objects on the table are moved only if physics already owns them.

**Glass.** A pane is a tall solid. At w of 0.9 or more it receives one `shove` contact from damage-model, which is 50 condition points on ordinary or tempered glass, so a whole pane breaks on the second hard shove. A broken pane is an opening from the next update.

**Harm.** A shove costs 0 DP. If it ends in a fall, or against any solid at w of 0.9 or more, the victim takes damage-model's `shove` dose of 10 DP once. It is never charged twice in one shove. damage-model also bills a falling body that hits a movable body from a closing speed of 0.75 m/s (`impacts.ts`). For the first 0.40 s of a shoved fall, contacts with the player and with people in the same chain are left out of that billing; later contacts count as they do now. If a pushed person is hit by a vehicle within 5 s, `pushedBy(id)` lets the vehicle and crime owners name the player.

### Through a crowd

When the victim's centre comes within 0.58 m of another standing resident and is approaching, 60% of the momentum passes on. The victim keeps 0.4w. The next person starts at `0.6 × m₁ × w ÷ m₂` along the line between the two. Below 0.30 m/s they only sway, with 0.05 m of upper-body lean. From 0.30 m/s they stagger by the same rules and can push the next person. The share is chosen so that the push dies out over two or three people, as it does in the study at this strength.

The chain ends after three people beyond the first, or 3 m from the first contact, whichever comes first. Each person is moved once per shove. Nobody but the first person takes the 10 DP, unless they fall. A child under 16, a seated person or anyone owned by another act stops the chain like a wall without being touched.

Example, medium people 0.60 m apart after a walking shove: the first travels 0.02 m and arrives at 1.16 m/s, so the second starts at 0.70 m/s. The second arrives at √(0.70² − 2 × 0.87 × 0.02) = 0.67 m/s and the third starts at 0.40 m/s. The third arrives at √(0.40² − 2 × 0.50 × 0.02) = 0.37 m/s and the fourth gets 0.22 m/s, so the fourth only sways. At a spacing of 0.80 m the second starts at 0.52 m/s and travels 0.21 m, which does not close the 0.22 m gap, so only two people move.

### Rude, not violent

A shove without harm is not a threat and must not reach fight-or-flight as one. The victim answers after the stagger. The count is of harmless shoves by the player on that person in the last 60 s, chosen.

|Count|Response|
|---|---|
|1|turns to the player over 0.40 s, says one line, glares for 2.5 s, then goes back to what they were doing|
|2|resolve of 0.47 or less: says a parting line and walks away to 6 m. Resolve above 0.47: it is a threat|
|3 or more|a threat for everyone|

Somebody whose trust in the player is already −2 or lower starts one row further down. Each harmless shove lowers `city.state.remember(id).trust` by 1, calls `state.save()` and creates no incident, fine or report. This is the trust in `src/city-state.ts`, not the one in the relationships service. The game already treats trust below 0 as a refusal: after one shove a person who was at 0 will not give directions or work until the player picks the shipped "Apologize" choice. That is kept, because it is the lasting cost of being rude. Conversation is refused while the person's encounter is active. A **threat** is sent as `threaten(id, {kind: 'miss', by: 'player', at, seen: true})`, the mildest kind that item has, and the person then fights, flees or leaves by its rules. Until it ships, `Encounters.strike` with its `extraction` flag starts the shipped choice without damage: fight if resolve is above 0.47 and the person has more than one hit left, otherwise run.

A shove that causes harm is a blow: damage-model reports it, fight-or-flight treats it as a threat in that frame, and the city records `incident('Assault', 10, witnesses, id)` and then `state.save()`. The 10 is chosen below the punch's 25. `incident` itself lowers the victim's trust by 2, to −2 or less, and each witness's by 1, and it charges nothing without a witness, so a harmful shove does not also subtract the 1 above. Somebody who falls gets up into the shipped `return` state, which has no reply. The feature holds the reply and starts it when `recovering` ends. People moved by the chain look at the player for 1.5 s if they can see them, and the nearest one may speak. They lose no trust. A person who was already fighting or fleeing gives no line. They stagger and continue.

First lines are "Hey, watch it.", "What was that for?", "Excuse you." and "Don't touch me." Parting lines are "I'm not doing this." and "Leave me alone." The choice is the person's ID modulo the number of lines. They are new entries in the message catalogue, sent through `state.residents?.line(id, key)` and `notify(ref(...))` like the warnings in `src/connections.ts`, and the same line is not used twice within 10 s in one place.

### The tackle

|Time|What happens|
|---|---|
|S|a valid person is ahead within 25° of the player's travel; the act is taken|
|S to G|waiting stride, at most 0.30 s, only if the person is not yet in range|
|G to G + 0.10|shoulders drop and arms open; steering toward the target at up to 120° per second|
|L = G + 0.10|the drawn feet leave the ground; direction is final; speed rises by 0.70 m/s, to at most 6.5|
|L to L + 0.35|low dive, hips falling from 0.95 to 0.75 m|
|C|a 0.20 m shoulder sphere at 0.95 m touches the trunk or hips, or the centres are within 0.55 m|
|L + 0.35 without contact|a miss: physics takes the player at the current velocity|

**Who moves the player.** Input alone moves the walker today, at 5.8 m/s at most. `bindFlight` takes one owner, jump-and-landing, and `requestMove` only adds small grounded steps, so neither can carry a dive. The new `bindDrive` gives the controller a horizontal velocity, and the controller still sweeps, slides and follows the floor. The walker stays grounded for the whole dive, and only the pose leaves the floor. A truly airborne walker would count as a jump, and activity state denies `fight` in the air. During the dive both `encounters.separate` and `crowd.separateContacts` must skip the target's ID, because they would otherwise stop the player at 0.66 or 0.69 m, before the 0.55 m contact.

**Range.** With closing speed c along the line between them, the person is in range when `d − 0.55 ≤ 0.10c + 0.35(c + 0.70)`. With the player at 5.8 m/s:

|Target|c|Range at G|Range with the 0.30 s wait|
|---|---|---|---|
|standing|5.80|3.41 m|5.15 m, capped at 5.0 m|
|fleeing at 3.55 m/s|2.25|1.81 m|2.48 m|
|running at the player at 3.55 m/s|9.35|5.00 m|capped at 5.0 m|

If c is 0 or less the press is not a tackle. The wait exists because a click slightly too early would otherwise become a lunge, and a lunge ends at walking speed and loses the thief. If the target is still out of range after 0.30 s, the player keeps sprinting with no lunge and no penalty, and the next press is judged again. The 0.30 s equals the punch memory. The shoulders lean forward slightly during the wait, so the press is acknowledged.

**Contact.** Both bodies take one common velocity along the travel, `V = (75p + m·q) ÷ (75 + m)`, where p is the dive speed and q the victim's speed along the same line. Both also get 1.0 m/s downward. Contacts are:

|Case, medium victim|V|Victim's change|
|---|---|---|
|standing, p = 6.5|3.25|3.25 forward|
|fleeing at 3.55|(487.5 + 266.25) ÷ 150 = 5.03|1.48|
|running at the player at 3.55|(487.5 − 266.25) ÷ 150 = 1.48|5.03 back|
|standing, slowest dive, p = 4.57|2.29|2.29|
|standing, broad, p = 6.5|487.5 ÷ 172 = 2.83|2.83|

Both falls are explicit decisions, so they happen even where the change is under the physical threshold of 3.2 m/s. A player's hips 0.80 m above their resting height, moving down at 1.0 m/s, land after about 0.32 s. That is faster than the 0.85 s from contact to ground in the reference, where the attacker first drives forward on his feet. It is chosen because it returns control sooner. If the review finds it weightless, first reduce the downward speed to 0 (0.40 s).

The two trunks are linked by one ball joint from the player's spine to the victim's hips, with a force limit of 600 N, chosen to turn and drag but not to lift. It is removed at the first ground contact of either trunk, at C + 0.35 s, when 0.10 m apart, or when either body changes owner, whichever is first. It must be removed before either body starts to rise. `PhysicsService.joint` already takes a `ball` with `maxForce` and returns `{remove()}`; a limited joint does not correct position, so it cannot snap the bodies together. falls must create it, because the body handles belong to falls. Two released rigs already collide with each other, so the arms must be outside the victim's fitted parts on the update of the handover. A flying rig does not collide with standing people.

**Damage.** The victim takes 20 DP on the torso, sent as cause `shove` with an explicit `dose` of 20. That is one fist, below the 30 at which damage-model would start its own fall, so physics alone owns this one. At zero health the usual unconscious rules apply. The player loses nothing from the contact. This needs a change: `impacts.ts` bills both rigs when they touch at 0.75 m/s or more, `floor(speed × √(mass ÷ 60))` points each, so the linked pair would hurt each other several times. Contacts between the two tackled bodies must be left out until both are back on their feet. Contacts with fixed ground and walls are not billed there. Later traffic or loose objects charge what their owners decide, once each.

**Getting up.** The player uses the ordinary recovery. The shipped one is forced at 1.65 s of supported time and takes 0.95 s, so it ends at about 2.60 s, and player-ragdoll-and-get-up sets a limit of 3.00 s. The victim may start to rise at the latest of C + 2.6 s, 0.60 s after the player can move, and their own rest rule. "Can move" is that item's `movementReady` when it exists, and until then the update in which falls returns the player. If the player is stuck low, the victim is released at C + 4.5 s. The 2.6, 0.60 and 4.5 are chosen so that a tackle normally leaves the player standing first. The time is written to the encounter's `until` after physics publishes `down`, because that event resets it to 0. It is held far ahead until the player can move, then set to the final value.

**A miss** puts only the player down, with 0 DP. Hitting a wall, a door or a vehicle in the dive ends it at the surface and gives the body to physics with its velocity. If the floor falls by more than 0.20 m under the diving walker, the body goes to physics there with its velocity. A second person who comes within 0.60 m of the tackled pair in the first 0.40 s receives a 45 N·s push, chosen as half a shove, once each and at most three people.

### Stopping a thief

A tackle always lets go of what the victim carries, at C. A satchel is released with `city.impact(resident, episode)`, the shipped call that throws it as a loose object, saves the owner's loss and ignores a repeated episode. It then takes a moment to land. Only if that call does not handle it does the feature use `encounters.drop`, which places the bag beside the person and can refuse on water, against a wall or on a floor more than 0.21 m different. A refused bag stays with its owner. Stolen property held by another item falls through its registered `drop` callback. A tackle whose victim is registered as a fleeing thief, and whose theft the player saw or was the victim of, creates no incident and no loss of trust among witnesses who also saw the theft. Any other tackle is `incident('Assault', 25, witnesses, id)`, and the victim answers through fight-or-flight when back on their feet, or through the same `strike` fallback as a threat. No owner of a fleeing thief exists in the game today, so only the test control registers one until the crime items ship.

A tackled thief does not simply run again. The shipped recovery ends in `return`, so this item must hold the person when `recovering` ends. On rising, if the player is within 3.0 m, they stand with open hands for 15 s and then walk away. If the player is farther than 3.0 m they flee once more, and a second tackle ends it. The theft's owner may replace this with an arrest. In milestone 4, before the registration exists, a tackled runner keeps the shipped `return` state and walks home, which also ends the chase.

## States and edge cases

States are `idle`, `ready` (a shove press), `push`, `wait`, `gather`, `dive`, `down` and `finish`. One act exists at a time. Every accepted act sends exactly one `finish` or `cancel`. The act takes the shipped `combat` activity, whose `fight` intent is allowed while walking or running and denied with both hands full. A fall sets the `down` status, which cancels that activity, so the act keeps its own `down` state, timers and joint and does not finish because of the cancellation.

- **Before launch** anything that takes the player cancels it: map, phone, lost focus, hit reaction, custody, a vehicle, teleport or a new held item. Nothing is published and no press is remembered.
- **After the shove's launch** a hit on the player ends the arms, and a contact already made stays. If a hit and the shove fall on the same update, damage-model's order decides and both count.
- **After the dive's launch** the act cannot be cancelled by input. Pause freezes it. Custody, death or teleport removes the link and gives both bodies to their owners.
- **Target gone before contact.** If they stream out, die, enter a building or become seated, the shove ends as a miss and the dive carries on.
- **Long update.** An update of up to 0.40 s is processed in 1/120 s steps. It gives at most one contact, and at the right place.
- **Player falling into the same obstacle.** The player does not follow a shoved person over an edge, because the controller owns their feet during the push.
- **Victim leaves the world.** If physics loses the victim to an unloaded area, the resident returns to their usual place by the existing recovery. The act finishes.
- **Rise blocked by the player's body.** The victim keeps searching for a clear place by the shipped rule. The bodies are never moved apart by teleport.
- **Late results.** A callback carries the act's serial. One from an older act, body generation or session is ignored.
- **Stop, restart and reload.** Stopping the feature removes links, callbacks, the drive and pushes, and gives each staggered person to `return`. `walk.things.stop()` stops every feature, not only this one. An error during setup stops the whole game from starting, so setup only registers and reads nothing that can be missing. An error during an update is caught here: the act is cancelled, everything it holds is released and the error is logged. Nothing of this item is saved. Trust, damage, incidents and property are saved by their owners. The 60 s counts are forgotten on reload.
- **Station passengers.** The `Shove` choice at University of Waterloo Station stays with `src/response.ts`. Its people are not in `crowd.selected`, so an attack press never reaches them.
- **Dogs.** A dog is never a target. Its owner can be shoved, and the leash owner decides about the lead.
- **Phone.** A tap on the scene with the stick held is a short press. The `#primary` button follows the same rules. No prompt or label is added.

## Interfaces

Code goes in `src/things/shove-and-tackle/` with its descriptor in `thing.ts`, tools in `tools/things/shove-and-tackle/`. There are no asset files. The scope is world, version 1, with no saved payload.

```ts
type Act = {
  serial: number, kind: 'shove' | 'tackle', actor: string, target?: number
  phase: 'launch' | 'contact' | 'miss' | 'finish' | 'cancel'
  at: number, speed: number, impulse?: number, velocity?: [number, number, number]
  outcome?: 'step' | 'lean' | 'wall' | 'stumble' | 'fall' | 'edge', harm: number, moved: number[]
}
pushing.onAct(fn: (a: Act) => void): () => void
pushing.read(): Act | undefined
pushing.pushedBy(id: number): string | undefined      // within the last 5 s
pushing.shove(actor, target, speed): Result           // for resident-combat-behaviour
pushing.tackle(actor, target, velocity): Result
pushing.offerTarget(owner, {valid(id), eject?(id, reason, impulse)}): () => void
pushing.registerThief(owner, {of(id): {seen: boolean} | undefined, drop(id), rise?(id)}): () => void
```

`Result` is `{ok: true}` or `{ok: false, reason}`. The reasons are `busy`, `invalid-target`, `blocked`, `unavailable` and `unknown`; an unknown actor, target or kind returns `unknown` and is never ignored in silence. A second registration for one owner throws. Listeners run in order after the update's own work, from a queue. An error in one is caught and logged and the rest still run. Listener time counts in `cost()`, and a listener must not do file, network or map work. With target `'player'`, `shove` goes to player-hit-reactions, which owns the player's 0.24 m step and 10 DP, and `tackle` goes through `requestFall`. Neither exists yet. Without the first, `shove` on the player charges the 10 DP through damage-model and moves nobody. Without the second, `tackle` uses `falls.playerDown`. These two calls are the part that resident-combat-behaviour needs. It decides when a resident uses them.

### Changes in other files

|Owner and place|Change|Without it|
|---|---|---|
|melee-punching|Its `takeRunningPress(owner, fn)` is asked only for running presses. It must become `takeMovingPress(owner, fn)`, asked for every press with movement held. `fn` returns `'now'` (the act is taken), `'quick'` (call `launch` in place of the quick stroke) or `false`. It does not call at all if the press becomes heavy. The old name stays as an alias for running presses|melee-punching has no code yet. The feature wraps `city.punch`, which the `equipment` offer in `src/main.ts` calls on the press, and shoves on the press, with no heavy rule|
|`src/things/player-controller/controller.ts`|new `bindDrive('shove-and-tackle', fn)`, one owner, asked each step where `groundMove` is asked. `fn` returns nothing, a speed cap (1.0 m/s in the push), or a horizontal velocity up to 6.5 m/s that replaces input (gather and dive). It reports a blocked sweep or a floor drop above 0.20 m|the player is not slowed in the push, and there is no tackle|
|`src/encounters.ts`|`Reaction` gets an optional `push` with start, direction, D, T and reply. `step` handles it before the `impact + 0.26` and `return` rules, with `phys.blocked` and `phys.height`. A person with no encounter gets one with mode `return`, so they walk back afterwards. `separate` skips one given ID during a dive|none; milestone 1 delivers the push and milestone 4 the skip|
|`src/crowd.ts`|`separateContacts` skips the same ID during a dive|none; milestone 4 delivers it|
|`src/things/physics-and-ragdoll/falls.ts`|`residentDown` and `playerDown` accept a velocity and a reason of `shove` or `tackle`. `knockDown` already accepts a velocity but labels it `landing`. A new call links two released bodies through `PhysicsService.joint` and returns a remove function|shoves that should fall stop instead, and there is no tackle|
|player-ragdoll-and-get-up|none; `requestFall`, `onFall` and `movementReady` are used for the player only. That spec leaves residents to the passive path, so the victim always uses `falls.residentDown`|the two `falls` calls above|
|`src/things/perception/actions.ts`|`shove` and `tackle` join the `Action` type. `senses.ts` needs no edit: it already gives `shove` the contact, torso and other points, and a `tackle` event lists the same points in its `required` field. Both use the `impact` sound|`strike` for a tackle, nothing for a shove|
|`src/things/damage-model/impacts.ts`|a filter that skips contacts between two named actors: the tackled pair until both are up, and a shoved faller with the player and the chain for 0.40 s. The dose itself needs no change, because `contact` takes an explicit `dose`|none; milestones 2 and 4 deliver it|
|fight-or-flight-response|none; `threaten` is used as published|`Encounters.strike` with `extraction`|
|`src/connections.ts`|a shared function for the bag release and incident now inside `hit`, and `clearStrike`, which is private, made available to this feature|none; milestone 1 delivers `clearStrike`, milestone 2 the shared function|
|`src/main.ts`|the binding of the feature, and `walk.pushQA` under `?qa`|none; milestone 1 delivers it|

Gossip counts only shoves whose place is University of Waterloo Station and whose producer is the station's `response`, so a city shove adds no news and that filter must stay. When melee-punching is built, its checks 11 to 13 and 19, which click while running and expect a lunge, must call `walk.pushQA.enable(false)` first.

The builder runs these unchanged, and they must give the same results:

- In a browser: `tests/play.mjs`, `tests/contact.mjs`, `tools/things/physics-and-ragdoll/falls.mjs`, `tools/things/held-props-and-grips/impact.mjs` and `tools/things/player-controller/regressions.mjs`. The first three click while standing.
- With `node --test`: `encounters`, `free-roam` and `recovery` in `tests/`; `physics-and-ragdoll/falls`, `player-controller/controller`, `player-controller/ownership`, `damage-model/model`, `damage-model/population` and `held-props-and-grips/grips` in `src/things/`; and `tools/things/perception/accounts.test.mjs`. Each name ends in `.test.mjs`.

**Hooks for other items.** None of these can connect yet. bicycle-riding supplies `eject` for a tackled rider. office-chair-riding keeps its own push of an occupied chair. business-open-close-states receives the body speed from physics for raised chairs. crowd-contact owns running into people without a press, and stumble-and-balance owns the player's own trips. crime-street-robbery and the crime catalogue use `onAct` and `registerThief`. combat-and-body-foley replaces the sounds. grapple-and-holds may take a press before this item when its button is held.

## Coverage

The rules use collision, floor height and resident data, not placed content, so they apply wherever `crowd.selected` holds an adult: every street, park, station approach and enterable room in Waterloo and Kitchener. Rooms and upper floors hold only patrons, people being guided and people in an encounter, and many rooms have nobody. Shipped encounter motion does not work indoors, which is why the push has its own movement rule. Until fight-or-flight ships, a threatened person indoors turns to the player but cannot run. The population file has 2,493 people, 2,021 of them 16 or older, with 495 slight, 518 narrow, 470 medium, 508 full and 502 broad across all ages. Generated residents use the stamina rule.

The variants to prove are five builds, front, back and side contact, each obstacle row, spacings of 0.60 and 0.80 m, standing, fleeing and oncoming tackles, and dry, rain, snow and night. The map file has 58 picnic tables. The one nearest the Arts Quad, at (129.63, 113.82), must not be used: `src/south-campus-tables.ts` replaces it with two slatted tables of another size and angle. The checks use the next one, at (−29.88, 213.51), yaw 0.63, about 188 m away, with no other mapped prop or tree within 4 m. A curb line of 12.6 m runs from (−457.938, 174.785) to (−445.647, 177.502). Whether its walkable floor has a step has not been confirmed, so exact curb numbers use a test ledge and the real curb proves coverage.

## Art direction

All poses are original keyframes on the approved adult body. Heights are above the feet, forward is from the chest centre, and values are chosen from the inspected frames.

|Pose|Hands|Trunk|Legs|
|---|---|---|---|
|Shove, ready|both at 1.15 m, 0.25 m forward, palms out, 0.30 m apart|0.05 rad forward|walk cycle|
|Shove, farthest|both at 1.28 m, 0.72 m forward|0.20 rad forward|one foot planted ahead|
|Victim, backward steps|arms out 40° and elbows bent 20°, the stagger of player-hit-reactions|0.25 rad back, recovering by T|two steps, landing at 0.20 and 0.50 s|
|Lean on a table|one palm on the top behind the hip|0.15 rad back|feet 0.20 m from the edge|
|Curb stumble|arms up to shoulder height|0.30 rad toward the fall|one long step, 0.35 m|
|Tackle, gather|arms open 0.70 m apart at 0.95 m|0.45 rad forward|sprint cycle|
|Tackle, dive|the same height, reaching 0.55 m|1.05 rad forward, head to one side|both legs trailing|

Planted feet may not slide more than 0.05 m. Hands never go more than 0.01 m into a body. During a fall physics owns the pose. There is no slow motion, flash, dust burst, number or screen shake. Camera movement for the tackle comes only from the camera's shipped following of a fallen player.

Sounds are made in code until combat-and-body-foley exists. All values are chosen.

|Sound|Recipe|Gain|
|---|---|---|
|Shove|noise under 900 Hz for 0.05 s with a 70 Hz sine for 0.06 s|0.30|
|Body against a table or wall|140 Hz sine for 0.08 s with noise under 1.2 kHz|0.45|
|Tackle contact|sine from 80 to 45 Hz over 0.16 s with cloth noise, 400 to 1,500 Hz, for 0.20 s|0.70|

They add no triangles, draw calls or textures. The time limit is 0.10 ms per update on average with one act and four moved people, chosen to match the punch. It has not been timed.

## Milestones

```json
[
  {"title":"A walking press shoves","goal":"The press rules through melee-punching's extended hook or, without it, a wrapper on city.punch, the two-handed shove with its drawn arms and contact, the controller's speed cap, the stagger by build in Encounters outdoors and indoors, the shove sound, onAct events and the pushQA control. The victim walks back without a reply."},
  {"title":"Tables, walls, curbs and drops","goal":"Every obstacle row with leaning, stumbling and falling, the 10 DP for a harmful end, its incident, hard contacts on glass, falls that inherit the shove's velocity and the victim's mass, and the filter against double billing."},
  {"title":"Crowds and a rude reply","goal":"Momentum passed through up to three more people, the reply by count and trust with its lines, the handover to fight-or-flight or its strike fallback, and perception events with their witnesses."},
  {"title":"The running tackle","goal":"The controller's dive velocity, the wait, gather, dive, contact and miss, a release of the satchel and an incident, a shared velocity and short link for both bodies, 20 DP, bystander pushes, and a rise order that puts the player up first."},
  {"title":"Stop a thief","goal":"Stolen property returned by its owner's callback, the thief registration with its surrender or second flight, lawful and unlawful tackles, and the shove and tackle calls that residents and other items use."},
  {"title":"Prove it across both cities","goal":"All builds, ground types and weather in Waterloo and Kitchener, equal full and reduced detail, the time budget, restart, and a comparison with footage and blind reviewers."}
]
```

## Acceptance checks

### Common setup

None of these checks has been run. Expected values come from the rules above and from reading the code.

- Use the capture harness with `?qa`, 960 × 540, and the case fields `when` `2026-09-17T17:03:00-04:00`, `sky` `Clear` and `seed` 12345. Replacing `Date.now` alone does not set the game's clock. Inputs are rows of update number and key or `buttonDown`/`buttonUp`; a row at n acts in update n + 1, and every held key must be released before the case ends. Convert the times below at 60 updates per second. All times may be late by one update, 0.0167 s. Distances after a shove may differ by 0.02 m.
- The harness replaces `performance.now`, so real time is measured only in a plain `?qa` page. Its people and objects come from `registerCapture('shove-and-tackle', ...)`, which milestone 1 delivers. They are gone after a reload and must be set up again.
- Checks that name `threaten`, `movementReady`, the 0.24 m step or a heavy punch need that other item. If it is not built when the milestone is reviewed, run the stated fallback instead and report which one was tested.
- `walk.pushQA` does not exist today. Milestone 1 delivers `reset()`, `trace()`, `enable(on)`, `person(id, {x, z, a, build, age, hp, trust, resolve})`, which moves the source row that `crowd.selected` copies, not the copy, and waits for the next selection, `force({speed})`, which fixes v or the sprint speed for one act, and `fixture(kind, distance)`, which puts a temporary wall, table or pane behind the victim. Milestone 2 adds `ledge(height, distance)`, milestone 3 `row(count, spacing)`, milestone 4 `flee(id, speed)`, milestone 5 `thief(id, seen)` and milestone 6 `view()`, `detail('auto' | 'full')`, `cost()` and `bypass(on)`. `reset()` removes all of it.
- **F:** `walk.go(45.899, 42.648, 2.2 + π, 0.22)`. Alex, 100064, stands 0.83 m ahead at (46.57, 42.16), facing the player, with 100 DP, stamina 5, so full build, and resolve 0.567. Kiran stands only 0.64 m behind the player there, so first move Kiran 5 m aside with `person`.
- **L:** `walk.go(41.702, 45.608, 2.2 + π, 0.22)`. Kiran, 100063, stands 4.5 m ahead with 80 DP and a medium build. Move Alex 5 m aside with `person`. The map file has no prop, tree or building on this line, but the quad's own furniture is placed by code and the run-up has not been seen to be clear.
- **T:** `walk.go(-28.53, 215.36, 0.63, 0.22)`, facing the picnic table at (−29.88, 213.51). Put Kiran at (−29.03, 214.67) with `person`, facing the player. That is 1.435 m from the table's centre along its short side, so the gap from body to edge is 1.435 − 0.795 − 0.29 = 0.35 m, and the player is 0.85 m from Kiran. Kiran's usual place is about 187 m away, so an ordinary encounter would be removed for being over 52 m from home; `person` must move the home too. About one table in five has diners. Confirm that the table is drawn, nobody is seated and `walk.phys.blocked` is false at both standing points, otherwise use `fixture('table', 0.35)` at F and report it.
- **Q, wide view:** a `fixed` camera at (53.57, 10.54, 49.16) with angles (0.785, 0.384), which looks at Alex from 10.68 m.

### Checks

1. **Milestone 1, player view.** At F hold W from 0, force v = 1.93 and click from 0.15 to 0.20 s. Expect a shove, launch at 0.233 s and contact from 0.333 to 0.453 s. Without melee-punching's hook, which reports the release, the launch is at 0.15 + 0.083 = 0.233 s as well. J is 88.95, D is 88.95 ÷ 85 = 1.05 m/s and Alex moves 0.42 m in 0.80 s. Alex keeps 100 DP, stays standing and both palms touch the chest on the contact frame. No incident is recorded.
2. **Milestone 1, wide view from Q.** Repeat check 1 with each build, and once with Alex facing away. Expect 0.59, 0.52, 0.47, 0.42 and 0.37 m for slight to broad. Alex must take two visible steps each time, and forward ones when facing away. No planted foot slides more than 0.05 m.
3. **Milestone 1, edges.** Standing still, a click at F is a punch. With W held for 0.08 s it is a punch, and for 0.12 s a shove. With the button held for 0.249 s it is a shove, and for 0.25 s a heavy punch, checked in a unit test with melee-punching's hook. While that item is not built there is no heavy punch: both lengths give a shove that launches 0.083 s after the press. A punch followed 0.80 s later by a walking click is a second punch. With Alex at 15 years no shove happens and Alex does not move. At 1.09 m it is a shove and at 1.11 m it is not. Opening the map 0.05 s after the press gives one `cancel`. With v = 0, 3.33 and 3.87 the impulses are 60, 110 and 110.
4. **Milestone 2, player view.** At T force v = 1.93 and shove Kiran. Expect w = 0.61 m/s at the edge, a lean of 0.35 s with one palm on the table, and 80 DP. In a fresh run make Kiran slight. Expect w = 0.95 m/s, a fall over or against the table, and 80 − 10 = 70 DP, with no second charge from the fall touching the player. No body part may be inside the table by more than 0.01 m when at rest.
5. **Milestone 2, wide view from Q.** At F put `ledge(0.15, 0.10)` behind a medium Alex and force v = 1.93. At the edge w = √(1.186² − 2 × 1.483 × 0.10) = 1.05 m/s, so expect a stumble and a path of 0.47 + 0.15 = 0.62 m. With a slight Alex, w = √(2.198 − 0.371) = 1.35 m/s, so expect a fall and a loss of 10 DP.
6. **Milestone 2, edges.** Behind a medium Alex, a wall 0.10 m away gives a slap at 1.05 m/s, 10 DP and no fall. A wall 0.40 m away is reached at √(1.407 − 1.186) = 0.47 m/s and gives a stop and 0 DP. A 0.60 m drop at 0.10 m sends Alex over it, and at 0.42 m, where w is 0.40 m/s, Alex teeters. An ordinary pane at 0.10 m has 50 of 100 points after one shove and is broken after a second from the same distance. A shove at open flat ground with J = 110 drops a slight Alex (1.83) and not a narrow one (1.62).
7. **Milestone 3, player view.** At F shove Alex once. Expect a turn within 0.40 s after the stagger, one line, a glare of 2.5 s, trust lower by 1, no incident, no fight, and nobody running. Shove again within 60 s. Resolve 0.567 is above 0.47, so expect one threat and then the result of fight-or-flight. Without that item expect `Encounters.strike` with `extraction` to choose `fight` and Alex to keep 100 DP. Before the second shove, talk to Alex after the encounter ends and expect the shipped refusal with its "Apologize" choice, because trust is −1. In a fresh run set resolve to 0.40. Expect Alex to walk away to 6 m after the second shove and a threat only after the third.
8. **Milestone 3, wide view from Q.** Place `row(4, 0.60)` of medium people away from the player, with Alex as the first, and force v = 1.93. The row reaches 1.80 m behind Alex, or 2.40 m at 0.80 m spacing. `row` must refuse the place if `phys.blocked` is true at any of the four points; then use L. Expect starting speeds of 1.19, 0.70 and 0.40 m/s, within 0.03, and a sway for the fourth. With `row(4, 0.80)` only two people may move their feet. Nobody loses health and only the first loses trust.
9. **Milestone 3, edges.** Put a 12-year-old second in the row. Expect the chain to stop with the child not moved. Set trust to −2 and expect the first shove to be answered as the second. Shove somebody who is already fighting and expect a stagger, no line and the fight to go on. With a wall 0.10 m behind Alex expect one `Assault` with a fine of 10 if a witness identified the player, and 0 if not. Alex's trust falls to −2, not −3, and each witness's by 1. Read each onlooker with `walk.residents.service.recall(id, {kind: 'perception'})`. The stored `outcome` is JSON; expect one with `visible.action` of `shove` only for those who could see it. Someone who only heard the sound, within 16 m, may have a record with no `visible.action`. Do this check in daylight, since the light value can be 0 in a room. The station's own `Shove` choice must work as before.
10. **Milestone 4, player view.** At L hold W and Shift from 0, force 5.8 m/s and click at 0.50 s with a gap of 2.47 m. The range is 3.41 m, so there is no wait. Launch is at 0.60 s with a gap of 2.47 − 0.58 = 1.89 m. Contact is after (1.89 − 0.55) ÷ 6.5 = 0.21 s, at 0.81 s. Expect both bodies at 3.25 m/s forward, both trunks on the ground between 0.25 and 0.60 s after contact, 80 − 20 = 60 DP for Kiran and no loss for the player, still true when both are standing again. The trace must show the gap between centres falling through 0.69 and 0.66 m without the player stopping. The player must be able to move at least 0.60 s before Kiran starts to rise, and by 3.00 s of supported time; the shipped recovery should give about 2.60 s.
11. **Milestone 4, wide view from Q.** Put Kiran on open ground in front of Q and make Kiran flee at 3.55 m/s with the player 2.30 m behind at 5.8 m/s. Click. The range is 1.81 m, so expect a wait of (2.30 − 1.81) ÷ 2.25 = 0.22 s, a launch 0.32 s after the press and a contact within 0.35 s of it. Both then move at 5.03 m/s, the link is gone by contact + 0.35 s, and the bodies never overlap by more than 0.03 m. The player ends partly on top of or beside Kiran.
12. **Milestone 4, edges.** Repeat 11 from 2.60 m. Since 2.60 is more than 2.48, expect no lunge, no dive and unchanged sprint speed. Move the target 1.5 m sideways 0.05 s after launch and expect a miss, one fall and 100 DP for the player. Dive at a wall 1.5 m ahead with a target behind a pane and expect no tackle, because `clearStrike` fails. At 3.86 m/s expect no tackle and at 3.87 m/s one. Release the button after 0.05 s or hold it for 1 s and expect the same tackle. Pause during the dive for 5 s and expect it to continue from the same position. Force one update of 0.40 s at launch and expect one contact.
13. **Milestone 5, player view.** Make Kiran a `thief(id, true)` with a satchel, fleeing at 3.55 m/s, and tackle. Kiran carries no satchel by default, so `thief` must issue one through the inventory owner. Expect it to leave Kiran on the contact update as a loose object, to come to rest later by its own flight, the ordinary pickup to work within 1.6 m of where it rests, no incident, and Kiran standing with open hands for 15 s if the player stays within 3.0 m.
14. **Milestone 5, wide view from Q.** Repeat 13 and move the player to 5 m before Kiran rises. Expect one more flight, a second tackle to end it, and the satchel dropped only once. Repeat with `thief(id, false)` and with an ordinary walker. Expect one `Assault` with a fine of 25 if there is an identifying witness.
15. **Milestone 5, edges.** Remove the thief registration and expect the tackled runner to walk home by the shipped rule. Call `shove` by a resident on the player and expect 100 − 10 = 90 HP, once, and a step of 0.24 m if player-hit-reactions is built, otherwise no step. Call `tackle` on the player and expect one fall each. Call `shove` with an unknown ID and expect `{ok: false, reason: 'unknown'}`. Let a test listener of `onAct` throw and expect the next listener still to be called. bicycle-riding has no code, so register a test owner through `offerTarget` for one standing resident, tackle that person and expect one `eject`. Remove the owner and mark the person as a cyclist, and expect no target. Call `walk.things.stop()` during a dive and expect no link, no callback and both bodies recovered.
16. **Milestone 6, performance on Ralph.** In a plain `?qa` page with 43 selected residents run 600 updates of shoves into `row(4, 0.60)`. Expect `cost()` to be at most 60 ms in total, which is 0.10 ms × 600. At rest, `walk.info()` must show the same calls and triangles with `bypass(true)` and without. Twenty frames of a tackle should have a median of at most 16.7 ms. If the frame is slower with the feature bypassed, report both and allow 0.2 ms more.
17. **Milestone 6, full against reduced detail.** Freeze the farthest shove, the middle of a stagger, a table lean and the middle of a dive. With `view()` at 3, 12, 25 and 44 m render `detail('auto')` and `detail('full')`. Inside the outlines of both people no colour channel may differ by more than 1 of 255.
18. **Milestone 6, footage.** Someone who can play video finds at least one GTA V clip and one further Red Dead Redemption 2 clip of each move, and records link, frame rate and the frames of launch, contact, ground and rise. Compare them with checks 1 and 10. If the shove's contact or push differs by more than 0.10 s, or contact to ground in the tackle is outside the range of the clips, change only that value and repeat the checks. If no clip exists, say so and keep the values.
19. **Milestone 6, coverage.** Repeat 1 and 10 with an adult placed by `person` at Lester Street `walk.go(461.62, -688.55, -0.32, 0.17)`, Waterloo Park `walk.go(388.976, 421.801, 1.5708, 0.2)`, the east side `walk.go(1404, 415, 0, 0.17)`, the real curb named under Coverage and one loaded Kitchener street. `walk.go` under `?qa` does not check the place, so confirm with `walk.phys.blocked` that both people stand clear. In one room with a patron, and on one upper floor, repeat only check 1, since few rooms have a 5 m run-up; expect the same path, no jump back, and a walk back to the old place by the push owner. Include all five builds, one run in rain, one in snow and one at night. Values must equal those at F for the same build. Shove once on a staircase and expect a fall on the second step down at 0.6 m/s or more. Downtown Kitchener at (3840, 2050) answered "Unavailable destination" to an earlier spec, so report that part as not passed if no Kitchener place loads.
20. **Milestone 6, blind review.** Give a reviewer who has not read this spec five minutes of play in a busy place, then unlabelled clips. They must name the shove and the tackle, call a first shove rude and not an attack, and report no punch when they meant to shove and no lost click in a chase. They must succeed in catching a fleeing thief within three attempts.

## Out of scope

- Punches, kicks, grabs, throws, blocks, dodges and lock-on.
- When a resident chooses to shove or tackle, which belongs to resident-combat-behaviour.
- Bumping into people without a press: crowd-contact, bump-into-residents and reactions-to-player.
- The player's own stumbles, voluntary dives and catching a rail while falling.
- The choice to fight, flee, beg or call for help after a threat.
- Theft itself, arrest, charges, police response and gossip.
- Residents swimming after a fall into water.
- Knocking over event barricades, shoving animals and pushing vehicles.
- Recorded sounds, music, vibration and controller bindings.
