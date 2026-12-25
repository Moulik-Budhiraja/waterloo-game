# Wait and sleep interface

## Summary

While sitting on any bench or chair, the player can press G to open a 24-hour clock dial, turn it to a later time and wait until then. Lying in a bed offers the same dial for sleeping. Beside the dial, a list names every shift, class, appointment or promise the player has made and says plainly whether the chosen time would miss it. Confirming closes a dark veil for a moment, moves the shared game clock once for every system, and sweeps the hand to the time reached. A person arriving, an incoming call, an alarm or the police can stop the wait at that exact instant, and the player is told who or what it was. The player never needs to wait or sleep, and nothing on the dial measures hunger, thirst or tiredness.

## References

All pages were read in December 2026. No gameplay video was played on the computer where this spec was written. One reference clip was decoded into still frames and its frames were counted. Every other timing is marked "chosen" and has to be judged in the running game.

- [Cyberpunk 2077 "Immersive Time Skip" clip](https://tenor.com/view/cyberpunk-cyberpunk-2077-time-skip-immersive-time-skip-gif-11202880499234221986), 27 February 2025. The file holds 166 frames over 6.93 s, a mean of 41.7 ms a frame, or 24 frames per second. The title suggests a player-made mod, so it is evidence for that presentation and not for the unmodified game.
  - Start: from frame 0 to about frame 42 (0.00 to 1.75 s) the player drags a target round a ring while the text grows from "Wait 2h" to "Wait 20h". The "now" marker is still at rest at frame 44 (1.83 s) and has moved by frame 46 (1.92 s).
  - Contact: the marker reaches the target by about frame 160 (6.67 s), at a nearly even rate. That is about 114 frames, or 4.75 s, for 20 hours, which is 20 / 4.75 = 4.2 hours per second.
  - Recovery: the icons are fading at frame 165 (6.88 s) and the clip ends there, so the full recovery is not visible.
  - Take the 24-hour ring with noon at the top, the drag, both times on screen at once and the even sweep. Do not copy its colours, icons, lettering or layout.
- [How to skip time in Cyberpunk 2077](https://www.gamepressure.com/cyberpunk-2077/how-to-skip-time/z8de78), gamepressure, 2 November 2022. Skipping is unavailable in combat and during some missions. Take the rule that danger refuses the dial and says why.
- [How to skip time in Red Dead Redemption 2](https://www.thegamer.com/red-dead-redemption-2-how-to-skip-time/), TheGamer, 28 April 2024. A bed offers morning, noon, evening and night, each with the hours that will pass. Take the visible number of hours and the quick choices.
- [Sleeping in Skyrim](https://en.uesp.net/wiki/Skyrim:Sleeping), UESP, undated. The page refused to open, so this rests on a search summary: an hours slider of up to 24, refusal near enemies, and a wait that ends when the player is hurt. Take the 24-hour limit. It establishes no timing.

Project sources read were the [direction](../direction.md), [ui-framework](ui-framework.md), [game-clock](game-clock.md), [alarm-clocks](alarm-clocks.md), phone-calls, furniture-interactions, grand-valley-institution and the installed code named under Interfaces. The dependency food-and-drink-effects has only a wishlist entry.

## Player experience

I sit on a yellow bench in the Arts Quad at noon. A small line near the bottom of the screen reads "G Wait", beside the usual "E Stand". I press G. The quad stays in view, still moving, and a panel opens with a round clock face. Noon is at the top, midnight at the bottom, and the night half is darker. A gold arc runs from now to one o'clock, and the words say "Thursday 12:00 to 13:00, 1 h".

I pull the handle on. As it passes a quarter past two, a line in the list changes to "Shift at Aunty's Kitchen, 14:00. You'd miss it." I press "Before this, 13:45" on that line and the handle moves back. I press "Wait until 13:45". The view goes dark within a quarter of a second, the hand glides round, and the quad returns with different light and different people. I am still on the bench and can stand at once.

Another time the hand stops at 12:40. The view returns and a line says "Priya came over." She is there, and I have not lost an hour of play to a menu.

In my own bed the dial opens on 07:00. I see tomorrow's class in the list, press "Sleep until 07:00", and wake with the morning light on the wall.

A good version answers each pull of the handle at once, tells the truth about what I would miss, and is over within three and a half seconds even for a whole day. A bad version plays a long clock animation every time, shows people jumping across the quad, hides the missed shift until it has happened, claims somebody walked up when nobody did, or moves the sky but leaves the buses where they were.

## Behaviour and numbers

Dial times are game times from game-clock. Input, veil and sweep times are real milliseconds. All text is original and goes through localized-text-system in English and French.

### When the dial is offered

The player is offered "Wait" when all of these hold.

1. `life.seat` is set, `life.motion` is unset, and `life.seat.point` has a `seat` heading and no `slide` or `aisle`. This leaves out the waterslide, seats in trains and buses, and the piano stool, where another owner controls the body.
2. 600 ms have passed since the seat was taken (chosen, so that the offer does not flash up during the sit-down movement).
3. No menu, handset, map, lift or fast-travel view is open.
4. `activity.can('openMenu',{owner:'wait-and-sleep-interface'})` allows it.

The offer is a `hud` panel in the framework's `action` slot, which is bottom centre above the action prompt. It holds one button reading "G Wait", for touch and mouse. Use `capture:'controls'`, because a `passive` panel ignores both presses and the pointer. Give the button its own minimum size of 44 by 44 px. The framework hides the panel when it finds no free space, and G still works then. E keeps its present meaning of Stand, or sip, bite or read when something is in hand. This item adds nothing to E.

G is free on foot. It is used today only inside bus duty, where this offer never appears. Ignore G when it repeats, when a modifier is held or when a text field has focus. Until control-and-comfort-options is installed, listen for the key directly. That item then moves the key to its `define(action)` as part of its own build. No gamepad support is installed today, so the opening button on a gamepad belongs to the gamepad spec. Until then, a gamepad cannot open the dial and nothing that works today is lost.

### When waiting is refused

G is answered with one short notice and no dial in these cases. The first matching row decides.

| Condition | Read from | Notice |
| --- | --- | --- |
| In custody, unless the custody owner opened it | `city.state.data.custody` | "You can't wait here." |
| In a vehicle, train or bus, or on duty | `drive.car`, `transit.trains[].boarded`, `transit.shift?.aboard`, clock duty or scenario | "You can't wait while travelling." |
| Someone is confronting the player | `crowd.encounters.active` has a member with `mode` equal to `fight` within 25 m on the same floor | "Not while someone is after you." |
| The player was hurt in the last 10 s | `p.elapsed - crowd.encounters.hurt < 10`; damage-model sets `hurt` in `p.elapsed` seconds | "Not right after being hurt." |
| Activity state refuses | `can('openMenu')` reason | That reason in plain words |

The first two rows repeat the private `allowed()` test in `src/things/game-clock/live.ts`. A direct `service.skip` does not run that test, so this item must. The other modes of `active` are `run`, `down` and `return`: somebody fleeing, lying hurt or walking home. They do not refuse a wait. Show notices with `city.notify`, which holds each for 4 s and replaces the one before. The 25 m and 10 s values are chosen: 25 m is several seconds of running, and 10 s is long enough to know whether a fight is over. A solid wall between the player and a confronting person does not change the refusal, because an active confrontation can come round a wall. A different floor does.

### Choosing a time

Targets fall on quarter hours. The first target is the next quarter hour at least 5 minutes away. The last is at most 24 hours away in both elapsed time and clock reading. For first offset `f` in minutes, the number of targets is `floor((1440 - f) / 15) + 1`, and target `k`, counted from 0, is `f + 15k` minutes ahead.

| Now | First offset | Targets | Last offset |
| --- | --- | --- | --- |
| 12:00 | 15 | (1440 − 15) / 15 + 1 = 96 | 15 + 95 × 15 = 1440 min |
| 12:11 | 19, because 12:15 is only 4 minutes away | floor(1421 / 15) + 1 = 95 | 19 + 94 × 15 = 1429 min |
| 12:15 | 15 | 96 | 1440 min |

The quarter hour is chosen because the installed deadlines, such as 14:15 for a shift, fall on quarters and a 24-hour ring still gives each step 3.75° of travel. The 5-minute floor is chosen so that a wait is always longer than the time spent choosing it.

Read the present from `service.now()`. Build targets as instants, not as clock minutes, so that changes of the clocks stay correct. On 1 November 2026 the time 01:30 occurs twice. Show both, labelled "01:30 EDT" and "01:30 EST". On 14 March 2027 the times 02:00 to 02:45 do not exist, so the step after 01:45 is 03:00. The words show true elapsed time. The arc ends at the clock reading.

The starting target is chosen as follows.

- Waiting starts at the target nearest to 60 minutes ahead, and at the later one of a tie.
- Sleeping starts at the next audible alarm when alarm-clocks reports one within 24 hours, rounded up to the next quarter. Otherwise it starts at the next 07:00 if that is 3 to 14 hours away inclusive. Otherwise it starts at the target nearest to 2 hours ahead. The 07:00 comes from the planner's ordinary waking time in alarm-clocks. The other values are chosen: at 17:00 the next 07:00 is 14 hours away and is used, and at 04:15 it is 2 h 45 min away and a short nap is offered instead.

While the dial is open the clock keeps running. If the chosen target comes closer than 5 minutes, move it to the first target allowed. The choice never moves otherwise.

### Turning the dial

- **Pointer or touch:** press within 22 px of the handle, or anywhere on the ring's 44 px wide band. The handle moves on the same frame to the nearest target. While the pointer is held, the target follows its angle, and the pointer may leave the ring. The handle stops at the first and last target and does not wrap past now. Release keeps the target. It never confirms.
- **Keyboard:** the panel opens with focus on a native range control under the dial. Its value is the target's number, from 0 to the last, in steps of 1, because the first offset is irregular. The framework sets no spoken value, so write the target time and duration to `aria-valuetext` on every change. Left and Right move one step of 15 minutes. Home and End go to the first and last target. Holding an arrow uses the system's key repeat. Tab moves to the Wait button, and Enter or Space presses it. The framework does not pass Enter on from a focused range, so Enter confirms only from the button. When focus is on a button, the framework's digit keys press the buttons in order, so 1 is Wait.
- **Buttons:** "1 h earlier" and "1 h later" move four steps and stop at the ends.
- **Shortcuts:** a listed commitment has a button that jumps to 15 minutes before it opens (chosen, enough to walk a few hundred metres). At 12:00 a shift at 14:00 gives 13:45. If that instant is less than 5 minutes ahead, the button is absent.

Each change updates the arc, the words and the list in the same frame. A change also asks for one step sound, at most once every 40 ms (chosen, so that a fast drag does not buzz). The framework reports only its own events, such as `open`, `change` and `commit`, to one sound provider and has no step sound. Interface-sound-set must add one, and until then a step is silent.

During a drag, and when only the running clock has changed, update the drawing and words directly. Call `present` once at release, with a new revision, because each `present` mounts the preview again and drops a button that is being pressed. An unchanged revision does nothing. Keep one SVG and re-attach it. Listen for pointer movement on `window` with the drag's own abort signal, so that a remount cannot lose the drag.

### What the player would miss

The list shows commitments the player has accepted and which open, or are still open, within 24 hours. Build it from typed records, never from the identifiers in the clock's `crossed` events, because those are raw codes. Each commitment has an opening instant, the last instant that is still on time, and the first instant that is too late. For a target T, choose the outcome in this order.

1. T at or after the too-late instant: **miss**, "You'd miss it."
2. T after the on-time instant: **late**, "You'd be late."
3. T at or after the opening: **open**, "You'd be just in time."
4. T before the opening: **safe**, with the time left, such as "45 min to spare."

| Commitment | Record | Opens | Last on time | Too late from |
| --- | --- | --- | --- | --- |
| Shift at Aunty's Kitchen | `employment`, phase `booked` | 14:00 | 14:00 | 14:15 |
| Shift in progress | `employment`, phase `working` or `meal` | already open | now | any T, "You'd walk off your shift." |
| Class, MC 2054 | `learning`, `attended` unset | next sitting, 10:00 | 10:00 | 11:20 |
| Clinic visit, not checked in | `health.slot`, no `health.ticket`, not `seen` | slot − 20 min | slot + 5 min | slot + 6 min |
| Clinic visit, checked in | `health.ticket`, not `seen` | slot + 5 min | slot + 10 min | slot + 11 min |
| Promised book handoff | household phase `agreed` | 17:02 | 17:06 | 17:07 |
| Picnic setup | picnic with `helper` equal to `player`, `permit` equal to `confirmed`, and `pads` or `liner` still to do | 17:30 | 17:44 | 17:45 |

The times come from `src/shifts.ts`, `src/learning.ts`, `src/recovery.ts`, `src/household.ts` and `src/picnic.ts`. An offer the player has not accepted is not listed. The installed class meets at 10:00 every day and `learning.first` holds only the first sitting. It never moves, so when that sitting is over the item works out the next 10:00 itself. A missed class adds that sitting, "Next one Saturday 10:00". The installed lesson accepts the player until 11:19 without a penalty, so "late" there describes the start only. Show MC 2054 until the first sitting begins and MC 2065 from then on, because the study page tells the player of the change only from that moment.

The book handoff can only be agreed after the offer at 17:02, so its row is already open whenever it appears. A shift left in phase `working` returns to `booked` at the next minute once the player is away from the till, so that row is seldom seen from a seat. A shift booked on the picnic day hands the setup to Dana, and the picnic row then goes.

A second missed shift adds "This would be your second miss. You'd lose the job.", because two misses end the job in the installed rules.

Sort the rows with misses first, then late, open and safe, and by time within each group. Show five rows and then "2 more" with the true number, which expands the list in place. With no commitments, show "Nothing planned." Outcomes are marked by words and a shape, a cross for a miss and a clock for late, and never by colour alone.

The university timetable service reports `unavailable` today because its release is not ready. It also has no list of the player's own classes, so today it adds no row and no message. When that item gains one, it registers it as a commitment source. A source that answers null means not known, so the dial then shows "Some plans can't be checked." and never "Nothing planned." Rows for alarms, work-shifts-and-pay, dates and other promises arrive through the commitment hook below.

Known future calls, visits and police actions are never listed. The dial tells the player what the character would know. It does not predict surprises.

### One timeline from the press

Time 0 is the press on "Wait until 13:45" or "Sleep until 07:00".

| Real time | What happens |
| --- | --- |
| 0 ms | The target instant and commitment list are frozen. The panel closes and the veil starts to darken. Input is held by the veil. |
| 0 to 250 ms | The veil goes from clear to fully opaque. Escape, a click or a movement key in this window cancels, the veil clears in 150 ms, and no game time has moved. The dial does not reopen. |
| 250 ms | Once a frame has been drawn with the veil fully opaque, use `setTimeout` with 0 ms. In that callback run the refusal tests again, build the commitment list again, and then call `service.skip` once. This is the point of no return. |
| 250 ms + C | The skip returns after C ms of work. The hand starts to sweep from the old time to the time reached. |
| Sweep | It lasts `min(2400, 600 + 75 × hours passed)` ms at an even rate. Any key, click or tap ends it at once. |
| After the sweep | A held frame of 120 ms, then the veil clears over 400 ms. |
| Veil at half | Input returns to the player, 200 ms after it starts to clear. |

The 250, 150, 120 and 400 ms values are chosen as short fades. The sweep length is also chosen. It is faster than the reference, which took about 4.75 s for 20 hours, because this action will be repeated often. The formula gives 600 + 75 × 0.25 = 619 ms for 15 minutes, 675 ms for one hour, 2,100 ms for 20 hours and 2,400 ms for 24 hours. A whole one-hour wait therefore takes 250 + C + 675 + 120 + 400 = 1,445 ms + C.

If the rebuilt list differs from the frozen list in any outcome, do not skip. Clear the veil and open the dial again at the same target, with the changed row first and the words "Something changed." If a refusal test fails, clear the veil and show its notice.

Do not rely on the clock's `preview` followed by `skip` with a `revision` for this. Live ticks do not make such a skip `stale`. It goes stale when a participant registers or is invalidated, or when the crossed events change, and it knows nothing about commitments. The list comparison above does that job.

Never call `skip` from inside a feature's `update`. The game clock checks the frame's time at the end of its own update and throws "Inconsistent local clock" if it differs, and features later in that frame would hold the old time. Advance the states from `update` with `performance.now()`. Do not use the timestamp given to `requestAnimationFrame`, because the capture harness does not control it.

Do not begin to clear the veil until two frames have been drawn since the skip, so that light, weather and people have settled. If those frames take longer than 1,500 ms, clear it anyway (chosen).

Dismissing the panel hands the keyboard back to the game, so the veil must hold it. Add this item's own capture listeners on `window` for keys and pointers from the press until input returns, and stop each event there. They run before the listeners in `src/input.ts`, so Escape does not pause and M does not open the map. Keep the activity focus for the same period. P then does nothing, because `city.phone()` asks for `openMenu` first.

A press during the opaque part is not stored and does nothing later. A focus change empties the held keys and `input.ts` ignores key repeats, so a W held throughout does nothing until it is released and pressed again. That new press stands the player up as it does today.

### Moving the clock

Use `service.skip({owner:'wait-and-sleep-interface', id:String(service.revision+1), untilMs:target, reason})` with reason `wait` or `sleep`. The revision rises with every committed change, so the id is never reused, even after a reload. After `skip` has returned and the receipt is handled, call `acknowledge` with the owner and that number, never from inside a clock listener. The skip is synchronous and atomic. It cannot be cancelled part way.

Handle each receipt status as follows.

| Status | Meaning | Response |
| --- | --- | --- |
| `complete` | The target was reached | Sweep to the target, then finish |
| `interrupted` | Time moved to `reached` and stopped | Classify the cause as below |
| `failed` | Every participant was restored and no time moved | Clear the veil, stay seated, show "Time couldn't pass. Try again." and log the error once |
| `stale` or `refused` | Not expected without a revision | Treat as `failed` |
| It throws | The clock is busy or closed, or the id was used before | Treat as `failed` |

The clock tells its listeners about every commit, live ticks included, and waits for each listener. This item's listener returns at once for the reason `tick` and only marks work to do for any other. A failed receipt is not announced to listeners at all, so use the value that `skip` returns.

Never use `city.waitUntil` or `city.elapse` here. They return false for an interrupted skip although time has moved.

### What can stop a wait

Causes fall into three groups.

**Before the skip**, real people and events in the live world close the open dial or cancel the darkening veil.

- An encounter becomes active within 25 m, or the player is hurt. This closes the dial within one frame.
- Somebody comes up to the player. This is true when a drawn resident in `crowd.selected`, on the same floor within 0.8 m of height, was more than 4 m away at some moment in the last 5 s, is now within 1.8 m, has moved less than 0.3 m/s for 600 ms, faces the player within 30°, and has a line to the player that no wall, closed door or glass blocks. Rows in `crowd.selected` are made anew as people move and carry no speed, so keep a 5 s position history by numeric id and work the speed out from it. Skip rows with a `seat` and anyone in `encounters.active`. "Drawn" means `actor.person.group.visible`. Test the line with `life.visible`, as `city.near` does. A passer-by does not stop, so it does not count. These values are chosen from ordinary talking distance. The notice is "Someone came over.", or the person's name when the player knows them. No installed behaviour walks a resident up to a seated player, so today only the test control shows this. `city.talk()` refuses while the player is seated, so the player stands before talking.
- Another item calls `disturb`, for example when a phone starts to ring. The dial closes and that owner shows its own prompt.

**Inside the skip**, nobody is walking around, because the whole period is worked out in one step. Only arrivals that an owner has planned can stop it. Owners register them through `registerArrivals`. This item joins the clock once, at startup, as a participant with all seven required functions: `snapshot`, `nextBoundary`, `advance`, `reduce`, `validate`, `commit` and `restore`. Its optional `due` is true only during its own skip. It asks each source for its next instant, which must be later than the clock's cursor, and stops there with a `kind:'interrupt'` event. Therefore a visitor stops the player's nap but not an unrelated wait such as a clinic visit. A clock event of kind `interrupt` also counts, because it already stops every skip.

No installed code plans a visit or an incoming call today. This item does not invent any. Until phone-calls, alarm-clocks or a visiting system is installed, waits in ordinary play are stopped only before the skip, and stops inside it are shown with the test source. Say this in the build notes, and never show a person's name without an owner that puts that person there.

**Technical pauses** are interruptions with any other reason. The offscreen city simulation uses them, for example `navigation pending`, `waiting for` a gate, or `live contact`. They must not end a wait. Keep the veil closed, draw one frame so that pending routes can finish, and continue to the same target with a new id. Allow up to 40 continuations or 3,000 ms of real time in all (chosen). If the limit is reached, finish normally at the time reached with "Only got to 12:40." Sweep once, over the whole span, after the last part.

When several causes share one instant, use this order: police or custody, then a person, then an alarm, then a call. Show the first and pass all of them to their owners.

After a stop the hand halts at the time reached and the veil clears as usual. The notice names the cause and time for 4 s, such as "12:40. Priya came over." The player stays seated or lying and can move at once. The dial does not reopen and does not resume by itself. The commitment list is not shown again.

### Everything moves together

There is one clock change per wait. The following shows how each system follows it, and this item must not advance any of them itself.

| System | How it follows |
| --- | --- |
| Shifts, class, clinic, household, picnic, supply | The clock's `city` participant |
| Money, messages, phone network, damage and healing, gossip, landmarks, junction signals, events, offscreen city vehicles | Their own clock participants |
| Sun, weather, transit, phone clock, people nearby | The clock host's publish after the skip, which refreshes them at once |
| Effects of food and drink, intoxication | Their own participants when installed. A short effect simply ends. |
| Strolling walkers, ordinary traffic and running animations | They run on frame time and hold no schedule. They continue, and the people near the player are chosen again under the veil. |

If food-and-drink-effects reports active effects through the note hook, the list adds a plain row such as "The coffee will have worn off." It is information and never a warning. Waiting restores nothing by itself. Any healing is decided by damage-model from elapsed time.

### Sleeping and saving

Sleep mode uses the same dial, veil and sweep with the word "Sleep". Lying down does not move time. Only the confirmed dial does. The clock asks for a save itself during the skip. After a sleep that moved time, the save is good when `receipt.durable` is true, or later when save-state's `snapshot('game-clock')` has status `durable` and its record's `data.revision` is at least the receipt's `revision`. The status alone is not enough, because it can describe an older save. Once the veil is clear, show "Saved." as the ordinary 4 s notice. If a stop has its own notice, show "Saved." after that one ends. If the save is not good within 5 s of the skip, show "This sleep hasn't been saved yet." After a refused write, nothing tries again until the clock next saves or the page is hidden. Never show "Saved." from the request alone. A completed wait on a bench saves in the same way but shows nothing.

## States and edge cases

The states are `idle`, `offered`, `open`, `closing`, `skipping`, `sweeping` and `clearing`.

| From | To | Cause |
| --- | --- | --- |
| idle | offered | The offer conditions hold |
| offered | open | G, the button, or an accepted `open` request |
| open | offered | Escape, the close button, standing, a live disturbance or a lost lease |
| open | closing | The Wait or Sleep button |
| closing | offered | Cancel, refusal or a live disturbance |
| closing | open | The commitment list changed |
| closing | skipping | The veil is opaque and the tests pass |
| skipping | sweeping | A receipt that moved time |
| skipping | clearing | A failed receipt |
| sweeping | clearing | The sweep ends, or any press, damage or encounter |
| clearing | offered or idle | The veil is clear |

- **Opening:** set activity focus for the owner `wait-and-sleep-interface` from opening until input returns, and release it in every exit. The panel's `close` callback also runs when this item dismisses its own panel, so mark that case and do not treat it as a cancel. The blocking menu stops movement but not the world.
- **Losing the seat:** a seat's identity is `life.seat.point`, because sliding along a bench with A or D changes the point and keeps the same `life.seat` object. If the point or the bed's lease changes while the dial is open or closing, close and move no time.
- **Another owner's skip:** if a different owner moves the clock while the dial is open, recompute the targets and list. If it happens while closing, cancel.
- **Two presses:** the Wait button is disabled on its first press. A second press is ignored.
- **Damage or an encounter during the sweep:** the veil clears in 150 ms and input returns at once. The time already passed stands.
- **Hidden tab or pause:** while closing, losing visibility cancels. During the sweep it jumps to the end, so that returning never shows a stuck veil. Listen for `visibilitychange` directly, because a hidden page gets no updates.
- **Startup and restart:** an error in this item's setup stops every feature and the map, so setup does no work that can fail on bad data. An error in its `update` releases only this item and those that require it. One feature cannot be restarted alone. On a QA page `walk.things.restart()` restarts them all. Teardown removes the offer, dial, veil, participant and listeners, and returns input. A restart begins at `idle`. A generation number is checked in every timer and callback, so a late one from the earlier start does nothing.
- **Reload:** nothing about an open dial is saved. A reload before the skip loses only the choice. After the skip, game-clock's own journal restores the committed time.
- **A source that throws or returns nonsense:** drop that commitment or arrival source for this opening and log it once. If a commitment source fails, show "Some plans can't be checked." An arrival at or before now, or beyond the target, is ignored.
- **Manual time:** if the player has fixed the time in the weather panel, a wait starts from that time. The clock host then returns to a running clock, but today it leaves the old fixed minute in `weather.choice`, so the weather panel would still show a fixed time and the household would still treat time as fixed. Milestone 1 clears it in the `live` listener of `src/things/game-clock/live.ts` with `w.set({...w.choice,minute:undefined},false)`.
- **Weather and season:** rain, snow and cold do not refuse a wait. Temperature-and-comfort decides any effect. The dial's night half uses the real sunrise and sunset for the date from the sun ephemeris.
- **A venue that closes:** the seat stays valid and the wait completes. The building's own rules decide what follows, and may register a staff arrival to stop the wait at closing.
- **Reduced motion:** the hand does not sweep. The old time crossfades to the new one in 300 ms, and the veil timing is unchanged.

## Interfaces

### What this item provides

Put the module in `src/things/wait-and-sleep-interface/`: `thing.ts` for wiring, `index.ts` for the pure state, targets, outcomes and dial angles, and `dial.ts` for the drawing. Provide the service `wait-and-sleep-interface` with these functions.

- `open({mode:'wait'|'sleep', place, lease, onEnd})` returns `{opened, reason?}`. `lease()` returns a stable identity while the body stays in place and null when it leaves. `onEnd({reached, target, status, cause})` runs once.
- `close(reason)` closes an open or closing dial without moving time.
- `registerCommitments(owner, fn)` where `fn(from, through)` returns rows `{id, title, open, onTime, tooLate, extra?}` in epoch milliseconds, or null for not known.
- `registerNotes(owner, fn)` where `fn(from, target)` returns plain information rows.
- `registerArrivals(owner, {next, accept})`. `next(after, through, read)` must be pure and returns the earliest `{id, instant, kind:'law'|'person'|'alarm'|'call', text}` in the half-open span after `after` up to and including `through`, or null. `accept(id, instant)` runs once after the skip commits.
- `disturb({owner, id, kind, text})` for something happening now in the live world.
- `pass({owner, until, reason, onEnd})` runs the same veil, skip, stops and sweep without a dial, for an owner that has already offered the choice. It also accepts custody, only when the custody record names that owner. The installed record has no owner, so milestone 4 adds an optional `owner` to `Receipt` in `src/custody.ts`. A record without one refuses every `pass`.
- `subscribe(fn)` publishes `opened`, `target`, `confirmed`, `cancelled`, `committed`, `stopped` and `ended`. The `committed` message carries the receipt and is sent after the clock has published.
- `read()` returns the state, target, rows and last receipt.

Every registration takes the owner's abort signal as its last argument, returns a remover and is dropped with that signal. An unknown `mode` or `kind`, a second registration of the same type by one owner, or a missing function throws an error that names the owner. `open` and `disturb` return a refusal with a reason when the state does not allow them. Nothing is ignored in silence. `subscribe` calls each listener after the skip has returned, never inside it.

### What it uses

| Dependency | Use |
| --- | --- |
| ui-framework | `register`, `present`, `dismiss`, `tokens`, the `menu` kind with blocking capture, a `hud` with `controls` capture, the `preview` mount and the `range` item |
| game-clock | `now`, `at`, `nextOccurrence`, `skip`, `participate`, `subscribe`, `acknowledge`, `revision` |
| player-activity-state | `register('wait-and-sleep-interface',{openMenu:0,menuChoice:0,closeMenu:0})`, focus and `can` |
| save-state | `snapshot('game-clock')` and `watch` |
| localized-text-system | All labels, times and durations |
| food-and-drink-effects | No spec exists. It needs only `registerNotes` for active effects, and its own `participate`. Without it, no note is shown. |

List only installed modules in `requires`: feature-modules, ui-framework, game-clock, player-activity-state, save-state and localized-text-system. The host throws when a feature asks for a service it does not list, and listing one that is not installed stops the whole game. So this item never looks for a later one. Later items list this one and register with it. Installed city objects, such as damage times and residents, come from `ctx.city`.

The framework has no full-screen veil, so this item owns one element. It covers the game canvas and framework menus, which have `z-index` 6, and lies below the captions, which have 7. Notices wait until the veil has cleared. It captures pointer and keyboard while it is closing, skipping or sweeping.

### Existing code

Keep every current caller of the clock: `connections.ts` for shifts and supply, `learning.ts`, `recovery.ts` and `repairs.ts`. They offer their own short waits tied to one activity, and they are not replaced. Nothing is deleted. The shared changes are these.

- `src/main.ts`: the QA getter `walk.waitQA`, written like the present `walk.clockQA`.
- `src/things/game-clock/live.ts`: the one line for manual time described above, with a case in `tests/game-clock.test.mjs`.
- `tools/things/capture-harness/schema.mjs` and `schema.test.mjs`: `KeyG`, `Home` and `End` join the keys a take may press, because they are refused today.
- `src/things/localized-text-system/messages.ts` and `tools/things/localized-text-system/fr-CA-pending.json`: the new text and its French.

Put the item's own tests in a new `tests/wait-and-sleep-interface.test.mjs`. Keep these passing: `game-clock`, `ui-framework`, `player-activity-state`, `localized-text-system`, `shifts`, `learning`, `recovery`, `household` and `picnic`, each named `tests/<name>.test.mjs`.

### Who decides

- This item decides whether a wait may start and what the player is shown. Game-clock decides the time reached.
- Each commitment's owner decides what a miss costs. The dial only repeats its rule. If the two ever disagree, the owner is right and the row is a defect.
- E belongs to interaction-arbitration and life.ts. This item never consumes it.

### Hooks for items that depend on this one or meet it

- **lie-down-and-sleep** calls `open` in sleep mode with its bed or grass lease and uses `onEnd` to choose the waking movement. It owns lying, public sleep, robbery and being moved along, and registers those as arrivals. Until it exists, furniture-interactions may call `open` from a committed lying pose. No installed bed lets the player lie down today, so sleep mode is shown with the test bed.
- **alarm-clocks** registers with this item and supplies `nextAudible(person, from, through)` for the starting target and a commitment-style row. Its spec stops the skip through its own clock participant and does not say what reason it gives. This item needs that reason to be `alarm` followed by a colon and an id, and then treats it as an alarm. Without the prefix it would look like a technical pause and the player would sleep through it, so agree this when either item is built. It must not register an arrival for the same ring as well. That item's own "Sleep until" offer goes once this dial is installed. Snoozing offers its own press and uses `pass`.
- **phone-calls** registers a planned incoming call as an arrival of kind `call` and calls `disturb` for a live ring. It owns the ringing and the answer.
- **jail-sentences-and-escape**, which has no spec yet, and **grand-valley-institution** use `pass` with their custody ownership, in parts of any length, and register cell visits, transfers and escape chances as arrivals. Until this item exists, grand-valley-institution offers one "Wait until" choice through `city.waitUntil`. The installed clock host refuses that in custody, so `pass` calls `service.skip` itself and runs every other refusal test. The 24-hour limit belongs to the dial and not to `pass`. The sweep stays at its 2,400 ms cap.
- **work-shifts-and-pay, uw-course-timetable** and dating or social items register commitments. The installed events calendar keeps no attendance for the player, so events add no rows today. When the timetable is ready, its rows replace the `learning` row for the same class and time.
- **save-and-load-menu** makes one automatic save after a sleep. Its spec already treats a finished clock skip with the reason `sleep` as that request. When both items are installed it should list this one and use `ended` with mode `sleep` instead, because one sleep can take several skips. This item does not call it.
- **building-access-hours** and **business-open-close-states** may register closing time as a note or a staff arrival.

### Test controls

`walk.waitQA` does not exist yet. Milestone 1 adds it with `at`, `release`, `bench`, `fault`, `encounter`, `trace`, `timing` and `restart`. Milestone 2 adds `seed`, `unseed`, `source` and `digest`, milestone 3 `arrival`, `technical`, `disturb` and `person`, and milestone 4 `bed` and `custody`. It exists only on a local QA page and also registers itself with the harness as `registerCapture('wait-and-sleep-interface', …)`, so that a case can prepare it and record its trace. Nothing it sets survives a reload except what the skip itself saved, so each check sets it up again after one.

- `at(minute)` moves the clock forward on the current day through a skip by the owner `wait-qa`, and holds live ticking with `clockQA.gate('wait-qa',true)`. It must be a skip, because the weather panel's test time and `clockQA.pin` change only the time shown and not `service.now()`. `release()` lifts the hold.
- `bench()` seats the player at the middle place of the shared bench through the ordinary seat action.
- `seed({shift, class, clinic, second})` clears the player's other commitments and writes the named records: `clockQA.seedOwners({shift:true})` for the shift, `enrol(now)` from `src/learning.ts` for the class, and `health.slot` for the clinic. It writes them directly, because the game's own pages refuse to enrol a player who has a shift booked. The clinic slot is given in minutes of the day and stored as day × 1440 + minutes. `second` sets `employment.misses` to 1. `unseed(name)` removes one record.
- `custody({owner})` starts an installed custody record with that owner. It lasts 20 s of play, as the installed one does.
- `restart()` calls `walk.things.restart()` after `walk.things.stop()`.
- `arrival({kind, instant, text})`, `technical({instant, reason, times})`, which interrupts at that instant and then once in each following millisecond until it has done so `times` times, `disturb(...)` and `fault('skip')` force each cause. `fault('save')` makes browser storage refuse the game clock's record until `release()`, because save-state has no such control. `source(rows)` registers one test commitment source, or one that returns null.
- `bed({x, y, z})` supplies a lying lease without changing the drawn body.
- `person({from, to, speed, stop, face, solid})` moves one drawn resident along a straight clear line for the live approach test, by writing `crowd.guidance` for a numeric city id as guided residents do now. `solid` puts one temporary solid panel between that person and the seat. `release()` deletes both.
- `encounter({distance, mode})` puts one drawn resident on the same floor in `crowd.encounters.active` at that distance in metres, with `mode` `fight` unless another is given, and removes it on `release()`.
- `digest()` returns the committed employment, learning, health, supply, picnic, household and money records, without ids, revisions or transaction names.
- `trace()` returns events with real and game times, and `timing()` returns C in ms for the last skip.

## Coverage

The offer appears at every seat in the game that uses the shared sit point, indoors and outdoors, with the exclusions above. A text search of `src/` on 24 December 2026 found 188 textual uses of `.seat(` in 139 files. Many are inside loops and some may be definitions or other helpers, so this is not the number of seats. Nothing is placed by this item and no seat needs its own entry. New seats from other items are covered as soon as they set `life.seat`.

The build adds `tools/things/wait-and-sleep-interface/coverage.mjs`, which loads each place in the running game, reads its registered action points, and reports the number of seats that offer the dial, the number excluded as `slide`, `aisle` or piano stool, and any others with their file and position. The last group must be empty. The report is evidence for the last check and is not a fixed number here, because other items add seats.

There is one dial design with two modes. Wait mode is used at every seat. Sleep mode is used wherever a lying owner opens it: beds, couches, park grass and beach towels, all owned by lie-down-and-sleep.

## Art direction

The dial is this game's own design, drawn as one SVG in the panel's `preview` area. Use the framework's tokens: Inter, panel `#172222f5`, ink `#192123` and gold `#ffcf36`.

- **Size:** 264 px across on a panel of 390 px, leaving 63 px each side. On a phone screen 360 px wide the framework leaves 20 px on the left and 16 px on the right, so the panel is 324 px. With 16 px of padding each side the space is 324 − 32 = 292 px and the dial still fits. When the panel's height is under 560 px, use 208 px.
- **Ring:** 20 px wide inside a 44 px touch band. Its day part is `#8fa9ad` and its night part `#2b3b40`, with a 6° blend at the real sunrise and sunset. The colours are chosen for a quiet, matt look.
- **Marks:** 24 hour ticks, 6 px long, and 12 px at 00, 06, 12 and 18, with those four hours written inside the ring at 14 px. The angle from the top, clockwise, is `(minutes after midnight − 720) / 4` degrees. Noon is 0°, 18:00 is 90°, 06:00 is −90° and midnight is ±180°.
- **Arc and hand:** a gold arc 8 px wide from now to the target, a plain white line for now, and a round gold handle of 24 px with a 2 px dark edge.
- **Commitments:** a small notch outside the ring at each opening time, with a cross for a miss. At most five are drawn, matching the visible rows.
- **Centre:** the target time at 32 px and the elapsed time at 14 px. White text on the panel must reach a contrast of 4.5 to 1.
- **Panel order:** title, dial, range, Wait button, the two hour buttons, then the list.

The veil is `#0b1011` at full opacity. During the sweep it carries the same dial at the same size in the centre of the screen, without the list or buttons. The dial has no clock numerals in the style of another game, no logo and no decorative icons.

Nothing is drawn in the 3D scene, so the item adds 0 triangles, 0 draw calls and 0 MB of compressed texture memory, and has no distant version. The SVG is limited to 80 elements. The approved item to place beside it for comparison is the installed ui-framework panel fixture, whose spacing, type and buttons it must match.

## Milestones

```json
[
  {"title":"Wait on a bench with the dial","goal":"Seated players can open the dial with G, choose a quarter hour by pointer, touch or keyboard, and wait through the veil, one clock skip and the sweep. Refusal, cancelling and failure work, and the test controls for time and faults exist."},
  {"title":"See what would be missed","goal":"The dial lists accepted shifts, classes, clinic visits and promises from their typed records with the correct outcome for every target, shortcuts before each one, and a recheck before the clock moves."},
  {"title":"Be interrupted honestly","goal":"Live approaches and disturbances close the dial, planned arrivals stop the skip at their exact instant with a named cause, and technical pauses continue without the player noticing."},
  {"title":"Sleep, save and serve other owners","goal":"Sleep mode opens from a lying lease with its own starting time, reports a save only when it is durable, and the pass, arrival and commitment hooks work for beds, alarms, calls and custody."},
  {"title":"Every seat, screen and system","goal":"Every shared seat in the map offers the dial or is a listed exclusion, small screens, French and reduced motion are complete, and one long wait leaves the same world as several short ones."}
]
```

## Acceptance checks

**Shared setup.** Use a fresh local QA page with empty storage. In a capture case set `when` to `2026-12-17T10:00:00-05:00`, a Thursday, because the harness accepts whole minutes only. Set `sky` to `Clear`, `seed` to 1, `viewport` to [1280, 800] and `pose` to [17.02, 67.64, 1.7309, 0]. "East" and "south" are metres. By hand, use `walk.go(17.02, 67.64, 1.7309, 0)`. The player stands 1.16 m in front of the yellow bench centred at 15.871 east, 67.829 south. The heading 1.7309 faces west towards it. Press E and wait for `life.seat`. The sitter then faces 1.7309 + π − 2π = −1.4107 rad. Run `walk.waitQA.at(720)` for 12:00 unless a check gives another time, and wait for the offer. These positions were worked out from `src/arts-furniture.ts`, `src/arts-quad.ts` and `src/porter-plan.ts` and have not been seen running. If the bench offers another of its three seats, the check still holds.

The wide camera stands on the Pride path at 17.96 east, 63.03 south, 2.2 m above local ground, with yaw 2.9 rad, looking down by 0.195 rad and with a 56° field of view. The seat is 5.1 m away and the furniture in the source leaves the line to it clear. It is a `fixed` camera and does not follow the player. Fixed cameras save only the 3D picture, so the panel, the veil and notices never appear in it. Record the `player` camera in the same case for those, and judge the world from the wide one. Read times from `waitQA.trace()`. The harness controls `performance.now()`, so these are the times of the design and not of the computer. Measure C and frame cost only on a live page. Allow one 60 Hz frame, 17 ms, on each side of every real time.

1. **Milestone 1, normal view.** After the shared setup, press G from the player camera. The panel opens on 13:00, target 3 of 0 to 95, with "1 h" and an arc of (780 − 720) / 4 = 15°. Press Right six times. The target is 14:30, 90 minutes later, and the arc is (870 − 720) / 4 = 37.5°. The quad stays visible and moving beside the panel. Press Home and End. The targets are 12:15 today and 12:00 on Friday.
2. **Milestone 1, wide view.** Recording both cameras, open the dial, choose 14:30, press Tab and then Enter. The veil is opaque at 250 ms and exactly one receipt is recorded, with `reached` at 14:30:00. The sweep lasts 600 + 75 × 2.5 = 788 ms, then 120 ms of hold and 400 ms of clearing. The player is on the same seat afterwards. In the wide pictures the sun, sky and people may change abruptly only at times when the trace says the veil was opaque.
3. **Milestone 1, edge case.** Choose 13:00 and confirm, then press Escape 100 ms later. The veil clears in 150 ms, the clock still reads 12:00:00 and there is no receipt. Repeat with `fault('skip')`. The receipt is `failed`, the clock still reads 12:00:00, the notice appears once and the player can stand. Repeat without a fault and press W during the sweep. The sweep ends on that frame, and input returns 120 + 200 = 320 ms later.
4. **Milestone 1, refusals and targets.** Run the pure tests in Node. At 12:11 there are 95 targets, the first 19 minutes ahead and the last 1,429. From 00:30 on 1 November 2026 there are 96 targets with 01:30 twice, labelled EDT and EST, and the last reads 23:30. From 00:30 on 14 March 2027 the target after 01:45 is 03:00, and the count is (1380 − 15) / 15 + 1 = 92, because the clock reading may advance only 24 hours. In the game, run `encounter({distance:10})` and press G. No dial opens and the notice gives the reason. After `release()`, run `encounter({distance:10, mode:'down'})` and press G. The dial opens. Then fix the time at 15:00 in the weather panel on an ordinary page, wait one hour, and open that panel again. It shows live time.
5. **Milestone 2, normal view.** Run `seed({shift:true})` at 12:00 and open the dial. At 13:45 the shift row says 15 minutes to spare. At 14:00 it says just in time. At 14:15 and 14:30 it says it would be missed, because 14:15 is the first instant too late. Press the shortcut. The target becomes 13:45. Choose 14:30 and confirm. `employment.misses` goes from 0 to 1.
6. **Milestone 2, wide view and whole panel.** Run `seed({shift:true, class:true, clinic:900})`, where 900 is a 15:00 slot without a ticket. From the player camera, open the dial and choose 11:30 on Friday, which is 1,410 minutes ahead and target (1410 − 15) / 15 = 93. The rows are three misses in time order: shift, clinic, class. The class was due on Friday at 10:00 and is too late from 11:20. At 10:30 on Friday, target 89, the class row says late. At 09:45, target 86, it says 15 minutes to spare. The list, dial and Wait button do not overlap. In the pure tests, the same slot is open from 14:40, still on time at 15:05 and missed from 15:06 without a ticket. With a ticket it is open from 15:05, still on time at 15:10 and missed from 15:11. Confirm the wait to 11:30. In the wide picture the quad has Friday morning light and the player is still on the bench.
7. **Milestone 2, edge case.** Run `seed({shift:true, second:true})`. At 14:15 the row adds that the job would be lost. Then choose 14:30, confirm, and 100 ms later run `unseed('shift')`. No time moves, and the dial reopens at 14:30 with "Something changed." With no commitments seeded, the list says "Nothing planned." With `source(null)`, a test commitment source that returns null, it says that some plans can't be checked and does not say "Nothing planned."
8. **Milestone 3, normal view.** Register `arrival({kind:'person', instant: 12:40:00, text:'Priya came over.'})` and wait until 14:00. The receipt is `interrupted` with `reached` at 12:40:00. The hand stops at (760 − 720) / 4 = 10°. The sweep lasts 600 + 75 × 40 / 60 = 650 ms. The notice gives 12:40 and the text for 4 s, `accept` runs once, and the dial does not reopen.
9. **Milestone 3, wide view.** With the dial open and the wide camera recording, run `person` along the clear path from 18.466 east, 73.487 south to 17.509 east, 67.564 south at 1.3 m/s. That is 6.0 m and takes 4.6 s. The person starts about 6.2 m from the middle seat, stops about 1.5 m in front of it and turns to heading 1.7309, facing the player. Do not bring the person straight towards the bench from the east, because a table and two benches stand there. The dial closes 600 to 700 ms after the person has stopped and turned, and no time has moved. Repeat with the person walking on without stopping to 16.553 east, 61.641 south. The dial stays open. Repeat the first walk with `solid`, which stands between them at eye height. The dial stays open. Read the dial from the player camera and the walk from the wide one.
10. **Milestone 3, edge case.** Register a call and a police arrival, both at 12:40:00. The shown cause is the police, and both owners receive `accept` once. Next, use `technical({instant:12:30:00, reason:'navigation pending', times:3})` with a target of 13:00. There are 3 + 1 = 4 receipts, one sweep of 675 ms and an ending at 13:00:00 with no notice. With `times:100` the wait ends within 3,000 ms of real time or 40 continuations, and the notice gives the time reached.
11. **Milestone 4, normal view.** Run `at(1380)` for 23:00, then `bed` at the seat's position, and open in sleep mode. The target is 07:00 on Friday, 8 hours ahead, with an arc of 120° that crosses midnight at the bottom. Confirm. The sweep lasts 600 + 75 × 8 = 1,200 ms. "Saved." appears only after the veil has cleared and the trace shows the clock's record durable at the receipt's revision or later. Repeat with `fault('save')`. 5 s after the skip the notice says that the sleep hasn't been saved yet, and "Saved." never appears.
12. **Milestone 4, wide view.** Repeat the sleep, recording both cameras, with an `arrival` of kind `alarm` at 06:30 on Friday. The wait ends at 06:30:00, `onEnd` runs once with the alarm as its cause, and the scene is at its 06:30 light when the veil clears. The player's body does not change place during the check.
13. **Milestone 4, edge case.** With `custody({owner:'wait-qa'})` started while the player is seated, G is refused, and `pass` from that owner for 72 hours completes with a sweep of 2,400 ms, the cap. `pass` from a different owner is refused and no time moves. Drop the bed's lease 100 ms after confirming a sleep. No time moves. Run `restart()` during the sweep, which restarts every feature, and wait for `walk.things.ready`. The veil is gone, input works, the clock keeps the time reached, and no late callback changes the state.
14. **Milestone 5, normal view.** Run the coverage tool. Every shared seat offers the dial or is reported as `slide`, `aisle` or piano stool, and the unexplained list is empty. Visit three reported seats, one outdoor, one in a classroom and one in a restaurant, set the clock to a quarter hour with `at`, and wait 15 minutes at each from the player camera. Each ends on the same seat after a sweep of 619 ms.
15. **Milestone 5, wide view and every screen.** In the wide camera the quad keeps moving while the dial is open. From the player camera, at 360 × 740 and 1280 × 800, in English and French, open the dial with six commitments given by `source(rows)`. In each case one still shows the whole screen. Five rows and "1 more" are shown, no text is cut off, every target is at least 44 px, and the drag works by touch. With reduced motion on, the hand does not sweep and the change takes 300 ms.
16. **Milestone 5, edge case.** On two fresh pages with the same seed and the same seeded shift, class and clinic slot, go to 12:00. On one, wait once until 20:00. On the other, wait eight times for one hour. `digest()` is identical, both clocks read 20:00:00, and the sun angle, weather values and transit service time are equal after one held frame.
17. **Milestone 5, performance.** None of these limits has been measured; all are chosen. Use a live page on Ralph and not a harness take, because the harness replaces `performance.now()`. First record C for a 24-hour `service.skip` without the dial, and the frame cost with the dial closed. Then, at the bench and 1280 × 800, drag the handle round the ring for 10 s. The item's script and layout work is at most 2 ms in the 95th percentile frame, and the draw call and triangle counts equal those with the dial closed and the camera fixed. Then wait 24 hours. C is at most 500 ms, and the veil stays opaque for all of it. If C is larger, report which participant takes the time.

## Out of scope

- Lying down, getting up, sleeping in public, and being robbed or moved along belong to lie-down-and-sleep. Bed models belong to beds-and-bedroom-furniture.
- Setting, ringing and snoozing alarms belong to alarm-clocks.
- Placing, ringing and answering calls belong to phone-calls. Visits and people walking up belong to the social items that plan them.
- The cost of a missed shift or class, and any pay, belong to the owner of that commitment.
- Food, drink, alcohol and drug effects belong to food-and-drink-effects and intoxication-states. There are no needs meters.
- Jail routines and escapes belong to jail-sentences-and-escape and grand-valley-institution.
- Save slots and automatic saves belong to save-and-load-menu. Sounds belong to interface-sound-set.
- Fast travel, bus journeys and the weather panel's time control keep their present owners.
