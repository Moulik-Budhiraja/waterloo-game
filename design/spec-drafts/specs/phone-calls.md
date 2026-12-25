# Phone calls to people and businesses

## Summary

The player picks a contact or a business, hears it ring, and reaches a person who has their own reasons to answer or not. A free friend picks up within seconds, a friend at work lets it ring to voicemail and may call back after the shift, and a rival declines. An open shop answers and may ask the caller to hold, and a closed shop plays its after-hours message. Residents with a real tie also call each other, and either end shows it when that person is in view. This item decides who answers, when, and what the call leaves behind. The network, the voices, the call screen, the body pose and the relationship score stay with their owners.

## References

No outgoing GTA V call has been counted, because this computer cannot play video. The footage counts below come from other specs. Web sources were read on 23 December 2026, and those marked (summary) only as a search summary. Before milestone 1, someone must count one outgoing GTA V call from video, from the choice to the first ring, the answer and the hang-up, and correct the timings here if they differ.

### Games

- [GTA V phone crop](https://tenor.com/view/sennyk4-grand-theft-auto-emiok-senny-gta-5-gif-3620418726824614949), 3 March 2024, 113 frames at 20 fps. The count recorded in [Phone in hand](phone-in-hand.md) has the incoming card at frame 44 (2.20 s) and connected at frame 45 (2.25 s). Answering connects within 1 frame, which is 50 ms.
- [GTA V caller](https://tenor.com/view/gta5-gta-v-gif-23142844), 19 September 2021, 78 frames at 20 fps. The recorded count starts with the phone at the waist at frame 0 (0.00 s), reaches the ear at frame 7 (0.35 s) and settles at frame 10 (0.50 s). A pick-up is a single quick reach.
- [Yakuza 0 phone answer](https://tenor.com/view/yakuza0-kiryu-answering-phone-kiryu-gif-18697235), 5 October 2020, 82 frames at 10 fps. The recorded count has the receiver clear of the head at 7.20 s and at the ear at 7.70 s, so the last approach takes 0.50 s.
- [Friendships in GTA V](https://gta.fandom.com/wiki/Friendships_in_GTA_V) (summary). Friends called soon after a mission reply that they are busy or have just talked. Take the spoken refusal with a reason.
- [Optional phone calls during story mode](https://gtaforums.com/topic/707187-optional-phone-calls-during-story-mode/) (summary). Some contacts never answer and others have voicemail that changes with the story. Take voicemail that belongs to the person.
- [Phone rejection in The Sims](https://sims.fandom.com/wiki/Game_guide:Phone_rejection) (summary). Sims reject calls from 23:00 to 07:00, and at work with no loss of relationship. Take the hours and the free missed call.

### Telephone behaviour

- [Precise tone plan](https://en.wikipedia.org/wiki/Precise_tone_plan) and [Ringing tone](https://en.wikipedia.org/wiki/Ringing_tone) (summary). In North America the ringback tone is 440 + 480 Hz for 2 s on and 4 s off. The busy tone is 480 + 620 Hz for 0.5 s on and 0.5 s off. The reorder tone uses the busy pair at 0.25 s on and 0.25 s off. Take all three patterns.
- [Bell Message Centre settings](https://support.bell.ca/mobility/rate_plans_features/how_to_use_message_centre?step=4), opened. Bell lets a customer choose 5, 10, 15, 20, 25 or 30 s of ringing before voicemail. Take 20 s.
- [Rogers voicemail notes](https://rogerswatch.wordpress.com/voicemail/) and [carrier voicemail limits](https://fixyourvoicemail.com/carrier-voicemail-limits-specs/) (summary). Take the basic Rogers mailbox of 10 messages, 3 minutes each, kept 10 days. One result says 5 days.
- [Pew Research Center](https://www.pewresearch.org/short-reads/2020/12/14/most-americans-dont-answer-cellphone-calls-from-unknown-numbers/), 14 December 2020, a survey of 10,211 US adults, opened. Take the 19% who generally answer an unknown number and the 67% who check a voicemail from one. No Canadian figure was found.
- [Call centre service level](https://www.callcentrehelper.com/how-to-calculate-service-level-71275.htm) (summary). A common target is 80% of calls answered within 20 s. Take 20 s as the longest an open business may ring.
- [Phone call statistics](https://www.voxnote.ai/phone-call-statistics) (summary). In 69,030 calls the median voicemail was 21 s and the median business call was 1 minute 38 s.
- [Stivers and others, turn taking in ten languages](https://www.pnas.org/doi/pdf/10.1073/pnas.0903616106), 2009 (summary). The most common gap before a reply is under 200 ms. Take 0.20 s between one speaker ending and the next starting.

## Player experience

The player opens the phone, opens Contacts and chooses Call beside a name. The phone goes to the ear and the ringback tone starts at once. The player can hang up at any moment, or close the panel and walk while the call goes on.

A friend who is free answers after one or two rings and offers a few things to talk about. If the friend is in view, the player sees the hand go to the pocket, the phone come up and the head nod as each line starts.

A friend who is on shift, or known to be asleep, driving or in class, does not answer. After 20 s their voicemail greeting plays, and the player can leave a short message. Later, when that person is free, they ring back and say they saw the call. A rival declines after the first ring. A person who does not know the number usually lets it ring.

An open shop answers with its name. If the only worker is with a customer, the worker asks the player to hold and music plays quietly. After a minute the shop offers to call back. A closed shop plays a message.

The player's phone also rings. Ignoring it costs nothing, and the caller may leave a message.

Residents also call each other. Maya reaches for a phone outside her door, talks for about a minute and puts it away, and the friend on the other end is also on the phone.

## Behaviour and numbers

### Clock and repeatable choices

Two clocks are used. Ringing, answering, talking, holds, tones and captions add up `frame.dt` from this item's own `update`, so they stop while the game is paused. Do not time them on the [game clock](../../src/things/game-clock/index.ts), because the host does not step that clock in fixed-time mode, on duty or in a scenario, and a call would then ring for ever. Dates, resident call slots, callback times and mailbox ages use the game clock, where one game minute is 60 s.

Every varied choice uses one draw function so a reload or a second machine gives the same result. Join the named parts with `/`, take the 32-bit FNV-1a hash of the UTF-8 bytes, apply the 32-bit Murmur3 finaliser (shift 16, multiply by 0x85EBCA6B, shift 13, multiply by 0xC2B2AE35, shift 16) and divide by 2^32. The result u is at least 0 and less than 1. The finaliser is chosen because plain FNV-1a barely separates consecutive IDs. The date part is the Toronto date as `YYYY-MM-DD`.

### Placing a call

1. Choosing Call creates one attempt with a new serial number. The event key is `phone-calls:` followed by that serial. The network refuses an ended key as a duplicate, but it forgets ended keys on a reload, while relationships keeps receipts for ever. Save the last serial, so a key is never reused.
2. First test `phone.busy('player')`, because the network's single `busy` answer does not say which party is busy and it reports `unreachable` before `busy`. Then call `admit` in the same update with `{actor:'player', device:phone.status().id, channel:'call', event, target}`. There is no dialling delay, which is chosen because a wait would add nothing.
3. If the network admits the call, the ringback tone starts at 0 s. It sounds from 0 to 2 s, is silent from 2 to 6 s and repeats every 6 s.
4. If the network refuses, the player hears or reads the reason in the table below. The attempt ends and nothing retries by itself.

| Network answer | What the player gets | Voicemail |
|---|---|---|
| flat | The phone is already dark, so the call choice is not offered | No |
| airplane, no service, suspended | One line naming the reason, no tone | No |
| busy, because the player is already on a call | One line saying the line is in use, and the first call continues | No |
| busy, because the other person is on a call | Voicemail greeting at 0 s for a person, busy tone for a business | Person only |
| unreachable | Voicemail greeting at 0 s for a person, reorder tone for a business | Person only |
| unavailable, because of a block, a missing number or a death | One neutral line, "This call cannot be completed", the same in every case | No |
| duplicate or conflict | No new call. The error goes to the test trace | No |

The busy and reorder tones play for a chosen 3 s and then the call ends. The network starts the call battery rate, four times the idle rate, at `admit`, so ringing already costs battery.

### Who answers

For an admitted call to a person, check these rules in order at 0 s. The first one that applies decides. Check again at the answer instant. A changed result replaces the first, and the ringing continues to 20 s if the person can no longer answer.

| Order | Situation of the person called | Result |
|---|---|---|
| 1 | Aged 4 to 12 | Voicemail at 20 s. Children do not carry a phone, which is a chosen rule |
| 2 | Asleep, driving, in custody, incapacitated, in combat, in class or on shift outside a break | Voicemail at 20 s |
| 3 | Relationship stage is rival | Declines at 2 s, at the end of the first ring, then voicemail |
| 4 | Local time from 23:00 up to 07:00 and stage is not partner or close friend | Voicemail at 20 s |
| 5 | Does not hold the player's number, and the daily draw is 0.19 or more | Voicemail at 20 s |
| 6 | Any other case, while busy with a light activity | Answers at D = 5 + 9u seconds |
| 7 | Any other case, while free | Answers at D = 2 + 6u seconds |

Rule 2 uses part of the private `occupied(a, t)` test in [messaging-backend](../../src/things/messaging-backend/index.ts), so a person too busy to text is too busy to talk. The whole test also returns true when the person's line is held, and `admit` has just held it, so everyone would go to voicemail. Split out its condition, break, shift and activity tests as an exported `unavailable(person, instant)`, and let `occupied` call it. Do not use the service's public `occupied(actor)`, which means that a text turn is pending. While moving the test, change `/break/i` to `/\bbreak\b/i`, because today it also matches "breakfast".

Today shifts come from the population data and apply every day of the week, and custody, incapacity and combat are resident conditions. No shipped code writes a sleeping, driving or in-class activity, so those three work only from injected facts until a routine owner exists, and the 23:00 to 07:00 rule stands in for sleep. A light activity is eating, shopping, exercising, reading or having the phone hand full.

For rules 6 and 7, u is the draw of `answer`, the person called, the caller, the date and the count of calls between that pair on that date. Free answers fall from 2 s up to 8 s and busy ones from 5 s up to 14 s. The ranges are chosen so a free person lets one full ring sound and answers by the end of the second, and a busy one answers at least 6 s before voicemail.

For rule 5, u is the draw of `unknown`, the person and the date, so repeated calls that day cannot force an answer. A call from a business or a hidden number, such as a payphone, uses the same rule.

Voicemail starts at 20 s, the end of the fourth ring: 3 × 6 + 2 = 20.

### The answer

At D the call calls the network's `complete` once. Only that success makes the call answered. At D − 0.50 s the body begins its reach, at D the phone is at the ear, and at D + 0.30 s the pose is settled. These match the 0.50 s contact and 0.80 s settle in Phone in hand. The first word starts at D + 0.20 s, using the turn-taking gap.

The caller can hang up until D. A hang-up between D − 0.50 s and D lets the reach return from where it is, and leaves a missed call. If hang-up and answer fall in the same update, the hang-up wins, because it is the player's own input.

The greeting depends on stage. A stranger or acquaintance gives a plain hello, a friend uses the player's name, and a person who does not hold the number asks who is calling. If the person has a body and can currently see the player within 15 m, the greeting says so. Ask [perception](perception.md) with `probe(person, sample)`, using an `appearance` point at the player's head, 1.6 m above the player's feet. The 15 m is a chosen cap. Perception's own limit for appearance is 20q m, where q is light × visibility × weather × transmission, within 55° to the side and 45° up or down of the person's gaze. In full daylight the 15 m cap decides, in shade the limit is 10 m, and at night it is shorter. Indoor light reads 0 outside the active room, so there the greeting stays plain. Walls, closed doors and building glass block it.

### Talking

After the greeting the player gets up to four topics and Goodbye. A topic owner registers a topic with a key, a line, the lowest stage allowed and a function that returns the reply from facts the speaker knows. The first set is below.

| Topic | Offered to | Reply comes from |
|---|---|---|
| How are you? | Everyone | Current need or mood when that owner exists, otherwise a neutral line |
| What are you up to? | Friend, close friend, partner | The person's current activity, without naming a private address |
| Do you want to meet? | Friend, close friend, partner | The arrangement flow in [messaging-backend](messaging-backend.md), which owns the plan |
| About a shared matter | The people in that matter | A current topic already held by messaging-backend, such as a task or a handoff |

The player's line is spoken, then 0.20 s passes, then the reply starts. The next choices appear when the reply ends. Choosing a topic during a reply interrupts it, as the voice pipeline's `interrupt` already allows. If the player says nothing for 20 s the person asks whether the player is still there, and after another 10 s says goodbye and hangs up. Both times are chosen.

A line without a recorded take is a caption that lasts 1.0 s plus 0.06 s for each Unicode character, with a minimum of 1.5 s and a maximum of 7.0 s. The formula is chosen. A recorded take uses its own length.

The shipped voice index holds no takes today, so every line begins as a caption, and this item must draw it, because the voice pipeline ends a turn without a take as `missing rendition` and shows nothing. Show the line in the call page while the panel is open. While it is closed use `city.notify`, whose notice stays for a fixed 4 s, and keep the call on the formula time. A caption makes no sound, so it does not lower the radio or the crowd.

If the person's activity becomes one from rule 2 during the call, they finish the current line, say they have to go and hang up. Today that change comes only from a shift starting or a condition. If someone speaks to them in person, they ask the player to hold for up to 20 s and then either return or say they will call back. A person returns with "I'm back" 0.20 s after the other talk ends.

### Hanging up

Choosing Hang up ends the call in that update. The voice stops, the phone leaves the ear, both lines become free and the network's `release` runs once. The person's body returns the phone in 0.50 s. When the person hangs up, their last line finishes first, and the player then gets silence and a small end notice, with no dial tone.

A lost signal, a flat battery or an unreachable receiver ends an answered call through the network's disconnect event. The player sees the reason once. The person does not call back at once, but the lost call counts as one missed call for the callback rule below.

A completed talk is an answered call that lasted at least 10 s after D and held at least one topic and its reply. It sends the relationship outcome `call` once through `social.apply(producer, serial, expected, outcomes)`. The outcome carries `kind`, `actor`, `subject`, `minute`, `receipt` and `fact`. Read the resident model's minute and both edge revisions in the same update, because an old one refuses the whole commit. On a conflict read again and retry once with the same receipt. The relationships rules then give +1 familiarity each way, and +1 liking each way at most once per pair per day. That daily liking is shared with the `reply` and `warm` outcomes. A missed call, a voicemail, a decline or a call of under 10 s sends nothing. The 10 s is chosen.

### Voicemail

The greeting starts with the person's name and lasts as long as its line. A 1 s tone follows, a chosen length. The player then chooses a message: call me back, just saying hello, or a current shared topic. Choosing a message during the greeting skips straight to the tone. A message can last up to 180 s. Hanging up before it ends saves only the missed call. Hanging up after it ends saves the message.

A voicemail never calls `complete`, so it is never an answered session and does not lower the music. It frees the other person's line as soon as the greeting starts.

Each mailbox holds 10 messages for 10 days. When an eleventh would arrive, the greeting is followed by "This mailbox is full" and the call ends. The oldest message is never discarded silently.

### Calls back

A missed call can lead to one call back. A person calls back when all of these are true:

- They hold the player's number and their stage is acquaintance or closer, or they do not hold it, the player left a message, and the draw of `heard`, the person, the caller and the date is under 0.67.
- They are free under the rules above and the local time is from 07:00 up to 23:00.
- The player has not reached them since, and less than 24 hours have passed since the missed call.

The call comes 120 + 480u seconds after the first moment they are free, so from 2 up to 10 minutes. Here u is the draw of `callback`, the person, the caller, the date of the first unreturned missed call and the count that call had between them that day. If the time falls after 23:00, it moves to the same delay after 07:00. Several missed calls still produce one callback. The range is chosen.

A person who does not hold the number is allowed through by the network's callback grant. Open it with `callback(key, 'player', person, true)` when the callback is scheduled and close the same key when it ends for any reason. A closed key can never open again in the same session, so each callback uses a new key made from the saved serial. Release the call before closing its key, because closing it drops any live call that relies on it. Grants live in memory only, so after a reload reopen every pending callback under a new key.

### Calls to the player

Residents call the player for three reasons: a call back, a business call back, or a current topic for which messaging-backend's exported `urgent(fact, time)` in `topics.ts` is true. That covers an attendance that has started and a shift that starts within 60 minutes. A partner or close friend may also call instead of texting about an ordinary topic. That happens at most once per person per day and twice per day in total, both chosen to avoid nuisance. Messaging-backend must hand the topic over first, so a matter never arrives as both a text and a call.

The phone rings for 20 s with Answer as the first choice and Decline as the second. Answering connects in the same update. Declining or ringing out records a missed call, and a caller with something to say leaves a voicemail. Silent and do-not-disturb modes change only the sound, so the caller cannot tell.

An incoming call never takes the hand, stops a run or opens a panel by itself. If the player is already on a call, the second caller gets voicemail, since there is no call waiting. If the player is under arrest or unconscious the call rings out.

### Businesses

A business call goes to one of 217 listed lines. Decide in this order:

| Order | State of the business | Result |
|---|---|---|
| 1 | Its line is in use | Busy tone for 3 s |
| 2 | Closed now | One ring, then at 6 s the after-hours message, then the call ends |
| 3 | Open with nobody at the post | Rings to 20 s, then a message asking the caller to try later |
| 4 | Open with a free worker | Answers at D = 3 + 5u seconds |
| 5 | Open with every worker serving | Answers at D = 3 + 5u seconds, then holds |

For business answers u is the draw of `answer`, the business key, the caller, the date and the count of calls that day. Answers fall from 3 s up to 8 s, inside the 20 s target.

The after-hours message plays on the admitted call. It must not call `complete`, because the network treats that as an error for a closed line and drops the call with the reason `closed`. The message gives the next opening time only when the hours owner supplies one.

A free worker says the business name and offers up to four topics. The first set is opening hours, whether an item is in stock and Goodbye. Food service adds orders through its own topic. If a topic owner is missing, the worker says they are not sure.

For a hold, the worker answers, says one line and puts the receiver down. Hold audio starts 0.20 s later and the clock for the hold starts with it. The worker returns when the current customer is finished. At 60 s the hold offers a choice between waiting and a call back. At 180 s it ends with an apology and schedules the call back itself. Both limits are chosen. A customer at the counter always comes before the phone.

A business calls back once, 120 + 480u seconds after a worker is next free and within the same opening period. If it closes first, the call back is cancelled and no call comes the next day.

[Business hours and staffing](business-hours-and-staffing.md) has no code yet. Until it does, use the network's own `open(key)` flag, which is true for every shipped listing at every hour unless a registered branch or an `endpoint` with `open: false` makes it false. An open business then has one free worker with a service voice, and rules 2, 3 and 5 run only from registered facts. No opening hours are guessed.

### Residents calling each other

Each resident aged 13 or over who has a recorded tie to another resident of that age gets two chances to call per day. Slot 0 runs from minute 420 to minute 899 and slot 1 from minute 900 to minute 1379. The minute is 420 + 480 × slot + floor(480 × u), where u is the draw of `day`, the caller, the date and the slot. The latest possible minute is 420 + 480 + 479 = 1379, which is 22:59.

The person called is the tied resident with the lowest draw of `pick`, the caller, that resident, the date and the slot. At that minute the call is dropped without a retry if the caller is occupied, already on a call, or in the same place as the other person.

The place test needs its own rule. The resident model gives no position for a person without a body, and nearly every tie is inside one household: of 2,405 calls that shifts alone would allow, 2,404 are between people who share a home. Decide in this order:

1. If both have bodies or a scripted standing place, as the four household actors do, they are in the same place when they share a building and level, or stand within 30 m of each other outdoors. The 30 m is chosen as an easy walk over.
2. If they belong to different households, they are apart.
3. If the person called is on shift, they are apart unless their `work` value is `home`.
4. Otherwise each is out when the draw of `out`, the person, the date and the slot is under 0.35. They are apart when exactly one is out. Two people who are both out count as out together.

Rules 2 to 4 are inferred, and the 0.35 is chosen as about a third of free time spent out. Mark such a result `inferred` in the trace. A later owner of resident locations replaces them.

The other end follows the same table as a call from the player. An answered call lasts 30 + 60u seconds from D, where u is the draw of `length`, the caller, the person called, the date and the slot. The range is chosen around one minute. Voicemail between residents lasts 21 s from its start, the median in the references. An unanswered resident call produces no call back.

A player who calls either of them meanwhile gets voicemail. A completed call sends one relationship outcome for the pair, but only when one end had a body in view during it or one of the two is a contact of the player, and at most 20 times per date. The 20 is chosen, because every commit stays in the resident journal for ever and a day has 1,120 such calls. Other calls leave no lasting mark.

If either person is on screen, their body shows it. Today the only bodies with a population ID are the four household actors (Ivo p0001, Maya p0002, Nora p0003 and Bea p0004) and four named staff (p0054, p0026, p0018 and p0021). All others are generated roles with no recorded ties, so they make no calls until the resident model gives them ties. The caller reaches at 0 s and holds the phone at the ear while it rings. The person called reaches at D − 0.50 s. Off screen the call is state only, and a person who comes into view during it already holds the phone. The words of a resident heard in person belong to resident-voice-barks, since the voice pipeline allows this item only the phone and speaker routes. Until then no caption shows. Today's bodies have no moving mouth, so a talking person nods the head by 2° over 0.4 s at the start of each line, both values chosen.

## States and edge cases

A call is in exactly one state: idle, ringing, voicemail, talking, held or ended. Ended is final. A late voice, pose or timer result checks the attempt's serial and is dropped if it no longer matches.

- **Closing the phone panel.** The call continues. Reopening the phone shows Hang up first while a call is active. The shipped panel stops the player from moving while it is open. Closing it calls `voice.close()` and any choice calls `voice.advance()`. Both belong to street conversation and must end no turn of this item.
- **Pause.** Ringing, holds and timers stop with the updates and continue from the same point.
- **Skipping time.** A skip first ends the player's own call. Resident calls due inside the skip are settled as results in time order with no bodies or sound. An outcome is accepted only when its minute equals the resident model's current minute. For each call that involves a contact of the player, register a clock schedule event at the minute in which the call ends, and commit in that event. A resident call starts at second 0 of its minute, so its end is known from the plan. No other call in a skip sends an outcome.
- **Save and load.** Mailboxes, missed calls, pending call backs, daily call counts, the last serial, the count of outcomes sent today and the last settled minute are saved under `waterloo.thing.1.phone-calls`, version 1. Resident calls have saved counts only when they sent an outcome. An active call is not saved. Loading during a call leaves both lines free, and an outcome already sent stays sent because relationships checks its receipt.
- **Signal lost while ringing.** The network ends the call. It leaves the other person one missed call only if it lasted at least 0.5 s, chosen as the shortest ring anyone would notice.
- **Person dies or leaves the city.** An active call ends with the neutral line. Pending call backs are deleted. Their mailbox stops accepting messages.
- **Two calls at once to one person.** The call admitted first holds the line. If both arrive in the same update, the player's call goes first and then resident calls in ascending caller ID.
- **Blocked in either direction.** The player hears the neutral line. A resident who has blocked the player never calls back.
- **911 during a call.** The network already ends an ordinary call for an emergency call. This item reports the first call as ended by the emergency and does nothing else.
- **Vehicles.** The player can talk while driving only through the speaker route, and only if the vehicle owner allows it. Residents never talk while driving.
- **Other actions.** An action that needs the phone hand follows Phone in hand. If the hand is refused, the call continues on the speaker and nobody loses movement.
- **Speaker mode.** The voice is heard in the world from 1 m to 8 m, as the voice pipeline sets. Nothing passes voice audio to perception today, so this item emits one `conversation` sound sample per line from the phone with a range of 8 m. Perception gives the words only when distance plus losses is at most half the range, which is 4 m in the open. A door costs 8, a wall or building glass 16 and a floor 24, so none lets words through. On the earpiece nobody else hears the other person.
- **Voice fails to load.** The caption runs for its formula time and the call continues.
- **Pose fails or the hands are full.** The call still connects. The body does not show a phone.
- **A dependency stops and restarts.** Close every open call first with the reason `shutdown`, remove subscriptions once and then rebuild from saved state. Starting twice must not double the resident calls.
- **This item fails.** An error thrown during setup stops every feature and the map, so setup must catch its own bad data, a missing asset or an unreadable save, and start with an empty mailbox. An error thrown during `update` makes the host release this item and its dependents, so catch errors per call and end only that call, with one notice.
- **Storage refuses a write.** The call goes on. The save layer writes this item's whole record, not one message, and reports `pending`, `unavailable` or `conflict` through the save-state service's `watch(id, fn)`. While one of those stands, mark every message added since the last good write as not saved. The next successful write clears the marks.

When two owners could decide, the network decides whether a call exists, this item decides whether someone answers, relationships decides the score, and Phone in hand decides the arm.

## Interfaces

### What this item provides

Code goes in `src/things/phone-calls/` with an `index.ts` for the rules and a `thing.ts` for the live game. It requires `phone-network-and-numbers`, `relationships`, `voice-pipeline`, `resident-model`, `game-clock`, `save-state`, `messaging-backend`, `perception` and `audio-system`, all of which are shipped. `ctx.get` throws for any owner not in that list, so optional later owners must register themselves through `topics`, `business` or `subscribe`, and the item runs on its fallbacks until they do. Add a `walk.callsQA` getter in `src/main.ts` beside `phoneQA`.

- `place(target, options)` starts a call from the player's handset. Options carry an origin and a hidden caller flag. It returns the attempt serial or a refusal reason.
- `answer(serial)`, `decline(serial)`, `hangUp(serial)`, `choose(serial, key)`, `leave(serial, message)`, `mute(serial, on)` and `speaker(serial, on)` are the controls. Each does nothing for an old serial.
- `read()` returns a frozen view: serial, revision, direction, other party's permitted name, state, time since D, current choices, mute and speaker.
- `subscribe(fn)` reports every state change once, in order, including to a listener that subscribes during a report. Listeners run inside the update that changed the state, so they only copy the view. One that throws is caught and logged, and the others still run.
- `log()` returns the last 50 calls, a chosen count, and `mailbox()` returns the player's messages.
- `topics(owner, provider)` and `business(owner, provider)` register talk and business facts. Each returns a function that removes it. An unknown key, a second owner for a key or a missing function throws at once with the key's name. A provider that throws later is removed and its topic says "not sure".
- `activity(person)` returns the call a resident is on, with side, state and start time, for a body, a voice or a witness.

### Dependants

| Item | What it uses |
|---|---|
| phone-contacts-and-call-screen | All controls, `read`, `log`, `mailbox`. It replaces the fallback panel |
| emergency-calls-911 | `topics` and the state list for a call taker that never sends voicemail. It supplies its own answering rule through `business` |
| phone-emergency-calls | The report that an ordinary call was ended by an emergency |
| payphones | `place` with a fixed station as origin and a hidden caller. The network owner must admit a station as a device |
| Phone in hand | The reader for `attachCalls`: unit, serial, generation, revision, accepted phase and audio route. It keeps a ringing phone from the ear unless a locally audible tone is routed, so publish ringback as such a route from 0 s |
| phone-ringtones-and-tones | Incoming, ringback, busy, reorder, voicemail tone and hold as named events with start and end |
| phone-use-behaviours and resident-voice-barks | `activity(person)` |
| witness-reporting and criminal-investigations | `log()` for the player and `activity(person)`, only through their own permission rules |

### Hooks needed from other owners

None of these additions exists yet. Milestone 1 delivers hooks 2 and 6 and the exported `unavailable` test. Milestone 3 delivers hook 3 and `claim`. Milestone 4 delivers hook 1.

1. **Phone network, resident calls.** `carrier.can` answers `unavailable` for every actor except the player, so two residents cannot be connected today. Add `engage(a, b, event)` in [routing.ts](../../src/things/phone-network-and-numbers/routing.ts). It requires `available(a, b)`, both ends reachable and neither occupied. It also requires either a held number or a recorded tie, which the population data labels `partners`, `housemates`, `parentOf`, `lodgesWith` or `friend`. It adds both IDs to the same occupied set and returns a handle that `release` accepts. Keep these handles in a map of their own with their own branch in `release`. In the shared `calls` map, `review` would drop them when the player loses signal and `release` would switch off the player's call battery rate. `review` must recheck only their two ends and their blocks. `engage` must not start the player's call battery rate or publish an answered session. The tie check lives here because the 1,508 pairs hold no stored numbers, and storing them would give messaging unexpected contacts.
2. **Phone network, voicemail.** Add `divert(target, event)`, which holds only the player's line and ignores whether the target is busy or unreachable. It keeps the contact and block checks. Also add `forward(handle)`, which turns a ringing call into the same state and frees the target.
3. **Phone network, business call back.** `available` treats only residents and the player as living parties, so a callback grant for a business is refused today. Accept a listed business that is not retired or absent.
4. **Messaging.** Export `unavailable(person, instant)` as described under Who answers, and add `claim(topic, person)` so a topic is delivered once, as a call or as a text. Messaging's own private schedule picks topics today, so `claim` must remove the topic from it and return false if a text was already sent.
5. **Relationships.** None. The outcome kind `call` already exists.
6. **Phone home.** Add a Call choice for each contact and business and a call page in the fallback panel. Both use the existing `choice` rows. The Contacts page has only Back today. Each name in the Business directory must open a page of its own with Call.

After milestones 1, 3 and 4 run these tests and tools, which read the changed code:

- With `node --test`: `carrier.test.mjs`, `network.test.mjs` and `routing.test.mjs` in `src/things/phone-network-and-numbers/`, and `src/things/messaging-backend/messaging.test.mjs`.
- With `npm test`, which covers only `tests/`: `audio-mix-and-priorities`, `voice-pipeline`, `relationships`, `resident-model`, `game-clock` and `household`, each ending in `.test.mjs`.
- In `tools/things/`: `phone-network-and-numbers/check.mjs` with its `signal.mjs` and `trials.mjs`, `audio-mix-and-priorities/routes.mjs` and `messaging-backend/check.mjs`.

`gossip.ts` and `index.ts` in messaging-backend call `phone.busy`. After milestone 4 both also see residents talking to each other, as wanted.

### Fallbacks for items that do not exist yet

| Missing owner | Until it arrives |
|---|---|
| Call screen | The fallback panel with Call, Answer, Decline, topics, Hang up |
| Phone in hand and phone-use-behaviours | `reach` in [gestures.ts](../../src/gestures.ts) brings the hand to the same-side ear. `usePose` in held props' `families.ts`, with the phone profile and `kind: 'ear'`, gives the handset's world frame, not the hand's. Multiply it by `patchFrame` from `profiles.ts` for the palm, subtract the palm socket offset for the wrist and convert that to the body's local space for `reach`. `reach` leaves the hand straight, so then set the hand's rotation from the palm frame. Apply it in this item's own `update`, because `homes.update` and `crowd.tick` rewrite the bones earlier in every frame. `reach` does nothing while another feature owns the arm |
| Ring sounds | Tones made from the frequencies above, played on the phone role. An incoming ring is a vibration sound and a notice |
| Hold music | A soft original two-note pattern with a 4 s period. No recorded music |
| Business hours and staffing | The `open(key)` flag |
| Moods and personality | No effect on answering. A later owner may shift D inside its range but not change who can answer |

## Coverage

A temporary script over `public/assets/population.json` and the shipped phone listings gave these counts for 17 September 2026. It applied only shifts and the place rules, so live counts will be lower.

| Count | Value |
|---|---|
| Residents | 2,493 |
| Aged 13 or over | 2,189 |
| Aged 4 to 12, never answering | 2,493 − 2,189 = 304 |
| Aged 13 or over with a tie to someone aged 13 or over | 1,908 |
| Tied pairs | 1,508 |
| Residents who would answer an unknown number that day | 381 of 2,189, or 17.4% |
| Listed businesses | 126 shops + 45 food points + 46 desks = 217 |
| Resident call slots in the day | 1,908 × 2 = 3,816 |
| Dropped because the caller is on shift | 791 |
| Dropped because the two are in the same place, mostly inferred | 1,354 |
| Sent to voicemail because the other person is on shift elsewhere | 551 |
| Free to connect | 3,816 − 791 − 1,354 − 551 = 1,120 |
| Most connected calls starting in one minute | 6 |

The connected calls last 67,221 s in total. Spread over 16 hours that is 67,221 ÷ 57,600 = 1.17 calls at once. The number depends on the chosen 0.35: at 0.20 there would be 769 connected calls and at 0.50 there would be 1,214.

Very few of these calls can be seen today, because the crowd's bodies are generated roles outside the count. Among the four household actors that day, one call connects, Maya to Nora at 09:27, and one goes to voicemail, Nora to Maya at 15:51. More become visible when crowd bodies get population IDs.

This covers both cities as state. Residents who exist only as counts in the larger population make no calls until the resident model gives them an identity.

The want line is covered by contacts and voicemail in milestone 1, businesses and holds in 2, calls back in 3 and residents calling each other in 4.

## Art direction

Residents own no phone model today, and the only one in the scene is the player's `Mobile` object. This item adds one dark handset, 0.150 × 0.072 × 0.008 m with 3 mm rounded corners, a chosen common size. Every caller shares one geometry of at most 300 triangles and one material with no texture. Each copy is one mesh, casts no shadow, is attached to the hand only while the phone is out and keeps full detail at every distance. At most 8 can be in view, for the 4 household actors and 4 named staff, so the chosen limit is 8 draw calls, 2,400 triangles and 0 MB of textures. Render it beside `Mobile` as the approved reference.

The fallback panel keeps the shipped phone style. A phone at the ear stays dark. Do not add icons above a resident on a call.

## Milestones

```json
[
  {
    "title": "Call a person and reach them or their voicemail",
    "goal": "Place a call from Contacts, hear it ring, talk to someone who is free, reach voicemail when they are not, hang up at any time and see a nearby person pick up."
  },
  {
    "title": "Call any business and wait on hold",
    "goal": "Reach every listed business and get a worker, a hold with a way out, an after-hours message or a busy tone from its real state."
  },
  {
    "title": "Receive calls and calls back",
    "goal": "Let people and businesses return missed calls at sensible times, ring the player for real reasons, keep a mailbox and survive saving, loading and lost signal."
  },
  {
    "title": "Let the whole city phone each other",
    "goal": "Connect tied residents in both cities on real shared lines, show both ends when they are in view, settle skipped time and prove the cost."
  }
]
```

## Acceptance checks

### Common setup

Neither the check script nor its control exists today. Milestone 1 delivers `node tools/things/phone-calls/check.mjs MILESTONE ../proof` and the `?qa` control `walk.callsQA`. A higher milestone number runs all earlier checks. The control offers these named operations:

- Milestone 1: `reset`, `state(person, facts)`, `edge(person, values)`, `dial(target)`, `step(ms)`, `trace`, `snapshot`, `fault(name)`, `renderPair`.
- Milestone 2: `business(key, facts)` with open, posts, serving and line in use.
- Milestone 3: `advanceTo(minute)`, which uses `walk.clockQA.live().skip`, `incoming(person, topic)`, and `reload`, which saves first, keeps the injected facts in session storage and puts them back before setup, because a page load loses them.
- Milestone 4: `plan(date)`, `pair(a, b)`, which starts one call between two residents now, and `at(person, place)`.

`state` injects sleep, driving, class, shift, break, light activity, custody, combat and death, because no shipped owner writes most of them. `edge` sets stage values, number grants and blocks. `step(ms)` calls `walk.step` in 16 ms steps. A capture always follows a step, because `update(0,true)` alone does not run this item. The control never forces an answer, an outcome or a message.

Setup L uses Chrome with Metal on Ralph at 960 × 540 pixels, pixel ratio 1, fresh storage and `?qa`. The date is fixed at 2026-09-17T21:03:00Z, a Thursday, which is minute 1023 or 17:03 in Toronto. As the existing phone-network check does, replace `Date.now` and also answer the `/conditions` request with `{clock: epoch, report: null}`, because `Date.now` alone does not set the game date. Do not set `waterloo.choice.minute`, because Nora cannot be spoken to in fixed-time mode. A check at another time loads a new page. The sky is set clear in `waterloo.atmosphere.v1` and Math.random starts from seed 12345 with (1664525 × state + 1013904223) ÷ 2^32. Call `walk.residents.pin()`, `walk.go(461.62,-688.55,-0.32,0.17)`, set `chase.distance=2.7`, call `chase.place(-.32,.17)`, `update(0,true)` and render. The ground is at 11.42875 m. Nora, p0003, stands at (462.8, 11.44325, −689.15), 1.32 m away. The player presses E, 1 and 1 at 0, 0.016 and 0.032 s, which agrees the errand and trades numbers. That offer stands only from 17:02 to before 17:07, so a check at another time sets the grants with `edge`.

The wide view has its eye at (459, 15.22875, −685), looks at (462.8, 12.42875, −689.15) and has a 72° vertical field of view. Nora is sqrt(3.80² + 4.15²) = 5.63 m away horizontally.

Unless a check says otherwise, Nora is free, awake and an acquaintance, the phone has 4 bars and it is the first call between the two that day. Times count from the update that accepts Call. Allow one 16 ms step on timed events. Choices are pressed by their label in the fallback panel.

### Checks

1. **Milestone 1, a friend answers, player view.** At L open the phone with P, choose Contacts, then Call Nora. The draw for `answer/p0003/player/2026-09-17/1` is 0.244547, so D = 2 + 6 × 0.244547 = 3.467 s. Expect ringback from 0 to 2 s and silence after it. Nora's hand starts to move at 3.467 − 0.50 = 2.967 s. At 3.467 s `complete` runs once and the phone is at her ear. Her first line starts at 3.667 s and the pose settles at 3.767 s. Capture the player camera at 2.9, 3.2, 3.5 and 3.8 s. The phone must be visible at the ear in the last two. Nora can see the player at 1.32 m, so she says so. Choose How are you?, wait until the reply has ended and at least 10 s have passed after D, and hang up. Expect one relationship outcome, familiarity +1 and liking +1 each way, given that no text reply or warm greeting came between them that day. Repeat the call that day. Its draw is 0.742934, so expect D = 2 + 6 × 0.742934 = 6.458 s, familiarity +1 and liking +0.

2. **Milestone 1, the pick-up from across the way, wide view.** Repeat check 1 with the wide view and the panel closed after dialling. Capture at 2.9, 3.5 and 3.8 s. Nora's reach must be readable at 5.63 m, with one phone, no floating prop and no icon above her. The call must still be active after the panel closes. Reopen the phone and expect Hang up as the first choice.

3. **Milestone 1, who does not answer.** In separate fresh runs inject each state with `state`, since Nora has no shift of her own. Set her asleep, driving, in class, on shift, in custody and in combat. Expect ringback starts at 0, 6, 12 and 18 s and voicemail at 20.000 s each time, with zero `complete` calls, zero answered sessions and no relationship change. Set her on shift with a break and expect an answer at 3.467 s. Set the edges to rival, with liking −4, and expect a decline at 2.000 s. Set light activity and expect D = 5 + 9 × 0.244547 = 7.201 s. Load at 23:00 on the same date (2026-09-18T03:00:00Z) and expect voicemail as an acquaintance and an answer as a close friend. At 22:59 and at 07:00 expect an answer as an acquaintance. Remove only Nora's grant for the player's number, keeping the player's grant for hers. Her `unknown` draw is 0.801684, which is above 0.19, so expect voicemail.

4. **Milestone 1, edge timing.** In separate runs hang up at 2.960 s, at 3.200 s and in the step that reaches D. Expect no reach, a reach that returns, and a hang-up that beats the answer in the same step. None is answered and each leaves one missed call. Make Nora start a shift at 3.4 s and expect ringing to continue to voicemail at 20 s. Start the shift during a reply and expect the line to finish, a goodbye and one release. During the greeting choose a message and expect the 1 s tone next. Hang up before the message ends and expect no saved message. Hang up after it and expect one. Fill the mailbox with 10 and expect the eleventh to be refused with all 10 kept.

5. **Milestone 1, refusals.** At L test airplane mode, zero bars, a suspended account, a flat battery, a block in each direction and a person who has died. Expect the row for each in the refusal table. The words for both blocks and the death must be identical. With a flat battery expect no Call choice. Set Nora unreachable with `endpoint('p0003', {powered:false})` and expect her greeting at 0 s through `divert`. Start a second call while the player is on one, with Nora also unreachable, and expect the in-use line and not voicemail. Then reach the poses in `signal.mjs` as it does, with `rooms.enter` and a teleport, because `walk.go` does not choose the building level. Connect at lift E, E2 level 1 (88.590718, 2.067, −69.317595), yaw 3.604614905, with 3 bars. Move to tunnel T, level 0 (91.528847, 1.157268, −52.766168), yaw 0.463022251, with 0 bars. Expect exactly one disconnect, one notice and both lines free. Let a delayed voice result from that call arrive afterwards and expect no sound or caption.

6. **Milestone 2, a shop answers, player view.** Use `walk.go(376.5,-244.87,-1.1088,0.16)` facing Aunty's Kitchen, with its key set open and one free worker. Call it from the Business directory. The draw is 0.444287, so D = 3 + 5 × 0.444287 = 5.221 s. Expect the business name, the hours topic and Goodbye. Remove the hours provider and expect "not sure" with no invented time. Capture the player view while ringing and while talking. The pose is under a walkway cover, so do not raise the eye straight up. For the wide view put the eye at (369, 12, −242), look at (379, 10, −244) with a 76° vertical field of view, as the open and closed states spec does for this door, and capture both again.

7. **Milestone 2, holds and closed lines, edge case.** At the same place set the worker serving. Expect an answer at 5.221 s, one line, then hold audio 0.20 s after it ends. Finish the customer at 59.9 s of hold and expect the worker back with no offer. Keep the customer longer and expect the offer at 60.0 s. Refuse it and expect the apology and one recorded request for a call back at 180.0 s. Milestone 3 places that call. Hang up at 30 s and expect no call back. Set the business closed and expect one ring, the message at 6.000 s, zero `complete` calls and no `closed` disconnect event. Set it open with an empty post and expect the message at 20.000 s. Set its line in use and expect 3 s of busy tone with 3 bursts.

8. **Milestone 2, every line.** Run all 217 listings through the five states with a simulated clock. Expect 217 × 5 = 1,085 results matching the business table, with every answer from 3.000 s up to 8 s. Expect every line free at the end.

9. **Milestone 3, a call back.** At L call Bea, p0004, after giving both sides each other's number at the acquaintance stage. Her shift runs from minute 840 to 1260, so expect voicemail at 20 s. Hang up without a message. She is free at minute 1260, which is 21:00. Her `callback` draw for the first call is 0.600877, so the delay is 120 + 480 × 0.600877 = 408.4 s. Use `advanceTo(1260)` and then step live. Expect the player's phone to ring at 21:06:48.4. Capture both views while it rings with the panel closed, and confirm that the player can run throughout. Answer and expect a connection in the same step. In fresh runs miss her twice before 21:00 and expect one call back. Reach her first and expect none. End her shift at minute 1379 (22:59) instead. The delay passes 23:00, so expect the ring at 07:06:48.4 the next day.

10. **Milestone 3, strangers, repeats and businesses.** Remove Bea's grant for the player and leave a message. Her `heard` draw is 0.868765, above 0.67, so expect no call back. Then use Ivo, p0001, whose `heard` draw is 0.358947. Give the player his number but not him the player's. His `unknown` draw is 0.541386, so the call goes to voicemail although his shift ended at 17:00. Leave a message. His `callback` draw is 0.397284, so expect one call 120 + 480 × 0.397284 = 310.7 s after that call ends, admitted through a callback key that closes with the call. Try that key again in the same session and expect a refusal. Accept a business call back in check 7's hold. Aunty's `callback` draw is 0.696808, so expect one ring 120 + 480 × 0.696808 = 454.5 s after the worker is free, through hook 3. Close it before the worker is free and expect none. With `incoming`, offer the player two urgent topics and three ordinary ones in one day, the ordinary ones from Ivo, Maya and Bea, each set to close friend. Expect both urgent calls and only two ordinary calls, with the third topic left to messaging as a text.

11. **Milestone 3, saving and mailbox, edge case.** Let an incoming call ring out and expect 20.000 s of ringing, one missed call and one voicemail. Reload while ringing, while talking, during a hold and with a call back pending. Expect no active call, both lines free, the mailbox intact, a serial that continues from the saved one, and one call back at its original time under a new key. Deny the storage write with `fault('storage')` during a message and expect the call to continue and the message to be marked not saved. Allow writes again and expect the mark to clear at the next save. Advance 10 days and expect the message to be gone. Advance one minute less and expect it to remain. Stop and start the item twice and expect one subscription for each source.

12. **Milestone 4, two residents, player and wide views.** Load at 2026-09-17T13:26:00Z, which is 09:26. Maya, p0002, stands outside her home at (439.56, −741.34) and Nora at her usual place, 57.1 m away. They are friends in different households, so rule 1 finds them apart. Slot 0 for Maya picks Nora at minute 420 + floor(480 × 0.307171) = 567, which is 09:27, and times count from then. Put the player on the driveway with `walk.go(430,-737,-1.144,0.1)`, sqrt(9.56² + 4.34²) = 10.50 m from Maya. The wide eye keeps the offset it had from Nora, 3.80 m west, 4.15 m south and 3.79 m above Maya's feet, and looks 0.98 m above her feet at 72°. Expect Maya to reach at 0 s and Nora to answer at D = 2 + 6 × 0.380135 = 4.281 s. The call lasts 30 + 60 × 0.407817 = 54.469 s and ends at 58.750 s. Capture Maya in both views at 1, 6 and 60 s. On a second run use L's pose and capture Nora's reach at 3.781 s and contact at 4.281 s. On a third run give the player Nora's number, call her at 20 s and expect voicemail at once. In the first two runs expect one relationship outcome for the pair, no change to the player's battery rate and no answered session on the player's line. Then load at 08:13. Slot 0 for Nora picks Bea at minute 494, which is 08:14. They stand 1.26 m apart, so expect no call and `same place` in the trace.

13. **Milestone 4, coming into view and ties, edge case.** Start check 12's first call with the player at check 6's pose, more than 58 m from Maya, where her body is hidden. At 30 s use check 12's `walk.go`. Expect her already at the ear with no new reach. Capture the player view and the wide view at 31 s. Place Bea in another building with `at`. In one step call Nora from the player and start `pair('p0004','p0003')`, and expect the player to get the line and Bea to reach voicemail. Try `engage` for Bea and Maya, who have no recorded tie and hold no numbers for each other, and expect a refusal. Block Maya and Nora and expect a refusal. Drop the player's signal to 0 bars during a call between residents and expect that call to continue. End one resident during a call and expect both lines free.

14. **Milestone 4, the whole day in both cities.** Run `plan('2026-09-17')` with shifts as the only cause of being busy and the place rules on. Expect 3,816 slots, 791 dropped for a shift, 1,354 dropped for the same place, 551 to voicemail, 1,120 free to connect and at most 6 of those in one minute. Keep the player at check 5's tunnel pose T, out of sight of every resident with a population ID, with Nora as the only contact. Run the day minute by minute and, from a fresh save, as one skip from 07:00 to 23:00. Expect identical results, receipts and relationship rows, zero occupied lines, and exactly one outcome, for Maya and Nora at minute 567. In a rules test, make 21 connected calls involve contacts of the player and expect 20 outcomes. Then run with live schedules and record the lower counts, without a target.

15. **Milestone 4, cost.** At L in the player view and the wide view, compare paired frames with the item on and off and no call active. Read `walk.info()` right after each `walk.render()`. Expect zero added draw calls, triangles and textures. With Nora on a call expect at most one added draw call and 300 added triangles in each view. None of this cost has been measured. Before building the plan, record the frame time in both views without the item, the time of the 3,816 draws and the time of one `social.apply` commit on a full save, and report all three. Time the plan for one new date in five batches after one warm-up and require a median of at most 5 ms. Time an update with no call due 100,000 times and require at most 0.002 ms each. Both limits are chosen. Run `npm run check` and every test named in Interfaces.

## Out of scope

- The finished call screen, dialler, contact cards and missed-call badges belong to phone-contacts-and-call-screen and notification-system.
- 911 and emergency routing belong to emergency-calls-911 and phone-emergency-calls.
- Payphones, group calls, video calls, call waiting and telemarketing are not included.
- Ringtones, recorded voices and hold music recordings belong to their audio items.
- What a call centre job, a talk show or a city service says on the line belongs to those items, through `topics` and `business`.