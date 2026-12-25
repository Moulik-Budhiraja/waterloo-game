# Alarm clocks and being woken up

## Summary

A bedside clock or a phone can be set to ring at a chosen minute. The sound follows the game's ordinary hearing rules, so it wakes the sleeping player, a partner in the same bed and, if nobody stops it, someone behind the next door. It can be snoozed for nine minutes or turned off by hand. Residents aged 13 or over set their own alarms from tomorrow's plan. If the player moves or switches off a roommate's alarm, the roommate sleeps on and arrives late at the real class or shift, and the owner of that duty decides the cost. The roommate then notices the wrong setting and works out who did it from what they saw, heard or were told, rightly, wrongly or not at all.

## References

All pages were read on 23 December 2026. No video was watched, so no timing below was counted from footage. Timings marked "chosen" still need judging in the running game.

- [How to set and change alarms on your iPhone](https://support.apple.com/en-us/118444), Apple Support, 30 November 2026. Silent mode and Do Not Disturb do not affect an alarm, and it also plays through the phone's speaker when headphones are connected. Take both rules.
- [iOS 26 snooze duration](https://www.macrumors.com/how-to/ios-customize-iphone-alarm-snooze-duration-finally/), MacRumors, read through its search summary. Snooze can be 1 to 15 minutes, and was fixed at 9 before. Take 9 minutes.
- [Set, cancel or snooze alarms on Android](https://support.google.com/clock/answer/2840926?hl=en), Google Clock Help, undated. Take the two plain choices, Snooze and Stop.
- [Sony ICF-C1 manual](https://www.manuals.ca/sony/icf-c1/manual), undated. The clock is about 101 × 102 × 101 mm with a CR2032 backup cell. The [manual listing](https://manualzz.com/doc/4560101/sony-icf-c1-clock-radio-user-manual), read only through search summaries, reports a 9 minute snooze on a large top bar, a stop after about 60 minutes, no display or alarm without power, and an alarm that still sounds if power returns within 60 minutes. Take the size and behaviour, never the shape, name or markings.
- [YouGov on phone and clock alarms](https://yougov.com/en-gb/daily-results/20230811-35d5e-3), 11 August 2023, 2,969 adults in Great Britain. A phone alarm is used by 61% and an alarm clock by 14%, so the clock share is 14 / (61 + 14) = 18.7%. Take the balance of devices. I found no Waterloo figure.
- [Snoozing study release](https://www.eurekalert.org/news-releases/1084308), 19 May 2025, for the paper [Snooze alarm use in a global population of smartphone users](https://www.nature.com/articles/s41598-025-99563-y). The paper's search summary gives snoozing on 55.6% of 3 million nights and an average of 2.4 presses. Take both. Sleep app users may snooze more than most.
- [Waking adults who are hard of hearing](https://pubmed.ncbi.nlm.nih.gov/19125029/), 2009, read through search summaries. At 75 dBA a 520 Hz square wave woke 92% and a high-pitched alarm 56%. Take the lower pitch, and the idea that a nearby alarm nearly always wakes people.
- [Sunrise alarm clock mod for The Sims 4](https://simscommunity.info/2023/02/28/sims-4-alarm-clock-mod/), 28 February 2023. Take alarms set from the work schedule. Reject its silent partner, because here everyone in earshot hears it.
- [Skipping time in Red Dead Redemption 2](https://www.thegamer.com/red-dead-redemption-2-how-to-skip-time/), 28 April 2024. A bed offers four times of day and shows the hours that will pass. The alarm adds an exact minute.

Project sources read were [phone shell](phone-shell.md), [daily routine planner](daily-routine-planner.md), [furniture interactions](furniture-interactions.md), [perception](perception.md), [container contents](container-contents.md) and [personality traits](personality-traits.md), and the installed code of the owners listed under Interfaces. Of these specs only perception is installed, so every use of the others waits for their build. Wait-and-sleep-interface, lie-down-and-sleep and beds-and-bedroom-furniture have only wishlist entries.

## Player experience

I sit on my bed beside the small clock on the nightstand. Its orange digits read 23:04. I press E on its front and the view leans in. I step to 06:30, press Set and hear one short beep. A small dot lights beside the digits. I lie down and choose to sleep until nine. The night stops at 06:30. I hear the beeping, then the ceiling fades in. If I press the bar on top, the room goes quiet and it beeps again at 06:39. If I press the switch on the front, it stays quiet.

In a shared house I hear a muffled beeping through a door. My roommate's hand comes down and it stops. Nine minutes later it starts again. When they let it run, someone in the next room gets up.

One evening, while Kai is in the kitchen, I move his alarm two hours later. No message praises me. In the morning his door stays shut at his usual time. Two hours later he hurries out, half ready and late for his shift. He saw the wrong time on his clock, and that night he brings it up. If he saw me at the clock he says so. If he only saw me in his room, he asks. If he knows nothing, he thinks he set it wrong.

A good version gets louder as I walk towards the clock, is dull through a door, and stops when a finger touches the bar. A bad version plays the same everywhere, wakes the whole house through walls, stops before the hand arrives, or has the roommate accuse me when nothing pointed to me.

The player never needs an alarm or sleep, and an alarm never makes the player stand up.

## Behaviour and numbers

All times are in game time from the shared game clock, except hand, fade and sound timings, which are in active real milliseconds and stop while the game is paused.

### Devices

There are four kinds of device. The hearing range R is the perception service's sound range in metres.

| Device | Power | Snooze | Range R at 0, 30 and 60 s of ringing | Stops by itself after |
| --- | --- | --- | --- | --- |
| Cube clock | Mains with a backup cell | 9 minutes | 40, 44, 48 m | 60 minutes |
| Wide clock | Mains with a backup cell | 9 minutes | 40, 44, 48 m | 60 minutes |
| Bell clock | One AA cell | None | 48, 48, 48 m | 10 minutes |
| Phone | Phone battery | 9 minutes | 36, 38, 40 m | 10 minutes |

The 9 and 60 minute values come from the references. The ranges are chosen so that "Who wakes" gives a sensible house. The 10 minute limits are chosen.

A bedside clock holds one alarm. It has an hour, a minute, an on or off state and a repeat choice of once, weekdays or every day. A phone holds up to 20 alarms (chosen), each with the same fields, which can repeat on any set of weekdays. A new alarm starts at 07:00, off, once, because the planner centres its ordinary waking time on 07:00.

Digital clocks and phones set to one minute. The bell clock's hand sets to five minutes, chosen because a small dial cannot be read more finely. Clocks keep correct local time, which cannot be set wrong.

An alarm set for the current minute, or one already passed today, means tomorrow. A "once" alarm turns itself off when it is turned off by hand or when it stops by itself. A repeating alarm waits for its next valid day.

### Setting a bedside clock

1. Point at the front of the clock and press E. The clock must be within the 1.77 m reach and 0.79 m vertical allowance used by furniture-interactions. The offer reads "Set alarm" and has priority 160, the operated-point value of that spec.
2. At press, 0 ms, the actor begins the approach time A. A is 0 ms when seated or lying within reach, otherwise max(300 ms, ceil(1000 × metres / 1.28)), as in furniture-interactions.
3. At A the page opens over 240 ms, the panel entry time in phone-shell. The view leans in with the camera's existing `cam.detail.look`, which takes about 339 ms, stays at least 0.82 m away and gives up if a solid blocks it. The page works without it, and shows the clock's digits, Hour minus, Hour plus, Minute minus, Minute plus, On or Off, Repeat, and Set. Each button is at least 44 px on its shorter side, from phone-shell.
4. A press changes the value at once on key down. Holding a button repeats after 500 ms at 10 steps each second. After 2,000 ms of holding, minutes move in steps of 5. Hours wrap from 23 to 00 and minutes from 59 to 00, and a minute never changes the hour. These values are chosen so that the longest minute change of 30 takes about 2.6 s, including 300 ms to release.
5. On a keyboard, four digits enter the time directly. A value above 23:59 is refused, the old value stays and the display blinks twice in 400 ms (chosen).
6. Set commits the change when the finger touches the clock, 150 ms after its press. One confirming beep of 80 ms plays. The hand returns by 300 ms.
7. Escape, E, moving, being hit or losing focus before the touch closes the page and discards the change. After the touch the change stands.

A press on another input during steps 2 to 6 is not stored, and a repeated Set does nothing until the hand has returned. Taking input focus cancels interaction-arbitration's active press, so the page times Set itself.

Each button click has R = 3 m and the confirming beep has R = 6 m. A sleeper adds 32 m to the cost of hearing, so neither wakes anyone. An awake person 2 m away with a clear path hears both.

### Setting a phone

The phone has an Alarms app in the shell's list of added apps. It uses no data and works with no signal. The owner sets, edits, removes and switches alarms in the unlocked phone. Another person's phone opens on its Lock page, so its alarms can be changed only when that owner has left it unlocked or granted access. The alarm and its sound go wherever the phone goes.

Silent mode and Do Not Disturb, which do not exist yet, do not silence an alarm. Headphones add the sound for the wearer, and the phone still sounds aloud. A phone with no charge does not ring. The player's charge already exists as `phone.status().charge` in phone-network-and-numbers. A phone held by the police during custody does not ring. Today's phone is a text page made by `connections.phone()`, with no Lock page or added apps, so this section needs phone-shell.

### Ringing

At the alarm's exact minute, at second 0, the device starts ringing. Three original sounds are synthesized in the game.

- The cube and wide clocks repeat a 1,000 ms cycle of four beeps. Beeps begin at 0, 150, 300 and 450 ms and last 80 ms each. The tone is a 520 Hz square wave, from the waking study, without harmonics above 4 kHz. The rhythm is chosen.
- The bell clock strikes 14 times each second with two small-bell partials at 1,870 Hz and 2,930 Hz, chosen to sound like thin steel.
- The phone repeats a 2,000 ms pattern of six soft notes at 660, 880, 660, 990, 880 and 660 Hz, each 160 ms long and starting every 250 ms. The melody is original.

A clock or phone grows louder at 30 s and 60 s, with gains of 0.70, 0.85 and 1.00 of full level (chosen). A bell starts at 1.00. A ring after a snooze starts again at the first step.

Every 30 s from 0 s, test the ring with the pure `perception.probe`. Call `perception.emit` only when the test finds somebody who has not yet heard this ring, because every heard `emit` writes a permanent memory for each listener. A person who comes home during a long ring therefore notices it within 30 s. During a time skip use `probe` alone, and emit once after the skip commits.

The event has sound kind `alarm-clock`, the current position and an explicit `R`. Perception does not know this kind, so without `R` it returns `invalid`. Its `time` is the frame's elapsed seconds, never the clock's epoch milliseconds, which would make every later event in the game invalid. Serials are consecutive for the owner `alarm-clocks`.

The audible sound is a loop registered with audio-system and started at an offset from the ring's start, so that it survives travel and reload. Its loudness uses audio-system's own `r` and `R`, separate from the hearing cost, which must be tuned by ear.

The caption is "[Alarm clock beeping]", "[Bell clock ringing]" or "[Phone alarm]", with French text beside each. Use new text keys in category `other`. The existing `alarm` category means danger and stays reserved for fire and similar alarms.

### Who wakes

At each 30 s test a person hears the alarm when the cost is no more than R. Cost is the straight distance in metres plus 8 for a closed door, 4 for a closed pane, 16 for a wall, 24 for a floor, 32 for being asleep, and the service's weather and background terms. Furniture on the line also adds 16, so the sound point sits above the nightstand's top with a clear line to the pillow. Give each sleeper an explicit `eye`, because the default lying head is only 0.25 m above the feet. Being heard while asleep is the whole test for waking. This item then asks the sleep owner to end the sleep.

| Sleeper | Cost | First woken by a cube clock | First woken by a phone |
| --- | --- | --- | --- |
| Owner, 0.6 m | 0.6 + 32 = 32.6 | At 0 s, 32.6 ≤ 40 | At 0 s, 32.6 ≤ 36 |
| Partner, 1.2 m | 1.2 + 32 = 33.2 | At 0 s, 33.2 ≤ 40 | At 0 s, 33.2 ≤ 36 |
| Next room through a closed door, 4 m | 4 + 8 + 32 = 44 | At 30 s, 44 ≤ 44 | Never, 44 > 40 |
| Hall room through a closed door, 7.9 m | 7.9 + 8 + 32 = 47.9 | At 60 s, 47.9 ≤ 48 | Never |
| Other side of a wall, 1.5 m | 1.5 + 16 + 32 = 49.5 | Never, 49.5 > 48 | Never |

After a sleeping resident first hears a ring they take 3 + floor(13 × u) seconds to wake, which is 3 to 15 s (chosen). If the sound stops within that time they stay asleep, so somebody can creep in and silence a clock. A person who is unconscious, sedated or dead does not wake.

The player wakes at the first test they hear, without a delay.

A resident woken by someone else's alarm goes back to sleep five minutes after the last ring if their own waking time is more than 30 minutes away (both chosen). Otherwise they get up. A break in sleep shorter than 10 minutes does not cancel the planner's sleep block. If a housemate is woken by the same device for the second time in seven days, publish a `disturbed` event for social-roommates, which owns arguments about noise.

### Waking the player

A sleeping player is in a time skip owned by game-clock. The game has no sleep today, only waits offered by a few activities. This item joins the skip with `participate`, reports the next audible ring instant and asks the skip to stop there. It does not use a clock event of kind `interrupt`, which would stop every skip for an alarm that nobody near can hear.

Participants also run on each live tick, so `due` returns false when no boundary lies in the span. They work on a draft that may only be a preview. Change the draft only, read `view.now`, and play sound, emit, write memories and save after the skip commits. `city.waitUntil` returns false for an interrupted skip although time has moved, so the caller must read the receipt's status, `interrupted`.

- At 0 ms the skip stops on the ring instant and the sound starts at its real position.
- From 200 to 600 ms the picture fades in from black. Sound before picture (chosen) explains the waking.
- At 200 ms looking and all controls work. The player is lying down.
- Any movement asks furniture-interactions to stand the player up, which takes 1,490 ms from lying.

The ended sleep keeps the time already passed and does not resume by itself. If the player snoozes while still lying down, the sleep offer reads "Sleep until 06:39" and needs its own press. If the player walks away, the alarm rings again at 06:39 wherever they are.

### Snooze and turn off

A ringing device offers two physical points. The large bar on top is Snooze. The switch on the front is Turn off. Pointing at either and pressing E uses it. The game has no first-person view. From the chase camera about 4 m away in a 72° field the points, 50 mm apart, are only 550.6 × 0.050 / 4 = 6.9 px apart, so aim alone cannot choose reliably. While a clock in reach rings, show both as context buttons on every kind of input, with Snooze first. On touch the player may also tap the point. A bell clock has only Turn off.

A ringing phone shows its alarm time, Snooze and Turn off on its Lock page. Anyone holding it can use them without unlocking.

These offers have priority 240 and `continuation: true`, so they come before setting the clock or getting into bed. Priority alone is not enough, because arbitration ranks a directly aimed offer above any priority.

The sound stops when the finger makes contact, at A + 150 ms, and never at the press. The hand returns by A + 300 ms. If the press is cancelled before contact, the alarm keeps ringing. If the clock moves or stops by itself before contact, the hand finishes its reach and nothing else changes. With two hands at once the first contact wins, with the lower person ID first at an exact tie. The second hand completes its motion without a result.

Snooze sets the next ring to the contact instant plus 540,000 ms, without a limit on the number of snoozes. Turning off or snoozing a sleeping person's alarm is recorded in the same way as changing it.

### What residents set

A resident aged 13 or over owns one alarm device. A younger child is woken by the household.

Draw values use `geo.random` with the resident-model seed of `JSON.stringify([worldSeed, personKey, "habit", "alarm-clocks", 0, purpose])`. For a draw that changes each day, replace "habit" with the local date of waking. The default world seed is 1.

| Purpose | Rule | Reason |
| --- | --- | --- |
| `device` | Clock when u < 0.13 at ages 13 to 54, or u < 0.40 from 55, otherwise phone | Chosen to approach the surveyed 18.7%, with more clocks among older people |
| `model` | Cube below 0.50, wide below 0.85, otherwise bell | Chosen so that the mains clocks are common and the bell is occasional |
| `review` | Checks the alarm every night when u < 0.50, otherwise keeps a standing alarm | Chosen so that both early and late tampering can work |
| `freeday` | Sets an alarm on a day with no protected duty when u < 0.30 | Chosen, because no source gives this share |
| `snooze` | 0 presses below 0.444, 1 below 0.614, 2 below 0.754, 3 below 0.874, otherwise 4 | Gives 55.6% snoozers. The mean is (0.170 + 0.280 + 0.360 + 0.504) / 0.556 = 2.36 presses, near the measured 2.4 |
| `delay`, daily | 3 + floor(13u) seconds to wake | Chosen, as above |
| `natural`, daily | Wakes 45 + floor(76u) minutes after the intended time when no alarm wakes them | Chosen to give 45 to 120 minutes |

The planner owns the time at which a person must be up, called W here. It places W no later than 30 minutes before the first protected departure. The resident sets the first ring to W minus 9 minutes for each expected snooze, so that the last ring comes a few seconds after W, once waking and hand times are added. If this would leave less than the planner's minimum sleep of 360 minutes, they use no snoozes. A bell clock also uses none, and is set to W rounded down to five minutes. Nobody snoozes a ring that begins at or after W.

A resident sets the alarm by hand while going to bed. A person who checks every night looks at the device then, and corrects a wrong setting. A person with a standing alarm looks only when tomorrow's time differs from the time they believe is set. The act is visible, with the same timings as the player. A standing alarm can therefore be changed in the afternoon, but a nightly checker's only after bedtime.

For a sleeper outside the loaded area, nothing needs to ring, and without a recorded change the person gets up at W. With a changed device or a disturbed sleep, use the placed room's distances. Without a room, only people assigned to the owner's bedroom hear the device.

### What a changed alarm does

The person gets up at the earliest of three times: the instant a ring wakes them, their natural time, or the moment another person wakes them. A partner or parent who lives there, is awake at home and knows of the duty wakes them at W + 30 minutes (chosen).

A person who gets up after W hurries. They are ready to leave at the later of W + 30 minutes and their own rising time + 15 minutes, chosen as washing and dressing with no meal. The planner then leaves at the later of its departure and this ready time, and computes the arrival and the lateness, max(0, arrival − deadline).

The worked case is Kai, `p0143`, aged 34, whose shift starts at 07:00. The planner fixture gives preparation at 06:45 and a 10 minute walk, so departure is 06:35 and W is 06:05. He owns a clock, keeps a standing alarm and snoozes once, so his first ring is 05:56. On 18 September 2026 his natural time is W + 116 minutes = 08:01 and his waking delay is 5 s. Untouched, he wakes at 05:56:05, his lying hand snoozes the clock 150 ms later, and it rings again at 06:05:05.150. He lies awake between them, then gets up and is ready at max(06:35, 06:20:05) = 06:35.

| Change | Gets up | Ready | Arrives | Past the 06:45 deadline |
| --- | --- | --- | --- | --- |
| None | 06:05:05 | 06:35 | 06:45 | 0 min |
| Moved to 06:56 | 06:56:05 | 07:11:05 | 07:21:05 | 36 min 5 s |
| Moved to 07:56 | 07:56:05 | 08:11:05 | 08:21:05 | 96 min 5 s |
| Switched off | 08:01 | 08:16 | 08:26 | 101 min |

The planner, class, exam and employment owners decide late entry, relief, pay and discipline. This item never cancels a shift or takes money.

An alarm moved earlier wakes the person early. They look at the clock on turning it off. If W is more than 30 minutes away they set it right by hand and go back to sleep.

### Noticing

A resident remembers the time they set and the last instant at which they saw it right. They look at the device when they wake, when they turn it off, and when their rule for checking says so. The look takes 2,000 ms (chosen).

- A setting that differs from the remembered one by at least one minute, or is off when it should be on, is known to be changed.
- A setting that is still right, on a morning when they did not wake, tells them only that they slept through it, unless they saw, heard or were told otherwise.
- A blank clock means a power cut. A dead phone means that it was not charged.
- A clock that is gone is a missing possession and goes to inventory-and-ownership.

### Working out who did it

Only evidence held by that resident counts. The window runs from their last sight of the right setting to the discovery. Read the resident's own perception accounts and memories, and add the points below for each person.

A perception account names nobody by default. A sight counts for a person only when its points include a `face` point whose `value` is that person's ID, with `place` set to the bedroom's ID. A seen hand also needs its `hand` and `object` points listed as required. This item must emit those points when a hand sets, snoozes or stops a device, and when a person enters a bedroom that has one. In full light, faces and hands can be recognized to 10 m, within 55° to each side. A sleeper sees nothing. A heard account gives only a kind, a direction and a loudness band. Account times are in perception seconds, so store the game instant beside each handle.

"Was told" has no source today. Reputation-and-gossip records only the station shove story. Milestone 5 must make its own `perception.relay` call, passing a witness's account when that witness meets the owner.

| Evidence held by the owner | Points |
| --- | --- |
| Saw the person's hand on the device | 100 |
| Was told by someone who saw it, and trusts them at 0 or more | 60 |
| Saw the person in that bedroom during the window | 40 |
| Heard the device being set, and knew that this person was in the room | 30 |
| The person lives in the home and was known to be there | 20 |
| Was already sure that this person had changed an alarm before | 25 |
| Is on bad terms with the person, with liking below 0 | 15 |

Count each row once. Drop anyone the owner knows was elsewhere for the whole window. Never read who really did it. The points are chosen so that being home is never enough and a seen hand always is.

- **Sure.** The top person has at least 80 points and leads the next by at least 20. The owner accuses them when they next meet or, for a contact, by message.
- **Suspicious.** The top person has 40 or more but is not sure. The owner asks up to three people with 40 or more, one at a time, when they next meet.
- **Unsure.** Nobody reaches 40. On the first time the owner believes that they set it wrong. If it happens again within 14 days they say aloud that somebody is changing it and check it nightly for 14 days.

"When they next meet" needs new work. `connections.talk` reaches only residents in `crowd.selected`, and only the player can start it. A fixture resident is not in that list. Milestone 5 delivers the owner's approach, spoken line, caption and the player's answers of yes, no or nothing. Until messages can carry an accusation, a contact waits for the next meeting.

A wrong person can be blamed. Someone who lives there, was seen in the room and has done it before scores 20 + 40 + 25 = 85. When a new account arrives within 14 days, score again. If the answer changes, the owner withdraws the blame aloud.

A sure answer sends one outcome to relationships, sized by the cost that the clock's owner knows about.

| Known cost | Outcome kind | Change in liking and trust |
| --- | --- | --- |
| Changed but nothing lost | None | A remark only |
| Woken 30 minutes or more early, or up to 15 minutes late | `witness` | −1 and −1 |
| More than 15 minutes late, or a missed class or shift | `victim` | −4 and −2 |
| A missed exam, or a job lost | `betrayal` | −6 and −3 |

These are the existing severities 1, 2 and 3 in `src/things/relationships/index.ts`. Each also caps trust, at −1, −2 and −3, and a betrayal lowers interest by 2, so a trusted friend can lose more trust than the table shows. The outcome's actor is the person blamed and its subject is the clock's owner. If `apply` returns `stale`, read the revisions again and retry with the same receipt. Use `retract`, with the original evidence, to withdraw a wrong blame. Send no outcome that names an actor before the owner is sure, because a resident's choices could read it.

Residents have no playful or unkind trait today. Once personality-traits is built, a playful person may laugh when nothing was lost. Shouts, payback and stories told to friends belong to everyday-pranks, reactions-to-player, grudges-and-revenge and reputation-and-gossip. Until then the owner speaks one line, such as "Somebody moved my alarm. Was it you?", "You were in my room last night. I was late because of you." and "I must have set it wrong." French versions are required with them.

Changing a clock is not a crime here. Property-access-and-keys handles entering without permission.

## States and edge cases

A device is off, armed, ringing or snoozed. Off becomes armed by setting it on. Armed becomes ringing at its instant. Ringing becomes snoozed at a Snooze contact, and becomes armed or off at a Turn off contact or its automatic stop. Snoozed becomes ringing after 540,000 ms. Setting a new time from any state silences the device and makes it armed. Every change has one revision number, and a late result with an old revision is ignored.

- **Two alarms at once.** Two devices ring from their own places. Two alarms on one phone at the same minute make one ring, and Snooze or Turn off acts on both.
- **An alarm during a snooze.** A second phone alarm rings normally and ends the snooze.
- **Awake player.** No banner, map mark or sound follows the player outside a device's range. A phone alarm that stops by itself leaves the notice "Missed alarm 07:00".
- **Phone in use.** During a call the alarm plays at 0.35 of its level (chosen) and shows its buttons above the call.
- **Driving, fighting or restraint.** The phone rings, but its page does not take over the controls. The player can stop it once the phone is allowed.
- **Sleeping away from home.** A phone in the player's pocket wakes them on a bench as in bed. A bedside clock at home rings in the empty room and may wake the people there.
- **Power cut.** A mains clock goes dark and silent, but its cell keeps the time and the setting. If power returns within 60 minutes of the set minute, it rings then. After that it waits for the next valid day. Bell clocks and charged phones are unaffected. Without a power owner every mains clock has power.
- **Moved, thrown or broken clock.** The sound follows the clock. A mains clock lifted from its place loses power and goes silent. A bell clock keeps ringing in the hand. If damage-model marks a device broken, it stops at once and never rings again.
- **Save and reload.** Save each changed device, its alarms, state, ring start, snooze instant and revision. Save a resident's remembered setting, last correct sight, evidence references and result only while a case is open. Unchanged residents are derived and take no space. On loading during a ring, continue at the same elapsed point without repeating earlier hearing events. A saved device whose place is missing keeps its row and stays silent until its place registers it again. No time passes while the game is closed, so nothing rings for it.
- **Failed partial work.** If the setting page opens and its clock is unloaded, close it and keep the old setting. If the sleep owner refuses to end a sleep, leave the person asleep, record it and try again at the next test. An error thrown in any feature's `setup` stops every feature and the map, so catch a failed model, sound or save load, use a plain case or no sound, and report it.
- **Time skips.** Process rings in time order. A player who waits while awake in earshot is stopped by their own alarm only. Residents react to every alarm during the skip. While the player has chosen a fixed time of day, the clock is held and no alarm comes due. Returning to Live skips through the alarms in between. Where game-clock refuses a wait, as in custody, trains and cars, it also refuses sleep.
- **Clock changes.** Use game-clock's local time rules. An alarm for 02:30 on 8 March 2026 rings at 03:00, the first valid instant. One for 01:30 on 1 November 2026 rings once, at the first 01:30. `nextOccurrence` returns the second 01:30 when asked after the first, so a repeating alarm searches from the next local date.
- **Weather and season.** Perception adds 2 m in rain and 1 m in snow, today even indoors, because its live scene never reports shelter. A home's scene provider must report it. Nothing else changes.
- **Work at night.** Residents with overnight shifts use the planner's daytime W.
- **Death, moving out or leaving town.** Turn off a dead person's alarms. A device follows its owner's belongings through inventory-and-ownership.
- **Walls, doors, glass and floors.** Hands need an unobstructed reach. Opening a door during a ring takes 8 m off the cost at the next event.

## Interfaces

Put the runtime in `src/things/alarm-clocks/`, the Blender sources in `tools/things/alarm-clocks/` and the exports in `public/assets/things/alarm-clocks/`. The feature module's `requires` list may name only installed modules, because a missing ID stops every feature at startup, and `ctx.get` throws for an ID outside the list. An owner built later requires `alarm-clocks` and registers through `adapt(kind, adapter)`. Until then the fallback given here applies.

This item provides these operations.

- `register(device)`, `read(deviceId)`, `forPerson(personId)` and `subscribe(filter, listener)`.
- `set(actor, deviceId, alarmId, value, expectedRevision, serial, contact)`, which commits one change with proof of contact or an unlocked phone session. `contact` is the furniture-interactions report or the phone's session token.
- `snooze(actor, deviceId, expectedRevision, serial, contact)` and `stop(...)` with the same arguments.
- `nextAudible(person, from, through)`, which wait-and-sleep-interface uses to mark an alarm on its dial.
- `adapt(kind, adapter)` for the kinds `sleep`, `duty`, `rooms`, `phone` and `power`.
- `setSupply(deviceId, available, instant)` for power-outages.
- Events `rang`, `woke`, `disturbed`, `changed`, `discovered`, `blamed` and `withdrawn`. The `changed` event names the real actor and is private to world owners. The other events contain only what the resident knows.

Every operation returns a named result. An unknown device, alarm, adapter kind or field is refused, never ignored, and an old revision returns `stale` with the current one. Deliver events from a queue after the commit, and catch and report a listener that throws, so that no listener can slow or undo a change.

For everyday-pranks, `discovered` contains the owner, device, intended and found settings, milliseconds late, whether a duty was missed, and the suspects with their points. `blamed` gives the person blamed and the outcome receipt. For grudges-and-revenge, a resident may call `set` on the player's clock under the player's reach, access and sound rules.

This item uses the following owners.

- **game-clock** gives the instant and the skip. Join with `participate`, return ring, 30 s, 60 s and automatic stop instants from `nextBoundary`, and call `view.interrupt` only for a sleeping player who hears a ring. IDs use only letters, digits, dot, colon, underscore and hyphen.
- **perception** decides hearing through `emit` and `probe`, and supplies the resident's accounts through `account`. A room gives its walls, doors, light and shelter with `registerScene`, and each sleeper's pose with `track`. Without a provider, indoor light away from the player's room reads 0 and nobody there can see a hand.
- **audio-system** plays the synthesized sound through an instrument on the effects bus with mix role `ordinary`. A sleeping or lying player's own alarm uses `addressed`.
- **furniture-interactions** owns reach, contact and standing up. Until it is installed, this item plays the timings quoted here itself.
- **interaction-arbitration** chooses between the offers, and **subtitles-and-captions** and **localized-text-system** show the text.
- **inventory-and-ownership** holds the physical clock or phone, its owner and its place. If the clock is not registered there, keep it fixed to its nightstand.
- **resident-model** and **relationships** hold memories and feelings. Use one producer name, `alarm-clocks`, with consecutive serials shared by `commit` and `apply`. Store the believed setting and open case as facts with a provider, key, version and value. Observations have no ID, so a fact also guards against writing one twice. Call `loadIdentity` first for an unloaded person. Its time is in whole minutes, so keep seconds in this item's save.
- **daily-routine-planner** supplies W and the first departure through `day` and `next`. Its spec lists no operation for an actual waking time, so the builder must add an adapter that passes the ready time as the release instant for the first departure. Without the planner, use this spec's wake rule with the person's `shift` as the only duty, and publish the late time without moving the resident.
- **lie-down-and-sleep** owns whether someone is asleep and must accept `wake(person, instant, cause)`. Until it exists, this item's fixture adapter holds who is asleep and reports it through `perception.track`. Do not use the resident-model condition `sleep`, which is append-only, cannot end early and belongs to damage-model.
- **wait-and-sleep-interface** owns the dial. Without it, milestone 2 provides one "Sleep until" offer on the fixture bed.
- **beds-and-bedroom-furniture** and **room-furnishing-generator** own the nightstand and its free top area. Without them, use the fixture bedroom only.
- **phone-shell** hosts the Alarms app through `registerApp` and tells of a missed alarm through `offerNotice`. That notice cannot carry two actions or take focus, and no app page opens while locked. Phone-shell must therefore accept a new Lock page panel for a ringing alarm before milestone 3 begins. Without phone-shell, only residents have phone alarms, by calculation.

On a conflict, each owner above decides its own subject, the duty's owner decides the cost, and this item decides the device state and what its owner concludes.

Home-interior-sounds must not add a second sound for these devices. Radio-broadcast-system may later supply a programme as another instrument at the same range.

## Coverage

The rules cover every home in Waterloo and Kitchener, every present or later resident aged 13 or over, and the player.

I counted `public/assets/population.json` on 23 December 2026 with the draws above and world seed 1. It has 2,493 people in 1,000 households, 2,189 of them aged 13 or over. Of these, 385 own a clock and 1,804 use a phone, so clocks are 17.6%, close to the surveyed 18.7%. There are 205 cubes, 128 wide clocks, 52 bells and 1,092 nightly checkers. The raw `snooze` draw is 0 for 975 people, 1 for 392, 2 for 292, 3 for 266 and 4 for 264. Because bell owners never snooze, the expected snoozes are 0 for 1,001, 1 for 385, 2 for 285, 3 for 256 and 4 for 262, before the minimum sleep rule. The mean for those who snooze is 2,771 / 1,188 = 2.33. No household has more than four clocks. There are 615 people whose shift begins from 06:00 up to noon, and 98 of them use a clock.

Place each clock on the nightstand nearest its owner's side of the bed, 60 mm from the front edge, turned to face the pillow. Otherwise use the nearest shelf or desk within 1.5 m of the pillow, 0.35 to 1.10 m high (chosen). If there is none, the owner uses a phone. Phones lie on the same surface overnight.

Hotels, residences and other guest rooms may register one cube clock for each bed, set to off, as their own specs decide. I found no built bedroom in `src/`, and Kai's household `h0060` has no home building, so real placements follow the housing and room generators.

## Art direction

All three clocks are original designs without a brand name or logo.

- **Cube clock.** A 100 mm cube with 9 mm rounded edges in matt black, warm white or dull red plastic. The top is one wide bar with a 1.5 mm gap around it. The front has 24 mm orange digits behind smoked plastic and a small switch below them.
- **Wide clock.** A 170 by 65 by 85 mm wedge in dark grey or false walnut with 20 mm green digits, a cloth speaker and a long snooze bar.
- **Bell clock.** A 90 mm round steel case on two feet, 135 mm high with its two bells, a cream dial, dark hands, a thin red alarm hand and a hammer that blurs while it rings.

Use material-library plastics, painted steel and clear plastic, with fine dust in the seams, polished wear on the snooze bar and slight yellowing on one white clock in four (chosen). The digits light the case only, never the walls.

Digits use seven segments. The alarm dot is lit when armed and blinks with a 1,000 ms period while snoozed. Text on the switch reads ALARM. Everything is legible in the leaned-in view.

| Level | Used from | Triangles for each clock |
| --- | --- | --- |
| Full | 0 m | 1,800 |
| Middle | 3 m | 400 |
| Far | 10 m | 60 |

The chase camera's vertical field is 55° outdoors and 68° or more indoors. At 1280 by 800 pixels and a 72° field, chosen as a usual indoor view, the focal length is 400 / tan(36°) = 550.6 px. A 0.101 m cube is 18.5 px high at 3 m and 5.6 px at 10 m, so its edges can be simplified there. Keep the lit digits at every level.

The worst case is four clocks in one shared bedroom and eight more seen through doors and windows. This costs 4 × 1,800 + 8 × 400 = 10,400 triangles. Instances of three models at two levels use 6 draw calls, and all digits use 1 more, for 7. All models share one 512 by 512 set of base colour, normal and packed surface maps. In BC7 or ASTC 4×4 a full chain has 21,847 blocks of 16 bytes, so three maps use 1,048,656 bytes. The 256 by 64 digit atlas has 1,369 blocks, or 21,904 bytes. The total is 1,070,560 bytes, or 1.07 MB. These are design figures. No model exists and nothing has been measured.

Compare the clocks beside the art reference set's bench in the same light and scale. The comparison is provisional until that set is approved.

## Milestones

```json
[
  {"title": "A clock that can be set, rings and is stopped by hand", "goal": "Deliver the three clock models, the setting page, the ringing sound, snooze and turn off in a fixture bedroom, with the alarmQA controls, saves, captions and the performance report."},
  {"title": "Alarms wake the people who can hear them", "goal": "Connect ringing to hearing and sleep so that the player's time skip stops at an audible alarm and residents wake by distance, doors and walls."},
  {"title": "Alarms on the phone", "goal": "After phone-shell is built, add the Alarms app, repeating days and the ringing buttons on the Lock page, with silent mode, battery, custody and access rules."},
  {"title": "Residents set alarms and are late when one is changed", "goal": "After daily-routine-planner is built, derive each resident's device and alarm from the planner, show them setting it, and carry a changed alarm through waking, leaving and arriving late."},
  {"title": "Owners notice and work out who did it", "goal": "Record what an owner saw, heard and was told, reach a sure, suspicious or unsure answer without hidden knowledge, and send the matching outcome."},
  {"title": "Every home in both cities", "goal": "Place devices in all available bedrooms in Waterloo and Kitchener, connect the hooks for later items, and prove the counts, cost and saves for the whole population."}
]
```

## Acceptance checks

No check below has been run. Expected values come from the code, data and specs.

### Shared state

Milestone 1 delivers `node tools/things/alarm-clocks/check.mjs <milestone> <output>` and loopback-only controls named `walk.alarmQA` under `?qa`. The controls are `reset`, `room`, `stand`, `camera`, `clock`, `person`, `sleep`, `force`, `advanceTo`, `press`, `supply`, `evidence`, `trace`, `stats` and `renderPair`. None exists today. They start with fixture adapters for sleep, duty and rooms, which later milestones replace with the real owners once installed. Hearing always uses the real perception service.

Register a fixture with `registerCapture('alarm-clocks', …)` and start each case through the capture harness with its `when`, such as `2026-09-18T05:50:00-04:00`, and `seed` 1. Replacing `Date.now` alone does not set the game's date. Move time with `advanceTo`, a game-clock skip, since a case runs for at most one hour. Game-clock's QA `pin` moves only the shown time. The harness replaces the browser's timers, so take time costs in an ordinary run. After a reload, build F and its devices again before reading the save. Wait for named events such as `rang` or `contact`, with a 10 s limit, and never for a frame count. Fail on a missed event or a page error.

Use desktop Chrome on Ralph, 1280 by 800 pixels, scale 1, muted output with the audio trace on, world seed 1, clear sky, all other people and traffic frozen, and full detail unless stated.

Build the fixture bedroom F on the open east soccer field, where the player-controller tests already start at (588.2, 172.3) on ground at −2.1355 m. The nearest building in the map data is about 90 m away. F's floor is at −2.1355 m. It spans 587.2 to 591.2 m east and 170.6 to 174.6 m south, with solid walls and a closed door in the wall at 174.6 m south, centred at 588.2 m east. The bed spans 588.5 to 589.7 m east and 170.6 to 172.6 m south. The clock's sound point is at (588.20, −1.5855, 171.10), written as east, height, south, on a nightstand no higher than 0.50 m. Kai's sleeping head is at (588.80, −1.5855, 171.10), and his partner `p0142`, Kit, sleeps with her head at (589.40, −1.5855, 171.10).

`walk.alarmQA.room` first requires level ground within 10 mm under F, which the code confirms at only one point, and hides grass and props there. It swaps in a copy of `physics.walls` with the walls and door, and restores the original afterwards, as `src/things/exterior-door-family/qa.ts` does. It registers a perception scene provider for F with walls, door, shelter and a lamp of light 1. The game does not treat F as indoors, so the chase camera keeps its outdoor field.

- **Normal view N.** The player stands at (588.2, 172.3) with yaw 0 and pitch 0.35 radians. The clock is 1.2 m straight ahead, within the 1.77 m reach, and 0.55 m above the floor, within 0.79 m.
- **Wide view W.** An independent camera is at (590.8, 0.0645, 174.2) and looks at (588.8, −1.5355, 171.4) with a 72° vertical field, set by `walk.alarmQA.camera` because the harness's own cameras always use 56°.

The instant 1789725360000 is Friday 18 September 2026 at 05:56 in Toronto, 12 h 53 min after the planner's reference instant 1789678980000.

### Checks

1. **Milestone 1, setting, normal view.** At N at 05:50, the clock shows 05:50 and is off at 07:00. Press E. The player already stands at the approach point, so A is 300 ms. Expect the page to be ready at 300 + 240 = 540 ms. Press Hour minus once and Minute minus four times, then On and Set. Expect 06:56, armed, exactly 150 ms after Set, with one 80 ms beep and one revision. Repeat with Escape 100 ms after Set. Expect 07:00, off, and no beep.
2. **Milestone 1, ringing and hand contact, wide view.** At W with the player as in N, arm the cube for 05:56 and advance to it. Expect `rang` at 1789725360000 and beeps at 0, 150, 300 and 450 ms of each 1,000 ms. Aim at the bar and press E. Expect both context buttons, Snooze chosen, and the sound to continue until 300 + 150 = 450 ms and to stop there, with the hand back at 600 ms. The next ring must be 540,000 ms after contact. Then turn it off. Expect no ring in the next 24 hours for a once alarm.
3. **Milestone 1, edge cases.** At N cancel a snooze 100 ms before contact. Expect ringing to continue. With `press`, send two contacts on one instant from the player and a fixture actor with ID `p0142`. Expect one change, by `p0142`, because "p0142" sorts before "player". Enter 24:10. Expect the old time to remain. Save at 20 s of ringing, reload and build F again. Expect the same device row, 20 s elapsed and one ring event so far. Call `set` with an unknown device and with an old revision. Expect a named refusal and `stale`, with nothing changed. Cut power at 05:50 and restore it at 06:40. Expect a ring at 06:40, since 44 < 60 minutes. Restore it at 06:57 in a new case. Expect no ring, since 61 > 60. Arm 02:30 on 8 March 2026 and 01:30 on 1 November 2026. Expect 03:00, and one ring at the first 01:30.
4. **Milestone 1, appearance.** At N and W in darkness and at noon, show each of the three clocks beside the reference bench, once that set is approved. Digits must be readable at N with the setting page open. Compare full with middle detail at 3 m and middle with far at 10 m using `renderPair` on one frozen frame. Within the clock's bounds and a 2 px border, at least 99.9% of pixels must differ by no more than 3 of 255 in each channel, and none by more than 12 (chosen).
5. **Milestone 1, cost.** At W with F's walls hidden, since 6 m reaches past them, place 4 clocks at 2 m and 8 at 6 m, with all digits lit and 4 ringing. Compare with the same frame without clocks. Allow at most 10,400 triangles, 7 draw calls and 1.07 MB of textures more. The median added update time over 600 frames must be at most 0.05 ms and the 99th percentile at most 0.25 ms. The time limits are chosen, not timed. First record the frame without clocks in an ordinary run. Browser time has steps of about 0.1 ms, so time batches of 100 updates and divide.
6. **Milestone 2, waking the player, normal view.** At N put the player in the bed at Kai's position on 17 September at 23:00 with the clock armed for 06:30. Use this milestone's "Sleep until" offer for 09:00. Expect the skip to stop at 06:30 after 450 of 600 minutes with receipt status `interrupted`. A preview of the same skip must make no sound, memory or save. Expect sound at 0 ms, control at 200 ms and a full picture at 600 ms. Move at 700 ms. Expect the player to stand at 700 + 1,490 = 2,190 ms, from the fixture until furniture-interactions is installed. Repeat with the clock off. Expect 09:00.
7. **Milestone 2, who hears, wide view.** At W hold every hand still and ring the cube for 90 s. Place sleepers at Kai's head, Kit's head, 4.0, 7.9 and 8.1 m south of the clock through the closed door at (588.2, 175.1), (588.2, 179.0) and (588.2, 179.2), and 1.5 m west through the wall at (586.7, 171.1), with every `eye` at the clock's height. Expect costs 32.6, 33.2, 44, 47.9, 48.1 and 49.5 m. Expect them first to hear at 0, 0, 30 and 60 s, and the last two never. Expect three emitted events and none at 90 s. Repeat with a phone. Expect only the first two. Repeat the cube with the door open. The person at 4.0 m has a cost of 36 and hears at 0 s.
8. **Milestone 2, edge case, quick hands.** At N force Kai's delay to 5 s and stop the cube at 4.9 s and then, in a new case, at 5.1 s. Expect Kai asleep in the first and awake in the second. Knock him unconscious and ring for 90 s. Expect him never to wake. Give the player an alarm that cannot be heard, 49.5 m by the wall. Expect no interruption.
9. **Milestone 3, phone, normal and wide views.** This needs phone-shell installed with the Lock page panel. At N on 17 September at 22:00 open Alarms, add 06:30 on weekdays and lower the phone. Expect zero bytes used. With silent mode on and no signal, advance. Expect a ring on Friday 18 September at 06:30 and next on Monday 21 September. Stop it from Lock and require that the phone is still locked. At W check that the sound comes from the phone on the nightstand.
10. **Milestone 3, edge cases.** At N drain the phone before 06:30. Expect no ring. Give Kai a fixture phone, since his own device is a clock, and pick it up locked. Expect no route to his alarms, but working Snooze and Turn off while it rings. Put two alarms on 06:30. Expect one ring and both changed by one Turn off. Leave one alone. Expect a stop at 06:40 and one "Missed alarm 06:30" notice. Add a 21st alarm. Expect a refusal with the first 20 unchanged.
11. **Milestone 4, residents, normal view.** Checks 11 to 13 need daily-routine-planner installed with its Kai fixture. Freeze the camera of N, then stand the player at (590.6, 173.8), clear of the bed. At 21:30 on 17 September let Kai go to bed. Expect a wide clock, since his `model` draw is 0.5211, a standing alarm, one snooze and an alarm at 05:56. Leave the clock alone. Expect him awake at 05:56:05, contact at 05:56:05.150, a second ring at 06:05:05.150, no second snooze and departure at 06:35. Repeat for a nightly checker and expect the visible look and press at bedtime.
12. **Milestone 4, late, wide view.** At W change Kai's alarm at 21:00, before he goes to bed. Require his natural value 116 and delay 5 s from the draws. Kit's delay is 9 s, so she sleeps on when Kai stops the clock after 5.15 s, until 08:30 in her fixture plan. Run the four rows of the worked table. Expect arrivals of 06:45, 07:21:05, 08:21:05 and 08:26, and lateness of 0, 36:05, 96:05 and 101:00 minutes. Expect one planner lateness report in each late case and no money changed by this item.
13. **Milestone 4, edge cases.** At N repeat the 07:56 change with Kai as a nightly checker. Expect him to correct it at bedtime and arrive at 06:45. Change it again after he falls asleep. Expect 08:21:05. Wake his partner at 06:00 and let her know of the shift. Expect her to wake him at 06:35, ready at 06:50, arrival at 07:00 and lateness of 15 minutes. Move the alarm to 04:00. Expect him to correct it, since 125 > 30 minutes remain.
14. **Milestone 5, sure, normal view.** At N with the lamp on, stand Kai across the bed at (590.0, 171.0), facing the clock, at 21:00. He is 1.8 m from the clock and 2.2 m from the player, whose face is turned 54° from him, inside the 60° limit. Let him see the player's hand on the clock, then force him not to correct it. Require an account with the player's `face` value, the bedroom as `place` and the hand action. Expect 100 points or more, an accusation from this milestone's own approach at the next meeting, and one `victim` outcome with liking −4 and trust −2 from a start of 0 and 0 after the 96 minute case. Start again with trust 5 and expect the cap, −2. Put the lamp out in a new case and expect no account that names the player.
15. **Milestone 5, less certain, wide view.** At W give Kai only a sight of the player in the bedroom. Expect 40 points and a question, with no outcome. Make the player live there. Expect 60 and a question. Add a past certain case. Expect 85 and an accusation. Give him no evidence. Expect "I must have set it wrong." Repeat within 14 days. Expect the remark about somebody and nightly checks for 14 days.
16. **Milestone 5, edge cases.** At N make the partner the real actor but give Kai 85 points against the player. Expect the player to be blamed. Then have a third fixture resident, trusted at 0, who saw the partner's hand, tell Kai through this milestone's `relay` call, with her other evidence at 20 + 25. Her total is 60 + 45 = 105, a lead of exactly 20. Expect one `retract` for the player and one new outcome for her. Swap the real actor in a copy of the case with the same evidence. Require the same result, so no hidden fact is used. Stop the clock within the delay with no witness. Expect Kai to believe that he slept through it.
17. **Milestone 6, whole population.** At N and W run the audit over the committed population. If the file is unchanged, expect 2,189 owners, 385 clocks as 205, 128 and 52, 1,804 phones, raw snooze draws of 975, 392, 292, 266 and 264, and expected snoozes of 1,001, 385, 285, 256 and 262. Visit one furnished bedroom in Waterloo and one in Kitchener for each clock model available there. Check placement, facing and reach at 23:00 and 07:00. No bedroom exists today, so this part needs the housing and room generators. List every owner without a placed room, which today is all 2,189.
18. **Milestone 6, edge case and cost.** Pass midnight on 17 September with all owners unloaded and unchanged. Expect zero saved device rows and zero ring events. Preparing the day may be spread over frames and take at most 4 ms in any one, which is chosen, not timed. Measure it in an ordinary run. Change 100 devices and reload. Expect 100 identical rows, at most 400 bytes each (chosen). Repeat check 5 in the busiest real bedroom, or in F with four clocks while no real one exists.

## Out of scope

- wait-and-sleep-interface: choosing how long to sleep and showing what will be missed.
- lie-down-and-sleep: lying down, sleeping rules, being robbed or moved on, and saving through sleep.
- beds-and-bedroom-furniture and room-furnishing-generator: beds, nightstands and room layouts.
- daily-routine-planner: the daily plan, travel and lateness. work-shifts-and-pay and business-hours-and-staffing: pay, relief and discipline. uw-course-timetable: late entry to classes and exams.
- household-home-routines: washing, meals and waking young children.
- everyday-pranks and grudges-and-revenge: pranks, laughter and payback. social-roommates: rent, noise arguments and moving out.
- phone-settings-and-quick-controls: ringtones, silent mode and Do Not Disturb. phone-calendar-app: reminders.
- radio-broadcast-system: waking to a programme. home-electronics: smart speakers.
- building-fire-alarms and alarm-and-security-hardware: fire, burglar and vehicle alarms.
- knockout-and-wake-up: waking after being knocked out.
- Not included: setting a clock to the wrong time of day, unplugging one by hand, timers and stopwatches.
