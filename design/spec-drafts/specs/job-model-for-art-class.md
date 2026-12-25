# Life drawing model

## Summary

The player works as the clothed model for a two-hour life drawing class. They step onto the platform, take a pose, keep a tiring body still while students draw it, rest in the breaks and look at the drawings before going home. The shift earns 47.25 dollars before deductions, paid on the next payday. The class includes three poses of twenty minutes each. The drawings are made from the pose the player really held, so a sagging arm shows on the paper.

This item owns the job, its poses, the way a held pose tires and is corrected, the artists' reactions, the sheets on the easels and the tape marks. It uses the existing service for attendance and pay, and it uses the studio that a venue item supplies.

## References

Research was done on 24 December 2026. No footage was watched or timed for this spec.

- **Local sessions.** [Button Factory Arts life drawing](https://buttonfactoryarts.wildapricot.org/event-6807307) runs on Sundays from 17:00 to 19:00, for ages 16 and over, with easels and no instruction. It opens with one-minute gesture poses and goes on to progressively longer poses. [University of Waterloo Fine Arts life drawing](https://uwaterloo.ca/fine-arts/events/life-drawing-session-13) ran on Wednesdays from 18:30 to 20:30 in room 1237 of East Campus Hall, 263 Phillip Street, from 22 May to 31 July 2024. It was open to students and the public, supervised but not taught, and its page says "No late-comers, doors close at 6:30 pm". The department's [studio page](https://uwaterloo.ca/fine-arts/studios-and-resources) describes a retrofitted former warehouse.
- **How models work.** The [Art Model's Handbook, chapter 13](https://artmodelbook.com/Art-Models-Handbook-Ch13.pdf), gives a five-minute break after 20 to 25 minutes of posing, masking tape to mark a pose that resumes after a break, dynamic poses only for short periods, and no cameras. The [California College of the Arts figure model guidelines](https://portal.cca.edu/learning/shops/2d-painting-studios/figure-models-at-cca-information-guidelines/) give 20-minute sets with five-minute breaks, closed doors, covered windows, phones away and no touching without permission.
- **How fast a raised arm tires.** A search summary of [a shoulder endurance study](https://uknowledge.uky.edu/cgi/viewcontent.cgi?article=1091&context=rehabsci_facpub) gave a mean time to failure of 58.1 s at 90 degrees. The paper could not be opened, and the summary did not give the load. It is used only as a reason to keep high arms out of long poses.
- **Pay.** A search summary of [Ontario art model postings](https://ca.indeed.com/q-life-art-model-l-ontario-jobs.html) gave 21 dollars per hour for a casual life drawing model at Western University in London, Ontario. The posting could not be opened and no Waterloo rate was found. The rate here is therefore chosen.
- **Occupation.** Statistics Canada's [unit group 55109, Other performers](https://www23.statcan.gc.ca/imdb/p3VD.pl?Function=getVD&TVD=1322554&CVD=1322870&CPV=55109&CST=01052021&CLV=3&MLV=5&D=1), covers models, including posing for artists. It does not name artists' models separately.
- **Games.** In the [GTA V yoga activity](https://www.powerpyx.com/gta-v-did-somebody-say-yoga-gold-medal-walkthrough/), as described in a search summary, the player holds inputs through a breath and loses balance on an early release. That confirms that a still body can be an active task. This job differs in two ways: it shows no prompt sequence, and the error appears in the body and the room instead of on a gauge.
- **Project rules.** The [direction page](../direction.md), [work task kit](work-task-kit.md), [work shifts and pay](work-shifts-and-pay.md), [job catalogue](job-catalogue.md) and [Button Factory Arts](button-factory-arts.md).

## Player experience

I arrive before five. The studio doors close behind the last student and the blinds are down. Eight people are clipping paper to their boards. Robin, who runs the session, says "Quick ones first, a minute each." I step onto the low platform, turn to face the windows and press E. My arm goes up and the pencils start.

For a few seconds it is easy. Then my arm begins to sink. I hold the left button and it climbs back. I let go a little late, so now it is too high, and the woman at the nearest easel holds up her pencil to measure me. I let it settle and she goes back to drawing.

The twenty-minute pose is quieter. My weight is even and one hand is on my hip, but my head keeps wanting to drop. Snow taps the glass. I look around the room without moving my body. When I have it under control I press E and let five minutes go by. The boards are fuller. Robin says "Fifteen minutes left."

In the break I step down and tape stays where my feet were. I walk behind the easels. Each one shows me from that person's side. On one the arm has been drawn twice, once where it was and once where it sank.

## Behaviour and numbers

### The job

Register one casual role, `life-drawing-model`, under group 55109. The regional wage file has no row for this group, so the job catalogue's rule for roles outside its sample applies. That rule needs a regional observation or a dated local employer rate, and every role needs a dated local posting or workplace record. The evidence above is an undated summary for London, Ontario, so it does not qualify. Keep the role unpublished until a dated Waterloo Region source is recorded. Until then 2,100 cents is a test value, used only by the checks.

| Value | Setting | Source |
| --- | --- | --- |
| Rate | 2,100 cents per hour | Chosen, equal to the Western University figure |
| Paid block | 135 minutes, starting 15 minutes before the class | Chosen, so setting up is paid |
| Gross pay for a full shift | 2,100 × 135 / 60 = 4,725 cents | Calculated |
| Payday | Set by work-shifts-and-pay. Shifts on 17 and 20 January 2027 fall in the period 17 to 30 January and are paid on Friday 5 February at 09:00, less deductions | That spec's 14-day periods |
| Minimum age | 16 | Button Factory class rule |
| Licence | None | Chosen, because no source asks for one |
| Skills | Stillness and stamina | Chosen, two being the catalogue's minimum |
| Break plan | An explicit empty plan for unpaid breaks. Rests inside the class are paid work time | Chosen, because the model stays on site |

| Venue | Paid block | Class | Dates in the game |
| --- | --- | --- | --- |
| Button Factory Arts, second-floor main studio | Sunday 16:45 to 19:00 | 17:00 to 19:00 | Every Sunday that its `sessions(day)` lists the class |
| East Campus Hall, room 1237 | Wednesday 18:15 to 20:30 | 18:30 to 20:30 | Wednesdays when the game calendar's `phase` is `classes` (chosen from the 2024 series). In winter 2027 that is 13 January to 7 April without 17 February, or 12 dates |

Shifts allow sign-in for less than 15 minutes after the start. That deadline is the moment the class starts and the doors close: 16:45 + 15 min = 17:00. Work-shifts-and-pay still owns the late and missed rules. At or after the deadline Robin says through the door, "We've started. Sorry." The player is not let in.

The player signs in with E on Robin, who stands within 2 m of the studio door until the class starts. This sends `report`. Robin and the artists are bodies owned by the venue or the test adapter. They are not city residents: they have no numeric city ID, so the normal talk key, resident memory, gossip and fear do not reach them. This item supplies its own E offers on them and its own lines.

**The clock must run.** The game clock stands still while the player has chosen a time of day in Conditions. A class would then never move on. At sign-in, if the clock is manual, call `city.elapse(0, 'life-model')`, which returns it to live running from the time shown. If that call returns false, Robin says "Come back when you're free" and `report` is not sent. If the player chooses a time during a class, the clock sends an event with owner `game` and reason `manual`. Treat it as leaving the class.

### The class

All times are minutes after the class starts. The plan is chosen to fill 120 minutes, following the handbook's limit and the local pattern of gestures first.

| Minutes | Content | Assignment |
| --- | --- | --- |
| 0 to 10 | Ten gesture poses of 1 minute | 1, `gestures` |
| 10 to 20 | Two poses of 5 minutes | 2 and 3, `short-pose` |
| 20 to 25 | Break | |
| 25 to 45 | First twenty-minute pose | 4, `long-pose` |
| 45 to 55 | Break | |
| 55 to 75 | Second twenty-minute pose | 5, `long-pose` |
| 75 to 90 | Break | |
| 90 to 110 | Third twenty-minute pose | 6, `long-pose` |
| 110 to 120 | Artists sign and pack up. The player may look and talk | |

The sum is 10 + 10 + 5 + 20 + 10 + 20 + 15 + 20 + 10 = 120. There are 1 + 2 + 3 = 6 assignments and 10 + 2 + 3 = 15 poses.

Robin calls each pose at its scheduled minute. The player has 20 s to be in it, or 10 s for a gesture (both chosen, long enough to walk back from the easels and never more than one sixth of a one-minute gesture). A pose always ends at its scheduled minute, so a late start never delays the class.

### Taking a pose

The player must be on the platform with both feet on its top, have empty hands, and be on foot. The E offer still appears with full hands, so that the press can be refused with a reason. Pressing E then takes the pose that was called. The body faces the way it was facing at the press, so the player chooses the angle by turning first. When a pose resumes from tape, it uses the taped place and heading. If the player stands within 0.60 m of the tape, the walker makes the last steps, for at most 1,000 ms.

Outside a call the same E offers "Practise a pose", which has no artists' reactions and no grade.

| Time from the press | What happens |
| --- | --- |
| 0 ms | E goes down. The reservation is checked, and the pose and heading are fixed |
| 0 to 900 ms | The upper body eases into the pose. 900 ms is chosen. The poses spec uses 600 ms when only the arms move and 900 ms when a leg moves, and a whole upper body should not look hurried |
| 900 ms | `contact`. The pose starts to count, tiring starts, and the artists begin |
| Any time | A movement key, Space or the stick leaves the pose in that same update |
| Leaving | Walking starts at once while the pose fades out over the animation layer's fixed 100 ms |
| Pose end | Robin says "And change" or "Rest". The body relaxes over 600 ms (chosen) unless the player moves first |

Releasing E does nothing. A second E before 900 ms is ignored and is not stored. If the player moves before 900 ms, the event order is `begin`, `cancel`, `finish` and nothing is graded, although the call's allowance keeps running. This is the work task kit's order. The interaction arbiter sends no `finish` after a cancel, so this item sends these events itself until the kit is installed. A blocked press, such as one with full hands, gives a `miss` with the words "Put that down first."

Between gestures the player stays on the platform. E takes the next one directly from the last pose, blending over the same 900 ms.

Mouse look and the camera drag stay free for the whole pose. The camera moves and the body does not.

**How a pose is held in code.** Reserve the player through `player-activity-state` with intent `use` and movement policy `cancel-on-move`. Do not use the `work` intent: it is refused during a shift or while an account job is running. The policy only allows movement keys. It does not end the pose, so this item's `update` must see the movement and call `cancel(token)`. While the pose is held, every offer from this item must carry the same owner, target, intent and token as the reservation. The clip loops, and a looping layer passes time that wraps at the clip's length to `sample` and `envelope`. Drive the 900 ms ease-in and the 600 ms relax from this item's own counter instead. Stopping the layer adds the fixed 100 ms fade, except for the causes `physical`, `release` and `finished`, which stop it at once.

### Keeping still

Every pose has one part that tires, called the slipping part. Its error `e` is measured in degrees from where the pose started. Negative means sagging and positive means lifted too far.

- After a settling time, `e` falls at `s × (1 + P / 2400)` degrees per second. `P` is the number of seconds held in this pose, including time that was passed. The settling time happens once per entry.
- Holding the left mouse button, or the "Straighten" touch button, stops the sag and raises `e` at 5 degrees per second. The rate builds from 0 over the first 150 ms. The hold needs an offer in the `primary` slot with item `fists` and a policy with `tap: true`, because the arbiter calls `hold` and `release` only for offers with a policy. Its `begin` reports the commit and returns `pending`, and `release` and `cancel` stop the rise. Releasing stops the rise in the next update and the sag resumes.
- The rise does not stop at zero, so holding too long lifts the part too far. `e` is limited to +12.
- At −20 the part gives way and the pose is lost, as if the player had left it.

All rates are chosen. A gesture sags 1.5 × (10 − 3) = 10.5 degrees in its first 10 s, so it needs one correction before it can be passed. Held live for its full minute it needs one about every 5 s. A long pose needs one about every 14 s.

| Class | Settling | Sag `s` | Allowed error `T` | First look at 0.6 `T` |
| --- | --- | --- | --- | --- |
| Gesture | 3 s | 1.5 degrees/s | 8 degrees | 4.8 degrees |
| Five minutes | 5 s | 0.6 degrees/s | 6 degrees | 3.6 degrees |
| Twenty minutes | 8 s | 0.35 degrees/s | 5 degrees | 3.0 degrees |

At the end of a twenty-minute pose the multiplier is 1 + 1200 / 2400 = 1.5, so the sag is 0.525 degrees/s. That is still about a tenth of the 5 degrees/s correction, so the player can always recover. If the player only waits, a long pose leaves its allowed error after about 22.2 s and gives way after about 64.3 s. Integrate the formula with fixed steps of 1/60 s.

Why the left button is used: with empty hands on a platform there is nothing to strike, and the direction page gives the left button to the thing the player is using. Here that is their own body. Punching is already refused during a reserved action, so the two never compete. Fists return as soon as the pose ends. The button never decides an outcome alone. Only the resulting angle does.

A cramp comes once in each twenty-minute pose, at a seeded live moment between 10 and 20 s into one of its four stretches. For 6 s the sag doubles and the part trembles by 0.4 degrees at 8 Hz. The tremble is drawn but not graded.

### What the room shows

| Error | Reaction |
| --- | --- |
| Beyond 0.6 `T` | The nearest artist stops drawing and looks at the slipping part for 1.5 s |
| Beyond `T` | Two artists hold up a pencil at arm's length to measure |
| Beyond `T` for 3.0 s without a break | One **mistake**. The nearest artist says "Your arm was a bit higher" or "a bit lower", naming the real part and direction |
| Back inside `T` for 1.0 s | The mistake is repaired. The artist says "That's it" and draws again |

The 3.0 s limit is chosen so that one glance leaves time to respond. The clock for it restarts when the part comes back inside. Another mistake needs a repair first, so one long sag counts once. The artists' lines are captions with a sound registered by this item. The voice service speaks only for registered residents, so it cannot be used for artists or Robin. There is no gauge, ghost outline or score on the screen.

### Letting time pass

One second of play is one second on the game clock, so a twenty-minute pose really takes twenty minutes. The player may hold all of it live. They may also let part of it go by.

A long or five-minute pose is divided into stretches of 5 minutes, and a gesture is one stretch of 1 minute. After 30 s live in a stretch, or 10 s in a gesture, E offers "Let it pass". It needs the error to be inside `T` and no cramp. Outside `T` the press is refused and the nearest artist gives the correction line instead. An accepted press moves the clock to the end of that stretch.

Use `pass` from [wait-and-sleep-interface](wait-and-sleep-interface.md), which owns the veil, the clock skip and the interruptions. It passes 5 × 60 − 30 = 270 s in a normal stretch and 60 − 10 = 50 s in a gesture. The veil starts while the clock is still running, so the skip itself is shorter by the veil's 250 ms. As written, that item refuses any passing during a reserved action, because it first asks whether a menu may open. Ask it to accept a caller that supplies the token of its own reservation.

If that item is not installed or has no such rule, fade to black over 250 ms, call `city.elapse(ms / 60000, 'life-model')`, and clear over 400 ms. That call already refuses during custody, transit, driving and duty, and it returns false both for an interrupted skip and for a refused one. Compare `game-clock.now()` before and after to tell them apart. Never call it from a feature's `update` or from a clock listener. Use the timer that ends the fade.

The error is kept through the skip and `P` grows by the time passed. Someone who has held the pose well for the live part is taken to have gone on in the same way. If a skip is interrupted, the pose continues from the time that was reached. If it fails, no time passes and the offer returns after 1 s.

Breaks also offer "Let the break pass" with E on the platform or on Robin. It stops 20 s before the next call. After sign-in the same offer passes the time until 20 s before the class. After the last pose it passes the pack-up, up to the end of the shift. The player has no reservation in these cases.

The shortest full class contains 10 × 10 + 2 × 30 + 3 × 4 × 30 = 520 s of live holding, a little under nine minutes. Four 20 s waits before a call add 80 s. The 15 entries and about 29 veils add roughly a minute, so a full shift takes about 11 minutes of play. This is calculated, not timed.

### Results

Grades use only the three values of the work task kit.

| Assignment | 100 | 50 | 0 |
| --- | --- | --- | --- |
| Short or long pose | No mistake and never left | Every mistake was repaired, or the pose was left and retaken within 20 s | Left for more than 20 s, never taken, or a mistake still open at the end |
| Gestures | All ten held with no mistake | Any mistake, or one or two gestures missed | Three or more missed |

A gesture counts as missed if it was not taken within 10 s, or was left and not retaken within 10 s. Shifts averages the six results equally. Five clean poses and one repaired pose give (5 × 100 + 50) / 6 = 91.67, which counts towards a raise. Four clean and two repaired give 83.33 and do not. A raise needs three consecutive shifts at 85 or better, each fully attended and punctual, so arriving in the last 14 minutes of the sign-in period does not count either.

The pay is for the time attended. A poor pose never reduces it. Robin ends the shift with a line that matches the results: "They'd have you back any week" at 85 or above, "Thanks, that worked" at 50 or above, and "Tough night. Try the easier poses at home" below that.

### The poses

Author 15 poses in `poses.ts` as target rotations for the student skeleton. Feet stay where the normal standing pose puts them, about 0.21 m apart. The `upper` mask covers only the spine, chest, head and arms, and layers cannot move the hips, so no pose here bends the knees deeply, kneels or lies down.

| Set | Poses | Slipping part |
| --- | --- | --- |
| Gestures 1 to 10 | reach up, throw, archer, point, shield eyes, wide arms, twist back, bow, carry overhead, salute the sun | The higher arm, or the trunk in twist back and bow |
| Five minutes | hand on opposite shoulder; arm along a staff that is not there, at 45 degrees | The raised forearm; the raised arm |
| Twenty minutes | hand on hip looking left; hands clasped behind the back; arms folded with the head turned | The head in all three |

Keep every arm below 45 degrees in the long set. Order the ten gestures with the class seed. When [sitting-leaning-lying-poses](sitting-leaning-lying-poses.md) is installed and the venue offers a stool, the second long pose may use its `stool-rail` pose, but only if that item adds a way to stop its idle shifts. Without both, use the standing pose.

### The drawings

Each artist has one sheet. A sheet is made of 240 strokes: 40 loose gesture lines, 120 outline strokes and 80 shading strokes (chosen). The number visible is `floor(240 × P / D)`, where `D` is the length of the pose in seconds. Each stroke takes its place from the model's joints as seen from that easel at the moment the stroke is drawn. A sagged arm therefore leaves strokes in the lower place, and a corrected arm leaves both. After a pass, add the missing strokes using the current pose.

A new pose starts a new sheet. The artist's seed sets line weight and a proportion error of up to 6 percent, so eight sheets of one pose look like eight people drew them. The figures wear the player's clothes as simple outlines.

## States and edge cases

The states are `called`, `entering`, `holding`, `passing`, `left`, `ended` and `idle`.

- **Pushed or hit.** A knockdown or restraint already clears the reservation, which a `player-activity-state` subscriber sees. A hit that does not knock the player down sets `crowd.encounters.hurt`. Either one, or an alarm reported by the venue, ends the pose at once. The kit excludes that assignment as an external cancellation. The class resumes at the next call if Robin and at least one artist remain.
- **Player causes trouble.** Violence or damage by the player ends the class. Punches are tested only against city residents, so the game reports no hit on an artist or on Robin. Watch `crowd.encounters.swing` instead. A swing that starts within 1.5 m of one of them and within 45 degrees of facing them counts (chosen). The artists step back and stop drawing under this item's own rule, the current assignment gets 0 and `leave` is sent to shifts.
- **Phone.** The phone cannot open during a reserved action, and the key does nothing in a pose. The player leaves the pose first and then opens it. The 20 s allowance applies.
- **Pause, map or hidden page.** The game clock stops, and so do tiring, the allowance and the drawings.
- **Lost focus.** Release the held button. A pose that has reached `contact` continues. The arbiter cancels open presses when focus is lost, so an entry still under way is cancelled and can be tried again.
- **Both inputs together.** Movement wins over E, and E wins over the left button in the same update. The arbiter does not know about movement, so the provider must check the movement keys and offer nothing while one is down.
- **A pose ending while a mistake timer runs.** Below 3.0 s it does not count.
- **Leaving early.** Going out through the studio door and more than 3 m beyond it during the class sends `leave`. Distance inside the studio never counts, because the platform itself is 6 m from the test studio's door. The player may return under the rules of shifts. Missed poses get 0.
- **No artists.** With nobody present 5 minutes after the start, Robin ends the class. All assignments are cancelled externally and shifts applies its own rule for a closed workplace.
- **Fewer or more artists.** Use the attendance the venue reports, limited to its easels. The largest number of sheets is 10.
- **Save and reload.** Save the class identity, pose number, `P`, mistakes, finished results, seed and tape. For the strokes save only the pose ID, heading and up to 240 values of `e`, one for each stroke number. All sheets are rebuilt from these. Saved data must be plain finite numbers, strings and lists, with a `version` and an `accepts` test. After a reload the player stands beside the platform and a pose in progress counts as left, with a fresh 20 s. A result already sent is found by its receipt and is never sent twice.
- **Setup failure.** An error thrown while any feature starts stops every feature and the map, so setup must catch its own errors. Poses are code and cannot fail to load alone. Check them in setup, and if one is invalid register no role. If a sheet texture cannot be made, boards show plain paper and the job still works. Log each failure once.
- **Restart.** On cleanup stop the layer, release the platform claim, remove the offers and drop late callbacks from the earlier generation.
- **Venue closes.** A closure cancels the remaining assignments externally.

## Interfaces

Put the code in `src/things/job-model-for-art-class/`: `thing.ts` for wiring, `hold.ts` for the pure sag, mistake and grading rules, `poses.ts`, `sheets.ts` and `session.ts`. Provide the service `life-model` with `read()`, `subscribe(fn)`, `session(venue, day)` and `pose(id)`. Its events are `poseCalled`, `poseTaken`, `mistake`, `repaired`, `poseLeft`, `poseEnded` and `classEnded`.

None of the first four items in the table, nor `wait-and-sleep-interface`, has code yet. The table gives what this item needs and what to do without it. Name only installed features in `requires`: a missing name there stops every feature and the map, and `ctx.get` throws for any name not listed. Add each new dependency to `requires` in the milestone that first uses it, after that item is installed. New lines go in `src/things/localized-text-system/messages.ts`, with their pending French entries in `tools/things/localized-text-system/fr-CA-pending.json`. Tests go in `tests/job-model-for-art-class.test.mjs`, and the existing `feature-modules`, `game-clock`, `interaction-arbitration`, `localized-text-system` and `player-activity-state` tests must still pass.

| Item | Use | Without it |
| --- | --- | --- |
| work-task-kit | `register`, and `registerSpecialist` with kind `pose`. It carries attempts, receipts and grades | Required for milestone 3. Earlier milestones run `hold.ts` alone |
| work-shifts-and-pay | `report`, `assign`, `result`, `leave`, `statement` | Required for milestone 3 |
| job-catalogue | The role, its schedule and three task kinds | Required for milestone 3 |
| button-factory-arts | The calls `places`, `claim`, `sessions` and `admission` with a pass for the model, and the events `sessionStarted` and `sessionEnded` through its `subscribe`. The studio comes in that item's milestone 4 and the service in its milestone 5. It publishes no size for its model platform, so ask for one | Use the test studio |
| east-campus-hall | A room with a platform, easels and a door. It has no spec yet, so ask it for the same calls and events | No Wednesday shifts |
| interaction-arbitration (installed) | One provider for E in the `interact` slot and one for the held left button in `primary` | Not applicable |
| player-activity-state (installed) | `register` with the `use` intent, movement policy `cancel-on-move`, `cancel(token)` and its subscriber | Not applicable |
| character-animation (installed) | The exported functions `playLayer`, with kind `held` and the `upper` mask, a looping clip that samples the pose plus `e`, and `stopLayer`. `playLayer` can answer `occupied`, for example when a door or a held object uses the arms: then give a `miss` | Not applicable |
| game-clock (installed) | `now`, `subscribe`, and `city.elapse` for the fallback skip | Not applicable |
| wait-and-sleep-interface | `pass`, with a rule that accepts this item's own reservation | The fallback fade and `city.elapse` |
| save-state, localized-text-system, sound owners | Saving, all spoken lines and captions, pencil and room sounds | Captions alone if a sound is missing |

The skip crosses a shift in progress, and work-shifts-and-pay says that a generic wait earns nothing. Ask it to treat a passing started by this item, with the player still in the studio, as attended time. The fallback skip carries owner `game`, so this item must report the start and end of each passing itself. If shifts cannot accept that, do not offer passing in paid classes.

**When the job can be played.** Button Factory Arts stands outside the present playable world, and its rooms open only in a test scene. East Campus Hall is inside the world, but searches of the source found only its exterior. The role therefore stays out of the job listings until one venue reports a live room and a dated local rate is recorded. This is a condition of publishing and does not stop the builder: every check below uses the test studio. When either venue goes live, its shifts appear without a change to this item.

**Residents.** A resident with this role follows the same schedule and rules. Their corrections come from a seeded reaction time of 1 to 3 s. When the player is not working, a resident holds the poses. The venue supplies the visible body, since city residents have no way today to enter a room and take a place on a platform. Shifts records that person's attendance. If the venue supplies no body, the class has no model and only the shift record exists.

No existing code is replaced or removed. The poses spec, the `counter` job and the current idle animation stay as they are.

## Coverage

- Two venues, one role, six assignments per shift, 15 poses and up to 10 sheets.
- Easels, chairs, platform, doors, blinds and room lights belong to the venue. This item adds only sheets and tape.
- **Test studio.** The capture adapter `job-model-for-art-class` places a plain studio centred on (208, −408), just south-west of East Campus Hall. It has a solid 12 × 12 m floor at a height of 5.70 m, walls 3.0 m high, no roof, a 2.0 × 2.0 m platform 0.20 m high at the centre, and eight easels 3.4 m from the centre. The easels stand at −70, −50, −30, −10, 10, 30, 50 and 70 degrees from north. A door opening 0.90 m wide is in the south wall at (208, −402). Robin stands inside it at (206.8, −403.2), 1.70 m from the door. In `campus.json` the nearest building edge is 17.96 m from the centre and the nearest street edge 17.38 m. The nearest tree is 32.2 m away. The floor's corners reach only 8.49 m. The terrain there was read once as 4.83 to 5.59 m, so the floor clears it by 5.70 − 5.59 = 0.11 m. The adapter confirms this in `ready`. Normal play never loads it.
- **How the test studio is built.** The floor stands above the terrain, so walking needs the physics lab, as in `src/things/movement-test-courses/sites.ts` (`dock-lip`). In `prepare`, reset the lab at the pose, place static boxes for the floor, walls, platform and easels, connect the player controller to the lab's body service and set an active controller test. Resetting the lab also sets the time to noon, the sky to `Clear` and hides the city's residents. Only after that call `clockQA(city).live()` and `unpin()`, then check that `now()` equals the case's `when`. In `ready`, test the platform top with a ray before placing the player on it. On `dispose`, clear the lab and reconnect the controller to the city. Robin and the artists are bodies made by the adapter.

## Art direction

- **Clothing.** The model is always clothed. The player keeps what they are wearing, and a coat or bag is put down beside the platform if its owner supports that. There is no nudity in the room or on the sheets.
- **Mood.** The room is attentive and ordinary. Nobody comments on the player's looks. Lines are about the drawing.
- **Tape.** Two L-shaped marks of matt cream masking tape, 24 mm wide with 120 mm arms, appear around the feet as the standing pose really places them when a five- or twenty-minute pose begins. They stay until the next pose starts.
- **Sheets.** Off-white paper, 457 × 610 mm (18 × 24 inches), with soft graphite lines. Values stay between 25 and 95 percent so the paper never glows under 4,000 K lamps.
- **Sound.** Up to eight pencils, quiet and unsynchronised, stop when their artist stops. That silence is a second cue for a slipping pose. A timer beeps once at the end of each pose.
- **Touch.** The stick leaves the pose, a drag turns the camera, and two context buttons show "Straighten" and "Let it pass".

All limits below are chosen or calculated. Nothing has been measured. Before milestone 1 the builder records frame time and draws in the empty test studio, and again with eight artists before milestone 2, and keeps both as the baseline.

| Budget | Limit |
| --- | --- |
| Tape | 8 quads, 16 triangles, 1 draw |
| Sheets | 10 quads, 20 triangles, 1 draw |
| Sheet texture | One 1,024 × 1,024 RGBA atlas with 12 cells of 256 × 340. With mipmaps, 1,024² × 4 × 4 / 3 = 5.59 MB |
| Uploads | At most one cell per frame |
| Script time | At most 0.5 ms per frame on average while holding (chosen) |

Draw the same sheet geometry and strokes at every detail level.

## Milestones

```json
[
  {"title":"Take a pose and keep it","goal":"Deliver the test studio with its physics floor and live clock, the 15 poses, entry and exit, the sag, correction and mistake rules, and free camera look, using a called pose from the test adapter."},
  {"title":"Artists, drawings and passing time","goal":"Add eight artists with their reactions and spoken corrections, sheets drawn from the held pose, tape marks, cramps, and letting a stretch or a break pass."},
  {"title":"Work the whole class for pay","goal":"Register the role and schedule, run the two-hour class with six graded assignments, sign-in, breaks, pay, saving, interruptions and residents in the same role."},
  {"title":"Open at the real venues within budget","goal":"Bind to each live studio through its places and sessions, keep the role hidden where no room is live, and prove cost, detail and sound."}
]
```

## Acceptance checks

No check below has been run. Expected values come from the rules above, and camera positions were calculated. Today only the capture harness, the physics lab and the installed features exist. The adapter, its studio and its bodies arrive with milestone 1, the artists and sheets with milestone 2. Milestone 3 checks also need the work task kit, work shifts and pay and the job catalogue to be installed.

**Shared setup.** Use the capture harness on Ralph at 1,280 × 720, seed 25, sky `Clear`, at `2027-01-20T18:30:00-05:00`, which is a Wednesday. Wait for `game`, `fonts`, `terrain`, `pose` and `job-model-for-art-class/ready`. The adapter's `prepare` puts the player on the platform at (208, −408) with yaw 0 and pitch 0.12, facing north, at a height of 5.70 + 0.20 = 5.90 m. It takes the named inputs `pose`, `P`, `error`, `cramp`, `artists`, `call`, `mistakes`, `fault` and `detail`. Its `observe` returns state, `e`, `P`, events, strokes, results, the clock and draw counts. A prepared `P` above 0 means that settling is over. Cramps are off unless named. The harness freezes the clock, so the adapter sets it running as described under Coverage. A case's `when` must be a whole minute, so seconds are reached with ticks. One tick is 1/60 s, and inputs take effect after that tick's update. E is `KeyE` and the left button is `buttonDown` and `buttonUp` 0.

Record three cameras in every check:

- **Player:** the normal chase view.
- **Wide:** fixed at [212.5, 8.2, −403.5] with angles [0.785, 0.202]. It looks north-west over the platform. The horizontal distance is √(4.5² + 4.5²) = 6.36 m and the drop to a point 1.0 m above the platform top is 8.2 − 6.9 = 1.3 m, so the pitch is atan(1.3 / 6.36) = 0.202.
- **Front:** fixed at [208, 7.4, −413.2] with angles [3.142, 0.096], looking south between the two middle easels. The pitch is atan((7.4 − 6.9) / 5.2) = 0.096.

1. **Milestone 1, take and leave.** Call `reach up`. Press E at tick 0 and release it at tick 30. Expect `contact` at tick 54, because 0.9 × 60 = 54. Turn the camera with ArrowLeft from tick 60 to 90. The camera yaw changes and the body heading stays 0. Press W at tick 120. The next update, tick 121, gives state `left` and starts the movement. The arm has faded out by tick 127, because 0.1 × 60 = 6. In the front view the feet do not slide more than 10 mm while the pose is held.
2. **Milestone 1, waiting only.** Start each class at `contact` with no input. The error first passes `T` at 8.32 s for a gesture, 14.96 s for a five-minute pose and 22.20 s for a long pose, each within 0.05 s. For the long pose, 0.35 × [(t − 8) + (t² − 64) / 4800] = 5 gives t = 22.20. The mistake follows 3.0 s later, at 25.20 s. The part gives way at 64.30 s, where the same expression equals 20.
3. **Milestone 1, correct and overdo it.** Prepare a long pose with `error` −4 and `P` 100. Hold the left button for 60 ticks. The first 9 ticks build up and give about half their full movement, so the rise is 5 × (1 − 0.15 / 2) = 4.63 degrees and `e` ends at +0.63 within 0.1. Repeat with 240 ticks. The rise would be 5 × (4 − 0.075) = 19.6 degrees, so `e` stops at its limit of +12. It passes +5 after 9 / 5 + 0.075 = 1.875 s, so one mistake follows at 4.875 s, 0.875 s after the release. Its event carries the part `head` and the direction `high`. The spoken line arrives with milestone 2. Both the wide and front views show the head lifted.
4. **Milestone 1, edge cases.** Press E with a held cup: expect `miss` and no pose. Press E, then W at tick 20: expect this item's events `begin`, `cancel`, `finish` and no grade. Press W and E in the same tick: the player walks. Press E off the platform: no offer appears. Have the adapter send a window `blur` event, which is not a harness input, at tick 20 of an entry: the entry is cancelled. Fire it after `contact` with the left button held: the button is released and the pose continues. Press the phone key during a pose: the phone stays shut and the pose continues.
5. **Milestone 2, the room answers.** Use eight artists and a long pose with `error` −2.9 and `P` 60. Wait without input. One artist looks at the head when the error passes 3.0. Two pencils go up at 5.0. The spoken line and its caption come 3.0 s later and name the head and "higher". Hold the button until `e` is above −4 and then release. "That's it" follows 1.0 s after the error came back inside 5.0. The events are one `mistake` and one `repaired`. No gauge appears in the player view.
6. **Milestone 2, pass a stretch.** Take a long pose at `P` 0. At 20 s after `contact`, when `e` is about −4.22, hold the left button for 60 ticks. That raises it by 4.63 to about +0.40, and it is about −3.1 at 31 s, inside 5. Press E at 29 s and again at 31 s. The first press does nothing. The second moves the clock to 300 s after `contact`, which is 300 − 31 = 269 s later, including the 250 ms veil. Each sheet then has floor(240 × 300 / 1200) = 60 strokes. Repeat with `error` −6: the press is refused with a spoken line and the clock does not jump. Repeat with `fault` making the skip fail: no time is skipped, `P` counts only live seconds and the offer returns after 1 s.
7. **Milestone 2, the drawing tells the truth.** Have the adapter hold the staff pose at a fixed `error` of 0 until `P` is 150 s, then at a fixed −10 until 300 s, and end the pose. Inspect all eight sheets in a close view. Strokes 1 to 120 place the arm high and strokes 121 to 240 place it 10 degrees lower, because 240 × 150 / 300 = 120. The figure is seen from the correct side on each sheet and is clothed. The tape is visible once the player steps off.
8. **Milestone 3, a clean class.** Set `when` to 18:15:00, sign in within the first minute and complete all 15 poses, correcting inside `T` and passing each stretch, each break, the wait before class and the pack-up. This needs the attended-time agreement with shifts. The run takes about 660 s, or 40,000 ticks, well under the harness limit of 216,000. Expect six results of 100, an end at 20:30, 135 paid minutes and 4,725 cents gross as accrued earnings. The bank balance does not change until payday, 5 February 2027 at 09:00. In a second run make and repair one mistake in the first long pose: the average is 550 / 6 = 91.67 and the pay is the same.
9. **Milestone 3, late, left and reloaded.** Set `when` to 18:29:00 with the player beside Robin. Sign in at tick 3,480, which is 18:29:58: admitted, and late under the shift rules. In a second run sign in at tick 3,660, which is 18:30:01: refused at the door. A Node test covers the exact limits, 18:29:59.999 and 18:30:00. Have the adapter choose a manual time, then sign in: the clock runs again. In a long pose, step off and be back in the pose 19 s later: the result is 50. Stay off for 21 s: the result is 0. Have the adapter knock the player down during a pose: that assignment is excluded from the average. Reloading the page ends a capture, so test it with a separate browser script. Save during a pose and reload: the player stands beside the platform with 20 s to resume, and no earlier result is sent again.
10. **Milestone 4, venues.** With no live room, the job listings show no life drawing role. With a live room but no dated local rate, they still show none. Give the adapter a stand-in for a live Button Factory room and a dated test rate, set `when` to Sunday 17 January 2027 at 16:45:00, and expect one shift from 16:45 to 19:00. The rest of this check needs milestone 5 of `button-factory-arts`. Bind to that item's main studio in its own test scene and record its published player and wide views. Every sheet lies on an easel and the tape lies on the platform with no gap or overlap above 5 mm. Report East Campus Hall as not available if it has no room.
11. **Milestone 4, cost.** Use eight artists and a long pose at `P` 600. Compare a paired run with this item's sheets and tape hidden. The added cost is at most 2 draws and 36 triangles per view in the main pass, and at most 5.59 MB of texture. Measure script time in a separate live run, because the harness holds `performance.now` still within a tick. A timer around this item's update gives a mean of at most 0.5 ms over 600 frames. Report it beside the baseline.
12. **Milestone 4, reduced and full detail.** Capture the player and wide views at tick 0 of the same prepared state, first with `detail` reduced and then full. Mask everything except the sheets, the tape and the model. No pixel in them may differ by more than 2 of 255 in any channel (chosen to allow only rounding).

## Out of scope

- The studio, its furniture, doors, blinds, class programme and entry rules belong to `button-factory-arts` and `east-campus-hall`.
- Lessons, class fees, drawing as a student and keeping finished artwork belong to `art-and-craft-classes` and `hobby-painting-and-drawing`.
- Attendance, discipline, raises and payment belong to `work-shifts-and-pay`. Job listings and wage records belong to `job-catalogue`.
- Seated, leaning and lying poses belong to `sitting-leaning-lying-poses`. Moving the hips in an animation layer belongs to `character-animation`.
- The veil and the rules for passing time belong to `wait-and-sleep-interface`.
- Robes and changing clothes belong to the wardrobe items. Nudity is not part of the game.
