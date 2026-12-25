# Ringtones and phone sounds

## Summary

Every phone in the city can make the sounds a real phone makes, and they come from the place where the phone is. The set has ten original ringtones, eight original message tones, a vibration motor that buzzes against a table, a camera shutter, finger taps on glass and side-button lock clicks. The player and residents share it. A forgotten phone can ring in a lecture, a phone can buzz on a library table, and a phone in a stolen bag keeps ringing inside it. The perception service records which residents hear the player's phone or a stolen one, so later items can let the noise give the player away. Other items own calls, notifications and the settings screen.

## References

Pages were read on 24 December 2026. The Precision Microdrives, Rogers, Microsoft and typing-speed pages were read as search extracts only. Sound pages were read for licence, date, length and format, and nobody has listened to them. No footage was watched or timed, so every timing about feel is chosen.

**How games do it**

- [GTA Wiki, Mobile Phone](https://gta.wiki/w/Mobile_Phone) says the GTA IV phone lets the player change the ringtone, buy more and turn vibration on or off. We copy the choice, and none of the music.
- [A GTA VI phone guide](https://xboxplay.games/gta-6/gta-6-how-to-change-phone-ringtone-settings-guide-77465), 20 November 2026, says that selecting a ringtone in the phone's settings plays it once. `preview` below does the same.
- [The phone-in-hand spec](phone-in-hand.md) says that a ringing phone never moves itself to the ear. This item keeps to that.

**How real phones behave**

- [Android's Ringer source](https://android.googlesource.com/platform/packages/services/Telecomm/+/refs/heads/main/src/com/android/server/telecom/Ringer.java) has a simple call vibration of 1,000 ms on and 1,000 ms off at full strength. We use that pattern for calls.
- [Precision Microdrives C10-100](https://www.precisionmicrodrives.com/products/fb7e332c-199f-4922-ac22-857688f22351/c10-100-10mm-coin-lra) is a 10 mm vibration motor that resonates at 175 Hz. We use that for the generated buzz.
- [A Rogers forum thread](https://communityforums.rogers.com/t5/Android/Rings-before-voicemail/td-p/347659) has moderators saying that voicemail answers after 20 seconds, or 4 rings. We use 20 s.
- [Pielot, Church and de Oliveira, 2014](https://ic.unicamp.br/~oliveira/doc/MHCI2014_An-in-situ-study-of-mobile-phone-notifications.pdf) logged 15 people for a week. They received 63.5 notifications a day on average. Of these, 46.2% arrived with sound on, 41.5% on vibrate only and 12.2% on silent. Fewer came at night.
- [Microsoft Research on ringer modes](https://www.microsoft.com/en-us/research/?p=168706) says people change mode partly to avoid disturbing others.
- [Washington University on a ringing phone](https://source.washu.edu/2009/05/cell-phone-ringtones-can-pose-major-distraction-impair-recall/), May 2009, describes a phone ringing in a handbag for about 30 s in a crowded lecture. Students scored about 25% worse on what was taught then.
- [Palin and others, 2019](https://userinterfaces.aalto.fi/typing37k) measured 37,370 people typing on phones at 36.2 words per minute on average.

**The real places**

- [Dana Porter Library study zones](https://uwaterloo.ca/lib/services/study-zones-dana-porter-library) asks for no talking and phones on silent on the silent floors.
- [Waterloo's classroom technology survey](https://uwaterloo.ca/health/news/how-students-and-professors-perceive-classroom-technology), 26 June 2019, reports that 68% of the 36 instructors asked were bothered by phones in class.

**Recordings that may be used**

All are CC0 1.0 on their own pages. They are candidates, not approved assets.

| Sound | Candidate | Length and format |
| --- | --- | --- |
| Buzz on wood | [Nexus 6 on a wood table, 384485](https://freesound.org/people/mobaudio/sounds/384485/), 17 March 2017 | 3.0 s, 48 kHz mono |
| Buzz on a hard surface | [iPhone 6 on a hard surface, 369839](https://freesound.org/people/SpliceSound/sounds/369839/), 4 December 2016 | 10.0 s, 48 kHz mono |
| Buzz on a table | [iPhone 8 on a table, 884662](https://freesound.org/people/Pixel_Stick/sounds/884662/), 7 December 2026 | 6.9 s, 48 kHz mono |
| Side button | [iPhone 8 volume buttons, 884664](https://freesound.org/people/Pixel_Stick/sounds/884664/), 7 December 2026 | 5.1 s, 48 kHz mono |
| Side button | [Smartphone button, 335241](https://freesound.org/people/megmcduffee/sounds/335241/), 3 February 2016 | 2.9 s, 48 kHz stereo |
| Finger taps | [Index finger on a Samsung screen, no system sound, 520435](https://freesound.org/people/mondofred/sounds/520435/), 29 May 2020 | 20.9 s, 48 kHz mono |
| Shutter | [Canon EOS M200 burst, 841833](https://freesound.org/people/Robo9418/sounds/841833/), 13 January 2026 | 1.3 s, 44.1 kHz stereo |
| Shutter | [Olympus shutter, 271010](https://freesound.org/people/Kodack/sounds/271010/), 17 April 2015 | 1.6 s, 44.1 kHz stereo |

No page was found that measures a phone's level at a known distance, so all levels below are chosen.

**In this repository**

- [Game direction](../direction.md), [audio-system](audio-system.md), [sound-asset-pipeline](sound-asset-pipeline.md), [phone-network-and-numbers](phone-network-and-numbers.md), [messaging-backend](messaging-backend.md), [perception](perception.md), [phone-shell](phone-shell.md) and [ambience-campus-interiors](ambience-campus-interiors.md).
- `interface-sound-set`, the only wishlist dependency, has no spec or code, only a wishlist entry.

## Player experience

When a friend writes, the phone in the player's pocket plays a short, slightly muffled two-note tone and two quick buzzes. In their hand the same tone is clear. They can choose another tone, hear it once before choosing, or set the phone to vibrate or silent.

In RCH 101 the class is quiet. Now and then a phone buzzes against a writing tablet two rows away. In a few classes someone has forgotten to silence theirs, and a bright tune starts from one seat. It stops within seconds, sooner from a hand than from the bottom of a bag. That phone stays silent afterwards.

In Mudie's dining hall phones ring and chirp more often. On the ION a rider's phone moves with the train. Outside, a ringing phone passes with the person who carries it.

If the player takes a bag with a phone in it, the phone can ring from inside the bag while they walk away. It sounds dull and close, and people within about 12 m can hear it. The player must reach the phone, leave the bag or get away from people. The game shows no meter for this.

## Behaviour and numbers

All values here are chosen unless a source is named. Distances are in metres, times are in seconds and gains are linear.

### Who owns which sound

One event must never play twice. This table settles each overlap with `interface-sound-set`.

| Event | Owner of the sound |
| --- | --- |
| A phone rings, receives a message or sounds an alarm | This item, at the phone |
| The motor buzzes, a finger taps the glass, the side button clicks, the camera fires | This item, at the phone |
| Phone raised, lowered or unlocked on screen, buttons in menus, on-screen toasts that no phone received | `interface-sound-set` |
| The emergency alert tone | `emergency-alerts` |
| Dial tone, ringback, hold music and the caller's voice in the ear | `phone-calls` and `voice-pipeline` |
| Controller vibration | `gamepad-support` |

The side button's click and the interface's unlock sound may both play on one unlock. If `message` below returns anything except `refused`, the notification owner must not play its own sound for that item.

### The tones

The tones are stored as short scores and rendered by code, so there is no download or recording to clear. All melodies are new. Do not imitate a tone from a phone maker, a network or another game.

A note is a pitch and a length in beats. R is a rest. Every ringtone loop is exactly 4.000 s, so five loops fill the 20 s before voicemail.

| Ringtone | Beats per minute | Voice | Score |
| --- | ---: | --- | --- |
| Porch Light | 90 | bell | G5 1, B5 ½, E5 ½, A5 1, R ½, D5 ½, F♯5 1, G5 1 |
| Ring Road | 120 | pulse | A5 ½, C6 ½, A5 ½, E6 ½, R ½, D6 ½, C6 ½, G5 ½, A5 1, R 1, A5 ½, G5 ½, R 1 |
| Silver Lake | 75 | glass | D5 1, A5 1, F♯5 ½, E5 ½, B5 1, R 1 |
| Night Shift | 105 | reed | E5 ½, E5 ½, R ½, G5 ½, F5 1, D5 ½, R ½, E5 ½, C5 ½, R 2 |
| Maple Key | 150 | pluck | C6 ½, B5 ½, G5 ½, E5 ½, F5 1, R ½, A5 ½, G5 1, D5 ½, E5 ½, C5 1, R 3 |
| Town Clock | 60 | bell | B♭5 ½, F5 ½, E♭5 ½, G5 ½, C5 1, R 1 |
| Snow Day | 135 | marimba | E6 ½, C♯6 ½, R ½, A5 ½, B5 ½, F♯5 ½, R 1, E6 ½, D6 ½, R ½, B5 ½, A5 1, R 2 |
| Platform Two | 120 | marimba | F5 ½, A5 ¼, A5 ¼, D6 ½, C6 ½, R 1, F5 ½, A5 ¼, A5 ¼, E6 ½, D6 ½, R 3 |
| Long Weekend | 165 | pluck | G5 1, A5 ½, C6 ½, D6 1, A5 ½, G5 ½, E5 1, R 1, F5 ½, G5 ½, A5 1, C5 1, R 2 |
| Plain Ring | 60 | pulse | A5 and C♯6 in turn, 0.05 s each, for 1.6 s, then 2.4 s of silence |

| Message tone | Beats per minute | Voice | Score |
| --- | ---: | --- | --- |
| Drop | 120 | marimba | A6 ¼, D6 ½ |
| Two Taps | 120 | pluck | E6 ¼, E6 ¼, R ¼, B6 ½ |
| Acorn | 120 | marimba | C6 ¼, G5 ¼, A5 ½ |
| Ripple | 150 | glass | D6 ¼, F♯6 ¼, E6 ¼, A6 ¾ |
| Latch | 120 | pulse | G5 ⅛, R ⅛, C6 ¼ |
| Pebble | 120 | bell | F6 ½ |
| Sparrow | 180 | glass | B6 ¼, G6 ¼, B6 ¼, D7 ¼, R ¼, A6 ½ |
| Blink | 120 | reed | B♭5 ¼, F6 ½ |

Pitch is equal temperament with A4 at 440 Hz. The lowest note is C5 at 523.3 Hz and the highest is D7 at 2,349.3 Hz. A phone speaker has little bass.

| Voice | Partials, as frequency ratio and level | Shape after a 5 ms attack |
| --- | --- | --- |
| bell | 1 at 1, 2.76 at 0.40, 5.40 at 0.15 | Falls by e every 0.90 s |
| marimba | 1 at 1, 3.90 at 0.30 | Falls by e every 0.25 s |
| glass | 1 at 1, 2 at 0.25, 3 at 0.10 | Falls by e every 0.60 s |
| pluck | 1 to 5, each at 1 divided by its number to the power 1.5 | Falls by e every 0.35 s |
| pulse | 1, 3, 5 and 7, each at 1 divided by its number | Held for the note, then 30 ms release |
| reed | 1 at 0.6, 2 at 0.4, 3 at 0.3, 4 at 0.2 | Held for the note, then 30 ms release |

Render mono at 24,000 samples per second and leave out any partial at or above 11,000 Hz. A ringtone is 96,000 frames. A message tone is 36,000 frames, or 1.5 s, with the last 50 ms faded to zero. Add any ringtone tail that passes 4 s back at the start, so the loop has no gap or click. Scale each result to −24 LUFS within 1, and then lower it if its peak is above −2 dBTP. One generator version always gives the same samples.

Render in slices of 4,800 frames, at most one slice per frame of the game. A ringtone needs 20 slices, which is one third of a second at 60 frames per second, and a message tone needs 8. Render the player's two chosen tones at start. A resident's planned event is known up to a minute early, so render its tone then. A real event whose tone is not ready starts late and keeps its original end time.

Keep the player's ringtone, four other ringtones and all eight message tones in memory. At 4 bytes per frame a ringtone is 384,000 bytes and a message tone is 144,000. The limit is 5 × 384,000 + 8 × 144,000 = 3,072,000 bytes. Drop the ringtone that was used longest ago first. Never drop one that is playing. If five are playing a sixth new tune is refused, and that phone uses a ringtone already in memory.

### Vibration

A call buzzes for 1.0 s and rests for 1.0 s, from Android's simple pattern. In 20 s that is ten buzzes, starting at 0, 2, 4 and so on to 18 s. A message buzzes twice for 0.20 s with 0.15 s between, 0.55 s in all. An alarm uses the call pattern.

The surface decides:

| Where the phone is | Sound |
| --- | --- |
| On a wooden table | Recorded buzz on wood |
| On laminate, metal, stone, glass or an unknown hard surface | Recorded buzz on a hard surface |
| On cloth, a bed, a sofa or carpet | Motor tone only |
| In a hand, pocket or bag | Motor tone only |

The motor tone is made by code: sine waves at 175, 350 and 525 Hz at levels 1, 0.5 and 0.25, rising over 30 ms and falling over 50 ms. Until the recordings are approved, both table sounds use this tone with a rattle. The rattle multiplies it by 0.6 + 0.4 × a 28 Hz square wave on wood, or a 43 Hz one on a hard surface. The audit names this as a fallback.

No buzz moves a phone.

### Levels

The campus ambience spec turns a sound level into a gain with 0.177 × 10^(0.7 × (L − 70) / 20), for files at −21 LUFS. Effects files are 3 dB quieter at −24 LUFS, so multiply by 10^(3/20), or 1.4125. L is the chosen level at the distance r.

| Sound | L in dBA | Gain | r | R | Perception radius |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ringtone or alarm, open | 68 | 0.2128 | 2 | 32 | 24 |
| Message tone, open | 64 | 0.1542 | 2 | 24 | 16 |
| Shutter | 58 | 0.0951 | 2 | 16 | 8 |
| Buzz on a table | 57 | 0.0877 | 2 | 16 | 8 |
| Lock click | 40 | 0.0223 | 1 | 4 | 2 |
| Buzz in a hand, pocket, bag or on cloth | 34 | 0.0137 | 1 | 4 | 2 |
| Finger tap | 34 | 0.0137 | 1 | 4 | 2 |

r and R are the audio system's reference and end distances. Its formula gives r ÷ max(r, d) × clamp(4 × (1 − d ÷ R), 0, 1). An open ringtone therefore reaches the ear at 0.2128 at 2 m, 0.1419 at 3 m, 0.0426 at 10 m, 0.0076 at 28 m and 0 at 32 m. The ambience spec sets a lecture hall's room tone to 0.0171.

Cloth and bags muffle the speaker:

| Place | Factor on tones | Low-pass | Perception radius, ring and message |
| --- | ---: | ---: | --- |
| Hand or table | 1 | none | 24 and 16 |
| Pocket | 0.50 | 3,000 Hz | 16 and 10 |
| Bag, open or closed | 0.35 | 1,500 Hz | 12 and 8 |

A pocket inside a bag uses the bag row only. The audio system adds walls, doors and glass.

The player cannot feel a buzz, so double the soft buzz of their own carried phone, to 0.0274.

All of these play on the `effects` bus as points in the world. The mixer already lowers that bus, to 0.6 while a menu or the phone panel is open and 0.8 in a call or a car. Every gain here is the source gain before that. The game starts with sound off. Ringing for the player's own phone has priority 30, everything else on the player's phone 25, a resident's ring, alarm or message 15, and a resident's buzz, tap, click or shutter 10.

### What one phone does when several things happen

A phone has a mode, `ring`, `vibrate` or `silent`, and a separate do-not-disturb switch.

| Mode | Call | Message | Alarm |
| --- | --- | --- | --- |
| ring | Tone and buzz | Tone and buzz | Tone and buzz |
| vibrate | Buzz | Buzz | Tone and buzz |
| silent | Nothing | Nothing | Tone and buzz |

Do-not-disturb blocks calls and messages unless the caller of the function marks them `urgent`. An urgent item then follows the mode, so a silent phone stays silent.

The first matching rule wins:

1. An emergency alert suspends every ring, message, alarm and buzz. Rings and alarms go on with the time they have left when it ends. Messages do not play late.
2. A device that is off, flat or gone makes no sound. For a call or message it also needs a connection. An alarm does not. Today `phone-network-and-numbers` holds power and signal for the player's phone only. Any other phone counts as on and connected unless `attachPlaces` returns `on:false`.
3. A call outranks an alarm on the same phone. The alarm waits and goes on when the ring ends.
4. A message during a ring, alarm or connected call gives one buzz pattern and no tone. On silent it gives nothing.
5. A second message on one phone within 3 s of the last sound gives nothing, so a burst of texts makes one sound.
6. A second ring for a phone that is ringing is refused. The phone network already treats that line as busy.

A ring ends at the first of answer, decline, silence, caller hang-up, voicemail at 20 s, power loss, lost connection or lost device. Voicemail wins if it falls on the same instant as an answer that has not yet been committed by the call owner. The tone and buzz stop with the mixer's 20 ms release. A silenced phone still has a live call that can be answered.

An owner may pass another `maximum` from 1 to 60 s. A value outside that range is refused.

### Residents' settings

Each choice uses u, a repeatable number from 0 up to 1. Take the UTF-8 bytes of the text `phone/<resident ID>/<name>`, run 32-bit FNV-1a, then the 32-bit MurmurHash3 finalizer, and divide by 2³². With this rule `phone/qa-0/mode` gives 0.4661, `phone/qa-1/mode` gives 0.1663 and `phone/qa-2/mode` gives 0.2442.

- **Ringtone:** floor(10 × u) with the name `ring`, in the order of the table. **Message tone:** floor(8 × u) with the name `text`.
- **Normal mode:** with the name `mode`, u below 0.462 is ring, below 0.877 is vibrate and the rest is silent. These are Pielot's shares.
- **Quiet mode, in a lecture or library:** with the name `<Toronto date>/hush`, u below 0.06 is ring, below 0.48 is vibrate and the rest is silent. The study has no such split.
- **Place of the phone:** with the name `place`. A seated person has it in a hand below 0.15, on the table below 0.50, in a pocket below 0.85 and otherwise in a bag. A person who stands or walks has it in a hand below 0.20, in a pocket below 0.80 and otherwise in a bag.

In a quiet place use the quieter of the normal mode and the quiet mode. Ringing therefore needs u below 0.462 for `mode` and below 0.06 for `hush`, a share of 0.462 × 0.06 = 2.8%, or about two people in a class of 62. Vibrating has a share of 0.877 × 0.48 − 0.028 = 39%. The other 58% are silent.

A place is quiet when a person's action is `study` or `stand`, the lecturer. That covers the Dana Porter reading floors and most classrooms. It misses halls with tablet chairs, because `raked` in `src/raked.ts` calls their students `seated`, like people on a bench. All 62 students in RCH 101 are `seated`. So a `seated` patron is also in a quiet place when `room.at` gives a label that matches `/\d{3}|lecture|theatre/i`. Find the room by taking a layer of `rooms.active` whose range of IDs, 200000 + |building| × 149 + level × 8192 + index, holds the person's ID. Later `ambience-campus-interiors` may replace this rule through `quiet`. A person who walks out of the room returns to normal mode on the next minute.

Positions come from the drawn body. Its front is (−sin a, −cos a), and heights are above `r.y`, the floor or step under it. A table phone is 0.45 m in front and 0.85 m up, which clears the 0.77 m tables in Mudie's. On a tablet chair it is 0.30 m in front. A pocket is at the body, 0.55 m up when seated and 0.90 m when standing. A bag is 0.25 m to the side and 0.20 m up when seated, and at the back and 1.20 m up when standing. A hand is 0.30 m in front, at 0.80 m seated and 1.20 m standing. A `seated` person outside a lecture hall, such as a rider, has no table and uses the pocket instead.

### Calls and messages from outside the simulation

`messaging-backend` already reports real messages to the player and to residents, and those always play. Most phone traffic comes from people outside the game. This item adds it for drawn residents only, so there is always a body at the sound.

Rows in `Crowd.selected` are new copies about every 0.23 s, so keep each phone's state under the person's numeric ID and get the resident ID from `resolve('city', ID)`. For each of them and each whole minute since 1970, a message arrives if u with the name `<minute>/text` is below 1 ÷ 60, and a call if `<minute>/call` is below 1 ÷ 600. From 23:00 to 07:00 Toronto time both limits are a tenth of that. The second within the minute is 60 × u, with the names `<minute>/text/at` and `<minute>/call/at`.

Work the minute out from the year, month, day, minute and offset in `frame.local`, not from the clock service, which does not follow a pinned time. When the player or the test harness fixes the time of day, `frame.local` stands still. Then keep counting from it with `frame.dt`. The night limit still uses the shown time.

That is one message an hour and one call in ten hours. Pielot's 63.5 notifications over a 16-hour day are about four an hour, but include email and apps, so we chose a quarter. Forty-two drawn students in RCH 101 then give, for an 80-minute class:

- 42 × 1 × 80 ÷ 60 = 56 messages and 5.6 calls
- With 2.8% ringing, about 1.6 message tones a class and one ringtone in six or seven classes
- With 39% on vibrate and 35% of those on the table, about 7.7 message buzzes a class

These are averages before anyone silences a phone. In Mudie's, 36 drawn diners give 36 × 0.462 = 16.6 message tones and 1.7 ringing calls an hour.

Do not catch up on missed minutes after travel, a pause or a time skip. Do not start such a call for someone who is talking with the player. Allow at most one of these rings at a time in a quiet place and two elsewhere. Drop later ones.

Nobody answers these calls, because the other end has no voice. The owner silences the phone or lets it ring:

| Phone in | The owner silences it after |
| --- | --- |
| Hand | 1.5 to 3 s |
| Table | 2 to 5 s |
| Pocket | 4 to 9 s |
| Bag | 8 to 18 s |

The delay is low + (high − low) × u, with the name `<minute>/reach`. Outside quiet places u below 0.25 with the name `<minute>/ignore` lets it ring for the full 20 s. In a quiet place, after one ring or tone the phone is silent until the person leaves the room.

When `phone-calls` can place calls between residents it calls `claim('calls')`, and calls from this source stop. A message simulator does the same with `messages`. After a release they start again at the next minute.

### Phones in bags and vehicles

A real phone is a unit in `inventory-and-ownership`. Its `View` gives the root place and a path of container IDs. Look up each ID. If any has `def.kind` `satchel` or `pack`, use the bag row. If the root is a person, the sound is at that person's shoulder and moves with them, or is silent while that person is not drawn. The player's own phone is in a pocket, or in the hand while its screen is on, until `phone-in-hand` reports better. If the root is a point in the world, the sound is there. If the place is off-site or unknown, there is no sound.

So when the player steals a bag, the phone in it changes carrier, and the next frame its ring moves with the player without a restart. Traced by script through the real inventory code, dropping, taking and moving a satchel off-site each changed the root of a phone inside it.

The phone's own mode still applies. Who may silence it belongs to inventory and to `phone-shell`.

On the ION, riders in `Crowd.riders` are drawn people with seats. Update a sounding phone's point from the body every frame. Buses have no drawn passengers today. Their phones will sound when the bus items add them to `Crowd.selected`. The player's own phone sounds there now.

### Shutter, taps and clicks

- **Shutter:** one sound for each photo that the camera owner reports as taken. A burst plays at most five a second. It ignores the ringer mode.
- **Taps:** one sound for each touch of the phone's keyboard or buttons, at most 12 a second. Extra taps are dropped. For a resident, `typing` spreads taps through a text of n characters. At 36.2 words a minute and 5 characters a word that is 3.017 taps a second, or 0.3315 s between taps. Each gap is multiplied by a number from 0.6 to 1.4, repeatable from the text's ID. A text stops at 60 taps. Ten characters take nine gaps, 2.98 s on average.
- **Lock clicks:** one sound for screen off and a slightly different one for screen on. Pressing the side button for a ring also clicks once and silences that ring.

Residents type only when an owner such as `phone-use-behaviours` shows it.

### Other people hearing

Send events to `perception` only for the player's phone, for real phone units in inventory and for test phones. Do not send them for outside calls to residents. Perception writes a memory for every person who hears an event, each resident keeps only 32 ordinary memories, and a busy lecture would push out the ones that matter.

Use `emit`, not `begin`. A stream tests every listener 30 times a second. Send one event when a ring, alarm, message, table buzz or shutter starts. During a ring send another when the phone has moved 8 m or changed carrier, at most every 4 s. The kinds are `phone-ring`, `phone-message`, `phone-buzz` and `phone-shutter`, with the radius from the tables as `R`, because perception refuses a kind it does not know without one. Give `points` as an empty list, `time` as `frame.elapsed` and a serial that rises by one. `subtype` is the tone's ID, which perception gives only to someone who hears it well. So a victim can recognise their ringtone within half the radius.

Set `actor` to the resident who carries the phone, so they are not a listener. Leave it out for the player, who is never one. An `actor` of `player` would make each memory permanent, and what a listener hears never names the actor. A crime item must link the ring to the thief through its own theft record.

A wall costs 16 m, and perception counts tables and study screens as walls. A script over the room data, with phones on tables, found 249 of 358 neighbour pairs within 8 m clear in Mudie's and none of 124 on Dana Porter level 8, where a screen costs at least 32 m. Expect few or no hearers there.

Send these even when the game is muted. Soft buzzes, clicks and taps use a 2 m radius, and only for the player's own phone.

Nothing reads these events yet. Turning heads, arguments and reports of theft belong to `gaze-and-attention`, `noise-and-visibility-profile` and the crime items.

### Captions

Rings and alarms use the existing caption category `call`, which reads “[Phone rings]” or “[Sonnerie de téléphone]”. Add three keys: “[Message tone]” or “[Tonalité de message]”, “[Phone buzzes]” or “[Téléphone qui vibre]” and “[Camera shutter]” or “[Déclencheur d’appareil photo]”. Pass the new keys as the source's `textKey`. `Description` has no such field. Captions exist only while sound is on.

One ring makes one caption. Play its tone as one looping source and its buzz as one source with a 2 s period, attach both with the same `eventId` and give both the ring's key. A ring that fades out of hearing and returns makes a new caption. Taps, clicks and a resident's soft buzz have none.

## States and edge cases

- **Pause and menus.** A ring uses game time. On pause the sound stops and the 20 s stop counting. On resume the tone continues from the same point. Under a blocking menu time goes on.
- **Time skip.** If the time in `frame.local` jumps by more than 1 s beyond `frame.dt`, end every ring, alarm and message. They end as `skipped`, and a call's owner decides whether it was missed.
- **Travel.** Stop residents' phones at the old place. A ring on the player's own phone continues. Its time stands still during the flight, when features get no updates. The audio system keeps looping sources through travel and resumes them from `programme`. It drops single sounds.
- **Sound off, no audio permission or a failed audio engine.** All timing, results and perception go on. When sound returns, a ring that is still active starts at its present offset. A message that was missed does not play.
- **Late tone.** If a tone is ready only after its ring has ended, do not start it. If it is never ready, use Plain Ring for a call and Drop for a message. If those fail too, use the buzz and report the reason.
- **A resident disappears.** If the person leaves `Crowd.selected`, dies or is marked unavailable, end the sound within one frame of that change. A dead person's real phone in inventory still rings while their body lies in `Crowd.encounters.active`.
- **A stolen or dropped phone.** The ring follows the unit. If the unit is destroyed the ring ends as `lost`.
- **The player loses their phone.** `Connections` marks it as left at a desk, taken or revoked. While it is left, its sound comes from the drawn phone on the Dana Porter desk at (−19.66, 7.545, 46.62), not from `left`, which is where the player stood. Only an alarm can sound there today, because the network and the messaging service both refuse a phone that is left. A ring in progress ends as `lost`. While the player has no active device, nothing plays.
- **Two phones in one place.** Both may play, even the same tune.
- **Too many phones.** At most six voices from this item play at once. The player's own phone comes first, then the strongest at the ear, with ties broken by device ID. Extra rings keep their time in silence and may start when a voice is free. A phone's tone counts before its own buzz. Extra short sounds are dropped.
- **Feature restart.** On stop, end every ring with `stopped`, remove captions and sound handles, end perception events and drop rendered tones. On start, load the player's profile and nothing else.
- **Bad saved data.** An unknown tone ID becomes Porch Light or Drop. An unknown mode becomes ring. Do this in `setup`, and let `accepts` pass any plain record with the right field types. If `accepts` refuses a record, the feature host keeps it and silently ignores every later save.
- **Something throws.** An error in `setup` stops every feature and the map. An error in `update` removes this item and everything that requires it. So catch errors from tones, recordings, saved data, listeners and owners, report each once and continue. No failure here may stop a call, a message or the frame.
- **Stale handles.** Every ring has a serial number. An answer or silence from an older ring does nothing to a newer one.
- **The clocks go back.** Minutes are counted from 1970, so the repeated hour has its own events.

## Interfaces

Code is in `src/things/phone-ringtones-and-tones/`, tools in `tools/things/phone-ringtones-and-tones/` and recordings in `public/assets/things/phone-ringtones-and-tones/`. None of these folders exists yet. The Thing requires `audio-system`, `sound-asset-pipeline`, `phone-network-and-numbers`, `messaging-backend`, `inventory-and-ownership`, `perception`, `resident-model`, `game-clock`, `subtitles-and-captions` and `localized-text-system`, which are all installed. `interface-sound-set` is not installed, and an unknown ID stops every feature and the map. Add it to `requires` in the change that installs it.

```ts
type Mode='ring'|'vibrate'|'silent'
type Profile=Readonly<{ring:string,message:string,mode:Mode,dnd:boolean}>
type Tone=Readonly<{id:string,name:string,kind:'ring'|'message',seconds:number}>
type End='answered'|'declined'|'cancelled'|'voicemail'|'power'|'signal'|'lost'|'skipped'|'stopped'
type Place='hand'|'table'|'pocket'|'bag'
interface Ring{serial:number,answer():void,decline():void,cancel():void,silence():void,ended:Promise<End>}
interface PhoneSounds{
  tones():readonly Tone[]
  profile(device:string):Profile
  setProfile(device:string,patch:Partial<Profile>):boolean
  preview(tone:string):()=>void
  ring(owner:string,r:{device:string,call:string,maximum?:number,urgent?:boolean}):Ring|undefined
  alarm(owner:string,r:{device:string,id:string,tone?:string,maximum?:number}):Ring|undefined
  message(owner:string,r:{device:string,id:string,urgent?:boolean}):'tone'|'buzz'|'silent'|'refused'
  shutter(owner:string,device:string):boolean
  tap(owner:string,device:string):boolean
  typing(owner:string,r:{device:string,id:string,characters:number}):()=>void
  lock(owner:string,device:string,on:boolean):boolean
  attachPlaces(owner:string,read:(device:string)=>{x:number,y:number,z:number,place:Place,surface?:string,actor?:string,on?:boolean}|undefined):()=>void
  quiet(owner:string,test:(resident:string)=>boolean|undefined):()=>void
  claim(owner:string,what:'calls'|'messages'):()=>void
  suspend(owner:string):()=>void
  subscribe(fn:(e:Readonly<{type:'start'|'silence'|'end',serial:number,device:string,kind:string,tone?:string,reason?:End}>)=>void):()=>void
  audit():{fallbacks:string[],outstanding:string[],bytes:number,voices:number,active:number}
}
```

- `device` is `status().id` for the player, a unit ID for a phone in inventory and `resident:<ID>` for any other resident. One person never has two active. The player's ID changes when they buy a phone, so `profile` and `setProfile` keep one record for the player under any of their IDs. `setProfile` returns false for anyone else.
- `ring` returns nothing if the device is unknown, off, disconnected or already ringing, or if `maximum` is not from 1 to 60. A phone that is silent or on do-not-disturb does return a ring, because the call is real.
- A repeated `call` or `id` from one owner does nothing the second time. Keep the last 200 IDs for each owner.
- `preview` plays a tone once on the `interface` bus at 0.1064, half the open level. It stops any earlier preview, makes no caption and tells nobody nearby. It works in silent mode. A ringtone preview is one 4 s loop.
- `attachPlaces` is how `phone-in-hand`, `phone-handset-variety` and vehicle owners report where a phone really is. Such a place wins over the inventory rule, which wins over the resident rule. The latest registered owner that returns a value wins.
- `subscribe` listeners run after the change, each in its own `try`.
- Removers may be called twice.

Save one record with `version:1` and `scope:'world'`: ringtone, message tone, mode and do-not-disturb. Call `checkpoint` after each change. The defaults are Porch Light, Drop, ring and off. Residents' choices are worked out again each time. Rings, claims and counters are not saved.

### Who calls this

| Item | Use | Until it exists |
| --- | --- | --- |
| `messaging-backend`, installed | This item subscribes for the player and for each drawn resident, and calls its own `message` on `notification` | Works today |
| `phone-calls`, `phone-contacts-and-call-screen` | `ring` after the network admits a call, then `answer`, `decline` or `cancel`, and `claim('calls')` | Test calls only for the player. Residents get outside calls |
| `notification-system` | Calls `message` and plays nothing itself unless the result is `refused` | The subscription above. It must be removed in the same change |
| `phone-settings-and-quick-controls` | `tones`, `preview`, `profile`, `setProfile` | The three-way choice below |
| `phone-camera-photos`, `phone-use-behaviours` | `shutter`, `tap`, `typing` | No camera on the player's phone, so no shutter in play |
| `phone-shell` | `tap` and `lock` | The present phone panel |
| `alarm-clocks` | `alarm` | None |
| `emergency-alerts` | `suspend` around its own tone | None |
| `phone-handset-variety`, `stolen-device-contents`, `pickpocket-and-snatch` | Create real phone units in residents' pockets and bags | Resident satchels hold no phone, so a stolen bag rings only when a test or another item puts one in it |

The [phone-shell spec](phone-shell.md) says its presses add no sounds. That stays true, because it calls `tap` and `lock` here. The same goes for the shutter line in the phone-in-hand spec.

Until the settings item exists, add one choice, “Sound: ring”, “Sound: vibrate” or “Sound: silent”, to the present phone home page. Selecting it moves to the next one at once.

### Existing code this touches

| Code | Change |
| --- | --- |
| `src/connections.ts` | One choice, last on the phone home page and only while `devices.client` is `Phone`, so digit keys keep their choices. `show` rebuilds the panel and drops focus, so put focus back on this choice. A press on a control, or typing in a field, calls `tap` only while the phone screen is on |
| `src/things/phone-network-and-numbers/live.ts` | `screen` calls `lock` only when its value changes, because `open` repeats `screen(true)`. Skip the click on travel, custody and power loss. Expose the private `active` flag |
| `src/things/localized-text-system/messages.ts` | Names of 18 tones, three mode labels and three captions with channel `sound`, in English and French |
| `tools/things/subtitles-and-captions/inventory.mjs` | `classify` throws on a new `register` with an `asset`, on `createBufferSource` and `createOscillator`, on any method called `tone`, `shot`, `piano` or `channel`, and on a written-out `textKey:`. Avoid those names, pass `textKey` in short form and add one narrow branch for this item's single register call and single playback function, listing the caption for each sound |
| `tools/things/sound-asset-pipeline/migration.mjs` | Code rows in `generators`. The manifest and credits must then be rebuilt with `pack.mjs --release` |
| `src/main.ts` | Loopback-only `walk.phoneSoundQA`, beside `walk.audioQA` |
| `manifest.json`, `credits.json` and `credits.txt` in `public/assets/things/sound-asset-pipeline/` | Rows for the recordings, only once they can be approved |
| `src/sound.ts` | Unchanged. It has no phone sounds to remove |

That panel also serves talk, custody, laptops and library computers, which must make no phone sound. `Connections.notify` keeps its text notices.

A sound source here is an audio-system `Instrument`: one buffer player, one low-pass filter and nothing else. The instrument must loop the buffer itself and take the offset modulo 4 s, because the audio system does that only for plain buffers. It must pass `programme`, so a ring that lost its voice returns at the right point. Each `move` or `setGain` refreshes the whole mixer, so make all of a frame's changes inside one `batchLevels` call.

### Recordings and rights

| Set | Takes | Length of each | Bytes at 96 kbit/s |
| --- | ---: | ---: | ---: |
| Buzz on wood, call | 4 | 1.00 s | 48,000 |
| Buzz on hard surface, call | 4 | 1.00 s | 48,000 |
| Buzz on wood, message | 4 | 0.55 s | 26,400 |
| Buzz on hard surface, message | 4 | 0.55 s | 26,400 |
| Shutter | 4 | 0.30 s | 14,400 |
| Finger tap | 8 | 0.10 s | 9,600 |
| Lock, screen off | 4 | 0.15 s | 7,200 |
| Lock, screen on | 4 | 0.15 s | 7,200 |

That is 36 files, 15.6 s and 187,200 bytes. The limit is 300,000 bytes. Decoded at 48 kHz they take 15.6 × 192,000 = 2,995,200 bytes of the pipeline's shared 32,000,000. Every take must be a separate press, tap or buzz, as the pipeline requires. Expect to record more than the candidates hold. Never record a phone maker's own shutter, lock or key sound. Use a real camera and a real case button.

The pipeline approves recordings only when its whole manifest is reviewed, and the manifest is pending today because of five older files. Do not add another exception. Until then keep candidate files outside `public`, use code-made sounds for every row and list the outstanding rows in `audit`. The code-made shutter is two noise bursts of 12 ms and 18 ms, 60 ms apart, around 3,000 Hz. A lock click is one 8 ms burst around 2,000 Hz. A tap is one 6 ms burst around 900 Hz. The item is finished only when recordings replace them.

List the tone generator, the motor tone and the fallbacks in the pipeline's `generators` as `kind:'code'`, with their name, bus, site, owner and version. Today every row gets the owner `audio-system` and one version, so let a row carry its own.

## Coverage

| Want | Where it is covered | Limit today |
| --- | --- | --- |
| Fifteen to twenty original ringtones and message tones | 10 + 8 = 18 scores | None |
| Vibration on tables | Two surfaces, call and message patterns | Recordings wait for the manifest review. Phones on tables are not drawn until `phone-handset-variety` |
| Camera shutter | `shutter` | No phone camera exists yet |
| Keyboard taps | `tap` in the present panel, `typing` for residents | Residents do not type yet |
| Lock clicks | `lock` in the present panel | None |
| Player and residents alike | One service and one table of levels | None |
| In lectures | Rooms where people study, and labelled halls with tablet chairs such as RCH 101 | None |
| On buses | The player's own phone, and any passenger in `Crowd.selected` | Buses have no drawn passengers. ION trains do |
| In a stolen bag | The inventory rule | No resident's bag holds a phone yet |

`Crowd` draws up to 43 people, or 26 on a phone screen, less any reserved for homes. No resident outside that list makes a sound.

## Art direction

This item adds 0 meshes, 0 triangles, 0 draw calls and 0 textures. The only new text is the tone names, one phone choice and three captions.

The tones should be clear and a little plain, pleasant once and mildly annoying after 20 s. None should sound like an alarm, a reward, a known song or a brand.

## Milestones

```json
[
  {"title":"Eighteen original tones on the player's phone","goal":"Render ten ringtones and eight message tones from their scores, add the code-made motor buzz and pocket muffling, ring and end a call correctly in every mode, play real messages, save the choice, add captions and one sound choice in the phone."},
  {"title":"Buzz, shutter, taps and lock clicks","goal":"Add the sound of a buzz on each surface, the camera shutter, finger taps and side-button clicks, with labelled code-made sounds until recordings are approved."},
  {"title":"Residents' phones in lectures, libraries and dining halls","goal":"Give every drawn resident a repeatable tone, mode and phone place, play outside calls and messages at the right rate, and have owners silence a phone in a quiet room."},
  {"title":"Phones that move in trains, buses and stolen bags","goal":"Follow the real phone through inventory, muffle it in bags, move it with its carrier or vehicle and let nearby people hear it through perception."},
  {"title":"Recordings, interruptions, budget and listening proven","goal":"Hand over approved or outstanding recording rows, survive pause, travel, mute, power loss and restart, hold the voice, memory and time limits and pass a listening test."}
]
```

## Acceptance checks

No check has been run. Expected gains come from the formulas here and in the code. The hash counts, scores and room counts were worked out by script on 24 December 2026.

Supply `node tools/things/phone-ringtones-and-tones/check.mjs --through N --out DIR` for Ralph, the Apple silicon Mac mini. Use Chrome with Metal at 960 × 540, ratio 1, muted output and fresh storage. The capture recorder cannot call functions or turn sound on, so the tool opens its own page as `tools/things/audio-system/check.mjs` does. Run `prime` from `src/things/capture-harness/browser.mjs` in it first, with `when` `2026-10-06T10:00:00-04:00`, a Tuesday, `seed` 12345 and `sky` `Clear`, and answer `/conditions` with the same instant. Replacing `Date.now` alone does not set the game's date. Wait for `body.ready`, a hidden loading screen and `walk.things.ready`, click `#audio`, wait until `walk.sound.engine.ctx.state` is `running` and call `walk.freeze()` and `walk.audioQA.fixture(true)`, which stops the crowd, traffic and transit. Step with `__take.advance(tick)`, 60 ticks a second.

The harness pins the clock, so game minutes do not pass. It also freezes `performance.now`, while audio runs in real time. Read times and offsets from `state()`, not from the playing sound, and measure cost on a plain `?qa` page.

Milestone 1 delivers a loopback-only `walk.phoneSoundQA` with:

- `phone(row)`, which adds a test device with an ID, place, position, surface, mode and tones. Its events have no `actor`, and a reload removes it
- `force(draws)`, `minute(time)` and `advance(seconds)`, which set random numbers, set the minute and step this item's time
- `state()`, which lists active rings, sounds, carriers, gains at the source and at the ear before the mixer, offsets and, from milestone 4, perception events
- `outside(on)`, which turns outside calls and messages on or off. They are off unless a check says otherwise
- `score(id)` and `render(id)`, which return a score and its samples, and `bench()`

Compare gains within 0.0005 and times within 0.02 s, unless a check says otherwise. To reach a pose, await `walk.go`, load and enter the room as the [campus ambience spec](ambience-campus-interiors.md) describes, teleport to the floor height and place the camera with pitch 0.12 downward. Positions are metres east and south. The distance of a test phone is measured from the player's ear, 1.6 m above the floor, in a straight line with nothing between.

| Name | Place | Position | Yaw | Floor height |
| --- | --- | --- | ---: | ---: |
| A | RCH 101, level 1 | (120.034, −38.598) | −1.112 | −2.028 |
| C | Dana Porter, level 8 | (−26.746, 31.822) | −1.571 | 29.287 |
| D | Mudie's dining hall, V1 level 1 | (−632.343, −157.206) | 0.939 | 9.895 |
| O | Outside Dana Porter | (−13.771, 49.693) | 0.463 | Ground |

The wide camera is directly above the player at floor height plus 2.9 m, with the same yaw, pitch 0.35 downward and a 93° vertical field of view. Only the camera moves. The ear stays with the player, so every gain must equal the normal view. Save a frame and a `state()` record for both.

1. **Milestone 1, normal view.** At A put the player's phone in their hand, in ring mode with Porch Light. Ring it. Expect one source at gain 0.2128, one caption that reads “[Phone rings]”, and an end of `voicemail` at 20.00 s after five loops. Repeat in a pocket and expect 0.1064 and a 3,000 Hz filter. Send one real message as `tools/things/messaging-backend/trials.mjs` does and expect Drop once at 0.0771 from the pocket.
2. **Milestone 1, wide view.** Repeat check 1 with the wide camera and expect the same values. Against the same frame before the ring, the render adds 0 draw calls and 0 triangles.
3. **Milestone 1, tones.** Read all 18 scores. Beats must add up to exactly 4.000 s for each ringtone. Each ringtone has 96,000 frames and each message tone has 36,000. Render each twice and compare every sample. Loudness is −24 LUFS within 1, or the peak is at −2 dBTP and the loudness is lower. No partial is at or above 11,000 Hz. The jump between the last and first sample of a loop is no larger than the largest jump inside it. No two message tones or ringtones have the same steps between notes. Compare each run of four steps between notes with the opening phrase of Tárrega's Gran Vals, used by a known phone maker, and expect no match.
4. **Milestone 1, edge cases.** With one test phone, whose power, signal and presence the tool sets, test all nine cells of the mode table, then all nine again with do-not-disturb on and with `urgent` set. End rings by answer, decline, cancel, power loss, signal loss and device loss, and expect that reason once. Answer at exactly 20.00 s and expect `voicemail`. Call `silence` and expect silence with the call still live. Use an old handle on a new ring and expect no change. Send messages at 0, 2.9 and 3.1 s and expect sounds for the first and third. Try `maximum` of 0.9, 1, 60 and 61 s and expect refused, accepted, accepted and refused. Reload the page and expect the saved tones and mode. Save an unknown tone and mode and expect Porch Light, Drop and ring.
5. **Milestone 1, the phone panel.** Open the present phone and select the sound choice three times. Expect vibrate, silent and ring, in English and in French, with keyboard focus still on the choice each time. Change the player's device ID in the tool and expect the same settings. On a laptop page expect no such choice. Preview each tone and expect one play at 0.1064, no caption and no perception event. Start a second preview during the first and expect only the second.
6. **Milestone 2, normal view.** At A put a test phone on a wooden desk 6 m away in vibrate mode. Ring it and expect ten buzzes at 0, 2 and so on to 18 s, each 1.0 s, at 0.0877 at the source and 0.0292 at the ear. Send a message and expect two buzzes in 0.55 s. Repeat on laminate and on cloth and expect the hard-surface sound, then the motor tone at 0.0137. Play a shutter at 6 m and expect 0.0317.
7. **Milestone 2, wide view.** Repeat check 6 with the wide camera and expect the same values. If `phone-handset-variety` is installed, each table buzz must be at a drawn phone. If not, record a known limit.
8. **Milestone 2, edge cases.** Ask for 30 taps in one second and expect 12. Ask for ten photos in one second and expect five. Call `typing` with 0, 1, 10 and 500 characters. Expect 0, 1, 10 and 60 taps, and with all random factors forced to 1 the ten take 2.98 s. At 14 m and 16 m a table buzz is 0.0063 and 0. Send a message during a ring and expect a buzz and no tone. Carry the player's own phone in vibrate mode and expect 0.0274. Open the panel, press one control, go back and close it, and expect one screen-on click, one tap each for the control and the way back, and one screen-off click. Talk to a drawn person and use a laptop page, and expect none. `audit()` must name every code-made sound in use.
9. **Milestone 3, normal view.** At A call `audioQA.fixture(false)`, `walk.update(0,true)` and `fixture(true)` so that the class is drawn, and turn outside calls on. By the crowd's ranking, 42 of the 43 people drawn are `seated` students in RCH 101 and one stands. Expect all 43 to use quiet mode. Force one student who has a phone on the tablet to ring at 10:05. Expect the sound 0.30 m in front of that student, the gain from the formula at the measured distance, silence between 2 and 5 s later, and no more sound from that phone. Force a second student to ring during the first and expect it to be dropped. Then run 80 minutes with `advance` and no forced numbers. Work out from the drawn residents' IDs which phones should sound and when, and match that list. Run one more minute with only `__take.advance`, so the pinned clock stands still, and expect the item to move to the next minute.
10. **Milestone 3, wide view.** Repeat the forced ring of check 9 with the wide camera, and one at D. Each sound must be within 1.2 m of a drawn person. At D two outside rings may play at once, and the third is dropped.
11. **Milestone 3, settings.** For the test IDs `qa-0` to `qa-9999` expect 4,670 ring, 4,119 vibrate and 1,211 silent by the normal rule. In a quiet place on 2026-10-06 expect 297 ring, 3,903 vibrate and 5,800 silent. Seated places are 1,472 hand, 3,502 table, 3,532 pocket and 1,494 bag. For `qa-0` to `qa-61` over that whole Toronto day expect 1,014 messages and 82 calls. The long-run averages are 1,041.6 and 104.2.
12. **Milestone 3, edge cases.** At C, on a silent floor, expect 30 drawn people in `study` there, all in quiet mode, and nobody who rings with a normal mode of vibrate or silent. At D expect a `seated` diner to use normal mode. Leave the room for an hour and return, and expect no sounds from the minutes missed. Jump from 10:00 to 02:00 and expect the night limits. Set `walk.crowd.hold` to one drawn person's ID, force a call to them and expect none. With the crowd frozen, remove a ringing person from `walk.crowd.selected` and expect silence after one frame. Call `claim` and expect no outside calls, then release it and expect them from the next minute. At 07:00 and 23:00 exactly, expect the day limit and the night limit.
13. **Milestone 4, normal view.** Go to O, draw the crowd as in check 9 and pick a resident who has a satchel unit, `["satchels", resident ID, 1]`. No bag holds a phone yet, so use `walk.inventoryQA.command` to issue `inventoryQA.profiles.phone` with that resident as owner, in the satchel's slot `main`. Stand the resident 3 m from the ear and ring the phone. Expect 0.0745 at the source, a 1,500 Hz filter and 0.0497 at the ear. Two seconds later send `take` for the satchel with producer `satchels`, actor `player`, a case, a location and the player's `left` slot. Expect the same ring serial, an offset that keeps running, 0.0745 at the ear and `player` as carrier.
14. **Milestone 4, wide view.** Repeat check 13 with the wide camera and expect the same values. Then call `audioQA.fixture(false)` and `walk.clockQA.unpin()`, because trains stand still while the clock is pinned. Go to the University of Waterloo platform near (60.821, −386.716), step until a train opens its doors, move the player on board and confirm `boarded`. Force a drawn rider's phone to ring and step 10 s after the train leaves. The sound must stay within 0.6 m of that rider in every frame.
15. **Milestone 4, being heard.** Take the event that an open ring at O sends and give it to `walk.perception`, whose separate test copy of the service allows made-up listeners. Set `scene({isolated:true})` for clear air. Use `pin` to put listeners' heads at 11.9, 12.1, 23.9 and 24.1 m and `emit` the event. Expect full detail with the tone's ID, no detail, no detail and nothing. For a bag expect the limits at 6 and 12 m. With one `wall` layer, which costs 16 m, an open ring is heard at 7.9 m and not at 8.1 m. In the real service, ring the player's phone at D for 20 s without moving and expect one event, no `actor`, and at most one new memory for each resident. Force an outside call and expect no event. Turn the game's sound off and expect the same events.
16. **Milestone 4, edge cases.** Stand in the parked Route 13 bus at (92.980, −447.552), floor 6.688, ring the player's own phone and expect it at the player. With the crowd frozen, copy one row of `Crowd.selected` to a seat there and expect that person's phone at the copy. Drop the bag of check 13 while it rings and expect the ring to stay on the ground. Move the bag off-site and expect silence. Retire the phone unit and expect `lost`. Leave the player's phone on the library desk through the phone page. Expect `ring` to return nothing and a real message to give no notice. Start a test alarm, expect it at the drawn phone, walk 40 m away and expect 0 at the ear. Put a phone unit on a resident whose body lies dead in `encounters.active` and expect it to ring there, then remove the body and expect silence.
17. **Milestone 5, rights.** Run the pipeline's validation on each of the 36 files: length, loudness, peak, licence, credit and difference between takes. If the manifest is reviewed, play each through its production loader. If it is not, confirm that no candidate file is in `public`, that the five older sounds still start and that `audit()` lists each outstanding row. Confirm that the caption inventory passes and that it still rejects a second unlisted sound source.
18. **Milestone 5, interruptions, in the normal and wide views.** At A start a ring and pause at 5 s for 10 s. Expect it to resume at offset 1.00 s of the loop and to end at 20 s of game time. Repeat with sound off and on again, travel to D, a 60 s time skip, a tone that is late by 3 s and one that never arrives. Call `walk.audioQA.reset`, which stops and starts every feature, and expect `stopped`. Make the render, a listener and `attachPlaces` throw in turn, and load a damaged save. Expect the map and every other feature to stay up. Suspend for an emergency alert at 5 s for 8 s and expect 15 s to remain. After each case there are no leftover sources, captions, perception events or claims.
19. **Milestone 5, edge case of a crowded room.** At D put 43 test phones in ring mode around the player and ring them all. Expect six voices, always with the player's own among them when it rings. Rendered tones never pass 3,072,000 bytes. End all of them in one frame and expect all voices free after the release.
20. **Milestone 5, performance.** On a plain page at A and D with outside calls on, measure 10,000 updates six times, drop the first run and take the median. This item costs at most 0.10 ms per frame with six moving phones, and one render slice at most 1.0 ms. Both limits are chosen, not measured. Also time one `perception.emit` at each place. It has never been timed. Report it before keeping one event in 4 s. A chosen target is 1.0 ms. Walk through D for 120 s with rings forced every 10 s. No frame may be more than 1 ms over the median because of this item.
21. **Milestone 5, listening.** On Ralph with sound on, a reviewer hears all 18 tones, both buzzes, the shutter, taps and clicks in random order without a picture, and names each kind. They then hear one forgotten phone in the lecture at A, a buzz in the library at C, five minutes at D, and a phone in a stolen bag for 20 s. Record any tone that resembles a known product or song, hurts at normal volume or is lost at D, and whether the bag sounds like a bag. Change only the levels, delays and rates marked chosen, and run the earlier checks again.

## Out of scope

- Who calls whom, answering, voicemail, call voices, ringback and numbers.
- The notification queue, banners, unread counts, settings screen, wallpaper, volume keys and headphones.
- Head turns, a lecturer who stops talking, or animations of silencing a phone.
- Drawing phones on tables or in hands, and creating residents' phones or stolen contents.
- Emergency alert tones, desk phones, pagers, laptops and smart watches.
- Controller vibration.
- Tones the player buys, records or imports, and any licensed music.
