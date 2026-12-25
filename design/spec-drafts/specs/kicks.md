# Kicks, including kicks at people on the ground

## Summary

Holding V when left click goes down turns the attack into a kick: a quick click gives a front kick that drives a person back about 0.8 m, and holding the button for 0.20 s gives a slower, stronger roundhouse that puts them on the ground. An ordinary left click becomes a downward kick when the player is aiming at someone who is already on the ground. Every kick costs more stamina than a punch and leaves the player open for longer, whether it lands or not. Kicks also hit doors, glass, walls, vehicles, dogs and street objects through the same foot contact. Witnesses treat a kick at a downed person as a separate and much more serious act than a punch or a kick at someone standing.

## References

No gameplay footage was counted for this spec. Frame counts below were recorded by the other specs named. Milestone 1 includes a footage comparison for a builder with a browser.

- [GTA V, kick beside a car](https://media.tenor.com/rYo6_l5nZ5EAAAAM/grand-theft-auto-v-grand-theft-auto.gif), 7 July 2025, 10 frames per second. `design/specs/player-hit-reactions.md` records the knee up at frame 5 (0.5 s), contact at frame 7 (0.7 s), folded shoulders by frame 11 and the kicking foot down at frame 12 (1.2 s). Knee-up to contact is therefore 0.2 s and contact to foot down is 0.5 s, each within 0.1 s. Take the front kick's 0.20 s drive and 0.50 s recovery from this.
- [GTA V street punch](https://media.tenor.com/VsemAiOiyA4AAAAM/gta-punch.gif), date not recorded here. `design/specs/damage-model.md` records 0.24 s from step-in to contact. Take only that a punch is faster than a kick.
- [GTA V controls list](https://www.gta-db.com/gta-5-controls/), undated page read on 24 December 2026. It lists light attack, heavy attack and dodge, and no kick key. This supports the downward kick coming from context on the ordinary attack.
- [Comparison of the roundhouse kick in three martial arts, PLOS ONE](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0182645), 25 August 2017. Twenty-four black-belt-level practitioners took 1.02 ± 0.15 s (Muay Thai), 1.29 ± 0.42 s (karate) and 1.54 ± 0.52 s (taekwondo) for the whole kick. Take the roundhouse's 1.20 s from this range.
- [Vágner and others, military boots and front kick dynamics](https://karolinum.cz/casopis/auc-kinanthropologica/rocnik-54/cislo-2/rok-2018/clanek-6184), 22 November 2018, abstract read. Six soldiers delivered 367 ± 40 N·s in boots. The roundhouse study above measured only 31 to 39 N·s. Take from the pair that a front kick pushes and a roundhouse strikes.
- [R. v. Strickland, 2023 ONSC 5369](https://www.minicounsel.ca/scj/2023/5369), 2023. Only a search summary was read. It names kicks to a person on the ground among the aggravating facts of an Ontario sentence. Take only that this is treated as worse, and no number.
- The game's own code, read on 24 December 2026, and the bones in `public/assets/student.glb`. Files are named where they are used.

## Player experience

**Front kick.** The player faces someone, holds V and clicks. The right knee rises to waist height at once and the leg drives straight out, sole first. The shoe meets the stomach with a dull thud and both bodies hold still for an instant. The other person folds over the foot and stumbles back about 0.8 m in three quick steps. For half a second after full reach the player cannot punch, guard or sprint. The kick buys space more than it hurts.

**Roundhouse.** The player holds V and keeps the button down. The first fifth of a second looks like the front kick. Then the supporting foot pivots, the hip rolls over with a low cloth whoosh and the shin and instep swing across from the right. The pivot and the whoosh tell the player that the button was held long enough. It lands harder, with a deeper sound, and the other person goes down sideways along the swing.

**Kick at someone on the ground.** The player looks at the downed person and clicks as usual. The knee comes up and the sole drives down and forward into the part of the body that is there. The body jolts and slides a few centimetres. The sound is short and ugly. People nearby stop and turn, some call out and back away and some hurry off. The next message names what was done, and the fine is four times that of a punch.

**Running.** A sprinting front kick is a short skip into the target, which pushes further.

**A good version.** The leg starts moving on the frame of the press, the foot visibly touches what it hits and the push goes where the leg went. The last click of a fight does not become a stomp by accident.

**A bad version.** The foot stops short of or passes through the body. The person slides like furniture with still legs. The front kick waits to find out whether the button is held. The player glides on one foot. A stomp throws the downed person across the street.

## Behaviour and numbers

All values without a named source are chosen. The reason follows each one or each table.

### Choosing the kick

The choice is made when the primary press arrives and never changes, except that a front kick can grow into a roundhouse at 0.20 s.

1. If a downed person qualifies as the ground target, it is a ground kick, with or without V.
2. Otherwise, if V is held or the press came from the touch Kick face, it is a standing kick.
3. Otherwise this item makes no offer and the click belongs to the punch or the held item.

A standing kick is a front kick when the button is released before 0.20 s, and a roundhouse if it is still down at 0.20 s of game time after the press. Both share the same movement up to 0.20 s, so the front kick is never delayed. V alone does nothing. Releasing V after the press does nothing.

V is chosen because C is reserved by crouch-and-sneak, and no on-foot action uses V. `src/shift.ts` uses V to change the view only on bus duty, when kicks are denied.

A person is **downed** when their damage state is not `standing`, or when `falls.owns(id)` is true and their body has not finished getting up. A dead body is not a ground target. A foot can still touch it, and resident-death-and-aftermath owns what that means.

A downed person **qualifies as the ground target** when all of these hold:

- The player has fists selected, or V is held.
- The nearest point of a body part is at most 1.00 m from the player's position measured horizontally, and between 0.50 m below and 0.60 m above the player's floor.
- Either the ray through the crosshair passes within 0.20 m of a body part, or the nearest point lies within 35° of the camera heading and no standing person is in punch reach (1.28 m, from `inReach`).
- If a standing person in punch reach also lies under the crosshair, the smaller distance along the crosshair ray wins. An exact tie goes to the standing person.
- At least 0.60 s has passed since that person went down. V skips this wait, because holding V is deliberate.
- A sphere sweep of 0.07 m radius from the player's hip to the point meets no wall, closed door, glass or vehicle.

If several people qualify, take the one with the smallest angle from the crosshair, then the smallest distance, then the lowest resident ID.

### Timeline

Times are seconds of game time from the press. "Ready" is the first moment the player can attack, guard, dodge, jump or sprint again.

| Event | Punch today | Front kick | Roundhouse | Ground kick |
|---|---:|---:|---:|---:|
| Knee fully up | none | 0.20 | 0.20 | 0.22 |
| Contact window opens (included) | 0.133 | 0.34 | 0.52 | 0.36 |
| Leg at full reach | 0.225 | 0.40 | 0.60 | 0.42 |
| Contact window closes (excluded), miss declared | 0.32 | 0.44 | 0.68 | 0.50 |
| Foot down | none | 0.80 | 1.05 | 0.80 |
| Ready | 0.48 | 0.90 | 1.20 | 0.95 |
| Open time after a miss | 0.16 | 0.46 | 0.52 | 0.45 |

The front kick keeps the recorded 0.2 s from knee-up to contact. The roundhouse lasts 1.20 s, inside the measured 1.02 to 1.54 s.
The full sequence for a standing kick:

1. **Press, 0 s.** The provider's offer wins and its `begin` returns `'pending'`. The activity `fight` begins with owner `kicks` and movement `free`, because `anchored` makes the controller refuse every `requestMove`. The yaw is fixed from the camera heading and crosshair, exactly as `punch(aim)` does. The stamina is spent. The event `start` is sent and perception commits a `swing`, so witnesses see a kick at empty air.
2. **Hold or release.** A release before 0.20 s sends `style` with `front` at the moment of release. Reaching 0.20 s while held sends `style` with `roundhouse`. A later release has no effect.
3. **Contact.** On the first accepted contact in the window the arbitration handle is committed, the damage is applied, the push or fall begins and `contact` is sent. A kick makes one contact at most.
4. **Miss.** At the close of the window with no contact, `miss` is sent.
5. **Ready.** `finish` is sent and the activity ends.
6. **Cancel.** Before contact, a fall, damage to the player, entering a vehicle, a custody state, losing the ground or window blur cancels the kick. The leg returns to the floor over 0.25 s, `cancel` is sent and the player is ready when the leg is down. Stamina is not refunded. After contact, only a fall stops the recovery.

A primary press during the last 0.15 s of a kick's recovery is kept once and starts at ready. If its button is still down at that moment, its hold time counts from the start of the new attack. V's state is read at the kept press. A second press in the same interval replaces the first. The resolver offers nothing during a recovery, so this press needs its own hook: `Controls` passes every primary edge to an optional `controls.kickEdge(down, name, time)` as well as to `arbitration.edge`. At ready the item starts the kept attack through the same internal function that `begin` uses, or through `city.punch` if the press was a plain one.

The activity service is told about a commit only once, and the resolver reports `finish` and forgets the press when the button is released after a commit. The item therefore keeps its own ready time and calls `activity.finish` itself.

### Movement during a kick

- **Standing or walking, below 1.5 m/s.** The player steps in during 0.10 to 0.34 s. The step is the distance from the player to the nearest standing person within 25° of the yaw, minus 1.10 m for a front kick and minus 1.00 m for a roundhouse. It is limited to 0 to 0.30 m for a front kick and 0 to 0.35 m for a roundhouse. With nobody there the step is 0.15 m. A walking player's remaining speed falls evenly to zero at 0.34 s, and the total movement is the larger of that travel and the step, not their sum.
- **Ground kick.** The step is the horizontal distance to the contact point minus 0.65 m, limited to 0 to 0.30 m, between 0.05 and 0.30 s.
- **Running, 1.5 m/s or more.** Speed is kept until contact or the end of the window. On contact it falls to zero in 0.10 s. After a miss it falls evenly to zero at ready. At 5.8 m/s a front-kick miss covers 5.8 × 0.44 + 5.8 × 0.46 / 2 = 3.89 m. The supporting foot leaves the ground from 0.20 to 0.44 s with a visual rise of 0.06 m, so the body skips and does not slide on a planted foot. Two short steps then slow the player down.
- While a kick runs, a new hook beside `city.propMotion` in `src/main.ts` replaces the movement and jump input with zero. The item stores the starting velocity, sets `vx`, `vz` and `speed` to zero, and moves the player itself.
- Each game step makes one `requestMove({owner, token, session, generation, step, delta})` on `ctx.get('player-controller')`. Session, generation and step come from `readMotion()`, the token is new every time, and the vertical part of `delta` follows the floor. A blocked move is refused whole, not shortened, so try half of it once and then stop for the rest of the kick. A step is also dropped if the floor would change by more than 0.23 m or it would enter water. The kick still plays in place.
- The look controls stay free throughout. The kick's yaw does not follow the camera after the press.

### Reach and foot path

The player's hip joint is 0.934 m above the floor, the leg reaches 0.834 m from hip joint to ankle and the sole is 0.094 m below the ankle, all read from `student.glb`. The right leg always kicks, so one set of poses is enough.

Positions are in metres in the kick frame. The origin is on the floor under the player's position, F is forward along the yaw, R is right and U is up. The step is added by moving the player and is not included.

| Kick | Time | Pelvis forward | Right ankle (F, R, U) |
|---|---:|---:|---|
| All | 0 | 0.00 | 0.00, 0.10, 0.094 |
| Front and roundhouse | 0.20 | 0.05 | 0.22, 0.10, 0.55 |
| Front | 0.40 | 0.22 | 1.03, 0.06, 1.00 |
| Front | 0.55 | 0.12 | 0.35, 0.10, 0.60 |
| Front | 0.80 | 0.00 | 0.00, 0.10, 0.094 |
| Roundhouse | 0.40 | 0.05, turned 60° left | 0.05, 0.55, 0.75 |
| Roundhouse | 0.52 | 0.08, turned 80° left | 0.65, 0.55, 0.93 |
| Roundhouse | 0.60 | 0.10, turned 90° left | 0.95, 0.00, 0.95 |
| Roundhouse, no contact | 0.68 | 0.10, turned 100° left | 0.80, −0.45, 0.90 |
| Roundhouse | 0.90 | 0.05, turned 40° left | 0.25, 0.05, 0.45 |
| Roundhouse | 1.05 | 0.00 | 0.00, 0.10, 0.094 |
| Ground | 0.22 | 0.05 | 0.20, 0.10, 0.62 |
| Ground | 0.42 | 0.12 | contact point plus 0.094 up |
| Ground | 0.62 | 0.05 | 0.25, 0.10, 0.50 |
| Ground | 0.80 | 0.00 | 0.00, 0.10, 0.094 |

The widest pose fits the leg. In the front kick the hip joint is near (0.22, 0.096, 0.916), which is 0.815 m from the ankle, below 0.834 m. In the roundhouse at 0.60 s it is near (0.196, 0, 0.92), which is 0.755 m. Between poses use a smooth curve through the points with zero speed at the first and last. If a point would be out of reach, shorten it along the line from the hip to 0.825 m.

The crosshair pitch moves the height at full reach. With the camera level the front kick's ankle is at 1.00 m. Looking up or down by 20° or more moves it to 1.15 or 0.75 m, evenly in between. The roundhouse ankle moves from 0.55 m (thigh) through 0.95 m to 1.15 m (upper ribs) on the same angles. Neither kick reaches the head of a standing adult.

The toes of the front kick point up, so the sole faces the target. The roundhouse points the toes and leads with the instep. The arms stay up: the left hand holds the punch guard position from `connections.ts` (0.21 m to the side, 1.32 m up, 0.32 m forward) and the right arm swings back 35° for balance.

### Contact

Contact comes from the visible foot, not from a distance test. During the window, on each game step:

1. Sweep a sphere of radius 0.07 m from the last to the current position of the ball of the foot with `service.sweep(shape, from, to, filter)`. The roundhouse adds one sweep of radius 0.06 m for the middle of the shin. On the first step the sweep starts at the hip, to find a person closer than the foot.
2. The filter is `group: 'thrown'` and `sensors: false`, with a `test` that rejects the player's own body and held items. The default group `solid` would hit the player's own rig and miss dogs, which accept only `car` and `thrown`.
3. Take the result with the smallest `fraction`. A wall, pane, closed door or vehicle in front of a person therefore takes the kick. An open doorway or a broken pane lets it through.
4. A standing person is accepted within 1.60 m of the player's position, a safety limit just beyond the largest reach (0.30 step + 1.03 + 0.07 + 0.15 body depth = 1.55 m).
5. The returned body part sets the damage zone, and the returned point and normal go into the contact record.

One sweep supplies standing residents, fallen bodies, dogs and solids, because `space.actors` already provides posed bodies near the swept box and fallen bodies are in `space.bodies`. The service reads residents from `throws.targets.residents`, or from `crowd.selected` when that is missing. Only the physics test lab sets the first, so in the game today the pool is exactly `crowd.selected`: at most 43 people, or 26 on mobile. Milestone 6 widens it (see Coverage).

The foot stops at the surface it touches and stays there for the hit-stop, then follows its return path. If a target steps away during the window, the kick can still land later in the window or miss.

### What happens to a standing person

| Kick | Damage | Movement |
|---|---:|---|
| Front | 20 DP, cause `kick` | Push of J newton-seconds away along the yaw |
| Roundhouse | 40 DP, cause `kick` | Falls. Then 150 N·s along the foot's direction at contact |
| Punch today, for comparison | 20 DP | 0.26 s stagger in place |

The damage model's default kick is 30 DP, and any blow of 30 DP or more puts a standing body down, so the front kick passes a dose of 20. The roundhouse uses 40, the model's value for a charged blow. Health is 60, 80 or 100 DP, so a fresh person always survives one roundhouse.

**The push.** J = 120 + 20 × (min(v, 5.8) − 1.5), where v is the player's forward speed at contact in m/s and the bracket is never below 0. Standing gives 120 N·s and a full sprint gives 120 + 20 × 4.3 = 206 N·s. The base is about a third of the soldiers' 367 N·s, so that the person stays standing.

The change in speed is u = J / mass. If u is 3.2 m/s or more, the person falls, which is the physics item's own threshold. Otherwise they stumble back for 1.0 s and the distance after time t is D × (1 − (1 − t)²) with D = 0.5 × u.

| Mass | Standing kick | Sprinting kick |
|---|---|---|
| 50 kg | 2.40 m/s, 1.20 m | 4.12 m/s, falls |
| 75 kg, every resident today | 1.60 m/s, 0.80 m | 2.75 m/s, 1.37 m |
| 100 kg | 1.20 m/s, 0.60 m | 2.06 m/s, 1.03 m |
| 150 kg | 0.80 m/s, 0.40 m | 1.37 m/s, 0.69 m |

The largest push that leaves a person standing is just under 1.60 m.

`Encounters.step` today pauses a struck person for only 0.26 s and then walks them toward the player, away or home. Add a `push` field to the reaction record in `encounters.active`, and let `step` skip its own movement and strikes while it is set. Only an entry in that map can move a resident, because the crowd list is rebuilt from its own copies about every 0.23 s.

During the push the person faces the player, folds the chest forward 24° over 0.10 s, recovers it by 0.60 s and takes backward steps of at most 0.35 m, with both feet matched to the ground. Each game step moves them only if the same tests that `encounters.ts` uses for its own steps pass: inside the world, not water, floor change at most 0.23 m and `phys.blocked(x, y + 0.14, z, 0.29, 1.58)` false. When a step fails:

- **Wall, closed door, glass, furniture or parked vehicle.** They stop against it with a 0.15 s lean, take no extra damage and the object takes none. break-glass-and-barge-doors owns bodies going through glass.
- **Another person.** Both stop. The second person sways for 0.26 s and takes no damage. shove-and-tackle owns chain reactions.
- **A drop of more than 0.23 m, a stair edge going down or water.** They fall through a forced `falls.knockDown` that carries their remaining speed.
- **An open door.** They pass through it.

The kicked person cannot strike back until 0.25 s after the push ends. Their counter time becomes the later of that and the existing 0.55 + 0.3 × resolve. A landed front kick therefore gives the player about half a second of freedom. fight-or-flight-response still decides whether the person then fights, flees or gives up.

When a person falls from a push without a down state in the damage model, set their reaction mode to `down` until impact + 3 + 0.81 × u seconds, the formula `collision` already uses.

### What happens to a downed person

The ground kick deals 30 DP with cause `kick`, in the zone of the part that was hit. An arm or leg takes a fracture at this dose, as the damage model already states. The body receives 45 N·s along the leg's direction with the vertical part removed. `knockDown` applies it to the hips body only. Spread over 75 kg it is 0.60 m/s, and the slide is estimated at about 0.05 m. The hips move faster at first, so milestone 4 must measure the slide and lower the 45 if the hips travel 0.10 m or more.

- **Down with health left.** The 2.4 s down time is not renewed.
- **Getting up.** The kick always puts them back down. The code's `protected` falls are only ever the player's, never a resident's.
- **Health reaches zero.** They are unconscious for 21 s.
- **Kicked again while unconscious.** They become critical and die after 10 world minutes without aid. This is the damage model's existing rule. A further 30 DP kick at a critical person returns no result from `model.contact`, which needs 120 DP there. The act, its sound, the `contact` event with no receipt and the witnesses still count. The state must stay visible: the body goes fully limp at unconsciousness, breathing slows at critical and the reaction of witnesses is at its strongest.

### Other things a foot can meet

- **Objects, doors, glass and vehicles.** Any kick deals the model's default 30 DP with cause `kick`. Exterior doors already have a kick path: call `door-handling`'s `request(key, revision, actor, serial, {phase: 'impact', retention: 'kick', …})`, which reaches `src/things/exterior-door-family/damage.ts` and sends a kick 0.75 to 1.25 m high near the latch to the latch, keeper or bolts. Read the revision again for every request. Everything else uses `model.surface(handle, part, point)` and then `model.contact(surface.key, 'player', 'kick', …)`. A wooden part with 100 condition points goes 70, 40, 10 and fails on the fourth kick. Metal loses 15 and masonry 7 each time. Ordinary and tempered glass break on the first kick and laminated glass on the second. All three kicks use 30 so that these counts hold. The model never cuts the actor for cause `kick`.
- **Walls and anything that cannot move.** The foot stops, the hit-stop is 0.05 s and the player's body rocks back 3° without moving. The player takes no damage.
- **Dogs.** The foot can hit a dog's body, which takes 20, 40 or 30 DP by kick and no push. Its key comes from `model.boundKey(handle)`. A punch cannot hit a dog today, so there is no existing record to copy: a witnessed kick is an `Assault` incident with no victim. fend-off-animals owns the dog's response.
- **Seated people.** Those with a `seat` or the action `seated` have no physics body, so the foot passes to the seat behind them or misses. People with the action `study` or `dining` do have a body and are kicked as standing people.
- **People in vehicles.** The foot meets the vehicle.
- **Loose objects.** kick-objects owns the flight. Until it exists, a free physics body receives 9.6 N·s at the contact point along the yaw, the value `material-impact-sounds.md` uses for a kicked box.

### Stamina

| Attack | Units of the 100 reserve |
|---|---:|
| Punch, set by sprint-and-stamina | 6 |
| Front kick | 10 |
| Ground kick | 10 |
| Roundhouse | 14 |

A full reserve gives ten front kicks or seven roundhouses. The first 10 units are spent at the press with `spend('kicks', token, 10, 'front')` or `'ground'`. The roundhouse spends 4 more at 0.20 s with a second token ending in `/roundhouse`. A hit and a miss cost the same. Kicks still work while winded, because stamina never removes control. If the stamina service is missing, the cost is zero. The cost shows on the stamina readout owned by hud-core-readouts.

### Feedback

| Kick | Hold on both bodies | Camera pulse | Sound layers |
|---|---:|---:|---|
| Front | 0.05 s | 0.5° down | cloth at 0.05 s, sole thud and breath at contact |
| Roundhouse | 0.08 s | 0.9° toward the swing | low cloth whoosh at 0.20 s, instep slap and body thud at contact |
| Ground | 0.06 s | 0.7° down | cloth at 0.10 s, short thud on the ground through the body |

The hold freezes the two poses only, not the timeline or the rest of the game. The pulse rises in 0.04 s and returns by 0.16 s, and it is zero when reduced motion is on. Sounds peak at −14, −10 and −12 dBFS at 1 m, and fall off by the shared distance rule of the audio system. A miss plays only the cloth layer. Each layer has three variants, chosen by the kick number modulo 3 so that a replay sounds the same.

### Witnesses

| Act | Description | Fine when witnessed | Victim's trust | Each witness's trust |
|---|---|---:|---|---|
| Punch or standing kick | Assault | $25 | min(−2, trust − 2) | min(−1, trust − 1) |
| Ground kick | Assault on someone on the ground | $100 | min(−5, trust − 4) | min(−4, trust − 3) |

One ground kick costs more than three witnessed punches ($75). Every ground kick is its own incident. With no witnesses the fine is $0, as today.

Perception counts a witness only if they see the act and also identify the player's face. In clear light a face is identified to 10 m by someone within 60° of the way the player faces. Rain and snow make that 7.5 m, fog 5 m, and shade halves it. A person behind the player is not counted.

Until witness-reporting exists, a witnessed ground kick also changes what onlookers do. Everyone returned by the perception commit turns to face the scene within 0.4 s, up to the nearest eight. By `character(id).resolve`, those below 0.35 hurry away for 14 s, those from 0.35 up to 0.65 step back 0.8 m with their hands raised to chest height, and those at 0.65 or more stay and stare for 4 s. `crowd.flee` cannot do this alone, because it affects only people walking a route. Give these people an entry in `encounters.active` with a new mode `witness`, which `step` moves with its own collision tests and ends by the ordinary `return`. That mode never strikes and does not count as a fighter. The nearest who stays or steps back calls out one of six new lines, at most once every 5 s, through the existing `city.voice.turn(person, line, valid)`. The lines are new localized text, and a gasp clip does not exist yet. Punches and standing kicks do not cause this reaction.

## States and edge cases

| State | Leaves to |
|---|---|
| Idle | Lift, on an accepted press |
| Lift | Front drive on release before 0.20 s, roundhouse drive at 0.20 s, ground drive for a ground kick, or cancelled |
| Drive | Contact, miss or cancelled |
| Contact | Recovery after the hold |
| Miss | Recovery |
| Recovery | Idle at ready, or the player's fall |
| Cancelled | Idle when the foot is down, at most 0.25 s later |

- **Denied.** A kick cannot start in the air, while swimming, climbing, seated, driving, riding, on bus duty, in custody, while down, with the phone open, during the punch's 0.48 s or while carrying something that needs both hands. A denied press with V held does nothing and does not turn into a punch. The fists offer in `src/main.ts` would otherwise win, so it is withheld while V is held. A carried satchel or one-handed item does not prevent a kick, but a satchel being handed over or reached for does.
- **V and the click together.** The resolver accepts only the offer shown at the end of the last update. V must be down for one update before the click. In the same frame, the press is refused and nothing happens.
- **Target state changes.** If the ground target gets up during the lift, the foot still goes to where the point is on the body, with the ankle height limited to 0.60 m. If the target leaves the reach, the kick misses. If a standing target falls during a front kick, the foot passes over them and misses. The kind of kick does not change.
- **Two contacts in one step.** Only the smallest fraction counts. At equal fractions, a solid wins over a person and then the lower ID wins.
- **Both people strike in the same step.** The contact with the earlier time wins. If the times are equal, both land. Damage to the player before their own contact cancels the kick.
- **Guard and dodge.** block-and-dodge resolves before this item commits. A dodge means no contact, and the sweep continues for the rest of the window. Until that item exists nobody guards.
- **Walls behind the player.** The pose does not push the player and needs 0.25 m of clear space behind.
- **Stairs and slopes.** The kick frame uses the floor under the player, and the leg path is unchanged.
- **Rain, snow, ice and light.** Timing and reach stay the same and a kick never makes the player slip. Weather and light change only what witnesses see.
- **Window blur or pause.** Blur before contact cancels the kick. Blur after contact lets recovery finish on game time. Pause freezes game time and the button hold.
- **Leaving the loaded area.** Fast travel, a level change or removal of the target ends the kick with `cancel`, clears the pose and drops any kept press.
- **Failure part way.** If the physics sweep is unavailable or throws, the kick plays and ends as a miss, and one warning is logged for each session. If the damage call returns nothing for anyone who is not critical, no push, incident or sound of contact follows. One item that throws at startup stops every feature and the map, so `setup` must not throw when stamina, touch, melee-punching or a sound is missing. If a sound has not loaded, the kick is silent. A sound that loads later is kept for the next kick and never played late.
- **Restart.** Disposing the item unregisters the provider, cancels the current kick, ends the activity, removes listeners and clears all pushes, leaving each person where they stand. Starting again creates a new generation number, and results with an old one are ignored.
- **Reload.** A kick in progress and a push in progress are not saved. Damage, incidents, trust, fines and object condition persist through their existing owners. Reaction positions are not saved either, so a person who was mid-push is back at their ordinary place for that time of day.

## Interfaces

### Provided

Item code lives in `src/things/kicks/`. The service is `ctx.get('kicks')`.

- `subscribe(listener)` sends `{type, generation, serial, attacker, kind, time, yaw}` for `start`, `style`, `contact`, `miss`, `cancel` and `finish`. A `contact` event adds `target`, `targetState` (`standing`, `down`, `rising`, `unconscious`, `critical`, `dead`), `part`, `zone`, `point`, `normal`, `direction`, `speed`, `dose`, `push`, `guard`, `receipt`, `contactKey`, `kickNumber` (how many ground kicks this person has taken since they went down) and `witnesses`. The events come in the order start, style, then contact or miss, then finish. A cancelled kick ends with `cancel` and has no `finish`.
- `perform({attacker, kind, target})` runs the same timeline, pose and contact for a resident. It costs no player stamina and creates no player incident. An unknown kind or person returns `{ok: false, reason}` and logs a warning.
- `pose(person, kind, time, contact)` is the pure pose function.
- `modify(id, fn)` lets another item scale `dose`, `push` and `cost`. Each product is limited to 0.5 to 1.5. At 1.5 the front kick reaches 30 DP and knocks down, as intended. Object damage is not scaled.
- `resolveGuard(fn)` returns `{dodged, doseScale, pushScale}` and runs before a contact commits.
- `offers()` says whether the touch Kick face should show.

### Hooks for items that depend on kicks

- **resident-combat-behaviour** calls `perform` with `ground` for its "kicking someone who is down", and reads `contact` to decide who joins a fight. It owns the choice and the limit of three fighters.
- **kick-objects** receives `contact` for loose bodies with point, foot direction, speed and yaw. When it registers `takeObject(fn)` and returns true, this item stops applying its 9.6 N·s.

### Hooks for other items

- **player-hit-reactions** gets the contact fields it asked for, including for kicks by residents.
- **crime-catalogue** takes over the description and severity of `groundKick`. The $100 and $25 then come from its table. **wanted-level** and **witness-reporting** read `targetState`, `kickNumber` and `witnesses`. When witness-reporting registers, the fallback reaction above switches off.
- **break-glass-and-barge-doors** and **crime-vandalism** use the ordinary damage receipts with cause `kick`.
- **combat-and-body-foley** replaces the three sound layers by subscribing and claiming sound.
- **fitness-skills** uses `modify`, **block-and-dodge** uses `resolveGuard`, **sport-martial-arts-boxing** uses `pose` and `perform`, and **touch-body-controls** places the Kick face.

### Used

- **melee-punching** has no spec yet. This item needs its ready time, a provider priority below the kick's, and agreement that it does not see a press this item has taken. The fallback today is `connections.strike` with the 0.48 s wait. Any hold on left click that it adopts applies only when V is up and there is no ground target.
- **interaction-arbitration.** Register provider `kicks` for the `primary` slot with priority 5, above the 0 used by fists and food, and policy `{duration: 0.20, on: 'crossing', tap: true}`. The offer carries `item: view.item`, without which the resolver rejects it, intent `fight`, context `{owner: 'kicks', target: 'aim'}` and a localized label. `hold` with its crossing starts the roundhouse and `release` with `tap` starts the front kick. If a held item registers a higher number, use that number plus 1 while V is held. The provider must keep returning the same offer until the kick ends, even if V is released or the target moves, because the resolver cancels a press whose offer changes.
- **player-activity-state.** First call `activity.register('kicks', {fight: 0})` and keep the function it returns for disposal. Only `combat` is registered for `fight` today, so without this every kick is denied. Then `begin('fight', {owner: 'kicks', target: 'aim'})` and the matching `commit` and `finish`.
- **damage-model.** `model.contact` with explicit dose and zone.
- **physics-and-ragdoll.** `service.sweep`, `falls.knockDown`, `falls.residentDown`, `falls.owns` and `falls.pose`. For a roundhouse call `residentDown(r)` first, then call `knockDown(r.actor.person.body, impulse, true)` with the 150 N·s, which adds it to the hips of a body that is already falling. The 45 N·s of a ground kick and a fall off a ledge (mass × remaining speed) use the same call. Without the third argument the call refuses any impulse below 3.2 × mass, which is 240 N·s at 75 kg. If `knockDown` returns false, keep the damage and skip the movement.
- **perception.** Add the action `groundKick` to the `Action` type in `src/things/perception/`, with the impact sound of `strike` and the required points torso, contact and other. `prepare` puts `other` 1.38 m above the target's feet, which is empty air over a person lying down, so use 0.25 m for this action. Standing kicks use `strike` and every start uses `swing`.
- **sprint-and-stamina.** `spend`, as above. Its code is not built yet.

### Existing code that changes

- `src/encounters.ts` `strike()` refuses anyone who is not standing. Leave it so for punches. Add `kick(r, t, blow)` beside it, which accepts a dose and zone and accepts downed people. It shares the private `respond` for the standing case. `step()` gains the `push` field and the `witness` mode. `kick` leaves the reaction record alone for a downed person except for the damage outcome.
- `src/connections.ts` `hit()` keeps its signature for punches and thrown food. Move its incident, bag drop and message into a helper that takes the act, so kicks and punches share them. A ground kick never drops a bag a second time.
- `src/city-state.ts` `incident()` gains an optional last argument with the two trust rules. The existing callers, including `src/cabins.ts`, pass nothing and keep today's values.
- `src/input.ts` gains `kickEdge` and tells the item when V is down. `src/main.ts` gains the movement hook, the held-back fists offer and a `walk.kicks` getter.
- Do not write `encounters.swing` for a kick. sprint-and-stamina charges 6 units for each new swing, and `satchels.ts` reads it. `falls.ts`, `player-activity-state/thing.ts` and `damage-model/thing.ts` clear it when the player falls or the activity ends. Each of those three must cancel an active kick at the same moment, through the activity's cancel event.
- Punch and kick both write bones. `connections.ts` poses the punch while less than 0.46 s has passed since `strike`. A kick cannot start until 0.48 s, so they never overlap. The kick pose and sweep go in `Connections.fight`, beside `resolveStrike`. `src/main.ts` can call `life.pose` again after the physics step, which resets the bones, so apply the same kick pose once more after that call and before `finishPose`.
- The game already has a sport `kick` motion in `src/actions.ts`, `src/gestures.ts` and `src/life.ts` (0.83 s), used by park football. It stays as it is.
- These files exercise the punch route and must still pass unchanged: `tests/encounters.test.mjs`, `tests/driver-return.test.mjs`, `tests/contact.mjs`, `tests/play.mjs`, `src/things/interaction-arbitration/qa.ts`, `src/things/character-animation/actions-court.ts`, `tools/things/damage-model/visits.mjs`, `tools/things/perception/city.mjs`, `tools/things/held-props-and-grips/impact.mjs`, `tools/things/interaction-arbitration/check.mjs` and `tools/things/player-activity-state/owners.mjs`. `tests/damage-model.test.mjs` covers the damage rules a kick uses.
- Nothing is deleted. Add V to the controls reference in help-and-controls-reference and as a rebindable action in settings-menu.

### Touch

A Kick face is offered while a standing person is within 2.0 m and 40° of the camera heading, or a downed person qualifies as a ground target. It hides after the condition has been false for 0.12 s. A press marks the kick flag, waits for the next `present` so that the kick offer is the one shown, and then sends a primary edge with the control name `TouchKick`. Until touch-body-controls is built, this item draws the face itself. A tap on the scene sends down and up together when the finger lifts, so only the face can give a roundhouse, and the finger's own down and up times drive the same 0.20 s rule. The face also shows while a breakable door or pane is within 1.3 m ahead. A tap on the scene becomes a ground kick by the same context rule as a click.

### Test controls

None of these exist today. Milestone 1 delivers `walk.kicks`, a getter on the `walk` object that `src/main.ts` makes only with `?qa`, with `reset`, `clear`, `player`, `input`, `recorder` and `trace`. Milestone 2 adds `place`, `solid`, `state` and `hurt`, milestone 5 adds `witness`, and milestone 6 adds `detail`.

- `reset()` clears kicks, pushes, placements, temporary solids, forced witnesses and the message list, and restores the bodies it moved.
- `clear(20)` holds every other resident at least 20 m away. `place(id, {x, z, yaw, hp, state, mass, seated})` puts an actor on the ground there, standing still, with reactions off unless `reactions: true` is passed. It must hold an `encounters.active` entry until `reset`, since a changed crowd copy is lost within 0.23 s. `down` uses `falls.residentDown`, then waits for the body to settle.
- `hurt()` gives the player one 20 DP counter through `encounters.damage`.
- `player({x, z, yaw, pitch, speed, stamina})` sets the player.
- `input([{at, key, down}])` feeds V and Mouse0 edges through the real input handlers at exact game times.
- `solid({x, z, yaw, width, height, material, kind})` adds a temporary wall, door, pane or walkable platform with damage. It must be in the physics service, which stops feet and bodies, and in the `phys` grids and floor heights, which stop walking and sight.
- `dog({x, z, yaw})`, from milestone 3, holds one dog body there, made as `src/things/damage-model/animals.ts` makes them.
- `witness(ids)` replaces the perception result with those residents, and `witness(null)` restores it.
- `recorder(name)` fixes a camera that does not follow the player.
- `trace()` returns events with times, the foot positions, sweeps and sweep cost. `state(id)` returns position, health, damage state and mode.
- `detail('full' | 'auto')` forces the detail level of the placed actors.

## Coverage

Kicks work everywhere the player can stand, indoors and out, in Waterloo and Kitchener. At most three residents use `perform` at once, the fighter limit.

Today a foot can reach only people in `crowd.selected` who have a physics body, and dogs. Station residents, drivers on foot, cabin occupants and job characters are drawn by other owners and are not in the physics pool. Milestone 6 adds one function to `src/things/physics-and-ragdoll/falls.ts`, where the pool is read, with which such an owner supplies its bodies and their `resident-model` keys, and connects drivers on foot as the first. The item lists every pool in `src/things/kicks/coverage.ts`: crowd residents, dogs, cabin occupants, drivers on foot, job characters, station residents, seated people and vehicle occupants. Each line says whether a foot can reach it, which body record it uses and, if not, why.

## Art direction

There is no new model or texture, only poses.

- **Silhouette.** The three kicks must read from behind the player, where the camera sits. The roundhouse shows the leg clearly outside the right hip at 0.40 to 0.52 s. The ground kick shows the high knee and an 18° forward bend of the chest.
- **Weight.** The supporting knee bends 12° in the lift and 18° at contact. The pelvis moves over the supporting foot by 0.06 m to the left. The supporting foot stays within 0.01 m of its place when the player stands, except for the pivot of the roundhouse, which turns on the ball of the foot.
- **Clothes and shoes.** Use the garments and shoes the person wears. No impact flash, spark, blood or trail is drawn.
- **Distance.** Poses use the ordinary body at its ordinary detail level. A push and a fall must look the same at reduced detail.
- **Budgets.** Extra triangles, draw calls and texture memory are 0, also with four people kicking at once. Sounds are five layers (cloth, whoosh, sole, instep, body) with three variants, 15 mono clips of at most 0.4 s. At 64 kbit/s in Opus that is 15 × 0.4 × 8 kB = 48 kB, inside a limit of 60 kB. Decoded at 48 kHz as 32-bit samples they take 15 × 0.4 × 48,000 × 4 = 1.15 MB, inside a limit of 1.5 MB. A script in `tools/things/kicks/` makes the clips in `public/assets/things/kicks/`.
- **Processor time.** The kick update, including at most two sweeps in a step, should take at most 0.15 ms on average on Ralph. This limit is chosen and nothing was timed. Milestone 2 first measures one `service.sweep` there with 43 residents nearby and reports it. If two sweeps alone take longer, report the measured figure and propose a new limit.
- **Reference.** Render the player from `public/assets/student.glb` beside the same body doing today's jab.

## Milestones

```json
[
  {
    "title": "Front kick and roundhouse as movements",
    "goal": "V with left click plays a front kick or, held for 0.20 s, a roundhouse, with the stated timeline, movement, events, cancelling and test controls. Neither touches anyone yet."
  },
  {
    "title": "Front kick contact and push",
    "goal": "The foot sweep finds standing people and solids. A front kick deals 20 DP and pushes people by their mass and the player's speed, with walls, ledges and people stopping the push."
  },
  {
    "title": "Roundhouse contact and kicks at objects",
    "goal": "The roundhouse deals 40 DP and knocks people down along the swing. All kicks damage doors, glass, vehicles and loose objects through the damage model."
  },
  {
    "title": "Kicks at people on the ground",
    "goal": "An ordinary click at a downed person becomes a downward kick by the context rules, with damage by body part, a small slide and the existing unconscious and critical outcomes."
  },
  {
    "title": "Stamina cost and witnesses",
    "goal": "Kicks spend stamina, a ground kick is seen and recorded as a separate and worse act, and onlookers visibly react to it."
  },
  {
    "title": "Touch, resident use, every actor pool and the whole map",
    "goal": "The touch Kick face, the hooks for residents and other items, the wider actor pool and its report, the performance budget and places across the map are finished."
  }
]
```

## Acceptance checks

Common setup for every check unless it says otherwise. Use the capture harness with `?qa` at 960 × 540, with the case fields `when: '2026-09-17T17:03:00-04:00'` and `seed: 12345`. The harness replaces the date and `Math.random` before the game loads. Wait for `body.ready` and `walk.things.ready`, call `walk.freeze()`, await `walk.streaming.drain()`, then call `walk.clockQA.pin(1789678980000, 'Clear')`, `walk.residents.pin()`, `walk.kicks.reset()`, `walk.kicks.clear(20)`, `walk.update(0, true)` and `walk.render()`. The pin is the same instant and stops world minutes, so nobody critical dies during a check. Advance only with `walk.update(1/60)`, so one step is 0.01667 s and every time may be late by one step.

**Place F** is the Arts Quad. Call `walk.go(45.899, 42.648, 5.341593, 0.22)`. The player stands at those metres east and south and faces (0.8085, −0.5885). A point f metres ahead is (45.899 + 0.8085 f, 42.648 − 0.5885 f). Alex is resident 100064 with 100 DP, 75 kg and resolve 0.566840. Kiran is resident 100063. `fight-or-flight-response.md` records this place as set up in the running game. It was not run for this spec.

**Recorders.** Side is at (48.819, 45.470), 1.2 m above the ground, looking at (46.465, 42.236), 1.0 m above the ground, with a 45° view. That is 4 m to the right of a point 0.7 m ahead. Wide is at (53.57, 10.54, 49.16) looking at (46.57, 6.54, 42.16) with a 72° view, in east, up, south. "Player view" is the normal following camera.

1. Milestone 1, player view at F, nobody within 20 m. Input: V down at 0, Mouse0 down at 0.05 and up at 0.15, V up at 0.20. Counting from the click, expect `start` at 0, `style` front at 0.10, `miss` at 0.44 and `finish` at 0.90, each within one step. The player moves 0.15 ± 0.02 m forward. The leg is moving on the first step after the click. A click with V up in the same place still gives today's punch, which is ready at 0.48 s.
2. Milestone 1, edge case at F for the 0.20 s boundary. Run twice with V held. Release Mouse0 after 11 steps (0.183 s) and expect a front kick. Release after 13 steps (0.217 s) and expect `style` roundhouse at 0.20 s, `miss` at 0.68 s and `finish` at 1.20 s. The foot positions of the two runs must agree within 0.001 m on every step up to and including step 11.
3. Milestone 1, wide recorder and then side recorder at F. Play a front kick and a roundhouse at empty air. In the trace the front ankle at 0.40 s is within 0.03 m of F 1.03, U 1.00 after the player's movement is removed. The roundhouse ankle at 0.60 s is within 0.03 m of F 0.95, R 0. No knee bends backward and the standing foot stays within 0.01 m apart from the pivot. The two kicks can be told apart by eye in the side frames at 0.40 s.
4. Milestone 1, a sprint kick at F with nobody near. Set speed 5.8 m/s and front kick. Expect a total of 5.8 × 0.44 + 5.8 × 0.46 / 2 = 3.89 ± 0.12 m, no drop in speed before 0.44 s and no foot sliding while it touches the ground. Repeat and press Space at 0.60 s. Expect no jump before 0.90 s.
5. Milestone 1, footage comparison, side recorder at F. Step through the GTA V kick clip linked in References and count knee-up, contact and foot-down frames. Submit the counts and game frames at 0.20, 0.40 and 0.80 s. Pass if knee-up to contact in the footage is 0.2 ± 0.1 s, as recorded, and the game's front kick shows the same order of knee, drive, fold and foot down.
6. Milestone 2, player view at F. Place Alex 1.20 m ahead at (46.869, 41.942), facing the player. Front kick from standing. Expect one `contact` between 0.34 and 0.44 s in the torso zone and 100 − 20 = 80 DP. He stays standing and moves 0.5 × 120 / 75 = 0.80 ± 0.04 m to about (47.516, 41.471), at rest 1.0 s after contact. The shoe touches his clothing at contact with a gap or overlap below 0.03 m.
7. Milestone 2, wide recorder at F. Set speed 5.8 m/s and place Alex 3.00 m ahead at (48.324, 40.882). Front kick at 0. Expect contact in the window, J = 206 ± 2 N·s and a push of 0.5 × 206 / 75 = 1.37 ± 0.05 m to about (49.432, 40.076). Repeat with `mass: 50`. Expect 206 / 50 = 4.12 m/s, above 3.2, and a fall. Repeat standing with `mass: 150` at 1.20 m and expect 0.40 ± 0.03 m.
8. Milestone 2, edge cases at F. Put a temporary brick wall 0.60 m behind Alex's position in check 6. Expect him to stop at the wall in less than 0.60 m, stay out of it, take no more than the 20 DP and leave the wall unmarked. Remove the wall, stand both on a temporary 0.5 m high platform that ends 0.60 m behind Alex and expect a fall over its edge. Then put a closed door between the player and Alex, 0.70 m ahead of the player. Expect the contact on the door and Alex still at 100 DP.
9. Milestone 2, misses and an interruption at F. Place Alex 2.20 m ahead at (47.678, 41.353). A standing front kick reaches at most 1.55 m, so expect `miss` at 0.44 s and no incident of assault. Then place him at 1.20 m and apply 20 DP to the player at 0.25 s. Expect `cancel`, no contact, the foot down by 0.50 s and Alex at 100 DP.
10. Milestone 3, player view at F. Place Alex 1.20 m ahead at (46.869, 41.942). Hold V and Mouse0 for 0.30 s. Expect one contact between 0.52 and 0.68 s, 100 − 40 = 60 DP and a fall toward the player's left. He is held down for at least 2.4 s. The front of the player's shoe or shin touches him at the contact frame.
11. Milestone 3, side recorder at F. Put a temporary wooden door with 100 condition points across the view 1.00 m ahead. Front kick it four times, each after `finish`. Expect 70, 40, 10 and then failure. Replace it and use four roundhouses with the same result, because every kick sends an object 30 DP. The player takes no damage in either run.
12. Milestone 3, edge case and wide recorder at F. Place an intact pane of ordinary glass 0.70 m ahead and Alex 1.20 m ahead. Roundhouse. Expect the pane to break, to take the only contact and Alex to stay at 100 DP. Roundhouse again and expect Alex to be hit. Then remove Alex, use `dog` to put a dog 0.90 m ahead, front kick with the camera pitched down 20° and expect at most one contact, on the dog.
13. Milestone 4, player view at F. Place Alex lying across the view with his hips 0.80 m ahead at (46.546, 42.177), state `down` for 1.0 s, 60 DP. Pitch the camera so the crosshair is on his torso. Click for 0.10 s without V. Expect kind `ground`, contact between 0.36 and 0.50 s, 60 − 30 = 30 DP and hips moved by less than 0.10 m. `finish` is at 0.95 s. The sole touches the body and does not pass through it to the ground.
14. Milestone 4, wide recorder, continuing from check 13. Click again and expect 0 DP and `unconscious`. Click a third time and expect `critical`. Expect three `contact` events with `kickNumber` 1, 2 and 3, and no kick that ends as a punch.
15. Milestone 4, choosing the target at F. First, place Alex down as in check 13 and Kiran standing 1.10 m ahead at (46.788, 42.001), with the crosshair level on Kiran. A click gives a punch. With the crosshair on Alex's nearest part, which is closer along the ray, a click gives a ground kick. Second, remove Kiran and set Alex down for 0.40 s. A click gives a punch at empty air because 0.40 is below 0.60 s. V and a click give a ground kick. Third, put a closed door between them and expect no ground kick.
16. Milestone 4, a rising person at F. Place Alex as `rising` with 60 DP 0.80 m ahead and ground kick him. Expect 60 − 30 = 30 DP and that he goes back down. He must never stand up through the player's leg.
17. Milestone 5, player view at F with stamina 100. Do a front kick, a roundhouse and a ground kick at Alex, resetting him between them. The spend receipts read 10, 10 + 4 and 10 units, for 34 in total. The same kicks at empty air cost the same. At stamina 0 all three still play with the same times. If the sprint-and-stamina service is not built, the check passes with a cost of 0 and a recorded note.
18. Milestone 5, wide recorder at F with `witness([100063])`. Place Kiran at (49.723, 43.823), 2.4 m ahead and 3.2 m right, which is 4 m away, and record fines and trust. A front kick at a standing Alex adds an `Assault` of $25 and lowers Kiran's trust from 0 to −1. After a reset, one ground kick adds `Assault on someone on the ground` with $100 and lowers it from 0 to min(−4, −3) = −4. Alex's trust goes from 0 to −5. Only in the second case does Kiran turn within 0.4 s. His resolve is 0.700, so he stays and stares for 4 s. With `witness([])` the same ground kick fines $0 and nobody reacts.
19. Milestone 5, real perception as an edge case, player view at F. Restore `witness(null)`. Place Kiran at the same point facing the player, and ground kick Alex. He is 53.1° from the player's heading, inside the 60° in which a face is identified, and 4 m away, inside the 5 m that holds even in shade. Expect Kiran in the `witnesses` list. Put a 3 m high, 6 m wide temporary wall halfway between Kiran and Alex, at (48.13, 43.00), and repeat. Expect Kiran to be missing from the list.
20. Milestone 6, touch at F, player view at 844 × 390 with touch emulation. Place Alex 1.20 m ahead and expect the Kick face within 0.12 s. A 0.10 s tap gives a front kick and a 0.30 s hold gives a roundhouse, with the times of checks 6 and 10. Move Alex to 6 m, (50.750, 39.117), and expect the face to hide within 0.15 s. No face overlaps another.
21. Milestone 6, a resident as the attacker and an actor outside the crowd list, side recorder at F. Call `perform` for Kiran with `ground` at a downed Alex. Expect the same times as check 13, 30 DP, no player fine and no player stamina. Then register one 75 kg test body with the new pool function, under a `resident-model` key and outside `crowd.selected`. Front kick it and expect 20 DP and a push of 0.80 ± 0.04 m. Print the actor pool report. All eight pools are listed as kickable or with a reason.
22. Milestone 6, performance at F, player view with everyone released from `clear`. Warm up with 60 kicks. The harness replaces `performance.now`, so time this check in an ordinary `?qa` page. Time the kick update alone over 1,000 steps inside roundhouse contact windows. Expect at most 150 ms in total, or 0.15 ms each, or the limit agreed after milestone 2's measurement, and never more than two sweeps in a step. Record draw calls and triangles from `renderer.info` on the same frame with and without the kick pose. Expect a difference of 0 in both.
23. Milestone 6, reduced detail. Stand a recorder 60 m behind F at (−2.611, 77.958), 6 m above the ground, looking at Alex's chest with a 20° view. Freeze the frame 0.30 s after contact in check 6 and again 0.60 s after contact in check 10. Capture each with `detail('full')` and `detail('auto')`. At least 99.9% of pixels differ by at most 8 of 255 in every channel and the mean difference is at most 1. If the view is blocked at that place, move the recorder along the same line to the farthest clear point and record it.
24. Milestone 6, across the map, player view and one wide view at each place. Repeat checks 6 and 13 with the actor placed at the same distances ahead, at Lester Street `walk.go(461.62, -688.55, -0.32, 0.17)`, Waterloo Park `walk.go(388.976, 421.801, 1.570796, 0.2)`, the east side `walk.go(1404, 415, 0, 0.17)` and the arcade beside Dana Porter with the player at (1.623, 44.306) and yaw 0. Repeat one place at 23:00 and one with `Rain`. Health and event times are the same everywhere. A push is the same or is stopped by something visible. Try downtown Kitchener with `walk.go(3840, 2050, 0, 0.17)`. If that area is not built yet, report "Unavailable destination" and do not count it as a failure.

## Out of scope

- Punches of every kind: melee-punching. Aim help beyond the ground rule: melee-targeting.
- Guarding, dodging and countering: block-and-dodge.
- Shoving, tackling and chain falls: shove-and-tackle.
- Residents choosing to kick or join fights: resident-combat-behaviour.
- The flight of balls, boxes and other loose objects: kick-objects.
- Opening locked doors, bodies going through glass and cuts: break-glass-and-barge-doors.
- The player's reaction to being kicked: player-hit-reactions.
- 911 calls, filming and stepping in: witness-reporting. Charges: crime-catalogue. Police: wanted-level.
- Final recorded sounds: combat-and-body-foley.
- Waking up, aid and death: knockout-and-wake-up and resident-death-and-aftermath.
- A dog's response: fend-off-animals.
- Training, head kicks and sport rules: sport-martial-arts-boxing.
